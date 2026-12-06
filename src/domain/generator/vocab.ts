import { chance, pick } from '../rng';
import { subject, activity, forAll, sentence, question, pregunta, join, v, enIng, esInf, be, have, rows, clitic, type Pattern } from './helpers';

const TIMES = rows(`after dinner|después de cenar
before lunch|antes de almorzar
this morning|esta mañana
this afternoon|esta tarde
tonight|esta noche
at the weekend|el fin de semana`);
const CHORES = rows(`do the washing-up|lavar los platos
do the ironing|planchar
do the washing|lavar la ropa
do the shopping|hacer las compras
make the bed|hacer la cama
lay the table|poner la mesa
clear the table|levantar la mesa
take out the rubbish|sacar la basura
load the dishwasher|cargar el lavavajillas
unload the dishwasher|vaciar el lavavajillas
sweep the floor|barrer el piso
vacuum the carpet|aspirar la alfombra
dust the shelves|sacarle el polvo a los estantes
tidy up the living room|ordenar el living`);

const house: Pattern = (rng) => {
  const [chore, es] = pick(rng, CHORES), [time, esTime] = pick(rng, TIMES);
  const kind = pick(rng, ['ask', 'turn', 'remember']);
  if (kind === 'ask') return { en: [question('can you', chore, time)], es: ['podés', 'puedes', 'puede'].map((p) => pregunta(p, es, esTime)) };
  if (kind === 'turn') return { en: [sentence('it is your turn to', chore, time)], es: [sentence('te toca', es, esTime), sentence(esTime, 'te toca', es)] };
  return { en: [sentence('do not forget to', chore, time)], es: ['no te olvides de', 'no te olvidés de'].map((h) => sentence(h, es, esTime)) };
};

// EN | ES con artículo | plural | ES demostrativo
const CLOTHES = rows(`jacket|la campera||esta
sweater|el pulóver||este
dress|el vestido||este
shirt|la camisa||esta
coat|el abrigo||este
skirt|la pollera||esta
trousers|los pantalones|p|estos
shoes|los zapatos|p|estos
jeans|los jeans|p|estos
boots|las botas|p|estas`);
const COLOURS = rows(`black|negr
white|blanc
red|roj
yellow|amarill`);

const shop: Pattern = (rng) => {
  const [item, es, plural, dem] = pick(rng, CLOTHES), [colour, stem] = pick(rng, COLOURS);
  const these = plural ? 'these' : 'this';
  const noun = es.split(' ')[1];
  const suffix = dem === 'esta' ? 'a' : dem === 'este' ? 'o' : dem === 'estas' ? 'as' : 'os';
  const esColour = stem + suffix;
  const kind = pick(rng, ['try', 'fit', 'suit', 'price']);
  if (kind === 'try') return { en: [question('can I try', these, colour, item, 'on'), question('can I try on', these, colour, item)], es: [pregunta('puedo probarme', dem, noun, esColour), pregunta('me puedo probar', dem, noun, esColour)] };
  if (kind === 'fit') return {
    en: [sentence(these, colour, item, plural ? 'do not' : 'does not', 'fit me')],
    es: ['entra', 'queda'].map((verb) => sentence(dem, noun, esColour, 'no me', verb + (plural ? 'n' : ''))),
    tip: 'fit habla del talle; suit, de cómo te queda estéticamente.',
  };
  if (kind === 'suit') return {
    en: [sentence('that', colour, item, 'really suits you').replace(/^That (\w+) (trousers|shoes|jeans|boots) really suits/, 'Those $1 $2 really suit')],
    es: [sentence(dem.replace('est', 'es'), noun, esColour, plural ? 'te quedan' : 'te queda', 'muy bien')],
  };
  return { en: [question('how much', plural ? 'are' : 'is', these, colour, item)], es: ['cuánto', 'a cuánto'].map((q) => pregunta(q, plural ? 'salen' : 'sale', dem, noun, esColour)).concat(pregunta('cuánto', plural ? 'cuestan' : 'cuesta', dem, noun, esColour)) };
};

const PLACES = rows(`museum|el museo
cathedral|la catedral
castle|el castillo
library|la biblioteca
town hall|la municipalidad
market|el mercado
zoo|el zoológico
harbour|el puerto
bridge|el puente
lake|el lago
square|la plaza
statue|la estatua`);
const del = (es: string) => ('de ' + es).replace('de el ', 'del ');
const al = (es: string) => ('a ' + es).replace('a el ', 'al ');

