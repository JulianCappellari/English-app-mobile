import { chance, pick, type Rng } from '../rng';
import { SUBJECTS } from '../lexicon';
import { conjugate, participio } from '../morph-es';
import {
  subject, activity, forAll, sentence, question, pregunta, join, cap, v, be, have, isFemale, rows, clitic,
  esVP, esInf, esPart, enBase, enPast, enPP, type Pattern, type Who,
} from './helpers';

// Sólo se comparan cosas del mismo grupo, con adjetivos que tienen sentido para ellas.
// EN | ES | género
const ANIMALS = rows(`an elephant|un elefante|m
a horse|un caballo|m
a lion|un león|m
a giraffe|una jirafa|f
a rabbit|un conejo|m
a camel|un camello|m
a whale|una ballena|f
a mouse|un ratón|m
a goat|una cabra|f
a bear|un oso|m`);
const PLACES = rows(`the museum|el museo|m
the cathedral|la catedral|f
the castle|el castillo|m
the library|la biblioteca|f
the town hall|la municipalidad|f
the market|el mercado|m
the square|la plaza|f
the zoo|el zoológico|m`);
const SCHOOL = rows(`maths|la matemática|f
history|la historia|f
geography|la geografía|f
chemistry|la química|f
physics|la física|f
literature|la literatura|f
biology|la biología|f`);
// EN | comparativo | superlativo | ES masculino | ES femenino
const GROUPS = [
  { where: ['in the zoo', 'del zoológico'], items: ANIMALS, adj: rows(`heavy|heavier|heaviest|pesado|pesada
fast|faster|fastest|rápido|rápida
dangerous|more dangerous|most dangerous|peligroso|peligrosa
intelligent|more intelligent|most intelligent|inteligente|inteligente
noisy|noisier|noisiest|ruidoso|ruidosa`) },
  { where: ['in the city', 'de la ciudad'], items: PLACES.slice(0, 7), adj: rows(`old|older|oldest|antiguo|antigua
big|bigger|biggest|grande|grande
beautiful|more beautiful|most beautiful|lindo|linda
crowded|more crowded|most crowded|lleno|llena
interesting|more interesting|most interesting|interesante|interesante
noisy|noisier|noisiest|ruidoso|ruidosa`) },
  { where: ['at my school', 'de mi colegio'], items: SCHOOL, adj: rows(`easy|easier|easiest|fácil|fácil
difficult|more difficult|most difficult|difícil|difícil
boring|more boring|most boring|aburrido|aburrida
useful|more useful|most useful|útil|útil
interesting|more interesting|most interesting|interesante|interesante`) },
];

const two = (rng: Rng) => {
  const group = pick(rng, GROUPS);
  const a = pick(rng, group.items);
  const b = pick(rng, group.items.filter((item) => item !== a));
  return { group, a, b, adj: pick(rng, group.adj) };
};

const comparative: Pattern = (rng) => {
  const { a, b, adj } = two(rng);
  const esAdj = a[2] === 'f' ? adj[4] : adj[3];
  const copula = adj[0] === 'crowded' ? 'está' : 'es';
  const kind = pick(rng, ['more', 'much', 'as', 'notas']);
  if (kind === 'as') return { en: [sentence(a[0], 'is as', adj[0], 'as', b[0])], es: [sentence(a[1], copula, 'tan', esAdj, 'como', b[1])] };
  if (kind === 'notas') return { en: [sentence(a[0], 'is not as', adj[0], 'as', b[0])], es: [sentence(a[1], 'no', copula, 'tan', esAdj, 'como', b[1])] };
  const much = kind === 'much';
  return { en: [sentence(a[0], 'is', much && 'much', adj[1], 'than', b[0])], es: [sentence(a[1], copula, much && 'mucho', 'más', esAdj, 'que', b[1])] };
};

const superlative: Pattern = (rng) => {
  const { group, a, adj } = two(rng);
  const f = a[2] === 'f';
  return {
    en: [sentence(a[0].replace(/^an? /, 'the '), 'is the', adj[2], 'one', group.where[0])],
    es: [sentence(a[1].replace(/^una /, 'la ').replace(/^un /, 'el '), adj[0] === 'crowded' ? 'está' : 'es', f ? 'la' : 'el', 'más', f ? adj[4] : adj[3], group.where[1])],
    tip: 'Superlativo: the + -est (cortos) o the most + adjetivo (largos).',
  };
};

