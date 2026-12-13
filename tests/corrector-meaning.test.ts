import { describe, expect, it } from 'vitest';
import { correct } from '../src/domain/correct';
import { classify } from '../src/domain/errors';
import { fromPattern, patternCount, TOPIC_IDS } from '../src/domain/bank';
import { seeded } from '../src/domain/rng';

const check = (answer: string, reference: string, lang: 'en' | 'es' = 'en') => correct(answer, [reference], lang);

describe('el corrector juzga el sentido', () => {
  it.each([
    ['My sister has a cat', 'My sister has a dog', 'meaning'],
    ['I went to the cinema with my brother yesterday', 'I went to the cinema with my sister yesterday', 'meaning'],
    ['She bought a red car last week', 'She bought a blue car last week', 'meaning'],
    ['I have lived here for ten years', 'I have lived here for five years', 'meaning'],
    ['He gave her the book', 'He gave him the book', 'pronoun'],
    ['This is his house', 'This is her house', 'pronoun'],
  ])('%s ≠ %s', (answer, reference, kind) => {
    const result = check(answer, reference);
    expect(result.verdict).toBe('wrong');
    expect(classify(result, 'en')).toContain(kind);
  });

  it('izquierda no es derecha y la primera pista habla del sentido', () => {
    const result = check('Toma la primera calle a la izquierda', 'Tomá la primera calle a la derecha', 'es');
    expect(result.verdict).toBe('wrong');
    expect(classify(result, 'es')[0]).toBe('meaning');
  });

  it('tú y usted valen cuando el modelo usa vos', () => {
    expect(check('Toma la primera calle a la derecha', 'Tomá la primera calle a la derecha', 'es').verdict).toBe('perfect');
    expect(check('Tienes que ir', 'Tenés que ir', 'es').verdict).toBe('perfect');
    expect(check('Sigue derecho', 'Seguí derecho', 'es').verdict).toBe('perfect');
    expect(check('Tom toma café', 'Tom toma café', 'es').verdict).toBe('perfect');
  });

  it('el futuro después de when es un error de tiempo, no de sentido', () => {
    const result = check('I will call you when I will arrive', 'I will call you when I arrive');
    expect(result.issues.map((issue) => issue.message).join(' ')).toContain('presente');
    expect(classify(result, 'en')).toEqual(['tense']);
  });

  it('acepta equivalencias y números escritos', () => {
    expect(check('I go to the gym three times per week', 'I go to the gym three times a week').verdict).toBe('perfect');
    expect(check('I am twenty-five', 'I am 25').verdict).toBe('perfect');
    expect(check('Tengo veinticinco años', 'Tengo 25 años', 'es').verdict).toBe('perfect');
  });

  it('reconoce falsos amigos', () => {
    const library = check('Actualmente trabajo en una librería', 'En realidad trabajo en una biblioteca', 'es');
    expect(library.advice.join(' ')).toContain('librería');
    const pregnant = check('Estoy embarazado de trabajo', 'Estoy agobiado de trabajo', 'es');
    expect(pregnant.verdict).toBe('wrong');
    expect(check('I work in a library', 'I work in a library').falseFriend).toBeUndefined();
  });

  it('la doble negación no cambia el sentido', () => {
    expect(check('Ella no tiene ningún hermano', 'Ella no tiene hermanos', 'es').verdict).not.toBe('wrong');
  });

  it('una paráfrasis desconocida sigue siendo «casi», no un cambio de sentido', () => {
    expect(check('My house is very cosy today', 'My house is very comfortable today').verdict).toBe('close');
  });

  it('todas las respuestas del banco son correctas contra sí mismas', () => {
    const rng = seeded(12345);
    for (const topic of TOPIC_IDS) for (let i = 0; i < patternCount(topic); i++) for (let k = 0; k < 2; k++) {
      const exercise = fromPattern(topic, i, rng);
      for (const answer of exercise.en) expect(correct(answer, exercise.en, 'en').verdict, answer).toBe('perfect');
      for (const answer of exercise.es) expect(correct(answer, exercise.es, 'es').verdict, answer).toBe('perfect');
    }
  });
});
