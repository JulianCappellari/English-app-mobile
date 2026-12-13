export const LESSON_KINDS = ['review', 'word', 'listen', 'concept', 'sentence', 'production'] as const;
export type LessonKind = typeof LESSON_KINDS[number];
export const MAX_LESSON_ITEMS = 40;

/** Un paso de la clase. `ref` dice qué es (según `kind`) y `why`, por qué está. */
export interface LessonItem { kind: LessonKind; ref: string; why: string }
export interface Lesson { day: string; done: number; items: LessonItem[] }
