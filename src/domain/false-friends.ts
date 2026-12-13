// Ejercicios de False Friends Lab a partir del banco (content/false-friends.json) y de sus situaciones. Puro.
import bank from '../content/false-friends.json';
import { CONTEXTS_A } from '../content/false-friends-contexts';
import { CONTEXTS_B } from '../content/false-friends-contexts-2';
import type { Question } from './drill';
import { shuffled } from './exam';
import type { Rng } from './rng';
import type { WordCard } from './scheduler';

export interface Friend {
  id: string;
  english: string;
  meaning_es: string;
  confusion_es: string;
  alternative_en: string;
  example_en: string;
  example_es: string;
  kind: string;
  category: string;
  review_status: string;
  priority?: boolean;
}

/** El identificador de la app no repite el prefijo del archivo. */
export const slugOf = (friend: Friend) => friend.id.slice(3);
export const FRIENDS: readonly Friend[] = bank.entries;
export const CATEGORIES: readonly { num: string; title: string; description: string }[] = bank.categories;
export const RELATED: readonly { english: string; meaning_es: string; contrast: string }[] = bank.related_vocabulary;
export const KIND_LABELS: Record<string, string> = {
  estricto: 'Falso amigo', parcial: 'Comparte algunos sentidos', contraste: 'Par que se confunde',
};

export interface Context {
  en: string;
  es: string;
  /** La traducción que sale de confundir la palabra. */
  calque?: string;
}

/** Lo que querés decir, la frase con la palabra mal usada y la frase bien dicha. */
export interface Trap { es: string; wrong: string; right: string; wrongPart: string; rightPart: string }

const BRACKET = /\[([^|\]]+)\|([^\]]+)\]/;
const fill = (text: string, part: 1 | 2) => text.replace(BRACKET, (_, a, b) => part === 1 ? a : b);

function parse(source: string): [string, { contexts: Context[]; trap?: Trap }][] {
  return source.trim().split(/\n(?=@)/).map((block) => {
    const [head, ...lines] = block.trim().split('\n').map((line) => line.trim());
    const contexts = lines.slice(0, 2).map((line): Context => {
      const [en, es] = line.split('|').length > 2 ? [line.slice(0, line.indexOf('|')), line.slice(line.indexOf('|') + 1)] : line.split('|');
      return BRACKET.test(es) ? { en, es: fill(es, 1), calque: fill(es, 2) } : { en, es };
    });
    let trap: Trap | undefined;
    if (lines[2]) {
      const at = lines[2].indexOf('|');
      const es = lines[2].slice(0, at);
      const english = lines[2].slice(at + 1);
      const [, wrongPart, rightPart] = BRACKET.exec(english)!;
      trap = { es, wrong: fill(english, 1), right: fill(english, 2), wrongPart, rightPart };
    }
    return [head.slice(1), { contexts, trap }];
  });
}

const MORE = new Map([...parse(CONTEXTS_A), ...parse(CONTEXTS_B)]);

/** La primera situación es la del banco; las otras dos, las propias. */
export const contextsOf = (friend: Friend): Context[] =>
  [{ en: friend.example_en, es: friend.example_es }, ...(MORE.get(slugOf(friend))?.contexts ?? [])];
export const trapSentenceOf = (friend: Friend): Trap | undefined => MORE.get(slugOf(friend))?.trap;

export type FriendSkill = 'meaning' | 'translate' | 'listen' | 'cloze' | 'detect' | 'produce' | 'fix';
export const SKILL_LABELS: Record<FriendSkill, string> = {
  meaning: 'Reconocer el sentido', translate: 'Inglés → español', listen: 'Entender de oído',
  cloze: 'Completar', detect: 'Detectar el error', produce: 'Traducir al inglés', fix: 'Reescribir',
};
/** Escribir la palabra por tu cuenta: lo único que prueba que la usás. */
export const PRODUCTION: ReadonlySet<string> = new Set<FriendSkill>(['cloze', 'produce', 'fix']);
/** Bit de la frase trampa en las situaciones ya usadas bien. */
export const TRAP_CONTEXT = 3;

