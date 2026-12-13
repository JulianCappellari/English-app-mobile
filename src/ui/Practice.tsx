import { useEffect, useRef, useState } from 'react';
import { CONCEPTS } from '../content/lab-concepts';
import { predictSuccess } from '../domain/coach';
import { situationById } from '../content/situations';
import { catalogTopic } from '../domain/catalog';
import { sourceFor } from '../domain/bank';
import { bringForward, confusedPairs } from '../domain/confusion';
import { classify } from '../domain/errors';
import { confusionPairs } from '../domain/confusions';
import { rememberPair } from '../domain/personal-contrasts';
import { correct, hasNegation, type Correction, type IssueType } from '../domain/correct';
import { consultedFindings } from '../domain/lab/analyze';
import { bilingualPair } from '../domain/lab/comprehension';
import { addFindings, type Finding, type SessionMode } from '../domain/lab/model';
import type { Outcome } from '../domain/scheduler';
import type { Direction, Exercise } from '../domain/types';
import { explainError, review, transcribe, type AiReview } from '../services/ai';
import { practiceFindings, recordPractice, type PracticeEvent } from '../services/lab';
import { markTranslationAssisted, newAttemptId, recordTranslation } from '../services/progress';
import { planPractice, skillForDirection, type PlannedTurn, type TranslationSession } from '../services/practice-plan';
import { dayKey, loadAi, type State } from '../services/storage';
import { AddDifficulty, Marker, markedFragments, SavedFindings, type Marks } from './lab/shared';
import { Hints, Rewrite, Why } from './Help';
import { Handwriting, Listen, Pronounce, RedPen, type HandwritingHandle } from './parts';
import { BankNotes } from './BankNotes';
import { FavHead } from './Fav';
import { useStore } from './store';
import { TopicIntro } from './TopicIntro';
import { Conversation } from './Conversation';
import { Icon } from './icons';
import { useBack } from './back';
import { Summary } from './Summary';

export type Session = TranslationSession | { mode: 'dictation' } | { mode: 'exam' } | { mode: 'conversation' } |
  { mode: 'lab'; kind: SessionMode; itemId?: string } | { mode: 'contrasts' } | { mode: 'workshop' } | { mode: 'import' } | { mode: 'bank' } |
  { mode: 'word-session'; theme: string; direction?: Direction } |
  { mode: 'lesson' } | { mode: 'grammar' } | { mode: 'placement' } | { mode: 'writing' } | { mode: 'reading' } |
  { mode: 'friends' } | { mode: 'pronunciation' } | { mode: 'verbs' } | { mode: 'favorites' };
export type Turn = PlannedTurn & { id: string };

const PURPOSE = { new: 'Frase nueva', review: 'Repaso de un error', repeat: 'Repaso del banco', difficulty: 'De tus dificultades' };
export const FOCUS_LABELS: Record<IssueType, string> = {
  meaning: 'Sentido de la frase', form: 'Forma verbal', order: 'Orden de palabras',
  tilde: 'Acentuación', typo: 'Ortografía', word: 'Elección de palabras',
  missing: 'Palabras omitidas', extra: 'Palabras de más',
};

function draw(state: State, session: TranslationSession, previous?: Turn): Turn | null {
  const turn = planPractice(state, session, Date.now(), Math.floor(Math.random() * 2 ** 31), previous);
  return turn ? { ...turn, id: newAttemptId() } : null;
}

const toOutcome = (c: Correction): Outcome =>
  c.verdict === 'wrong' ? 'wrong' : c.verdict === 'perfect' ? 'right' : 'close';

interface Checked {
  answer: string;
  correction: Correction;
}
interface Result {
  checked?: Checked;
  ai?: AiReview;
  manual?: boolean;
  personal?: boolean;
  outcome?: Outcome | 'unscored';
  selfRating?: Outcome;
}

