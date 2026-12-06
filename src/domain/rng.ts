export interface Rng {
  (): number;
  select?: (size: number) => number;
}

export function seeded(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const pick = <T>(rng: Rng, list: readonly T[]): T =>
  list[rng.select ? rng.select(list.length) : Math.floor(rng() * list.length)];

export const chance = (rng: Rng, probability: number): boolean =>
  rng.select ? rng.select(2) === 0 : rng() < probability;

/** Recorre rutas de decisión finitas, incluso cuando las ramas tienen distinta longitud. */
export function* enumerate<T>(build: (rng: Rng) => T): Generator<T> {
  const path: number[] = [];
  while (true) {
    const sizes: number[] = [];
    const rng: Rng = () => { throw new Error('Usá pick o chance para decisiones del generador.'); };
    rng.select = (size) => {
      if (!size) throw new Error('No hay opciones para generar la consigna.');
      return path[sizes.push(size) - 1] ?? 0;
    };
    yield build(rng);
    let index = sizes.length - 1;
    while (index >= 0 && (path[index] ?? 0) + 1 === sizes[index]) index--;
    if (index < 0) return;
    while (path.length <= index) path.push(0);
    path[index]++;
    path.length = index + 1;
  }
}

export function hash(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}