const city: Pattern = (rng) => {
  const [a, esA] = pick(rng, PLACES);
  const [b, esB] = pick(rng, PLACES.filter(([place]) => place !== a));
  const kind = pick(rng, ['near', 'get', 'meet']);
  if (kind === 'near') {
    const [prep, esPrep] = pick(rng, [['near', 'cerca'], ['opposite', 'enfrente'], ['next to', 'al lado'], ['behind', 'detrás']]);
    return { en: [sentence('the', a, 'is', prep, 'the', b)], es: [sentence(esA, 'está', esPrep, del(esB))] };
  }
  if (kind === 'get') return { en: [question('how do I get from the', a, 'to the', b)], es: [pregunta('cómo llego desde', esA, 'hasta', esB), pregunta('cómo voy', del(esA), al(esB))] };
  const [time, esTime] = pick(rng, [['at six', 'a las seis'], ['at noon', 'al mediodía'], ['tomorrow', 'mañana'], ['after work', 'después del trabajo']]);
  return { en: [sentence('let us meet in front of the', a, time)], es: ['juntémonos', 'encontrémonos', 'veámonos'].map((h) => sentence(h, 'enfrente', del(esA), esTime)) };
};

// EN singular | EN plural | ES plural | ES género
const BEASTS = rows(`bee|bees|abejas|f
butterfly|butterflies|mariposas|f
wasp|wasps|avispas|f
cow|cows|vacas|f
horse|horses|caballos|m
pig|pigs|cerdos|m
sheep|sheep|ovejas|f
bat|bats|murciélagos|m
deer|deer|ciervos|m
monkey|monkeys|monos|m
mouse|mice|ratones|m
rabbit|rabbits|conejos|m
snake|snakes|serpientes|f
dolphin|dolphins|delfines|m
shark|sharks|tiburones|m
whale|whales|ballenas|f
kangaroo|kangaroos|canguros|m`);

const animals: Pattern = (rng) => {
  const [, plural, es, g] = pick(rng, BEASTS);
  const s = subject(rng);
  const [n, esN] = pick(rng, [['two', 'dos'], ['three', 'tres'], ['five', 'cinco'], ['some', g === 'f' ? 'unas' : 'unos'], ['a lot of', g === 'f' ? 'muchas' : 'muchos']]);
  const [place, esPlace] = pick(rng, [['on our trip', 'en nuestro viaje'], ['last summer', 'el verano pasado'], ['yesterday', 'ayer'], ['on holiday', 'en las vacaciones']]);
  return {
    en: [sentence(s.en, 'saw', n, plural, place)],
    es: forAll(s, (w) => [sentence(w.subject, v('ver', 'pret', w), esN, es, esPlace), sentence(esPlace, w.subject, v('ver', 'pret', w), esN, es)]),
  };
};

const BELONGINGS = rows(`dictionary|diccionario|m
umbrella|paraguas|m
bike|bici|f
charger|cargador|m
camera|cámara|f
passport|pasaporte|m
wallet|billetera|f
laptop|notebook|f
swimsuit|malla|f
calculator|calculadora|f`);

const lendBorrow: Pattern = (rng) => {
  const [thing, es] = pick(rng, BELONGINGS);
  const [time, esTime] = pick(rng, [['', ''], ['today', 'hoy'], ['this weekend', 'este fin de semana'], ['until tomorrow', 'hasta mañana']]);
  if (chance(rng, 0.5)) return {
    en: [question('can you lend me your', thing, time)],
    es: [pregunta('me prestás tu', es, esTime), pregunta('podés prestarme tu', es, esTime), pregunta('me podés prestar tu', es, esTime)],
    tip: 'lend = prestar · borrow = pedir prestado.',
    hint: 'Empezá con "Can you…".',
  };
  return {
    en: [question('can I borrow your', thing, time)],
    es: [pregunta('me prestás tu', es, esTime), pregunta('puedo usar tu', es, esTime), pregunta('puedo pedirte prestado tu', es, esTime)],
    tip: 'lend = prestar · borrow = pedir prestado.',
    hint: 'Empezá con "Can I…".',
  };
};

const lostFound: Pattern = (rng) => {
  const s = subject(rng), [thing, es, g] = pick(rng, BELONGINGS);
  const kind = pick(rng, ['lose', 'look', 'bring']);
  const the = g === 'f' ? 'la' : 'el';
  if (kind === 'lose') return {
    en: [sentence(s.en, have(s), 'lost the', thing)],
    es: forAll(s, (w) => [sentence(w.subject, v('perder', 'pret', w), the, es), sentence(w.subject, v('haber', 'pres', w), 'perdido', the, es)]),
    tip: 'lose = perder un objeto · miss = perder un transporte o extrañar.',
  };
  if (kind === 'look') return {
    en: [sentence(s.en, be(s), 'looking for the', thing)],
    es: forAll(s, (w) => [sentence(w.subject, v('estar', 'pres', w), 'buscando', the, es)]),
    tip: 'look for = buscar · find = encontrar.',
  };
  return {
    en: [sentence(s.en, 'forgot to bring the', thing)],
    es: forAll(s, (w) => [sentence(w.subject, v('olvidar', 'pret', w), 'traer', the, es), sentence(w.subject, clitic({ reflexive: true } as never, w), v('olvidar', 'pret', w), 'de traer', the, es)]),
    tip: 'bring = traer (hacia acá) · take = llevar (hacia allá).',
  };
};

