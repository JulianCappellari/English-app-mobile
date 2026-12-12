// Contrastes armados con las palabras del vocabulario que vos cruzaste.
import type { Contrast, ContrastItem } from '../content/contrasts';
import { WORD_USAGE, type Word } from '../content/words';

export type Pair = [string, string];
export const MAX_PAIRS = 20;

/** El par más reciente queda primero y no se repite. */
export function rememberPair(pairs: Pair[], a: string, b: string): Pair[] {
  const same = ([x, y]: Pair) => (x === a && y === b) || (x === b && y === a);
  return a === b ? pairs : [[a, b] as Pair, ...pairs.filter((pair) => !same(pair))].slice(0, MAX_PAIRS);
}

function itemsFor(word: Word, answer: 0 | 1): ContrastItem[] {
  const why = `${word.en} = ${word.es}`;
  const items: ContrastItem[] = [{ text: `«${word.es}» se dice ___`, answer, why }];
  const example = WORD_USAGE[word.en]?.example;
  const blank = new RegExp(`\\b${word.en.replace(/[^a-z ]/gi, '')}\\b`, 'i');
  if (example && blank.test(example)) items.push({ text: example.replace(blank, '___'), answer, why });
  return items;
}

export function personalContrasts(pairs: Pair[], words: Word[]): Contrast[] {
  const byId = new Map(words.map((word) => [word.id, word]));
  return pairs.flatMap(([a, b]) => {
    const first = byId.get(a), second = byId.get(b);
    if (!first || !second || first.en === second.en || first.es === second.es) return [];
    const id = `mio-${first.en}-${second.en}`.toLowerCase().replace(/[^a-z0-9-]+/g, '-').slice(0, 40);
    return [{ id, title: `${first.en} / ${second.en}`, options: [first.en, second.en] as [string, string],
      items: [...itemsFor(first, 0), ...itemsFor(second, 1)] }];
  });
}
