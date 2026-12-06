// Oraciones con conectores. Cada fila une ideas que tienen sentido juntas; el patrón cambia el conector.
import { cap, rows, type Pattern } from './helpers';
import { pick } from '../rng';

type Pair = [en: string, es: string];

/** Arma una consigna: el primer inglés es el modelo y el resto son formas igual de válidas. */
const draft = (use: string, tip: string, es: string[], ...english: string[]) => ({
  en: english.map(cap), es: es.map((text) => cap(text.replace(/\bde el\b/g, 'del').replace(/\ba el\b/g, 'al'))), hint: `Usá «${use}».`, tip,
});

/** Una por cada conector: el pedido es el modelo y los equivalentes también se aceptan. */
function each(
  data: string[][],
  options: [use: string, tip: string, en: (row: string[]) => string[], es: (row: string[]) => string[]][],
): Pattern[] {
  return options.map(([use, tip, en, es]) => (rng) => {
    const row = pick(rng, data);
    return draft(use, tip, es(row), ...en(row));
  });
}

// ---------- Causa y consecuencia ----------
// efecto | efecto (es) | causa | causa (es)
const CAUSES = rows(`
I stayed at home|me quedé en casa|I had a cold|tenía un resfrío
we missed the bus|perdimos el colectivo|we got up late|nos levantamos tarde
she passed the exam|ella aprobó el examen|she studied a lot|estudió mucho
they cancelled the match|cancelaron el partido|it was raining|estaba lloviendo
he went to bed early|él se acostó temprano|he had a long day|tuvo un día largo
we ordered a pizza|pedimos una pizza|there was no food at home|no había comida en casa
I couldn't call you|no pude llamarte|my phone was broken|mi teléfono estaba roto
she took a taxi|ella tomó un taxi|she was in a hurry|estaba apurada
we didn't buy that house|no compramos esa casa|it was too expensive|era demasiado cara
I opened the window|abrí la ventana|it was very hot|hacía mucho calor
he lost his job|él perdió el trabajo|he always arrived late|siempre llegaba tarde
we couldn't sleep|no pudimos dormir|the neighbours were having a party|los vecinos estaban haciendo una fiesta
I took an umbrella|llevé un paraguas|the sky was grey|el cielo estaba gris
she changed schools|ella cambió de colegio|her family moved to another city|su familia se mudó a otra ciudad
they went to the hospital|fueron al hospital|their son broke his arm|su hijo se rompió el brazo
I didn't watch the film|no vi la película|I had to study|tenía que estudiar
`);

// efecto | efecto (es) | sustantivo | sustantivo (es)
const CAUSE_NOUNS = rows(`
the match was cancelled|el partido se canceló|the rain|la lluvia
the school was closed|la escuela estuvo cerrada|the snow|la nieve
we arrived late|llegamos tarde|the traffic|el tráfico
the flight was delayed|el vuelo se retrasó|the bad weather|el mal tiempo
I couldn't sleep|no pude dormir|the noise|el ruido
many shops closed|muchos negocios cerraron|the crisis|la crisis
the road was closed|la ruta estuvo cerrada|an accident|un accidente
`);

const CAUSE: Pattern[] = [
  ...each(CAUSES, [
    ['because', 'because + sujeto + verbo. Es la causa más común.',
      ([e, , c]) => [`${e} because ${c}.`, `${e} as ${c}.`, `${e} since ${c}.`, `because ${c}, ${e}.`],
      ([, e, , c]) => [`${e} porque ${c}.`, `${e} ya que ${c}.`, `como ${c}, ${e}.`]],
    ['since', 'since / as al principio = «como, ya que»: la causa va primero y se separa con coma.',
      ([e, , c]) => [`since ${c}, ${e}.`, `as ${c}, ${e}.`, `because ${c}, ${e}.`, `${e} because ${c}.`],
      ([, e, , c]) => [`como ${c}, ${e}.`, `ya que ${c}, ${e}.`, `${e} porque ${c}.`]],
    ['the reason is', 'The reason (why)... is that + oración completa.',
      ([e, , c]) => [`the reason why ${e} is that ${c}.`, `the reason ${e} is that ${c}.`, `the reason why ${e} is ${c}.`, `the reason ${e} is ${c}.`],
      ([, e, , c]) => [`la razón por la que ${e} es que ${c}.`, `el motivo por el que ${e} es que ${c}.`]],
  ]),
  ...each(CAUSE_NOUNS, [
    ['because of', 'because of / due to van con un sustantivo, no con sujeto + verbo.',
      ([e, , n]) => [`${e} because of ${n}.`, `${e} due to ${n}.`, `because of ${n}, ${e}.`, `due to ${n}, ${e}.`],
      ([, e, , n]) => [`${e} por ${n}.`, `${e} debido a ${n}.`, `${e} a causa de ${n}.`]],
    ['due to', 'due to + sustantivo: un poco más formal que because of.',
      ([e, , n]) => [`due to ${n}, ${e}.`, `${e} due to ${n}.`, `because of ${n}, ${e}.`, `${e} because of ${n}.`],
      ([, e, , n]) => [`debido a ${n}, ${e}.`, `por ${n}, ${e}.`, `a causa de ${n}, ${e}.`]],
  ]),
];

