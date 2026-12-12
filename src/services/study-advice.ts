import { catalogTopics, catalogWords } from '../domain/catalog';
import { ENOUGH, nextSteps } from '../domain/coach';
import { isDue } from '../domain/lab/model';
import { tasksFor } from '../domain/lab/tasks';
import { reviewLimit, sameDay, spread } from '../domain/load';
import { retention, retryDue } from '../domain/scheduler';
import { canReview, skillForDirection } from './practice-plan';
import type { Direction } from '../domain/types';
import type { State } from './storage';

export function studyAdvice(state: State, now: number) {
  const direction = state.direction === 'mixed' ? undefined : state.direction;
  const weak = catalogTopics(state.bank).flatMap(({ id, title }) => {
    const skill = direction ? skillForDirection(state, id, direction) : state.skills[id];
    const value = retention(skill, now);
    return skill && skill.seen >= ENOUGH && value < 0.65 ? [{ id, title, value }] : [];
  }).sort((a, b) => a.value - b.value).slice(0, 3);
  const weakest = weak[0];
  const reviews = state.retries.filter((target) => canReview(target, state.bank));
  const due = reviews.filter((target) => retryDue(target, state.answered, now));
  const dueInDirection = due.filter((target) => !direction || !target.direction || target.direction === direction).length;
  const words = catalogWords(state.bank);
  const wordCount = (way: Direction) => words.filter(({ id }) => (state.words[`${id}:${way}`]?.due ?? Infinity) <= now).length;
  const enToEs = wordCount('en-es');
  const esToEn = wordCount('es-en');
  const wordDirection = enToEs === esToEn ? direction ?? 'es-en' : enToEs > esToEn ? 'en-es' : 'es-en';
  const lastTalk = state.attempts.find((entry) => entry.conversation);
  const overdue = state.lab.items.filter((item) => isDue(item, now) && tasksFor(item, state.lab.generated).length).length;
  const doneToday = state.lab.items.filter((item) => item.srs.lastAt && sameDay(item.srs.lastAt, now)).length;
  const step = nextSteps({
    dueErrors: dueInDirection,
    dueDifficulties: spread(overdue, doneToday, reviewLimit(state.goal)).today,
    backlog: overdue,
    dueWords: wordDirection === 'en-es' ? enToEs : esToEn,
    weakTopic: weakest && { id: weakest.id, title: weakest.title, percent: Math.round(weakest.value * 100) },
    daysSinceTalk: lastTalk && Math.max(0, Math.floor((now - lastTalk.at) / 86_400_000)),
    answered: state.answered,
  })[0];
  return { step, weak, direction, wordDirection, dueErrors: due.length, dueInDirection, hasReview: reviews.length > 0 };
}
