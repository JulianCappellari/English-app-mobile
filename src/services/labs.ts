// Lo que los laboratorios guardan: repasos propios con el mismo FSRS de «Palabras» y marcas por concepto.
import { ipaOf } from '../content/ipa';
import { GROUPS, type Entry } from '../content/pronunciation-lab';
import { conceptOf } from '../domain/drill';
import { addFindings, deleteItem } from '../domain/lab/model';
import { PRODUCTION } from '../domain/false-friends';
import { logAnswer } from '../domain/history';
import { reviewWord, type Outcome, type WordCard } from '../domain/scheduler';
import { countAnswer, MAX_REVLOG, type LabMark, type Review, type State } from './storage';

export const MASTERED_REPS = 3;

export function recordDrill(state: State, key: string, outcome: Outcome, at: number, context?: number): Partial<State> {
  const previous = state.labCards[key];
  // Acertar antes de que venza es práctica: todavía no prueba que lo recuerdes.
  const card = outcome === 'right' && previous && previous.due > at ? previous : reviewWord(previous, outcome, at);
  const elapsed = previous?.last ? Math.round(Math.max(0, at - previous.last) / 8_640_000) / 10 : 0;
  const review: Review = [key, at, outcome === 'right' ? 3 : 1, elapsed];
  // Escribirla bien sin ayuda deja anotada la situación en la que la usaste.
  const id = conceptOf(key);
  const used = outcome === 'right' && context !== undefined ? { labMarks: { ...state.labMarks, [id]: { ...mark(state, id), ok: (mark(state, id).ok ?? 0) | 1 << context, at } } } : {};
  return {
    ...used,
    ...countAnswer(state, new Date(at)),
    labCards: { ...state.labCards, [key]: card },
    revlog: [...state.revlog, review].slice(-MAX_REVLOG),
    days: logAnswer(state.days, at, outcome),
  };
}

const mark = (state: State, id: string): LabMark => state.labMarks[id] ?? { errors: 0, saved: false, at: 0 };

/** «Mi respuesta también vale»: el repaso queda como estaba antes de contestar. */
export function undoDrill(state: State, key: string, at: number, previous: WordCard | undefined): Partial<State> {
  const review = state.revlog.find(([card, when]) => card === key && when === at);
  if (!review) return {};
  const labCards = { ...state.labCards };
  if (previous) labCards[key] = previous;
  else delete labCards[key];
  return {
    labCards,
    revlog: state.revlog.filter((entry) => entry !== review),
    days: logAnswer(state.days, at, review[2] === 3 ? 'right' : 'wrong', [], -1),
  };
}

export function setSaved(state: State, id: string, saved: boolean, at: number): Partial<State> {
  return { labMarks: { ...state.labMarks, [id]: { ...mark(state, id), saved, at } } };
}

/** Un falso amigo confirmado al traducir: queda marcado y su repaso escrito vence ya. */
export function noteFriends(state: State, ids: string[], at: number): Partial<State> {
  if (!ids.length) return {};
  const labMarks = { ...state.labMarks };
  const labCards = { ...state.labCards };
  for (const id of new Set(ids.map((slug) => 'ff:' + slug))) {
    const previous = mark(state, id);
    labMarks[id] = { ...previous, errors: previous.errors + 1, at };
    const card: WordCard | undefined = labCards[id + ':produce'];
    if (card) labCards[id + ':produce'] = { ...card, due: at };
  }
  return { labMarks, labCards };
}

/**
 * «Me cuesta»: queda marcada en el laboratorio y entra en Mis dificultades, donde se repasa de oído. Al
 * desmarcar se quita de ahí solo si todavía no la repasaste.
 */
export function markHard(state: State, entry: Entry, hard: boolean, stamp: string, at: number): Partial<State> {
  const marks = setSaved(state, 'pr:' + entry.id, hard, at);
  const key = 'pron:' + entry.id;
  const known = state.lab.items.find((item) => item.key === key);
  if (!hard) return known && !known.reviews.length ? { ...marks, lab: deleteItem(state.lab, known.id) } : marks;
  if (known) return marks;
  const words = [...new Set(entry.parts.map((part) => part.word))];
  const title = words.join(' / ');
  return { ...marks, lab: addFindings(state.lab, [{
    key, category: 'pronunciation', type: 'vocabulary', title,
    meaning: [...new Set(entry.parts.map((part) => part.meaning))].join(' / '),
    note: `${entry.parts.map((part) => `${part.word} /${ipaOf(part.word, state.accent, part.cue)}/: ${part.cue}`).join(' · ')}. ${GROUPS[entry.groups[0]][1]}`,
    occurrence: { kind: 'manual', fragment: title, correction: title, origin: 'ex:pr:' + entry.id, sentence: entry.parts[0].example ?? title, confidence: 'high' },
  }], stamp, at) };
}

/** En cuántas situaciones distintas la escribiste bien. */
export const contextsUsed = (state: State, id: string) => (state.labMarks[id]?.ok ?? 0).toString(2).split('1').length - 1;

/**
 * Afianzado: repetido bien en fechas separadas. En falsos amigos, además, hay que haberla escrito en dos
 * situaciones distintas: reconocerla o repetir una frase no alcanza.
 */
function masteredConcepts(state: State, prefix: string, cards: [string, WordCard][]): number {
  const strong = cards.filter(([key, card]) => card.reps >= MASTERED_REPS && (prefix !== 'ff' || PRODUCTION.has(key.slice(key.lastIndexOf(':') + 1))));
  const concepts = [...new Set(strong.map(([key]) => conceptOf(key)))];
  return concepts.filter((id) => prefix !== 'ff' || contextsUsed(state, id) >= 2).length;
}

export interface LabStats { practised: number; mastered: number; due: number; answered: number; right: number }

/** `prefix` es «ff» o «pr»; con `skill` se mira una sola habilidad. */
export function labStats(state: State, prefix: string, now: number, skill?: string): LabStats {
  const mine = (key: string) => key.startsWith(prefix + ':') && (!skill || key.endsWith(':' + skill));
  const cards = Object.entries(state.labCards).filter(([key]) => mine(key));
  const reviews = state.revlog.filter(([key]) => mine(key));
  return {
    practised: new Set(cards.map(([key]) => conceptOf(key))).size,
    mastered: masteredConcepts(state, prefix, cards),
    due: cards.filter(([, card]) => card.due <= now).length,
    answered: reviews.length,
    right: reviews.filter(([, , grade]) => grade === 3).length,
  };
}
