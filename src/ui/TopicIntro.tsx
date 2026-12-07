import { useEffect, useRef } from 'react';
import { INTROS } from '../content/intros';
import { situationById } from '../content/situations';
import { topicById } from '../content/topics';
import { WORDS } from '../content/words';
import { Listen } from './parts';
import { Icon } from './icons';

/** Explicación y consejos antes de empezar a practicar un tema. */
export function TopicIntro({ topicId, onStart, onTalk, onExit }: {
  topicId: string;
  onStart: () => void;
  onTalk: (dialogue: number) => void;
  onExit: () => void;
}) {
  const situation = situationById(topicId);
  const topic = topicById(topicId);
  const intro = INTROS[topicId];
  const words = WORDS.filter((word) => word.topicId === topicId);
  const connectors = topic.group === 'Conectores';
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus();
  }, []);

  return (
    <main className={situation ? 'screen' : 'screen intro'}>
      <header className="bar">
        <button type="button" className="icon" onClick={onExit} aria-label="Salir de la práctica"><Icon name="close" /></button>
        <span className="topic">Antes de practicar</span>
      </header>
      <div className="title">
        <h1 ref={heading} tabIndex={-1}>{topic.title}</h1>
        <p>{intro.about}</p>
      </div>

      {situation && (
        <section className="card">
          <h2>Conversar</h2>
          {situation.dialogues.map((dialogue, index) => (
            <button key={dialogue.title} type="button" className="primary" onClick={() => onTalk(index)}>{dialogue.title}</button>
          ))}
          <button type="button" onClick={onStart}>Practicar frases sueltas</button>
        </section>
      )}

      {!!words.length && (
        <details className="card group" open={connectors}>
          <summary>{connectors ? 'Los conectores' : 'Palabras del tema'} ({words.length})</summary>
          <dl className="glossary">
            {words.map((word) => (
              <div key={word.id}>
                <dt lang="en">{word.en}</dt>
                <dd>{word.es}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}

      <section className="card">
        <h2>{situation ? 'Del curso, vas a usar' : 'Cómo se usa'}</h2>
        <ul className="notes">{topic.rules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
      </section>

      <section className="card">
        <h2>Consejos</h2>
        <ul className="notes">{intro.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
        <p className="avoid">
          <span>Error típico: <s lang="en">{intro.avoid[0]}</s></span>
          <span>Mejor: <b lang="en">{intro.avoid[1]}</b></span>
        </p>
      </section>

      <section className="card">
        <h2>{situation ? 'Frases clave' : 'Ejemplos'}</h2>
        {intro.examples.map(([en, es]) => (
          <div key={en} className="example">
            <p lang="en"><b>{en}</b></p>
            <p className="muted">{es}</p>
            <Listen text={en} />
          </div>
        ))}
      </section>

      {!situation && (
        <div className="intro-start">
          <button type="button" className="primary" onClick={onStart}>Empezar a practicar</button>
        </div>
      )}
    </main>
  );
}
