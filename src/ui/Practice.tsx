import { useEffect, useRef, useState } from 'react';
import { conceptById } from '../content/lab-concepts';
import { situationById } from '../content/situations';
import { topicById } from '../content/topics';
import { findFreshExercise, nextExercise, promptSeen, sourceFor, textsFor, TOPIC_IDS, lineById } from '../domain/bank';
import { correct, hasNegation, type Correction, type IssueType } from '../domain/correct';
import { consultedFindings } from '../domain/lab/analyze';
import { bilingualPair, matchesComprehension } from '../domain/lab/comprehension';
import { addFindings, isDue, ranked, type Finding, type SessionMode } from '../domain/lab/model';
import { pick, seeded } from '../domain/rng';
import { chooseTopic, dueRetry, nextReview, type Outcome, type Retry } from '../domain/scheduler';
import type { Direction, Exercise } from '../domain/types';
import { explainError, review, transcribe, type AiReview } from '../services/ai';
import { practiceFindings, recordPractice, type PracticeEvent } from '../services/lab';
import { markTranslationAssisted, newAttemptId, recordTranslation, skillKey } from '../services/progress';
import { dayKey, loadAi, type State } from '../services/storage';
import { AddDifficulty, Marker, markedFragments, SavedFindings, type Marks } from './lab/shared';
import { Handwriting, Listen, Pronounce, RedPen, type HandwritingHandle } from './parts';
import { useStore } from './store';
import { TopicIntro } from './TopicIntro';
import { Conversation } from './Conversation';
import { Icon } from './icons';

export type Session = { mode: 'mix' } | { mode: 'topic'; topicId: string } | { mode: 'texts' } | { mode: 'review'; target?: Retry } | { mode: 'dictation' } | { mode: 'exam' } | { mode: 'conversation' } |
  { mode: 'lab'; kind: SessionMode; itemId?: string } | { mode: 'import' };
type TranslationSession = Exclude<Session, { mode: 'conversation' } | { mode: 'dictation' } | { mode: 'exam' } | { mode: 'lab' } | { mode: 'import' }>;

interface Turn {
  id: string;
  exercise: Exercise;
  direction: Direction;
  purpose: 'new' | 'review' | 'repeat' | 'difficulty';
  target?: Retry;
}

const PURPOSE = { new: 'Frase nueva', review: 'Repaso de un error', repeat: 'Repaso del banco', difficulty: 'De tus dificultades' };
export const FOCUS_LABELS: Record<IssueType, string> = {
  meaning: 'Sentido de la frase', form: 'Forma verbal', order: 'Orden de palabras',
  tilde: 'Acentuación', typo: 'Ortografía', word: 'Elección de palabras',
  missing: 'Palabras omitidas', extra: 'Palabras de más',
};

