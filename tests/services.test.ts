import { lineById, lineExercise } from '../src/domain/bank';
import { SITUATIONS } from '../src/content/situations';
import { recordTranslation as saveTranslation, reviewForMistake as reviewOf } from '../src/services/progress';
import { sanitize as reload } from '../src/services/storage';
import { wordStats, recordWord as saveWord, recordExam as saveExam } from '../src/services/progress';
import { nextReview } from '../src/domain/scheduler';
import { initialState as emptyState } from '../src/services/storage';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { curatedFor } from '../src/domain/bank';
import { review, transcribe } from '../src/services/ai';
import { dictationKey, markTranslationAssisted, recordDictation, recordTranslation, recordWord } from '../src/services/progress';
import { updateSkill } from '../src/domain/scheduler';
import { countAnswer, currentStreak, initialState, parseBackup, sanitize, type Attempt } from '../src/services/storage';

const reply = { transcription: 'Vivo acá', verdict: 'right', corrected: 'Vivo acá.', explanation: [], advice: 'Seguí así.' };

function mockApi(body: object) {
  const calls: { url: string; body: any; headers: Headers }[] = [];
  vi.stubGlobal('fetch', async (url: unknown, init: RequestInit) => {
    calls.push({ url: String(url), body: JSON.parse(init.body as string), headers: new Headers(init.headers) });
    return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
  });
  return calls;
}
const message = (stop: string) => ({ id: 'm', type: 'message', role: 'assistant', model: 'x', stop_reason: stop, content: [{ type: 'text', text: JSON.stringify(reply) }], usage: { input_tokens: 1, output_tokens: 1 } });
const request = { direction: 'en-es' as const, topic: 't', source: 'I live here.', reference: 'Vivo acá.' };

describe('corrección con IA (API simulada)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('envía el trazo como imagen y pide JSON con esquema', async () => {
    const calls = mockApi(message('end_turn'));
    await expect(review({ key: 'test-key', model: 'claude-opus-5-5' }, { ...request, image: 'AAAA' })).resolves.toEqual(reply);
    expect(calls[0].url).toContain('api.anthropic.com/v1/messages');
    expect(calls[0].body.messages[0].content[0]).toMatchObject({ type: 'image', source: { data: 'AAAA' } });
    expect(calls[0].body.output_config.format.type).toBe('json_schema');
    expect(calls[0].body.fallbacks).toBe('default');
  });

  it('con Haiku no pide fallback', async () => {
    const calls = mockApi(message('end_turn'));
    await review({ key: 'test-key', model: 'claude-haiku-5-5' }, { ...request, answer: 'Vivo acá' });
    expect(calls[0].body.fallbacks).toBeUndefined();
  });

  it('informa un rechazo en vez de inventar una corrección', async () => {
    mockApi(message('refusal'));
    await expect(review({ key: 'test-key', model: 'claude-opus-5-5' }, { ...request, answer: 'x' })).rejects.toThrow('no pudo');
  });
  it('transcribe sin mandar el modelo de traducción ni calificar el trazo', async () => {
    const body = { ...message('end_turn'), content: [{ type: 'text', text: JSON.stringify({ transcription: 'Kiero ayuda', uncertain: true }) }] };
    const calls = mockApi(body);
    const config = { key: 'test-key', model: 'claude-haiku-5-5' };
    await expect(transcribe(config, 'AAAA', 'en-es')).resolves.toEqual({ transcription: 'Kiero ayuda', uncertain: true });
    expect(calls[0].body.output_config.format.schema.required).toEqual(['transcription', 'uncertain']);
    expect(calls[0].body.messages[0].content[1].text).not.toContain(request.reference);
  });
  it('rechaza correcciones con campos internos del tipo incorrecto', async () => {
    mockApi({ ...message('end_turn'), content: [{ type: 'text', text: JSON.stringify({ ...reply, explanation: [{ texto: 'error' }] }) }] });
    await expect(review({ key: 'test-key', model: 'claude-haiku-5-5' }, request)).rejects.toThrow('formato');
  });
});