const phrasalIng: Pattern = (rng) => {
  const s = subject(rng), a = activity(rng);
  const kind = pick(rng, ['forward', 'giveup']);
  if (kind === 'forward') return {
    en: [sentence(s.en, be(s), 'looking forward to', enIng(a))],
    es: forAll(s, (w) => ['muchas ganas de', 'ganas de'].map((g) => sentence(w.subject, v('tener', 'pres', w), g, esInf(a, w)))),
    tip: 'look forward to + verbo con -ing.',
  };
  return {
    en: [sentence(s.en, have(s), 'given up', enIng(a))],
    es: forAll(s, (w) => [sentence(w.subject, v('dejar', 'pret', w), 'de', esInf(a, w))]),
    tip: 'give up + -ing = dejar de hacer algo.',
  };
};

const RUN_OUT = rows(`milk|leche
bread|pan
coffee|café
sugar|azúcar
eggs|huevos
money|plata
petrol|nafta
paper|papel
time|tiempo
soap|jabón`);
const runOut: Pattern = (rng) => {
  const s = subject(rng), [thing, es] = pick(rng, RUN_OUT);
  return {
    en: [sentence(s.en, have(s), 'run out of', thing)],
    es: forAll(s, (w) => {
      const se = ['me', 'te', 'se', 'nos', 'se'][w.person];
      return [sentence(w.subject, se, v('quedar', 'pret', w), 'sin', es), sentence(w.subject, se, v('haber', 'pres', w), 'quedado sin', es)];
    }),
  };
};

const LIFE = rows(`get married|casarse
retire|jubilarse
get a job|conseguir trabajo
leave school|terminar el colegio
go to university|ir a la universidad
have children|tener hijos
move to another city|mudarse a otra ciudad`);
const life: Pattern = (rng) => {
  const s = subject(rng), [event, esEvent] = pick(rng, LIFE);
  const [time, esTime] = pick(rng, [['next year', 'el año que viene'], ['in two years', 'en dos años'], ['one day', 'algún día'], ['very soon', 'muy pronto'], ['before turning thirty', 'antes de cumplir treinta']]);
  const reflexive = esEvent.endsWith('se');
  return {
    en: [sentence(s.en, s.third ? 'wants' : 'want', 'to', event, time)],
    es: forAll(s, (w) => {
      const verb = reflexive ? esEvent.slice(0, -2) + ['me', 'te', 'se', 'nos', 'se'][w.person] : esEvent;
      return [sentence(w.subject, v('querer', 'pres', w), join(verb), esTime)];
    }),
  };
};

export const VOCAB_PATTERNS: Record<string, Pattern[]> = {
  'v-house': [house],
  'v-shop': [shop],
  'v-city': [city],
  'v-animals': [animals],
  'v-pairs2': [lendBorrow, lostFound],
  'v-phrasal': [phrasalIng, runOut],
  'v-life': [life],
};

// Verb pairs I: cada par con complementos que obligan a elegir el verbo correcto.
const WORN = rows(`a red dress|un vestido rojo
a black jacket|una campera negra
a blue shirt|una camisa azul
glasses|anteojos
a yellow hat|un sombrero amarillo`);
const CARRIED = rows(`a heavy suitcase|una valija pesada
a big box|una caja grande
two bags|dos bolsas
a baby|un bebé
an umbrella|un paraguas`);
const FEELINGS = rows(`tired|cansad
worried|preocupad
bored|aburrid
surprised|sorprendid
relaxed|relajad`);

const wearCarry: Pattern = (rng) => {
  const s = subject(rng), wearing = chance(rng, 0.5);
  const [thing, es] = pick(rng, wearing ? WORN : CARRIED);
  return {
    en: [sentence(s.en, be(s), wearing ? 'wearing' : 'carrying', thing)],
    es: forAll(s, (w) => (wearing ? [`${v('tener', 'pres', w)} puesto`, v('usar', 'pres', w), v('llevar', 'pres', w)] : [v('llevar', 'pres', w), `${v('estar', 'pres', w)} llevando`]).map((verb) => sentence(w.subject, verb, es))),
    tip: 'wear = llevar puesto · carry = llevar cargando.',
  };
};

const looks: Pattern = (rng) => {
  const s = subject(rng, (x) => x.third), [feeling, stem] = pick(rng, FEELINGS);
  const end = ['she', 'my sister', 'Lucy'].includes(s.en) ? 'a' : 'o';
  const [time, esTime] = pick(rng, [['today', 'hoy'], ['this morning', 'esta mañana'], ['in this photo', 'en esta foto']]);
  return {
    en: [sentence(s.en, 'looks', feeling, time)],
    es: [sentence(s.es, 'parece', stem + end, esTime), sentence(esTime, s.es, 'parece', stem + end), sentence(s.es, 'se ve', stem + end, esTime)],
    tip: 'look + adjetivo = parecer · look like + sustantivo = parecerse a.',
  };
};

VOCAB_PATTERNS['v-pairs1'] = [wearCarry, looks];
