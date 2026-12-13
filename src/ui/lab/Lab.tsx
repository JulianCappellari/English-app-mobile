import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '../icons';
import { conceptById } from '../../content/lab-concepts';
import { seedLab } from '../../content/lab-seed';
import { sheetFor } from '../../content/lab-words';
import {
  CATEGORIES, confirmItem, countKind, deleteItem, editItem, isDue, isRecurrent, KIND_LABELS, normalizeKey, ranked, recommendation, removeOccurrence,
  REVIEW_PRIORITY_LABELS, SESSION_LABELS, STATE_LABELS, summary, voidReview, wrongReviews, type Category, type Difficulty, type SessionMode,
} from '../../domain/lab/model';
import { includesVocabulary, tasksFor } from '../../domain/lab/tasks';
import { explainError, generateExamples } from '../../services/ai';
import { newAttemptId } from '../../services/progress';
import { loadAi } from '../../services/storage';
import type { Session } from '../Practice';
import { Pronounce } from '../parts';
import { useBack } from '../back';
import { reviewLimit, sameDay, spread } from '../../domain/load';
import { useStore } from '../store';
import { AddDifficulty, ConceptHelp, MeaningField } from './shared';

const VIEWS = [['summary', 'Resumen'], ['vocabulary', 'Vocabulario'], ['grammar', 'Gramática'], ['all', 'Todo']] as const;
type View = (typeof VIEWS)[number][0];

const day = (at: number) => new Date(at).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' });
const nextReview = (item: Difficulty, now: number) =>
  item.paused ? 'en pausa' : item.nature === 'pending' ? 'cuando la confirmes' : item.srs.due <= now ? 'hoy' : day(item.srs.due);

export function LabScreen({ start }: { start: (session: Session) => void }) {
  const { state, update } = useStore();
  const [view, setView] = useState<View>('summary');
  const [open, setOpen] = useState<string | null>(null);
  const item = state.lab.items.find((entry) => entry.id === open);
  useBack(!!item, () => { setOpen(null); window.scrollTo(0, 0); });

  useEffect(() => {
    if (!state.lab.seeded || !state.lab.seededTranslationReview) void update((latest) => ({ lab: seedLab(latest.lab, Date.now()) }));
  }, [state.lab.seeded, state.lab.seededTranslationReview, update]);

  if (item) return <Detail item={item} start={start} onBack={() => { setOpen(null); window.scrollTo(0, 0); }} />;
  return (
    <main className="screen">
      <header className="title"><h1 tabIndex={-1}>Mis dificultades</h1></header>
      <div className="segmented four" role="group" aria-label="Vista">
        {VIEWS.map(([id, label]) => <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}>{label}</button>)}
      </div>
      {view === 'summary' ? <Summary start={start} open={setOpen} /> : <Bank key={view} type={view} open={(id) => { setOpen(id); window.scrollTo(0, 0); }} start={start} />}
    </main>
  );
}

