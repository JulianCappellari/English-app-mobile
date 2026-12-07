// Temario básico: cada fila es coherente por sí misma y los huecos que se cruzan combinan siempre con sentido.
// En el español, «/» separa variantes igual de válidas dentro de una celda.
import { cap, rows, type Pattern } from './helpers';
import { pick, type Rng } from '../rng';

type Text = string | string[];
/** «está cansado» → «está muy cansado», «tiene hambre» → «tiene mucha hambre». */
const intensify = (phrase: string) => phrase.replace(/^(\S+) (.+)$/, (_, verb: string, rest: string) =>
  `${verb} ${/^est/.test(verb) ? 'muy' : /^(hambre|sed|niebla|neblina)$/.test(rest) ? 'mucha' : 'mucho'} ${rest}`);
const list = (value: Text) => (Array.isArray(value) ? value : [value]);
const tidy = (text: string) => cap(text.replace(/\bde el\b/g, 'del').replace(/\ba el\b/g, 'al').trim());

/** El primer inglés es el modelo; los demás también se aceptan. */
const make = (en: Text, es: Text, tip?: string) => ({ en: list(en).map(cap), es: list(es).map(tidy), tip });
const alt = (cell: string) => cell.split('/');
/** Arma una variante española por cada alternativa de la celda. */
const each = (cell: string, build: (value: string) => string) => alt(cell).map(build);

const from = (data: string[][], build: (row: string[], rng: Rng) => ReturnType<typeof make>): Pattern =>
  (rng) => build(pick(rng, data), rng);

const NUMBERS = rows(`
two|dos
three|tres
four|cuatro
five|cinco
six|seis
`);

// ---------- Plurales irregulares ----------
// singular | plural | es singular | es plural | género | lugar | es lugar
const NOUNS = rows(`
man|men|hombre|hombres|m|in the office|en la oficina
woman|women|mujer|mujeres|f|at the bus stop|en la parada
child|children|chico|chicos|m|in the park|en la plaza
person|people|persona|personas|f|in the queue|en la fila
mouse|mice|ratón|ratones|m|in the garage|en el garaje
sheep|sheep|oveja|ovejas|f|in the field|en el campo
fish|fish|pez|peces|m|in the pond|en el estanque
knife|knives|cuchillo|cuchillos|m|on the table|en la mesa
leaf|leaves|hoja|hojas|f|on the floor|en el piso
box|boxes|caja|cajas|f|under the bed|abajo de la cama
baby|babies|bebé|bebés|m|in the room|en la habitación
shelf|shelves|estante|estantes|m|on that wall|en esa pared
tooth|teeth|diente|dientes|m|in the glass|en el vaso
wolf|wolves|lobo|lobos|m|in the forest|en el bosque
tomato|tomatoes|tomate|tomates|m|in the basket|en la canasta
glass|glasses|vaso|vasos|m|on the shelf|en el estante
city|cities|ciudad|ciudades|f|on this map|en este mapa
bus|buses|colectivo|colectivos|m|at the station|en la estación
deer|deer|ciervo|ciervos|m|near the river|cerca del río
`);
const IRREGULAR_FRAMES = rows(`
My feet are very cold.|Tengo los pies muy fríos./Mis pies están muy fríos.
Brush your teeth before bed.|Lavate los dientes antes de acostarte./Cepillate los dientes antes de acostarte.
Those men are my uncles.|Esos hombres son mis tíos.
The women in my family are very tall.|Las mujeres de mi familia son muy altas.
Their children go to this school.|Sus hijos van a esta escuela./Sus chicos van a esta escuela.
Many people don't like Mondays.|A mucha gente no le gustan los lunes.
`);

const PLURALS: Pattern[] = [
  (rng) => {
    const [, plural, , es, , place, placeEs] = pick(rng, NOUNS);
    const [n, nEs] = pick(rng, NUMBERS);
    return make([`there are ${n} ${plural} ${place}.`], `hay ${nEs} ${es} ${placeEs}.`, `El plural de este sustantivo es «${plural}».`);
  },
  from(NOUNS, ([, plural, , es, gender, place, placeEs]) =>
    make(`how many ${plural} are there ${place}?`, `¿cuánt${gender === 'm' ? 'os' : 'as'} ${es} hay ${placeEs}?`, 'How many + plural + are there...?')),
  from(NOUNS, ([singular, , es, , gender, place, placeEs]) =>
    make(`there is only one ${singular} ${place}.`, gender === 'm' ? [`hay un solo ${es} ${placeEs}.`, `hay solo un ${es} ${placeEs}.`] : [`hay una sola ${es} ${placeEs}.`, `hay solo una ${es} ${placeEs}.`])),
  from(IRREGULAR_FRAMES, ([en, es]) => make(en, alt(es), 'man→men, woman→women, child→children, foot→feet, tooth→teeth, person→people.')),
];

// ---------- very / really / quite ----------
// sujeto | es | verbo es | adjetivo | es
const QUALITIES = rows(`
the film|la película|era|long|larga
the exam|el examen|era|difficult|difícil
my room|mi cuarto|es|small|chico
the soup|la sopa|está|hot|caliente
this city|esta ciudad|es|beautiful|linda
that dog|ese perro|es|friendly|amistoso
the water|el agua|está|cold|fría
your English|tu inglés|es|good|bueno
this chair|esta silla|es|comfortable|cómoda
the music|la música|está|loud|fuerte
her new job|su trabajo nuevo|es|interesting|interesante
our neighbour|nuestro vecino|es|quiet|callado
the test|la prueba|era|easy|fácil
my new phone|mi teléfono nuevo|es|expensive|caro
that street|esa calle|es|dangerous|peligrosa
your house|tu casa|es|nice|linda
the match|el partido|era|exciting|emocionante
this book|este libro|es|boring|aburrido
the library|la biblioteca|está|quiet|tranquila
the coffee|el café|está|strong|fuerte
his dog|su perro|es|clever|inteligente
the journey|el viaje|era|tiring|cansador
`);
const LIKED = rows(`
this song|esta canción
your new jacket|tu campera nueva
that restaurant|ese restaurante
my English teacher|mi profesor de inglés
this neighbourhood|este barrio
this film|esta película
your idea|tu idea
my new job|mi trabajo nuevo
that café|ese café
her accent|su acento
this weather|este clima
`);
const quality = (adverb: string, spanish: string[], tip: string): Pattern =>
  from(QUALITIES, ([s, sEs, verb, adj, adjEs]) => {
    const past = verb === 'era';
    return make(`${s} ${past ? 'was' : 'is'} ${adverb} ${adj}.`, spanish.map((word) => `${sEs} ${verb} ${word} ${adjEs}.`), tip);
  });

