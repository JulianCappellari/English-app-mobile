import { CURATED, TEXTS } from '../content/curated';
import { WORDS } from '../content/words';
import { ACTIVITIES } from './lexicon';
import * as en from './morph-en';
import { conjugate, gerund, participio, type Person, type Tense } from './morph-es';
import type { Lang } from './types';
import { soundOf } from './pronounce';

export type IssueType = 'meaning' | 'tilde' | 'typo' | 'form' | 'word' | 'missing' | 'extra' | 'order';
export interface DiffToken { text: string; status: 'ok' | 'minor' | 'bad'; expected?: string }
export interface Issue { type: IssueType; got?: string; expected?: string; message: string }
export interface Correction {
  verdict: 'perfect' | 'good' | 'close' | 'wrong';
  score: number;
  tokens: DiffToken[];
  best: string;
  issues: Issue[];
  advice: string[];
}

// ---------- Normalización ----------
const SYNONYMS: Record<Lang, Record<string, string>> = {
  es: {
    coche: 'auto', carro: 'auto', aquí: 'acá', allí: 'allá', ahí: 'ahí', ordenador: 'computadora', compu: 'computadora',
    móvil: 'celular', apartamento: 'departamento', autobús: 'colectivo', bus: 'colectivo', ómnibus: 'colectivo',
    televisor: 'tele', televisión: 'tele', pelota: 'balón', película: 'película', peli: 'película', chico: 'chico',
    dinero: 'plata', billete: 'boleto', tal: 'tal', bicicleta: 'bici', mamá: 'mamá', madre: 'mamá', padre: 'papá',
    mami: 'mamá', papi: 'papá', pequeño: 'chico', pequeña: 'chica', balompié: 'fútbol', nevera: 'heladera', frigorífico: 'heladera',
    chaqueta: 'campera', jersey: 'pulóver', suéter: 'pulóver', falda: 'pollera', periódico: 'diario', quizá: 'quizás',
    tú: 'vos', tienes: 'tenés', quieres: 'querés', puedes: 'podés', eres: 'sos', vienes: 'venís', dices: 'decís',
    haces: 'hacés', sabes: 'sabés', necesitas: 'necesitás', miras: 'mirás', vives: 'vivís', llevas: 'llevás',
    debes: 'debés', prestas: 'prestás', mira: 'mirá', trae: 'traé', pasa: 'pasá', siéntate: 'sentate', espera: 'esperá',
    apaga: 'apagá', apágala: 'apagala', apágalo: 'apagalo', préndelas: 'prendelas', bájala: 'bajala', súbelo: 'subilo',
  },
  en: {
    mom: 'mum', television: 'tv', mobile: 'phone', apartment: 'flat', movie: 'film', soccer: 'football', neighbor: 'neighbour',
    favorite: 'favourite', color: 'colour', harbor: 'harbour', practise: 'practise', practice: 'practise', math: 'maths',
    hoover: 'vacuum', hoovers: 'vacuums', hoovered: 'vacuumed', hoovering: 'vacuuming', pants: 'trousers', vacation: 'holiday', learned: 'learnt', father: 'dad', mother: 'mum', grandma: 'grandmother', granny: 'grandmother', grandpa: 'grandfather', grandad: 'grandfather',
    neighbors: 'neighbours', neighborhood: 'neighbourhood', colors: 'colours', center: 'centre', theater: 'theatre', traveling: 'travelling', traveled: 'travelled',
    canceled: 'cancelled', organize: 'organise', organizes: 'organises', organized: 'organised', organizing: 'organising', realize: 'realise', realized: 'realised', favorites: 'favourites',
  },
};

