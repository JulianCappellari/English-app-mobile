// Totales por día. Los intentos se recortan a los últimos 250; esto conserva la evolución.
import { ERROR_KINDS, type ErrorKind } from './errors';
import type { Outcome } from './scheduler';

export interface DayLog { answered: number; right: number; close: number; wrong: number; errors: Partial<Record<ErrorKind, number>> }
export type Days = Record<string, DayLog>;

export const MAX_DAYS = 400;
const DAY = 86_400_000;

/** Fecha local AAAA-MM-DD: ordena como texto. */
export function isoDay(at: number): string {
  const date = new Date(at);
  const two = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

const empty = (): DayLog => ({ answered: 0, right: 0, close: 0, wrong: 0, errors: {} });

/** Suma (o, con `delta` −1, quita) una respuesta en su día. */
export function logAnswer(days: Days, at: number, outcome: Outcome | 'unscored', errors: ErrorKind[] = [], delta: 1 | -1 = 1): Days {
  const key = isoDay(at);
  const day = days[key] ?? empty();
  const add = (value: number) => Math.max(0, value + delta);
  const next: DayLog = { ...day, answered: add(day.answered), errors: { ...day.errors } };
  if (outcome !== 'unscored') next[outcome] = add(next[outcome]);
  for (const kind of errors) next.errors[kind] = add(next.errors[kind] ?? 0);
  const all = { ...days, [key]: next };
  const keys = Object.keys(all);
  if (keys.length > MAX_DAYS) for (const old of keys.sort().slice(0, keys.length - MAX_DAYS)) delete all[old];
  return all;
}

/** Errores de los últimos `span` días frente a los `span` anteriores, cada 100 respuestas. */
export function errorTrends(days: Days, now: number, span = 14) {
  const sum = (from: number) => {
    const total = empty();
    for (let i = from; i < from + span; i++) {
      const day = days[isoDay(now - i * DAY)];
      if (!day) continue;
      total.answered += day.answered;
      for (const kind of ERROR_KINDS) total.errors[kind] = (total.errors[kind] ?? 0) + (day.errors[kind] ?? 0);
    }
    return total;
  };
  const current = sum(0), previous = sum(span);
  const rate = (log: DayLog, kind: ErrorKind) => log.answered ? Math.round((log.errors[kind] ?? 0) / log.answered * 100) : 0;
  const trends = ERROR_KINDS.filter((kind) => current.errors[kind])
    .map((kind) => ({ kind, count: current.errors[kind]!, now: rate(current, kind), before: rate(previous, kind) }))
    .sort((a, b) => b.count - a.count);
  return { trends, answered: current.answered, comparable: current.answered >= 10 && previous.answered >= 10 };
}

export const recentDays = (days: Days, limit = 14) => Object.keys(days).sort().reverse().slice(0, limit).map((day) => ({ day, ...days[day] }));
