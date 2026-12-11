import { TOPICS } from '../content/topics';
import { decodeLab } from '../domain/lab/decode';
import { emptyLab, type Lab } from '../domain/lab/model';
import type { IssueType } from '../domain/correct';
import type { Heard, Outcome, Retry, Skill, WordCard } from '../domain/scheduler';
import type { Direction } from '../domain/types';
import { emptyBank, isPersonalId, readBank, type PersonalBank } from '../domain/personal-bank';

export interface Mistake {
  id?: string;
  at: number;
  topicId: string;
  prompt: string;
  answer: string;
  best: string;
  patternId?: string;
  direction?: Direction;
  focus?: IssueType;
  cue?: Retry['cue'];
  line?: string;
}

export interface Attempt {
  id: string;
  at: number;
  topicId: string;
  direction: Direction;
  channel: 'keyboard' | 'hand' | 'word' | 'dictation' | 'exam';
  /** Pregunta de examen contestada, para volver sobre las falladas. */
  item?: string;
  /** Estructura de una consigna traducida para variar la práctica. */
  patternId?: string;
  /** Una réplica hecha dentro de un diálogo, no durante la práctica de frases. */
  conversation?: true;
  /** Palabra que volvió al vencer tras un día o más: mide la memoria real. */
  recall?: true;
  wordId?: string;
  outcome: Outcome | 'unscored';
  guided: boolean;
  review: boolean;
  focus?: IssueType;
}

export interface State {
  version: 1;
  direction: Direction | 'mixed';
  entryMode: 'keyboard' | 'hand';
  goal: number;
  answered: number;
  seen: string[];
  skills: Record<string, Skill>;
  directionSkills: Record<string, Skill>;
  retries: Retry[];
  words: Record<string, WordCard>;
  mistakes: Mistake[];
  attempts: Attempt[];
  /** Dictados por volver a escuchar. */
  listening: Heard[];
  accepted: Record<string, string[]>;
  streak: { day: string; count: number };
  today: { day: string; count: number };
  /** «Mis dificultades». */
  lab: Lab;
  bank: PersonalBank;
}

export const STORAGE_KEY = 'cuaderno.v1';
export const GOALS = [5, 10, 15, 25, 40];

export const initialState = (): State => ({
  version: 1, direction: 'en-es', entryMode: 'keyboard', goal: 15, answered: 0, seen: [], skills: {}, directionSkills: {}, retries: [], words: {},
  mistakes: [], attempts: [], listening: [], accepted: {}, streak: { day: '', count: 0 }, today: { day: '', count: 0 },
  lab: emptyLab(), bank: emptyBank(),
});

const isObject = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const isString = (x: unknown, max: number): x is string => typeof x === 'string' && x.length <= max;
const nonnegative = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0;
const count = (x: unknown): x is number => nonnegative(x) && Number.isSafeInteger(x);
const timestamp = (x: unknown): x is number => count(x) && x <= 8.64e15;
const isDirection = (x: unknown): x is Direction => x === 'es-en' || x === 'en-es';
type KnownTopic = (value: unknown) => boolean;
const focus = (x: unknown): boolean => x === undefined || ['meaning', 'tilde', 'typo', 'form', 'word', 'missing', 'extra', 'order'].some((type) => x === type);
const pattern = (value: unknown, topic: unknown) => {
  const prefix = String(topic) + '.';
  return typeof value === 'string' && value.startsWith(prefix) &&
    (/^(?:\d{1,2}|curated|text)$/.test(value.slice(prefix.length)) || isPersonalId(value.slice(prefix.length)));
};
const optionalDirection = (x: unknown) => x === undefined || isDirection(x);
const cue = (x: unknown) => x === undefined || x === 'negation';
const lineId = (x: unknown) => x === undefined || (isString(x, 20) && /^[a-z0-9]+$/.test(x));
const isSkill = (x: unknown): x is Skill => isObject(x) && nonnegative(x.hits) && nonnegative(x.misses) && count(x.seen) && timestamp(x.lastAt);
const isWordCard = (x: unknown): x is WordCard => isObject(x) && nonnegative(x.ease) && x.ease >= 1.3 && x.ease <= 3 &&
  count(x.interval) && count(x.reps) && timestamp(x.due);
const isDay = (x: unknown): x is State['today'] => isObject(x) && typeof x.day === 'string' &&
  /^(?:\d{1,4}-(?:[1-9]|1[0-2])-(?:[1-9]|[12]\d|3[01]))?$/.test(x.day) && count(x.count);
const isRetry = (x: unknown, isTopic: KnownTopic): x is Retry => isObject(x) && isTopic(x.topicId) && pattern(x.patternId, x.topicId) && count(x.after) &&
  optionalDirection(x.direction) && focus(x.focus) && cue(x.cue) && lineId(x.line) && (x.dueAt === undefined || timestamp(x.dueAt)) && (x.stage === undefined || (count(x.stage) && x.stage <= 2));
