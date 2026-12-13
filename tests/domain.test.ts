import { describe, expect, it } from 'vitest';
import { INTROS } from '../src/content/intros';
import { FOCUSED_SENTENCES } from '../src/content/focused-practice';
import { TOPICS } from '../src/content/topics';
import { SITUATIONS } from '../src/content/situations';
import { ALTERNATIVES } from '../src/content/situations-alts';
import { meanings, wordAnswers, WORDS, WORD_USAGE } from '../src/content/words';
import { TOPIC_IDS, curatedFor, textsFor, patternCount, fromPattern, nextExercise, findFreshExercise, promptKey, promptSeen, lineExercise } from '../src/domain/bank';
import { correct } from '../src/domain/correct';
import { conjugate } from '../src/domain/morph-es';
import { pronounce, soundOf } from '../src/domain/pronounce';
import { enumerate, seeded } from '../src/domain/rng';
import { chooseTopic, mastery, nextWord, reviewWord, scheduleRetry, dueRetry, updateRetries, updateSkill } from '../src/domain/scheduler';
import type { Exercise } from '../src/domain/types';

const everything = (): Exercise[] =>
  TOPIC_IDS.flatMap((t) => [
    ...curatedFor(t),
    ...Array.from({ length: patternCount(t) }, (_, i) => Array.from({ length: 1500 }, (_, k) => fromPattern(t, i, seeded(k * 7919 + i)))).flat(),
  ]).concat(textsFor());

const ALL = everything();

describe('banco de ejercicios', () => {
  it('amplía los temas cortos con frases diferentes y otro texto', () => {
    for (const [topic, rows] of Object.entries(FOCUSED_SENTENCES)) {
      const added = rows.trim().split('\n').map((row) => row.split('|')[0].trim());
      expect(new Set(added).size, topic).toBeGreaterThanOrEqual(12);
      expect(curatedFor(topic).length, topic).toBeGreaterThanOrEqual(added.length);
      expect(textsFor(topic).length, topic).toBeGreaterThan(1);
    }
  });

  it('acepta dos futuros válidos y muestra la estructura objetivo', () => {
    const phrase = 'Voy a jugar al tenis mañana.';
    const answers = ["I am playing tennis tomorrow.", "I am going to play tennis tomorrow."];
    for (const index of [0, 1]) {
      const exercise = [...enumerate((rng) => fromPattern('u3', index, rng))].find((entry) => entry.es[0] === phrase)!;
      expect(exercise.hint).toContain(index === 0 ? 'be going to' : 'Present Continuous');
      for (const answer of answers) expect(correct(answer, exercise.en, 'en').verdict).toBe('perfect');
    }
    expect(correct('No voy a ir mañana.', ['Mañana no voy a ir.'], 'es').verdict).toBe('perfect');
    expect(correct('Voy a ir mañana.', ['Mañana no voy a ir.'], 'es').verdict).toBe('wrong');
  });
  it('cubre cada tema del temario', () => {
    expect(TOPICS).toHaveLength(74);
    for (const t of TOPIC_IDS) expect(curatedFor(t).length + patternCount(t), t).toBeGreaterThan(0);
    expect(new Set(textsFor().map((exercise) => exercise.topicId))).toEqual(new Set(TOPIC_IDS));
  });

  it('no produce texto roto', () => {
    for (const e of ALL) {
      for (const s of [...e.en, ...e.es]) {
        expect(s, `${e.patternId}: ${s}`).not.toMatch(/undefined|null|NaN|\s{2}|\s[.,?]|\[|\]|\|/);
        expect(s.length).toBeGreaterThan(3);
      }
    }
  }, 30000);

  it('genera miles de oraciones distintas', () => {
    const distinct = new Set(ALL.map((e) => e.en[0])).size;
    console.log('Oraciones distintas (muestreo):', distinct);
    expect(distinct).toBeGreaterThan(8000);
  });

  it('no repite lo ya visto', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 300; i++) {
      const e = nextExercise('u1', seen, i + 1);
      expect(seen.has(e.id)).toBe(false);
      seen.add(e.id);
    }
  });

  it('al repasar un error usa la misma estructura', () => {
    expect(nextExercise('u1', new Set(), 7, 'u1.2').patternId).toBe('u1.2');
  });
  it('encuentra la última frase fresca de una estructura antes de reciclarla', () => {
    const topic = 'g10b';
    const exercises = [...enumerate((rng) => fromPattern(topic, 0, rng)), ...curatedFor(topic)];
    const wanted = exercises.find((exercise) => exercise.en[0] === 'Put it on, please.')!;
    const seen = new Set(exercises.filter((exercise) => exercise.id !== wanted.id).map((exercise) => exercise.id));
    expect(nextExercise(topic, seen, 1).id).toBe(wanted.id);
    expect(findFreshExercise(topic, new Set(exercises.map((exercise) => exercise.id)), 1)).toBeUndefined();
  });
  it('deduplica la consigna visible por sentido y reconoce el historial anterior', () => {
    const one = { ...curatedFor('g10b')[0], es: ['¿Dónde está?'] };
    const two = { ...curatedFor('g10b')[1], es: one.es };
    const seen = new Set([promptKey(one, 'es-en')]);
    expect(promptSeen(two, 'es-en', seen)).toBe(true);
    expect(promptSeen(one, 'en-es', seen)).toBe(false);
    expect(promptSeen(one, 'en-es', new Set([one.id]))).toBe(true);
  });

  it('cada respuesta modelo se corrige como perfecta en ambos idiomas', () => {
    for (const e of ALL.filter((_, i) => i % 23 === 0).concat(textsFor())) {
      expect(correct(e.en[0], e.en, 'en').verdict, e.en[0]).toBe('perfect');
      for (const es of e.es) expect(correct(es, e.es, 'es').verdict, es).toBe('perfect');
    }
  }, 30_000);
});