function draw(state: State, session: TranslationSession, previous?: Turn): Turn | null {
  const seed = Math.floor(Math.random() * 2 ** 31);
  const rng = seeded(seed);
  const seen = new Set(state.seen);
  const now = Date.now();
  const configured = state.direction === 'mixed' ? undefined : state.direction;
  let direction = configured ?? (rng() < 0.5 ? 'en-es' : 'es-en');
  const start = (exercise: Exercise, purpose: Turn['purpose'], target?: Retry): Turn => ({
    id: newAttemptId(), exercise, direction, purpose, target,
  });
  const previousId = previous?.exercise.id;
  const topics = session.mode === 'topic' ? [session.topicId] : TOPIC_IDS;
  const options = () => ({ direction, previousId });
  const drawText = (topicId?: string) => {
    const texts = textsFor(topicId);
    const fresh = texts.filter((exercise) => !promptSeen(exercise, direction, seen));
    const alternatives = texts.filter((exercise) => exercise.id !== previousId);
    return fresh.length ? pick(rng, fresh) : pick(rng, alternatives.length ? alternatives : texts);
  };
  if (session.mode === 'texts') {
    const text = drawText();
    return start(text, promptSeen(text, direction, seen) ? 'repeat' : 'new');
  }

  const retry = session.mode === 'review'
    ? (!previous && session.target) || nextReview(state.retries, state.answered, now, previous?.target, !previous)
    : dueRetry(state.retries, state.answered, topics, now, configured);
  if (retry) {
    direction = retry.direction ?? direction;
    const line = retry.line ? lineById(retry.topicId, retry.line) : undefined;
    if (line) return start(line, 'review', retry);
    if (retry.cue === 'negation') {
      const matches = (exercise: Exercise) => hasNegation(exercise.en[0], 'en');
      const negative = findFreshExercise(retry.topicId, seen, seed, { ...options(), patternId: retry.patternId, matches }) ??
        findFreshExercise(retry.topicId, seen, seed, { ...options(), matches });
      if (negative) return start(negative, 'review', retry);
    }
    if (retry.patternId.endsWith('.text') && textsFor(retry.topicId).length) {
      const alternate = textsFor(retry.topicId).filter((exercise) => exercise.id !== previousId && !promptSeen(exercise, direction, seen));
      const exercise = alternate.length ? pick(rng, alternate) : findFreshExercise(retry.topicId, seen, seed, options()) ?? drawText(retry.topicId);
      return start(exercise, 'review', retry);
    }
    const exercise = nextExercise(retry.topicId, seen, seed, retry.patternId, options());
    return start(exercise, 'review', retry);
  }
  if (session.mode === 'review') return null;

  // De vez en cuando aparece una frase nueva con una estructura que tenés pendiente.
  if (session.mode === 'mix' && rng() < 0.3) {
    const pending = ranked(state.lab.items.filter((item) => isDue(item, now) && (direction === 'en-es'
      ? /^understand:(?:negation|quantity|modality|tense)$/.test(item.key) : conceptById(item.conceptId)?.match)), now);
    for (const item of pending.slice(0, 3)) {
      const match = conceptById(item.conceptId)?.match;
      const from = Math.floor(rng() * topics.length);
      for (const candidate of [...topics.slice(from), ...topics.slice(0, from)]) {
        const exercise = findFreshExercise(candidate, seen, seed, { ...options(), matches: (e) => direction === 'en-es'
          ? matchesComprehension(item.key, e.en[0]) : !!match?.test(e.en[0]) });
        if (exercise) return start(exercise, 'difficulty');
      }
    }
  }

  const skills = Object.fromEntries(topics.map((topic) => [topic, state.directionSkills[skillKey(topic, direction)] ?? state.skills[topic]]));
  const topic = chooseTopic(topics, skills, previous?.exercise.topicId, now, rng);
  for (const candidate of [topic, ...topics.filter((item) => item !== topic)]) {
    const exercise = findFreshExercise(candidate, seen, seed, options());
    if (exercise) return start(exercise, 'new');
  }
  return start(nextExercise(topic, seen, seed, undefined, options()), 'repeat');
}

const toOutcome = (c: Correction): Outcome =>
  c.verdict === 'wrong' ? 'wrong' : c.verdict === 'perfect' ? 'right' : 'close';

function hintFor(correction: Correction): string {
  const categories = correction.issues.map((issue) => issue.type);
  if (categories.includes('meaning')) return 'Revisá si se conserva el sentido. Prestá atención a la negación, la cantidad y lo que se afirma.';
  if (categories.includes('form')) return 'Buscá el verbo principal. Comprobá su tiempo y quién realiza la acción.';
  if (categories.includes('order')) return 'Probá cambiar el orden de las palabras.';
  if (categories.includes('missing') || categories.includes('extra')) return 'Compará las ideas con el original. Puede faltar o sobrar una parte.';
  return 'Revisá las palabras elegidas y si transmiten la misma idea que la consigna.';
}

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

