import { useState } from 'react';
import { FavHead } from './Fav';
import { catalogWords } from '../domain/catalog';
import { contrastSession } from '../domain/contrast';
import { personalContrasts } from '../domain/personal-contrasts';
import { seeded } from '../domain/rng';
import { recordContrast } from '../services/progress';
import { Icon } from './icons';
import { useStore } from './store';

export function Contrasts({ onExit }: { onExit: () => void }) {
  const { state, update } = useStore();
  const newTurns = () => contrastSession(state.contrasts, Date.now(), seeded(Date.now()), 10,
    personalContrasts(state.confused, catalogWords(state.bank)));
  const [turns, setTurns] = useState(newTurns);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const turn = turns[index];

  if (!turn) return (
    <main className="screen">
      <header className="title"><h1>Contrastes</h1></header>
      <p className="card" role="status">{right} de {turns.length} bien.</p>
      <button type="button" className="primary" onClick={() => { setTurns(newTurns()); setIndex(0); setRight(0); }}>Otra tanda</button>
      <button type="button" className="secondary" onClick={onExit}>Volver</button>
    </main>
  );

  const { contrast, item } = turn;
  function choose(option: number) {
    if (chosen !== null) return;
    setChosen(option);
    const ok = option === item.answer;
    if (ok) setRight((value) => value + 1);
    const at = Date.now();
    void update((latest) => recordContrast(latest, contrast.id, ok, at));
  }

  return (
    <main className="screen">
      <header className="bar">
        <button type="button" className="icon" onClick={onExit} aria-label="Salir de contrastes"><Icon name="close" /></button>
        <span className="topic">Contrastes</span>
        <span className="count">{index + 1}/{turns.length}</span>
      </header>
      <section className="card prompt">
        <FavHead en={item.text.includes('___') ? item.text.replace('___', contrast.options[item.answer]) : `${item.text} → ${contrast.options[item.answer]}`} note={item.why} from="Contrastes">
          <p className="muted small">¿Cuál va?</p>
        </FavHead>
        <h1 lang={item.text.startsWith('«') ? 'es' : 'en'}>{item.text}</h1>
      </section>
      <div className="row" role="group" aria-label="Opciones">
        {contrast.options.map((option, i) => (
          <button key={option} type="button" lang="en" className={chosen !== null && i === item.answer ? 'primary' : 'secondary'}
            aria-pressed={chosen === i} disabled={chosen !== null} onClick={() => choose(i)}>{option}</button>
        ))}
      </div>
      {chosen !== null && (
        <div className="feedback" aria-live="polite">
          <section className="card">
            <h2 className={'verdict ' + (chosen === item.answer ? 'perfect' : 'wrong')}>{chosen === item.answer ? '¡Bien!' : `Era «${contrast.options[item.answer]}»`}</h2>
            <p>{item.why}</p>
          </section>
          <button type="button" className="primary" onClick={() => { setIndex(index + 1); setChosen(null); }}>Siguiente</button>
        </div>
      )}
    </main>
  );
}
