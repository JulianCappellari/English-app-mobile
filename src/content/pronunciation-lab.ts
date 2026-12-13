// Catálogo del Pronunciation Lab, tomado de «Manual_Pronunciacion_Errores_Frecuentes.pdf».
// Las pistas son aproximaciones para hispanohablantes rioplatenses (referencia: inglés de EE. UU.), sin revisión
// de un hablante nativo. Nunca se le mandan a la voz del dispositivo: se lee siempre la palabra en inglés.
// Formato de una línea: palabra|pista|significado

export const GROUPS = {
  vowels: ['Vocales que cambian la palabra', 'Cambia la posición de la lengua, no solo la duración. No uses la misma i o u del español en las dos.'],
  'th-sin': ['TH sin voz', 'La punta de la lengua toca apenas los dientes y sale aire, sin vibración. No es t ni s.'],
  'th-con': ['TH con voz', 'La misma posición de la lengua, pero la garganta vibra. No es d.'],
  th: ['TH contra s, t y d', 'Si la lengua no llega a los dientes, se entiende otra palabra.'],
  bv: ['B y V', 'B cierra los dos labios. V apoya los dientes de arriba en el labio de abajo y vibra.'],
  spelling: ['Escritura engañosa', 'Las letras no dicen cómo suena: aprendé la palabra entera como un sonido.'],
  silent: ['Letras mudas', 'Hay letras escritas que no suenan.'],
  scluster: ['S inicial sin E', 'Arrancá directo con la s, sin una «e» antes.'],
  stress: ['Sílaba fuerte', 'La sílaba en mayúsculas lleva la fuerza; las otras se debilitan y a veces desaparecen.'],
  het: ['Misma escritura, dos sonidos', 'El significado decide cómo se lee.'],
  ed: ['Terminación -ed', 'Depende del último sonido del verbo: t o d → «id» (suma una sílaba); sin voz → «t»; con voz → «d».'],
  s: ['Terminación -s / -es', 'Sin voz → «s»; con voz o vocal → «z»; después de s, z, sh, ch o dj → «iz».'],
  contraction: ['Contracciones', 'Suenan como una sola unidad y el final es corto pero importa.'],
  connected: ['Habla conectada', 'Reducciones frecuentes al hablar. Alcanza con reconocerlas: no hace falta imitarlas ni escribirlas.'],
} as const;
export type Group = keyof typeof GROUPS;

export interface Part { word: string; cue: string; meaning: string; example?: string }
export interface Entry {
  id: string;
  groups: Group[];
  parts: Part[];
  /** Falso cuando suenan igual: solo el contexto las separa. */
  discriminable?: boolean;
  /** Sonido de la terminación, para clasificar. */
  ending?: 'T' | 'D' | 'ID' | 'S' | 'Z' | 'IZ';
  priority?: boolean;
}

const lines = (text: string) => text.trim().split('\n').map((line) => line.trim().split('|'));
const part = ([word, cue, meaning, example]: string[]): Part => ({ word, cue, meaning, ...(example ? { example } : {}) });

const PAIRS: [Group, string][] = [
  ['vowels', `
ship|ship|barco|The ship arrived this morning. / sheep|shiip|oveja|The sheep are in the field.
sit|sit|sentarse / seat|siit|asiento
live|liv|vivir|I live near the beach. / leave|liiv|irse|I have to leave now.
fill|fil|llenar / feel|fiil|sentir
bit|bit|pedacito / beat|biit|vencer, latido
fit|fit|quedar bien (una prenda) / feet|fiit|pies
hit|hit|golpear / heat|hiit|calor
slip|slip|resbalar / sleep|sliip|dormir
still|stil|todavía / steel|stiil|acero
chip|chip|chip / cheap|chiip|barato
it|it|eso / eat|iit|comer
bitch|bitch|insulto / beach|biich|playa
shit|shit|grosería («mierda») / sheet|shiit|sábana, hoja
full|ful|lleno / fool|fuul|tonto
pull|pul|tirar / pool|puul|pileta
bed|bed|cama / bad|bæd|malo
men|men|hombres / man|mæn|hombre
pen|pen|lapicera|The man put the pen on the bed. / pan|pæn|sartén
hat|hæt|sombrero / hot|hat|caliente
luck|lak|suerte / look|luk|mirar
cup|kap|taza / cap|kæp|gorra
cut|kat|cortar / cat|kæt|gato
bet|bet|apostar / bat|bæt|murciélago`],
  ['th', `
think|think|pensar / sink|sink|hundirse, pileta de cocina
three|thrii|tres / tree|trii|árbol
thin|thin|delgado / tin|tin|lata
thick|thik|grueso / tick|tik|tilde, tic
they|dhéi|ellos / day|déi|día
then|dhen|entonces / den|den|guarida`],
  ['bv', `
berry|BÉ-ri|baya / very|VÉ-ri|muy
best|best|mejor / vest|vest|chaleco
boat|bóut|barco / vote|vóut|votar
ban|bæn|prohibir / van|væn|furgoneta
bat|bæt|murciélago / vat|væt|depósito, cuba
bowel|BÁU-el|intestino / vowel|VÁU-el|vocal`],
];

