import { useEffect, useState } from 'react';
import { FavHead } from './Fav';
import { conceptById } from '../content/lab-concepts';
import { wordAnswers, type Word } from '../content/words';
import { findFreshExercise, sentenceTopicIds } from '../domain/bank';
import { catalogWords } from '../domain/catalog';
import { correct, type Correction } from '../domain/correct';
import { isoDay } from '../domain/history';
import { LESSON_LABELS, buildLesson } from '../domain/lesson';
import type { LessonItem } from '../domain/lesson-types';
import { hash } from '../domain/lab/model';
import { seeded } from '../domain/rng';
import { retryKey } from '../domain/scheduler';
import { planPractice } from '../services/practice-plan';
import { newAttemptId, recordWord } from '../services/progress';
import type { State } from '../services/storage';
import { Dictation } from './Dictation';
import { ConceptPractice, ConceptSheet } from './Grammar';
import { Icon } from './icons';
import { OwnSentence } from './Produce';
import { ExerciseTurn, type Turn } from './Practice';
import { Listen, Pronounce, RedPen } from './parts';
import { BankNotes } from './BankNotes';
import { useStore } from './store';
import { Summary } from './Summary';

const seedFor = (day: string, step: number) => parseInt(hash(`${day}:${step}`), 36) % 2 ** 31;

/** La frase de cada paso: el repaso pendiente, una que use la estructura de hoy o una mezcla. */
function turnFor(state: State, item: LessonItem, day: string, step: number): Turn | null {
  const seed = seedFor(day, step);
  if (item.kind === 'review') {
    const target = state.retries.find((entry) => retryKey(entry) === item.ref);
    if (!target) return null;
    const turn = planPractice(state, { mode: 'review', target, direction: target.direction }, Date.now(), seed);
    return turn && { ...turn, id: newAttemptId() };
  }
  const concept = conceptById(item.ref);
  if (concept?.match) {
    const rng = seeded(seed);
    const topics = sentenceTopicIds(state.bank).sort(() => rng() - 0.5);
    const seen = new Set(state.seen);
    for (const topic of topics.slice(0, 25)) {
      const exercise = findFreshExercise(topic, seen, seed, { direction: 'es-en', bank: state.bank, sampleLimit: 12, matches: (entry) => concept.match!.test(entry.en[0]) });
      if (exercise) return { exercise, direction: 'es-en', purpose: 'new', why: item.why, id: newAttemptId() };
    }
  }
  const turn = planPractice(state, { mode: 'mix' }, Date.now(), seed);
  return turn && { ...turn, why: item.why, id: newAttemptId() };
}

export function Lesson({ onExit }: { onExit: () => void }) {
  const { state, update } = useStore();
  const [now] = useState(Date.now);
  const day = isoDay(now);
  const lesson = state.lesson?.day === day ? state.lesson : null;

  useEffect(() => {
    if (!lesson) void update((latest) => ({ lesson: { day, done: 0, items: buildLesson(latest, now, seedFor(day, 0)) } }));
  }, [!lesson]);

  if (!lesson) return <main className="screen"><p role="status">Preparando la clase…</p></main>;
  const advance = () => {
    void update((latest) => latest.lesson ? { lesson: { ...latest.lesson, done: latest.lesson.done + 1 } } : {});
    window.scrollTo(0, 0);
  };
  if (lesson.done >= lesson.items.length) return <Closing since={new Date(day + 'T00:00:00').getTime()} onExit={onExit} />;
  return <Step key={lesson.done} item={lesson.items[lesson.done]} day={day} step={lesson.done} total={lesson.items.length} onNext={advance} onExit={onExit} />;
}