const RESULT_ADJECTIVES = rows(`
the film|la película|was|era|boring|aburrida|we left the cinema|nos fuimos del cine
the soup|la sopa|was|estaba|hot|caliente|I couldn't eat it|no pude comerla
the test|el examen|was|era|difficult|difícil|nobody finished it|nadie lo terminó
the box|la caja|was|era|heavy|pesada|I couldn't carry it|no pude llevarla
the music|la música|was|estaba|loud|fuerte|we couldn't talk|no pudimos hablar
the water|el agua|was|estaba|cold|fría|nobody went swimming|nadie se metió a nadar
`);

// sustantivo con "such" | es | consecuencia | es
const RESULT_SUCH = rows(`
a good book|un libro tan bueno|I read it twice|lo leí dos veces
a nice day|un día tan lindo|we had lunch in the garden|almorzamos en el jardín
a small flat|un departamento tan chico|they had to move|tuvieron que mudarse
a long journey|un viaje tan largo|the children fell asleep|los chicos se durmieron
a funny story|una historia tan graciosa|everybody laughed|todos se rieron
`);

const RESULT: Pattern[] = [
  ...each(CAUSES, [
    ['so', 'so = «así que»: primero la causa, coma, so y la consecuencia.',
      ([e, , c]) => [`${c}, so ${e}.`],
      ([, e, , c]) => [`${c}, así que ${e}.`, `${c}, entonces ${e}.`]],
    ["that's why", "that's why = «por eso». No agregues so adelante.",
      ([e, , c]) => [`${c}. That's why ${e}.`, `${c}, that's why ${e}.`],
      ([, e, , c]) => [`${c}. Por eso ${e}.`, `${c}, por eso ${e}.`]],
    ['as a result', 'as a result = «como resultado». Empieza oración y lleva coma.',
      ([e, , c]) => [`${c}. As a result, ${e}.`, `${c}. Therefore, ${e}.`, `${c}, so ${e}.`],
      ([, e, , c]) => [`${c}. Como resultado, ${e}.`, `${c}. En consecuencia, ${e}.`]],
    ['therefore', 'therefore = «por lo tanto». Es formal: ideal para escribir.',
      ([e, , c]) => [`${c}. Therefore, ${e}.`, `${c}. As a result, ${e}.`],
      ([, e, , c]) => [`${c}. Por lo tanto, ${e}.`, `${c}, por lo tanto ${e}.`, `${c}. En consecuencia, ${e}.`]],
  ]),
  ...each(RESULT_ADJECTIVES, [
    ['so … that', 'so + adjetivo + that = «tan … que».',
      ([s, , verb, , adj, , e]) => [`${s} ${verb} so ${adj} that ${e}.`, `${s} ${verb} so ${adj} ${e}.`],
      ([, s, , verb, , adj, , e]) => [`${s} ${verb} tan ${adj} que ${e}.`]],
  ]),
  ...each(RESULT_SUCH, [
    ['such … that', 'such + (a) + adjetivo + sustantivo + that. Con sustantivo va such, no so.',
      ([n, , e]) => [`it was such ${n} that ${e}.`, `it was such ${n} ${e}.`],
      ([, n, , e]) => [`fue ${n} que ${e}.`, `era ${n} que ${e}.`]],
  ]),
];

// ---------- Contraste ----------
// obstáculo | es | lo que igual pasó | es
const CONTRASTS = rows(`
it was raining|estaba lloviendo|we went for a walk|salimos a caminar
I studied a lot|estudié mucho|I failed the exam|desaprobé el examen
she was very tired|ella estaba muy cansada|she finished the work|terminó el trabajo
the hotel was expensive|el hotel era caro|the rooms were very small|las habitaciones eran muy chicas
he doesn't earn much money|él no gana mucha plata|he travels every year|viaja todos los años
we left early|salimos temprano|we arrived late|llegamos tarde
I don't like coffee|no me gusta el café|I drank two cups|tomé dos tazas
they live near the sea|viven cerca del mar|they never go to the beach|nunca van a la playa
it was very cold|hacía mucho frío|the children played outside|los chicos jugaron afuera
she practises every day|ella practica todos los días|her English is still not perfect|su inglés todavía no es perfecto
`);