const MODIFIERS: Pattern[] = [
  quality('very', ['muy'], 'very + adjetivo = «muy».'),
  quality('really', ['muy', 'realmente', 're'], 'really + adjetivo = «realmente, muy» con más énfasis.'),
  quality('quite', ['bastante'], 'quite + adjetivo = «bastante»: menos fuerte que very.'),
  from(LIKED, ([en, es]) => make(`I really like ${en}.`, [`me gusta mucho ${es}.`, `me encanta ${es}.`, `realmente me gusta ${es}.`], 'Con verbos va really antes: I really like (nunca «I very like»).')),
  from(QUALITIES, ([s, sEs, verb, adj, adjEs]) =>
    make(`${s} ${verb === 'era' ? "wasn't" : "isn't"} very ${adj}.`, `${sEs} no ${verb} muy ${adjEs}.`, "not very = «no muy»: forma suave de decir lo contrario.")),
];

// ---------- Sentimientos y estados ----------
// adjetivo | yo | vos | él | causa | es causa
const FEELINGS = rows(`
happy|estoy contento/estoy contenta/estoy feliz|estás contento/estás contenta/estás feliz|está contento/está feliz|it is my birthday|es mi cumpleaños
sad|estoy triste|estás triste|está triste|my best friend is leaving|mi mejor amigo se va
tired|estoy cansado/estoy cansada|estás cansado/estás cansada|está cansado|I got up very early|me levanté muy temprano
hungry|tengo hambre|tenés hambre|tiene hambre|I didn't have lunch|no almorcé
thirsty|tengo sed|tenés sed|tiene sed|it is very hot|hace mucho calor
worried|estoy preocupado/estoy preocupada|estás preocupado/estás preocupada|está preocupado|I have an exam tomorrow|mañana tengo un examen
angry|estoy enojado/estoy enojada|estás enojado/estás enojada|está enojado|someone broke my phone|alguien me rompió el teléfono
bored|estoy aburrido/estoy aburrida|estás aburrido/estás aburrida|está aburrido|there is nothing to do|no hay nada para hacer
scared|tengo miedo|tenés miedo|tiene miedo|there is a strange noise|hay un ruido raro
excited|estoy entusiasmado/estoy entusiasmada|estás entusiasmado/estás entusiasmada|está entusiasmado|we are going on holiday|nos vamos de vacaciones
cold|tengo frío|tenés frío|tiene frío|the window is open|la ventana está abierta
nervous|estoy nervioso/estoy nerviosa|estás nervioso/estás nerviosa|está nervioso|I have a job interview|tengo una entrevista de trabajo
`);
const HIM = rows(`
my brother|mi hermano
my dad|mi papá
my boyfriend|mi novio
my grandfather|mi abuelo
my best friend|mi mejor amigo
my uncle|mi tío
my neighbour|mi vecino
my son|mi hijo
`);

const FEELING: Pattern[] = [
  from(FEELINGS, ([adj, me, , , cause, causeEs]) =>
    make([`I am ${adj} because ${cause}.`], each(me, (x) => `${x} porque ${causeEs}.`), 'En inglés se usa be (no have): I am hungry, I am cold.')),
  from(FEELINGS, ([adj, , you]) => make(`are you ${adj}?`, each(you, (x) => `¿${x}?`), 'Pregunta con be: Are you...?')),
  (rng) => {
    const [adj, , , he] = pick(rng, FEELINGS);
    const [who, whoEs] = pick(rng, HIM);
    return make(`${who} is very ${adj} today.`, alt(he).flatMap((x) => [`hoy ${whoEs} ${intensify(x)}.`, `${whoEs} ${intensify(x)} hoy.`]), 'very + adjetivo: very tired, very hungry.');
  },
];

// ---------- Profesiones ----------
// trabajo | es m | es f | qué hace | es | dónde | es
const JOBS = rows(`
nurse|enfermero|enfermera|looks after sick people|cuida enfermos|in a hospital|en un hospital
teacher|profesor|profesora|teaches students|les enseña a los alumnos|in a school|en una escuela
chef|chef|chef|cooks food|cocina|in a restaurant|en un restaurante
waiter|mozo|moza|serves food|sirve comida|in a café|en un café
lawyer|abogado|abogada|helps people with the law|ayuda a la gente con temas legales|in an office|en una oficina
engineer|ingeniero|ingeniera|designs bridges and machines|diseña puentes y máquinas|for a big company|para una empresa grande
farmer|agricultor|agricultora|grows food|cultiva alimentos|on a farm|en un campo
firefighter|bombero|bombera|puts out fires|apaga incendios|at a fire station|en un cuartel de bomberos
dentist|dentista|dentista|looks after your teeth|cuida los dientes|in a clinic|en una clínica
vet|veterinario|veterinaria|looks after animals|cuida animales|in a clinic|en una clínica
pilot|piloto|piloto|flies planes|maneja aviones|for an airline|para una aerolínea
builder|albañil|albañil|builds houses|construye casas|for a small company|para una empresa chica
plumber|plomero|plomera|fixes pipes|arregla caños|for a small company|para una empresa chica
journalist|periodista|periodista|writes the news|escribe noticias|for a newspaper|para un diario
photographer|fotógrafo|fotógrafa|takes photos|saca fotos|in a studio|en un estudio
mechanic|mecánico|mecánica|repairs cars|arregla autos|in a garage|en un taller
architect|arquitecto|arquitecta|designs buildings|diseña edificios|in an office|en una oficina
gardener|jardinero|jardinera|looks after gardens|cuida jardines|in a park|en un parque
librarian|bibliotecario|bibliotecaria|helps people find books|ayuda a encontrar libros|in a library|en una biblioteca
accountant|contador|contadora|looks after money|lleva las cuentas|for a bank|para un banco
`);
// persona | es | género
const FAMILY = rows(`
my mother|mi mamá|f
my father|mi papá|m
my sister|mi hermana|f
my uncle|mi tío|m
my aunt|mi tía|f
my brother|mi hermano|m
my cousin|mi primo|m
my grandmother|mi abuela|f
my best friend|mi mejor amiga|f
`);
const jobFor = (row: string[], gender: string) => row[gender === 'm' ? 1 : 2];

const JOB: Pattern[] = [
  (rng) => {
    const job = pick(rng, JOBS);
    const [who, whoEs, gender] = pick(rng, FAMILY);
    return make(`${who} works as ${/^[aeiou]/.test(job[0]) ? 'an' : 'a'} ${job[0]}.`,
      [`${whoEs} trabaja de ${jobFor(job, gender)}.`, `${whoEs} trabaja como ${jobFor(job, gender)}.`], 'work as a/an + profesión. El artículo es obligatorio.');
  },
  (rng) => {
    const job = pick(rng, JOBS);
    const [who, whoEs, gender] = pick(rng, FAMILY);
    const article = /^[aeiou]/.test(job[0]) ? 'an' : 'a';
    return make([`${who} is ${article} ${job[0]}. ${gender === 'm' ? 'He' : 'She'} works ${job[5]}.`],
      `${whoEs} es ${jobFor(job, gender)}. Trabaja ${job[6]}.`, 'Profesión con a/an: She is a nurse.');
  },
  from(JOBS, ([job, m, f, does, doesEs]) => make(`${/^[aeiou]/.test(job) ? 'an' : 'a'} ${job} ${does}.`, [`un ${m} ${doesEs}.`, `una ${f} ${doesEs}.`])),
  from(JOBS, ([job, m, f]) => make(`would you like to be ${/^[aeiou]/.test(job) ? 'an' : 'a'} ${job}?`, [`¿te gustaría ser ${m}?`, `¿te gustaría ser ${f}?`], 'Would you like to + verbo base.')),
];

