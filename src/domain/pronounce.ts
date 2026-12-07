import { DICTIONARY } from '../content/pronunciation';

export interface Pronunciation {
  /** Palabra por palabra, como se dice despacio. */
  slow: { word: string; sound: string; known: boolean }[];
  /** Como suena dicho de corrido: formas débiles y enlaces. */
  natural: string;
}

const addS = (base: string) => base + (/(s|sh|ch|dch)$/.test(base) ? 'is' : 's');
const addD = (base: string) => base + (/(t|d)$/.test(base) ? 'id' : /(k|p|f|s|sh|ch|th)$/.test(base) ? 't' : 'd');
const spelledSound = (word: string): string | undefined => Object.hasOwn(DICTIONARY, word) ? DICTIONARY[word] : undefined;

/** Busca la palabra o la deriva de su base (-s, -ed, -ing). */
export function soundOf(word: string): string | undefined {
  const w = word.toLowerCase().replace(/’/g, "'");
  const direct = spelledSound(w);
  if (direct) return direct;
  const tryBases = (stem: string, build: (base: string) => string) => {
    const bases = [stem, stem + 'e', /(\w)\1$/.test(stem) ? stem.slice(0, -1) : '', stem.endsWith('i') ? stem.slice(0, -1) + 'y' : ''];
    const base = bases.map(spelledSound).find((sound) => sound);
    return base ? build(base) : undefined;
  };
  let m;
  // Posesivo de un plural: "parents'" suena igual que "parents".
  if (w.endsWith("s'")) return soundOf(w.slice(0, -1));
  const possessive = w.endsWith("'s") ? spelledSound(w.slice(0, -2)) : undefined;
  if (possessive) return addS(possessive);
  if ((m = w.match(/^(.+)ing$/))) return tryBases(m[1], (b) => b + 'ing');
  if ((m = w.match(/^(.+?)ed$/))) return tryBases(m[1], addD);
  const uninflected = spelledSound(w.slice(0, -1));
  if (w.endsWith('d') && uninflected) return addD(uninflected);
  if (w.endsWith('s') && uninflected) return addS(uninflected);
  if ((m = w.match(/^(.+)es$/))) return tryBases(m[1], addS);
  return undefined;
}

// Aproximación para palabras fuera del diccionario (p. ej. generadas por IA).
const guess = (w: string) =>
  w.toLowerCase().replace(/tion\b/g, 'shon').replace(/ph/g, 'f').replace(/sh/g, '§').replace(/h/g, 'j').replace(/§/g, 'sh')
    .replace(/ee|ea/g, 'ii').replace(/oo/g, 'uu').replace(/ou|ow/g, 'au').replace(/\bw/g, 'u').replace(/([^aeiou])e\b/g, '$1');

// Contracciones y fusiones que se escuchan al hablar normal.
const FUSIONS: [string, string][] = [
  ['going to', 'góuin-ta'], ['want to', 'uóna'], ['have to', 'jáf-ta'], ['has to', 'jás-ta'], ['used to', 'iúus-ta'], ['use to', 'iúus-ta'],
  ['did you', 'dídchu'], ['do you', 'diu'], ['could you', 'cúdchu'], ['would you', 'údchu'], ["don't you", 'dóunchu'],
  ['a lot of', 'a-lóta'], ['do not', 'dóunt'], ['does not', 'dásnt'], ['did not', 'dídnt'], ['is not', 'ísnt'], ['are not', 'áant'],
  ['will not', 'uóunt'], ['should not', 'shúdnt'], ['would not', 'údnt'], ['must not', 'másnt'], ['can not', 'caant'],
  ['i am', 'áim'], ['you are', 'ioo'], ['i have been', 'áiv-bin'], ['i will', 'áil'], ['let us', 'lets'],
  ['give up', 'guiv áp'], ['give it up', 'guiv‿it áp'],
];
const WEAK: Record<string, string> = { to: 'ta', a: 'a', an: 'an', and: 'an', of: 'ov', for: 'fa', at: 'at', from: 'fram', than: 'dan', the: 'de', was: 'uas', were: 'ua', can: 'can', as: 'as', some: 'sam' };