/** La palabra en la frase, con sus formas flexionadas. */
export function formPattern(lemma: string): RegExp {
  const forms = lemma.toLowerCase().split(' ').map((word) => {
    const base = word.replace(/iz(e|a)/, 'i[sz]$1');
    const endings = ['(?:s|es|d|ed|ing|r|rs)?'];
    let out = base + endings[0];
    if (/[^aeiou]y$/.test(word)) out = `(?:${out}|${base.slice(0, -1)}(?:ies|ied))`;
    else if (word.endsWith('e')) out = `(?:${out}|${base.slice(0, -1)}ing)`;
    else if (/[^aeiou][aeiou][^aeiouwxy]$/.test(word)) out = `(?:${out}|${base}${word.at(-1)}(?:ed|ing|er))`;
    return out;
  });
  return new RegExp(`(?<![a-z])${forms.join('\\s+')}(?![a-z])`, 'i');
}

export const findForm = (sentence: string, lemma: string) => formPattern(lemma).exec(sentence)?.[0];

/** La expresión exacta, sin importar mayúsculas, apóstrofes ni espacios de más. */
const phrasePattern = (phrase: string) =>
  new RegExp(`(?<![a-z'])${phrase.replace(/['’]/g, "['’]").replace(/ +/g, '\\s+')}(?![a-z'])`, 'i');

const HEDGED = /como único|como única|como traducción|como .* universal|solo |en uso|sin falso|necesariamente|exclusivamente|preferida|habitual/i;
/** El sentido engañoso, solo cuando el banco lo afirma sin matices. */
export const trapOf = (friend: Friend) => friend.kind !== 'parcial' && !HEDGED.test(friend.confusion_es)
  ? friend.confusion_es.replace(/\s*\([^)]*\)/g, '') : undefined;

export interface FriendItem { key: string; skill: FriendSkill; priority?: boolean; wanted?: boolean; friend: Friend }

export interface FriendFilter {
  /** Pide escribir desde el comienzo. */
  hard?: boolean;
  /** Un solo tipo de ejercicio, aunque todavía no esté desbloqueado. */
  only?: FriendSkill;
  /** Falso si el dispositivo no puede leer en voz alta. */
  audio?: boolean;
}

/**
 * Lo que se puede practicar ahora de cada concepto: primero entenderlo (leído y oído), con un acierto se pide
 * reconocer el error y completar, y con otro, producirlo.
 */
export function friendItems(cards: Record<string, WordCard>, wanted: ReadonlySet<string>, pool: readonly Friend[] = FRIENDS, filter: FriendFilter = {}): FriendItem[] {
  const { hard, only, audio = true } = filter;
  return pool.flatMap((friend) => {
    const id = 'ff:' + slugOf(friend);
    const has = (...skills: FriendSkill[]) => skills.some((skill) => (cards[`${id}:${skill}`]?.reps ?? 0) > 0);
    let open: FriendSkill[] = ['meaning', 'listen'];
    if (only) open = [only];
    else if (hard) open = ['produce', 'fix'];
    else {
      if (has('meaning', 'listen')) open.push('translate', 'cloze', 'detect');
      if (has('cloze', 'detect') || cards[id + ':produce']) open.push('produce', 'fix');
    }
    const possible = open.filter((skill) =>
      skill === 'detect' || skill === 'fix' ? !!trapSentenceOf(friend)
        : skill === 'translate' || skill === 'listen' ? contextsOf(friend).some((context) => context.calque) && (skill !== 'listen' || audio)
          : true);
    return possible.map((skill) => ({ key: `${id}:${skill}`, skill, priority: friend.priority, wanted: wanted.has(id), friend }));
  });
}

const START: Record<FriendSkill, number> = { meaning: 0, translate: 0, listen: 1, cloze: 1, detect: 0, produce: 2, fix: 0 };

/** Cada ejercicio arranca en una situación distinta y rota con cada repaso, para no memorizar una frase. */
export function contextFor(friend: Friend, skill: FriendSkill, reps: number): number {
  const usable = contextsOf(friend).map((context, i) => ({ context, i }))
    .filter(({ context }) => skill === 'translate' || skill === 'listen' ? context.calque : true);
  return usable[(START[skill] + reps) % usable.length].i;
}

