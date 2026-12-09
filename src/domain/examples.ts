import { SITUATIONS } from '../content/situations';
import { meanings, type Word } from '../content/words';
import { curatedFor, TOPIC_IDS } from './bank';
import * as morph from './morph-en';

export interface Example { en: string; es: string }

const tokens = (text: string) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u0302\u0308]/g, '').normalize('NFC')
  .split(/[^a-zñ']+/).filter(Boolean);

let pairs: (Example & { enKey: string; esWords: string[] })[] | undefined;

function sentences() {
  return pairs ??= [
    ...TOPIC_IDS.flatMap((topic) => curatedFor(topic).map((exercise) => ({ en: exercise.en[0], es: exercise.es[0] }))),
    ...SITUATIONS.flatMap((situation) => situation.dialogues.flatMap((dialogue) => dialogue.lines.map((line) => ({ en: line.en[0], es: line.es })))),
  ].map((pair) => ({ ...pair, enKey: ` ${tokens(pair.en).join(' ')} `, esWords: tokens(pair.es) }))
    .sort((a, b) => a.en.length - b.en.length);
}

/**
 * La oración más corta del banco que usa la palabra en el mismo sentido: además de aparecer en inglés,
 * la traducción tiene que traer el significado de la tarjeta («watch» reloj no sirve para «watch» mirar).
 * Ante la duda no devuelve nada.
 */
export function exampleFor(word: Pick<Word, 'en' | 'es'>): Example | undefined {
  const forms = (word.en.includes(' ') ? [word.en] : [word.en, morph.thirdPerson(word.en), morph.past(word.en), morph.participle(word.en), morph.ing(word.en)])
    .map((form) => ` ${tokens(form).join(' ')} `);
  const senses = meanings(word.es).map((meaning) => tokens(meaning.split('(')[0])[0]).filter(Boolean);
  const translates = (said: string) => senses.some((sense) => sense.length < 4 ? said === sense
    : said.startsWith(sense.slice(0, sense.length > 5 ? -2 : -1)) && said.length <= sense.length + 3);
  const found = sentences().find((pair) => forms.some((form) => pair.enKey.includes(form)) && pair.esWords.some(translates));
  return found && { en: found.en, es: found.es };
}
