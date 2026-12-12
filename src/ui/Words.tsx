import { useEffect, useMemo, useRef, useState } from 'react';
import { wordAnswers, WORD_USAGE, type Word } from '../content/words';
import { catalogTopic, catalogWords } from '../domain/catalog';
import { confusedWith } from '../domain/confusion';
import { correct, type Correction } from '../domain/correct';
import { exampleFor } from '../domain/examples';
import { addFindings, vocabKey, type Finding } from '../domain/lab/model';
import { seeded } from '../domain/rng';
import { rememberPair } from '../domain/personal-contrasts';
import { isStuck, nextWord } from '../domain/scheduler';
import type { Direction } from '../domain/types';
import { creditWord } from '../services/lab';
import { acceptWord, newAttemptId, recordWord, wordStats } from '../services/progress';
import type { State } from '../services/storage';
import { Listen, Pronounce, RedPen } from './parts';
import { BankNotes } from './BankNotes';
import { useStore } from './store';
import { Summary } from './Summary';
import { Icon } from './icons';

const cardKey = (word: Word, direction: Direction) => `${word.id}:${direction}`;
const wordsFor = (words: Word[], theme: string) => theme === 'all' ? words
  : words.filter((word) => theme === 'personal' ? !!word.personal : word.topicId === theme);
function draw(words: Word[], direction: Direction, cards: State['words'], previous?: string): Word {
  const now = Date.now();
  const directionCards = Object.fromEntries(words.flatMap((word) => {
    const card = cards[cardKey(word, direction)];
    return card ? [[word.id, card]] : [];
  }));
  return nextWord(words, directionCards, previous, now, seeded(now));
}

/** Cuándo vuelve la palabra recién contestada. */
function returns(wait: number) {
  if (wait <= 60 * 60_000) return `Vuelve en ${Math.max(1, Math.ceil(wait / 60_000))} min.`;
  const days = Math.max(1, Math.round(wait / 86_400_000));
  return days === 1 ? 'Vuelve mañana.' : `Vuelve en ${days} días.`;
}

