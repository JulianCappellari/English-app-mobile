// Elige dos pares (los más flojos primero) y los alterna, para que haya que decidir cuál es cada vez.
import { CONTRASTS, type Contrast, type ContrastItem } from '../content/contrasts';
import { pick, type Rng } from './rng';
import { retention, type Skill } from './scheduler';

export interface ContrastTurn { contrast: Contrast; item: ContrastItem }

export function contrastSession(skills: Record<string, Skill>, now: number, rng: Rng, length = 10, personal: Contrast[] = []): ContrastTurn[] {
  // Lo que cruzaste vos entra con prioridad, de a uno por tanda.
  const ranked = (list: Contrast[], unknown: number) => list
    .map((entry) => ({ entry, order: (skills[entry.id] ? retention(skills[entry.id], now) : unknown) + rng() * 0.15 }))
    .sort((a, b) => a.order - b.order).map(({ entry }) => entry);
  const mine = ranked(personal, 0.4).slice(0, 1);
  const chosen = [...mine, ...ranked(CONTRASTS, 0.6).slice(0, 2 - mine.length)];
  const queues = chosen.map((contrast) => {
    const rest = [...contrast.items];
    const shuffled: ContrastTurn[] = [];
    while (rest.length) shuffled.push({ contrast, item: rest.splice(rest.indexOf(pick(rng, rest)), 1)[0] });
    return shuffled;
  });
  return Array.from({ length }, (_, i) => queues[i % queues.length].shift()).filter((turn): turn is ContrastTurn => !!turn);
}
