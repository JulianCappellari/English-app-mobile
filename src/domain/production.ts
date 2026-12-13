// Frase propia: sin referencia fija solo se puede comprobar la estructura y los errores típicos.
import type { Concept } from '../content/lab-concepts';
import { expandContractions } from './correct';
import { diagnose, type Diagnosis } from './diagnose';

export interface ProductionCheck {
  /** Aparece la estructura pedida. */
  used: boolean;
  long: boolean;
  problems: Diagnosis[];
}

export const MIN_WORDS = 4;

export function checkProduction(sentence: string, concept: Pick<Concept, 'match'>): ProductionCheck {
  const readings = expandContractions(sentence, true).map((text) => text.toLowerCase());
  return {
    used: !!concept.match && readings.concat(sentence).some((text) => concept.match!.test(text)),
    long: sentence.trim().split(/\s+/).filter(Boolean).length >= MIN_WORDS,
    problems: sentence.trim() ? diagnose(readings, [], 'en') : [],
  };
}
