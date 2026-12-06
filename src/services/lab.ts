// Une la práctica de siempre con «Mis dificultades».
import { conceptById } from '../content/lab-concepts';
import { analyzeAnswer, consultedFindings } from '../domain/lab/analyze';
import { addFindings, hash, isDue, recordReview, type Finding, type Lab } from '../domain/lab/model';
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
  const source = { origin: 'ex:' + exercise.id, sentence: direction === 'es-en' ? exercise.es[0] : exercise.en[0] };
  // Sólo lo escrito en inglés permite detectar errores de inglés.
  const analyses = direction === 'es-en' ? answers.map((answer) => analyzeAnswer(answer.text, answer.references, source)) : [];
  const found = [
    ...consultedFindings(marks, source, analyses.flatMap((analysis) => analysis.fixes)),
    ...analyses.flatMap((analysis) => analysis.findings),
  ];
  const seen = new Set<string>();
  return found.filter((finding) => {
    const key = finding.key + '|' + finding.occurrence.kind;
    return !seen.has(key) && !!seen.add(key);
  });
}

export function recordPractice(lab: Lab, event: PracticeEvent, stamp: string, now: number): Lab {
  let next = addFindings(lab, practiceFindings(event), stamp, now);
  if (!event.clean || event.direction !== 'es-en') return next;
  // Usar bien una estructura pendiente dentro de la práctica común también es un repaso.
  for (const item of lab.items) {
    if (!isDue(item, now) || !conceptById(item.conceptId)?.match?.test(event.exercise.en[0])) continue;
    next = recordReview(next, item.id, {
      id: `${stamp}:${item.id}`, activity: 'sentence', context: hash(event.exercise.es[0]),
      answer: event.answers.at(-1)?.text ?? '', outcome: 'right', help: false, ms: 0,
    }, now);
  }
  return next;
}
