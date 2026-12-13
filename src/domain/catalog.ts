import { TOPICS, topicById } from '../content/topics';
import { WORDS, wordAnswers, type Word } from '../content/words';
import { bankKey, entryKey, type PersonalBank, type PersonalEntry } from './personal-bank';
import type { Topic } from './types';

export function catalogTopics(bank: PersonalBank): Topic[] {
  return [...TOPICS, ...bank.topics.map(({ id, title, rules }): Topic => ({ id, title, rules, group: 'Mis temas' }))];
}

export function catalogTopic(bank: PersonalBank, id: string): Topic | undefined {
  const topic = bank.topics.find((item) => item.id === id);
  return topic ? { ...topic, group: 'Mis temas' } : topicById(id);
}

const asWord = (entry: PersonalEntry): Word => ({
  id: entry.id, topicId: entry.topicId, en: entry.en[0], es: entry.es[0], personal: entry,
});

// Una expresión como «Really?» también sirve para vocabulario. Nunca separamos
// una oración en palabras sin traducción propia ni cambiamos el JSON guardado.
function isWordPrompt(entry: PersonalEntry) {
  return /^[\p{L}]+(?:['-]\p{L}+)*$/u.test(bankKey(entry.en[0]).replace(/…+$/, '')) &&
    entry.en.every((s) => s.length <= 80) && entry.es.every((s) => s.length <= 80);
}

const courseKeys = new Map(WORDS.flatMap((word, index) =>
  wordAnswers(word, true).map((es) => [entryKey(word.en, es), index] as const)));

export function catalogWords(bank: PersonalBank): Word[] {
  const words = [...WORDS, ...bank.words.map(asWord)];
  if (!bank.sentences.length) return words;
  const known = new Map(courseKeys);
  const indexWord = (entry: PersonalEntry, index: number) => {
    for (const es of entry.es) known.set(entryKey(entry.en[0], es), index);
  };
  bank.words.forEach((entry, i) => indexWord(entry, WORDS.length + i));
  for (const entry of bank.sentences) {
    if (!isWordPrompt(entry)) continue;
    const match = entry.es.map((es) => known.get(entryKey(entry.en[0], es))).find((i) => i !== undefined);
    if (match === undefined) {
      indexWord(entry, words.length);
      words.push(asWord(entry));
    } else if (!words[match].personal) {
      // Si ya se estudiaba en el curso, conservar su ID, el tema y las respuestas válidas.
      const original = words[match];
      words[match] = { ...original, personal: { ...entry,
        en: [...new Set([...entry.en, ...wordAnswers(original, false)])],
        es: [...new Set([...entry.es, ...wordAnswers(original, true)])],
      } };
      indexWord(entry, match);
    }
  }
  return words;
}

export function wordsFor(words: Word[], theme: string) {
  if (theme === 'all') return words;
  if (theme === 'personal') return words.filter((word) => word.personal);
  return words.filter((word) => word.topicId === theme || word.personal?.topicId === theme);
}
