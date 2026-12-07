// Lo que se dice en cada situación, cambiando el detalle: el plato, el síntoma, el talle, el destino.
// Cada lista combina siempre con sentido dentro de su molde. «/» separa traducciones igual de válidas.
import { cap, rows, type Pattern } from './helpers';
import { pick } from '../rng';

const tidy = (text: string) => cap(text.replace(/\bde el\b/g, 'del').replace(/\ba el\b/g, 'al'));
/** La celda trae «masculino/femenino» cuando cambia con el género. */
const gendered = (cell: string, feminine: boolean) => cell.split('/')[feminine ? 1 : 0] ?? cell;

const an = (noun: string) => `${/^[aeiou]/i.test(noun) ? 'an' : 'a'} ${noun}`;
const alts = (cell: string) => cell.split('/');

type Frame = [en: (cells: string[]) => string[], es: (cells: string[]) => string[]];

/** Un molde por sí mismo: elige una opción de cada lista y junta sus columnas. */
const mold = ([en, es]: Frame, ...lists: string[][][]): Pattern => (rng) => {
  const cells = lists.flatMap((list) => pick(rng, list));
  return { en: en(cells).map(cap), es: es(cells).map(tidy) };
};

// ---------- Hotel y llegada ----------
const SURNAMES = rows(`
Smith|S, M, I, T, H
Brown|B, R, O, W, N
Taylor|T, A, Y, L, O, R
Wilson|W, I, L, S, O, N
Lopez|L, O, P, E, Z
`);
const NIGHTS = rows(`
two|dos
three|tres
four|cuatro
five|cinco
six|seis
seven|siete
`);
const ROOM_TYPES = rows(`
single room|una habitación individual
double room|una habitación doble
quiet room|una habitación tranquila
room with a bathroom|una habitación con baño
room on the first floor|una habitación en el primer piso
`);
const HOTEL_THINGS = rows(`
towel|una toalla
blanket|una frazada
pillow|una almohada
map of the city|un mapa de la ciudad
glass of water|un vaso de agua
`);
const BROKEN = rows(`
shower|la ducha
television|el televisor
lamp|la lámpara
fridge|la heladera
heating|la calefacción
shower in my room|la ducha de mi habitación
`);
const MISSING = rows(`
towels|toallas
pillows|almohadas
blankets|frazadas
glasses|vasos
`);
const DIRTY = rows(`
the bathroom|el baño|está sucio
the carpet|la alfombra|está sucia
the window|la ventana|está sucia
the floor|el piso|está sucio
`);

// ---------- Comida ----------
const DISHES = rows(`
chicken salad|la ensalada de pollo
cheese sandwich|el sándwich de queso
vegetable soup|la sopa de verduras
fish and chips|el pescado con papas fritas
tomato pasta|la pasta con salsa de tomate
chocolate cake|la torta de chocolate
steak|el bife
`);
const DRINKS = rows(`
coffee|un café
cup of tea|una taza de té
orange juice|un jugo de naranja
bottle of water|una botella de agua
glass of milk|un vaso de leche
`);
const PRICES = rows(`
two pounds fifty|dos libras con cincuenta
three pounds|tres libras
five pounds fifty|cinco libras con cincuenta
nine pounds|nueve libras
twelve pounds|doce libras
`);
const HOURS = rows(`
one|la una|es
two|las dos|son
five|las cinco|son
seven|las siete|son
nine|las nueve|son
ten|las diez|son
`);
const FAULTS = rows(`
cold|está frío/está fría
too salty|está demasiado salado/está demasiado salada
not cooked enough|no está lo suficientemente cocido/no está lo suficientemente cocida
`);
const SERVED = rows(`
my soup|mi sopa|f
my steak|mi bife|m
my pasta|mi pasta|f
my fish|mi pescado|m
`);

