import { CONCEPTS, conceptById } from '../content/lab-concepts';
import { curatedFor, findFreshExercise, lineById, nextExercise, patternCount, personalExerciseFor, personalExercises, promptKey, promptSeen, sentenceTopicIds, textsFor, TOPIC_IDS } from '../domain/bank';
import { catalogTopic } from '../domain/catalog';
import type { PersonalBank } from '../domain/personal-bank';
import { DICTATION_LEVELS, dictationLevel, closestToTarget, difficultyOf, ENOUGH, levelFor, mixedDirection, planTopic, predictSuccess } from '../domain/coach';
import { hasNegation } from '../domain/correct';
import { matchesComprehension } from '../domain/lab/comprehension';
import { isDue, ranked } from '../domain/lab/model';
import { reviewLimit } from '../domain/load';
import { pick, seeded, type Rng } from '../domain/rng';
import { retention, retryDue, retryKey, type Retry } from '../domain/scheduler';
import type { Direction, Exercise } from '../domain/types';
import { dictationKey, skillKey } from './progress';
import type { State } from './storage';

export type TranslationSession = { mode: 'mix' } | { mode: 'topic'; topicId: string } | { mode: 'texts' } |
  { mode: 'personal'; kind?: Exercise['kind']; topicId?: string } |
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
function exerciseForRetry(target: Retry, direction: Direction, seen: ReadonlySet<string>, previousId: string | undefined, seed: number, rng: Rng, bank: PersonalBank) {
  if (target.line) return lineById(target.topicId, target.line);
  if (target.patternId.includes('.mi-')) return personalExerciseFor(bank, target.topicId, target.patternId);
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

export function canReview(target: Retry, bank?: PersonalBank): boolean {
  if (target.line) return Boolean(lineById(target.topicId, target.line));
  if (target.patternId.includes('.mi-')) return !!bank && !!personalExerciseFor(bank, target.topicId, target.patternId);
  if (target.patternId.endsWith('.text')) return textsFor(target.topicId).length > 0;
  if (target.patternId.endsWith('.curated')) return curatedFor(target.topicId).length > 0;
  const index = Number(target.patternId.split('.').at(-1));
  return Number.isInteger(index) && index >= 0 && index < patternCount(target.topicId);
}

export const skillForDirection = (state: State, topic: string, direction: Direction) =>
  state.directionSkills[skillKey(topic, direction)];

/** Misma entrada, reloj y semilla producen el mismo turno. Los identificadores se crean al mostrarlo. */
export function planPractice(state: State, session: TranslationSession, now: number, seed: number, previous?: PlannedTurn): PlannedTurn | null {
  const flagged = new Set(state.flagged);
  let turn = planTurn(state, session, now, seed, previous);
  // Las marcadas como raras se saltean; los repasos propios no, porque ya las habías contestado.
  for (let i = 1; turn && i <= 8 && turn.purpose !== 'review' && flagged.has(turn.exercise.id); i++) turn = planTurn(state, session, now, seed + i * 101, previous);
  return turn;
}

function planTurn(state: State, session: TranslationSession, now: number, seed: number, previous?: PlannedTurn): PlannedTurn | null {
  const rng = seeded(seed);
  const seen = new Set(state.seen);
  const previousId = previous?.exercise.id;
  const history = state.attempts.filter((entry) => entry.channel === 'keyboard' || entry.channel === 'hand');
  const configured = session.mode === 'review' ? session.direction : state.direction === 'mixed' ? undefined : state.direction;
  const direction = configured ?? mixedDirection(history.filter((entry) => !entry.conversation && !entry.review).map((entry) => entry.direction), rng);
  const options = { direction, previousId, bank: state.bank };
  const serve = (exercise: Exercise | undefined): PlannedTurn | null => exercise
    ? { exercise, direction, purpose: promptSeen(exercise, direction, seen) ? 'repeat' : 'new' } : null;

  if (session.mode === 'texts') {
    return serve(pickText(textsFor(undefined, state.bank), direction, seen, previousId, rng));
  }

  const ownPool = session.mode === 'personal' ? personalExercises(state.bank).filter((exercise) =>
    (!session.kind || exercise.kind === session.kind) && (!session.topicId || exercise.topicId === session.topicId)) : undefined;
  const ownPatterns = ownPool && new Set(ownPool.map((exercise) => exercise.patternId));
  const ownTopics = new Set([...state.bank.sentences, ...state.bank.texts].map((entry) => entry.topicId));
  const topics = session.mode === 'topic' ? [session.topicId] : [...new Set([...TOPIC_IDS, ...ownTopics])];
  if (session.mode === 'topic' && !TOPIC_IDS.includes(session.topicId) && !ownTopics.has(session.topicId)) return null;
  const previousRetry = previous?.target && retryKey(previous.target);
  const available = state.retries.filter((target) => topics.includes(target.topicId) &&
    (!ownPatterns || ownPatterns.has(target.patternId)) &&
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
    const exercise = exerciseForRetry(target, reviewDirection, seen, previousId, seed, rng, state.bank);
    if (exercise) return { exercise, direction: reviewDirection, purpose: 'review', target };
  }
  if (session.mode === 'review') return null;
  if (ownPool) return serve(pickText(ownPool, direction, seen, previousId, rng));

  const skills = Object.fromEntries(topics.map((topic) => [topic, skillForDirection(state, topic, direction)]));
  const recent = [...new Set([previous?.exercise.topicId, ...history.slice(0, 8).map((entry) => entry.topicId)])]
    .filter((id): id is string => !!id).slice(0, 4);
  const plan = planTopic(topics, skills, recent, now, rng);
  const otherTopics = topics.filter((topic) => topic !== plan.topic);
  const freshTopics = otherTopics.filter((topic) => !recent.includes(topic));

  // Con muchos repasos acumulados entra menos material nuevo.
  const backlog = state.lab.items.filter((item) => isDue(item, now)).length;
  const reviewShare = backlog > 2 * reviewLimit(state.goal) ? 0.5 : 0.3;
  if (session.mode === 'mix' && previous?.purpose !== 'difficulty' && rng() < reviewShare) {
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

  // La estructura que más cuesta vuelve cada tanto, aunque aparezca en varios temas.
  if (session.mode === 'mix' && previous?.purpose !== 'difficulty') {
    const weakest = CONCEPTS.flatMap((concept) => {
      const skill = state.structures[concept.id];
      const value = retention(skill, now);
      return concept.match && skill && skill.seen >= ENOUGH && value < 0.6 ? [{ concept, value }] : [];
    }).sort((a, b) => a.value - b.value)[0]?.concept;
    if (weakest && rng() < 0.25) {
      for (const topic of [plan.topic, ...freshTopics].slice(0, 6)) {
        const exercise = findFreshExercise(topic, seen, seed, { ...options, sampleLimit: 12, matches: (entry) => weakest.match!.test(entry.en[0]) });
        if (exercise) return { exercise, direction, purpose: 'difficulty', why: `Te está costando «${weakest.title}».` };
      }
    }
  }

  for (const topic of [plan.topic, ...freshTopics, ...otherTopics.filter((id) => recent.includes(id))]) {
    const ownText = TOPIC_IDS.includes(topic) ? undefined : state.bank.texts.find((entry) => entry.topicId === topic);
    const first = findFreshExercise(topic, seen, seed, options) ?? (ownText
      ? textsFor(topic, state.bank).find((entry) => entry.id !== previousId && !promptSeen(entry, direction, seen)) : undefined);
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
    const exercise = level === 'any' ? pool[0] : closestToTarget(pool, (entry) => predictSuccess(
      [skills[topic], ...CONCEPTS.filter((concept) => concept.match?.test(entry.en[0])).map((concept) => state.structures[concept.id])], entry, now))!;
    const adjusted = level !== 'any' && pool.some((entry) => difficultyOf(entry) !== difficultyOf(exercise));
    const why = topic === plan.topic && plan.baseOf ? `Para reforzar una base de «${catalogTopic(state.bank, plan.baseOf)?.title}».`
      : !adjusted ? undefined
        : level === 'harder' ? 'Venís bien en este sentido. Probá una frase más exigente.' : 'Una frase más sencilla para afianzar este tema.';
    return { exercise, direction, purpose: 'new', why };
  }

  const exercise = findFreshExercise(plan.topic, EMPTY_SEEN, seed, options)
    ?? findFreshExercise(plan.topic, EMPTY_SEEN, seed, { direction, bank: state.bank })
    ?? pickText(textsFor(plan.topic, state.bank), direction, seen, previousId, rng);
  return serve(exercise);
}

/** Primero una que no salió y ya toca; si no, una nueva del largo que corresponde y de otro tema. */
export function planDictation(state: State, seed: number, now: number, previousId?: string): { exercise: Exercise; level: number; review?: true } {
  const level = dictationLevel(state.attempts);
  const due = state.listening.filter((entry) => entry.dueAt <= now && entry.id !== previousId).sort((a, b) => a.dueAt - b.dueAt)[0];
  if (due) {
    const { id, topicId, patternId, en, pastRead } = due;
    const personal = personalExerciseFor(state.bank, topicId, patternId);
    if (personal?.kind === 'sentence' && personal.en[0] === en) return { exercise: personal, level, review: true };
    return { exercise: { id, topicId, patternId, kind: 'sentence', en: [en], es: [''], pastRead }, level, review: true };
  }
  const { min, max } = DICTATION_LEVELS[level];
  const seen = new Set(state.seen.filter((key) => key.startsWith('dictation:')));
  const recent = new Set(state.attempts.filter((entry) => entry.channel === 'dictation').slice(0, 4).map((entry) => entry.topicId));
  const ids = sentenceTopicIds(state.bank);
  const from = seed % ids.length;
  const rotated = [...ids.slice(from), ...ids.slice(0, from)];
  const topics = [...rotated.filter((id) => !recent.has(id)), ...rotated.filter((id) => recent.has(id))];
  const unheard = (exercise: Exercise) => !seen.has(dictationKey(exercise));
  const fits = (exercise: Exercise) => {
    const words = exercise.en[0].split(/\s+/).length;
    return words >= min && words <= max;
  };
  for (const topic of topics) {
    const exercise = findFreshExercise(topic, EMPTY_SEEN, seed, {
      bank: state.bank, previousId, sampleLimit: 12, matches: (entry) => fits(entry) && unheard(entry),
    });
    if (exercise) return { exercise, level };
  }
  const fallback = topics.find((topic) => patternCount(topic) > 0) ?? TOPIC_IDS[0];
  return { exercise: nextExercise(fallback, EMPTY_SEEN, seed, undefined, { previousId, bank: state.bank }), level };
}
