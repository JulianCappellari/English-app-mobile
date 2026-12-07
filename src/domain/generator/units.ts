import { chance, pick } from '../rng';
import {
  activity, subject, forAll, esVP, esInf, esGer, esPart, esFutures, clitic, enBase, enS, enPast, enPP, enIng, be, was, have, doAux,
  sentence, question, pregunta, join, v, isFemale, type Pattern, type Who,
} from './helpers';

const HABITS = [
  ['every day', 'todos los días'], ['on Mondays', 'los lunes'], ['on Saturdays', 'los sábados'],
  ['at weekends', 'los fines de semana'], ['once a week', 'una vez por semana'], ['twice a month', 'dos veces por mes'],
];
const FREQ = [['always', 'siempre'], ['usually', 'normalmente'], ['often', 'seguido'], ['sometimes', 'a veces'], ['never', 'nunca']];
const NOW = [['now', 'ahora'], ['at the moment', 'en este momento'], ['right now', 'ahora mismo']];
const PAST = [
  ['yesterday', 'ayer'], ['last week', 'la semana pasada'], ['two days ago', 'hace dos días'],
  ['on Sunday', 'el domingo'], ['last Friday', 'el viernes pasado'], ['three weeks ago', 'hace tres semanas'],
];
const FUTURE = [
  ['tomorrow', 'mañana'], ['next week', 'la semana que viene'], ['this weekend', 'este fin de semana'],
  ['on Friday', 'el viernes'], ['next Sunday', 'el domingo que viene'], ['after class', 'después de clase'],
];
const INTERRUPTIONS = [
  ['the phone rang', 'sonó el teléfono'], ['the lights went out', 'se cortó la luz'],
  ['somebody knocked on the door', 'alguien golpeó la puerta'], ['it started to rain', 'empezó a llover'],
  ['the alarm went off', 'sonó la alarma'], ['you called me', 'me llamaste'], ['the baby woke up', 'se despertó el bebé'],
];
// EN presente | EN pasado | ES presente | ES subjuntivo imperfecto | ES subjuntivo presente
const CONDITIONS = [
  ['it rains', 'it rained', 'llueve', 'lloviera', 'llueva'],
  ['it is sunny', 'it was sunny', 'hay sol', 'hubiera sol', 'haya sol'],
  ['there is time', 'there was time', 'hay tiempo', 'hubiera tiempo', 'haya tiempo'],
  ['the weather is nice', 'the weather was nice', 'el clima está lindo', 'el clima estuviera lindo', 'el clima esté lindo'],
];
const QUESTION_WORDS = [['where', 'dónde'], ['when', 'cuándo'], ['why', 'por qué']];
const asked = (forms: (w: Who) => string) => (w: Who) => [pregunta(w.subject, forms(w)), pregunta(forms(w), w.subject)];

const presentSimple: Pattern = (rng) => {
  const s = subject(rng), a = activity(rng), [t, et] = pick(rng, HABITS);
  const kind = pick(rng, ['+', '-', '?']);
  if (kind === '+') return { en: [sentence(s.en, enS(a, s), t)], es: forAll(s, (w) => [sentence(w.subject, esVP(a, 'pres', w), et), sentence(et, w.subject, esVP(a, 'pres', w))]) };
  if (kind === '-') return { en: [sentence(s.en, doAux(s), 'not', enBase(a), t)], es: forAll(s, (w) => sentence(w.subject, 'no', esVP(a, 'pres', w), et)) };
  return { en: [question(doAux(s), s.en, enBase(a), t)], es: forAll(s, asked((w) => join(esVP(a, 'pres', w), et))) };
};

const frequency: Pattern = (rng) => {
  const s = subject(rng), a = activity(rng), [f, ef] = pick(rng, FREQ);
  return {
    en: [sentence(s.en, f, enS(a, s))],
    es: forAll(s, (w) => (f === 'often' ? ['seguido', 'a menudo'] : [ef]).flatMap((adv) => {
      const before = sentence(w.subject, adv, esVP(a, 'pres', w)), after = sentence(w.subject, esVP(a, 'pres', w), adv);
      return f === 'often' ? [after, before] : [before, after];
    })),
    tip: 'El adverbio de frecuencia va antes del verbo principal.',
  };
};

const whQuestion: Pattern = (rng) => {
  const s = subject(rng), a = activity(rng, (x) => x.place), [q, eq] = pick(rng, QUESTION_WORDS);
  return {
    en: [question(q, doAux(s), s.en, enBase(a))],
    es: forAll(s, (w) => [pregunta(eq, esVP(a, 'pres', w), w.subject), pregunta(eq, w.subject, esVP(a, 'pres', w))]),
    tip: 'Orden: palabra interrogativa + auxiliar + sujeto + verbo base.',
  };
};