// ---------- Trabajo y estudios ----------
const TASKS = rows(`
finish this report|terminar este informe
send an email to my boss|mandarle un mail a mi jefe
study for the exam|estudiar para el examen
do my homework|hacer la tarea
prepare a presentation|preparar una presentación
call a client|llamar a un cliente
hand in the project|entregar el proyecto
read two chapters|leer dos capítulos
go to a meeting|ir a una reunión
take some notes|tomar algunos apuntes
write an essay|escribir un ensayo
answer these emails|contestar estos correos
talk to the teacher|hablar con el profesor
update my CV|actualizar mi currículum
print the documents|imprimir los documentos
practise the presentation|practicar la presentación
correct some mistakes|corregir algunos errores
pay the course fee|pagar la cuota del curso
`);
const DEADLINES = rows(`
before Friday|antes del viernes
today|hoy
this afternoon|esta tarde
tomorrow morning|mañana a la mañana
this week|esta semana
before lunch|antes del almuerzo
by Monday|para el lunes
next week|la semana que viene
after class|después de clase
`);
const STUDY_FACTS = rows(`
I work from nine to five.|Trabajo de nueve a cinco.
She is studying medicine at university.|Ella está estudiando medicina en la universidad.
He has a part-time job in a bookshop.|Él tiene un trabajo de medio tiempo en una librería.
My boss gave me a day off.|Mi jefe me dio un día libre.
I passed all my exams last term.|Aprobé todos los exámenes el cuatrimestre pasado.
We have a meeting every Monday.|Tenemos una reunión todos los lunes.
How is your course going?|¿Cómo va tu curso?
I am looking for a better job.|Estoy buscando un trabajo mejor.
I am doing a degree in engineering.|Estoy estudiando ingeniería.
She got a promotion last month.|A ella la ascendieron el mes pasado.
He works the night shift.|Él trabaja en el turno noche.
We are not allowed to use phones in class.|No nos dejan usar el teléfono en clase.
My classes start at six.|Mis clases empiezan a las seis.
I have been working here for two years.|Hace dos años que trabajo acá.
The teacher gives us a lot of homework.|El profesor nos da mucha tarea.
`);
const task = (en: (t: string, d: string) => string, es: (t: string, d: string) => string[], tip: string): Pattern => (rng) => {
  const [t, tEs] = pick(rng, TASKS);
  const [d, dEs] = pick(rng, DEADLINES);
  return make(en(t, d), es(tEs, dEs), tip);
};

const STUDY: Pattern[] = [
  task((t, d) => `I have to ${t} ${d}.`, (t, d) => [`tengo que ${t} ${d}.`, `${d} tengo que ${t}.`], 'have to + verbo base: obligación.'),
  task((t, d) => `I need to ${t} ${d}.`, (t, d) => [`necesito ${t} ${d}.`, `${d} necesito ${t}.`], 'need to + verbo base.'),
  task((t, d) => `can you help me ${t} ${d}?`, (t, d) => [`¿me ayudás a ${t} ${d}?`, `¿podés ayudarme a ${t} ${d}?`], 'help someone + verbo base.'),
  from(STUDY_FACTS, ([en, es]) => make(en, es)),
];

// ---------- Gustos e intereses ----------
const HOBBIES = rows(`
reading|leer
cooking|cocinar
dancing|bailar
travelling|viajar
swimming|nadar
drawing|dibujar
singing|cantar
gardening|hacer jardinería
playing video games|jugar videojuegos
listening to music|escuchar música
watching films|mirar películas
taking photos|sacar fotos
painting|pintar
fishing|pescar
running|correr
baking|hornear
skiing|esquiar
camping|acampar
collecting coins|coleccionar monedas
playing the piano|tocar el piano
going to the theatre|ir al teatro
learning languages|aprender idiomas
`);
const INTERESTS = rows(`
history|la historia
art|el arte
science|la ciencia
music|la música
technology|la tecnología
nature|la naturaleza
politics|la política
photography|la fotografía
literature|la literatura
architecture|la arquitectura
space|el espacio
`);
const hobby = (en: (h: string) => string[], es: (h: string) => string[], tip: string): Pattern =>
  from(HOBBIES, ([h, hEs]) => make(en(h), es(hEs), tip));

const LIKES: Pattern[] = [
  hobby((h) => [`I love ${h}.`], (h) => [`me encanta ${h}.`, `amo ${h}.`], 'love / like / enjoy / hate + -ing.'),
  hobby((h) => [`my sister enjoys ${h}.`], (h) => [`mi hermana disfruta ${h}.`, `a mi hermana le gusta ${h}.`], 'enjoy siempre con -ing (nunca «enjoy to»).'),
  hobby((h) => [`I don't mind ${h}.`], (h) => [`no me molesta ${h}.`], "don't mind + -ing = «no me molesta»."),
  hobby((h) => [`I hate ${h}.`], (h) => [`odio ${h}.`, `detesto ${h}.`], 'hate + -ing.'),
  hobby((h) => [`do you like ${h}?`], (h) => [`¿te gusta ${h}?`], 'Do you like + -ing?'),
  hobby((h) => [`my favourite hobby is ${h}.`], (h) => [`mi pasatiempo favorito es ${h}.`, `mi hobby favorito es ${h}.`], 'favourite va antes del sustantivo.'),
  from(INTERESTS, ([t, tEs]) => make(`I am very interested in ${t}.`, [`me interesa mucho ${tEs}.`, `estoy muy interesado en ${tEs}.`, `estoy muy interesada en ${tEs}.`], 'interested IN (no «interested on»).')),
];

