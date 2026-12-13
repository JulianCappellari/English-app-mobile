// «Mis dificultades»: qué se guarda, cómo se agenda y qué se prioriza. Todo determinista y sin efectos.

export const CATEGORIES = {
  tenses: 'Tiempos verbales', perfect: 'Present / Past Perfect', passive: 'Voz pasiva', patterns: 'Verb patterns',
  prepositions: 'Preposiciones', articles: 'Artículos', reported: 'Estilo indirecto', relatives: 'Relativos',
  modals: 'Modales y auxiliares', comparatives: 'Comparativos', quantifiers: 'Cuantificadores', phrasal: 'Phrasal verbs',
  vocabulary: 'Vocabulario', literal: 'Traducción literal', confusables: 'Palabras que se confunden', agreement: 'Concordancia y plurales',
  pronouns: 'Pronombres', order: 'Orden de palabras', conditionals: 'Condicionales', meaning: 'Sentido y datos', spelling: 'Ortografía',
  pronunciation: 'Pronunciación',
} as const;
export type Category = keyof typeof CATEGORIES;
export const REVIEW_PRIORITY_LABELS = { high: 'Alta', medium: 'Media', low: 'Baja' } as const;
export type ReviewPriority = keyof typeof REVIEW_PRIORITY_LABELS;

/** Cuánto pesa cada categoría al priorizar: un tipeo aislado no compite con una estructura. */
const WEIGHT: Partial<Record<Category, number>> = { spelling: 0.35, meaning: 0.6, vocabulary: 1.3, phrasal: 1.4, order: 1.2 };

export type OccurrenceKind = 'error' | 'consulted' | 'manual' | 'suggestion' | 'naturalness';
export type Confidence = 'high' | 'medium' | 'low';
export type LearningState = 'detected' | 'new' | 'learning' | 'consolidating' | 'mastered' | 'relapsed';
export const STATE_LABELS: Record<LearningState, string> = {
  detected: 'Para revisar', new: 'Nueva', learning: 'Lo estoy aprendiendo', consolidating: 'Consolidando', mastered: 'Ya lo domino', relapsed: 'Recaída',
};
export const KIND_LABELS: Record<OccurrenceKind, string> = {
  error: 'Me equivoqué', consulted: 'No lo sabía', manual: 'Agregado por mí', suggestion: 'Sugerencia', naturalness: 'Más natural',
};

export interface Win { at: number; context: string }
export interface Srs { state: LearningState; due: number; step: number; lapses: number; wins: Win[]; lastAt: number }

export interface Occurrence {
  id: string;
  at: number;
  kind: OccurrenceKind;
  /** Fragmento exacto que escribió o marcó. */
  fragment: string;
  correction: string;
  /** Ejercicio ("ex:…"), documento o carga inicial. */
  origin: string;
  sentence: string;
  confidence: Confidence;
  /** Agenda previa, para deshacer si no era un error. */
  prior?: Srs;
  pair?: { en: string; es: string };
}

export interface ReviewEvent {
  id: string;
  at: number;
  activity: Activity;
  context: string;
  answer: string;
  outcome: 'right' | 'close' | 'wrong';
  /** Acierto sin ayuda, sin traductor y no inmediatamente después de ver la respuesta. */
  autonomous: boolean;
  help: boolean;
  ms: number;
  before: Srs;
  voided?: boolean;
}

export type Activity = 'sentence' | 'recall' | 'recognize' | 'paragraph';
export type Nature = 'confirmed' | 'pending' | 'naturalness';

export interface Difficulty {
  id: string;
  /** Concepto canónico: dos detecciones con la misma clave son la misma dificultad. */
  key: string;
  category: Category;
  type: 'grammar' | 'vocabulary' | 'spelling';
  conceptId?: string;
  reviewPriority?: ReviewPriority;
  title: string;
  meaning: string;
  note: string;
  nature: Nature;
  favorite: boolean;
  paused: boolean;
  createdAt: number;
  occurrences: Occurrence[];
  reviews: ReviewEvent[];
  srs: Srs;
}

