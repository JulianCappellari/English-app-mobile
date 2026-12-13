import { useEffect, useRef, useState } from 'react';
import { FavHead } from './Fav';
import { DICTATION_LEVELS } from '../domain/coach';
import { correct, type Correction } from '../domain/correct';
import { planDictation } from '../services/practice-plan';
import { dictationKey, newAttemptId, recordDictation } from '../services/progress';
import { canSpeak } from '../services/speech';
import type { State } from '../services/storage';
import { Listen, Pronounce, RedPen } from './parts';
import { useStore } from './store';
import { Icon } from './icons';

function draw(state: State, previousId?: string) {
  return { ...planDictation(state, Math.floor(Math.random() * 2 ** 31), Date.now(), previousId), id: newAttemptId() };
}

/** Con `onNext` hace un solo dictado (dentro de la clase). */
export function Dictation({ onExit, onNext }: { onExit: () => void; onNext?: () => void }) {
  const { state, update } = useStore();
  const [turn, setTurn] = useState(() => draw(state));
  const [text, setText] = useState('');
  const [result, setResult] = useState<Correction | null>(null);
  const [saving, setSaving] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const recorded = useRef(false);
  const { exercise, id, level, review } = turn;
  const source = exercise.en[0];
  const repeated = state.seen.includes(dictationKey(exercise));

  useEffect(() => {
    heading.current?.focus();
    return () => window.speechSynthesis?.cancel();
  }, [id]);
  useEffect(() => {
    if (result) { window.scrollTo(0, 0); feedback.current?.focus({ preventScroll: true }); };
  }, [result]);

  function check(answer: string) {
    if (recorded.current) return;
    recorded.current = true;
    const correction = correct(answer, [source], 'en', undefined, true);
    const at = Date.now();
    setResult(correction);
    setSaving(true);
    void update((latest) => recordDictation(latest, exercise, {
      id, at, topicId: exercise.topicId, direction: 'en-es', channel: 'dictation',
      outcome: correction.verdict === 'perfect' ? 'right' : correction.verdict === 'wrong' ? 'wrong' : 'close',
      guided: false, review: repeated,
    })).finally(() => setSaving(false));
  }

  return <main className="screen">
    <header className="bar">
      <button type="button" className="icon" onClick={onExit} aria-label="Salir de la práctica"><Icon name="close" /></button>
      <h1 ref={heading} tabIndex={-1}>Dictado</h1>
    </header>
    {canSpeak() ? <>
      <section className="card">
        <FavHead en={source} es={exercise.es[0]} from="Dictado"><p>Escuchá la frase y escribí en inglés tal como la oís.</p></FavHead>
        <p className="muted small">{review
          ? 'Vuelve una frase que antes no salió.'
          : `Ahora: ${DICTATION_LEVELS[level].label}. Dos aciertos seguidos las alargan; un error las acorta.`}</p>
        <Listen key={id} text={source} hideTranscript />
      </section>
      {!result ? (
        <form onSubmit={(event) => { event.preventDefault(); if (text.trim()) check(text); }}>
          <label className="sr-only" htmlFor="dictation">Lo que escuchaste</label>
          <textarea id="dictation" className="paper" rows={3} value={text} enterKeyHint="enter" lang="en" maxLength={600}
            spellCheck={false} autoCorrect="off" autoComplete="off" onChange={(event) => setText(event.target.value)} />
          <div className="row">
            <button type="submit" className="primary" disabled={!text.trim()}>Corregir</button>
            <button type="button" className="secondary" onClick={() => check('')}>Ver la frase</button>
          </div>
        </form>
      ) : text.trim() && <p className="muted small">Escribiste: <span lang="en">{text}</span></p>}
      {result && <div ref={feedback} tabIndex={-1} className="feedback" aria-live="polite">
        <RedPen correction={result} />
        <p className="card model" lang="en">{source}</p>
        <Pronounce text={source} pastRead={exercise.pastRead} guide={exercise.personal?.pronunciation} />
        <button type="button" className="primary" disabled={saving} onClick={() => {
          if (onNext) return onNext();
          recorded.current = false;
          setTurn(draw(state, exercise.id));
          setText('');
          setResult(null);
        }}>{onNext ? 'Seguir' : 'Siguiente dictado'}</button>
      </div>}
    </> : <><p className="card">El dictado necesita una voz de inglés del navegador. Podés volver a la práctica escrita.</p>
      {onNext && <button type="button" className="primary" onClick={onNext}>Seguir</button>}</>}
  </main>;
}
