import { useState } from 'react';
import { pickDrill, type Question } from '../domain/drill';
import { seeded } from '../domain/rng';
import { keepVerb, newVerbs, ofKind, VERBS, verbItems, verbKey, verbQuestion, type Verb, type VerbKind, type VerbSkill } from '../domain/verbs';
import { labStats, MASTERED_REPS } from '../services/labs';
import { speak, canSpeak } from '../services/speech';
import { useBack } from './back';
import { Drill } from './Drill';
import { Fav } from './Fav';
import { Icon } from './icons';
import { useStore } from './store';

const MODES = [['past', 'Al pasado'], ['base', 'Infinitivo'], ['both', 'Los dos']] as const;
type Mode = (typeof MODES)[number][0];
const KINDS = [['all', 'Todos'], ['regular', 'Regulares'], ['irregular', 'Irregulares']] as const;
const PAGE = 25;
const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export function Verbs({ onExit }: { onExit: () => void }) {
  const { state } = useStore();
  const [mode, setMode] = useState<Mode>('past');
  const [kind, setKind] = useState<VerbKind>('all');
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState(PAGE);
  const [drill, setDrill] = useState<Question[] | null>(null);
  useBack(!!drill, () => setDrill(null));

  const skills: VerbSkill[] = mode === 'both' ? ['past', 'base'] : [mode];
  function practise() {
    const rng = seeded(Date.now() % 2 ** 31);
    const items = pickDrill(verbItems(state.labCards, skills, kind), state.labCards, Date.now(), rng);
    setDrill(items.map(verbQuestion));
    window.scrollTo(0, 0);
  }

  if (drill) return <Drill title="Verbos" from="Verbos" questions={drill} onClose={() => setDrill(null)} />;

  const stats = labStats(state, 'vb', Date.now());
  const next = newVerbs(state.labCards, skills[0], kind);
  const needle = fold(query.trim());
  const found = ofKind(kind).filter((verb) => !needle || fold(`${verb.base} ${verb.past.join(' ')} ${verb.es}`).includes(needle));
  const level = (verb: Verb) => {
    const cards = skills.map((skill) => state.labCards[verbKey(verb, skill)]).filter(Boolean);
    return !cards.length ? '' : cards.every((card) => card.reps >= MASTERED_REPS) ? 'sabido' : 'aprendiendo';
  };
  const row = (verb: Verb) => <li key={verb.base}>
    <div>
      <p lang="en"><b>{verb.base}</b> → <b>{verb.past.join(' / ')}</b></p>
      <p className="muted small">{verb.es}{verb.irregular ? ' · irregular' : ''}{level(verb) ? ` · ${level(verb)}` : ''}</p>
    </div>
    {canSpeak() && <button type="button" className="icon" aria-label={`Escuchar ${verb.base} y su pasado`}
      onClick={() => speak(`${verb.base}. ${verb.past[0]}.`, false)}><Icon name="play" size={18} /></button>}
    <Fav {...keepVerb(verb)} from="Verbos" named />
  </li>;

  return <main className="screen">
    <header className="bar">
      <button type="button" className="icon" onClick={onExit} aria-label="Volver"><Icon name="close" /></button>
      <h1 tabIndex={-1}>Verbos</h1>
    </header>

    <section className="card">
      <p className="muted small">¿Qué querés escribir?</p>
      <div className="segmented three" role="group" aria-label="Qué escribir">
        {MODES.map(([id, label]) => <button key={id} type="button" aria-pressed={mode === id} onClick={() => setMode(id)}>{label}</button>)}
      </div>
      <div className="segmented three" role="group" aria-label="Qué verbos">
        {KINDS.map(([id, label]) => <button key={id} type="button" aria-pressed={kind === id} onClick={() => { setKind(id); setShown(PAGE); }}>{label}</button>)}
      </div>
      <button type="button" className="primary" onClick={practise}>Practicar 10</button>
    </section>

    <ul className="figures compact" aria-label="Tu avance">
      <li><b>{stats.practised}</b><span>de {VERBS.length} vistos</span></li>
      <li><b>{stats.mastered}</b><span>sabidos</span></li>
      <li><b>{stats.due}</b><span>a repasar</span></li>
    </ul>

    {!!next.length && <section className="card">
      <h2>Tus próximos verbos</h2>
      <p className="muted small">Miralos y escuchalos antes de practicar: entran primero.</p>
      <ul className="verbs">{next.map(row)}</ul>
    </section>}

    <label className="search">
      <Icon name="search" size={20} />
      <span className="sr-only">Buscar verbo en inglés o español</span>
      <input type="search" value={query} placeholder="Buscar verbo…" onChange={(event) => { setQuery(event.target.value); setShown(PAGE); }} />
    </label>
    <section className="card" aria-live="polite">
      <p className="muted small">{found.length ? `${found.length} verbos, del más usado al menos` : 'Ningún verbo coincide.'}</p>
      <ul className="verbs">{found.slice(0, shown).map(row)}</ul>
      {found.length > shown && <button type="button" className="chip" onClick={() => setShown(shown + PAGE)}>Ver más</button>}
    </section>
  </main>;
}
