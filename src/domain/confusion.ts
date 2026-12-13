import { wordAnswers, WORDS, type Word } from '../content/words';
import type { Issue } from './correct';
import * as morph from './morph-en';
import type { WordCard } from './scheduler';

const key = (text: string) => text.normalize('NFC').toLowerCase().replace(/[’‘]/g, "'").replace(/[.,;:!?¡¿]/g, ' ').replace(/\s+/g, ' ').trim();

/** La respuesta equivocada que en realidad es otra palabra del vocabulario (por ejemplo «lend» por «borrow»). */
export function confusedWith(answer: string, word: Word, toSpanish: boolean, words: Word[] = WORDS): Word | undefined {
  const given = key(answer);
  const gives = (entry: Word) => wordAnswers(entry, toSpanish).some((option) => key(option) === given);
  if (!given || gives(word)) return;
  const matches = words.filter((entry) => entry.en !== word.en && gives(entry));
  return matches.find((entry) => entry.topicId === word.topicId) ?? matches[0];
}

let forms: Map<string, Word> | undefined;

/** Palabra del vocabulario a la que pertenece una forma («lent» es de «lend»). */
function entryFor(form: string): Word | undefined {
  if (!forms) {
    const single = WORDS.filter((word) => !word.en.includes(' '));
    forms = new Map(single.flatMap((word) => [morph.thirdPerson(word.en), morph.past(word.en), morph.participle(word.en), morph.ing(word.en)]
      .map((inflected): [string, Word] => [inflected, word])));
    // La forma exacta de una entrada manda sobre la conjugación de otra.
    for (const word of single) forms.set(word.en.toLowerCase(), word);
  }
  return forms.get(form);
}

/** En una oración: usaste una palabra del vocabulario donde iba otra. */
export function confusedPairs(issues: readonly Issue[]): [used: Word, wanted: Word][] {
  const pairs = new Map<string, [Word, Word]>();
  for (const { type, got, expected } of issues) {
    if ((type !== 'word' && type !== 'meaning') || !got || !expected) continue;
    const used = entryFor(got), wanted = entryFor(expected);
    if (used && wanted && used.en !== wanted.en) pairs.set(`${used.en}/${wanted.en}`, [used, wanted]);
  }
  return [...pairs.values()];
}

/** Las tarjetas que ya tenías de esas palabras quedan para repasar ahora; las nuevas no se inventan. */
export function bringForward(cards: Record<string, WordCard>, pairs: [Word, Word][], now: number): Record<string, WordCard> {
  const next = { ...cards };
  for (const word of pairs.flat()) {
    const id = `${word.id}:es-en`;
    if (next[id] && next[id].due > now) next[id] = { ...next[id], due: now };
  }
  return next;
}
