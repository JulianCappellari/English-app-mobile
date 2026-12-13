/** Reconocimiento de voz del navegador. El audio lo procesa un servicio externo: se usa solo con permiso. */
interface Recognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
}
type Ctor = new () => Recognition;

const constructor = (): Ctor | undefined => {
  const scope = globalThis as { SpeechRecognition?: Ctor; webkitSpeechRecognition?: Ctor };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
};

export const speechSupported = () => !!constructor();

/** Escucha una frase. Devuelve cómo cancelar. */
export function listenOnce(handlers: { text: (value: string) => void; error: (message: string) => void; end: () => void }, lang = 'en-GB'): () => void {
  const Recognition = constructor();
  if (!Recognition) {
    handlers.error('Este navegador no reconoce voz.');
    handlers.end();
    return () => {};
  }
  const recognition = new Recognition();
  recognition.lang = lang;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onresult = (event) => handlers.text(event.results[0][0].transcript);
  recognition.onerror = (event) => handlers.error(event.error === 'not-allowed' ? 'El micrófono está bloqueado: revisá el permiso del navegador.'
    : event.error === 'no-speech' ? 'No se escuchó nada. Probá de nuevo.' : 'No se pudo reconocer la voz.');
  recognition.onend = handlers.end;
  window.speechSynthesis?.cancel();
  recognition.start();
  return () => { recognition.onresult = null; recognition.onerror = null; recognition.abort(); };
}
