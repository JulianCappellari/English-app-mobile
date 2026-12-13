import { useEffect, useRef, useState } from 'react';
import { FavHead } from './Fav';
import { topicById } from '../content/topics';
import { grade, maxMarks, modelAnswer, PART_NAMES, PART_SIZE, PASSAGES, pickPassage, pickQuestions, shuffled, type Part, type Question } from '../domain/exam';
import { hash, seeded } from '../domain/rng';
import { newAttemptId, recordExam } from '../services/progress';
import type { Attempt, State } from '../services/storage';
import { useStore } from './store';
import { Icon } from './icons';
import { useBack } from './back';

const PARTS: Part[] = [1, 2, 3, 4];
const MINUTES = 30;
const TOTAL = PARTS.reduce((sum, part) => sum + PART_SIZE[part] * (part === 4 ? 2 : 1), 0);

interface Run { timed: boolean; questions: Question[]; deadline: number; seed: number }

const attemptFor = (question: Question, answer: string): Attempt => {
  const { marks, max } = grade(question, answer);
  return {
    id: newAttemptId(), at: Date.now(), topicId: question.topicId, direction: 'es-en', channel: 'exam', item: question.id,
    outcome: marks === max ? 'right' : marks ? 'close' : 'wrong', guided: false, review: false,
  };
};

const recordAll = (state: State, entries: { attempt: Attempt; blank: boolean }[]) =>
  entries.reduce<Partial<State>>((changes, { attempt, blank }) => ({ ...changes, ...recordExam({ ...state, ...changes }, attempt, blank) }), {});

