import { useState } from 'react';
import { ACCENTS, ipaOf, SYMBOLS, type Accent } from '../content/ipa';
import { ENTRIES, GROUPS, type Entry, type Group } from '../content/pronunciation-lab';
import { curatedFor, TOPIC_IDS } from '../domain/bank';
import { DRILL_SIZE, pickDrill, type Question } from '../domain/drill';
import { keepEntry, PRON_ITEMS, pronQuestion, SKILL_LABELS, type PronItem, type PronSkill } from '../domain/pron-lab';
import { seeded } from '../domain/rng';
import { labStats, markHard } from '../services/labs';
import { newAttemptId } from '../services/progress';
import { canSpeak } from '../services/speech';
import { useBack } from './back';
import { Drill } from './Drill';
import { Fav, FavHead } from './Fav';
import { Icon } from './icons';
import { Listen } from './parts';
import { useStore } from './store';
import { VoicePractice } from './VoicePractice';

const PAGE = 30;
const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const titleOf = (entry: Entry) => [...new Set(entry.parts.map((part) => part.word))].join(' / ');

type View = { kind: 'home' } | { kind: 'card'; id: string } | { kind: 'speak'; entries: Entry[] } |
  { kind: 'drill'; title: string; questions: Question[]; blind: boolean };

let sentences: { en: string; es: string }[] | undefined;
/** Una frase escrita a mano del cuaderno que use la palabra, si la ficha no trae la suya. */
function exampleFor(word: string) {
  sentences ??= TOPIC_IDS.flatMap((topic) => curatedFor(topic)).map((exercise) => ({ en: exercise.en[0], es: exercise.es[0] }));
  const pattern = new RegExp(`(?<![a-z'])${word.replace(/[^a-z' ]/gi, '')}(?![a-z'])`, 'i');
  return sentences.find((sentence) => pattern.test(sentence.en));
}

