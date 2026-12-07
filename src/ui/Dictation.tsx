import { useEffect, useRef, useState } from 'react';
import { findFreshExercise, nextExercise, TOPIC_IDS } from '../domain/bank';
import { correct, type Correction } from '../domain/correct';
import { dictationKey, newAttemptId, recordDictation } from '../services/progress';
import { canSpeak } from '../services/speech';
import type { State } from '../services/storage';
import { Listen, Pronounce, RedPen } from './parts';
import { useStore } from './store';
import { Icon } from './icons';

function draw(state: State, previousId?: string) {
  const seed = Math.floor(Math.random() * 2 ** 31);
  const direction = 'en-es';
  const seen = new Set(state.seen.filter((key) => key.startsWith('dictation:')).map((key) => key.replace(/^dictation:/, 'en-es:')));
  const index = seed % TOPIC_IDS.length;
  const topics = [...TOPIC_IDS.slice(index), ...TOPIC_IDS.slice(0, index)];
  for (const topic of topics) {
    const fresh = findFreshExercise(topic, seen, seed, { direction, previousId });
    if (fresh) return { exercise: fresh, id: newAttemptId() };
  }
  return { exercise: nextExercise(topics[0], seen, seed, undefined, { direction, previousId }), id: newAttemptId() };
}

export function Dictation({ onExit }: { onExit: () => void }) {
  const { state, update } = useStore();
  const [turn, setTurn] = useState(() => draw(state));
  const [text, setText] = useState('');
  const [result, setResult] = useState<Correction | null>(null);
  const [saving, setSaving] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const recorded = useRef(false);
  const { exercise, id } = turn;
  const source = exercise.en[0];
  const repeated = state.seen.includes(dictationKey(exercise));

  useEffect(() => {
    heading.current?.focus();
    return () => window.speechSynthesis?.cancel();
  }, [id]);
  useEffect(() => {
    if (result) feedback.current?.focus();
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
        <p>Escuchá la frase y escribí en inglés tal como la oís.</p>
        <Listen key={id} text={source} hideTranscript />
      </section>
      <form onSubmit={(event) => { event.preventDefault(); if (text.trim()) check(text); }}>
        <label className="sr-only" htmlFor="dictation">Lo que escuchaste</label>
        <textarea id="dictation" className="paper" rows={3} value={text} readOnly={!!result} lang="en" maxLength={500}
          spellCheck={false} autoCorrect="off" autoComplete="off" onChange={(event) => setText(event.target.value)} />
        {!result && <div className="row">
          <button type="submit" className="primary" disabled={!text.trim()}>Corregir</button>
          <button type="button" className="secondary" onClick={() => check('')}>Ver la frase</button>
        </div>}
      </form>
      {result && <div ref={feedback} tabIndex={-1} className="feedback" aria-live="polite">
        <RedPen correction={result} />
        <p className="card model" lang="en">{source}</p>
        <Pronounce text={source} pastRead={exercise.pastRead} />
        <button type="button" className="primary" disabled={saving} onClick={() => {
          recorded.current = false;
          setTurn(draw(state, exercise.id));
          setText('');
          setResult(null);
        }}>Siguiente dictado</button>
      </div>}
    </> : <p className="card">El dictado necesita una voz de inglés del navegador. Podés volver a la práctica escrita.</p>}
  </main>;
}