const HOMOPHONES = `weather|WÉ-dher|clima|The weather is nice today. / whether|WÉ-dher|si (entre alternativas)|I don't know whether to go.`;

const HETERONYMS = `
read|riid|leer (presente)|I read every day. / read|red|leí (pasado)|I read it yesterday.
live|liv|vivir|We live in Córdoba. / live|laiv|en vivo|It's a live show.
close|klóus|cerca|We live close to the park. / close|klóuz|cerrar|Please close the door.
wind|wind|viento|The wind is very strong. / wind|waind|enrollar|You have to wind the cable.
lead|liid|liderar|She will lead the team. / lead|led|plomo|The old pipes are made of lead.
tear|tiir|lágrima|A tear ran down his face. / tear|ter|rasgar|Don't tear the page.
use|iuus|uso (sustantivo)|This tool has no use. / use|iuuz|usar|Can I use your phone?
house|haus|casa|Their house is small. / house|hauz|alojar|The building can house fifty students.
refuse|RÉ-fiús|residuos|The truck collects the refuse. / refuse|ri-FIÚZ|negarse|I refuse to sign it.
record|RÉ-kerd|registro|Keep a record of your mistakes. / record|ri-KÓRD|grabar|I'll record the meeting.
present|PRÉ-zent|regalo|I bought her a present. / present|pri-ZÉNT|presentar|I have to present the report.
object|ÁB-djekt|objeto|There is a strange object here. / object|ab-DJÉKT|objetar|I object to that idea.
produce|PRÓU-dus|productos del campo|They sell fresh produce. / produce|pra-DÚUS|producir|The factory can produce more.
increase|ÍN-kriis|aumento|There was an increase in sales. / increase|in-KRÍIS|aumentar|We need to increase sales.
permit|PÉR-mit|permiso|You need a permit to park. / permit|per-MÍT|permitir|They don't permit dogs.
project|PRÁ-djekt|proyecto|The project is late. / project|pra-DJÉKT|proyectar|They project the images on the wall.`;

