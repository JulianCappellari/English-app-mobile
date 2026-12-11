import type { ReviewPriority } from '../domain/lab/model';
import type { Concept } from './lab-concepts';
import type { WordSheet } from './lab-words';

/** Modelo EN/ES y, cuando hagan falta, otras respuestas igualmente válidas. */
type Pair = [en: string, es: string, extraEn?: string[], extraEs?: string[]];
type ReviewLesson = { topic: string; priority: ReviewPriority; concept: Concept; examples: Pair[]; drills: Pair[] };

const practice = (pairs: Pair[]) => pairs.map(([en, es, alternatives = []]) => [es, [en, ...alternatives].join('~')].join('|')).join('\n');

function lesson(topic: string, priority: ReviewPriority, info: Omit<Concept, 'examples' | 'practice'>, examples: Pair[], drills: Pair[]): ReviewLesson {
  return { topic, priority, concept: { ...info, examples: examples.map(([en, es]) => [en, es]), practice: practice(drills) }, examples, drills };
}

export const TRANSLATION_LESSONS = [
  lesson('v-pairs1', 'high', {
    id: 'know-meet', category: 'confusables', title: 'Know vs meet',
    rule: 'Know describe que ya conocés a alguien. Meet puede ser conocerlo por primera vez o encontrarte con él.',
    why: '«Conocer» puede ser un estado o el momento en que empezás a conocer a alguien.',
    think: '¿Ya la conocés, la conociste ese día o quedaron en encontrarse?',
    other: 'Know → knew → known. Meet → met → met.',
  }, [
    ['I know her.', 'La conozco.'],
    ['I met her yesterday.', 'La conocí ayer.', ['I met her for the first time yesterday.']],
  ], [
    ['I already know your sister.', 'Ya conozco a tu hermana.'],
    ['We first met at school.', 'Nos conocimos por primera vez en la escuela.', ['We met for the first time at school.']],
    ['We agreed to meet outside the cinema at eight.', 'Quedamos en encontrarnos en la puerta del cine a las ocho.'],
  ]),
  lesson('v-pairs2', 'high', {
    id: 'lose-miss', category: 'confusables', title: 'Lose vs miss',
    rule: 'Lose se usa cuando perdés una posesión o una competición. Miss se usa cuando no llegás a tiempo o dejás pasar una oportunidad.',
    why: 'En español podés decir «perdí» en ambos casos. En inglés importa qué pasó.',
    think: '¿Ya lo tenías, perdiste una competición o no llegaste a tiempo?',
    other: 'Lose → lost → lost. Miss → missed → missed. Miss también significa «extrañar».',
  }, [
    ['I lost my wallet.', 'Perdí mi billetera.', ["I've lost my wallet.", 'I have lost my wallet.'], ['Perdí la billetera.', 'Perdí mi cartera.']],
    ['I missed my flight.', 'Perdí mi vuelo.', [], ['No llegué a tomar mi vuelo.', 'Perdí el vuelo.']],
  ], [
    ['They lost the match by one point.', 'Perdieron el partido por un punto.', ['They lost the game by one point.']],
    ['She missed the last train.', 'Ella perdió el último tren.'],
    ['I missed the chance to talk to her.', 'Perdí la oportunidad de hablar con ella.'],
  ]),
  lesson('v-pairs1', 'high', {
    id: 'verbs-of-carrying', category: 'confusables', title: 'Wear, carry, take, bring, put on y take off',
    rule: 'Wear = llevar puesto. Carry = cargar. Take = llevar a otro lugar. Bring = traer al lugar de referencia. Put on = ponerse. Take off = quitarse.',
    why: 'Wear dice qué tenés puesto. Put on y take off son acciones. Take y bring se distinguen por el punto de vista del traslado.',
    think: '¿Lo tiene puesto, lo carga, lo lleva para allá o lo trae hacia acá?',
    other: 'Con pronombre decí put it on y take it off. Bring también puede apuntar al lugar de quien escucha: Can I bring a friend to your party?',
  }, [
    ['Wear a hat.', 'Usá un sombrero.', [], ['Llevá puesto un sombrero.']],
    ['Carry a box.', 'Cargá una caja.', [], ['Llevá una caja en brazos.']],
    ['Take a bag to school.', 'Llevá un bolso a la escuela.', [], ['Llevá una bolsa a la escuela.']],
    ['Bring your computer.', 'Traé tu computadora.', [], ['Traé tu ordenador.']],
    ['Put on a jacket.', 'Ponete una campera.', ['Put a jacket on.'], ['Ponete una chaqueta.']],
    ['Take off a coat.', 'Quitate un abrigo.', ['Take a coat off.'], ['Sacate un abrigo.']],
  ], [
    ['She was wearing a blue coat.', 'Ella tenía puesto un abrigo azul.'],
    ['Can you carry this box for me?', '¿Podés cargarme esta caja?', ['Could you carry this box for me?']],
    ['Take these books to the library.', 'Llevá estos libros a la biblioteca.'],
    ['Can you bring me a glass of water?', '¿Podés traerme un vaso de agua?', ['Can you bring a glass of water to me?']],
    ['Put your gloves on before you go out.', 'Ponete los guantes antes de salir.', ['Put on your gloves before you go out.']],
    ['Please take your wet shoes off.', 'Por favor, sacate los zapatos mojados.', ['Please take off your wet shoes.']],
  ]),
  lesson('v-where', 'medium', {
    id: 'movement-paths', category: 'prepositions', title: 'Movimiento: across, through, past, along, towards',
    rule: 'Across cruza de un lado al otro. Through atraviesa por dentro. Past pasa de largo. Along sigue un recorrido. Towards marca dirección.',
    why: 'Cada palabra describe una trayectoria. Towards puede indicar que te acercaste sin decir que llegaste.',
    think: 'Imaginá un mapa y seguí el recorrido con el dedo.',
    other: 'Across the street, through the tunnel, past the cathedral, along the river, towards the harbour.',
  }, [
    ['We walked across the bridge.', 'Cruzamos el puente a pie.'],
    ['The train went through the tunnel.', 'El tren atravesó el túnel.'],
    ['Walk past the cathedral.', 'Pasá de largo la catedral.'],
    ['We walked along the river.', 'Caminamos a lo largo del río.'],
    ['They walked towards the harbour.', 'Caminaron hacia el puerto.', ['They walked toward the harbor.']],
  ], [
    ['She ran across the street.', 'Ella cruzó la calle corriendo.', ['She ran across the road.']],
    ['We drove through the city centre.', 'Atravesamos el centro de la ciudad en auto.'],
    ['Go past the town hall and turn left.', 'Pasá la municipalidad y doblá a la izquierda.'],
    ['We walked along the canal towards the market.', 'Caminamos por el canal en dirección al mercado.',
      ['We walked along the canal toward the market.'], ['Caminamos a lo largo del canal hacia el mercado.']],
  ]),
  lesson('v-phrasal', 'medium', {
    id: 'transport-phrasals', category: 'phrasal', title: 'Transporte: get on, get off y take off',
    rule: 'Get on y get off indican subir a un transporte y bajarse. Take off indica que despega el avión.',
    why: 'La persona se baja con get off. Cuando el avión se eleva, usás take off.',
    think: '¿Quién hace la acción, el pasajero o el avión?',
    other: 'En un auto o taxi se suele usar get in y get out of.',
  }, [
    ['We got on the bus at the station.', 'Subimos al colectivo en la estación.'],
    ['Get off at the next stop.', 'Bajate en la próxima parada.'],
    ['The plane took off at seven.', 'El avión despegó a las siete.'],
  ], [
    ['Where do we get on the train?', '¿Dónde subimos al tren?'],
    ['She got off the bus near the cathedral.', 'Ella se bajó del colectivo cerca de la catedral.'],
    ['The plane took off late.', 'El avión despegó tarde.'],
  ]),
  lesson('v-time', 'medium', {
    id: 'time-boundaries', category: 'prepositions', title: 'Tiempo: by, until, for, since y during',
    rule: 'By marca una diferencia o un plazo máximo. Until dice hasta cuándo sigue algo. For expresa duración, since indica desde cuándo y during va con un período o acontecimiento.',
    why: 'By Friday fija el límite para terminar. Until Friday dice hasta cuándo continúa la acción.',
    think: '¿Te preguntan para cuándo, hasta cuándo, cuánto tiempo, desde cuándo o durante qué evento?',
    other: 'For ten minutes lleva una cantidad. During the meeting lleva un acontecimiento. En missed the bus by two minutes, by mide la diferencia.',
  }, [
    ['We missed the bus by two minutes.', 'Perdimos el colectivo por una diferencia de dos minutos.', [], ['Perdimos el colectivo por dos minutos.']],
    ['We waited for ten minutes.', 'Esperamos durante diez minutos.', ['We waited ten minutes.'], ['Esperamos diez minutos.']],
    ['We waited until the bus arrived.', 'Esperamos hasta que llegó el colectivo.'],
    ["I've been waiting since eight.", 'Estoy esperando desde las ocho.', ['I have been waiting since eight.'], ['Espero desde las ocho.']],
    ['During the meeting.', 'Durante la reunión.'],
    ["I'll finish the project by Friday.", 'Terminaré el proyecto a más tardar el viernes.', ['I will finish the project by Friday.'], ['Voy a terminar el proyecto a más tardar el viernes.']],
    ["I'll work until Friday.", 'Trabajaré hasta el viernes.', ['I will work until Friday.'], ['Voy a trabajar hasta el viernes.']],
  ], [
    ['Please send the report by Monday.', 'Por favor, mandá el informe a más tardar el lunes.'],
    ['The shop is open until eight.', 'El negocio está abierto hasta las ocho.', ['The store is open until eight.']],
    ['We stayed for three days.', 'Nos quedamos tres días.', ['We stayed three days.']],
    ['She has lived here since May.', 'Ella vive acá desde mayo.', ['She has been living here since May.']],
    ['My phone rang during the film.', 'Mi celular sonó durante la película.', ['My phone rang during the movie.']],
  ]),
  lesson('v-time', 'medium', {
    id: 'as-soon-as', category: 'tenses', title: 'As soon as',
    rule: 'As soon as significa «en cuanto» o «apenas». Para el futuro, usá presente después de as soon as.',
    why: 'El futuro aparece en la oración principal: I’ll call you as soon as I arrive.',
    think: '¿Qué pasa inmediatamente después de qué?',
    other: 'En un relato pasado, ambos hechos pueden ir en pasado: As soon as the rain stopped, we left.',
  }, [
    ["I'll call you as soon as I arrive.", 'Te llamo en cuanto llegue.', ['I will call you as soon as I arrive.'], ['Te voy a llamar apenas llegue.']],
    ['As soon as the rain stopped, we left.', 'Apenas paró de llover, nos fuimos.'],
  ], [
    ['I will text you as soon as I get home.', 'Te mando un mensaje apenas llegue a casa.'],
    ['She opened the door as soon as she heard the bell.', 'Abrió la puerta en cuanto oyó el timbre.'],
    ['We will start as soon as everyone is ready.', 'Empezaremos en cuanto todos estén listos.'],
  ]),
];

