import { useEffect, useRef, useState } from 'react';
import { Fav, FavHead } from './Fav';
import { isRight, type Question } from '../domain/drill';
import type { WordCard } from '../domain/scheduler';
import { recordDrill, undoDrill } from '../services/labs';
import { Icon } from './icons';
import { Listen } from './parts';
import { useStore } from './store';

interface Turn { question: Question; retry?: boolean }
interface Result { question: Question; right: boolean }

/** Una tanda de preguntas de un laboratorio. Con `blind` se corrige recién al final. */
export function Drill({ title, from, questions, blind = false, lang, onClose }: {
  title: string; from: string; questions: Question[]; blind?: boolean; lang?: string; onClose: () => void;
}) {
  const { state, update } = useStore();
  const [turns, setTurns] = useState<Turn[]>(() => questions.map((question) => ({ question })));
  const [at, setAt] = useState(0);
  const [typed, setTyped] = useState('');
  const [given, setGiven] = useState<string | null>(null);
  const [helped, setHelped] = useState(false);
  const [hint, setHint] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const last = useRef<{ key: string; at: number; previous: WordCard | undefined } | null>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const turn = turns[at];
  const answered = given !== null;
  const right = answered && isRight(turn.question, given);

  useEffect(() => {
    if (answered) feedback.current?.focus();
  }, [answered]);

  function next() {
    setAt((position) => position + 1);
    setTyped('');
    setGiven(null);
    setHelped(false);
    setHint(false);
    window.scrollTo(0, 0);
  }

  function answer(value: string) {
    if (answered || !value.trim()) return;
    const { question, retry } = turn;
    const ok = isRight(question, value);
    // La repetición inmediata sirve para aprender, pero no cuenta como recordado.
    if (!retry) {
      const now = Date.now();
      last.current = { key: question.key, at: now, previous: state.labCards[question.key] };
      void update((latest) => recordDrill(latest, question.key, ok ? helped ? 'close' : 'right' : 'wrong', now, question.context));
      setResults((list) => [...list, { question, right: ok && !helped }]);
      if (!ok && !blind) setTurns((list) => [...list, { question, retry: true }]);
    }
    if (blind) next();
    else setGiven(value);
  }

  function alsoValid() {
    const entry = last.current;
    if (!entry) return;
    last.current = null;
    void update((latest) => undoDrill(latest, entry.key, entry.at, entry.previous));
    setResults((list) => list.slice(0, -1));
    setTurns((list) => list.slice(0, -1));
    next();
  }

  const header = <header className="bar">
    <button type="button" className="icon" onClick={onClose} aria-label="Salir"><Icon name="close" /></button>
    <span className="topic">{title}</span>
    {turn && <span className="count">{at + 1}/{turns.length}</span>}
  </header>;

  if (!turn) {
    const hits = results.filter((result) => result.right).length;
    const missed = results.filter((result) => !result.right);
    return <main className="screen">
      {header}
      <section className="card finish" role="status">
        {!!results.length && <span className="ring" aria-hidden="true">
          <svg viewBox="0 0 100 100">
            <circle className="track" cx="50" cy="50" r="42" />
            {hits > 0 && <circle className="done" cx="50" cy="50" r="42" strokeDasharray={2 * Math.PI * 42} strokeDashoffset={2 * Math.PI * 42 * (1 - hits / results.length)} />}
          </svg>
          <b>{Math.round(hits / results.length * 100)}<small>%</small></b>
        </span>}
        <h1>{results.length ? `${hits} de ${results.length} sin ayuda` : 'No hay nada para practicar'}</h1>
        <p className="muted">{!results.length ? 'Probá con otro filtro.' : !missed.length ? 'Impecable. Se guardó tu avance.'
          : hits >= results.length / 2 ? 'Buen trabajo. Lo que falló vuelve pronto para fijarlo.' : 'Así se aprende: lo que falló vuelve pronto.'}</p>
      </section>
      {missed.map(({ question }) => <section key={question.key} className="card">
        <div className="favrow">
          <div><p lang="en" className="model">{question.model ?? question.answer}</p></div>
          {question.keep && <Fav {...question.keep} from={from} />}
        </div>
        <p className="small">{question.explain}</p>
      </section>)}
      <button type="button" className="primary" onClick={onClose}>Listo</button>
    </main>;
  }

  const { question } = turn;
  return <main className="screen">
    {header}
    <section className="card">
      {turn.retry && <p className="muted small">Otra vez, para fijarla. No cuenta.</p>}
      {question.keep ? <FavHead {...question.keep} from={from}><p><b>{question.prompt}</b></p></FavHead> : <p><b>{question.prompt}</b></p>}
      {question.english && <p lang="en" className="natural">{question.english}</p>}
      {question.spanish && <p className={question.english ? 'muted' : 'natural'}>{question.spanish}</p>}
      {question.say && !answered && <Listen key={at} text={question.say} lang={lang} hideTranscript onSlow={() => setHelped(true)} />}
    </section>
    {question.options
      ? <div className={question.chips ? 'words' : 'stack'}>
        {question.options.map((option) => <button key={option} type="button" className="secondary" disabled={answered} lang={question.chips ? 'en' : undefined}
          aria-pressed={given === option} onClick={() => answer(option)}>
          {answered && (isRight(question, option) ? '✓ ' : given === option ? '✗ ' : '')}{option}
        </button>)}
      </div>
      : <form key={at} onSubmit={(event) => { event.preventDefault(); answer(typed); }}>
        <label className="sr-only" htmlFor="drill">Tu respuesta</label>
        <input id="drill" className="paper" enterKeyHint="send" value={typed} readOnly={answered} autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false}
          maxLength={200} lang="en" placeholder="Escribí en inglés…" onChange={(event) => setTyped(event.target.value)} />
        {!answered && <button type="submit" className="primary" disabled={!typed.trim()}>Responder</button>}
      </form>}
    {!answered && <div className="row">
      {question.hint && !blind && (hint ? <p className="muted small" role="status">{question.hint}</p>
        : <button type="button" className="chip" onClick={() => { setHint(true); setHelped(true); }}>Pista (cuenta como ayuda)</button>)}
      <button type="button" className="chip" onClick={() => answer('—')}>No sé</button>
    </div>}
    {answered && <div ref={feedback} tabIndex={-1} className="stack">
      <h2 className={`verdict ${right ? 'perfect' : 'wrong'}`}>{right ? helped ? 'Bien, con ayuda' : '¡Bien!' : 'A repasar'}</h2>
      <section className="card">
        {!right && <p>Era: <b lang={question.options ? undefined : 'en'}>{question.answer}</b></p>}
        {question.model && <p lang="en" className="model">{question.model}</p>}
        <p className="small">{question.explain}</p>
        <Listen text={question.model?.split(/ [—·] /)[0] ?? question.say ?? question.english ?? question.answer} lang={lang} />
      </section>
      <button type="button" className="primary" onClick={next}>Seguir</button>
      {!right && !question.options && !turn.retry && given !== '—' &&
        <button type="button" className="chip" onClick={alsoValid}>Mi respuesta también vale (sin nota)</button>}
    </div>}
  </main>;
}
