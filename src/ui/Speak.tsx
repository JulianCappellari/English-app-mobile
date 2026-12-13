import { useEffect, useRef, useState } from 'react';
import { listenOnce, speechSupported } from '../services/speech-recognition';
import { useStore } from './store';

/** «Responder hablando»: solo si se activó en Ajustes. Lo dicho pasa por el mismo corrector. */
export function Speak({ onText }: { onText: (value: string) => void }) {
  const { state } = useStore();
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState('');
  const cancel = useRef<() => void>(undefined);
  useEffect(() => () => cancel.current?.(), []);
  if (!state.speech || !speechSupported()) return null;
  return <>
    <button type="button" className="chip" disabled={listening} onClick={() => {
      setMessage('');
      setListening(true);
      cancel.current = listenOnce({
        text: (value) => { onText(value); setMessage('Revisá lo que se entendió. Si una palabra salió distinta, puede ser la pronunciación.'); },
        error: setMessage,
        end: () => setListening(false),
      });
    }}>{listening ? 'Escuchando…' : 'Responder hablando'}</button>
    {message && <p role="status" className="muted small">{message}</p>}
  </>;
}