describe('introducciones y conectores', () => {
  it('cada tema tiene explicación, consejos, error típico y ejemplos', () => {
    expect(Object.keys(INTROS).sort()).toEqual([...TOPIC_IDS].sort());
    for (const [id, intro] of Object.entries(INTROS)) {
      expect(intro.about.length, id).toBeGreaterThan(20);
      expect(intro.tips.length, id).toBeGreaterThanOrEqual(2);
      expect(intro.examples.length, id).toBeGreaterThanOrEqual(2);
      expect(intro.avoid[0], id).not.toBe(intro.avoid[1]);
    }
  });
  it('cada conector de la lista aparece en el banco de oraciones', () => {
    const wanted = "and|also|too|as well|either|both|in addition|what's more|besides|but|however|although|even though|despite|in spite of|whereas|on the other hand|because|because of|as|since|due to|the reason|so|that's why|as a result|therefore|such|first|then|after that|next|finally|in the end|eventually|suddenly|luckily|unfortunately|when|while|as soon as|before|after|until|during|meanwhile|in order to|so that|for example|for instance|such as|like|in my opinion|actually|nowadays|in fact|by the way|anyway|to sum up|all in all|personally".split('|');
    const bank = ALL.filter((e) => TOPICS.find((t) => t.id === e.topicId)!.group === 'Conectores').map((e) => e.en[0].toLowerCase()).join(' ');
    expect(wanted.filter((word) => !(' ' + bank.replace(/[.,?!]/g, '') + ' ').includes(' ' + word + ' '))).toEqual([]);
  });
});

describe('conversaciones', () => {
  it('cada situación tiene seis diálogos completos, corregibles y con pronunciación', () => {
    expect(SITUATIONS).toHaveLength(18);
    for (const { id, dialogues } of SITUATIONS) {
      expect(dialogues, id).toHaveLength(6);
      expect(new Set(dialogues.map((d) => d.title)).size, id).toBe(6);
      for (const { title, setting, other, lines } of dialogues) {
        expect(setting && other, title).toBeTruthy();
        expect(lines.filter((line) => line.you).length, title).toBeGreaterThanOrEqual(4);
        for (const line of lines) {
          expect(line.es, line.en[0]).toBeTruthy();
          const exercise = lineExercise(id, line);
          for (const english of line.en) expect(correct(english, exercise.en, 'en').verdict, english).toBe('perfect');
          expect(pronounce(exercise.en[0]).slow.filter((word) => !word.known).map((word) => word.word), exercise.en[0]).toEqual([]);
        }
      }
    }
  });
});

