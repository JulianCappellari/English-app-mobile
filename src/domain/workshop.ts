// Ejercicios hechos con tus propios errores: primero el hueco justo donde fallaste, después corregir tu frase.
import { correct } from './correct';
import type { Direction } from './types';

export interface Solved { stage: number; dueAt: number }
export interface Source { id?: string; at: number; prompt: string; answer: string; best: string; direction?: Direction }

interface Base { key: string; prompt: string; wrote: string; best: string; lang: 'en' | 'es' }
export type Task = Base & ({ kind: 'cloze'; before: string; after: string; word: string } | { kind: 'fix' });

/** Aciertos necesarios para dar un error por resuelto. */
export const STAGES = 2;
export const workshopKey = (mistake: Source) => mistake.id ?? String(mistake.at);

const SMALL = new Set('in on at to for of from with by about since a an the is are was were do does did have has had will would'.split(' '));

/** Deja en blanco, en la respuesta modelo, una palabra que no salió. */
export function clozeFrom(answer: string, best: string) {
  const correction = correct(answer, [best], 'en');
  // Si casi nada coincide, un solo hueco no señala el error.
  if (correction.verdict === 'perfect' || correction.score < 0.4) return null;
  const missed = correction.tokens.flatMap((token) => token.status === 'bad' && token.expected ? [token.expected] : []);
  const wanted = missed.find((word) => SMALL.has(word.toLowerCase())) ?? missed[0];
  if (!wanted || !/^[\p{L}'’]+$/u.test(wanted)) return null;
  const found = new RegExp(`(^|[^\\p{L}'’])(${wanted})(?![\\p{L}'’])`, 'iu').exec(best);
  if (!found) return null;
  const start = found.index + found[1].length;
  return { before: best.slice(0, start), word: found[2], after: best.slice(start + found[2].length) };
}

export function workshopTasks(mistakes: Source[], solved: Record<string, Solved>, now: number, limit = 8): Task[] {
  return mistakes.flatMap((mistake): Task[] => {
    const key = workshopKey(mistake);
    const done = solved[key];
    if (!mistake.answer.trim() || mistake.answer.startsWith('(') || (done && (done.stage >= STAGES || done.dueAt > now))) return [];
    const lang = mistake.direction === 'en-es' ? 'es' : 'en';
    const base = { key, prompt: mistake.prompt, wrote: mistake.answer, best: mistake.best, lang } as const;
    const cloze = !done?.stage && lang === 'en' ? clozeFrom(mistake.answer, mistake.best) : null;
    return [cloze ? { ...base, kind: 'cloze', ...cloze } : { ...base, kind: 'fix' }];
  }).slice(0, limit);
}
