// Errores típicos de quien habla español: cada regla explica por qué está mal y cómo se dice.
// Se compara contra el texto en minúsculas y con las contracciones desarrolladas («do not», «i am»).
import type { ErrorKind } from '../domain/errors';

export type Level = 'A1' | 'A2' | 'B1' | 'B2';
export interface MalRule {
  id: string;
  lang: 'en' | 'es';
  detect: RegExp;
  /** Solo dispara si alguna respuesta aceptada también cumple esto. */
  needs?: RegExp;
  kind: ErrorKind;
  level: Level;
  explain: string;
  wrong: string;
  right: string;
  /** Ficha de gramática relacionada (content/lab-concepts). */
  concept?: string;
}

type Extra = { needs?: RegExp; concept?: string };
const rule = (id: string, detect: RegExp, kind: ErrorKind, level: Level, explain: string, wrong: string, right: string, extra: Extra = {}): MalRule =>
  ({ id, lang: 'en', detect, kind, level, explain, wrong, right, ...extra });
const es = (id: string, detect: RegExp, kind: ErrorKind, explain: string, wrong: string, right: string): MalRule =>
  ({ id, lang: 'es', detect, kind, level: 'B1', explain, wrong, right });

const NUM = '(?:\\d+|one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|a few|many)';
const re = (source: string) => new RegExp(source);

