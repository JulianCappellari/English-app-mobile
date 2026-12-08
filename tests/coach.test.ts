import { describe, expect, it } from 'vitest';
import { TOPICS } from '../src/content/topics';
import { curatedFor, findFreshExercise, fromPattern, promptKey, TOPIC_IDS } from '../src/domain/bank';
import { difficultyOf, levelFor, mixedDirection, nextSteps, pickByLevel, planTopic, PREREQUISITES, weakBase, type Level, type Signals } from '../src/domain/coach';
import { hasNegation } from '../src/domain/correct';
import { addFindings, emptyLab, vocabKey } from '../src/domain/lab/model';
import { enumerate, seeded } from '../src/domain/rng';
import { chooseTopic, type Retry, type Skill } from '../src/domain/scheduler';
import type { Direction } from '../src/domain/types';
import { WORDS } from '../src/content/words';
import { creditWord } from '../src/services/lab';
import { planPractice, type PlannedTurn } from '../src/services/practice-plan';
import { recordTranslation } from '../src/services/progress';
import { initialState, parseBackup, type State } from '../src/services/storage';
import { studyAdvice } from '../src/services/study-advice';

const NOW = new Date(2026, 11, 7, 10).getTime();
const skill = (share: number, seen = 10): Skill => ({ hits: share * seen, misses: (1 - share) * seen, seen, lastAt: NOW });

describe('mapa de temas', () => {
  it('solo usa temas que existen y no tiene ciclos', () => {
    const ids = new Set(TOPICS.map((topic) => topic.id));
    for (const [topic, bases] of Object.entries(PREREQUISITES)) for (const id of [topic, ...bases]) expect(ids.has(id), id).toBe(true);
    const walk = (id: string, path: string[]) => {
      expect(path, path.join(' → ')).not.toContain(id);
      for (const base of PREREQUISITES[id] ?? []) walk(base, [...path, id]);
    };
    Object.keys(PREREQUISITES).forEach((id) => walk(id, []));
  });

  it('vuelve a la base floja más profunda y no supone nada sin datos', () => {
    expect(weakBase('g9a', {}, NOW)).toBeUndefined();
    expect(weakBase('g9a', { u1: skill(0.1, 2) }, NOW)).toBeUndefined();
    expect(weakBase('g9a', { u8: skill(0.2) }, NOW)).toBe('u8');
    expect(weakBase('g9a', { u8: skill(0.2), u1: skill(0.2) }, NOW)).toBe('u1');
    expect(weakBase('g9a', { u8: skill(0.2), u1: skill(0.2) }, NOW, new Set(['u8']))).toBe('u8');
  });
});

describe('elección de tema', () => {
  const recent = TOPIC_IDS.slice(0, 4);

  it('no repite un tema reciente y es reproducible', () => {
    for (let seed = 0; seed < 500; seed++) {
      const choice = planTopic(TOPIC_IDS, {}, recent, NOW, seeded(seed));
      expect(recent).not.toContain(choice.topic);
      expect(planTopic(TOPIC_IDS, {}, recent, NOW, seeded(seed))).toEqual(choice);
    }
  });

  it('con un solo tema posible lo devuelve aunque sea reciente', () => {
    expect(planTopic(['u1'], {}, ['u1'], NOW, seeded(1)).topic).toBe('u1');
  });

  it('practica la base cuando lo que toca se apoya en algo flojo', () => {
    const choices = Array.from({ length: 200 }, (_, seed) => planTopic(['g9b', 'u4'], { u4: skill(0.2) }, [], NOW, seeded(seed)));
    expect(choices).toContainEqual({ topic: 'u4', baseOf: 'g9b' });
    expect(choices.every((choice) => choice.topic === 'u4')).toBe(true);
    // Recién practicada, la base espera su turno.
    expect(planTopic(['g9b', 'u4'], { u4: skill(0.2) }, ['u4'], NOW, seeded(1))).toEqual({ topic: 'g9b' });
  });

  it('simulación: alterna más que la elección anterior', () => {
    const run = (choose: (history: string[], rng: () => number) => string) => {
      const rng = seeded(7);
      const history: string[] = [];
      let repeats = 0;
      for (let turn = 0; turn < 3000; turn++) {
        const topic = choose(history, rng);
        if (history.slice(0, 4).includes(topic)) repeats++;
        history.unshift(topic);
      }
      return repeats;
    };
    const topics = TOPIC_IDS.slice(0, 20);
    const skills = Object.fromEntries(topics.map((id, i) => [id, skill(i < 3 ? 0.1 : 0.9)]));
    const before = run((history, rng) => chooseTopic(topics, skills, history[0], NOW, rng));
    const after = run((history, rng) => planTopic(topics, skills, history.slice(0, 4), NOW, rng).topic);
    console.log(`temas repetidos dentro de 4 turnos, de 3000: antes ${before}, ahora ${after}`);
    expect(before).toBeGreaterThan(300);
    expect(after).toBe(0);
  });
});

