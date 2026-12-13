/** Busca errores típicos en una respuesta. No juzga: explica lo que el corrector ya marcó como distinto. */
import { MAL_RULES, type MalRule } from '../content/mal-rules';
import type { Lang } from './types';

export type Diagnosis = Pick<MalRule, 'id' | 'kind' | 'level' | 'explain' | 'wrong' | 'right' | 'concept'>;
export const MAX_DIAGNOSES = 2;

export function diagnose(answerReadings: string[], acceptedReadings: string[], lang: Lang): Diagnosis[] {
  const found: { rule: MalRule; length: number }[] = [];
  for (const rule of MAL_RULES) {
    if (rule.lang !== lang) continue;
    const match = answerReadings.map((text) => rule.detect.exec(text)).find(Boolean);
    // Lo que también cumple una respuesta válida no es un error.
    if (!match || acceptedReadings.some((text) => rule.detect.test(text))) continue;
    if (rule.needs && !acceptedReadings.some((text) => rule.needs!.test(text))) continue;
    found.push({ rule, length: match[0].length });
  }
  // Primero la regla que cubre más texto: es la más específica.
  return found.sort((a, b) => b.length - a.length).slice(0, MAX_DIAGNOSES)
    .map(({ rule: { id, kind, level, explain, wrong, right, concept } }) => ({ id, kind, level, explain, wrong, right, concept }));
}
