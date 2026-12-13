import { useState } from 'react';
import { FavHead } from './Fav';
import { PASSAGES, type Passage } from '../content/reading';
import { shuffled } from '../domain/exam';
import { seeded } from '../domain/rng';
import { useBack } from './back';
import { Icon } from './icons';
import { Listen } from './parts';

/** Comprensión lectora o auditiva. Es práctica: no cambia el dominio de ningún tema. */
export function Reading({ onExit }: { onExit: () => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  useBack(!!open, () => setOpen(null));
  const passage = PASSAGES.find((entry) => entry.id === open);
  return <main className="screen">
    <header className="bar">
      <button type="button" className="icon" onClick={passage ? () => setOpen(null) : onExit} aria-label="Volver"><Icon name="close" /></button>
      <h1 tabIndex={-1}>{passage ? (listening ? 'Escuchá' : passage.title) : 'Comprensión'}</h1>
    </header>
    {passage ? <Quiz key={passage.id + listening} passage={passage} listening={listening} /> : <>
      <div className="segmented" role="group" aria-label="Modo">
        <button type="button" aria-pressed={!listening} onClick={() => setListening(false)}>Leer</button>
        <button type="button" aria-pressed={listening} onClick={() => setListening(true)}>Escuchar</button>
      </div>
      <section className="card">
        {PASSAGES.map((entry) => <button key={entry.id} type="button" className="row-link" onClick={() => { setOpen(entry.id); window.scrollTo(0, 0); }}>
          <span>{entry.title}</span><span className="aside">{entry.level}</span>
        </button>)}
      </section>
    </>}
  </main>;
}

function Quiz({ passage, listening }: { passage: Passage; listening: boolean }) {
  const [seed] = useState(() => Date.now() % 2 ** 31);
  const [options] = useState(() => { const rng = seeded(seed); return passage.questions.map((question) => shuffled(question.options, rng)); });
  const [chosen, setChosen] = useState<Record<number, string>>({});
  const done = Object.keys(chosen).length === passage.questions.length;
  const right = passage.questions.filter((question, i) => chosen[i] === question.options[0]).length;
  return <>
    {listening && !done
      ? <section className="card"><p>Escuchá y respondé sin ver el texto.</p><Listen text={passage.text} hideTranscript /></section>
      : <section className="card"><FavHead en={passage.text} from="Comprensión"><p className="muted small">Texto</p></FavHead><p lang="en" className="model">{passage.text}</p></section>}
    {passage.questions.map((question, i) => <section key={question.q} className="card">
      <FavHead en={question.q} note={`${question.options[0]}. ${question.why}`} from="Comprensión" named><h2 lang="en">{question.q}</h2></FavHead>
      <div className="stack">
        {options[i].map((option) => {
          const picked = chosen[i] === option;
          const correct = option === question.options[0];
          return <button key={option} type="button" lang="en" className="secondary" aria-pressed={picked} disabled={i in chosen}
            onClick={() => setChosen({ ...chosen, [i]: option })}>
            {i in chosen && (correct ? '✓ ' : picked ? '✗ ' : '')}{option}
          </button>;
        })}
      </div>
      {i in chosen && <p className="muted small" role="status">{question.why}</p>}
    </section>)}
    {done && <p className="card" role="status"><b>{right} de {passage.questions.length} bien.</b></p>}
  </>;
}
