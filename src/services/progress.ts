import { promptKey, promptProgressKeys, sourceFor } from '../domain/bank';
import { CONCEPTS } from '../content/lab-concepts';
import type { ErrorKind } from '../domain/errors';
import { logAnswer } from '../domain/history';
import { addConfusions } from '../domain/confusions';
import { noteFriends } from './labs';
import { STAGES, workshopKey } from '../domain/workshop';
import { discountAssisted, expectedRecall, recallPace, retryKey, reviewWord, updateHeard, updateRetries, updateSkill, type Outcome, type Retry } from '../domain/scheduler';
import { markPracticeHelp, occurrenceId, removeOccurrence, type Finding } from '../domain/lab/model';
import type { Direction, Exercise } from '../domain/types';
import { countAnswer, dayKey, MAX_REVLOG, type Attempt, type Review, type State } from './storage';

export const newAttemptId = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) => part.toString(36)).join('-');
export const skillKey = (topicId: string, direction: Direction) => `${topicId}:${direction}`;
export const dictationKey = (exercise: Exercise) => promptKey(exercise, 'en-es').replace(/^en-es:/, 'dictation:');

/** Qué estructuras puede explicar cada tipo de error. Ortografía y «otro» no culpan a ninguna. */
const BLAMED: Partial<Record<ErrorKind, string[]>> = {
  tense: ['perfect', 'tenses', 'passive', 'modals', 'conditionals', 'reported', 'patterns'],
  preposition: ['prepositions', 'phrasal', 'perfect'],
  article: ['articles', 'quantifiers'],
  order: ['order', 'relatives', 'reported'],
  agreement: ['agreement', 'literal'],
  negation: ['modals', 'quantifiers'],
  vocabulary: ['confusables', 'phrasal', 'literal', 'pronouns', 'relatives', 'comparatives'],
  meaning: ['confusables', 'literal', 'quantifiers', 'comparatives'],
  pronoun: ['pronouns', 'relatives'],
};

export interface TranslationResult {
  attempt: Attempt;
  exercise: Exercise;
  answer: string;
  best: string;
  target?: Retry;
  personalVariant?: boolean;
  selfRating?: Outcome;
  cue?: Retry['cue'];
  /** Palabras cambiadas, para la matriz de confusiones. */
  confusions?: [string, string][];
  /** Falsos amigos confirmados en este turno. */
  friends?: string[];
}

