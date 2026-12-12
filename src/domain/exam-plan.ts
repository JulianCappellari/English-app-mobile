// Qué hacer hoy para llegar al examen: primero lo que se está por olvidar, después lo nuevo.
export interface Exam { date: string; minutes: number }
export const EXAM_MINUTES = [10, 15, 20, 30, 45];

/** Segundos estimados por ejercicio. */
const COST = { errors: 60, difficulties: 45, words: 15, sentences: 60 };
export type BlockKind = keyof typeof COST;
export interface Block { kind: BlockKind; count: number; minutes: number }

export function daysLeft(date: string, now: number): number {
  const [y, m, d] = date.split('-').map(Number);
  const today = new Date(now);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) / 86_400_000);
}

export function examPlan(exam: Exam, due: { errors: number; difficulties: number; words: number }, unpractised: number, now: number) {
  const left = daysLeft(exam.date, now);
  let seconds = exam.minutes * 60;
  const blocks: Block[] = [];
  const take = (kind: BlockKind, wanted: number, share: number) => {
    const count = Math.min(wanted, Math.floor(Math.min(seconds, exam.minutes * 60 * share) / COST[kind]));
    if (count <= 0) return;
    seconds -= count * COST[kind];
    blocks.push({ kind, count, minutes: Math.ceil(count * COST[kind] / 60) });
  };
  // Cada repaso tiene un tope para que siempre quede lugar para frases.
  take('errors', due.errors, 0.35);
  take('difficulties', due.difficulties, 0.25);
  take('words', due.words, 0.25);
  take('sentences', Math.floor(seconds / COST.sentences), 1);
  return {
    left, blocks,
    /** Temas nuevos por día para verlos todos antes, dejando la última semana para repasar. */
    topicsPerDay: unpractised ? Math.ceil(unpractised / Math.max(1, left - 7)) : 0,
  };
}
