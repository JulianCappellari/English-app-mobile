import { describe, expect, it } from 'vitest';
import { CONCEPTS, conceptById } from '../src/content/lab-concepts';
import { seedFindings, seedLab } from '../src/content/lab-seed';
import { SHEETS } from '../src/content/lab-words';
import { analyzeAnswer, consultedFindings } from '../src/domain/lab/analyze';
import { analyzeImport, splitSolved } from '../src/domain/lab/importer';
import {
  addFindings, confirmItem, emptyLab, isDue, markPracticeHelp, priority, recordReview, removeOccurrence, sessionItems, summary, voidReview,
  type Difficulty, type Finding, type Lab, type ReviewInput,
} from '../src/domain/lab/model';
import { evaluate, needsMeaning, nextTask, parsePractice, tasksFor } from '../src/domain/lab/tasks';
import { documentXml, markBold, paragraphsFromXml } from '../src/services/docx';
import { soundOf } from '../src/domain/pronounce';
import { practiceFindings, recordPractice, type PracticeEvent } from '../src/services/lab';
import { initialState, parseBackup, sanitize } from '../src/services/storage';

const DAY = 86_400_000;
const START = Date.UTC(2026, 11, 6, 12);
const source = { origin: 'ex:test', sentence: 'frase' };
const concepts = (findings: Finding[]) => findings.map((finding) => finding.conceptId).filter(Boolean);
const first = (lab: Lab): Difficulty => lab.items[0];
const review = (id: string, extra: Partial<ReviewInput> = {}): ReviewInput =>
  ({ id, activity: 'sentence', context: id, answer: 'x', outcome: 'right', help: false, ms: 1000, ...extra });
const one = (): Lab => addFindings(emptyLab(), analyzeAnswer('He has retired since five years ago', ['He retired five years ago.'], { origin: 'doc', sentence: 's' }).findings.slice(0, 1), 'a', START);

describe('detección', () => {
  it('separa varias dificultades en una sola frase', () => {
    const { findings } = analyzeAnswer("He've retired since five years ago", ['He retired five years ago.'], source);
    expect(concepts(findings)).toEqual(expect.arrayContaining(['since-for-ago', 'agreement']));
    expect(new Set(findings.map((finding) => finding.key)).size).toBe(findings.length);
    expect(findings.length).toBeGreaterThanOrEqual(2);
  });

  it('no inventa errores en una respuesta correcta ni en variantes', () => {
    expect(analyzeAnswer('He retired five years ago.', ['He retired five years ago.'], source).findings).toEqual([]);
    expect(analyzeAnswer('My mom likes the color', ['My mum likes the colour.'], source).findings).toEqual([]);
    expect(analyzeAnswer("I'm late", ['I am late.'], source).findings).toEqual([]);
  });

  it('no marca como error una construcción que la referencia también usa', () => {
    expect(concepts(analyzeAnswer('Does he have a car', ['Does he have a car?'], source).findings)).toEqual([]);
    expect(concepts(analyzeAnswer('I know he will have right to vote', [], source).findings)).toEqual([]);
  });

  it('deja para revisar una palabra distinta que puede ser un sinónimo', () => {
    const { findings } = analyzeAnswer('She has a gorgeous garden', ['She has a lovely garden.'], source);
    expect(findings.map((finding) => finding.occurrence.confidence)).toEqual(['low']);
    expect(first(addFindings(emptyLab(), findings, 'a', START)).nature).toBe('pending');
  });

  it('un tipeo es ortografía y pesa menos que una estructura', () => {
    const typo = analyzeAnswer('This is a beautifull house', ['This is a beautiful house.'], source).findings;
    expect(typo[0].category).toBe('spelling');
    const lab = addFindings(addFindings(emptyLab(), typo, 'a', START), analyzeAnswer('I live here since two years', [], source).findings, 'b', START);
    const [spelling, structure] = lab.items;
    expect(priority(structure, lab.items, START)).toBeGreaterThan(priority(spelling, lab.items, START) * 3);
  });
});