export function recordTranslation(state: State, result: TranslationResult): Partial<State> {
  const { attempt, exercise, answer, best, target, personalVariant, selfRating, cue, confusions, friends } = result;
  if (state.attempts.some((saved) => saved.id === attempt.id)) return {};
  const { at, direction, outcome, topicId, focus } = attempt;
  const counts = countAnswer(state, new Date(at));
  const skill = skillKey(topicId, direction);
  const freshKeys = promptProgressKeys(exercise, direction).filter((key) => !state.seen.includes(key));
  const variantKey = `${exercise.id}:${direction}`;
  const performed: Attempt = {
    ...attempt, patternId: exercise.patternId,
    conversation: exercise.line && !target && !attempt.review && direction === 'es-en' && attempt.channel === 'keyboard' ? true : undefined,
  };
  const next: Partial<State> = {
    ...counts,
    seen: freshKeys.length ? [...state.seen, ...freshKeys] : state.seen,
    attempts: [performed, ...state.attempts].slice(0, 250),
    days: logAnswer(state.days, at, outcome, attempt.errors),
  };
  if (confusions?.length && !personalVariant) next.confusions = addConfusions(state.confusions, confusions, at);
  if (friends?.length && !personalVariant) Object.assign(next, noteFriends(state, friends, at));
  // Con pista o traductor, la respuesta pesa la mitad como prueba de que lo sabés.
  const weight = attempt.guided ? 0.5 : 1;
  if (personalVariant) {
    const known = state.accepted[variantKey] ?? [];
    const variant = answer.trim().slice(0, 1500);
    if (!known.includes(variant)) next.accepted = { ...state.accepted, [variantKey]: [...known, variant].slice(-8) };
  }
  const feedback = outcome === 'unscored' ? selfRating : outcome;
  if (!feedback) return next;
  const retry = target ?? { topicId, patternId: exercise.patternId, direction, focus, cue, line: exercise.line, after: 0 };
  if (outcome !== 'unscored') {
    next.skills = { ...state.skills, [topicId]: updateSkill(state.skills[topicId], outcome, at, weight) };
    next.directionSkills = { ...state.directionSkills, [skill]: updateSkill(state.directionSkills[skill], outcome, at, weight) };
    // La misma respuesta mide cada estructura que tenía la frase en inglés.
    // Un acierto cuenta para todas; un fallo, solo para las que explica el tipo de error.
    const blamed = new Set((attempt.errors ?? []).flatMap((kind) => BLAMED[kind] ?? []));
    const used = CONCEPTS.filter((concept) => concept.match?.test(exercise.en[0]) && (outcome === 'right' || blamed.has(concept.category)));
    if (used.length) {
      next.structures = { ...state.structures };
      for (const { id } of used) next.structures[id] = updateSkill(state.structures[id], outcome, at, weight);
    }
  }
  if (outcome !== 'unscored' || feedback !== 'right') {
    next.retries = updateRetries(state.retries, retry, feedback, target ? state.answered : counts.answered, at);
  }
  if (feedback !== 'right') {
    next.mistakes = [{
      id: attempt.id, at, topicId, patternId: retry.patternId, direction, focus, cue: retry.cue, line: retry.line,
      prompt: sourceFor(exercise, direction), answer: answer.slice(0, 600), best: best.slice(0, 1500),
    }, ...state.mistakes].slice(0, 40);
  }
  return next;
}

export function markTranslationAssisted(state: State, id: string, target?: Retry, now = Date.now()): Partial<State> {
  const index = state.attempts.findIndex((entry) => entry.id === id);
  if (index < 0) return {};
  const attempt = state.attempts[index];
  if (attempt.guided || (attempt.channel !== 'keyboard' && attempt.channel !== 'hand')) return {};
  const next: Partial<State> = {
    attempts: state.attempts.map((entry) => entry.id === id
      ? { ...entry, guided: true, outcome: entry.outcome === 'right' ? 'close' : entry.outcome } : entry),
    lab: markPracticeHelp(state.lab, id),
  };
  if (attempt.outcome === 'right') next.days = logAnswer(logAnswer(state.days, attempt.at, 'right', [], -1), attempt.at, 'close');
  if (attempt.outcome !== 'right') return next;
  const key = skillKey(attempt.topicId, attempt.direction);
  const later = state.attempts.slice(0, index).filter((entry) => entry.topicId === attempt.topicId &&
    ['keyboard', 'hand', 'exam'].includes(entry.channel) && entry.outcome !== 'unscored');
  const combined = state.skills[attempt.topicId];
  const direction = state.directionSkills[key];
  if (combined) next.skills = { ...state.skills, [attempt.topicId]: discountAssisted(combined, later.length) };
  if (direction) next.directionSkills = {
    ...state.directionSkills,
    [key]: discountAssisted(direction, later.filter((entry) => entry.direction === attempt.direction).length),
  };
  if (target && !later.some((entry) => entry.review && entry.direction === attempt.direction)) {
    next.retries = updateRetries(state.retries, target, 'close', state.answered, now);
  }
  return next;
}

export function reviewForMistake(state: State, mistake: State['mistakes'][number]): Retry {
  const target: Retry = {
    topicId: mistake.topicId,
    patternId: mistake.patternId ?? `${mistake.topicId}.curated`,
    direction: mistake.direction,
    focus: mistake.focus,
    cue: mistake.cue,
    line: mistake.line,
    after: state.answered,
  };
  return state.retries.find((item) => retryKey(item) === retryKey(target)) ?? target;
}

