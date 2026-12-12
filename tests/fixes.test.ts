import { afterEach, describe, expect, it, vi } from 'vitest';
import { CONTRASTS } from '../src/content/contrasts';
import { WORDS } from '../src/content/words';
import { contrastSession } from '../src/domain/contrast';
import { classify } from '../src/domain/errors';
import { examPlan } from '../src/domain/exam-plan';
import { retrievability } from '../src/domain/fsrs';
import { errorTrends, logAnswer } from '../src/domain/history';
import { seeded } from '../src/domain/rng';
import { clozeFrom, workshopTasks } from '../src/domain/workshop';
import { personalContrasts, rememberPair } from '../src/domain/personal-contrasts';
import { spread } from '../src/domain/load';
import { closestToTarget, predictSuccess } from '../src/domain/coach';
import { reviewWord } from '../src/domain/scheduler';
import { correct } from '../src/domain/correct';
import { addFindings, emptyLab, type Finding } from '../src/domain/lab/model';
import { englishVariants } from '../src/domain/variants';
import { acceptWord, recordWord, recordWorkshop } from '../src/services/progress';
import { initialState, load, parseBackup, RESCUE_KEY, sanitize, STORAGE_KEY, type State } from '../src/services/storage';
import { backStack } from '../src/ui/back';

const verdict = (answer: string, reference: string, lang: 'en' | 'es' = 'en') => correct(answer, [reference], lang).verdict;

describe('corrector', () => {
  it('no aconseja sobre una construcción que la referencia también usa', () => {
    for (const text of ["I don't know if he will come", 'I will do what I can to help', 'I am good in the morning']) {
      expect(correct(text, [text], 'en').advice).toEqual([]);
    }
    expect(correct('If it will rain, I stay', ['If it rains, I will stay'], 'en').advice.join()).toContain('if / unless');
  });

  it('marca como error invertir quién hace qué, sin castigar coordinaciones', () => {
    expect(verdict('The man bit the dog', 'The dog bit the man')).toBe('wrong');
    expect(verdict('El perro mordió al hombre', 'El hombre mordió al perro', 'es')).toBe('wrong');
    expect(verdict('Ann and Tom are here', 'Tom and Ann are here')).toBe('close');
    expect(verdict('I go often there', 'I often go there')).toBe('close');
  });

  it('acepta variantes válidas', () => {
    expect(verdict('I have got two sisters', 'I have two sisters')).toBe('perfect');
    expect(verdict("She's got a dog", 'She has a dog')).toBe('perfect');
    expect(verdict('I hoover on Sundays', 'I vacuum on Sundays')).toBe('perfect');
    expect(verdict('I live in a flat', 'I live in an apartment')).toBe('perfect');
    expect(verdict('I am going to see him tomorrow', 'Tomorrow I am going to see him')).toBe('perfect');
    expect(verdict('I live in a apartment', 'I live in an apartment')).not.toBe('perfect');
  });

  it('iguala infinitivo y -ing sólo donde significan lo mismo', () => {
    expect(englishVariants('', ['He started running.'])).toContain('He started to run.');
    expect(englishVariants('', ['It began to rain.'])).toContain('It began raining.');
    expect(englishVariants('', ['He stopped to smoke.'])).toEqual(['He stopped to smoke.']);
    expect(englishVariants('', ['She started to bring it.'])).toContain('She started bringing it.');
  });
});

describe('datos guardados', () => {
  afterEach(() => vi.unstubAllGlobals());

  const fakeStorage = (initial: string) => {
    const data = new Map([[STORAGE_KEY, initial]]);
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => void data.set(key, value),
    });
    return data;
  };

  it('conserva una copia de lo que no puede leer entero', () => {
    for (const bad of ['{roto', JSON.stringify({ ...initialState(), version: 2, answered: 900 })]) {
      const data = fakeStorage(bad);
      load();
      expect(data.get(RESCUE_KEY)).toBe(bad);
      vi.unstubAllGlobals();
    }
    const data = fakeStorage(JSON.stringify(initialState()));
    load();
    expect(data.has(RESCUE_KEY)).toBe(false);
  });

  it('no pierde una dificultad con un texto demasiado largo', () => {
    const long = 'palabra '.repeat(300);
    const finding: Finding = { key: 'v:' + long, category: 'vocabulary', type: 'vocabulary', title: long,
      occurrence: { kind: 'consulted', fragment: long, correction: long, origin: long, sentence: long, confidence: 'high' } };
    const lab = addFindings(emptyLab(), [finding], 'a', 1);
    expect(sanitize({ ...initialState(), lab }).lab.items).toHaveLength(1);
    expect(addFindings(lab, [finding], 'b', 2).items).toHaveLength(1);
  });

  it('«mi respuesta vale» deshace la nota y queda guardada', () => {
    const word = WORDS[0];
    const card = `${word.id}:es-en`;
    const missed: Finding[] = [{ key: 'v:test', category: 'vocabulary', type: 'vocabulary', title: 'test',
      occurrence: { kind: 'error', fragment: 'x', correction: 'test', origin: 'ex:word', sentence: 'prueba', confidence: 'high' } }];
    let state: State = initialState();
    state = { ...state, lab: addFindings(state.lab, missed, 'w1', 10), ...recordWord(state, card,
      { id: 'w1', at: 10, topicId: word.topicId, direction: 'es-en', channel: 'word', outcome: 'wrong', guided: false, review: false }) };
    state = { ...state, ...acceptWord(state, card, 'w1', 'mine', undefined, missed) };
    expect(state.words[card]).toBeUndefined();
    expect(state.lab.items).toHaveLength(0);
    expect(state.attempts[0].outcome).toBe('unscored');
    const reloaded = sanitize(JSON.parse(JSON.stringify(state)));
    expect(reloaded.accepted[card]).toEqual(['mine']);
    expect(reloaded.attempts).toHaveLength(1);
  });
});

