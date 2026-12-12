import { describe, expect, it } from 'vitest';
import { wordAnswers, WORDS } from '../src/content/words';
import { DICTATION_LEVELS, dictationLevel } from '../src/domain/coach';
import { bringForward, confusedPairs, confusedWith } from '../src/domain/confusion';
import { correct } from '../src/domain/correct';
import { exampleFor } from '../src/domain/examples';
import { ENOUGH_RECALLS, recallPace, reviewWord, updateHeard, type WordCard } from '../src/domain/scheduler';
import { dictationKey, recordDictation, recordWord } from '../src/services/progress';
import { planDictation } from '../src/services/practice-plan';
import { initialState, parseBackup, sanitize, type Attempt } from '../src/services/storage';

// Se escriben del más viejo al más nuevo y se guardan al revés, como el historial.
const history = (...outcomes: Attempt['outcome'][]) => outcomes.map((outcome, i): Attempt => ({
  id: `d${i}`, at: i, topicId: 'u1', direction: 'en-es', channel: 'dictation', outcome, guided: false, review: false,
})).reverse();
const words = (text: string) => text.split(/\s+/).length;
const find = (en: string) => WORDS.find((word) => word.en === en)!;

describe('escalera del dictado', () => {
  it('empieza en frases medianas y sube con dos aciertos seguidos', () => {
    expect(dictationLevel([])).toBe(1);
    expect(dictationLevel(history('right'))).toBe(1);
    expect(dictationLevel(history('right', 'right'))).toBe(2);
    expect(dictationLevel(history('right', 'close', 'right'))).toBe(1);
  });

  it('baja con un error y no sale del rango', () => {
    expect(dictationLevel(history('wrong'))).toBe(0);
    expect(dictationLevel(history('wrong', 'wrong', 'wrong'))).toBe(0);
    expect(dictationLevel(history(...Array<'right'>(20).fill('right')))).toBe(DICTATION_LEVELS.length - 1);
  });

  it('ignora otras actividades', () => {
    expect(dictationLevel(history('wrong').map((entry) => ({ ...entry, channel: 'keyboard' as const })))).toBe(1);
  });

  it('deja al que acierta según el largo cerca de su límite', () => {
    let attempts: Attempt[] = [];
    const levels: number[] = [];
    for (let i = 0; i < 60; i++) {
      const level = dictationLevel(attempts);
      levels.push(level);
      attempts = [{ ...history('right')[0], id: `s${i}`, outcome: level <= 1 ? 'right' : 'wrong' }, ...attempts];
    }
    expect(Math.max(...levels)).toBe(2);
    expect(Math.min(...levels.slice(5))).toBe(1);
  });

  it('elige frases del largo del nivel, sin repetir las ya dictadas', () => {
    for (const [level, outcomes] of [[0, ['wrong']], [1, []], [2, ['right', 'right']], [3, ['right', 'right', 'right', 'right']]] as const) {
      let state = { ...initialState(), attempts: history(...outcomes) };
      for (let seed = 1; seed <= 20; seed++) {
        const turn = planDictation(state, seed * 131, 0);
        expect(turn.level).toBe(level);
        const length = words(turn.exercise.en[0]);
        expect(length, turn.exercise.en[0]).toBeGreaterThanOrEqual(DICTATION_LEVELS[level].min);
        expect(length, turn.exercise.en[0]).toBeLessThanOrEqual(DICTATION_LEVELS[level].max);
        expect(state.seen).not.toContain(dictationKey(turn.exercise));
        state = { ...state, seen: [...state.seen, dictationKey(turn.exercise)] };
      }
    }
  });
});

describe('palabras confundidas', () => {
  it('reconoce otra palabra del vocabulario en los dos sentidos', () => {
    expect(confusedWith('Lend', find('borrow'), false)?.en).toBe('lend');
    expect(confusedWith(wordAnswers(find('lend'), true)[0], find('borrow'), true)?.en).toBe('lend');
  });

  it('no avisa si la respuesta vale, está vacía o no existe', () => {
    expect(confusedWith('borrow', find('borrow'), false)).toBeUndefined();
    expect(confusedWith('  ', find('borrow'), false)).toBeUndefined();
    expect(confusedWith('zzz', find('borrow'), false)).toBeUndefined();
  });

  it('nunca señala una palabra cuya respuesta correcta es la misma', () => {
    for (const word of WORDS) for (const toSpanish of [false, true]) {
      for (const answer of wordAnswers(word, toSpanish)) expect(confusedWith(answer, word, toSpanish)).toBeUndefined();
    }
  });
});

