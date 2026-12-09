import { conceptById } from '../content/lab-concepts';
import { topicById } from '../content/topics';
import { curatedFor, findFreshExercise, lineById, nextExercise, patternCount, promptKey, promptSeen, textsFor, TOPIC_IDS } from '../domain/bank';
import { DICTATION_LEVELS, dictationLevel, difficultyOf, levelFor, mixedDirection, pickByLevel, planTopic } from '../domain/coach';
import { hasNegation } from '../domain/correct';
import { matchesComprehension } from '../domain/lab/comprehension';
import { isDue, ranked } from '../domain/lab/model';
import { pick, seeded, type Rng } from '../domain/rng';
import { retryDue, retryKey, type Retry } from '../domain/scheduler';
import type { Direction, Exercise } from '../domain/types';
import { dictationKey, skillKey } from './progress';
import type { State } from './storage';

export type TranslationSession = { mode: 'mix' } | { mode: 'topic'; topicId: string } | { mode: 'texts' } |
  { mode: 'review'; target?: Retry; direction?: Direction };

export interface PlannedTurn {
  exercise: Exercise;
  direction: Direction;
  purpose: 'new' | 'review' | 'repeat' | 'difficulty';
  target?: Retry;
  why?: string;
}

const EMPTY_SEEN = new Set<string>();

function pickText(exercises: Exercise[], direction: Direction, seen: ReadonlySet<string>, previousId: string | undefined, rng: Rng) {
  if (!exercises.length) return undefined;
  const fresh = exercises.filter((item) => item.id !== previousId && !promptSeen(item, direction, seen));
  const alternatives = exercises.filter((item) => item.id !== previousId);
  return pick(rng, fresh.length ? fresh : alternatives.length ? alternatives : exercises);
}

/** Un repaso vuelve sobre la misma estructura, texto o réplica. Sólo se repite al agotarse las variantes. */
function exerciseForRetry(target: Retry, direction: Direction, seen: ReadonlySet<string>, previousId: string | undefined, seed: number, rng: Rng) {
  if (target.line) return lineById(target.topicId, target.line);
  const matches = target.cue === 'negation' ? (exercise: Exercise) => hasNegation(exercise.en[0], 'en') : undefined;
  if (target.patternId.endsWith('.text')) {
    const texts = textsFor(target.topicId);
    const negative = matches ? texts.filter(matches) : texts;
    return pickText(negative.length ? negative : texts, direction, seen, previousId, rng);
  }
  const options = { direction, previousId, patternId: target.patternId, matches };
  const search = (filter: typeof matches) => findFreshExercise(target.topicId, seen, seed, { ...options, matches: filter })
    ?? findFreshExercise(target.topicId, EMPTY_SEEN, seed, { ...options, matches: filter })
    ?? (previousId ? findFreshExercise(target.topicId, EMPTY_SEEN, seed, { ...options, previousId: undefined, matches: filter }) : undefined);
  // Algunos respaldos anteriores guardaban la pista de negación incluso para consignas afirmativas.
  return search(matches) ?? (matches ? search(undefined) : undefined);
}

export function canReview(target: Retry): boolean {
  if (target.line) return Boolean(lineById(target.topicId, target.line));
  if (target.patternId.endsWith('.text')) return textsFor(target.topicId).length > 0;
  if (target.patternId.endsWith('.curated')) return curatedFor(target.topicId).length > 0;
  const index = Number(target.patternId.split('.').at(-1));
  return Number.isInteger(index) && index >= 0 && index < patternCount(target.topicId);
}

export const skillForDirection = (state: State, topic: string, direction: Direction) =>
  state.directionSkills[skillKey(topic, direction)];

