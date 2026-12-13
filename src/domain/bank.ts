import { CURATED, TEXTS } from '../content/curated';
import { FOCUSED_SENTENCES, FOCUSED_TEXTS } from '../content/focused-practice';
import { REVIEW_CURATED } from '../content/translation-review';
import { TOPICS } from '../content/topics';
import { situationById } from '../content/situations';
import { UNIT_PATTERNS } from './generator/units';
import { SPECIAL_PATTERNS } from './generator/special';
import { VOCAB_PATTERNS } from './generator/vocab';
import { CONNECTOR_PATTERNS } from './generator/connectors';
import { BASIC_PATTERNS } from './generator/basics';
import { SITUATION_PATTERNS } from './generator/situational';
import type { Pattern } from './generator/helpers';
import type { PersonalBank, PersonalEntry } from './personal-bank';
import { enumerate, hash, pick, seeded, type Rng } from './rng';
import type { Direction, Exercise } from './types';
import { englishVariants, spanishVariants } from './variants';

const PATTERNS: Record<string, Pattern[]> = {};
for (const source of [UNIT_PATTERNS, SPECIAL_PATTERNS, VOCAB_PATTERNS, CONNECTOR_PATTERNS, BASIC_PATTERNS, SITUATION_PATTERNS]) {
  for (const [topic, list] of Object.entries(source)) PATTERNS[topic] = [...(PATTERNS[topic] ?? []), ...list];
}

const make = (topicId: string, patternId: string, kind: Exercise['kind'], en: string[], es: string[], tip?: string, pastRead?: boolean, hint?: string): Exercise => {
  const english = kind === 'text' ? [...new Set(en)] : englishVariants(topicId, en);
  return { id: hash(english[0]), topicId, patternId, kind, en: english, es: kind === 'text' ? [...new Set(es)] : spanishVariants(es), tip, pastRead, hint };
};

export function personalExercise(entry: PersonalEntry, kind: Exercise['kind']): Exercise {
  return { id: entry.id, topicId: entry.topicId, patternId: `${entry.topicId}.${entry.id}`,
    kind, en: entry.en, es: entry.es, personal: entry };
}

export function personalExercises(bank: PersonalBank): Exercise[] {
  return [...bank.sentences.map((entry) => personalExercise(entry, 'sentence')), ...bank.texts.map((entry) => personalExercise(entry, 'text'))];
}

export function personalExerciseFor(bank: PersonalBank, topicId: string, patternId: string): Exercise | undefined {
  const id = patternId.slice(topicId.length + 1);
  if (patternId !== `${topicId}.${id}` || !id.startsWith('mi-')) return undefined;
  const sentence = bank.sentences.find((entry) => entry.id === id && entry.topicId === topicId);
  if (sentence) return personalExercise(sentence, 'sentence');
  const text = bank.texts.find((entry) => entry.id === id && entry.topicId === topicId);
  return text ? personalExercise(text, 'text') : undefined;
}

export const curatedFor = (topicId: string): Exercise[] =>
  [CURATED[topicId], FOCUSED_SENTENCES[topicId], REVIEW_CURATED[topicId]].filter(Boolean).join('\n').trim().split('\n').filter(Boolean).map((line) => {
    const [en, ...es] = line.split('|').map((x) => x.trim());
    return make(topicId, `${topicId}.curated`, 'sentence', en.split('~').map((x) => x.trim()), es);
  });

const sentencePool = (topicId: string, bank?: PersonalBank): Exercise[] =>
  curatedFor(topicId).concat(bank?.sentences.filter((entry) => entry.topicId === topicId).map((entry) => personalExercise(entry, 'sentence')) ?? []);

export const textsFor = (topicId?: string, bank?: PersonalBank): Exercise[] =>
  [...TEXTS, ...FOCUSED_TEXTS].filter(([t]) => !topicId || t === topicId).map(([t, en, ...es]) => make(t, `${t}.text`, 'text', [en], es))
    .concat(bank?.texts.filter((entry) => !topicId || entry.topicId === topicId).map((entry) => personalExercise(entry, 'text')) ?? []);

/** Una réplica de una conversación se corrige y se guarda igual que cualquier frase del tema. */
export const lineExercise = (topicId: string, line: { en: string[]; es: string }): Exercise => {
  const exercise = make(topicId, `${topicId}.curated`, 'sentence', line.en, [line.es]);
  return { ...exercise, line: exercise.id };
};

