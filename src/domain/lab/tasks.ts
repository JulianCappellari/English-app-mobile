// Consignas de repaso: siempre una situación distinta de la última, nunca la frase que originó el error.
import { conceptById } from '../../content/lab-concepts';
import { ENTRIES } from '../../content/pronunciation-lab';
import { sheetFor } from '../../content/lab-words';
import { WORDS } from '../../content/words';
import { curatedFor, TOPIC_IDS } from '../bank';
import { answerReadings, correct, expandContractions, type Correction } from '../correct';
import { englishVariants } from '../variants';
import { hash, normalizeKey, vocabKey, type Activity, type Difficulty, type Finding, type Generated } from './model';
import { matchesComprehension } from './comprehension';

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
  original?: boolean;
  spelling?: string;
  /** Se escucha y se escribe: no se muestra hasta corregir. */
  say?: string;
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

let bank: { es: string; spanish: string[]; en: string[] }[] | undefined;
const bankSentences = () => bank ??= TOPIC_IDS.flatMap((topic) => curatedFor(topic))
  .map((exercise) => ({ es: exercise.es[0], spanish: exercise.es, en: exercise.en }));

const glosses = new Map(WORDS.map((entry) => [vocabKey(entry.en), entry.es]));
export const knownMeaning = (title: string) => sheetFor(title)?.es || glosses.get(vocabKey(title)) || '';
const contains = (text: string, expression: string) => Boolean(expression) && ` ${expand(text)} `.includes(` ${expand(expression)} `);
export const needsMeaning = (finding: Finding): boolean =>
  finding.type === 'vocabulary' && !finding.meaning?.trim() && !knownMeaning(finding.title) &&
  !(finding.occurrence.pair && contains(finding.occurrence.pair.en, finding.title));
export const includesVocabulary = (text: string, phrase: string) => contains(text, phrase);

/** Lo marcado como «Me cuesta» se practica de oído; los homófonos valen con cualquiera de sus escrituras. */
function heardTasks(id: string): Line[] {
  const entry = ENTRIES.find((candidate) => candidate.id === id);
  if (!entry) return [];
  const words = [...new Set(entry.parts.map((part) => part.word))];
  if (words.length < entry.parts.length) {
    return entry.parts.map((part) => ({ activity: 'sentence', context: hash(part.example!), prompt: 'Escuchá la frase y escribila.',
      say: part.example!, accepted: [part.example!], lang: 'en', keys: [] }));
  }
  return words.map((word) => ({ activity: 'recall', context: 'say:' + word, prompt: 'Escuchá y escribí la palabra.', say: word,
    accepted: entry.discriminable === false ? [word, ...words.filter((other) => other !== word)] : [word], lang: 'en', keys: [] }));
}