export const MAL_RULES: MalRule[] = [
  rule('am-agree', /\b(am|is|are|was|were) (not )?agree\b/, 'tense', 'A2', '«agree» es un verbo: no lleva «to be». Se dice «I agree» y «I do not agree».', 'I am agree.', 'I agree.', { concept: 'be-states' }),
  rule('have-years', re(`\\b(have|has|had) ${NUM} years\\b(?! (of|to|left|in)\\b)`), 'vocabulary', 'A1', 'La edad va con «to be», no con «have».', 'I have 25 years.', 'I am 25 years old.', { concept: 'be-states' }),
  rule('have-hungry', /\b(have|has|had) (hunger|thirst|sleep|fear|hurry)\b|\b(have|has|had) (cold|heat)\b(?! \w)/, 'vocabulary', 'A1', 'Para lo que uno siente va «to be»: hungry, thirsty, cold, sleepy, afraid, in a hurry.', 'I have hunger.', 'I am hungry.', { concept: 'be-states' }),
  rule('explain-me', /\bexplain(ed|s)? (me|him|her|us|them)\b/, 'preposition', 'B1', '«explain» no lleva la persona directo: se explica algo A alguien.', 'She explained me the problem.', 'She explained the problem to me.', { concept: 'say-tell' }),
  rule('say-me', /\b(say|says|said) (me|him|us|them)\b/, 'vocabulary', 'A2', '«say» no lleva la persona. Con persona se usa «tell».', 'He said me the truth.', 'He told me the truth.', { concept: 'say-tell' }),
  rule('tell-to', /\b(tell|tells|told) to (me|him|her|us|them)\b/, 'preposition', 'A2', '«tell» lleva la persona sin «to».', 'He told to me.', 'He told me.', { concept: 'say-tell' }),
  rule('want-that', /\b(want|wants|wanted|would like) that (i|you|he|she|we|they)\b/, 'other', 'B1', 'Con «want» va persona + to + verbo, nunca «that».', 'I want that you come.', 'I want you to come.', { concept: 'ing-or-to' }),
  rule('make-to', /\b(make|makes|made|let|lets) (me|him|her|us|them) to \w+/, 'other', 'B1', 'Después de «make» y «let» el verbo va sin «to».', 'He made me to cry.', 'He made me cry.', { concept: 'ing-or-to' }),
  rule('more-er', /\bmore (better|worse|bigger|smaller|taller|easier|older|cheaper|faster|harder|nicer)\b/, 'other', 'A2', 'El comparativo en -er ya es «más»: no lleva «more».', 'more bigger', 'bigger', { concept: 'comparatives' }),
  rule('more-short', /\bmore (big|small|tall|old|young|cheap|fast|slow|hard|nice|hot|cold|easy|long)\b/, 'other', 'A2', 'Los adjetivos cortos forman el comparativo con -er.', 'He is more tall.', 'He is taller.', { concept: 'comparatives' }),
  rule('most-est', /\bmost (biggest|smallest|tallest|oldest|easiest|cheapest|fastest|best|worst)\b/, 'other', 'A2', 'El superlativo en -est ya es «el más».', 'the most biggest', 'the biggest', { concept: 'comparatives' }),
  rule('as-than', /\bas \w+ than\b/, 'other', 'B1', 'La igualdad es «as … as».', 'as big than', 'as big as', { concept: 'comparatives' }),
  rule('since-present', /\b(i|you|we|they|he|she|it) (live|lives|work|works|study|studies|know|knows|am|is|are)\b[^.]*\bsince\b/, 'tense', 'B1', 'Lo que empezó antes y sigue va en present perfect.', 'I live here since 2010.', 'I have lived here since 2010.', { needs: /\b(have|has)\b/, concept: 'since-for-ago' }),
  rule('present-for', re(`\\b(live|lives|work|works|know|knows|study|studies)\\b[^.]*\\bfor ${NUM} (years?|months?|weeks?|days?)\\b`), 'tense', 'B1', 'Si todavía sigue, va present perfect con «for».', 'I work here for two years.', 'I have worked here for two years.', { needs: /\b(have|has)\b/, concept: 'since-for-ago' }),
  rule('since-duration', re(`\\bsince ${NUM} (years?|months?|weeks?|days?|hours?)\\b`), 'preposition', 'A2', '«since» marca desde cuándo (una fecha); para cuánto tiempo va «for».', 'since two years', 'for two years', { concept: 'since-for-ago' }),
  rule('during-duration', re(`\\bduring ${NUM} (years?|months?|weeks?|days?|hours?)\\b`), 'preposition', 'B1', '«durante dos años» es «for two years»; «during» va con un nombre: during the summer.', 'during two years', 'for two years', { concept: 'since-for-ago' }),
  rule('when-will', /\b(if|unless|as soon as|before|after|until)\b[^,.]*\bwill\b|\bwhen (i|you|he|she|it|we|they) will\b/, 'tense', 'B1', 'Después de if / unless, when, as soon as, before o after va presente, aunque hable del futuro.', 'when I will arrive', 'when I arrive', { concept: 'conditionals' }),
  rule('people-is', /\bpeople (is|was|has)\b/, 'agreement', 'A2', '«people» es plural.', 'People is nice.', 'People are nice.', { concept: 'agreement' }),
  rule('everybody-are', /\b(everybody|everyone|nobody) (are|have|do|were)\b/, 'agreement', 'B1', '«everybody» y «nobody» van en singular.', 'Everybody are here.', 'Everybody is here.', { concept: 'agreement' }),
  rule('the-people', /\bthe (people) (are|like|think|want|need)\b/, 'article', 'A2', 'Cuando se habla de la gente en general no lleva «the».', 'The people think that.', 'People think that.', { concept: 'articles' }),
  rule('the-generic', /\bthe (life|nature|society|love|happiness) (is|can|makes)\b/, 'article', 'B1', 'Las ideas en general van sin «the».', 'The life is beautiful.', 'Life is beautiful.', { concept: 'articles' }),
  rule('a-uncountable', /\ban? (advice|information|furniture|news|homework|luggage|music)\b(?! (of|for|from|about)\b)/, 'article', 'B1', 'Es incontable: no lleva «a». Usá «some» o «a piece of».', 'an information', 'some information', { concept: 'quantifiers' }),
  rule('uncountable-plural', /\b(advices|informations|furnitures|homeworks|luggages|equipments)\b/, 'agreement', 'B1', 'Es incontable: no tiene plural.', 'two advices', 'two pieces of advice', { concept: 'quantifiers' }),
  rule('make-photo', /\b(make|makes|made) (a |an |some )?(photo|photos|picture|pictures)\b/, 'vocabulary', 'A2', 'Las fotos se «toman».', 'make a photo', 'take a photo'),
  rule('do-mistake', /\b(do|does|did) (a |an |some )?(mistake|mistakes|noise|decision|effort)\b/, 'vocabulary', 'A2', 'Con mistake, noise, decision y effort va «make».', 'do a mistake', 'make a mistake'),
  rule('make-homework', /\b(make|makes|made) (my |his |her |the |some )?(homework|housework|exercise)\b/, 'vocabulary', 'A2', 'La tarea y el ejercicio se «hacen» con «do».', 'make my homework', 'do my homework'),
  rule('listen-music', /\blisten(s|ed|ing)? (music|the radio|songs|my|him|her|me)\b/, 'preposition', 'A1', '«listen» siempre lleva «to» antes de lo que se escucha.', 'listen music', 'listen to music', { concept: 'prepositions' }),
  rule('arrive-to', /\barriv(e|es|ed|ing) to\b/, 'preposition', 'A2', '«arrive» va con «at» (lugar) o «in» (ciudad o país).', 'arrive to London', 'arrive in London', { concept: 'prepositions' }),
  rule('depend-of', /\bdepend(s|ed)? of\b/, 'preposition', 'A2', 'Es «depend on».', 'It depends of you.', 'It depends on you.', { concept: 'prepositions' }),
  rule('think-in', /\bthink(s|ing)? in\b/, 'preposition', 'A2', 'Pensar en algo es «think about» o «think of».', 'I think in you.', 'I think about you.', { needs: /\bthink(s|ing)? (about|of)\b/, concept: 'prepositions' }),
  rule('married-with', /\bmarried with\b/, 'preposition', 'A2', 'Es «married to».', 'married with a doctor', 'married to a doctor', { concept: 'prepositions' }),
  rule('discuss-about', /\bdiscuss(es|ed|ing)? about\b/, 'preposition', 'B1', '«discuss» va sin «about».', 'discuss about money', 'discuss money', { concept: 'prepositions' }),
  rule('enter-in', /\benter(s|ed|ing)? (in|to)\b/, 'preposition', 'B1', '«enter» un lugar va sin preposición.', 'enter in the room', 'enter the room', { concept: 'prepositions' }),
  rule('to-home', /\b(go|goes|went|come|comes|came|get|got|arrive|arrived) to home\b/, 'preposition', 'A1', '«home» va sin «to».', 'go to home', 'go home', { concept: 'prepositions' }),
  rule('day-preposition', /\bin (monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b|\bon the (morning|afternoon|evening)\b/, 'preposition', 'A1', 'Días con «on»; partes del día con «in the».', 'in Monday', 'on Monday', { concept: 'prepositions' }),
  rule('it-depends', /\bit (is|has) depend/, 'tense', 'A2', '«depend» es un verbo: «it depends», sin «is».', "It's depends.", 'It depends.'),
  rule('modal-to', /\b(can|must|should|might|will|may|could) to\b/, 'other', 'A1', 'Después de un modal el verbo va sin «to».', 'I can to swim.', 'I can swim.', { concept: 'modals' }),
  rule('like-ing', /\bwould like \w+ing\b/, 'other', 'B1', '«would like» va con «to».', 'I would like going.', 'I would like to go.', { concept: 'ing-or-to' }),
  rule('enjoy-to', /\b(enjoy|enjoys|enjoyed|avoid|avoids|avoided|finish|finished|mind) to \w+/, 'other', 'B1', 'Después de enjoy, avoid, finish y mind va -ing.', 'I enjoy to read.', 'I enjoy reading.', { concept: 'ing-or-to' }),
  rule('did-past', /\b(did|did not) (\w+ed|went|saw|made|took|had|did|came|got|ate|bought|gave)\b/, 'tense', 'A2', 'Después de did / didn’t el verbo va en forma base.', "I didn't went.", "I didn't go.", { concept: 'irregular' }),
  rule('does-s', /\bdoes( not)? (has|goes|does|likes|wants|works|lives|plays|knows|needs|makes|takes)\b/, 'agreement', 'A1', 'Con «does» el verbo pierde la -s.', "She doesn't has time.", "She doesn't have time.", { concept: 'agreement' }),
  rule('third-s', /(?<!\b(does|did|do|will|can|could|should|would|might|may|must|let|make|help|and|or) )\b(he|she|it) (have|do|go|like|want|work|live|play|say|make|study|watch|need|know)\b/, 'agreement', 'A1', 'He, she e it llevan -s en presente.', 'She like coffee.', 'She likes coffee.', { concept: 'agreement' }),
  rule('there-is-many', /\bthere is (many|two|three|four|five|several)\b/, 'agreement', 'A1', 'Con varios va «there are».', 'There is two cars.', 'There are two cars.', { concept: 'there-is' }),
  rule('much-count', /\b(how much|much) (people|friends|books|children|cars|brothers|sisters|days|hours|things)\b/, 'other', 'A2', 'Con lo que se cuenta va «many».', 'how much books', 'how many books', { concept: 'quantifiers' }),
  rule('many-uncount', /\bmany (money|water|time|information|advice|furniture|bread|milk)\b/, 'other', 'A2', 'Con incontables va «much».', 'how many money', 'how much money', { concept: 'quantifiers' }),
  rule('adj-plural', /\b(differents|importants|olds|bigs|smalls|nices)\b/, 'agreement', 'A1', 'Los adjetivos en inglés no tienen plural.', 'differents things', 'different things', { concept: 'agreement' }),
  rule('adj-order', /\b(a|an|the) (car|house|dog|cat|girl|boy|man|woman|book|shirt) (red|blue|big|small|new|old|nice|beautiful|white|black)\b/, 'order', 'A1', 'El adjetivo va antes del sustantivo.', 'a car red', 'a red car', { concept: 'word-order' }),
  rule('adverb-order', /\b(i|you|we|they) (go|play|eat|work|study|watch|read) (always|usually|often|never|sometimes)\b/, 'order', 'A2', 'Always, usually y often van antes del verbo.', 'I go always by bus.', 'I always go by bus.', { concept: 'word-order' }),
  rule('time-middle', /\b(go|goes|went|saw|visit|visited|play|played) (yesterday|tomorrow) (to|the|a)\b/, 'order', 'A2', 'El tiempo va al principio o al final, no entre el verbo y lo demás.', 'I went yesterday to the cinema.', 'I went to the cinema yesterday.', { concept: 'word-order' }),
  rule('born', /\bi (am born|born)\b/, 'tense', 'A2', 'Se dice «I was born».', 'I born in 1990.', 'I was born in 1990.', { concept: 'passive' }),
  rule('use-to', /\bi use to\b/, 'tense', 'B1', '«use to» no existe en presente: usá «usually».', 'I use to run.', 'I usually run.'),
  rule('used-to-ing', /\b(am|is|are|get|got) used to (go|get|wake|work|live|drive|eat|speak|study)\b/, 'tense', 'B2', '«be used to» (estar acostumbrado) va con -ing.', 'I am used to wake up early.', 'I am used to waking up early.', { concept: 'ing-or-to' }),
  rule('prefer-than', /\bprefer(s|red)? [\w ]{1,20} than\b/, 'preposition', 'B1', 'Se prefiere una cosa «to» otra.', 'I prefer tea than coffee.', 'I prefer tea to coffee.', { concept: 'prepositions' }),
  rule('for-purpose', /\bfor (buy|see|get|make|study|learn|visit|find)\b/, 'preposition', 'A2', 'Para decir propósito va «to + verbo».', 'for buy bread', 'to buy bread', { concept: 'purpose-to' }),
  rule('so-i', /\bso i (do|am|did|can|have)\b/, 'order', 'B1', 'El orden es «So do I».', 'So I do.', 'So do I.', { concept: 'word-order' }),
  rule('phrasal-pronoun', /\b(turn|switch|take|put|pick) (off|on|up|down) (it|them)\b/, 'order', 'B1', 'Con un pronombre, va en el medio del phrasal verb.', 'turn off it', 'turn it off', { concept: 'phrasal' }),
  rule('state-ing', /\b(am|is|are) (understanding|knowing|wanting|needing|believing|belonging|liking)\b/, 'tense', 'A2', 'Los verbos de estado no van en -ing.', 'I am knowing him.', 'I know him.', { concept: 'tenses' }),
  rule('thing-who', /\b(thing|house|car|book|film|place|phone|city|shop) who\b/, 'pronoun', 'B1', 'Para cosas va «which» o «that»; «who» es para personas.', 'the car who', 'the car which', { concept: 'relative-pronouns' }),
  rule('also-too', /\b\w+ also[.!?]?$/, 'order', 'B1', '«también» al final de la frase es «too».', 'I like it also.', 'I like it too.', { needs: /\btoo\b/, concept: 'word-order' }),
  rule('like-very-much', /\b(like|likes|love|loves) very much (the|a|my|this)\b/, 'order', 'A2', '«very much» va al final, no entre el verbo y lo que gusta.', 'I like very much the film.', 'I like the film very much.', { concept: 'word-order' }),
  rule('so-much-many', /\bso much (people|friends|books|things)\b|\bso many (money|water|time)\b/, 'other', 'B1', '«so many» con lo contable, «so much» con lo incontable.', 'so much people', 'so many people', { concept: 'quantifiers' }),
  rule('open-light', /\b(open|opened|close|closed) the (light|tv|television|radio|computer)\b/, 'vocabulary', 'A2', 'Los aparatos se «encienden» y «apagan»: turn on / turn off.', 'open the light', 'turn on the light', { concept: 'phrasal' }),
  rule('know-meet', /\bi (know|knew) (him|her) (yesterday|last)\b/, 'vocabulary', 'B1', 'Conocer por primera vez es «meet».', 'I knew her yesterday.', 'I met her yesterday.', { concept: 'irregular' }),
  rule('take-breakfast', /\b(take|takes|took) (breakfast|lunch|dinner)\b/, 'vocabulary', 'A1', 'Las comidas se «toman» con «have».', 'take breakfast', 'have breakfast'),
  rule('lose-bus', /\b(lost|lose|loses) (the|my) (bus|train|flight|plane)\b/, 'vocabulary', 'B1', 'Perder un transporte es «miss».', 'I lost the bus.', 'I missed the bus.'),
  es('aplicar-trabajo', /\baplic(ar|o|é|as|ó|aste) (a|para) (un|una|el|la|ese) (trabajo|puesto|beca)\b/, 'vocabulary', 'Para un trabajo se dice «postularse».', 'aplicar a un trabajo', 'postularse a un trabajo'),
  es('hace-sentido', /\bhac(e|en|ía) sentido\b/, 'vocabulary', 'En español las cosas «tienen» sentido.', 'hace sentido', 'tiene sentido'),
  es('depende-en', /\bdepende en\b/, 'preposition', 'Es «depende de».', 'depende en vos', 'depende de vos'),
  es('casado-a', /\bcasad[oa] a\b/, 'preposition', 'Es «casado con».', 'casado a una médica', 'casado con una médica'),
  es('en-orden-para', /\ben orden para\b/, 'other', '«in order to» es simplemente «para».', 'en orden para ir', 'para ir'),
];
