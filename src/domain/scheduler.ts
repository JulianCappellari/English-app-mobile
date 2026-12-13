import type { Rng } from './rng';
import { firstReview, nextMemory, retrievability, type Grade, type Memory } from './fsrs';
import type { IssueType } from './correct';
import type { Direction } from './types';

/** Dominio por tema: estimación bayesiana (Beta) con olvido, para priorizar lo flojo. */
export interface Skill { hits: number; misses: number; seen: number; lastAt: number }
export interface Retry {
  topicId: string;
  patternId: string;
  after: number;
  direction?: Direction;
  focus?: IssueType;
  cue?: 'negation';
  /** Réplica concreta de una conversación. */
  line?: string;
  dueAt?: number;
  stage?: number;
}
export interface WordCard {
  ease: number; interval: number; reps: number; due: number;
  /** Memoria según FSRS. Las tarjetas anteriores no la traen y se estima de su plazo. */
  stability?: number; difficulty?: number; last?: number;
  /** Veces que no salió. */
  lapses?: number;
}

export type Outcome = 'right' | 'close' | 'wrong';
const DECAY = 0.92;
const DAY = 86_400_000;

export const mastery = (s?: Skill) => (s ? (s.hits + 1) / (s.hits + s.misses + 2) : 0);

/** El dominio que no se usa vuelve de a poco hacia "no sé" (0,5). */
export const retention = (s: Skill | undefined, now: number) =>
  s ? 0.5 + (mastery(s) - 0.5) * Math.exp(-Math.max(0, now - s.lastAt) / (90 * DAY)) : 0;

/** `weight` es cuánto prueba esta respuesta: menos si hubo pista o la acababas de ver. */
export function updateSkill(skill: Skill | undefined, outcome: Outcome, now: number, weight = 1): Skill {
  const s = skill ?? { hits: 0, misses: 0, seen: 0, lastAt: 0 };
  const gain = outcome === 'right' ? 1 : outcome === 'close' ? 0.5 : 0;
  return { hits: s.hits * DECAY + gain * weight, misses: s.misses * DECAY + (1 - gain) * weight, seen: s.seen + 1, lastAt: now };
}

/** Cambia un acierto pleno a práctica con ayuda sin volver a contar el intento. */
export function discountAssisted(skill: Skill, later: number): Skill {
  const half = 0.5 * DECAY ** later;
  return { ...skill, hits: Math.max(0, skill.hits - half), misses: skill.misses + half };
}

/** Elige el próximo tema: debilidad + tiempo sin verlo + novedad, sin repetir el anterior. */
export function chooseTopic(topicIds: string[], skills: Record<string, Skill>, previous: string | undefined, now: number, rng: Rng): string {
  const pool = topicIds.length > 1 ? topicIds.filter((id) => id !== previous) : topicIds;
  const weights = pool.map((id) => {
    const s = skills[id];
    if (!s) return 1.6;
    const weakness = 1 - retention(s, now);
    const staleness = Math.min(Math.max(0, now - s.lastAt) / (3 * DAY), 1);
    return 0.15 + weakness * weakness * 4 + staleness;
  });
  let roll = rng() * weights.reduce((a, b) => a + b, 0);
  return pool.find((_, i) => (roll -= weights[i]) <= 0) ?? pool[pool.length - 1];
}

/** Un error vuelve unas consignas después, con la misma estructura y palabras nuevas. */
export const scheduleRetry = (queue: Retry[], topicId: string, patternId: string, answered: number): Retry[] =>
  [...queue.filter((r) => r.patternId !== patternId), { topicId, patternId, after: answered + 4 }].slice(-20);

// Una réplica es una sola frase: se identifica por ella, sin importar en qué falló.
export const retryKey = (retry: Retry) => retry.line
  ? `${retry.patternId}/${retry.direction ?? ''}/${retry.line}`
  : `${retry.patternId}/${retry.direction ?? ''}/${retry.focus ?? ''}/${retry.cue ?? ''}`;
export const retryDue = (retry: Retry, answered: number, now: number) =>
  retry.after <= answered || (retry.dueAt !== undefined && retry.dueAt <= now);
export const dueRetry = (queue: Retry[], answered: number, topicIds: string[], now = Date.now(), direction?: Direction) =>
  queue.find((r) => retryDue(r, answered, now) && topicIds.includes(r.topicId) && (!direction || !r.direction || r.direction === direction));

/** En «Practicar mis errores» van primero los vencidos, que son los que cuenta el aviso del inicio. */
export function nextReview(queue: Retry[], answered: number, now: number, previous?: Retry, first = false): Retry | undefined {
  const pool = previous ? queue.filter((r) => retryKey(r) !== retryKey(previous)) : queue;
  return pool.find((r) => retryDue(r, answered, now)) ?? (first ? pool[0] : undefined);
}

export function updateRetries(queue: Retry[], target: Retry, outcome: Outcome, answered: number, now: number): Retry[] {
  const key = retryKey(target);
  const existing = queue.find((retry) => retryKey(retry) === key);
  const others = queue.filter((retry) => retryKey(retry) !== key);
  if (outcome !== 'right') {
    return [...others, { ...target, stage: 0, after: answered + 4, dueAt: now + DAY }].slice(-40);
  }
  if (!existing || !retryDue(existing, answered, now)) return queue;
  const stage = (existing.stage ?? 0) + 1;
  if (stage >= 3) return others;
  return [...others, { ...target, stage, after: Number.MAX_SAFE_INTEGER, dueAt: now + (stage === 1 ? 3 : 7) * DAY }];
}