const SINGLES: [Group, string][] = [
  ['spelling', `
would|wud|condicional (-ría)
could|kud|podría
should|shud|debería
enough|i-NÁF|suficiente
although|ol-DHÓU|aunque
through|thrúu|a través de
though|dhóu|aunque
thought|thót|pensamiento, pensé
tough|taf|duro, difícil
rough|raf|áspero
bought|bót|compré
brought|brót|traje
heard|herd|oí
heart|hart|corazón
height|hait|altura
weight|wéit|peso
foreign|FÓ-rin|extranjero
island|ÁI-land|isla
receipt|ri-SÍIT|recibo
answer|ÁN-ser|respuesta
work|werk|trabajar
walk|wók|caminar
world|werld|mundo
word|werd|palabra`],
  ['th-sin', `
think|think|pensar
thing|thing|cosa
three|thrii|tres
thirty|THÉR-ti|treinta
thank|thænk|agradecer
thought|thót|pensamiento, pensé
thousand|THÁU-zand|mil
something|SÁM-thing|algo
anything|É-ni-thing|cualquier cosa
everything|ÉV-ri-thing|todo
nothing|NÁ-thing|nada
both|bóuth|ambos
mouth|mauth|boca
teeth|tiith|dientes
truth|trúuth|verdad
health|helth|salud
wealth|welth|riqueza
birthday|BÉRTH-dei|cumpleaños
breath|breth|respiración`],
  ['th-con', `
the|dha|el, la, los, las
this|dhis|esto
that|dhæt|eso
these|dhiiz|estos
those|dhóuz|esos
they|dhéi|ellos
them|dhem|a ellos
there|dher|allí
then|dhen|entonces
than|dhæn|que (al comparar)
other|Á-dher|otro
another|a-NÁ-dher|otro más
together|ta-GÉ-dher|juntos
mother|MÁ-dher|madre
father|FÁ-dher|padre
brother|BRÁ-dher|hermano
breathe|briidh|respirar`],
  ['bv', `
have|hæv|tener
give|giv|dar
live|liv|vivir
leave|liiv|irse
love|lav|amar
never|NÉ-ver|nunca
ever|É-ver|alguna vez
every|ÉV-ri|cada
visit|VÍ-zit|visitar
voice|vóis|voz
avoid|a-VÓID|evitar
available|a-VÉI-la-bel|disponible
involved|in-VÓLVD|involucrado
improve|im-PRÚUV|mejorar
move|muuv|mover
travel|TRÆ-vel|viajar
university|iu-na-VÉR-sa-ti|universidad
develop|di-VÉ-lap|desarrollar`],
  ['silent', `
know|nóu|saber (k muda)
knee|nii|rodilla (k muda)
knife|naif|cuchillo (k muda)
write|rait|escribir (w muda)
wrong|rong|incorrecto (w muda)
wrist|rist|muñeca (w muda)
hour|áu-er|hora (h muda)
honest|Á-nest|honesto (h muda)
honor|Á-ner|honor (h muda)
heir|er|heredero (h muda)
psychology|sai-KÁ-la-dji|psicología (p muda)
pneumonia|nu-MÓU-nia|neumonía (p muda)
walk|wók|caminar (l muda)
talk|tók|hablar (l muda)
half|hæf|mitad (l muda)
calm|kam|calma (l muda)
listen|LÍ-sen|escuchar (t muda)
castle|KÆ-sel|castillo (t muda)
debt|det|deuda (b muda)
doubt|daut|duda (b muda)
climb|klaim|trepar (b muda)
comb|kóum|peine (b muda)
thumb|tham|pulgar (b muda)
autumn|Ó-tam|otoño (n muda)
Wednesday|WÉNZ-dei|miércoles (primera d muda)
muscle|MÁ-sel|músculo (c muda)`],
  ['scluster', `
speak|spiik|hablar
study|STÁ-di|estudiar
school|skuul|escuela
student|STÚU-dent|estudiante
stop|stap|parar
start|start|empezar
street|striit|calle
strong|strong|fuerte
sport|sport|deporte
Spain|spéin|España
Spanish|SPÆ-nish|español
special|SPÉ-shel|especial
smile|smail|sonreír
small|smól|pequeño
sleep|sliip|dormir
slow|slóu|lento
stay|stéi|quedarse
station|STÉI-shen|estación
skill|skil|habilidad
screen|skriin|pantalla
stress|stres|estrés
spring|spring|primavera
software|SÓFT-wer|software (ojo: acá la s va con vocal)`],
  ['stress', `
comfortable|KÁMF-ter-bel|cómodo
vegetable|VÉDJ-ta-bel|verdura
interesting|ÍN-tres-ting|interesante
different|DÍF-rent|diferente
chocolate|CHÁK-let|chocolate
business|BÍZ-nes|negocio
development|di-VÉ-lap-ment|desarrollo
available|a-VÉI-la-bel|disponible
important|im-PÓR-tant|importante
necessary|NÉ-sa-se-ri|necesario
probably|PRÁ-ba-bli|probablemente
especially|i-SPÉ-sha-li|especialmente
actually|ÆK-chu-a-li|en realidad
opportunity|a-per-TÚU-na-ti|oportunidad
restaurant|RÉS-ta-rant|restaurante
about|a-BÁUT|sobre, acerca de
again|a-GÉN|otra vez
because|bi-KÁZ|porque
teacher|TÍI-cher|profesor
doctor|DÁK-ter|médico
computer|kam-PIÚU-ter|computadora
family|FÆ-ma-li|familia
Wednesday|WÉNZ-dei|miércoles`],
  ['contraction', `
I'm|aim|I am
I've|aiv|I have
I'll|ail|I will
I'd|aid|I would / I had
you're|yur|you are
you've|yuuv|you have
you'll|yuul|you will
you'd|yuud|you would / you had
he's|hiiz|he is / he has
she's|shiiz|she is / she has
he'll|hiil|he will
she'll|shiil|she will
he'd|hiid|he would / he had
we're|wir|we are
we've|wiiv|we have
we'll|wiil|we will
they're|dher|they are
they've|dhéiv|they have
they'll|dhéil|they will
can't|kænt|cannot
couldn't|KÚD-ent|could not
wouldn't|WÚD-ent|would not
shouldn't|SHÚD-ent|should not
won't|wóunt|will not
haven't|HÆ-vent|have not
hadn't|HÆ-dent|had not
should've|SHÚ-dav|should have (nunca «should of»)
could've|KÚ-dav|could have
would've|WÚ-dav|would have
must've|MÁS-tav|must have`],
  ['connected', `
going to|GÁ-na (gonna)|futuro: going to + verbo|I'm going to study tonight.
want to|WÁ-na (wanna)|querer + verbo|I want to go home.
got to|GÁ-da (gotta)|tener que|I've got to leave.
kind of|KÁIN-da (kinda)|un poco|It's kind of difficult.
don't know|da-NÓU (dunno)|no sé|I don't know.
let me|LÉ-mi (lemme)|dejame|Let me think.
give me|GÍ-mi (gimme)|dame|Give me a second.
did you|DÍ-dju|¿…-ste?|Did you call him?
would you|WÚ-dju|¿podrías…?|Would you help me?
and|an / en / n|y, reducido|Bread and butter.
to|ta|a, para, reducido|I want to learn.`],
];