const isMistake = (x: unknown, isTopic: KnownTopic): x is Mistake => isObject(x) && timestamp(x.at) && isTopic(x.topicId) && isString(x.prompt, 1500) &&
  isString(x.answer, 1500) && isString(x.best, 1500) && (x.id === undefined || isString(x.id, 80)) &&
  (x.patternId === undefined || pattern(x.patternId, x.topicId)) && optionalDirection(x.direction) && focus(x.focus) && cue(x.cue) && lineId(x.line);
const isAttempt = (x: unknown, isTopic: KnownTopic): x is Attempt => isObject(x) && isString(x.id, 80) && !!x.id && timestamp(x.at) &&
  isTopic(x.topicId) && isDirection(x.direction) && ['keyboard', 'hand', 'word', 'dictation', 'exam'].some((mode) => mode === x.channel) &&
  (x.item === undefined || isString(x.item, 40)) &&
  (x.patternId === undefined || pattern(x.patternId, x.topicId)) &&
  (x.conversation === undefined || (x.conversation === true && x.channel === 'keyboard' && x.direction === 'es-en' && x.review === false)) &&
  (x.recall === undefined || (x.recall === true && x.channel === 'word')) &&
  (x.wordId === undefined || (x.channel === 'word' && isString(x.wordId, 140))) &&
  ['wrong', 'close', 'right', 'unscored'].some((outcome) => outcome === x.outcome) && typeof x.guided === 'boolean' &&
  typeof x.review === 'boolean' && focus(x.focus);
const isHeard = (x: unknown, isTopic: KnownTopic): x is Heard => isObject(x) && isString(x.id, 40) && !!x.id && isTopic(x.topicId) &&
  pattern(x.patternId, x.topicId) && isString(x.en, 600) && !!x.en && (x.pastRead === undefined || typeof x.pastRead === 'boolean') &&
  count(x.stage) && x.stage <= 2 && timestamp(x.dueAt);
const isAccepted = (x: unknown): x is string[] => Array.isArray(x) && x.every((value) => isString(value, 1500) && !!value.trim());
const isSeen = (x: unknown): x is string => typeof x === 'string' &&
  ((x.length <= 36 && /^(?:(?:en-es|es-en|dictation):[a-z0-9]+:)?[a-z0-9]+$/.test(x)) ||
  (/^(?:en-es|es-en):mi-/.test(x) && isPersonalId(x.slice(6))));
const COURSE_TOPICS = new Set(TOPICS.map(({ id }) => id));

function decode(raw: unknown, strict: boolean): State {
  const base = initialState();
  if (!isObject(raw) || raw.version !== 1) {
    if (strict) throw new Error('Versión de respaldo desconocida.');
    return base;
  }
  const invalid = (key: keyof State) => {
    if (strict) throw new Error('Campo inválido: ' + key + '.');
  };
  const parsed = raw.bank === undefined ? { bank: base.bank, errors: [] } : readBank(raw.bank);
  if (parsed.errors.length) invalid('bank');
  const personalTopics = new Set(parsed.bank.topics.map(({ id }) => id));
  const isTopic: KnownTopic = (value) => typeof value === 'string' && (COURSE_TOPICS.has(value) || personalTopics.has(value));
  for (const section of ['words', 'sentences', 'texts'] as const) {
    parsed.bank[section] = parsed.bank[section].filter((entry) => {
      if (isTopic(entry.topicId)) return true;
      invalid('bank');
      return false;
    });
  }
  const scalar = <T>(key: keyof State, valid: (value: unknown) => value is T, fallback: T): T => {
    const value = raw[key];
    if (valid(value)) return value;
    if (value !== undefined || (key !== 'attempts' && key !== 'listening' && key !== 'directionSkills' && key !== 'entryMode')) invalid(key);
    return fallback;
  };
  const list = <T>(key: keyof State, valid: (value: unknown) => value is T): T[] => {
    const input: unknown[] = scalar(key, Array.isArray, []);
    return input.filter((value): value is T => {
      if (valid(value)) return true;
      invalid(key);
      return false;
    });
  };
  const map = <T>(key: keyof State, valid: (value: unknown) => value is T, validKey: (key: string) => boolean): Record<string, T> => {
    const input = scalar(key, isObject, {});
    return Object.fromEntries(Object.entries(input).filter(([id, value]) => {
      if (validKey(id) && valid(value)) return true;
      invalid(key);
      return false;
    })) as Record<string, T>;
  };
  const directionSkill = (id: string) => {
    const [topic, direction, extra] = id.split(':');
    return extra === undefined && isTopic(topic) && isDirection(direction);
  };
  return {
    version: 1,
    direction: scalar('direction', (x): x is State['direction'] => isDirection(x) || x === 'mixed', base.direction),
    entryMode: scalar('entryMode', (x): x is State['entryMode'] => x === 'keyboard' || x === 'hand', base.entryMode),
    goal: scalar('goal', (x): x is number => typeof x === 'number' && GOALS.includes(x), base.goal),
    answered: scalar('answered', count, 0),
    seen: [...new Set(list('seen', isSeen))],
    skills: map('skills', isSkill, isTopic),
    directionSkills: map('directionSkills', isSkill, directionSkill),
    retries: list('retries', (value): value is Retry => isRetry(value, isTopic)),
    words: map('words', isWordCard, (id) => (/^v-[a-z0-9]+:[^:]+(?::(?:es-en|en-es))?$/.test(id) && id.length <= 140) ||
      (/(?:^mi-).+:(?:es-en|en-es)$/.test(id) && isPersonalId(id.slice(0, -6)))),
    attempts: list('attempts', (value): value is Attempt => isAttempt(value, isTopic)).slice(0, 250),
    mistakes: list('mistakes', (value): value is Mistake => isMistake(value, isTopic)).slice(0, 40),
    listening: list('listening', (value): value is Heard => isHeard(value, isTopic)).slice(-20),
    accepted: map('accepted', isAccepted, (id) => /^[a-z0-9]+:(?:es-en|en-es)$/.test(id) ||
      (/:(?:es-en|en-es)$/.test(id) && isPersonalId(id.slice(0, -6)))),
    streak: scalar('streak', isDay, base.streak),
    today: scalar('today', isDay, base.today),
    // Los respaldos anteriores no lo traen.
    lab: raw.lab === undefined ? base.lab : decodeLab(raw.lab, () => invalid('lab')),
    bank: parsed.bank,
  };
}

