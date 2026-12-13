// Qué escribís en lugar de qué. Lo viejo pesa cada vez menos, para que el informe hable de ahora.
export interface Confusion { n: number; at: number }
export type Confusions = Record<string, Confusion>;
export const MAX_CONFUSIONS = 300;
const WEEK = 7 * 86_400_000;

export const weight = (entry: Confusion, now: number) => entry.n * 0.95 ** (Math.max(0, now - entry.at) / WEEK);

export function addConfusions(map: Confusions, pairs: [got: string, expected: string][], now: number): Confusions {
  if (!pairs.length) return map;
  const next = { ...map };
  for (const [got, expected] of pairs) {
    const key = `${got}>${expected}`.slice(0, 80);
    next[key] = { n: (next[key] ? weight(next[key], now) : 0) + 1, at: now };
  }
  const keys = Object.keys(next);
  if (keys.length > MAX_CONFUSIONS) {
    for (const key of keys.sort((a, b) => weight(next[a], now) - weight(next[b], now)).slice(0, keys.length - MAX_CONFUSIONS)) delete next[key];
  }
  return next;
}

export const topConfusions = (map: Confusions, now: number, limit = 3) => Object.entries(map)
  .map(([key, entry]) => { const [got, expected] = key.split('>'); return { got, expected, value: weight(entry, now) }; })
  // Una sola vez puede ser un descuido.
  .filter((entry) => entry.value >= 1.5).sort((a, b) => b.value - a.value).slice(0, limit);

/** Los pares que dejan sus marcas: solo cambios de una palabra por otra. */
export const confusionPairs = (issues: readonly { type: string; got?: string; expected?: string }[]): [string, string][] =>
  issues.flatMap(({ type, got, expected }) => got && expected && (type === 'word' || type === 'form' || type === 'meaning') ? [[got, expected] as [string, string]] : []);