// ---------- Actividades habituales ----------
// base | 3ª persona | yo | él/ella
const ROUTINE = rows(`
get up early|gets up early|me levanto temprano|se levanta temprano
have breakfast at home|has breakfast at home|desayuno en casa|desayuna en casa
go to the gym|goes to the gym|voy al gimnasio|va al gimnasio
read before bed|reads before bed|leo antes de dormir|lee antes de dormir
walk to work|walks to work|voy caminando al trabajo|va caminando al trabajo
cook dinner|cooks dinner|preparo la cena/hago la cena|prepara la cena/hace la cena
have a shower at night|has a shower at night|me baño a la noche|se baña a la noche
drink coffee in the morning|drinks coffee in the morning|tomo café a la mañana|toma café a la mañana
study in the library|studies in the library|estudio en la biblioteca|estudia en la biblioteca
go to bed late|goes to bed late|me acuesto tarde|se acuesta tarde
take the bus|takes the bus|tomo el colectivo|toma el colectivo
have a coffee after lunch|has a coffee after lunch|tomo un café después de almorzar|toma un café después de almorzar
watch the news|watches the news|miro las noticias|mira las noticias
do the washing-up|does the washing-up|lavo los platos|lava los platos
go running|goes running|salgo a correr|sale a correr
`);
const FREQUENCY = rows(`
always|siempre
usually|normalmente/generalmente
often|a menudo/seguido
sometimes|a veces
never|nunca
`);
const TIMES = rows(`
once a week|una vez por semana
twice a week|dos veces por semana
every day|todos los días
at the weekend|los fines de semana
`);
const SHE = rows(`
she|ella
he|él
my mum|mi mamá
Tom|Tom
`);

const HABITS: Pattern[] = [
  (rng) => {
    const [base, , me] = pick(rng, ROUTINE);
    const [adverb, adverbEs] = pick(rng, FREQUENCY);
    return make(`I ${adverb} ${base}.`, alt(me).flatMap((x) => each(adverbEs, (a) => `${a} ${x}.`)), 'El adverbio de frecuencia va antes del verbo principal.');
  },
  (rng) => {
    const [, third, , he] = pick(rng, ROUTINE);
    const [adverb, adverbEs] = pick(rng, FREQUENCY);
    const [who, whoEs] = pick(rng, SHE);
    return make(`${who} ${adverb} ${third}.`, alt(he).flatMap((x) => each(adverbEs, (a) => `${whoEs} ${a} ${x}.`)), 'Con he / she / it el verbo lleva -s.');
  },
  (rng) => {
    const [base, , me] = pick(rng, ROUTINE.slice(1, 6));
    const [when, whenEs] = pick(rng, TIMES);
    return make(`I ${base} ${when}.`, alt(me).flatMap((x) => [`${x} ${whenEs}.`, `${whenEs} ${x}.`]), 'once, twice, every day van al final.');
  },
];

// ---------- Posesivo 's ----------
// dueño | es
const OWNERS = rows(`
Tom|Tom
Ana|Ana
my brother|mi hermano
my mother|mi mamá
my teacher|mi profesor
my neighbour|mi vecino
Lucy|Lucy
my father|mi papá
my boss|mi jefe
my cousin|mi primo
my grandmother|mi abuela
`);
// dueño plural con su posesivo | es
const PLURAL_OWNERS = rows(`
my parents'|mis padres
my friends'|mis amigos
the students'|los estudiantes
the girls'|las chicas
my neighbours'|mis vecinos
the children's|los chicos
the men's|los hombres
the women's|las mujeres
my cousins'|mis primos
the teachers'|los profesores
my grandparents'|mis abuelos
the boys'|los chicos
`);
// cosa | es | demostrativo
const THINGS = rows(`
car|auto|este es el
house|casa|esta es la
dog|perro|este es el
room|cuarto|este es el
bag|bolso|este es el
bike|bici|esta es la
phone|teléfono|este es el
camera|cámara|esta es la
laptop|computadora|esta es la
garden|jardín|este es el
office|oficina|esta es la
bedroom|dormitorio|este es el
`);
const owned = (en: (o: string, t: string) => string, es: (o: string, t: string, demo: string) => string[], owners: [string, string][], tip: string): Pattern => (rng) => {
  const [owner, ownerEs] = pick(rng, owners);
  const [thing, thingEs, demo] = pick(rng, THINGS);
  return make(en(owner, thing), es(ownerEs, thingEs, demo), tip);
};
const singular = OWNERS.map(([o, es]) => [`${o}'s`, es] as [string, string]);
const plural = PLURAL_OWNERS as [string, string][];

const POSSESSIVE: Pattern[] = [
  owned((o, t) => `this is ${o} ${t}.`, (o, t, demo) => [`${demo} ${t} de ${o}.`], singular, "Una persona: nombre + 's + cosa. La cosa va sin «the»."),
  owned((o, t) => `where is ${o} ${t}?`, (o, t, demo) => [`¿dónde está ${demo.endsWith('el') ? 'el' : 'la'} ${t} de ${o}?`], singular, "Tom's car = el auto de Tom."),
  owned((o, t) => `this is ${o} ${t}.`, (o, t, demo) => [`${demo} ${t} de ${o}.`], plural, "Plural que termina en s: apóstrofo después (parents'). Plural irregular: 's (children's)."),
  owned((o, t) => `I have never seen ${o} ${t}.`, (o, t, demo) => [`nunca vi ${demo.endsWith('el') ? 'el' : 'la'} ${t} de ${o}.`, `nunca he visto ${demo.endsWith('el') ? 'el' : 'la'} ${t} de ${o}.`], plural, "parents' = de los padres · parent's = de uno solo."),
];

// ---------- at / in / on (tiempo) ----------
const EVENTS = rows(`
the concert|el concierto
my exam|mi examen
the meeting|la reunión
the party|la fiesta
the class|la clase
the interview|la entrevista
the wedding|el casamiento
the match|el partido
my appointment|mi turno
`);
const AT = rows(`
at seven o'clock|a las siete
at midnight|a la medianoche
at half past nine|a las nueve y media
at the weekend|el fin de semana
at night|a la noche/de noche
at ten o'clock|a las diez
at half past four|a las cuatro y media
at lunchtime|a la hora del almuerzo
`);
const ON = rows(`
on Monday|el lunes
on Friday night|el viernes a la noche
on Saturday morning|el sábado a la mañana
on Sunday|el domingo
on my birthday|el día de mi cumpleaños
on Tuesday afternoon|el martes a la tarde
on Thursday|el jueves
on Wednesday|el miércoles
`);
const IN = rows(`
in July|en julio
in the morning|a la mañana/por la mañana
in the afternoon|a la tarde/por la tarde
in winter|en invierno
in two days|en dos días/dentro de dos días
in December|en diciembre
in spring|en primavera
in September|en septiembre
in three weeks|en tres semanas/dentro de tres semanas
`);
const when = (times: string[][], tip: string): Pattern => (rng) => {
  const [event, eventEs] = pick(rng, EVENTS);
  const [time, timeEs] = pick(rng, times);
  return make(`${event} is ${time}.`, each(timeEs, (t) => `${eventEs} es ${t}.`), tip);
};
const PAST_DATES = rows(`
we moved here in 2019.|nos mudamos acá en 2019.
I was born in March.|nací en marzo.
they got married on a Saturday.|se casaron un sábado.
he arrived at lunchtime.|llegó a la hora del almuerzo.
she started work on the first day of the month.|ella empezó a trabajar el primer día del mes.
`);