export function Practice({ session, onExit }: { session: TranslationSession; onExit: () => void }) {
  const { state, update } = useStore();
  const [turn, setTurn] = useState(() => draw(state, session));
  const [mode, setMode] = useState(state.entryMode);
  const [intro, setIntro] = useState(session.mode === 'topic');
  const [talk, setTalk] = useState<number | null>(null);
  if (talk !== null && session.mode === 'topic' && situationById(session.topicId)) {
    return <Conversation topicId={session.topicId} index={talk} onExit={() => setTalk(null)} />;
  }
  if (intro && session.mode === 'topic') {
    return <TopicIntro topicId={session.topicId} onExit={onExit} onTalk={setTalk} onStart={() => { setIntro(false); window.scrollTo(0, 0); }} />;
  }
  if (!turn) {
    return <main className="screen">
      <header className="title"><h1>Repaso terminado</h1></header>
      <p className="card">Por ahora no quedan errores pendientes de repaso inmediato.</p>
      <button type="button" className="primary" onClick={onExit}>Volver</button>
    </main>;
  }
  return <ExerciseTurn key={turn.id} turn={turn} mode={mode} onMode={(value) => {
    setMode(value);
    void update(() => ({ entryMode: value }));
  }} onExit={onExit}
    onNext={() => { setTurn(draw(state, session, turn)); window.scrollTo(0, 0); }} />;
}

