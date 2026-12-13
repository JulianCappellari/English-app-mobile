import { useEffect, useRef, useState } from 'react';
import { FavHead } from '../Fav';
import { conceptById } from '../../content/lab-concepts';
import { sheetFor } from '../../content/lab-words';
import { analyzeAnswer, consultedFindings } from '../../domain/lab/analyze';
import { bilingualPair } from '../../domain/lab/comprehension';
import { alignSentences } from '../../domain/lab/importer';
import { addFindings, recordReview, sessionItems, SESSION_LABELS, voidReview, type Difficulty, type Finding, type SessionMode } from '../../domain/lab/model';
import { evaluate, nextTask, splitSentences, tasksFor, type Evaluation, type Task } from '../../domain/lab/tasks';
import { explainError, transcribe } from '../../services/ai';
import { newAttemptId } from '../../services/progress';
import { loadAi } from '../../services/storage';
import { Handwriting, Listen, Pronounce, RedPen, type HandwritingHandle } from '../parts';
import { useStore } from '../store';
import { ConceptHelp, Marker, markedFragments, SavedFindings, type Marks } from './shared';
import { Icon } from '../icons';

interface Step { tasks: Task[]; paragraph: boolean }

function plan(items: Difficulty[], paragraph: boolean, generated: Parameters<typeof nextTask>[1]): Step[] {
  const tasks = items.flatMap((item) => nextTask(item, generated) ?? []);
  if (!paragraph) return tasks.map((task) => ({ tasks: [task], paragraph: false }));
  const sentences = tasks.filter((task) => task.activity === 'sentence' && !task.say).slice(0, 3);
  return sentences.length > 1 ? [{ tasks: sentences, paragraph: true }] : [];
}

export function LabSession({ kind, itemId, onExit }: { kind: SessionMode; itemId?: string; onExit: () => void }) {
  const { state } = useStore();
  const [steps] = useState(() => {
    const eligible = state.lab.items.filter((item) => tasksFor(item, state.lab.generated).length > 0);
    const items = itemId ? eligible.filter((item) => item.id === itemId) : sessionItems({ ...state.lab, items: eligible }, kind, Date.now());
    return plan(items, kind === 'paragraph', state.lab.generated);
  });
  const [index, setIndex] = useState(0);
  const [tally, setTally] = useState<{ right: number; alone: number; total: number }>({ right: 0, alone: 0, total: 0 });
  const step = steps[index];

  if (!step) {
    return (
      <main className="screen">
        <header className="title"><h1>{steps.length ? 'Repaso terminado' : 'No hay nada para este repaso'}</h1></header>
        <section className="card">
          {steps.length ? <>
            <p><b>{tally.right}</b> de {tally.total} bien · <b>{tally.alone}</b> sin ninguna ayuda.</p>
            <p className="muted small">Sólo los aciertos sin ayuda, en fechas separadas, acercan algo a «Ya lo domino».</p>
          </> : <p>Probá otro tipo de repaso, o agregá el significado a lo que no lo tenga para poder practicarlo.</p>}
        </section>
        <button type="button" className="primary" onClick={onExit}>Volver</button>
      </main>
    );
  }
  return <SessionStep key={index} step={step} title={SESSION_LABELS[kind]} position={`${index + 1}/${steps.length}`} onExit={onExit}
    onDone={(right, alone, total) => {
      setTally((t) => ({ right: t.right + right, alone: t.alone + alone, total: t.total + total }));
      setIndex(index + 1);
      window.scrollTo(0, 0);
    }} />;
}

interface Graded { task: Task; answer: string; evaluation: Evaluation; reviewId: string }