// sustantivo o -ing | es | lo que igual pasó | es
const CONTRAST_NOUNS = rows(`
the rain|la lluvia|we enjoyed the trip|disfrutamos el viaje
the traffic|el tráfico|we arrived on time|llegamos a tiempo
the noise|el ruido|I slept very well|dormí muy bien
his age|su edad|he runs every morning|él corre todas las mañanas
the high price|el precio alto|they bought the car|compraron el auto
feeling ill|sentirme mal|I went to work|fui a trabajar
studying a lot|haber estudiado mucho|I failed the exam|desaprobé el examen
`);

// una persona | es | la otra | es
const OPPOSITES = rows(`
I love the beach|a mí me encanta la playa|my brother prefers the mountains|mi hermano prefiere la montaña
Ana is very quiet|Ana es muy callada|her sister talks all the time|su hermana habla todo el tiempo
my flat is small|mi departamento es chico|yours is huge|el tuyo es enorme
he gets up early|él se levanta temprano|his wife gets up late|su esposa se levanta tarde
in London it rains a lot|en Londres llueve mucho|here it is usually sunny|acá suele estar soleado
Tom works in an office|Tom trabaja en una oficina|Lucy works from home|Lucy trabaja desde su casa
`);

const CONTRAST: Pattern[] = [
  ...each(CONTRASTS, [
    ['although', 'although + sujeto + verbo = «aunque». No lleva «but» en la otra parte.',
      ([a, , b]) => [`although ${a}, ${b}.`, `even though ${a}, ${b}.`, `though ${a}, ${b}.`, `${b} although ${a}.`],
      ([, a, , b]) => [`aunque ${a}, ${b}.`, `${b} aunque ${a}.`]],
    ['even though', 'even though = «aunque» con más fuerza. «even» solo no sirve.',
      ([a, , b]) => [`even though ${a}, ${b}.`, `although ${a}, ${b}.`, `${b} even though ${a}.`],
      ([, a, , b]) => [`a pesar de que ${a}, ${b}.`, `aunque ${a}, ${b}.`, `${b} a pesar de que ${a}.`]],
    ['but', 'but = «pero»: une las dos ideas en una sola oración.',
      ([a, , b]) => [`${a}, but ${b}.`],
      ([, a, , b]) => [`${a}, pero ${b}.`]],
    ['however', 'however = «sin embargo»: después de un punto y seguido de coma.',
      ([a, , b]) => [`${a}. However, ${b}.`],
      ([, a, , b]) => [`${a}. Sin embargo, ${b}.`, `${a}. No obstante, ${b}.`]],
  ]),
  ...each(CONTRAST_NOUNS, [
    ['despite', 'despite + sustantivo o -ing. Nunca «despite of».',
      ([a, , b]) => [`despite ${a}, ${b}.`, `in spite of ${a}, ${b}.`, `${b} despite ${a}.`],
      ([, a, , b]) => [`a pesar de ${a}, ${b}.`, `${b} a pesar de ${a}.`]],
    ['in spite of', 'in spite of = despite. Son tres palabras y siguen con sustantivo o -ing.',
      ([a, , b]) => [`in spite of ${a}, ${b}.`, `despite ${a}, ${b}.`, `${b} in spite of ${a}.`],
      ([, a, , b]) => [`pese a ${a}, ${b}.`, `a pesar de ${a}, ${b}.`, `${b} a pesar de ${a}.`]],
  ]),
  ...each(OPPOSITES, [
    ['whereas', 'whereas = «mientras que»: compara dos cosas distintas.',
      ([a, , b]) => [`${a}, whereas ${b}.`, `${a}, while ${b}.`],
      ([, a, , b]) => [`${a}, mientras que ${b}.`, `${a}, en cambio ${b}.`]],
    ['on the other hand', 'on the other hand = «por otro lado, en cambio».',
      ([a, , b]) => [`${a}. On the other hand, ${b}.`],
      ([, a, , b]) => [`${a}. Por otro lado, ${b}.`, `${a}. En cambio, ${b}.`, `${a}. Por otra parte, ${b}.`]],
  ]),
];

// ---------- Sumar ideas ----------
// sujeto + verbo | es | primera cosa | es | segunda cosa | es | sujeto + verbo con also
const ADDITIONS = rows(`
I play|juego|tennis|al tenis|football|al fútbol|I also play
she speaks|ella habla|English|inglés|French|francés|she also speaks
we need|necesitamos|bread|pan|milk|leche|we also need
he likes|a él le gustan|dogs|los perros|cats|los gatos|he also likes
they have visited|ellos han visitado|London|Londres|Paris|París|they have also visited
my sister studies|mi hermana estudia|biology|biología|chemistry|química|my sister also studies
you can pay for|podés pagar|the tickets|las entradas|the food|la comida|you can also pay for
Tom can cook|Tom sabe cocinar|pasta|pasta|fish|pescado|Tom can also cook
`);

