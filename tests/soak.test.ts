import { describe, expect, it } from 'vitest';
import { WORDS } from '../src/content/words';
import { sourceFor, TOPIC_IDS } from '../src/domain/bank';
import { seeded } from '../src/domain/rng';
import { nextWord, type Outcome } from '../src/domain/scheduler';
import type { Direction } from '../src/domain/types';
import { recordPractice } from '../src/services/lab';
import { canReview, planDictation, planPractice, type PlannedTurn, type TranslationSession } from '../src/services/practice-plan';
import { recordDictation, recordTranslation, recordWord } from '../src/services/progress';
import { initialState, parseBackup, type Attempt, type State } from '../src/services/storage';
import { studyAdvice } from '../src/services/study-advice';

/** Meses de uso al azar: ningún camino puede romper el estado guardado ni dejar repasos imposibles. */
function simulate(seed: number, steps: number) {
  const rng = seeded(seed);
  let state: State = initialState();
  let now = new Date(2026, 0, 1, 9).getTime();
  let previous: PlannedTurn | undefined;
  const outcome = (): Outcome => { const roll = rng(); return roll < 0.65 ? 'right' : roll < 0.8 ? 'close' : 'wrong'; };
  const pickOne = <T>(items: readonly T[]) => items[Math.floor(rng() * items.length)];

  for (let step = 0; step < steps; step++) {
    now += rng() < 0.03 ? Math.floor(rng() * 20) * 86_400_000 : Math.floor(rng() * 240_000);
    const base = { id: `s${seed}-${step}`, at: now, guided: false, review: false };
    const activity = rng();
    if (rng() < 0.02) state = { ...state, direction: pickOne(['es-en', 'en-es', 'mixed'] as const) };

    if (activity < 0.5) {
      const session: TranslationSession = rng() < 0.6 ? { mode: 'mix' } : rng() < 0.4 ? { mode: 'topic', topicId: pickOne(TOPIC_IDS) }
        : rng() < 0.5 ? { mode: 'texts' } : { mode: 'review' };
      const turn = planPractice(state, session, now, step * 7919 + seed, previous);
      if (!turn) { expect(session.mode, 'solo el repaso puede quedarse sin consigna').toBe('review'); previous = undefined; continue; }
      const { exercise, direction, target } = turn;
      expect(sourceFor(exercise, direction).trim(), exercise.patternId).not.toBe('');
      const result = outcome();
      const answer = result === 'right' ? (direction === 'es-en' ? exercise.en[0] : exercise.es[0]) : 'algo mal';
      state = {
        ...state,
        lab: recordPractice(state.lab, { exercise, direction, marks: [], clean: result === 'right', answers: [{ text: answer, references: direction === 'es-en' ? exercise.en : exercise.es }] }, base.id, now),
        ...recordTranslation(state, {
          exercise, answer, best: exercise.en[0], target,
          attempt: { ...base, topicId: exercise.topicId, direction, outcome: result, channel: 'keyboard', review: !!target },
        }),
      };
      previous = turn;
    } else if (activity < 0.75) {
      const direction: Direction = rng() < 0.5 ? 'es-en' : 'en-es';
      const cards = Object.fromEntries(WORDS.flatMap((word) => state.words[`${word.id}:${direction}`] ? [[word.id, state.words[`${word.id}:${direction}`]]] : []));
      const word = nextWord(WORDS, cards, undefined, now, rng);
      state = { ...state, ...recordWord(state, `${word.id}:${direction}`, { ...base, topicId: word.topicId, direction, outcome: outcome(), channel: 'word' }) };
    } else {
      const { exercise, review } = planDictation(state, step * 131 + seed, now);
      const attempt: Attempt = { ...base, topicId: exercise.topicId, direction: 'en-es', outcome: outcome(), channel: 'dictation', review: !!review };
      state = { ...state, ...recordDictation(state, exercise, attempt) };
    }

    if (step % 100 === 99 || step === steps - 1) {
      const saved = JSON.parse(JSON.stringify(state));
      expect(JSON.parse(JSON.stringify(parseBackup(saved))), `paso ${step}`).toEqual(saved);
      expect(state.retries.filter((target) => !canReview(target))).toEqual([]);
      expect(state.listening.length).toBeLessThanOrEqual(20);
      studyAdvice(state, now);
    }
  }
  return state;
}

describe('uso prolongado', () => {
  it.each([1, 2, 3])('mantiene un estado válido y respaldable (semilla %i)', (seed) => {
    expect(simulate(seed, 900).attempts.length).toBe(250);
  }, 120_000);
});
