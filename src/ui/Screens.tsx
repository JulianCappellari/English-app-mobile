import { useEffect, useRef, useState } from 'react';
import { TOPICS, topicById } from '../content/topics';
import { retention, retryDue, type Skill } from '../domain/scheduler';
import { reviewForMistake, skillKey } from '../services/progress';
import { currentStreak, dayKey, GOALS, initialState, loadAi, MODELS, parseBackup, saveAi, type State } from '../services/storage';
import { FOCUS_LABELS, type Session } from './Practice';
import { useStore } from './store';

const GROUPS = ['Unidades', 'Grammar Bank', 'Gramática básica', 'Conectores', 'Vocabulario', 'Viaje a Londres', 'Situaciones'] as const;
const current = (s?: Skill) => retention(s, Date.now());

function Meter({ value, label }: { value: number; label: string }) {
  return (
    <span className="meter" role="meter" aria-label={label} aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}>
      <span style={{ width: `${Math.round(value * 100)}%` }} />
    </span>
  );
}

export function Home({ start }: { start: (s: Session) => void }) {
  const { state } = useStore();
  const done = state.today.day === dayKey() ? state.today.count : 0;
  const weak = Object.entries(state.skills).filter(([, s]) => current(s) < 0.65).sort((a, b) => current(a[1]) - current(b[1])).slice(0, 3);
  const due = state.retries.filter((retry) => retryDue(retry, state.answered, Date.now())).length;
  return (
    <main className="screen">
      <header className="title">
        <h1 tabIndex={-1}>Mi cuaderno</h1>
        <p className="muted">{currentStreak(state) ? `Racha: ${currentStreak(state)} ${currentStreak(state) === 1 ? 'día' : 'días'}` : 'Empezá tu racha hoy'}</p>
      </header>

      <section className="card goal">
        <p><strong>{done}</strong> de {state.goal} respuestas hoy</p>
        <Meter value={Math.min(done / state.goal, 1)} label="Objetivo diario" />
        <button type="button" className="primary" onClick={() => start({ mode: 'mix' })}>Practicar</button>
        <p className="muted small">Mezcla temas y vuelve más seguido sobre lo que te cuesta.</p>
      </section>

      {(state.retries.length > 0 || state.mistakes.length > 0) && (
        <button type="button" className="card link" onClick={() => start(state.retries.length
          ? { mode: 'review' }
          : { mode: 'review', target: reviewForMistake(state, state.mistakes[0]) })}>
          <strong>Practicar mis errores</strong>
          <span className="muted">{due ? `${due} para repasar ahora` : 'Volvé sobre una dificultad reciente'}</span>
        </button>
      )}

      <button type="button" className="card link" onClick={() => start({ mode: 'conversation' })}>
        <strong>Conversaciones</strong>
        <span className="muted">Situaciones reales: hotel, restaurante, farmacia, teléfono…</span>
      </button>
      <button type="button" className="card link" onClick={() => start({ mode: 'exam' })}>
        <strong>Examen B2</strong>
        <span className="muted">Use of English con tus temas y simulacro con reloj</span>
      </button>
      <button type="button" className="card link" onClick={() => start({ mode: 'texts' })}>
        <strong>Textos cortos</strong>
        <span className="muted">Varias estructuras juntas</span>
      </button>
      <button type="button" className="card link" onClick={() => start({ mode: 'dictation' })}>
        <strong>Dictado</strong>
        <span className="muted">Escuchá y escribí la frase en inglés</span>
      </button>

      {!!weak.length && (
        <>
          <h2>Para pulir</h2>
          {weak.map(([id, s]) => (
            <button key={id} type="button" className="card link" onClick={() => start({ mode: 'topic', topicId: id })}>
              <strong>{topicById(id).title}</strong>
              <Meter value={current(s)} label="Dominio" />
            </button>
          ))}
        </>
      )}

      <h2>Elegir tema</h2>
      {GROUPS.map((group) => (
        <details key={group} className="card group">
          <summary>{group}</summary>
          {TOPICS.filter((t) => t.group === group).map((t) => (
            <button key={t.id} type="button" className="row-link" onClick={() => start({ mode: 'topic', topicId: t.id })}>
              <span>{t.title}</span>
              <span aria-hidden="true">›</span>
            </button>
          ))}
        </details>
      ))}
    </main>
  );
}