export function Exam({ onExit }: { onExit: () => void }) {
  const { state, update } = useStore();
  const [run, setRun] = useState<Run | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [finished, setFinished] = useState(false);
  const [left, setLeft] = useState(0);
  const [standalone, setStandalone] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const done = useRef(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => { heading.current?.focus(); window.scrollTo(0, 0); }, [run, index, finished]);
  // El hueco que se está respondiendo queda a la vista dentro del texto.
  const gap = useRef<HTMLElement>(null);
  useEffect(() => {
    const box = gap.current?.closest<HTMLElement>('.exam-context');
    if (box && gap.current) box.scrollTop = gap.current.offsetTop - 40;
  }, [run, index]);

  function begin(part?: Part) {
    const seed = Math.floor(Math.random() * 2 ** 31);
    const rng = seeded(seed);
    const questions = (part ? [part] : PARTS).flatMap((p) => p === 4 || (part && standalone)
      ? pickQuestions(p, PART_SIZE[p], state.attempts, rng)
      : pickPassage(p, state.attempts, rng));
    done.current = false;
    setRun({ timed: !part, questions, deadline: Date.now() + MINUTES * 60_000, seed });
    setLeft(MINUTES * 60);
    setIndex(0);
    setAnswers([]);
    setChecked(false);
    setFinished(false);
    setLeaving(false);
  }

  // Un simulacro a medias no se guarda: antes de perderlo se pregunta.
  const atRisk = !!run?.timed && !finished;
  useBack(!!run, () => {
    if (atRisk && !leaving) {
      setLeaving(true);
      return false;
    }
    setRun(null);
  });

  const latest = useRef(answers);
  latest.current = answers;

  /** Cierra el simulacro: recién ahí se corrige y se guarda. */
  function finish() {
    if (!run || done.current) return;
    done.current = true;
    if (run.timed) {
      const entries = run.questions.map((q, i) => {
        const answer = latest.current[i] ?? '';
        return { attempt: attemptFor(q, answer), blank: !answer.trim() };
      });
      void update((s) => recordAll(s, entries));
    }
    setFinished(true);
  }

  useEffect(() => {
    if (!run?.timed || finished) return;
    const timer = window.setInterval(() => {
      const seconds = Math.max(0, Math.round((run.deadline - Date.now()) / 1000));
      setLeft(seconds);
      if (!seconds) finish();
    }, 500);
    return () => window.clearInterval(timer);
  }, [run, finished]);

  const header = (title: string, extra?: string) => (
    <header className="bar">
      <button type="button" className="icon" onClick={() => atRisk ? setLeaving(true) : onExit()} aria-label="Salir del examen"><Icon name="close" /></button>
      <span className="topic">{title}</span>
      <span className="count">{extra}</span>
    </header>
  );

  if (!run) {
    return (
      <main className="screen">
        {header('Examen B2')}
        <header className="title">
          <h1 ref={heading} tabIndex={-1}>Use of English</h1>
          <p className="muted">El formato de las partes 1 a 4 del B2 First, con los temas de tu curso.</p>
        </header>
        <section className="card">
          <h2>Simulacro</h2>
          <p>{PARTS.reduce((n, p) => n + PART_SIZE[p], 0)} preguntas, {TOTAL} puntos, {MINUTES} minutos. Sin pistas: se corrige al final.</p>
          <button type="button" className="primary" onClick={() => begin()}>Empezar simulacro</button>
          <p className="muted small">El tiempo y el puntaje son orientativos, no la escala oficial. Si salís antes de terminar, no se guarda.</p>
        </section>
        <h2>Practicar una parte</h2>
        <button type="button" className="chip" aria-pressed={standalone} onClick={() => setStandalone(!standalone)}>Practicar con frases sueltas</button>
        {PARTS.map((part) => (
          <button key={part} type="button" className="card link" onClick={() => begin(part)}>
            <strong>Parte {part} · {PART_NAMES[part]}</strong>
            <span className="muted">{PART_SIZE[part]} preguntas {part !== 4 && !standalone ? 'en un texto' : 'con corrección al momento'}</span>
          </button>
        ))}
      </main>
    );
  }

  if (finished) {
    const results = run.questions.map((q, i) => ({ q, answer: answers[i] ?? '', ...grade(q, answers[i] ?? '') }));
    const marks = results.reduce((sum, r) => sum + r.marks, 0);
    const max = results.reduce((sum, r) => sum + r.max, 0);
    const missed = results.filter((r) => r.marks < r.max);
    return (
      <main className="screen">
        {header('Resultado')}
        <header className="title">
          <h1 ref={heading} tabIndex={-1}>{marks} de {max} puntos</h1>
          <p className="muted">{Math.round((marks / max) * 100)} %. {missed.length ? 'Estas preguntas vuelven primero la próxima vez.' : 'Sin errores.'}</p>
        </header>
        {missed.map((r) => (
          <article key={r.q.id} className="card mistake">
            <FavHead en={modelAnswer(r.q)} note={r.q.why} from="Examen B2"><p className="muted small">Parte {r.q.part} · {topicById(r.q.topicId).title} · {r.marks}/{r.max}</p></FavHead>
            <p lang="en">{r.q.prompt}{r.q.word ? ` (${r.q.word})` : ''}</p>
            {r.answer && <p className="wrote">{r.answer}</p>}
            <p className="model" lang="en">{modelAnswer(r.q)}</p>
            {(r.q.why || r.note) && <p className="small">{r.q.why ?? r.note}</p>}
          </article>
        ))}
        <button type="button" className="primary" onClick={() => setRun(null)}>Volver al examen</button>
      </main>
    );
  }

  const question = run.questions[index];
  const passage = PASSAGES.find((item) => item.id === question.passageId);
  const answer = answers[index] ?? '';
  const result = checked ? grade(question, answer) : null;
  const last = index === run.questions.length - 1;
  const setAnswer = (value: string) => setAnswers((all) => { const next = [...all]; next[index] = value; return next; });

  function check() {
    if (!answer.trim() || checked) return;
    const attempt = attemptFor(question, answer);
    void update((s) => recordExam(s, attempt));
    setChecked(true);
  }

  function advance() {
    if (last) { finish(); return; }
    setIndex(index + 1);
    setChecked(false);
  }

  const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;

  return (
    <main className="screen">
      {header(`Parte ${question.part} · ${PART_NAMES[question.part]} · ${index + 1}/${run.questions.length}`, run.timed ? clock : undefined)}
      {leaving && (
        <section className="card" role="alert">
          <p>Si salís ahora, este simulacro no se guarda.</p>
          <div className="row">
            <button type="button" className="secondary" onClick={() => setLeaving(false)}>Seguir el simulacro</button>
            <button type="button" className="secondary danger" onClick={() => setRun(null)}>Salir sin guardar</button>
          </div>
        </section>
      )}
      <section className="card prompt">
        <FavHead en={modelAnswer(question)} note={question.why} from="Examen B2"><p className="muted small">Pregunta {index + 1}</p></FavHead>
        <h1 ref={heading} tabIndex={-1} className="exam-sentence" lang="en">{question.prompt}</h1>
        {question.part === 3 && <p>Formá una palabra a partir de <span className="exam-key">{question.word}</span></p>}
        {question.part === 4 && (
          <>
            <p>Usá <span className="exam-key">{question.word}</span> sin cambiarla, de 2 a 5 palabras.</p>
            <p className="exam-sentence" lang="en">{question.before} ______ {question.after}</p>
          </>
        )}
      </section>

      {passage && (
        <details key={passage.id} className="card exam-passage" open>
          <summary lang="en">{passage.title}</summary>
          <div lang="en" className="exam-context">
            {[0, 4].map((start) => <p key={start}>
              {passage.questions.slice(start, start + 4).map((entry, i) => {
                const [before, after] = entry.prompt.split('___');
                const active = entry.id === question.id;
                const filled = !active && run.timed ? answers[run.questions.findIndex((item) => item.id === entry.id)] : '';
                return <span key={entry.id}>{before}
                  <b ref={active ? gap : undefined} className={active ? 'exam-key' : undefined} aria-current={active ? 'step' : undefined}>
                    [{start + i + 1}{filled ? ` · ${filled}` : ''}]
                  </b>{after}{' '}
                </span>;
              })}
            </p>)}
          </div>
        </details>
      )}

      {question.options ? (
        <div className="options" role="group" aria-label="Opciones">
          {shuffled(question.options, seeded(run.seed + parseInt(hash(question.id), 36))).map((option) => (
            <button key={option} type="button" lang="en" aria-pressed={answer === option} disabled={checked} onClick={() => setAnswer(option)}>{option}</button>
          ))}
        </div>
      ) : (
        <form onSubmit={(event) => { event.preventDefault(); if (run.timed) advance(); else check(); }}>
          <label className="sr-only" htmlFor="exam-answer">Tu respuesta</label>
          <input id="exam-answer" key={question.id} className="exam-input" value={answer} readOnly={checked} lang="en" maxLength={80}
            autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="off" placeholder="Tu respuesta…"
            onChange={(event) => setAnswer(event.target.value)} />
        </form>
      )}

      {result && (
        <div className="feedback" aria-live="polite">
          <h2 className={`verdict ${result.marks === result.max ? 'perfect' : result.marks ? 'close' : 'wrong'}`}>
            {result.marks === result.max ? '¡Correcto!' : result.marks ? 'Casi' : 'A revisar'}{maxMarks(question) > 1 ? ` ${result.marks}/2` : ''}
          </h2>
          <section className="card">
            <p className="model" lang="en">{modelAnswer(question)}</p>
            {result.note && <p className="small">{result.note}</p>}
            {question.why && <ul className="tips"><li>{question.why}</li></ul>}
            <p className="muted small">{topicById(question.topicId).title}</p>
          </section>
          <button type="button" className="primary" onClick={advance}>{last ? 'Ver resultado' : 'Siguiente'}</button>
        </div>
      )}

      {run.timed && (
        <div className="row">
          {index > 0 && <button type="button" className="secondary" onClick={() => setIndex(index - 1)}>Anterior</button>}
          <button type="button" className="primary" onClick={advance}>{last ? 'Entregar' : answer ? 'Siguiente' : 'Saltear'}</button>
        </div>
      )}
      {!run.timed && !checked && <button type="button" className="primary" disabled={!answer.trim()} onClick={check}>Corregir</button>}
    </main>
  );
}
