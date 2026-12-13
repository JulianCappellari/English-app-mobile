/**
 * «Clase de hoy»: repaso, un foco, práctica mezclada, producción y escucha, dentro de un presupuesto de tiempo.
 * Puro y determinista: el mismo estado, día y semilla dan la misma clase.
 */
import { CONCEPTS, type Concept } from '../content/lab-concepts';
import { type LessonItem, type LessonKind, MAX_LESSON_ITEMS } from './lesson-types';
import { retention, retryDue, retryKey, type Heard, type Retry, type Skill, type WordCard } from './scheduler';
import { seeded } from './rng';

export interface LessonSource {
  answered: number;
  goal: number;
  exam: { minutes: number } | null;
  retries: Retry[];
  words: Record<string, WordCard>;
  listening: Heard[];
  structures: Record<string, Skill>;
  attempts: { at: number; channel: string }[];
}

const DEFAULT_SECONDS: Record<LessonKind, number> = { review: 45, sentence: 45, word: 15, listen: 30, concept: 60, production: 75 };

/** Segundos reales por tipo, tomados de las pausas entre tus respuestas; sin datos, los de fábrica. */
export function secondsPerItem(attempts: { at: number; channel: string }[]): Record<LessonKind, number> {
  const gaps: Record<string, number[]> = {};
  const sorted = [...attempts].sort((a, b) => a.at - b.at);
  for (let i = 1; i < sorted.length; i++) {
    const seconds = (sorted[i].at - sorted[i - 1].at) / 1000;
    if (seconds >= 3 && seconds <= 240 && sorted[i].channel === sorted[i - 1].channel) (gaps[sorted[i].channel] ??= []).push(seconds);
  }
  const median = (list: number[] | undefined, fallback: number) => {
    if (!list || list.length < 5) return fallback;
    const ordered = [...list].sort((a, b) => a - b);
    return Math.round(Math.min(150, Math.max(8, ordered[Math.floor(ordered.length / 2)])));
  };
  const sentence = median(gaps.keyboard, DEFAULT_SECONDS.sentence);
  return { ...DEFAULT_SECONDS, review: sentence, sentence, word: median(gaps.word, DEFAULT_SECONDS.word), listen: median(gaps.dictation, DEFAULT_SECONDS.listen) };
}

export const lessonMinutes = (state: Pick<LessonSource, 'goal' | 'exam'>) => state.exam?.minutes ?? Math.min(20, Math.max(8, Math.round(state.goal * 0.8)));

const practicable = CONCEPTS.filter((concept) => concept.match);

/** El concepto que más conviene: el que más te cuesta con datos suficientes; si no, el siguiente sin ver. */
export function pickFocus(state: Pick<LessonSource, 'structures'>, now: number, seed: number): { concept: Concept; why: string } {
  const weak = practicable.flatMap((concept) => {
    const skill = state.structures[concept.id];
    return skill && skill.seen >= 3 ? [{ concept, value: retention(skill, now) }] : [];
  }).sort((a, b) => a.value - b.value)[0];
  if (weak && weak.value < 0.75) return { concept: weak.concept, why: `Es lo que más te está costando (${Math.round(weak.value * 100)} % estimado).` };
  const unseen = practicable.filter((concept) => !state.structures[concept.id]);
  if (unseen.length) return { concept: unseen[0], why: 'Todavía no la trabajamos.' };
  const oldest = [...practicable].sort((a, b) => state.structures[a.id].lastAt - state.structures[b.id].lastAt);
  return { concept: oldest[Math.floor(seeded(seed)() * 3) % oldest.length], why: 'Hace rato que no la ves.' };
}

export function buildLesson(state: LessonSource, now: number, seed: number): LessonItem[] {
  const seconds = secondsPerItem(state.attempts);
  const budget = lessonMinutes(state) * 60;
  const { concept, why } = pickFocus(state, now, seed);

  const sentences: LessonItem[] = state.retries.filter((target) => retryDue(target, state.answered, now))
    .sort((a, b) => (a.dueAt ?? 0) - (b.dueAt ?? 0))
    .map((target) => ({ kind: 'review' as const, ref: retryKey(target), why: 'No salió la vez pasada.' }));
  const words: LessonItem[] = Object.entries(state.words).filter(([, card]) => card.due <= now)
    .sort(([, a], [, b]) => a.due - b.due)
    .map(([ref]) => ({ kind: 'word' as const, ref, why: 'Ya toca repasarla.' }));

  // El núcleo no se recorta: el foco aparece en la ficha, dos frases y la producción.
  const card: LessonItem = { kind: 'concept', ref: concept.id, why };
  const focus: LessonItem = { kind: 'sentence', ref: concept.id, why: `Para usar «${concept.title}».` };
  const production: LessonItem = { kind: 'production', ref: concept.id, why: 'Ahora te toca armarla a vos.' };
  const listens = [1, 2].map((n) => ({ kind: 'listen' as const, ref: 'n' + n, why: 'Para entrenar el oído.' }));
  const cost = (items: LessonItem[]) => items.reduce((sum, item) => sum + seconds[item.kind], 0);
  let left = budget - cost([card, focus, focus, production, ...listens]);

  // Calentamiento: hasta la mitad de lo que queda va a lo vencido.
  const warmup: LessonItem[] = [];
  let reviewBudget = left * 0.6;
  const queue = [...sentences.slice(0, 4), ...words.slice(0, 12)];
  for (const item of queue) {
    if (seconds[item.kind] > reviewBudget) continue;
    reviewBudget -= seconds[item.kind];
    left -= seconds[item.kind];
    warmup.push(item);
  }

  // Práctica: frases del foco intercaladas con mezcla de otros temas.
  const practice: LessonItem[] = [focus];
  let turn = 0;
  while (left >= seconds.sentence && practice.length < 10) {
    practice.push(turn++ % 2 === 0
      ? { kind: 'sentence', ref: 'mix', why: 'Mezclamos temas para que no sea de memoria.' }
      : focus);
    left -= seconds.sentence;
  }
  practice.push(practice.at(-1)!.ref === 'mix' ? focus : { kind: 'sentence', ref: 'mix', why: 'Mezclamos temas para que no sea de memoria.' });
  if (practice.filter((item) => item.ref === concept.id).length < 2) practice.push(focus);

  return [...warmup, card, ...practice, production, ...listens].slice(0, MAX_LESSON_ITEMS);
}

export const LESSON_LABELS: Record<LessonKind, string> = {
  review: 'Repaso', word: 'Palabra', concept: 'La regla de hoy', sentence: 'Práctica', production: 'Producción', listen: 'Escucha',
};

export const estimateMinutes = (items: LessonItem[], attempts: LessonSource['attempts']) => {
  const seconds = secondsPerItem(attempts);
  return Math.max(1, Math.round(items.reduce((sum, item) => sum + seconds[item.kind], 0) / 60));
};