export function Practice({ session, onExit, onWords }: { session: TranslationSession; onExit: () => void; onWords?: (topicId: string) => void }) {
  const { state, update } = useStore();
  const [practice, setPractice] = useState(session);
  const [turn, setTurn] = useState<Turn | null>(() => session.mode === 'topic' ? null : draw(state, session));
  const [mode, setMode] = useState(state.entryMode);
  const [intro, setIntro] = useState(session.mode === 'topic');
  const [talk, setTalk] = useState<number | null>(null);
  useBack(talk !== null, () => setTalk(null));
  const [startedAt] = useState(Date.now);
  const [ended, setEnded] = useState(false);
  if (ended) return <Summary since={startedAt} onClose={onExit} />;
  if (talk !== null && session.mode === 'topic' && situationById(session.topicId)) {
    return <Conversation topicId={session.topicId} index={talk} onExit={() => setTalk(null)} />;
  }
  if (intro && session.mode === 'topic') {
    const begin = (kind?: Exercise['kind']) => {
      const next: TranslationSession = kind ? { mode: 'personal', kind, topicId: session.topicId } : session;
      setPractice(next);
      setTurn(draw(state, next));
      setIntro(false);
      window.scrollTo(0, 0);
    };
    return <TopicIntro topicId={session.topicId} onExit={onExit} onTalk={setTalk} onWords={onWords}
      onStart={begin} />;
  }
  // Cerrar muestra el resumen solo si hubo algo para resumir.
  const close = (answering = false) => {
    if (answering || state.attempts.some((entry) => entry.at >= startedAt)) {
      setEnded(true);
      window.scrollTo(0, 0);
    } else onExit();
  };
  if (!turn) {
    return <main className="screen">
      <header className="title"><h1>Repaso terminado</h1></header>
      <p className="card">Por ahora no quedan errores pendientes de repaso inmediato.</p>
      <button type="button" className="primary" onClick={() => close()}>Volver</button>
    </main>;
  }
  return <ExerciseTurn key={turn.id} turn={turn} mode={mode} onMode={(value) => {
    setMode(value);
    void update(() => ({ entryMode: value }));
  }} onExit={close}
    onNext={() => { setTurn(draw(state, practice, turn)); window.scrollTo(0, 0); }} />;
}


