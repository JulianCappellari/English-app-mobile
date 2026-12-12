// Cuando se juntan repasos se reparten en varios días, sin mover sus fechas: primero sale lo más urgente.
export function spread(pending: number, doneToday: number, limit: number) {
  const today = Math.min(pending, Math.max(0, limit - doneToday));
  return { today, days: pending ? Math.ceil((pending - today) / limit) + (today ? 1 : 0) : 0 };
}

/** Repasos de dificultades por día: acompaña el objetivo diario. */
export const reviewLimit = (goal: number) => Math.max(10, goal);

export const sameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString();