/** La carga local rescata lo legible. Importar un respaldo exige datos válidos antes de reemplazar. */
export const sanitize = (raw: unknown): State => decode(raw, false);
export const parseBackup = (raw: unknown): State => decode(raw, true);

export function load(): State {
  try {
    return sanitize(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'));
  } catch {
    return initialState();
  }
}

export function save(state: State): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export const dayKey = (date = new Date()) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

/** Suma una respuesta al objetivo diario y actualiza la racha. */
export function countAnswer(state: State, now = new Date()): Pick<State, 'today' | 'streak' | 'answered'> {
  const today = dayKey(now);
  const yesterday = dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  const streak = state.streak.day === today ? state.streak : { day: today, count: state.streak.day === yesterday ? state.streak.count + 1 : 1 };
  return { answered: state.answered + 1, streak, today: { day: today, count: state.today.day === today ? state.today.count + 1 : 1 } };
}

export const currentStreak = (state: State, now = new Date()) => {
  const yesterday = dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  return state.streak.day === dayKey(now) || state.streak.day === yesterday ? state.streak.count : 0;
};

// La clave de la API se guarda aparte: nunca entra en el respaldo exportado.
export const MODELS = [
  { id: 'claude-opus-5-5', label: 'Opus 5.5 (la más precisa)' },
  { id: 'claude-sonnet-5-5', label: 'Sonnet 5.5 (más barata)' },
  { id: 'claude-haiku-5-5', label: 'Haiku 5.5 (la más barata)' },
];
export interface AiConfig { key: string; model: string; remember?: boolean }
const AI_KEY = 'cuaderno.ai';
const AI_MODEL = 'cuaderno.ai-model';

export function loadAi(): AiConfig {
  try {
    const session = sessionStorage.getItem(AI_KEY);
    const persistent = localStorage.getItem(AI_KEY);
    const raw: unknown = JSON.parse(session ?? persistent ?? '{}');
    const key = isObject(raw) && typeof raw.key === 'string' ? raw.key : '';
    const model = localStorage.getItem(AI_MODEL) ?? (isObject(raw) ? raw.model : undefined);
    return { key, remember: !!key && session === null && persistent !== null, model: MODELS.some((m) => m.id === model) ? String(model) : MODELS[0].id };
  } catch {
    return { key: '', model: MODELS[0].id };
  }
}

export function saveAi(config: AiConfig): boolean {
  try {
    localStorage.setItem(AI_MODEL, config.model);
    if (config.key && config.remember) {
      localStorage.setItem(AI_KEY, JSON.stringify(config));
      sessionStorage.removeItem(AI_KEY);
    } else {
      if (config.key) sessionStorage.setItem(AI_KEY, JSON.stringify(config));
      else sessionStorage.removeItem(AI_KEY);
      localStorage.removeItem(AI_KEY);
    }
    return true;
  } catch {
    return false;
  }
}

