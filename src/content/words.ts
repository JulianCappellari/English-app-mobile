import type { PersonalEntry } from '../domain/personal-bank';
import { TRANSLATION_WORDS } from './translation-review';

export interface Word {
  id: string;
  topicId: string;
  en: string;
  es: string;
  note?: string;
  personal?: PersonalEntry;
}

/** Formas adicionales y ejemplos revisados para entradas que se prestan a confusión. */
export const WORD_USAGE: Record<string, { forms: string[]; example: string; translation: string }> = {
  ...Object.fromEntries(TRANSLATION_WORDS.map(({ sheet }) => [sheet.en,
    { forms: [], example: sheet.example[0], translation: sheet.example[1] }])),
  know: { forms: ['to know'], example: 'I know her.', translation: 'La conozco.' },
  meet: { forms: ['to meet'], example: 'I met her yesterday.', translation: 'La conocí ayer.' },
  wear: { forms: ['to wear'], example: 'Wear a hat.', translation: 'Usá un sombrero.' },
  carry: { forms: ['to carry'], example: 'Carry a box.', translation: 'Cargá una caja.' },
  take: { forms: ['to take'], example: 'Take a bag to school.', translation: 'Llevá un bolso a la escuela.' },
  bring: { forms: ['to bring'], example: 'Bring your computer.', translation: 'Traé tu computadora.' },
  lose: { forms: ['to lose'], example: 'I lost my wallet.', translation: 'Perdí mi billetera.' },
  miss: { forms: ['to miss'], example: 'I missed my flight.', translation: 'Perdí mi vuelo.' },
  'put on': { forms: ['to put on'], example: 'Put on a jacket.', translation: 'Ponete una campera.' },
  'take off': { forms: ['to take off'], example: 'Take off a coat.', translation: 'Quitate un abrigo.' },
  'get on': { forms: ['to get on'], example: 'We got on the bus at the station.', translation: 'Subimos al colectivo en la estación.' },
  'get off': { forms: ['to get off'], example: 'Get off at the next stop.', translation: 'Bajate en la próxima parada.' },
  by: { forms: [], example: "I'll finish the project by Friday.", translation: 'Terminaré el proyecto a más tardar el viernes.' },
  for: { forms: [], example: 'We waited for ten minutes.', translation: 'Esperamos durante diez minutos.' },
  receipt: { forms: ['a receipt', 'the receipt'], example: 'Keep the receipt, please.', translation: 'Guardá el recibo, por favor.' },
  basket: { forms: ['a basket', 'the basket'], example: 'I have a basket.', translation: 'Tengo una canasta.' },
  trolley: { forms: ['a trolley', 'the trolley', 'cart', 'a cart', 'shopping cart'], example: 'Do we need a trolley?', translation: '¿Necesitamos un carrito?' },
  queue: { forms: ['a queue', 'the queue', 'line', 'a line'], example: 'There is a queue at the entrance.', translation: 'Hay una fila en la entrada.' },
  vacuum: { forms: ['to vacuum', 'hoover', 'to hoover'], example: 'I vacuumed the living room.', translation: 'Pasé la aspiradora en el living.' },
  checkout: { forms: ['a checkout', 'the checkout', 'till', 'the till'], example: 'Pay at the checkout.', translation: 'Pagá en la caja.' },
  till: { forms: ['a till', 'the till', 'cash register', 'checkout', 'the checkout'], example: 'He works at the till.', translation: 'Él trabaja en la caja.' },
  sweep: { forms: ['to sweep'], example: 'I swept the floor before lunch.', translation: 'Barrí el piso antes de almorzar.' },
  fit: { forms: ['to fit'], example: 'These trousers do not fit.', translation: 'Este pantalón no me queda de talle.' },
  suit: { forms: ['to suit'], example: 'That colour suits you.', translation: 'Ese color te queda bien.' },
  borrow: { forms: ['to borrow'], example: 'Can I borrow your pen?', translation: '¿Me prestás tu lapicera?' },
  lend: { forms: ['to lend'], example: 'Could you lend me a book?', translation: '¿Podrías prestarme un libro?' },
  'make the bed': { forms: ['to make the bed'], example: 'She made the bed this morning.', translation: 'Hizo la cama esta mañana.' },
  'changing rooms': { forms: ['the changing rooms'], example: 'Where are the changing rooms?', translation: '¿Dónde están los probadores?' },
  'and': { forms: [], example: 'Tom and Ana are here.', translation: 'Tom y Ana están acá.' },
  'also': { forms: ['too', 'as well'], example: 'I also like music.', translation: 'También me gusta la música.' },
  'too': { forms: ['as well', 'also'], example: 'I like it too.', translation: 'A mí también me gusta.' },
  'as well': { forms: ['too', 'also'], example: 'Can I come as well?', translation: '¿Puedo ir también?' },
  'either': { forms: [], example: 'I don\'t like it either.', translation: 'A mí tampoco me gusta.' },
  'both… and': { forms: ['both and', 'both ... and'], example: 'Both Ana and Tom can swim.', translation: 'Tanto Ana como Tom saben nadar.' },
  'in addition': { forms: ['what\'s more', 'besides', 'moreover'], example: 'In addition, it is cheap.', translation: 'Además, es barato.' },
  'what\'s more': { forms: ['in addition', 'besides'], example: 'What\'s more, it is free.', translation: 'Es más, es gratis.' },
  'besides': { forms: ['in addition', 'what\'s more'], example: 'Besides, I am tired.', translation: 'Además, estoy cansado.' },
  'but': { forms: [], example: 'It is small but nice.', translation: 'Es chico pero lindo.' },
  'however': { forms: [], example: 'However, we stayed.', translation: 'Sin embargo, nos quedamos.' },
  'although': { forms: ['though', 'even though'], example: 'Although it was late, we walked.', translation: 'Aunque era tarde, caminamos.' },
  'even though': { forms: ['although', 'though'], example: 'Even though I tried, I lost.', translation: 'Aunque lo intenté, perdí.' },
  'despite': { forms: ['in spite of'], example: 'We went out despite the rain.', translation: 'Salimos a pesar de la lluvia.' },
  'in spite of': { forms: ['despite'], example: 'In spite of the noise, I slept.', translation: 'Pese al ruido, dormí.' },
  'whereas': { forms: ['while'], example: 'I like tea, whereas Tom likes coffee.', translation: 'A mí me gusta el té, mientras que a Tom le gusta el café.' },
  'on the other hand': { forms: [], example: 'On the other hand, it is expensive.', translation: 'Por otro lado, es caro.' },
  'because': { forms: ['as', 'since'], example: 'I left because it was late.', translation: 'Me fui porque era tarde.' },
  'because of': { forms: ['due to'], example: 'We stayed because of the rain.', translation: 'Nos quedamos por la lluvia.' },
  'as': { forms: ['since', 'because'], example: 'As it was late, we left.', translation: 'Como era tarde, nos fuimos.' },
  'since': { forms: ['as', 'because'], example: 'Since you are here, help me.', translation: 'Ya que estás acá, ayudame.' },
  'due to': { forms: ['because of'], example: 'The match was cancelled due to snow.', translation: 'El partido se canceló debido a la nieve.' },
  'the reason is': { forms: ['the reason is that'], example: 'The reason is that I was ill.', translation: 'La razón es que estaba enfermo.' },
  'so': { forms: [], example: 'It was hot, so we swam.', translation: 'Hacía calor, así que nadamos.' },
  'that\'s why': { forms: ['that is why'], example: 'That\'s why I called you.', translation: 'Por eso te llamé.' },
  'as a result': { forms: ['therefore', 'consequently'], example: 'As a result, prices rose.', translation: 'Como resultado, subieron los precios.' },
  'therefore': { forms: ['as a result', 'consequently'], example: 'Therefore, we need help.', translation: 'Por lo tanto, necesitamos ayuda.' },
  'so… that': { forms: ['so that', 'so ... that'], example: 'I was so tired that I fell asleep.', translation: 'Estaba tan cansado que me dormí.' },
  'such… that': { forms: ['such that', 'such ... that'], example: 'It was such a good book that I read it twice.', translation: 'Era un libro tan bueno que lo leí dos veces.' },
  'first': { forms: ['firstly', 'at first'], example: 'First, open the box.', translation: 'Primero, abrí la caja.' },
  'then': { forms: ['next', 'after that'], example: 'Then we went home.', translation: 'Luego nos fuimos a casa.' },
  'after that': { forms: ['then'], example: 'After that, I had a shower.', translation: 'Después de eso, me bañé.' },
  'next': { forms: ['then'], example: 'Next, add the milk.', translation: 'A continuación, agregá la leche.' },
  'finally': { forms: ['lastly'], example: 'Finally, we paid.', translation: 'Por último, pagamos.' },
  'in the end': { forms: ['eventually'], example: 'In the end, we agreed.', translation: 'Al final, nos pusimos de acuerdo.' },
  'eventually': { forms: ['in the end'], example: 'Eventually, he got a job.', translation: 'Con el tiempo, consiguió trabajo.' },
  'suddenly': { forms: ['all of a sudden'], example: 'Suddenly, the lights went out.', translation: 'De repente, se cortó la luz.' },
  'luckily': { forms: ['fortunately'], example: 'Luckily, nobody was hurt.', translation: 'Por suerte, nadie se lastimó.' },
  'unfortunately': { forms: [], example: 'Unfortunately, it was closed.', translation: 'Lamentablemente, estaba cerrado.' },
  'when': { forms: [], example: 'Call me when you arrive.', translation: 'Llamame cuando llegues.' },
  'while': { forms: [], example: 'I read while I wait.', translation: 'Leo mientras espero.' },
  'as soon as': { forms: [], example: 'I will go as soon as I can.', translation: 'Voy a ir en cuanto pueda.' },
  'before': { forms: [], example: 'Wash your hands before lunch.', translation: 'Lavate las manos antes del almuerzo.' },
  'after': { forms: [], example: 'We walked after dinner.', translation: 'Caminamos después de la cena.' },
  'until': { forms: ['till'], example: "I'll work until Friday.", translation: 'Trabajaré hasta el viernes.' },
  'during': { forms: [], example: 'During the meeting.', translation: 'Durante la reunión.' },
  'meanwhile': { forms: ['in the meantime'], example: 'Meanwhile, I made dinner.', translation: 'Mientras tanto, hice la cena.' },
  'in order to': { forms: ['to', 'so as to'], example: 'I work in order to travel.', translation: 'Trabajo para viajar.' },
  'so that': { forms: ['so'], example: 'Speak slowly so that I can understand.', translation: 'Hablá despacio para que pueda entender.' },
  'for example': { forms: ['for instance'], example: 'For example, you could walk.', translation: 'Por ejemplo, podrías caminar.' },
  'for instance': { forms: ['for example'], example: 'For instance, we have cats.', translation: 'Por ejemplo, tenemos gatos.' },
  'such as': { forms: ['like'], example: 'I like sports such as tennis.', translation: 'Me gustan deportes tales como el tenis.' },
  'like': { forms: ['such as'], example: 'I want a job like yours.', translation: 'Quiero un trabajo como el tuyo.' },
  'in my opinion': { forms: [], example: 'In my opinion, it is too expensive.', translation: 'En mi opinión, es demasiado caro.' },
  'actually': { forms: ['in fact'], example: 'Actually, I am not hungry.', translation: 'En realidad, no tengo hambre.' },
  'nowadays': { forms: ['these days', 'currently'], example: 'Nowadays, people travel more.', translation: 'Hoy en día, la gente viaja más.' },
  'in fact': { forms: ['actually'], example: 'In fact, I love it.', translation: 'De hecho, me encanta.' },
  'by the way': { forms: [], example: 'By the way, where is Tom?', translation: 'Por cierto, ¿dónde está Tom?' },
  'anyway': { forms: [], example: 'Anyway, I have to go.', translation: 'En fin, me tengo que ir.' },
  'to sum up': { forms: ['in short', 'all in all'], example: 'To sum up, it was a great trip.', translation: 'Para resumir, fue un gran viaje.' },
  'all in all': { forms: ['to sum up', 'overall'], example: 'All in all, I enjoyed it.', translation: 'En definitiva, lo disfruté.' },
  'personally': { forms: [], example: 'Personally, I prefer the beach.', translation: 'Personalmente, prefiero la playa.' },
};

