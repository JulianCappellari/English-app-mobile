import { Component, StrictMode, useEffect, useRef, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Practice, type Session } from './ui/Practice';
import { Dictation } from './ui/Dictation';
import { Exam } from './ui/Exam';
import { Home, Progress, Settings } from './ui/Screens';
import { Import } from './ui/lab/Import';
import { LabScreen } from './ui/lab/Lab';
import { LabSession } from './ui/lab/Session';
import { ConversationHub } from './ui/ConversationHub';
import { StoreProvider } from './ui/store';
import { Words } from './ui/Words';
import { Bank } from './ui/Bank';
import { Icon } from './ui/icons';
import type { Direction } from './domain/types';
import './styles.css';

const TABS = [
  ['home', 'today', 'Hoy'],
  ['words', 'words', 'Palabras'],
  ['lab', 'target', 'Dificultades'],
  ['progress', 'chart', 'Progreso'],
  ['settings', 'gear', 'Ajustes'],
] as const;
type Tab = (typeof TABS)[number][0];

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
  const [tab, setTab] = useState<Tab>('home');
  const [wordDirection, setWordDirection] = useState<Direction>('es-en');
  const [session, setSession] = useState<Session | null>(null);
  const sessions = useRef(new Map<number, Session>());
  const sessionNumber = useRef(0);
  const restoreFocus = useRef(false);

  // El botón "atrás" del teléfono cierra la práctica en vez de salir de la app.
  useEffect(() => {
    // Tras recargar durante una práctica, esa entrada del historial ya no tiene sesión que mostrar.
    if (history.state?.practice) history.replaceState(null, '');
    const back = (event: PopStateEvent) => {
      const next = sessions.current.get(event.state?.practice) ?? null;
      restoreFocus.current = !next;
      setSession(next);
    };
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, []);
  useEffect(() => {
    if (!session && restoreFocus.current) {
      document.querySelector<HTMLElement>('main h1')?.focus();
      restoreFocus.current = false;
    }
  }, [session]);

  const start = (next: Session) => {
    const id = ++sessionNumber.current;
    sessions.current.set(id, next);
    history.pushState({ practice: id }, '');
    setSession(next);
    window.scrollTo(0, 0);
  };

  if (session?.mode === 'conversation') return <ConversationHub onExit={() => history.back()} />;
  if (session?.mode === 'exam') return <Exam onExit={() => history.back()} />;
  if (session?.mode === 'dictation') return <Dictation onExit={() => history.back()} />;
  if (session?.mode === 'lab') return <LabSession kind={session.kind} itemId={session.itemId} onExit={() => history.back()} />;
  if (session?.mode === 'import') return <Import onExit={() => history.back()} />;
  if (session?.mode === 'bank') return <Bank onExit={() => history.back()}
    onPractice={() => start({ mode: 'personal' })} onWords={() => start({ mode: 'word-session', theme: 'personal' })} />;
  if (session?.mode === 'word-session') return <Words onExit={() => history.back()} initialDirection={session.direction} initialTheme={session.theme} />;
  if (session) return <Practice session={session} onExit={() => history.back()}
    onWords={(theme) => start({ mode: 'word-session', theme })} />;

  return (
    <>
      {tab === 'home' && <Home start={start} openWords={(direction) => {
        setWordDirection(direction);
        setTab('words');
        window.scrollTo(0, 0);
      }} />}
      {tab === 'words' && <Words initialDirection={wordDirection} />}
      {tab === 'lab' && <LabScreen start={start} />}
      {tab === 'progress' && <Progress start={start} />}
      {tab === 'settings' && <Settings />}
      <nav className="tabs" aria-label="Secciones">
        {TABS.map(([id, icon, label]) => (
          <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => { setTab(id); window.scrollTo(0, 0); }}>
            <i><Icon name={icon} /></i>
            {label}
          </button>
        ))}
      </nav>
    </>
  );
}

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