export function PronunciationLab({ onExit }: { onExit: () => void }) {
  const { state, update } = useStore();
  const { accent } = state;
  const british = accent === 'en-GB';
  const soundOf = (entry: Entry) => entry.parts.map((part) => british ? `/${ipaOf(part.word, accent, part.cue)}/` : part.cue).join(' / ');
  const [view, setView] = useState<View>({ kind: 'home' });
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('priority');
  const [shown, setShown] = useState(PAGE);
  useBack(view.kind !== 'home', () => setView({ kind: 'home' }));
  const hard = (id: string) => !!state.labMarks['pr:' + id]?.saved;
  const home = () => setView({ kind: 'home' });

  function practise(title: string, keep: (item: PronItem) => boolean, blind = false, single = false) {
    const rng = seeded(Date.now() % 2 ** 31);
    const audible = (item: PronItem) => canSpeak() || !['listen', 'samehear', 'write'].includes(item.skill);
    const pool = PRON_ITEMS.filter((item) => keep(item) && audible(item)).map((item) => ({ ...item, wanted: !!item.entry && hard(item.entry.id) }));
    // Desde una ficha se preguntan todas sus destrezas; en una tanda, una por palabra.
    const items = single ? pool.slice(0, DRILL_SIZE) : pickDrill(pool, state.labCards, Date.now(), rng);
    setView({ kind: 'drill', title, questions: items.map((item) => pronQuestion(item, rng, accent)), blind });
    window.scrollTo(0, 0);
  }

  function speaking() {
    const rng = seeded(Date.now() % 2 ** 31);
    const order = ENTRIES.filter((entry) => !entry.groups.includes('het'))
      .map((entry) => ({ entry, rank: (hard(entry.id) ? 0 : entry.priority ? 1 : 2) + rng() }))
      .sort((a, b) => a.rank - b.rank);
    setView({ kind: 'speak', entries: order.slice(0, 6).map(({ entry }) => entry) });
    window.scrollTo(0, 0);
  }

  if (view.kind === 'drill') return <Drill from="Pronunciación" title={view.title} questions={view.questions} blind={view.blind} lang={accent} onClose={home} />;
  if (view.kind === 'speak') return <Speaking entries={view.entries} onClose={home} />;
  if (view.kind === 'card') {
    const entry = ENTRIES.find((e) => e.id === view.id)!;
    return <Sheet entry={entry} onClose={home} onPractise={() => practise(titleOf(entry), (item) => item.entry?.id === entry.id, false, true)} />;
  }

  const now = Date.now();
  const stats = labStats(state, 'pr', now);
  const found = ENTRIES.filter((entry) => {
    const inGroup = group === 'all' || (group === 'priority' ? !!entry.priority || !!query.trim()
      : group === 'mine' ? hard(entry.id) : entry.groups.includes(group as Group));
    return inGroup && (!query.trim() || fold(entry.parts.map((part) => `${part.word} ${part.meaning}`).join(' ')).includes(fold(query.trim())));
  });
  const modes: [string, (item: PronItem) => boolean][] = [
    ['De oído', (item) => item.skill === 'listen' || item.skill === 'write'],
    ['Pares parecidos', (item) => item.skill === 'listen'],
    ['¿Suenan igual?', (item) => item.skill === 'same' || item.skill === 'samehear'],
    ['Leer símbolos', (item) => item.skill === 'symbol'],
    ['Escritura engañosa', (item) => item.skill === 'write' && !!item.entry?.groups.some((g) => g === 'spelling' || g === 'silent')],
    ['Terminaciones', (item) => item.skill === 'ending'],
    ['Sílaba fuerte', (item) => item.skill === 'stress'],
    ['Según el contexto', (item) => item.skill === 'sense'],
  ];

  return <main className="screen">
    <header className="bar">
      <button type="button" className="icon" onClick={onExit} aria-label="Volver"><Icon name="close" /></button>
      <h1 tabIndex={-1}>Pronunciación</h1>
    </header>
    <ul className="figures compact" aria-label="Tu avance">
      <li><b>{stats.practised}</b><span>practicadas</span></li>
      <li><b>{stats.due}</b><span>para repasar</span></li>
      <li><b>{stats.mastered}</b><span>afianzadas</span></li>
      <li><b>{stats.answered ? Math.round(stats.right / stats.answered * 100) + ' %' : '—'}</b><span>sin ayuda</span></li>
    </ul>
    <div className="segmented" role="group" aria-label="Acento">
      {(Object.keys(ACCENTS) as Accent[]).map((id) => <button key={id} type="button" aria-pressed={accent === id}
        onClick={() => void update(() => ({ accent: id }))}>{ACCENTS[id]}</button>)}
    </div>
    <button type="button" className="primary" onClick={() => practise('Repaso de 5 minutos', () => true)}>Practicar 10</button>
    <details className="card">
      <summary>Elegir el tipo de ejercicio</summary>
      <div className="row">
        {modes.map(([label, keep]) => <button key={label} type="button" className="chip" onClick={() => practise(label, keep)}>{label}</button>)}
        <button type="button" className="chip" onClick={() => practise('Modo difícil', (item) => item.skill === 'write' || item.skill === 'listen', true)}>Difícil: corrige al final</button>
        <button type="button" className="chip" onClick={speaking}>Hablar y compararme</button>
      </div>
    </details>
    {!!stats.answered && <section className="card">
      {(Object.keys(SKILL_LABELS) as PronSkill[]).map((skill) => {
        const one = labStats(state, 'pr', now, skill);
        return one.answered ? <p key={skill} className="small">{SKILL_LABELS[skill]}: {one.right} de {one.answered} sin ayuda</p> : null;
      })}
    </section>}

    <label className="search">
      <Icon name="search" size={20} />
      <span className="sr-only">Buscar palabra o significado</span>
      <input type="search" value={query} placeholder="Buscar palabra o significado…" onChange={(event) => { setQuery(event.target.value); setShown(PAGE); }} />
    </label>
    <label className="field">
      Mostrar
      <select value={group} onChange={(event) => { setGroup(event.target.value); setShown(PAGE); }}>
        <option value="priority">Las prioritarias</option>
        <option value="mine">Las que me cuestan</option>
        {Object.entries(GROUPS).map(([id, [label]]) => <option key={id} value={id}>{label}</option>)}
        <option value="all">Todas</option>
      </select>
    </label>
    <section className="card" aria-live="polite">
      <p className="muted small">{found.length ? `${found.length} fichas` : group === 'mine' ? 'Todavía no marcaste ninguna.' : 'Ninguna ficha coincide.'}</p>
      {found.slice(0, shown).map((entry) => <div key={entry.id} className="favrow">
        <button type="button" className="row-link" onClick={() => { setView({ kind: 'card', id: entry.id }); window.scrollTo(0, 0); }}>
          <span><b lang="en">{titleOf(entry)}</b> · {soundOf(entry)}</span><Icon name="chevron" size={18} />
        </button>
        <Fav {...keepEntry(entry)} from="Pronunciación" named />
      </div>)}
      {found.length > shown && <button type="button" className="chip" onClick={() => setShown(shown + PAGE)}>Ver más</button>}
    </section>
    <details className="card">
      <summary>Cómo leer los símbolos</summary>
      <ul className="symbols">
        {SYMBOLS.map(([symbol, word, tip]) => <li key={symbol}><b>{symbol}</b><span><i lang="en">{word}</i> · {tip}</span></li>)}
      </ul>
    </details>
    <p className="muted small">Las pistas en letras siguen el acento de EE. UU.; con «Británico» guiate por los símbolos. La voz es la del dispositivo y puede no tener ese acento. La app no puntúa tu pronunciación: te escuchás y comparás.</p>
  </main>;
}

