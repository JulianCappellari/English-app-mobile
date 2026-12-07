import { useState } from 'react';
import { conceptById, type Concept } from '../../content/lab-concepts';
import { manualFinding } from '../../domain/lab/analyze';
import { addFindings, editItem, KIND_LABELS, occurrenceId, removeOccurrence, type Finding } from '../../domain/lab/model';
import { bilingualPair } from '../../domain/lab/comprehension';
import { needsMeaning } from '../../domain/lab/tasks';
import { newAttemptId } from '../../services/progress';
import { useStore } from '../store';

export type Marks = Record<number, string>;
const split = (text: string) => text.split(/\s+/).filter(Boolean);
const bare = (word: string) => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}']+$/gu, '');

/** Las palabras marcadas seguidas forman una sola expresión. Si el texto cambió, la marca se descarta. */
export function markedFragments(text: string, marks: Marks): string[] {
  const out: string[] = [];
  let run: string[] = [];
  split(text).forEach((word, i) => {
    if (marks[i] === word) run.push(word);
    else if (run.length) { out.push(bare(run.join(' '))); run = []; }
  });
  if (run.length) out.push(bare(run.join(' ')));
  return out.filter(Boolean);
}

/** Tocar palabras es más cómodo que seleccionar texto en el teléfono. */
export function Marker({ text, marks, onChange, label }: { text: string; marks: Marks; onChange: (marks: Marks) => void; label: string }) {
  return (
    <div className="marker" role="group" aria-label={label} lang="en">
      {split(text).map((word, i) => (
        <button key={i + word} type="button" aria-pressed={marks[i] === word} onClick={() => {
          const next = { ...marks };
          if (next[i] === word) delete next[i];
          else next[i] = word;
          onChange(next);
        }}>{word}</button>
      ))}
    </div>
  );
}

export function ConceptHelp({ concept, repeated }: { concept: Concept; repeated?: boolean }) {
  return (
    <div className="explain">
      <p className="rule">{concept.rule}</p>
      <h4>Por qué</h4>
      <p>{concept.why}</p>
      <h4>Cómo pensarlo</h4>
      <p>{repeated ? concept.other : concept.think}</p>
      <h4>Comparación</h4>
      <ul className="examples">{concept.examples.map(([en, es]) => <li key={en}><span lang="en">{en}</span><span className="muted small">{es}</span></li>)}</ul>
      {!repeated && <details><summary>Otra forma de verlo</summary><p>{concept.other}</p></details>}
    </div>
  );
}

/** «Qué se guardó para repasar», con salida para lo que la detección haya visto mal. */
export function SavedFindings({ findings, stamp }: { findings: Finding[]; stamp: string }) {
  const { state, update } = useStore();
  const saved = findings.flatMap((finding) => {
    const item = state.lab.items.find((entry) => entry.key === finding.key);
    const id = occurrenceId(stamp, finding);
    return item?.occurrences.some((occurrence) => occurrence.id === id) ? [{ finding, item, id }] : [];
  });
  if (!saved.length) return null;
  return (
    <section className="card">
      <h3>Qué se guardó para repasar</h3>
      <ul className="saved">
        {saved.map(({ finding, item, id }) => {
          const concept = conceptById(item.conceptId);
          return (
            <li key={id}>
              <p>
                <span className={'tag ' + finding.occurrence.kind}>{item.nature === 'pending' ? 'Para revisar' : KIND_LABELS[finding.occurrence.kind]}</span>{' '}
                <b>{item.title}</b>
              </p>
              <p className="muted small">«{finding.occurrence.fragment}»{finding.occurrence.kind === 'error' ? ` → ${finding.occurrence.correction}` : ''}</p>
              {concept && <details><summary>Explicación</summary><ConceptHelp concept={concept} repeated={item.occurrences.length >= 3} /></details>}
              {!item.meaning.trim() && needsMeaning(finding) && <MeaningField itemId={item.id} />}
              <button type="button" className="chip" onClick={() => void update((latest) => ({ lab: removeOccurrence(latest.lab, item.id, id) }))}>
                {finding.occurrence.kind === 'error' ? 'No era un error' : 'Quitar'}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function MeaningField({ itemId }: { itemId: string }) {
  const { update } = useStore();
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  return <form className="stack" onSubmit={(event) => {
    event.preventDefault();
    if (!value.trim() || busy) return;
    setBusy(true);
    setError(false);
    void update((latest) => ({ lab: editItem(latest.lab, itemId, { meaning: value.trim() }) }), true)
      .then((saved) => setError(!saved), () => setError(true)).finally(() => setBusy(false));
  }}>
    <label className="field">Significado para activar el repaso
      <input maxLength={400} value={value} onChange={(event) => setValue(event.target.value)} />
    </label>
    <button type="submit" className="chip" disabled={busy || !value.trim()}>Guardar significado</button>
    {error && <p role="alert" className="small">No se pudo guardar el significado.</p>}
  </form>;
}

export function AddDifficulty({ sentence, english, spanish, origin }: { sentence: string; english?: string; spanish?: string; origin: string }) {
  const { update } = useStore();
  const [marks, setMarks] = useState<Marks>({});
  const [expression, setExpression] = useState('');
  const [meaning, setMeaning] = useState('');
  const [done, setDone] = useState('');
  const picked = english ? markedFragments(english, marks).join(' … ') : '';
  const value = expression || picked;
  return (
    <details className="card">
      <summary>Agregar a mis dificultades</summary>
      <form className="stack" onSubmit={(event) => {
        event.preventDefault();
        if (!value.trim()) return;
        const finding = manualFinding(value, meaning, sentence, origin);
        finding.occurrence.pair = bilingualPair(english ?? '', spanish ?? '');
        if (needsMeaning(finding)) {
          setDone('Agregá el significado para poder repasar esta expresión.');
          return;
        }
        const stamp = 'manual:' + newAttemptId();
        void update((latest) => ({ lab: addFindings(latest.lab, [finding], stamp, Date.now()) }), true).then((ok) => {
          setDone(ok ? `«${value.trim()}» quedó en tu banco.` : 'No se pudo guardar.');
          if (ok) { setMarks({}); setExpression(''); setMeaning(''); }
        });
      }}>
        {english && <>
          <p className="muted small">Tocá las palabras o escribí la expresión.</p>
          <Marker text={english} marks={marks} onChange={(next) => { setMarks(next); setExpression(''); }} label="Elegir palabras" />
        </>}
        <label className="field">En inglés<input value={value} maxLength={200} lang="en" autoCapitalize="none" onChange={(e) => setExpression(e.target.value)} /></label>
        <label className="field">Qué significa en español<input value={meaning} maxLength={200} onChange={(e) => setMeaning(e.target.value)} /></label>
        <button type="submit" disabled={!value.trim()}>Guardar</button>
        {done && <p className="muted small" role="status">{done}</p>}
      </form>
    </details>
  );
}
