// Lo guardado o importado se valida campo por campo antes de usarse.
import { CATEGORIES, MAX_ITEMS, REVIEW_PRIORITY_LABELS, type Difficulty, type Generated, type Lab, type Occurrence, type ReviewEvent, type Srs } from './model';

type Obj = Record<string, unknown>;
const object = (x: unknown): x is Obj => !!x && typeof x === 'object' && !Array.isArray(x);
const text = (x: unknown, max: number): x is string => typeof x === 'string' && x.length <= max;
const count = (x: unknown): x is number => typeof x === 'number' && Number.isSafeInteger(x) && x >= 0 && x <= 8.64e15;
const flag = (x: unknown): x is boolean => typeof x === 'boolean';
const one = (x: unknown, options: readonly string[]) => typeof x === 'string' && options.includes(x);

const STATES = ['detected', 'new', 'learning', 'consolidating', 'mastered', 'relapsed'];
const isSrs = (x: unknown): x is Srs => object(x) && one(x.state, STATES) && count(x.due) && count(x.step) && x.step <= 6 && count(x.lapses) && count(x.lastAt) &&
  Array.isArray(x.wins) && x.wins.length <= 6 && x.wins.every((win) => object(win) && count(win.at) && text(win.context, 80));
const isOccurrence = (x: unknown): x is Occurrence => object(x) && text(x.id, 80) && count(x.at) &&
  one(x.kind, ['error', 'consulted', 'manual', 'suggestion', 'naturalness']) && text(x.fragment, 1500) && text(x.correction, 2200) &&
  text(x.origin, 200) && text(x.sentence, 1500) && one(x.confidence, ['high', 'medium', 'low']) && (x.prior === undefined || isSrs(x.prior)) &&
  (x.pair === undefined || (object(x.pair) && text(x.pair.en, 600) && !!x.pair.en.trim() && text(x.pair.es, 600) && !!x.pair.es.trim()));
const isReview = (x: unknown): x is ReviewEvent => object(x) && text(x.id, 80) && count(x.at) && one(x.activity, ['sentence', 'recall', 'recognize', 'paragraph']) &&
  text(x.context, 80) && text(x.answer, 600) && one(x.outcome, ['right', 'close', 'wrong']) && flag(x.autonomous) && flag(x.help) && count(x.ms) &&
  isSrs(x.before) && (x.voided === undefined || flag(x.voided));
const isItem = (x: unknown): x is Difficulty => object(x) && text(x.id, 80) && !!x.id && text(x.key, 240) && !!x.key &&
  typeof x.category === 'string' && Object.hasOwn(CATEGORIES, x.category) && one(x.type, ['grammar', 'vocabulary', 'spelling']) &&
  (x.conceptId === undefined || text(x.conceptId, 60)) && text(x.title, 200) && text(x.meaning, 400) && text(x.note, 600) &&
  (x.reviewPriority === undefined || (typeof x.reviewPriority === 'string' && Object.hasOwn(REVIEW_PRIORITY_LABELS, x.reviewPriority))) &&
  one(x.nature, ['confirmed', 'pending', 'naturalness']) && flag(x.favorite) && flag(x.paused) && count(x.createdAt) && isSrs(x.srs) &&
  Array.isArray(x.occurrences) && x.occurrences.length <= 12 && x.occurrences.every(isOccurrence) &&
  Array.isArray(x.reviews) && x.reviews.length <= 20 && x.reviews.every(isReview);
const isGenerated = (x: unknown): x is Generated => object(x) && text(x.id, 80) && text(x.key, 240) && text(x.es, 600) && count(x.at) &&
  Array.isArray(x.en) && x.en.length > 0 && x.en.length <= 6 && x.en.every((value) => text(value, 600) && !!value.trim());

export function decodeLab(raw: unknown, invalid: () => void): Lab {
  if (!object(raw) || !Array.isArray(raw.items) || !Array.isArray(raw.generated) || !flag(raw.seeded)) {
    invalid();
    return { items: [], generated: [], seeded: false };
  }
  if (raw.seededTranslationReview !== undefined && raw.seededTranslationReview !== true) invalid();
  const keep = <T>(list: unknown[], valid: (value: unknown) => value is T): T[] => list.filter((value): value is T => {
    if (valid(value)) return true;
    invalid();
    return false;
  });
  const seen = new Set<string>();
  const items = keep(raw.items, isItem).filter((item) => !seen.has(item.key) && !!seen.add(item.key));
  return { items: items.slice(0, MAX_ITEMS), generated: keep(raw.generated, isGenerated).slice(-300), seeded: raw.seeded,
    ...(raw.seededTranslationReview === true ? { seededTranslationReview: true } : {}) };
}
