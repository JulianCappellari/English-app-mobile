import type { ReactNode } from 'react';
import { findFavorite, MAX_FAVORITES, toggleFavorite, type Keep } from '../domain/favorites';
import { Icon } from './icons';
import { useStore } from './store';

export type FavProps = Omit<Keep, 'es'> & {
  es?: string;
  /** Nombra la frase en el botón. Solo donde ya está a la vista: en un ejercicio delataría la respuesta. */
  named?: boolean;
};

/** La estrella: guarda o quita de «Mis favoritos». */
export function Fav({ en, es = '', from, note, named }: FavProps) {
  const { state, update } = useStore();
  const on = !!findFavorite(state.favorites, en);
  const full = !on && state.favorites.length >= MAX_FAVORITES;
  const label = (on ? 'Quitar de favoritos' : full ? 'Favoritos lleno' : 'Guardar en favoritos') + (named ? `: ${en}` : '');
  if (!en.trim()) return null;
  return <button type="button" className="fav" aria-pressed={on} disabled={full} aria-label={label} title={label}
    onClick={() => {
      const at = Date.now();
      void update((latest) => ({ favorites: toggleFavorite(latest.favorites, { en, es, from, note }, at) }));
    }}><Icon name="star" /></button>;
}

/** Encabezado de una tarjeta: el rótulo a la izquierda y la estrella a la derecha. */
export function FavHead({ children, ...fav }: FavProps & { children?: ReactNode }) {
  return <div className="favrow">
    <div>{children}</div>
    <Fav {...fav} />
  </div>;
}
