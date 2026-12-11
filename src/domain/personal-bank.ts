import type { Direction } from './types';

export interface BilingualExample { en: string; es: string }
export interface PersonalCorrection { direction: Direction; wrong: string; correct: string; explanation: string }
export interface LearningNotes {
  pronunciation: string;
  usage?: string;
  examples: BilingualExample[];
  corrections: PersonalCorrection[];
}

export interface PersonalTopic {
  id: string;
  title: string;
  description: string;
  rules: string[];
  examples: BilingualExample[];
}

export interface PersonalEntry extends LearningNotes {
  id: string;
  topicId: string;
  en: string[];
  es: string[];
}

export interface PersonalBank {
  format: 'puli-bank';
  version: 1;
  topics: PersonalTopic[];
  words: PersonalEntry[];
  sentences: PersonalEntry[];
  texts: PersonalEntry[];
}

export const emptyBank = (): PersonalBank => ({ format: 'puli-bank', version: 1, topics: [], words: [], sentences: [], texts: [] });
export const BANK_SECTIONS = ['topics', 'words', 'sentences', 'texts'] as const;
export const BANK_LABELS = { topics: 'Temas', words: 'Palabras', sentences: 'Frases', texts: 'Textos' };
export const BANK_FILE_LIMIT = 1_500_000;
export const BANK_ROW_LIMIT = 2500;
export const isPersonalId = (value: unknown): value is string =>
  typeof value === 'string' && /^mi-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 36;

export const bankKey = (value: string) => value.normalize('NFC').toLowerCase().replace(/[’‘]/g, "'")
  .trim().replace(/^[¿¡]+|[.!?]+$/g, '').replace(/\s+/gu, ' ').trim();
export const entryKey = (en: string, es: string) => JSON.stringify([bankKey(en), bankKey(es)]);

export function matchingCorrection(notes: LearningNotes | undefined, direction: Direction, answer: string) {
  const key = bankKey(answer);
  return notes?.corrections.find((entry) => direction === entry.direction && key === bankKey(entry.wrong));
}

type Fields = Record<string, unknown>;
type Section = typeof BANK_SECTIONS[number];

function fields(value: unknown, allowed: readonly string[]): Fields {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Debe ser un objeto.');
  const record = value as Fields;
  const extra = Object.keys(record).find((key) => !allowed.includes(key));
  if (extra !== undefined) throw new Error(`El campo «${extra.slice(0, 80)}» no pertenece al formato.`);
  return record;
}

function text(value: unknown, name: string, max: number): string {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) {
    throw new Error(`«${name}» debe contener entre 1 y ${max} caracteres.`);
  }
  return value.trim();
}

function id(value: unknown) {
  if (!isPersonalId(value)) throw new Error('«id» debe empezar con mi- y tener hasta 36 letras minúsculas, números y guiones.');
  return value;
}

function list(value: unknown, name: string, min: number, max: number): unknown[] {
  if (value === undefined && min === 0) return [];
  if (!Array.isArray(value) || value.length < min || value.length > max) {
    throw new Error(`«${name}» debe ser una lista de ${min} a ${max} elementos.`);
  }
  return value;
}

function strings(value: unknown, name: string, max: number) {
  const entries = list(value, name, 1, 12).map((entry) => text(entry, name, max));
  const used = new Set<string>();
  return entries.filter((entry) => {
    const key = bankKey(entry);
    if (!/[\p{L}\p{N}]/u.test(key)) throw new Error(`«${name}» necesita texto de práctica.`);
    if (used.has(key)) return false;
    used.add(key);
    return true;
  });
}

function examples(value: unknown, min = 0): BilingualExample[] {
  return list(value, 'examples', min, 8).map((item) => {
    const row = fields(item, ['en', 'es']);
    return { en: text(row.en, 'examples.en', 500), es: text(row.es, 'examples.es', 500) };
  });
}

function corrections(value: unknown, max: number): PersonalCorrection[] {
  const used = new Set<string>();
  return list(value, 'corrections', 0, 12).map((item) => {
    const row = fields(item, ['direction', 'wrong', 'correct', 'explanation']);
    if (row.direction !== 'en-es' && row.direction !== 'es-en') throw new Error('«direction» debe ser en-es o es-en.');
    const wrong = text(row.wrong, 'wrong', max);
    const correct = text(row.correct, 'correct', max);
    const key = `${row.direction}:${bankKey(wrong)}`;
    if (bankKey(wrong) === bankKey(correct) || used.has(key)) throw new Error('Hay una corrección repetida o igual a la respuesta errónea.');
    used.add(key);
    return { direction: row.direction, wrong, correct, explanation: text(row.explanation, 'explanation', 600) };
  });
}

function readTopic(raw: unknown): PersonalTopic {
  const row = fields(raw, ['id', 'title', 'description', 'rules', 'examples']);
  return { id: id(row.id), title: text(row.title, 'title', 100), description: text(row.description, 'description', 600),
    rules: strings(row.rules, 'rules', 600), examples: examples(row.examples) };
}

function readEntry(raw: unknown, section: Exclude<Section, 'topics'>): PersonalEntry {
  const row = fields(raw, ['id', 'topicId', 'en', 'es', 'pronunciation', 'usage', 'examples', 'corrections']);
  const max = section === 'words' ? 80 : section === 'sentences' ? 600 : 1500;
  const en = strings(row.en, 'en', max);
  const es = strings(row.es, 'es', max);
  const notes = corrections(row.corrections, max);
  for (const note of notes) {
    const answers = note.direction === 'en-es' ? es : en;
    if (answers.some((answer) => bankKey(answer) === bankKey(note.wrong))) {
      throw new Error('Una respuesta aceptada también figura como error en «corrections».');
    }
  }
  return {
    id: id(row.id), topicId: text(row.topicId, 'topicId', 40), en, es,
    pronunciation: text(row.pronunciation, 'pronunciation', 2200),
    usage: row.usage === undefined && section !== 'words' ? undefined : text(row.usage, 'usage', 600),
    examples: examples(row.examples, section === 'words' ? 1 : 0), corrections: notes,
  };
}

/** Lee únicamente datos de aprendizaje. Nunca acepta campos de progreso o configuración. */
export function readBank(raw: unknown): { bank: PersonalBank; errors: string[] } {
  const bank = emptyBank();
  const errors: string[] = [];
  try {
    const input = fields(raw, ['format', 'version', ...BANK_SECTIONS]);
    if (input.format !== bank.format || input.version !== bank.version) throw new Error('El archivo debe usar el formato puli-bank, versión 1.');
    const seenIds = new Set<string>();
    for (const section of BANK_SECTIONS) {
      for (const [index, value] of list(input[section], section, 0, BANK_ROW_LIMIT).entries()) {
        try {
          const entry = section === 'topics' ? readTopic(value) : readEntry(value, section);
          if (seenIds.has(entry.id)) throw new Error(`El identificador «${entry.id}» se repite en el archivo.`);
          seenIds.add(entry.id);
          if (section === 'topics') bank.topics.push(entry as PersonalTopic);
          else bank[section].push(entry as PersonalEntry);
        } catch (error) {
          errors.push(`${BANK_LABELS[section]}, fila ${index + 1}. ${error instanceof Error ? error.message : 'Datos inválidos.'}`);
        }
      }
    }
    if (seenIds.size > BANK_ROW_LIMIT) throw new Error(`El banco admite hasta ${BANK_ROW_LIMIT} registros en total.`);
  } catch (error) {
    errors.push(error instanceof Error ? error.message : 'Formato inválido.');
  }
  return { bank, errors };
}