const ENDINGS: ['T' | 'D' | 'ID' | 'S' | 'Z' | 'IZ', string][] = [
  ['T', 'worked|werkt|trabajé\nwalked|wókt|caminé\nwatched|wácht|miré\nlooked|lukt|miré\nhelped|helpt|ayudé\ncooked|kukt|cociné\nwashed|wásht|lavé\nstopped|stapt|paré\nfinished|FÍ-nisht|terminé\nmissed|mist|extrañé, perdí'],
  ['D', 'played|pléid|jugué\nlived|livd|viví\nloved|lavd|amé\ncalled|kóld|llamé\ncleaned|kliind|limpié\nopened|ÓU-pend|abrí\nmoved|muuvd|me mudé\nlearned|lernd|aprendí\narrived|a-RÁIVD|llegué\nclosed|klóuzd|cerré'],
  ['ID', 'wanted|WÁN-tid|quería\nneeded|NÍI-did|necesité\nstarted|STÁR-tid|empecé\nended|ÉN-did|terminó\ndecided|di-SÁI-did|decidí\nwaited|WÉI-tid|esperé\nvisited|VÍ-zi-tid|visité\naccepted|ak-SÉP-tid|acepté\nadded|Æ-did|agregué\nrested|RÉS-tid|descansé'],
  ['S', 'books|buks|libros\nstops|staps|para (él)\nworks|werks|trabaja\nlikes|laiks|le gusta\nlaughs|læfs|se ríe\ncats|kæts|gatos'],
  ['Z', "dogs|dogz|perros\nplays|pléiz|juega\nlives|livz|vive\ncalls|kólz|llama\nruns|ranz|corre\nbags|bægz|bolsos\nkeys|kiiz|llaves\nknows|nóuz|sabe\ngoes|góuz|va\ngrandfather's|GRÆND-fa-dherz|del abuelo"],
  ['IZ', 'watches|WÁ-chiz|mira\nwashes|WÁ-shiz|lava\nmisses|MÍ-siz|extraña\nchanges|CHÉIN-djiz|cambia\nboxes|BÁK-siz|cajas\nbuses|BÁ-siz|colectivos'],
];