// ---------- Ropa y cambios ----------
// prenda | es | demostrativo | plural
const CLOTHES = rows(`
jacket|campera|esta|it
shirt|camisa|esta|it
jumper|pulóver|este|it
coat|tapado|este|it
dress|vestido|este|it
skirt|pollera|esta|it
`);
const COLOURS = rows(`
black|negro
blue|azul
white|blanco
green|verde
brown|marrón
red|rojo
`);
const SIZE_PROBLEMS = rows(`
too big|demasiado grande
too small|demasiado chico/demasiado chica
too long|demasiado largo/demasiado larga
too short|demasiado corto/demasiado corta
`);
const BOUGHT = rows(`
yesterday|ayer
last week|la semana pasada
two days ago|hace dos días
on Saturday|el sábado
this morning|esta mañana
`);

// ---------- Salud ----------
const SYMPTOMS = rows(`
a headache|dolor de cabeza
a stomach ache|dolor de panza/dolor de estómago
a sore throat|dolor de garganta
a cough|tos
a temperature|fiebre
a cold|un resfrío
toothache|dolor de muelas
backache|dolor de espalda
`);
const SINCE = rows(`
since yesterday|desde ayer
since Monday|desde el lunes
for two days|hace dos días
for a week|hace una semana
since this morning|desde esta mañana
`);

// ---------- Moverse ----------
const DESTINATIONS = rows(`
the airport|el aeropuerto
the city centre|el centro
the museum|el museo
the station|la estación
the cathedral|la catedral
the stadium|el estadio
the zoo|el zoológico
the market|el mercado
`);
const VEHICLES = rows(`
bus|colectivo
train|tren
`);
const MINUTES = rows(`
five|cinco
ten|diez
`);

// ---------- Teléfono y planes ----------
const NAMES = rows(`
Tom|Tom|m
Ana|Ana|f
Lucy|Lucy|f
Mr Brown|el señor Brown|m
the manager|el gerente|m
the teacher|el profesor|m
`);
const WHEN = rows(`
later|más tarde
tomorrow|mañana
this afternoon|esta tarde
in ten minutes|en diez minutos
after lunch|después de almorzar
`);
const DAYS = rows(`
Monday|el lunes
Tuesday|el martes
Wednesday|el miércoles
Thursday|el jueves
Friday|el viernes
Saturday|el sábado
Sunday|el domingo
`);
const PLANS = rows(`
going to the cinema|ir al cine
having dinner together|cenar juntos
playing tennis|jugar al tenis
going for a walk|salir a caminar
meeting for a coffee|juntarnos a tomar un café
visiting the museum|visitar el museo
`);
const BUSY = rows(`
working late|trabajo hasta tarde
studying for an exam|estudio para un examen
seeing the dentist|voy al dentista
visiting my family|visito a mi familia
looking after my brother|cuido a mi hermano
`);

// ---------- Describir ----------
// cosa que se usa para… | es
const USES = rows(`
open bottles|abrir botellas
cut paper|cortar papel
wash clothes|lavar ropa
keep food cold|mantener la comida fría
take photos|sacar fotos
dry your hair|secarte el pelo
carry your books|llevar tus libros
tell the time|saber la hora
`);
const PLACES_WHERE = rows(`
buy medicine|comprás remedios
borrow books|pedís libros prestados
catch a plane|tomás un avión
see old paintings|ves cuadros antiguos
send a parcel|mandás una encomienda
watch a play|ves una obra de teatro
buy bread|comprás pan
`);
const PEOPLE_WHO = rows(`
repairs cars|arregla autos
flies planes|pilotea aviones
puts out fires|apaga incendios
cuts your hair|te corta el pelo
teaches children|les enseña a los chicos
writes for a newspaper|escribe para un diario
`);