describe('dificultad adaptativa', () => {
  it('no ajusta sin datos ni en la banda media', () => {
    expect(levelFor(undefined, NOW)).toBe('any');
    expect(levelFor(skill(1, 4), NOW)).toBe('any');
    expect(levelFor(skill(0.7), NOW)).toBe('any');
    expect(levelFor(skill(0.95, 20), NOW)).toBe('harder');
    expect(levelFor(skill(0.2), NOW)).toBe('easier');
  });

  it('mide como más difícil una oración con condicional compuesto', () => {
    expect(difficultyOf({ en: ['If I had known, I would not have gone.'] })).toBeGreaterThan(difficultyOf({ en: ['I like tea.'] }));
  });

  it('simulación sobre el banco real: más exigente cuando venís bien', () => {
    const mean = (level: Level) => {
      let total = 0;
      let count = 0;
      for (const topic of TOPIC_IDS) {
        const found = [0, 1, 2].flatMap((i) => findFreshExercise(topic, new Set(), 100 + i * 7919, { direction: 'es-en' }) ?? []);
        const chosen = pickByLevel(found, level);
        if (!chosen) continue;
        expect(found).toContain(chosen);
        total += difficultyOf(chosen);
        count++;
      }
      return total / count;
    };
    const [easier, any, harder] = [mean('easier'), mean('any'), mean('harder')];
    console.log(`dificultad media: más fácil ${easier.toFixed(1)}, sin ajuste ${any.toFixed(1)}, más difícil ${harder.toFixed(1)}`);
    expect(easier).toBeLessThan(any);
    expect(harder).toBeGreaterThan(any);
  });
});

describe('qué conviene ahora', () => {
  const none: Signals = { dueErrors: 0, dueDifficulties: 0, dueWords: 0, answered: 0 };

  it('no inventa recomendaciones para alguien que recién empieza', () => {
    expect(nextSteps(none)).toEqual([]);
  });

  it('solo propone lo que tiene algo detrás, ordenado y con motivo', () => {
    const steps = nextSteps({ ...none, dueErrors: 4, dueWords: 2, answered: 40, daysSinceTalk: 5 });
    expect(steps.map((step) => step.kind)).toEqual(['errors', 'words', 'conversation']);
    expect(steps.every((step) => step.reason.length > 0)).toBe(true);
    expect(nextSteps({ ...none, answered: 40, daysSinceTalk: 1 })).toEqual([]);
  });

  it('muchas palabras vencidas pesan más que un solo error', () => {
    expect(nextSteps({ ...none, dueErrors: 1, dueWords: 60 })[0].kind).toBe('words');
  });
});

describe('palabras y dificultades', () => {
  const word = { en: 'bargain', es: 'ganga' };
  const lab = addFindings(emptyLab(), [{
    key: vocabKey(word.en), category: 'vocabulary', type: 'vocabulary', title: word.en, meaning: word.es,
    occurrence: { kind: 'error', fragment: 'x', correction: word.en, origin: 'ex:word:1', sentence: word.es, confidence: 'high' },
  }], 'a', NOW);

  it('acertar la palabra más tarde avanza la dificultad, una sola vez', () => {
    const later = NOW + 3_600_000;
    const next = creditWord(lab, word, 'bargain', 'b', later);
    expect(next.items[0].reviews).toHaveLength(1);
    expect(next.items[0].srs.due).toBeGreaterThan(later);
    expect(creditWord(next, word, 'bargain', 'c', later + 1000)).toBe(next);
  });

  it('no toca nada si la palabra no estaba anotada', () => {
    expect(creditWord(lab, { en: 'house', es: 'casa' }, 'house', 'd', NOW)).toBe(lab);
    expect(creditWord(lab, { en: 'bargain', es: 'negociar' }, 'bargain', 'd', NOW + 3_600_000)).toBe(lab);
    expect(creditWord(lab, word, 'good deal', 'd', NOW + 3_600_000)).toBe(lab);
  });

  it('usa el mismo contexto de memoria que el recuerdo de la palabra en el laboratorio', () => {
    const later = NOW + 3_600_000;
    const next = creditWord(lab, word, 'bargain', 'b', later);
    expect(next.items[0].reviews[0]).toMatchObject({ context: 'recall', activity: 'recall' });
    expect(next.items[0].srs.wins[0].context).toBe('recall');
  });
});

