// FSRS-4.5 (open-spaced-repetition) con sus parámetros por defecto: cada tarjeta tiene una estabilidad
// (días hasta que la probabilidad de recordarla baja al 90 %) y una dificultad de 1 a 10.
const W = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
const DECAY = -0.5;
const FACTOR = 19 / 81;

/** 1 = no salió, 2 = casi, 3 = bien. */
export type Grade = 1 | 2 | 3;
export interface Memory { stability: number; difficulty: number }

const clamp = (value: number) => Math.min(10, Math.max(1, value));
const initialDifficulty = (grade: number) => clamp(W[4] - (grade - 3) * W[5]);

/** Probabilidad de recordar después de `days` días. */
export const retrievability = (days: number, stability: number) => (1 + FACTOR * Math.max(0, days) / stability) ** DECAY;

export const firstReview = (grade: Grade): Memory => ({ stability: W[grade - 1], difficulty: initialDifficulty(grade) });

export function nextMemory({ stability: s, difficulty: d }: Memory, grade: Grade, days: number): Memory {
  const r = retrievability(days, s);
  const difficulty = clamp(W[7] * initialDifficulty(3) + (1 - W[7]) * (d - W[6] * (grade - 3)));
  const stability = grade === 1
    ? Math.min(s, W[11] * d ** -W[12] * ((s + 1) ** W[13] - 1) * Math.exp(W[14] * (1 - r)))
    : s * (Math.exp(W[8]) * (11 - d) * s ** -W[9] * (Math.exp(W[10] * (1 - r)) - 1) * (grade === 2 ? W[15] : 1) + 1);
  return { stability: Math.min(36_500, Math.max(0.1, stability)), difficulty };
}