describe('botón atrás', () => {
  function setup() {
    const tasks: (() => void)[] = [];
    let depth = 0;
    let pending: number | null = null;
    const stack = backStack({
      pushState: () => { depth++; },
      go: (steps?: number) => { pending = depth + (steps ?? 0); },
    }, (task) => void tasks.push(task));
    const flush = () => {
      while (tasks.length || pending !== null) {
        tasks.splice(0).forEach((task) => task());
        if (pending !== null) {
          depth = pending;
          pending = null;
          stack.popped({ layer: depth });
        }
      }
    };
    const back = () => { depth--; stack.popped({ layer: depth }); flush(); };
    return { stack, flush, back, depth: () => depth };
  }

  it('cierra de a una capa y sigue al historial', () => {
    const { stack, flush, back, depth } = setup();
    const closed: string[] = [];
    stack.open(() => { closed.push('pestaña'); });
    const release = stack.open(() => { closed.push('detalle'); });
    flush();
    expect(depth()).toBe(2);
    back();
    release();
    flush();
    expect(closed).toEqual(['detalle']);
    expect(depth()).toBe(1);
  });

  it('cerrar desde la pantalla retira la entrada, y abrir otra en el mismo paso no la mueve', () => {
    const { stack, flush, depth } = setup();
    const release = stack.open(() => {});
    flush();
    release();
    const next = stack.open(() => {});
    flush();
    expect(depth()).toBe(1);
    next();
    flush();
    expect(depth()).toBe(0);
  });

  it('una capa puede negarse a cerrar', () => {
    const { stack, flush, back, depth } = setup();
    let asked = 0;
    stack.open(() => ++asked > 1);
    flush();
    back();
    expect(depth()).toBe(1);
    back();
    expect(asked).toBe(2);
    expect(depth()).toBe(0);
  });
});

describe('clasificación e historial', () => {
  const kinds = (answer: string, reference: string) => classify(correct(answer, [reference], 'en'), 'en');

  it('etiqueta los errores típicos y no inventa cuando nada coincide', () => {
    expect(kinds('I live on the city centre', 'I live in the city centre')).toEqual(['preposition']);
    expect(kinds('She live near my house', 'She lives near my house')).toContain('agreement');
    expect(kinds('I want a water now please', 'I want the water now please')).toEqual(['article']);
    expect(kinds('I always go to work', 'I go to work always')).toEqual(['order']);
    expect(kinds('banana banana banana', 'I have a reservation')).toEqual(['other']);
    expect(kinds('I live here', 'I live here')).toEqual([]);
  });

  it('suma por día, corrige al aceptar una respuesta y sobrevive al respaldo', () => {
    let days = logAnswer({}, 0, 'wrong', ['tense']);
    days = logAnswer(logAnswer(days, 0, 'wrong', [], -1), 0, 'unscored');
    expect(Object.values(days)[0]).toMatchObject({ answered: 1, wrong: 0, errors: { tense: 1 } });
    const state = { ...initialState(), days, structures: { passive: { hits: 1, misses: 0, seen: 1, lastAt: 1 } }, exam: { date: '2027-01-10', minutes: 20 } };
    expect(parseBackup(JSON.parse(JSON.stringify(state)))).toMatchObject({ days, structures: state.structures, exam: state.exam });
    const old: Record<string, unknown> = { ...initialState() };
    for (const key of ['days', 'structures', 'contrasts', 'exam']) delete old[key];
    expect(parseBackup(old)).toMatchObject({ days: {}, exam: null });
  });

  it('compara los errores de dos quincenas', () => {
    const now = Date.UTC(2027, 0, 30, 15);
    let days = {};
    for (let i = 0; i < 10; i++) days = logAnswer(logAnswer(days, now, 'wrong', i < 2 ? ['article'] : []), now - 20 * 86_400_000, 'wrong', ['article']);
    const report = errorTrends(days, now);
    expect(report.trends[0]).toMatchObject({ kind: 'article', count: 2, now: 20, before: 100 });
    expect(report.comparable).toBe(true);
  });
});