const TIME_PREPOSITIONS: Pattern[] = [
  when(AT, 'at: horas, momentos puntuales, at night, at the weekend.'),
  when(ON, 'on: días y fechas (también «Friday night»).'),
  when(IN, 'in: meses, años, estaciones, partes del día y «dentro de».'),
  from(PAST_DATES, ([en, es]) => make(en, es, 'at (hora) · on (día) · in (mes, año).')),
];

// ---------- at / in / to (lugar y destino) ----------
const PEOPLE = rows(`
my sister is|mi hermana está
Tom is|Tom está
my parents are|mis padres están
I am|estoy
we are|estamos
Lucy is|Lucy está
my friends are|mis amigos están
my boss is|mi jefe está
`);
const AT_PLACES = rows(`
at home|en casa
at work|en el trabajo
at school|en la escuela
at the station|en la estación
at the airport|en el aeropuerto
at university|en la universidad
at the bus stop|en la parada
at a party|en una fiesta
at the dentist's|en el dentista
`);
const IN_PLACES = rows(`
in the kitchen|en la cocina
in London|en Londres
in bed|en la cama
in the car|en el auto
in the garden|en el jardín
in the office|en la oficina
in Spain|en España
in the living room|en el living
in the library|en la biblioteca
`);
const DESTINATIONS = rows(`
to school|a la escuela
to work|al trabajo
to the cinema|al cine
to London|a Londres
to the supermarket|al supermercado
home|a casa
to the dentist|al dentista
to the station|a la estación
to Spain|a España
to the library|a la biblioteca
to the gym|al gimnasio
`);
const GOING = rows(`
tonight|esta noche
tomorrow|mañana
after lunch|después de almorzar
this afternoon|esta tarde
on Friday|el viernes
next week|la semana que viene
later|más tarde
`);
const located = (places: string[][], tip: string): Pattern => (rng) => {
  const [who, whoEs] = pick(rng, PEOPLE);
  const [place, placeEs] = pick(rng, places);
  return make(`${who} ${place}.`, `${whoEs} ${placeEs}.`, tip);
};

const PLACE_PREPOSITIONS: Pattern[] = [
  located(AT_PLACES, 'at: un punto o actividad (at home, at work, at the station).'),
  located(IN_PLACES, 'in: dentro de un espacio, ciudad o país.'),
  (rng) => {
    const [place, placeEs] = pick(rng, DESTINATIONS);
    const [time, timeEs] = pick(rng, GOING);
    return make(`I am going ${place} ${time}.`, [`voy ${placeEs} ${timeEs}.`, `${timeEs} voy ${placeEs}.`], 'Movimiento hacia un lugar: to. Pero «go home» va sin to.');
  },
  from(rows(`
we arrived at the airport late.|llegamos tarde al aeropuerto./llegamos al aeropuerto tarde.
they arrived in Madrid yesterday.|llegaron a Madrid ayer./ayer llegaron a Madrid.
she arrived at the hotel at noon.|ella llegó al hotel al mediodía.
when did you arrive in England?|¿cuándo llegaste a Inglaterra?
`), ([en, es]) => make(en, alt(es), 'arrive at (lugar puntual) / arrive in (ciudad o país). Nunca «arrive to».')),
];

// ---------- Ubicación y movimiento ----------
const ANIMALS = rows(`
the cat|el gato
the dog|el perro
the ball|la pelota
the rabbit|el conejo
the mouse|el ratón
the bag|el bolso
the shoe|el zapato
`);
const SPOTS = rows(`
the sofa|el sofá
the bed|la cama
the table|la mesa
the tree|el árbol
the box|la caja
the chair|la silla
the wardrobe|el ropero
the desk|el escritorio
the armchair|el sillón
`);
const POSITIONS = rows(`
behind|detrás de/atrás de
next to|al lado de/junto a
in front of|delante de/enfrente de
under|debajo de/abajo de
near|cerca de
`);
const BUILDINGS = rows(`
the bank|el banco
the museum|el museo
the library|la biblioteca
the supermarket|el supermercado
the park|la plaza
the hospital|el hospital
the school|la escuela
the church|la iglesia
the cinema|el cine
the station|la estación
the bakery|la panadería
`);
const MOVERS = rows(`
the dog ran|el perro salió corriendo|el perro entró corriendo
the girl walked|la chica salió caminando|la chica entró caminando
the cat jumped|el gato saltó|el gato saltó
`);
const ENCLOSURES = rows(`
the house|la casa
the room|la habitación
the kitchen|la cocina
the garden|el jardín
the shop|el negocio
the office|la oficina
the garage|el garaje
`);
const three = (rng: Rng) => {
  const first = pick(rng, BUILDINGS);
  const second = pick(rng, BUILDINGS.filter((b) => b !== first));
  const third = pick(rng, BUILDINGS.filter((b) => b !== first && b !== second));
  return [first, second, third];
};

const WHERE: Pattern[] = [
  (rng) => {
    const [thing, thingEs] = pick(rng, ANIMALS);
    const [prep, prepEs] = pick(rng, POSITIONS);
    const [spot, spotEs] = pick(rng, SPOTS);
    return make(`${thing} is ${prep} ${spot}.`, each(prepEs, (p) => `${thingEs} está ${p} ${spotEs}.`), `${prep} = ${alt(prepEs)[0]}.`);
  },
  (rng) => {
    const [a, b] = three(rng);
    return make(`${a[0]} is opposite ${b[0]}.`, [`${a[1]} está enfrente de ${b[1]}.`, `${a[1]} está frente a ${b[1]}.`], 'opposite = «enfrente de», sin «to» ni «of».');
  },
  (rng) => {
    const [a, b, c] = three(rng);
    return make(`${a[0]} is between ${b[0]} and ${c[0]}.`, `${a[1]} está entre ${b[1]} y ${c[1]}.`, 'between A and B = «entre A y B».');
  },
  (rng) => {
    const [who, , inEs] = pick(rng, MOVERS);
    const [place, placeEs] = pick(rng, ENCLOSURES);
    return make(`${who} into ${place}.`, [`${inEs} a ${placeEs}.`, `${inEs} en ${placeEs}.`], 'into = hacia adentro.');
  },
  (rng) => {
    const [who, outEs] = pick(rng, MOVERS);
    const [place, placeEs] = pick(rng, ENCLOSURES);
    return make(`${who} out of ${place}.`, `${outEs} de ${placeEs}.`, 'out of = hacia afuera. Siempre con «of» antes del lugar.');
  },
];