export function tasksFor(item: Difficulty, generated: Generated[] = []): Line[] {
  if (item.category === 'pronunciation') return heardTasks(item.key.slice('pron:'.length));
  const original = item.occurrences.flatMap(({ pair }) => pair ? [pair] : []);
  if (item.key.startsWith('understand:')) {
    const tried = new Set(original.map((pair) => normalizeKey(pair.en)));
    const custom = generated.filter((entry) => entry.key === item.key).map((entry) => ({ en: entry.en, spanish: [entry.es] }));
    const common = bankSentences().filter((entry) => matchesComprehension(item.key, entry.en[0])).slice(0, 40);
    const seen = new Set(tried);
    const newExamples: Line[] = [...custom, ...common].filter((entry) => {
      const key = normalizeKey(entry.en[0]);
      return !seen.has(key) && !!seen.add(key);
    })
      .map((entry) => ({
        activity: 'sentence', context: hash(entry.en[0]), prompt: entry.en[0], accepted: entry.spanish, lang: 'es', keys: [],
      }));
    return newExamples.length ? newExamples : original.map((pair) => ({
      activity: 'sentence', context: hash(pair.en), prompt: pair.en, accepted: [pair.es], lang: 'es', keys: [], original: true,
    }));
  }
  const concept = conceptById(item.conceptId);
  const sheet = sheetFor(item.title);
  const wordTarget = item.type === 'vocabulary' && !concept;
  const own = [concept?.practice, sheet?.practice].flatMap((practice) => practice ? parsePractice(practice) : []);
  const extra: Line[] = generated.filter((entry) => entry.key === item.key).map((entry) => ({
    activity: 'sentence', context: entry.id, prompt: entry.es, accepted: englishVariants('', entry.en), lang: 'en', keys: wordTarget ? [[expand(item.title)]] : [],
  }));
  const target = normalizeKey(item.title);
  const pattern = concept?.match ?? (wordTarget && !sheet && target.length > 2 ? new RegExp(`\\b${target.replace(/[^\p{L}\p{N}' ]/gu, '')}\\b`, 'iu') : undefined);
  const fromBank: Line[] = pattern ? bankSentences().filter((entry) => pattern.test(entry.en[0])).slice(0, 40).map((entry) => ({
    activity: 'sentence', context: hash(entry.es), prompt: entry.es, accepted: entry.en, lang: 'en', keys: concept ? [] : [[expand(item.title)]],
  })) : [];
  const context: Line[] = !wordTarget ? [] : original
    .filter((pair) => contains(pair.en, item.title)).map((pair) => ({
      activity: 'sentence', context: hash(pair.es), prompt: pair.es, accepted: [pair.en], lang: 'en', keys: [[expand(item.title)]], original: true,
    }));
  const gloss = item.meaning.trim() || knownMeaning(item.title);
  const word: Line[] = concept || item.type === 'grammar' || !gloss ? [] : [
    { activity: 'recall', context: 'recall', prompt: gloss, accepted: [item.title], lang: 'en', keys: [[expand(item.title)]] },
    { activity: 'recognize', context: 'recognize', prompt: item.title, accepted: gloss.split(/\s*[,/;]\s*/).filter(Boolean), lang: 'es', keys: [] },
  ];
  const used = new Set(original.map((pair) => normalizeKey(pair.es)));
  const fresh = [...own, ...extra, ...fromBank].filter((line) => !used.has(normalizeKey(line.prompt)));
  const options = [...fresh, ...word].filter((line) => item.type !== 'spelling' || line.lang === 'en');
  const unique = new Map(options.map((line) => [line.lang + ':' + normalizeKey(line.prompt),
    item.type === 'spelling' ? { ...line, spelling: item.title } : line]));
  return unique.size ? [...unique.values()] : context;
}

/** La menos practicada: primero las frases propias nuevas, después las del banco. */
export function nextTask(item: Difficulty, generated: Generated[] = []): Task | null {
  const lines = tasksFor(item, generated);
  if (!lines.length) return null;
  const last = new Map<string, number>();
  for (const review of item.reviews) if (!last.has(review.context)) last.set(review.context, review.at);
  // Palabra nueva: primero recordarla suelta, después usarla.
  const first = item.type !== 'grammar' && !item.reviews.length ? lines.find((line) => line.activity === 'recall') : undefined;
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
  // De oído, «ship» por «sheep» no es un error de tipeo: es otra palabra.
  if (task.say && task.activity === 'recall') {
    const outcome = task.accepted.some((word) => normalizeKey(word) === normalizeKey(answer)) ? 'right' : 'wrong';
    return { outcome, correction: { ...correction, verdict: outcome === 'right' ? 'perfect' : 'wrong' }, targetOnly: false };
  }
  if (task.spelling && !contains(answer, task.spelling)) {
    const verdict = correction.verdict === 'wrong' ? 'wrong' : 'close';
    return { outcome: verdict, correction: { ...correction, verdict }, targetOnly: false };
  }
  const whole = correction.verdict === 'perfect' || correction.verdict === 'good';
  if (whole || !task.keys.length || !answer.trim()) {
    return { outcome: whole ? 'right' : correction.verdict === 'close' ? 'close' : 'wrong', correction, targetOnly: false };
  }
  const readings = answerReadings(answer).map((reading) => ` ${normalizeKey(reading)} `);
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