describe('FSRS y plan', () => {
  it('estira el plazo al acertar y lo corta al fallar, también en tarjetas anteriores', () => {
    const day = 86_400_000;
    let card = reviewWord(undefined, 'right', 0);
    expect(card.interval).toBe(1);
    const gaps = [];
    for (let i = 0; i < 4; i++) {
      card = reviewWord(card, 'right', card.due);
      gaps.push(card.interval);
    }
    expect(gaps).toEqual([...gaps].sort((a, b) => a - b));
    const failed = reviewWord(card, 'wrong', card.due);
    expect(failed).toMatchObject({ interval: 0, reps: 0, lapses: 1 });
    expect(failed.stability!).toBeLessThan(card.stability!);
    expect(reviewWord({ ease: 2.5, interval: 30, reps: 4, due: 30 * day }, 'right', 30 * day).interval).toBeGreaterThan(30);
    expect(retrievability(10, 10)).toBeCloseTo(0.9);
  });

  it('reparte los minutos sin pasarse y deja lugar para frases', () => {
    const plan = examPlan({ date: '2027-01-20', minutes: 20 }, { errors: 50, difficulties: 50, words: 200 }, 30, Date.UTC(2027, 0, 1, 15));
    expect(plan.left).toBe(19);
    expect(plan.blocks.map((block) => block.kind)).toEqual(['errors', 'difficulties', 'words', 'sentences']);
    expect(plan.blocks.reduce((sum, block) => sum + block.minutes, 0)).toBeLessThanOrEqual(22);
    expect(plan.topicsPerDay).toBe(3);
  });

  it('cada contraste tiene una sola respuesta y la tanda alterna dos pares', () => {
    for (const { items } of CONTRASTS) {
      expect(new Set(items.map((item) => item.answer)).size).toBe(2);
      for (const item of items) expect(item.text.match(/___/g)).toHaveLength(1);
    }
    const turns = contrastSession({}, 0, seeded(1));
    expect(turns).toHaveLength(10);
    expect(turns.every((turn, i) => i === 0 || turn.contrast.id !== turns[i - 1].contrast.id)).toBe(true);
  });
});

describe('taller, carga, dificultad y contrastes propios', () => {
  const mistake = { id: 'm1', at: 1, prompt: 'Depende del clima.', answer: 'It depends of the weather', best: 'It depends on the weather.', direction: 'es-en' as const };

  it('deja el hueco donde fallaste y después pide corregir la frase', () => {
    expect(clozeFrom(mistake.answer, mistake.best)).toEqual({ before: 'It depends ', word: 'on', after: ' the weather.' });
    expect(workshopTasks([mistake], {}, 0)[0].kind).toBe('cloze');
    let state: State = { ...initialState(), mistakes: [{ ...mistake, topicId: 'u1' }] };
    state = { ...state, ...recordWorkshop(state, 'm1', true, 0) };
    expect(workshopTasks(state.mistakes, state.workshop, 0)).toEqual([]);
    expect(workshopTasks(state.mistakes, state.workshop, 3 * 86_400_000)[0].kind).toBe('fix');
    state = { ...state, ...recordWorkshop(state, 'm1', true, 3 * 86_400_000) };
    expect(workshopTasks(state.mistakes, state.workshop, 30 * 86_400_000)).toEqual([]);
    expect(parseBackup(JSON.parse(JSON.stringify({ ...state, mistakes: [] }))).workshop).toEqual(state.workshop);
  });

  it('reparte los repasos acumulados', () => {
    expect(spread(61, 0, 15)).toEqual({ today: 15, days: 5 });
    expect(spread(61, 15, 15).today).toBe(0);
    expect(spread(3, 0, 15)).toEqual({ today: 3, days: 1 });
  });

  it('elige la frase más cercana al acierto buscado', () => {
    const short = { en: ['I live here.'] };
    const long = { en: ['If I had known that you were not coming, I would have stayed at home because it was late.'] };
    const strong = { hits: 20, misses: 0, seen: 20, lastAt: 0 };
    const weak = { hits: 1, misses: 6, seen: 7, lastAt: 0 };
    expect(closestToTarget([short, long], (item) => predictSuccess([strong], item, 0))).toBe(long);
    expect(closestToTarget([long, short], (item) => predictSuccess([weak], item, 0))).toBe(short);
  });

  it('arma un contraste con las palabras que cruzaste', () => {
    const borrow = WORDS.find((word) => word.en === 'borrow')!, lend = WORDS.find((word) => word.en === 'lend')!;
    const pairs = rememberPair(rememberPair([], borrow.id, lend.id), lend.id, borrow.id);
    expect(pairs).toHaveLength(1);
    const [mine] = personalContrasts(pairs, WORDS);
    expect(mine.options).toEqual(['lend', 'borrow']);
    for (const item of mine.items) expect(item.text.match(/___/g)).toHaveLength(1);
    expect(contrastSession({}, 0, seeded(2), 10, [mine]).some((turn) => turn.contrast.id === mine.id)).toBe(true);
  });
});
