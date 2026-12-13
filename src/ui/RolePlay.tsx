import { useEffect, useRef, useState } from 'react';
import { FavHead } from './Fav';
import type { Situation } from '../content/situations';
import { explainError, MAX_ROLE_TURNS, rolePlay, rolePlayFeedback, type Fix, type Turn } from '../services/ai';
import { loadAi } from '../services/storage';
import { Icon } from './icons';
import { Speak } from './Speak';

/** Charla libre con la IA en una situación; las correcciones llegan al final para no cortar. */
export function RolePlay({ situation, onExit }: { situation: Situation; onExit: () => void }) {
  const [config] = useState(loadAi);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState('');
  const [fixes, setFixes] = useState<Fix[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const request = useRef<AbortController | null>(null);
  const role = situation.dialogues[0].other;
  const yours = turns.filter((turn) => turn.you).length;

  useEffect(() => () => request.current?.abort(), []);

  async function ask<T>(run: (signal: AbortSignal) => Promise<T>, apply: (value: T) => void) {
    request.current?.abort();
    const controller = request.current = new AbortController();
    setBusy(true);
    setError('');
    try {
      apply(await run(controller.signal));
    } catch (failure) {
      if (!controller.signal.aborted) setError(explainError(failure));
    } finally {
      if (request.current === controller) setBusy(false);
    }
  }
  const reply = (history: Turn[]) => ask((signal) => rolePlay(config, situation.goal, role, history, signal),
    (answer) => setTurns([...history, { you: false, text: answer }]));

  return <main className="screen">
    <header className="bar">
      <button type="button" className="icon" onClick={onExit} aria-label="Salir de la charla"><Icon name="close" /></button>
      <span className="topic" lang="en">{situation.title}</span>
      <span className="count">{yours}/{MAX_ROLE_TURNS}</span>
    </header>
    <p className="muted">{situation.goal}</p>
    {!turns.length && <section className="card">
      <p>Hablás con un personaje (<b>{role}</b>) interpretado por Claude. Cada respuesta se envía y se cobra en tu cuenta de la API (una charla completa son unos pocos centavos como mucho).</p>
      <button type="button" className="primary" disabled={busy} onClick={() => void reply([])}>{busy ? 'Preparando…' : 'Empezar la charla'}</button>
    </section>}
    <ol className="chat">
      {turns.map((turn, i) => <li key={i} className={turn.you ? 'bubble mine' : 'bubble'}>
        <FavHead en={turn.text} from="Conversaciones" named>
          <span className="muted small">{turn.you ? 'Vos' : role}</span>
          <p lang="en">{turn.text}</p>
        </FavHead>
      </li>)}
    </ol>
    {!!turns.length && !fixes && <>
      {yours < MAX_ROLE_TURNS ? <form onSubmit={(event) => {
        event.preventDefault();
        if (!text.trim() || busy) return;
        const history = [...turns, { you: true, text: text.trim() }];
        setTurns(history);
        setText('');
        void reply(history);
      }}>
        <label className="sr-only" htmlFor="role">Tu respuesta en inglés</label>
        <textarea id="role" className="paper" rows={3} lang="en" value={text} maxLength={500} autoCorrect="off" spellCheck={false}
          placeholder="Escribí en inglés…" onChange={(event) => setText(event.target.value)} />
        <Speak onText={setText} />
        <button type="submit" className="primary" disabled={!text.trim() || busy}>{busy ? 'Esperando…' : 'Enviar'}</button>
      </form> : <p className="card">Llegaste al máximo de turnos.</p>}
      <button type="button" className="secondary" disabled={busy || !yours}
        onClick={() => void ask((signal) => rolePlayFeedback(config, turns, signal), setFixes)}>Terminar y ver correcciones</button>
    </>}
    {fixes && <section className="card" aria-live="polite">
      <h2>Para corregir</h2>
      {!fixes.length && <p>No encontré errores en tus líneas.</p>}
      {fixes.map((fix, i) => <div key={i} className="why">
        <p className="contrast-pair"><span className="bad" lang="en">✗ {fix.original}</span><span className="good" lang="en">✓ {fix.corrected}</span></p>
        <p>{fix.explanation}</p>
      </div>)}
      <button type="button" className="primary" onClick={onExit}>Listo</button>
    </section>}
    {error && <p className="banner" role="alert">{error}</p>}
  </main>;
}