describe('almacenamiento', () => {
  it('corrige el acierto asistido sin borrar ni volver a sumar los intentos siguientes', () => {
    const exercise = curatedFor('u2')[0];
    const base = initialState();
    const a: Attempt = { id: 'a', at: 100, topicId: 'u2', direction: 'en-es', channel: 'hand', outcome: 'right', guided: false, review: false };
    const finish = (state: typeof base, attempt: Attempt) => ({
      ...state, ...recordTranslation(state, { attempt, exercise, answer: exercise.es[0], best: exercise.es[0] }),
    });
    const s = finish(finish(base, a), { ...a, id: 'b', at: 200 });
    const amended = { ...s, ...markTranslationAssisted(s, 'a') };
    expect(amended.answered).toBe(2);
    expect(amended.attempts.map(({ id, outcome, guided }) => [id, outcome, guided])).toEqual([['b', 'right', false], ['a', 'close', true]]);
    const expected = updateSkill(updateSkill(undefined, 'close', 100), 'right', 200);
    expect(amended.skills.u2.hits).toBeCloseTo(expected.hits);
    expect(amended.directionSkills['u2:en-es'].misses).toBeCloseTo(expected.misses);
    expect(markTranslationAssisted(amended, 'a')).toEqual({});
  });
  it('descarta datos dañados', () => {
    expect(sanitize('basura')).toEqual(initialState());
    expect(sanitize({ version: 1, seen: 'x', goal: 25, direction: 'otra' })).toMatchObject({ seen: [], goal: 25, direction: 'en-es' });
  });
  it('lleva la racha por días consecutivos', () => {
    let s = initialState();
    s = { ...s, ...countAnswer(s, new Date(2026, 0, 31)) };
    s = { ...s, ...countAnswer(s, new Date(2026, 1, 1)) };
    expect(currentStreak(s, new Date(2026, 1, 1))).toBe(2);
    expect(currentStreak(s, new Date(2026, 1, 5))).toBe(0);
  });
  it('acepta respaldos antiguos y rechaza un respaldo mal formado sin cargarlo', () => {
    const { attempts, directionSkills, ...former } = initialState();
    expect(parseBackup({ ...former, answered: 12 })).toMatchObject({ answered: 12, attempts, directionSkills });
    expect(() => parseBackup({ ...former, goal: 0 })).toThrow('goal');
    expect(() => parseBackup({ ...former, retries: [null] })).toThrow('retries');
    expect(sanitize({ ...former, retries: [null], accepted: { 'abc:en-es': 2 } })).toMatchObject({ retries: [], accepted: {} });
  });
  it('hace idempotente un intento y conserva los intentos que ya se guardaron', () => {
    const current = initialState();
    const [first, second] = curatedFor('u2');
    const base: Attempt = { id: 'a', at: 100, topicId: 'u2', direction: 'en-es', channel: 'keyboard', outcome: 'wrong', review: false, guided: false };
    const firstResult = { attempt: base, exercise: first, answer: 'incompleta', best: first.es[0] };
    const local = { ...current, ...recordTranslation(current, firstResult) };
    expect(recordTranslation(local, firstResult)).toEqual({});
    const later = recordTranslation(local, { attempt: { ...base, id: 'b', direction: 'es-en', at: 105 }, exercise: second, answer: 'missing', best: second.en[0] });
    expect(later.answered).toBe(2);
    expect(later.mistakes?.map((item) => item.id)).toEqual(['b', 'a']);
    expect(later.directionSkills?.['u2:en-es'].seen).toBe(1);
    expect(later.directionSkills?.['u2:es-en'].seen).toBe(1);
  });
  it('cuenta práctica de palabras sin afianzarlas por aciertos adelantados', () => {
    const attempt: Attempt = { id: 'a', at: 100, topicId: 'v-shop', direction: 'es-en', channel: 'word', outcome: 'right', review: false, guided: false };
    const id = 'v-shop:receipt:es-en';
    const current = initialState();
    const first = { ...current, ...recordWord(current, id, attempt) };
    const next = recordWord(first, id, { ...attempt, id: 'b', at: 110, review: true });
    expect(next.answered).toBe(2);
    expect(next.words?.[id]).toEqual(first.words[id]);
  });
  it('registra dictado por separado del banco y del dominio de traducción', () => {
    const exercise = curatedFor('u2')[0];
    const attempt: Attempt = { id: 'd', at: 100, topicId: 'u2', direction: 'en-es', channel: 'dictation', outcome: 'right', review: false, guided: false };
    const initial = initialState();
    const state = { ...initial, ...recordDictation(initial, exercise, attempt) };
    expect(state.seen).toEqual([dictationKey(exercise)]);
    expect(state.skills).toEqual({});
    expect(state.answered).toBe(1);
    expect(recordDictation(state, exercise, attempt)).toEqual({});
  });
});

