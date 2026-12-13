import { TOPICS } from '../content/topics';
import { ACCENTS, type Accent } from '../content/ipa';
import { MAX_FAVORITES, NOTE_LIMIT, TEXT_LIMIT, type Favorite } from '../domain/favorites';
import { decodeLab } from '../domain/lab/decode';
import { emptyLab, type Lab } from '../domain/lab/model';
import type { IssueType } from '../domain/correct';
import { ERROR_KINDS, type ErrorKind } from '../domain/errors';
import { EXAM_MINUTES, type Exam } from '../domain/exam-plan';
import { MAX_DAYS, type DayLog, type Days } from '../domain/history';
import { MAX_PAIRS, type Pair } from '../domain/personal-contrasts';
import type { Solved } from '../domain/workshop';
import { MAX_CONFUSIONS, type Confusion, type Confusions } from '../domain/confusions';
import { LESSON_KINDS, MAX_LESSON_ITEMS, type Lesson } from '../domain/lesson-types';
import type { Placement } from '../domain/placement';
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
  /** Tipos de error de una traducción. */
  errors?: ErrorKind[];
  /** Probabilidad de recordarla que daba el algoritmo antes de contestar. */
  predicted?: number;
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
  days: Days;
  /** Dominio por estructura gramatical y por par de contrastes. */
  structures: Record<string, Skill>;
  contrasts: Record<string, Skill>;
  exam: Exam | null;
  /** Errores propios ya trabajados en el taller. */
  workshop: Record<string, Solved>;
  /** Pares de palabras del vocabulario que cruzaste. */
  confused: Pair[];
  /** Qué escribís en lugar de qué, también en oraciones. */
  confusions: Confusions;
  /** Ya pasó la bienvenida. */
  onboarded: boolean;
  placement: Placement | null;
  /** Última copia exportada. */
  backup: { at: number; answered: number };
  /** La clase del día, para retomarla. */
  lesson: Lesson | null;
  /** Permiso para reconocer voz (el audio lo procesa el navegador, fuera del teléfono). */
  speech: boolean;
  /** Acento de referencia del laboratorio de pronunciación. */
  accent: Accent;
  /** Consignas marcadas como «suena rara». */
  flagged: string[];
  /** Cada repaso de palabra: tarjeta, momento, nota y días desde el anterior. Sirve para ajustar FSRS más adelante. */
  revlog: Review[];
  /** Repasos de False Friends Lab y Pronunciation Lab, por concepto y habilidad. */
  labCards: Record<string, WordCard>;
  /** Lo que confundiste o marcaste en los laboratorios. */
  labMarks: Record<string, LabMark>;
  /** «Mis favoritos»: lo que guardaste a mano, lo más nuevo primero. */
  favorites: Favorite[];
}

/** `ok`: situaciones (un bit cada una) en las que se escribió bien sin ayuda. */
export interface LabMark { errors: number; saved: boolean; at: number; ok?: number }

export type Review = [card: string, at: number, grade: 1 | 3, elapsedDays: number];
export const MAX_REVLOG = 5000;

export const STORAGE_KEY = 'cuaderno.v1';
export const GOALS = [5, 10, 15, 25, 40];

export const initialState = (): State => ({
  version: 1, direction: 'en-es', entryMode: 'keyboard', goal: 15, answered: 0, seen: [], skills: {}, directionSkills: {}, retries: [], words: {},
  mistakes: [], attempts: [], listening: [], accepted: {}, streak: { day: '', count: 0 }, today: { day: '', count: 0 },
  lab: emptyLab(), bank: emptyBank(), days: {}, structures: {}, contrasts: {}, exam: null, workshop: {}, confused: [],
  confusions: {}, onboarded: false, placement: null, backup: { at: 0, answered: 0 }, lesson: null, speech: false, accent: 'en-US', flagged: [], revlog: [], labCards: {}, labMarks: {}, favorites: [],
});

const isObject = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const isString = (x: unknown, max: number): x is string => typeof x === 'string' && x.length <= max;
const nonnegative = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0;
const isAccent = (x: unknown): x is Accent => typeof x === 'string' && Object.hasOwn(ACCENTS, x);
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
  count(x.interval) && count(x.reps) && timestamp(x.due) &&
  (x.stability === undefined || (nonnegative(x.stability) && x.stability > 0)) &&
  (x.difficulty === undefined || (nonnegative(x.difficulty) && x.difficulty >= 1 && x.difficulty <= 10)) &&
  (x.last === undefined || timestamp(x.last)) && (x.lapses === undefined || count(x.lapses));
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
  typeof x.review === 'boolean' && focus(x.focus) &&
  (x.errors === undefined || (Array.isArray(x.errors) && x.errors.every(isErrorKind))) &&
  (x.predicted === undefined || (nonnegative(x.predicted) && x.predicted <= 1));