// ---------- Consejos, hipótesis, dudas, acuerdo ----------
// problema | es | consejos que tienen sentido para ese problema
const PROBLEMS: [string, string, number[]][] = [
  ['you are tired', 'estás cansado/estás cansada', [0, 2]],
  ['you feel ill', 'te sentís mal', [4, 0]],
  ['you are worried', 'estás preocupado/estás preocupada', [1, 5, 3]],
  ["you can't sleep", 'no podés dormir', [3, 4]],
  ['you are bored', 'estás aburrido/estás aburrida', [3, 5]],
];
// consejo | «deberías…» | «¿por qué no…?» | «yo que vos…»
const SHOULD = rows(`
go to bed earlier|acostarte más temprano|te acostás más temprano|me acostaría más temprano
talk to someone|hablar con alguien|hablás con alguien|hablaría con alguien
take a break|hacer una pausa|hacés una pausa|haría una pausa
do some exercise|hacer un poco de ejercicio|hacés un poco de ejercicio|haría un poco de ejercicio
see a doctor|ver a un médico|vas al médico|iría al médico
go for a walk|salir a caminar|salís a caminar|saldría a caminar
`);
// condición | es | consecuencias que tienen sentido
const IF_I: [string, string, number[]][] = [
  ['had more money', 'tuviera más plata', [0, 4, 2]],
  ['had more free time', 'tuviera más tiempo libre', [1, 3, 0, 5]],
  ['lived near the sea', 'viviera cerca del mar', [2, 5]],
  ['spoke perfect English', 'hablara inglés perfecto', [0, 4, 3]],
  ["didn't have to work", 'no tuviera que trabajar', [0, 1, 3, 2]],
];
const WOULD = rows(`
travel more|viajaría más
learn to dance|aprendería a bailar
be very happy|sería muy feliz
write a book|escribiría un libro
visit new countries|visitaría países nuevos
get a dog|tendría un perro
`);
const MIGHT = rows(`
rain later|llueva más tarde
be late|llegue tarde
stay at home|me quede en casa
change jobs|cambie de trabajo
move to another city|me mude a otra ciudad
go to the party|vaya a la fiesta
`);
const SAID = rows(`
I love swimming.|So do I.|Me encanta nadar. — A mí también.
I don't like getting up early.|Neither do I.|No me gusta levantarme temprano. — A mí tampoco.
I'm very hungry.|So am I.|Tengo mucha hambre. — Yo también.
I can't drive.|Neither can I.|No sé manejar. — Yo tampoco.
I went to the beach yesterday.|So did I.|Ayer fui a la playa. — Yo también.
I've seen that film.|So have I.|Vi esa película. — Yo también.
I'm not tired.|Neither am I.|No estoy cansado. — Yo tampoco.
I didn't sleep well.|Neither did I.|No dormí bien. — Yo tampoco.
I would love a coffee.|So would I.|Me encantaría un café. — A mí también.
I haven't finished yet.|Neither have I.|Todavía no terminé. — Yo tampoco.
`);

