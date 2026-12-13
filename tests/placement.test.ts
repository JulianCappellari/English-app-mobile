import { describe, expect, it } from 'vitest';
import { TOPICS } from '../src/content/topics';
import { TOPIC_LEVELS } from '../src/content/levels';
import { PLACEMENT_ITEMS } from '../src/content/placement-items';
import { SITUATIONS } from '../src/content/situations';
import { correct } from '../src/domain/correct';
import { DIFFICULTY, estimate, finished, levelLabel, nextItem, probability, type Answered } from '../src/domain/placement';
import { seeded } from '../src/domain/rng';

describe('prueba de nivel', () => {
  it('cada tema del curso tiene nivel y no sobra ninguno', () => {
    const course = TOPICS.filter((topic) => !SITUATIONS.some((s) => s.id === topic.id)).map((topic) => topic.id);
    expect(course.filter((id) => !TOPIC_LEVELS[id])).toEqual([]);
    expect(Object.keys(TOPIC_LEVELS).filter((id) => !course.includes(id))).toEqual([]);
  });

  it('las respuestas de los ítems se corrigen bien a sí mismas', () => {
    for (const item of PLACEMENT_ITEMS) if (!item.options) {
      for (const answer of item.answers) expect(correct(answer, item.answers, 'en').verdict, answer).toBe('perfect');
    }
  });

  it.each([-1.5, 0, 1.5])('estima θ=%s con error menor que 0,7 en 4 de cada 5 simulaciones', (theta) => {
    let close = 0;
    for (let run = 0; run < 200; run++) {
      const rng = seeded(run + 1);
      const answers: Answered[] = [];
      while (!finished(answers, PLACEMENT_ITEMS)) {
        const item = nextItem(answers, PLACEMENT_ITEMS, rng)!;
        answers.push({ item, right: rng() < probability(theta, DIFFICULTY[item.level]) });
      }
      if (Math.abs(estimate(answers).theta - theta) < 0.7) close++;
    }
    expect(close / 200).toBeGreaterThanOrEqual(0.8);
  });

  it('dice «entre» cuando el margen cruza un límite', () => {
    expect(levelLabel({ theta: 0, se: 0.4 })).toBe('entre A2 y B1');
    expect(levelLabel({ theta: 0.5, se: 0.3 })).toBe('B1');
  });
});
