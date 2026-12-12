// El botón «atrás» del teléfono deshace un paso dentro de la app. Cada pantalla abierta encima de otra
// es una capa con su entrada en el historial; el historial se iguala a la cantidad de capas.
import { useEffect, useRef } from 'react';

/** Devolver false mantiene la capa abierta (por ejemplo, para preguntar antes de salir). */
type Close = () => boolean | void;

export function backStack(history: Pick<History, 'pushState' | 'go'>, later: (task: () => void) => void) {
  const layers: { close: Close }[] = [];
  let depth = 0;
  /** Hay un retroceso propio en camino: hasta que llegue no se toca el historial. */
  let moving = false;
  let scheduled = false;

  function sync() {
    scheduled = false;
    if (moving) return;
    while (depth < layers.length) history.pushState({ layer: ++depth }, '');
    if (depth > layers.length) {
      moving = true;
      const steps = layers.length - depth;
      depth = layers.length;
      history.go(steps);
    }
  }
  // Se agrupan los cambios de un mismo pintado: cerrar una capa y abrir otra no mueve el historial.
  function queue() {
    if (scheduled) return;
    scheduled = true;
    later(sync);
  }

  return {
    open(close: Close) {
      const layer = { close };
      layers.push(layer);
      queue();
      return () => {
        const index = layers.indexOf(layer);
        if (index < 0) return;
        layers.splice(index, 1);
        queue();
      };
    },
    popped(state: unknown) {
      if (moving) {
        moving = false;
        sync();
        return;
      }
      depth = (state as { layer?: number } | null)?.layer ?? 0;
      while (layers.length > depth) {
        const layer = layers.pop()!;
        if (layer.close() === false) {
          layers.push(layer);
          break;
        }
      }
      queue();
    },
  };
}

let stack: ReturnType<typeof backStack> | undefined;
function browserStack() {
  if (!stack) {
    // Tras recargar, la entrada actual ya no tiene una pantalla que mostrar.
    if (history.state?.layer) history.replaceState(null, '');
    const created = stack = backStack(history, (task) => queueMicrotask(task));
    window.addEventListener('popstate', (event) => created.popped(event.state));
  }
  return stack;
}

export function useBack(active: boolean, close: Close) {
  const latest = useRef(close);
  latest.current = close;
  useEffect(() => {
    if (active) return browserStack().open(() => latest.current());
  }, [active]);
}

export function BackLayer({ close }: { close: Close }) {
  useBack(true, close);
  return null;
}