// primera idea | es | segunda idea (con "also" ubicado) | es
const MORE = rows(`
the flat is big|el departamento es grande|it is very cheap|es muy barato
the job is interesting|el trabajo es interesante|the salary is good|el sueldo es bueno
the city is beautiful|la ciudad es linda|the people are friendly|la gente es amable
I don't want to go out|no quiero salir|I have to study|tengo que estudiar
the trip was too long|el viaje fue demasiado largo|the weather was terrible|el clima fue horrible
cycling is good for your health|andar en bici es bueno para la salud|it saves money|ahorra plata
`);

const ADD: Pattern[] = [
  ...each(ADDITIONS, [
    ['also', 'also va antes del verbo principal y después de can / have: I can also, they have also.',
      ([s, , a, , b, , also]) => [`${also} ${a} and ${b}.`, `${s} ${a} and ${b} too.`, `${s} ${a} and ${b} as well.`],
      ([, s, , a, , b]) => [`${s} también ${a} y ${b}.`, `también ${s} ${a} y ${b}.`]],
    ['too', 'too = «también» y va al final de la oración.',
      ([s, , a, , b]) => [`${s} ${a} and ${b} too.`, `${s} ${a} and ${b} as well.`],
      ([, s, , a, , b]) => [`${s} ${a} y ${b} también.`, `${s} también ${a} y ${b}.`]],
    ['as well', 'as well = too: va al final.',
      ([s, , a, , b]) => [`${s} ${a} and ${b} as well.`, `${s} ${a} and ${b} too.`],
      ([, s, , a, , b]) => [`${s} ${a} y además ${b}.`, `${s} ${a} y también ${b}.`]],
    ['both … and', 'both A and B = «tanto A como B».',
      ([s, , a, , b]) => [`${s} both ${a} and ${b}.`],
      ([, s, , a, , b]) => [`${s} tanto ${a} como ${b}.`]],
  ]),
  ...each(MORE, [
    ['in addition', 'in addition = «además»: empieza oración y lleva coma.',
      ([a, , b]) => [`${a}. In addition, ${b}.`, `${a}. What's more, ${b}.`, `${a}. Besides, ${b}.`, `${a}. Also, ${b}.`],
      ([, a, , b]) => [`${a}. Además, ${b}.`]],
    ["what's more", "what's more = «y además», para sumar un argumento más fuerte.",
      ([a, , b]) => [`${a}. What's more, ${b}.`, `${a}. In addition, ${b}.`, `${a}. Besides, ${b}.`],
      ([, a, , b]) => [`${a}. Es más, ${b}.`, `${a}. Y además, ${b}.`, `${a}. Además, ${b}.`]],
    ['besides', 'besides = «además» (conversación). beside, sin s, es «al lado de».',
      ([a, , b]) => [`${a}. Besides, ${b}.`, `${a}. In addition, ${b}.`, `${a}. What's more, ${b}.`],
      ([, a, , b]) => [`${a}. Además, ${b}.`, `${a}. Aparte, ${b}.`]],
  ]),
  ...each(rows(`
I don't like coffee|no me gusta el café|I don't like tea|el té
he doesn't speak German|él no habla alemán|he doesn't speak Italian|italiano
we didn't visit the castle|no visitamos el castillo|we didn't visit the museum|el museo
she can't drive|ella no sabe manejar|she can't ride a bike|andar en bici
`), [
    ['either', 'En negativas «tampoco» es either, al final (no «too»).',
      ([a, , b]) => [`${a} and ${b} either.`],
      ([, a, , b]) => [`${a} y ${b} tampoco.`, `${a} y tampoco ${b}.`]],
  ]),
];

// ---------- Contar una historia ----------
// tres pasos seguidos
const ROUTINES = rows(`
I had a shower|me bañé|I had breakfast|desayuné|I went to work|fui a trabajar
we bought the tickets|compramos las entradas|we found our seats|encontramos los asientos|the film started|empezó la película
she packed her bag|ella armó el bolso|she called a taxi|llamó un taxi|she left for the airport|salió para el aeropuerto
he chopped the onions|él picó las cebollas|he cooked the sauce|cocinó la salsa|he laid the table|puso la mesa
we got to the hotel|llegamos al hotel|we left our bags|dejamos las valijas|we went to the beach|fuimos a la playa
I did my homework|hice la tarea|I tidied my room|ordené mi cuarto|I watched a series|miré una serie
`);