export const EXISTING_REVIEW: { id: string; topic: string; priority: ReviewPriority; examples: Pair[]; drills: Pair[] }[] = [
  { id: 'relative-pronouns', topic: 'u3', priority: 'high', examples: [
    ['My cousin, who lives near the harbour, works at the town hall.', 'Mi primo, que vive cerca del puerto, trabaja en la municipalidad.'],
    ['The woman who called me is my teacher.', 'La mujer que me llamó es mi profesora.'],
  ], drills: [
    ['My aunt, who was wearing a blue coat, waved.', 'Mi tía, que llevaba puesto un abrigo azul, saludó con la mano.'],
    ['The man who carried the box is my cousin.', 'El hombre que cargó la caja es mi primo.', ['The man that carried the box is my cousin.']],
    ['My brother, who works here, opened the door.', 'Mi hermano, que trabaja acá, abrió la puerta.'],
  ] },
  { id: 'tenses', topic: 'u2', priority: 'high', examples: [
    ['I was walking along the river when my phone rang.', 'Estaba caminando a lo largo del río cuando sonó mi celular.'],
    ['While we were waiting, the plane took off.', 'Mientras esperábamos, el avión despegó.'],
  ], drills: [
    ['She was carrying a box when she dropped her keys.', 'Estaba cargando una caja cuando se le cayeron las llaves.'],
    ['We were walking towards the harbour when it started to rain.', 'Estábamos caminando hacia el puerto cuando empezó a llover.',
      ['We were walking toward the harbor when it started raining.']],
    ['I was putting on my coat when the bus arrived.', 'Me estaba poniendo el abrigo cuando llegó el colectivo.'],
  ] },
];

