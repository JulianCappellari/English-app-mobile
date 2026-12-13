import { useState } from 'react';
import { FavHead } from './Fav';
import { PLACEMENT_ITEMS } from '../content/placement-items';
import { correct } from '../domain/correct';
import { estimate, finished, levelLabel, nextItem, type Answered } from '../domain/placement';
import { seeded } from '../domain/rng';
import { shuffled } from '../domain/exam';
import { useStore } from './store';
import { Icon } from './icons';

/** Prueba de nivel: se adapta a cada respuesta y termina cuando ya sabe lo suficiente. */
export function Placement({ onExit, onDone }: { onExit: () => void; onDone?: () => void }) {
  const { update } = useStore();
  const [rng] = useState(() => seeded(Date.now() % 2 ** 31));
  const [answers, setAnswers] = useState<Answered[]>([]);
  const [item, setItem] = useState(() => nextItem([], PLACEMENT_ITEMS, rng)!);
  const [options, setOptions] = useState(() => item.options && shuffled(item.options, rng));
  const [text, setText] = useState('');
  const done = finished(answers, PLACEMENT_ITEMS);
  const result = done ? estimate(answers) : null;

  function answer(value: string) {
    const right = item.options ? value === item.answers[0]
      : ['perfect', 'good'].includes(correct(value, item.answers, 'en').verdict);
    const next = [...answers, { item, right }];
    setAnswers(next);
    setText('');
    if (finished(next, PLACEMENT_ITEMS)) {
      const at = Date.now();
      void update(() => ({ placement: { ...estimate(next), at } }));
      return;
    }
    const following = nextItem(next, PLACEMENT_ITEMS, rng)!;
    setItem(following);
    setOptions(following.options && shuffled(following.options, rng));
    window.scrollTo(0, 0);
  }

  return <main className="screen">
    <header className="bar">
      <button type="button" className="icon" onClick={onExit} aria-label="Salir de la prueba"><Icon name="close" /></button>
      <h1 tabIndex={-1}>Prueba de nivel</h1>
      {!done && <span className="count">{answers.length + 1}</span>}
    </header>
    {result ? <>
      <section className="card" role="status">
        <p className="muted small">Tu nivel estimado</p>
        <h2 className="level">{levelLabel(result)}</h2>
        <p>Acertaste {answers.filter((entry) => entry.right).length} de {answers.length}.</p>
        <p className="muted small">Es una estimación hecha con preguntas propias de la app: no es una certificación. Podés repetirla en unas semanas para ver cómo vas.</p>
      </section>
      <button type="button" className="primary" onClick={onDone ?? onExit}>Listo</button>
    </> : <section className="card">
      <FavHead en={item.options ? item.prompt.replace('___', item.answers[0]) : item.answers[0]} es={item.options ? '' : item.prompt} from="Prueba de nivel">
        <p className="muted small">{item.options ? 'Completá la oración.' : 'Decí en inglés:'}</p>
      </FavHead>
      <h2 lang={item.options ? 'en' : 'es'}>{item.prompt}</h2>
      {options ? <div className="stack">
        {options.map((option) => <button key={option} type="button" className="secondary" lang="en" onClick={() => answer(option)}>{option}</button>)}
      </div> : <form onSubmit={(event) => { event.preventDefault(); if (text.trim()) answer(text); }}>
        <label className="sr-only" htmlFor="placement">Tu traducción</label>
        <textarea id="placement" className="paper" rows={2} lang="en" value={text} maxLength={300} autoCorrect="off" spellCheck={false}
          autoComplete="off" onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); if (text.trim()) answer(text); } }} />
        <button type="submit" className="primary" disabled={!text.trim()}>Responder</button>
      </form>}
      <button type="button" onClick={() => answer('')}>No lo sé</button>
    </section>}
  </main>;
}
