import type { PersonalEntry } from './personal-bank';

export type Lang = 'en' | 'es';
export type Direction = 'en-es' | 'es-en';

/** Una consigna bilingüe. El primer elemento de cada lista es la respuesta modelo. */
export interface Exercise {
  id: string;
  topicId: string;
  /** Estructura que la originó: permite repasar un error con oraciones nuevas. */
  patternId: string;
  kind: 'sentence' | 'text';
  en: string[];
  es: string[];
  tip?: string;
  pastRead?: boolean;
  /** Réplica de una conversación: el repaso vuelve sobre esta misma frase. */
  line?: string;
  /** Aclaración de la consigna en español cuando admite más de una estructura. */
  hint?: string;
  personal?: PersonalEntry;
}

export interface Topic {
  id: string;
  title: string;
  group: 'Unidades' | 'Grammar Bank' | 'Gramática básica' | 'Conectores' | 'Vocabulario' | 'Viaje a Londres' | 'Situaciones' | 'Mis temas';
  rules: string[];
}
