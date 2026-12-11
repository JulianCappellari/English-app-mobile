// Banco inicial: tus tres primeras partes de «La mudanza de mi abuelo».
// Las frases en español están copiadas de «Varios textos.docx». Tu traducción con las negritas no
// está en los archivos: lo consultado y los errores vienen de tu lista, por eso la confianza es "medium".
import { addFindings, normalizeKey, vocabKey, type Category, type Finding, type Lab, type Nature, type OccurrenceKind } from '../domain/lab/model';
import { conceptById } from './lab-concepts';
import { sheetFor } from './lab-words';
import { EXISTING_REVIEW, TRANSLATION_LESSONS, TRANSLATION_WORDS } from './translation-review';

const SENTENCES = {
  office: 'Me llamo Ana y trabajo en una oficina en Buenos Aires.',
  moving: 'Él se está mudando a un departamento más chico.',
  school: 'Fue a la escuela primaria y a la secundaria acá, dejó la escuela a los diecisiete años y consiguió trabajo como carpintero.',
  kids: 'Más tarde se enamoró de mi abuela, se casaron en 1965 y tuvieron tres hijos.',
  retired: 'Se jubiló hace cinco años, y desde que mi abuela murió, vive solo.',
  kind: 'Mi abuelo, que es la persona más amable que conozco, vive en esa casa desde 1970; mi abuela, en cambio, vivió ahí solo veinte años.',
  uncle: 'Mi tío se divorció el año pasado y también se está mudando.',
  packed: 'Cuando llegué el lunes por la mañana, mi abuelo ya había empacado todos sus libros.',
  built: 'Me contó que la casa había sido construida hace cien años y que tenía muchos problemas.',
  chores: 'Primero lavamos los platos, luego barrimos, pasamos la aspiradora y sacudimos el polvo.',
  table: 'Después, mi hermana Julia puso la mesa y yo hice las camas, y al final sacamos la basura.',
  broke: 'El lavavajillas se rompió ayer, así que tuvimos que lavar todo a mano.',
  attic: 'Mientras ordenábamos el altillo, apareció un murciélago de repente, y yo me asusté tanto que se me cayó la escoba.',
  mice: 'Además, encontramos ratones en la cocina, y una abeja me picó en el jardín.',
  luck: 'Por suerte, no fue grave, pero por desgracia tuve que parar de trabajar durante una hora.',
  light: 'Como las ventanas estaban abiertas, entró también un mosquito, así que apagué la luz y cerré todo.',
  smoking: 'Mi abuelo dejó de fumar hace diez años, y esa tarde dijo que no quería empezar de nuevo.',
  basket: 'Agarré un carrito porque necesitaba muchas cosas, pero Julia tomó solo un canasto.',
  queue: 'Había una fila larga en la caja, y mientras esperaba, me probé una campera en el probador.',
  fits: 'Me quedaba bien de talle y, además, me quedaba lindísima.',
  sale: 'Estaba rebajada, así que fue una ganga, aunque las rebajas terminaban el domingo, según me dijo la vendedora.',
  receipt: 'Pagué y guardé el ticket, pero al llegar a casa vi que una caja estaba rota; por eso volví y pedí un reintegro.',
  neither: 'Yo no tengo mucha plata, y Julia tampoco.',
  bargains: 'A mi abuelo le encantan las gangas, y a mí también.',
  truck: '¿Quién va a pagar el camión de la mudanza? Mi tío dijo que él lo pagaba.',
  borrow: 'Julia le pidió prestada plata a mi abuelo, que se la prestó sin problemas, y ella se la va a devolver el viernes.',
};
type Sentence = keyof typeof SENTENCES;

