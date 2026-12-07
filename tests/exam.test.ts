import { describe, expect, it } from 'vitest';
import { TOPIC_IDS, curatedFor } from '../src/domain/bank';
import { correct, expandContractions } from '../src/domain/correct';
import { grade, modelAnswer, PART_SIZE, PASSAGES, pickPassage, pickQuestions, QUESTIONS, type Part } from '../src/domain/exam';
import { seeded } from '../src/domain/rng';
import { retention } from '../src/domain/scheduler';
import { recordExam } from '../src/services/progress';
import { initialState, parseBackup, type Attempt } from '../src/services/storage';

const find = (start: string) => QUESTIONS.find((q) => q.prompt.startsWith(start))!;

describe('examen B2', () => {
  it('propone pasajes completos alternativos con ocho huecos por parte', () => {
    for (const part of [1, 2, 3] as const) {
      const options = PASSAGES.filter((passage) => passage.part === part);
      expect(options).toHaveLength(2);
      for (const passage of options) {
        expect(passage.questions).toHaveLength(8);
        expect(passage.questions.every((question) => question.prompt.match(/___/g)?.length === 1)).toBe(true);
      }
      const answered = options[0].questions.map((question) => ({ item: question.id, outcome: 'right' }));
      expect(pickPassage(part, answered, seeded(1))).toEqual(options[1].questions);
    }
  });

  it('exige una derivación de BUILD y admite un adverbio válido', () => {
    const formation = find('The ___ of the cathedral took');
    expect(grade(formation, 'construction').marks).toBe(0);
    expect(grade(formation, 'building').marks).toBe(1);
    expect(grade(find('I have ___ finished it'), 'already').marks).toBe(1);
  });
  it('cada pregunta está bien formada y su respuesta modelo suma el máximo', () => {
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
    for (const q of QUESTIONS) {
      expect(TOPIC_IDS, q.prompt).toContain(q.topicId);
      if (q.part !== 4) expect(q.prompt, q.prompt).toContain('___');
      if (q.options) expect(new Set(q.options).size, q.prompt).toBe(4);
      for (const answer of q.answers) expect(grade(q, answer), `${q.prompt} → ${answer}`).toMatchObject({ marks: q.part === 4 ? 2 : 1 });
      expect(modelAnswer(q)).not.toContain('___');
    }
  });

  it('la parte 4 respeta 2 a 5 palabras con la palabra clave', () => {
    for (const q of QUESTIONS.filter((x) => x.part === 4)) {
      for (const answer of q.answers) {
        const words = expandContractions(answer)[0].split(' ');
        expect(words.length, answer).toBeGreaterThanOrEqual(2);
        expect(words.length, answer).toBeLessThanOrEqual(5);
        expect(expandContractions(answer)[0], answer).toMatch(new RegExp(`\\b${expandContractions(q.word!)[0]}\\b`, 'i'));
      }
    }
  });

  it('hay material para completar un simulacro', () => {
    for (const part of [1, 2, 3, 4] as Part[]) expect(QUESTIONS.filter((q) => q.part === part).length).toBeGreaterThanOrEqual(PART_SIZE[part] * 3);
  });

  it('puntúa por mitades, acepta contracciones y la oración completa', () => {
    const q = find("It isn't necessary");
    expect(grade(q, "don't have to wash").marks).toBe(2);
    expect(grade(q, "You don't have to wash the car.").marks).toBe(2);
    expect(grade(q, 'do not have washing').marks).toBe(1);
    expect(grade(q, "needn't wash").marks).toBe(0);
    expect(grade(q, '').marks).toBe(0);
  });

  it('trae primero las preguntas falladas', () => {
    const failed = QUESTIONS.filter((q) => q.part === 1)[5];
    expect(pickQuestions(1, 1, [{ item: failed.id, outcome: 'wrong' }], seeded(3))[0].id).toBe(failed.id);
  });

  it('guarda el intento una sola vez y sobrevive al respaldo', () => {
    const attempt: Attempt = { id: 'a-1', at: 1000, topicId: 'g10c', direction: 'es-en', channel: 'exam', item: QUESTIONS[0].id, outcome: 'right', guided: false, review: false };
    const first = { ...initialState(), ...recordExam(initialState(), attempt) };
    expect(first.answered).toBe(1);
    expect(recordExam(first, attempt)).toEqual({});
    expect(parseBackup(JSON.parse(JSON.stringify(first))).attempts).toHaveLength(1);
  });
});

describe('casos de la auditoría', () => {
  it.each([
    ['I like in London', 'I live in London.', 'en'], ['She has a fat', 'She has a flat.', 'en'],
    ['Vimos dos ratas', 'Vimos dos ranas.', 'es'], ['Yo llame ayer', 'Yo llamé ayer.', 'es'], ['Tengo una casa', 'Tengo una cama.', 'es'],
  ] as const)('no aprueba "%s"', (answer, model, lang) => {
    expect(['close', 'wrong']).toContain(correct(answer, [model], lang).verdict);
  });

  it('perdona letras cruzadas o repetidas', () => {
    expect(correct('I live in a hosue', ['I live in a house.'], 'en').verdict).toBe('good');
  });

  it('cada subpunto flojo del temario tiene ahora varias frases', () => {
    const all = TOPIC_IDS.flatMap(curatedFor).map((e) => e.en[0]);
    for (const point of [/\bwhile\b/i, /\balthough\b/i, /\bhowever\b/i, /\b(gone|been) to\b/i, /\bwhich\b/i, /\bIf I were you\b/, /\bHow many\b|\bWhich team\b|\bWhat happened\b/, /\b(bite|sting)/i]) {
      expect(all.filter((s) => point.test(s)).length, String(point)).toBeGreaterThanOrEqual(3);
    }
  });

  it('el dominio sin usar se acerca a 50 %', () => {
    const skill = { hits: 20, misses: 0, seen: 20, lastAt: 0 };
    expect(retention(skill, 0)).toBeGreaterThan(0.9);
    expect(retention(skill, 365 * 86_400_000)).toBeLessThan(0.55);
  });
});
