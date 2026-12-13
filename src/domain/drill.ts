// Tandas cortas de los laboratorios: qué preguntar y en qué orden. Puro: reloj y semilla vienen de afuera.
import { shuffled } from './exam';
import type { Rng } from './rng';
import type { WordCard } from './scheduler';

export interface Question {
  /** Tarjeta de repaso: `lab:concepto:habilidad`. */
  key: string;
  prompt: string;
  /** Texto en inglés que acompaña la consigna. */
  english?: string;
  spanish?: string;
  /** Se escucha y no se muestra. */
  say?: string;
  /** Con opciones se elige; sin opciones se escribe. */
  options?: string[];
  answer: string;
  /** Otras respuestas que también valen. */
  also?: string[];
  /** La respuesta vale si aparece esta palabra dentro de una frase más larga. */
  contains?: RegExp;
  /** Lo que no puede quedar en la respuesta. */
  not?: RegExp;
  /** Las opciones son palabras de una frase y van una al lado de otra. */
  chips?: boolean;
  /** Situación que se usa: acertarla escribiendo cuenta para darla por afianzada. */
  context?: number;
  explain: string;
  /** Respuesta completa que se muestra al corregir. */
  model?: string;
  hint?: string;
  /** Lo que se guarda si marcás la pregunta como favorita. */
  keep?: { en: string; es?: string; note?: string };
}

export const DRILL_SIZE = 10;
export const conceptOf = (key: string) => key.slice(0, key.lastIndexOf(':'));

const clean = (text: string) => text.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-záéíóúüñæ' ]+/gi, ' ').replace(/\s+/g, ' ').trim();

export function isRight(question: Question, given: string): boolean {
  if (question.contains) return question.contains.test(given) && !question.not?.test(given);
  return [question.answer, ...(question.also ?? [])].some((answer) => clean(answer) === clean(given));
}

export interface Candidate { key: string; priority?: boolean; wanted?: boolean }

/**
 * Primero lo vencido (lo más atrasado antes), después lo que marcaste y todavía no viste, después lo
 * prioritario y el resto. Si no alcanza, adelanta lo que vence antes. No repite un concepto en la tanda.
 */
export function pickDrill<T extends Candidate>(pool: T[], cards: Record<string, WordCard>, now: number, rng: Rng, size = DRILL_SIZE): T[] {
  const mixed = shuffled(pool, rng);
  const due = mixed.filter((entry) => cards[entry.key] && cards[entry.key].due <= now).sort((a, b) => cards[a.key].due - cards[b.key].due);
  const fresh = mixed.filter((entry) => !cards[entry.key]);
  const later = mixed.filter((entry) => cards[entry.key] && cards[entry.key].due > now).sort((a, b) => cards[a.key].due - cards[b.key].due);
  const ordered = [...due, ...fresh.filter((e) => e.wanted), ...fresh.filter((e) => !e.wanted && e.priority),
    ...fresh.filter((e) => !e.wanted && !e.priority), ...later];
  const seen = new Set<string>();
  return ordered.filter((entry) => {
    const concept = conceptOf(entry.key);
    return !seen.has(concept) && !!seen.add(concept);
  }).slice(0, size);
}