// ---------- Clima y estaciones ----------
// estación | es | clima | es presente | es pasado
const WEATHER = rows(`
summer|verano|hot|hace calor|hacía calor
summer|verano|sunny|está soleado/hay sol|estaba soleado/había sol
winter|invierno|cold|hace frío|hacía frío
winter|invierno|cloudy|está nublado|estaba nublado
spring|primavera|windy|hace viento/hay viento|hacía viento/había viento
spring|primavera|warm|está templado/está lindo|estaba templado/estaba lindo
autumn|otoño|foggy|hay niebla/hay neblina|había niebla/había neblina
autumn|otoño|rainy|está lluvioso|estaba lluvioso
`);
const CITIES = rows(`
London|Londres
Madrid|Madrid
your city|tu ciudad
Scotland|Escocia
Rome|Roma
Paris|París
the mountains|la montaña
Spain|España
`);

const CLIMATE: Pattern[] = [
  from(WEATHER, ([season, seasonEs, w, now]) => make(`in ${season} it is usually ${w}.`, [...each(now, (x) => `en ${seasonEs} normalmente ${x}.`), ...each(now, (x) => `en ${seasonEs} suele ${x.replace(/^hace/, 'hacer').replace(/^está/, 'estar').replace(/^hay/, 'haber')}.`)], 'Para el clima el sujeto es «it»: it is hot.')),
  from(WEATHER, ([, , w, now]) => make(`it is ${w} today.`, each(now, (x) => `hoy ${x}.`).concat(each(now, (x) => `${x} hoy.`)), 'it is + adjetivo (nunca «it makes hot»).')),
  from(WEATHER, ([, , w, , past]) => make(`it was very ${w} yesterday.`, alt(past).flatMap((x) => [`ayer ${intensify(x)}.`, `${intensify(x)} ayer.`]), 'Pasado del clima: it was.')),
  from(CITIES, ([city, es]) => make(`what's the weather like in ${city}?`, [`¿cómo está el clima en ${es}?`, `¿qué tal el clima en ${es}?`, `¿cómo es el clima en ${es}?`], "What's the weather like? = ¿Qué tiempo hace?")),
  from(rows(`
it is raining, so take an umbrella.|está lloviendo, así que llevá un paraguas.
it snowed a lot last winter.|nevó mucho el invierno pasado./el invierno pasado nevó mucho.
there was a storm last night.|anoche hubo una tormenta./hubo una tormenta anoche.
the sun is shining.|brilla el sol./está brillando el sol.
my favourite season is spring.|mi estación favorita es la primavera.
`), ([en, es]) => make(en, alt(es))),
];

// ---------- Ocio ----------
// base | yo | infinitivo
const LEISURE = rows(`
go swimming|voy a nadar|ir a nadar
go hiking|hago senderismo/salgo a caminar por la montaña|hacer senderismo
play the guitar|toco la guitarra|tocar la guitarra
play chess|juego al ajedrez|jugar al ajedrez
go to concerts|voy a recitales/voy a conciertos|ir a recitales/ir a conciertos
take photos|saco fotos|sacar fotos
go shopping|voy de compras|ir de compras
do yoga|hago yoga|hacer yoga
go fishing|voy a pescar|ir a pescar
watch series|miro series|mirar series
go dancing|voy a bailar|ir a bailar
go camping|voy de campamento|ir de campamento
play board games|juego juegos de mesa|jugar juegos de mesa
go to the theatre|voy al teatro|ir al teatro
do puzzles|hago rompecabezas|hacer rompecabezas
ride a bike|ando en bici|andar en bici
`);
const FREE = rows(`
at the weekend|los fines de semana/el fin de semana
in my free time|en mi tiempo libre
on Sundays|los domingos
after work|después del trabajo
on Saturday nights|los sábados a la noche
in the summer|en el verano
`);

const FUN: Pattern[] = [
  (rng) => {
    const [base, me] = pick(rng, LEISURE);
    const [time, timeEs] = pick(rng, FREE);
    return make([`${time} I ${base}.`, `I ${base} ${time}.`], alt(me).flatMap((x) => alt(timeEs).flatMap((t) => [`${t} ${x}.`, `${x} ${t}.`])), 'go + -ing para muchas actividades: go swimming, go shopping.');
  },
  from(LEISURE, ([base, , inf]) => make(`would you like to ${base} on Saturday?`, [...each(inf, (x) => `¿te gustaría ${x} el sábado?`), ...each(inf, (x) => `¿querés ${x} el sábado?`)], 'Invitación: Would you like to + verbo base?')),
  from(LEISURE, ([base, , inf]) => make(`I would love to ${base}, but I can't.`, [...each(inf, (x) => `me encantaría ${x}, pero no puedo.`)], 'Para rechazar con amabilidad: I would love to, but...')),
];

// ---------- Experiencias pasadas ----------
// pasado | participio | base | yo | vos
const PAST = rows(`
visited a famous museum|visited a famous museum|visit a famous museum|visité un museo famoso|visitaste un museo famoso
rode a horse|ridden a horse|ride a horse|anduve a caballo/monté a caballo|anduviste a caballo/montaste a caballo
swam in the sea|swum in the sea|swim in the sea|nadé en el mar|nadaste en el mar
cooked for ten people|cooked for ten people|cook for ten people|cociné para diez personas|cocinaste para diez personas
slept in a tent|slept in a tent|sleep in a tent|dormí en una carpa|dormiste en una carpa
met a famous actor|met a famous actor|meet a famous actor|conocí a un actor famoso|conociste a un actor famoso
climbed a mountain|climbed a mountain|climb a mountain|escalé una montaña|escalaste una montaña
flew in a helicopter|flown in a helicopter|fly in a helicopter|volé en helicóptero|volaste en helicóptero
saw a whale|seen a whale|see a whale|vi una ballena|viste una ballena
won a prize|won a prize|win a prize|gané un premio|ganaste un premio
sang in public|sung in public|sing in public|canté en público|cantaste en público
drove a truck|driven a truck|drive a truck|manejé un camión|manejaste un camión
ate octopus|eaten octopus|eat octopus|comí pulpo|comiste pulpo
broke a bone|broken a bone|break a bone|me rompí un hueso|te rompiste un hueso
lost a passport|lost a passport|lose a passport|perdí un pasaporte|perdiste un pasaporte
ran a marathon|run a marathon|run a marathon|corrí una maratón|corriste una maratón
travelled alone|travelled alone|travel alone|viajé solo/viajé sola|viajaste solo/viajaste sola
took part in a competition|taken part in a competition|take part in a competition|participé en una competencia|participaste en una competencia
`);
const AGO = rows(`
yesterday|ayer
last weekend|el fin de semana pasado
last summer|el verano pasado
two years ago|hace dos años
last month|el mes pasado
last year|el año pasado
a week ago|hace una semana
in January|en enero
`);

