// Explicaciones y situaciones nuevas para cada estructura.
// Práctica: "español | inglés ~ otra válida | parte clave/alternativa ; otra parte clave"
// La parte clave se compara con las contracciones desarrolladas ("do not", "i have").
import type { Category } from '../domain/lab/model';
import { reviewExamples, reviewPractice, TRANSLATION_LESSONS } from './translation-review';

export interface Concept {
  id: string;
  category: Category;
  title: string;
  rule: string;
  why: string;
  think: string;
  /** Otro enfoque, para cuando el mismo error se repite. */
  other: string;
  examples: [string, string][];
  /** Frases del banco general que también ejercitan esta estructura. */
  match?: RegExp;
  practice: string;
}

export const CONCEPTS: Concept[] = [
  {
    id: 'since-for-ago', category: 'perfect', title: 'since / for / ago',
    rule: 'since + punto de inicio · for + duración · ago + pasado terminado.',
    why: '«Desde hace dos años» es una duración: lleva for. «Desde 2024» es un punto de partida: lleva since. «Hace dos años» cuenta hacia atrás un hecho terminado: ago con pasado simple.',
    think: '¿Sigue pasando? Present perfect con since o for. ¿Ya pasó y digo hace cuánto? Pasado simple con ago.',
    other: 'Preguntate qué viene después: una fecha o un momento (since March, since I was a child) o una cantidad de tiempo (for five years). Si podés poner «hace» sin «desde», es ago.',
    examples: [['I have lived here since 2020.', 'Vivo acá desde 2020.'], ['I have lived here for five years.', 'Vivo acá desde hace cinco años.'], ['I moved here five years ago.', 'Me mudé acá hace cinco años.']],
    match: /\b(since|ago)\b|\bfor (a|one|two|three|four|five|six|ten|twenty|\d+) (day|week|month|year|hour)s?\b/i,
    practice: `Trabajo como desarrollador desde 2024.|I have worked as a developer since 2024.~I have been working as a developer since 2024.|have worked/have been working ; since 2024
Estudio inglés desde hace dos años.|I have studied English for two years.~I have been studying English for two years.|have studied/have been studying ; for two years
Mi hermana vive en Córdoba desde marzo.|My sister has lived in Córdoba since March.~My sister has been living in Córdoba since March.|has lived/has been living ; since march
Me mudé a esta ciudad hace cinco años.|I moved to this city five years ago.|moved ; five years ago/5 years ago
Voy al gimnasio desde enero.|I have been going to the gym since January.~I have gone to the gym since January.|have been going/have gone ; since january
Compré esta computadora hace tres meses.|I bought this computer three months ago.|bought ; three months ago/3 months ago
Conozco a Pablo desde que éramos chicos.|I have known Pablo since we were children.~I have known Pablo since we were kids.|have known ; since we were
No como carne desde hace un año.|I have not eaten meat for a year.~I have not eaten meat for one year.|have not eaten ; for a year/for one year
El local abrió hace una semana.|The shop opened a week ago.~The shop opened one week ago.|opened ; a week ago/one week ago`,
  },
  {
    id: 'past-vs-perfect', category: 'perfect', title: 'Present perfect o past simple',
    rule: 'Momento terminado → past simple. Experiencia o algo que llega hasta hoy → present perfect.',
    why: 'Con yesterday, last year, in 2023 o ago el momento está cerrado y no admite have. Con never, ever, yet, already, since o for el período sigue abierto.',
    think: 'Buscá la expresión de tiempo antes de elegir el verbo.',
    other: 'Preguntate «¿puedo decir exactamente cuándo fue?». Si la frase lo dice, va past simple.',
    examples: [['I saw that film last week.', 'Vi esa película la semana pasada.'], ['I have seen that film twice.', 'Vi esa película dos veces (en mi vida).'], ['He retired five years ago.', 'Se jubiló hace cinco años.']],
    match: /\b(have|has) (never |already |just |ever )?\w+(ed|en)\b|\byet\b|\blast (week|year|night|month)\b/i,
    practice: `Mi papá se jubiló el año pasado.|My dad retired last year.|retired
Nunca estuve en Italia.|I have never been to Italy.|have never been
Ayer perdí las llaves.|I lost my keys yesterday.~I lost the keys yesterday.~Yesterday I lost my keys.|lost
Todavía no terminé el informe.|I have not finished the report yet.|have not finished
En 2023 viajé solo por primera vez.|In 2023 I travelled alone for the first time.~I travelled alone for the first time in 2023.|travelled/traveled
Ya hablé con mi jefe.|I have already spoken to my boss.~I have already spoken with my boss.~I already spoke to my boss.|have already spoken/already spoke
¿Alguna vez probaste sushi?|Have you ever tried sushi?|have you ever tried
Mi tío se divorció hace dos años.|My uncle got divorced two years ago.|got divorced`,
  },
  {
    id: 'past-perfect', category: 'perfect', title: 'Past perfect (had + participio)',
    rule: 'Lo que ya había pasado antes de otro momento del pasado lleva had + participio.',
    why: 'Ordena dos hechos pasados: el anterior va con had.',
    think: 'Si en español dirías «ya había…», en inglés va had.',
    other: 'Dibujá dos puntos en el pasado. El que está más lejos de hoy lleva had.',
    examples: [['When I arrived, he had already left.', 'Cuando llegué, ya se había ido.'], ['I had never seen snow before.', 'Nunca había visto nieve antes.']],
    match: /\bhad (already |never |just )?(been|gone|left|started|finished|\w+ed|\w+en)\b/i,
    practice: `Cuando llegué a la oficina, la reunión ya había empezado.|When I got to the office, the meeting had already started.~When I arrived at the office, the meeting had already started.|had already started
Nunca había manejado en la nieve antes de ese viaje.|I had never driven in the snow before that trip.|had never driven
Mi amigo ya había comprado las entradas.|My friend had already bought the tickets.|had already bought
Me di cuenta de que había olvidado el cargador.|I realised I had forgotten the charger.~I realised that I had forgotten the charger.|had forgotten
Cuando prendimos la tele, el partido ya había terminado.|When we turned on the TV, the match had already finished.~When we turned the TV on, the match had already finished.|had already finished/had already ended
No tenía hambre porque ya había comido.|I was not hungry because I had already eaten.|had already eaten`,
  },
  {
    id: 'passive', category: 'passive', title: 'Voz pasiva',
    rule: 'be (en el tiempo que corresponda) + participio: was built, had been built, is being repaired.',
    why: 'Cuando importa lo que le pasó a la cosa y no quién lo hizo, el verbo be lleva el tiempo.',
    think: 'Primero elegí el tiempo y ponelo en be; después agregá el participio.',
    other: 'No es «la casa ha construido»: la casa no construye nada. Si el sujeto recibe la acción, falta un be.',
    examples: [['The house was built in 1920.', 'La casa fue construida en 1920.'], ['The house had been built a century earlier.', 'La casa había sido construida un siglo antes.'], ['My computer is being repaired.', 'Están arreglando mi computadora.']],
    match: /\b(is|are|was|were|been|being) (built|made|written|sold|opened|restored|repaired|cancelled|invented|found|stolen|broken)\b/i,
    practice: `El puente fue construido en 1900.|The bridge was built in 1900.|was built
La oficina había sido pintada la semana anterior.|The office had been painted the week before.~The office had been painted the previous week.|had been painted
Mi teléfono está siendo reparado.|My phone is being repaired.|is being repaired
El vuelo fue cancelado.|The flight was cancelled.~The flight was canceled.|was cancelled/was canceled
Las entradas se venden en internet.|The tickets are sold online.~Tickets are sold online.|are sold
La aplicación ha sido actualizada.|The app has been updated.|has been updated
Me robaron la bicicleta ayer.|My bike was stolen yesterday.~My bicycle was stolen yesterday.~Someone stole my bike yesterday.|was stolen/stole`,
  },
  {
    id: 'ing-or-to', category: 'patterns', title: 'Verbo + -ing o + to',
    rule: 'enjoy, avoid, finish, keep, mind + -ing · want, decide, hope, learn, promise, need + to.',
    why: 'Lo define el primer verbo, no se puede deducir del español.',
    think: 'Aprendé el verbo junto con lo que le sigue: «avoid doing», «decide to do».',
    other: 'Los que miran hacia adelante (want, hope, plan, decide) suelen pedir to; los que hablan de la actividad en sí (enjoy, avoid, finish) piden -ing.',
    examples: [['I enjoy walking.', 'Disfruto caminar.'], ['I decided to stay.', 'Decidí quedarme.'], ['Stop smoking. / He stopped to smoke.', 'Dejá de fumar. / Paró para fumar.']],
    match: /\b(enjoy|avoid|finish|keep|mind|stop|want|decide|hope|learn|promise|need)(s|ed)? (to \w+|\w+ing)\b/i,
    practice: `Evito usar el celular mientras estudio.|I avoid using my phone while I study.~I avoid using my phone while studying.|avoid using
Quiero aprender a programar en Python.|I want to learn to program in Python.~I want to learn how to program in Python.|want to learn
Terminé de ordenar mi cuarto.|I finished tidying my room.~I have finished tidying my room.|finished tidying/finished cleaning
Decidimos tomar el tren.|We decided to take the train.|decided to take
Disfruto entrenar por la mañana.|I enjoy training in the morning.~I enjoy working out in the morning.|enjoy training/enjoy working
Mi hermano dejó de fumar.|My brother stopped smoking.~My brother quit smoking.|stopped smoking/quit smoking/given up smoking
Espero verte pronto.|I hope to see you soon.|hope to see
No me importa esperar.|I do not mind waiting.|do not mind waiting
Prometí no llegar tarde.|I promised not to be late.~I promised not to arrive late.|promised not to`,
  },
  {
    id: 'purpose-to', category: 'patterns', title: '«Para» + verbo = to',
    rule: 'Para decir con qué fin, to + verbo base: money to rent, something to eat.',
    why: '«for» va con sustantivos (for dinner), no con el verbo base.',
    think: 'Si después de «para» viene un infinitivo, escribí to.',
    other: 'for + cosa · to + acción.',
    examples: [['I went out to buy bread.', 'Salí a comprar pan.'], ["I don't have money to rent it.", 'No tengo plata para alquilarlo.']],
    match: /\bto (buy|rent|eat|get|pay|see)\b/i,
    practice: `Necesito plata para pagar el alquiler.|I need money to pay the rent.|to pay
Fui al centro para comprar zapatillas.|I went downtown to buy trainers.~I went to the city centre to buy trainers.~I went downtown to buy sneakers.|to buy
No hay nada para comer.|There is nothing to eat.~There is not anything to eat.|to eat
Me levanté temprano para estudiar.|I got up early to study.|to study
Usamos la app para practicar inglés.|We use the app to practise English.~We use the app to practice English.|to practise/to practice
Te llamo para avisarte algo.|I am calling you to tell you something.~I am calling to tell you something.|to tell`,
  },
  {
    id: 'prepositions', category: 'prepositions', title: 'Preposiciones que cambian respecto del español',
    rule: 'go to · get to / arrive at · think about · far from · wait for · listen to · good at · married to · depend on · look at.',
    why: 'La preposición la pide el verbo o el adjetivo en inglés, no la traducción palabra por palabra.',
    think: 'Guardá la pareja completa (think about), no el verbo suelto.',
    other: 'Movimiento hacia un lugar: to. Llegada a un edificio o punto: at. A casa: sin preposición (get home).',
    examples: [['I go to school by bus.', 'Voy a la escuela en colectivo.'], ["I'm thinking about my new job.", 'Estoy pensando en mi trabajo nuevo.'], ['I got home late.', 'Llegué a casa tarde.']],
    match: /\b(go|went) to\b|\b(think|thinking) about\b|\blook(ing)? at\b|\bgood at\b|\bwait(ing)? for\b|\blisten(ing)? to\b/i,
    practice: `Los lunes voy a la universidad en tren.|I go to university by train on Mondays.~On Mondays I go to university by train.|go to
Estoy pensando en cambiar de trabajo.|I am thinking about changing jobs.~I am thinking of changing jobs.|thinking about/thinking of
Mi gimnasio está lejos de mi casa.|My gym is far from my house.~My gym is far from home.|far from
Esperame en la puerta.|Wait for me at the door.|wait for me
Escucho música mientras trabajo.|I listen to music while I work.~I listen to music while working.|listen to
Mirá esas nubes.|Look at those clouds.|look at
Soy bueno en matemáticas.|I am good at maths.~I am good at math.|good at
Llegamos a casa a medianoche.|We got home at midnight.~We arrived home at midnight.|got home/arrived home
Depende del precio.|It depends on the price.|depends on`,
  },
  {
    id: 'articles', category: 'articles', title: 'a / an / the / sin artículo',
    rule: 'Oficios con a/an · algo conocido con the · plurales y cosas en general sin artículo.',
    why: 'En español se puede decir «trabaja como carpintero» o «me encantan las ofertas»; en inglés es «as a carpenter» y «I love bargains».',
    think: '¿Es uno cualquiera (a), uno que ya sabemos cuál es (the) o la cosa en general (nada)?',
    other: 'Si podés agregar «ese/esa», probablemente va the. Si podés agregar «en general», no va nada.',
    examples: [['She works as a nurse.', 'Trabaja como enfermera.'], ['Turn off the light.', 'Apagá la luz.'], ['I love bargains.', 'Me encantan las ofertas.']],
    match: /\bas (a|an) \w+|\bthe (light|door|window|bank)\b/i,
    practice: `Mi hermana trabaja como diseñadora.|My sister works as a designer.|as a designer
Quiero conseguir un trabajo como programador.|I want to get a job as a programmer.~I want to get a job as a developer.|as a programmer/as a developer
Cerrá la puerta, por favor.|Close the door, please.~Please close the door.|the door
Los perros son más sociables que los gatos.|Dogs are more sociable than cats.|dogs are
Trabajo en una oficina.|I work in an office.|an office
Me encantan las ofertas.|I love bargains.~I love special offers.|love bargains/love special offers/love offers
Apagué la luz antes de salir.|I turned off the light before leaving.~I turned the light off before leaving.~I turned off the light before I left.|the light
Esperé una hora en el banco.|I waited for an hour at the bank.~I waited an hour at the bank.|an hour ; the bank`,
  },
  {
    id: 'reported', category: 'reported', title: 'Estilo indirecto',
    rule: 'Al contar lo que alguien dijo en pasado, el verbo retrocede un tiempo: will → would, is → was, did → had done.',
    why: 'Lo que dijo se cuenta desde hoy: el punto de vista ya cambió.',
    think: 'said / told me + (that) + un tiempo más atrás. told lleva persona; said no.',
    other: 'Primero escribí la frase original entre comillas. Después corré cada verbo un paso al pasado.',
    examples: [['He said he would pay for it.', 'Dijo que él lo pagaba.'], ['She told me the sale was going to end.', 'Me dijo que las rebajas terminaban.'], ['He told me it had many problems.', 'Me contó que tenía muchos problemas.']],
    match: /\b(said|told (me|him|her|us|them))\b/i,
    practice: `Mi jefe me dijo que la reunión empezaba a las diez.|My boss told me the meeting started at ten.~My boss told me that the meeting started at ten.~My boss told me the meeting was starting at ten.~My boss told me that the meeting was going to start at ten.|told me ; started/was starting/was going to start
Ella dijo que me llamaría.|She said she would call me.~She said that she would call me.|she would call
Mi amigo me contó que estaba cansado.|My friend told me he was tired.~My friend told me that he was tired.|told me ; was tired
El técnico dijo que la batería estaba rota.|The technician said the battery was broken.~The technician said that the battery was broken.|said ; was broken
Me dijeron que había perdido el vuelo.|They told me I had missed the flight.~They told me that I had missed the flight.|told me ; had missed
Mi papá dijo que él lo pagaba.|My dad said he would pay for it.~My dad said that he would pay for it.|would pay
Me pidió que no llegara tarde.|He asked me not to be late.~He asked me not to arrive late.~She asked me not to be late.~She asked me not to arrive late.|asked me not to`,
  },
  {
    id: 'relative-pronouns', category: 'relatives', title: 'who / which / that / whose',
    rule: 'who: personas · which: cosas · that: cualquiera de las dos · whose: «cuyo». Nunca what, y sin repetir el sujeto.',
    why: 'Si el relativo hace de sujeto, no repitas el pronombre: «my aunt, who is…». Después de cerrar la relativa tampoco repitas «she» si el sujeto principal ya es «my aunt».',
    think: 'Si podés decir «la cual» o «el cual», no es what.',
    other: '«what» significa «lo que»: I know what you want. Detrás de un sustantivo nunca va.',
    examples: [...reviewExamples('relative-pronouns'),
      ['A friend whose brother works here.', 'Un amigo cuyo hermano trabaja acá.'], ['The restaurant that is opposite the square.', 'El restaurante que está frente a la plaza.']],
    match: /\b(who|which|that|whose|where) (is|was|has|have|had|works|lives)\b|\bwhose\b/i,
    practice: `${reviewPractice('relative-pronouns')}
Conocí a una chica cuyo padre es piloto.|I met a girl whose father is a pilot.|whose father
Mi vecino, que es muy amable, me ayudó.|My neighbour, who is very kind, helped me.|who is
Ese es el celular que quiero comprar.|That is the phone that I want to buy.~That is the phone I want to buy.~That is the phone which I want to buy.|phone
La empresa que desarrolla la app está en Córdoba.|The company that develops the app is in Córdoba.~The company which develops the app is in Córdoba.|that develops/which develops
El café donde estudio cierra a las ocho.|The café where I study closes at eight.|where i study
Mi abuelo, que nació en 1940, sigue trabajando.|My grandfather, who was born in 1940, is still working.~My grandfather, who was born in 1940, still works.|who was born
Eso es lo que necesito.|That is what I need.|what i need`,
  },
  {
    id: 'modals', category: 'modals', title: 'Modales: must, have to, should, might',
    rule: 'Después del modal va el verbo sin to. mustn’t = prohibido · don’t have to = no hace falta.',
    why: 'La negación de «must» y la de «have to» significan cosas opuestas.',
    think: '¿Está prohibido o es opcional? Elegí mustn’t o don’t have to.',
    other: 'should aconseja, must obliga, might deja abierta la posibilidad.',
    examples: [["You mustn't smoke here.", 'Está prohibido fumar acá.'], ["You don't have to come.", 'No hace falta que vengas.'], ['It might rain.', 'Quizás llueva.']],
    match: /\b(must|mustn't|should|shouldn't|might|have to|has to)\b/i,
    practice: `No hace falta que traigas nada.|You do not have to bring anything.~You do not need to bring anything.|do not have to/do not need to
Está prohibido usar el celular en el examen.|You must not use your phone in the exam.~You must not use your phone during the exam.|must not use
Deberías dormir más.|You should sleep more.|should sleep
Quizás tenga que trabajar el sábado.|I might have to work on Saturday.~I may have to work on Saturday.|might have to/may have to
Tengo que entregar el proyecto mañana.|I have to hand in the project tomorrow.~I must hand in the project tomorrow.|have to/must
No tenés que pagar por adelantado.|You do not have to pay in advance.~You do not need to pay in advance.|do not have to/do not need to`,
  },
  {
    id: 'conditionals', category: 'conditionals', title: 'if y wish',
    rule: 'if + presente → will · if + pasado → would · if + had + participio → would have. Nunca will/would justo después de if.',
    why: 'La parte del if marca qué tan real es; la otra, la consecuencia.',
    think: '¿Puede pasar (presente), es imaginario (pasado) o ya no pasó (had)?',
    other: '«Ojalá» = I wish + un tiempo más atrás: tuviera → had; hubiera hecho → had done.',
    examples: [["If I save, I'll buy it.", 'Si ahorro, la compro.'], ["If I had more money, I'd rent it.", 'Si tuviera más plata, lo alquilaría.'], ['I wish I had started earlier.', 'Ojalá hubiera empezado antes.']],
    match: /\b(if|unless|wish)\b/i,
    practice: `Si llueve, nos quedamos en casa.|If it rains, we will stay at home.~If it rains, we will stay home.~We will stay at home if it rains.|if it rains ; will stay
Si tuviera más tiempo, iría al gimnasio.|If I had more time, I would go to the gym.~I would go to the gym if I had more time.|if i had ; would go
Si hubiera estudiado, habría aprobado.|If I had studied, I would have passed.|had studied ; would have passed
Ojalá viviera más cerca.|I wish I lived closer.~I wish I lived nearer.|wish i lived
Ojalá hubiera empezado antes.|I wish I had started earlier.~I wish I had started sooner.|wish i had started
A menos que me paguen, no voy.|Unless they pay me, I will not go.~I will not go unless they pay me.|unless they pay ; will not go`,
  },
  {
    id: 'comparatives', category: 'comparatives', title: 'Comparativos y superlativos',
    rule: 'Cortos: -er than / the -est. Largos: more … than / the most … «Tan … como» = as … as.',
    why: 'La terminación y «more» hacen lo mismo: no se suman.',
    think: 'Contá sílabas: una (o dos terminadas en -y) lleva -er.',
    other: 'El superlativo va antes del sustantivo: the most beautiful park, no «the park most beautiful».',
    examples: [['This room is bigger than mine.', 'Esta habitación es más grande que la mía.'], ["It isn't as expensive as that one.", 'No es tan caro como ese.'], ['The most beautiful park in the city.', 'El parque más lindo de la ciudad.']],
    match: /\b(than|as \w+ as|the (most \w+|\w+est))\b/i,
    practice: `Mi departamento es más chico que el tuyo.|My flat is smaller than yours.~My apartment is smaller than yours.|smaller than
Este es el parque más lindo de la ciudad.|This is the most beautiful park in the city.|most beautiful park
Esta computadora no es tan rápida como la otra.|This computer is not as fast as the other one.|not as fast as/not so fast as
El tren es más cómodo que el colectivo.|The train is more comfortable than the bus.|more comfortable than
Es la persona más amable que conozco.|He is the kindest person I know.~She is the kindest person I know.~He is the nicest person I know.~She is the nicest person I know.|the kindest/the nicest
Hoy hace más frío que ayer.|It is colder today than yesterday.~Today it is colder than yesterday.|colder
Fue el peor día de la semana.|It was the worst day of the week.|the worst`,
  },
  {
    id: 'quantifiers', category: 'quantifiers', title: 'enough, too, much, many',
    rule: 'enough va antes del sustantivo y después del adjetivo. too = demasiado (negativo). much: incontables · many: plurales.',
    why: '«enough money» pero «big enough».',
    think: '¿Es una cosa que se cuenta? many. ¿No? much.',
    other: '«so much / so many» = tanto/tantos.',
    examples: [["I don't have enough money.", 'No tengo suficiente plata.'], ["It isn't big enough.", 'No es lo bastante grande.'], ['There are too many people.', 'Hay demasiada gente.']],
    match: /\b(enough|too (much|many)|how (much|many))\b/i,
    practice: `No tengo suficiente tiempo.|I do not have enough time.~I have not got enough time.|enough time
El departamento no es lo bastante grande.|The flat is not big enough.~The apartment is not big enough.|big enough
Hay demasiado ruido.|There is too much noise.|too much noise
Tenés demasiadas cosas.|You have too many things.~You have got too many things.|too many
No gasto mucho dinero en ropa.|I do not spend much money on clothes.~I do not spend a lot of money on clothes.|much money/a lot of money ; on clothes
¿Cuánta gente va a venir?|How many people are coming?~How many people are going to come?|how many people`,
  },
  {
    id: 'negatives', category: 'modals', title: 'Una sola negación',
    rule: 'En inglés va una negación: I don’t say anything / I say nothing.',
    why: 'Dos negaciones se anulan o suenan mal.',
    think: 'Si el verbo ya tiene n’t, usá any- (anything, anybody).',
    other: 'Contá las palabras negativas de tu frase: tiene que haber una.',
    examples: [["I don't organise anything.", 'No organizo nada.'], ['Nobody has anything.', 'Nadie tiene nada.']],
    match: /\b(anything|anybody|nothing|nobody)\b/i,
    practice: `No hice nada el domingo.|I did not do anything on Sunday.~I did nothing on Sunday.|did not do anything/did nothing
Nadie sabe nada.|Nobody knows anything.~No one knows anything.|nobody knows anything/no one knows anything
No le voy a decir nada a nadie.|I will not tell anyone anything.~I will not say anything to anyone.~I am not going to tell anyone anything.|anything
Nunca como nada de noche.|I never eat anything at night.|never eat anything
No hay nada en la heladera.|There is not anything in the fridge.~There is nothing in the fridge.|not anything/nothing`,
  },
  {
    id: 'there-is', category: 'literal', title: '«Hay» = there is / there are',
    rule: '«Hay» nunca es «it has»: there is (singular) · there are (plural) · there was / were en pasado.',
    why: '«it has» habla de lo que tiene alguien o algo ya nombrado.',
    think: 'Si en español decís «hay» o «había», empezá con there.',
    other: 'it = una cosa concreta; there = anuncia que algo existe.',
    examples: [['There is nothing to eat.', 'No hay nada para comer.'], ['There was a long queue.', 'Había una fila larga.']],
    match: /\bthere (is|are|was|were)\b/i,
    practice: `Hay dos sillas en la cocina.|There are two chairs in the kitchen.|there are
Había una fila larga en el banco.|There was a long queue at the bank.~There was a long line at the bank.|there was
No hay nada para tomar.|There is not anything to drink.~There is nothing to drink.|there is
¿Hay un gimnasio cerca?|Is there a gym nearby?~Is there a gym near here?|is there
Había muchas personas esperando.|There were a lot of people waiting.~There were many people waiting.|there were`,
  },
  {
    id: 'be-states', category: 'literal', title: '«Tener hambre, razón, años» = be',
    rule: 'be hungry / thirsty / right / cold / afraid / 25 years old.',
    why: 'Son adjetivos en inglés: no se «tienen».',
    think: 'tener + sensación, edad o razón → am / is / are.',
    other: 'Traducí «estoy hambriento», «soy correcto»: así aparece el verbo be.',
    examples: [["I'm hungry.", 'Tengo hambre.'], ["You're right.", 'Tenés razón.'], ["She's twenty.", 'Tiene veinte años.']],
    match: /\b(am|is|are|was|were) (hungry|thirsty|right|cold|hot|afraid|\w+ years old)\b/i,
    practice: `Tengo mucha hambre.|I am very hungry.~I am really hungry.|am very hungry/am really hungry/am so hungry
Creo que tenés razón.|I think you are right.~I think that you are right.|are right
Mi primo tiene diecinueve años.|My cousin is nineteen.~My cousin is nineteen years old.~My cousin is 19.|is nineteen/is 19
¿Tenés frío?|Are you cold?|are you cold
Tenía miedo de equivocarme.|I was afraid of making a mistake.~I was afraid of making mistakes.~I was scared of making a mistake.|was afraid/was scared
No tenemos sed.|We are not thirsty.|are not thirsty`,
  },
  {
    id: 'say-tell', category: 'confusables', title: 'say o tell',
    rule: 'tell + persona (tell me) · say + lo dicho (say that…, say something to me).',
    why: 'say no puede ir seguido directamente de la persona.',
    think: '¿La palabra siguiente es una persona? tell.',
    other: 'told me / said that.',
    examples: [['He told me the truth.', 'Me dijo la verdad.'], ['He said that he was tired.', 'Dijo que estaba cansado.']],
    match: /\b(say|says|said|tell|tells|told)\b/i,
    practice: `Mi mamá me dice que debería ahorrar.|My mum tells me I should save.~My mum tells me that I should save.~My mum tells me I should save money.|tells me
Él dijo que estaba ocupado.|He said he was busy.~He said that he was busy.|said
Contame lo que pasó.|Tell me what happened.|tell me
No me dijo nada.|He did not tell me anything.~He did not say anything to me.~She did not tell me anything.~She did not say anything to me.|did not tell me/did not say anything to me
¿Qué dijiste?|What did you say?|did you say`,
  },
  {
    id: 'borrow-lend', category: 'confusables', title: 'borrow, lend, pay back',
    rule: 'lend = prestar (doy) · borrow = pedir prestado (recibo) · pay back = devolver plata.',
    why: 'El español usa «prestar» para los dos lados; el inglés cambia de verbo.',
    think: '¿La plata sale de la persona que es sujeto (lend) o entra (borrow)?',
    other: 'lend TO somebody · borrow FROM somebody.',
    examples: [['Can you lend me ten pounds?', '¿Me prestás diez libras?'], ['I borrowed money from my dad.', 'Le pedí plata prestada a mi papá.'], ["I'll pay you back on Friday.", 'Te la devuelvo el viernes.']],
    match: /\b(borrow|lend|lent|pay (me|you|him|her|it) back)\w*\b/i,
    practice: `¿Me prestás tu cargador?|Can you lend me your charger?~Could you lend me your charger?~Can I borrow your charger?|lend me/borrow
Le pedí prestada la moto a mi amigo.|I borrowed my friend's motorbike.~I borrowed the motorbike from my friend.|borrowed
Mi hermana me prestó plata.|My sister lent me money.~My sister lent me some money.|lent me
Te devuelvo la plata el lunes.|I will pay you back on Monday.~I will give you the money back on Monday.|pay you back/give you the money back
Nunca presto mis libros.|I never lend my books.|never lend`,
  },
  {
    id: 'agreement', category: 'agreement', title: 'he/she/it y los plurales',
    rule: 'he, she, it → has, does, verbo con -s. Dos o más → sustantivo en plural. child → children.',
    why: 'La -s de la tercera persona no se oye casi, pero se escribe siempre.',
    think: 'Antes de entregar, revisá cada he/she/it y cada número.',
    other: '«he’ve» no existe: con he, she, it la contracción de has es ’s.',
    examples: [['He has a new job.', 'Tiene un trabajo nuevo.'], ['She always prepares breakfast.', 'Siempre prepara el desayuno.'], ['He lived there for twenty years.', 'Vivió ahí veinte años.']],
    match: /\b(he|she) (has|does|doesn't|always \w+s)\b|\bchildren\b/i,
    practice: `Él tiene dos hijos.|He has two children.~He has got two children.~He has two kids.|he has
Mi hermana siempre llega temprano.|My sister always arrives early.~My sister always gets here early.|arrives/gets
Ella tiene un solo hijo.|She has only one child.~She only has one child.~She has just one child.|one child
Vivimos ahí diez años.|We lived there for ten years.|ten years/10 years
La gente está cansada.|People are tired.|people are
Mi jefe no trabaja los viernes.|My boss does not work on Fridays.|does not work`,
  },
  {
    id: 'irregular', category: 'tenses', title: 'Pasados y participios irregulares',
    rule: 'break-broke-broken · lay-laid-laid · speak-spoke-spoken · sting-stung-stung.',
    why: 'No llevan -ed, y el pasado (broke) no es el participio (broken).',
    think: 'Después de have, has, had o be va la tercera columna.',
    other: 'Decilos en cadena en voz alta: take, took, taken.',
    examples: [['She laid the table.', 'Puso la mesa.'], ['The box was broken.', 'La caja estaba rota.'], ["I've spoken to him.", 'Ya hablé con él.']],
    practice: `Mi hermana puso la mesa.|My sister laid the table.~My sister set the table.|laid/set
La pantalla estaba rota.|The screen was broken.|was broken
Se me rompió el teléfono ayer.|My phone broke yesterday.~I broke my phone yesterday.|broke
Ya hablé con el profesor.|I have spoken to the teacher.~I have already spoken to the teacher.~I already spoke to the teacher.|spoken/spoke
Pagué la entrada en efectivo.|I paid for the ticket in cash.|paid
Una avispa me picó.|A wasp stung me.|stung`,
  },
  {
    id: 'tenses', category: 'tenses', title: 'Elegir y mantener el tiempo verbal',
    rule: 'En un relato, Past Continuous (was/were + -ing) muestra la acción en curso. Past Simple cuenta un hecho terminado o un evento que interrumpe.',
    why: '«Estaba caminando» describe el fondo. «Sonó el celular» cuenta el hecho que ocurrió entonces.',
    think: '¿La acción ya estaba pasando o sucedió en ese momento? Para el presente, distinguí también rutina de acción en curso.',
    other: 'Subrayá los verbos de tu texto y comprobá que cuenten desde el mismo momento.',
    examples: [...reviewExamples('tenses'), ['We washed the dishes and then we swept.', 'Lavamos los platos y después barrimos.'],
      ["He's also moving.", 'También se está mudando.'], ['I woke up early.', 'Me desperté temprano.']],
    match: /\b(am|is|are|was|were) \w+ing\b/i,
    practice: `${reviewPractice('tenses')}
Primero lavamos los platos y después barrimos.|First we washed the dishes and then we swept.~We washed the dishes first and then we swept.|washed ; swept
Esta semana estoy trabajando desde casa.|This week I am working from home.~I am working from home this week.|am working
Mientras cenábamos, sonó el timbre.|While we were having dinner, the doorbell rang.|were having ; rang
Normalmente me acuesto tarde.|I usually go to bed late.~Normally I go to bed late.|go to bed
Mi tío también se está mudando.|My uncle is also moving.~My uncle is moving too.|is also moving/is moving
Ayer me desperté a las seis.|Yesterday I woke up at six.~I woke up at six yesterday.|woke up`,
  },
  {
    id: 'phrasal', category: 'phrasal', title: 'Phrasal verbs de todos los días',
    rule: 'turn on/off, try on, find out, give up, pick up, take off, look for, come back.',
    why: 'La partícula cambia el significado del verbo. Con pronombre, va en el medio: turn it off.',
    think: 'Aprendé el verbo con su partícula como una sola palabra.',
    other: 'Si el objeto es it / them, ponelo antes de la partícula.',
    examples: [['Try it on.', 'Probátelo.'], ['I found out yesterday.', 'Me enteré ayer.']],
    match: /\b(turn(ed)? (it )?(on|off)|tr(y|ied) (it )?on|found out|find out|gave up|give up|came back|come back|took off|looking for)\b/i,
    practice: `¿Puedo probarme esta campera?|Can I try on this jacket?~Can I try this jacket on?|try on/try this jacket on
Apagalo, por favor.|Turn it off, please.~Please turn it off.~Switch it off, please.|turn it off/switch it off
Me enteré de la noticia esta mañana.|I found out about the news this morning.~I found out the news this morning.|found out
Volví a la tienda al día siguiente.|I went back to the shop the next day.~I went back to the store the next day.|went back
Sacate los zapatos.|Take off your shoes.~Take your shoes off.|take off/shoes off
Estoy buscando mis llaves.|I am looking for my keys.|looking for`,
  },
  {
    id: 'word-order', category: 'order', title: 'Orden de las palabras',
    rule: 'Sujeto + verbo + objeto + lugar + tiempo. El adjetivo va antes del sustantivo.',
    why: 'El inglés mueve poco las palabras: no se puede reordenar como en español.',
    think: 'Armá primero quién hace qué; después dónde y cuándo.',
    other: 'En preguntas indirectas el orden es de afirmación: I don’t know why it takes so long.',
    examples: [["I don't know why the bus is late.", 'No sé por qué el colectivo está tardando.'], ['How much does it cost? / I asked how much it cost.', '¿Cuánto cuesta? / Pregunté cuánto costaba.']],
    practice: `No sé dónde está mi cargador.|I do not know where my charger is.|where my charger is
Le pregunté cuánto costaba la torta.|I asked her how much the cake cost.~I asked him how much the cake cost.~I asked how much the cake cost.|how much the cake
¿Sabés a qué hora empieza la clase?|Do you know what time the class starts?|what time the class starts
Compré una mochila negra grande ayer.|I bought a big black backpack yesterday.|big black backpack
Me gusta mucho este lugar.|I like this place very much.~I really like this place.~I like this place a lot.|like this place/really like`,
  },
  {
    id: 'possessives', category: 'pronouns', title: 'Pronombres y posesivos',
    rule: 'my/your/his/her/their + sustantivo · mine/yours/his/hers/theirs solos.',
    why: 'El pronombre debe coincidir con quién habla o de quién es la cosa.',
    think: '¿Va seguido de un sustantivo? my. ¿Va solo? mine.',
    other: '«the red one» reemplaza «el rojo».',
    examples: [['This umbrella is mine and the red one is hers.', 'Este paraguas es mío y el rojo es de ella.'], ['He told me.', 'Me contó.']],
    match: /\b(mine|yours|hers|theirs|ours)\b/i,
    practice: `Esta mochila es mía.|This backpack is mine.~This rucksack is mine.|is mine
La azul es de ellos.|The blue one is theirs.|is theirs
¿Es tuyo este celular?|Is this phone yours?|yours
Él me contó la verdad.|He told me the truth.|he told me
Olvidé su cumpleaños (de él).|I forgot his birthday.|his birthday
Su casa (de ella) es más grande que la nuestra.|Her house is bigger than ours.|her house ; than ours`,
  },
  ...TRANSLATION_LESSONS.map(({ concept }) => concept),
];

export const conceptById = (id: string | undefined) => CONCEPTS.find((concept) => concept.id === id);
