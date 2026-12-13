import { describe, expect, it } from 'vitest';
import { CONCEPTS } from '../src/content/lab-concepts';
import { BRANCHES } from '../src/content/situation-branches';
import { SITUATIONS } from '../src/content/situations';
import { PASSAGES } from '../src/content/reading';
import { chooseBranch } from '../src/domain/branches';
import { calibration } from '../src/domain/calibration';
import { addConfusions, MAX_CONFUSIONS, topConfusions } from '../src/domain/confusions';
import { correct } from '../src/domain/correct';
import { halfAnswer, reflection } from '../src/domain/hints';
import { learnerSnapshot } from '../src/domain/learner';
import { buildLesson, lessonMinutes, pickFocus, secondsPerItem } from '../src/domain/lesson';
import { checkProduction } from '../src/domain/production';
import { reportText, weeklyReport } from '../src/domain/report';
import { retryKey, updateSkill } from '../src/domain/scheduler';
import { checkWriting } from '../src/domain/writing';
import { WRITING_TASKS } from '../src/content/writing-tasks';
import { backupDue } from '../src/services/backup';
import { initialState, parseBackup, type State } from '../src/services/storage';

const NOW = Date.UTC(2026, 11, 13, 12);
const DAY = 86_400_000;

describe('datos nuevos', () => {
  it('un respaldo anterior sin los campos nuevos se importa', () => {
    const old = { ...initialState(), answered: 40 } as unknown as Record<string, unknown>;
    for (const key of ['confusions', 'onboarded', 'placement', 'backup', 'lesson', 'speech', 'flagged']) delete old[key];
    const state = parseBackup(old);
    expect(state.onboarded).toBe(true);
    expect(state.lesson).toBeNull();
    expect(parseBackup({ ...old, answered: 0 }).onboarded).toBe(false);
  });

  it('un estado con los campos nuevos da la vuelta completa', () => {
    const state: State = {
      ...initialState(), onboarded: true, speech: true, flagged: ['abc123'], placement: { theta: 0.4, se: 0.5, at: NOW },
      backup: { at: NOW, answered: 3 }, confusions: { 'in>on': { n: 2, at: NOW } },
      lesson: { day: '2026-12-13', done: 1, items: [{ kind: 'concept', ref: 'passive', why: 'x' }] },
    };
    expect(parseBackup(JSON.parse(JSON.stringify(state)))).toEqual(state);
    expect(() => parseBackup({ ...state, lesson: { day: 'ayer', done: 0, items: [] } })).toThrow();
  });

  it('las confusiones suman, pierden peso y tienen tope', () => {
    let map = addConfusions({}, [['in', 'on'], ['in', 'on']], NOW);
    expect(topConfusions(map, NOW)).toEqual([{ got: 'in', expected: 'on', value: 2 }]);
    expect(topConfusions(map, NOW + 52 * 7 * DAY)).toEqual([]);
    map = addConfusions(map, Array.from({ length: 400 }, (_, i) => ['w' + i, 'z'] as [string, string]), NOW);
    expect(Object.keys(map)).toHaveLength(MAX_CONFUSIONS);
    expect(map['in>on']).toBeDefined();
  });

  it('con ayuda pesa la mitad', () => {
    expect(updateSkill(undefined, 'right', NOW, 0.5).hits).toBe(0.5);
    expect(updateSkill(undefined, 'right', NOW).hits).toBe(1);
  });
});

describe('pistas y foco', () => {
  it('la primera pista es para pensar y la última no muestra la palabra', () => {
    const correction = correct('She go to school', ['She goes to school'], 'en');
    expect(reflection(correction, 'en').length).toBeGreaterThan(10);
    expect(halfAnswer(correction).join()).toContain('g…');
    expect(halfAnswer(correction).join()).not.toContain('goes');
  });

  it('elige la estructura más floja', () => {
    const state = { structures: { passive: { hits: 0, misses: 4, seen: 4, lastAt: NOW } } };
    expect(pickFocus(state, NOW, 1).concept.id).toBe('passive');
  });
});

describe('clase de hoy', () => {
  const busy = (): State => {
    const state = initialState();
    state.retries = Array.from({ length: 10 }, (_, i) => ({ topicId: 'u1', patternId: `u1.${i}`, after: 0, dueAt: NOW - DAY }));
    state.words = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`v-food:w${i}:es-en`, { ease: 2.5, interval: 1, reps: 1, due: NOW - DAY }]));
    return state;
  };

  it('es determinista y siempre tiene regla, práctica del foco, producción y escucha', () => {
    for (const state of [initialState(), busy()]) for (const seed of [1, 2, 3]) {
      const items = buildLesson(state, NOW, seed);
      expect(buildLesson(state, NOW, seed)).toEqual(items);
      const focus = items.find((item) => item.kind === 'concept')!.ref;
      expect(items.filter((item) => item.ref === focus).length).toBeGreaterThanOrEqual(3);
      expect(items.some((item) => item.kind === 'production')).toBe(true);
      expect(items.filter((item) => item.kind === 'listen')).toHaveLength(2);
    }
  });

  it('respeta el presupuesto de tiempo y empieza por lo vencido', () => {
    const state = busy();
    const items = buildLesson(state, NOW, 1);
    const seconds = secondsPerItem(state.attempts);
    const total = items.reduce((sum, item) => sum + seconds[item.kind], 0);
    expect(total).toBeLessThanOrEqual(lessonMinutes(state) * 60 + 2 * seconds.sentence);
    expect(items[0].kind).toBe('review');
    expect(items[0].ref).toBe(retryKey(state.retries[0]));
    expect(buildLesson(initialState(), NOW, 1)[0].kind).toBe('concept');
  });

  it('usa tus tiempos cuando hay datos', () => {
    const attempts = Array.from({ length: 10 }, (_, i) => ({ at: NOW + i * 20_000, channel: 'keyboard' }));
    expect(secondsPerItem(attempts).sentence).toBe(20);
  });
});