function ExerciseTurn({ turn, mode, onMode, onExit, onNext }: {
  turn: Turn;
  mode: 'keyboard' | 'hand';
  onMode: (value: 'keyboard' | 'hand') => void;
  onExit: () => void;
  onNext: () => void;
}) {
  const { state, update } = useStore();
  const [text, setText] = useState('');
  const [hasInk, setHasInk] = useState(false);
  const [transcribed, setTranscribed] = useState(false);
  const [manualText, setManualText] = useState(false);
  const [notice, setNotice] = useState('');
  const [first, setFirst] = useState<Checked | null>(null);
  const [checked, setChecked] = useState<Checked | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState<'reading' | 'reviewing' | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const request = useRef<AbortController | null>(null);
  const recorded = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const handwriting = useRef<HandwritingHandle>(null);
  const [config] = useState(loadAi);
  const [marks, setMarks] = useState<Marks>({});
  const [findings, setFindings] = useState<Finding[]>([]);
  const [consultationsSaved, setConsultationsSaved] = useState(false);

  const { exercise, direction } = turn;
  const toEs = direction === 'en-es';
  const lang = toEs ? 'es' : 'en';
  const source = sourceFor(exercise, direction);
  const accepted = toEs ? exercise.es : exercise.en;
  const personal = state.accepted[exercise.id + ':' + direction] ?? [];
  const topic = topicById(exercise.topicId);
  const english = exercise.en[0];
  const textMode = mode === 'keyboard' || transcribed || manualText;

  useEffect(() => {
    heading.current?.focus();
    return () => request.current?.abort();
  }, []);

  useEffect(() => {
    if (transcribed || manualText) input.current?.focus();
  }, [transcribed, manualText]);

  const hasResult = !!result;
  useEffect(() => {
    if (hasResult) feedback.current?.focus();
  }, [hasResult]);

  function finish(value: Result) {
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
    void update((latest) => ({ lab: recordPractice(latest.lab, event, turn.id, at), ...recordTranslation(latest, {
      exercise,
      answer,
      best: reviewed?.corrected || value.checked?.correction.best || accepted[0],
      target: turn.target,
      personalVariant: value.personal,
      selfRating: value.selfRating,
      cue: negation ? 'negation' : undefined,
      attempt: {
        id: turn.id, at, topicId: exercise.topicId, direction, focus, outcome, guided: helped,
        review: !!turn.target, channel: value.manual || mode === 'hand' ? 'hand' : 'keyboard',
      },
    }) })).catch(() => setError('No se pudo guardar el intento.')).finally(() => setSaving(false));
  }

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
          direction, topic: topic.title, source, reference: accepted[0], answer: currentAnswer,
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

  return (
    <main className="screen">
      <header className="bar">
        <button type="button" className="icon" onClick={() => { request.current?.abort(); onExit(); }} aria-label="Salir de la práctica"><Icon name="close" /></button>
        <span className="topic">{topic.title}</span>
        <span className="count" aria-label={'Respuestas de hoy: ' + today + ' de ' + state.goal}>{today}/{state.goal}</span>
      </header>
      <div className="goalbar" aria-hidden="true"><span style={{ width: Math.min(today / state.goal, 1) * 100 + '%' }} /></div>

      <section className="card prompt">
        <p className="way">
          <b aria-hidden="true">{toEs ? 'EN → ES' : 'ES → EN'}</b>
          <span>{toEs ? 'Traducí al español' : 'Traducí al inglés'}. {exercise.kind === 'text' && turn.purpose === 'new' ? 'Texto nuevo' : PURPOSE[turn.purpose]}</span>
        </p>
        <h1 ref={heading} tabIndex={-1} lang={toEs ? 'en' : 'es'} className={exercise.kind === 'text' ? 'long' : ''}>{source}</h1>
        {!toEs && exercise.hint && <p className="muted small">{exercise.hint}</p>}
        {toEs && <Listen text={english} />}
      </section>

      <div className="segmented" role="group" aria-label="Forma de escribir">
        <button type="button" aria-pressed={mode === 'keyboard'} disabled={hasResult || !!busy} onClick={() => changeMode('keyboard')}><Icon name="keyboard" />Teclado</button>
        <button type="button" aria-pressed={mode === 'hand'} disabled={hasResult || !!busy} onClick={() => changeMode('hand')}><Icon name="pen" />A mano</button>
      </div>

      <Handwriting ref={handwriting} hidden={mode !== 'hand'} long={exercise.kind === 'text'} onChange={setHasInk}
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

      {textMode && (
        <form onSubmit={(event) => { event.preventDefault(); checkText(); }}>
          <label className="sr-only" htmlFor="answer">{transcribed ? 'Transcripción editable' : 'Tu traducción'}</label>
          <textarea ref={input} id="answer" className="paper" rows={exercise.kind === 'text' ? 7 : 3} value={text}
            readOnly={hasResult || !!busy} maxLength={1500} lang={lang} autoCapitalize="sentences" autoCorrect="off"
            spellCheck={false} autoComplete="off" placeholder="Escribí acá…"
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && exercise.kind !== 'text') {
                event.preventDefault();
                if (!sameChecked) checkText();
              }
            }}
          />
          {!hasResult && (toEs || text.trim()) && (
            <details className="card">
              <summary>No sabía / usé traductor{Object.keys(marks).length ? ' ✓' : ''}</summary>
              <p className="muted small">{toEs ? 'Tocá en la consigna lo que no entendías.' : 'Tocá en tu respuesta lo que tuviste que buscar.'} Se guarda para repasar aunque esté bien.</p>
              <Marker text={toEs ? source : text} marks={marks} onChange={setMarks} label="Marcar lo consultado" />
            </details>
          )}

          {!hasResult && <button type="submit" className="primary" disabled={!text.trim() || sameChecked || !!busy}>
            {first ? 'Volver a corregir' : transcribed ? 'Confirmar y corregir' : 'Corregir'}
          </button>}
        </form>
      )}

      {error && <p className="banner" role="alert">{error}</p>}

      {checked && !hasResult && textMode && (
        <section className="card" aria-live="polite">
          <h2>Probá una vez más</h2>
          <p>{hintFor(checked.correction)}</p>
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

      {result && (
        <div ref={feedback} tabIndex={-1} className="feedback" aria-live="polite">
          {result.personal ? <p className="card">Variante personal guardada para esta consigna. Intento sin nota.</p> :
            result.checked && !result.ai && <RedPen correction={result.checked.correction} />}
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
            {!result.personal && !!result.checked?.correction.advice.length && <ul className="tips">{result.checked.correction.advice.map((tip) => <li key={tip}>{tip}</li>)}</ul>}
            <details>
              <summary>Reglas del tema</summary>
              <ul className="notes">{topic.rules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
            </details>
          </section>

          <Pronounce text={english} pastRead={exercise.pastRead} />

          {result.manual && !result.outcome && (
            <div className="grade" role="group" aria-label="Autoevaluación">
              <button type="button" onClick={() => finish({ manual: true, outcome: 'unscored', selfRating: 'right' })}>La tenía bien</button>
              <button type="button" onClick={() => finish({ manual: true, outcome: 'unscored', selfRating: 'close' })}>Casi</button>
              <button type="button" onClick={() => finish({ manual: true, outcome: 'unscored', selfRating: 'wrong' })}>A repasar</button>
            </div>
          )}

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