describe('dictados que vuelven', () => {
  const item = { id: 'abc', topicId: 'u1', patternId: 'u1.0', en: 'Where do you live?' };
  const attempt = (outcome: 'right' | 'wrong', at: number): Attempt => ({ ...history(outcome)[0], id: `r${at}`, at });

  it('vuelve a los minutos y sale tras tres aciertos separados', () => {
    let queue = updateHeard([], item, 'wrong', 0);
    expect(queue[0]).toMatchObject({ stage: 0, dueAt: 180_000 });
    expect(updateHeard(queue, item, 'right', 1000), 'un acierto adelantado no cuenta').toBe(queue);
    for (let i = 0; i < 3; i++) queue = updateHeard(queue, item, 'right', queue[0].dueAt);
    expect(queue).toEqual([]);
  });

  it('se guarda, se respalda y es lo primero que se dicta cuando toca', () => {
    const exercise = { ...item, kind: 'sentence' as const, en: [item.en], es: [''] };
    const state = { ...initialState(), ...recordDictation(initialState(), exercise, attempt('wrong', 1000)) };
    const restored = parseBackup(JSON.parse(JSON.stringify(state)));
    expect(restored.listening).toHaveLength(1);
    expect(planDictation(restored, 5, 2000).review).toBeUndefined();
    const turn = planDictation(restored, 5, 1000 + 180_000);
    expect(turn).toMatchObject({ review: true, exercise: { en: [item.en] } });
  });

  it('los respaldos anteriores no traen la lista y las entradas rotas se descartan', () => {
    const { listening: _omitted, ...old } = initialState();
    expect(parseBackup(old).listening).toEqual([]);
    expect(sanitize({ ...old, listening: [{ id: 'x' }] }).listening).toEqual([]);
  });

  it('volver a escuchar una frase no mueve el nivel', () => {
    expect(dictationLevel(history('right', 'right').map((entry) => ({ ...entry, review: true })))).toBe(1);
  });
});

describe('ejemplos de uso', () => {
  it('respeta el sentido de la tarjeta', () => {
    expect(exampleFor(find('meet'))?.es).toMatch(/conoc/i);
    expect(exampleFor({ en: 'bill', es: 'dinosaurio' })).toBeUndefined();
  });

  it('cubre buena parte del vocabulario', () => {
    expect(WORDS.filter((word) => exampleFor(word)).length).toBeGreaterThan(150);
  });
});

describe('palabras cruzadas dentro de una oración', () => {
  const pairs = confusedPairs(correct('Can you borrow me your pen?', ['Can you lend me your pen?'], 'en').issues);

  it('las detecta y adelanta solo las tarjetas que ya existen', () => {
    expect(pairs.map(([used, wanted]) => [used.en, wanted.en])).toEqual([['borrow', 'lend']]);
    const card = { ease: 2.5, interval: 3, reps: 2, due: 1_000_000 };
    const id = `${find('lend').id}:es-en`;
    expect(bringForward({ [id]: card }, pairs, 5)).toEqual({ [id]: { ...card, due: 5 } });
  });

  it('no inventa cruces si el error es otro', () => {
    expect(confusedPairs(correct('She go home', ['She goes home'], 'en').issues)).toEqual([]);
  });
});

describe('plazos según tu memoria', () => {
  const tests = (right: number, wrong: number) => [...Array(right).fill('right'), ...Array(wrong).fill('wrong')]
    .map((outcome: 'right' | 'wrong') => ({ recall: true as const, outcome }));
  const DAY = 86_400_000;
  const card: WordCard = { ease: 2.5, interval: 10, reps: 3, due: 0 };

  it('no toca nada con pocos datos ni en la franja buscada', () => {
    expect(recallPace(tests(0, ENOUGH_RECALLS - 1)).pace).toBe(1);
    expect(recallPace(tests(17, 3)).pace).toBe(1);
  });

  it('acorta si olvidás y alarga si recordás casi todo', () => {
    expect(recallPace(tests(10, 10)).pace).toBe(0.7);
    expect(recallPace(tests(20, 0)).pace).toBe(1.3);
    expect(reviewWord(card, 'right', 0, 0.7).interval).toBeLessThan(reviewWord(card, 'right', 0).interval);
    expect(reviewWord(card, 'right', 0, 1.3).interval).toBeGreaterThan(reviewWord(card, 'right', 0).interval);
  });

  it('un acierto siempre aleja el próximo repaso', () => {
    for (let interval = 1; interval < 200; interval++) {
      expect(reviewWord({ ...card, ease: 1.3, interval }, 'right', 0, 0.7).interval).toBeGreaterThan(interval);
    }
    // Desde el segundo acierto el plazo lo marca FSRS; solo se exige que avance.
    expect(reviewWord({ ...card, reps: 1, interval: 1 }, 'right', 0, 0.7).interval).toBeGreaterThan(1);
  });

  it('solo marca como prueba de memoria lo que volvió al vencer tras un día', () => {
    const attempt = (id: string, at: number): Attempt => ({ ...history('right')[0], id, at, channel: 'word', topicId: 'v-pairs1' });
    const key = `${find('lend').id}:es-en`;
    let state = initialState();
    for (const [id, at] of [['new', 0], ['early', 1000], ['due', 2 * DAY]] as const) state = { ...state, ...recordWord(state, key, attempt(id, at)) };
    expect(state.attempts.map((entry) => entry.recall)).toEqual([true, undefined, undefined]);
    expect(parseBackup(JSON.parse(JSON.stringify(state))).attempts).toHaveLength(3);
  });

  it('con memoria perfecta o nula el reparto cambia como se espera en una carga larga', () => {
    const reviews = (pace: number) => {
      let current: WordCard = reviewWord(undefined, 'right', 0);
      let count = 1;
      while (current.due < 365 * DAY) { current = reviewWord(current, 'right', current.due, pace); count++; }
      return count;
    };
    expect(reviews(1.3)).toBeLessThanOrEqual(reviews(1));
    expect(reviews(0.7)).toBeGreaterThan(reviews(1));
  });
});
