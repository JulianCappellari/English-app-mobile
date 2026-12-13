import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { pronounce } from '../domain/pronounce';
import type { Correction } from '../domain/correct';
import { canSpeak, speak } from '../services/speech';
import { VoicePractice } from './VoicePractice';
import { Icon } from './icons';

export function Listen({ text, hideTranscript = false, lang, onSlow }: { text: string; hideTranscript?: boolean; lang?: string; onSlow?: () => void }) {
  const [failed, setFailed] = useState(false);
  if (!canSpeak()) return null;
  const play = (slow = false) => {
    setFailed(false);
    if (slow) onSlow?.();
    speak(text, slow, () => setFailed(true), lang);
  };
  return (
    <span className="listen">
      <button type="button" className="chip" onClick={() => play()} aria-label={hideTranscript ? 'Escuchar la consigna de dictado' : `Escuchar: ${text}`}><Icon name="play" size={18} />Escuchar</button>
      <button type="button" className="chip" onClick={() => play(true)} aria-label={hideTranscript ? 'Escuchar la consigna despacio' : `Escuchar despacio: ${text}`}><Icon name="slow" size={18} />Despacio</button>
      {failed && <span className="muted small" role="status">No se pudo reproducir la voz. Revisá las voces de inglés del dispositivo.</span>}
    </span>
  );
}

export function Pronounce({ text, pastRead, guide }: { text: string; pastRead?: boolean; guide?: string }) {
  const result = guide ? undefined : pronounce(text, pastRead);
  return (
    <section className="card sound" aria-label="Cómo suena">
      <h3>Cómo suena</h3>
      <p className="natural">{guide ?? result?.natural}</p>
      <p className="muted small">Dicho de corrido. La tilde marca dónde va la fuerza.</p>
      <Listen text={text} />
      {result && <details>
        <summary>Palabra por palabra</summary>
        <ul className="pairs">
          {result.slow.map((p, i) => (
            <li key={i}>
              <span lang="en">{p.word}</span>
              <b>{p.sound}{p.known ? '' : ' *'}</b>
            </li>
          ))}
        </ul>
        {result.slow.some((p) => !p.known) && <p className="muted small">* aproximado</p>}
      </details>}
      <VoicePractice key={text} />
    </section>
  );
}

const TITLES = { perfect: '¡Perfecto!', good: 'Muy bien', close: 'Casi', wrong: 'A revisar' };

export function RedPen({ correction }: { correction: Correction }) {
  // Sin respuesta no hay nada que marcar: alcanza con mostrar el modelo.
  if (correction.tokens.every((t) => t.text === '___')) return <h2 className="verdict wrong">A repasar</h2>;
  // Si no coincide ni una palabra, marcar una por una confunde más de lo que enseña.
  if (correction.verdict === 'wrong' && correction.tokens.length > 2 && correction.tokens.every((t) => t.status === 'bad')) {
    return <>
      <h2 className="verdict wrong">{TITLES.wrong}</h2>
      <p>Tu respuesta dice otra cosa. Compará con la respuesta modelo.</p>
    </>;
  }
  const issues = [...correction.issues].sort((a, b) => Number(b.type === 'meaning') - Number(a.type === 'meaning'));
  const main = issues.slice(0, 4);
  const remaining = issues.slice(4);
  return (
    <>
      <h2 className={`verdict ${correction.verdict}`}>{TITLES[correction.verdict]}</h2>
      {correction.verdict !== 'perfect' && (
        <p className="diff" aria-label="Tu respuesta corregida">
          {correction.tokens.map((t, i) => (
            <span key={i} className={`tok ${t.status}`}>
              {t.expected && <ins>{t.expected}</ins>}
              {t.status === 'ok' ? t.text : t.text === '___' ? <span className="gap" aria-label="falta">‸</span> : <del>{t.text}</del>}
            </span>
          ))}
        </p>
      )}
      {!!main.length && <ul className="notes">{main.map((issue, i) => <li key={i}>{issue.message}</li>)}</ul>}
      {!!remaining.length && <details>
        <summary>Ver otras marcas ({remaining.length})</summary>
        <ul className="notes">{remaining.map((issue, i) => <li key={i}>{issue.message}</li>)}</ul>
      </details>}
    </>
  );
}