const EXPERIENCES: Pattern[] = [
  (rng) => {
    const [past, , , me] = pick(rng, PAST);
    const [ago, agoEs] = pick(rng, AGO);
    return make([`I ${past} ${ago}.`, `${ago} I ${past}.`], alt(me).flatMap((x) => [`${agoEs} ${x}.`, `${x} ${agoEs}.`]), 'Con un momento terminado (yesterday, ago): Past Simple.');
  },
  (rng) => {
    const [, , base, , you] = pick(rng, PAST);
    const [ago, agoEs] = pick(rng, AGO);
    return make(`did you ${base} ${ago}?`, alt(you).flatMap((x) => [`¿${x} ${agoEs}?`, `¿${agoEs} ${x}?`]), 'Pregunta en pasado: did + verbo base.');
  },
  from(PAST, ([, participle, , , you]) => make(`have you ever ${participle}?`, [...each(you, (x) => `¿alguna vez ${x}?`)], 'Experiencia sin fecha: Have you ever + participio?')),
  from(PAST, ([, participle, , me]) => make(`I have never ${participle}.`, [...each(me, (x) => `nunca ${x}.`)], 'never + participio = «nunca».')),
];

// ---------- Casa y habitaciones ----------
// habitación | es | artículo | qué hago | es
const ROOMS = rows(`
kitchen|cocina|la|cooking|cocinando
living room|living|el|watching TV|mirando la tele
bedroom|dormitorio|el|sleeping|durmiendo
bathroom|baño|el|having a shower|bañándome
dining room|comedor|el|having dinner|cenando
garage|garaje|el|fixing my bike|arreglando mi bici
garden|jardín|el|watering the plants|regando las plantas
study|estudio|el|working|trabajando
balcony|balcón|el|having a coffee|tomando un café
`);
const SIZES = rows(`
big|grande|grande
small|chico|chica
beautiful|lindo|linda
bright|luminoso|luminosa
new|nuevo|nueva
tidy|ordenado|ordenada
`);
const FLOORS = rows(`
upstairs|arriba
downstairs|abajo
`);

const HOUSE: Pattern[] = [
  from(ROOMS, ([room, es, article, doing, doingEs]) => make(`I am ${doing} in the ${room}.`, [`estoy ${doingEs} en ${article} ${es}.`], 'Acción de ahora: am + -ing. Dentro de una habitación: in.')),
  (rng) => {
    const [room, es, article] = pick(rng, ROOMS);
    const [adj, m, f] = pick(rng, SIZES);
    return make(`our house has a ${adj} ${room}.`, `nuestra casa tiene ${article === 'la' ? 'una' : 'un'} ${es} ${article === 'la' ? f : m}.`, 'El adjetivo va antes del sustantivo.');
  },
  (rng) => {
    const [room, es, article] = pick(rng, ROOMS);
    const [floor, floorEs] = pick(rng, FLOORS);
    return make(`the ${room} is ${floor}.`, `${article} ${es} está ${floorEs}.`, 'upstairs / downstairs van sin preposición.');
  },
  from(ROOMS, ([room, es, article]) => make(`where is the ${room}?`, `¿dónde está ${article} ${es}?`)),
];

// ---------- Muebles y objetos ----------
// objeto | es | género | habitación | es
const FURNITURE = rows(`
bed|cama|f|bedroom|el dormitorio
wardrobe|ropero|m|bedroom|el dormitorio
sofa|sofá|m|living room|el living
armchair|sillón|m|living room|el living
table|mesa|f|dining room|el comedor
chair|silla|f|dining room|el comedor
fridge|heladera|f|kitchen|la cocina
microwave|microondas|m|kitchen|la cocina
mirror|espejo|m|bathroom|el baño
lamp|lámpara|f|study|el estudio
desk|escritorio|m|bedroom|el dormitorio
carpet|alfombra|f|living room|el living
bookcase|biblioteca|f|study|el estudio
sink|pileta|f|kitchen|la cocina
shower|ducha|f|bathroom|el baño
painting|cuadro|m|living room|el living
television|televisor|m|living room|el living
clock|reloj|m|kitchen|la cocina
pillow|almohada|f|bedroom|el dormitorio
`);

const OBJECTS: Pattern[] = [
  from(FURNITURE, ([item, es, g, room, roomEs]) => make(`there is a ${item} in the ${room}.`, `hay ${g === 'f' ? 'una' : 'un'} ${es} en ${roomEs}.`, 'there is = «hay» (singular).')),
  from(FURNITURE, ([item, es, g]) => make(`we need a new ${item}.`, [`necesitamos ${g === 'f' ? 'una' : 'un'} ${es} ${g === 'f' ? 'nueva' : 'nuevo'}.`], 'a new + objeto.')),
  from(FURNITURE, ([item, es, g]) => make(`how much is that ${item}?`, [`¿cuánto sale ${g === 'f' ? 'esa' : 'ese'} ${es}?`, `¿cuánto cuesta ${g === 'f' ? 'esa' : 'ese'} ${es}?`], 'How much is...? para preguntar el precio.')),
  from(rows(`
there are two chairs next to the window.|hay dos sillas al lado de la ventana.
put the books on the shelf.|poné los libros en el estante.
the curtains are too short.|las cortinas son demasiado cortas.
can you turn off the lamp?|¿podés apagar la lámpara?
the keys are in the drawer.|las llaves están en el cajón.
`), ([en, es]) => make(en, es)),
];

// ---------- Comidas y bebidas ----------
// comida | es
const UNCOUNTABLE = rows(`
bread|pan
milk|leche
cheese|queso
rice|arroz
juice|jugo
meat|carne
water|agua
coffee|café
butter|manteca
sugar|azúcar
salt|sal
oil|aceite
flour|harina
ice cream|helado
`);
const COUNTABLE = rows(`
eggs|huevos|m
apples|manzanas|f
potatoes|papas|f
tomatoes|tomates|m
onions|cebollas|f
bananas|bananas|f
carrots|zanahorias|f
oranges|naranjas|f
lemons|limones|m
sandwiches|sándwiches|m
peppers|morrones|m
`);
const MEALS = rows(`
toast|tostadas|breakfast|desayuno|el|desayuno
cereal|cereales|breakfast|desayuno|el|desayuno
fruit|fruta|breakfast|desayuno|el|desayuno
salad|ensalada|lunch|almuerzo|el|almuerzo
soup|sopa|lunch|almuerzo|el|almuerzo
a sandwich|un sándwich|lunch|almuerzo|el|almuerzo
pasta|pasta|dinner|cena|la|ceno
fish|pescado|dinner|cena|la|ceno
chicken|pollo|dinner|cena|la|ceno
`);

