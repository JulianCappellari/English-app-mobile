// Convierte una respuesta en dificultades concretas.
// 1) Reglas precisas sobre errores típicos (confianza alta).
// 2) Diferencias con una corrección: estructura (media) o palabra distinta (baja, queda para revisar).
// Nunca da por errónea una construcción que también aparece en la referencia.
import { conceptById } from '../../content/lab-concepts';
import { correct, tokenize, type Issue } from '../correct';
import { normalizeKey, vocabKey, type Category, type Finding, type OccurrenceKind } from './model';

const plain = (text: string) => text.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();

const NUMBER = '(?:a|one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|fifty|a hundred|\\d{1,3})';
const BASE_VERB = '(?:buy|rent|eat|see|get|make|study|learn|pay|cook|go|save|visit|work|call)';

/** [expresión regular, estructura, cómo se arregla] */
const RULES: [RegExp, string, string][] = [
  [new RegExp(`\\bsince ${NUMBER} (?:hundred )?(?:day|week|month|year)s?(?: ago)?\\b`), 'since-for-ago', '«desde hace» es for; «hace» es ago'],
  [/\bsince (?:[\w']+ ){0,3}ago\b/, 'since-for-ago', 'since y ago no van juntos'],
  [/\bwho (?:i|you) know since\b|\bi (?:know|live|work|study) [\w ]{0,25}since\b/, 'since-for-ago', 'si sigue pasando, present perfect: I have known / lived … since'],
  [/(?<!\b(?:does|did|do|will|would|can|could|may|might|should|must|to|let) )\b(?:he|she|it)(?:'ve| have)\b/, 'agreement', 'con he, she, it va has'],
  [/\b(?:he|she|it) don't\b|\bpeople is\b|\bsales is\b|\bshe ask\b|\bhe say\b|\bmy (?:aunt|mum|mom|dad|boss|sister|brother) say\b/, 'agreement', 'revisá la concordancia'],
  [/\ba (?:children|people|men|women|mice)\b/, 'agreement', 'después de a va el singular'],
  [/\b(?:two|three|four|five|six|ten|twenty|many|several) (?:year|child|day|month|week|thing)\b(?!-)(?! old)/, 'agreement', 'más de uno: plural'],
  [/\b(?:layed|broked|buyed|goed|payed|catched|teached|thinked|taked|writed)\b/, 'irregular', 'es un verbo irregular'],
  [/\b(?:have|has|had) (?:went|wrote|took|saw|did|spoke|broke)\b|\b(?:i|you|we|they) (?:spoken|been|seen|done|taken)\b/, 'irregular', 'revisá la columna: pasado o participio'],
  [/\b(?:didn't|did not) (?:went|saw|made|took|had|did|got|\w+ed)\b/, 'irregular', "después de didn't va la forma base"],
  [/\b(?:have|has|had) (?:hunger|hungry|thirsty|reason|razón|right(?! to)(?! of))\b/, 'be-states', 'se usa be: I am hungry / she is right'],
  [/\b(?:say|says|said) (?:me|him|us|them)\b/, 'say-tell', 'tell me / say something to me'],
  [/\bi told me\b/, 'possessives', 'revisá quién cuenta a quién'],
  [/\b(?:enjoy|enjoys|enjoyed|avoid|avoids|avoided|finish|finished|mind) to \w+\b/, 'ing-or-to', 'este verbo pide -ing'],
  [new RegExp(`\\b(?:want|wants|wanted|decided|hope|hopes|need|needs) (?:larn |learn )?(?:cook|go|buy|rent|save|study|learn|larn|visit)\\b`), 'ing-or-to', 'falta to'],
  [new RegExp(`\\bfor ${BASE_VERB}\\b`), 'purpose-to', '«para» + verbo es to'],
  [/\b(?:go|goes|went|going) at (?:school|work|the \w+)\b|\barrived? to\b|\bmarried with\b|\bdepends? of\b|\bthinking in\b|\bfar (?:to|the)\b|\bgood in\b|\blisten(?:ing)? music\b|\bwait(?:ing)? (?:me|him|her|us)\b|\blook (?:this|that|these|those|the) (?:cloud|clouds|sky|photo)\b/, 'prepositions', 'revisá la preposición que pide'],
  [/\b(?:as) (?:carpenter|teacher|waiter|developer|programmer|nurse|cook|designer)\b|\bin house\b|\ba (?:apartment|awning|hour|umbrella|idea|exam|office)\b|\bwent to (?:bank|supermarket)\b/, 'articles', 'revisá el artículo'],
  [/\bwhich (?:brother|sister|father|mother)\b/, 'relative-pronouns', '«cuyo» es whose'],
  [/\b(?:restaurant|house|person|man|woman|office|aunt|friend|thing),? what\b/, 'relative-pronouns', 'después de un sustantivo no va what'],
  [/, (?:who|what|which|that) (?:he|she|it) |\bthat she goes\b/, 'relative-pronouns', 'el relativo ya es el sujeto'],
  [/\b(?:more|most) (?:bigger|smaller|better|worse|cheaper|nearer|easier|older|biggest|best)\b|\bthe bigger (?:that|than)\b|\bbetter [\w ]{0,20}that\b/, 'comparatives', 'no se suman more y -er, y se compara con than'],
  [/\b(?:don't|doesn't|didn't|won't|haven't|hasn't|do not|does not) (?:\w+ )?(?:nothing|nobody)\b|\bnobody (?:hasn't|doesn't|don't|didn't)\b/, 'negatives', 'una sola negación'],
  [/\b(?:if|unless) (?:i|you|he|she|it|we|they) (?:will|would)\b/, 'conditionals', 'después de if no va will'],
  [/\b(?:can|must|should|might|will|may) to\b|\bmusn't\b/, 'modals', 'el modal va sin to (y se escribe mustn’t)'],
  [/\bit (?:hasn't|has not|doesn't have) (?:anything|nothing|anythings)\b/, 'there-is', '«no hay» es there isn’t'],
  [/\baccustom\b/, 'phrasal', '«acostumbrarse» es get used to'],
  [/\b(?:turn|turned|switch|take|put) (?:off|on) (?:it|them)\b/, 'phrasal', 'el pronombre va en el medio'],
  [/\bstarted to raining\b|\bhad to stopped\b/, 'ing-or-to', 'después de to va la forma base'],
];

export interface Source {
  /** "ex:<id>" para una práctica, o el nombre del documento. */
  origin: string;
  sentence: string;
  pair?: { en: string; es: string };
}

const conceptFinding = (conceptId: string, kind: OccurrenceKind, fragment: string, correction: string, source: Source, confidence: 'high' | 'medium'): Finding => {
  const concept = conceptById(conceptId)!;
  return {
    key: 'g:' + concept.id, category: concept.category, type: 'grammar', conceptId: concept.id, title: concept.title,
    occurrence: { kind, fragment, correction, origin: source.origin, sentence: source.sentence, confidence },
  };
};

const WORDS_OF: [Set<string>, string][] = [
  [new Set(['a', 'an', 'the']), 'articles'],
  [new Set(['at', 'in', 'on', 'to', 'for', 'of', 'from', 'with', 'about', 'by', 'into']), 'prepositions'],
  [new Set(['since', 'ago']), 'since-for-ago'],
  [new Set(['who', 'which', 'whose', 'that', 'what', 'where']), 'relative-pronouns'],
  [new Set(['must', 'should', 'might', 'may', 'can', 'could', 'would', 'will']), 'modals'],
  [new Set(['mine', 'yours', 'hers', 'theirs', 'ours', 'my', 'your', 'his', 'her', 'their', 'our', 'me', 'him', 'them', 'us']), 'possessives'],
  [new Set(['much', 'many', 'enough', 'too', 'any', 'some']), 'quantifiers'],
  [new Set(['than', 'as', 'more', 'most']), 'comparatives'],
];

function conceptForForm(expected: string, reference: string): string {
  if (/\b(?:was|were|is|are|been|being) \w+(?:ed|en|t)\b/.test(reference) && /(?:been|being|ed|en)$/.test(expected)) return 'passive';
  if (expected === 'had' || (/\bhad\b/.test(reference) && /(?:ed|en)$/.test(expected))) return 'past-perfect';
  if (expected === 'have' || expected === 'has') return 'past-vs-perfect';
  if (/\b(?:if|wish|unless)\b/.test(reference)) return 'conditionals';
  if (expected.endsWith('s')) return 'agreement';
  return 'tenses';
}

/** Diferencias contra la corrección que las reglas no hayan cubierto. */
function fromIssues(issues: Issue[], reference: string, covered: string, source: Source): Finding[] {
  const found: Finding[] = [];
  for (const issue of issues) {
    const got = issue.got ?? '', expected = issue.expected ?? '';
    if ([got, expected].some((word) => word && new RegExp(`\\b${word.replace(/[^\w']/g, '')}\\b`).test(covered))) continue;
    const shown = expected || `sin «${got}»`;
    // «one» se normaliza como número y produce ruido ("a better one").
    if (issue.type === 'tilde' || got === '1' || expected === '1') continue;
    if (issue.type === 'typo') {
      found.push({
        key: 'w:spelling:' + normalizeKey(expected), category: 'spelling', type: 'spelling', title: expected,
        occurrence: { kind: 'error', fragment: got, correction: expected, origin: source.origin, sentence: source.sentence, confidence: 'medium' },
      });
      continue;
    }
    if (issue.type === 'order') {
      found.push(conceptFinding('word-order', 'error', '(orden)', reference, source, 'medium'));
      continue;
    }
    // Sólo es estructural si se cambió, faltó o sobró una palabra de ese grupo.
    const structural = WORDS_OF.find(([set]) => (!got || set.has(got)) && (!expected || set.has(expected)));
    if (structural) {
      found.push(conceptFinding(structural[1], 'error', got || `(falta ${expected})`, shown, source, 'medium'));
    } else if (issue.type === 'form') {
      found.push(conceptFinding(conceptForForm(expected, plain(reference)), 'error', got, shown, source, 'medium'));
    } else if (got && expected && issue.type === 'word' && expected.length > 2) {
      // Puede ser un sinónimo válido: queda para que lo confirmes.
      found.push({
        key: vocabKey(expected), category: 'vocabulary', type: 'vocabulary', title: expected,
        occurrence: { kind: 'error', fragment: got, correction: expected, origin: source.origin, sentence: source.sentence, confidence: 'low' },
      });
    } else if (issue.type === 'meaning') {
      found.push({
        key: 'w:meaning:' + normalizeKey(shown), category: 'meaning', type: 'vocabulary', title: shown,
        occurrence: { kind: 'error', fragment: got || `(falta ${expected})`, correction: shown, origin: source.origin, sentence: source.sentence, confidence: 'low' },
      });
    }
  }
  return found;
}

/** Palabra equivocada → palabra correcta, para reconocer «consulté y además lo escribí mal». */
export type Fix = [string, string];

export interface Analysis { findings: Finding[]; fixes: Fix[] }

export function analyzeAnswer(answer: string, references: string[], source: Source): Analysis {
  const text = plain(answer);
  if (!text) return { findings: [], fixes: [] };
  const correction = references.length ? correct(answer, references, 'en') : null;
  if (correction?.verdict === 'perfect') return { findings: [], fixes: [] };
  const reference = correction ? plain(correction.best) : '';
  const findings: Finding[] = [];
  let covered = '';
  for (const [rule, conceptId, hint] of RULES) {
    const match = text.match(rule);
    if (!match || (reference && rule.test(reference))) continue;
    covered += ' ' + match[0];
    findings.push(conceptFinding(conceptId, 'error', match[0], correction ? `${correction.best} — ${hint}` : hint, source, 'high'));
  }
  const fixes: Fix[] = [];
  // Una respuesta muy distinta de la referencia no permite saber qué está mal palabra por palabra.
  if (correction && correction.score >= 0.4) {
    for (const issue of correction.issues) if (issue.got && issue.expected) fixes.push([issue.got, issue.expected]);
    findings.push(...fromIssues(correction.issues, correction.best, covered, source).slice(0, 5));
  }
  const seen = new Set<string>();
  return { findings: findings.filter((finding) => !seen.has(finding.key) && !!seen.add(finding.key)), fixes };
}

/** Lo que marcaste como «no sabía / usé traductor», aunque haya salido bien. */
export function consultedFindings(fragments: string[], source: Source & { meaning?: string }, fixes: Fix[] = []): Finding[] {
  return fragments.flatMap((fragment): Finding[] => {
    const marked = normalizeKey(fragment);
    if (!marked) return [];
    const words = tokenize(fragment, 'en');
    const wrong = fixes.filter(([got]) => words.includes(got));
    const title = wrong.reduce((text, [got, expected]) => text.replace(new RegExp(`\\b${got.replace(/[^\p{L}\p{N}']/gu, '')}\\b`, 'iu'), expected), fragment.trim().replace(/[’‘]/g, "'"))
      .replace(/\bi\b/g, 'I').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
    const base = {
      key: vocabKey(title), category: 'vocabulary' as Category, type: 'vocabulary' as const, title,
      meaning: source.meaning, nature: 'confirmed' as const,
    };
    const occurrence = { fragment: fragment.trim(), correction: title, origin: source.origin, sentence: source.sentence, pair: source.pair, confidence: 'high' as const };
    const list: Finding[] = [{ ...base, occurrence: { ...occurrence, kind: 'consulted' } }];
    if (wrong.length) list.push({ ...base, occurrence: { ...occurrence, kind: 'error' } });
    return list;
  });
}

export function manualFinding(expression: string, meaning: string, sentence: string, origin: string): Finding {
  const title = expression.trim().slice(0, 200);
  return {
    key: vocabKey(title), category: 'vocabulary', type: 'vocabulary', title, meaning: meaning.trim(), nature: 'confirmed',
    occurrence: { kind: 'manual', fragment: title, correction: title, origin, sentence, confidence: 'high' },
  };
}