const tokens = (text: string) => text.replace(/’/g, "'").match(/[\p{L}\p{N}'-]+|[.,?!;]/gu) ?? [];
const BASE_AUXILIARY = /\b(?:to|did|didn't|do|don't|does|doesn't|can|can't|could|couldn't|would|wouldn't|will|won't|should|must|may|might)\b/;
const PERFECT_AUXILIARY = /\b(?:have|has|had|haven't|hasn't|hadn't)\b|\b\w+'ve\b|\b(?:he|she|it)'s\b/;
const PAST_TIME = /\b(?:yesterday|ago|last (?:week|night|month|year|monday|tuesday|wednesday|thursday|friday|saturday|sunday))\b/;

export function pronounce(text: string, pastRead = false): Pronunciation {
  const parts = tokens(text);
  const readings = parts.map((word, index) => {
    if (/^[.,?!;]$/.test(word)) return null;
    let sound = soundOf(word);
    const lower = word.toLowerCase();
    const previous = parts[index - 1]?.toLowerCase() ?? '';
    const following = parts[index + 1]?.toLowerCase() ?? '';
    if (lower === 'close') {
      const auxiliary = /^(?:to|will|would|can|could|must|should|did|do|does|don't|doesn't|didn't)$/;
      const action = /^(?:at|around|on|before|after|early|late|soon|the|a|it|them|your|my)$/;
      const descriptive = /^(?:am|is|are|was|were|be|been|very|quite|too|so|really|a|the)$/;
      const subject = /^(?:i|you|we|they)$/.test(previous);
      const inversion = subject && /^(?:am|are|was|were)$/.test(parts[index - 2]?.toLowerCase() ?? '');
      if (!inversion && (auxiliary.test(previous) || subject || (!descriptive.test(previous) && action.test(following)))) sound = 'clóuz';
    }
    if (lower === 'live' && /^(?:show|music|band|concert|broadcast|performance|event|stream|interview|on-air|audience)$/.test(following)) {
      sound = 'láiv';
    }
    if (lower === 'read') {
      const before = parts.slice(0, index).join(' ').toLowerCase().split(/[.,?!;]/).at(-1)!.trim();
      const after = parts.slice(index + 1).join(' ').toLowerCase().split(/[.,?!;]/)[0];
      const localLead = before.split(/\b(?:and|but|when|because|while|then)\b/).at(-1)!;
      const lastBase = Array.from(localLead.matchAll(new RegExp(BASE_AUXILIARY.source, 'g'))).at(-1)?.index ?? -1;
      const lastPerfect = Array.from(localLead.matchAll(new RegExp(PERFECT_AUXILIARY.source, 'g'))).at(-1)?.index ?? -1;
      if (pastRead || lastPerfect > lastBase || (lastBase === -1 && PAST_TIME.test(`${before} ${after}`))) sound = 'red';
    }
    return { word, sound: sound ?? guess(word), known: !!sound };
  });
  const slow = readings.filter((reading) => reading !== null);

  const chunks: string[] = [];
  let i = 0;
  while (i < parts.length) {
    const part = parts[i];
    if (/^[.,?!;]$/.test(part)) {
      chunks.push('/');
      i++;
      continue;
    }
    const fusion = FUSIONS.find(([phrase]) => {
      const size = phrase.split(' ').length;
      return parts.slice(i, i + size).join(' ').toLowerCase() === phrase;
    });
    if (fusion) {
      chunks.push(fusion[1]);
      i += fusion[0].split(' ').length;
      continue;
    }
    const lower = part.toLowerCase();
    const isLast = i === parts.length - 1 || /^[.,?!;]$/.test(parts[i + 1]);
    let sound = !isLast && WEAK[lower] ? WEAK[lower] : readings[i]!.sound;
    if (lower === 'the' && !isLast) {
      const next = readings[i + 1]!.word.toLowerCase();
      const nextSound = readings[i + 1]!.sound;
      const consonantGlide = /^(?:uni(?:v|t|f|q)|use|usu|euro|you|ye|one|once)/.test(next) ||
        /^u[áaéeíioóúu]/.test(nextSound);
      if (!consonantGlide && /^[aeiouáéíóú]/.test(nextSound)) sound = 'di';
    }
    chunks.push(sound);
    i++;
  }

  // Enlace: consonante final + vocal inicial se pronuncian pegadas.
  let natural = '';
  for (const chunk of chunks) {
    if (!natural) natural = chunk;
    else if (chunk !== '/' && /[bcdfgklmnpstvz]$/.test(natural) && /^[aeiouáéíóú]/.test(chunk)) natural += '‿' + chunk;
    else natural += ' ' + chunk;
  }
  return { slow, natural: natural.replace(/( \/)+$/, '').replace(/ \/ /g, ' · ') };
}
