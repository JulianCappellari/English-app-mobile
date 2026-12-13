import { useState } from 'react';
import { correct, type Correction } from '../domain/correct';
import { shuffled } from '../domain/exam';
import { favoriteId, type Favorite } from '../domain/favorites';
import { editItem } from '../domain/lab/model';
import { seeded } from '../domain/rng';
import { canSpeak } from '../services/speech';
import type { State } from '../services/storage';
import { useBack } from './back';
import { Fav } from './Fav';
import { Icon } from './icons';
import { Listen, RedPen } from './parts';
import { useStore } from './store';

interface Entry extends Favorite {
  /** Dificultad con estrella: se marca y desmarca sobre ella, no sobre una copia. */
  itemId?: string;
}

const PAGE = 30;
const LAB = 'Mis dificultades';
const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Lo guardado con la estrella y las dificultades marcadas como favoritas, sin repetir. */
export function allFavorites(state: State): Entry[] {
  const seen = new Set(state.favorites.map((entry) => entry.id));
  const marked = state.lab.items.filter((item) => item.favorite && !seen.has(favoriteId(item.title))).map((item) => ({
    id: 'lab:' + item.id, itemId: item.id, en: item.title, es: item.meaning ?? '', from: LAB, note: item.note, at: item.createdAt,
  }));
  return [...state.favorites, ...marked];
}

/** Acceso desde Hoy y Practicar. */
export function FavoritesLink({ onClick }: { onClick: () => void }) {
  const count = allFavorites(useStore().state).length;
  return <button type="button" className="action" onClick={onClick}>
    <Icon name="star" size={26} />
    <span>
      Mis favoritos
      <small>{count ? `${count} ${count === 1 ? 'guardado' : 'guardados'} · verlos o repasarlos` : 'Lo que marques con la estrella queda acá'}</small>
    </span>
    <Icon name="chevron" size={18} />
  </button>;
}

export function Favorites({ onExit }: { onExit: () => void }) {
  const { state, update } = useStore();
  const [query, setQuery] = useState('');
  const [from, setFrom] = useState('all');
  const [shown, setShown] = useState(PAGE);
  const [review, setReview] = useState<Entry[] | null>(null);
  // Lo que quites sigue a la vista hasta salir, por si fue sin querer.
  const [opened] = useState(() => allFavorites(state));
  useBack(!!review, () => setReview(null));

  const current = allFavorites(state);
  const listed = [...current.filter((entry) => !opened.some((old) => old.id === entry.id)), ...opened];
  const saved = (entry: Entry) => current.some((other) => other.id === entry.id);
  const sources = [...new Set(listed.map((entry) => entry.from))];
  const found = listed.filter((entry) => (from === 'all' || entry.from === from) &&
    (!query.trim() || fold(`${entry.en} ${entry.es}`).includes(fold(query.trim()))));
  const reviewable = found.filter(saved);

  if (review) return <Review entries={review} onClose={() => setReview(null)} />;

  return <main className="screen">
    <header className="bar">
      <button type="button" className="icon" onClick={onExit} aria-label="Volver"><Icon name="close" /></button>
      <h1 tabIndex={-1}>Mis favoritos</h1>
    </header>
    {!listed.length ? <section className="card">
      <p><b>Todavía no guardaste nada.</b></p>
      <p className="muted">Tocá la estrella en cualquier frase, palabra o ejercicio que quieras tener a mano. No importa si te salió bien o mal.</p>
    </section> : <>
      <button type="button" className="primary" disabled={!reviewable.length} onClick={() => {
        setReview(shuffled(reviewable, seeded(Date.now() % 2 ** 31)));
        window.scrollTo(0, 0);
      }}>Repasar {reviewable.length}</button>
      <label className="search">
        <Icon name="search" size={20} />
        <span className="sr-only">Buscar en tus favoritos</span>
        <input type="search" value={query} placeholder="Buscar en inglés o en español…" onChange={(event) => { setQuery(event.target.value); setShown(PAGE); }} />
      </label>
      {sources.length > 1 && <label className="field">
        Mostrar
        <select value={from} onChange={(event) => { setFrom(event.target.value); setShown(PAGE); }}>
          <option value="all">Todos</option>
          {sources.map((source) => <option key={source} value={source}>{source}</option>)}
        </select>
      </label>}
      <section className="card" aria-live="polite">
        <p className="muted small">{found.length ? `${found.length} ${found.length === 1 ? 'guardado' : 'guardados'}` : 'Ninguno coincide.'}</p>
        <ul className="favs">
          {found.slice(0, shown).map((entry) => <li key={entry.id}>
            <div className="favrow">
              <div>
                <p><b lang="en">{entry.en}</b></p>
                {entry.es && <p className="muted">{entry.es}</p>}
                <p className="muted small">{entry.from}{saved(entry) ? '' : ' · quitado'}</p>
              </div>
              {entry.itemId
                ? <button type="button" className="fav" aria-pressed={saved(entry)} aria-label={`${saved(entry) ? 'Quitar de' : 'Guardar en'} favoritos: ${entry.en}`}
                  onClick={() => void update((latest) => ({ lab: editItem(latest.lab, entry.itemId!, { favorite: !saved(entry) }) }))}><Icon name="star" /></button>
                : <Fav en={entry.en} es={entry.es} from={entry.from} note={entry.note} named />}
            </div>
            {entry.note && <details><summary>Ver nota</summary><p className="small">{entry.note}</p></details>}
            {canSpeak() && <Listen text={entry.en} />}
          </li>)}
        </ul>
        {found.length > shown && <button type="button" className="chip" onClick={() => setShown(shown + PAGE)}>Ver más</button>}
      </section>
      <p className="muted small">Repasar acá es libre: no cambia tus notas ni tus fechas de repaso.</p>
    </>}
  </main>;
}