/** [parte, frase, lo que escribiste, lo correcto, nota, estructura?, categoría?, naturaleza?] */
type Wrong = [1 | 2 | 3, Sentence, string, string, string, string?, Category?, Nature?];
const ERRORS: Wrong[] = [
  [1, 'office', 'in the office', 'in an office', 'Es una oficina cualquiera, no una ya mencionada.', 'articles'],
  [1, 'school', 'go at school', 'go to school', 'Movimiento hacia un lugar: to.', 'prepositions'],
  [1, 'school', 'at sixteen', 'at seventeen', 'El original dice diecisiete: es un dato cambiado, no gramática.', undefined, 'meaning'],
  [1, 'school', 'as carpenter', 'as a carpenter', 'Los oficios llevan a/an.', 'articles'],
  [1, 'retired', "he've", 'he has', 'Con he va has. Y como el hecho terminó, acá es «he retired».', 'agreement'],
  [1, 'retired', "he've retired", 'he retired', '«Hace cinco años» cierra el momento: past simple.', 'past-vs-perfect'],
  [1, 'retired', 'since five years ago', 'five years ago', '«Hace cinco años» = five years ago. «Desde hace cinco años» sería for five years.', 'since-for-ago'],
  [1, 'kind', 'who is ..., he lives', 'who is ... lives', 'El sujeto ya está: no se repite después de la relativa.', 'relative-pronouns'],
  [1, 'kind', 'twenty year', 'twenty years', 'Más de uno: plural.', 'agreement'],
  [1, 'kids', 'a children', 'a child', 'children es plural; uno solo es a child.', 'agreement'],
  [1, 'uncle', 'he also was moving', "he's also moving", 'La mudanza está pasando ahora.', 'tenses'],
  [2, 'built', 'I told me', 'he told me', 'Quien contó es él.', 'possessives'],
  [2, 'built', 'the house have built', 'the house had been built', 'La casa recibe la acción: had been + participio.', 'passive'],
  [2, 'built', 'since a hundred years', 'a hundred years earlier', 'Contado desde el pasado, «hace cien años» es a hundred years earlier / before.', 'since-for-ago'],
  [2, 'built', 'what had many problems', 'that it had many problems', 'what significa «lo que»; acá va that.', 'relative-pronouns'],
  [2, 'chores', 'we wash', 'we washed', 'Todo el relato está en pasado.', 'tenses'],
  [2, 'table', 'layed', 'laid the table', 'lay es irregular: lay, laid, laid. También set the table.', 'irregular'],
  [2, 'table', 'and the end', 'finally', '«Al final» = finally / in the end.', undefined, 'vocabulary'],
  [2, 'broke', 'nroke', 'broke', 'Error de tipeo.', undefined, 'spelling'],
  [2, 'mice', 'strung', 'stung', 'sting - stung = picar (un insecto).', 'irregular'],
  [2, 'light', 'turned off light', 'turned off the light', 'Es una luz concreta: the.', 'articles'],
  [2, 'light', 'closed all', 'closed everything', '«Todo» solo, como objeto, es everything.', undefined, 'vocabulary'],
  [2, 'smoking', 'this afternoon', 'that afternoon', 'Contando el pasado, «esa tarde» es that afternoon.', undefined, 'vocabulary'],
  [2, 'smoking', 'start over', 'start smoking again', 'start over significa empezar de cero; para el hábito es más claro start smoking again.', undefined, 'vocabulary', 'naturalness'],
  [3, 'queue', 'had tried on', 'tried on', 'Pasa mientras esperás, no antes: en este contexto va past simple. Revisalo con tu texto.', 'tenses', undefined, 'pending'],
  [3, 'sale', 'sales is going to finish', 'the sale was going to end', 'Las rebajas = the sale; y el relato está en pasado.', 'reported'],
  [3, 'sale', 'according to ... told me', 'according to the saleswoman', 'according to ya significa «según me dijo».', undefined, 'literal'],
  [3, 'receipt', 'was broked', 'was broken', 'break - broke - broken.', 'irregular'],
  [3, 'truck', "he'll pay for it", 'he would pay for it', 'Después de «dijo», will pasa a would.', 'reported'],
  [3, 'borrow', 'borrow / lend / pay back', 'borrowed … lent … pay back', 'Pedir prestado = borrow; prestar = lend; devolver = pay back.', 'borrow-lend'],
  [3, 'receipt', 'saved the receipt', 'kept the receipt', '«Guardar» un ticket es keep.', undefined, 'vocabulary', 'naturalness'],
  [3, 'receipt', 'arrived at home', 'got home', 'Se entiende, pero lo habitual es got home o arrived home.', 'prepositions', undefined, 'naturalness'],
  [3, 'bargains', 'the bargains', 'bargains', 'Las ofertas en general van sin artículo.', 'articles'],
];

/** [parte, frase, ficha, lo que marcaste, error que además tenía, ¿falta confirmar el fragmento?] */
type Consulted = [1 | 2 | 3, Sentence, string, string, string?, boolean?];
const CONSULTED: Consulted[] = [
  [1, 'moving', "he's moving", "He's moving"],
  [1, 'moving', 'a smaller apartment', 'smaller apartment'],
  [1, 'retired', 'live alone', 'lived along', 'lived along'],
  [1, 'kind', 'the kindest person', 'the kindest person'],
  [1, 'kind', 'on the other hand', 'on the other hand'],
  [1, 'uncle', 'get divorced', 'got divorced'],
  [2, 'packed', 'had already packed', 'had already packed'],
  [2, 'chores', 'do the dishes', 'dishes'],
  [2, 'attic', 'tidy the attic', 'tidying the attic'],
  [2, 'attic', 'get so scared that I dropped it', 'got so scared that I dropped my broom', undefined, true],
  [2, 'mice', 'mice', 'mice'],
  [2, 'luck', 'luckily', 'luckily'],
  [2, 'luck', 'unfortunately', 'unfortunately'],
  [2, 'smoking', 'quit smoking', 'quit smoking', undefined, true],
  [3, 'basket', 'take a basket', 'only took one basket'],
  [3, 'queue', 'there was', 'there was'],
  [3, 'queue', 'checkout', 'checkout'],
  [3, 'fits', 'it fits me well', 'well'],
  [3, 'fits', 'besides', 'besides'],
  [3, 'fits', 'gorgeous', 'gorgeous'],
  [3, 'sale', 'a bargain', 'bargain'],
  [3, 'sale', 'although', 'although'],
  [3, 'sale', 'according to', 'according to the saleswoman'],
  [3, 'receipt', "that's why", "that's why"],
  [3, 'receipt', 'come back', 'came back'],
  [3, 'receipt', 'a refund', 'refund'],
  [3, 'neither', 'neither does Julia', 'neither did Julia', 'neither did Julia'],
  [3, 'borrow', 'lend it', 'lent it'],
];

