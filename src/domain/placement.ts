// Prueba de nivel adaptativa: modelo de Rasch con estimación EAP. Es una estimación, no un certificado.
import { CEFR, type Cefr } from '../content/levels';
import type { PlacementItem } from '../content/placement-items';
import type { Rng } from './rng';

export interface Placement { theta: number; se: number; at: number }
export interface Answered { item: PlacementItem; right: boolean }

export const DIFFICULTY: Record<Cefr, number> = { A1: -1.5, A2: -0.5, B1: 0.5, B2: 1.5 };
export const MAX_ITEMS = 20;
export const MIN_ITEMS = 10;
export const ENOUGH_SE = 0.4;

const GRID = Array.from({ length: 61 }, (_, i) => -3 + i / 10);
export const probability = (theta: number, difficulty: number) => 1 / (1 + Math.exp(-(theta - difficulty)));

/** Media y desvío de la distribución posterior, con un punto de partida normal y ancho. */
export function estimate(answers: Answered[]): { theta: number; se: number } {
  const weights = GRID.map((theta) => answers.reduce((weight, { item, right }) => {
    const p = probability(theta, DIFFICULTY[item.level]);
    return weight * (right ? p : 1 - p);
  }, Math.exp(-theta * theta / (2 * 1.5 * 1.5))));
  const total = weights.reduce((a, b) => a + b, 0);
  const theta = GRID.reduce((sum, value, i) => sum + value * weights[i], 0) / total;
  const variance = GRID.reduce((sum, value, i) => sum + (value - theta) ** 2 * weights[i], 0) / total;
  return { theta, se: Math.sqrt(variance) };
}

export const finished = (answers: Answered[], items: readonly PlacementItem[]) => answers.length >= Math.min(MAX_ITEMS, items.length) ||
  (answers.length >= MIN_ITEMS && estimate(answers).se < ENOUGH_SE);

/** El ítem más informativo es el de dificultad más cercana a la estimación; entre iguales, un tema nuevo. */
export function nextItem(answers: Answered[], items: readonly PlacementItem[], rng: Rng): PlacementItem | undefined {
  const used = new Set(answers.map(({ item }) => item.id));
  const topics = new Set(answers.map(({ item }) => item.topicId));
  const { theta } = estimate(answers);
  return items.filter((item) => !used.has(item.id))
    .map((item) => ({ item, cost: Math.abs(DIFFICULTY[item.level] - theta) + (topics.has(item.topicId) ? 0.3 : 0) + rng() * 0.2 }))
    .sort((a, b) => a.cost - b.cost)[0]?.item;
}

export const levelOf = (theta: number): Cefr => CEFR[theta < -1 ? 0 : theta < 0 ? 1 : theta < 1 ? 2 : 3];

/** «B1» o, si el margen cruza un límite, «entre A2 y B1». */
export function levelLabel({ theta, se }: Pick<Placement, 'theta' | 'se'>): string {
  const low = levelOf(theta - se), high = levelOf(theta + se);
  return low === high ? low : `entre ${low} y ${high}`;
}