const indirectQuestion: Pattern = (rng) => {
  const s = subject(rng, (x) => x.third), a = activity(rng, (x) => x.place), [q, eq] = pick(rng, QUESTION_WORDS);
  return {
    en: [question('do you know', q, s.en, enS(a, s))],
    es: ['sabés', 'sabes', 'sabe', 'saben'].flatMap((know) =>
      forAll(s, (w) => [pregunta(know, eq, esVP(a, 'pres', w), w.subject), pregunta(know, eq, w.subject, esVP(a, 'pres', w))])),
    tip: 'En la pregunta indirecta no va do/does: el orden es de afirmación.',
  };
};

const presentContinuous: Pattern = (rng) => {
  const s = subject(rng), a = activity(rng, (x) => x.durative), [t, et] = pick(rng, NOW);
  const neg = chance(rng, 0.3);
  return {
    en: [sentence(s.en, be(s), neg && 'not', enIng(a), t)],
    es: forAll(s, (w) => [sentence(w.subject, neg && 'no', v('estar', 'pres', w), esGer(a, w), et), sentence(et, w.subject, neg && 'no', v('estar', 'pres', w), esGer(a, w))]),
  };
};

const pastSimple: Pattern = (rng) => {
  const s = subject(rng), a = activity(rng), [t, et] = pick(rng, PAST);
  const kind = pick(rng, ['+', '-', '?']);
  if (kind === '+') return {
    en: [sentence(s.en, enPast(a), t)],
    es: forAll(s, (w) => [sentence(w.subject, esVP(a, 'pret', w), et), sentence(et, w.subject, esVP(a, 'pret', w))]),
    pastRead: a.verb === 'read',
  };
  if (kind === '-') return { en: [sentence(s.en, 'did not', enBase(a), t)], es: forAll(s, (w) => [sentence(w.subject, 'no', esVP(a, 'pret', w), et), sentence(et, w.subject, 'no', esVP(a, 'pret', w))]) };
  return { en: [question('did', s.en, enBase(a), t)], es: forAll(s, asked((w) => join(esVP(a, 'pret', w), et))) };
};

const interrupted: Pattern = (rng) => {
  const s = subject(rng), a = activity(rng, (x) => x.durative);
  const [i, ei] = pick(rng, INTERRUPTIONS.filter(([x]) => !(s.isYou && x.startsWith('you'))));
  return {
    en: [sentence(s.en, was(s), enIng(a), 'when', i), sentence('when', i + ',', s.en, was(s), enIng(a))],
    es: forAll(s, (w) => [sentence(w.subject, v('estar', 'impf', w), esGer(a, w), 'cuando', ei), sentence('cuando', ei + ',', w.subject, v('estar', 'impf', w), esGer(a, w))]),
    tip: 'La acción larga va en Past Continuous; la que interrumpe, en Past Simple.',
  };
};

const goingTo: Pattern = (rng) => {
  const s = subject(rng), a = activity(rng), [t, et] = pick(rng, FUTURE);
  const plan = (w: Who, neg = false) => join(neg && 'no', v('ir', 'pres', w), 'a', esInf(a, w), et);
  const kind = pick(rng, ['+', '-', '?']);
  if (kind === '?') return { en: [question(be(s), s.en, 'going to', enBase(a), t)], es: forAll(s, asked((w) => plan(w))), hint: 'Objetivo: be going to para un plan o una intención.' };
  const neg = kind === '-';
  return {
    en: [sentence(s.en, be(s), neg && 'not', 'going to', enBase(a), t), ...(!neg && a.durative ? [sentence(s.en, be(s), enIng(a), t)] : [])],
    es: forAll(s, (w) => [sentence(w.subject, plan(w, neg)), sentence(et, w.subject, neg && 'no', v('ir', 'pres', w), 'a', esInf(a, w))]),
    hint: 'Objetivo: be going to para un plan o una intención.',
  };
};

const arrangement: Pattern = (rng) => {
  const s = subject(rng), a = activity(rng, (x) => x.durative), [t, et] = pick(rng, FUTURE);
  return {
    en: [sentence(s.en, be(s), enIng(a), t), sentence(s.en, be(s), 'going to', enBase(a), t)],
    es: forAll(s, (w) => [sentence(w.subject, v('ir', 'pres', w), 'a', esInf(a, w), et), sentence(w.subject, esVP(a, 'pres', w), et)]),
    tip: 'Present Continuous con valor de futuro: algo ya organizado.',
    hint: 'Objetivo: Present Continuous para un plan ya organizado.',
  };
};

