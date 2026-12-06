import type { Person } from './morph-es';

export interface Activity {
  verb: string;
  rest: string;
  esVerb: string;
  esRest: string;
  reflexive: boolean;
  /** Puede durar un rato (admite continuo e interrupción). */
  durative: boolean;
  /** Tiene sentido preguntar "¿dónde?". */
  place: boolean;
}

// verbo EN | complemento EN | infinitivo ES (se = reflexivo) | complemento ES | marcas (d durativa, p lugar)
const RAW = `
play|tennis|jugar|al tenis|dp
play|football|jugar|al fútbol|dp
play|chess|jugar|al ajedrez|dp
play|video games|jugar|a los videojuegos|dp
play|the guitar|tocar|la guitarra|d
play|the piano|tocar|el piano|d
cook|dinner|cocinar|la cena|d
cook|lunch|preparar|el almuerzo|d
make|breakfast|preparar|el desayuno|d
have|breakfast|desayunar||dp
have|lunch|almorzar||dp
have|dinner|cenar||dp
watch|TV|mirar|televisión|dp
watch|a film|ver|una película|dp
read|the newspaper|leer|el diario|dp
read|a book|leer|un libro|dp
write|emails|escribir|correos|d
study|English|estudiar|inglés|dp
study|for the exam|estudiar|para el examen|dp
work|at home|trabajar|en casa|d
walk|the dog|pasear|al perro|dp
go|to the gym|ir|al gimnasio|
go|to the cinema|ir|al cine|
go|to the beach|ir|a la playa|
go|to work by bus|ir|al trabajo en colectivo|
drive|to work|ir|al trabajo en auto|d
ride|a bike|andar|en bici|dp
do|the shopping|hacer|las compras|dp
do|the washing-up|lavar|los platos|d
do|the ironing|planchar|la ropa|dp
do|the washing|lavar|la ropa|dp
do|the housework|hacer|las tareas de la casa|d
make|the bed|hacer|la cama|
lay|the table|poner|la mesa|
clear|the table|levantar|la mesa|
take|out the rubbish|sacar|la basura|
tidy|the bedroom|ordenar|el dormitorio|d
clean|the kitchen|limpiar|la cocina|d
vacuum|the living room|pasar|la aspiradora en el living|d
sweep|the floor|barrer|el piso|d
wash|the car|lavar|el auto|dp
water|the plants|regar|las plantas|d
feed|the cat|dar|de comer al gato|
visit|the museum|visitar|el museo|d
visit|grandma|visitar|a la abuela|d
meet|friends in the square|juntarse|con amigos en la plaza|
buy|bread|comprar|pan|p
drink|coffee|tomar|café|dp
eat|fish|comer|pescado|dp
listen|to music|escuchar|música|dp
sing|in the shower|cantar|en la ducha|d
swim|in the lake|nadar|en el lago|d
run|in the park|correr|en el parque|d
get up|early|levantarse|temprano|
go|to bed late|acostarse|tarde|
speak|English|hablar|inglés|dp
take|photos|sacar|fotos|dp
sleep|on the sofa|dormir|en el sillón|d
`;

// "dar" e "ir al trabajo" comparten el conjugador regular/irregular de morph-es.
export const ACTIVITIES: Activity[] = RAW.trim().split('\n').map((line) => {
  const [verb, rest, es, esRest, flags] = line.split('|');
  const reflexive = es.endsWith('se') && es !== 'se';
  let esVerb = reflexive ? es.slice(0, -2) : es;
  if (rest === 'to bed late') esVerb = 'acostar';
  return { verb, rest, esVerb, esRest, reflexive, durative: flags.includes('d'), place: flags.includes('p') };
});

export interface Subject {
  en: string;
  /** Sujeto escrito en la respuesta modelo (vacío si en español se omite). */
  es: string;
  person: Person;
  third: boolean;
  isI?: boolean;
  isYou?: boolean;
}

export const SUBJECTS: Subject[] = [
  { en: 'I', es: '', person: 0, third: false, isI: true },
  { en: 'you', es: '', person: 1, third: false, isYou: true },
  { en: 'he', es: 'él', person: 2, third: true },
  { en: 'she', es: 'ella', person: 2, third: true },
  { en: 'my brother', es: 'mi hermano', person: 2, third: true },
  { en: 'my sister', es: 'mi hermana', person: 2, third: true },
  { en: 'Lucy', es: 'Lucy', person: 2, third: true },
  { en: 'Tom', es: 'Tom', person: 2, third: true },
  { en: 'we', es: '', person: 3, third: false },
  { en: 'they', es: 'ellos', person: 4, third: false },
  { en: 'my parents', es: 'mis padres', person: 4, third: false },
  { en: 'Tom and Ana', es: 'Tom y Ana', person: 4, third: false },
];
