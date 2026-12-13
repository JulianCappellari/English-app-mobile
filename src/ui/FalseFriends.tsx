import { useState } from 'react';
import { pickDrill, type Question } from '../domain/drill';
import {
  CATEGORIES, contextsOf, FRIENDS, friendItems, friendQuestion, KIND_LABELS, RELATED, SKILL_LABELS, slugOf, trapSentenceOf,
  type Friend, type FriendFilter, type FriendSkill,
} from '../domain/false-friends';
import { addFindings, vocabKey } from '../domain/lab/model';
import { seeded } from '../domain/rng';
import { contextsUsed, MASTERED_REPS, labStats, setSaved } from '../services/labs';
import { newAttemptId } from '../services/progress';
import { canSpeak } from '../services/speech';
import { useBack } from './back';
import { Drill } from './Drill';
import { Fav, FavHead } from './Fav';
import { Icon } from './icons';
import { Listen } from './parts';
import { useStore } from './store';

const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const PAGE = 30;

type View = { kind: 'home' } | { kind: 'card'; id: string } | { kind: 'drill'; title: string; questions: Question[]; blind: boolean };

export function FalseFriends({ onExit }: { onExit: () => void }) {
  const { state } = useStore();
  const [view, setView] = useState<View>({ kind: 'home' });
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [shown, setShown] = useState(PAGE);
  useBack(view.kind !== 'home', () => setView({ kind: 'home' }));
  const marked = (id: string) => state.labMarks['ff:' + id];
  const wanted = new Set(Object.keys(state.labMarks).filter((id) => state.labMarks[id].errors > 0 || state.labMarks[id].saved));

  function practise(title: string, pool: readonly Friend[], filter: FriendFilter = {}) {
    const rng = seeded(Date.now() % 2 ** 31);
    const all = friendItems(state.labCards, wanted, pool, { audio: canSpeak(), ...filter });
    // Desde una ficha se preguntan todas sus destrezas; en una tanda, una por palabra.
    const items = pool.length === 1 ? all : pickDrill(all, state.labCards, Date.now(), rng);
    setView({ kind: 'drill', title, questions: items.map((item) => friendQuestion(item, rng, state.labCards[item.key])), blind: !!filter.hard });
    window.scrollTo(0, 0);
  }

  const modes: [string, FriendSkill][] = [['Inglés → español', 'translate'], ['Detectar el error', 'detect'], ['Completar', 'cloze'],
    ['Traducir', 'produce'], ['Reescribir', 'fix'], ...(canSpeak() ? [['Escuchar', 'listen'] as [string, FriendSkill]] : [])];

  if (view.kind === 'drill') return <Drill from="Falsos amigos" title={view.title} questions={view.questions} blind={view.blind} onClose={() => setView({ kind: 'home' })} />;
  if (view.kind === 'card') {
    const friend = FRIENDS.find((entry) => slugOf(entry) === view.id)!;
    return <Sheet friend={friend} onClose={() => setView({ kind: 'home' })} onPractise={() => practise(friend.english, [friend])} />;
  }

  const stats = labStats(state, 'ff', Date.now());
  const mine = FRIENDS.filter((friend) => wanted.has('ff:' + slugOf(friend)));
  const found = FRIENDS.filter((friend) => {
    const id = slugOf(friend);
    const inFilter = filter === 'all' || (filter === 'errors' ? (marked(id)?.errors ?? 0) > 0 : filter === 'saved' ? !!marked(id)?.saved
      : filter in KIND_LABELS ? friend.kind === filter : friend.category === filter);
    return inFilter && (!query.trim() || fold(`${friend.english} ${friend.meaning_es} ${friend.confusion_es} ${friend.alternative_en}`).includes(fold(query.trim())));
  });

  // Las palabras de apoyo no tienen ficha ni repaso: se consultan desde el buscador.
  const extra = query.trim() ? RELATED.filter((entry) => fold(`${entry.english} ${entry.meaning_es} ${entry.contrast}`).includes(fold(query.trim()))) : [];

  return <main className="screen">
    <header className="bar">
      <button type="button" className="icon" onClick={onExit} aria-label="Volver"><Icon name="close" /></button>
      <h1 tabIndex={-1}>Falsos amigos</h1>
    </header>
    <ul className="figures compact" aria-label="Tu avance">
      <li><b>{stats.practised}</b><span>vistas de {FRIENDS.length}</span></li>
      <li><b>{stats.due}</b><span>para repasar</span></li>
      <li><b>{stats.mastered}</b><span>afianzadas</span></li>
      <li><b>{stats.answered ? Math.round(stats.right / stats.answered * 100) + ' %' : '—'}</b><span>sin ayuda</span></li>
    </ul>
    <button type="button" className="primary" onClick={() => practise('Falsos amigos', FRIENDS)}>Practicar 10</button>
    {!!mine.length && <button type="button" className="secondary" onClick={() => practise('Mis confusiones', mine)}>Mis confusiones ({mine.length})</button>}
    <details className="card">
      <summary>Elegir el tipo de ejercicio</summary>
      <div className="row">
        {modes.map(([label, only]) => <button key={only} type="button" className="chip" onClick={() => practise(label, FRIENDS, { only })}>{label}</button>)}
        <button type="button" className="chip" onClick={() => practise('Modo difícil', FRIENDS, { hard: true })}>Difícil: escribir y corregir al final</button>
      </div>
    </details>

    <label className="search">
      <Icon name="search" size={20} />
      <span className="sr-only">Buscar en inglés o en español</span>
      <input type="search" value={query} placeholder="Buscar en inglés o en español…" onChange={(event) => { setQuery(event.target.value); setShown(PAGE); }} />
    </label>
    <label className="field">
      Mostrar
      <select value={filter} onChange={(event) => { setFilter(event.target.value); setShown(PAGE); }}>
        <option value="all">Todas</option>
        <option value="errors">Las que confundí al traducir</option>
        <option value="saved">Las que guardé</option>
        {Object.entries(KIND_LABELS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        {CATEGORIES.map((category) => <option key={category.num} value={category.num}>{category.title}</option>)}
      </select>
    </label>
    <section className="card" aria-live="polite">
      <p className="muted small">{found.length ? `${found.length} fichas` : 'Ninguna ficha coincide.'}</p>
      {found.slice(0, shown).map((friend) => <div key={friend.id} className="favrow">
        <button type="button" className="row-link" onClick={() => { setView({ kind: 'card', id: slugOf(friend) }); window.scrollTo(0, 0); }}>
          <span><b lang="en">{friend.english}</b> · {friend.meaning_es}</span><Icon name="chevron" size={18} />
        </button>
        <Fav en={friend.english} es={friend.meaning_es} from="Falsos amigos" named />
      </div>)}
      {found.length > shown && <button type="button" className="chip" onClick={() => setShown(shown + PAGE)}>Ver más</button>}
    </section>
    {!!extra.length && <section className="card">
      <h2>Palabras relacionadas</h2>
      {extra.map((entry) => <p key={entry.english} className="small"><b lang="en">{entry.english}</b>: {entry.meaning_es}</p>)}
    </section>}
  </main>;
}

function Sheet({ friend, onClose, onPractise }: { friend: Friend; onClose: () => void; onPractise: () => void }) {
  const { state, update } = useStore();
  const slug = slugOf(friend);
  const id = 'ff:' + slug;
  const mark = state.labMarks[id];
  const reported = state.flagged.includes(id);
  const related = RELATED.filter((entry) => entry.contrast === friend.english);
  const contexts = contextsOf(friend);
  const trap = trapSentenceOf(friend);
  const done = (Object.keys(SKILL_LABELS) as FriendSkill[]).filter((skill) => state.labCards[`${id}:${skill}`]);
  const used = contextsUsed(state, id);

  function save() {
    const at = Date.now();
    const stamp = newAttemptId();
    void update((latest) => ({
      ...setSaved(latest, id, true, at),
      lab: addFindings(latest.lab, [{
        key: vocabKey(friend.english), category: 'confusables', type: 'vocabulary', title: friend.english, meaning: friend.meaning_es,
        note: `Cuidado con ${friend.confusion_es}: ${friend.alternative_en}.`,
        occurrence: { kind: 'manual', fragment: friend.confusion_es, correction: friend.english, origin: 'ex:ff:' + slug,
          sentence: friend.example_es, confidence: 'high', pair: { en: friend.example_en, es: friend.example_es } },
      }], stamp, at),
    }));
  }

  return <main className="screen">
    <header className="bar">
      <button type="button" className="icon" onClick={onClose} aria-label="Volver"><Icon name="close" /></button>
      <h1 tabIndex={-1} lang="en">{friend.english}</h1>
    </header>
    <section className="card">
      <FavHead en={friend.english} es={friend.meaning_es} note={`Cuidado con ${friend.confusion_es}: ${friend.alternative_en}.`} from="Falsos amigos">
        <p className="muted small">{KIND_LABELS[friend.kind] ?? friend.kind}</p>
      </FavHead>
      <p><b>{friend.meaning_es}</b></p>
      <p>Cuidado con: {friend.confusion_es}.</p>
      <p>Para eso se dice: <b lang="en">{friend.alternative_en}</b></p>
      {related.map((entry) => <p key={entry.english} className="small"><b lang="en">{entry.english}</b>: {entry.meaning_es}</p>)}
    </section>
    <section className="card">
      <h2>En situación</h2>
      {contexts.map((context) => <div key={context.en} className="example">
        <FavHead en={context.en} es={context.es} from="Falsos amigos" named>
          <p lang="en" className="model">{context.en}</p>
          <p className="muted small">{context.es}</p>
        </FavHead>
        <Listen text={context.en} />
      </div>)}
    </section>
    {trap && <section className="card">
      <h2>Ojo con esta</h2>
      <p>Querés decir: {trap.es}</p>
      <p className="small">Así dice otra cosa: <s lang="en">{trap.wrong}</s></p>
      <FavHead en={trap.right} es={trap.es} from="Falsos amigos" named><p>Así sí: <b lang="en">{trap.right}</b></p></FavHead>
    </section>}
    <section className="card">
      <h2>Tu avance</h2>
      {!done.length && <p className="muted small">Todavía no la practicaste.</p>}
      {done.map((skill) => {
        const card = state.labCards[`${id}:${skill}`];
        return <p key={skill} className="small">{SKILL_LABELS[skill]}: {card.reps >= MASTERED_REPS ? 'bien fijado' : card.reps ? `${card.reps} de ${MASTERED_REPS} repasos` : 'a repasar'}</p>;
      })}
      <p className="small">Escrita bien en {used} {used === 1 ? 'situación distinta' : 'situaciones distintas'}.</p>
      <p className="muted small">Se da por afianzada con tres repasos escribiéndola, en fechas separadas, y en al menos dos situaciones.</p>
      {!!mark?.errors && <p className="small">La confundiste al traducir {mark.errors} {mark.errors === 1 ? 'vez' : 'veces'}.</p>}
    </section>
    <button type="button" className="primary" onClick={onPractise}>Practicar esta</button>
    <button type="button" className="secondary" disabled={mark?.saved} onClick={save}>{mark?.saved ? 'Guardada en Mis dificultades' : 'Agregar a mis dificultades'}</button>
    <button type="button" className="chip flag" aria-pressed={reported}
      onClick={() => void update((latest) => ({ flagged: reported ? latest.flagged.filter((entry) => entry !== id) : [...latest.flagged, id].slice(-100) }))}>
      {reported ? 'Marcada para revisar' : 'La explicación está mal'}
    </button>
    <p className="muted small">Material propio del manual, sin verificación lexicográfica independiente.</p>
  </main>;
}
