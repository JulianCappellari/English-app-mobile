import { useRef, useState } from 'react';
import { FavHead } from './Fav';
import type { Concept } from '../content/lab-concepts';
import { checkProduction, type ProductionCheck } from '../domain/production';
import { explainError, reviewSentence, type SentenceReview } from '../services/ai';
import { recordConcept } from '../services/progress';
import { loadAi } from '../services/storage';
import { useStore } from './store';

/** Una frase tuya usando la estructura del día. Sin IA solo se revisa la estructura y los errores típicos. */
export function OwnSentence({ concept, onDone }: { concept: Concept; onDone: () => void }) {
  const { update } = useStore();
  const [config] = useState(loadAi);
  const [text, setText] = useState('');
  const [check, setCheck] = useState<ProductionCheck | null>(null);
  const [review, setReview] = useState<SentenceReview | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const recorded = useRef(false);

  function record(right: boolean) {
    if (recorded.current) return;
    recorded.current = true;
    const at = Date.now();
    void update((latest) => recordConcept(latest, concept.id, right, at));
  }

  async function askAi() {
    setBusy(true);
    setError('');
    try {
      const result = await reviewSentence(config, concept.title + ': ' + concept.rule, text.trim());
      setReview(result);
      record(result.correct);
    } catch (failure) {
      setError(explainError(failure));
    } finally {
      setBusy(false);
    }
  }

  return <section className="card">
    <h2>Ahora te toca a vos</h2>
    <p>Escribí una frase propia sobre tu vida usando <b>{concept.title}</b>.</p>
    <p className="muted small">{concept.rule}</p>
    <form onSubmit={(event) => {
      event.preventDefault();
      if (!text.trim()) return;
      const result = checkProduction(text, concept);
      setCheck(result);
      setReview(null);
      if (result.problems.length) record(false);
    }}>
      <label className="sr-only" htmlFor="own">Tu frase en inglés</label>
      <textarea id="own" className="paper" rows={3} lang="en" value={text} maxLength={600} autoCorrect="off" spellCheck={false}
        placeholder="Escribí en inglés…" onChange={(event) => { setText(event.target.value); setCheck(null); setReview(null); }} />
      {!check && <button type="submit" className="primary" disabled={!text.trim()}>Revisar</button>}
    </form>
    {check && <div aria-live="polite">
      <ul className="notes">
        <li>{check.used ? '✓ Aparece la estructura.' : '✗ No encuentro la estructura en tu frase.'}</li>
        {!check.long && <li>✗ Probá una frase un poco más completa.</li>}
        {check.problems.map((problem) => <li key={problem.id}>✗ {problem.explain} ({problem.right})</li>)}
      </ul>
      <FavHead en={review && !review.correct ? review.corrected : text} note={concept.title} from="Mis frases"><p className="small">Guardar mi frase</p></FavHead>
      <p className="muted small">Revisé la estructura y los errores típicos: eso no garantiza que toda la frase esté bien.{!config.key && ' Con la IA (en Ajustes) tenés una corrección completa.'}</p>
      {config.key && !review && <button type="button" className="secondary" disabled={busy} onClick={() => void askAi()}>
        {busy ? 'Consultando…' : 'Corrección completa (envía la frase a Claude)'}
      </button>}
    </div>}
    {review && <div aria-live="polite">
      <p><b>{review.correct ? 'Está bien.' : 'Se puede mejorar:'}</b> {!review.correct && <span lang="en">{review.corrected}</span>}</p>
      {!!review.explanation.length && <ul className="notes">{review.explanation.map((line, i) => <li key={i}>{line}</li>)}</ul>}
    </div>}
    {error && <p className="banner" role="alert">{error}</p>}
    <button type="button" className={check ? 'primary' : 'secondary'} onClick={onDone}>{check ? 'Seguir' : 'Saltear'}</button>
  </section>;
}
