// Revisión local de una redacción: largo, puntos de la consigna, conectores y errores típicos por oración.
import type { WritingTask } from '../content/writing-tasks';
import { expandContractions } from './correct';
import { diagnose, type Diagnosis } from './diagnose';

export const MIN_LENGTH = 80;
export const MAX_LENGTH = 140;
const CONNECTORS = /\b(and also|also|however|although|because|so|but|then|after that|finally|for example|such as|on the other hand|in addition|to sum up|all in all|when|while)\b/gi;

export interface WritingCheck {
  words: number;
  points: { label: string; done: boolean }[];
  connectors: string[];
  problems: { sentence: string; diagnoses: Diagnosis[] }[];
}

export function checkWriting(text: string, task: Pick<WritingTask, 'points'>): WritingCheck {
  const sentences = text.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
  return {
    words: text.trim().split(/\s+/).filter(Boolean).length,
    points: task.points.map(({ label, detect }) => ({ label, done: detect.test(text) })),
    connectors: [...new Set((text.match(CONNECTORS) ?? []).map((word) => word.toLowerCase()))],
    problems: sentences.flatMap((sentence) => {
      const diagnoses = diagnose(expandContractions(sentence, true).map((r) => r.toLowerCase()), [], 'en');
      return diagnoses.length ? [{ sentence, diagnoses }] : [];
    }),
  };
}