export const SITUATION_PATTERNS: Record<string, Pattern[]> = {
  's-arrival': [
    mold([([name, spelled]) => [`my surname is ${name}. ${spelled}.`], ([name, spelled]) => [`mi apellido es ${name}. ${spelled}.`]], SURNAMES),
    mold([([n]) => [`I'm staying for ${n} nights.`], ([, n]) => [`me quedo ${n} noches.`, `me voy a quedar ${n} noches.`]], NIGHTS),
    mold([([room, , n]) => [`I have a reservation for a ${room} for ${n} nights.`], ([, room, , n]) => [`tengo una reserva de ${room} por ${n} noches.`, `tengo una reserva para ${room} por ${n} noches.`]], ROOM_TYPES, NIGHTS),
    mold([([thing]) => [`could I have a ${thing}, please?`, `can I have a ${thing}, please?`], ([, thing]) => [`¿me podría dar ${thing}, por favor?`, `¿me da ${thing}, por favor?`]], HOTEL_THINGS),
  ],
  's-hotelproblem': [
    mold([([thing]) => [`the ${thing} doesn't work.`], ([, thing]) => [`${thing} no funciona.`, `${thing} no anda.`]], BROKEN),
    mold([([things]) => [`there aren't any ${things} in my room.`], ([, things]) => [`no hay ${things} en mi habitación.`]], MISSING),
    mold([([things]) => [`could you bring me some more ${things}, please?`, `can you bring me some more ${things}, please?`], ([, things]) => [`¿podría traerme más ${things}, por favor?`, `¿me trae más ${things}, por favor?`]], MISSING),
    mold([([place]) => [`I'm afraid ${place} is dirty.`], ([, place, dirty]) => [`lamento decirle que ${place} ${dirty}.`, `me temo que ${place} ${dirty}.`]], DIRTY),
  ],
  's-coffee': [
    mold([([drink]) => [`can I have ${an(drink)} to take away, please?`, `could I have ${an(drink)} to take away, please?`], ([, drink]) => [`¿me das ${drink} para llevar, por favor?`]], DRINKS),
    mold([([drink, , dish]) => [`I'd like ${an(drink)} and ${an(dish)}, please.`], ([, drink, , dish]) => [`quisiera ${drink} y ${dish.replace(/^el /, 'un ').replace(/^la /, 'una ')}, por favor.`]], DRINKS, DISHES.slice(0, 2)),
    mold([([price]) => [`that's ${price}, please.`], ([, price]) => [`son ${price}, por favor.`]], PRICES),
    mold([([hour]) => [`it's half past ${hour}.`], ([, hour, verb]) => [`${verb} ${hour} y media.`]], HOURS),
    mold([([hour]) => [`it's a quarter to ${hour}.`], ([, hour, verb]) => [`${verb} ${hour} menos cuarto.`, `es un cuarto para ${hour}.`]], HOURS),
  ],
  's-restaurant': [
    mold([([dish]) => [`I'll have the ${dish}, please.`], ([, dish]) => [`voy a pedir ${dish}, por favor.`, `para mí ${dish}, por favor.`]], DISHES),
    mold([([drink]) => [`could we have ${an(drink)}, please?`, `can we have ${an(drink)}, please?`], ([, drink]) => [`¿nos trae ${drink}, por favor?`]], DRINKS),
    mold([([dish]) => [`how much is the ${dish}?`], ([, dish]) => [`¿cuánto sale ${dish}?`, `¿cuánto cuesta ${dish}?`]], DISHES),
    mold([([dish, , drink]) => [`I'd like the ${dish} and ${an(drink)}.`], ([, dish, , drink]) => [`quisiera ${dish} y ${drink}.`]], DISHES, DRINKS),
  ],
  's-foodproblem': [
    mold([([dish]) => [`I didn't order this. I ordered the ${dish}.`], ([, dish]) => [`no pedí esto. Pedí ${dish}.`]], DISHES),
    mold([([thing, , , fault]) => [`excuse me, ${thing} is ${fault}.`], ([, thing, g, , fault]) => [`disculpe, ${thing} ${gendered(fault, g === 'f')}.`]], SERVED, FAULTS),
    mold([([drink]) => [`we've been waiting for our ${drink.replace(/^(cup|bottle|glass) of /, '')} for a long time.`], ([, drink]) => [`hace mucho que esperamos ${drink}.`]], DRINKS),
  ],
  's-clothes': [
    mold([([item, , , , colour]) => [`I'm looking for a ${colour} ${item}.`], ([, item, demo, , , colour]) => [`estoy buscando ${demo === 'esta' ? 'una' : 'un'} ${item} ${colour}.`, `busco ${demo === 'esta' ? 'una' : 'un'} ${item} ${colour}.`]], CLOTHES, COLOURS.slice(1, 2).concat(COLOURS.slice(3, 5))),
    mold([([item]) => [`can I try this ${item} on?`, `can I try on this ${item}?`], ([, item, demo]) => [`¿puedo probarme ${demo} ${item}?`]], CLOTHES),
    mold([([item, , , , colour]) => [`have you got this ${item} in ${colour}?`], ([, item, demo, , , colour]) => [`¿tiene ${demo} ${item} en ${colour}?`]], CLOTHES, COLOURS),
    mold([([item]) => [`how much is this ${item}?`], ([, item, demo]) => [`¿cuánto sale ${demo} ${item}?`, `¿cuánto cuesta ${demo} ${item}?`]], CLOTHES),
  ],
  's-shoes': [
    mold([([item, , , , when]) => [`I bought this ${item} ${when}.`], ([, item, demo, , , when]) => [`compré ${demo} ${item} ${when}.`, `${when} compré ${demo} ${item}.`]], CLOTHES, BOUGHT),
    mold([([item, , , , problem]) => [`I'd like to exchange this ${item} because it's ${problem}.`], ([, item, demo, , , problem]) => [`quisiera cambiar ${demo} ${item} porque es ${gendered(problem, demo === 'esta')}.`, `quisiera cambiar ${demo} ${item} porque me queda ${gendered(problem, demo === 'esta')}.`]], CLOTHES, SIZE_PROBLEMS),
    mold([([when]) => [`I bought these shoes ${when} and they're already broken.`], ([, when]) => [`compré estos zapatos ${when} y ya están rotos.`]], BOUGHT),
  ],
  's-pharmacy': [
    mold([([symptom]) => [`I've got ${symptom}.`, `I have ${symptom}.`], ([, symptom]) => alts(symptom).map((x) => `tengo ${x}.`)], SYMPTOMS),
    mold([([symptom, , since]) => [`I've had ${symptom} ${since}.`], ([, symptom, , since]) => alts(symptom).flatMap((x) => [`tengo ${x} ${since}.`, `${since} que tengo ${x}.`])], SYMPTOMS, SINCE),
    mold([([symptom]) => [`have you got anything for ${symptom}?`], ([, symptom]) => alts(symptom).flatMap((x) => [`¿tiene algo para el ${x}?`, `¿tiene algo para ${x}?`])], SYMPTOMS.slice(0, 3)),
  ],
  's-transport': [
    mold([([place]) => [`what's the best way to get to ${place}?`], ([, place]) => [`¿cuál es la mejor forma de llegar a ${place}?`, `¿cuál es la mejor manera de llegar a ${place}?`]], DESTINATIONS),
    mold([([vehicle, , place]) => [`does this ${vehicle} go to ${place}?`], ([, vehicle, , place]) => [`¿este ${vehicle} va a ${place}?`]], VEHICLES, DESTINATIONS),
    mold([([place]) => [`how long does it take to get to ${place}?`], ([, place]) => [`¿cuánto se tarda en llegar a ${place}?`, `¿cuánto se tarda hasta ${place}?`]], DESTINATIONS),
    mold([([vehicle, , n]) => [`the next ${vehicle} leaves in ${n} minutes.`], ([, vehicle, , n]) => [`el próximo ${vehicle} sale en ${n} minutos.`]], VEHICLES, MINUTES),
  ],
  's-lost': [
    mold([([place]) => [`excuse me, how do I get to ${place}?`], ([, place]) => [`disculpe, ¿cómo llego a ${place}?`]], DESTINATIONS),
    mold([([place]) => [`do you know where ${place} is?`], ([, place]) => [`¿sabe dónde está ${place}?`, `¿sabés dónde está ${place}?`]], DESTINATIONS),
    mold([([place, , n]) => [`${place} is about ${n} minutes on foot.`], ([, place, , n]) => [`${place} queda a unos ${n} minutos a pie.`, `${place} está a unos ${n} minutos caminando.`]], DESTINATIONS, MINUTES),
  ],
  's-home': [
    mold([([place]) => [`a return to ${place}, please.`], ([, place]) => [`un pasaje de ida y vuelta a ${place}, por favor.`]], DESTINATIONS.slice(0, 4)),
    mold([([vehicle, , place]) => [`what time does the ${vehicle} to ${place} leave?`], ([, vehicle, , place]) => [`¿a qué hora sale el ${vehicle} a ${place}?`]], VEHICLES, DESTINATIONS.slice(0, 4)),
    mold([([hour]) => [`our flight leaves at ${hour} o'clock.`], ([, hour]) => [`nuestro vuelo sale a ${hour}.`]], HOURS),
  ],
  's-phone': [
    mold([([name]) => [`could I speak to ${name}, please?`, `can I speak to ${name}, please?`], ([, name]) => [`¿podría hablar con ${name}, por favor?`]], NAMES),
    mold([([name, , , when]) => [`I'm afraid ${name} is busy. Can you call back ${when}?`], ([, name, g, , when]) => [`lamentablemente ${name} está ${g === 'f' ? 'ocupada' : 'ocupado'}. ¿Puede volver a llamar ${when}?`]], NAMES, WHEN),
    mold([([when]) => [`I'll call you back ${when}.`], ([, when]) => [`te llamo ${when}.`, `te vuelvo a llamar ${when}.`]], WHEN),
  ],
  's-arrange': [
    mold([([plan, , day]) => [`how about ${plan} on ${day}?`], ([, plan, , day]) => [`¿qué te parece ${plan} ${day}?`]], PLANS, DAYS),
    mold([([day]) => [`would you like to meet on ${day}?`], ([, day]) => [`¿querés que nos juntemos ${day}?`, `¿te gustaría que nos juntemos ${day}?`]], DAYS),
    mold([([day, , busy]) => [`sorry, I can't on ${day}. I'm ${busy}.`], ([, day, , busy]) => [`perdón, ${day} no puedo. ${cap(busy)}.`]], DAYS, BUSY),
  ],
  's-paraphrase': [
    mold([([use]) => [`it's a thing that you use to ${use}.`, `it's something that you use to ${use}.`], ([, use]) => [`es una cosa que se usa para ${use}.`, `es algo que se usa para ${use}.`]], USES),
    mold([([what]) => [`it's a place where you can ${what}.`, `it's the place where you can ${what}.`], ([, what]) => [`es un lugar donde ${what}.`]], PLACES_WHERE),
    mold([([does]) => [`it's a person who ${does}.`, `it's someone who ${does}.`], ([, does]) => [`es una persona que ${does}.`, `es alguien que ${does}.`]], PEOPLE_WHO),
  ],
  's-advice': [
    (rng) => {
      const [problem, problemEs, options] = pick(rng, PROBLEMS);
      const [should, shouldEs] = SHOULD[pick(rng, options)];
      return { en: [cap(`if ${problem}, you should ${should}.`)], es: alts(problemEs).map((x) => `Si ${x}, deberías ${shouldEs}.`) };
    },
    mold([([should]) => [`why don't you ${should}?`], ([, , should]) => [`¿por qué no ${should}?`]], SHOULD),
    mold([([should]) => [`if I were you, I would ${should}.`], ([, , , should]) => [`yo que vos, ${should}.`, `si yo fuera vos, ${should}.`]], SHOULD),
  ],
  's-imagine': [
    (rng) => {
      const [had, hadEs, options] = pick(rng, IF_I);
      const [would, wouldEs] = WOULD[pick(rng, options)];
      return { en: [`If I ${had}, I would ${would}.`], es: [`Si ${hadEs}, ${wouldEs}.`] };
    },
    (rng) => {
      const [had, hadEs] = pick(rng, IF_I);
      return { en: [`What would you do if you ${had}?`], es: [`¿Qué harías si ${hadEs.replace(/ra\b/, 'ras')}?`] };
    },
  ],
  's-doubt': [
    mold([([might]) => [`I'm not sure. I might ${might}.`], ([, might]) => [`no estoy seguro. quizás ${might}.`.replace('. q', '. Q'), `no estoy segura. quizás ${might}.`.replace('. q', '. Q')]], MIGHT.slice(1)),
    mold([([might]) => [`I may ${might}, but I don't know yet.`], ([, might]) => [`puede que ${might}, pero todavía no sé.`]], MIGHT.slice(1)),
  ],
  's-agree': [
    mold([([said, answer]) => [`${said} ${answer}`], ([, , es]) => [es]], SAID),
  ],
};