/** La réplica que se falló, con lo que te habían dicho para que se entienda fuera del diálogo. */
export function lineById(topicId: string, id: string): Exercise | undefined {
  for (const dialogue of situationById(topicId)?.dialogues ?? []) {
    let said = '';
    for (const line of dialogue.lines) {
      if (!line.you) { said = line.en[0]; continue; }
      const exercise = lineExercise(topicId, line);
      if (exercise.id !== id) continue;
      return { ...exercise, hint: `«${dialogue.title}». ${said ? `${dialogue.other}: “${said}”` : dialogue.setting}` };
    }
  }
  return undefined;
}

export const patternCount = (topicId: string) => PATTERNS[topicId]?.length ?? 0;

export function fromPattern(topicId: string, index: number, rng: Rng): Exercise {
  const draft = PATTERNS[topicId][index](rng);
  return make(topicId, `${topicId}.${index}`, 'sentence', draft.en, draft.es, draft.tip, draft.pastRead, draft.hint);
}

export const sourceFor = (exercise: Exercise, direction: Direction) => (direction === 'en-es' ? exercise.en : exercise.es)[0];
export function promptKey(exercise: Exercise, direction: Direction): string {
  const source = sourceFor(exercise, direction).normalize('NFC').toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ').trim();
  return `${direction}:${source.length.toString(36)}:${hash(source)}`;
}
export const promptProgressKeys = (exercise: Exercise, direction: Direction) =>
  exercise.personal ? [promptKey(exercise, direction), `${direction}:${exercise.id}`] : [promptKey(exercise, direction)];
export const promptSeen = (exercise: Exercise, direction: Direction, seen: ReadonlySet<string>) =>
  seen.has(exercise.id) || promptProgressKeys(exercise, direction).some((key) => seen.has(key));

interface ExerciseOptions {
  direction?: Direction;
  patternId?: string;
  matches?: (exercise: Exercise) => boolean;
  previousId?: string;
  /** Presupuesto para una búsqueda opcional. Sin él, se comprueba el agotamiento real. */
  sampleLimit?: number;
  bank?: PersonalBank;
}

/** Busca material nuevo y verifica el agotamiento real de cada patrón si el muestreo rápido falla. */
export function findFreshExercise(topicId: string, seen: ReadonlySet<string>, seed: number, options: ExerciseOptions = {}): Exercise | undefined {
  const { direction, patternId, matches = () => true, previousId, sampleLimit } = options;
  const rng = seeded(seed);
  const indices = Array.from({ length: patternCount(topicId) }, (_, i) => i)
    .filter((i) => !patternId || patternId === `${topicId}.${i}`);
  const fresh = (exercise: Exercise) => exercise.id !== previousId && matches(exercise) &&
    !(direction ? promptSeen(exercise, direction, seen) : seen.has(exercise.id));
  const curated = sentencePool(topicId, options.bank).filter((item) => (!patternId || item.patternId === patternId) && fresh(item));

  if (curated.length && (!indices.length || rng() < 0.3)) return pick(rng, curated);
  for (let attempt = 0; attempt < (sampleLimit ?? 40) && indices.length; attempt++) {
    const exercise = fromPattern(topicId, pick(rng, indices), rng);
    if (fresh(exercise)) return exercise;
  }
  if (curated.length) return pick(rng, curated);
  if (sampleLimit !== undefined) return undefined;
  for (const index of indices) {
    for (const exercise of enumerate((choice) => fromPattern(topicId, index, choice))) {
      if (fresh(exercise)) return exercise;
    }
  }
  return undefined;
}

export function nextExercise(topicId: string, seen: ReadonlySet<string>, seed: number, patternId?: string, options: ExerciseOptions = {}): Exercise {
  const fresh = findFreshExercise(topicId, seen, seed, { ...options, patternId }) ??
    (patternId ? findFreshExercise(topicId, seen, seed, options) : undefined);
  if (fresh) return fresh;
  const rng = seeded(seed);
  const curated = sentencePool(topicId, options.bank).filter((exercise) => exercise.id !== options.previousId);
  if (curated.length) return pick(rng, curated);
  return fromPattern(topicId, 0, rng);
}

export const TOPIC_IDS = TOPICS.map((t) => t.id);

/** Sólo temas que pueden entregar frases, sin temas de teoría, palabras o textos solos. */
export const sentenceTopicIds = (bank: PersonalBank) =>
  [...new Set([...TOPIC_IDS, ...bank.sentences.map((entry) => entry.topicId)])];
