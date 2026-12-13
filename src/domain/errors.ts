// Qué tipo de error fue cada uno, con reglas sobre las diferencias que encontró el corrector.
// Lo que no se puede clasificar con seguridad queda como «otro».
import { meaningSwap, type Correction, type Issue } from './correct';
import type { Lang } from './types';

/** De más a menos grave: el primero de una corrección es el que merece la pista. */
export const ERROR_KINDS = ['negation', 'meaning', 'pronoun', 'tense', 'agreement', 'order', 'preposition', 'article', 'vocabulary', 'spelling', 'other'] as const;
export type ErrorKind = (typeof ERROR_KINDS)[number];

export const ERROR_LABELS: Record<ErrorKind, string> = {
  tense: 'Tiempo verbal', agreement: 'He/she/it y plurales', preposition: 'Preposiciones', article: 'Artículos',
  order: 'Orden de las palabras', negation: 'Negación', meaning: 'Sentido y datos', pronoun: 'Pronombres y posesivos', vocabulary: 'Vocabulario', spelling: 'Ortografía y tildes', other: 'Otro',
};

export const ERROR_HINTS: Record<ErrorKind, string> = {
  tense: 'Revisá el tiempo verbal: cuándo pasa la acción y qué auxiliar necesita.',
  agreement: 'Revisá la concordancia: he/she/it y los plurales.',
  preposition: 'Revisá la preposición. No siempre es la que usarías en el otro idioma.',
  article: 'Revisá los artículos: puede sobrar o faltar uno.',
  order: 'Probá cambiar el orden de las palabras.',
  negation: 'Revisá la negación.',
  meaning: 'Una palabra cambia lo que dice la frase: revisá datos, opuestos y falsos amigos.',
  pronoun: 'Revisá de quién se habla: pronombres y posesivos.',
  vocabulary: 'Hay una palabra que no transmite la misma idea.',
  spelling: 'Las palabras están: revisá cómo se escriben.',
  other: 'Compará idea por idea con la consigna: puede faltar o sobrar una parte.',
};

const set = (words: string) => new Set(words.split(' '));
const CLASSES: Record<Lang, { preposition: Set<string>; article: Set<string>; negation: Set<string>; tense: Set<string> }> = {
  en: {
    preposition: set('in on at to for of from with by about into onto over under between since during until than as off up out'),
    article: set('a an the a(n)'),
    negation: set('not no never nothing nobody nowhere none'),
    tense: set('am is are was were be been being do does did have has had will would shall should can could may might must going used'),
  },
  es: {
    preposition: set('a en de por para con sin sobre desde hasta entre hacia'),
    article: set('el la los las un una unos unas al del'),
    negation: set('no nunca nada nadie ningún ninguna tampoco jamás'),
    tense: set('he has ha hemos han había habías habíamos habían voy vas va vamos van iba ibas íbamos iban estoy estás está estamos están'),
  },
};

const pluralPair = (a: string, b: string) => a !== b && (a + 's' === b || b + 's' === a || a + 'es' === b || b + 'es' === a);

function kindOf(issue: Issue, lang: Lang): ErrorKind {
  if (issue.type === 'order') return 'order';
  if (issue.type === 'tilde' || issue.type === 'typo') return 'spelling';
  const words = [issue.got, issue.expected].filter((word): word is string => !!word).map((word) => word.toLowerCase());
  const classes = CLASSES[lang];
  const all = (group: Set<string>) => words.length > 0 && words.every((word) => group.has(word));
  if (words.some((word) => classes.negation.has(word) || (lang === 'en' && word.endsWith("n't")))) return 'negation';
  if (words.length === 2) {
    if (pluralPair(words[0], words[1])) return 'agreement';
    const swap = meaningSwap(words[0], words[1], lang);
    if (swap) return swap;
  }
  if (words.length && words.every((word) => /^\d+$/.test(word))) return 'meaning';
  if (all(classes.article)) return 'article';
  if (all(classes.preposition)) return 'preposition';
  if (all(classes.tense) || issue.type === 'form') return 'tense';
  return issue.type === 'word' ? 'vocabulary' : 'other';
}

export function classify(correction: Correction, lang: Lang): ErrorKind[] {
  if (correction.verdict === 'perfect') return [];
  // Si casi nada coincide, etiquetar palabra por palabra inventaría errores.
  if (correction.verdict === 'wrong' && correction.score < 0.3) return ['other'];
  const found = new Set(correction.issues.map((issue) => kindOf(issue, lang)));
  if (correction.falseFriend) found.add('meaning');
  for (const { kind } of correction.why ?? []) found.add(kind);
  return ERROR_KINDS.filter((kind) => found.has(kind));
}
