import { useState } from 'react';
import { conceptById } from '../content/lab-concepts';
import { correct, type Correction } from '../domain/correct';
import { halfAnswer, reflection } from '../domain/hints';
import type { Lang } from '../domain/types';
import { RedPen } from './parts';

/** Por qué está mal, con la regla a mano. */
export function Why({ correction }: { correction: Correction }) {
  if (!correction.why?.length) return null;
  return <section className="card why">
    <h3>Por qué</h3>
    {correction.why.map((entry) => {
      const concept = conceptById(entry.concept);
      return <div key={entry.id}>
        <p>{entry.explain}</p>
        <p className="contrast-pair"><span className="bad">✗ {entry.wrong}</span><span className="good">✓ {entry.right}</span></p>
        {concept && <details>
          <summary>Ver la regla: {concept.title}</summary>
          <p>{concept.rule}</p>
          <p className="muted small">{concept.why}</p>
          <ul className="notes">{concept.examples.map(([en, spanish]) => <li key={en}><b lang="en">{en}</b> {spanish}</li>)}</ul>
        </details>}
      </div>;
    })}
  </section>;
}

/** Los escalones de pista antes de mostrar la corrección. */
export function Hints({ correction, lang }: { correction: Correction; lang: Lang }) {
  const [step, setStep] = useState(1);
  const located = correction.tokens.some((token) => token.status === 'ok');
  const half = halfAnswer(correction);
  const top = half.length ? 3 : located ? 2 : 1;
  return <>
    <p>{reflection(correction, lang)}</p>
    {step > 1 && located && <p className="zones">{correction.tokens.map((token, i) => <span key={i} className={token.status === 'ok' ? undefined : 'mark'}>
      {token.text === '___' ? '(falta algo)' : token.text}{' '}
    </span>)}</p>}
    {step > 2 && <ul className="notes">{half.map((line, i) => <li key={i}>{line}</li>)}</ul>}
    {step < top && <button type="button" className="chip" onClick={() => setStep(step === 1 && !located ? 3 : step + 1)}>
      {step === 1 && located ? 'Otra pista: dónde está' : 'Otra pista: cómo empieza'}
    </button>}
  </>;
}

/** Escribir la frase correcta sin mirarla. No cambia la nota: es para que quede. */
export function Rewrite({ answer, lang, onClose }: { answer: string; lang: Lang; onClose: () => void }) {
  const [text, setText] = useState('');
  const [result, setResult] = useState<Correction | null>(null);
  const passed = result && (result.verdict === 'perfect' || result.verdict === 'good');
  return <section className="card" aria-live="polite">
    <h3>Escribila bien, sin mirar</h3>
    <form onSubmit={(event) => { event.preventDefault(); if (text.trim()) setResult(correct(text, [answer], lang)); }}>
      <label className="sr-only" htmlFor="rewrite">Frase corregida</label>
      <textarea id="rewrite" className="paper" rows={3} lang={lang} value={text} maxLength={1500} autoCorrect="off" spellCheck={false}
        autoComplete="off" onChange={(event) => { setText(event.target.value); setResult(null); }} />
      {!passed && <button type="submit" className="primary" disabled={!text.trim()}>Revisar</button>}
    </form>
    {passed && <p role="status"><b>¡Así se escribe!</b></p>}
    {result && !passed && <RedPen correction={result} />}
    <button type="button" className="secondary" onClick={onClose}>{passed ? 'Volver a la corrección' : 'Ver la corrección de nuevo'}</button>
  </section>;
}
