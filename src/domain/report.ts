// Informe semanal «de profesor»: solo cuenta lo registrado; con pocos datos lo dice.
import { topConfusions, type Confusions } from './confusions';
import { errorTrends, isoDay, type Days } from './history';
import { ERROR_LABELS } from './errors';
import { learnerSnapshot, type LearnerSource } from './learner';

const DAY = 86_400_000;
export const ENOUGH_ANSWERS = 20;

export interface ReportSource extends LearnerSource {
  days: Days;
  attempts: { at: number; topicId: string; outcome: string; guided: boolean }[];
  confusions: Confusions;
}

export interface WeeklyReport {
  answered: number;
  previous: number;
  /** % sin pista ni traductor; sin datos, nada. */
  alone?: number;
  right?: number;
  error?: { label: string; count: number; change?: 'menos' | 'más' | 'igual' };
  confusions: { got: string; expected: string }[];
  learnedWords: number;
  mastered: string[];
  up: string[];
  down: string[];
  focus?: string;
}

const percent = (n: number, total: number) => Math.round(n / total * 100);

export function weeklyReport(state: ReportSource, now: number, topicTitle: (id: string) => string): WeeklyReport {
  const total = (from: number) => Array.from({ length: 7 }, (_, i) => state.days[isoDay(now - (from + i) * DAY)])
    .reduce((sum, day) => ({ answered: sum.answered + (day?.answered ?? 0), right: sum.right + (day?.right ?? 0) }), { answered: 0, right: 0 });
  const week = total(0);
  const previous = total(7);
  const scored = state.attempts.filter((a) => a.at > now - 7 * DAY && a.outcome !== 'unscored');
  const earlier = state.attempts.filter((a) => a.at <= now - 7 * DAY && a.at > now - 14 * DAY && a.outcome !== 'unscored');
  const rate = (list: typeof scored, topic: string) => {
    const own = list.filter((a) => a.topicId === topic);
    return own.length >= 3 ? own.filter((a) => a.outcome === 'right').length / own.length : undefined;
  };
  const changes = [...new Set(scored.map((a) => a.topicId))].flatMap((topic) => {
    const after = rate(scored, topic), before = rate(earlier, topic);
    return after !== undefined && before !== undefined && Math.abs(after - before) >= 0.2 ? [{ topic, delta: after - before }] : [];
  }).sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  const trends = errorTrends(state.days, now, 7);
  const main = trends.trends[0];
  const weakest = learnerSnapshot(state, now, topicTitle)
    .filter((k) => (k.kind === 'concept' || k.kind === 'topic') && k.evidence >= 3).sort((a, b) => a.mastery - b.mastery)[0];
  return {
    answered: week.answered,
    previous: previous.answered,
    alone: scored.length >= ENOUGH_ANSWERS ? percent(scored.filter((a) => !a.guided).length, scored.length) : undefined,
    right: week.answered >= ENOUGH_ANSWERS ? percent(week.right, week.answered) : undefined,
    error: main && { label: ERROR_LABELS[main.kind], count: main.count, change: trends.comparable ? main.now < main.before ? 'menos' : main.now > main.before ? 'más' : 'igual' : undefined },
    confusions: topConfusions(state.confusions, now),
    learnedWords: Object.values(state.words).filter((card) => card.reps >= 2 && (card.last ?? 0) > now - 7 * DAY).length,
    mastered: state.lab.items.filter((item) => item.srs.state === 'mastered' && item.srs.lastAt > now - 7 * DAY).map((item) => item.title),
    up: changes.filter((c) => c.delta > 0).slice(0, 3).map((c) => topicTitle(c.topic)),
    down: changes.filter((c) => c.delta < 0).slice(0, 3).map((c) => topicTitle(c.topic)),
    focus: weakest && weakest.mastery < 0.75 ? weakest.title : undefined,
  };
}

/** Texto plano para mandárselo a un profesor. */
export function reportText(report: WeeklyReport): string {
  const lines = [`Mi semana de inglés: ${report.answered} respuestas (la anterior, ${report.previous}).`];
  if (report.right !== undefined) lines.push(`Aciertos: ${report.right} %.`);
  if (report.alone !== undefined) lines.push(`Sin pista ni traductor: ${report.alone} %.`);
  if (report.answered < ENOUGH_ANSWERS) lines.push('Todavía hay pocos datos para sacar porcentajes.');
  if (report.error) lines.push(`Error principal: ${report.error.label} (${report.error.count}${report.error.change ? `, ${report.error.change} que la semana anterior` : ''}).`);
  if (report.confusions.length) lines.push('Confusiones: ' + report.confusions.map((c) => `«${c.got}» por «${c.expected}»`).join(', ') + '.');
  if (report.learnedWords) lines.push(`Palabras afianzadas repasadas: ${report.learnedWords}.`);
  if (report.mastered.length) lines.push('Dificultades dominadas: ' + report.mastered.join(', ') + '.');
  if (report.up.length) lines.push('Mejoró: ' + report.up.join(', ') + '.');
  if (report.down.length) lines.push('Bajó: ' + report.down.join(', ') + '.');
  if (report.focus) lines.push('Para la próxima semana: ' + report.focus + '.');
  return lines.join('\n');
}