describe('respuestas alternativas', () => {
  const replies = SITUATIONS.flatMap((situation) => situation.dialogues.flatMap((d) => d.lines.filter((line) => line.you).map((line) => ({ id: situation.id, line }))));

  it('cada una corresponde a una réplica que existe', () => {
    const models = new Set(replies.map(({ line }) => line.en[0]));
    expect(Object.keys(ALTERNATIVES).filter((model) => !models.has(model))).toEqual([]);
  });

  it('acepta decir lo mismo de otra forma, no solo el modelo', () => {
    const accepts = (model: string, answer: string) => {
      const { id, line } = replies.find((reply) => reply.line.en[0] === model)!;
      return correct(answer, lineExercise(id, line).en, 'en').verdict;
    };
    expect(accepts("No, we haven't. Have you got a table for two?", 'No. Do you have a table for two?')).toBe('perfect');
    expect(accepts('Neither did I. It was very strange.', 'Me neither. It was very strange.')).toBe('perfect');
    expect(accepts("No, I wouldn't. I would get bored.", 'No. I would get bored.')).toBe('perfect');
  });
});

describe('conjugador', () => {
  it('conjuga irregulares y voseo', () => {
    expect(conjugate('tener', 'pres', 1)).toBe('tenés');
    expect(conjugate('tener', 'pres', 1, true)).toBe('tienes');
    expect(conjugate('jugar', 'pret', 0)).toBe('jugué');
    expect(conjugate('hacer', 'cond', 2)).toBe('haría');
    expect(conjugate('comer', 'subj', 3)).toBe('comiéramos');
  });
});

describe('corrector', () => {
  const es = ['Él no jugó al tenis ayer.'];
  it('ignora mayúsculas, puntuación y sujeto omitido', () => {
    expect(correct('no jugó al tenis ayer', es, 'es').verdict).toBe('perfect');
  });
  it('una tilde faltante no desaprueba', () => {
    const r = correct('Jugamos al futbol', ['Jugamos al fútbol.'], 'es');
    expect(r.verdict).toBe('good');
    expect(r.issues[0].type).toBe('tilde');
  });
  it('detecta tiempo verbal equivocado', () => {
    const r = correct('él no juega al tenis ayer', es, 'es');
    expect(r.verdict).toBe('close');
    expect(r.issues[0]).toMatchObject({ type: 'form', got: 'juega', expected: 'jugó' });
    expect(r.issues[0].message).toContain('pretérito');
  });
  it('un cambio de sujeto sí es error', () => {
    expect(correct('ella no jugó al tenis ayer', es, 'es').verdict).not.toBe('perfect');
  });
  it('acepta contracciones en inglés', () => {
    expect(correct("I don't understand", ['I do not understand.'], 'en').verdict).toBe('perfect');
    expect(correct("He's got up", ['He has got up.'], 'en').verdict).toBe('perfect');
    expect(correct("I can't swim", ['I cannot swim.'], 'en').verdict).toBe('perfect');
  });
  it('explica errores típicos', () => {
    const r = correct("I'm understanding you", ['I understand you.'], 'en');
    // La contracción es la misma construcción que «I am understanding».
    expect(r.advice.length).toBeGreaterThan(0);
    expect(correct('I am understanding you', ['I understand you.'], 'en').advice[0]).toContain('verbos de estado');
  });
  it('respuesta vacía o sin relación es incorrecta', () => {
    expect(correct('', es, 'es').verdict).toBe('wrong');
    expect(correct('la casa es azul', es, 'es').verdict).toBe('wrong');
  });
  it('avisa cuando sólo cambia el orden', () => {
    expect(correct('al tenis no jugó ayer', es, 'es').issues[0].type).toBe('order');
  });
  it.each([
    ['Fui al cine ayer.', 'No fui al cine ayer.', 'es'],
    ['I cannot hear you very clearly.', 'I can hear you very clearly.', 'en'],
    ['I need two tickets today.', 'I need three tickets today.', 'en'],
  ] as const)('considera crítico un cambio de sentido en %s', (answer, model, language) => {
    expect(correct(answer, [model], language)).toMatchObject({ verdict: 'wrong', issues: expect.arrayContaining([expect.objectContaining({ type: 'meaning' })]) });
  });
  it('preserva sujetos válidos sin aceptar pronombres duplicados o incompatibles', () => {
    expect(correct('Yo lo vi.', ['Lo vi.'], 'es').verdict).toBe('perfect');
    expect(correct('Ella lo vi.', ['Lo vi.'], 'es').verdict).not.toBe('perfect');
    expect(correct('Él ella la vio.', ['Él la vio.'], 'es').verdict).not.toBe('perfect');
  });
  it('acepta la paráfrasis rioplatense de perder el colectivo', () => {
    expect(correct('Llegué tarde porque no alcancé el colectivo.', ['Llegué tarde porque perdí el colectivo.'], 'es').verdict).toBe('perfect');
  });
  it.each([
    ['I like in London', 'I live in London', 'en'],
    ['She is older then me', 'She is older than me', 'en'],
    ['I want to the beach', 'I went to the beach', 'en'],
    ['Él mira televisión', 'Él miró televisión', 'es'],
    ['Ella practica ayer', 'Ella practicó ayer', 'es'],
    ['Tengo una casa', 'Tengo una cama', 'es'],
    ['Mi hermano come pescado', 'Mi hermana come pescado', 'es'],
  ] as const)('detecta que %s cambia una palabra o un tiempo', (answer, model, language) => {
    expect(['close', 'wrong']).toContain(correct(answer, [model], language).verdict);
  });
  it.each([
    ["My brother's tired", 'My brother is tired', 'en'],
    ["Tom's playing tennis now", 'Tom is playing tennis now', 'en'],
    ["My uncle's farm", "My uncle's farm", 'en'],
    ['Yesterday I watched TV', 'I watched TV yesterday', 'en'],
    ['I woke up at 6', 'I woke up at six', 'en'],
    ['Me voy a levantar temprano', 'Voy a levantarme temprano', 'es'],
  ] as const)('reconoce la variante %s', (answer, model, language) => {
    expect(correct(answer, [model], language).verdict).toBe('perfect');
  });
  it('distingue palabras diferentes en el dictado aunque sean sinónimos', () => {
    expect(correct('I like this flat.', ['I like this apartment.'], 'en').verdict).toBe('perfect');
    expect(correct('I like this flat.', ['I like this apartment.'], 'en', undefined, true).verdict).not.toBe('perfect');
    expect(correct('IT’S HERE!', ["It's here."], 'en', undefined, true).verdict).toBe('perfect');
  });
});

