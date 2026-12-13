// Lo que guardaste porque te importa a vos, saliera bien o mal. Puro: el reloj viene de afuera.
import { hash } from './lab/model';

/** Una copia de lo guardado: se ve y se repasa aunque el ejercicio de origen ya no vuelva. */
export interface Favorite {
  id: string;
  en: string;
  es: string;
  /** De qué sección salió. */
  from: string;
  note?: string;
  at: number;
}
export type Keep = Pick<Favorite, 'en' | 'es' | 'from' | 'note'>;

export const MAX_FAVORITES = 1000;
export const TEXT_LIMIT = 1500;
export const NOTE_LIMIT = 600;

/** La misma frase vista en dos ejercicios es un solo favorito: no cuentan mayúsculas ni puntuación. */
export function favoriteId(en: string): string {
  // Se guarda recortado: la clave sale del mismo recorte.
  const clean = en.trim().slice(0, TEXT_LIMIT).toLowerCase().replace(/[’‘]/g, "'").replace(/[^\p{L}\p{N}']+/gu, ' ').trim();
  return `${hash(clean)}-${clean.length}`;
}

export const findFavorite = (list: readonly Favorite[], en: string) => {
  const id = favoriteId(en);
  return list.find((entry) => entry.id === id);
};

/** Guarda o quita. Con la lista llena no se descarta nada en silencio: simplemente no entra. */
export function toggleFavorite(list: Favorite[], { en, es, from, note }: Keep, at: number): Favorite[] {
  if (!en.trim()) return list;
  const id = favoriteId(en);
  if (list.some((entry) => entry.id === id)) return list.filter((entry) => entry.id !== id);
  if (list.length >= MAX_FAVORITES) return list;
  return [{ id, en: en.trim().slice(0, TEXT_LIMIT), es: es.trim().slice(0, TEXT_LIMIT), from: from.slice(0, 60),
    ...(note?.trim() ? { note: note.trim().slice(0, NOTE_LIMIT) } : {}), at }, ...list];
}