export function Words({ initialDirection = 'es-en', initialTheme = 'all', onExit }: {
  initialDirection?: Direction; initialTheme?: string; onExit?: () => void;
}) {
  const { state, update } = useStore();
  const words = useMemo(() => catalogWords(state.bank), [state.bank]);
  const [selectedTheme, setTheme] = useState(initialTheme);
  const themed = wordsFor(words, selectedTheme);
  const theme = themed.length ? selectedTheme : 'all';
  const chosenWords = themed.length ? themed : words;
  const themes = [...new Set(words.map((word) => word.topicId))];
  const [reverse, setReverse] = useState(initialDirection === 'en-es');
  const [wordId, setWordId] = useState(() => draw(chosenWords, initialDirection, state.words).id);
  const [text, setText] = useState('');
  const [result, setResult] = useState<Correction | null>(null);
  const [saving, setSaving] = useState(false);
  const attemptId = useRef<string | null>(null);
  // Lo necesario para deshacer la nota si la respuesta valía.
  const undo = useRef<{ id: string; key: string; answer: string; previous: State['words'][string] | undefined; missed: Finding[] } | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [startedAt] = useState(Date.now);
  const [ended, setEnded] = useState(false);
  const [confused, setConfused] = useState<{ with: Word; answer: string } | null>(null);
  const [comparing, setComparing] = useState(false);
  // La palabra con la que te cruzaste vuelve un par de tarjetas después, para distinguirlas.
  const contrast = useRef<{ word: Word; wait: number } | null>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const direction: Direction = reverse ? 'en-es' : 'es-en';
  const word = chosenWords.find((entry) => entry.id === wordId) ?? draw(chosenWords, direction, state.words);
  const card = state.words[cardKey(word, direction)];
  const now = Date.now();
  const stats = wordStats(state, chosenWords, direction, now);
  const answeredToday = stats.right + stats.close + stats.wrong;
  const usage = word.personal ? undefined : WORD_USAGE[word.en];
  const example = usage ? { en: usage.example, es: usage.translation } : result && !word.personal ? exampleFor(word) : undefined;

  useEffect(() => {
    if (result) feedback.current?.focus();
  }, [result]);

  const show = (nextTheme: string, nextDirection = direction, previous?: string) => {
    if (!previous) contrast.current = null;
    else if (contrast.current) contrast.current.wait -= 1;
    const partner = contrast.current && contrast.current.wait <= 0 ? contrast.current.word : null;
    if (partner) contrast.current = null;
    setWordId((partner ?? draw(wordsFor(words, nextTheme), nextDirection, state.words, previous)).id);
    setComparing(!!partner);
    setConfused(null);
    setText('');
    setResult(null);
    setAccepted(false);
    attemptId.current = null;
    undo.current = null;
  };

  function check(answer: string) {
    if (attemptId.current) return;
    const id = newAttemptId();
    attemptId.current = id;
    const own = state.accepted[cardKey(word, direction)] ?? [];
    const r = correct(answer, [...wordAnswers(word, reverse), ...own], reverse ? 'es' : 'en');
    setResult(r);
    const other = r.verdict === 'perfect' || r.verdict === 'good' ? undefined : confusedWith(answer, word, reverse, words);
    setConfused(other ? { with: other, answer: answer.trim() } : null);
    if (other && chosenWords.some((entry) => entry.id === other.id)) contrast.current = { word: other, wait: 3 };
    setSaving(true);
    const outcome = r.verdict === 'perfect' ? 'right' : r.verdict === 'good' || r.verdict === 'close' ? 'close' : 'wrong';
    const at = Date.now();
    // Una palabra que no salió pasa a «Mis dificultades».
    const missed: Finding[] = outcome === 'wrong' ? [{
      key: vocabKey(word.en), category: 'vocabulary', type: 'vocabulary', title: word.en, meaning: word.es, note: word.note,
      occurrence: {
        kind: answer.trim() ? 'error' : 'consulted', fragment: answer.trim() || word.en, correction: word.en,
        origin: 'ex:word:' + word.id.slice(0, 100), sentence: word.es, confidence: 'high',
      },
    }] : [];
    undo.current = { id, key: cardKey(word, direction), answer, previous: card, missed };
    // Solo cuenta al producir la palabra en inglés.
    const credit = outcome === 'right' && !reverse;
    void update((latest) => ({ confused: other ? rememberPair(latest.confused, word.id, other.id) : latest.confused, lab: credit ? creditWord(latest.lab, word, answer, id, at) : addFindings(latest.lab, missed, id, at), ...recordWord(latest, cardKey(word, direction), {
      id, at, topicId: word.topicId, direction, outcome, channel: 'word', guided: false, review: !!card,
      focus: r.issues[0]?.type,
    }) })).finally(() => setSaving(false));
  }

  function accept() {
    const last = undo.current;
    if (!last || accepted || saving) return;
    setAccepted(true);
    setConfused(null);
    contrast.current = null;
    setSaving(true);
    void update((latest) => acceptWord(latest, last.key, last.id, last.answer, last.previous, last.missed))
      .finally(() => setSaving(false));
  }

  if (ended && onExit) return <Summary since={startedAt} onClose={onExit} />;
  const close = () => {
    if (state.attempts.some((entry) => entry.at >= startedAt)) { setEnded(true); window.scrollTo(0, 0); } else onExit?.();
  };
  // Una palabra trabada se practica con un apoyo; al acertarla vuelve a pedirse sin nada.
  const stuck = !result && isStuck(card);
  const letters = [...word.en.replace(/[^a-z]/gi, '').toLowerCase()].sort().join(' · ');

  return (
    <main className="screen">
      {onExit && <header className="bar">
        <button type="button" className="icon" onClick={close} aria-label="Volver"><Icon name="close" /></button>
        <span className="topic">Práctica de vocabulario</span>
      </header>}
      <header className="title">
        <h1 tabIndex={-1}>Palabras</h1>
        <p className="muted">{answeredToday
          ? `Hoy: ${stats.right} bien · ${stats.close} casi · ${stats.wrong} mal`
          : 'Todavía no practicaste hoy en este sentido.'}</p>
      </header>
      <ul className="figures" aria-label="Estado de tus palabras en este sentido">
        <li><b>{stats.seen}</b><span>vistas de {chosenWords.length}</span></li>
        <li><b>{stats.weak}</b><span>por reforzar</span></li>
        <li><b>{stats.due}</b><span>para repasar ahora</span></li>
        <li><b>{stats.learned}</b><span>afianzadas</span></li>
      </ul>
      <div className="row">
        <label className="field">
          Tema
          <select disabled={saving} value={theme} onChange={(e) => { setTheme(e.target.value); show(e.target.value); }}>
            <option value="all">Todos</option>
            {!!state.bank.words.length && <option value="personal">Mi banco</option>}
            {themes.map((t) => <option key={t} value={t}>{catalogTopic(state.bank, t)?.title ?? t}</option>)}
          </select>
        </label>
        <label className="field">
          Escribo en
          <select disabled={saving} value={reverse ? 'es' : 'en'} onChange={(e) => {
            const toSpanish = e.target.value === 'es';
            setReverse(toSpanish);
            show(theme, toSpanish ? 'en-es' : 'es-en');
          }}>
            <option value="en">Inglés</option>
            <option value="es">Español</option>
          </select>
        </label>
      </div>

      <section className="card prompt">
        <p className="muted small">{comparing ? 'Para comparar con la que se te cruzó' : card ? card.due <= now ? 'Repaso pendiente' : 'Repaso adelantado' : 'Palabra nueva en este sentido'} · {catalogTopic(state.bank, word.topicId)?.title}</p>
        <h2 className="word" lang={reverse ? 'en' : 'es'}>{reverse ? word.en : word.es}</h2>
        {reverse && <Listen text={word.en} />}
        {stuck && <div className="support">
          <p className="muted small">Esta se te está trabando. {reverse ? 'Mirala en una frase.' : 'Escuchala o mirá sus letras.'}</p>
          {reverse ? example && <p lang="en">{example.en}</p> : <>
            <p>Letras: {letters}</p>
            <Listen text={word.en} />
          </>}
        </div>}
      </section>

      {!result && !stats.learned && <p className="muted small">Una palabra queda afianzada cuando la acertás dos veces, con un día o más entre una y otra.</p>}

      <form onSubmit={(e) => {
        e.preventDefault();
        if (saving) return;
        if (result) { show(theme, direction, word.id); input.current?.focus(); }
        else if (text.trim()) check(text);
      }}>
        <label className="sr-only" htmlFor="word">Tu respuesta</label>
        <input
          ref={input} id="word" className="paper" value={text} readOnly={!!result} maxLength={80} autoCapitalize="none" autoCorrect="off" lang={reverse ? 'es' : 'en'}
          spellCheck={false} autoComplete="off" placeholder={reverse ? 'En español…' : 'En inglés…'} onChange={(e) => setText(e.target.value)}
        />
        {!result && (
          <div className="row">
            <button type="submit" className="primary" disabled={!text.trim()}>Corregir</button>
            <button type="button" className="secondary" onClick={() => { setText(''); check(''); }}>No la sé</button>
          </div>
        )}
        {result && (
          <div ref={feedback} tabIndex={-1} className="feedback" aria-live="polite">
            {accepted ? <p className="card" role="status">Guardada como respuesta válida. Este intento queda sin nota.</p> : <RedPen correction={result} />}
            {confused && <div className="card"><p>{reverse
              ? <>«{confused.answer}» corresponde a <b lang="en">{confused.with.en}</b>, no a <b lang="en">{word.en}</b>.</>
              : <><b lang="en">{confused.with.en}</b> existe, pero es «{confused.with.es}».</>}</p></div>}
            <section className="card">
              <p className="model"><span lang="en">{word.en}</span> — {word.es}</p>
              {card && !accepted && <p className="muted small">{returns(card.due - now)}</p>}
              {word.note && <ul className="tips"><li>{word.note}</li></ul>}
              {example && <div><p lang="en">{example.en}</p><p className="muted small">{example.es}</p></div>}
            </section>
            {word.personal && <BankNotes notes={word.personal} direction={direction}
              answer={result.verdict === 'wrong' || result.verdict === 'close' ? text : undefined} />}
            <Pronounce text={word.en} guide={word.personal?.pronunciation} />
            {!accepted && (result.verdict === 'wrong' || result.verdict === 'close') && !!text.trim() && (
              <button type="button" disabled={saving} onClick={accept}>Mi respuesta también vale</button>
            )}
            <button type="submit" disabled={saving} className="primary">Siguiente</button>
          </div>
        )}
      </form>
    </main>
  );
}