const QUANTITIES = rows(`there is too much|traffic|demasiado|tráfico
there is too much|noise|demasiado|ruido
there is too much|sugar|demasiada|azúcar
there is too much|homework|demasiada|tarea
there are too many|people|demasiada|gente
there are too many|cars|demasiados|autos
there are too many|animals|demasiados|animales
there are too many|shops|demasiadas|tiendas
there are too many|exams|demasiados|exámenes`);
// EN cosa | ES cosa | EN adj | ES adj | EN verbo | ES verbo
const LIMITS = rows(`this box|esta caja|heavy|pesada|carry|llevarla
the coffee|el café|hot|caliente|drink|tomarlo
this dress|este vestido|expensive|caro|buy|comprarlo
the exam|el examen|difficult|difícil|finish|terminarlo
that shelf|ese estante|high|alto|reach|alcanzarlo
the film|la película|long|larga|watch tonight|verla esta noche
this jacket|esta campera|small|chica|wear|usarla`);

const tooEnough: Pattern = (rng) => {
  const kind = pick(rng, ['too', 'enough', 'much']);
  if (kind === 'much') {
    const [head, word, esQ, es] = pick(rng, QUANTITIES);
    const [place, esPlace] = pick(rng, [['here', 'acá'], ['in this town', 'en este pueblo'], ['this week', 'esta semana']]);
    return {
      en: [sentence(head, word, place)],
      es: [sentence(esPlace, 'hay', esQ, es), sentence('hay', esQ, es, esPlace)],
      tip: 'too much + incontable · too many + contable plural.',
    };
  }
  const [thing, esThing, adj, esAdj, verb, esVerb] = pick(rng, LIMITS);
  if (kind === 'too') return {
    en: [sentence(thing, 'is too', adj, 'to', verb)],
    es: [sentence(esThing, 'es demasiado', esAdj, 'para', esVerb), sentence(esThing, 'está demasiado', esAdj, 'para', esVerb)],
  };
  return {
    en: [sentence(thing, 'is not', adj, 'enough')],
    es: [sentence(esThing, 'no es lo suficientemente', esAdj), sentence(esThing, 'no está lo suficientemente', esAdj)],
    tip: 'enough va después del adjetivo.',
  };
};

const STATES = rows(`lived|in this house|vivir|en esta casa
lived|in Córdoba|vivir|en Córdoba
worked|at this company|trabajar|en esta empresa
studied|English|estudiar|inglés
had|this phone|tener|este celular
known|Ana|conocer|a Ana
had|this dog|tener|este perro
played|in this team|jugar|en este equipo`);
const SPANS = [
  ['for two weeks', 'hace dos semanas'], ['for three months', 'hace tres meses'], ['for ten years', 'hace diez años'],
  ['for a long time', 'hace mucho tiempo'], ['since 2020', 'desde 2020'], ['since last June', 'desde junio pasado'], ['since January', 'desde enero'],
];

const since: Pattern = (rng) => {
  const s = subject(rng);
  const [pp, rest, esVerb, esRest] = pick(rng, STATES);
  const [time, esTime] = pick(rng, SPANS);
  if (chance(rng, 0.2)) return {
    en: [question('how long', have(s), s.en, pp, rest)],
    es: forAll(s, (w) => ['cuánto hace que', 'hace cuánto que'].map((h) => pregunta(h, w.subject, v(esVerb, 'pres', w), esRest))),
  };
  const ago = esTime.startsWith('hace');
  return {
    en: [sentence(s.en, have(s), pp, rest, time)],
    es: forAll(s, (w) => [
      sentence(w.subject, v(esVerb, 'pres', w), esRest, ago ? 'desde ' + esTime : esTime),
      ...(ago ? [sentence(esTime, 'que', w.subject, v(esVerb, 'pres', w), esRest)] : []),
    ]),
    tip: 'for + período · since + punto de inicio. En inglés va Present Perfect, no presente.',
  };
};

