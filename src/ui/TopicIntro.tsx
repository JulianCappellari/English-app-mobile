import { useEffect, useRef } from 'react';
import { INTROS } from '../content/intros';
import { situationById } from '../content/situations';
import { catalogTopic, catalogWords, wordsFor } from '../domain/catalog';
import type { Exercise } from '../domain/types';
import { lineExercise, promptSeen } from '../domain/bank';
import { BilingualExamples } from './BankNotes';
import { Listen } from './parts';
import { Fav, FavHead } from './Fav';
import { Icon } from './icons';
import { useStore } from './store';

/** Explicación y consejos antes de empezar a practicar un tema. */
export function TopicIntro({ topicId, onStart, onTalk, onExit, onWords }: {
  topicId: string;
  onStart: (kind?: Exercise['kind']) => void;
  onTalk: (dialogue: number) => void;
  onExit: () => void;
  onWords?: (topicId: string) => void;
}) {
  const situation = situationById(topicId);
  const { state } = useStore();
  const topic = catalogTopic(state.bank, topicId);
  const own = state.bank.topics.find((item) => item.id === topicId);
  const intro = INTROS[topicId];
  const words = wordsFor(catalogWords(state.bank), topicId);
  const connectors = topic?.group === 'Conectores';
  const sentences = state.bank.sentences.filter((item) => item.topicId === topicId).length;
  const texts = state.bank.texts.filter((item) => item.topicId === topicId).length;
  const hasExercises = !own || !!(sentences + texts);
  const seen = new Set(state.seen);
  // Hecha: ya contestaste todas tus réplicas de esa conversación.
  const done = situation?.dialogues.map((dialogue) => dialogue.lines.every((line) => !line.you || promptSeen(lineExercise(topicId, line), 'es-en', seen))) ?? [];
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus();
  }, []);
  if (!topic) return <main className="screen">
    <h1>Tema no disponible</h1><button type="button" onClick={onExit}>Volver</button>
  </main>;

  return (
    <main className={situation ? 'screen' : 'screen intro'}>
      <header className="bar">
        <button type="button" className="icon" onClick={onExit} aria-label="Salir de la práctica"><Icon name="close" /></button>
        <span className="topic">Antes de practicar</span>
      </header>
      <div className="title">
        <h1 ref={heading} tabIndex={-1}>{topic.title}</h1>
        <p>{own?.description ?? intro?.about}</p>
      </div>

      {situation && (
        <section className="card">
          <h2>Conversar</h2>
          <p className="muted small">{done.filter(Boolean).length} de {situation.dialogues.length} hechas</p>
          <button type="button" className="primary" onClick={() => onTalk(Math.max(done.indexOf(false), 0))}>
            {done.includes(false) ? 'Siguiente conversación' : 'Volver a empezar'}
          </button>
          {situation.dialogues.map((dialogue, index) => (
            <button key={dialogue.title} type="button" className="row-link" onClick={() => onTalk(index)}>
              <span>{dialogue.title}</span>
              {done[index] ? <span className="muted small">Hecha</span> : <Icon name="chevron" size={18} />}
            </button>
          ))}
          <button type="button" onClick={() => onStart()}>Practicar frases sueltas</button>
        </section>
      )}

      {!!words.length && (
        <details className="card group" open={connectors}>
          <summary>{connectors ? 'Los conectores' : 'Palabras del tema'} ({words.length})</summary>
          <dl className="glossary">
            {words.map((word) => (
              <div key={word.id}>
                <dt lang="en">{word.en}</dt>
                <dd className="favrow"><div>{word.es}</div><Fav en={word.en} es={word.es} from="Palabras" named /></dd>
              </div>
            ))}
          </dl>
        </details>
      )}

      <section className="card">
        <h2>{situation ? 'Del curso, vas a usar' : 'Cómo se usa'}</h2>
        <ul className="notes">{topic.rules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
      </section>

      {intro && <section className="card">
        <h2>Consejos</h2>
        <ul className="notes">{intro.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
        <div className="avoid">
          <span>Error típico: <s lang="en">{intro.avoid[0]}</s></span>
          <span className="favrow"><div>Mejor: <b lang="en">{intro.avoid[1]}</b></div><Fav en={intro.avoid[1]} from="Temas" named /></span>
        </div>
      </section>}

      {intro && <section className="card">
        <h2>{situation ? 'Frases clave' : 'Ejemplos'}</h2>
        {intro.examples.map(([en, es]) => (
          <div key={en} className="example">
            <FavHead en={en} es={es} from="Temas" named>
              <p lang="en"><b>{en}</b></p>
              <p className="muted">{es}</p>
            </FavHead>
            <Listen text={en} />
          </div>
        ))}
      </section>}
      {!!own?.examples.length && <section className="card"><h2>Ejemplos</h2><BilingualExamples examples={own.examples} /></section>}
      {onWords && !!words.length && <button type="button" className="secondary" onClick={() => onWords(topicId)}>Practicar palabras del tema ({words.length})</button>}
      {!!sentences && (!own || !!texts) && <button type="button" className="secondary" onClick={() => onStart('sentence')}>Practicar mis frases ({sentences})</button>}
      {!!texts && (!own || !!sentences) && <button type="button" className="secondary" onClick={() => onStart('text')}>Practicar mis textos ({texts})</button>}

      {!situation && hasExercises && (
        <div className="intro-start">
          <button type="button" className="primary" onClick={() => onStart()}>
            {!own ? 'Empezar a practicar' : sentences && texts ? 'Mezclar frases y textos'
              : sentences ? `Practicar frases (${sentences})` : `Practicar textos (${texts})`}
          </button>
        </div>
      )}
      {own && !hasExercises && !words.length && <p className="card muted">Podés agregarle material en un próximo archivo de Mi banco.</p>}
    </main>
  );
}