/** Ejemplo escrito por la IA, ya validado, para practicar algo sin ejercicios propios. */
export interface Generated { id: string; key: string; es: string; en: string[]; at: number }
export interface Lab { items: Difficulty[]; generated: Generated[]; seeded: boolean; seededTranslationReview?: true }
export const emptyLab = (): Lab => ({ items: [], generated: [], seeded: false });

export interface Finding {
  key: string;
  category: Category;
  type: Difficulty['type'];
  conceptId?: string;
  reviewPriority?: ReviewPriority;
  title: string;
  meaning?: string;
  note?: string;
  nature?: Nature;
  occurrence: Omit<Occurrence, 'id' | 'at' | 'prior'>;
}

export const MAX_ITEMS = 600;
const DAY = 86_400_000;
const STEPS = [1, 3, 7, 16, 35, 90];
const SOON = 10 * 60_000;

export const hash = (text: string) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
};

export const normalizeKey = (text: string) =>
  text.toLowerCase().replace(/[’‘]/g, "'").replace(/[^\p{L}\p{N}' ]+/gu, ' ').replace(/\s+/g, ' ').trim();

/** «a bargain», «the bargain» y «bargain» son la misma dificultad. */
export const vocabKey = (title: string) => 'v:' + normalizeKey(title).replace(/^(?:a|an|the|to) (?=\S)/, '');

const newSrs = (state: LearningState, now: number): Srs => ({ state, due: now, step: 0, lapses: 0, wins: [], lastAt: 0 });

/** Un error nuevo sobre algo que se creía sabido lo devuelve a la práctica. */
function relapse(srs: Srs, now: number): Srs {
  if (srs.state === 'detected' || srs.state === 'new') return { ...srs, due: Math.min(srs.due, now) };
  const wasKnown = srs.state === 'mastered' || srs.state === 'consolidating';
  return { ...srs, state: srs.state === 'mastered' || srs.state === 'relapsed' ? 'relapsed' : 'learning', due: now, step: 0, wins: [], lapses: srs.lapses + (wasKnown ? 1 : 0) };
}

export const occurrenceId = (stamp: string, finding: Finding) =>
  hash([stamp, finding.key, finding.occurrence.kind, finding.occurrence.fragment, finding.occurrence.sentence].join('|'));

/** Suma detecciones. Repetir la misma operación no duplica nada. */
export function addFindings(lab: Lab, findings: Finding[], stamp: string, now: number): Lab {
  const items = [...lab.items];
  for (const raw of findings) {
    const id = occurrenceId(stamp, raw);
    // Lo que excede los límites se recorta acá: si no, al recargar se descartaría la dificultad entera.
    const { occurrence } = raw;
    const finding: Finding = { ...raw, key: raw.key.slice(0, 240), occurrence: {
      ...occurrence, fragment: occurrence.fragment.slice(0, 1500), correction: occurrence.correction.slice(0, 2200),
      sentence: occurrence.sentence.slice(0, 1500), origin: occurrence.origin.slice(0, 200),
    } };
    const index = items.findIndex((item) => item.key === finding.key);
    if (index < 0) {
      if (items.length >= MAX_ITEMS) continue;
      const nature = finding.nature ?? (finding.occurrence.confidence === 'low' ? 'pending' : 'confirmed');
      items.push({
        id: hash(finding.key + '|' + now), key: finding.key, category: finding.category, type: finding.type, conceptId: finding.conceptId,
        ...(finding.reviewPriority ? { reviewPriority: finding.reviewPriority } : {}),
        title: finding.title.slice(0, 200), meaning: (finding.meaning ?? '').slice(0, 400), note: (finding.note ?? '').slice(0, 600),
        nature, favorite: false, paused: false, createdAt: now,
        occurrences: [{ ...finding.occurrence, id, at: now }], reviews: [], srs: newSrs(nature === 'pending' ? 'detected' : 'new', now),
      });
      continue;
    }
    const item = items[index];
    if (item.occurrences.some((occurrence) => occurrence.id === id)) continue;
    const error = finding.occurrence.kind === 'error';
    const confirmed = error && finding.occurrence.confidence !== 'low';
    items[index] = {
      ...item,
      meaning: item.meaning || (finding.meaning ?? '').slice(0, 400),
      note: item.note || (finding.note ?? '').slice(0, 600),
      nature: confirmed ? 'confirmed' : item.nature,
      occurrences: [{ ...finding.occurrence, id, at: now, prior: error ? item.srs : undefined }, ...item.occurrences].slice(0, 12),
      srs: confirmed ? relapse(item.srs.state === 'detected' ? { ...item.srs, state: 'new' } : item.srs, now) : item.srs,
    };
  }
  return { ...lab, items };
}

const change = (lab: Lab, itemId: string, edit: (item: Difficulty) => Difficulty | null): Lab => ({
  ...lab,
  items: lab.items.flatMap((item) => {
    if (item.id !== itemId) return [item];
    const next = edit(item);
    return next ? [next] : [];
  }),
});

export const editItem = (lab: Lab, itemId: string, patch: Partial<Pick<Difficulty, 'title' | 'meaning' | 'note' | 'favorite' | 'paused' | 'category'>>): Lab =>
  change(lab, itemId, (item) => ({ ...item, ...patch }));

export const confirmItem = (lab: Lab, itemId: string): Lab =>
  change(lab, itemId, (item) => ({ ...item, nature: 'confirmed', srs: item.srs.state === 'detected' ? { ...item.srs, state: 'new' } : item.srs }));

export const deleteItem = (lab: Lab, itemId: string): Lab => change(lab, itemId, () => null);

/** «No era un error»: se borra la detección y se recupera la agenda anterior. */
export const removeOccurrence = (lab: Lab, itemId: string, occurrenceId: string): Lab =>
  change(lab, itemId, (item) => {
    const gone = item.occurrences.find((occurrence) => occurrence.id === occurrenceId);
    if (!gone) return item;
    const occurrences = item.occurrences.filter((occurrence) => occurrence !== gone);
    if (!occurrences.length && !item.reviews.length) return null;
    const revised = { ...item, occurrences };
    return gone.prior ? replayAgenda(item, revised, gone.id) : revised;
  });

export interface ReviewInput {
  id: string;
  activity: Activity;
  context: string;
  answer: string;
  outcome: ReviewEvent['outcome'];
  help: boolean;
  ms: number;
}

function independent(item: Difficulty, input: ReviewInput, now: number): boolean {
  if (input.help || input.outcome !== 'right') return false;
  // Repetir la misma frase al rato es práctica, no recuerdo.
  if (item.reviews.some((review) => !review.voided && review.context === input.context && now - review.at < DAY)) return false;
  // La respuesta se acaba de mostrar en una práctica.
  return !item.occurrences.some((occurrence) => occurrence.origin.startsWith('ex:') && now - occurrence.at < SOON);
}

export function schedule(srs: Srs, outcome: ReviewEvent['outcome'], autonomous: boolean, context: string, now: number): Srs {
  const base = { ...srs, lastAt: now };
  if (outcome === 'wrong') {
    const known = srs.state === 'mastered' || srs.state === 'consolidating';
    return { ...base, state: srs.state === 'mastered' || srs.state === 'relapsed' ? 'relapsed' : 'learning', step: 0, wins: [], due: now + SOON, lapses: srs.lapses + (known ? 1 : 0) };
  }
  const started = srs.state === 'new' || srs.state === 'detected' ? 'learning' : srs.state;
  if (outcome === 'close' || !autonomous) return { ...base, state: started === 'mastered' ? 'consolidating' : started, due: srs.due > now ? Math.min(srs.due, now + DAY) : now + DAY };
  // Un acierto antes de la fecha no mide retención.
  if (srs.due > now) return { ...base, state: started };
  const day = (at: number) => Math.floor(at / DAY);
  const wins = [...srs.wins.filter((win) => day(win.at) !== day(now)), { at: now, context }].slice(-6);
  const mastered = wins.length >= 3 && new Set(wins.map((win) => win.context)).size >= 2 && now - wins[0].at >= 7 * DAY;
  const step = Math.min(srs.step + 1, STEPS.length);
  return {
    ...base, wins, step, due: now + STEPS[step - 1] * DAY,
    state: mastered ? 'mastered' : wins.length >= 2 ? 'consolidating' : 'learning',
  };
}

export function recordReview(lab: Lab, itemId: string, input: ReviewInput, now: number): Lab {
  return change(lab, itemId, (item) => {
    if (item.reviews.some((review) => review.id === input.id)) return item;
    const autonomous = independent(item, input, now);
    const event: ReviewEvent = { ...input, answer: input.answer.slice(0, 600), at: now, autonomous, before: item.srs };
    return {
      ...item,
      // Practicar algo pendiente de revisión es confirmarlo.
      nature: item.nature === 'pending' ? 'confirmed' : item.nature,
      reviews: [event, ...item.reviews].slice(0, 20),
      srs: schedule(item.srs, input.outcome, autonomous, input.context, now),
    };
  });
}

/** Conserva la base anterior al cambio y vuelve a aplicar los hechos posteriores vigentes. */
function replayAgenda(original: Difficulty, revised: Difficulty, anchor: string): Difficulty {
  const events = [
    ...[...original.occurrences].reverse().flatMap((entry) => entry.prior && entry.kind === 'error' && entry.confidence !== 'low'
      ? [{ id: entry.id, at: entry.at, before: entry.prior, type: 'error' as const }] : []),
    ...[...original.reviews].reverse().map((entry) => ({ id: entry.id, at: entry.at, before: entry.before, type: 'review' as const })),
  ].sort((a, b) => a.at - b.at || (a.type === b.type ? 0 : a.type === 'error' ? -1 : 1));
  const index = events.findIndex((event) => event.id === anchor);
  if (index < 0) return revised;
  let srs = events[index].before;
  const earlier = new Set(events.slice(0, index).map((event) => event.id));
  const reviews = new Map(revised.reviews.map((review) => [review.id, review]));
  const historical = revised.reviews.filter((review) => earlier.has(review.id));
  const occurrences = new Map(revised.occurrences.map((entry) => [entry.id, entry]));
  for (const event of events.slice(index)) {
    if (event.type === 'error') {
      const entry = occurrences.get(event.id);
      if (!entry) continue;
      occurrences.set(entry.id, { ...entry, prior: srs });
      srs = relapse(srs.state === 'detected' ? { ...srs, state: 'new' } : srs, event.at);
      continue;
    }
    const review = reviews.get(event.id);
    if (!review) continue;
    const autonomous = !review.voided && independent({
      ...revised, reviews: historical, occurrences: revised.occurrences.filter((entry) => entry.at <= review.at),
    }, review, review.at);
    const evaluated = { ...review, before: srs, autonomous };
    reviews.set(review.id, evaluated);
    historical.push(evaluated);
    if (!review.voided) srs = schedule(srs, review.outcome, autonomous, review.context, review.at);
  }
  return {
    ...revised, srs,
    reviews: revised.reviews.map((review) => reviews.get(review.id)!),
    occurrences: revised.occurrences.map((entry) => occurrences.get(entry.id)!),
  };
}

/** Anula una corrección equivocada: no cuenta y vuelve la agenda anterior. */
export const voidReview = (lab: Lab, itemId: string, reviewId: string): Lab =>
  change(lab, itemId, (item) => {
    const review = item.reviews.find((entry) => entry.id === reviewId);
    if (!review || review.voided) return item;
    const reviews = item.reviews.map((entry) => entry.id === reviewId ? { ...entry, voided: true } : entry);
    return replayAgenda(item, { ...item, reviews }, reviewId);
  });

export function markPracticeHelp(lab: Lab, stamp: string): Lab {
  return { ...lab, items: lab.items.map((item) => {
    const id = `${stamp}:${item.id}`;
    const review = item.reviews.find((entry) => entry.id === id && !entry.help && !entry.voided);
    if (!review) return item;
    return replayAgenda(item, {
      ...item, reviews: item.reviews.map((entry) => entry.id === id ? { ...entry, help: true } : entry),
    }, id);
  }) };
}

// ---------- Prioridad y resumen ----------
export const countKind = (item: Difficulty, kind: OccurrenceKind) => item.occurrences.filter((occurrence) => occurrence.kind === kind).length;
export const wrongReviews = (item: Difficulty) => item.reviews.filter((review) => !review.voided && review.outcome === 'wrong').length;
export const isRecurrent = (item: Difficulty) => countKind(item, 'error') + wrongReviews(item) >= 2;
export const isDue = (item: Difficulty, now: number) => !item.paused && item.nature !== 'pending' && item.srs.due <= now;

/** Probabilidad aproximada de recordarlo hoy: cae con el tiempo, más lento cuanto más afianzado. */
export function retention(item: Difficulty, now: number): number {
  if (!item.srs.lastAt) return 0;
  const interval = STEPS[Math.max(0, item.srs.step - 1)] * DAY;
  return Math.exp(-(now - item.srs.lastAt) / (interval * 2));
}

export function priority(item: Difficulty, all: Difficulty[], now: number): number {
  const latest = Math.max(item.createdAt, ...item.occurrences.map((occurrence) => occurrence.at));
  const related = all.filter((other) => other !== item && other.category === item.category && other.srs.state !== 'mastered').length;
  const score = 1
    + Math.min(countKind(item, 'error') * 0.8 + wrongReviews(item) * 0.6, 6)
    + (countKind(item, 'consulted') ? 0.8 : 0)
    + Math.exp(-(now - latest) / (14 * DAY))
    + Math.min(Math.max(0, now - item.srs.due) / (7 * DAY), 2)
    + (1 - retention(item, now))
    + Math.min(related * 0.1, 0.8)
    + (item.srs.state === 'relapsed' ? 2 : 0)
    + (item.favorite ? 0.5 : 0)
    + (item.reviewPriority === 'high' ? 2 : item.reviewPriority === 'medium' ? 0.5 : 0);
  const weight = WEIGHT[item.category] ?? 2;
  return score * weight * (item.srs.state === 'mastered' ? 0.15 : item.nature === 'naturalness' ? 0.4 : 1);
}

export const ranked = (items: Difficulty[], now: number) =>
  items.map((item) => ({ item, score: priority(item, items, now) })).sort((a, b) => b.score - a.score).map((entry) => entry.item);

export function summary(lab: Lab, now: number) {
  const items = lab.items;
  const open = items.filter((item) => item.srs.state !== 'mastered' && !item.paused);
  const reviews = items.flatMap((item) => item.reviews.filter((review) => !review.voided));
  const weeks = [3, 2, 1, 0].map((ago) => {
    const list = reviews.filter((review) => Math.floor((now - review.at) / (7 * DAY)) === ago);
    return { ago, total: list.length, right: list.filter((review) => review.outcome === 'right').length, alone: list.filter((review) => review.autonomous).length };
  });
  return {
    pending: open.length,
    toConfirm: items.filter((item) => item.nature === 'pending').length,
    newWords: open.filter((item) => item.type === 'vocabulary' && (item.srs.state === 'new' || item.srs.state === 'detected')).length,
    structures: open.filter((item) => item.type === 'grammar').length,
    due: items.filter((item) => isDue(item, now)).length,
    consolidating: items.filter((item) => item.srs.state === 'consolidating').length,
    mastered: items.filter((item) => item.srs.state === 'mastered').length,
    recurrent: open.filter(isRecurrent).length,
    weeks,
  };
}

export function recommendation(lab: Lab, now: number): string {
  const due = ranked(lab.items.filter((item) => isDue(item, now) && item.srs.state !== 'mastered'), now);
  if (!due.length) {
    const next = Math.min(...lab.items.filter((item) => !item.paused && item.nature !== 'pending').map((item) => item.srs.due));
    return Number.isFinite(next) && next > now
      ? `Hoy no hay repasos vencidos. El próximo es ${new Date(next).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}.`
      : 'Todavía no hay nada para repasar. Practicá o importá una traducción.';
  }
  const structures = [...new Set(due.filter((item) => item.type === 'grammar').map((item) => CATEGORIES[item.category].toLowerCase()))].slice(0, 2);
  const consulted = due.filter((item) => item.type === 'vocabulary' && countKind(item, 'consulted')).length;
  const words = due.filter((item) => item.type === 'vocabulary').length;
  const parts = [...structures];
  if (consulted) parts.push(`${consulted} ${consulted === 1 ? 'expresión que necesitaste consultar' : 'expresiones que necesitaste consultar'}`);
  else if (words) parts.push(`${words} ${words === 1 ? 'palabra' : 'palabras'}`);
  if (!parts.length) parts.push(due[0].title);
  return `Hoy conviene repasar ${new Intl.ListFormat('es-AR').format(parts)}.`;
}

// ---------- Armado de sesiones ----------
export type SessionMode = 'quick' | 'full' | 'smart' | 'vocabulary' | 'grammar' | 'understanding' | 'recurrent' | 'forgetting' | 'paragraph';
export const SESSION_LABELS: Record<SessionMode, string> = {
  smart: 'Mezcla inteligente', quick: 'Rápido (5 min)', full: 'Completo', vocabulary: 'Solo vocabulario',
  grammar: 'Gramática en inglés', understanding: 'Comprensión EN → ES', recurrent: 'Errores recurrentes', forgetting: 'Por olvidar', paragraph: 'Párrafo corto',
};
const SIZE: Record<SessionMode, number> = { quick: 6, full: 15, smart: 10, vocabulary: 10, grammar: 8, understanding: 8, recurrent: 8, forgetting: 8, paragraph: 3 };

export function sessionItems(lab: Lab, mode: SessionMode, now: number): Difficulty[] {
  let pool = lab.items.filter((item) => !item.paused && item.nature !== 'pending');
  if (mode === 'vocabulary') pool = pool.filter((item) => item.type !== 'grammar');
  if (mode === 'understanding') pool = pool.filter((item) => item.key.startsWith('understand:'));
  if (mode === 'grammar' || mode === 'paragraph') pool = pool.filter((item) => !item.key.startsWith('understand:') &&
    (item.type === 'grammar' || (mode === 'paragraph' && item.type === 'vocabulary')));
  if (mode === 'recurrent') pool = pool.filter(isRecurrent);
  if (mode === 'forgetting') {
    pool = pool.filter((item) => item.srs.lastAt).sort((a, b) => retention(a, now) - retention(b, now));
    return pool.slice(0, SIZE[mode]);
  }
  const order = ranked(pool, now);
  const chosen = [...order.filter((item) => isDue(item, now)), ...order.filter((item) => !isDue(item, now) && item.srs.state !== 'mastered')].slice(0, SIZE[mode]);
  // Alternar categorías evita responder en automático.
  const mixed: Difficulty[] = [];
  while (chosen.length) {
    const previous = mixed.at(-1)?.category;
    const index = chosen.findIndex((item) => item.category !== previous);
    mixed.push(...chosen.splice(Math.max(index, 0), 1));
  }
  return mixed;
}
