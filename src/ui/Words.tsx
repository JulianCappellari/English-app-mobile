import { useEffect, useRef, useState } from 'react';
import { topicById } from '../content/topics';
import { wordAnswers, WORDS, WORD_USAGE, type Word } from '../content/words';
import { correct, type Correction } from '../domain/correct';
import { addFindings, vocabKey, type Finding } from '../domain/lab/model';
import { seeded } from '../domain/rng';
import { nextWord } from '../domain/scheduler';
import type { Direction } from '../domain/types';
import { newAttemptId, recordWord } from '../services/progress';
import type { State } from '../services/storage';
import { Listen, Pronounce, RedPen } from './parts';
import { useStore } from './store';

const THEMES = [...new Set(WORDS.map((w) => w.topicId))];
const cardKey = (word: Word, direction: Direction) => `${word.id}:${direction}`;
const wordsFor = (theme: string) => theme === 'all' ? WORDS : WORDS.filter((word) => word.topicId === theme);
function draw(theme: string, direction: Direction, cards: State['words'], previous?: string): Word {
  const now = Date.now();
  const words = wordsFor(theme);
  const directionCards = Object.fromEntries(words.flatMap((word) => {
    const card = cards[cardKey(word, direction)];
    return card ? [[word.id, card]] : [];
  }));
  return nextWord(words, directionCards, previous, now, seeded(now));
}

export function Words() {
  const { state, update } = useStore();
  const [theme, setTheme] = useState('all');
  const [reverse, setReverse] = useState(false);
  const [word, setWord] = useState(() => draw('all', 'es-en', state.words));
  const [text, setText] = useState('');
  const [result, setResult] = useState<Correction | null>(null);
  const [saving, setSaving] = useState(false);
  const attemptId = useRef<string | null>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const direction: Direction = reverse ? 'en-es' : 'es-en';
  const card = state.words[cardKey(word, direction)];
  const now = Date.now();
  const chosenWords = wordsFor(theme);
  const learned = chosenWords.filter((entry) => (state.words[cardKey(entry, direction)]?.reps ?? 0) >= 2).length;
  const due = chosenWords.filter((entry) => (state.words[cardKey(entry, direction)]?.due ?? Infinity) <= now).length;
  const usage = WORD_USAGE[word.en];

  useEffect(() => {
    if (result) feedback.current?.focus();
  }, [result]);

  const show = (nextTheme: string, nextDirection = direction, previous?: string) => {
    setWord(draw(nextTheme, nextDirection, state.words, previous));
    setText('');
    setResult(null);
    attemptId.current = null;
  };

  function check(answer: string) {
    if (attemptId.current) return;
    const id = newAttemptId();
    attemptId.current = id;
    const r = correct(answer, wordAnswers(word, reverse), reverse ? 'es' : 'en');
    setResult(r);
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
    void update((latest) => ({ lab: addFindings(latest.lab, missed, id, at), ...recordWord(latest, cardKey(word, direction), {
      id, at, topicId: word.topicId, direction, outcome, channel: 'word', guided: false, review: !!card,
      focus: r.issues[0]?.type,
    }) })).finally(() => setSaving(false));
  }

  return (
    <main className="screen">
      <header className="title">
        <h1 tabIndex={-1}>Palabras</h1>
        <p className="muted">{learned} de {chosenWords.length} afianzadas en este sentido · {due} para repasar</p>
      </header>
      <div className="row">
        <label className="field">
          Tema
          <select disabled={saving} value={theme} onChange={(e) => { setTheme(e.target.value); show(e.target.value); }}>
            <option value="all">Todos</option>
            {THEMES.map((t) => <option key={t} value={t}>{topicById(t).title}</option>)}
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
        <p className="muted small">{card ? card.due <= now ? 'Repaso pendiente' : 'Repaso adelantado' : 'Palabra nueva en este sentido'} · {topicById(word.topicId).title}</p>
        <h2 className="word" lang={reverse ? 'en' : 'es'}>{reverse ? word.en : word.es}</h2>
        {reverse && <Listen text={word.en} />}
      </section>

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
            <RedPen correction={result} />
            <section className="card">
              <p className="model"><span lang="en">{word.en}</span> — {word.es}</p>
              {word.note && <ul className="tips"><li>{word.note}</li></ul>}
              {usage && <div><p lang="en">{usage.example}</p><p className="muted small">{usage.translation}</p></div>}
            </section>
            <Pronounce text={word.en} />
            <button type="submit" disabled={saving} className="primary">Siguiente</button>
          </div>
        )}
      </form>
    </main>
  );
}