function Summary({ start, open }: { start: (session: Session) => void; open: (id: string) => void }) {
  const { state } = useStore();
  const now = Date.now();
  const ready = useMemo(() => state.lab.items.filter((item) => tasksFor(item, state.lab.generated).length), [state.lab]);
  const practice = { ...state.lab, items: ready };
  const data = summary(practice, now);
  const top = ranked(ready.filter((item) => isDue(item, now) && item.srs.state !== 'mastered'), now).slice(0, 5);
  const unanswered = state.lab.items.filter((item) => !item.meaning && item.type === 'vocabulary' && !ready.includes(item));
  const figures: [number, string][] = [
    [data.pending, 'pendientes'], [spread(data.due, practice.items.filter((entry) => entry.srs.lastAt && sameDay(entry.srs.lastAt, now)).length, reviewLimit(state.goal)).today, 'para repasar hoy'], [data.newWords, 'palabras nuevas'], [data.structures, 'estructuras con problemas'],
    [data.recurrent, 'errores recurrentes'], [data.consolidating, 'consolidando'], [data.mastered, 'dominadas'],
    [state.lab.items.filter((item) => item.nature === 'pending').length, 'por confirmar'],
  ];
  const weeks = data.weeks.filter((week) => week.total);
  return (
    <>
      <section className="card">
        <p className="rule">{recommendation(practice, now)}</p>
        <button type="button" className="primary" disabled={!ready.some((item) => item.nature !== 'pending' && !item.paused)} onClick={() => start({ mode: 'lab', kind: 'smart' })}>Repasar ahora</button>
        <details>
          <summary>Otras formas de repasar</summary>
          <div className="row">
            {(Object.keys(SESSION_LABELS) as SessionMode[]).filter((mode) => mode !== 'smart').map((mode) => (
              <button key={mode} type="button" className="chip" onClick={() => start({ mode: 'lab', kind: mode })}>{SESSION_LABELS[mode]}</button>
            ))}
          </div>
        </details>
      </section>
      <button type="button" className="card link" onClick={() => start({ mode: 'import' })}>
        <b>Importar una traducción</b>
        <span className="muted small">Word, texto pegado o captura. Las negritas cuentan como «no lo sabía».</span>
      </button>
      {!!unanswered.length && <section className="card">
        <h2>Falta el significado</h2>
        {unanswered.map((item) => <button className="row-link" type="button" key={item.id} onClick={() => open(item.id)}>{item.title}</button>)}
      </section>}
      <section className="card">
        <h2>Cómo venís</h2>
        <ul className="figures compact">{figures.map(([value, label]) => <li key={label}><b>{value}</b><span>{label}</span></li>)}</ul>
        {weeks.length ? <ul className="mastery">
          {weeks.map((week) => (
            <li key={week.ago}>
              <span>{week.ago === 0 ? 'Últimos 7 días' : `Hace ${week.ago} ${week.ago === 1 ? 'semana' : 'semanas'}`}</span>
              <span className="muted small">{week.right}/{week.total} bien · {week.alone} sin ayuda</span>
              <span className="meter"><span style={{ width: `${(week.right / week.total) * 100}%` }} /></span>
            </li>
          ))}
        </ul> : <p className="muted small">Tu evolución aparece cuando hagas el primer repaso.</p>}
      </section>
      {!!top.length && <section className="card">
        <h2>Primero esto</h2>
        {top.map((item) => (
          <button key={item.id} type="button" className="row-link" onClick={() => open(item.id)}>
            <span>{item.title}</span><span className="muted small">{STATE_LABELS[item.srs.state]}</span>
          </button>
        ))}
      </section>}
    </>
  );
}

type Sort = 'priority' | 'frequency' | 'date';

