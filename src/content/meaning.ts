// Palabras que, cambiadas entre sí, cambian lo que dice la frase. El corrector las trata como error de sentido.

const pairs = (raw: string) => raw.trim().split(/\s*,\s*/).map((pair) => pair.split('/') as [string, string]);

export const OPPOSITES = {
  en: pairs('left/right, left/straight, right/straight, before/after, buy/sell, lend/borrow, come/go, bring/take, open/close, open/shut, start/finish, begin/end, up/down, always/never, always/sometimes, never/sometimes, everything/nothing, everyone/nobody, more/less, first/last, yesterday/tomorrow, yesterday/today, today/tomorrow, early/late, cheap/expensive, hot/cold, warm/cool, big/small, long/short, tall/short, old/new, old/young, happy/sad, easy/difficult, easy/hard, rich/poor, full/empty, clean/dirty, fast/slow, strong/weak, win/lose, arrive/leave, enter/exit, push/pull, love/hate, remember/forget, morning/evening, morning/night, afternoon/night, inside/outside, in/out, on/off, above/below, over/under, north/south, east/west, same/different, together/apart, teach/learn, send/receive, question/answer'),
  es: pairs('izquierda/derecha, izquierda/derecho, antes/después, comprar/vender, prestar/pedir, ir/venir, traer/llevar, abrir/cerrar, empezar/terminar, subir/bajar, siempre/nunca, todo/nada, todos/nadie, más/menos, primero/último, ayer/mañana, ayer/hoy, hoy/mañana, temprano/tarde, barato/caro, caliente/frío, calor/frío, grande/chico, grande/pequeño, largo/corto, alto/bajo, viejo/nuevo, viejo/joven, feliz/triste, fácil/difícil, rico/pobre, lleno/vacío, limpio/sucio, rápido/lento, fuerte/débil, ganar/perder, llegar/salir, entrar/salir, empujar/tirar, amar/odiar, recordar/olvidar, adentro/afuera, encima/debajo, norte/sur, este/oeste, igual/distinto, juntos/separados, enseñar/aprender, enviar/recibir, pregunta/respuesta'),
};

/** Dentro de un grupo, cualquier par distinto cambia el sentido. */
export const CONTRAST_SETS = {
  en: [
    'red blue green yellow black white pink orange purple brown grey',
    'mum dad brother sister son daughter grandmother grandfather uncle aunt husband wife',
    'monday tuesday wednesday thursday friday saturday sunday',
    'january february march april june july august september october november december',
    'breakfast lunch dinner',
    'spring summer autumn winter',
    'cat dog horse cow pig sheep rabbit bird fish lion tiger bear',
    'kitchen bathroom bedroom garden garage',
  ].map((set) => new Set(set.split(' '))),
  es: [
    'rojo azul verde amarillo negro blanco rosa naranja violeta marrón gris',
    'mamá papá hermano hermana hijo hija abuelo abuela esposo esposa marido',
    'lunes martes miércoles jueves viernes sábado domingo',
    'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre',
    'desayuno almuerzo merienda cena',
    'primavera verano otoño invierno',
    'gato perro caballo vaca cerdo oveja conejo pájaro pez león tigre oso',
    'cocina baño dormitorio jardín garaje',
  ].map((set) => new Set(set.split(' '))),
};

/** Cambiar entre estos cambia de quién se habla. «tu» y «su» quedan fuera: vos y usted valen los dos. */
export const PRONOUNS = {
  en: [new Set(['my', 'your', 'his', 'her', 'its', 'our', 'their']), new Set(['me', 'him', 'her', 'us', 'them'])],
  es: [new Set(['mi', 'tu', 'nuestro', 'nuestra']), new Set(['mi', 'su', 'nuestro', 'nuestra']), new Set(['me', 'te', 'nos']), new Set(['me', 'nos', 'le', 'les'])],
};

/** Vocabulario del curso donde dos palabras del mismo tema son cosas distintas. */
export const CONCRETE_TOPICS = new Set(['v-jobs', 'v-rooms', 'v-furniture', 'v-food', 'v-city', 'v-shop', 'v-animals', 'v-feelings', 'v-weather']);

export interface FalseFriend {
  /** Idioma en el que se escribe la respuesta. */
  lang: 'en' | 'es';
  /** Lo que se usa mal. */
  used: RegExp;
  /** Lo que pide la referencia: sin esto no hay confusión. */
  meant: RegExp;
  note: string;
  /** Ficha del banco de False Friends Lab. */
  id?: string;
}

