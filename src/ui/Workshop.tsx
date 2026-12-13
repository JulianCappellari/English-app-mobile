import { useState } from 'react';
import { FavHead } from './Fav';
import { correct } from '../domain/correct';
import { workshopTasks } from '../domain/workshop';
import { recordWorkshop } from '../services/progress';
import { Icon } from './icons';
import { useStore } from './store';

export function Workshop({ onExit }: { onExit: () => void }) {
  const { state, update } = useStore();
  const [tasks] = useState(() => workshopTasks(state.mistakes, state.workshop, Date.now()));
  const [index, setIndex] = useState(0);
  const [text, setText] = useState('');
  const [right, setRight] = useState<boolean | null>(null);
  const task = tasks[index];

  if (!task) return (
    <main className="screen">
      <header className="title"><h1>Taller de errores</h1></header>
      <p className="card" role="status">{tasks.length ? 'Tanda terminada.' : 'Por ahora no hay errores para trabajar.'}</p>
      <button type="button" className="primary" onClick={onExit}>Volver</button>
    </main>
  );

  const save = (ok: boolean) => {
    const at = Date.now();
    void update((latest) => recordWorkshop(latest, task.key, ok, at));
  };
  const next = () => {
    // Un fallo se registra al seguir, para que «La doy por buena» no cuente dos veces.
    if (right === false) save(false);
    setIndex(index + 1);
    setText('');
    setRight(null);
  };
  function check() {
    const answer = text.trim();
    if (!answer || right !== null || !task) return;
    const verdict = task.kind === 'cloze'
      ? correct(answer, [task.word], 'en').verdict
      : correct(answer, [task.best], task.lang).verdict;
    const ok = verdict === 'perfect' || (task.kind === 'fix' && verdict === 'good');
    setRight(ok);
    if (ok) save(true);
  }

  return (
    <main className="screen">
      <header className="bar">
        <button type="button" className="icon" onClick={onExit} aria-label="Salir del taller"><Icon name="close" /></button>
        <span className="topic">Taller de errores</span>
        <span className="count">{index + 1}/{tasks.length}</span>
      </header>
      <section className="card prompt">
        <FavHead en={task.lang === 'en' ? task.best : task.prompt} es={task.lang === 'en' ? task.prompt : task.best} from="Frases">
          <p className="muted small">{task.kind === 'cloze' ? 'Completá la palabra que te faltó.' : 'Esta frase la escribiste vos. Corregila.'}</p>
        </FavHead>
        <p>{task.prompt}</p>
        {task.kind === 'cloze'
          ? <h1 lang="en">{task.before}___{task.after}</h1>
          : <p className="wrote" lang={task.lang}>{task.wrote}</p>}
      </section>
      <form onSubmit={(event) => { event.preventDefault(); check(); }}>
        <label className="sr-only" htmlFor="fix">Tu respuesta</label>
        <input id="fix" className="paper" enterKeyHint="send" value={text} readOnly={right !== null} maxLength={1500} autoCapitalize="none" autoCorrect="off"
          spellCheck={false} autoComplete="off" lang={task.kind === 'cloze' ? 'en' : task.lang}
          placeholder={task.kind === 'cloze' ? 'La palabra…' : 'La frase corregida…'} onChange={(event) => setText(event.target.value)} />
        {right === null && <button type="submit" className="primary" disabled={!text.trim()}>Corregir</button>}
      </form>
      {right !== null && (
        <div className="feedback" aria-live="polite">
          <section className="card">
            <h2 className={'verdict ' + (right ? 'perfect' : 'wrong')}>{right ? '¡Bien!' : 'Todavía no'}</h2>
            <p className="model">{task.best}</p>
          </section>
          {!right && task.kind === 'fix' && <button type="button" className="secondary" onClick={() => { setRight(true); save(true); }}>La doy por buena</button>}
          <button type="button" className="primary" onClick={next}>Siguiente</button>
        </div>
      )}
    </main>
  );
}