export function Progress({ start }: { start: (s: Session) => void }) {
  const { state } = useStore();
  const [direction, setDirection] = useState<'all' | 'en-es' | 'es-en'>('all');
  const reviewed = state.attempts.filter((attempt) => attempt.review && (attempt.channel === 'keyboard' || attempt.channel === 'hand') && !attempt.guided && attempt.outcome !== 'unscored');
  const recalled = reviewed.filter((attempt) => attempt.outcome === 'right').length;
  const dictations = state.attempts.filter((attempt) => attempt.channel === 'dictation');
  return (
    <main className="screen">
      <header className="title">
        <h1 tabIndex={-1}>Progreso</h1>
        <p className="muted">{state.answered} respuestas en total</p>
      </header>

      {!!reviewed.length && (
        <section className="card">
          <h2>Repasos sin pistas</h2>
          <p>{recalled} de {reviewed.length} resueltos en los intentos recientes.</p>
        </section>
      )}
      {!!dictations.length && <section className="card">
        <h2>Dictado</h2>
        <p>{dictations.filter((attempt) => attempt.outcome === 'right').length} de {dictations.length} frases recientes transcritas correctamente.</p>
      </section>}
      <h2>Últimos errores</h2>
      {!state.mistakes.length && <p className="card muted">Todavía no hay errores anotados. Aparecen acá cuando practiques.</p>}
      {state.mistakes.slice(0, 8).map((m, index) => (
        <article key={m.id ?? `${m.at}-${index}`} className="card mistake">
          <p className="muted small">{topicById(m.topicId).title}{m.focus ? ` · ${FOCUS_LABELS[m.focus]}` : ''}</p>
          <p>{m.prompt}</p>
          {m.answer === '(a mano)' ? <p className="muted small">Escrita a mano</p> : <p className="wrote">{m.answer || '(vacío)'}</p>}
          <p className="model">{m.best}</p>
          <button type="button" className="chip" onClick={() => start({ mode: 'review', target: reviewForMistake(state, m) })}>Practicar este error</button>
        </article>
      ))}

      <h2>Dominio por tema</h2>
      <label className="field">
        Sentido de práctica
        <select value={direction} onChange={(event) => setDirection(event.target.value as typeof direction)}>
          <option value="all">Todos</option>
          <option value="en-es">Inglés → español</option>
          <option value="es-en">Español → inglés</option>
        </select>
      </label>
      {GROUPS.map((group) => (
        <section key={group} className="card">
          <h3>{group}</h3>
          <ul className="mastery">
            {TOPICS.filter((t) => t.group === group).map((t) => {
              const s = direction === 'all' ? state.skills[t.id] : state.directionSkills[skillKey(t.id, direction)];
              return (
                <li key={t.id}>
                  <span>{t.title}</span>
                  <span className="muted small">{s ? `${Math.round(current(s) * 100)}%` : 'sin practicar'}</span>
                  <Meter value={current(s)} label={`Dominio de ${t.title}`} />
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </main>
  );
}

export function Settings() {
  const { state, update } = useStore();
  const [config, setConfig] = useState(loadAi);
  const [message, setMessage] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [backup, setBackup] = useState<State | null>(null);
  const [saving, setSaving] = useState(false);
  const [offlineReady, setOfflineReady] = useState(() => !!navigator.serviceWorker?.controller);
  const importVersion = useRef(0);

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

  function exportData() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'cuaderno-respaldo.json' });
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importData(file?: File) {
    if (!file) return;
    const version = ++importVersion.current;
    setBackup(null);
    setConfirmReset(false);
    try {
      if (file.size > 10_000_000) throw new Error('size');
      const parsed = parseBackup(JSON.parse(await file.text()));
      if (version !== importVersion.current) return;
      setBackup(parsed);
      setMessage('');
    } catch {
      if (version === importVersion.current) setMessage('Ese archivo no es un respaldo válido.');
    }
  }

  async function replaceProgress(next: State, success: string) {
    setSaving(true);
    try {
      if (await update(() => next, true)) {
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
          <select value={state.direction} onChange={(e) => update(() => ({ direction: e.target.value as State['direction'] }))}>
            <option value="en-es">Inglés → español</option>
            <option value="es-en">Español → inglés (más exigente)</option>
            <option value="mixed">Mezclado</option>
          </select>
        </label>
        <label className="field">
          Objetivo diario
          <select value={state.goal} onChange={(e) => update(() => ({ goal: Number(e.target.value) }))}>
            {GOALS.map((n) => <option key={n} value={n}>{n} respuestas</option>)}
          </select>
        </label>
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

      <section className="card">
        <h2>Cómo leer la pronunciación</h2>
        <ul className="notes">
          <li><b>á é í ó ú</b>: ahí va la fuerza.</li>
          <li><b>aa, ii, oo, uu, ee</b>: sonido alargado.</li>
          <li><b>th</b>: lengua entre los dientes (think).</li>
          <li><b>d</b> en "dis, dat": d suave, casi con la lengua afuera.</li>
          <li><b>j</b>: aire suave, no la jota fuerte (house).</li>
          <li><b>dch</b>: como la J de "John".</li>
          <li><b>‿</b>: se dicen pegadas.</li>
        </ul>
      </section>

      <section className="card">
        <h2>Tus datos</h2>
        <p className="muted small">{offlineReady ? 'Práctica local disponible sin conexión.' : 'La práctica sin conexión estará lista cuando se cargue la versión instalada.'}</p>
        <button type="button" className="secondary" onClick={exportData}>Exportar respaldo</button>
        <label className="field">
          Restaurar respaldo
          <input type="file" disabled={saving} accept="application/json" onChange={(e) => {
            void importData(e.target.files?.[0]);
            e.target.value = '';
          }} />
        </label>
        {backup && <div className="card">
          <p>Este respaldo tiene {backup.answered} respuestas. Restaurarlo reemplaza el progreso actual.</p>
          <div className="row">
            <button type="button" className="secondary" disabled={saving} onClick={() => void replaceProgress(backup, 'Respaldo restaurado.')}>Confirmar restauración</button>
            <button type="button" className="secondary" disabled={saving} onClick={() => setBackup(null)}>Cancelar</button>
          </div>
        </div>}
        {!confirmReset
          ? <button type="button" className="danger" disabled={saving || !!backup} onClick={() => setConfirmReset(true)}>Borrar mi progreso</button>
          : (
            <div className="row">
              <button type="button" className="danger" disabled={saving} onClick={() => void replaceProgress(initialState(), 'Progreso borrado.')}>Sí, borrar todo</button>
              <button type="button" className="secondary" disabled={saving} onClick={() => setConfirmReset(false)}>Cancelar</button>
            </div>
          )}
        <p role="status" className="small">{message}</p>
      </section>
    </main>
  );
}