describe('contadores', () => {
  const word = { id: 'v-rooms:dining room', topicId: 'v-rooms' };
  const at = new Date(2026, 11, 7, 10).getTime();
  const attempt = (id: string, outcome: 'right' | 'wrong', when = at) => ({
    id, at: when, topicId: word.topicId, direction: 'es-en' as const, channel: 'word' as const, outcome, guided: false, review: false,
  });
  const cardId = `${word.id}:es-en`;

  it('cambian con cada palabra contestada, no recién al día siguiente', () => {
    const missed = { ...emptyState(), ...saveWord(emptyState(), cardId, attempt('a', 'wrong')) };
    expect(wordStats(missed, [word], 'es-en', at)).toMatchObject({ seen: 1, weak: 1, wrong: 1, right: 0, due: 0, learned: 0 });
    expect(wordStats(missed, [word], 'es-en', at + 11 * 60_000).due).toBe(1);
    const hit = { ...emptyState(), ...saveWord(emptyState(), cardId, attempt('b', 'right')) };
    expect(wordStats(hit, [word], 'es-en', at)).toMatchObject({ seen: 1, weak: 0, right: 1, learned: 0 });
    expect(wordStats(hit, [word], 'en-es', at)).toMatchObject({ seen: 0, right: 0 });
    const nextDay = at + 25 * 3_600_000;
    const learned = { ...hit, ...saveWord(hit, cardId, attempt('c', 'right', nextDay)) };
    expect(wordStats(learned, [word], 'es-en', nextDay)).toMatchObject({ learned: 1, right: 1 });
  });

  it('no suman como respuesta las preguntas de examen sin contestar', () => {
    const blank = saveExam(emptyState(), { ...attempt('e', 'wrong'), channel: 'exam', item: 'q1' }, true);
    expect(blank.attempts).toHaveLength(1);
    expect(blank.answered).toBeUndefined();
    expect(blank.today).toBeUndefined();
    expect(blank.skills).toBeUndefined();
  });

  it('repasan primero los errores vencidos', () => {
    const waiting = { topicId: 'v-rooms', patternId: 'v-rooms.1', after: 99 };
    const ready = { topicId: 'v-rooms', patternId: 'v-rooms.2', after: 0 };
    expect(nextReview([waiting, ready], 1, at, undefined, true)).toBe(ready);
    expect(nextReview([waiting], 1, at, undefined, true)).toBe(waiting);
    expect(nextReview([waiting, ready], 1, at, ready)).toBeUndefined();
  });
});

describe('repaso de conversaciones', () => {
  const dialogue = SITUATIONS.find((s) => s.id === 's-restaurant')!.dialogues[0];
  const exercise = lineExercise('s-restaurant', dialogue.lines.find((line) => line.you)!);
  const at = new Date(2026, 11, 7, 10).getTime();
  const answer = (state: ReturnType<typeof emptyState>, id: string, outcome: 'right' | 'wrong', when: number) => ({
    ...state,
    ...saveTranslation(state, {
      exercise, answer: 'x', best: exercise.en[0],
      attempt: { id, at: when, topicId: 's-restaurant', direction: 'es-en', outcome, guided: false, review: false, channel: 'keyboard', focus: outcome === 'wrong' ? 'word' : undefined },
    }),
  });

  it('vuelve la misma réplica fallada, también después de recargar', () => {
    const saved = reload(JSON.parse(JSON.stringify(answer(emptyState(), 'a', 'wrong', at))));
    expect(saved.retries[0].line).toBe(exercise.id);
    expect(reviewOf(saved, saved.mistakes[0]).line).toBe(exercise.id);
    const again = lineById('s-restaurant', saved.retries[0].line!)!;
    expect(again.en).toEqual(exercise.en);
    expect(again.hint).toContain(dialogue.title);
  });

  it('acertarla otro día en la conversación cuenta como ese repaso', () => {
    const missed = answer(emptyState(), 'a', 'wrong', at);
    const later = answer(missed, 'b', 'right', at + 25 * 3_600_000);
    expect(later.retries).toHaveLength(1);
    expect(later.retries[0].stage).toBe(1);
  });
});

