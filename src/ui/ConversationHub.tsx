import { useState } from 'react';
import { SITUATIONS } from '../content/situations';
import { Practice } from './Practice';
import { Icon } from './icons';
import { useBack } from './back';

const GROUPS = ['Viaje a Londres', 'Situaciones'] as const;

/** Lista de situaciones reales; cada una abre su introducción. */
export function ConversationHub({ onExit }: { onExit: () => void }) {
  const [topicId, setTopicId] = useState<string | null>(null);
  const close = () => { setTopicId(null); window.scrollTo(0, 0); };
  useBack(!!topicId, close);
  if (topicId) return <Practice session={{ mode: 'topic', topicId }} onExit={close} />;
  return (
    <main className="screen">
      <header className="bar">
        <button type="button" className="icon" onClick={onExit} aria-label="Volver"><Icon name="close" /></button>
        <span className="topic">Conversaciones</span>
      </header>
      <div className="title">
        <h1>Situaciones reales</h1>
        <p className="muted">Elegí una y respondé como si estuvieras ahí.</p>
      </div>
      {GROUPS.map((group) => (
        <section key={group} className="card group">
          <h2>{group}</h2>
          {SITUATIONS.filter((item) => item.group === group).map((item) => (
            <button key={item.id} type="button" className="row-link" onClick={() => setTopicId(item.id)}>
              <span lang="en">{item.title}</span>
              <Icon name="chevron" size={18} />
            </button>
          ))}
        </section>
      ))}
    </main>
  );
}