export function friendQuestion({ key, skill, friend }: FriendItem, rng: Rng, card?: WordCard): Question {
  const trap = trapOf(friend);
  const explain = `«${friend.english}»: ${friend.meaning_es}. ${trap ? `No es «${trap}»: para eso está «${friend.alternative_en}».` : `Cuidado con ${friend.confusion_es}: ${friend.alternative_en}.`}`;

  if (skill === 'detect' || skill === 'fix') {
    const bait = trapSentenceOf(friend)!;
    const model = `${bait.right} — ${bait.es}`;
    const keep = { en: bait.right, es: bait.es, note: explain };
    if (skill === 'fix') {
      return { keep, key, context: TRAP_CONTEXT, prompt: 'Esta frase no dice lo que querés. Escribila bien.', english: bait.wrong, spanish: `Querés decir: ${bait.es}`,
        answer: bait.right, contains: phrasePattern(bait.rightPart), not: phrasePattern(bait.wrongPart), explain, model,
        hint: `Cambiá «${bait.wrongPart}» por algo que empieza con «${bait.rightPart[0].toLowerCase()}».` };
    }
    // La mitad de las veces la frase está bien: hay que leerla, no adivinar que siempre hay un error.
    const broken = rng() < 0.5;
    const sentence = broken ? bait.wrong : bait.right;
    const part = broken && bait.wrongPart.includes(' ') ? bait.wrongPart : '';
    const words = (part ? sentence.replace(part, ' \u0000 ') : sentence).split(/\s+/).filter(Boolean)
      .map((word) => word === '\u0000' ? part : word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')).filter(Boolean);
    const unique = [...new Map(words.map((word) => [word.toLowerCase(), word])).values()];
    return { keep, key, prompt: `Querés decir: «${bait.es}» Tocá la palabra que está mal.`, english: sentence, chips: true,
      options: [...unique, 'Está bien'], answer: broken ? bait.wrongPart : 'Está bien', explain, model };
  }

  const at = contextFor(friend, skill, card?.reps ?? 0);
  const context = contextsOf(friend)[at];
  const model = `${context.en} — ${context.es}`;
  const form = findForm(context.en, friend.english) ?? friend.english;
  const keep = { en: context.en, es: context.es, note: explain };

  if (skill === 'meaning') {
    const others = shuffled(FRIENDS.filter((other) => other.id !== friend.id && other.category === friend.category), rng);
    // El sentido engañoso de una ficha puede ser el significado de otra: no se repite como opción.
    const wrong = [...new Set([trap, ...others.map((other) => other.meaning_es)])]
      .filter((x): x is string => !!x && x !== friend.meaning_es).slice(0, 2);
    return { keep, key, prompt: `¿Qué significa «${friend.english === friend.english.toLowerCase() ? form.toLowerCase() : form}» en esta frase?`, english: context.en,
      options: shuffled([friend.meaning_es, ...wrong], rng), answer: friend.meaning_es, explain, model };
  }
  if (skill === 'translate' || skill === 'listen') {
    return { keep, key, ...(skill === 'listen' ? { prompt: 'Escuchá la frase. ¿Qué dijo?', say: context.en } : { prompt: '¿Cuál es la traducción correcta?', english: context.en }),
      options: shuffled([context.es, context.calque!], rng), answer: context.es, explain, model };
  }
  if (skill === 'cloze') {
    return { keep, key, context: at, prompt: 'Completá con la palabra que falta.', english: context.en.replace(form, '_____'), spanish: context.es,
      answer: form, also: [friend.english], explain, model, hint: `Empieza con «${friend.english[0]}».` };
  }
  return { keep, key, context: at, prompt: 'Decilo en inglés.', spanish: context.es, answer: friend.english, contains: formPattern(friend.english),
    explain: explain + ' Acá solo se puntúa la palabra clave: compará el resto con el modelo.', model, hint: `La palabra clave empieza con «${friend.english[0]}».` };
}
