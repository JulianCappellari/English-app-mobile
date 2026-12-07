import { correct, expandContractions, hasNegation, tokenize, type Issue } from '../correct';
import type { Exercise } from '../types';
import { hash, type Finding } from './model';

const TERMS = {
  negation: { title: 'Entender la negación', category: 'meaning' },
  quantity: { title: 'Entender cantidades y horarios', category: 'quantifiers' },
  modality: { title: 'Distinguir obligación, posibilidad y permiso', category: 'modals' },
  tense: { title: 'Entender cuándo ocurre la acción', category: 'tenses' },
} as const;
type Cue = keyof typeof TERMS;
const MODALS = /\b(?:must|should|may|might|can|could|have to|has to|need to)\b/i;
const SPANISH_MODALS = /\b(?:pued[eo]|pueden|puedas|podés|puedes|debo|debés|debes|debe|deben|podría|debería|quizás|tal vez)\b/i;
const TIMING = /\b(?:yesterday|today|tomorrow|last|ago|every|already|next|since|yet)\b/i;

export function matchesComprehension(key: string, english: string): boolean {
  switch (key) {
    case 'understand:negation': return hasNegation(english, 'en');
    case 'understand:quantity': return tokenize(english, 'en').some((word) => /^\d+$/.test(word));
    case 'understand:modality': return MODALS.test(expandContractions(english)[0]);
    case 'understand:tense': return TIMING.test(english);
    default: return false;
  }
}

function cueFor(english: string, issues: Issue[]): Cue | undefined {
  const changed = issues.flatMap(({ type, got, expected }) => type === 'tilde' || type === 'typo' ? [] : [got ?? '', expected ?? '']);
  if (hasNegation(english, 'en') && changed.some((word) => hasNegation(word, 'es'))) return 'negation';
  if (matchesComprehension('understand:quantity', english) && changed.some((word) => /^\d+$/.test(word))) return 'quantity';
  if (matchesComprehension('understand:modality', english) && SPANISH_MODALS.test(changed.join(' '))) return 'modality';
  if (TIMING.test(english) && issues.some((issue) => issue.type === 'form')) return 'tense';
  return undefined;
}

export function comprehensionFindings(exercise: Exercise, answer: string, references: string[]): Finding[] {
  if (!answer.trim() || !references.length) return [];
  const grade = correct(answer, references, 'es');
  if (grade.verdict === 'perfect' || grade.verdict === 'good') return [];
  const english = exercise.en[0];
  const cue = cueFor(english, grade.issues);
  // Las diferencias de fraseo se guardan como dudosas para que el alumno pueda validarlas.
  if (!cue && grade.score < 0.45) return [];
  const { title, category } = cue ? TERMS[cue] : { title: 'Comprensión de «' + english.slice(0, 165) + '»', category: 'meaning' as const };
  return [{
    key: cue ? 'understand:' + cue : 'understand:phrase:' + hash(english),
    type: 'grammar', title, category, nature: cue ? 'confirmed' : 'pending',
    occurrence: {
      kind: 'error', origin: 'ex:' + exercise.id, sentence: english.slice(0, 1500), fragment: answer.slice(0, 1500),
      correction: grade.best.slice(0, 1500), confidence: cue ? 'medium' : 'low',
      pair: bilingualPair(english, grade.best),
    },
  }];
}

export function bilingualPair(en: string, es: string): { en: string; es: string } | undefined {
  return en.trim() && es.trim() && en.length <= 600 && es.length <= 600 ? { en, es } : undefined;
}