/** Misma entrada, reloj y semilla producen el mismo turno. Los identificadores se crean al mostrarlo. */
export function planPractice(state: State, session: TranslationSession, now: number, seed: number, previous?: PlannedTurn): PlannedTurn | null {
  const rng = seeded(seed);
  const seen = new Set(state.seen);
  const previousId = previous?.exercise.id;
  const history = state.attempts.filter((entry) => entry.channel === 'keyboard' || entry.channel === 'hand');
  const configured = session.mode === 'review' ? session.direction : state.direction === 'mixed' ? undefined : state.direction;
  const direction = configured ?? mixedDirection(history.filter((entry) => !entry.conversation && !entry.review).map((entry) => entry.direction), rng);
  const options = { direction, previousId };

  if (session.mode === 'texts') {
    const exercise = pickText(textsFor(), direction, seen, previousId, rng);
    return exercise ? { exercise, direction, purpose: promptSeen(exercise, direction, seen) ? 'repeat' : 'new' } : null;
  }

  const topics = session.mode === 'topic' ? [session.topicId] : TOPIC_IDS;
  if (session.mode === 'topic' && !TOPIC_IDS.includes(session.topicId)) return null;
  const previousRetry = previous?.target && retryKey(previous.target);
  const available = state.retries.filter((target) => topics.includes(target.topicId) &&
    (!configured || !target.direction || target.direction === configured) && retryKey(target) !== previousRetry);
  const due = available.filter((target) => retryDue(target, state.answered, now));
  const manual = session.mode === 'review' && !previous;
  const selected = manual && session.target && (!configured || !session.target.direction || configured === session.target.direction)
    ? session.target : undefined;
  const retries = selected ? [selected, ...due.filter((target) => retryKey(target) !== retryKey(selected))]
    : manual ? [...due, ...available.filter((target) => !retryDue(target, state.answered, now))]
      : due;
  for (const target of retries) {
    const reviewDirection = target.direction ?? direction;
    const exercise = exerciseForRetry(target, reviewDirection, seen, previousId, seed, rng);
    if (exercise) return { exercise, direction: reviewDirection, purpose: 'review', target };
  }
  if (session.mode === 'review') return null;

  const skills = Object.fromEntries(topics.map((topic) => [topic, skillForDirection(state, topic, direction)]));
  const recent = [...new Set([previous?.exercise.topicId, ...history.slice(0, 8).map((entry) => entry.topicId)])]
    .filter((id): id is string => !!id).slice(0, 4);
  const plan = planTopic(topics, skills, recent, now, rng);
  const otherTopics = topics.filter((topic) => topic !== plan.topic);
  const freshTopics = otherTopics.filter((topic) => !recent.includes(topic));

  if (session.mode === 'mix' && previous?.purpose !== 'difficulty' && rng() < 0.3) {
    const pending = ranked(state.lab.items.filter((item) => isDue(item, now) && (direction === 'en-es'
      ? /^understand:(?:negation|quantity|modality|tense)$/.test(item.key)
      : conceptById(item.conceptId)?.match)), now);
    const eligible = [plan.topic, ...freshTopics];
    const from = Math.floor(rng() * eligible.length);
    const sampled = [...eligible.slice(from), ...eligible.slice(0, from)].slice(0, 6);
    for (const item of pending.slice(0, 3)) {
      const match = conceptById(item.conceptId)?.match;
      for (const topic of sampled) {
        const exercise = findFreshExercise(topic, seen, seed, { ...options, sampleLimit: 12, matches: (entry) => direction === 'en-es'
          ? matchesComprehension(item.key, entry.en[0]) : !!match?.test(entry.en[0]) });
        if (exercise) return { exercise, direction, purpose: 'difficulty', why: `Para practicar «${item.title}» en otra frase.` };
      }
    }
  }

  for (const topic of [plan.topic, ...freshTopics, ...otherTopics.filter((id) => recent.includes(id))]) {
    const first = findFreshExercise(topic, seen, seed, options);
    if (!first) continue;
    const level = levelFor(skills[topic], now);
    const recentPattern = previous?.exercise.topicId === topic ? previous.exercise.patternId
      : history.find((entry) => entry.topicId === topic && !entry.conversation)?.patternId;
    const candidates = [first];
    // Se comprueba primero que exista una frase nueva. Las alternativas sólo mejoran esa decisión.
    if (level !== 'any' || first.patternId === recentPattern) {
      const excluded = new Set([promptKey(first, direction)]);
      for (const offset of [7919, 15838]) {
        const extra = findFreshExercise(topic, seen, seed + offset, {
          ...options, sampleLimit: 12, matches: (entry) => !excluded.has(promptKey(entry, direction)),
        });
        if (extra) {
          candidates.push(extra);
          excluded.add(promptKey(extra, direction));
        }
      }
    }
    const varied = candidates.filter((entry) => entry.patternId !== recentPattern);
    const pool = varied.length ? varied : candidates;
    const exercise = pickByLevel(pool, level)!;
    const adjusted = level !== 'any' && pool.some((entry) => difficultyOf(entry) !== difficultyOf(exercise));
    const why = topic === plan.topic && plan.baseOf ? `Para reforzar una base de «${topicById(plan.baseOf).title}».`
      : !adjusted ? undefined
        : level === 'harder' ? 'Venís bien en este sentido. Probá una frase más exigente.' : 'Una frase más sencilla para afianzar este tema.';
    return { exercise, direction, purpose: 'new', why };
  }

  const exercise = findFreshExercise(plan.topic, EMPTY_SEEN, seed, options)
    ?? findFreshExercise(plan.topic, EMPTY_SEEN, seed, { direction });
  return exercise ? { exercise, direction, purpose: promptSeen(exercise, direction, seen) ? 'repeat' : 'new' } : null;
}

/** Primero una que no salió y ya toca; si no, una nueva del largo que corresponde y de otro tema. */
export function planDictation(state: State, seed: number, now: number, previousId?: string): { exercise: Exercise; level: number; review?: true } {
  const level = dictationLevel(state.attempts);
  const due = state.listening.filter((entry) => entry.dueAt <= now && entry.id !== previousId).sort((a, b) => a.dueAt - b.dueAt)[0];
  if (due) {
    const { id, topicId, patternId, en, pastRead } = due;
    return { exercise: { id, topicId, patternId, kind: 'sentence', en: [en], es: [''], pastRead }, level, review: true };
  }
  const { min, max } = DICTATION_LEVELS[level];
  const seen = new Set(state.seen.filter((key) => key.startsWith('dictation:')));
  const recent = new Set(state.attempts.filter((entry) => entry.channel === 'dictation').slice(0, 4).map((entry) => entry.topicId));
  const from = seed % TOPIC_IDS.length;
  const rotated = [...TOPIC_IDS.slice(from), ...TOPIC_IDS.slice(0, from)];
  const topics = [...rotated.filter((id) => !recent.has(id)), ...rotated.filter((id) => recent.has(id))];
  const unheard = (exercise: Exercise) => !seen.has(dictationKey(exercise));
  const fits = (exercise: Exercise) => {
    const words = exercise.en[0].split(/\s+/).length;
    return words >= min && words <= max;
  };
  for (const topic of topics) {
    const exercise = findFreshExercise(topic, EMPTY_SEEN, seed, {
      previousId, sampleLimit: 12, matches: (entry) => fits(entry) && unheard(entry),
    });
    if (exercise) return { exercise, level };
  }
  return { exercise: nextExercise(topics[0], EMPTY_SEEN, seed, undefined, { previousId }), level };
}