const perfect: Pattern = (rng) => {
  const s = subject(rng), a = activity(rng);
  const kind = pick(rng, ['ever', 'never', 'already', 'yet', 'just']);
  const forms = (w: Who) => [join(clitic(a, w), v('haber', 'pres', w), esPart(a)), esVP(a, 'pret', w)];
  if (kind === 'ever') return {
    en: [question(have(s), s.en, 'ever', enPP(a))],
    es: forAll(s, (w) => forms(w).flatMap((f) => [pregunta('alguna vez', w.subject, f), pregunta(w.subject, f, 'alguna vez')])),
  };
  if (kind === 'just') return {
    en: [sentence(s.en, have(s), 'just', enPP(a))],
    es: forAll(s, (w) => [sentence(w.subject, v('acabar', 'pres', w), 'de', esInf(a, w)), sentence(w.subject, 'recién', esVP(a, 'pret', w))]),
  };
  if (kind === 'yet') return {
    en: [sentence(s.en, have(s), 'not', enPP(a), 'yet')],
    es: forAll(s, (w) => forms(w).flatMap((f) => [sentence(w.subject, 'todavía no', f), sentence(w.subject, 'no', f, 'todavía')])),
  };
  const [adv, esAdv] = kind === 'never' ? ['never', 'nunca'] : ['already', 'ya'];
  return {
    en: [sentence(s.en, have(s), adv, enPP(a))],
    es: forAll(s, (w) => forms(w).flatMap((f) => [sentence(w.subject, esAdv, f), sentence(esAdv, w.subject, f)])),
  };
};

const quantifiers: Pattern = (rng) => {
  const [item, esItem, some] = pick(rng, [
    ['milk', 'leche', 'un poco de leche'], ['coffee', 'café', 'un poco de café'],
    ['bread', 'pan', 'un poco de pan'], ['eggs', 'huevos', 'unos huevos'],
    ['apples', 'manzanas', 'unas manzanas'], ['vegetables', 'verduras', 'unas verduras'],
  ]);
  const kind = pick(rng, ['have', 'question', 'negative']);
  if (kind === 'have') return {
    en: [sentence('we have some', item)],
    es: [sentence('tenemos', some), sentence('tenemos', esItem)],
    tip: 'En una afirmación, some indica una cantidad sin especificarla.',
  };
  if (kind === 'question') return {
    en: [question('do we have any', item)],
    es: [pregunta('tenemos', esItem), pregunta(item.endsWith('s') ? 'nos quedan' : 'nos queda', esItem)],
    tip: 'En una pregunta neutral sobre cantidad, suele usarse any.',
  };
  return {
    en: [sentence('we do not have any', item), sentence('we have no', item)],
    es: [sentence('no tenemos', esItem)],
    tip: 'No + sustantivo y not any + sustantivo expresan la misma falta.',
  };
};

const will: Pattern = (rng) => {
  const a = activity(rng), [t, et] = pick(rng, FUTURE);
  const kind = pick(rng, ['think', 'promise', 'shall']);
  const s = subject(rng, (x) => (kind === 'promise' ? !!x.isI : kind === 'shall' ? !!x.isI || x.person === 3 : !x.isI));
  if (kind === 'shall') return {
    en: [question('shall', s.en, enBase(a), t)],
    es: forAll(s, (w) => [pregunta(esVP(a, 'pres', w), et), pregunta(w.person === 3 ? 'qué tal si' : 'querés que', esVP(a, 'pres', w), et)]),
    tip: 'Shall I...? ofrece ayuda; Shall we...? sugiere.',
  };
  if (kind === 'promise') {
    const neg = chance(rng, 0.4);
    return {
      en: [sentence('I promise I', neg ? 'will not' : 'will', enBase(a), t)],
      es: forAll(s, (w) => esFutures(a, w).map((x) => sentence('prometo que', neg && 'no', x, et))),
    };
  }
  return {
    en: [sentence('I think', s.en, 'will', enBase(a), t)],
    es: forAll(s, (w) => esFutures(a, w).map((x) => sentence('creo que', w.subject, x, et))),
  };
};