const isErrorKind = (x: unknown): x is ErrorKind => ERROR_KINDS.some((kind) => kind === x);
const isDayLog = (x: unknown): x is DayLog => isObject(x) && count(x.answered) && count(x.right) && count(x.close) && count(x.wrong) &&
  isObject(x.errors) && Object.entries(x.errors).every(([kind, value]) => isErrorKind(kind) && count(value));
const isExam = (x: unknown): x is Exam | null => x === null || (isObject(x) && typeof x.date === 'string' &&
  /^\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])$/.test(x.date) && EXAM_MINUTES.some((minutes) => minutes === x.minutes));
const isSlug = (id: string) => /^[a-z0-9-]{1,40}$/.test(id);
const isSolved = (x: unknown): x is Solved => isObject(x) && count(x.stage) && timestamp(x.dueAt);
const isPair = (x: unknown): x is Pair => Array.isArray(x) && x.length === 2 && x.every((id) => isString(id, 140) && !!id);
const isHeard = (x: unknown, isTopic: KnownTopic): x is Heard => isObject(x) && isString(x.id, 40) && !!x.id && isTopic(x.topicId) &&
  pattern(x.patternId, x.topicId) && isString(x.en, 600) && !!x.en && (x.pastRead === undefined || typeof x.pastRead === 'boolean') &&
  count(x.stage) && x.stage <= 2 && timestamp(x.dueAt);
const isConfusion = (x: unknown): x is Confusion => isObject(x) && nonnegative(x.n) && timestamp(x.at);
const isPlacement = (x: unknown): x is Placement | null => x === null || (isObject(x) && typeof x.theta === 'number' && Math.abs(x.theta) <= 3 &&
  nonnegative(x.se) && x.se <= 3 && timestamp(x.at));
const isBackup = (x: unknown): x is State['backup'] => isObject(x) && timestamp(x.at) && count(x.answered);
const isBoolean = (x: unknown): x is boolean => typeof x === 'boolean';
const isLesson = (x: unknown): x is Lesson | null => x === null || (isObject(x) && typeof x.day === 'string' && /^\d{4}-\d\d-\d\d$/.test(x.day) &&
  count(x.done) && Array.isArray(x.items) && x.items.length <= MAX_LESSON_ITEMS && x.items.every((item) => isObject(item) &&
    LESSON_KINDS.some((kind) => kind === item.kind) && isString(item.ref, 160) && isString(item.why, 200)));
const isReview = (x: unknown): x is Review => Array.isArray(x) && x.length === 4 && isString(x[0], 140) && timestamp(x[1]) &&
  (x[2] === 1 || x[2] === 3) && nonnegative(x[3]);
const isLabMark = (x: unknown): x is LabMark => isObject(x) && count(x.errors) && typeof x.saved === 'boolean' && timestamp(x.at) &&
  (x.ok === undefined || (count(x.ok) && (x.ok as number) < 256));
const isFavorite = (x: unknown): x is Favorite => isObject(x) && isString(x.id, 40) && !!x.id && isString(x.en, TEXT_LIMIT) && !!x.en &&
  isString(x.es, TEXT_LIMIT) && isString(x.from, 60) && (x.note === undefined || isString(x.note, NOTE_LIMIT)) && timestamp(x.at);
const isLabId = (id: string) => /^(?:ff|pr|vb):[a-z0-9-]{1,60}$/.test(id);
const isLabKey = (id: string) => /^(?:ff|pr|vb):[a-z0-9-]{1,60}:[a-z]{1,10}$/.test(id);
const isAccepted = (x: unknown): x is string[] => Array.isArray(x) && x.every((value) => isString(value, 1500) && !!value.trim());
const isSeen = (x: unknown): x is string => typeof x === 'string' &&
  ((x.length <= 36 && /^(?:(?:en-es|es-en|dictation):[a-z0-9]+:)?[a-z0-9]+$/.test(x)) ||
  (/^(?:en-es|es-en):mi-/.test(x) && isPersonalId(x.slice(6))));