function Bank({ type, open, start }: { type: 'vocabulary' | 'grammar' | 'all'; open: (id: string) => void; start: (session: Session) => void }) {
  const { state } = useStore();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState<Sort>('priority');
  const [shown, setShown] = useState(30);
  const now = Date.now();
  const scope = state.lab.items.filter((item) => type === 'all' || (type === 'grammar' ? item.type === 'grammar' : item.type !== 'grammar'));
  const query = search.trim().toLowerCase();
  const filtered = scope.filter((item) =>
    (!category || item.category === category) &&
    (!status || (status === 'favorite' ? item.favorite : status === 'pending' ? item.nature === 'pending' : status === 'recurrent' ? isRecurrent(item) :
      status === 'due' ? isDue(item, now) : status === 'error' || status === 'consulted' || status === 'manual' ? countKind(item, status) > 0 : item.srs.state === status)) &&
    (!query || [item.title, item.meaning, ...item.occurrences.map((o) => o.fragment)].some((value) => value.toLowerCase().includes(query))));
  const list = sort === 'priority' ? ranked(filtered, now) : [...filtered].sort((a, b) =>
    sort === 'date' ? b.createdAt - a.createdAt : b.occurrences.length + wrongReviews(b) - a.occurrences.length - wrongReviews(a));
  const categories = [...new Set(scope.map((item) => item.category))] as Category[];
  return (
    <>
      {type !== 'all' && <button type="button" className="primary" onClick={() => start({ mode: 'lab', kind: type })}>
        {type === 'grammar' ? 'Practicar gramática' : 'Practicar vocabulario'}
      </button>}
      <label className="field">Buscar<input type="search" value={search} maxLength={80} onChange={(e) => setSearch(e.target.value)} /></label>
      <div className="row">
        <label className="field">Tema
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Todos</option>
            {categories.map((id) => <option key={id} value={id}>{CATEGORIES[id]}</option>)}
          </select>
        </label>
        <label className="field">Mostrar
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Todo</option>
            <option value="due">Para repasar hoy</option>
            <option value="error">Me equivoqué</option>
            <option value="consulted">No lo sabía</option>
            <option value="manual">Agregado por mí</option>
            <option value="learning">Lo estoy aprendiendo</option>
            <option value="consolidating">Consolidando</option>
            <option value="mastered">Ya lo domino</option>
            <option value="relapsed">Recaídas</option>
            <option value="recurrent">Recurrentes</option>
            <option value="pending">Por confirmar</option>
            <option value="favorite">Favoritas</option>
          </select>
        </label>
        <label className="field">Orden
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="priority">Prioridad</option>
            <option value="frequency">Frecuencia</option>
            <option value="date">Fecha</option>
          </select>
        </label>
      </div>
      <p className="muted small" role="status">{list.length} {list.length === 1 ? 'resultado' : 'resultados'}</p>
      <ul className="bank">
        {list.slice(0, shown).map((item) => (
          <li key={item.id}>
            <button type="button" className="card link" onClick={() => open(item.id)}>
              <span><b>{item.favorite ? '★ ' : ''}{item.title}</b></span>
              {item.meaning && <span className="muted small">{item.meaning}</span>}
              <span className="tags">
                {item.nature === 'pending' && <span className="tag">Por confirmar</span>}
                {item.nature === 'naturalness' && <span className="tag">Más natural</span>}
                {countKind(item, 'error') > 0 && <span className="tag error">Me equivoqué</span>}
                {countKind(item, 'consulted') > 0 && <span className="tag consulted">No lo sabía</span>}
                {item.reviewPriority && <span className="tag">Prioridad {REVIEW_PRIORITY_LABELS[item.reviewPriority].toLowerCase()}</span>}
                <span className="tag">{STATE_LABELS[item.srs.state]}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {list.length > shown && <button type="button" onClick={() => setShown(shown + 30)}>Ver más</button>}
      <AddDifficulty sentence="" origin="Agregado a mano" />
    </>
  );
}

function Detail({ item, start, onBack }: { item: Difficulty; start: (session: Session) => void; onBack: () => void }) {
  const { state, update } = useStore();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ title: item.title, meaning: item.meaning, note: item.note });
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [config] = useState(loadAi);
  const request = useRef<AbortController | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const now = Date.now();
  const concept = conceptById(item.conceptId);
  const sheet = sheetFor(item.title);
  const tasks = useMemo(() => tasksFor(item, state.lab.generated), [item, state.lab.generated]);
  const heard = item.category === 'pronunciation';
  const english = heard ? item.title.replaceAll(' / ', ', ') : sheet?.example[0] ?? concept?.examples[0][0] ?? (item.type !== 'grammar' ? item.title : '');

  useEffect(() => {
    heading.current?.focus();
    return () => request.current?.abort();
  }, []);

  async function generate() {
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setMessage('');
    try {
      const found = await generateExamples(config, {
        title: item.title, meaning: item.meaning || concept?.rule || '', required: item.type === 'vocabulary' && !sheet && !concept ? item.title : undefined,
      }, tasks.map((task) => task.prompt), controller.signal);
      if (controller.signal.aborted) return;
      const at = Date.now();
      const fresh = found.map((example) => ({ id: newAttemptId(), key: item.key, es: example.es, en: example.en, at }));
      await update((latest) => ({ lab: { ...latest.lab, generated: [...latest.lab.generated, ...fresh].slice(-300) } }));
      setMessage(fresh.length ? `Se agregaron ${fresh.length} ejercicios.` : 'La IA no devolvió ejercicios válidos.');
    } catch (failure) {
      if (!controller.signal.aborted) setMessage(explainError(failure));
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return (
    <main className="screen">
      <header className="bar">
        <button type="button" className="icon" aria-label="Volver al banco" onClick={onBack}>←</button>
        <span className="topic">{CATEGORIES[item.category]}</span>
        <button type="button" className="fav" aria-pressed={item.favorite} aria-label="Favorita"
          onClick={() => void update((latest) => ({ lab: editItem(latest.lab, item.id, { favorite: !item.favorite }) }))}><Icon name="star" /></button>
      </header>

      <section className="card prompt">
        <h1 ref={heading} tabIndex={-1}>{item.title}</h1>
        {item.meaning && <p>{item.meaning}</p>}
        <p className="muted small">{item.key.startsWith('understand:') ? 'Comprensión · inglés → español' : 'Práctica de inglés'}</p>
        {item.reviewPriority && <p className="muted small">Prioridad {REVIEW_PRIORITY_LABELS[item.reviewPriority].toLowerCase()}</p>}
        <p className="muted small">{STATE_LABELS[item.srs.state]} · próximo repaso: {nextReview(item, now)} · desde el {day(item.createdAt)}</p>
        {item.nature === 'pending' && <>
          <p>Se detectó con poca certeza. ¿Es realmente una dificultad tuya?</p>
          <div className="row">
            <button type="button" className="secondary" onClick={() => void update((latest) => ({ lab: confirmItem(latest.lab, item.id) }))}>Sí, guardarla</button>
            <button type="button" className="secondary" onClick={() => { void update((latest) => ({ lab: deleteItem(latest.lab, item.id) })); onBack(); }}>No, descartarla</button>
          </div>
        </>}
        <button type="button" className="primary" disabled={!tasks.length || item.nature === 'pending'} onClick={() => start({ mode: 'lab', kind: 'smart', itemId: item.id })}>Practicar esto</button>
        {!tasks.length && (item.type === 'vocabulary' ? <MeaningField itemId={item.id} /> : <p className="muted small">Todavía falta una consigna para esta dificultad.</p>)}
      </section>

      {(concept || sheet || item.note) && <section className="card">
        <h2>Para entenderlo</h2>
        {concept && <ConceptHelp concept={concept} repeated={item.occurrences.length >= 3} />}
        {sheet && <>
          <p>{sheet.note}</p>
          <p lang="en" className="model">{sheet.example[0]}</p>
          <p className="muted small">{sheet.example[1]}</p>
          <h4>Se usa así</h4>
          <ul className="tips">{sheet.uses.map((use) => <li key={use} lang="en">{use}</li>)}</ul>
        </>}
        {item.note && <p>{item.note}</p>}
      </section>}

      {english && <Pronounce text={english} />}

      <section className="card">
        <h2>Cuándo apareció</h2>
        <ul className="saved">
          {item.occurrences.map((occurrence) => (
            <li key={occurrence.id}>
              <p><span className={'tag ' + occurrence.kind}>{KIND_LABELS[occurrence.kind]}</span> <b>{occurrence.fragment}</b></p>
              {occurrence.kind !== 'manual' && occurrence.correction !== occurrence.fragment && <p className="small">→ {occurrence.correction}</p>}
              <p className="muted small">{occurrence.sentence}</p>
              <p className="muted small">{day(occurrence.at)}{occurrence.origin.startsWith('ex:') ? ' · en la práctica' : ` · ${occurrence.origin}`}</p>
              <button type="button" className="chip" onClick={() => {
                void update((latest) => ({ lab: removeOccurrence(latest.lab, item.id, occurrence.id) }));
              }}>{occurrence.kind === 'error' ? 'No era un error' : 'Quitar'}</button>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2>Repasos</h2>
        {!item.reviews.length ? <p className="muted small">Todavía no la repasaste.</p> : <ul className="saved">
          {item.reviews.map((review) => (
            <li key={review.id}>
              <p className="small">{day(review.at)} · {review.voided ? 'anulado' : review.outcome === 'right' ? 'bien' : review.outcome === 'close' ? 'casi' : 'mal'}
                {!review.voided && review.autonomous ? ' · sin ayuda' : review.help ? ' · con ayuda' : ''}</p>
              {review.answer && <p className="muted small">{review.answer}</p>}
              {!review.voided && <button type="button" className="chip" onClick={() => void update((latest) => ({ lab: voidReview(latest.lab, item.id, review.id) }))}>Mal corregido: anular</button>}
            </li>
          ))}
        </ul>}
      </section>

      {config.key && !heard && <section className="card">
        <button type="button" disabled={busy} onClick={() => void generate()}>{busy ? 'Generando…' : 'Pedir ejemplos nuevos a Claude'}</button>
        <p className="muted small">Se envían esta expresión y las consignas ya usadas. La corrección sigue siendo revisable.</p>
        {message && <p className="small" role="status">{message}</p>}
      </section>}

      {!heard && <AddPracticeExample item={item} />}

      <section className="card">
        {!editing ? <div className="row">
          <button type="button" className="secondary" onClick={() => { setDraft({ title: item.title, meaning: item.meaning, note: item.note }); setEditing(true); }}>Editar</button>
          <button type="button" className="secondary" onClick={() => void update((latest) => ({ lab: editItem(latest.lab, item.id, { paused: !item.paused }) }))}>{item.paused ? 'Volver a repasar' : 'Pausar'}</button>
          <button type="button" className="secondary danger" onClick={() => {
            if (!confirming) return setConfirming(true);
            void update((latest) => ({ lab: deleteItem(latest.lab, item.id) }));
            onBack();
          }}>{confirming ? 'Tocá otra vez para borrar' : 'Borrar'}</button>
        </div> : <form className="stack" onSubmit={(event) => {
          event.preventDefault();
          if (!draft.title.trim()) return;
          void update((latest) => ({ lab: editItem(latest.lab, item.id, draft) }));
          setEditing(false);
        }}>
          <label className="field">Título o forma correcta<input value={draft.title} maxLength={200} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></label>
          <label className="field">Significado<input value={draft.meaning} maxLength={400} onChange={(e) => setDraft({ ...draft, meaning: e.target.value })} /></label>
          <label className="field">Mi nota<textarea value={draft.note} maxLength={600} rows={3} onChange={(e) => setDraft({ ...draft, note: e.target.value })} /></label>
          <div className="row">
            <button type="submit" className="secondary">Guardar cambios</button>
            <button type="button" className="secondary" onClick={() => setEditing(false)}>Cancelar</button>
          </div>
        </form>}
      </section>
    </main>
  );
}

function AddPracticeExample({ item }: { item: Difficulty }) {
  const { state, update } = useStore();
  const [english, setEnglish] = useState('');
  const [spanish, setSpanish] = useState('');
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);

  async function save() {
    const en = english.trim();
    const es = spanish.trim();
    if (!en || !es || saving) return;
    if (item.type === 'vocabulary' && !item.conceptId && !includesVocabulary(en, item.title)) {
      setStatus(`Usá «${item.title}» en la frase en inglés.`);
      return;
    }
    const understood = item.key.startsWith('understand:');
    const prompt = normalizeKey(understood ? en : es);
    const exists = (generated: typeof state.lab.generated) =>
      tasksFor(item, generated).some((task) => normalizeKey(task.prompt) === prompt) ||
      item.occurrences.some(({ pair }) => pair && normalizeKey(understood ? pair.en : pair.es) === prompt);
    if (exists(state.lab.generated)) {
      setStatus('Ya hay una consigna con esa frase.');
      return;
    }
    setSaving(true);
    const example = { id: newAttemptId(), key: item.key, at: Date.now(), en: [en], es };
    try {
      const ok = await update((latest) => exists(latest.lab.generated) ? {} : ({
        lab: { ...latest.lab, generated: [...latest.lab.generated, example].slice(-300) },
      }), true);
      setStatus(ok ? 'Ejemplo disponible para repasar.' : 'No se pudo guardar el ejemplo.');
      if (ok) { setEnglish(''); setSpanish(''); }
    } catch {
      setStatus('No se pudo guardar el ejemplo.');
    } finally {
      setSaving(false);
    }
  }
  return <details className="card">
    <summary>Agregar una frase nueva de práctica</summary>
    <form className="stack" onSubmit={(event) => { event.preventDefault(); void save(); }}>
      <label className="field">Frase en inglés<input lang="en" value={english} maxLength={600} onChange={(event) => setEnglish(event.target.value)} /></label>
      <label className="field">Traducción en español<input lang="es" value={spanish} maxLength={600} onChange={(event) => setSpanish(event.target.value)} /></label>
      <button type="submit" className="chip" disabled={saving || !english.trim() || !spanish.trim()}>Guardar ejemplo</button>
      {status && <p role="status" className="muted small">{status}</p>}
    </form>
  </details>;
}
