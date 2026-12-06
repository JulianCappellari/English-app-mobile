import { ACTIVITIES, SUBJECTS, type Activity, type Subject } from '../lexicon';
import { conjugate, gerund, participio, REFLEXIVE, type Person, type Tense } from '../morph-es';
import * as en from '../morph-en';
import { pick, type Rng } from '../rng';

export interface Draft { en: string[]; es: string[]; tip?: string; pastRead?: boolean; hint?: string }
export type Pattern = (rng: Rng) => Draft;

export const cap = (s: string) => s.replace(/^([¿¡]?)(\p{L})/u, (_, p, c) => p + c.toUpperCase());
export const join = (...parts: (string | false | undefined)[]) =>
  parts.filter(Boolean).join(' ').replace(/\s+/g, ' ').replace(/ ([,.?!])/g, '$1').trim();
export const sentence = (...parts: (string | false | undefined)[]) => cap(join(...parts)) + '.';
export const question = (...parts: (string | false | undefined)[]) => cap(join(...parts)) + '?';
export const pregunta = (...parts: (string | false | undefined)[]) => '¿' + cap(join(...parts)) + '?';
export const rows = (raw: string) => raw.trim().split('\n').map((l) => l.split('|'));

export const subject = (rng: Rng, filter?: (s: Subject) => boolean) => pick(rng, filter ? SUBJECTS.filter(filter) : SUBJECTS);
export const activity = (rng: Rng, filter?: (a: Activity) => boolean) => pick(rng, filter ? ACTIVITIES.filter(filter) : ACTIVITIES);

/** Persona gramatical española: "you" admite vos, tú, usted y ustedes. */
export interface Who { person: Person; tu: boolean; subject: string }

export function whos(s: Subject): Who[] {
  if (!s.isYou) return [{ person: s.person, tu: false, subject: s.es }];
  return [
    { person: 1, tu: false, subject: '' },
    { person: 1, tu: true, subject: '' },
    { person: 2, tu: false, subject: 'usted' },
    { person: 4, tu: false, subject: 'ustedes' },
  ];
}

/** Genera una respuesta española por cada forma de tratamiento posible. */
export const forAll = (s: Subject, build: (w: Who) => string | string[]): string[] => whos(s).flatMap(build);

export const v = (inf: string, tense: Tense, w: Who) => conjugate(inf, tense, w.person, w.tu);
export const clitic = (a: Activity, w: Who) => (a.reflexive ? REFLEXIVE[w.person] : '');

/** Verbo conjugado + complemento: "me levanto temprano". */
export const esVP = (a: Activity, tense: Tense, w: Who) => join(clitic(a, w), v(a.esVerb, tense, w), a.esRest);
/** Infinitivo + complemento con el reflexivo concordado: "levantarme temprano". */
export const esInf = (a: Activity, w: Who) => join(a.esVerb + clitic(a, w), a.esRest);
export const esGer = (a: Activity, w: Who) => join(clitic(a, w), gerund(a.esVerb), a.esRest);
export const esPart = (a: Activity) => join(participio(a.esVerb), a.esRest);
/** Futuro simple y perifrástico: ambos son traducciones válidas de "will". */
export const esFutures = (a: Activity, w: Who) => [esVP(a, 'fut', w), join(clitic(a, w), v('ir', 'pres', w), 'a', a.esVerb, a.esRest)];

export const conjEn = (verb: string, form: (x: string) => string) => {
  const [head, ...tail] = verb.split(' ');
  return join(form(head), ...tail);
};
export const enBase = (a: Activity) => join(a.verb, a.rest);
export const enS = (a: Activity, s: Subject) => join(s.third ? conjEn(a.verb, en.thirdPerson) : a.verb, a.rest);
export const enPast = (a: Activity) => join(conjEn(a.verb, en.past), a.rest);
export const enPP = (a: Activity) => join(conjEn(a.verb, en.participle), a.rest);
export const enIng = (a: Activity) => join(conjEn(a.verb, en.ing), a.rest);

export const be = (s: Subject) => (s.isI ? 'am' : s.third ? 'is' : 'are');
export const was = (s: Subject) => (s.isI || s.third ? 'was' : 'were');
export const have = (s: Subject) => (s.third ? 'has' : 'have');
export const doAux = (s: Subject) => (s.third ? 'does' : 'do');
export const isFemale = (s: Subject) => ['she', 'my sister', 'Lucy'].includes(s.en);
