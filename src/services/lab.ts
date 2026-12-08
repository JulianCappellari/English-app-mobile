// Une la práctica de siempre con «Mis dificultades».
import { conceptById } from '../content/lab-concepts';
import { meanings } from '../content/words';
import { analyzeAnswer, consultedFindings } from '../domain/lab/analyze';
import { bilingualPair, comprehensionFindings, matchesComprehension } from '../domain/lab/comprehension';
import { expandContractions } from '../domain/correct';
import { addFindings, hash, isDue, normalizeKey, recordReview, vocabKey, type Finding, type Lab } from '../domain/lab/model';
import { knownMeaning } from '../domain/lab/tasks';
import type { Direction, Exercise } from '../domain/types';

export interface PracticeEvent {
  exercise: Exercise;
  direction: Direction;
  /** Cada respuesta escrita en este turno, con sus referencias. */
  answers: { text: string; references: string[] }[];
  marks: string[];
  /** Acierto a la primera y sin ayudas. */
  clean: boolean;
}

/** Lo que este turno deja para repasar. Es puro: la pantalla lo usa para mostrar lo guardado. */
export function practiceFindings({ exercise, direction, answers, marks }: PracticeEvent): Finding[] {
  const source = {
    origin: 'ex:' + exercise.id, sentence: direction === 'es-en' ? exercise.es[0] : exercise.en[0],
    pair: bilingualPair(exercise.en[0], exercise.es[0]),
  };
  // Sólo lo escrito en inglés permite detectar errores de inglés.
  const analyses = direction === 'es-en' ? answers.map((answer) => analyzeAnswer(answer.text, answer.references, source)) : [];
  const found = [
    ...consultedFindings(marks, source, analyses.flatMap((analysis) => analysis.fixes)),
    ...analyses.flatMap((analysis) => analysis.findings),
    ...(direction === 'en-es' ? answers.flatMap((answer) => comprehensionFindings(exercise, answer.text, answer.references)) : []),
  ];
  const seen = new Set<string>();
  return found.filter((finding) => {
    const key = finding.key + '|' + finding.occurrence.kind;
    return !seen.has(key) && !!seen.add(key);
  });
}

export function recordPractice(lab: Lab, event: PracticeEvent, stamp: string, now: number): Lab {
  let next = addFindings(lab, practiceFindings(event), stamp, now);
  if (!event.clean) return next;
  // Usar bien una estructura pendiente dentro de la práctica común también es un repaso.
  for (const item of lab.items) {
    const answer = event.answers.at(-1)?.text ?? '';
    if (!answer || !isDue(item, now)) continue;
    const match = conceptById(item.conceptId)?.match;
    const isTarget = event.direction === 'en-es'
      ? matchesComprehension(item.key, event.exercise.en[0])
      : match && expandContractions(answer).some((reading) => match.test(reading));
    if (!isTarget) continue;
    next = recordReview(next, item.id, {
      id: `${stamp}:${item.id}`, activity: 'sentence', context: hash(event.direction === 'en-es' ? event.exercise.en[0] : event.exercise.es[0]),
      answer, outcome: 'right', help: false, ms: 0,
    }, now);
  }
  return next;
}

/** Acertar en «Palabras» una que estaba en tus dificultades también cuenta como repaso de esa dificultad. */
export function creditWord(lab: Lab, word: { en: string; es: string }, answer: string, stamp: string, now: number): Lab {
  const key = vocabKey(word.en);
  if (vocabKey(answer) !== key) return lab;
  const item = lab.items.find((entry) => entry.key === key);
  if (!item || !isDue(item, now)) return lab;
  const gloss = item.meaning.trim() || knownMeaning(item.title);
  if (!gloss) return lab;
  const validGlosses = new Set(meanings(word.es).map(normalizeKey));
  const sharesMeaning = meanings(gloss).flatMap((meaning) => meaning.split(/\s*[/;]\s*/)).map(normalizeKey).some((meaning) => validGlosses.has(meaning));
  if (!sharesMeaning) return lab;
  return recordReview(lab, item.id, {
    id: `${stamp}:${item.id}`, activity: 'recall', context: 'recall', answer, outcome: 'right', help: false, ms: 0,
  }, now);
}