describe('palabras sueltas', () => {
  it('acepta el significado sin la aclaración entre paréntesis', () => {
    expect(correct('ganar', meanings('ganar (un premio o partido)'), 'es').verdict).toBe('perfect');
    expect(correct('conocer', meanings('conocer, saber'), 'es').verdict).toBe('perfect');
  });
  it.each([['receipt', 'to receipt'], ['sweep', 'the sweep'], ['changing rooms', 'a changing rooms']])('valida las variantes de %s', (term, invalid) => {
    const word = WORDS.find((item) => item.en === term)!;
    expect(wordAnswers(word, false)).not.toContain(invalid);
    expect(wordAnswers(word, false)).toEqual([term, ...WORD_USAGE[term].forms]);
  });
});

describe('pronunciación', () => {
  it('distingue el sonido de palabras iguales con usos distintos', () => {
    const sound = (word: string, sentence: string) => pronounce(sentence).slow.find((entry) => entry.word.toLowerCase() === word)?.sound;
    expect(sound('close', 'We close at half past six.')).toBe('clóuz');
    expect(sound('close', 'It is close to the station.')).toBe('clóus');
    expect(sound('close', 'Are you close to the station?')).toBe('clóus');
    expect(sound('live', 'I live near the bank.')).toBe('liv');
    expect(sound('live', 'I saw a live show.')).toBe('láiv');
  });
  it('todas las palabras del banco están en el diccionario', () => {
    const texts = [...ALL.flatMap((e) => e.en), ...WORDS.map((w) => w.en), ...Object.values(WORD_USAGE).map((item) => item.example)];
    const words = new Set(texts.flatMap((s) => s.match(/[\p{L}\p{N}'-]*[\p{L}\p{N}][\p{L}\p{N}'-]*/gu) ?? []));
    expect([...words].filter((w) => !soundOf(w))).toEqual([]);
  });
  it('enlaza y reduce al hablar de corrido', () => {
    expect(pronounce('I am going to turn it off.').natural).toBe('áim góuin-ta teen‿it‿of');
  });
  it('interpreta read y the según el uso de la frase', () => {
    expect(pronounce('I read the newspaper last week.').slow[1].sound).toBe('red');
    expect(pronounce('I will have read it.').slow[3].sound).toBe('red');
    expect(pronounce('I wanted to read it yesterday.').slow[3].sound).toBe('riid');
    expect(pronounce('I read the newspaper on Sunday.', true).slow[1].sound).toBe('red');
    expect(pronounce('the university').natural).toMatch(/^de /);
    expect(pronounce('the hour').natural).toMatch(/^di /);
    expect(pronounce('four').natural).toBe('foo');
  });
});