export const wordAnswers = (word: Word, toSpanish: boolean): string[] =>
  word.personal ? (toSpanish ? word.personal.es : word.personal.en)
    : toSpanish ? meanings(word.es) : [word.en, ...(WORD_USAGE[word.en]?.forms ?? [])];

// inglés = español [= nota]
const RAW: Record<string, string> = {
  'v-plurals': `
men = hombres
women = mujeres
children = chicos, niños
people = gente, personas
feet = pies
teeth = dientes
mice = ratones
knives = cuchillos
leaves = hojas
wives = esposas`,
  'v-modifiers': `
very = muy
really = realmente, de verdad
quite = bastante`,
  'v-feelings': `
happy = feliz, contento
sad = triste
tired = cansado
hungry = hambriento, con hambre
thirsty = sediento, con sed
worried = preocupado
angry = enojado
bored = aburrido
scared = asustado
excited = entusiasmado
nervous = nervioso
sleepy = con sueño`,
  'v-jobs': `
nurse = enfermero
chef = chef
waiter = mozo, camarero
lawyer = abogado
engineer = ingeniero
farmer = agricultor, granjero
firefighter = bombero
dentist = dentista
vet = veterinario
pilot = piloto
builder = albañil
hairdresser = peluquero`,
  'v-study': `
boss = jefe
meeting = reunión
salary = sueldo
day off = día libre, franco
homework = tarea, deberes
term = cuatrimestre, trimestre
degree = carrera, título universitario
hand in = entregar
pass = aprobar
fail = desaprobar, reprobar
colleague = compañero de trabajo`,
  'v-likes': `
love = amar, encantar
hate = odiar
enjoy = disfrutar
hobby = pasatiempo, hobby
interested in = interesado en
good at = bueno para
favourite = favorito, preferido
can't stand = no soportar`,
  'v-habits': `
wake up = despertarse
get up = levantarse
get dressed = vestirse
brush your teeth = lavarse los dientes
have breakfast = desayunar
have lunch = almorzar
have dinner = cenar
go to bed = acostarse, irse a la cama
once a week = una vez por semana
twice = dos veces`,
  'v-where': `
behind = detrás de, atrás de
next to = al lado de
in front of = delante de
between = entre
opposite = enfrente de
into = hacia adentro de
out of = fuera de, hacia afuera de
under = debajo de
near = cerca de
above = por encima de
across = de un lado al otro de (cruzando) = Across the street.
through = a través de, por dentro de = Through the tunnel.
past = pasando de largo = Go past the cathedral.
along = a lo largo de = Along the river.
towards = hacia (en dirección a) = También toward.`,
  'v-weather': `
spring = primavera
summer = verano
autumn = otoño
winter = invierno
sunny = soleado
cloudy = nublado
windy = ventoso
foggy = con niebla
warm = templado, cálido
snow = nieve, nevar
storm = tormenta
umbrella = paraguas`,
  'v-leisure': `
go swimming = ir a nadar
go hiking = hacer senderismo
go fishing = ir a pescar
go shopping = ir de compras
play chess = jugar al ajedrez
take photos = sacar fotos
free time = tiempo libre
concert = recital, concierto
fancy = tener ganas de`,
  'v-rooms': `
kitchen = cocina
living room = living, sala de estar
bedroom = dormitorio, habitación
bathroom = baño
dining room = comedor
garage = garaje, cochera
garden = jardín
stairs = escalera
roof = techo (de afuera)
ceiling = cielorraso, techo (de adentro)
wall = pared
floor = piso`,
  'v-furniture': `
wardrobe = ropero, placard
armchair = sillón
fridge = heladera
microwave = microondas
mirror = espejo
lamp = lámpara
desk = escritorio
carpet = alfombra
curtains = cortinas
drawer = cajón
pillow = almohada
blanket = frazada, manta`,
  'v-food': `
bread = pan
cheese = queso
rice = arroz
juice = jugo
meat = carne
butter = manteca
eggs = huevos
potatoes = papas
fruit = fruta
vegetables = verduras
chicken = pollo (comida)
bill = cuenta`,
  'v-travel': `
suitcase = valija
luggage = equipaje
passport = pasaporte
flight = vuelo
book = reservar
trip = viaje
sightseeing = turismo, recorrido
souvenir = recuerdo (de viaje)
boarding pass = tarjeta de embarque
abroad = en el exterior`,
  'v-directions': `
go straight on = seguir derecho
turn left = doblar a la izquierda
turn right = doblar a la derecha
corner = esquina
block = cuadra, manzana
traffic lights = semáforo
crossroads = cruce
roundabout = rotonda
zebra crossing = senda peatonal
far = lejos`,
  'v-add': `
and = y
also = también (antes del verbo) = Va antes del verbo principal.
too = también (al final)
as well = también, además
either = tampoco = Se usa en negativas, al final.
both… and = tanto… como
in addition = además (formal)
what's more = es más, y además
besides = además (conversación) = beside, sin s, es "al lado de".`,
  'v-contrast': `
but = pero
however = sin embargo = Va al principio, con coma.
although = aunque
even though = aunque, a pesar de que
despite = a pesar de = Nunca "despite of".
in spite of = pese a
whereas = mientras que (comparando)
on the other hand = por otro lado, en cambio`,
  'v-cause': `
because = porque
because of = por, a causa de = Va con sustantivo.
as = como, ya que
since = ya que, puesto que = También significa "desde".
due to = debido a
the reason is = la razón es`,
  'v-result': `
so = así que, entonces
that's why = por eso
as a result = como resultado
therefore = por lo tanto = Formal.
so… that = tan… que = so + adjetivo.
such… that = tal… que = such + sustantivo.`,
  'v-story': `
first = primero
then = luego, después
after that = después de eso
next = a continuación
finally = por último
in the end = al final = No es "at the end".
eventually = finalmente, con el tiempo = No significa "eventualmente".
suddenly = de repente
luckily = por suerte
unfortunately = lamentablemente`,
  'v-time': `
when = cuando
while = mientras
as soon as = en cuanto, apenas = Con referencia al futuro, usá presente después de as soon as.
before = antes de
after = después de
by = a más tardar, para (plazo), por (diferencia) = By Friday: a más tardar el viernes. By two minutes: por una diferencia de dos minutos.
for = durante (una cantidad de tiempo), por (una duración) = For ten minutes.
since = desde, desde que = Indica el inicio. I've been waiting since eight.
until = hasta que, hasta = Marca hasta cuándo continúa algo.
during = durante (un período o acontecimiento) = Va con sustantivo. During the meeting.
soon = pronto, dentro de poco = Se escribe con dos o.
meanwhile = mientras tanto`,
  'v-purpose': `
in order to = para, con el fin de = Va con verbo base.
so that = para que
for example = por ejemplo
for instance = por ejemplo (más formal)
such as = tales como
like = como (ejemplo)`,
  'v-opinion': `
in my opinion = en mi opinión = Nunca "according to me".
actually = en realidad = No es "actualmente".
nowadays = hoy en día
in fact = de hecho
by the way = a propósito, por cierto
anyway = en fin, de todos modos
to sum up = para resumir
all in all = en definitiva, considerando todo
personally = personalmente`,
  'v-house': `
do the washing-up = lavar los platos
do the ironing = planchar
do the washing = lavar la ropa
do the shopping = hacer las compras
do the housework = hacer las tareas de la casa
make the bed = hacer la cama = Nunca "do the bed".
lay the table = poner la mesa
clear the table = levantar la mesa
take out the rubbish = sacar la basura
load the dishwasher = cargar el lavavajillas
unload the dishwasher = vaciar el lavavajillas
dust = sacar el polvo
sweep = barrer
vacuum = pasar la aspiradora = También "hoover".
tidy up = ordenar`,
  'v-shop': `
basket = canasta = Para pocas cosas.
trolley = carrito
shelf = estante = Plural: shelves.
checkout = caja
till = caja registradora
receipt = ticket, recibo = La p no suena. No es "receta".
queue = cola, fila
try on = probarse
changing rooms = probadores
shop assistant = vendedor
fit = entrar (talle)
suit = quedar bien (estilo)
sales = rebajas
bargain = ganga
refund = reembolso`,
  'v-city': `
harbour = puerto
canal = canal
lake = lago
river = río
bridge = puente
castle = castillo
cathedral = catedral
city walls = murallas
statue = estatua = No confundir con "statute" (estatuto).
ruins = ruinas
town hall = municipalidad, ayuntamiento = Se refiere al edificio municipal.
erect = erigir, levantar (una estructura) = Erect a statue es una expresión formal.
square = plaza
hill = colina
zoo = zoológico
museum = museo
library = biblioteca = Librería es "bookshop".
bookshop = librería
market = mercado
police station = comisaría
post office = correo
chemist = farmacia
supermarket = supermercado
bus stop = parada de colectivo
church = iglesia
hospital = hospital
theatre = teatro
stadium = estadio
bakery = panadería
neighbourhood = barrio`,
  'v-pairs1': `
wear = usar, llevar puesto = Describe lo que tenés puesto. Put on indica que te lo ponés.
carry = cargar, llevar en la mano = Describe que sostenés o transportás algo físicamente.
win = ganar (un premio o partido)
earn = ganar (sueldo)
know = conocer, saber = Know her indica que ya la conocés.
meet = conocer por primera vez, encontrarse con alguien = En pasado es met.
hope = esperar (deseo)
wait = esperar (tiempo) = wait FOR alguien.
watch = mirar (algo que se mueve)
look at = mirar (algo)
look = parecer = look + adjetivo.
look like = parecerse a = look like + sustantivo.`,
  'v-pairs2': `
miss = perder (un transporte o una oportunidad), extrañar = Usalo si no llegás a tiempo. Missed my flight.
lose = perder (un objeto o partido) = En pasado es lost. Lost my wallet.
bring = traer = Traslado hacia donde está o estará quien habla o escucha.
take = llevar = Traslado desde el lugar de referencia hacia otro.
look for = buscar
find = encontrar
say = decir = Sin persona directa.
tell = contar, decirle a alguien
lend = prestar
borrow = pedir prestado
hear = oír
listen to = escuchar`,
  'v-phrasal': `
be over = terminar
go off = sonar (alarma)
set off = partir, salir de viaje
give up = dejar, rendirse
throw away = tirar a la basura
turn down = bajar (volumen)
turn up = subir (volumen)
look up = buscar (información)
fill in = completar (formulario)
find out = averiguar
put on = ponerse (una prenda) = Put it on.
take off = sacarse, quitarse (una prenda), despegar = Take it off para ropa. The plane took off para un vuelo.
look after = cuidar
look forward to = esperar con ganas = Va seguido de -ing.
work out = salir bien, entrenar
get on = subir (a un transporte)
get off = bajar (de un transporte)
get on with = llevarse bien con
break up with = cortar con
run out of = quedarse sin
pick up = pasar a buscar, levantar
drop off = dejar (en un lugar)
pay back = devolver dinero`,
  'v-animals': `
bee = abeja
butterfly = mariposa
fly = mosca
mosquito = mosquito
wasp = avispa
spider = araña = No es un insecto.
bull = toro
chicken = gallina, pollo
cow = vaca
goat = cabra
horse = caballo
pig = cerdo
sheep = oveja = Plural: sheep.
bat = murciélago
bear = oso
bird = pájaro
camel = camello
crocodile = cocodrilo
deer = ciervo = Plural: deer.
elephant = elefante
giraffe = jirafa
kangaroo = canguro
lion = león
monkey = mono
mouse = ratón = Plural: mice.
rabbit = conejo
rat = rata
snake = serpiente
tiger = tigre
dolphin = delfín
jellyfish = medusa
shark = tiburón
whale = ballena
bite = morder
sting = picar (con aguijón)`,
  'v-school': `
art = arte
foreign languages = idiomas extranjeros
geography = geografía
history = historia
computing = informática
literature = literatura
maths = matemática = Es singular: Maths is...
PE = educación física
science = ciencias
physics = física
chemistry = química = Empieza con sonido k.
biology = biología`,
  'v-life': `
be born = nacer = Siempre en pasiva: I was born.
primary school = escuela primaria
secondary school = escuela secundaria
leave school = terminar el colegio
university = universidad
get a job = conseguir trabajo
fall in love = enamorarse
get married = casarse
marry = casarse con = Sin preposición.
have children = tener hijos
couple = pareja (de personas) = A couple of days significa «un par de días».
cousin = primo, prima = Se escribe con ou y una sola s.
separate = separarse
get divorced = divorciarse
retire = jubilarse
die = morir`,
};

/** Traducciones aceptadas: sin la aclaración entre paréntesis y cada sinónimo por separado. */
export function meanings(es: string): string[] {
  const plain = es.replace(/\s*\([^)]*\)/g, '');
  return [...new Set([...plain.split(', '), plain, es])];
}

export const WORDS: Word[] = Object.entries(RAW).flatMap(([topicId, raw]) =>
  raw.trim().split('\n').map((line) => {
    const [en, es, note] = line.split(' = ');
    return { id: `${topicId}:${en}`, topicId, en, es, note };
  }),
);