describe('plan integrado de práctica', () => {
  const practice = { mode: 'mix' } as const;

  it('equilibra el sentido de práctica sin datos del otro sentido en dificultad', () => {
    expect(mixedDirection(['en-es', 'en-es', 'es-en'], seeded(12))).toBe('es-en');
    const state = { ...initialState(), direction: 'es-en' as const, skills: { u1: skill(1, 50) }, directionSkills: { 'u1:en-es': skill(1, 50) } };
    const session = { mode: 'topic', topicId: 'u1' } as const;
    const first = planPractice(state, session, NOW, 41);
    expect(first).toMatchObject({ direction: 'es-en', exercise: { topicId: 'u1' }, purpose: 'new' });
    expect(first?.why).toBeUndefined();
    expect(first).toEqual(planPractice(state, session, NOW, 41));
  });

  it('no repite o cambia de tema si queda una frase nueva que sólo la búsqueda exacta encuentra', () => {
    const topicId = 'g10b';
    const all = [...enumerate((rng) => fromPattern(topicId, 0, rng)), ...curatedFor(topicId)];
    const wanted = all.find((entry) => entry.en[0] === 'Put it on, please.')!;
    const seen = [...new Set(all.filter((entry) => entry.id !== wanted.id).map((entry) => promptKey(entry, 'en-es')))];
    const state = { ...initialState(), seen };
    expect(planPractice(state, { mode: 'topic', topicId }, NOW, 1)).toMatchObject({ purpose: 'new', exercise: { id: wanted.id } });
    expect(planPractice({ ...state, seen: [...seen, promptKey(wanted, 'en-es')] }, { mode: 'topic', topicId }, NOW, 1))
      .toMatchObject({ purpose: 'repeat', exercise: { topicId } });
  });

  it('cumple el sentido y vuelve sobre la misma estructura aunque ya se conozcan sus ejemplos', () => {
    const target = { topicId: 'g10b', patternId: 'g10b.0', after: 0, direction: 'es-en' } satisfies Retry;
    const seen = [...enumerate((rng) => fromPattern('g10b', 0, rng))].map((entry) => promptKey(entry, 'es-en'));
    const state = { ...initialState(), seen, retries: [target] };
    expect(planPractice(state, practice, NOW, 1)?.purpose).toBe('new');
    const turn = planPractice({ ...state, direction: 'mixed' }, practice, NOW, 1);
    expect(turn).toMatchObject({ target, purpose: 'review', direction: 'es-en', exercise: { patternId: target.patternId } });
    expect(planPractice(state, { mode: 'review', direction: 'en-es' }, NOW, 1)).toBeNull();
    expect(planPractice(state, { mode: 'review', direction: 'en-es', target }, NOW, 1)).toBeNull();
    expect(planPractice(state, { mode: 'review' }, NOW, 1, turn!)).toBeNull();
  });

  it('ignora una réplica inexistente y mantiene el tipo de ejercicio durante el repaso de textos', () => {
    const missing = { topicId: 's-restaurant', patternId: 's-restaurant.curated', after: 0, line: 'missing' } satisfies Retry;
    const text = { topicId: 'g10b', patternId: 'g10b.text', after: 0 } satisfies Retry;
    const state = { ...initialState(), retries: [missing, text] };
    expect(planPractice(state, { mode: 'review', target: missing }, NOW, 1)).toMatchObject({
      target: text, exercise: { topicId: text.topicId, kind: 'text' },
    });
  });

  it('intercala dificultades vencidas compatibles y nunca encadena dos de ellas', () => {
    const lab = addFindings(emptyLab(), [{
      key: 'understand:negation', title: 'Entender la negación', category: 'meaning', type: 'grammar', nature: 'confirmed',
      occurrence: { kind: 'error', fragment: 'Voy', correction: 'No voy', origin: 'ex:abc', sentence: 'I am not going.', confidence: 'medium' },
    }], 'negative', NOW - 3_600_000);
    const state = { ...initialState(), lab };
    const turns = Array.from({ length: 80 }, (_, seed) => planPractice(state, practice, NOW, seed)!);
    const targeted = turns.filter((turn) => turn.purpose === 'difficulty');
    expect(targeted.length).toBeGreaterThan(5);
    expect(targeted.every((turn) => turn.direction === 'en-es' && hasNegation(turn.exercise.en[0], 'en'))).toBe(true);
    const last = targeted[0];
    expect(Array.from({ length: 80 }, (_, seed) => planPractice(state, practice, NOW, seed, last)?.purpose))
      .not.toContain('difficulty');
    const reverse = { ...state, direction: 'es-en' as const };
    expect(Array.from({ length: 80 }, (_, seed) => planPractice(reverse, practice, NOW, seed)?.purpose))
      .not.toContain('difficulty');
  });

  it('simulación con el banco real: controla repetición, cobertura y desequilibrio', () => {
    let state: State = { ...initialState(), direction: 'mixed' };
    let previous: PlannedTurn | undefined;
    const recentTopics: string[] = [];
    const ways: Direction[] = [];
    const milliseconds: number[] = [];
    for (let index = 0; index < 300; index++) {
      const start = performance.now();
      const turn = planPractice(state, practice, NOW + index, index + 541, previous)!;
      milliseconds.push(performance.now() - start);
      const { exercise, direction } = turn;
      expect(turn.purpose).toBe('new');
      expect(recentTopics.slice(-4)).not.toContain(exercise.topicId);
      expect(state.seen).not.toContain(promptKey(exercise, direction));
      recentTopics.push(exercise.topicId);
      ways.push(direction);
      const answer = (direction === 'en-es' ? exercise.es : exercise.en)[0];
      state = { ...state, ...recordTranslation(state, { exercise, answer, best: answer, attempt: {
        id: `t-${index}`, at: NOW + index, topicId: exercise.topicId, direction, channel: 'keyboard',
        outcome: 'right', guided: false, review: false,
      } }) };
      previous = turn;
    }
    const production = ways.filter((way) => way === 'es-en').length;
    const coverage = new Set(recentTopics).size;
    expect(production).toBeGreaterThanOrEqual(140);
    expect(production).toBeLessThanOrEqual(160);
    expect(coverage).toBeGreaterThan(60);
    const latency = milliseconds.sort((a, b) => a - b);
    console.log(`300 turnos: ${coverage} temas, ${production} ES→EN, p50 ${latency[150].toFixed(2)} ms, p95 ${latency[285].toFixed(2)} ms`);
    expect(parseBackup(JSON.parse(JSON.stringify(state))).seen).toHaveLength(300);
  });
});

