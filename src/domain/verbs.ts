// Verbos comunes: escribir el pasado o el infinitivo. Puro: las tarjetas vienen de afuera.
import { VERB_LINES } from '../content/verbs';
import type { Candidate, Question } from './drill';
import type { WordCard } from './scheduler';

export interface Verb { base: string; past: string[]; es: string; example: string; translation: string; irregular: boolean }
export type VerbSkill = 'past' | 'base';
export type VerbKind = 'all' | 'regular' | 'irregular';
export interface VerbItem extends Candidate { verb: Verb; skill: VerbSkill }

export const VERBS: readonly Verb[] = VERB_LINES.trim().split('\n').map((line) => {
  const [head, past, es, example, translation] = line.split('|');
  return { base: head.replace('*', ''), past: past.split('/'), es, example, translation, irregular: head.startsWith('*') };
});

/** Cuántos verbos nuevos tienen preferencia en una tanda: entran en orden de uso. */
export const NEW_BATCH = 10;

/** Verbos que comparten la idea en castellano: cualquiera de los dos vale al decirlo en inglés. */
const SIMILAR: Record<string, string[]> = {
  begin: ['start'], start: ['begin'], talk: ['speak'], speak: ['talk'], finish: ['end'], end: ['finish'],
  look: ['watch'], watch: ['look', 'see'], see: ['watch'],
};

export const verbKey = (verb: Verb, skill: VerbSkill) => `vb:${verb.base}:${skill}`;
export const ofKind = (kind: VerbKind) => VERBS.filter((verb) => kind === 'all' || verb.irregular === (kind === 'irregular'));

/** Los que todavía no practicaste en esa forma, del más usado al menos. */
export const newVerbs = (cards: Record<string, WordCard>, skill: VerbSkill, kind: VerbKind, count = NEW_BATCH) =>
  ofKind(kind).filter((verb) => !cards[verbKey(verb, skill)]).slice(0, count);

export function verbItems(cards: Record<string, WordCard>, skills: VerbSkill[], kind: VerbKind): VerbItem[] {
  return skills.flatMap((skill) => {
    const next = new Set(newVerbs(cards, skill, kind));
    return ofKind(kind).map((verb) => ({ key: verbKey(verb, skill), verb, skill, priority: next.has(verb) }));
  });
}

/** Cómo suena el -ed de un verbo regular. */
export function edSound(base: string): 't' | 'd' | 'id' {
  if (/[td]e?$/.test(base)) return 'id';
  return /(p|k|ss|sh|ch|x|ce|ke|pe|fe|gh)$/.test(base) ? 't' : 'd';
}

export function verbRule(verb: Verb): string {
  const past = verb.past.join(' / ');
  if (verb.irregular) return `Irregular: no sigue la regla de -ed, se aprende de memoria. ${verb.base} → ${past}.`;
  const first = verb.past[0];
  const rule = /[^aeiou]y$/.test(verb.base) ? 'consonante + y: la y cambia a -ied'
    : verb.base.endsWith('e') ? 'ya termina en e: se agrega solo -d'
      : first === verb.base + verb.base.slice(-1) + 'ed' || (verb.past.length > 1 && first.startsWith(verb.base + verb.base.slice(-1)))
        ? 'se duplica la consonante final y se agrega -ed' : 'se agrega -ed';
  return `Regular: ${rule}. ${verb.base} → ${past}. El final suena «${edSound(verb.base)}».`;
}

export const keepVerb = (verb: Verb) => ({ en: `${verb.base} – ${verb.past.join(' / ')}`, es: verb.es, note: `${verb.example} — ${verb.translation}` });

export function verbQuestion({ key, skill, verb }: VerbItem): Question {
  const explain = verbRule(verb);
  const model = `${verb.example} — ${verb.translation}`;
  const keep = keepVerb(verb);
  if (skill === 'past') {
    return {
      keep, key, prompt: 'Escribí el pasado de este verbo.', english: verb.base, spanish: verb.es, explain, model,
      answer: verb.past.join(' / '), also: [...verb.past, ...(verb.past.length > 1 ? [[...verb.past].reverse().join(' ')] : [])],
      hint: verb.irregular ? 'Es irregular: no termina en -ed.' : 'Es regular: termina en -ed.',
    };
  }
  return {
    keep, key, prompt: 'Escribí el verbo en infinitivo (inglés).', spanish: verb.es, explain, model,
    answer: verb.base, also: [`to ${verb.base}`, ...(SIMILAR[verb.base] ?? []).flatMap((other) => [other, `to ${other}`])],
    hint: `Empieza con «${verb.base[0]}».`,
  };
}
