import { matchingCorrection, type BilingualExample, type LearningNotes } from '../domain/personal-bank';
import type { Direction } from '../domain/types';

export function BilingualExamples({ examples }: { examples: BilingualExample[] }) {
  return examples.map(({ en, es }, index) => <div className="example" key={index}>
    <p lang="en">{en}</p>
    <p className="muted">{es}</p>
  </div>);
}

export function BankNotes({ notes, direction, answer }: { notes: LearningNotes; direction: Direction; answer?: string }) {
  const correction = answer ? matchingCorrection(notes, direction, answer) : undefined;
  if (!correction && !notes.usage && !notes.examples.length) return null;
  return <section className="card bank-notes">
    {correction && <div>
      <h3>Sobre tu respuesta</h3>
      <p><s lang={direction === 'en-es' ? 'es' : 'en'}>{correction.wrong}</s> → <b lang={direction === 'en-es' ? 'es' : 'en'}>{correction.correct}</b></p>
      <p>{correction.explanation}</p>
    </div>}
    {notes.usage && <div><h3>Cuándo se usa</h3><p>{notes.usage}</p></div>}
    {!!notes.examples.length && <div><h3>Ejemplos</h3><BilingualExamples examples={notes.examples} /></div>}
  </section>;
}