// situación | es | hecho repentino | es
const SUDDEN = rows(`
we were having dinner|estábamos cenando|the lights went out|se cortó la luz
I was walking home|volvía caminando a casa|it started to rain|empezó a llover
she was reading in the garden|ella estaba leyendo en el jardín|a dog jumped over the wall|un perro saltó la pared
they were watching the match|estaban mirando el partido|the phone rang|sonó el teléfono
`);

// problema | es | desenlace | es
const LUCK = rows(`
I lost my wallet|perdí la billetera|a neighbour found it|un vecino la encontró
the car broke down|el auto se rompió|a man helped us|un hombre nos ayudó
we got lost|nos perdimos|we had a map|teníamos un mapa
`);
const BAD_LUCK = rows(`
we went to the beach|fuimos a la playa|it started to rain|empezó a llover
I ran to the station|corrí hasta la estación|the train had already left|el tren ya había salido
she cooked a special dinner|ella preparó una cena especial|nobody came|no vino nadie
`);

// intento | es | resultado final | es
const ENDINGS = rows(`
we looked for the keys for an hour|buscamos las llaves una hora|we found them in the car|las encontramos en el auto
they argued all afternoon|discutieron toda la tarde|they agreed|se pusieron de acuerdo
he applied for many jobs|él se presentó a muchos trabajos|he got one in a bank|consiguió uno en un banco
she waited for months|ella esperó durante meses|the letter arrived|llegó la carta
`);

const STORY: Pattern[] = [
  ...each(ROUTINES, [
    ['first … then', 'Para narrar en orden: First, ... Then ...',
      ([a, , b]) => [`first, ${a}. Then ${b}.`, `first, ${a} and then ${b}.`],
      ([, a, , b]) => [`primero, ${a}. Después ${b}.`, `primero, ${a}. Luego ${b}.`, `primero ${a} y después ${b}.`]],
    ['after that', 'after that = «después de eso».',
      ([a, , b]) => [`${a}. After that, ${b}.`, `${a}. Then ${b}.`],
      ([, a, , b]) => [`${a}. Después de eso, ${b}.`, `${a}. Luego de eso, ${b}.`]],
    ['next', 'next = «a continuación»: sirve para el paso siguiente.',
      ([, , b, , c]) => [`next, ${b}. Finally, ${c}.`],
      ([, , , b, , c]) => [`a continuación, ${b}. Por último, ${c}.`, `luego, ${b}. Finalmente, ${c}.`, `después, ${b}. Por último, ${c}.`]],
    ['finally', 'finally cierra una lista de pasos.',
      ([, , b, , c]) => [`then ${b} and finally ${c}.`],
      ([, , , b, , c]) => [`después ${b} y por último ${c}.`, `luego ${b} y finalmente ${c}.`]],
  ]),
  ...each(SUDDEN, [
    ['suddenly', 'suddenly = «de repente»: rompe la acción que estaba en Past Continuous.',
      ([a, , b]) => [`${a} when suddenly ${b}.`, `${a}. Suddenly, ${b}.`],
      ([, a, , b]) => [`${a} cuando de repente ${b}.`, `${a}. De repente, ${b}.`, `${a}. De pronto, ${b}.`]],
  ]),
  ...each(LUCK, [
    ['luckily', 'luckily = «por suerte». Va al principio, con coma.',
      ([a, , b]) => [`${a}. Luckily, ${b}.`, `${a}. Fortunately, ${b}.`],
      ([, a, , b]) => [`${a}. Por suerte, ${b}.`, `${a}. Afortunadamente, ${b}.`]],
  ]),
  ...each(BAD_LUCK, [
    ['unfortunately', 'unfortunately = «lamentablemente».',
      ([a, , b]) => [`${a}. Unfortunately, ${b}.`],
      ([, a, , b]) => [`${a}. Lamentablemente, ${b}.`, `${a}. Por desgracia, ${b}.`, `${a}. Desafortunadamente, ${b}.`]],
  ]),
  ...each(ENDINGS, [
    ['in the end', 'in the end = «al final, después de todo». «at the end of» es «al final de algo».',
      ([a, , b]) => [`${a}. In the end, ${b}.`, `${a}. Eventually, ${b}.`],
      ([, a, , b]) => [`${a}. Al final, ${b}.`]],
    ['eventually', 'eventually = «finalmente, con el tiempo». No significa «eventualmente».',
      ([a, , b]) => [`${a}. Eventually, ${b}.`, `${a}. In the end, ${b}.`],
      ([, a, , b]) => [`${a}. Finalmente, ${b}.`, `${a}. Con el tiempo, ${b}.`, `${a}. Al final, ${b}.`]],
  ]),
];

