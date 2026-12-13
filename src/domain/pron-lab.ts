// Ejercicios del Pronunciation Lab a partir del catálogo. Puro.
import { ipaOf, type Accent } from '../content/ipa';
import { CONTEXT, ENTRIES, type Entry, type Group } from '../content/pronunciation-lab';
import { SAME_PAIRS } from '../content/same-sound';
import type { Question } from './drill';
import { shuffled } from './exam';
import type { Rng } from './rng';

export type PronSkill = 'listen' | 'samehear' | 'same' | 'symbol' | 'write' | 'ending' | 'stress' | 'sense';
export const SKILL_LABELS: Record<PronSkill, string> = {
  listen: 'Distinguir de oído', samehear: 'Iguales o distintas (oído)', same: '¿Suenan igual?', symbol: 'Leer símbolos',
  write: 'Dictado de palabras', ending: 'Terminaciones', stress: 'Sílaba fuerte', sense: 'Según el contexto',
};

export interface PronItem {
  key: string; skill: PronSkill; priority?: boolean; entry?: Entry; context?: (typeof CONTEXT)[number]; pair?: [string, string];
}

const plain = (cue: string) => cue.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
/** Sílabas de la pista y cuál lleva la fuerza. Null si la pista no lo marca. */
export function syllables(cue: string): { parts: string[]; strong: number } | null {
  const parts = cue.split('-');
  const strong = parts.findIndex((p) => p === p.toUpperCase() && p !== p.toLowerCase());
  return parts.length > 1 && strong >= 0 ? { parts: parts.map(plain), strong } : null;
}

const WRITE: Group[] = ['spelling', 'silent', 'scluster', 'th-sin', 'th-con', 'bv', 'stress'];

export const PRON_ITEMS: readonly PronItem[] = [
  ...ENTRIES.flatMap((entry): PronItem[] => {
    const item = (skill: PronSkill): PronItem => ({ key: `pr:${entry.id}:${skill}`, skill, priority: entry.priority, entry });
    if (entry.parts.length === 2) return entry.discriminable ? [item('listen'), item('samehear'), item('symbol')] : [];
    if (entry.ending) return [item('ending')];
    return [
      ...(entry.groups.some((group) => WRITE.includes(group)) ? [item('write')] : []),
      ...(entry.groups.includes('stress') && syllables(entry.parts[0].cue) ? [item('stress')] : []),
    ];
  }),
  ...SAME_PAIRS.map((pair): PronItem => ({ key: `pr:same-${pair.join('-').toLowerCase()}:same`, skill: 'same', pair })),
  ...CONTEXT.map((context): PronItem => ({ key: `pr:${context[0]}:sense`, skill: 'sense', context })),
  // Cada lectura de una palabra con dos sonidos es un repaso distinto.
  ...ENTRIES.filter((entry) => entry.groups.includes('het')).flatMap((entry) => [0, 1].map((side): PronItem =>
    ({ key: `pr:${entry.id}-${side}:sense`, skill: 'sense', entry, priority: entry.priority }))),
];

const SAME = 'Suenan igual';
const DIFFERENT = 'Suenan distinto';

/** Lo que se guarda de una ficha como favorito. */
export const keepEntry = (entry: (typeof ENTRIES)[number]) => ({
  en: [...new Set(entry.parts.map((p) => p.word))].join(' / '),
  es: [...new Set(entry.parts.map((p) => p.meaning))].join(' / '),
  note: entry.parts.map((p) => `${p.word}: ${p.cue}`).join(' · '),
});

export function pronQuestion(item: PronItem, rng: Rng, accent: Accent = 'en-US'): Question {
  const base = { key: item.key };
  const sound = (word: string, cue?: string) => `/${ipaOf(word, accent, cue)}/`;
  if (item.context) {
    const [, prompt, english, options, explain] = item.context;
    return { ...base, prompt, english, options: shuffled(options, rng), answer: options[0], explain, keep: { en: english, note: explain } };
  }
  if (item.pair) {
    const [a, b] = item.pair;
    const equal = sound(a) === sound(b);
    return { ...base, keep: { en: `${a} · ${b}`, note: `${a} ${sound(a)} · ${b} ${sound(b)}` }, prompt: '¿Se pronuncian igual?', english: `${a} · ${b}`, options: [SAME, DIFFERENT], answer: equal ? SAME : DIFFERENT,
      explain: `${a} ${sound(a)} · ${b} ${sound(b)}.`, model: `${a}, ${b}` };
  }
  const entry = item.entry!;
  const [first] = entry.parts;
  Object.assign(base, { keep: keepEntry(entry) });
  const both = entry.parts.map((p) => `${p.word} ${sound(p.word, p.cue)}: ${p.cue} (${p.meaning})`).join(' · ');
  if (item.skill === 'sense') {
    const side = item.key.endsWith('-1:sense') ? 1 : 0;
    const used = entry.parts[side];
    return { ...base, prompt: `¿Cómo suena «${used.word}» en esta frase?`, english: used.example,
      options: entry.parts.map((p) => p.cue), answer: used.cue, explain: `Acá es «${used.meaning}»: ${sound(used.word, used.cue)}.`, model: `${used.word} · ${used.cue}` };
  }
  if (item.skill === 'listen') {
    const heard = entry.parts[Math.floor(rng() * entry.parts.length)];
    return { ...base, prompt: '¿Cuál escuchaste?', say: heard.word, options: entry.parts.map((p) => p.word), answer: heard.word, explain: both };
  }
  if (item.skill === 'samehear') {
    const pick = () => entry.parts[Math.floor(rng() * entry.parts.length)].word;
    const one = pick();
    const two = rng() < 0.5 ? one : entry.parts.find((p) => p.word !== one)!.word;
    return { ...base, prompt: 'Vas a oír dos palabras. ¿Son la misma?', say: `${one}. ... ${two}.`, options: ['La misma', 'Dos distintas'],
      answer: one === two ? 'La misma' : 'Dos distintas', explain: `Sonó «${one}» y «${two}». ${both}`, model: `${one}, ${two}` };
  }
  if (item.skill === 'symbol') {
    const asked = entry.parts[Math.floor(rng() * entry.parts.length)];
    return { ...base, prompt: `¿Qué palabra se escribe así en símbolos?`, english: sound(asked.word, asked.cue),
      options: entry.parts.map((p) => p.word), answer: asked.word, explain: both, model: asked.word };
  }
  if (item.skill === 'ending') {
    const options = entry.groups.includes('ed') ? ['T', 'D', 'ID'] : ['S', 'Z', 'IZ'];
    return { ...base, prompt: `¿Cómo suena el final de «${first.word}»?`, english: first.word, options, answer: entry.ending!,
      explain: `${first.word} ${sound(first.word)}: ${first.cue} («${first.meaning}»).` };
  }
  if (item.skill === 'stress') {
    const { parts, strong } = syllables(first.cue)!;
    return { ...base, prompt: `¿Qué parte de «${first.word}» lleva la fuerza?`, english: first.word, options: parts, answer: parts[strong],
      explain: `${first.word} ${sound(first.word)}: ${first.cue}.` };
  }
  const also = ENTRIES.find((other) => other.id === 'weather-whether')!.parts;
  return { ...base, prompt: 'Escuchá y escribí la palabra.', say: first.word, answer: first.word,
    also: also.some((p) => p.word === first.word) ? also.map((p) => p.word) : undefined,
    explain: `${first.word} ${sound(first.word)}: ${first.cue} (${first.meaning}).`, hint: `Empieza con «${first.word[0]}» y tiene ${first.word.length} letras.` };
}
