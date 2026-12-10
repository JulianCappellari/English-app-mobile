import { CHOICE, CLOZE, FORMATION, TRANSFORM } from '../content/exam';
import { EXAM_PASSAGES } from '../content/exam-passages';
import { answerReadings, expandContractions } from './correct';
import type { Rng } from './rng';
import { hash } from './rng';

export type Part = 1 | 2 | 3 | 4;

export interface Question {
  id: string;
  part: Part;
  topicId: string;
  /** Oración con ___ (partes 1 a 3) u oración original (parte 4). */
  prompt: string;
  /** Parte 1: opciones, con la correcta primero. Se mezclan al mostrarlas. */
  options?: string[];
  /** Parte 3: palabra a transformar. Parte 4: palabra clave. */
  word?: string;
  before?: string;
  after?: string;
  answers: string[];
  /** Parte 4: cada mitad vale un punto. */
  halves?: [string[], string[]];
  why?: string;
  passageId?: string;
}

export const PART_NAMES: Record<Part, string> = {
  1: 'Elegir la palabra',
  2: 'Completar el hueco',
  3: 'Formar la palabra',
  4: 'Reescribir la frase',
};
/** Cantidad de preguntas de cada parte en el examen. */
export const PART_SIZE: Record<Part, number> = { 1: 8, 2: 8, 3: 8, 4: 6 };
export const maxMarks = (q: Question) => (q.part === 4 ? 2 : 1);

const rows = (raw: string) => raw.trim().split('\n').map((line) => line.split('|'));
const id = (part: Part, text: string) => `exq${part}${hash(text)}`;

const standaloneQuestions: Question[] = [
  ...rows(CHOICE).map(([topicId, prompt, right, a, b, c, why]): Question =>
    ({ id: id(1, prompt), part: 1, topicId, prompt, options: [right, a, b, c], answers: [right], why })),
  ...rows(CLOZE).map(([topicId, prompt, answers, why]): Question =>
    ({ id: id(2, prompt), part: 2, topicId, prompt, answers: answers.split('/'), why })),
  ...rows(FORMATION).map(([topicId, prompt, word, answers, why]): Question =>
    ({ id: id(3, prompt), part: 3, topicId, prompt, word, answers: answers.split('/'), why })),
  ...rows(TRANSFORM).map(([topicId, prompt, word, before, first, second, after]): Question => {
    const halves: [string[], string[]] = [first.split('/'), second.split('/')];
    return {
      id: id(4, prompt), part: 4, topicId, prompt, word, before, after, halves,
      answers: halves[0].flatMap((x) => halves[1].map((y) => `${x} ${y}`)),
    };
  }),
];

export const PASSAGES = EXAM_PASSAGES.map(({ id: passageId, title, part, items }) => ({
  id: passageId, title, part,
  questions: items.map((line): Question => {
    const [topicId, prompt, word, first, second, third, why] = line.split('|');
    const common = { id: id(part, passageId + ':' + prompt), part, passageId, topicId, prompt };
    if (part === 1) return { ...common, options: [word, first, second, third], answers: [word], why };
    if (part === 2) return { ...common, answers: word.split('/'), why: first };
    return { ...common, word, answers: first.split('/'), why: second };
  }),
}));

export const QUESTIONS = [...standaloneQuestions, ...PASSAGES.flatMap((passage) => passage.questions)];

const plain = (text: string) => text.toLowerCase().replace(/[’‘]/g, "'").replace(/[.,?!;:"“”]/g, ' ').replace(/\s+/g, ' ').trim();
const readings = (text: string) => expandContractions(plain(text)).map(plain);

export interface Grade { marks: number; max: number; note?: string }

export function grade(question: Question, answer: string): Grade {
  const max = maxMarks(question);
  if (!plain(answer)) return { marks: 0, max, note: 'Sin respuesta.' };
  const given = answerReadings(answer).map(plain);
  if (question.part !== 4) {
    const right = question.answers.some((a) => readings(a).some((x) => given.includes(x)));
    return { marks: right ? 1 : 0, max };
  }

  // Si copió la oración entera, se mira sólo el hueco.
  const around = [readings(question.before ?? '')[0], readings(question.after ?? '')[0]];
  const gaps = given.map((g) => {
    let out = g;
    if (around[0] && out.startsWith(around[0] + ' ')) out = out.slice(around[0].length + 1);
    if (around[1] && out.endsWith(' ' + around[1])) out = out.slice(0, -around[1].length - 1);
    return out;
  });
  const key = readings(question.word!)[0];
  const withKey = gaps.filter((g) => ` ${g} `.includes(` ${key} `));
  if (!withKey.length) return { marks: 0, max, note: `Falta la palabra clave ${question.word}, sin cambiarla.` };
  const sized = withKey.filter((g) => g.split(' ').length >= 2 && g.split(' ').length <= 5);
  if (!sized.length) return { marks: 0, max, note: 'Tienen que ser de 2 a 5 palabras (las contracciones cuentan como dos).' };
  if (question.answers.some((a) => readings(a).some((x) => sized.includes(x)))) return { marks: 2, max };
  const [first, second] = question.halves!.map((half) => half.flatMap(readings));
  const half = sized.some((g) => first.some((x) => g === x || g.startsWith(x + ' ')) || second.some((x) => g === x || g.endsWith(' ' + x)));
  return { marks: half ? 1 : 0, max, note: half ? 'La mitad de la respuesta está bien.' : undefined };
}

export const modelAnswer = (q: Question) =>
  q.part === 4 ? [q.before, q.answers[0], q.after].filter(Boolean).join(' ').replace(/ ([.,?!])/g, '$1') : q.prompt.replace('___', q.answers[0]);

/** Primero lo que fallaste, después lo nunca visto y al final lo que hace más tiempo no ves. */
export function pickQuestions(part: Part, count: number, history: { item?: string; outcome: string }[], rng: Rng): Question[] {
  // history viene del más nuevo al más viejo.
  const last = new Map<string, { age: number; failed: boolean }>();
  history.forEach((entry, age) => {
    if (entry.item && !last.has(entry.item)) last.set(entry.item, { age, failed: entry.outcome !== 'right' });
  });
  const rank = (q: Question) => {
    const seen = last.get(q.id);
    if (!seen) return 1 + rng();
    return seen.failed ? rng() : 3 - seen.age / (history.length + 1);
  };
  return standaloneQuestions.filter((q) => q.part === part).map((q) => [rank(q), q] as const).sort((a, b) => a[0] - b[0]).slice(0, count).map(([, q]) => q);
}

/** El pasaje es una unidad. Alterna paquetes, dando prioridad a los que tuvieron errores. */
export function pickPassage(part: Part, history: { item?: string; outcome: string }[], rng: Rng): Question[] {
  const candidates = PASSAGES.filter((passage) => passage.part === part);
  const last = new Map<string, string>();
  for (const entry of history) if (entry.item && !last.has(entry.item)) last.set(entry.item, entry.outcome);
  const ranked = candidates.map((passage) => ({ passage, score: passage.questions.reduce((sum, question) => {
    const result = last.get(question.id);
    return sum + (result === undefined ? 2 : result === 'right' ? 0 : 1);
  }, rng() / 2) }));
  return ranked.sort((a, b) => b.score - a.score)[0]?.passage.questions ?? [];
}

export function shuffled<T>(items: T[], rng: Rng): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