const memoryOf = (card: WordCard): Memory & { last: number } => ({
  stability: card.stability ?? Math.max(card.interval, 0.5),
  difficulty: card.difficulty ?? Math.min(10, Math.max(1, 5 + (2.5 - card.ease) * 3)),
  last: card.last ?? card.due - card.interval * DAY,
});

/** Probabilidad que FSRS le daba a recordar esta tarjeta en este momento. */
export function expectedRecall(card: WordCard, now: number): number {
  const memory = memoryOf(card);
  return retrievability((now - memory.last) / DAY, memory.stability);
}

/** Una palabra que se traba: varios fallos y sin acierto desde el último. */
export const isStuck = (card: WordCard | undefined) => !!card && (card.lapses ?? 0) >= 4 && card.reps === 0;

/** Repetición espaciada de palabras sueltas con FSRS. Lo que no salió vuelve a los diez minutos. */
export function reviewWord(card: WordCard | undefined, outcome: Outcome, now: number, pace = 1, minor = false): WordCard {
  const c = card ?? { ease: 2.5, interval: 0, reps: 0, due: 0 };
  // Un «casi» solo por tilde o tipeo cuenta como recordado; si falló otra cosa, no se acordaba.
  const passed = outcome === 'right' || (outcome === 'close' && minor);
  const grade: Grade = passed ? 3 : 1;
  const before = card && memoryOf(card);
  const memory = before ? nextMemory(before, grade, (now - before.last) / DAY) : firstReview(grade);
  const next = { ...c, ...memory, last: now };
  const ease = Math.min(3, Math.max(1.3, c.ease + (passed ? 0.05 : outcome === 'close' ? -0.1 : -0.2)));
  if (outcome === 'wrong') return { ...next, ease, interval: 0, reps: 0, lapses: (c.lapses ?? 0) + 1, due: now + 10 * 60_000 };
  if (!passed) return { ...next, ease, due: now + 10 * 60_000 };
  // El primer acierto se confirma al día siguiente; desde ahí el plazo lo marca FSRS. El ritmo personal estira o acorta, pero un acierto nunca deja el plazo igual o menor.
  const interval = c.reps === 0 ? 1 : Math.min(365, Math.max(c.interval + 1, Math.round(memory.stability * pace)));
  return { ...next, ease, interval, reps: c.reps + 1, due: now + interval * DAY };
}

/** Primero lo vencido (más atrasado antes), después palabras nuevas, al final lo más próximo. */
export function nextWord<T extends { id: string }>(words: T[], cards: Record<string, WordCard>, previous: string | undefined, now: number, rng: Rng): T {
  const pool = words.length > 1 ? words.filter((w) => w.id !== previous) : words;
  const due = pool.filter((w) => cards[w.id] && cards[w.id].due <= now).sort((a, b) => cards[a.id].due - cards[b.id].due);
  if (due.length) return due[0];
  const fresh = pool.filter((w) => !cards[w.id]);
  if (fresh.length) return fresh[Math.floor(rng() * fresh.length)];
  return [...pool].sort((a, b) => cards[a.id].due - cards[b.id].due)[0];
}

/** Una frase de dictado que no salió: se guarda tal cual para volver a escucharla. */
export interface Heard { id: string; topicId: string; patternId: string; en: string; pastRead?: boolean; stage: number; dueAt: number }

/** Si falla vuelve a los pocos minutos; cada acierto al vencer la aleja y al tercero sale de la lista. */
export function updateHeard(queue: Heard[], item: Omit<Heard, 'stage' | 'dueAt'>, outcome: Outcome, now: number): Heard[] {
  const existing = queue.find((entry) => entry.en === item.en);
  const others = queue.filter((entry) => entry.en !== item.en);
  if (outcome !== 'right') return [...others, { ...item, stage: 0, dueAt: now + 3 * 60_000 }].slice(-20);
  if (!existing || existing.dueAt > now) return queue;
  const stage = existing.stage + 1;
  return stage >= 3 ? others : [...others, { ...existing, stage, dueAt: now + (stage === 1 ? 1 : 4) * DAY }];
}

/** Repasos a tiempo necesarios antes de tocar los plazos. */
export const ENOUGH_RECALLS = 15;

/**
 * Cuánto recordás de verdad: solo cuentan las palabras que volvieron al vencer, después de un día o más.
 * Se busca recordar entre 8 y 9 de cada 10. Por debajo se acortan los plazos y muy por encima se alargan;
 * la franja del medio no cambia nada, para que no oscile. El historial viene del más nuevo al más viejo.
 */
export function recallPace(history: readonly { recall?: true; outcome: string }[]) {
  const tests = history.filter((entry) => entry.recall).slice(0, 40);
  const right = tests.reduce((sum, entry) => sum + (entry.outcome === 'right' ? 1 : entry.outcome === 'close' ? 0.5 : 0), 0);
  const rate = tests.length ? right / tests.length : 0;
  const pace = tests.length < ENOUGH_RECALLS ? 1 : rate < 0.7 ? 0.7 : rate < 0.8 ? 0.85 : rate <= 0.92 ? 1 : rate <= 0.96 ? 1.15 : 1.3;
  return { tests: tests.length, right: tests.filter((entry) => entry.outcome === 'right').length, pace };
}
