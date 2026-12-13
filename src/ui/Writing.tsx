import { useState } from 'react';
import { FavHead } from './Fav';
import { WRITING_TASKS } from '../content/writing-tasks';
import { checkWriting, MAX_LENGTH, MIN_LENGTH } from '../domain/writing';
import { CRITERIA, explainError, reviewEssay, type EssayReview } from '../services/ai';
import { loadAi } from '../services/storage';
import { useBack } from './back';
import { Icon } from './icons';

const CRITERIA_LABELS = { content: 'Contenido', communication: 'Logro comunicativo', organisation: 'Organización', language: 'Lenguaje' };

export function Writing({ onExit }: { onExit: () => void }) {
  const [open, setOpen] = useState<string | null>(null);
  useBack(!!open, () => setOpen(null));
  const task = WRITING_TASKS.find((entry) => entry.id === open);
  return <main className="screen">
    <header className="bar">
      <button type="button" className="icon" onClick={task ? () => setOpen(null) : onExit} aria-label="Volver"><Icon name="close" /></button>
      <h1 tabIndex={-1}>{task?.title ?? 'Redacción'}</h1>
    </header>
    {task ? <Draft key={task.id} id={task.id} /> : <section className="card">
      <p className="muted small">Textos de {MIN_LENGTH} a {MAX_LENGTH} palabras, como en el examen B2.</p>
      {WRITING_TASKS.map((entry) => <button key={entry.id} type="button" className="row-link" onClick={() => { setOpen(entry.id); window.scrollTo(0, 0); }}>
        <span>{entry.title}</span><Icon name="chevron" size={18} />
      </button>)}
    </section>}
  </main>;
}

/** El borrador queda en la pestaña para no perderlo si se cambia de pantalla. */
const draftKey = (id: string) => 'cuaderno.draft.' + id;
const readDraft = (id: string) => { try { return sessionStorage.getItem(draftKey(id)) ?? ''; } catch { return ''; } };

function Draft({ id }: { id: string }) {
  const task = WRITING_TASKS.find((entry) => entry.id === id)!;
  const [config] = useState(loadAi);
  const [text, setText] = useState(() => readDraft(id));
  const [checked, setChecked] = useState(false);
  const [review, setReview] = useState<EssayReview | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const result = checkWriting(text, task);

  async function askAi() {
    setBusy(true);
    setError('');
    try {
      setReview(await reviewEssay(config, task.prompt + ' ' + task.points.map((p) => p.label).join('; '), text.trim()));
    } catch (failure) {
      setError(explainError(failure));
    } finally {
      setBusy(false);
    }
  }

  return <>
    <section className="card">
      <FavHead en={task.prompt} from="Redacción" named><p lang="en"><b>{task.prompt}</b></p></FavHead>
      <ul className="notes">{task.points.map((point) => <li key={point.label}>{point.label}</li>)}</ul>
    </section>
    <label className="sr-only" htmlFor="draft">Tu texto en inglés</label>
    <textarea id="draft" className="paper" rows={10} lang="en" value={text} maxLength={1500} autoCorrect="off" spellCheck={false}
      placeholder="Escribí en inglés…" onChange={(event) => {
        setText(event.target.value);
        setChecked(false);
        setReview(null);
        try { sessionStorage.setItem(draftKey(id), event.target.value); } catch { /* sin espacio, no se guarda */ }
      }} />
    <p className="muted small">{result.words} {result.words === 1 ? 'palabra' : 'palabras'} (entre {MIN_LENGTH} y {MAX_LENGTH})</p>
    {!checked && <button type="button" className="primary" disabled={!text.trim()} onClick={() => setChecked(true)}>Revisar</button>}
    {checked && <section className="card" aria-live="polite">
      <h2>Revisión rápida</h2>
      <ul className="notes">
        <li>{result.words < MIN_LENGTH ? '✗ Quedó corto.' : result.words > MAX_LENGTH ? '✗ Te pasaste de largo.' : '✓ El largo está bien.'}</li>
        {result.points.map((point) => <li key={point.label}>{point.done ? '✓' : '✗'} {point.label}</li>)}
        <li>{result.connectors.length >= 3 ? '✓' : '✗'} Conectores: {result.connectors.join(', ') || 'ninguno'}</li>
      </ul>
      {!!result.problems.length && <>
        <h3>Errores típicos</h3>
        {result.problems.map((problem) => <div key={problem.sentence} className="why">
          <p lang="en"><b>{problem.sentence}</b></p>
          <ul className="notes">{problem.diagnoses.map((d) => <li key={d.id}>{d.explain} <span lang="en">({d.right})</span></li>)}</ul>
        </div>)}
      </>}
      <p className="muted small">Se revisa con reglas: no detecta todos los errores ni juzga las ideas.</p>
      {config.key ? !review && <button type="button" className="secondary" disabled={busy} onClick={() => void askAi()}>
        {busy ? 'Corrigiendo…' : 'Corrección completa (envía el texto a Claude)'}
      </button> : <p className="muted small">Con la IA (en Ajustes) se corrige como en el examen, con puntaje por criterio.</p>}
    </section>}
    {review && <section className="card" aria-live="polite">
      <h2>Corrección de Claude</h2>
      <p className="muted small">Puntaje orientativo, no es una nota oficial.</p>
      <ul className="notes">{CRITERIA.map((key) => <li key={key}>{CRITERIA_LABELS[key]}: <b>{review.scores[key]}/5</b></li>)}</ul>
      <h3>Lo que hiciste bien</h3>
      <ul className="notes">{review.strengths.map((line, i) => <li key={i}>{line}</li>)}</ul>
      <h3>Para mejorar</h3>
      <ul className="notes">{review.improvements.map((line, i) => <li key={i}>{line}</li>)}</ul>
      <h3>Versión corregida</h3>
      <p lang="en">{review.corrected}</p>
    </section>}
    {error && <p className="banner" role="alert">{error}</p>}
  </>;
}