describe('informe y modelo del alumno', () => {
  it('no inventa porcentajes con pocos datos', () => {
    const report = weeklyReport(initialState(), NOW, (id) => id);
    expect(report.right).toBeUndefined();
    expect(report.alone).toBeUndefined();
    expect(reportText(report)).toContain('pocos datos');
  });

  it('cuenta la semana desde los totales por día', () => {
    const state = initialState();
    state.days = { '2026-12-12': { answered: 30, right: 24, close: 0, wrong: 6, errors: { tense: 5 } } };
    const report = weeklyReport(state, NOW, (id) => id);
    expect(report.answered).toBe(30);
    expect(report.right).toBe(80);
    expect(report.error?.count).toBe(5);
  });

  it('la foto une estructuras, temas y palabras', () => {
    const state = initialState();
    state.structures = { passive: { hits: 3, misses: 0, seen: 3, lastAt: NOW } };
    state.words = { 'v-food:bread:es-en': { ease: 2.5, interval: 1, reps: 1, due: NOW - DAY } };
    const snapshot = learnerSnapshot(state, NOW);
    expect(snapshot.map((k) => k.kind).sort()).toEqual(['concept', 'word']);
    expect(snapshot.find((k) => k.kind === 'word')!.due).toBe(true);
  });
});

describe('producción, redacción, ramas y lectura', () => {
  it('detecta la estructura y los errores típicos', () => {
    const concept = CONCEPTS.find((c) => c.id === 'since-for-ago')!;
    expect(checkProduction('I have lived here since 2020', concept)).toMatchObject({ used: true, long: true, problems: [] });
    expect(checkProduction('I like bread', concept).used).toBe(false);
    expect(checkProduction('I am agree since 2020 with you', concept).problems.map((p) => p.id)).toContain('am-agree');
  });

  it('la redacción mira largo, puntos y errores', () => {
    const task = WRITING_TASKS[0];
    const check = checkWriting('Hi Sam. I am agree. We could go to the park, what do you think? See you soon!', task);
    expect(check.points.every((point) => point.done)).toBe(true);
    expect(check.problems[0].diagnoses[0].id).toBe('am-agree');
    expect(check.words).toBe(18);
  });

  it('cada rama cuelga de una réplica que existe y se elige según lo que decís', () => {
    const lines = SITUATIONS.flatMap((s) => s.dialogues.flatMap((d) => d.lines.filter((l) => l.you).map((l) => l.en[0])));
    for (const key of Object.keys(BRANCHES)) expect(lines, key).toContain(key);
    const main = ["Yes, I'd like a cheese sandwich."];
    expect(chooseBranch("Yes, I'd like a cheese sandwich", main).branch).toBeUndefined();
    expect(chooseBranch('Just a coffee please', main).branch?.label).toBe('Pedir solo café');
    expect(chooseBranch('The sky is green', main).branch).toBeUndefined();
  });

  it('cada pregunta de lectura tiene tres opciones distintas y explicación', () => {
    for (const passage of PASSAGES) for (const question of passage.questions) {
      expect(new Set(question.options).size).toBe(3);
      expect(question.why.length).toBeGreaterThan(3);
    }
  });
});

describe('calibración y respaldo', () => {
  it('calcula Brier y franjas', () => {
    const result = calibration([{ predicted: 0.9, outcome: 'right', channel: 'keyboard' }, { predicted: 0.1, outcome: 'wrong', channel: 'keyboard' }]);
    expect(result.brier).toBeCloseTo(0.01);
    expect(result.bins.map((bin) => bin.n)).toEqual([1, 1]);
  });

  it('pide copia a los 14 días o 300 respuestas, y no sin novedades', () => {
    const state = { ...initialState(), answered: 10, days: { '2026-11-01': { answered: 10, right: 10, close: 0, wrong: 0, errors: {} } } };
    expect(backupDue(state, NOW)).toBe(true);
    expect(backupDue({ ...state, backup: { at: NOW - DAY, answered: 5 } }, NOW)).toBe(false);
    expect(backupDue({ ...state, backup: { at: 0, answered: 10 } }, NOW)).toBe(false);
    expect(backupDue({ ...state, answered: 400, backup: { at: NOW, answered: 0 } }, NOW)).toBe(true);
  });
});
