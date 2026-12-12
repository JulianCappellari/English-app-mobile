// Pares que se confunden. Cada frase admite una sola de las dos opciones.
export interface ContrastItem { text: string; answer: 0 | 1; why: string }
export interface Contrast { id: string; title: string; options: [string, string]; items: ContrastItem[] }

const pair = (id: string, options: [string, string], rows: [string, 0 | 1, string][]): Contrast =>
  ({ id, title: options.join(' / '), options, items: rows.map(([text, answer, why]) => ({ text, answer, why })) });

const SINCE = 'since marca desde cuándo empezó.';
const FOR = 'for marca cuánto duró.';
const MAKE = 'make: producir o provocar algo.';
const DO = 'do: actividades, tareas y obligaciones.';
const SAY = 'say no lleva la persona pegada.';
const TELL = 'tell lleva la persona (o story, truth, lie).';

export const CONTRASTS: Contrast[] = [
  pair('since-for', ['since', 'for'], [
    ['I have lived here ___ 2019.', 0, SINCE], ['She has worked there ___ three years.', 1, FOR],
    ['We haven’t seen him ___ Monday.', 0, SINCE], ['They waited ___ two hours.', 1, FOR],
    ['It has been raining ___ this morning.', 0, SINCE], ['I’ve known her ___ a long time.', 1, FOR],
  ]),
  pair('make-do', ['make', 'do'], [
    ['Can I ___ a phone call?', 0, MAKE], ['I have to ___ my homework.', 1, DO],
    ['Try not to ___ a mistake.', 0, MAKE], ['Who will ___ the washing-up?', 1, DO],
    ['You should ___ a decision today.', 0, MAKE], ['Could you ___ me a favour?', 1, DO],
  ]),
  pair('say-tell', ['say', 'tell'], [
    ['Can you ___ me the time?', 1, TELL], ['What did you ___?', 0, SAY],
    ['Don’t ___ lies.', 1, TELL], ['Please ___ hello to your parents.', 0, SAY],
    ['I’ll ___ you a story.', 1, TELL], ['People ___ that it is true.', 0, SAY],
  ]),
  pair('borrow-lend', ['borrow', 'lend'], [
    ['Can I ___ your pen, please?', 0, 'borrow: pedir prestado, recibís.'], ['Can you ___ me your pen?', 1, 'lend: prestar, das.'],
    ['I need to ___ some money from the bank.', 0, 'borrow from: recibís de alguien.'], ['I never ___ my car to anyone.', 1, 'lend to: das a alguien.'],
    ['You can ___ books from the library.', 0, 'borrow: los recibís prestados.'], ['The library will ___ you up to ten books.', 1, 'lend: la biblioteca te los da.'],
  ]),
  pair('perfect-past', ['have seen', 'saw'], [
    ['I ___ that film yesterday.', 1, 'Momento terminado (yesterday): past simple.'], ['I ___ that film three times so far.', 0, 'so far llega hasta ahora: present perfect.'],
    ['We ___ her last week.', 1, 'last week ya terminó.'], ['I ___ nothing like this in my whole life.', 0, 'En tu vida hasta hoy: present perfect.'],
    ['When I was a child, I ___ a ghost.', 1, 'Habla de una época pasada.'], ['It’s the best play I ___ this year.', 0, 'this year todavía no terminó.'],
  ]),
  pair('much-many', ['much', 'many'], [
    ['How ___ money do you need?', 0, 'money no se cuenta.'], ['How ___ people are coming?', 1, 'people es plural contable.'],
    ['There isn’t ___ time.', 0, 'time no se cuenta.'], ['I don’t have ___ friends here.', 1, 'friends se cuenta.'],
    ['We didn’t get ___ information.', 0, 'information no se cuenta.'], ['There aren’t ___ chairs.', 1, 'chairs se cuenta.'],
  ]),
  pair('during-while', ['during', 'while'], [
    ['I fell asleep ___ the film.', 0, 'during + sustantivo.'], ['I fell asleep ___ I was watching TV.', 1, 'while + sujeto y verbo.'],
    ['Nobody spoke ___ the exam.', 0, 'during + sustantivo.'], ['She called ___ you were out.', 1, 'while + sujeto y verbo.'],
    ['We met ___ our holidays.', 0, 'during + sustantivo.'], ['Don’t use your phone ___ you drive.', 1, 'while + sujeto y verbo.'],
  ]),
  pair('at-on', ['at', 'on'], [
    ['The class starts ___ nine o’clock.', 0, 'at con horas.'], ['The class is ___ Monday.', 1, 'on con días.'],
    ['I’ll see you ___ lunchtime.', 0, 'at con momentos como lunchtime.'], ['My birthday is ___ 5th May.', 1, 'on con fechas.'],
    ['She is good ___ maths.', 0, 'good at.'], ['It depends ___ the weather.', 1, 'depend on.'],
  ]),
  pair('used-to', ['used to', 'am used to'], [
    ['I ___ smoke, but I stopped.', 0, 'used to + verbo: antes sí, ahora no.'], ['I ___ getting up early; it’s easy for me.', 1, 'be used to + -ing: estar acostumbrado.'],
    ['I ___ live in Córdoba when I was young.', 0, 'Situación pasada.'], ['I ___ the noise now.', 1, 'be used to + sustantivo.'],
    ['I ___ have long hair when I was a child.', 0, 'used to + verbo.'], ['I ___ working at night.', 1, 'be used to + -ing.'],
  ]),
];
