import { describe, expect, it } from 'vitest';
import { seedLab, translationReviewFindings } from '../src/content/lab-seed';
import { EXISTING_REVIEW, REVIEW_CURATED, TRANSLATION_LESSONS, TRANSLATION_WORDS } from '../src/content/translation-review';
import { WORDS, WORD_USAGE } from '../src/content/words';
import { curatedFor } from '../src/domain/bank';
import { correct } from '../src/domain/correct';
import { addFindings, deleteItem, emptyLab, ranked, recordReview, sessionItems } from '../src/domain/lab/model';
import { evaluate, nextTask, tasksFor } from '../src/domain/lab/tasks';
import { soundOf } from '../src/domain/pronounce';
import { initialState, parseBackup } from '../src/services/storage';

const NOW = Date.UTC(2026, 11, 11, 12);

describe('contenido de las capturas', () => {
  it('agrega las consignas de las capturas al banco general, con pronunciación, modelos y variantes', () => {
    for (const [topic, lines] of Object.entries(REVIEW_CURATED)) {
      const entries = curatedFor(topic);
      for (const line of lines.split('\n')) {
        const [en, ...spanish] = line.split(' | ');
        const primary = en.split('~')[0];
        const matching = entries.filter((entry) => entry.en[0] === primary);
        expect(matching, primary).toHaveLength(1);
        const [exercise] = matching;
        for (const answer of spanish) expect(correct(answer, exercise.es, 'es').verdict, answer).toBe('perfect');
        for (const answer of en.split('~')) expect(correct(answer, exercise.en, 'en').verdict, answer).toBe('perfect');
        const words = en.match(/[\p{L}'’-]+/gu) ?? [];
        expect(words.filter((word) => !soundOf(word)), primary).toEqual([]);
      }
    }
  });

  it('refuerza vocabulario existente sin duplicar sus tarjetas y agrega las expresiones nuevas', () => {
    const words = ['know', 'meet', 'wear', 'carry', 'take', 'bring', 'put on', 'take off', 'lose', 'miss',
      'by', 'for', 'until', 'during', 'across', 'through', 'past', 'along', 'towards', 'harbour', 'town hall', 'erect', 'couple', 'cathedral', 'cousin', 'soon'];
    for (const word of words) expect(WORDS.filter((entry) => entry.en === word), word).toHaveLength(1);
    expect(WORDS.filter((entry) => entry.en === 'since').map((entry) => entry.topicId)).toContain('v-time');
    expect(WORD_USAGE.miss.example).toBe('I missed my flight.');
    expect(WORD_USAGE.meet.example).toBe('I met her yesterday.');
  });

  it('no da por buenos los verbos intercambiados, la duplicación del sujeto ni un plazo confundido con duración', () => {
    const pairs = [
      ['I met her yesterday.', 'I knew her yesterday.'],
      ['I missed my flight.', 'I lost my flight.'],
      ['She was wearing a blue coat.', 'She was carrying a blue coat.'],
      ['I will finish the project by Friday.', 'I will finish the project until Friday.'],
      ['The woman who called me is my teacher.', 'The woman who she called me is my teacher.'],
      ['My aunt, who was wearing a blue coat, waved.', 'My aunt, who was wearing a blue coat, she waved.'],
    ];
    for (const [reference, answer] of pairs) {
      expect(correct(answer, [reference], 'en').verdict, answer).not.toMatch(/perfect|good/);
    }
  });
});

describe('mis dificultades', () => {
  it('carga sugerencias sobre un respaldo ya iniciado sin fabricar errores ni perder horarios, IDs o repasos', () => {
    const relative = translationReviewFindings().find((finding) => finding.conceptId === 'relative-pronouns')!;
    const prior = addFindings({ ...emptyLab(), seeded: true }, [{ ...relative, reviewPriority: undefined }], 'previous', NOW);
    const given = prior.items[0];
    const lab = recordReview(prior, given.id, {
      id: 'earlier-review', activity: 'sentence', context: 'previous', answer: 'Right.', outcome: 'right', help: false, ms: 7000,
    }, NOW + 86_400_000);
    const seeded = seedLab(lab, NOW + 172_800_000);
    const enriched = seeded.items.find(({ id }) => id === given.id)!;
    expect(enriched.reviewPriority).toBe('high');
    expect(enriched.srs).toEqual(lab.items[0].srs);
    expect(enriched.reviews).toEqual(lab.items[0].reviews);
    expect(enriched.occurrences).toEqual(lab.items[0].occurrences);
    expect(seeded.items).toHaveLength(TRANSLATION_LESSONS.length + EXISTING_REVIEW.length + TRANSLATION_WORDS.length);
    expect(seeded.items.every((item) => item.occurrences.every((entry) => entry.kind === 'suggestion'))).toBe(true);
    const restored = parseBackup(JSON.parse(JSON.stringify({ ...initialState(), lab: seeded }))).lab;
    const edited = deleteItem(restored, enriched.id);
    expect(seedLab(edited, NOW + 262_800_000)).toBe(edited);
  });

  it('hace practicables todas las fichas y prioriza los contrastes altos cuando están en igualdad de condiciones', () => {
    const lab = seedLab({ ...emptyLab(), seeded: true }, NOW);
    const ordered = ranked(lab.items, NOW);
    const high = lab.items.filter((entry) => entry.reviewPriority === 'high');
    expect(ordered.slice(0, high.length).every((entry) => entry.reviewPriority === 'high')).toBe(true);
    expect(lab.items.every((entry) => tasksFor(entry).length >= 2)).toBe(true);
    expect(sessionItems(lab, 'vocabulary', NOW).map(({ key }) => key)).toContain('g:lose-miss');
    const spelling = lab.items.find((item) => item.key === 'w:spelling:through')!;
    const task = nextTask(spelling)!;
    expect(task).toMatchObject({ activity: 'recall', spelling: 'through' });
    expect(evaluate(task, 'through').outcome).toBe('right');
    expect(evaluate(task, 'throguh').outcome).not.toBe('right');
    expect(new Set(tasksFor(spelling).map(({ context }) => context)).size).toBeGreaterThan(1);
  });
});