function Difficult({ entry }: { entry: Entry }) {
  const { state, update } = useStore();
  const on = !!state.labMarks['pr:' + entry.id]?.saved;
  function toggle() {
    const stamp = newAttemptId();
    void update((latest) => markHard(latest, entry, !on, stamp, Date.now()));
  }
  return <button type="button" className="chip flag" aria-pressed={on} onClick={toggle}>
    {on ? 'Me cuesta: está en Mis dificultades' : 'Me cuesta'}
  </button>;
}

function Sheet({ entry, onClose, onPractise }: { entry: Entry; onClose: () => void; onPractise: () => void }) {
  const { accent } = useStore().state;
  const het = entry.groups.includes('het');
  const practisable = PRON_ITEMS.some((item) => item.entry?.id === entry.id);
  return <main className="screen">
    <header className="bar">
      <button type="button" className="icon" onClick={onClose} aria-label="Volver"><Icon name="close" /></button>
      <h1 tabIndex={-1} lang="en">{titleOf(entry)}</h1>
    </header>
    {entry.parts.map((part, i) => {
      const example = part.example ? { en: part.example, es: '' } : exampleFor(part.word);
      return <section key={i} className="card">
        <FavHead en={part.word} es={part.meaning} note={part.cue} from="Pronunciación" named><h2 lang="en">{part.word}</h2></FavHead>
        <p className="natural">{part.cue}</p>
        <p className="ipa">/{ipaOf(part.word, accent, part.cue)}/ <span className="muted small">{ACCENTS[accent]}{accent === 'en-GB' ? ' · la pista en letras es de EE. UU.' : ''}</span></p>
        <p>{part.meaning}{entry.ending ? ` · final «${entry.ending}»` : ''}</p>
        {!het && <Listen text={part.word} lang={accent} />}
        {example && <>
          <FavHead en={example.en} es={example.es} from="Pronunciación" named>
            <p lang="en" className="model">{example.en}</p>
            {example.es && <p className="muted">{example.es}</p>}
          </FavHead>
          <Listen text={example.en} lang={accent} />
        </>}
      </section>;
    })}
    {entry.discriminable === false && !het && <p className="card">Suenan igual: solo el contexto las distingue.</p>}
    {het && <p className="muted small">La voz del dispositivo puede leer mal estas palabras: guiate por la pista.</p>}
    <section className="card">
      {entry.groups.map((group) => <div key={group}>
        <h2>{GROUPS[group][0]}</h2>
        <p className="small">{GROUPS[group][1]}</p>
      </div>)}
      <VoicePractice key={entry.id} />
    </section>
    {practisable && <button type="button" className="primary" onClick={onPractise}>Practicar esta</button>}
    <Difficult entry={entry} />
  </main>;
}

/** Escuchar, grabarse y comparar. La nota la pone quien habla y no cuenta como acierto comprobado. */
function Speaking({ entries, onClose }: { entries: Entry[]; onClose: () => void }) {
  const { state, update } = useStore();
  const [at, setAt] = useState(0);
  const [alone, setAlone] = useState(false);
  const entry = entries[at];

  function rate(cost: boolean) {
    const stamp = newAttemptId();
    void update((latest) => markHard(latest, entry, cost, stamp, Date.now()));
    setAt(at + 1);
    window.scrollTo(0, 0);
  }

  const model = () => entry.parts.map((part) => <div key={part.word}>
    <p className="natural">{state.accent === 'en-GB' ? `/${ipaOf(part.word, state.accent, part.cue)}/` : part.cue}</p>
    <Listen text={part.example ?? part.word} lang={state.accent} />
  </div>);

  return <main className="screen">
    <header className="bar">
      <button type="button" className="icon" onClick={onClose} aria-label="Salir"><Icon name="close" /></button>
      <span className="topic">Hablar y compararme</span>
      {entry && <span className="count">{at + 1}/{entries.length}</span>}
    </header>
    {!entry ? <>
      <section className="card" role="status"><p>Listo. Lo que marcaste como difícil vuelve primero.</p></section>
      <button type="button" className="primary" onClick={onClose}>Volver</button>
    </> : <>
      <div className="segmented" role="group" aria-label="Modo">
        <button type="button" aria-pressed={!alone} onClick={() => setAlone(false)}>Imitando</button>
        <button type="button" aria-pressed={alone} onClick={() => setAlone(true)}>Sin modelo</button>
      </div>
      <section key={entry.id} className="card">
        <FavHead {...keepEntry(entry)} from="Pronunciación"><p className="muted small">Escuchá, grabate y compará</p></FavHead>
        {entry.parts.map((part) => <div key={part.word}>
          <h2 lang="en">{part.word}</h2>
          <p className="muted">{part.meaning}</p>
        </div>)}
        {!alone && model()}
        <VoicePractice key={entry.id} />
        {alone && <details>
          <summary>Ver y escuchar el modelo (después de grabarte)</summary>
          {model()}
        </details>}
      </section>
      <div className="row">
        <button type="button" className="secondary" onClick={() => rate(false)}>Me salió</button>
        <button type="button" className="secondary" onClick={() => rate(true)}>Me costó</button>
      </div>
    </>}
  </main>;
}
