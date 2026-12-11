import { describe, expect, it } from 'vitest';
import { BANK_EXAMPLE } from '../src/content/bank-example';
import { WORDS, wordAnswers } from '../src/content/words';
import { personalExercise, promptSeen, textsFor } from '../src/domain/bank';
import { catalogTopic, catalogWords } from '../src/domain/catalog';
import { correct } from '../src/domain/correct';
import { emptyBank, matchingCorrection, readBank } from '../src/domain/personal-bank';
import { mergeBank } from '../src/services/bank-import';
import { canReview, planPractice } from '../src/services/practice-plan';
import { recordTranslation, recordWord, reviewForMistake, wordStats } from '../src/services/progress';
import { initialState, parseBackup, sanitize, type Attempt, type State } from '../src/services/storage';
import { studyAdvice } from '../src/services/study-advice';

const NOW = Date.UTC(2026, 11, 11, 16);
const ROUNDTRIP = (state: State) => parseBackup(JSON.parse(JSON.stringify(state)));
const prepare = () => {
  const decoded = readBank(BANK_EXAMPLE);
  expect(decoded.errors).toEqual([]);
  const result = mergeBank(emptyBank(), decoded.bank);
  expect(result.errors).toEqual([]);
  expect(result.changes.map((change) => change.status)).toEqual(['new', 'new', 'new', 'new']);
  return result.bank;
};

describe('formato de Mi banco', () => {
  it('valida los cuatro tipos de la plantilla que se descarga, incluyendo variantes y notas', () => {
    const bank = prepare();
    const [word] = bank.words;
    expect(word).toMatchObject({ usage: expect.any(String), pronunciation: 'bring áp', examples: [expect.any(Object)] });
    expect(matchingCorrection(word, 'es-en', '  Bring out. ')?.correct).toBe('bring up');
    expect(matchingCorrection(word, 'en-es', 'bring out')).toBeUndefined();
    const [card] = catalogWords(bank).filter((entry) => entry.personal);
    expect(correct('mencionar un tema', wordAnswers(card, true), 'es').verdict).toBe('perfect');
    expect(correct('to bring up', wordAnswers(card, false), 'en').verdict).toBe('perfect');
    expect(textsFor(undefined, bank)).toContainEqual(personalExercise(bank.texts[0], 'text'));
  });

  it('marca campos inesperados, duplicados de ID, falta de pronuncia y datos de progreso', () => {
    const pack = { ...BANK_EXAMPLE, sentences: [
      ...BANK_EXAMPLE.sentences,
      { ...BANK_EXAMPLE.sentences[0], pronunciation: '' },
      { ...BANK_EXAMPLE.sentences[0], id: 'mi-another', answer: 'campo desconocido' },
      BANK_EXAMPLE.sentences[0],
    ] };
    const parsed = readBank(pack);
    expect(parsed.errors).toEqual([
      expect.stringContaining('pronunciation'), expect.stringContaining('answer'), expect.stringContaining('se repite'),
    ]);
    expect(readBank({ ...BANK_EXAMPLE, answered: 200 }).errors[0]).toContain('answered');
    expect(readBank(JSON.parse('{"format":"puli-bank","version":1,"__proto__":{"answered":42}}')).errors[0]).toContain('__proto__');
    expect(readBank({ ...BANK_EXAMPLE, version: 2 }).errors[0]).toContain('versión 1');
  });

  it('preserva el modelo principal cuando se repite una variante más abajo', () => {
    const word = { ...BANK_EXAMPLE.words[0], en: ['bring up', 'to bring up', 'BRING UP.'] };
    expect(readBank({ ...emptyBank(), words: [word] }).bank.words[0].en).toEqual(['bring up', 'to bring up']);
  });

  it('marca la referencia inválida y preserva el banco original para cancelar el lote', () => {
    const current = prepare();
    const missing = { ...current.words[0], id: 'mi-huerfana', topicId: 'mi-faltante' };
    const valid = { ...current.words[0], pronunciation: 'Una guía nueva.' };
    const result = mergeBank(current, { ...emptyBank(), words: [valid, missing] });
    expect(result.errors[0]).toContain('mi-faltante');
    expect(result.bank).toEqual(current);
    expect(current.words).toHaveLength(1);
  });
});