function SessionStep({ step, title, position, onExit, onDone }: {
  step: Step; title: string; position: string; onExit: () => void;
  onDone: (right: number, alone: number, total: number) => void;
}) {
  const { state, update } = useStore();
  const [text, setText] = useState('');
  const [help, setHelp] = useState(false);
  const [marks, setMarks] = useState<Marks>({});
  const [hand, setHand] = useState(state.entryMode === 'hand');
  const [typing, setTyping] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [hasInk, setHasInk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [graded, setGraded] = useState<Graded[] | null>(null);
  const [others, setOthers] = useState<{ findings: Finding[]; stamp: string } | null>(null);
  const [voided, setVoided] = useState<string[]>([]);
  const [startedAt] = useState(Date.now);
  const [config] = useState(loadAi);
  const canvas = useRef<HandwritingHandle>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const request = useRef<AbortController | null>(null);

  useEffect(() => {
    heading.current?.focus();
    return () => request.current?.abort();
  }, []);
  useEffect(() => { if (typing) input.current?.focus(); }, [typing]);

  const first = step.tasks[0];
  const item = state.lab.items.find((entry) => entry.id === first.itemId);
  const lang = first.lang;
  const showText = !hand || typing;
  const instruction = step.paragraph ? 'Escribí el párrafo en inglés' : first.lang === 'es' ? 'Escribí qué entendiste en español' : first.activity === 'recall' ? 'Escribí la expresión en inglés' :
    first.activity === 'recognize' ? '¿Qué significa? Escribilo en español' : 'Traducí al inglés';

  function check(answer: string, gaveUp = false) {
    if (graded || busy) return;
    const stamp = newAttemptId();
    const now = Date.now();
    const parts = step.paragraph ? splitSentences(answer) : [answer];
    const pairs = step.paragraph && parts.length !== step.tasks.length ? alignSentences(parts, step.tasks.map((task) => task.accepted[0])) : null;
    const answers = step.tasks.map((task, i) => pairs ? pairs.filter((pair) => pair.model === task.accepted[0]).map((pair) => pair.mine).join(' ') : parts[i] ?? '');
    const marked = markedFragments(lang === 'en' ? answer : first.prompt, marks);
    const used = help || marked.length > 0 || gaveUp;
    const results = step.tasks.map((task, i) => ({ task, answer: answers[i], evaluation: evaluate(task, answers[i]), reviewId: `${stamp}:${i}` }));
    const keys = new Set(step.tasks.map((task) => state.lab.items.find((entry) => entry.id === task.itemId)?.key));
    // Otros errores de la frase también entran, sin duplicar lo que se está practicando.
    const extra = lang === 'en' && !gaveUp ? results.flatMap((result) => {
      const source = { origin: 'ex:lab:' + result.task.context, sentence: result.task.prompt };
      const analysis = analyzeAnswer(result.answer, result.task.accepted, source);
      return analysis.findings.filter((finding) => finding.occurrence.confidence !== 'low' && !keys.has(finding.key));
    }) : [];
    const consulted = consultedFindings(marked, {
      origin: 'ex:lab:' + first.context, sentence: first.prompt,
      pair: lang === 'es' && first.activity === 'sentence' ? bilingualPair(first.prompt, first.accepted[0]) : undefined,
    });
    const findings = [...consulted, ...(results.every((result) => result.evaluation.outcome === 'right') ? [] : extra)];
    setGraded(results);
    setOthers({ findings, stamp });
    void update((latest) => {
      let lab = latest.lab;
      for (const result of results) {
        lab = recordReview(lab, result.task.itemId, {
          id: result.reviewId, activity: step.paragraph ? 'paragraph' : result.task.activity, context: result.task.context,
          answer: result.answer, outcome: gaveUp ? 'wrong' : result.evaluation.outcome, help: used || !!result.task.original, ms: Math.min(now - startedAt, 3_600_000),
        }, now);
      }
      return { lab: addFindings(lab, findings, stamp, now) };
    });
  }

  async function readHand() {
    const image = canvas.current?.image();
    if (!image || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError('');
    try {
      const read = await transcribe(config, image, lang === 'en' ? 'es-en' : 'en-es', controller.signal);
      if (controller.signal.aborted) return;
      setText(read.transcription);
      setTranscription(read.uncertain || !read.transcription.trim()
        ? 'Hay partes dudosas. Revisá y completá lo que leyó Claude.'
        : 'Revisá lo que leyó Claude. Podés editar la transcripción.');
      setTyping(true);
    } catch (failure) {
      if (!controller.signal.aborted) setError(explainError(failure));
    } finally {
      if (!controller.signal.aborted) { request.current = null; setBusy(false); }
    }
  }

  const outcomes = graded?.map((result) => voided.includes(result.reviewId) ? null : result) ?? [];
  const counted = outcomes.filter((result) => result !== null);
  const helped = help || markedFragments(lang === 'en' ? text : first.prompt, marks).length > 0;

  return (
    <main className="screen">
      <header className="bar">
        <button type="button" className="icon" aria-label="Salir del repaso" onClick={onExit}><Icon name="close" /></button>
        <span className="topic">{title}</span>
        <span className="count">{position}</span>
      </header>

      <section className="card prompt">
        <FavHead from="Mis dificultades"
          en={step.tasks.map((task) => lang === 'en' ? task.accepted[0] : task.prompt).join(' ')}
          es={first.say ? item?.meaning : step.tasks.map((task) => lang === 'en' ? task.prompt : task.accepted[0]).join(' ')}>
          <p className="muted small">{instruction}</p>
        </FavHead>
        <h1 ref={heading} tabIndex={-1} lang={lang === 'en' ? 'es' : 'en'} className={step.paragraph ? 'long' : ''}>{step.tasks.map((task) => task.prompt).join(' ')}</h1>
        {first.say && !graded && <Listen key={first.say} text={first.say} lang={state.accent} hideTranscript />}
      </section>

      {!graded && <>
        <div className="segmented" role="group" aria-label="Forma de escribir">
          <button type="button" aria-pressed={!hand} onClick={() => setHand(false)}><Icon name="keyboard" />Teclado</button>
          <button type="button" aria-pressed={hand} onClick={() => setHand(true)}><Icon name="pen" />A mano</button>
        </div>
        <Handwriting ref={canvas} hidden={!hand} long={step.paragraph} onChange={setHasInk} disabled={busy || typing} />
        {hand && !typing && <div className="row">
          {config.key && <button type="button" className="primary" disabled={!hasInk || busy} onClick={() => void readHand()}>{busy ? 'Leyendo tu letra…' : 'Leer mi letra'}</button>}
          <button type="button" className="secondary" disabled={!hasInk || busy} onClick={() => setTyping(true)}>Pasar mi respuesta a texto</button>
        </div>}
        {showText && <form onSubmit={(event) => { event.preventDefault(); if (text.trim()) check(text); }}>
          {transcription && <p className="muted small" role="status">{transcription}</p>}
          <label className="sr-only" htmlFor="answer">Tu respuesta</label>
          <textarea ref={input} id="answer" className="paper" rows={step.paragraph ? 7 : 3} value={text} maxLength={1500} lang={lang} autoCorrect="off" autoComplete="off"
            spellCheck={false} placeholder="Escribí acá…" onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && !step.paragraph) { e.preventDefault(); if (text.trim()) check(text); }
            }} />
          <button type="submit" className="primary" disabled={!text.trim()}>{transcription ? 'Confirmar y corregir' : 'Corregir'}</button>
        </form>}
        {error && <p className="banner" role="alert">{error}</p>}
        {((lang === 'en' && text.trim() && showText) || lang === 'es') && <details className="card">
          <summary>No sabía / usé traductor{markedFragments(lang === 'en' ? text : first.prompt, marks).length ? ' ✓' : ''}</summary>
          <Marker text={lang === 'en' ? text : first.prompt} marks={marks} onChange={setMarks} label="Marcar lo consultado" />
        </details>}
        <div className="row">
          {item && !step.paragraph && <button type="button" className="secondary" disabled={help} onClick={() => setHelp(true)}>Ver ayuda</button>}
          <button type="button" className="secondary" disabled={busy} onClick={() => check('', true)}>No lo sé</button>
        </div>
        {help && item && <section className="card" aria-live="polite">
          <p className="muted small">Con ayuda cuenta como práctica, no como recordado.</p>
          <p className="rule">{conceptById(item.conceptId)?.rule ?? sheetFor(item.title)?.note ?? (first.activity === 'recognize' ? item.title : `Empieza con «${(first.say ? first.accepted[0].slice(0, 1) : item.title.slice(0, 2))}…»`)}</p>
        </section>}
      </>}

      {graded && <div className="feedback" aria-live="polite">
        {graded.map((result) => {
          const target = state.lab.items.find((entry) => entry.id === result.task.itemId);
          const concept = conceptById(target?.conceptId);
          const sheet = target && sheetFor(target.title);
          const void_ = voided.includes(result.reviewId);
          const right = result.evaluation.outcome === 'right';
          return (
            <section key={result.reviewId} className="card">
              {void_ ? <p>Corrección anulada: este intento no cuenta.</p> : <>
                {result.answer ? <>
                  <h4>Tu respuesta</h4>
                  <p className="wrote-answer" lang={result.task.lang}>{result.answer}</p>
                  <RedPen correction={result.evaluation.correction} />
                </> : <h2 className="verdict wrong">A repasar</h2>}
                {result.evaluation.targetOnly && <p>Lo que practicabas está bien. Las otras marcas son detalles aparte.</p>}
              </>}
              <h4>Forma adecuada</h4>
              <p className="model" lang={result.task.lang}>{result.task.accepted[0]}</p>
              {result.task.say && <Listen text={result.task.say} lang={state.accent} />}
              {!right && concept && <ConceptHelp concept={concept} repeated={(target?.srs.lapses ?? 0) > 0 || (target?.occurrences.length ?? 0) >= 3} />}
              {concept && right && <details><summary>Repasar la regla</summary><ConceptHelp concept={concept} /></details>}
              {sheet && <>
                <p>{sheet.note}</p>
                <ul className="tips">{sheet.uses.map((use) => <li key={use} lang="en">{use}</li>)}</ul>
              </>}
              {target && !concept && !sheet && target.note && <p>{target.note}</p>}
              {!void_ && result.answer && !right && <button type="button" className="chip" onClick={() => {
                setVoided((list) => [...list, result.reviewId]);
                void update((latest) => ({ lab: voidReview(latest.lab, result.task.itemId, result.reviewId) }));
              }}>Mi respuesta estaba bien</button>}
            </section>
          );
        })}
        {others && <SavedFindings findings={others.findings} stamp={others.stamp} />}
        {graded.length === 1 && <Pronounce text={graded[0].task.lang === 'en' ? graded[0].task.accepted[0] : graded[0].task.prompt} />}
        <button type="button" className="primary" onClick={() => onDone(
          counted.filter((result) => result.evaluation.outcome === 'right').length,
          helped ? 0 : counted.filter((result) => result.evaluation.outcome === 'right' && !result.task.original).length,
          counted.length,
        )}>Siguiente</button>
      </div>}
    </main>
  );
}
