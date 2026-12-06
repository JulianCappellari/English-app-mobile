// Consignas de repaso: siempre una situación distinta de la última, nunca la frase que originó el error.
import { conceptById } from '../../content/lab-concepts';
import { sheetFor } from '../../content/lab-words';
import { curatedFor, TOPIC_IDS } from '../bank';
import { correct, expandContractions, type Correction } from '../correct';
import { englishVariants } from '../variants';
import { hash, normalizeKey, type Activity, type Difficulty, type Generated } from './model';

export interface Task {
  itemId: string;
  activity: Activity;
  /** Identifica la frase, para no repetirla. */
  context: string;
  prompt: string;
  /** La primera es la respuesta modelo. */
  accepted: string[];
  lang: 'en' | 'es';
  /** Partes que demuestran la estructura: cada grupo admite alternativas. */
  keys: string[][];
}

type Line = Omit<Task, 'itemId'>;

export function parsePractice(practice: string): Line[] {
  return practice.split('\n').map((line) => {
    const [es, english, keys = ''] = line.split('|');
    const accepted = englishVariants('', english.split('~'));
    return {
      activity: 'sentence', context: hash(es), prompt: es, accepted, lang: 'en',
      keys: keys.split(';').map((group) => group.split('/').map((part) => part.trim()).filter(Boolean)).filter((group) => group.length),
    };
  });
}

let bank: { es: string; en: string[] }[] | undefined;
const bankSentences = () => bank ??= TOPIC_IDS.flatMap((topic) => curatedFor(topic))
  .map((exercise) => ({ es: exercise.es[0], en: exercise.en }));

export function tasksFor(item: Difficulty, generated: Generated[] = []): Line[] {
  const concept = conceptById(item.conceptId);
  const sheet = sheetFor(item.title);
  const own = [concept?.practice, sheet?.practice].flatMap((practice) => practice ? parsePractice(practice) : []);
  const extra: Line[] = generated.filter((entry) => entry.key === item.key).map((entry) => ({
    activity: 'sentence', context: entry.id, prompt: entry.es, accepted: englishVariants('', entry.en), lang: 'en', keys: item.type === 'vocabulary' ? [[expand(item.title)]] : [],
  }));
  const target = normalizeKey(item.title);
  const pattern = concept?.match ?? (item.type === 'vocabulary' && !sheet && target.length > 2 ? new RegExp(`\\b${target.replace(/[^\p{L}\p{N}' ]/gu, '')}\\b`, 'iu') : undefined);
  const fromBank: Line[] = pattern ? bankSentences().filter((entry) => pattern.test(entry.en[0])).slice(0, 40).map((entry) => ({
    activity: 'sentence', context: hash(entry.es), prompt: entry.es, accepted: entry.en, lang: 'en', keys: concept ? [] : [[expand(item.title)]],
  })) : [];
  const word: Line[] = item.type === 'grammar' || !item.meaning ? [] : [
    { activity: 'recall', context: 'recall', prompt: item.meaning, accepted: [item.title], lang: 'en', keys: [[expand(item.title)]] },
    { activity: 'recognize', context: 'recognize', prompt: item.title, accepted: item.meaning.split(/\s*[,/;]\s*/).filter(Boolean), lang: 'es', keys: [] },
  ];
  return [...own, ...extra, ...fromBank, ...word];
}

/** La menos practicada: primero las frases propias nuevas, después las del banco. */
export function nextTask(item: Difficulty, generated: Generated[] = []): Task | null {
  const lines = tasksFor(item, generated);
  if (!lines.length) return null;
  const last = new Map<string, number>();
  for (const review of item.reviews) if (!last.has(review.context)) last.set(review.context, review.at);
  // Palabra nueva: primero recordarla suelta, después usarla.
  const first = item.type === 'vocabulary' && !item.reviews.length ? lines.find((line) => line.activity === 'recall') : undefined;
  const sentences = lines.filter((line) => line.activity === 'sentence');
  const afterSentence = item.reviews[0]?.activity === 'sentence';
  const pool = afterSentence && lines.some((line) => line.activity !== 'sentence') && item.reviews.length % 3 === 2
    ? lines.filter((line) => line.activity !== 'sentence')
    : sentences.length ? sentences : lines;
  const chosen = first ?? [...pool].sort((a, b) => (last.get(a.context) ?? 0) - (last.get(b.context) ?? 0))[0];
  return { ...chosen, itemId: item.id };
}

const expand = (text: string) => normalizeKey(expandContractions(text)[0]);

export interface Evaluation {
  outcome: 'right' | 'close' | 'wrong';
  correction: Correction;
  /** Lo que se practicaba está bien aunque haya otros detalles. */
  targetOnly: boolean;
}

export function evaluate(task: Task, answer: string): Evaluation {
  const correction = correct(answer, task.accepted, task.lang);
  const whole = correction.verdict === 'perfect' || correction.verdict === 'good';
  if (whole || !task.keys.length || !answer.trim()) {
    return { outcome: whole ? 'right' : correction.verdict === 'close' ? 'close' : 'wrong', correction, targetOnly: false };
  }
  const readings = expandContractions(answer).map((reading) => ` ${normalizeKey(reading)} `);
  const hit = readings.some((reading) => task.keys.every((group) => group.some((part) => reading.includes(` ${normalizeKey(part)} `))));
  const negated = correction.issues.some((issue) => issue.type === 'meaning');
  if (!hit) return { outcome: 'wrong', correction, targetOnly: false };
  const outcome = negated || correction.score < 0.5 ? 'close' : 'right';
  return { outcome, correction, targetOnly: outcome === 'right' };
}

export interface ParagraphPart { task: Task; answer: string }

/** Separa un párrafo en tantas oraciones como consignas, para evaluar cada punto. */
export function splitSentences(text: string): string[] {
  return text.replace(/\b([ap])\.m\./gi, '$1m').split(/(?<=[.!?])\s+|\n+/).map((part) => part.trim()).filter(Boolean);
}
