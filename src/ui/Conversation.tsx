import { useEffect, useRef, useState } from 'react';
import { FavHead } from './Fav';
import { classify } from '../domain/errors';
import { situationById, type Line } from '../content/situations';
import { lineExercise } from '../domain/bank';
import { correct, type Correction } from '../domain/correct';
import type { Outcome } from '../domain/scheduler';
import { recordPractice, type PracticeEvent } from '../services/lab';
import { newAttemptId, recordTranslation } from '../services/progress';
import { Listen, Pronounce, RedPen } from './parts';
import { Hints, Why } from './Help';
import { confusionPairs } from '../domain/confusions';
import { chooseBranch } from '../domain/branches';
import type { Branch } from '../content/situation-branches';
import { Speak } from './Speak';
import { useStore } from './store';
import { Icon } from './icons';

interface Checked { answer: string; correction: Correction }

const toOutcome = (c: Correction): Outcome => c.verdict === 'wrong' ? 'wrong' : c.verdict === 'perfect' ? 'right' : 'close';
const passed = (c: Correction) => c.verdict === 'perfect' || c.verdict === 'good';

/** Diálogo turno por turno: la otra persona habla en inglés y vos contestás escribiendo. */
export function Conversation({ topicId, index, onExit }: { topicId: string; index: number; onExit: () => void }) {
  const situation = situationById(topicId)!;
  const dialogue = situation.dialogues[index];
  const [done, setDone] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  // Cuando contestás otra cosa válida, la otra persona responde a eso.
  const [replies, setReplies] = useState<Record<number, Branch>>({});
  const end = useRef<HTMLDivElement>(null);

  const yours = dialogue.lines.flatMap((line, i) => line.you ? [i] : []);
  const current = yours[done.length];
  const visible = dialogue.lines.slice(0, current ?? dialogue.lines.length);

  useEffect(() => {
    if (done.length) end.current?.scrollIntoView({ block: 'start' });
    else window.scrollTo(0, 0);
  }, [done.length, round]);

  return (
    <main className="screen">
      <header className="bar">
        <button type="button" className="icon" onClick={onExit} aria-label="Salir de la conversación"><Icon name="close" /></button>
        <span className="topic">{dialogue.title}</span>
        <span className="count" aria-label={`Turnos: ${done.length} de ${yours.length}`}>{done.length}/{yours.length}</span>
      </header>
      <p className="muted">{dialogue.setting}</p>

      <ol className="chat">
        {visible.map((original, i) => {
          const taken = replies[i - 1];
          const line = original.you ? (replies[i] ? { ...original, en: replies[i].en, es: replies[i].es } : original)
            : taken ? { ...original, en: [taken.reply.en], es: taken.reply.es } : original;
          return <li key={`${round}-${i}`} className={line.you ? 'bubble mine' : 'bubble'}>
            <FavHead en={line.en[0]} es={line.es} from="Conversaciones" named>
              <span className="muted small">{line.you ? 'Vos' : dialogue.other}</span>
              <p lang="en">{line.en[0]}</p>
            </FavHead>
            {line.you && done[yours.indexOf(i)] !== line.en[0] && <p className="muted small">Escribiste: {done[yours.indexOf(i)]}</p>}
            {!line.you && <>
              <Listen text={line.en[0]} />
              <details><summary>Ver en español</summary><p>{line.es}</p></details>
            </>}
          </li>;
        })}
      </ol>
      <div ref={end} />

      {current !== undefined ? (
        <Reply key={`${round}-${current}`} topicId={topicId} line={dialogue.lines[current]} onDone={(answer, clean, branch) => {
          if (branch) setReplies((all) => ({ ...all, [current]: branch }));
          setDone((all) => [...all, answer]);
          if (clean) setScore((n) => n + 1);
        }} />
      ) : (
        <section className="card" role="status">
          <h2>Conversación completa</h2>
          <p>{score} de {yours.length} respuestas bien a la primera.</p>
          <button type="button" className="primary" onClick={onExit}>Volver a la situación</button>
          <button type="button" onClick={() => { setDone([]); setReplies({}); setScore(0); setRound((n) => n + 1); }}>Repetir la conversación</button>
        </section>
      )}
    </main>
  );
}

