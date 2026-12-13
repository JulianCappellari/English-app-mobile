import { describe, expect, it } from 'vitest';
import { correct } from '../src/domain/correct';
import { favoriteId, MAX_FAVORITES, TEXT_LIMIT, toggleFavorite, type Favorite } from '../src/domain/favorites';
import { FRIENDS, friendItems, friendQuestion } from '../src/domain/false-friends';
import { PRON_ITEMS, pronQuestion } from '../src/domain/pron-lab';
import { seeded } from '../src/domain/rng';
import { keepVerb, VERBS, verbItems, verbQuestion } from '../src/domain/verbs';
import { initialState, parseBackup, sanitize } from '../src/services/storage';

const entry = { en: 'I live in Rosario.', es: 'Vivo en Rosario.', from: 'Frases' };

describe('favoritos', () => {
  it('guarda, y el mismo texto lo quita aunque cambien mayúsculas o puntuación', () => {
    const list = toggleFavorite([], entry, 1);
    expect(list).toMatchObject([{ en: entry.en, es: entry.es, from: 'Frases', at: 1 }]);
    expect(toggleFavorite(list, { ...entry, en: 'i live in  rosario', from: 'Dictado' }, 2)).toEqual([]);
  });

  it('lo más nuevo queda primero y lo vacío no entra', () => {
    const list = toggleFavorite(toggleFavorite([], entry, 1), { en: 'ship', es: 'barco', from: 'Palabras' }, 2);
    expect(list.map((one) => one.en)).toEqual(['ship', entry.en]);
    expect(toggleFavorite(list, { en: '  ', es: '', from: 'x' }, 3)).toBe(list);
  });

  it('un texto larguísimo se recorta y se puede volver a quitar', () => {
    const long = { en: 'word '.repeat(600), es: '', from: 'Comprensión' };
    const list = toggleFavorite([], long, 1);
    expect(list[0].en.length).toBeLessThanOrEqual(TEXT_LIMIT);
    expect(toggleFavorite(list, long, 2)).toEqual([]);
    expect(toggleFavorite(list, { ...long, en: list[0].en }, 2)).toEqual([]);
  });

  it('con la lista llena no descarta nada en silencio', () => {
    const full: Favorite[] = Array.from({ length: MAX_FAVORITES }, (_, i) => ({ id: favoriteId('w' + i), en: 'w' + i, es: '', from: 'x', at: i }));
    expect(toggleFavorite(full, entry, 1)).toBe(full);
    expect(toggleFavorite(full, { en: 'w3', es: '', from: 'x' }, 1)).toHaveLength(MAX_FAVORITES - 1);
  });

  it('viajan en el respaldo y los respaldos viejos cargan sin ellos', () => {
    const favorites = toggleFavorite([], { ...entry, note: 'ojo' }, 5);
    expect(parseBackup({ ...initialState(), favorites }).favorites).toEqual(favorites);
    const { favorites: _, ...old } = initialState();
    expect(parseBackup(old).favorites).toEqual([]);
    expect(() => parseBackup({ ...initialState(), favorites: [{ id: 'x' }] })).toThrow();
    expect(sanitize({ ...initialState(), favorites: [{ id: 'x' }, ...favorites] }).favorites).toEqual(favorites);
  });

  it('cada pregunta de los laboratorios trae algo para guardar', () => {
    const rng = seeded(1);
    for (const only of ['meaning', 'translate', 'cloze', 'detect', 'produce', 'fix'] as const) {
      const items = friendItems({}, new Set(), FRIENDS, { only });
      expect(items.length).toBeGreaterThan(100);
      for (const item of items) expect(friendQuestion(item, rng).keep?.en, item.key).toBeTruthy();
    }
    for (const item of PRON_ITEMS) expect(pronQuestion(item, rng).keep?.en, item.key).toBeTruthy();
    for (const item of verbItems({}, ['past', 'base'], 'all')) expect(verbQuestion(item).keep?.en).toBeTruthy();
  });

  it('lo guardado de un verbo se puede escribir en el repaso sin el guion', () => {
    const verb = VERBS.find((one) => one.base === 'go')!;
    expect(correct('go went', [keepVerb(verb).en], 'en').verdict).toBe('perfect');
  });
});