/** Repaso libre: escribirlo en inglés o darlo vuelta como una tarjeta. No puntúa. */
function Review({ entries, onClose }: { entries: Entry[]; onClose: () => void }) {
  const [writing, setWriting] = useState(true);
  const [at, setAt] = useState(0);
  const [text, setText] = useState('');
  const [result, setResult] = useState<Correction | null>(null);
  const [open, setOpen] = useState(false);
  const entry = entries[at];
  const answered = open || !!result;

  function next() {
    setAt(at + 1);
    setText('');
    setResult(null);
    setOpen(false);
    window.scrollTo(0, 0);
  }

  // Sin traducción guardada se escribe de oído; sin voz, se mira como tarjeta.
  const byEar = !!entry && !entry.es && canSpeak();
  const typed = writing && !!entry && (!!entry.es || byEar);
  const check = () => {
    if (text.trim() && !result) setResult(correct(text, [entry.en], 'en'));
  };

  return <main className="screen">
    <header className="bar">
      <button type="button" className="icon" onClick={onClose} aria-label="Salir del repaso"><Icon name="close" /></button>
      <span className="topic">Repaso de favoritos</span>
      {entry && <span className="count">{at + 1}/{entries.length}</span>}
    </header>
    {!entry ? <>
      <section className="card" role="status"><h1>Repaso terminado</h1><p className="muted">Pasaste por {entries.length}.</p></section>
      <button type="button" className="primary" onClick={onClose}>Volver a mis favoritos</button>
    </> : <>
      <div className="segmented" role="group" aria-label="Forma de repasar">
        <button type="button" aria-pressed={writing} disabled={answered} onClick={() => setWriting(true)}><Icon name="keyboard" />Escribir</button>
        <button type="button" aria-pressed={!writing} disabled={answered} onClick={() => setWriting(false)}><Icon name="words" />Tarjetas</button>
      </div>
      <section className="card prompt">
        <div className="favrow">
          <div><p className="muted small">{typed ? byEar ? 'Escuchá y escribilo' : 'Escribilo en inglés' : entry.es ? '¿Cómo se dice en inglés?' : 'Para tener presente'}</p></div>
          {!entry.itemId && <Fav en={entry.en} es={entry.es} from={entry.from} note={entry.note} />}
        </div>
        {entry.es ? <h1 className={entry.es.length > 80 ? 'long' : ''}>{entry.es}</h1>
          : typed ? <Listen key={entry.id} text={entry.en} hideTranscript />
            : <h1 lang="en" className={entry.en.length > 80 ? 'long' : ''}>{entry.en}</h1>}
      </section>
      {typed && <form onSubmit={(event) => { event.preventDefault(); check(); }}>
        <label className="sr-only" htmlFor="favorite">Tu respuesta en inglés</label>
        <textarea id="favorite" className="paper" lang="en" rows={3} value={text} readOnly={answered} maxLength={1500} autoCapitalize="none" autoCorrect="off"
          spellCheck={false} autoComplete="off" placeholder="Escribí en inglés…" onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); check(); } }} />
        {!answered && <button type="submit" className="primary" disabled={!text.trim()}>Corregir</button>}
      </form>}
      {!answered && <button type="button" className={typed ? 'secondary' : 'primary'} onClick={() => setOpen(true)}>Ver respuesta</button>}
      {answered && <div className="stack" aria-live="polite">
        {result && <RedPen correction={result} />}
        <section className="card">
          <p className="model" lang="en">{entry.en}</p>
          {entry.es && <p className="muted">{entry.es}</p>}
          {entry.note && <p className="small">{entry.note}</p>}
          <Listen text={entry.en} />
        </section>
        <button type="button" className="primary" onClick={next}>Siguiente</button>
      </div>}
    </>}
  </main>;
}