const VERBS = [
  ['enjoy', 'disfrutar de', 'ing'], ['avoid', 'evitar', 'ing'], ['hate', 'odiar', 'ing'], ['finish', 'terminar de', 'ing'],
  ['want', 'querer', 'to'], ['need', 'necesitar', 'to'], ['decide', 'decidir', 'to'], ['hope', 'esperar', 'to'], ['plan', 'planear', 'to'], ['learn', 'aprender a', 'to'],
];
const verbPatterns: Pattern = (rng) => {
  const s = subject(rng), a = activity(rng);
  const [verb, esVerb, form] = pick(rng, VERBS);
  const [inf, prep] = esVerb.split(' ');
  const head = s.third ? (verb === 'finish' ? 'finishes' : verb + 's') : verb;
  const decided = verb === 'decide';
  const englishHead = decided ? 'decided' : head;
  return {
    en: [sentence(s.en, englishHead, form === 'ing' ? enIng(a) : join('to', enBase(a)))],
    es: forAll(s, (w) => [sentence(w.subject, v(inf, decided ? 'pret' : 'pres', w), prep, esInf(a, w))]),
    tip: form === 'ing' ? `Después de "${verb}" va el verbo con -ing.` : `Después de "${verb}" va to + verbo base.`,
  };
};

const obligation: Pattern = (rng) => {
  const s = subject(rng), a = activity(rng);
  const kind = pick(rng, ['have', 'dont', 'must', 'mustnt']);
  const tener = (neg = false) => forAll(s, (w) => sentence(w.subject, neg && 'no', v('tener', 'pres', w), 'que', esInf(a, w)));
  const deber = (neg = false) => forAll(s, (w) => sentence(w.subject, neg && 'no', v('deber', 'pres', w), esInf(a, w)));
  if (kind === 'have') return { en: [sentence(s.en, have(s), 'to', enBase(a))], es: [...tener(), ...deber()] };
  if (kind === 'dont') return {
    en: [sentence(s.en, doAux(s), 'not have to', enBase(a))],
    es: [...tener(true), ...forAll(s, (w) => sentence(w.subject, 'no', v('necesitar', 'pres', w), esInf(a, w)))],
    tip: "don't have to = no hace falta (no es una prohibición).",
  };
  if (kind === 'must') return { en: [sentence(s.en, 'must', enBase(a))], es: [...deber(), ...tener()] };
  return { en: [sentence(s.en, 'must not', enBase(a))], es: deber(true), tip: "mustn't = está prohibido." };
};

const advice: Pattern = (rng) => {
  const s = subject(rng), a = activity(rng);
  const kind = pick(rng, ['+', '-', 'think']);
  const should = (neg: boolean) => (w: Who) => (['cond', 'pres'] as const).map((t) => join(w.subject, neg && 'no', v('deber', t, w), esInf(a, w)));
  if (kind === 'think') return {
    en: [sentence('I do not think', s.en, 'should', enBase(a))],
    es: forAll(s, (w) => [
      sentence('no creo que', w.subject, w.person === 1 && !w.tu ? 'debas' : ['deba', 'debas', 'deba', 'debamos', 'deban'][w.person], esInf(a, w)),
      ...should(true)(w).map((x) => sentence('creo que', x)),
    ]),
  };
  const neg = kind === '-';
  return { en: [sentence(s.en, neg ? 'should not' : 'should', enBase(a))], es: forAll(s, (w) => should(neg)(w).map((x) => sentence(x))) };
};

const firstConditional: Pattern = (rng) => {
  const s = subject(rng), a = activity(rng), [c, , ec, , subjunctive] = pick(rng, CONDITIONS);
  const unless = chance(rng, 0.25);
  const start = unless ? `a menos que ${subjunctive},` : `si ${ec},`;
  return {
    en: [sentence(unless ? 'unless' : 'if', c + ',', s.en, 'will', enBase(a))],
    es: forAll(s, (w) => [...esFutures(a, w), esVP(a, 'pres', w)].map((x) => sentence(start, w.subject, x))),
    tip: 'Después de if / unless va presente, nunca will.',
  };
};

const secondConditional: Pattern = (rng) => {
  const s = subject(rng), a = activity(rng), [, c, , ec] = pick(rng, CONDITIONS);
  const neg = chance(rng, 0.25), could = !neg && chance(rng, 0.25);
  const forms = c.includes(' was ') ? [c.replace(' was ', ' were '), c] : [c];
  return {
    en: forms.map((condition) => sentence('if', condition + ',', s.en, could ? 'could' : neg ? 'would not' : 'would', enBase(a))),
    es: forAll(s, (w) => [sentence(`si ${ec},`, w.subject, neg && 'no', could ? join(v('poder', 'cond', w), esInf(a, w)) : esVP(a, 'cond', w))]),
    tip: 'Second Conditional: algo imaginario → If + pasado, would + verbo base.',
  };
};