function Step({ item, day, step, total, onNext, onExit }: { item: LessonItem; day: string; step: number; total: number; onNext: () => void; onExit: () => void }) {
  const { state, update } = useStore();
  const [mode, setMode] = useState(state.entryMode);
  const [turn] = useState(() => item.kind === 'review' || item.kind === 'sentence' ? turnFor(state, item, day, step) : null);
  const [practising, setPractising] = useState(false);
  const word = item.kind === 'word' ? catalogWords(state.bank).find((entry) => item.ref === `${entry.id}:es-en` || item.ref === `${entry.id}:en-es`) : undefined;
  const concept = conceptById(item.ref);
  const gone = ((item.kind === 'review' || item.kind === 'sentence') && !turn) || (item.kind === 'word' && !word) ||
    ((item.kind === 'concept' || item.kind === 'production') && !concept);

  // Un repaso ya hecho por otro lado o un dato que no está: se sigue sin trabar la clase.
  useEffect(() => { if (gone) onNext(); }, [gone]);
  if (gone) return null;

  const strip = <p className="lesson-strip">Clase de hoy · paso {step + 1} de {total} · {LESSON_LABELS[item.kind]}{!turn && <span>{item.why}</span>}
    <progress max={total} value={step} aria-label="Avance de la clase" /></p>;

  if (turn) {
    return <>{strip}<ExerciseTurn turn={turn} mode={mode} onMode={(value) => { setMode(value); void update(() => ({ entryMode: value })); }}
      onExit={onExit} onNext={onNext} /></>;
  }
  if (item.kind === 'listen') return <>{strip}<Dictation onExit={onExit} onNext={onNext} /></>;

  return <>{strip}<main className="screen">
    <header className="bar">
      <button type="button" className="icon" onClick={onExit} aria-label="Salir de la clase"><Icon name="close" /></button>
      <h1 tabIndex={-1}>{item.kind === 'word' ? 'Palabra' : concept!.title}</h1>
    </header>
    {word && <WordStep word={word} reverse={item.ref.endsWith(':en-es')} onNext={onNext} />}
    {item.kind === 'concept' && (practising
      ? <ConceptPractice concept={concept!} count={1} onDone={onNext} />
      : <>
        <ConceptSheet concept={concept!} />
        <button type="button" className="primary" onClick={() => setPractising(true)}>Probar con una frase</button>
      </>)}
    {item.kind === 'production' && <OwnSentence concept={concept!} onDone={onNext} />}
  </main></>;
}

function WordStep({ word, reverse, onNext }: { word: Word; reverse: boolean; onNext: () => void }) {
  const { state, update } = useStore();
  const [id] = useState(newAttemptId);
  const [text, setText] = useState('');
  const [result, setResult] = useState<Correction | null>(null);
  const direction = reverse ? 'en-es' as const : 'es-en' as const;
  const key = `${word.id}:${direction}`;

  function check() {
    if (result) return;
    const correction = correct(text, [...wordAnswers(word, reverse), ...(state.accepted[key] ?? [])], reverse ? 'es' : 'en');
    setResult(correction);
    const outcome = correction.verdict === 'perfect' ? 'right' : correction.verdict === 'wrong' ? 'wrong' : 'close';
    void update((latest) => recordWord(latest, key, {
      id, at: Date.now(), topicId: word.topicId, direction, outcome, channel: 'word', guided: false, review: true,
    }, correction.verdict === 'good'));
  }

  return <section className="card">
    <FavHead en={word.en} es={word.es} note={word.note} from="Palabras"><p className="muted small">{reverse ? 'Decí en español:' : 'Decí en inglés:'}</p></FavHead>
    <h2 lang={reverse ? 'en' : 'es'}>{reverse ? word.en : word.es}</h2>
    {reverse && <Listen text={word.en} />}
    <form onSubmit={(event) => { event.preventDefault(); check(); }}>
      <label className="sr-only" htmlFor="lesson-word">Tu respuesta</label>
      <input id="lesson-word" lang={reverse ? 'es' : 'en'} value={text} readOnly={!!result} maxLength={100} autoCorrect="off"
        autoCapitalize="none" spellCheck={false} autoComplete="off" onChange={(event) => setText(event.target.value)} />
      {!result && <button type="submit" className="primary">{text.trim() ? 'Corregir' : 'No la sé'}</button>}
    </form>
    {result && <div aria-live="polite">
      <RedPen correction={result} />
      <p>Respuesta: <b>{reverse ? word.es : word.en}</b></p>
      {word.personal ? <>
        <BankNotes notes={word.personal} direction={direction} answer={text} />
        <Pronounce text={word.en} guide={word.personal.pronunciation} />
      </> : !reverse && <Listen text={word.en} />}
      <button type="button" className="primary" onClick={onNext}>Seguir</button>
    </div>}
  </section>;
}

function Closing({ since, onExit }: { since: number; onExit: () => void }) {
  const { state } = useStore();
  const tomorrow = Date.now() + 86_400_000;
  const sentences = state.retries.filter((entry) => entry.dueAt !== undefined && entry.dueAt <= tomorrow).length;
  const words = Object.values(state.words).filter((card) => card.due <= tomorrow).length;
  return <>
    <Summary since={since} onClose={onExit} />
    <section className="card lesson-homework">
      <h2>Clase terminada</h2>
      <p>Para mañana vuelven {sentences} {sentences === 1 ? 'frase' : 'frases'} y {words} {words === 1 ? 'palabra' : 'palabras'}.</p>
    </section>
  </>;
}
