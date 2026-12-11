import type { Topic } from '../domain/types';
import { SITUATIONS } from './situations';

const t = (id: string, group: Topic['group'], title: string, rules: string): Topic => ({ id, group, title, rules: rules.trim().split('\n') });

export const TOPICS: Topic[] = [
  t('u1', 'Unidades', 'Preguntas, Present Simple y Continuous', `
Present Simple: rutinas, hechos y horarios. Preguntas con do/does + sujeto + verbo base.
Present Continuous: lo que pasa ahora o algo temporal (am/is/are + -ing).
Verbos de estado (know, like, want, need, understand, believe) casi nunca van en -ing.
Pregunta por el sujeto sin auxiliar: Who lives here?
Pregunta indirecta: Do you know where he lives?`),
  t('u2', 'Unidades', 'Past Simple, Past Continuous y conectores', `
Past Simple: acción terminada. Negativo y pregunta con did + verbo base.
Past Continuous: acción en progreso (was/were + -ing).
while + acción larga, when + acción corta.
because (causa), so (consecuencia), but (contraste).
although no se combina con but; however va al principio, con coma.`),
  t('u3', 'Unidades', 'Futuro y relative clauses', `
going to: intención, plan o predicción con evidencia.
Present Continuous con valor de futuro: arreglo ya organizado.
who (personas), which (cosas), where (lugares), whose (posesión), that.
En who called, who representa a quien llamó. En who she called, she hizo la llamada y who representa a quien la recibió.
Después de una relativa entre comas, el sujeto principal sigue siendo el mismo: My cousin, who lives nearby, works here.
Relativo como objeto: se puede omitir. Nunca repitas el objeto.`),
  t('u4', 'Unidades', 'Present Perfect y some / any / no', `
have/has + participio. Experiencias (ever, never), noticias (just), resultados (already, yet).
been = fue y volvió · gone = fue y no volvió.
some en afirmativas y pedidos; any en negativas y preguntas; no = not any.`),
  t('u5', 'Unidades', 'Comparativos, superlativos, too / enough', `
Cortos: -er / the -est. Largos: more / the most.
Irregulares: good-better-best, bad-worse-worst, far-further-furthest.
as ... as / not as ... as. much better.
too + adjetivo; adjetivo + enough; too much (incontable), too many (contable).`),
  t('u6', 'Unidades', 'will y shall', `
will: decisión en el momento, promesa o predicción por opinión.
won't = will not. Shall I...? ofrece · Shall we...? sugiere.
Plan previo o evidencia: going to, no will.`),
  t('u7', 'Unidades', 'Infinitivo, gerundio y have to / must', `
enjoy, finish, mind, avoid, suggest + -ing. Después de preposición, -ing.
want, need, decide, hope, plan, learn, would like + to + verbo.
Propósito: to + verbo (nunca for buy).
mustn't = prohibido · don't have to = no hace falta.
Después de un modal: verbo base sin to.`),
  t('u8', 'Unidades', 'should, First Conditional y posesivos', `
should + verbo base: consejo.
If + presente, will + verbo base. Después de if no va will. unless = if not.
my, your, his, her... van con sustantivo; mine, yours, hers... van solos.`),
  t('g9a', 'Grammar Bank', '9A · Second conditional', `
If + Past Simple, would + verbo base: algo imaginario o poco probable.
If I were you... (consejo). could = posibilidad.`),
  t('g9b', 'Grammar Bank', '9B · Present Perfect + for / since', `
Empezó en el pasado y sigue: I've lived here for 20 years.
for + período · since + comienzo. Pregunta: How long have you...?`),
  t('g9c', 'Grammar Bank', '9C · Present Perfect o Past Simple', `
Período terminado → Past Simple. Período abierto → Present Perfect.
Si la persona murió o la situación terminó, Past Simple.`),
  t('g10a', 'Grammar Bank', '10A · Expresar movimiento', `
across (de lado a lado) · through (por dentro).
into / out of + sustantivo; in / out sin sustantivo.
come = hacia vos · go = alejándose. back = de vuelta.`),
  t('g10b', 'Grammar Bank', '10B · Orden de los phrasal verbs', `
Separables: Turn the TV off = Turn off the TV.
Con pronombre siempre en el medio: Turn it off.
Inseparables: look for, look after, get on with.`),
  t('g10c', 'Grammar Bank', '10C · Voz pasiva', `
am/is/are + participio (presente) · was/were + participio (pasado).
Se usa cuando no importa quién lo hizo. by + autor.`),
  t('g11a', 'Grammar Bank', '11A · used to', `
used to: antes sí, ahora no. didn't use to / Did you use to...?
Para hábitos presentes: usually + presente.`),
  t('g11b', 'Grammar Bank', '11B · might / may', `
might (not) + verbo base = quizás. Igual para todas las personas.`),
  t('g11c', 'Grammar Bank', '11C · So / Neither + auxiliar', `
So do I (yo también) · Neither am I (yo tampoco).
El auxiliar depende del tiempo de la otra frase.`),
  t('g12a', 'Grammar Bank', '12A · Past Perfect', `
had + participio: antes de otro hecho pasado.
'd + participio = had · 'd + verbo base = would.`),
  t('g12b', 'Grammar Bank', '12B · Reported speech', `
presente → pasado, will → would, can → could, pasado → past perfect.
say sin persona · tell con persona.`),
  t('g12c', 'Grammar Bank', '12C · Preguntas sin auxiliar', `
Si Who/What es el sujeto, no hay auxiliar: Who painted it?
Si es el objeto, sí: What music do you like?`),
  t('v-add', 'Conectores', 'Conectores: sumar ideas', `
and, also, too, as well, either, both… and, in addition, what's more, besides.
also antes del verbo; too y as well al final; either en negativas.`),
  t('v-contrast', 'Conectores', 'Conectores: contraste', `
although / even though + sujeto + verbo. despite / in spite of + sustantivo o -ing.
but une dos ideas; however y on the other hand abren oración; whereas compara.`),
  t('v-cause', 'Conectores', 'Conectores: causa', `
because / as / since + sujeto + verbo. because of / due to + sustantivo.
The reason is that...`),
  t('v-result', 'Conectores', 'Conectores: consecuencia', `
so, that's why, as a result, therefore.
so + adjetivo + that · such + (a) + adjetivo + sustantivo + that.`),
  t('v-story', 'Conectores', 'Conectores: contar una historia', `
first, then, after that, next, finally, in the end, eventually.
suddenly (de repente), luckily (por suerte), unfortunately (lamentablemente).`),
  t('v-time', 'Conectores', 'Conectores: tiempo', `
when, while, as soon as, before, after, until, during, meanwhile.
Para hablar del futuro, usá presente después de when, as soon as y until.
By Friday = a más tardar el viernes. Until Friday = hasta el viernes. By two minutes = por una diferencia de dos minutos.
For ten minutes = durante diez minutos. Since eight = desde las ocho. During the meeting = durante la reunión.`),
  t('v-purpose', 'Conectores', 'Conectores: propósito y ejemplos', `
in order to + verbo · so that + sujeto + can / could.
for example, for instance, such as, like.`),
  t('v-opinion', 'Conectores', 'Conectores: opinar, aclarar y cerrar', `
in my opinion, personally · actually = en realidad · nowadays = hoy en día.
in fact, by the way, anyway, to sum up, all in all.`),
  t("v-plurals", "Gramática básica", "Plurales irregulares", "Cambian por dentro: man → men, woman → women, foot → feet, tooth → teeth, mouse → mice.\nOtros: child → children, person → people. Iguales: sheep, fish, deer.\n-f / -fe → -ves: knife → knives, leaf → leaves. Consonante + y → -ies: baby → babies."),
  t("v-modifiers", "Gramática básica", "Modificadores: very, really, quite", "very y really + adjetivo = muy. quite = bastante.\nCon verbos se usa really: I really like it.\nquite va antes del artículo: quite a big house."),
  t("v-feelings", "Vocabulario", "Sentimientos y estados físicos", "Con be: I am happy, I am hungry, I am cold.\nlook / feel + adjetivo: You look tired. I feel sad.\nbored = aburrido (me siento) · boring = aburrido (aburre)."),
  t("v-jobs", "Vocabulario", "Profesiones y ocupaciones", "Siempre con a / an: She is a teacher. He is an engineer.\nwork as + profesión · work in + lugar · work for + empresa.\nWhat do you do? = ¿De qué trabajás?"),
  t("v-study", "Vocabulario", "Trabajo y estudios", "do homework / an exam · take notes · hand in a project.\npass = aprobar · fail = desaprobar · take = rendir.\nhave to / need to + verbo base para tareas pendientes."),
  t("v-likes", "Vocabulario", "Gustos e intereses personales", "like / love / enjoy / hate / don't mind + -ing.\ninterested in · good at · keen on · fond of.\nwould like to + verbo (deseo puntual)."),
  t("v-habits", "Vocabulario", "Actividades habituales", "Present Simple para rutinas.\nalways, usually, often, sometimes, never: antes del verbo y después de be.\nonce / twice / three times a week al final."),
  t("v-possessive", "Gramática básica", "Posesivo 's (genitivo sajón)", "Un dueño: Tom's car, my sister's room.\nPlural con s: my parents' house (apóstrofo después).\nPlural irregular: the children's toys. Dos dueños de lo mismo: Ana and Tom's flat."),
  t("v-timeprep", "Gramática básica", "Preposiciones de tiempo: at, in, on", "at: horas, at night, at the weekend, at Christmas.\non: días y fechas: on Monday, on 5 May.\nin: meses, años, estaciones, in the morning; in two days = dentro de dos días."),
  t("v-placeprep", "Gramática básica", "Preposiciones de lugar y destino: at, in, to", "at: punto o actividad (at home, at work, at the door).\nin: dentro (in the kitchen, in London).\nto: hacia dónde (go to school). go home sin to; arrive at / in."),
  t("v-where", "Gramática básica", "Ubicación y movimiento: behind, next to, into…", "behind (detrás), next to (al lado), in front of (delante), between (entre dos), opposite (enfrente).\ninto = hacia adentro · out of = hacia afuera.\nin front of es del mismo lado; opposite es cruzando.\nAcross cruza de un lado al otro. Through atraviesa por dentro. Past pasa de largo. Along sigue un recorrido. Towards indica dirección."),
  t("v-weather", "Vocabulario", "Clima y estaciones del año", "El sujeto es it: It's sunny. It's raining.\nWhat's the weather like? = ¿Cómo está el clima?\nEstaciones con in: in summer, in winter."),
  t("v-leisure", "Vocabulario", "Actividades de ocio", "go + -ing: go swimming, go fishing, go shopping.\nplay + deporte o juego; play the + instrumento.\ndo + yoga, karate, exercise."),
  t("v-past", "Vocabulario", "Actividades y experiencias pasadas", "Past Simple: momento terminado (yesterday, last year, ago).\nPresent Perfect: experiencia sin fecha (ever, never).\nago va al final: two years ago."),
  t("v-rooms", "Vocabulario", "Partes de la casa y habitaciones", "There is (uno) · there are (varios).\nupstairs (arriba), downstairs (abajo), sin preposición.\nin the kitchen, on the first floor, at home."),
  t("v-furniture", "Vocabulario", "Muebles y objetos del hogar", "There is a... / There are some...\nfurniture es incontable: some furniture, a piece of furniture.\non the shelf, in the drawer, on the wall."),
  t("v-food", "Vocabulario", "Comidas y bebidas", "Contables: an egg, two apples · how many.\nIncontables: bread, milk, rice · how much, some.\nsome en afirmativas y pedidos; any en negativas y preguntas."),
  t("v-travel", "Vocabulario", "Turismo, vacaciones y viajes", "go on holiday · go sightseeing · book a room.\nby plane / train / car; on foot.\ntrip = viaje puntual · travel = viajar (incontable)."),
  t("v-directions", "Vocabulario", "Pedir y dar indicaciones", "Excuse me, how do I get to...? / Is there a... near here?\nGo straight on · turn left / right · take the first street.\nIt's on your left · at the end of the street · opposite the bank."),
  t('v-house', 'Vocabulario', 'Housework', `
do the washing-up / ironing / shopping, make the bed, lay / clear the table.`),
  t('v-shop', 'Vocabulario', 'Shopping', `
fit = te entra (talle) · suit = te queda bien. En receipt la p no suena.`),
  t('v-city', 'Vocabulario', 'City places', `
library = biblioteca (librería es bookshop).
También: chemist (farmacia), post office (correo), police station (comisaría), town hall.`),
  t('v-pairs1', 'Vocabulario', 'Verb pairs I', `
wear/carry · win/earn · know/meet · hope/wait · watch/look at · look/look like.`),
  t('v-pairs2', 'Vocabulario', 'Verb pairs II', `
miss/lose · bring/take · look for/find · say/tell · lend/borrow · hear/listen to.`),
  t('v-phrasal', 'Vocabulario', 'Phrasal verbs', `
El acento va en la partícula: give UP, turn OFF. look forward to + -ing.`),
  t('v-animals', 'Vocabulario', 'Animals', `
Plurales: deer-deer, sheep-sheep, mouse-mice, fish-fish. bite (dientes) / sting (veneno).`),
  t('v-school', 'Vocabulario', 'School subjects', `
good at / bad at + materia o -ing. Maths es singular.`),
  t('v-life', 'Vocabulario', 'Life events', `
I was born (siempre pasiva). marry somebody, be married to somebody.`),
  ...SITUATIONS.map(({ id, group, title, uses }) => ({ id, group, title, rules: uses })),
];

export const topicById = (id: string) => TOPICS.find((x) => x.id === id)!;