export function ExerciseTurn({ turn, mode, onMode, onExit, onNext }: {
  turn: Turn;
  mode: 'keyboard' | 'hand';
  onMode: (value: 'keyboard' | 'hand') => void;
  onExit: (answering: boolean) => void;
  onNext: () => void;
}) {
  const { state, update } = useStore();
  const [text, setText] = useState('');
  const [hasInk, setHasInk] = useState(false);
  const [transcribed, setTranscribed] = useState(false);
  const [manualText, setManualText] = useState(false);
  const [notice, setNotice] = useState('');
  const [first, setFirst] = useState<Checked | null>(null);
  const [rewriting, setRewriting] = useState(false);
  const [checked, setChecked] = useState<Checked | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState<'reading' | 'reviewing' | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const request = useRef<AbortController | null>(null);
  const recorded = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const handwriting = useRef<HandwritingHandle>(null);
  const [config] = useState(loadAi);
  const [marks, setMarks] = useState<Marks>({});
  const [findings, setFindings] = useState<Finding[]>([]);
  const [confused, setConfused] = useState<ReturnType<typeof confusedPairs>>([]);
  const [consultationsSaved, setConsultationsSaved] = useState(false);

  const { exercise, direction } = turn;
  const toEs = direction === 'en-es';
  const lang = toEs ? 'es' : 'en';
  const source = sourceFor(exercise, direction);
  const accepted = toEs ? exercise.es : exercise.en;
  const personal = state.accepted[exercise.id + ':' + direction] ?? [];
  const topic = catalogTopic(state.bank, exercise.topicId);
  const english = exercise.en[0];
  // Lo que se esperaba antes de contestar: así se puede medir si la dificultad está bien calibrada.
  const [predicted] = useState(() => {
    const at = Date.now();
    return Math.round(predictSuccess([skillForDirection(state, exercise.topicId, direction),
      ...CONCEPTS.filter((concept) => concept.match?.test(english)).map((concept) => state.structures[concept.id])], exercise, at) * 100) / 100;
  });
  const textMode = mode === 'keyboard' || transcribed || manualText;
  const leave = useRef<(closing?: boolean) => void>(() => {});

  useEffect(() => {
    heading.current?.focus();
    // Cerrar la app no desmonta nada: hay que escuchar la salida de la página.
    const closing = (event: PageTransitionEvent) => { if (!event.persisted) leave.current(true); };
    window.addEventListener('pagehide', closing);
    return () => {
      window.removeEventListener('pagehide', closing);
      request.current?.abort();
      // Salir después de un intento fallido lo registra igual que «Ver corrección».
      leave.current();
    };
  }, []);

  useEffect(() => {
    if (transcribed || manualText) input.current?.focus();
  }, [transcribed, manualText]);

  const hasResult = !!result;
  useEffect(() => {
    // Con la corrección a la vista, la consigna queda arriba y el veredicto enseguida debajo.
    if (!hasResult) return;
    window.scrollTo(0, 0);
    feedback.current?.focus({ preventScroll: true });
  }, [hasResult]);
  useEffect(() => {
    if (checked) hint.current?.scrollIntoView({ block: 'nearest' });
  }, [checked]);

  function finish(value: Result, closing = false) {
    if (recorded.current) return;
    setResult(value);
    if (!value.outcome) return;
    recorded.current = true;
    setSaving(true);
    const reviewed = value.ai;
    // Con traductor o con un segundo intento no es un acierto autónomo.
    const marked = markedFragments(toEs ? source : value.checked?.answer ?? '', marks);
    const helped = marked.length > 0 || (!!first && value.checked?.answer !== first.answer);
    if (marked.length) setConsultationsSaved(true);
    const outcome = helped && value.outcome === 'right' ? 'close' : value.outcome;
    const issues = value.checked?.correction.issues ?? [];
    const focus = issues.find((issue) => issue.type === 'meaning')?.type ?? first?.correction.issues[0]?.type ?? issues[0]?.type;
    const negation = [...issues, ...(first?.correction.issues ?? [])].some((issue) => issue.type === 'meaning' &&
      [issue.got, issue.expected].some((word) => word && hasNegation(word, lang)));
    const answer = value.manual ? '(a mano)' : value.checked?.answer ?? '';
    const at = Date.now();
    // Una variante propia sin nota no se toma como error.
    const tried = value.personal || value.manual ? [] : [first, value.checked].filter((entry, i, list): entry is Checked =>
      !!entry && list.findIndex((other) => other?.answer === entry.answer) === i);
    const event: PracticeEvent = {
      exercise, direction, marks: marked, clean: !helped && value.outcome === 'right',
      answers: tried.flatMap((entry) => {
        const last = entry.answer === value.checked?.answer;
        if (last && reviewed?.verdict === 'right') return [];
        return [{ text: entry.answer, references: last && reviewed ? [reviewed.corrected] : accepted }];
      }),
    };
    setFindings(practiceFindings(event));
    // Si cruzaste dos palabras de tu vocabulario, sus tarjetas vuelven antes.
    const mixed = toEs ? [] : confusedPairs(tried.filter((entry) => reviewed?.verdict !== 'right' || entry.answer !== value.checked?.answer)
      .flatMap((entry) => entry.correction.issues));
    setConfused(mixed);
    void update((latest) => ({ confused: mixed.reduce((pairs, [used, wanted]) => rememberPair(pairs, wanted.id, used.id), latest.confused),
      words: bringForward(latest.words, mixed, at), lab: recordPractice(latest.lab, event, turn.id, at), ...recordTranslation(latest, {
      exercise,
      answer,
      best: reviewed?.corrected || value.checked?.correction.best || accepted[0],
      target: turn.target,
      personalVariant: value.personal,
      // Si la IA dio por buena la respuesta, sus diferencias con el modelo no son confusiones.
      friends: tried.flatMap((entry) => reviewed?.verdict === 'right' && entry.answer === value.checked?.answer ? [] : entry.correction.friends ?? []),
      confusions: toEs ? [] : tried.flatMap((entry) => reviewed?.verdict === 'right' && entry.answer === value.checked?.answer ? [] : confusionPairs(entry.correction.issues)),
      selfRating: value.selfRating,
      cue: negation && hasNegation(english, 'en') ? 'negation' : undefined,
      attempt: {
        id: turn.id, at, topicId: exercise.topicId, direction, focus, outcome, guided: helped,
        review: !!turn.target, channel: value.manual || mode === 'hand' ? 'hand' : 'keyboard', predicted,
        // Si corrigió la IA, sus categorías mandan sobre la respuesta que leyó.
        errors: [...new Set(tried.flatMap((entry) => reviewed && entry.answer === value.checked?.answer
          ? reviewed.verdict === 'right' ? [] : reviewed.errors ?? classify(entry.correction, lang)
          : classify(entry.correction, lang)))],
      },
    }) }), false, closing).catch(() => setError('No se pudo guardar el intento.')).finally(() => setSaving(false));
  }

  const pending = checked ?? first;
  leave.current = (closing) => {
    if (pending) finish({ checked: pending, outcome: toOutcome(pending.correction) }, closing);
  };

  async function saveConsultations() {
    const fragments = markedFragments(toEs ? source : result?.checked?.answer ?? '', marks);
    if (!fragments.length || consultationsSaved || saving) return;
    const now = Date.now();
    const added = consultedFindings(fragments, {
      origin: 'ex:' + exercise.id, sentence: toEs ? english : source,
      pair: bilingualPair(english, exercise.es[0]),
    });
    setSaving(true);
    setError('');
    try {
      const saved = await update((latest) => {
        const amended = markTranslationAssisted(latest, turn.id, turn.target, now);
        return { ...amended, lab: addFindings(amended.lab ?? latest.lab, added, turn.id, now) };
      }, true);
      if (!saved) {
        setError('No se pudo guardar lo consultado. Probá de nuevo.');
        return;
      }
      setConsultationsSaved(true);
      setFindings((previous) => [...previous, ...added]);
    } catch {
      setError('No se pudo guardar lo consultado. Probá de nuevo.');
    } finally {
      setSaving(false);
    }
  }

  function checkText() {
    const answer = text.trim();
    if (!answer || busy || result) return;
    const correction = correct(answer, accepted, lang, exercise.tip);
    const local = { answer, correction };
    if (personal.length && correct(answer, personal, lang).verdict === 'perfect' && correction.verdict !== 'perfect') {
      finish({ checked: local, personal: true, outcome: 'unscored' });
    } else if (correction.verdict === 'perfect' || correction.verdict === 'good') {
      finish({ checked: local, outcome: toOutcome(correction) });
    } else {
      setFirst((previous) => previous ?? local);
      setChecked(local);
    }
  }

  async function requestAi(kind: 'reading' | 'reviewing') {
    if (request.current || result || !config.key) return;
    const image = kind === 'reading' ? handwriting.current?.image() : undefined;
    const currentAnswer = kind === 'reviewing' ? text.trim() : '';
    if (kind === 'reading' ? !image : !currentAnswer) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(kind);
    setError('');
    try {
      if (kind === 'reading' && image) {
        const read = await transcribe(config, image, direction, controller.signal);
        if (controller.signal.aborted) return;
        setText(read.transcription);
        setTranscribed(true);
        setNotice(read.uncertain || !read.transcription.trim() ? 'Hay texto dudoso. Revisá y completá la transcripción antes de corregir.' : 'Confirmá lo que leyó la IA. Podés editar la transcripción antes de corregir.');
      } else {
        const response = await review(config, {
          direction, topic: topic?.title ?? 'Mi banco', source, reference: accepted[0], answer: currentAnswer,
        }, controller.signal);
        if (controller.signal.aborted) return;
        finish({
          ai: response, checked: { answer: currentAnswer, correction: correct(currentAnswer, accepted, lang, exercise.tip) },
          outcome: response.verdict,
        });
      }
    } catch (failure) {
      if (!controller.signal.aborted) setError(explainError(failure));
    } finally {
      if (request.current === controller) {
        request.current = null;
        if (!controller.signal.aborted) setBusy(null);
      }
    }
  }

  function changeMode(next: 'keyboard' | 'hand') {
    if (next === mode) return;
    onMode(next);
    if (next === 'hand') {
      setTranscribed(false);
      setManualText(false);
      setNotice('');
    }
  }
  const today = state.today.day === dayKey() ? state.today.count : 0;
  const sameChecked = !!checked && checked.answer === text.trim();
  // La corrección marcada ya muestra tu respuesta; en los demás casos se muestra aparte.
  const diffHidden = !!result?.ai || !!result?.personal || result?.checked?.correction.verdict === 'perfect' ||
    !result?.checked?.correction.tokens.some((token) => token.status === 'ok');

  return (
    <main className="screen">
      <header className="bar">
        <button type="button" className="icon" onClick={() => { request.current?.abort(); onExit(!!pending || !!result?.outcome); }} aria-label="Salir de la práctica"><Icon name="close" /></button>
        <span className="topic">{topic?.title ?? 'Práctica'}</span>
        <span className="count" aria-label={'Respuestas de hoy: ' + today + ' de ' + state.goal}>{today}/{state.goal}</span>
      </header>
      <div className="goalbar" aria-hidden="true"><span style={{ width: Math.min(today / state.goal, 1) * 100 + '%' }} /></div>

      <section className="card prompt">
        <FavHead en={english} es={exercise.es[0]} from="Frases">
          <p className="way">
            <b aria-hidden="true">{toEs ? 'EN → ES' : 'ES → EN'}</b>
            <span>{toEs ? 'Traducí al español' : 'Traducí al inglés'}. {exercise.kind === 'text' && turn.purpose === 'new' ? 'Texto nuevo' : PURPOSE[turn.purpose]}</span>
          </p>
        </FavHead>
        {turn.why && <p className="muted small">{turn.why}</p>}
        <h1 ref={heading} tabIndex={-1} lang={toEs ? 'en' : 'es'} className={exercise.kind === 'text' ? 'long' : ''}>{source}</h1>
        {!toEs && exercise.hint && <p className="muted small">{exercise.hint}</p>}
        {toEs && <Listen text={english} />}
      </section>

      {!hasResult && <div className="segmented" role="group" aria-label="Forma de escribir">
        <button type="button" aria-pressed={mode === 'keyboard'} disabled={!!busy} onClick={() => changeMode('keyboard')}><Icon name="keyboard" />Teclado</button>
        <button type="button" aria-pressed={mode === 'hand'} disabled={!!busy} onClick={() => changeMode('hand')}><Icon name="pen" />A mano</button>
      </div>}

      <Handwriting ref={handwriting} hidden={mode !== 'hand' || (!!result && !result.manual)} long={exercise.kind === 'text'} onChange={setHasInk}
        disabled={hasResult || !!busy || transcribed || manualText} />

      {mode === 'hand' && !hasResult && !textMode && (
        <>
          {config.key ? <p className="muted small">Al leer tu letra se envía una imagen a Claude.</p> :
            <p className="muted small">Copiá tu respuesta a texto para corregirla o comparala con el modelo.</p>}
          <div className="row">
            {config.key && <button type="button" className="primary" disabled={!hasInk || !!busy} onClick={() => void requestAi('reading')}>
              {busy ? 'Leyendo tu letra…' : 'Leer mi letra'}
            </button>}
            <button type="button" className={config.key ? 'secondary' : 'primary'} disabled={!hasInk || !!busy} onClick={() => {
              setManualText(true);
              setNotice('Copiá lo que escribiste en la hoja para recibir la corrección.');
            }}>Pasar mi respuesta a texto</button>
            <button type="button" className="secondary" disabled={!hasInk || !!busy} onClick={() => setResult({ manual: true })}>Ver modelo y autoevaluarme</button>
          </div>
        </>
      )}

      {mode === 'hand' && textMode && !hasResult && (
        <div>
          <p className="muted small" role="status">{notice}</p>
          <button type="button" className="chip" disabled={!!busy} onClick={() => {
            setManualText(false);
            setTranscribed(false);
            setNotice('');
          }}>Volver a la hoja</button>
        </div>
      )}

      {checked && !hasResult && textMode && (
        <section ref={hint} className="card" aria-live="polite">
          <h2>Probá una vez más</h2>
          <Hints key={checked.answer} correction={checked.correction} lang={lang} />
        </section>
      )}

      {hasResult && diffHidden && result?.checked && <p className="muted small">Escribiste: <span lang={lang}>{result.checked.answer}</span></p>}

      {textMode && !hasResult && (
        <form onSubmit={(event) => { event.preventDefault(); checkText(); }}>
          <label className="sr-only" htmlFor="answer">{transcribed ? 'Transcripción editable' : 'Tu traducción'}</label>
          <textarea ref={input} id="answer" className="paper" rows={exercise.kind === 'text' ? 7 : 3} value={text}
            readOnly={!!busy} enterKeyHint={exercise.kind === 'text' ? 'enter' : 'send'} maxLength={1500} lang={lang} autoCapitalize="sentences" autoCorrect="off"
            spellCheck={false} autoComplete="off" placeholder="Escribí acá…"
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && exercise.kind !== 'text') {
                event.preventDefault();
                if (!sameChecked) checkText();
              }
            }}
          />
          <button type="submit" className="primary" disabled={!text.trim() || sameChecked || !!busy}>
            {first ? 'Volver a corregir' : transcribed ? 'Confirmar y corregir' : 'Corregir'}
          </button>
        </form>
      )}

      {textMode && !hasResult && (toEs || text.trim()) && (
        <details className="quiet">
          <summary>No sabía / usé traductor{Object.keys(marks).length ? ' ✓' : ''}</summary>
          <p className="muted small">{toEs ? 'Tocá en la consigna lo que no entendías.' : 'Tocá en tu respuesta lo que tuviste que buscar.'} Se guarda para repasar aunque esté bien.</p>
          <Marker text={toEs ? source : text} marks={marks} onChange={setMarks} label="Marcar lo consultado" />
        </details>
      )}

      {error && <p className="banner" role="alert">{error}</p>}

      {checked && !hasResult && textMode && (
        <section className="card">
          <div className="row">
            <button type="button" className="secondary" disabled={!!busy}
              onClick={() => finish({ checked, outcome: toOutcome(checked.correction) })}>Ver corrección</button>
            {config.key && <button type="button" className="secondary" disabled={!!busy || !sameChecked}
              onClick={() => void requestAi('reviewing')}>{busy ? 'Consultando a Claude…' : 'Pedir otra opinión a Claude'}</button>}
          </div>
          {config.key && <p className="muted small">Si pedís otra opinión, se envía el texto a Claude.</p>}
          <details>
            <summary>Mi traducción puede ser válida</summary>
            <p className="muted small">Guardala como variante personal. Este intento queda sin nota.</p>
            <button type="button" className="chip" disabled={!!busy || !sameChecked} onClick={() => finish({ checked, personal: true, outcome: 'unscored' })}>
              Guardar variante personal
            </button>
          </details>
        </section>
      )}

      {result && rewriting && <Rewrite lang={lang} answer={result.checked?.correction.best ?? accepted[0]} onClose={() => setRewriting(false)} />}

      {result && !rewriting && (
        <div ref={feedback} tabIndex={-1} className="feedback" aria-live="polite">
          {result.personal ? <p className="card">Variante personal guardada para esta consigna. Intento sin nota.</p> :
            result.checked && !result.ai && <RedPen correction={result.checked.correction} />}
          {confused.length > 0 && <div className="card">
            <p className="muted small">No son lo mismo</p>
            {confused.map(([used, wanted]) => <p key={used.en + wanted.en}>
              <b lang="en">{wanted.en}</b>: {wanted.es} · <b lang="en">{used.en}</b>: {used.es}
            </p>)}
          </div>}
          {result.ai && (
            <section className="card">
              <h2 className={'verdict ' + (result.ai.verdict === 'right' ? 'perfect' : result.ai.verdict)}>
                {result.ai.verdict === 'right' ? '¡Muy bien!' : result.ai.verdict === 'close' ? 'Casi' : 'A revisar'}
              </h2>
              <p className="muted small">Revisión de Claude</p>
              {result.ai.verdict !== 'right' && <p className="model">{result.ai.corrected}</p>}
              {result.ai.explanation.length > 0 && <ul className="notes">{result.ai.explanation.map((line, i) => <li key={i}>{line}</li>)}</ul>}
              {result.ai.advice && <p>{result.ai.advice}</p>}
            </section>
          )}

          <section className="card">
            <h3>Respuesta modelo</h3>
            <p className="model" lang={lang}>{result.checked?.correction.best ?? accepted[0]}</p>
            {!toEs && !result.personal && exercise.hint && result.checked?.correction.verdict === 'perfect' &&
              result.checked.correction.best !== accepted[0] && (
              <p className="muted small">También podés usar la estructura de este ejercicio: <b lang="en">{accepted[0]}</b></p>
            )}
            {!result.personal && !!result.checked && <ul className="tips">{result.checked.correction.advice
              .filter((tip) => !result.checked!.correction.why?.some((entry) => entry.explain === tip)).map((tip) => <li key={tip}>{tip}</li>)}</ul>}
            {!!topic?.rules.length && <details>
              <summary>Reglas del tema</summary>
              <ul className="notes">{topic.rules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
            </details>}
          </section>

          {!result.personal && !result.ai && result.checked && <Why correction={result.checked.correction} />}
          {!result.personal && result.outcome && result.outcome !== 'right' && !result.manual &&
            <button type="button" className="secondary" onClick={() => setRewriting(true)}>Escribila bien, sin mirar</button>}

          {exercise.personal && <BankNotes notes={exercise.personal} direction={direction}
            answer={!result.personal && result.outcome !== 'right' ? result.checked?.answer : undefined} />}
          <Pronounce text={english} pastRead={exercise.pastRead} guide={exercise.personal?.pronunciation} />

          {result.manual && !result.outcome && (
            <div className="grade" role="group" aria-label="Autoevaluación">
              <button type="button" onClick={() => finish({ manual: true, outcome: 'unscored', selfRating: 'right' })}>La tenía bien</button>
              <button type="button" onClick={() => finish({ manual: true, outcome: 'unscored', selfRating: 'close' })}>Casi</button>
              <button type="button" onClick={() => finish({ manual: true, outcome: 'unscored', selfRating: 'wrong' })}>A repasar</button>
            </div>
          )}

          {!result.personal && <button type="button" className="chip flag" aria-pressed={state.flagged.includes(exercise.id)}
            onClick={() => void update((latest) => ({ flagged: latest.flagged.includes(exercise.id)
              ? latest.flagged.filter((id) => id !== exercise.id) : [...latest.flagged, exercise.id].slice(-100) }))}>
            {state.flagged.includes(exercise.id) ? 'Marcada: no vuelve ✓' : 'Esta frase suena rara'}
          </button>}
          <SavedFindings findings={findings} stamp={turn.id} />
          {!result.manual && !!result.outcome && !consultationsSaved && (
            <details className="card">
              <summary>¿Usaste el traductor en algo?</summary>
              <Marker text={toEs ? source : result.checked?.answer ?? ''} marks={marks} onChange={setMarks} label="Marcar lo consultado" />
              <button type="button" disabled={saving || !markedFragments(toEs ? source : result.checked?.answer ?? '', marks).length}
                onClick={() => void saveConsultations()}>Guardar lo que marqué</button>
            </details>
          )}
          {consultationsSaved && <p className="muted small" role="status">Guardado como práctica con ayuda.</p>}
          <AddDifficulty sentence={toEs ? english : source} english={english} spanish={exercise.es[0]} origin={'ex:' + exercise.id} />

          <button type="button" className="primary" disabled={!result.outcome || saving} onClick={onNext}>Siguiente</button>
        </div>
      )}
    </main>
  );
}

