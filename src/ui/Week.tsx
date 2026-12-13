import { isoDay } from '../domain/history';
import { currentStreak } from '../services/storage';
import { Icon } from './icons';
import { useStore } from './store';

const LETTERS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
const NAMES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

/** Los últimos siete días: cuáles practicaste. Sólo muestra lo hecho, sin castigar lo que faltó. */
export function Week({ now }: { now: number }) {
  const { state } = useStore();
  const today = new Date(now);
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6 + i, 12);
    return { date, answered: state.days[isoDay(date.getTime())]?.answered ?? 0 };
  });
  const practised = days.filter((day) => day.answered).length;
  const total = days.reduce((sum, day) => sum + day.answered, 0);
  const streak = currentStreak(state);
  return <section className="week" aria-label="Tu semana">
    <p className="week-head">
      <b className="streak"><Icon name="flame" />{streak ? `${streak} ${streak === 1 ? 'día seguido' : 'días seguidos'}` : 'Empezá tu racha hoy'}</b>
      <span className="muted small">{total ? `${total} ${total === 1 ? 'respuesta' : 'respuestas'} en 7 días` : 'Tu semana arranca acá'}</span>
    </p>
    <ol aria-label={`Practicaste ${practised} de los últimos 7 días`}>
      {days.map(({ date, answered }, i) => <li key={i} className={`${answered ? 'on' : ''}${i === 6 ? ' today' : ''}`}
        aria-label={`${NAMES[date.getDay()]}${i === 6 ? ' (hoy)' : ''}: ${answered ? `${answered} ${answered === 1 ? 'respuesta' : 'respuestas'}` : 'sin práctica'}`}>
        <span aria-hidden="true">{answered ? '✓' : ''}</span>
        <small aria-hidden="true">{LETTERS[date.getDay()]}</small>
      </li>)}
    </ol>
  </section>;
}