const JOBS = rows(`a teacher|docente|docente
a nurse|enfermero|enfermera
a taxi driver|taxista|taxista
a shop assistant|vendedor|vendedora
a chef|cocinero|cocinera
a doctor|médico|médica
a writer|escritor|escritora`);

const pastVsPerfect: Pattern = (rng) => {
  const s = subject(rng, (x) => x.third && x.en !== 'my parents');
  const [noun, m, f] = pick(rng, JOBS);
  const [years, esYears] = pick(rng, [['five years', 'cinco años'], ['ten years', 'diez años'], ['twenty years', 'veinte años'], ['thirty years', 'treinta años']]);
  const e = isFemale(s) ? f : m;
  return chance(rng, 0.5)
    ? {
        en: [sentence(s.en, 'was', noun, 'for', years)],
        es: ['durante', 'por'].map((p) => sentence(s.es, 'fue', e, p, esYears)),
        tip: 'Período terminado (ya no lo es) → Past Simple.',
      }
    : {
        en: [sentence(s.en, 'has been', noun, 'for', years)],
        es: [sentence(s.es, 'es', e, 'desde hace', esYears), sentence('hace', esYears, 'que', s.es, 'es', e)],
        tip: 'Todavía lo es → Present Perfect + for.',
      };
};

const MOVES = rows(`walked|caminar|across the square|a través de la plaza
walked|caminar|through the forest|por el bosque
ran|correr|up the hill|colina arriba
ran|correr|down the stairs|escaleras abajo
drove|manejar|through the tunnel|por el túnel
drove|manejar|past the museum|por delante del museo
walked|caminar|over the bridge|por el puente
swam|nadar|across the river|hasta el otro lado del río
walked|caminar|towards the station|hacia la estación
ran|correr|out of the house|fuera de la casa
walked|caminar|into the library|hacia adentro de la biblioteca
ran|correr|around the lake|alrededor del lago
walked|caminar|along the canal|a lo largo del canal`);

const movement: Pattern = (rng) => {
  const s = subject(rng);
  const [verb, esVerb, tail, esTail] = pick(rng, MOVES);
  const [time, esTime] = pick(rng, [['', ''], ['yesterday', 'ayer'], ['this morning', 'esta mañana']]);
  return {
    en: [sentence(s.en, verb, tail, time)],
    es: forAll(s, (w) => [sentence(w.subject, v(esVerb, 'pret', w), esTail, esTime), sentence(esTime, w.subject, v(esVerb, 'pret', w), esTail)]),
    tip: 'across = de un lado al otro · through = por dentro · past = pasar de largo.',
  };
};

// verbo | partícula | objeto | pronombre | ES verbo | ES objeto | ES con clítico
const PHRASALS = rows(`turn|off|the TV|it|apagá|la tele|apagala
turn|on|the lights|them|prendé|las luces|prendelas
turn|down|the music|it|bajá|la música|bajala
turn|up|the volume|it|subí|el volumen|subilo
take|off|your shoes|them|sacate|los zapatos|sacatelos
put|on|your jacket|it|ponete|la campera|ponetela
throw|away|the old magazines|them|tirá|las revistas viejas|tiralas
fill|in|the form|it|completá|el formulario|completalo
pick|up|your socks|them|levantá|tus medias|levantalas
look|up|those words|them|buscá|esas palabras|buscalas
pay|back|the money|it|devolvé|la plata|devolvela
switch|off|your phone|it|apagá|tu celular|apagalo
put|away|the books|them|guardá|los libros|guardalos
take|out|the rubbish|it|sacá|la basura|sacala
put|back|the cup|it|volvé a poner|la taza|volvé a ponerla
take|out|the keys|them|sacá|las llaves|sacalas
put|on|your coat|it|ponete|el abrigo|ponetelo
take|off|your glasses|them|sacate|los anteojos|sacatelos
turn|off|the computer|it|apagá|la computadora|apagala
pick|up|the phone|it|levantá|el teléfono|levantalo`);

