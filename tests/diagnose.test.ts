import { describe, expect, it } from 'vitest';
import { MAL_RULES } from '../src/content/mal-rules';
import { CONCEPTS } from '../src/content/lab-concepts';
import { correct } from '../src/domain/correct';
import { fromPattern, patternCount, TOPIC_IDS, curatedFor, textsFor } from '../src/domain/bank';
import { SITUATIONS } from '../src/content/situations';
import { seeded } from '../src/domain/rng';

describe('diagnóstico de errores típicos', () => {
  it.each(MAL_RULES.filter((rule) => rule.lang === 'en').map((rule) => [rule.id, rule] as const))('%s dispara con su ejemplo y no con la forma correcta', (_, rule) => {
    const bad = correct(rule.wrong, [rule.right], 'en');
    expect(bad.why?.map((entry) => entry.id)).toContain(rule.id);
    expect(correct(rule.right, [rule.right], 'en').why).toBeUndefined();
  });

  it('las fichas referidas existen', () => {
    for (const rule of MAL_RULES) if (rule.concept) expect(CONCEPTS.some((c) => c.id === rule.concept), rule.id).toBe(true);
  });

  it('ninguna regla dispara sobre las respuestas del banco', () => {
    const rng = seeded(7);
    const all: [string[], 'en' | 'es'][] = [];
    for (const topic of TOPIC_IDS) {
      for (let i = 0; i < patternCount(topic); i++) for (let k = 0; k < 2; k++) {
        const e = fromPattern(topic, i, rng); all.push([e.en, 'en'], [e.es, 'es']);
      }
      for (const e of [...curatedFor(topic), ...textsFor(topic)]) all.push([e.en, 'en'], [e.es, 'es']);
    }
    for (const situation of SITUATIONS) for (const dialogue of situation.dialogues) for (const line of dialogue.lines) if (line.you) all.push([line.en, 'en']);
    for (const [answers, lang] of all) {
      for (const rule of MAL_RULES.filter((r) => r.lang === lang)) {
        for (const answer of answers) expect(rule.detect.test(answer.toLowerCase().replaceAll('’', "'")) && !rule.needs, `${rule.id}: ${answer}`).toBe(false);
      }
    }
  });
});