/** Las treinta de «consulta rápida» del manual. */
const PRIORITY = new Set(`would could should through though although thought enough everything something three think weather whether heard heart
  work walk world word live leave ship sheep comfortable business actually probably receipt foreign`.split(/\s+/));

const slug = (text: string) => text.toLowerCase().replace(/'/g, '').replace(/[^a-z]+/g, '-');

function build(): Entry[] {
  const entries = new Map<string, Entry>();
  const add = (entry: Entry) => {
    entry.priority = entry.parts.some((p) => PRIORITY.has(p.word));
    const known = entries.get(entry.id);
    if (!known) entries.set(entry.id, entry);
    else known.groups.push(...entry.groups.filter((group) => !known.groups.includes(group)));
  };
  const pair = (line: string) => line.split(' / ').map((side) => part(side.split('|')));
  for (const [group, text] of PAIRS) {
    for (const line of text.trim().split('\n')) {
      const parts = pair(line);
      add({ id: parts.map((p) => slug(p.word)).join('-'), groups: [group], parts, discriminable: true });
    }
  }
  add({ id: 'weather-whether', groups: ['th-con'], parts: pair(HOMOPHONES), discriminable: false });
  for (const line of HETERONYMS.trim().split('\n')) {
    const parts = pair(line);
    add({ id: 'het-' + slug(parts[0].word), groups: ['het'], parts, discriminable: false });
  }
  for (const [group, text] of SINGLES) {
    for (const fields of lines(text)) add({ id: slug(fields[0]), groups: [group], parts: [part(fields)] });
  }
  for (const [ending, text] of ENDINGS) {
    for (const fields of lines(text)) add({ id: slug(fields[0]), groups: [['S', 'Z', 'IZ'].includes(ending) ? 's' : 'ed'], parts: [part(fields)], ending });
  }
  return [...entries.values()];
}

export const ENTRIES: readonly Entry[] = build();

/** Frases cuyo sentido se decide por el contexto: [id, consigna, frase, opciones (la primera es la correcta), explicación]. */
export const CONTEXT: [id: string, prompt: string, sentence: string, options: string[], why: string][] = [
  ['id-would', '¿Qué es «’d» en esta frase?', "I'd go if I could.", ['would', 'had'], 'Antes de un verbo en forma base, «I’d» es «I would».'],
  ['id-had', '¿Qué es «’d» en esta frase?', "I'd gone before she arrived.", ['had', 'would'], 'Antes de un participio, «I’d» es «I had».'],
  ['hes-has', '¿Qué es «’s» en esta frase?', "He's got a new job.", ['has', 'is'], '«He’s got» es «he has got».'],
  ['hes-is', '¿Qué es «’s» en esta frase?', "He's working from home.", ['is', 'has'], 'Antes de -ing, «’s» es «is».'],
  ['shouldve', 'Completá: se escribe…', 'You should ___ told me.', ['have', 'of'], '«Should’ve» suena parecido a «of», pero es «should have».'],
  ['whether', 'Completá la frase.', "I don't know ___ I should go.", ['whether', 'weather'], '«Whether» es «si»; «weather» es el clima. Suenan igual.'],
  ['weather', 'Completá la frase.', 'The ___ is terrible today.', ['weather', 'whether'], '«Weather» es el clima. Suenan igual.'],
  ['gonna', '¿Qué dice «gonna»?', "I'm gonna call her.", ['going to', 'want to', 'got to'], '«Gonna» reemplaza «going to» antes de un verbo, no antes de un lugar.'],
  ['wanna', '¿Qué dice «wanna»?', 'Do you wanna join us?', ['want to', 'going to', 'got to'], '«Wanna» es «want to».'],
  ['gotta', '¿Qué dice «gotta»?', "Sorry, I've gotta run.", ['got to', 'going to', 'want to'], '«Gotta» es «got to»: tener que.'],
  ['lemme', '¿Qué dice «lemme»?', 'Lemme check.', ['let me', 'give me', 'leave me'], '«Lemme» es «let me».'],
  ['dunno', '¿Qué dice «dunno»?', "I dunno what happened.", ["don't know", "didn't know", "don't need"], '«Dunno» es «don’t know».'],
];
