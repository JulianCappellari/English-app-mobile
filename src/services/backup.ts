import type { State } from './storage';

const DAY = 86_400_000;

export function downloadJson(content: string, name: string) {
  const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click();
  // Algunos teléfonos empiezan la descarga un instante después del clic.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Comparte el respaldo con el menú del teléfono; si no puede, lo descarga. Falso si se canceló. */
export async function exportBackup(state: State): Promise<boolean> {
  const content = JSON.stringify(state);
  const file = typeof File === 'function' ? new File([content], 'cuaderno-respaldo.json', { type: 'application/json' }) : undefined;
  if (file && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Respaldo de mi cuaderno' });
      return true;
    } catch (error) {
      if ((error as Error).name === 'AbortError') return false;
    }
  }
  downloadJson(content, 'cuaderno-respaldo.json');
  return true;
}

/** Conviene recordarlo tras 14 días con práctica nueva o 300 respuestas sin copia. */
export function backupDue(state: Pick<State, 'backup' | 'answered' | 'days'>, now: number): boolean {
  const added = state.answered - state.backup.answered;
  if (added <= 0) return false;
  if (added >= 300) return true;
  const first = Object.keys(state.days).sort()[0];
  const since = state.backup.at || (first ? new Date(first + 'T00:00:00').getTime() : now);
  return now - since >= 14 * DAY;
}