const phrasal: Pattern = (rng) => {
  const [verb, particle, obj, pron, esVerb, esObj, esClitic] = pick(rng, PHRASALS);
  const please = chance(rng, 0.5);
  const enWrap = (s: string) => sentence(s + (please ? ', please' : ''));
  const esWrap = (s: string) => sentence(s + (please ? ', por favor' : ''));
  if (chance(rng, 0.5)) return {
    en: [enWrap(join(verb, pron, particle))],
    es: [esWrap(esClitic)],
    tip: `Con pronombre va en el medio: ${verb} ${pron} ${particle}.`,
  };
  return { en: [enWrap(join(verb, particle, obj)), enWrap(join(verb, obj, particle))], es: [esWrap(join(esVerb, esObj))] };
};

// EN cosa | ES cosa | EN participio | ES verbo | concordancia
const PASSIVES = rows(`the windows|las ventanas|cleaned|limpiar|fp
the streets|las calles|cleaned|limpiar|fp
the letters|las cartas|sent|enviar|fp
the room|la habitación|painted|pintar|fs
the tickets|las entradas|sold|vender|fp
the car|el auto|washed|lavar|ms
the plants|las plantas|watered|regar|fp
the offices|las oficinas|painted|pintar|fp
the dinner|la cena|made|preparar|fs
the reports|los informes|written|escribir|mp
the photos|las fotos|taken|sacar|fp
the car|el auto|repaired|arreglar|ms
the windows|las ventanas|opened|abrir|fp
the books|los libros|sold|vender|mp
the food|la comida|prepared|preparar|fs
the messages|los mensajes|sent|enviar|mp
the lights|las luces|turned off|apagar|fp`);
const SUFFIX: Record<string, string> = { ms: 'o', fs: 'a', mp: 'os', fp: 'as' };

const passive: Pattern = (rng) => {
  const [thing, esThing, pp, esVerb, g] = pick(rng, PASSIVES);
  const [time, esTime, isPast] = pick(rng, [['every week', 'todas las semanas', ''], ['every month', 'todos los meses', ''], ['yesterday', 'ayer', 'p'], ['last month', 'el mes pasado', 'p'], ['last Tuesday', 'el martes pasado', 'p']]);
  const plural = g[1] === 'p';
  const person = plural ? 4 : 2;
  const enBe = isPast ? (plural ? 'were' : 'was') : plural ? 'are' : 'is';
  const part = participio(esVerb).slice(0, -1) + SUFFIX[g];
  const ser = conjugate('ser', isPast ? 'pret' : 'pres', person);
  const impersonal = conjugate(esVerb, isPast ? 'pret' : 'pres', person);
  return {
    en: [sentence(thing, enBe, pp, time)],
    es: [sentence(esThing, ser, part, esTime), sentence(esThing, 'se', impersonal, esTime), sentence(esTime, 'se', impersonal, esThing)],
    tip: 'Pasiva: be (en el tiempo que toca) + participio.',
  };
};

// frase | ES | auxiliar | negativa | respuesta ES
const AGREE = rows(`I love music|Me encanta la música|do||A mí también
I am tired|Estoy cansado|am||Yo también
I went to the beach|Fui a la playa|did||Yo también
I can swim|Sé nadar|can||Yo también
I have seen that film|Vi esa película|have||Yo también
I would like a coffee|Me gustaría un café|would||A mí también
I was at home|Estaba en casa|was||Yo también
I like horror films|Me gustan las películas de terror|do||A mí también
I got up early|Me levanté temprano|did||Yo también
I am not married|No estoy casado|am|n|Yo tampoco
I do not eat meat|No como carne|do|n|Yo tampoco
I did not study|No estudié|did|n|Yo tampoco
I cannot drive|No sé manejar|can|n|Yo tampoco
I have never been to London|Nunca estuve en Londres|have|n|Yo tampoco
I would not do that|Yo no haría eso|would|n|Yo tampoco`);

const soNeither: Pattern = (rng) => {
  const [stmt, esStmt, aux, negative, reply] = pick(rng, AGREE);
  return {
    en: negative ? [`${stmt}. Neither ${aux} I.`, `${stmt}. Nor ${aux} I.`] : [`${stmt}. So ${aux} I.`],
    es: [`${esStmt}. ${reply}.`],
    tip: 'So / Neither + auxiliar del mismo tiempo + I.',
  };
};