function Reply({ topicId, line, onDone }: { topicId: string; line: Line; onDone: (answer: string, clean: boolean, branch?: Branch) => void }) {
  const { state, update } = useStore();
  const exercise = lineExercise(topicId, line);
  const [id] = useState(newAttemptId);
  const [text, setText] = useState('');
  const [checked, setChecked] = useState<Checked | null>(null);
  const [first, setFirst] = useState<Checked | null>(null);
  const [skipped, setSkipped] = useState(false);
  const [shown, setShown] = useState(false);
  const feedback = useRef<HTMLDivElement>(null);
  const recorded = useRef(false);
  const leave = useRef<(closing?: boolean) => void>(() => {});
  const accepted = [...exercise.en, ...(state.accepted[exercise.id + ':es-en'] ?? [])];
  const [branch, setBranch] = useState<Branch>();
  // Si no salió, antes de mostrar el modelo se puede pedir ayuda y volver a probar.
  const hinting = !!checked && !passed(checked.correction) && !shown && !skipped;
  const revealed = (!!checked && !hinting) || skipped;

  useEffect(() => {
    if (revealed) feedback.current?.focus();
  }, [revealed]);
  // Salir con una respuesta ya corregida la registra igual que «Seguir».
  useEffect(() => {
    // Cerrar la app no desmonta nada: hay que escuchar la salida de la página.
    const closing = (event: PageTransitionEvent) => { if (!event.persisted) leave.current(true); };
    window.addEventListener('pagehide', closing);
    return () => {
      window.removeEventListener('pagehide', closing);
      leave.current();
    };
  }, []);

  function check() {
    const answer = text.trim();
    if (!answer) return;
    const chosen = chooseBranch(answer, accepted);
    setBranch(chosen.branch);
    const result = { answer, correction: chosen.correction };
    setChecked(result);
    setFirst((previous) => previous ?? result);
  }

  function finish(personal = false, closing = false) {
    if (recorded.current) return;
    recorded.current = true;
    const last = checked ?? first;
    const answer = last?.answer ?? '';
    const retried = !!first && first.answer !== answer;
    const raw = last ? toOutcome(last.correction) : 'wrong';
    const outcome = personal ? 'unscored' : retried && raw === 'right' ? 'close' : raw;
    const at = Date.now();
    const clean = !personal && outcome === 'right';
    const event: PracticeEvent = {
      exercise, direction: 'es-en', marks: [], clean,
      answers: personal ? [] : [first, last].filter((entry, i, all): entry is Checked => !!entry && all.findIndex((other) => other?.answer === entry.answer) === i)
        .map((entry) => ({ text: entry.answer, references: branch?.en ?? exercise.en })),
    };
    const errors = [...new Set(personal ? [] : [first, last].flatMap((entry) => entry ? classify(entry.correction, 'en') : []))];
    void update((latest) => ({ lab: recordPractice(latest.lab, event, id, at), ...recordTranslation(latest, {
      exercise,
      answer: answer || '(no la supe)',
      best: branch ? exercise.en[0] : last?.correction.best || exercise.en[0],
      personalVariant: personal,
      friends: [first, last].flatMap((entry) => entry?.correction.friends ?? []),
      confusions: [first, last].flatMap((entry, i) => !entry || (i && entry === first) ? [] : confusionPairs(entry.correction.issues)),
      attempt: {
        id, at, topicId, direction: 'es-en', outcome, guided: retried, review: false, channel: 'keyboard',
        focus: first?.correction.issues[0]?.type, errors,
      },
    }) }), false, closing);
    onDone(answer || '—', clean, branch);
  }
  leave.current = (closing) => {
    if (first || skipped) finish(false, closing);
  };

  return (
    <section className="card prompt">
      <FavHead en={exercise.en[0]} es={line.es} from="Conversaciones"><p className="muted small">Tu turno. Decí en inglés:</p></FavHead>
      <h2>{line.es}</h2>
      {hinting && checked && <div className="stack" aria-live="polite">
        <Hints key={checked.answer} correction={checked.correction} lang="en" />
        <button type="button" className="primary" onClick={() => setChecked(null)}>Probar otra vez</button>
        <button type="button" onClick={() => setShown(true)}>Ver la respuesta</button>
        <button type="button" onClick={() => finish(true)}>Mi respuesta también vale</button>
      </div>}
      {!revealed && !hinting && (
        <form onSubmit={(event) => { event.preventDefault(); check(); }}>
          <label className="sr-only" htmlFor="reply">Tu respuesta en inglés</label>
          <textarea id="reply" className="paper" enterKeyHint="send" lang="en" rows={3} value={text} autoCapitalize="sentences" autoCorrect="off" spellCheck={false}
            placeholder="Escribí tu respuesta…" onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); check(); } }} />
          <Speak onText={setText} />
          <button type="submit" className="primary" disabled={!text.trim()}>Responder</button>
          <button type="button" onClick={() => setSkipped(true)}>No sé cómo decirlo</button>
        </form>
      )}
      {revealed && (
        <div ref={feedback} tabIndex={-1} className="stack">
          {checked && <><RedPen correction={checked.correction} /><Why correction={checked.correction} /></>}
          <p>Se puede decir así: <b lang="en">{branch?.en[0] ?? exercise.en[0]}</b></p>
          <Pronounce text={branch?.en[0] ?? exercise.en[0]} />
          <button type="button" className="primary" onClick={() => finish()}>Seguir</button>
          {checked && !passed(checked.correction) && <button type="button" onClick={() => finish(true)}>Mi respuesta también vale</button>}
        </div>
      )}
    </section>
  );
}