// ---------- Tiempo ----------
// futuro: condición en presente | es (subjuntivo) | resultado con I'll | es
const FUTURE_TIME = rows(`
I get home|llegue a casa|I will call you|te llamo|te voy a llamar
I finish this|termine esto|I will help you|te ayudo|te voy a ayudar
I have the money|tenga la plata|I will buy a bike|me compro una bici|me voy a comprar una bici
I see Tom|vea a Tom|I will tell him|le digo|le voy a decir
I arrive in London|llegue a Londres|I will send you a photo|te mando una foto|te voy a mandar una foto
`);

// acción larga | es | es (progresivo) | interrupción | es
const WHILE = rows(`
I was cooking|yo cocinaba|yo estaba cocinando|the phone rang|sonó el teléfono
we were sleeping|dormíamos|estábamos durmiendo|someone knocked at the door|alguien golpeó la puerta
she was studying|ella estudiaba|ella estaba estudiando|her brother played the guitar|su hermano tocó la guitarra
they were talking|ellos hablaban|ellos estaban hablando|the teacher came in|entró el profesor
`);

// hábito | es | lo que viene después | forma -ing | es
const ORDER = rows(`
I always wash my hands|siempre me lavo las manos|I eat|eating|comer
we check the doors|revisamos las puertas|we go to bed|going to bed|irnos a dormir
she reads the news|ella lee las noticias|she starts work|starting work|empezar a trabajar
he stretches|él elonga|he goes running|going running|salir a correr
`);

// primero | es | después | es
const AFTER = rows(`
we had dinner|cenamos|we watched a film|vimos una película
the class finished|terminó la clase|we went for a coffee|fuimos a tomar un café
I finished school|terminé el colegio|I got a job|conseguí un trabajo
the guests left|se fueron los invitados|we washed the dishes|lavamos los platos
`);

const UNTIL = rows(`
we waited|esperamos|the rain stopped|paró la lluvia
I studied|estudié|it got dark|se hizo de noche
they played|jugaron|their mother called them|su mamá los llamó
she stayed in the office|ella se quedó en la oficina|she finished the report|terminó el informe
`);

const DURING = rows(`
my phone rang|sonó mi teléfono|the class|la clase
nobody spoke|nadie habló|the exam|el examen
I fell asleep|me quedé dormido|the film|la película
we met a lot of people|conocimos mucha gente|the holidays|las vacaciones
`);

const MEANWHILE = rows(`
I cleaned the kitchen|yo limpié la cocina|my sister did the shopping|mi hermana hizo las compras
Tom painted the walls|Tom pintó las paredes|Lucy made lunch|Lucy hizo el almuerzo
the children played in the park|los chicos jugaron en la plaza|their parents had a coffee|sus padres tomaron un café
`);

const TIME: Pattern[] = [
  ...each(FUTURE_TIME, [
    ['as soon as', 'as soon as + presente (nunca will), aunque hables del futuro.',
      ([a, , b]) => [`as soon as ${a}, ${b}.`, `${b} as soon as ${a}.`],
      ([, a, , b, c]) => [`en cuanto ${a}, ${b}.`, `apenas ${a}, ${b}.`, `en cuanto ${a}, ${c}.`, `apenas ${a}, ${c}.`, `${b} en cuanto ${a}.`]],
    ['when', 'when + presente para hablar del futuro: When I get home, I\'ll...',
      ([a, , b]) => [`when ${a}, ${b}.`, `${b} when ${a}.`],
      ([, a, , b, c]) => [`cuando ${a}, ${b}.`, `cuando ${a}, ${c}.`, `${b} cuando ${a}.`]],
  ]),
  ...each(WHILE, [
    ['while', 'while + acción larga en Past Continuous.',
      ([a, , , b]) => [`while ${a}, ${b}.`, `${b} while ${a}.`, `when ${a}, ${b}.`],
      ([, a, c, , b]) => [`mientras ${a}, ${b}.`, `mientras ${c}, ${b}.`, `${b} mientras ${a}.`, `${b} mientras ${c}.`]],
  ]),
  ...each(ORDER, [
    ['before', 'before + sujeto + presente, o before + -ing.',
      ([a, , b, ing]) => [`${a} before ${b}.`, `${a} before ${ing}.`, `before ${ing}, ${a}.`],
      ([, a, , , b]) => [`${a} antes de ${b}.`, `antes de ${b}, ${a}.`]],
  ]),
  ...each(AFTER, [
    ['after', 'after = «después de (que)». Usá el pasado en las dos partes.',
      ([a, , b]) => [`after ${a}, ${b}.`, `${b} after ${a}.`],
      ([, a, , b]) => [`después de que ${a}, ${b}.`, `${b} después de que ${a}.`]],
  ]),
  ...each(UNTIL, [
    ['until', 'until = «hasta que». En inglés no se usa negación extra.',
      ([a, , b]) => [`${a} until ${b}.`],
      ([, a, , b]) => [`${a} hasta que ${b}.`]],
  ]),
  ...each(DURING, [
    ['during', 'during + sustantivo. Con sujeto + verbo se usa while.',
      ([a, , n]) => [`${a} during ${n}.`, `during ${n}, ${a}.`],
      ([, a, , n]) => [`${a} durante ${n}.`, `durante ${n}, ${a}.`]],
  ]),
  ...each(MEANWHILE, [
    ['meanwhile', 'meanwhile = «mientras tanto»: empieza oración y lleva coma.',
      ([a, , b]) => [`${a}. Meanwhile, ${b}.`],
      ([, a, , b]) => [`${a}. Mientras tanto, ${b}.`, `${a}. Entretanto, ${b}.`]],
  ]),
];

