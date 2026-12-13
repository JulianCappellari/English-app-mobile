import { useState } from 'react';
import { EXAM_MINUTES } from '../domain/exam-plan';
import { GOALS, type State } from '../services/storage';
import { Placement } from './Placement';
import { useStore } from './store';

/** Primer uso. Todo se puede saltear y cambiar después en Ajustes. */
export function Welcome() {
  const { state, update } = useStore();
  const [step, setStep] = useState(0);
  const [date, setDate] = useState('');
  const [testing, setTesting] = useState(false);
  const finish = () => void update(() => ({ onboarded: true }));
  if (testing) return <Placement onExit={() => setTesting(false)} onDone={() => { setTesting(false); setStep(4); }} />;

  const next = () => { setStep(step + 1); window.scrollTo(0, 0); };
  return <main className="screen">
    <header className="title"><h1>{['Tu cuaderno de inglés', 'Tu objetivo', 'Sentido de la práctica', 'Tu nivel', 'Cuidá tu progreso'][step]}</h1></header>
    <section className="card">
      {step === 0 && <p>Practicás traduciendo, te corrige al toque con pistas como un profesor, y repasa lo que te cuesta justo antes de que lo olvides.</p>}
      {step === 1 && <label className="field">¿Cuántas respuestas por día?
        <select value={state.goal} onChange={(event) => { const goal = Number(event.target.value); void update(() => ({ goal })); }}>
          {GOALS.map((goal) => <option key={goal} value={goal}>{goal}</option>)}
        </select>
      </label>}
      {step === 2 && <>
        <label className="field">¿Cómo querés empezar?
          <select value={state.direction} onChange={(event) => { const direction = event.target.value as State['direction']; void update(() => ({ direction })); }}>
            <option value="en-es">Inglés → español (más fácil)</option>
            <option value="es-en">Español → inglés (más exigente)</option>
            <option value="mixed">Mezclado</option>
          </select>
        </label>
        <label className="field">¿Tenés fecha de examen? (opcional)
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </label>
      </>}
      {step === 3 && <>
        <p>Una prueba corta de 10 a 20 preguntas estima tu nivel para proponerte la clase. Podés hacerla ahora o más tarde.</p>
        <button type="button" className="primary" onClick={() => setTesting(true)}>Hacer la prueba de nivel</button>
      </>}
      {step === 4 && <p>Todo se guarda solo en este teléfono, sin cuentas. Cada tanto exportá un respaldo en Ajustes: si borrás los datos del navegador, se pierde.</p>}
    </section>
    {step < 4 ? <>
      <button type="button" className={step === 3 ? 'secondary' : 'primary'} onClick={() => {
        if (step === 2 && date) void update(() => ({ exam: { date, minutes: EXAM_MINUTES[1] ?? EXAM_MINUTES[0] } }));
        next();
      }}>{step === 3 ? 'Ahora no' : 'Seguir'}</button>
      <button type="button" onClick={finish}>Saltear todo</button>
    </> : <button type="button" className="primary" onClick={finish}>Empezar</button>}
  </main>;
}
