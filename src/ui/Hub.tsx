// «Practicar»: todo lo que se puede hacer, ordenado por habilidad. «Hoy» queda para lo que toca ahora.
import { useMemo, useState } from 'react';
import { catalogTopics } from '../domain/catalog';
import { workshopTasks } from '../domain/workshop';
import { labStats } from '../services/labs';
import { studyAdvice } from '../services/study-advice';
import { canReview } from '../services/practice-plan';
import { reviewForMistake } from '../services/progress';
import type { Session } from './Practice';
import { Icon } from './icons';
import { useStore } from './store';
import { Tile } from './Tile';
import { FavoritesLink } from './Favorites';

const GROUPS = ['Unidades', 'Grammar Bank', 'Gramática básica', 'Conectores', 'Vocabulario', 'Viaje a Londres', 'Situaciones', 'Mis temas'] as const;
const WAYS = [['es-en', 'ES → EN', 'Español a inglés'], ['en-es', 'EN → ES', 'Inglés a español'], ['mixed', 'Mezclado', 'Los dos sentidos']] as const;
/** Busca sin distinguir mayúsculas ni tildes. */
const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export function Hub({ start, openWords }: { start: (s: Session) => void; openWords: () => void }) {
  const { state, update } = useStore();
  const [query, setQuery] = useState('');
  const [clock] = useState(Date.now);
  const { weak, direction, dueErrors, hasReview } = useMemo(() => studyAdvice(state, clock), [clock, state]);
  const olderReview = hasReview ? undefined : state.mistakes.map((mistake) => reviewForMistake(state, mistake))
    .find((target) => canReview(target, state.bank));
  const catalog = catalogTopics(state.bank);
  const needle = fold(query.trim());
  const matching = useMemo(() => {
    const ids = new Set<string>();
    if (!needle) return ids;
    for (const entries of [state.bank.words, state.bank.sentences, state.bank.texts]) {
      for (const entry of entries) {
        if ([...entry.en, ...entry.es].some((text) => fold(text).includes(needle))) ids.add(entry.topicId);
      }
    }
    return ids;
  }, [needle, state.bank]);
  const found = needle ? catalog.filter((t) => matching.has(t.id) || fold(`${t.title} ${t.group}`).includes(needle)) : null;
  const topicRow = (t: (typeof catalog)[number]) => (
    <button key={t.id} type="button" className="row-link" onClick={() => start({ mode: 'topic', topicId: t.id })}>
      <span>{t.title}</span>
      <Icon name="chevron" size={18} />
    </button>
  );

  return <main className="screen">
    <header className="title">
      <h1 tabIndex={-1}>Practicar</h1>
      <p className="muted">Elegí qué querés entrenar.</p>
    </header>

    <FavoritesLink onClick={() => start({ mode: 'favorites' })} />

    <h2 className="section">Traducir y escribir</h2>
    <div className="segmented three" role="group" aria-label="Sentido de la traducción">
      {WAYS.map(([id, label, name]) => <button key={id} type="button" aria-pressed={state.direction === id} aria-label={name}
        onClick={() => void update(() => ({ direction: id }))}>{label}</button>)}
    </div>
    <div className="grid">
      <Tile tone="write" icon="pen" title="Práctica libre" detail="Frases mezcladas" onClick={() => start({ mode: 'mix' })} />
      {(hasReview || olderReview) && <Tile tone="write" icon="repeat" title="Mis errores" detail="Lo que te salió mal" due={dueErrors}
        onClick={() => start(hasReview ? { mode: 'review', direction } : { mode: 'review', target: olderReview })} />}
      <Tile tone="write" icon="text" title="Textos" detail="Párrafos cortos" onClick={() => start({ mode: 'texts' })} />
      <Tile tone="write" icon="keyboard" title="Redacción" detail="80 a 140 palabras" onClick={() => start({ mode: 'writing' })} />
      {!!workshopTasks(state.mistakes, state.workshop, clock, 1).length &&
        <Tile tone="write" icon="target" title="Taller" detail="Reescribí tus frases" onClick={() => start({ mode: 'workshop' })} />}
    </div>

    <h2 className="section">Vocabulario y verbos</h2>
    <div className="grid">
      <Tile tone="vocab" icon="history" title="Verbos" detail="Pasado e infinitivo" due={labStats(state, 'vb', clock).due} onClick={() => start({ mode: 'verbs' })} />
      <Tile tone="vocab" icon="words" title="Palabras" detail="Una por una" onClick={openWords} />
      <Tile tone="vocab" icon="pair" title="Falsos amigos" detail="Palabras que engañan" due={labStats(state, 'ff', clock).due} onClick={() => start({ mode: 'friends' })} />
      <Tile tone="vocab" icon="repeat" title="Contrastes" detail="make o do, since o for" onClick={() => start({ mode: 'contrasts' })} />
      <Tile tone="vocab" icon="box" title="Mi banco" detail="Tu material importado" onClick={() => start({ mode: 'bank' })} />
    </div>

    <h2 className="section">Escuchar y hablar</h2>
    <div className="grid">
      <Tile tone="listen" icon="headphones" title="Pronunciación" detail="Oído y tu voz" due={labStats(state, 'pr', clock).due} onClick={() => start({ mode: 'pronunciation' })} />
      <Tile tone="listen" icon="play" title="Dictado" detail="Escribí lo que oís" onClick={() => start({ mode: 'dictation' })} />
      <Tile tone="listen" icon="chat" title="Conversaciones" detail="Hotel, farmacia…" onClick={() => start({ mode: 'conversation' })} />
      <Tile tone="listen" icon="search" title="Comprensión" detail="Leé y respondé" onClick={() => start({ mode: 'reading' })} />
    </div>

    <h2 className="section">Gramática y examen</h2>
    <div className="grid">
      <Tile tone="study" icon="text" title="Gramática" detail="Reglas y práctica" onClick={() => start({ mode: 'grammar' })} />
      <Tile tone="study" icon="exam" title="Examen B2" detail="Con reloj" onClick={() => start({ mode: 'exam' })} />
    </div>

    {!!weak.length && <>
      <h2 className="section">Temas para pulir</h2>
      <section className="card list">
        {weak.map(({ id, title, value }) => <button key={id} type="button" className="row-link" onClick={() => start({ mode: 'topic', topicId: id })}>
          <span>{title}</span><span className="muted small">{Math.round(value * 100)} %</span>
        </button>)}
      </section>
    </>}

    <h2 className="section">Temas</h2>
    <label className="search">
      <Icon name="search" size={20} />
      <span className="sr-only">Buscar tema o material importado</span>
      <input type="search" value={query} placeholder="Buscar tema o material importado…" onChange={(event) => setQuery(event.target.value)} />
    </label>
    {found ? <div className="card list" aria-live="polite">
      <p className="muted small">{found.length ? `${found.length} ${found.length === 1 ? 'tema' : 'temas'}` : 'Ningún tema coincide. Probá con otra palabra.'}</p>
      {found.map(topicRow)}
    </div> : GROUPS.map((group) => {
      const topics = catalog.filter((t) => t.group === group);
      if (!topics.length) return null;
      return <details key={group} className="card group">
        <summary>{group}<span className="aside">{topics.length} temas</span></summary>
        {topics.map(topicRow)}
      </details>;
    })}
  </main>;
}
