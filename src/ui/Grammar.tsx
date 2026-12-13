import { useState } from 'react';
import { FavHead } from './Fav';
import { conceptById, CONCEPTS, type Concept } from '../content/lab-concepts';
import { MAL_RULES } from '../content/mal-rules';
import { correct, type Correction } from '../domain/correct';
import { CATEGORIES } from '../domain/lab/model';
import { parsePractice } from '../domain/lab/tasks';
import { retention } from '../domain/scheduler';
import { recordConcept } from '../services/progress';
import { useBack } from './back';
import { Why } from './Help';
import { Icon } from './icons';
import { OwnSentence } from './Produce';
import { RedPen } from './parts';
import { useStore } from './store';

/** La ficha: regla, por qué, cómo pensarlo, ejemplos y el error típico. */
export function ConceptSheet({ concept }: { concept: Concept }) {
  const mistakes = MAL_RULES.filter((rule) => rule.concept === concept.id).slice(0, 3);
  return <>
    <section className="card">
      <p className="rule"><b>{concept.rule}</b></p>
      <p>{concept.why}</p>
      <p className="muted"><b>Cómo pensarlo:</b> {concept.think}</p>
      <ul className="notes">{concept.examples.map(([en, spanish]) => <li key={en}><FavHead en={en} es={spanish} from="Gramática" named><b lang="en">{en}</b><br /><span className="muted">{spanish}</span></FavHead></li>)}</ul>
    </section>
    {!!mistakes.length && <section className="card why">
      <h2>Errores típicos</h2>
      {mistakes.map((rule) => <FavHead key={rule.id} en={rule.right} from="Gramática" named><p className="contrast-pair"><span className="bad" lang="en">✗ {rule.wrong}</span><span className="good" lang="en">✓ {rule.right}</span></p></FavHead>)}
    </section>}
  </>;
}

/** Traducciones de la ficha, una por vez. Cada respuesta mide esta estructura. */
export function ConceptPractice({ concept, count = 3, onDone }: { concept: Concept; count?: number; onDone: () => void }) {
  const { state, update } = useStore();
  const lines = parsePractice(concept.practice);
  // Empieza donde quedaste: cada respuesta guardada avanza la ventana.
  const [from] = useState(() => (state.structures[concept.id]?.seen ?? 0) % Math.max(1, lines.length));
  const [step, setStep] = useState(0);
  const [text, setText] = useState('');
  const [result, setResult] = useState<Correction | null>(null);
  const line = lines[(from + step) % lines.length];
  const total = Math.min(count, lines.length);

  function check() {
    if (!text.trim() || result) return;
    const correction = correct(text, line.accepted, 'en');
    setResult(correction);
    const at = Date.now();
    void update((latest) => recordConcept(latest, concept.id, correction.verdict === 'perfect' || correction.verdict === 'good', at));
  }

  return <section className="card">
    <FavHead en={line.accepted[0]} es={line.prompt} from="Gramática"><p className="muted small">{step + 1} de {total}. Decí en inglés:</p></FavHead>
    <h2>{line.prompt}</h2>
    <form onSubmit={(event) => { event.preventDefault(); check(); }}>
      <label className="sr-only" htmlFor="concept">Tu traducción</label>
      <textarea id="concept" className="paper" rows={3} lang="en" value={text} readOnly={!!result} maxLength={500} autoCorrect="off"
        spellCheck={false} autoComplete="off" placeholder="Escribí en inglés…" onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); check(); } }} />
      {!result && <button type="submit" className="primary" disabled={!text.trim()}>Corregir</button>}
    </form>
    {result && <div aria-live="polite">
      <RedPen correction={result} />
      <p>Respuesta modelo: <b lang="en">{line.accepted[0]}</b></p>
      <Why correction={result} />
      <button type="button" className="primary" onClick={() => {
        if (step + 1 >= total) return onDone();
        setStep(step + 1);
        setText('');
        setResult(null);
      }}>{step + 1 >= total ? 'Listo' : 'Siguiente'}</button>
    </div>}
  </section>;
}

const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export function Grammar({ onExit, initial }: { onExit: () => void; initial?: string }) {
  const { state } = useStore();
  const [now] = useState(Date.now);
  const [open, setOpen] = useState(initial);
  const [doing, setDoing] = useState<'practice' | 'own' | null>(null);
  const [query, setQuery] = useState('');
  useBack(!!open && open !== initial, () => { setOpen(undefined); setDoing(null); });
  const concept = conceptById(open);
  const found = CONCEPTS.filter((c) => fold(`${c.title} ${c.rule} ${CATEGORIES[c.category]}`).includes(fold(query)));

  if (concept) {
    return <main className="screen">
      <header className="bar">
        <button type="button" className="icon" onClick={() => open === initial ? onExit() : (setOpen(undefined), setDoing(null))} aria-label="Volver"><Icon name="close" /></button>
        <h1 tabIndex={-1}>{concept.title}</h1>
      </header>
      {doing === 'practice' ? <ConceptPractice concept={concept} count={5} onDone={() => setDoing(null)} />
        : doing === 'own' ? <OwnSentence concept={concept} onDone={() => setDoing(null)} />
          : <>
            <ConceptSheet concept={concept} />
            <button type="button" className="primary" onClick={() => setDoing('practice')}>Practicar esto</button>
            <button type="button" className="secondary" onClick={() => setDoing('own')}>Escribir mi propia frase</button>
          </>}
    </main>;
  }

  const categories = [...new Set(found.map((c) => c.category))];
  return <main className="screen">
    <header className="bar">
      <button type="button" className="icon" onClick={onExit} aria-label="Volver"><Icon name="close" /></button>
      <h1 tabIndex={-1}>Gramática</h1>
    </header>
    <label className="search">
      <Icon name="search" size={20} />
      <span className="sr-only">Buscar en la gramática</span>
      <input type="search" value={query} placeholder="Buscar: since, pasiva, artículos…" onChange={(event) => setQuery(event.target.value)} />
    </label>
    {!found.length && <p className="card" role="status">Nada coincide. Probá con otra palabra.</p>}
    {categories.map((category) => <section key={category} className="card">
      <h2>{CATEGORIES[category]}</h2>
      {found.filter((c) => c.category === category).map((c) => {
        const skill = state.structures[c.id];
        return <button key={c.id} type="button" className="row-link" onClick={() => { setOpen(c.id); window.scrollTo(0, 0); }}>
          <span>{c.title}</span>
          <span className="aside">{skill && skill.seen >= 3 ? `${Math.round(retention(skill, now) * 100)} %` : ''}</span>
        </button>;
      })}
    </section>)}
  </main>;
}