describe('lo consultado', () => {
  it('se guarda aunque esté bien escrito', () => {
    const lab = addFindings(emptyLab(), consultedFindings(['bargain'], source), 'a', START);
    expect(first(lab).occurrences.map((o) => o.kind)).toEqual(['consulted']);
    expect(first(lab).type).toBe('vocabulary');
  });

  it('puede ser a la vez consultado y erróneo, con la forma corregida', () => {
    const { fixes } = analyzeAnswer('He lived along', ['He lived alone.'], source);
    const lab = addFindings(emptyLab(), consultedFindings(['lived along'], source, fixes), 'a', START);
    expect(lab.items).toHaveLength(1);
    expect(first(lab).title).toBe('lived alone');
    expect(first(lab).occurrences.map((o) => o.kind).sort()).toEqual(['consulted', 'error']);
  });

  it('la práctica común registra errores y marcas sin duplicar al repetir el guardado', () => {
    const exercise = { id: 'e1', topicId: 'u1', patternId: 'u1.curated', kind: 'sentence' as const, en: ['I have lived here for two years.'], es: ['Vivo acá desde hace dos años.'] };
    const event = { exercise, direction: 'es-en' as const, answers: [{ text: 'I live here since two years', references: exercise.en }], marks: ['here'], clean: false };
    const once = recordPractice(emptyLab(), event, 'turn', START);
    expect(recordPractice(once, event, 'turn', START)).toEqual(once);
    expect(once.items.map((item) => item.conceptId)).toContain('since-for-ago');
    expect(once.items.some((item) => item.title === 'here')).toBe(true);
  });
});

describe('repaso espaciado', () => {
  it('recalcula la agenda si se anula un error antiguo después de otro repaso', () => {
    const start = one();
    const id = first(start).id;
    const initial = recordReview(start, id, review('first'), START + DAY);
    const wrong = recordReview(initial, id, review('wrong', { outcome: 'wrong' }), START + 2 * DAY);
    const reviewed = recordReview(wrong, id, review('later'), START + 8 * DAY);
    const expected = recordReview(initial, id, review('later'), START + 8 * DAY);
    const undone = voidReview(reviewed, id, 'wrong');
    expect(first(undone).srs).toEqual(first(expected).srs);
    expect(first(undone).reviews.find((entry) => entry.id === 'later')?.before).toEqual(first(initial).srs);

    const falseDetection = addFindings(initial, analyzeAnswer('I live here since two years', [], source).findings, 'wrong-mark', START + 2 * DAY);
    const afterDetection = recordReview(falseDetection, id, review('later'), START + 8 * DAY);
    const revised = removeOccurrence(afterDetection, id, first(falseDetection).occurrences[0].id);
    expect(first(revised).srs).toEqual(first(expected).srs);
  });

  it('retira el crédito autónomo de una respuesta que se marcó con ayuda después', () => {
    const start = one();
    const id = first(start).id;
    const initial = recordReview(start, id, review(`turn:${id}`), START + DAY);
    const revised = markPracticeHelp(initial, 'turn');
    expect(first(revised).reviews[0]).toMatchObject({ help: true, autonomous: false });
    expect(first(revised).srs.wins).toEqual([]);
  });
  it('detecta una dificultad existente en lugar de duplicarla', () => {
    const lab = addFindings(one(), analyzeAnswer('I live here since two years', [], source).findings, 'b', START);
    expect(lab.items.filter((item) => item.conceptId === 'since-for-ago')).toHaveLength(1);
  });

  it('domina sólo con aciertos autónomos en días y contextos distintos', () => {
    let lab = one();
    const id = first(lab).id;
    let now = START + DAY;
    for (const context of ['a', 'b', 'c', 'd']) {
      lab = recordReview(lab, id, review(context), now);
      if (context !== 'd') expect(first(lab).srs.state).not.toBe('mastered');
      now = first(lab).srs.due + 60_000;
    }
    expect(first(lab).srs.state).toBe('mastered');
  });

  it('con ayuda o repitiendo la misma frase no cuenta como recordado', () => {
    let lab = one();
    const id = first(lab).id;
    lab = recordReview(lab, id, review('a', { help: true }), START + DAY);
    expect(first(lab).reviews[0].autonomous).toBe(false);
    expect(first(lab).srs.wins).toEqual([]);
    lab = recordReview(lab, id, review('b', { context: 'a' }), START + 2 * DAY - 3_600_000);
    expect(first(lab).reviews[0].autonomous).toBe(false);
  });

  it('un acierto adelantado no avanza la agenda', () => {
    let lab = one();
    const id = first(lab).id;
    lab = recordReview(lab, id, review('a'), START + DAY);
    const due = first(lab).srs.due;
    lab = recordReview(lab, id, review('b'), START + DAY + 1000);
    expect(first(lab).srs.due).toBe(due);
    expect(first(lab).srs.wins).toHaveLength(1);
  });

  it('un error devuelve lo dominado a la práctica, y se puede deshacer', () => {
    let lab = one();
    const id = first(lab).id;
    let now = START + DAY;
    for (const context of ['a', 'b', 'c', 'd']) {
      lab = recordReview(lab, id, review(context), now);
      now = first(lab).srs.due + 60_000;
    }
    const mastered = first(lab).srs;
    const wrong = recordReview(lab, id, review('e', { outcome: 'wrong' }), now);
    expect(first(wrong).srs.state).toBe('relapsed');
    expect(first(voidReview(wrong, id, 'e')).srs).toEqual(mastered);

    const again = addFindings(lab, analyzeAnswer('I live here since two years', [], source).findings, 'z', now);
    expect(first(again).srs.state).toBe('relapsed');
    expect(first(removeOccurrence(again, id, first(again).occurrences[0].id)).srs).toEqual(mastered);
  });

  it('lo pendiente no entra en las sesiones hasta confirmarlo', () => {
    const lab = addFindings(emptyLab(), analyzeAnswer('She has a gorgeous garden', ['She has a lovely garden.'], source).findings, 'a', START);
    expect(sessionItems(lab, 'smart', START)).toEqual([]);
    expect(sessionItems(confirmItem(lab, first(lab).id), 'smart', START)).toHaveLength(1);
  });
});

