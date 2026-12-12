// Decisiones de qué practicar: reglas y estadística sobre tu historial, sin modelos entrenados.
// Todo es puro (recibe el reloj y el azar) y cada elección puede explicar su motivo.
import { chooseTopic, retention, type Skill } from './scheduler';
import type { Rng } from './rng';
import type { Direction, Exercise } from './types';

/** Grafo de temas: para el de la izquierda conviene tener firmes los de la derecha. No tiene ciclos. */
export const PREREQUISITES: Record<string, string[]> = {
  u2: ['u1'], u3: ['u1'], u4: ['u2'], u5: ['v-modifiers'], u6: ['u1'], u7: ['u1'], u8: ['u6'],
  g9a: ['u8', 'u2'], g9b: ['u4'], g9c: ['u4', 'u2'], g10a: ['v-where'], g10b: ['v-phrasal'], g10c: ['u4'],
  g11a: ['u2'], g11b: ['u6'], g11c: ['u2'], g12a: ['u4'], g12b: ['g12a'], g12c: ['u2'],
  'v-where': ['v-placeprep'],
};

/** Respuestas mínimas antes de sacar conclusiones sobre un tema. */
export const ENOUGH = 3;
const WEAK = 0.55;
const SOLID = 0.7;

/** Sin datos no se supone que está flojo. */
export const isWeak = (skill: Skill | undefined, now: number) => !!skill && skill.seen >= ENOUGH && retention(skill, now) < WEAK;

/** Encadenamiento hacia atrás: la base floja más profunda que explica la dificultad con `topic`. */
export function weakBase(topic: string, skills: Record<string, Skill | undefined>, now: number, eligible?: ReadonlySet<string>): string | undefined {
  const visited = new Set([topic]);
  function walk(id: string): string | undefined {
    for (const base of PREREQUISITES[id] ?? []) {
      if (visited.has(base)) continue;
      visited.add(base);
      const deeper = walk(base);
      if (deeper) return deeper;
      if ((!eligible || eligible.has(base)) && isWeak(skills[base], now)) return base;
    }
  }
  return walk(topic);
}

export interface TopicChoice {
  topic: string;
  /** Tema más avanzado que motivó volver a una base. */
  baseOf?: string;
}

/**
 * Elige tema para la mezcla: alterna (no repite los recientes), prioriza lo flojo como antes
 * y, si lo elegido se apoya en algo que te cuesta, practica primero esa base.
 */
export function planTopic(topics: string[], skills: Record<string, Skill | undefined>, recent: string[], now: number, rng: Rng): TopicChoice {
  const rest = topics.filter((topic) => !recent.includes(topic));
  const pool = rest.length ? rest : topics;
  const known = Object.fromEntries(pool.flatMap((topic) => skills[topic] ? [[topic, skills[topic]!]] : []));
  const chosen = chooseTopic(pool, known, recent[0], now, rng);
  const skill = skills[chosen];
  if (skill && retention(skill, now) >= SOLID) return { topic: chosen };
  const base = weakBase(chosen, skills, now, new Set(pool));
  return base ? { topic: base, baseOf: chosen } : { topic: chosen };
}

/** En práctica mixta se recupera primero el sentido menos usado en la ventana reciente. */
export function mixedDirection(history: readonly Direction[], rng: Rng): Direction {
  const balance = history.slice(0, 6).reduce((sum, direction) => sum + (direction === 'en-es' ? 1 : -1), 0);
  if (balance > 0) return 'es-en';
  if (balance < 0) return 'en-es';
  return rng() < 0.5 ? 'en-es' : 'es-en';
}

const CLAUSES = /\b(if|unless|although|though|because|while|when|which|who|whose|where|before|after|until|so that)\b/g;
const COMPLEX = /\b(would|could|might|should) have\b|\bhad (been|\w+ed)\b|\b(has|have) been\b|\bused to\b/g;