const CONTRACTIONS: [RegExp, string][] = [
  [/\bwon't\b/g, 'will not'], [/\bcan't\b/g, 'can not'], [/\bcannot\b/g, 'can not'], [/\bshan't\b/g, 'shall not'],
  [/n't\b/g, ' not'], [/\bi'm\b/g, 'i am'], [/'re\b/g, ' are'], [/'ve\b/g, ' have'], [/'ll\b/g, ' will'],
  [/\blet's\b/g, 'let us'],
];

/** Contracciones escritas sin apóstrofe: "isnt", "dont", "im". Las que también son palabras reales ("its", "well") conservan además su lectura literal. */
const SURE_BARE: Record<string, string> = {
  isnt: "isn't", arent: "aren't", wasnt: "wasn't", werent: "weren't", dont: "don't", doesnt: "doesn't", didnt: "didn't", wont: "won't",
  cant: "can't", couldnt: "couldn't", wouldnt: "wouldn't", shouldnt: "shouldn't", hasnt: "hasn't", havent: "haven't", hadnt: "hadn't",
  mustnt: "mustn't", mightnt: "mightn't", neednt: "needn't", im: "i'm", ive: "i've", youre: "you're", youve: "you've", youll: "you'll",
  youd: "you'd", theyre: "they're", theyve: "they've", theyll: "they'll", theyd: "they'd", weve: "we've", hed: "he'd", itd: "it'd",
  thats: "that's", whats: "what's", theres: "there's", heres: "here's", wheres: "where's", whos: "who's", hows: "how's", thatll: "that'll",
};
const MAYBE_BARE: Record<string, string> = {
  ill: "i'll", id: "i'd", its: "it's", were: "we're", well: "we'll", wed: "we'd", hell: "he'll", shell: "she'll", shed: "she'd", lets: "let's",
};

function restoreApostrophes(text: string): string[] {
  let variants: string[][] = [[]];
  for (const part of text.split(/(\s+)/)) {
    const word = /^(\W*)([a-z]+)(\W*)$/.exec(part);
    const sure = word && SURE_BARE[word[2]], maybe = word && MAYBE_BARE[word[2]];
    if (sure) variants = variants.map((v) => [...v, word![1] + sure + word![3]]);
    else if (maybe && variants.length <= 8) variants = variants.flatMap((v) => [[...v, part], [...v, word![1] + maybe + word![3]]]);
    else variants = variants.map((v) => [...v, part]);
  }
  return variants.map((v) => v.join(''));
}

/** "'s" y "'d" son ambiguos: se generan todas las lecturas y gana la más parecida. Con `bare` también se aceptan contracciones sin apóstrofe. */
export function expandContractions(text: string, bare = false): string[] {
  const lower = text.toLowerCase().replace(/[’‘]/g, "'");
  return [...new Set((bare ? restoreApostrophes(lower) : [lower]).flatMap(expandOne))];
}
/** Lecturas posibles de lo que escribió la persona (acepta "isnt" por "isn't"). */
export const answerReadings = (text: string): string[] => expandContractions(text, true);

function expandOne(lowered: string): string[] {
  let base = lowered;
  for (const [re, to] of CONTRACTIONS) base = base.replace(re, to);
  let out = [base];
  const ambiguous: [RegExp, string[]][] = [
    [/\b(he|she|it|that|there|what|where|who)'s\b/, ['$1 is', '$1 has']],
    [/\b(i|you|he|she|we|they|it)'d\b/, ['$1 would', '$1 had']],
  ];
  for (const [re, options] of ambiguous) {
    for (let i = 0; i < 3; i++) out = out.flatMap((s) => (re.test(s) ? options.map((o) => s.replace(re, o)) : [s]));
  }
  const namedSubject = /\b([a-z][a-z-]+)'s\b(?=\s+(?:[a-z]+(?:ing|ed)\b|tired\b|here\b|there\b|ready\b|late\b|happy\b|been\b|gone\b|just\b|already\b|not\b))/;
  for (let i = 0; i < 2; i++) {
    out = [...new Set(out.flatMap((s) => namedSubject.test(s) ? [s, s.replace(namedSubject, '$1 is'), s.replace(namedSubject, '$1 has')] : [s]))];
  }
  return [...new Set(out)];
}

const clean = (text: string) => text.normalize('NFC').toLowerCase().replace(/[¿?¡!.,;:"“”()—–]/g, ' ').replace(/\s+/g, ' ').trim();

function comparisonText(text: string, lang: Lang): string {
  if (lang === 'es') {
    const normalized = text.replace(/\bno alcancé el (colectivo|autobús|bus|ómnibus)\b/gu, 'perdí el $1')
      .replace(/\b(me|te|se|nos) (voy|vas|va|vamos|van) a ([\p{L}]+r)\b/gu, '$2 a $3$1');
    // Con varias cláusulas, mover el tiempo podría cambiar qué acción modifica.
    return normalized.replace(/^(ayer|mañana|anoche|hoy|la semana pasada|la semana que viene) (.+)$/,
      (whole, time: string, clause: string) => /\b(?:y|o|pero|aunque|si|cuando|porque|mientras|que)\b/.test(clause) ? whole : `${clause} ${time}`);
  }
  return text.replace(/^(yesterday|tomorrow|today|tonight|(?:last|next) (?:week|month|night|year)) (.+)$/,
    (whole, time: string, clause: string) => /\b(?:and|or|but|if|when|because|while)\b/.test(clause) ? whole : `${clause} ${time}`);
}

/** "one" como pronombre ("the last one") no es el número 1. */
const ONE_PRONOUN_AFTER = new Set(['this', 'that', 'the', 'which', 'another', 'other', 'last', 'next', 'first', 'second', 'third', 'previous', 'new', 'old', 'big', 'small', 'good', 'bad', 'better', 'best', 'same', 'right', 'wrong', 'red', 'blue', 'green', 'black', 'white', 'little', 'young', 'only', 'whole']);

/** Sinónimos que además cambian el artículo: «a flat» y «an apartment» dicen lo mismo. */
const ARTICLE_SWAP = new Set(['apartment', 'flat']);
const vowelStart = (word: string) => /^[aeiou]/.test(word);

/** Cada palabra normalizada junto a cómo la escribió la persona (para mostrarla tal cual). */
function tokenPairs(text: string, lang: Lang): { norm: string; shown: string }[] {
  const raw = comparisonText(clean(text), lang).split(' ').filter(Boolean);
  return raw.map((t, i) => {
    const pronoun = lang === 'en' && t === 'one' && ONE_PRONOUN_AFTER.has(raw[i - 1]);
    const number = pronoun ? -1 : (lang === 'en' ? NUMBERS_EN : NUMBERS_ES).indexOf(t);
    const norm = number >= 0 ? String(number) : Object.hasOwn(SYNONYMS[lang], t) ? SYNONYMS[lang][t] : t;
    const next = raw[i + 1];
    // Sólo se iguala el artículo bien puesto: «a apartment» sigue siendo un error.
    const article = lang === 'en' && ARTICLE_SWAP.has(next) && t === (vowelStart(next) ? 'an' : 'a');
    return { norm: article ? 'a(n)' : norm, shown: t };
  });
}

export function tokenize(text: string, lang: Lang): string[] {
  return tokenPairs(text, lang).map((pair) => pair.norm);
}

const stripAccents = (s: string) => s.normalize('NFD').replace(/[̀-̂̈]/g, '').normalize('NFC');

export function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

const swapped = (a: string, b: string) => a.length === b.length && [...a].sort().join('') === [...b].sort().join('');
const collapse = (s: string) => s.replace(/(.)\1/g, '$1');
const doubled = (a: string, b: string) => a.length !== b.length && collapse(a) === collapse(b);

// ---------- Índice morfológico: permite distinguir "tiempo verbal mal" de "palabra mal" ----------
interface Form { lemma: string; label: string; person?: Person }
const TENSE_LABEL: Record<Tense, string> = { pres: 'presente', pret: 'pretérito', impf: 'imperfecto', fut: 'futuro', cond: 'condicional', subj: 'subjuntivo' };
const ES_VERBS = [...new Set([...ACTIVITIES.map((a) => a.esVerb), 'ser', 'estar', 'ir', 'haber', 'tener', 'querer', 'poder', 'deber', 'decir', 'venir', 'saber', 'perder', 'encontrar', 'llamar', 'llegar', 'empezar', 'conocer', 'vivir', 'trabajar', 'volver', 'olvidar', 'quedar', 'dejar', 'practicar', 'mirar'])];
let formIndex: Record<Lang, Map<string, Form[]>> | undefined;
let knownSpanish: Set<string> | undefined;

function isKnownWord(word: string, lang: Lang): boolean {
  formIndex ??= buildIndex();
  if (formIndex[lang].has(word)) return true;
  if (lang === 'en') return !!soundOf(word);
  knownSpanish ??= new Set([
    ...WORDS.map((entry) => entry.es),
    ...ACTIVITIES.map((activity) => activity.esRest),
    ...Object.values(CURATED).flatMap((content) => content.split('\n').flatMap((line) => line.split('|').slice(1))),
    ...TEXTS.flatMap(([, , ...translations]) => translations),
  ].flatMap((text) => clean(text).split(' ').filter(Boolean)));
  return knownSpanish.has(word);
}

function buildIndex(): Record<Lang, Map<string, Form[]>> {
  const maps = { es: new Map<string, Form[]>(), en: new Map<string, Form[]>() };
  const add = (lang: Lang, word: string, lemma: string, label: string, person?: Person) => {
    const list = maps[lang].get(word) ?? [];
    if (!list.some((f) => f.lemma === lemma && f.label === label && f.person === person)) maps[lang].set(word, [...list, { lemma, label, person }]);
  };
  for (const verb of ES_VERBS) {
    for (const tense of Object.keys(TENSE_LABEL) as Tense[]) {
      for (const p of [0, 1, 2, 3, 4] as Person[]) {
        add('es', conjugate(verb, tense, p), verb, TENSE_LABEL[tense], p);
        add('es', conjugate(verb, tense, p, true), verb, TENSE_LABEL[tense], p);
      }
    }
    add('es', verb, verb, 'infinitivo');
    add('es', gerund(verb), verb, 'gerundio');
    add('es', participio(verb), verb, 'participio');
  }
  const verbs = new Set([...en.IRREGULAR_VERBS, ...ACTIVITIES.map((a) => a.verb.split(' ')[0]), 'want', 'need', 'enjoy', 'avoid', 'hate', 'finish', 'decide', 'hope', 'plan', 'learn', 'look', 'turn', 'start', 'call', 'arrive']);
  for (const verb of verbs) {
    if (verb === 'be') continue;
    add('en', verb, verb, 'forma base');
    add('en', en.thirdPerson(verb), verb, 'tercera persona (-s)');
    add('en', en.past(verb), verb, 'pasado');
    add('en', en.participle(verb), verb, 'participio');
    add('en', en.ing(verb), verb, 'forma -ing');
  }
  for (const [word, label] of [['am', 'presente'], ['is', 'presente'], ['are', 'presente'], ['was', 'pasado'], ['were', 'pasado'], ['be', 'forma base'], ['been', 'participio'], ['being', 'forma -ing']]) add('en', word, 'be', label);
  return maps;
}

function sameLemma(a: string, b: string, lang: Lang): { got: string; expected: string } | null {
  formIndex ??= buildIndex();
  const A = formIndex[lang].get(a), B = formIndex[lang].get(b);
  if (!A || !B) return null;
  for (const x of A) {
    const y = B.find((f) => f.lemma === x.lemma);
    if (y) return { got: x.label, expected: y.label };
  }
  return null;
}

// ---------- Alineación palabra a palabra (programación dinámica) ----------
const OPTIONAL_ES = new Set(['yo', 'vos', 'él', 'ella', 'nosotros', 'ellos', 'ellas', 'usted', 'ustedes']);
const optional = (word: string, lang: Lang) => lang === 'es' && OPTIONAL_ES.has(word);
const PRONOUN_PERSON: Record<string, Person> = { yo: 0, vos: 1, él: 2, ella: 2, usted: 2, nosotros: 3, ellos: 4, ellas: 4, ustedes: 4 };
const SUBJECT_EN = new Set(['i', 'you', 'he', 'she', 'it', 'we', 'they']);
const NEGATION: Record<Lang, Set<string>> = {
  es: new Set(['no', 'nunca', 'jamás', 'tampoco', 'nadie', 'ningún', 'ninguna', 'ninguno']),
  en: new Set(['not', 'no', 'never', 'nobody', 'nothing', 'neither', 'none', 'nowhere', 'without']),
};
const MODALS = new Set(['must', 'may', 'might', 'could', 'can', 'should', 'would', 'will']);
const NUMBERS_EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const NUMBERS_ES = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];
const NUMBERS = new Set([...NUMBERS_EN, ...NUMBERS_ES]);
const MEANING_ACCENTS = new Set(['si', 'se', 'de', 'te']);
const keyWord = (word: string, lang: Lang) => NEGATION[lang].has(word) || NUMBERS.has(word) || /^\d+$/.test(word) || (lang === 'en' && MODALS.has(word));
export const hasNegation = (text: string, lang: Lang): boolean => {
  const reading = lang === 'en' ? expandContractions(text)[0] : text;
  return tokenize(reading, lang).some((word) => NEGATION[lang].has(word));
};

function inferredSubject(pronoun: string, reference: string[]): boolean {
  formIndex ??= buildIndex();
  const forms = reference.map((word) => formIndex!.es.get(word)?.filter((form) => form.person !== undefined)).find((matches) => matches?.length);
  // Una forma ambigua no aporta evidencia para agregar un sujeto nuevo.
  return !!forms?.length && forms.every((form) => form.person === PRONOUN_PERSON[pronoun]);
}

interface Op { cost: number; type: 'ok' | IssueType; got?: string; expected?: string; shownGot?: string; shownExpected?: string }

function compareWord(got: string, expected: string, lang: Lang): Op {
  if (got === expected) return { cost: 0, type: 'ok', got, expected };
  const subjects = lang === 'es' ? OPTIONAL_ES : SUBJECT_EN;
  if (subjects.has(got) && subjects.has(expected)) return { cost: 1, type: 'meaning', got, expected };
  if (keyWord(got, lang) || keyWord(expected, lang)) return { cost: 1, type: 'meaning', got, expected };
  const form = sameLemma(got, expected, lang);
  // Mismo verbo con otro tiempo ("juego"/"jugó") pesa más que una tilde olvidada.
  if (form && form.got !== form.expected) return { cost: 1, type: 'form', got, expected };
  const plain = stripAccents(got);
  if (plain === stripAccents(expected)) {
    // "llame" por "llamé": la tilde cambia el tiempo o el modo del verbo.
    if (lang === 'es' && /[éó]$/.test(expected) && formIndex!.es.get(expected)?.some((f) => f.label === TENSE_LABEL.pret)) return { cost: 1, type: 'form', got, expected };
    return lang === 'es' && MEANING_ACCENTS.has(plain) ? { cost: 1, type: 'meaning', got, expected } : { cost: 0.1, type: 'tilde', got, expected };
  }
  if (form) return { cost: 0.9, type: 'form', got, expected };
  // En palabras cortas una sola letra suele cambiar de palabra: sólo se perdonan letras cruzadas o repetidas.
  const slip = expected.length >= 7 || (expected.length >= 5 && (swapped(got, expected) || doubled(got, expected)));
  if (slip && got[0] === expected[0] && distance(got, expected) === 1 && !isKnownWord(got, lang)) {
    return { cost: 0.4, type: 'typo', got, expected };
  }
  return { cost: 1, type: 'word', got, expected };
}

function align(got: string[], expected: string[], lang: Lang): Op[] {
  const n = got.length, m = expected.length;
  // El sujeto se puede omitir, pero poner uno distinto ("ella" por "él") sí es un error.
  const mine = got.filter((w) => optional(w, lang)), theirs = expected.filter((w) => optional(w, lang));
  const omit = (word: string) => optional(word, lang) && !mine.includes(word) && mine.every((pronoun) => theirs.includes(pronoun));
  const addSubject = mine.length === 1 && !theirs.length && got[0] === mine[0] && inferredSubject(mine[0], expected);
  const delCost = (index: number) => addSubject && index === 0 ? 0 : 1;
  const insertCost = (word: string) => omit(word) ? 0 : 1;
  const d = Array.from({ length: n + 1 }, () => Array<number>(m + 1).fill(0));
  for (let i = 1; i <= n; i++) d[i][0] = d[i - 1][0] + delCost(i - 1);
  for (let j = 1; j <= m; j++) d[0][j] = d[0][j - 1] + insertCost(expected[j - 1]);
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      d[i][j] = Math.min(
        d[i - 1][j - 1] + compareWord(got[i - 1], expected[j - 1], lang).cost,
        d[i - 1][j] + delCost(i - 1),
        d[i][j - 1] + insertCost(expected[j - 1]),
      );
    }
  }
  const ops: Op[] = [];
  let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + compareWord(got[i - 1], expected[j - 1], lang).cost) {
      ops.push(compareWord(got[--i], expected[--j], lang));
    } else if (i > 0 && d[i][j] === d[i - 1][j] + delCost(i - 1)) {
      const w = got[--i];
      ops.push(delCost(i) === 0 ? { cost: 0, type: 'ok', got: w } : { cost: 1, type: keyWord(w, lang) ? 'meaning' : 'extra', got: w });
    } else {
      const w = expected[--j];
      if (!omit(w)) ops.push({ cost: 1, type: keyWord(w, lang) ? 'meaning' : 'missing', expected: w });
    }
  }
  return ops.reverse();
}

// ---------- Errores típicos de hispanohablantes al escribir en inglés ----------
const TRAPS: [RegExp, string][] = [
  [/\b(am|is|are) (understanding|knowing|wanting|needing|believing|belonging)\b/, 'Los verbos de estado no van en -ing: se dice "I understand", no "I\'m understanding".'],
  [/\b(did|didn't|did not) (\w+ed|went|saw|made|took|had|did)\b/, 'Después de did / didn\'t el verbo va en forma base.'],
  [/\b(doesn't|does not) \w+[^s]s\b/, 'Con doesn\'t el verbo pierde la -s.'],
  [/\b(if|unless) \w+( \w+)? will\b/, 'Después de if / unless no va "will": va presente.'],
  [/\bsaid (me|him|us|them)\b/, '"say" no lleva persona: usá "told me".'],
  [/\b(turn|switch|take|put) (off|on|up|down) (it|them)\b/, 'Con pronombre va en el medio: "turn it off".'],
  [/\bmore (better|worse|bigger|taller|easier|older)\b/, 'No combines "more" con un comparativo en -er.'],
  [/\bfor (buy|see|get|make|study|learn)\b/, 'Para expresar propósito va "to + verbo", no "for".'],
  [/\b(can|must|should|might|will|may) to\b/, 'Después de un modal el verbo va sin "to".'],
  [/\bpeople is\b/, '"people" es plural: "people are".'],
  [/\bi (born|am born)\b/, 'Se dice "I was born".'],
  [/\bmarried with\b/, 'Es "married to", no "married with".'],
  [/\b(good|bad) in\b/, 'Es "good at" / "bad at".'],
  [/\bi use to\b/, '"use to" no existe en presente: usá "I usually...".'],
  [/\bso i (do|am|did|can)\b/, 'El orden es "So do I", no "So I do".'],
];

const FORM_NAMES = { es: 'el verbo', en: 'la forma del verbo' };

function describe(op: Op, lang: Lang): Issue | null {
  const { type, got, expected } = op;
  const shownGot = op.shownGot ?? got, shownExpected = op.shownExpected ?? expected;
  switch (type) {
    case 'ok': return null;
    case 'meaning': {
      const negation = [got, expected].some((word) => word && NEGATION[lang].has(word));
      const change = got && expected ? `«${shownGot}» debe ser «${shownExpected}».` : got ? `Sobra «${shownGot}».` : `Falta «${shownExpected}».`;
      return { type, got, expected, message: `${negation ? 'La negación cambia el sentido.' : 'Cambia un dato o el sentido de la frase.'} ${change}` };
    }
    case 'tilde': return { type, got, expected, message: `Tilde: "${shownGot}" se escribe "${shownExpected}".` };
    case 'typo': return { type, got, expected, message: `Error de tipeo: "${shownGot}" → "${shownExpected}".` };
    case 'form': {
      // Sin información del verbo, la diferencia es la tilde que marca el pasado.
      const info = sameLemma(got!, expected!, lang);
      const detail = !info ? ' La tilde marca el pasado.' : info.got !== info.expected ? ` Usaste ${info.got} y acá va ${info.expected}.` : ' Revisá la persona o el número.';
      return { type, got, expected, message: `Revisá ${FORM_NAMES[lang]}: "${shownGot}" → "${shownExpected}".${detail}` };
    }
    case 'word': return { type, got, expected, message: `"${shownGot}" → "${shownExpected}".` };
    case 'missing': return { type, expected, message: `Te faltó "${shownExpected}".` };
    case 'extra': return { type, got, message: `Sobra "${shownGot}".` };
    default: return null;
  }
}

const CONJUNCTIONS = new Set(['and', 'or', 'y', 'e', 'o', 'u']);

/** Dos palabras que se cambiaron el lugar a distancia («the man bit the dog»): se invierte el sentido. */
function exchanged(got: string[], expected: string[]): [string, string] | null {
  if (got.length !== expected.length) return null;
  const moved = got.flatMap((word, i) => word === expected[i] ? [] : [i]);
  const [i, j] = moved;
  if (moved.length !== 2 || j - i < 2 || got[i] !== expected[j] || got[j] !== expected[i]) return null;
  // «Tom and Ann» y «Ann and Tom» dicen lo mismo.
  if (j - i === 2 && CONJUNCTIONS.has(got[i + 1])) return null;
  return [got[i], got[j]];
}

export function correct(answer: string, accepted: string[], lang: Lang, tip?: string, exactWording = false): Correction {
  const versions = (text: string, bare = false) => lang === 'en' && !exactWording ? expandContractions(text, bare) : [text];
  const pairs = (text: string) => exactWording ? clean(text).replace(/[’‘]/g, "'").split(' ').filter(Boolean).map((t) => ({ norm: t, shown: t })) : tokenPairs(text, lang);
  const words = (text: string) => pairs(text).map((pair) => pair.norm);
  // «I have got» dice lo mismo que «I have»: se prueba también sin «got».
  const readings = lang === 'en' && !exactWording
    ? [...new Set(versions(answer, true).flatMap((text) => [text, text.replace(/\b(have|has) got\b/g, '$1')]))]
    : versions(answer, true);
  let bestOps: Op[] = [], bestRef = accepted[0], bestCost = Infinity;
  let bestAnswerWords: string[] = [], bestRefWords: string[] = [];
  let bestShown = { got: new Map<string, string>(), expected: new Map<string, string>() };
  for (const reference of accepted) {
    for (const ref of versions(reference)) {
      const refTokens = words(ref);
      for (const reading of readings) {
        const answerTokens = words(reading);
        const ops = align(answerTokens, refTokens, lang);
        const cost = ops.reduce((sum, op) => sum + op.cost, 0);
        if (cost < bestCost) {
          [bestOps, bestRef, bestCost] = [ops, reference, cost];
          [bestAnswerWords, bestRefWords] = [answerTokens, refTokens];
          const table = (list: { norm: string; shown: string }[]) => list.reduce((map, pair) => map.has(pair.norm) ? map : map.set(pair.norm, pair.shown), new Map<string, string>());
          bestShown = { got: table(pairs(reading)), expected: table(pairs(ref)) };
        }
      }
    }
  }

  for (const op of bestOps) {
    op.shownGot = op.got === undefined ? undefined : bestShown.got.get(op.got) ?? op.got;
    op.shownExpected = op.expected === undefined ? undefined : bestShown.expected.get(op.expected) ?? op.expected;
  }
  const issues = bestOps.map((op) => describe(op, lang)).filter((x): x is Issue => !!x);
  const given = bestOps.filter((o) => o.got).map((o) => o.got!).sort().join(' ');
  const wanted = bestOps.filter((o) => o.expected).map((o) => o.expected!).sort().join(' ');
  const negationScope = (words: string[]) => words.flatMap((word, i) =>
    NEGATION[lang].has(word) ? [`${word} ${words[i + 1] ?? ''}`] : []).sort().join('|');
  const onlyOrder = bestCost > 0.5 && given === wanted && negationScope(bestAnswerWords) === negationScope(bestRefWords);
  const roles = onlyOrder ? exchanged(bestAnswerWords, bestRefWords) : null;
  const meaningChanged = !!roles || (!onlyOrder && issues.some((issue) => issue.type === 'meaning'));
  if (onlyOrder) {
    issues.splice(0, issues.length, { type: 'order', message: roles
      ? `Cambiaste quién hace qué: «${bestShown.got.get(roles[0]) ?? roles[0]}» y «${bestShown.got.get(roles[1]) ?? roles[1]}» están al revés.`
      : 'Están todas las palabras, pero en otro orden.' });
  }

  const empty = !clean(answer);
  const score = empty ? 0 : Math.max(0, 1 - bestCost / Math.max(bestRefWords.length, 1));
  const minorOnly = issues.every((i) => i.type === 'tilde' || i.type === 'typo');
  const verdict = empty || meaningChanged ? 'wrong' : !issues.length ? 'perfect' : minorOnly ? 'good' : onlyOrder || score >= 0.7 ? 'close' : 'wrong';

  const advice: string[] = [];
  // Lo que también aparece en una respuesta válida no es un error: no se aconseja sobre eso.
  if (lang === 'en') for (const [re, message] of TRAPS) {
    if (re.test(answer.toLowerCase()) && !accepted.some((reference) => re.test(reference.toLowerCase()))) advice.push(message);
  }
  if (tip && verdict !== 'perfect') advice.push(tip);

  const tokens: DiffToken[] = bestOps.filter((o) => o.got || o.expected).map((o) => ({
    text: o.shownGot ?? '___',
    status: o.type === 'ok' ? 'ok' : o.type === 'tilde' || o.type === 'typo' ? 'minor' : 'bad',
    expected: o.type === 'ok' ? undefined : o.shownExpected,
  }));
  return { verdict, score, tokens, best: bestRef, issues, advice };
}