describe('contenido y consignas', () => {
  it('una confusión de significado en EN→ES vuelve con una consigna nueva en el mismo sentido', () => {
    const exercise = { id: 'probe', topicId: 'u2', patternId: 'u2.0', kind: 'sentence' as const, en: ["I didn't go to the cinema yesterday."], es: ['No fui al cine ayer.'] };
    const event: PracticeEvent = { exercise, direction: 'en-es', clean: false, marks: [], answers: [{ text: 'Fui al cine ayer.', references: exercise.es }] };
    expect(practiceFindings(event)[0]).toMatchObject({ key: 'understand:negation', nature: 'confirmed' });
    const lab = recordPractice(emptyLab(), event, 'turn', START);
    expect(sessionItems(lab, 'grammar', START)).toEqual([]);
    expect(sessionItems(lab, 'understanding', START)).toHaveLength(1);
    const task = nextTask(first(lab))!;
    expect(task.lang).toBe('es');
    expect(task.prompt).not.toBe(exercise.en[0]);
    expect(evaluate(task, task.accepted[0]).outcome).toBe('right');
  });

  it('pide el significado al importar una expresión sin contexto y la vuelve practicable cuando se completa', () => {
    const candidate = analyzeImport({ name: 'Ejemplo ficticio', mine: 'I would like **a seat beside you**.', model: '', spanish: '' })[0];
    expect(needsMeaning(candidate.finding)).toBe(true);
    const finding = { ...candidate.finding, meaning: 'un asiento a tu lado' };
    expect(needsMeaning(finding)).toBe(false);
    const lab = addFindings(emptyLab(), [finding], 'import', START);
    expect(nextTask(first(lab))?.prompt).toBe(finding.meaning);
    const example = { id: 'context', key: first(lab).key, es: 'Hay un asiento a tu lado.', en: ['There is a seat beside you.'], at: START };
    expect(tasksFor(first(lab), [example]).some((task) => task.prompt === example.es)).toBe(true);
  });

  it('conserva una pista bilingüe del ejercicio si la expresión consultada aún no tiene significado propio', () => {
    const exercise = { id: 'context', topicId: 'u2', patternId: 'u2.0', kind: 'sentence' as const, en: ['I would like a seat beside you.'], es: ['Quisiera un asiento a tu lado.'] };
    const event: PracticeEvent = { exercise, direction: 'en-es', clean: false, marks: ['a seat beside you'], answers: [] };
    const lab = recordPractice(emptyLab(), event, 'turn', START);
    expect(nextTask(first(lab))).toMatchObject({ prompt: exercise.es[0], original: true });
  });
  it('cada ejercicio propio acepta su respuesta modelo y sus variantes', () => {
    for (const practice of [...CONCEPTS.map((c) => c.practice), ...SHEETS.map((s) => s.practice)]) {
      for (const line of parsePractice(practice)) {
        for (const answer of line.accepted) {
          expect(evaluate({ ...line, itemId: 'x' }, answer).outcome, answer).toBe('right');
        }
      }
    }
  });

  it('la parte clave de cada ejercicio está en la respuesta modelo', () => {
    for (const practice of [...CONCEPTS.map((c) => c.practice), ...SHEETS.map((s) => s.practice)]) {
      for (const line of parsePractice(practice).filter((task) => task.keys.length > 0)) {
        // Con una palabra de más la frase deja de ser perfecta y decide la parte clave.
        const result = evaluate({ ...line, itemId: 'x', accepted: [line.accepted[0]] }, line.accepted[0] + ' honestly really');
        expect(result.outcome, line.accepted[0]).not.toBe('wrong');
      }
    }
  });

  it('evalúa la estructura practicada, no la frase literal', () => {
    const [task] = parsePractice('Estudio inglés desde hace dos años.|I have studied English for two years.|have studied/have been studying ; for two years');
    const ask = (answer: string) => evaluate({ ...task, itemId: 'x' }, answer);
    expect(ask("I've studied English for two years").outcome).toBe('right');
    expect(ask('I have been studying the English language for two years').outcome).not.toBe('wrong');
    expect(ask('I study English since two years').outcome).toBe('wrong');
  });

  it('no repite la última consigna ni la frase original', () => {
    let lab = one();
    const seen = new Set<string>();
    let now = START + DAY;
    for (let i = 0; i < 6; i++) {
      const task = nextTask(first(lab))!;
      expect(seen.has(task.context)).toBe(false);
      seen.add(task.context);
      lab = recordReview(lab, first(lab).id, review(String(i), { context: task.context }), now);
      now += 2 * DAY;
    }
  });

  it('todo lo del banco inicial se puede practicar', () => {
    const lab = seedLab(emptyLab(), START);
    const stuck = lab.items.filter((item) => !tasksFor(item).length).map((item) => item.title);
    expect(stuck).toEqual([]);
  });

  it('las fichas tienen pronunciación y los británico/americano no son errores', () => {
    const words = SHEETS.flatMap((sheet) => [sheet.en, sheet.example[0]]).join(' ').toLowerCase().match(/[a-z'-]+/g)!;
    expect([...new Set(words)].filter((word) => !soundOf(word))).toEqual([]);
    expect(analyzeAnswer('My neighbors organized a theater trip', ['My neighbours organised a theatre trip.'], source).findings).toEqual([]);
  });

  it('cada estructura mencionada existe', () => {
    for (const finding of seedFindings()) if (finding.conceptId) expect(conceptById(finding.conceptId)).toBeDefined();
  });
});

describe('banco inicial y resumen', () => {
  it('se carga una vez, sin claves repetidas, y respeta lo borrado', () => {
    const lab = seedLab(emptyLab(), START);
    expect(new Set(lab.items.map((item) => item.key)).size).toBe(lab.items.length);
    expect(seedLab({ ...lab, items: [] }, START).items).toEqual([]);
  });

  it('distingue error, consulta, ambas, naturalidad y pendiente', () => {
    const lab = seedLab(emptyLab(), START);
    const kinds = (title: string) => lab.items.find((item) => item.title === title)!.occurrences.map((o) => o.kind).sort();
    expect(kinds('live alone')).toEqual(['consulted', 'error']);
    expect(kinds('neither does Julia')).toEqual(['consulted', 'error']);
    expect(kinds('a bargain')).toEqual(['consulted']);
    expect(lab.items.find((item) => item.title === 'kept the receipt')!.nature).toBe('naturalness');
    expect(lab.items.find((item) => item.title === 'quit smoking')!.nature).toBe('pending');
    expect(lab.items.every((item) => item.occurrences.every((o) => o.sentence))).toBe(true);
  });

  it('sólo informa datos reales', () => {
    const empty = summary(emptyLab(), START);
    expect(empty.pending + empty.due + empty.mastered).toBe(0);
    expect(empty.weeks.every((week) => week.total === 0)).toBe(true);
    const lab = seedLab(emptyLab(), START);
    expect(summary(lab, START).due).toBe(lab.items.filter((item) => isDue(item, START)).length);
  });
});

describe('persistencia', () => {
  const full = () => {
    let lab = seedLab(emptyLab(), START);
    lab = recordReview(lab, first(lab).id, review('a'), START + DAY);
    return { ...initialState(), lab };
  };

  it('sobrevive a guardar y volver a abrir', () => {
    const state = full();
    expect(sanitize(JSON.parse(JSON.stringify(state))).lab).toEqual(JSON.parse(JSON.stringify(state.lab)));
    expect(() => parseBackup(JSON.parse(JSON.stringify(state)))).not.toThrow();
  });

  it('acepta respaldos anteriores y rechaza datos alterados', () => {
    const { lab: _, ...old } = initialState();
    expect(parseBackup(old).lab).toEqual(emptyLab());
    const broken = JSON.parse(JSON.stringify(full()));
    broken.lab.items[0].srs.state = 'genio';
    expect(() => parseBackup(broken)).toThrow();
    expect(sanitize(broken).lab.items).toHaveLength(broken.lab.items.length - 1);
  });
});

// ---------- Importación ----------
const xml = (paragraphs: [string, boolean?][][]) => '<w:document><w:body>' + paragraphs.map((runs) =>
  '<w:p>' + runs.map(([text, bold]) => `<w:r>${bold ? '<w:rPr><w:b/><w:bCs/></w:rPr>' : ''}<w:t xml:space="preserve">${text}</w:t></w:r>`).join('') + '</w:p>').join('') + '</w:body></w:document>';

async function zip(name: string, content: string): Promise<ArrayBuffer> {
  const encoder = new TextEncoder();
  const file = encoder.encode(name);
  const data = new Uint8Array(await new Response(new Blob([encoder.encode(content)]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
  const local = new Uint8Array(30 + file.length + data.length);
  const l = new DataView(local.buffer);
  l.setUint32(0, 0x04034b50, true); l.setUint16(8, 8, true); l.setUint32(18, data.length, true); l.setUint16(26, file.length, true);
  local.set(file, 30); local.set(data, 30 + file.length);
  const central = new Uint8Array(46 + file.length);
  const c = new DataView(central.buffer);
  c.setUint32(0, 0x02014b50, true); c.setUint16(10, 8, true); c.setUint32(20, data.length, true); c.setUint16(28, file.length, true);
  central.set(file, 46);
  const end = new Uint8Array(22);
  const e = new DataView(end.buffer);
  e.setUint32(0, 0x06054b50, true); e.setUint16(10, 1, true); e.setUint32(16, local.length, true);
  return new Blob([local, central, end]).arrayBuffer();
}

describe('importación', () => {
  it('lee un .docx comprimido y conserva la negrita', async () => {
    const buffer = await zip('word/document.xml', xml([[['La mudanza', true]], [['He '], ['lived', true], [' ', true], ['along', true], [' &amp; sad.']]]));
    expect(paragraphsFromXml(await documentXml(buffer))).toEqual(['**La mudanza**', 'He **lived along** & sad.']);
  });

  it('rechaza lo que no es un .docx', async () => {
    await expect(documentXml(new ArrayBuffer(64))).rejects.toThrow();
  });

  it('no deja espacios dentro de las marcas', () => {
    expect(markBold([{ text: 'a ', bold: false }, { text: 'bargain ', bold: true }, { text: 'here', bold: false }])).toBe('a **bargain** here');
  });

  it('separa un documento resuelto en traducción y corrección', () => {
    const solved = splitSolved('A move\nI wake up earlier today\nMy boss tell me yesterday\nI woke up earlier today.\nMy boss told me yesterday.');
    expect(solved).toEqual({ mine: 'I wake up earlier today\nMy boss tell me yesterday', model: 'I woke up earlier today.\nMy boss told me yesterday.' });
    expect(splitSolved('Only one paragraph.\nA totally different thing.')).toBeNull();
  });

  it('con negritas y corrección propone candidatos sin tomar títulos como dudas', () => {
    const found = analyzeImport({
      name: 'Parte 1', spanish: 'Vive solo desde hace dos años. Fue una ganga.',
      mine: '**Parte 1**\nHe lives **along** since two years. It was a **bargain**.',
      model: 'He has lived alone for two years. It was a bargain.',
    });
    const consulted = found.filter((c) => c.finding.occurrence.kind === 'consulted').map((c) => c.finding.title);
    expect(consulted).toEqual(['alone', 'bargain']);
    expect(found.some((c) => c.finding.conceptId === 'since-for-ago' && c.selected)).toBe(true);
  });

  it('sin formato ni corrección no inventa errores', () => {
    expect(analyzeImport({ name: '', spanish: '', mine: 'I went to the park yesterday. It was nice.', model: '' })).toEqual([]);
  });

  it('lo dudoso llega sin marcar para que lo revises', () => {
    const found = analyzeImport({ name: '', spanish: '', mine: 'She has a gorgeous garden.', model: 'She has a lovely garden.' });
    expect(found.every((candidate) => !candidate.selected)).toBe(true);
  });
});
