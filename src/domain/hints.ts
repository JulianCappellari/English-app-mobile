/** Ayuda en escalones, como la de un profesor: primero pensar, después dónde, después un empujón. */
import { conceptById } from '../content/lab-concepts';
import { classify, ERROR_HINTS } from './errors';
import type { Correction } from './correct';
import type { Lang } from './types';

export function reflection(correction: Correction, lang: Lang): string {
  const concept = conceptById(correction.why?.find((entry) => entry.concept)?.concept);
  return concept ? concept.think : ERROR_HINTS[classify(correction, lang)[0] ?? 'other'];
}

/** La primera letra de lo que falta o está mal, sin mostrar la palabra. */
export function halfAnswer(correction: Correction): string[] {
  return correction.tokens.flatMap((token) => token.status !== 'bad' || !token.expected ? []
    : [`${token.text === '___' ? 'Falta una palabra' : `En lugar de «${token.text}»`}: ${token.expected[0]}…`]);
}