const FOOD: Pattern[] = [
  from(UNCOUNTABLE, ([food, es]) => make(`there isn't any ${food} in the kitchen.`, [`no hay ${es} en la cocina.`, `no hay nada de ${es} en la cocina.`], 'Negativa: any. Incontable: there isn\'t.')),
  from(UNCOUNTABLE, ([food, es]) => make(`we need to buy some ${food}.`, [`necesitamos comprar ${es}.`, `tenemos que comprar ${es}.`, `necesitamos comprar un poco de ${es}.`], 'Afirmativa: some.')),
  from(COUNTABLE, ([food, es, g]) => make(`how many ${food} do we need?`, `¿cuánt${g === 'm' ? 'os' : 'as'} ${es} necesitamos?`, 'Contable: how many. Incontable: how much.')),
  from(MEALS, ([food, es, meal, mealEs, article, verb]) => make(`I usually have ${food} for ${meal}.`, [`normalmente como ${es} en ${article} ${mealEs}.`, `normalmente ${verb} ${es}.`], 'have + comida = comer / tomar. Sin artículo antes de breakfast, lunch, dinner.')),
  from(rows(`
can I have a glass of water, please?|¿me das un vaso de agua, por favor?/¿me trae un vaso de agua, por favor?
I would like a cup of tea.|quisiera una taza de té./me gustaría una taza de té.
could we have the bill, please?|¿nos trae la cuenta, por favor?
this soup tastes delicious.|esta sopa está riquísima./esta sopa está deliciosa.
I don't eat meat.|no como carne.
`), ([en, es]) => make(en, alt(es), 'Para pedir: Can I have...? / I would like...')),
];

// ---------- Turismo y viajes ----------
const SIGHTS = rows(`
visit the cathedral|visitar la catedral
take a boat trip|hacer un paseo en barco
go sightseeing|salir a recorrer
buy some souvenirs|comprar recuerdos
try the local food|probar la comida del lugar
stay in a small hotel|quedarnos en un hotel chico
relax on the beach|relajarnos en la playa
walk around the old town|caminar por el casco antiguo
see the old castle|ver el castillo antiguo
hire a car|alquilar un auto
visit some museums|visitar algunos museos
go to the market|ir al mercado
take a lot of photos|sacar muchas fotos
`);
const BEFORE_TRIP = rows(`
book a room|reservar una habitación
pack my suitcase|armar la valija
buy a plane ticket|comprar un pasaje de avión
renew my passport|renovar el pasaporte
check the timetable|revisar los horarios
change some money|cambiar plata
book the tickets|reservar los pasajes
buy travel insurance|comprar un seguro de viaje
charge my phone|cargar el teléfono
print the boarding pass|imprimir la tarjeta de embarque
`);
const PLACES_TO = rows(`
Rome|Roma
London|Londres
Paris|París
the coast|la costa
the mountains|la montaña
Madrid|Madrid
Spain|España
Scotland|Escocia
`);
const TRANSPORT = rows(`
plane|avión
train|tren
car|auto
bus|micro/colectivo
`);

const TRAVEL: Pattern[] = [
  from(SIGHTS, ([a, es]) => make(`we are going to ${a} on holiday.`, [`vamos a ${es} en las vacaciones.`, `en las vacaciones vamos a ${es}.`], 'Plan: going to + verbo base.')),
  from(BEFORE_TRIP, ([a, es]) => make(`I need to ${a} before the trip.`, [`necesito ${es} antes del viaje.`, `tengo que ${es} antes del viaje.`], 'need to + verbo base.')),
  (rng) => {
    const [place, placeEs] = pick(rng, PLACES_TO);
    const [by, byEs] = pick(rng, TRANSPORT);
    return make(`last year we went to ${place} by ${by}.`, each(byEs, (b) => `el año pasado fuimos a ${placeEs} en ${b}.`), 'Medio de transporte: by + sustantivo sin artículo.');
  },
  from(PLACES_TO, ([place, es]) => make(`have you ever been to ${place}?`, [`¿alguna vez fuiste a ${es}?`, `¿alguna vez estuviste en ${es}?`], 'been to = fuiste y volviste.')),
];

// ---------- Indicaciones ----------
const ASKED = rows(`
station|la estación
bank|el banco
museum|el museo
post office|el correo
police station|la comisaría
bus stop|la parada de colectivo
supermarket|el supermercado
library|la biblioteca
chemist|la farmacia
hospital|el hospital
church|la iglesia
theatre|el teatro
bakery|la panadería
town hall|la municipalidad
`);
const ORDINAL = rows(`
first|primera
second|segunda
third|tercera
`);
const SIDES = rows(`
left|izquierda
right|derecha
`);
const LANDMARKS = rows(`
the traffic lights|el semáforo
the corner|la esquina
the church|la iglesia
the bridge|el puente
the bank|el banco
the roundabout|la rotonda
the supermarket|el supermercado
`);

const DIRECTIONS: Pattern[] = [
  from(ASKED, ([place, es]) => make(`excuse me, where is the ${place}?`, [`disculpe, ¿dónde está ${es}?`, `perdón, ¿dónde está ${es}?`], 'Empezá con «Excuse me».')),
  from(ASKED, ([place, es]) => make(`how do I get to the ${place}?`, [`¿cómo llego a ${es}?`, `¿cómo hago para llegar a ${es}?`], 'How do I get to...? = ¿Cómo llego a...?')),
  (rng) => {
    const [side, sideEs] = pick(rng, SIDES);
    const [mark, markEs] = pick(rng, LANDMARKS);
    return make(`go straight on and turn ${side} at ${mark}.`, [`seguí derecho y doblá a la ${sideEs} en ${markEs}.`, `siga derecho y doble a la ${sideEs} en ${markEs}.`], 'Indicaciones en imperativo: Go, turn, take.');
  },
  (rng) => {
    const [order, orderEs] = pick(rng, ORDINAL);
    const [side, sideEs] = pick(rng, SIDES);
    return make(`take the ${order} street on the ${side}.`, [`tomá la ${orderEs} calle a la ${sideEs}.`, `tome la ${orderEs} calle a la ${sideEs}.`, `agarrá la ${orderEs} calle a la ${sideEs}.`], 'on the left / on the right.');
  },
  from(ASKED, ([place, es]) => make(`the ${place} is at the end of this street.`, `${es} está al final de esta calle.`, 'at the end of = al final de.')),
];

export const BASIC_PATTERNS: Record<string, Pattern[]> = {
  'v-plurals': PLURALS,
  'v-modifiers': MODIFIERS,
  'v-feelings': FEELING,
  'v-jobs': JOB,
  'v-study': STUDY,
  'v-likes': LIKES,
  'v-habits': HABITS,
  'v-possessive': POSSESSIVE,
  'v-timeprep': TIME_PREPOSITIONS,
  'v-placeprep': PLACE_PREPOSITIONS,
  'v-where': WHERE,
  'v-weather': CLIMATE,
  'v-leisure': FUN,
  'v-past': EXPERIENCES,
  'v-rooms': HOUSE,
  'v-furniture': OBJECTS,
  'v-food': FOOD,
  'v-travel': TRAVEL,
  'v-directions': DIRECTIONS,
};