/** Para practicar las correcciones sueltas hace falta saber qué querían decir. */
const MEANINGS: Record<string, string> = {
  'at seventeen': 'a los diecisiete años', finally: 'al final', broke: 'se rompió', 'closed everything': 'cerré todo',
  'that afternoon': 'esa tarde', 'start smoking again': 'volver a fumar', 'according to the saleswoman': 'según me dijo la vendedora',
  'kept the receipt': 'guardé el ticket',
};

const origin = (part: number) => `La mudanza de mi abuelo, parte ${part}`;

export function seedFindings(): Finding[] {
  const consulted = CONSULTED.flatMap(([part, sentence, title, fragment, wrong, unsure]): Finding[] => {
    const sheet = sheetFor(title)!;
    const base = {
      key: vocabKey(title), category: 'vocabulary' as Category, type: 'vocabulary' as const,
      title, meaning: sheet.es, nature: (unsure ? 'pending' : 'confirmed') as Nature,
    };
    const mark = { fragment, correction: title, origin: origin(part), sentence: SENTENCES[sentence], confidence: 'medium' as const };
    const list: Finding[] = [{ ...base, occurrence: { ...mark, kind: 'consulted' } }];
    if (wrong) list.push({ ...base, occurrence: { ...mark, fragment: wrong, kind: 'error' } });
    return list;
  });
  const errors = ERRORS.map(([part, sentence, wrong, right, note, conceptId, category, nature = 'confirmed']): Finding => {
    const concept = conceptById(conceptId);
    const kind: OccurrenceKind = nature === 'naturalness' ? 'naturalness' : 'error';
    const finalCategory = concept?.category ?? category!;
    return {
      key: concept ? 'g:' + concept.id : `w:${finalCategory}:${normalizeKey(right)}`,
      category: finalCategory,
      type: finalCategory === 'spelling' ? 'spelling' : concept ? 'grammar' : 'vocabulary',
      conceptId: concept?.id,
      title: concept?.title ?? right,
      meaning: concept ? '' : MEANINGS[right] ?? '',
      note: concept ? '' : note,
      nature,
      occurrence: { kind, fragment: wrong, correction: `${right} — ${note}`, origin: origin(part), sentence: SENTENCES[sentence], confidence: 'medium' },
    };
  });
  return [...consulted, ...errors];
}

export function translationReviewFindings(): Finding[] {
  const origin = 'Notas de traducción: verbos, movimiento y tiempo';
  const grammar = [
    ...TRANSLATION_LESSONS.map(({ concept, priority }) => ({ id: concept.id, priority })),
    ...EXISTING_REVIEW,
  ].map(({ id, priority }): Finding => {
    const concept = conceptById(id)!;
    return {
      key: 'g:' + id, type: concept.category === 'confusables' ? 'vocabulary' : 'grammar',
      category: concept.category, conceptId: id, title: concept.title, reviewPriority: priority,
      occurrence: { kind: 'suggestion', origin, fragment: concept.title, correction: concept.rule,
        sentence: concept.examples[0][1], confidence: 'high' },
    };
  });
  const words = TRANSLATION_WORDS.map(({ sheet, priority }): Finding => {
    const spelling = priority === 'low';
    return {
      key: spelling ? 'w:spelling:' + normalizeKey(sheet.en) : vocabKey(sheet.en),
      type: spelling ? 'spelling' : 'vocabulary', category: spelling ? 'spelling' : 'vocabulary',
      title: sheet.en, meaning: sheet.es, reviewPriority: priority,
      occurrence: { kind: 'suggestion', origin, fragment: sheet.en, correction: sheet.note, sentence: sheet.example[1], confidence: 'high' },
    };
  });
  return [...grammar, ...words];
}

/** Cada tanda inicial se carga una vez, incluso al actualizar un cuaderno anterior. */
export function seedLab(lab: Lab, now: number): Lab {
  const base: Lab = lab.seeded ? lab : { ...addFindings(lab, seedFindings(), 'seed-mudanza', now), seeded: true };
  if (base.seededTranslationReview) return base;
  const suggestions = translationReviewFindings();
  const byKey = new Map(suggestions.map((finding) => [finding.key, finding]));
  const existing = new Set(base.items.map((item) => item.key));
  const items = base.items.map((item) => {
    const reviewPriority = byKey.get(item.key)?.reviewPriority;
    return reviewPriority && !item.reviewPriority ? { ...item, reviewPriority } : item;
  });
  const newSuggestions = suggestions.filter((finding) => !existing.has(finding.key));
  return { ...addFindings({ ...base, items }, newSuggestions, 'seed-translation-review', now), seededTranslationReview: true };
}