// ---------- Propósito y ejemplos ----------
// acción | es | objetivo (verbo base) | es | con "so that"
const PURPOSES = rows(`
I'm saving money|estoy ahorrando plata|buy a new computer|comprar una computadora nueva|I can buy a new computer|pueda comprar una computadora nueva
she studies English|ella estudia inglés|work abroad|trabajar en el exterior|she can work abroad|pueda trabajar en el exterior
we left early|salimos temprano|avoid the traffic|evitar el tráfico|we could avoid the traffic|pudiéramos evitar el tráfico
he goes to the gym|él va al gimnasio|get fit|ponerse en forma|he can get fit|pueda ponerse en forma
I wrote it down|lo anoté|remember it|acordarme|I could remember it|pudiera acordarme
they moved to the city|se mudaron a la ciudad|find a better job|encontrar un trabajo mejor|they could find a better job|pudieran encontrar un trabajo mejor
`);

// frase general | es | ejemplo 1 | es | ejemplo 2 | es
const EXAMPLES = rows(`
I love outdoor sports|me encantan los deportes al aire libre|cycling|el ciclismo|running|correr
there are many things to do here|acá hay muchas cosas para hacer|visiting museums|visitar museos|going to the market|ir al mercado
some animals can be dangerous|algunos animales pueden ser peligrosos|sharks|los tiburones|snakes|las serpientes
I enjoy some school subjects|me gustan algunas materias|history|historia|biology|biología
you can help at home|podés ayudar en casa|doing the washing-up|lavando los platos|making your bed|haciendo tu cama
`);

const PURPOSE: Pattern[] = [
  ...each(PURPOSES, [
    ['in order to', 'in order to + verbo base = «para». Nunca «for + verbo».',
      ([a, , b]) => [`${a} in order to ${b}.`, `${a} to ${b}.`, `${a} so as to ${b}.`],
      ([, a, , b]) => [`${a} para ${b}.`, `${a} con el fin de ${b}.`]],
    ['so that', 'so that + sujeto + can/could = «para que».',
      ([a, , , , c]) => [`${a} so that ${c}.`, `${a} so ${c}.`],
      ([, a, , , , c]) => [`${a} para que ${c}.`, `${a} así ${c}.`]],
  ]),
  ...each(EXAMPLES, [
    ['such as', 'such as + ejemplos, sin verbo conjugado.',
      ([a, , b, , c]) => [`${a}, such as ${b} and ${c}.`, `${a}, like ${b} and ${c}.`, `${a}, for example ${b} and ${c}.`],
      ([, a, , b, , c]) => [`${a}, como ${b} y ${c}.`, `${a}, tales como ${b} y ${c}.`]],
    ['like', 'like + ejemplo = «como» (informal).',
      ([a, , b]) => [`${a}, like ${b}.`, `${a}, such as ${b}.`],
      ([, a, , b]) => [`${a}, como ${b}.`]],
    ['for example', 'for example va entre comas o empieza oración.',
      ([a, , b]) => [`${a}, for example, ${b}.`, `${a}, for instance, ${b}.`],
      ([, a, , b]) => [`${a}, por ejemplo, ${b}.`]],
    ['for instance', 'for instance = for example.',
      ([a, , , , c]) => [`${a}. For instance, ${c}.`, `${a}. For example, ${c}.`],
      ([, a, , , , c]) => [`${a}. Por ejemplo, ${c}.`]],
  ]),
];