export function recordWord(state: State, cardId: string, attempt: Attempt, minor = false): Partial<State> {
  if (attempt.outcome === 'unscored' || state.attempts.some((saved) => saved.id === attempt.id)) return {};
  const previous = state.words[cardId];
  // Un acierto adelantado cuenta como práctica, pero aún no mide retención al vencer.
  const card = attempt.outcome === 'right' && previous && previous.due > attempt.at ? previous
    : reviewWord(previous, attempt.outcome, attempt.at, recallPace(state.attempts).pace, minor);
  const recall = previous && previous.reps > 0 && previous.due <= attempt.at ? true as const : undefined;
  const elapsed = previous?.last ? Math.round(Math.max(0, attempt.at - previous.last) / 8_640_000) / 10 : 0;
  const review: Review = [cardId, attempt.at, attempt.outcome === 'right' || minor ? 3 : 1, elapsed];
  return {
    ...countAnswer(state, new Date(attempt.at)),
    words: { ...state.words, [cardId]: card },
    revlog: [...state.revlog, review].slice(-MAX_REVLOG),
    attempts: [{
      ...attempt, recall, wordId: cardId.slice(0, -6), predicted: recall && expectedRecall(previous, attempt.at),
    }, ...state.attempts].slice(0, 250),
    days: logAnswer(state.days, attempt.at, attempt.outcome),
  };
}

/**
 * «Mi respuesta también vale»: el intento queda sin nota, la tarjeta y las dificultades vuelven a como
 * estaban y la próxima vez esa respuesta cuenta como correcta.
 */
export function acceptWord(state: State, cardId: string, attemptId: string, answer: string, previous: State['words'][string] | undefined, missed: Finding[]): Partial<State> {
  const variant = answer.trim().slice(0, 1500);
  const graded = state.attempts.find((saved) => saved.id === attemptId);
  if (!variant || !graded || graded.outcome === 'unscored') return {};
  const words = { ...state.words };
  if (previous) words[cardId] = previous;
  else delete words[cardId];
  let lab = state.lab;
  for (const finding of missed) {
    const item = lab.items.find((entry) => entry.key === finding.key.slice(0, 240));
    if (item) lab = removeOccurrence(lab, item.id, occurrenceId(attemptId, finding));
  }
  const known = state.accepted[cardId] ?? [];
  return {
    words, lab,
    revlog: state.revlog.filter(([card, at]) => card !== cardId || at !== graded.at),
    days: logAnswer(logAnswer(state.days, graded.at, graded.outcome, [], -1), graded.at, 'unscored'),
    attempts: state.attempts.map((saved) => saved.id === attemptId ? { ...saved, outcome: 'unscored' as const, focus: undefined, recall: undefined, predicted: undefined } : saved),
    accepted: { ...state.accepted, [cardId]: known.includes(variant) ? known : [...known, variant].slice(-8) },
  };
}

/** Una elección en «Contrastes»: mide el par y cuenta para el objetivo del día. */
export function recordContrast(state: State, id: string, right: boolean, at: number): Partial<State> {
  const outcome = right ? 'right' : 'wrong';
  return {
    ...countAnswer(state, new Date(at)),
    contrasts: { ...state.contrasts, [id]: updateSkill(state.contrasts[id], outcome, at) },
    days: logAnswer(state.days, at, outcome),
  };
}