const f = (lang: 'en' | 'es', used: string, meant: string, note: string, id?: string): FalseFriend =>
  ({ lang, used: new RegExp(`(?<!\\p{L})(?:${used})(?!\\p{L})`, 'iu'), meant: new RegExp(`(?<!\\p{L})(?:${meant})(?!\\p{L})`, 'iu'), note, id });

export const FALSE_FRIENDS: FalseFriend[] = [
  f('en', 'actually', 'currently|nowadays|at the moment|now', '«actually» es «en realidad». «Actualmente» es «currently» o «at the moment».', 'actually'),
  f('es', 'actualmente', 'en realidad|de hecho|la verdad', '«actually» no es «actualmente»: es «en realidad».', 'actually'),
  f('en', 'library', 'bookshop|bookstore', '«library» es biblioteca. La librería es «bookshop».', 'library'),
  f('es', 'librería', 'biblioteca', '«library» es biblioteca, no librería.', 'library'),
  f('en', 'embarrassed', 'pregnant', '«embarrassed» es avergonzado. Embarazada es «pregnant».', 'embarrassed'),
  f('es', 'embarazad[oa]', 'avergonzad[oa]|vergüenza|agobiad[oa]|abrumad[oa]', '«embarrassed» es avergonzado; «embarazada» es «pregnant».', 'embarrassed'),
  f('en', 'assist|assisted|assisting', 'attend|attended|attending', '«assist» es ayudar. Asistir a algo es «attend».', 'assist'),
  f('es', 'asistir|asistí|asiste|asistió', 'ayudar|ayudé|ayuda|ayudó', '«assist» es ayudar.', 'assist'),
  f('en', 'carpet', 'folder|folders', '«carpet» es alfombra. Carpeta es «folder».', 'carpet'),
  f('en', 'sensible', 'sensitive', '«sensible» es sensato. Sensible es «sensitive».', 'sensible'),
  f('es', 'sensible', 'sensat[oa]|razonable', '«sensible» en inglés es sensato.', 'sensible'),
  f('en', 'exit', 'success', '«exit» es salida. Éxito es «success».', 'exit'),
  f('es', 'éxito', 'salida', '«exit» es salida, no éxito.', 'exit'),
  f('en', 'attend', 'look after|take care of|serve', '«attend» es asistir. Atender es «serve» o «look after».', 'attend'),
  f('en', 'college', 'school', '«college» es terciario o facultad; el colegio es «school».', 'college'),
  f('en', 'constipated', 'a cold|cold', '«constipated» es estreñido. Estar resfriado es «have a cold».', 'constipated'),
  f('en', 'eventually', 'possibly|maybe|if necessary', '«eventually» es «finalmente», no «eventualmente».', 'eventually'),
  f('es', 'eventualmente', 'finalmente|al final', '«eventually» es «finalmente».', 'eventually'),
  f('en', 'fabric', 'factory', '«fabric» es tela. Fábrica es «factory».', 'fabric'),
  f('en', 'large', 'long', '«large» es grande. Largo es «long».', 'large'),
  f('es', 'largo', 'grande', '«large» es grande, no largo.', 'large'),
  f('en', 'parents', 'relatives', '«parents» son los padres. Parientes es «relatives».', 'parents'),
  f('es', 'parientes', 'padres', '«parents» son los padres.', 'parents'),
  f('en', 'record', 'remember', '«record» es grabar o registrar. Recordar es «remember».', 'record'),
  f('es', 'record[ée]|recordar', 'grabar|grabé|registrar', '«record» es grabar o registrar.', 'record'),
  f('en', 'support', 'stand|bear|put up with|tolerate', '«support» es apoyar. Aguantar es «stand» o «put up with».', 'support'),
  f('es', 'soportar|soporto', 'apoyar|apoyo', '«support» es apoyar.', 'support'),
  f('en', 'introduce', 'insert|put in', '«introduce» es presentar a alguien. Introducir algo es «insert».', 'introduce'),
  f('en', 'discuss', 'argue|have an argument', '«discuss» es conversar sobre algo. Discutir (pelear) es «argue».', 'discuss'),
  f('en', 'compromise', 'commitment|promise|engagement', '«compromise» es un acuerdo cediendo. Compromiso es «commitment».', 'compromise'),
  f('en', 'deception', 'disappointment', '«deception» es engaño. Decepción es «disappointment».', 'deception'),
  f('es', 'decepción', 'engaño', '«deception» es engaño.', 'deception'),
  f('en', 'molest', 'bother|annoy|disturb', '«molest» es agredir sexualmente. Molestar es «bother» o «disturb».', 'molest'),
  f('en', 'realise|realize|realised|realized', 'carry out|carried out|do|did|make|made', '«realise» es darse cuenta. Realizar es «carry out» o «do».', 'realize'),
  f('es', 'realizar|realicé|realizó', 'darse cuenta|me di cuenta|se dio cuenta', '«realise» es darse cuenta.', 'realize'),
  f('en', 'campus', 'field', '«campus» es el predio universitario; el campo es «field» o «countryside».'),
  f('en', 'bizarre', 'brave', '«bizarre» es raro. Bizarro (valiente) es «brave».'),
  f('es', 'bizarr[oa]', 'rar[oa]', '«bizarre» es raro.'),
  f('en', 'lecture', 'reading', '«lecture» es una clase o conferencia. Lectura es «reading».', 'lecture'),
  f('es', 'lectura', 'conferencia|clase', '«lecture» es una clase o conferencia.', 'lecture'),
  f('en', 'notice', 'news', '«notice» es un aviso. Noticia es «news».', 'notice'),
  f('en', 'career', 'degree|course', '«career» es la trayectoria laboral. La carrera universitaria es «degree».', 'career'),
  f('en', 'topic|theme', 'subject', '«subject» es la materia; «topic» es el tema de una charla.', 'topic'),
  f('en', 'success', 'exit|way out', '«success» es éxito. La salida es «exit».', 'success'),
  f('en', 'recipe', 'receipt', '«recipe» es una receta de cocina. El comprobante es «receipt».', 'recipe'),
  f('en', 'receipt', 'recipe', '«receipt» es el recibo. La receta de cocina es «recipe».', 'receipt'),
  f('en', 'advice', 'warning|notice', '«advice» es un consejo. Un aviso es «notice» o «warning».', 'advice'),
  f('en', 'advertise|advertised', 'warn|warned', '«advertise» es publicitar. Advertir es «warn».', 'advertise'),
  f('en', 'pretend|pretended', 'intend|intended|try|aim', '«pretend» es fingir. Pretender es «intend» o «try».', 'pretend'),
  f('en', 'resume|resumed', 'summarize|summarise|summarized|summarised|sum up', '«resume» es retomar. Resumir es «summarize».', 'resume'),
  f('en', 'sympathetic', 'nice|friendly|likeable', '«sympathetic» es comprensivo. Simpático es «nice» o «friendly».', 'sympathetic'),
  f('en', 'comprehensive', 'understanding', '«comprehensive» es completo. Comprensivo es «understanding».', 'comprehensive'),
  f('en', 'injury|injuries', 'insult|insults', '«injury» es una lesión. La injuria es «insult».', 'injury'),
  f('en', 'preservative|preservatives', 'condom|condoms', '«preservative» es un conservante. El preservativo es «condom».', 'preservative'),
  f('en', 'costume', 'custom|habit|tradition', '«costume» es un disfraz. La costumbre es «custom».', 'costume'),
  f('en', 'disgrace', 'misfortune|tragedy', '«disgrace» es deshonra. La desgracia es «misfortune».', 'disgrace'),
  f('en', 'vacancy|vacancies', 'vacation|vacations|holiday|holidays', '«vacancy» es una vacante. Las vacaciones son «holidays».', 'vacancy'),
  f('en', 'mayor', 'older|bigger|major', '«mayor» es el intendente. Mayor de edad o tamaño es «older» o «bigger».', 'mayor'),
  f('en', 'casualty', 'coincidence|chance', '«casualty» es una víctima. La casualidad es «coincidence».', 'casualty'),
  f('en', 'conductor', 'driver', '«conductor» dirige una orquesta o revisa boletos. Quien maneja es «driver».', 'conductor'),
  f('en', 'billion', 'trillion', '«billion» son mil millones; el billón español es «trillion».', 'billion'),
  f('en', 'gracious', 'funny|amusing', '«gracious» es amable. Gracioso es «funny».', 'gracious'),
  f('en', 'terrific', 'terrifying|scary', '«terrific» es fantástico. Terrorífico es «terrifying».', 'terrific'),
  f('en', 'remove|removed', 'stir|stirred', '«remove» es quitar. Revolver una comida es «stir».', 'remove'),
];
