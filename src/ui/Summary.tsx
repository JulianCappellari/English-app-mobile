import { ERROR_LABELS, type ErrorKind } from '../domain/errors';
import { useStore } from './store';

/** Lo que salió desde que se abrió la práctica. */
export function Summary({ since, onClose }: { since: number; onClose: () => void }) {
  const { state } = useStore();
  const done = state.attempts.filter((entry) => entry.at >= since);
  const count = (outcome: string) => done.filter((entry) => entry.outcome === outcome).length;
  const errors = new Map<ErrorKind, number>();
  for (const kind of done.flatMap((entry) => entry.errors ?? [])) errors.set(kind, (errors.get(kind) ?? 0) + 1);
  const top = [...errors].sort((a, b) => b[1] - a[1]).slice(0, 3);
  return (
    <main className="screen">
      <header className="title"><h1>Resumen</h1></header>
      <section className="card" role="status">
        <h2>{done.length} {done.length === 1 ? 'respuesta' : 'respuestas'}</h2>
        <p>{count('right')} bien · {count('close')} casi · {count('wrong')} mal{count('unscored') ? ` · ${count('unscored')} sin nota` : ''}</p>
      </section>
      {!!top.length && <section className="card">
        <h2>Para mirar</h2>
        <ul className="notes">{top.map(([kind, times]) => <li key={kind}>{ERROR_LABELS[kind]}: {times}</li>)}</ul>
      </section>}
      <button type="button" className="primary" onClick={onClose}>Listo</button>
    </main>
  );
}
