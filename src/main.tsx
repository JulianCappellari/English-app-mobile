import { Component, StrictMode, useEffect, useRef, useState, type ReactNode } from 'react';
import { BackLayer, useBack } from './ui/back';
import { Contrasts } from './ui/Contrasts';
import { Workshop } from './ui/Workshop';
import { createRoot } from 'react-dom/client';
import { Practice, type Session } from './ui/Practice';
import { Dictation } from './ui/Dictation';
import { Home, Progress, Settings } from './ui/Screens';
import { LabScreen } from './ui/lab/Lab';
import { LabSession } from './ui/lab/Session';
import { ConversationHub } from './ui/ConversationHub';
import { StoreProvider } from './ui/store';
import { Words } from './ui/Words';
import { Hub } from './ui/Hub';
import { Verbs } from './ui/Verbs';
import { Favorites } from './ui/Favorites';
import { Lesson } from './ui/Lesson';
import { useStore } from './ui/store';
import { Icon } from './ui/icons';
import type { Direction } from './domain/types';
import { Exam } from './ui/Exam';
import { Grammar } from './ui/Grammar';
import { Reading } from './ui/Reading';
import { Writing } from './ui/Writing';
import { Welcome } from './ui/Welcome';
import { Placement } from './ui/Placement';
import { Import } from './ui/lab/Import';
import { Bank } from './ui/Bank';
import { FalseFriends } from './ui/FalseFriends';
import { PronunciationLab } from './ui/PronunciationLab';
import './styles.css';

const TABS = [
  ['home', 'today', 'Hoy'],
  ['practice', 'grid', 'Practicar'],
  ['words', 'words', 'Palabras'],
  ['lab', 'target', 'Dificultades'],
  ['progress', 'chart', 'Progreso'],
] as const;
/** Ajustes no ocupa la barra: se abre desde el engranaje de Hoy. */
type Tab = (typeof TABS)[number][0] | 'settings';

class Recovery extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return <main className="screen">
        <h1>No se pudo abrir esta pantalla</h1>
        <p>Recargá el cuaderno para volver a empezar desde el progreso guardado.</p>
        <button type="button" className="primary" onClick={() => location.reload()}>Recargar el cuaderno</button>
      </main>;
    }
    return this.props.children;
  }
}

function App() {
  const { state } = useStore();
  const [tab, setTab] = useState<Tab>('home');
  const [wordDirection, setWordDirection] = useState<Direction>('es-en');
  const [stack, setStack] = useState<{ id: number; session: Session }[]>([]);
  const sessionNumber = useRef(0);
  const restoreFocus = useRef(false);
  const session = stack.at(-1)?.session;

  const start = (next: Session) => {
    const id = ++sessionNumber.current;
    setStack((open) => [...open, { id, session: next }]);
    window.scrollTo(0, 0);
  };
  const exit = () => {
    restoreFocus.current = stack.length === 1;
    setStack((open) => open.slice(0, -1));
  };
  const go = (next: Tab) => { setTab(next); window.scrollTo(0, 0); };
  // Desde cualquier pestaña, «atrás» vuelve primero a Hoy.
  useBack(tab !== 'home', () => { setTab('home'); window.scrollTo(0, 0); });
  useEffect(() => {
    if (!session && restoreFocus.current) {
      document.querySelector<HTMLElement>('main h1')?.focus();
      restoreFocus.current = false;
    }
  }, [session]);

  // Las capas van siempre primero para que no se rearmen al cambiar de pantalla.
  const layers = stack.map(({ id }) => <BackLayer key={id} close={exit} />);
  const screen = (content: ReactNode) => <>{layers}<div key={stack.at(-1)?.id ?? 'tabs'} className="layer">{content}</div></>;

  if (!state.onboarded) return <Welcome />;
  if (session?.mode === 'lesson') return screen(<Lesson onExit={exit} />);
  if (session?.mode === 'grammar') return screen(<Grammar onExit={exit} />);
  if (session?.mode === 'placement') return screen(<Placement onExit={exit} />);
  if (session?.mode === 'reading') return screen(<Reading onExit={exit} />);
  if (session?.mode === 'writing') return screen(<Writing onExit={exit} />);
  if (session?.mode === 'friends') return screen(<FalseFriends onExit={exit} />);
  if (session?.mode === 'pronunciation') return screen(<PronunciationLab onExit={exit} />);
  if (session?.mode === 'verbs') return screen(<Verbs onExit={exit} />);
  if (session?.mode === 'favorites') return screen(<Favorites onExit={exit} />);
  if (session?.mode === 'conversation') return screen(<ConversationHub onExit={exit} />);
  if (session?.mode === 'workshop') return screen(<Workshop onExit={exit} />);
  if (session?.mode === 'contrasts') return screen(<Contrasts onExit={exit} />);
  if (session?.mode === 'exam') return screen(<Exam onExit={exit} />);
  if (session?.mode === 'dictation') return screen(<Dictation onExit={exit} />);
  if (session?.mode === 'lab') return screen(<LabSession kind={session.kind} itemId={session.itemId} onExit={exit} />);
  if (session?.mode === 'import') return screen(<Import onExit={exit} />);
  if (session?.mode === 'bank') return screen(<Bank onExit={exit}
    onPractice={(kind) => start({ mode: 'personal', kind })} onWords={() => start({ mode: 'word-session', theme: 'personal' })} />);
  if (session?.mode === 'word-session') return screen(<Words onExit={exit} initialDirection={session.direction} initialTheme={session.theme} />);
  if (session) return screen(<Practice session={session} onExit={exit}
    onWords={(theme) => start({ mode: 'word-session', theme })} />);

  return screen(
    <>
      {tab === 'home' && <Home start={start} openWords={(direction) => {
        setWordDirection(direction);
        go('words');
      }} openPractice={() => go('practice')} openSettings={() => go('settings')} />}
      {tab === 'practice' && <Hub start={start} openWords={() => go('words')} />}
      {tab === 'words' && <Words initialDirection={wordDirection} />}
      {tab === 'lab' && <LabScreen start={start} />}
      {tab === 'progress' && <Progress start={start} />}
      {tab === 'settings' && <Settings onBack={() => go('home')} />}
      <nav className="tabs" aria-label="Secciones">
        {TABS.map(([id, icon, label]) => (
          <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => go(id)}>
            <i><Icon name={icon} /></i>
            {label}
          </button>
        ))}
      </nav>
    </>,
  );
}

// Pide al navegador que no borre el progreso si le falta espacio.
void navigator.storage?.persist?.().catch(() => false);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Recovery>
      <StoreProvider>
        <App />
      </StoreProvider>
    </Recovery>
  </StrictMode>,
);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => void navigator.serviceWorker.register('./sw.js').catch((error: unknown) => {
    console.warn('La práctica sin conexión no se pudo preparar.', error);
  }));
}