describe('recomendación ejecutable', () => {
  it('abre el sentido con tarjetas reales vencidas y propone repasar sólo errores válidos', () => {
    const [word] = WORDS;
    const ready = { ease: 2.5, interval: 0, reps: 0, due: NOW - 1 };
    const state = { ...initialState(), direction: 'es-en' as const, words: { [`${word.id}:en-es`]: ready, fake: ready },
      retries: [{ topicId: 'g10b', patternId: 'g10b.99', after: 0 }, { topicId: 'u1', patternId: 'u1.0', after: 0, direction: 'en-es' as const }],
    };
    expect(studyAdvice(state, NOW)).toMatchObject({ step: { kind: 'words', reason: '1 palabra pendiente de repaso.' }, wordDirection: 'en-es', dueErrors: 1 });
    expect(studyAdvice({ ...state, direction: 'en-es' }, NOW).step?.kind).toBe('errors');
  });

  it('distingue conversación de frases de una situación y acepta historiales sin el dato', () => {
    const exercise = curatedFor('s-restaurant')[0];
    const base = { ...initialState(), answered: 10 };
    const attempt = { id: 'reply', at: NOW, topicId: exercise.topicId, direction: 'es-en' as const, channel: 'keyboard' as const, outcome: 'right' as const, review: false, guided: false };
    const record = (line?: string) => parseBackup({ ...base, ...recordTranslation(base, { attempt, exercise: { ...exercise, line }, answer: exercise.en[0], best: exercise.en[0] }) });
    expect(studyAdvice(record(), NOW).step?.kind).toBe('conversation');
    expect(record(exercise.id).attempts[0].conversation).toBe(true);
    expect(studyAdvice(record(exercise.id), NOW).step).toBeUndefined();
    expect(parseBackup({ ...base, attempts: [attempt] }).attempts[0]).toEqual(attempt);
  });
});