const usedTo: Pattern = (rng) => {
  const s = subject(rng), a = activity(rng);
  const [when, esWhen] = pick(rng, [['', ''], ['before', 'antes'], ['ten years ago', 'hace diez años']]);
  const forms = (neg: boolean) => (w: Who) => [
    join(neg && 'no', v('soler', 'impf', w), esInf(a, w), esWhen),
    join(neg && 'no', esVP(a, 'impf', w), esWhen),
  ];
  const kind = pick(rng, ['+', '-', '?']);
  if (kind === '?') return {
    en: [question('did', s.en, 'use to', enBase(a), when)],
    es: forAll(s, (w) => forms(false)(w).flatMap((f) => [pregunta(w.subject, f), pregunta(f, w.subject)])),
    tip: 'En preguntas: Did you use to...? (sin la d).',
  };
  const neg = kind === '-';
  return { en: [sentence(s.en, neg ? 'did not use to' : 'used to', enBase(a), when)], es: forAll(s, (w) => forms(neg)(w).map((f) => sentence(w.subject, f))) };
};

const might: Pattern = (rng) => {
  const s = subject(rng), a = activity(rng), [t, et] = pick(rng, FUTURE);
  const neg = chance(rng, 0.35);
  const may = chance(rng, 0.3) ? 'may' : 'might';
  return {
    en: [may, may === 'may' ? 'might' : 'may'].map((modal) => sentence(s.en, modal, neg && 'not', enBase(a), t)),
    es: forAll(s, (w) => ['quizás', 'tal vez', 'a lo mejor'].flatMap((head) =>
      [...esFutures(a, w), esVP(a, 'pres', w)].map((x) => sentence(head, w.subject, neg && 'no', x, et)))),
    tip: 'might / may + verbo base = quizás.',
  };
};

const pastPerfect: Pattern = (rng) => {
  const s = subject(rng, (x) => !x.isI), a = activity(rng);
  const [start, es] = pick(rng, [['when I arrived', 'cuando llegué'], ['when I called', 'cuando llamé'], ['when I got there', 'cuando llegué ahí'], ['before the party started', 'antes de que empezara la fiesta']]);
  return {
    en: [sentence(start + ',', s.en, 'had already', enPP(a))],
    es: forAll(s, (w) => {
      const vp = join(clitic(a, w), v('haber', 'impf', w), esPart(a));
      return [sentence(es + ',', w.subject, 'ya', vp), sentence(es + ',', 'ya', vp, w.subject)];
    }),
    tip: 'had + participio: pasó antes de otro hecho pasado.',
  };
};

const reported: Pattern = (rng) => {
  const s = subject(rng, (x) => x.third), a = activity(rng, (x) => x.durative), [t, et] = pick(rng, HABITS);
  const kind = pick(rng, ['pres', 'cont', 'will', 'can'] as const);
  const [said, dijo] = chance(rng, 0.5) ? ['said', 'dijo'] : ['told me', 'me dijo'];
  const pron = isFemale(s) ? 'she' : 'he';
  const w: Who = { person: 2, tu: false, subject: '' };
  const [enClause, esClause] = {
    pres: [join(enPast(a), t), join(esVP(a, 'impf', w), et)],
    cont: [join('was', enIng(a)), join(v('estar', 'impf', w), esGer(a, w))],
    will: [join('would', enBase(a), t), join(esVP(a, 'cond', w), et)],
    can: [join('could', enBase(a)), join(v('poder', 'impf', w), esInf(a, w))],
  }[kind];
  return {
    en: [sentence(s.en, said, 'that', pron, enClause), sentence(s.en, said, pron, enClause)],
    es: [sentence(s.es, dijo, 'que', esClause)],
    tip: 'say sin persona (He said...), tell con persona (He told me...).',
  };
};

export const UNIT_PATTERNS: Record<string, Pattern[]> = {
  u1: [presentSimple, frequency, whQuestion, indirectQuestion, presentContinuous],
  u2: [pastSimple, interrupted],
  u3: [goingTo, arrangement],
  u4: [perfect, quantifiers],
  u6: [will],
  u7: [verbPatterns, obligation],
  u8: [advice, firstConditional],
  g9a: [secondConditional],
  g11a: [usedTo],
  g11b: [might],
  g12a: [pastPerfect],
  g12b: [reported],
};