type Point = readonly [number, number];
export interface HandwritingHandle { image: () => string }

/** Guarda los trazos aunque se oculte el lienzo y los vuelve a dibujar si gira la pantalla. */
export function Handwriting({ ref, hidden, long, onChange, disabled }: {
  ref: Ref<HandwritingHandle>;
  hidden: boolean;
  long: boolean;
  onChange: (hasInk: boolean) => void;
  disabled: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Point[][]>([]);
  const active = useRef<{ id: number; points: Point[] } | null>(null);
  const [count, setCount] = useState(0);
  const [expanded, setExpanded] = useState(false);

  function draw(canvas: HTMLCanvasElement) {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(width * ratio);
    const pixelHeight = Math.round(height * ratio);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 2.5;
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.strokeStyle = '#2448b8';
    for (const points of [...strokes.current, ...(active.current ? [active.current.points] : [])]) {
      const [x, y] = points[0];
      ctx.beginPath();
      ctx.moveTo(x * width, y);
      ctx.lineTo(x * width + 0.1, y);
      for (const [px, py] of points.slice(1)) ctx.lineTo(px * width, py);
      ctx.stroke();
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current!;
    draw(canvas);
    const resize = new ResizeObserver(() => draw(canvas));
    resize.observe(canvas);
    return () => resize.disconnect();
  }, []);

  useImperativeHandle(ref, () => ({
    image() {
      const source = canvasRef.current;
      if (!source || !strokes.current.length) return '';
      draw(source);
      const flat = document.createElement('canvas');
      flat.width = source.width;
      flat.height = source.height;
      const ctx = flat.getContext('2d')!;
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, flat.width, flat.height);
      ctx.drawImage(source, 0, 0);
      return flat.toDataURL('image/png').split(',')[1];
    },
  }), []);

  const point = (event: React.PointerEvent<HTMLCanvasElement>): Point => {
    const box = event.currentTarget.getBoundingClientRect();
    return [Math.max(0, Math.min(1, (event.clientX - box.left) / box.width)), Math.max(0, Math.min(box.height, event.clientY - box.top))];
  };

  function changed() {
    setCount(strokes.current.length);
    onChange(strokes.current.length > 0);
  }

  return (
    <div className="hand" hidden={hidden}>
      <canvas
        ref={canvasRef}
        className={expanded ? 'expanded' : long ? 'long-sheet' : undefined}
        role="img"
        aria-label="Hoja para escribir con el dedo o lápiz"
        onPointerDown={(event) => {
          if (disabled || active.current || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          active.current = { id: event.pointerId, points: [point(event)] };
          draw(event.currentTarget);
        }}
        onPointerMove={(event) => {
          if (active.current?.id !== event.pointerId) return;
          active.current.points.push(point(event));
          draw(event.currentTarget);
        }}
        onPointerUp={(event) => {
          if (active.current?.id !== event.pointerId) return;
          strokes.current.push(active.current.points);
          active.current = null;
          changed();
          draw(event.currentTarget);
        }}
        onPointerCancel={(event) => {
          if (active.current?.id !== event.pointerId) return;
          active.current = null;
          draw(event.currentTarget);
        }}
      />
      <div className="hand-actions">
        <button type="button" className="chip" disabled={disabled || !count} onClick={() => {
          strokes.current.pop();
          changed();
          draw(canvasRef.current!);
        }}>Deshacer trazo</button>
        <button type="button" className="chip" disabled={disabled || !count} onClick={() => {
          strokes.current = [];
          changed();
          draw(canvasRef.current!);
        }}>Borrar hoja</button>
        {!expanded && <button type="button" className="chip" disabled={disabled} onClick={() => setExpanded(true)}>Agrandar hoja</button>}
      </div>
    </div>
  );
}

