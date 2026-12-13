import { useEffect, useMemo, useRef, useState } from 'react';
import { catalogTopic, catalogTopics, catalogWords } from '../domain/catalog';
import type { Step } from '../domain/coach';
import { ERROR_LABELS } from '../domain/errors';
import { daysLeft, EXAM_MINUTES, examPlan, type BlockKind } from '../domain/exam-plan';
import { errorTrends, recentDays } from '../domain/history';
import { isDue } from '../domain/lab/model';
import { reviewLimit, sameDay, spread } from '../domain/load';
import { workshopTasks } from '../domain/workshop';
import { ENOUGH_RECALLS, recallPace, retention, type Skill } from '../domain/scheduler';
import type { Direction } from '../domain/types';
import { canReview } from '../services/practice-plan';
import { DICTATION_LEVELS, dictationLevel } from '../domain/coach';
import { reviewForMistake, skillKey, wordStats } from '../services/progress';
import { studyAdvice } from '../services/study-advice';
import { calibration } from '../domain/calibration';
import { backupDue, downloadJson, exportBackup } from '../services/backup';
import { isoDay } from '../domain/history';
import { buildLesson, estimateMinutes } from '../domain/lesson';
import { levelLabel } from '../domain/placement';
import { ENOUGH_ANSWERS, reportText, weeklyReport } from '../domain/report';
import { speechSupported } from '../services/speech-recognition';
import { currentStreak, dayKey, discardRescued, GOALS, initialState, loadAi, MODELS, parseBackup, rescued, saveAi, type State } from '../services/storage';
import { FOCUS_LABELS, type Session } from './Practice';
import { useStore } from './store';
import { Icon } from './icons';

const GROUPS = ['Unidades', 'Grammar Bank', 'Gramática básica', 'Conectores', 'Vocabulario', 'Viaje a Londres', 'Situaciones', 'Mis temas'] as const;
const current = (s?: Skill) => retention(s, Date.now());

function Meter({ value, label }: { value: number; label: string }) {
  return (
    <span className="meter" role="meter" aria-label={label} aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}>
      <span style={{ width: `${Math.round(value * 100)}%` }} />
    </span>
  );
}

/** Busca sin distinguir mayúsculas ni tildes. */
const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

function Ring({ done, goal }: { done: number; goal: number }) {
  const length = 2 * Math.PI * 42;
  return (
    <span className="ring" role="meter" aria-label="Objetivo diario" aria-valuenow={Math.min(done, goal)} aria-valuemin={0} aria-valuemax={goal}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle className="track" cx="50" cy="50" r="42" />
        {done > 0 && <circle className="done" cx="50" cy="50" r="42" strokeDasharray={length} strokeDashoffset={length * (1 - Math.min(done / goal, 1))} />}
      </svg>
      <b>{done}<small>{done > goal ? 'hoy' : `de ${goal}`}</small></b>
    </span>
  );
}

const WAYS = [['es-en', 'ES → EN', 'Español a inglés'], ['en-es', 'EN → ES', 'Inglés a español'], ['mixed', 'Mezclado', 'Los dos sentidos']] as const;

