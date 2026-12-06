import { useEffect, useRef, useState } from 'react';

type Recording = { recorder: MediaRecorder; stopTimer: number };

export function VoicePractice() {
  const [phase, setPhase] = useState<'idle' | 'permission' | 'recording' | 'stopping'>('idle');
  const [message, setMessage] = useState('');
  const [audio, setAudio] = useState('');
  const clip = useRef('');
  const current = useRef<Recording | null>(null);
  const generation = useRef(0);

  const clearClip = () => {
    if (clip.current) URL.revokeObjectURL(clip.current);
    clip.current = '';
  };

  useEffect(() => () => {
    generation.current++;
    const recording = current.current;
    if (recording) {
      window.clearTimeout(recording.stopTimer);
      recording.recorder.stream.getTracks().forEach((track) => track.stop());
      current.current = null;
    }
    clearClip();
  }, []);

  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || !('MediaRecorder' in window)) return null;

  function stop() {
    const recording = current.current;
    if (recording?.recorder.state !== 'recording') return;
    window.clearTimeout(recording.stopTimer);
    recording.recorder.stop();
    setPhase('stopping');
  }

  async function start() {
    const request = ++generation.current;
    setPhase('permission');
    setMessage('');
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (generation.current !== request) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      const recorder = new MediaRecorder(stream);
      const pieces: Blob[] = [];
      let failed = false;
      recorder.ondataavailable = (event) => { if (event.data.size) pieces.push(event.data); };
      recorder.onerror = () => {
        failed = true;
        if (generation.current === request) setMessage('No se pudo completar la grabación.');
      };
      recorder.onstop = () => {
        window.clearTimeout(current.current?.stopTimer);
        recorder.stream.getTracks().forEach((track) => track.stop());
        if (generation.current !== request) return;
        current.current = null;
        setPhase('idle');
        if (failed) return;
        if (!pieces.length) {
          setMessage('La grabación quedó vacía. Podés probar otra vez.');
          return;
        }
        clearClip();
        clip.current = URL.createObjectURL(new Blob(pieces, { type: recorder.mimeType || pieces[0].type }));
        setAudio(clip.current);
      };
      window.speechSynthesis?.cancel();
      recorder.start();
      current.current = { recorder, stopTimer: window.setTimeout(stop, 30_000) };
      setPhase('recording');
    } catch {
      stream?.getTracks().forEach((track) => track.stop());
      if (generation.current !== request) return;
      setPhase('idle');
      setMessage('No se pudo usar el micrófono. Revisá el permiso del navegador.');
    }
  }

  return <details>
    <summary>Grabar y comparar mi voz</summary>
    <p className="muted small">Escuchá el modelo y después repetí la frase. Tu grabación queda en esta pantalla.</p>
    <div className="voice-practice">
      {phase === 'recording'
        ? <button type="button" className="chip" onClick={stop}>Detener grabación</button>
        : <button type="button" className="chip" disabled={phase !== 'idle'} onClick={() => void start()}>
          {phase === 'permission' ? 'Esperando el micrófono…' : phase === 'stopping' ? 'Preparando el audio…' : 'Grabar mi voz'}
        </button>}
      {phase === 'permission' && <button type="button" className="chip" onClick={() => {
        generation.current++;
        setPhase('idle');
      }}>Cancelar</button>}
      {audio && phase === 'idle' && <>
        <audio controls src={audio} aria-label="Mi pronunciación grabada" />
        <button type="button" className="chip" onClick={() => { clearClip(); setAudio(''); }}>Descartar grabación</button>
      </>}
      {message && <p role="status" className="muted small">{message}</p>}
    </div>
  </details>;
}