// ---------- Opinar, aclarar y cerrar ----------
const OPINIONS = rows(`
this city is too noisy|esta ciudad es demasiado ruidosa
learning languages is very useful|aprender idiomas es muy útil
children spend too much time on their phones|los chicos pasan demasiado tiempo con el teléfono
public transport should be cheaper|el transporte público debería ser más barato
reading is better than watching TV|leer es mejor que mirar televisión
working from home is a good idea|trabajar desde casa es una buena idea
exams are not always fair|los exámenes no siempre son justos
`);

// idea equivocada | es | lo real | es
const ACTUALLY = rows(`
he looks very serious|él parece muy serio|he is really funny|es muy gracioso
I thought the film was long|pensé que la película era larga|it was only an hour|duraba solo una hora
people say it is easy|la gente dice que es fácil|it is quite difficult|es bastante difícil
she seems shy|ella parece tímida|she loves meeting people|le encanta conocer gente
`);

const NOWADAYS = rows(`
most people pay by card|la mayoría de la gente paga con tarjeta
many students study online|muchos estudiantes estudian en línea
nobody writes letters|nadie escribe cartas
a lot of people work from home|mucha gente trabaja desde su casa
`);

// tema | es | cambio de tema | es
const CHANGE = rows(`
I saw Ana yesterday|ayer vi a Ana|have you called your mother|llamaste a tu mamá
we had a great time|la pasamos genial|do you still have my book|todavía tenés mi libro
the party is on Friday|la fiesta es el viernes|did you pay the rent|pagaste el alquiler
`);

const OPINION: Pattern[] = [
  ...each(OPINIONS, [
    ['in my opinion', 'in my opinion = «en mi opinión». Nunca «according to me».',
      ([a]) => [`in my opinion, ${a}.`, `I think ${a}.`, `I think that ${a}.`],
      ([, a]) => [`en mi opinión, ${a}.`, `para mí, ${a}.`]],
    ['personally', 'personally, + I think... = «personalmente».',
      ([a]) => [`personally, I think ${a}.`, `personally, I think that ${a}.`],
      ([, a]) => [`personalmente, creo que ${a}.`, `personalmente, pienso que ${a}.`]],
    ['to sum up', 'to sum up = «para resumir»: abre la conclusión de un texto.',
      ([a]) => [`to sum up, ${a}.`, `all in all, ${a}.`],
      ([, a]) => [`para resumir, ${a}.`, `en resumen, ${a}.`]],
    ['all in all', 'all in all = «en general, considerando todo».',
      ([a]) => [`all in all, I believe ${a}.`, `all in all, I think ${a}.`],
      ([, a]) => [`en definitiva, creo que ${a}.`, `considerando todo, creo que ${a}.`, `en general, creo que ${a}.`]],
  ]),
  ...each(ACTUALLY, [
    ['actually', 'actually = «en realidad». NO es «actualmente».',
      ([a, , b]) => [`${a}, but actually ${b}.`, `${a}, but in fact ${b}.`],
      ([, a, , b]) => [`${a}, pero en realidad ${b}.`]],
    ['in fact', 'in fact = «de hecho».',
      ([a, , b]) => [`${a}. In fact, ${b}.`, `${a}. Actually, ${b}.`],
      ([, a, , b]) => [`${a}. De hecho, ${b}.`, `${a}. En realidad, ${b}.`]],
  ]),
  ...each(NOWADAYS, [
    ['nowadays', 'nowadays = «hoy en día / actualmente».',
      ([a]) => [`nowadays, ${a}.`, `these days, ${a}.`],
      ([, a]) => [`hoy en día, ${a}.`, `actualmente, ${a}.`, `en la actualidad, ${a}.`]],
  ]),
  (rng) => {
    const [a, aEs, b, bEs] = pick(rng, CHANGE);
    return draft('by the way', 'by the way = «a propósito, por cierto»: para cambiar de tema.',
      [`${aEs}. A propósito, ¿${bEs}?`, `${aEs}. Por cierto, ¿${bEs}?`], `${a}. By the way, ${b}?`);
  },
  (rng) => {
    const [a, aEs, b, bEs] = pick(rng, CHANGE);
    return draft('anyway', 'anyway = «en fin, de todos modos»: para volver al punto o cambiar.',
      [`${aEs}. En fin, ¿${bEs}?`, `${aEs}. Bueno, en fin, ¿${bEs}?`, `${aEs}. De todos modos, ¿${bEs}?`], `${a}. Anyway, ${b}?`);
  },
];

export const CONNECTOR_PATTERNS: Record<string, Pattern[]> = {
  'v-add': ADD,
  'v-contrast': CONTRAST,
  'v-cause': CAUSE,
  'v-result': RESULT,
  'v-story': STORY,
  'v-time': TIME,
  'v-purpose': PURPOSE,
  'v-opinion': OPINION,
};
