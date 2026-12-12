// Variantes igual de válidas que el modelo, y el inglés modelo con las contracciones que se usan al hablar.
import { ACTIVITIES } from './lexicon';
import * as morph from './morph-en';

const CONTRACT: [RegExp, string][] = [
  [/\b([Dd]o|[Dd]oes|[Dd]id|[Ii]s|[Aa]re|[Ww]as|[Ww]ere|[Hh]ave|[Hh]as|[Hh]ad|[Ww]ould|[Ss]hould|[Cc]ould|[Mm]ust) not\b/g, "$1n't"],
  [/\b([Ww])ill not\b/g, "$1on't"],
  [/\b([Cc])an ?not\b/g, "$1an't"],
  [/\b([Ll])et us\b/g, "$1et's"],
];

export const contract = (text: string) => CONTRACT.reduce((out, [re, to]) => out.replace(re, to), text);

const upper = (s: string) => s.replace(/^([¿¡]?)(\p{L})/u, (_, p, c) => p + c.toUpperCase());
/** "If A, B." y "B if A." significan lo mismo (también con unless y si). */
function swapClauses(text: string): string[] {
  const m = text.match(/^(If|Unless|Si) ([^,.?!]+), ([^,.?!]+)\.$/);
  return m ? [`${upper(m[3])} ${m[1].toLowerCase()} ${m[2]}.`] : [];
}

const SUBJUNCTIVE_SE: Record<string, string> = {
  hubiera: 'hubiese', tuviera: 'tuviese', fuera: 'fuese', estuviera: 'estuviese', pudiera: 'pudiese', quisiera: 'quisiese', supiera: 'supiese',
};

const apply = (list: string[], change: (s: string) => string[]) => [...list, ...list.flatMap(change)];

// Con start, begin y continue, «to + verbo» y «-ing» significan lo mismo. Con like o stop no siempre.
const EITHER = 'starts?|started|begins?|began|begun|continues?|continued';
let gerunds: Map<string, string> | undefined;
function verbPatterns(sentence: string): string[] {
  gerunds ??= new Map([...new Set([...morph.IRREGULAR_VERBS, ...ACTIVITIES.map((a) => a.verb.split(' ')[0]),
    'rain', 'snow', 'cry', 'laugh', 'talk', 'walk', 'work', 'study', 'play', 'watch', 'cook', 'learn', 'live', 'use', 'feel', 'look'])]
    .filter((verb) => verb !== 'be').map((verb) => [morph.ing(verb), verb]));
  const toIng = sentence.replace(new RegExp(`\\b(${EITHER}) to ([a-z]+)\\b`, 'gi'), (whole, lead: string, verb: string) =>
    gerunds!.get(morph.ing(verb)) === verb ? `${lead} ${morph.ing(verb)}` : whole);
  const toInfinitive = sentence.replace(new RegExp(`\\b(${EITHER}) ([a-z]+ing)\\b`, 'gi'), (whole, lead: string, form: string) =>
    gerunds!.has(form) ? `${lead} to ${gerunds!.get(form)}` : whole);
  return [toIng, toInfinitive].filter((next) => next !== sentence);
}

export function englishVariants(topicId: string, list: string[]): string[] {
  let out = apply(apply(list, swapClauses), verbPatterns);
  // might y may significan lo mismo como posibilidad (11B).
  if (topicId === 'g11b') out = apply(out, (s) => (/\bmight\b/.test(s) ? [s.replace(/\bmight\b/g, 'may')] : /\bmay\b/.test(s) ? [s.replace(/\bmay\b/g, 'might')] : []));
  // Con if se puede usar were para todas las personas (9A).
  if (topicId === 'g9a') out = apply(out, (s) => (/\bif\b/i.test(s) && /\bwas\b/.test(s) ? [s.replace(/\bwas\b/, 'were')] : []));
  // that es opcional en estilo indirecto (12B).
  out = apply(out, (s) => (/\b(said|told \w+) that /.test(s) ? [s.replace(/\b(said|told \w+) that /, '$1 ')] : []));
  const model = contract(out[0]);
  return [...new Set([model, ...out])];
}

export function spanishVariants(list: string[]): string[] {
  const out = apply(list, swapClauses);
  return [...new Set(apply(out, (s) => {
    const next = s.replace(/\b(hubiera|tuviera|fuera|estuviera|pudiera|quisiera|supiera)\b/g, (w) => SUBJUNCTIVE_SE[w]);
    return next === s ? [] : [next];
  }))];
}