export function reviewPractice(id: string): string {
  return practice(EXISTING_REVIEW.find((entry) => entry.id === id)?.drills ?? []);
}

export function reviewExamples(id: string): [string, string][] {
  return EXISTING_REVIEW.find((entry) => entry.id === id)?.examples.map(([en, es]) => [en, es]) ?? [];
}

type ReviewWord = { topic: string; priority: ReviewPriority; sheet: WordSheet };

function word(topic: string, priority: ReviewPriority, en: string, es: string, note: string, uses: string[], model: Pair, drills: Pair[]): ReviewWord {
  return { topic, priority, sheet: { en, es, note, uses, example: [model[0], model[1]], practice: practice(drills) } };
}

export const TRANSLATION_WORDS = [
  word('v-city', 'medium', 'harbour', 'puerto', 'Harbour es un puerto o refugio para embarcaciones. Harbor es la grafía estadounidense.',
    ['in the harbour', 'near the harbour'], ['The boats are in the harbour.', 'Los barcos están en el puerto.'],
    [['We walked to the harbour.', 'Caminamos hasta el puerto.', ['We walked to the harbor.']]]),
  word('v-city', 'medium', 'town hall', 'municipalidad, ayuntamiento', 'Town hall se refiere al edificio municipal.',
    ['at the town hall', 'opposite the town hall'], ['The town hall is near the square.', 'La municipalidad está cerca de la plaza.'],
    [['We met outside the town hall.', 'Nos encontramos afuera de la municipalidad.']]),
  word('v-city', 'medium', 'erect', 'erigir, levantar', 'Como verbo, erect significa levantar una estructura en un registro formal.',
    ['erect a statue', 'erect a monument'], ['They erected a statue in the square.', 'Erigieron una estatua en la plaza.'],
    [['They will erect a monument near the harbour.', 'Erigirán un monumento cerca del puerto.', ['They will erect a monument near the harbor.']]]),
  word('v-life', 'medium', 'couple', 'pareja', 'A couple describe una pareja. A couple of + plural significa «un par de».',
    ['a young couple', 'a couple of days'], ['A young couple lives next door.', 'Una pareja joven vive al lado.'],
    [['We met a couple from Spain.', 'Conocimos a una pareja de España.']]),
  word('v-where', 'low', 'through', 'a través de, por dentro de', 'Se escribe through, con -ough al final. Though significa «aunque» y thought es «pensó» o «pensamiento».',
    ['through the tunnel', 'through the door'], ['We went through the tunnel.', 'Pasamos por el túnel.'],
    [['The bus went through a long tunnel.', 'El colectivo pasó por un túnel largo.']]),
  word('v-city', 'low', 'cathedral', 'catedral', 'Se escribe cathedral, con th y terminación -dral.',
    ['visit the cathedral', 'outside the cathedral'], ['We visited the cathedral yesterday.', 'Ayer visitamos la catedral.'],
    [['The cathedral is next to the square.', 'La catedral está al lado de la plaza.']]),
  word('v-life', 'low', 'cousin', 'primo, prima', 'Se escribe cousin, con ou y una sola s. También se usa para «prima».',
    ['my cousin', 'a cousin of mine'], ['My cousin lives in London.', 'Mi primo vive en Londres.'],
    [['My cousin called me last night.', 'Mi primo me llamó anoche.']]),
  word('v-time', 'low', 'soon', 'pronto, dentro de poco', 'Se escribe soon, con doble o.',
    ['see you soon', 'I will be back soon'], ["I'll be back soon.", 'Vuelvo pronto.'],
    [['We will be there soon.', 'Estaremos ahí dentro de poco.']]),
];

export const REVIEW_CURATED: Record<string, string> = {};
function addCurated(topic: string, rows: Pair[]) {
  const lines = rows.map(([en, es, extraEn = [], extraEs = []]) => [[en, ...extraEn].join('~'), es, ...extraEs].join(' | '));
  REVIEW_CURATED[topic] = [REVIEW_CURATED[topic], ...lines].filter(Boolean).join('\n');
}
for (const { topic, examples, drills } of [...TRANSLATION_LESSONS, ...EXISTING_REVIEW]) addCurated(topic, [...examples, ...drills]);
for (const { topic, sheet } of TRANSLATION_WORDS) addCurated(topic, [sheet.example]);