const COURSE_TOPICS = new Set(TOPICS.map(({ id }) => id));
const isWordKey = (id: string) => (/^v-[a-z0-9]+:[^:]+(?::(?:es-en|en-es))?$/.test(id) && id.length <= 140) ||
  (/(?:^mi-).+:(?:es-en|en-es)$/.test(id) && isPersonalId(id.slice(0, -6)));

/** Campos que los respaldos anteriores no traen. */
const ADDED_LATER = new Set<keyof State>(['attempts', 'listening', 'directionSkills', 'entryMode', 'days', 'structures', 'contrasts', 'exam', 'workshop', 'confused',
  'confusions', 'onboarded', 'placement', 'backup', 'lesson', 'speech', 'accent', 'flagged', 'revlog', 'labCards', 'labMarks', 'favorites']);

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
    if (value !== undefined || !ADDED_LATER.has(key)) invalid(key);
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
    words: map('words', isWordCard, isWordKey),
    attempts: list('attempts', (value): value is Attempt => isAttempt(value, isTopic)).slice(0, 250),
    mistakes: list('mistakes', (value): value is Mistake => isMistake(value, isTopic)).slice(0, 40),
    listening: list('listening', (value): value is Heard => isHeard(value, isTopic)).slice(-20),
    accepted: map('accepted', isAccepted, (id) => /^[a-z0-9]+:(?:es-en|en-es)$/.test(id) ||
      (/:(?:es-en|en-es)$/.test(id) && isPersonalId(id.slice(0, -6))) || isWordKey(id)),
    streak: scalar('streak', isDay, base.streak),
    today: scalar('today', isDay, base.today),
    // Los respaldos anteriores no lo traen.
    lab: raw.lab === undefined ? base.lab : decodeLab(raw.lab, () => invalid('lab')),
    bank: parsed.bank,
    days: Object.fromEntries(Object.entries(map('days', isDayLog, (id) => /^\d{4}-\d\d-\d\d$/.test(id))).sort().slice(-MAX_DAYS)),
    structures: map('structures', isSkill, isSlug),
    contrasts: map('contrasts', isSkill, isSlug),
    exam: scalar('exam', isExam, null),
    workshop: map('workshop', isSolved, (id) => id.length > 0 && id.length <= 80),
    confused: list('confused', isPair).slice(0, MAX_PAIRS),
    confusions: Object.fromEntries(Object.entries(map('confusions', isConfusion, (id) => id.length <= 80 && id.includes('>'))).slice(0, MAX_CONFUSIONS)),
    // Quien ya venía usando la app no necesita la bienvenida.
    onboarded: scalar('onboarded', isBoolean, typeof raw.answered === 'number' && raw.answered > 0),
    placement: scalar('placement', isPlacement, null),
    backup: scalar('backup', isBackup, base.backup),
    lesson: scalar('lesson', isLesson, null),
    speech: scalar('speech', isBoolean, false),
    accent: scalar('accent', isAccent, 'en-US'),
    flagged: list('flagged', (value): value is string => isString(value, 80) && !!value).slice(-100),
    revlog: list('revlog', isReview).slice(-MAX_REVLOG),
    labCards: map('labCards', isWordCard, isLabKey),
    labMarks: map('labMarks', isLabMark, isLabId),
    favorites: list('favorites', isFavorite).slice(0, MAX_FAVORITES),
  };
}

/** La carga local rescata lo legible. Importar un respaldo exige datos válidos antes de reemplazar. */
export const sanitize = (raw: unknown): State => decode(raw, false);
export const parseBackup = (raw: unknown): State => decode(raw, true);

export const RESCUE_KEY = STORAGE_KEY + '.rescate';

/** Antes de que un guardado pise datos que no se pudieron leer enteros, se conserva una copia tal cual. */
function rescue(raw: string) {
  try {
    if (!localStorage.getItem(RESCUE_KEY)) localStorage.setItem(RESCUE_KEY, raw);
  } catch {
    // Sin espacio no hay copia; la app sigue funcionando.
  }
}

export function load(): State {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return initialState();
    const data: unknown = JSON.parse(raw);
    try {
      return parseBackup(data);
    } catch {
      rescue(raw);
      return sanitize(data);
    }
  } catch {
    if (raw !== null) rescue(raw);
    return initialState();
  }
}

export function rescued(): string | null {
  try {
    return localStorage.getItem(RESCUE_KEY);
  } catch {
    return null;
  }
}

export function discardRescued() {
  try {
    localStorage.removeItem(RESCUE_KEY);
  } catch {
    // Nada que hacer: la copia queda.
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