describe('planificador', () => {
  it('sube y baja el dominio', () => {
    expect(mastery(updateSkill(undefined, 'right', 1))).toBeGreaterThan(0.5);
    expect(mastery(updateSkill(undefined, 'wrong', 1))).toBeLessThan(0.5);
  });
  it('prioriza el tema flojo', () => {
    const now = 1_000_000;
    let good = updateSkill(undefined, 'right', now), bad = updateSkill(undefined, 'wrong', now);
    for (let i = 0; i < 8; i++) [good, bad] = [updateSkill(good, 'right', now), updateSkill(bad, 'wrong', now)];
    const rng = seeded(3);
    const picks = Array.from({ length: 500 }, () => chooseTopic(['a', 'b'], { a: good, b: bad }, undefined, now, rng));
    expect(picks.filter((p) => p === 'b').length).toBeGreaterThan(420);
  });
  it('devuelve el error unas consignas después', () => {
    const q = scheduleRetry([], 'u1', 'u1.0', 10);
    expect(dueRetry(q, 12, ['u1'])).toBeUndefined();
    expect(dueRetry(q, 14, ['u1'])?.patternId).toBe('u1.0');
  });
  it('espacia las palabras acertadas y trae primero las vencidas', () => {
    const first = reviewWord(undefined, 'right', 0);
    expect(reviewWord(reviewWord(first, 'right', 0), 'right', 0).interval).toBeGreaterThan(first.interval);
    const words = [{ id: 'a' }, { id: 'b' }];
    expect(nextWord(words, { b: { ease: 2.5, interval: 1, reps: 1, due: 5 } }, undefined, 10, seeded(1)).id).toBe('b');
  });
  it('mantiene una palabra dudosa cerca sin incrementar su dominio', () => {
    const first = reviewWord(undefined, 'close', 0);
    expect(reviewWord(first, 'close', 0)).toMatchObject({ reps: 0, due: 600_000 });
  });
  it('conserva un repaso acertado para comprobarlo varios días después', () => {
    const target = { topicId: 'u2', patternId: 'u2.0', after: 0, direction: 'en-es' as const };
    const failed = updateRetries([], target, 'wrong', 1, 100);
    expect(dueRetry(failed, 4, ['u2'], 100, 'en-es')).toBeUndefined();
    expect(dueRetry(failed, 5, ['u2'], 100, 'es-en')).toBeUndefined();
    const next = updateRetries(failed, target, 'right', 5, 100);
    expect(next[0].dueAt).toBe(100 + 3 * 86_400_000);
  });
});

describe('corrección: errores tontos', () => {
  it('"one" pronombre no se vuelve el número 1', () => {
    const result = correct('that pizza is better than previous', ['This pizza is better than the last one.'], 'en');
    const text = JSON.stringify(result);
    expect(text).not.toContain('«1»');
    expect(result.tokens.some((t) => t.expected === '1')).toBe(false);
    expect(correct('I have 1 apple', ['I have one apple.'], 'en').verdict).toBe('perfect');
  });
  it('acepta contracciones sin apóstrofe', () => {
    for (const [answer, ref] of [['She isnt here', "She isn't here."], ['I dont know', "I don't know."], ['Im tired', "I'm tired."], ['They arent ready', 'They are not ready.'], ['Its raining', "It's raining."], ['I cant go', 'I cannot go.'], ['Were happy', "We're happy."]] as const) {
      expect(correct(answer, [ref], 'en').verdict, answer).toBe('perfect');
    }
  });
  it('muestra la palabra tal cual la escribió el modelo', () => {
    const result = correct('my mom is here', ['My mum is here.', 'My mom is home.'], 'en');
    expect(result.tokens.every((t) => t.expected !== 'mum')).toBe(true);
  });
});