// EN pasado | EN base | ES verbo | EN objeto | ES objeto
const DEEDS = rows(`painted|paint|pintar|this picture|este cuadro
wrote|write|escribir|that book|ese libro
broke|break|romper|the window|la ventana
made|make|hacer|this cake|esta torta
won|win|ganar|the match|el partido
took|take|sacar|these photos|estas fotos
built|build|construir|that house|esa casa
found|find|encontrar|the keys|las llaves
bought|buy|comprar|the tickets|las entradas
sent|send|enviar|the letter|la carta
opened|open|abrir|the door|la puerta
closed|close|cerrar|the shop|el negocio
read|read|leer|the message|el mensaje
paid|pay|pagar|the bill|la cuenta`);

const subjectQuestion: Pattern = (rng) => {
  const [past, base, esVerb, obj, esObj] = pick(rng, DEEDS);
  const did = conjugate(esVerb, 'pret', 2);
  if (chance(rng, 0.4)) return {
    en: [question('who', past, obj)], es: [pregunta('quién', did, esObj)],
    tip: 'Who es el sujeto: no lleva did.', pastRead: past === 'read',
  };
  const s = pick(rng, SUBJECTS.filter((x) => x.third));
  return {
    en: [question('when did', s.en, base, obj)],
    es: [pregunta('cuándo', did, s.es, esObj), pregunta('cuándo', s.es, did, esObj)],
    tip: 'La palabra interrogativa no es el sujeto: va con auxiliar.',
  };
};

const relative: Pattern = (rng) => {
  const kind = pick(rng, ['who', 'which', 'where', 'whose']);
  if (kind === 'who') {
    const [man, esMan, pronoun] = pick(rng, [['the man', 'el hombre', 'ese'], ['the woman', 'la mujer', 'esa'], ['the boy', 'el chico', 'ese'], ['the neighbour', 'la vecina', 'esa'], ['the teacher', 'el profesor', 'ese']]);
    const [did, esDid] = pick(rng, [['lives next door', 'vive al lado'], ['sold me the car', 'me vendió el auto'], ['teaches English', 'enseña inglés'], ['found my wallet', 'encontró mi billetera'], ['works at the library', 'trabaja en la biblioteca']]);
    return { en: [sentence('that is', man, 'who', did), sentence('that is', man, 'that', did)], es: [sentence(pronoun, 'es', esMan, 'que', esDid)] };
  }
  if (kind === 'which') {
    const [thing, esThing, f] = pick(rng, [['the book', 'el libro', ''], ['the phone', 'el celular', ''], ['the jacket', 'la campera', 'f'], ['the film', 'la película', 'f'], ['the cake', 'la torta', 'f']]);
    const [did, esDid] = pick(rng, [['I told you about', f ? 'de la que te hablé' : 'del que te hablé'], ['my mum likes', 'que le gusta a mi mamá'], ['I was looking for', 'que estaba buscando']]);
    return {
      en: [sentence('this is', thing, did), sentence('this is', thing, 'which', did), sentence('this is', thing, 'that', did)],
      es: [sentence(f ? 'esta' : 'este', 'es', esThing, esDid)],
      tip: 'Si el relativo es objeto se puede omitir. Nunca repitas "it".',
    };
  }
  if (kind === 'where') {
    const [place, esPlace, pronoun] = pick(rng, [['the house', 'la casa', 'esa'], ['the park', 'el parque', 'ese'], ['the school', 'el colegio', 'ese'], ['the town', 'el pueblo', 'ese'], ['the square', 'la plaza', 'esa']]);
    const [did, esDid] = pick(rng, [['I was born', 'nací'], ['we met', 'nos conocimos'], ['my parents got married', 'se casaron mis padres'], ['I used to play', 'solía jugar']]);
    return { en: [sentence('that is', place, 'where', did)], es: [sentence(pronoun, 'es', esPlace, 'donde', esDid)] };
  }
  const [person, esPerson] = pick(rng, [['a girl', 'una chica'], ['a man', 'un hombre'], ['a boy', 'un chico'], ['a woman', 'una mujer']]);
  const [own, esOwn] = pick(rng, [['father is a pilot', 'cuyo padre es piloto'], ['dog barks all night', 'cuyo perro ladra toda la noche'], ['sister is a famous singer', 'cuya hermana es una cantante famosa']]);
  return { en: [sentence('I know', person, 'whose', own)], es: [sentence('conozco a', esPerson, esOwn)] };
};