export function Home({ start, openWords }: { start: (s: Session) => void; openWords: (direction: Direction) => void }) {
  const { state, update } = useStore();
  const [query, setQuery] = useState('');
  const [clock, refreshClock] = useState(Date.now);
  useEffect(() => {
    const refresh = () => refreshClock(Date.now());
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  const done = state.today.day === dayKey() ? state.today.count : 0;
  const left = Math.max(state.goal - done, 0);
  const streak = currentStreak(state);
  const { step: suggestion, weak, direction, wordDirection, dueErrors: due, dueInDirection, hasReview } =
    useMemo(() => studyAdvice(state, Math.max(clock, Date.now())), [clock, state]);
  const today = isoDay(clock);
  const lesson = state.lesson?.day === today ? state.lesson : null;
  const minutes = useMemo(() => lesson ? estimateMinutes(lesson.items.slice(lesson.done), state.attempts)
    : estimateMinutes(buildLesson(state, clock, 1), state.attempts), [lesson, clock, state]);
  const lessonLabel = !lesson ? `Clase de hoy · ${minutes} min`
    : lesson.done >= lesson.items.length ? 'Clase de hoy hecha ✓' : `Seguir la clase · ${minutes} min`;
  const olderReview = hasReview ? undefined : state.mistakes.map((mistake) => reviewForMistake(state, mistake))
    .find((target) => canReview(target, state.bank));
  const follow = (step: Step) => {
    if (step.kind === 'words') openWords(wordDirection);
    else if (step.kind === 'errors') start({ mode: 'review', direction });
    else if (step.kind === 'difficulties') start({ mode: 'lab', kind: 'smart' });
    else if (step.kind === 'topic') start({ mode: 'topic', topicId: step.topicId });
    else start({ mode: 'conversation' });
  };
  const catalog = catalogTopics(state.bank);
  const needle = fold(query.trim());
  const matchingTopics = useMemo(() => {
    const ids = new Set<string>();
    if (!needle) return ids;
    for (const entries of [state.bank.words, state.bank.sentences, state.bank.texts]) {
      for (const entry of entries) {
        if ([...entry.en, ...entry.es].some((text) => fold(text).includes(needle))) ids.add(entry.topicId);
      }
    }
    return ids;
  }, [needle, state.bank]);
  const found = needle ? catalog.filter((t) => matchingTopics.has(t.id) || fold(`${t.title} ${t.group}`).includes(needle)) : null;
  const topicRow = (t: (typeof catalog)[number]) => (
    <button key={t.id} type="button" className="row-link" onClick={() => start({ mode: 'topic', topicId: t.id })}>
      <span>{t.title}</span>
      <Icon name="chevron" size={18} />
    </button>
  );
  return (
    <main className="screen">
      <header className="masthead">
        <h1 tabIndex={-1}>Mi cuaderno</h1>
        <p className="streak"><Icon name="flame" />{streak ? `Racha: ${streak} ${streak === 1 ? 'día' : 'días'}` : 'Empezá tu racha hoy'}</p>
      </header>

      <section className="hero">
        <Ring done={done} goal={state.goal} />
        <div>
          <h2>{!left ? 'Objetivo cumplido' : done ? `Te faltan ${left}` : 'Tu práctica de hoy'}</h2>
          <p>Repaso, la regla del día, práctica, tu propia frase y oído.</p>
        </div>
        <button type="button" className="primary" onClick={() => start({ mode: 'lesson' })}>{lessonLabel}</button>
        <button type="button" className="secondary" onClick={() => start({ mode: 'mix' })}>Practicar libre</button>
      </section>

      {backupDue(state, clock) && (
        <section className="card">
          <h2>Guardá una copia</h2>
          <p className="muted small">Tu progreso vive solo en este teléfono.</p>
          <button type="button" className="secondary" onClick={() => void exportBackup(state).then((ok) => {
            if (ok) void update((latest) => ({ backup: { at: Date.now(), answered: latest.answered } }));
          })}>Exportar respaldo</button>
        </section>
      )}

      <div className="segmented three" role="group" aria-label="Sentido de la traducción">
        {WAYS.map(([id, label, name]) => (
          <button key={id} type="button" aria-pressed={state.direction === id} aria-label={name}
            onClick={() => void update(() => ({ direction: id }))}>{label}</button>
        ))}
      </div>

      {suggestion && (
        <button type="button" className="action suggested" onClick={() => follow(suggestion)}>
          <Icon name="target" size={26} />
          <span>
            <small>Te conviene ahora</small>
            {suggestion.title}
            <small>{suggestion.reason}</small>
          </span>
          <Icon name="chevron" size={18} />
        </button>
      )}

      {(suggestion?.kind !== 'errors' || due > dueInDirection) && (hasReview || olderReview) && (
        <button type="button" className="action" onClick={() => start({ mode: 'review', target: olderReview })}>
          <Icon name="repeat" size={26} />
          <span>
            Practicar mis errores
            <small>{due ? 'Hay para repasar ahora' : 'Volvé sobre una dificultad reciente'}</small>
          </span>
          {!!due && <span className="badge">{due}</span>}
        </button>
      )}

      {state.exam && <ExamCard start={start} openWords={openWords} now={clock} />}

      <button type="button" className="action" onClick={() => start({ mode: 'grammar' })}>
        <Icon name="text" size={26} />
        <span>Gramática<small>Reglas, errores típicos y práctica</small></span>
        <Icon name="chevron" size={18} />
      </button>

      <details className="card group">
      <summary>Más formas de practicar</summary>
      <div className="stack">
      {!!workshopTasks(state.mistakes, state.workshop, clock, 1).length && (
        <button type="button" className="action" onClick={() => start({ mode: 'workshop' })}>
          <Icon name="pen" size={26} />
          <span>Taller de errores<small>Con las frases que te salieron mal</small></span>
          <Icon name="chevron" size={18} />
        </button>
      )}

      <button type="button" className="action" onClick={() => start({ mode: 'contrasts' })}>
        <Icon name="repeat" size={26} />
        <span>Contrastes<small>since o for, make o do y los que cruzás vos</small></span>
        <Icon name="chevron" size={18} />
      </button>

      <button type="button" className="action" onClick={() => start({ mode: 'conversation' })}>
        <Icon name="chat" size={26} />
        <span>
          Conversaciones
          <small>Hotel, restaurante, farmacia, teléfono…</small>
        </span>
        <Icon name="chevron" size={18} />
      </button>
      <div className="tiles">
        <button type="button" className="tile" onClick={() => start({ mode: 'exam' })}>
          <Icon name="exam" size={26} />Examen B2<small>Con reloj</small>
        </button>
        <button type="button" className="tile" onClick={() => start({ mode: 'texts' })}>
          <Icon name="text" size={26} />Textos<small>Cortos</small>
        </button>
        <button type="button" className="tile" onClick={() => start({ mode: 'dictation' })}>
          <Icon name="headphones" size={26} />Dictado<small>De oído</small>
        </button>
      </div>

      <button type="button" className="action" onClick={() => start({ mode: 'writing' })}>
        <Icon name="pen" size={26} />
        <span>Redacción<small>Correo, reseña u opinión de 80 a 140 palabras</small></span>
        <Icon name="chevron" size={18} />
      </button>
      <button type="button" className="action" onClick={() => start({ mode: 'reading' })}>
        <Icon name="text" size={26} />
        <span>Comprensión<small>Leé o escuchá y respondé</small></span>
        <Icon name="chevron" size={18} />
      </button>
      <button type="button" className="action" onClick={() => start({ mode: 'bank' })}>
        <Icon name="words" size={26} />
        <span>Mi banco<small>Importá palabras, frases, textos y temas</small></span>
        <Icon name="chevron" size={18} />
      </button>
      </div>
      </details>

      {!!weak.length && (
        <>
          <h2>Para pulir</h2>
          {weak.map(({ id, title, value }) => (
            <button key={id} type="button" className="card link" onClick={() => start({ mode: 'topic', topicId: id })}>
              <strong>{title}</strong>
              <Meter value={value} label="Dominio" />
            </button>
          ))}
        </>
      )}

      <h2>Elegir tema</h2>
      <label className="search">
        <Icon name="search" size={20} />
        <span className="sr-only">Buscar tema o material importado</span>
        <input type="search" value={query} placeholder="Buscar tema o material importado…" onChange={(event) => setQuery(event.target.value)} />
      </label>
      {found ? (
        <div className="card" aria-live="polite">
          <p className="muted small">{found.length ? `${found.length} ${found.length === 1 ? 'tema' : 'temas'}` : 'Ningún tema coincide. Probá con otra palabra.'}</p>
          {found.map(topicRow)}
        </div>
      ) : GROUPS.map((group) => {
        const topics = catalog.filter((t) => t.group === group);
        if (!topics.length) return null;
        return (
          <details key={group} className="card group">
            <summary>{group}<span className="aside">{topics.length} temas</span></summary>
            {topics.map(topicRow)}
          </details>
        );
      })}
    </main>
  );
}

const BLOCKS: Record<BlockKind, string> = {
  errors: 'errores para repasar', difficulties: 'dificultades', words: 'palabras', sentences: 'frases',
};

function ExamCard({ start, openWords, now }: { start: (s: Session) => void; openWords: (direction: Direction) => void; now: number }) {
  const { state } = useStore();
  const exam = state.exam!;
  const left = daysLeft(exam.date, now);
  if (left < 0) return null;
  const direction: Direction = state.direction === 'mixed' ? 'es-en' : state.direction;
  const words = catalogWords(state.bank).filter(({ id }) => (state.words[`${id}:${direction}`]?.due ?? Infinity) <= now).length;
  const unpractised = catalogTopics(state.bank).filter(({ id }) => !state.skills[id]).length;
  const plan = examPlan(exam, {
    errors: state.retries.filter((target) => canReview(target, state.bank) && target.dueAt !== undefined && target.dueAt <= now).length,
    difficulties: spread(state.lab.items.filter((item) => isDue(item, now)).length,
      state.lab.items.filter((item) => item.srs.lastAt && sameDay(item.srs.lastAt, now)).length, reviewLimit(state.goal)).today,
    words,
  }, unpractised, now);
  const open = (kind: BlockKind) => {
    if (kind === 'words') openWords(direction);
    else if (kind === 'errors') start({ mode: 'review' });
    else if (kind === 'difficulties') start({ mode: 'lab', kind: 'smart' });
    else start({ mode: 'mix' });
  };
  return (
    <section className="card">
      <h2>{left === 0 ? 'Hoy es el examen' : `Faltan ${left} ${left === 1 ? 'día' : 'días'} para el examen`}</h2>
      <p className="muted small">Plan de hoy, {exam.minutes} minutos (tiempos estimados):</p>
      {plan.blocks.map((block) => (
        <button key={block.kind} type="button" className="row-link" onClick={() => open(block.kind)}>
          <span>{block.count} {BLOCKS[block.kind]} · {block.minutes} min</span>
          <Icon name="chevron" size={18} />
        </button>
      ))}
      {!!plan.topicsPerDay && <p className="muted small">Quedan {unpractised} temas sin practicar: unos {plan.topicsPerDay} por día para verlos antes de la última semana.</p>}
      {left <= 14 && <button type="button" className="chip" onClick={() => start({ mode: 'exam' })}>Hacer un simulacro</button>}
    </section>
  );
}

export function Progress({ start }: { start: (s: Session) => void }) {
  const { state } = useStore();
  const [direction, setDirection] = useState<'all' | 'en-es' | 'es-en'>('all');
  const reviewed = state.attempts.filter((attempt) => attempt.review && (attempt.channel === 'keyboard' || attempt.channel === 'hand') && !attempt.guided && attempt.outcome !== 'unscored');
  const recalled = reviewed.filter((attempt) => attempt.outcome === 'right').length;
  const dictations = state.attempts.filter((attempt) => attempt.channel === 'dictation');
  const vocabulary = catalogWords(state.bank);
  const catalog = catalogTopics(state.bank);
  const words = ([['es-en', 'Escribiendo en inglés'], ['en-es', 'Escribiendo en español']] as const)
    .map(([id, label]) => ({ label, ...wordStats(state, vocabulary, id, Date.now()) }))
    .filter((entry) => entry.seen);
  const memory = recallPace(state.attempts);
  const errors = errorTrends(state.days, Date.now());
  const history = recentDays(state.days);
  const calibrated = calibration(state.attempts.filter((attempt) => attempt.channel === 'keyboard' || attempt.channel === 'hand'));
  const report = weeklyReport(state, Date.now(), (id) => catalogTopic(state.bank, id)?.title ?? id);
  const tested = state.attempts.filter((attempt) => attempt.predicted !== undefined && attempt.outcome !== 'unscored');
  const expected = Math.round(tested.reduce((sum, attempt) => sum + attempt.predicted!, 0) / (tested.length || 1) * 100);
  const got = Math.round(tested.filter((attempt) => attempt.outcome === 'right').length / (tested.length || 1) * 100);
  return (
    <main className="screen">
      <header className="title">
        <h1 tabIndex={-1}>Progreso</h1>
        <p className="muted">{state.answered} respuestas en total</p>
      </header>

      <section className="card">
        <h2>Tu nivel</h2>
        {state.placement
          ? <p>Estimado: <b>{levelLabel(state.placement)}</b> <span className="muted small">(prueba del {new Date(state.placement.at).toLocaleDateString('es-AR')})</span></p>
          : <p className="muted">Todavía no hiciste la prueba de nivel.</p>}
        <button type="button" className="secondary" onClick={() => start({ mode: 'placement' })}>{state.placement ? 'Repetir la prueba' : 'Hacer la prueba'}</button>
      </section>

      <section className="card">
        <h2>Tu semana</h2>
        <p>{report.answered} respuestas <span className="muted">(la anterior, {report.previous})</span></p>
        {report.answered < ENOUGH_ANSWERS && <p className="muted small">Con {ENOUGH_ANSWERS} respuestas o más en la semana aparecen los porcentajes.</p>}
        <ul className="notes">
          {report.right !== undefined && <li>Aciertos: <b>{report.right} %</b></li>}
          {report.alone !== undefined && <li>Sin pista ni traductor: <b>{report.alone} %</b></li>}
          {report.error && <li>Error principal: <b>{report.error.label}</b> ({report.error.count}{report.error.change ? `, ${report.error.change} que antes` : ''})</li>}
          {!!report.confusions.length && <li>Confusiones: {report.confusions.map((c) => `«${c.got}» por «${c.expected}»`).join(' · ')}</li>}
          {!!report.learnedWords && <li>Palabras afianzadas repasadas: {report.learnedWords}</li>}
          {!!report.mastered.length && <li>Dominaste: {report.mastered.join(', ')}</li>}
          {!!report.up.length && <li>Mejoró: {report.up.join(', ')}</li>}
          {!!report.down.length && <li>Bajó: {report.down.join(', ')}</li>}
          {report.focus && <li>Para la próxima semana: <b>{report.focus}</b></li>}
        </ul>
        <button type="button" className="secondary" onClick={() => {
          const text = reportText(report);
          void (navigator.share ? navigator.share({ text }) : navigator.clipboard.writeText(text)).catch(() => {});
        }}>Compartir con un profesor</button>
      </section>

      {calibrated.n >= 30 && <details className="card">
        <summary>¿Acierta el algoritmo?<span className="aside">{calibrated.n} frases</span></summary>
        <p className="muted small">Puntaje de Brier: {calibrated.brier!.toFixed(2)} (0 es perfecto; 0,25 es adivinar).</p>
        <ul className="notes">{calibrated.bins.map((bin) => <li key={bin.from}>
          Esperaba {Math.round(bin.expected * 100)} %, acertaste {Math.round(bin.real * 100)} % ({bin.n})
        </li>)}</ul>
      </details>}

      {!!words.length && <section className="card">
        <h2>Palabras</h2>
        {words.map((entry) => <p key={entry.label}>
          {entry.label}: {entry.seen} de {vocabulary.length} vistas · {entry.weak} por reforzar · {entry.learned} afianzadas
        </p>)}
        <p className="muted small">{memory.tests < ENOUGH_RECALLS
          ? `Para ajustar los plazos a tu memoria hacen falta ${ENOUGH_RECALLS} repasos a tiempo. Van ${memory.tests}.`
          : `Recordaste ${memory.right} de ${memory.tests} repasos a tiempo: ${memory.pace < 1 ? 'las palabras vuelven antes' : memory.pace > 1 ? 'los plazos se alargan' : 'los plazos quedan como están'}.`}</p>
        {tested.length >= ENOUGH_RECALLS && <p className="muted small">El algoritmo esperaba que recordaras el {expected}% y recordaste el {got}%.</p>}
      </section>}
      {!!errors.trends.length && <section className="card">
        <h2>Tus errores repetidos</h2>
        <p className="muted small">Traducciones de los últimos 14 días. Se clasifican con reglas: puede haber fallos.</p>
        <ul className="notes">{errors.trends.map((trend) => <li key={trend.kind}>
          <b>{ERROR_LABELS[trend.kind]}</b>: {trend.count} {trend.count === 1 ? 'vez' : 'veces'}
          {errors.comparable && <span className="muted"> · {trend.now < trend.before ? 'menos' : trend.now > trend.before ? 'más' : 'igual'} que las dos semanas anteriores</span>}
        </li>)}</ul>
      </section>}
      {!!history.length && <details className="card group">
        <summary>Historial por día<span className="aside">{history.length} {history.length === 1 ? 'día' : 'días'}</span></summary>
        <table className="history">
          <thead><tr><th>Día</th><th>Respuestas</th><th>Bien</th><th>Casi</th><th>Mal</th></tr></thead>
          <tbody>{history.map((day) => <tr key={day.day}>
            <td>{day.day.slice(8)}/{day.day.slice(5, 7)}</td><td>{day.answered}</td><td>{day.right}</td><td>{day.close}</td><td>{day.wrong}</td>
          </tr>)}</tbody>
        </table>
      </details>}
      {!!reviewed.length && (
        <section className="card">
          <h2>Repasos sin pistas</h2>
          <p>{recalled} de {reviewed.length} resueltos en los intentos recientes.</p>
        </section>
      )}
      {!!dictations.length && <section className="card">
        <h2>Dictado</h2>
        <p>{dictations.filter((attempt) => attempt.outcome === 'right').length} de {dictations.length} frases recientes transcritas correctamente.</p>
        <p className="muted small">Nivel actual: {DICTATION_LEVELS[dictationLevel(state.attempts)].label}.</p>
      </section>}
      <h2>Últimos errores</h2>
      {!state.mistakes.length && <p className="card muted">Todavía no hay errores de frases. Las palabras que erres aparecen en «Dificultades».</p>}
      {state.mistakes.slice(0, 8).map((m, index) => (
        <article key={m.id ?? `${m.at}-${index}`} className="card mistake">
          <p className="muted small">{catalogTopic(state.bank, m.topicId)?.title ?? m.topicId}{m.focus ? ` · ${FOCUS_LABELS[m.focus]}` : ''}</p>
          <p>{m.prompt}</p>
          {m.answer === '(a mano)' ? <p className="muted small">Escrita a mano</p> : <p className="wrote">{m.answer || '(vacío)'}</p>}
          <p className="model">{m.best}</p>
          <button type="button" className="chip" onClick={() => start({ mode: 'review', target: reviewForMistake(state, m) })}>Practicar este error</button>
        </article>
      ))}

      <h2>Dominio por tema</h2>
      <p className="muted small">Se mide con frases y examen. Las palabras sueltas y el dictado se cuentan aparte.</p>
      <label className="field">
        Sentido de práctica
        <select value={direction} onChange={(event) => setDirection(event.target.value as typeof direction)}>
          <option value="all">Todos</option>
          <option value="en-es">Inglés → español</option>
          <option value="es-en">Español → inglés</option>
        </select>
      </label>
      {GROUPS.map((group) => {
        const topics = catalog.filter((t) => t.group === group).map((t) => ({
          ...t, skill: direction === 'all' ? state.skills[t.id] : state.directionSkills[skillKey(t.id, direction)],
        }));
        if (!topics.length) return null;
        const practised = topics.filter((t) => t.skill).length;
        return (
          <details key={group} className="card group">
            <summary>{group}<span className="aside">{practised} de {topics.length}</span></summary>
            <ul className="mastery">
              {topics.map((t) => (
                <li key={t.id}>
                  <span>{t.title}</span>
                  <span className="muted small">{t.skill ? `${Math.round(current(t.skill) * 100)}%` : 'sin practicar'}</span>
                  <Meter value={current(t.skill)} label={`Dominio de ${t.title}`} />
                </li>
              ))}
            </ul>
          </details>
        );
      })}
    </main>
  );
}

export function Settings() {
  const { state, update } = useStore();
  const [config, setConfig] = useState(loadAi);
  const [message, setMessage] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [backup, setBackup] = useState<{ state: State; includesBank: boolean } | null>(null);
  const [saving, setSaving] = useState(false);
  const [offlineReady, setOfflineReady] = useState(() => !!navigator.serviceWorker?.controller);
  const importVersion = useRef(0);
  const [rescue, setRescue] = useState(rescued);

  useEffect(() => {
    const worker = navigator.serviceWorker;
    if (!worker) return;
    const onChange = () => setOfflineReady(!!worker.controller);
    worker.addEventListener('controllerchange', onChange);
    onChange();
    return () => worker.removeEventListener('controllerchange', onChange);
  }, []);

  const setAi = (next: typeof config) => {
    setConfig(next);
    if (!saveAi(next)) setMessage('No se pudo guardar la configuración de IA.');
  };


  async function importData(file?: File) {
    if (!file) return;
    const version = ++importVersion.current;
    setBackup(null);
    setConfirmReset(false);
    try {
      if (file.size > 10_000_000) throw new Error('size');
      const raw: unknown = JSON.parse(await file.text());
      const parsed = parseBackup(raw);
      if (version !== importVersion.current) return;
      setBackup({ state: parsed, includesBank: typeof raw === 'object' && raw !== null && Object.hasOwn(raw, 'bank') });
      setMessage('');
    } catch {
      if (version === importVersion.current) setMessage('Ese archivo no es un respaldo válido.');
    }
  }

  async function replaceProgress(next: (latest: State) => State, success: string) {
    setSaving(true);
    try {
      if (await update(next, true)) {
        setBackup(null);
        setConfirmReset(false);
        setMessage(success);
      } else setMessage('No se pudo guardar el cambio. Tu progreso actual sigue cargado.');
    } catch {
      setMessage('No se pudo guardar el cambio. Probá de nuevo.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="screen">
      <header className="title"><h1 tabIndex={-1}>Ajustes</h1></header>

      <section className="card">
        <h2>Práctica</h2>
        <label className="field">
          Sentido de la traducción
          <select value={state.direction} onChange={(e) => {
            // El valor se lee ahora: el guardado corre después, cuando el selector ya volvió al anterior.
            const direction = e.target.value as State['direction'];
            void update(() => ({ direction }));
          }}>
            <option value="en-es">Inglés → español</option>
            <option value="es-en">Español → inglés (más exigente)</option>
            <option value="mixed">Mezclado</option>
          </select>
        </label>
        <label className="field">
          Objetivo diario
          <select value={state.goal} onChange={(e) => {
            const goal = Number(e.target.value);
            void update(() => ({ goal }));
          }}>
            {GOALS.map((n) => <option key={n} value={n}>{n} respuestas</option>)}
          </select>
        </label>
      </section>

      <section className="card">
        <h2>Examen</h2>
        <label className="field">
          Fecha del examen
          <input type="date" value={state.exam?.date ?? ''} onChange={(e) => {
            const date = e.target.value;
            void update((latest) => ({ exam: date ? { date, minutes: latest.exam?.minutes ?? 20 } : null }));
          }} />
        </label>
        {state.exam && <label className="field">
          Minutos por día
          <select value={state.exam.minutes} onChange={(e) => {
            const minutes = Number(e.target.value);
            void update((latest) => ({ exam: latest.exam && { ...latest.exam, minutes } }));
          }}>
            {EXAM_MINUTES.map((n) => <option key={n} value={n}>{n} minutos</option>)}
          </select>
        </label>}
        <p className="muted small">Con la fecha cargada, Hoy te muestra qué hacer cada día.</p>
      </section>

      <section className="card">
        <h2>Profesor con IA (opcional)</h2>
        <p className="small">Con una clave de la API de Claude, la app entiende traducciones libres y lee tu letra. Cada corrección se cobra en tu cuenta de la API.</p>
        <label className="field">
          Clave de la API
          <input type="password" value={config.key} autoComplete="off" spellCheck={false} placeholder="sk-ant-…" onChange={(e) => setAi({ ...config, key: e.target.value.trim() })} />
        </label>
        <label className="field">
          Modelo
          <select value={config.model} onChange={(e) => setAi({ ...config, model: e.target.value })}>
            {MODELS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
          </select>
        </label>
        <label className="check-field">
          <input type="checkbox" checked={!!config.remember} onChange={(event) => setAi({ ...config, remember: event.target.checked })} />
          Recordar la clave en este dispositivo
        </label>
        <p className="muted small">Por defecto la clave se guarda durante la sesión de esta pestaña. Cuando pedís ayuda, la app envía la clave y la respuesta a Anthropic.</p>
        {config.key && <button type="button" className="secondary" onClick={() => setAi({ ...config, key: '', remember: false })}>Quitar clave</button>}
      </section>

      {speechSupported() && <section className="card">
        <h2>Responder hablando</h2>
        <label className="check-field">
          <input type="checkbox" checked={state.speech} onChange={(event) => { const speech = event.target.checked; void update(() => ({ speech })); }} />
          Activar el micrófono en las conversaciones
        </label>
        <p className="muted small">El audio sale del teléfono: lo convierte en texto el servicio de voz del navegador (Google en Chrome, Apple en Safari). La app no lo guarda.</p>
      </section>}

      <details className="card">
        <summary>Cómo leer la pronunciación</summary>
        <ul className="notes">
          <li><b>á é í ó ú</b>: ahí va la fuerza.</li>
          <li><b>aa, ii, oo, uu, ee</b>: sonido alargado.</li>
          <li><b>th</b>: lengua entre los dientes (think).</li>
          <li><b>d</b> en "dis, dat": d suave, casi con la lengua afuera.</li>
          <li><b>z</b> en «clóuz»: una s que vibra en la garganta, como un zumbido.</li>
          <li><b>j</b>: aire suave, no la jota fuerte (house).</li>
          <li><b>dch</b>: como la J de "John".</li>
          <li><b>‿</b>: se dicen pegadas.</li>
        </ul>
      </details>

      <section className="card">
        <h2>Tus datos</h2>
        <p className="muted small">{offlineReady ? 'Práctica local disponible sin conexión.' : 'La práctica sin conexión estará lista cuando se cargue la versión instalada.'}</p>
        <button type="button" className="secondary" onClick={() => void exportBackup(state).then((ok) => {
          if (ok) void update((latest) => ({ backup: { at: Date.now(), answered: latest.answered } }));
        })}>Exportar respaldo</button>
        {!!state.flagged.length && <p className="muted small">{state.flagged.length} {state.flagged.length === 1 ? 'frase marcada' : 'frases marcadas'} como «suena rara»: van incluidas en el respaldo.{' '}
          <button type="button" className="chip" onClick={() => void update(() => ({ flagged: [] }))}>Volver a usarlas</button></p>}
        {rescue && <div className="card">
          <p>Se guardó una copia de datos que la app no pudo leer por completo. Descargala antes de descartarla.</p>
          <div className="row">
            <button type="button" className="secondary" onClick={() => downloadJson(rescue, 'cuaderno-rescate.json')}>Descargar copia</button>
            <button type="button" className="secondary danger" onClick={() => { discardRescued(); setRescue(null); }}>Descartar copia</button>
          </div>
        </div>}
        <label className="field">
          Restaurar respaldo
          <input type="file" disabled={saving} accept="application/json" onChange={(e) => {
            void importData(e.target.files?.[0]);
            e.target.value = '';
          }} />
        </label>
        {backup && <div className="card">
          <p>Este respaldo tiene {backup.state.answered} respuestas. Restaurarlo reemplaza el progreso actual.</p>
          {backup.includesBank && <p>También reemplaza el material de Mi banco.</p>}
          <div className="row">
            <button type="button" className="secondary" disabled={saving}
              onClick={() => void replaceProgress((latest) => backup.includesBank ? backup.state : { ...backup.state, bank: latest.bank },
                'Respaldo restaurado.')}>Confirmar restauración</button>
            <button type="button" className="secondary" disabled={saving} onClick={() => setBackup(null)}>Cancelar</button>
          </div>
        </div>}
        {!confirmReset
          ? <button type="button" className="danger" disabled={saving || !!backup} onClick={() => setConfirmReset(true)}>Borrar mi progreso</button>
          : (
            <div className="row">
              <button type="button" className="danger" disabled={saving}
                onClick={() => void replaceProgress((latest) => ({ ...initialState(), bank: latest.bank }), 'Progreso borrado.')}>Sí, borrar mi progreso</button>
              <button type="button" className="secondary" disabled={saving} onClick={() => setConfirmReset(false)}>Cancelar</button>
            </div>
          )}
        <p role="status" className="small">{message}</p>
      </section>
    </main>
  );
}