describe('importación y práctica', () => {
  it('omite el mismo lote y los pares duplicados con ID, mayúsculas o puntuación distintos', () => {
    const bank = prepare();
    const copy = { ...bank.words[0], id: 'mi-copia', en: [' BRING UP. '], es: ['  SACAR un tema!'] };
    const official = { ...copy, id: 'mi-palabra-del-curso', topicId: WORDS[0].topicId, en: [WORDS[0].en], es: [WORDS[0].es] };
    const result = mergeBank(bank, { ...bank, words: [...bank.words, copy, official] });
    expect(result.errors).toEqual([]);
    expect(result.changes.every(({ status }) => status === 'duplicate')).toBe(true);
    expect(result.bank).toEqual(bank);
  });

  it('mantiene dos acepciones de la misma palabra y no deja reutilizar un ID para otro tipo o tema', () => {
    const bank = prepare();
    const second = { ...bank.words[0], id: 'mi-criar', es: ['criar'], usage: 'Criar a un hijo.' };
    expect(mergeBank(bank, { ...emptyBank(), words: [second] }).bank.words).toHaveLength(2);
    expect(mergeBank(bank, { ...emptyBank(), sentences: [second, { ...second, id: bank.words[0].id }] }).errors).toHaveLength(1);
    expect(mergeBank(bank, { ...emptyBank(), words: [{ ...bank.words[0], topicId: 'u1' }] }).errors).toHaveLength(1);
  });

  it('lleva lo importado a Palabras, Textos, temas y repasos normales en ambos sentidos', () => {
    const state = { ...initialState(), bank: prepare(), direction: 'es-en' as const };
    const [topic] = state.bank.topics;
    const topicSession = { mode: 'topic', topicId: topic.id } as const;
    const turn = planPractice(state, topicSession, NOW, 1)!;
    expect(turn).toMatchObject({ exercise: { id: state.bank.sentences[0].id, personal: { corrections: expect.any(Array) } }, direction: 'es-en' });
    expect(planPractice({ ...state, direction: 'en-es' }, topicSession, NOW, 1)?.direction).toBe('en-es');
    expect(catalogTopic(state.bank, topic.id)?.group).toBe('Mis temas');
    const personal = Array.from({ length: 12 }, (_, seed) => planPractice(state, { mode: 'personal' }, NOW, seed));
    expect(new Set(personal.map((entry) => entry?.exercise.id))).toEqual(new Set([state.bank.sentences[0].id, state.bank.texts[0].id]));
    const allSessions = Array.from({ length: 180 }, (_, seed) => planPractice(state, { mode: 'mix' }, NOW, seed));
    expect(allSessions.some((item) => item?.exercise.id === state.bank.sentences[0].id)).toBe(true);
  });

  it('actualiza material por ID y el respaldo conserva historial, tarjetas y errores de ese material', () => {
    let state = { ...initialState(), bank: prepare() };
    const [word] = state.bank.words;
    const attempt = (id: string, topicId: string): Attempt => ({
      at: NOW, id, topicId, direction: 'es-en', channel: 'word', outcome: 'wrong', guided: false, review: false,
    });
    const cardId = `${word.id}:es-en`;
    state = { ...state, ...recordWord(state, cardId, attempt('p1', word.topicId)) };
    const exercise = personalExercise(state.bank.sentences[0], 'sentence');
    state = { ...state, ...recordTranslation(state, {
      attempt: { ...attempt('e1', word.topicId), channel: 'keyboard' }, exercise, answer: 'incorrecta', best: exercise.en[0],
    }) };
    const update = { ...word, pronunciation: 'bring‿áp' };
    const newSentence = { ...state.bank.sentences[0], es: ['¿Podríamos plantearlo en la próxima reunión?'] };
    const result = mergeBank(state.bank, { ...emptyBank(), words: [update], sentences: [newSentence] });
    expect(result.changes.map(({ status }) => status)).toEqual(['updated', 'updated']);
    const restored = ROUNDTRIP({ ...state, bank: result.bank });
    expect({ ...restored, bank: state.bank }).toEqual(ROUNDTRIP(state));
    expect(restored.bank.words[0].pronunciation).toBe(update.pronunciation);
    expect(wordStats(restored, catalogWords(restored.bank).filter((item) => item.personal), 'es-en', NOW).wrong).toBe(1);
    expect(promptSeen(personalExercise(newSentence, 'sentence'), 'es-en', new Set(restored.seen))).toBe(true);
    expect(promptSeen(personalExercise(newSentence, 'sentence'), 'en-es', new Set(restored.seen))).toBe(false);
    const target = reviewForMistake(restored, restored.mistakes[0]);
    expect(canReview(target, restored.bank)).toBe(true);
    expect(planPractice(restored, { mode: 'review', target }, NOW, 1)?.exercise.es).toEqual(newSentence.es);
    expect(studyAdvice({ ...restored, retries: [] }, NOW + 86_400_000).step?.kind).toBe('words');
  });

  it('mantiene compatibles los respaldos previos y detecta bancos mal formados', () => {
    const { bank, ...old } = initialState();
    expect(parseBackup({ ...old, answered: 4 })).toMatchObject({ answered: 4, bank });
    expect(() => parseBackup({ ...old, bank: { ...bank, version: 11 } })).toThrow('bank');
    expect(sanitize({ ...old, answered: 7, bank: { ...bank, version: 11 } }).answered).toBe(7);
  });
});
