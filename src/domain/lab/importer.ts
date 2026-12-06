// Traducciones anteriores → candidatos editables. Nada entra al banco sin que lo confirmes.
import { analyzeAnswer, consultedFindings, type Fix } from './analyze';
import { splitSentences } from './tasks';
import type { Finding } from './model';
import { distance, tokenize } from '../correct';
import { sheetFor } from '../../content/lab-words';
import { WORDS } from '../../content/words';

const stripMarks = (text: string) => text.replace(/\*\*/g, '');
const lines = (text: string) => text.split('\n').map((line) => line.trim()).filter(Boolean);
/** Negrita en toda la línea es un título o formato, no una duda. */
const editorial = (line: string) => /^\*\*[^*]+\*\*$/.test(line) && line.split(' ').length <= 10 && !/[.!?]\*\*$/.test(line);

const bag = (text: string) => new Set(tokenize(stripMarks(text), 'en'));
export function similarity(a: string, b: string): number {
  const left = bag(a), right = [...bag(b)];
  if (!left.size || !right.length) return 0;
  // Se toleran tipeos: la traducción propia suele tener letras cambiadas.
  const shared = right.filter((word) => left.has(word) || (word.length > 3 && [...left].some((other) => other.length > 3 && distance(word, other) === 1))).length;
  return shared / Math.max(left.size, right.length);
}

export interface Pair { mine: string; model: string }

/** Empareja oraciones (1-1, 1-2 o 2-1) buscando el mayor parecido en conjunto. */
export function alignSentences(mine: string[], model: string[]): Pair[] {
  const n = mine.length, m = model.length;
  const best = Array.from({ length: n + 1 }, () => Array<number>(m + 1).fill(-Infinity));
  const from = Array.from({ length: n + 1 }, () => Array<[number, number] | null>(m + 1).fill(null));
  best[0][0] = 0;
  const moves: [number, number][] = [[1, 1], [1, 2], [2, 1], [1, 0], [0, 1]];
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j <= m; j++) {
      if (best[i][j] === -Infinity) continue;
      for (const [a, b] of moves) {
        if (i + a > n || j + b > m) continue;
        const score = a && b ? similarity(mine.slice(i, i + a).join(' '), model.slice(j, j + b).join(' ')) - 0.25 : 0;
        if (best[i][j] + score > best[i + a][j + b]) {
          best[i + a][j + b] = best[i][j] + score;
          from[i + a][j + b] = [a, b];
        }
      }
    }
  }
  const pairs: Pair[] = [];
  let i = n, j = m;
  while (i || j) {
    const [a, b] = from[i][j]!;
    i -= a;
    j -= b;
    if (a) {
      const text = mine.slice(i, i + a).join(' ');
      const reference = model.slice(j, j + b).join(' ');
      pairs.push({ mine: text, model: similarity(text, reference) >= 0.3 ? reference : '' });
    }
  }
  return pairs.reverse();
}

/** Un documento «resuelto» trae tu traducción y, debajo, la corregida. */
export function splitSolved(text: string): { mine: string; model: string } | null {
  const body = lines(text);
  for (const skip of [0, 1]) {
    const rest = body.slice(skip);
    if (rest.length < 2 || rest.length % 2) continue;
    const half = rest.length / 2;
    const scores = rest.slice(0, half).map((line, i) => similarity(line, rest[half + i]));
    if (scores.every((score) => score >= 0.35)) return { mine: rest.slice(0, half).join('\n'), model: rest.slice(half).join('\n') };
  }
  return null;
}

const knownMeaning = (title: string) =>
  sheetFor(title)?.es ?? WORDS.find((word) => word.en.toLowerCase() === title.toLowerCase())?.es;

/** Asigna el español a cada oración corregida sólo donde los párrafos coinciden. */
function spanishFor(spanish: string, model: string): Map<string, string> {
  // Los títulos y firmas son líneas cortas y no se alinean.
  const body = (text: string) => lines(stripMarks(text)).filter((line) => /[.!?]$/.test(line));
  const original = body(spanish), corrected = body(model);
  const out = new Map<string, string>();
  if (original.length !== corrected.length) return out;
  corrected.forEach((paragraph, i) => {
    const from = splitSentences(original[i]), to = splitSentences(paragraph);
    if (from.length === to.length) to.forEach((sentence, j) => out.set(sentence, from[j]));
  });
  return out;
}

export interface Candidate {
  id: string;
  finding: Finding;
  selected: boolean;
}

export function analyzeImport(input: { spanish: string; mine: string; model: string; name: string }): Candidate[] {
  const origin = (input.name.trim() || 'Traducción importada').slice(0, 200);
  const mineLines = lines(input.mine).filter((line) => !editorial(line));
  const modelSentences = splitSentences(stripMarks(lines(input.model).filter((line) => !editorial(line)).join('\n')));
  const mine = splitSentences(mineLines.join('\n'));
  const pairs = modelSentences.length ? alignSentences(mine, modelSentences) : mine.map((sentence) => ({ mine: sentence, model: '' }));
  const meanings = spanishFor(input.spanish, input.model);
  const meaningOf = (model: string) => meanings.get(model) ?? '';

  const found: Finding[] = [];
  let open = false;
  for (const pair of pairs) {
    // Una negrita puede abrirse en una oración y cerrarse en la siguiente.
    const raw: string = (open ? '**' : '') + pair.mine;
    open = (raw.match(/\*\*/g)?.length ?? 0) % 2 === 1;
    const balanced = open ? raw + '**' : raw;
    const marked = [...balanced.matchAll(/\*\*([^*]+)\*\*/g)].map((match) => match[1].trim()).filter((part) => /\p{L}{2}/u.test(part));
    const text = stripMarks(balanced);
    const meaning = meaningOf(pair.model);
    const source = { origin, sentence: (meaning || pair.model || text).slice(0, 1500) };
    const analysis = analyzeAnswer(text, pair.model ? [pair.model] : [], source);
    const fixes: Fix[] = analysis.fixes;
    const whole = (part: string) => tokenize(part, 'en').length >= tokenize(text, 'en').length - 1;
    for (const part of marked) {
      // Si marcaste la oración entera se guarda la versión corregida, con su significado.
      const full = whole(part) && !!pair.model;
      found.push(...consultedFindings([full ? pair.model : part], { ...source, meaning: full ? meaning : undefined }, full ? [] : fixes)
        .map((finding) => ({ ...finding, meaning: finding.meaning || knownMeaning(finding.title) })));
    }
    const taken = new Set(marked.flatMap((part) => tokenize(part, 'en')));
    found.push(...analysis.findings.filter((finding) => finding.type !== 'vocabulary' || !taken.has(finding.occurrence.fragment)));
  }

  const seen = new Set<string>();
  return found.slice(0, 200).flatMap((finding, index) => {
    const repeat = [finding.key, finding.occurrence.kind, finding.occurrence.fragment].join('|');
    if (seen.has(repeat)) return [];
    seen.add(repeat);
    return [{ id: String(index), finding, selected: finding.occurrence.confidence !== 'low' }];
  // Lo seguro primero; lo dudoso queda al final.
  }).sort((a, b) => Number(b.selected) - Number(a.selected));
}