/** Medida simple y explicable: largo, cláusulas, tiempos compuestos y negación. */
export function difficultyOf(exercise: Pick<Exercise, 'en'>): number {
  const text = exercise.en[0].toLowerCase().replaceAll('’', "'");
  return text.split(/\s+/).length + 3 * (text.match(CLAUSES)?.length ?? 0) + 3 * (text.match(COMPLEX)?.length ?? 0) +
    (/\b(not|never|nobody|nothing)\b|n't\b/.test(text) ? 2 : 0);
}

export type Level = 'easier' | 'any' | 'harder';

/** Aciertos a los que se apunta: ni tan fácil que aburra ni tan difícil que frustre. */
export const TARGET_SUCCESS = 0.8;

/** Estimación simple: lo que venís recordando del tema y sus estructuras, menos lo compleja que es la frase. */
export function predictSuccess(skills: (Skill | undefined)[], exercise: Pick<Exercise, 'en'>, now: number): number {
  const known = skills.flatMap((skill) => skill && skill.seen >= ENOUGH ? [retention(skill, now)] : []);
  const base = known.length ? known.reduce((a, b) => a + b, 0) / known.length : TARGET_SUCCESS;
  return Math.min(0.95, Math.max(0.05, base - (difficultyOf(exercise) - 12) * 0.015));
}

export function closestToTarget<T>(candidates: T[], predict: (item: T) => number): T | undefined {
  const distance = (item: T) => Math.abs(predict(item) - TARGET_SUCCESS);
  return candidates.reduce<T | undefined>((best, item) => !best || distance(item) < distance(best) ? item : best, undefined);
}

/** Con pocos datos no se ajusta nada. La banda del medio tampoco: evita que oscile. */
export function levelFor(skill: Skill | undefined, now: number): Level {
  if (!skill || skill.seen < 5) return 'any';
  const value = retention(skill, now);
  return value >= 0.8 ? 'harder' : value < WEAK ? 'easier' : 'any';
}

/** Entre candidatas ya válidas, la que mejor calza con el nivel. */
export function pickByLevel<T extends Pick<Exercise, 'en'>>(candidates: T[], level: Level): T | undefined {
  if (level === 'any') return candidates[0];
  const sign = level === 'easier' ? 1 : -1;
  return candidates.reduce<T | undefined>((best, item) => !best || sign * (difficultyOf(item) - difficultyOf(best)) < 0 ? item : best, undefined);
}

export type StepKind = 'errors' | 'difficulties' | 'words' | 'topic' | 'conversation';

export interface Signals {
  dueErrors: number;
  dueDifficulties: number;
  /** Vencidas en total, cuando se reparten en varios días. */
  backlog?: number;
  dueWords: number;
  weakTopic?: { id: string; title: string; percent: number };
  /** Días desde la última conversación; sin dato, nunca hiciste una. */
  daysSinceTalk?: number;
  answered: number;
}

export type Step =
  { utility: number; title: string; reason: string } &
  ({ kind: 'topic'; topicId: string } | { kind: Exclude<StepKind, 'topic'> });

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * Ordena lo que conviene hacer ahora. Solo entra lo que tiene algo real detrás; la utilidad
 * pesa primero lo que se olvida si no se repasa y crece (con tope) con la cantidad acumulada.
 */
export function nextSteps({ dueErrors, dueDifficulties, backlog, dueWords, weakTopic, daysSinceTalk, answered }: Signals): Step[] {
  const steps: Step[] = [];
  const urgency = (base: number, n: number) => base + Math.min(n, 30);
  if (dueErrors) steps.push({ kind: 'errors', utility: urgency(60, dueErrors * 3), title: 'Repasar tus errores', reason: `${plural(dueErrors, 'error ya toca', 'errores ya tocan')} hoy.` });
  if (dueDifficulties) steps.push({ kind: 'difficulties', utility: urgency(50, dueDifficulties), title: 'Repasar tus dificultades', reason: backlog && backlog > dueDifficulties
    ? `${dueDifficulties} para hoy, de ${backlog} vencidas. El resto se reparte en los próximos días.`
    : `${plural(dueDifficulties, 'dificultad vencida', 'dificultades vencidas')}.` });
  if (dueWords) steps.push({ kind: 'words', utility: urgency(45, dueWords), title: 'Repasar palabras', reason: `${plural(dueWords, 'palabra pendiente', 'palabras pendientes')} de repaso.` });
  if (weakTopic) steps.push({ kind: 'topic', utility: 55, topicId: weakTopic.id, title: weakTopic.title, reason: `${weakTopic.percent} % de dominio estimado según tu práctica.` });
  // La conversación pone todo en uso; se propone cuando ya hay práctica previa y hace rato que no.
  if (answered >= 10 && (daysSinceTalk === undefined || daysSinceTalk >= 3)) {
    steps.push({ kind: 'conversation', utility: 40, title: 'Hacer una conversación', reason: daysSinceTalk === undefined ? 'Usá lo practicado en una situación real.' : `Tu último diálogo fue hace ${daysSinceTalk} días.` });
  }
  return steps.sort((a, b) => b.utility - a.utility);
}

/** En el dictado lo que más cuesta es retener la frase: el nivel es su largo en palabras. */
export const DICTATION_LEVELS = [
  { min: 1, max: 5, label: 'frases cortas' },
  { min: 6, max: 7, label: 'frases medianas' },
  { min: 8, max: 10, label: 'frases largas' },
  { min: 11, max: Infinity, label: 'frases muy largas' },
];

/**
 * Escalera adaptativa «dos aciertos suben, un error baja»: tiende a dejarte cerca del 70 % de aciertos.
 * Un «casi» corta la racha sin bajar. El historial viene del más nuevo al más viejo.
 */
export function dictationLevel(history: readonly { channel: string; outcome: string; review?: boolean }[]): number {
  let level = 1;
  let streak = 0;
  for (let i = history.length - 1; i >= 0; i--) {
    const { channel, outcome, review } = history[i];
    // Una frase ya escuchada no mide el nivel.
    if (channel !== 'dictation' || review) continue;
    streak = outcome === 'right' ? streak + 1 : 0;
    if (streak === 2) {
      level = Math.min(DICTATION_LEVELS.length - 1, level + 1);
      streak = 0;
    } else if (outcome === 'wrong') level = Math.max(0, level - 1);
  }
  return level;
}