// adjetivo | pronombre | ES adjetivo | ES pronombre
const OWNERS = rows(`my|mine|mi|mío
your|yours|tu|tuyo
his|his|su|de él
her|hers|su|de ella
our|ours|nuestro|nuestro
their|theirs|su|de ellos`);

const possessives: Pattern = (rng) => {
  const [adj, pron, esAdj, esPron] = pick(rng, OWNERS);
  const [thing, esThing] = pick(rng, [['car', 'auto'], ['dog', 'perro'], ['bag', 'bolso'], ['phone', 'celular'], ['ticket', 'boleto'], ['book', 'libro']]);
  if (chance(rng, 0.5)) return { en: [sentence('this', thing, 'is', pron)], es: [sentence('este', esThing, 'es', esPron)], tip: 'Pronombre posesivo: va solo, sin sustantivo y sin apóstrofo.' };
  const [state, esState] = pick(rng, [['new', 'es nuevo'], ['very old', 'es muy viejo'], ['black', 'es negro'], ['in the kitchen', 'está en la cocina'], ['in the garden', 'está en el jardín']]);
  const owner = ({ his: 'de él', her: 'de ella', their: 'de ellos' } as Record<string, string>)[adj];
  return { en: [sentence(adj, thing, 'is', state)], es: [sentence(esAdj, esThing, esState)], hint: owner && `"su" = ${owner}.` };
};

const goodAt: Pattern = (rng) => {
  const s = subject(rng);
  const [level, esLevel] = pick(rng, [['very good at', 'muy bueno en'], ['good at', 'bueno en'], ['OK at', 'más o menos en'], ['bad at', 'malo en']]);
  const [name, es] = pick(rng, [['art', 'arte'], ['maths', 'matemática'], ['history', 'historia'], ['computing', 'informática'], ['PE', 'educación física'], ['foreign languages', 'idiomas'], ['chemistry', 'química'], ['literature', 'literatura'], ['geography', 'geografía']]);
  return {
    en: [sentence(s.en, be(s), level, name)],
    es: forAll(s, (w) => {
      let l = esLevel;
      if (w.person >= 3) l = l.replace('bueno', 'buenos').replace('malo', 'malos');
      else if (isFemale(s)) l = l.replace('bueno', 'buena').replace('malo', 'mala');
      return [sentence(w.subject, v('ser', 'pres', w), l, es)];
    }),
    tip: 'good / bad AT (no "in") + materia o verbo con -ing.',
  };
};

export const SPECIAL_PATTERNS: Record<string, Pattern[]> = {
  u3: [relative],
  u5: [comparative, superlative, tooEnough],
  u8: [possessives],
  g9b: [since],
  g9c: [pastVsPerfect],
  g10a: [movement],
  g10b: [phrasal],
  g10c: [passive],
  g11c: [soNeither],
  g12c: [subjectQuestion],
  'v-school': [goodAt],
};

// 11C con actividades: el auxiliar cambia según el tiempo de la primera frase.
const agreeing: Pattern = (rng) => {
  const a = activity(rng);
  const me: Who = { person: 0, tu: false, subject: '' };
  const [first, es, reply, esReply] = pick(rng, [
    [join('I', enBase(a)), esVP(a, 'pres', me), 'So do I', 'Yo también'],
    [join('I do not', enBase(a)), join('no', esVP(a, 'pres', me)), 'Neither do I', 'Yo tampoco'],
    [join('I', enPast(a), 'yesterday'), join(esVP(a, 'pret', me), 'ayer'), 'So did I', 'Yo también'],
    [join('I am going to', enBase(a)), join('voy a', esInf(a, me)), 'So am I', 'Yo también'],
    [join('I have never', enPP(a)), join('nunca', clitic(a, me), 'he', esPart(a)), 'Neither have I', 'Yo tampoco'],
  ]);
  return {
    en: reply.startsWith('Neither') ? [`${first}. ${reply}.`, `${first}. ${reply.replace('Neither', 'Nor')}.`] : [`${first}. ${reply}.`],
    es: [`${cap(es)}. ${esReply}.`],
    tip: 'So / Neither + auxiliar del mismo tiempo + I.',
  };
};
SPECIAL_PATTERNS.g11c.push(agreeing);