/** Un intento en el taller: dos aciertos en días distintos dan el error por resuelto. */
export function recordWorkshop(state: State, key: string, right: boolean, at: number): Partial<State> {
  const outcome = right ? 'right' : 'wrong';
  const stage = state.workshop[key]?.stage ?? 0;
  // Solo se conservan los errores que siguen en la lista.
  const alive = new Set(state.mistakes.map(workshopKey));
  const workshop = Object.fromEntries(Object.entries(state.workshop).filter(([id]) => alive.has(id)));
  workshop[key] = right
    ? { stage: Math.min(STAGES, stage + 1), dueAt: at + 2 * 86_400_000 }
    : { stage, dueAt: at + 10 * 60_000 };
  return { ...countAnswer(state, new Date(at)), workshop, days: logAnswer(state.days, at, outcome) };
}

/** Lo que muestran los contadores de palabras: lo de hoy cambia en cada respuesta; «afianzada» exige otro día. */
export function wordStats(state: State, words: { id: string; topicId: string }[], direction: Direction, now: number) {
  const cards = words.flatMap((word) => state.words[`${word.id}:${direction}`] ?? []);
  const ids = new Set(words.map((word) => word.id));
  const topics = new Set(words.map((word) => word.topicId));
  const day = dayKey(new Date(now));
  // El historial guarda los últimos 250 intentos, de sobra para un día.
  const today = state.attempts.filter((attempt) => attempt.channel === 'word' && attempt.direction === direction &&
    (attempt.wordId ? ids.has(attempt.wordId) : topics.has(attempt.topicId)) && dayKey(new Date(attempt.at)) === day);
  return {
    seen: cards.length,
    learned: cards.filter((card) => card.reps >= 2).length,
    weak: cards.filter((card) => card.reps === 0).length,
    due: cards.filter((card) => card.due <= now).length,
    right: today.filter((attempt) => attempt.outcome === 'right').length,
    close: today.filter((attempt) => attempt.outcome === 'close').length,
    wrong: today.filter((attempt) => attempt.outcome === 'wrong').length,
  };
}

export function recordDictation(state: State, exercise: Exercise, attempt: Attempt): Partial<State> {
  if (state.attempts.some((saved) => saved.id === attempt.id)) return {};
  const key = dictationKey(exercise);
  return {
    ...countAnswer(state, new Date(attempt.at)),
    seen: state.seen.includes(key) ? state.seen : [...state.seen, key],
    attempts: [attempt, ...state.attempts].slice(0, 250),
    days: logAnswer(state.days, attempt.at, attempt.outcome),
    listening: attempt.outcome === 'unscored' ? state.listening : updateHeard(state.listening, {
      id: exercise.id, topicId: exercise.topicId, patternId: exercise.patternId, en: exercise.en[0], pastRead: exercise.pastRead,
    }, attempt.outcome, attempt.at),
  };
}

export function recordExam(state: State, attempt: Attempt, blank = false): Partial<State> {
  if (attempt.outcome === 'unscored' || state.attempts.some((saved) => saved.id === attempt.id)) return {};
  // Sin contestar: queda para volver sobre la pregunta, pero no es una respuesta ni mide el tema.
  if (blank) return { attempts: [attempt, ...state.attempts].slice(0, 250) };
  const skill = skillKey(attempt.topicId, attempt.direction);
  return {
    ...countAnswer(state, new Date(attempt.at)),
    attempts: [attempt, ...state.attempts].slice(0, 250),
    days: logAnswer(state.days, attempt.at, attempt.outcome),
    skills: { ...state.skills, [attempt.topicId]: updateSkill(state.skills[attempt.topicId], attempt.outcome, attempt.at) },
    directionSkills: { ...state.directionSkills, [skill]: updateSkill(state.directionSkills[skill], attempt.outcome, attempt.at) },
  };
}

/** Un ejercicio de gramática o una frase propia sobre una estructura. */
export function recordConcept(state: State, id: string, right: boolean, at: number): Partial<State> {
  const outcome = right ? 'right' : 'wrong';
  return {
    ...countAnswer(state, new Date(at)),
    structures: { ...state.structures, [id]: updateSkill(state.structures[id], outcome, at) },
    days: logAnswer(state.days, at, outcome),
  };
}
