import { TOPICS } from '../content/topics';
import { WORDS, wordAnswers } from '../content/words';
import { curatedFor, textsFor, TOPIC_IDS } from '../domain/bank';
import { catalogWords } from '../domain/catalog';
import { BANK_FILE_LIMIT, BANK_ROW_LIMIT, BANK_SECTIONS, bankKey, entryKey, type PersonalBank, type PersonalEntry } from '../domain/personal-bank';

export interface BankChange {
  section: typeof BANK_SECTIONS[number];
  id: string;
  status: 'new' | 'updated' | 'duplicate';
  title: string;
  detail?: string;
}

let official: ReturnType<typeof officialIndex> | undefined;
function officialIndex() {
  return {
    words: new Set(WORDS.flatMap((word) => wordAnswers(word, true).map((es) => entryKey(word.en, es)))),
    exercises: new Set([...TOPIC_IDS.flatMap((topic) => curatedFor(topic)), ...textsFor()]
      .flatMap((exercise) => exercise.es.map((es) => entryKey(exercise.en[0], es)))),
  };
}

const entryKeys = (entry: PersonalEntry) => entry.es.map((es) => entryKey(entry.en[0], es));

/** Calcula todo el lote antes de persistir. Los IDs existentes mantienen sus vínculos con el progreso. */
export function mergeBank(current: PersonalBank, incoming: PersonalBank) {
  const bank: PersonalBank = { ...current, topics: [...current.topics], words: [...current.words], sentences: [...current.sentences], texts: [...current.texts] };
  const changes: BankChange[] = [];
  const errors: string[] = [];
  const sectionsById = new Map(BANK_SECTIONS.flatMap((section) => bank[section].map(({ id }) => [id, section] as const)));
  const topicIds = new Set([...TOPICS, ...current.topics].map(({ id }) => id));
  const topicTitles = new Map([...TOPICS, ...current.topics].map(({ id, title }) => [bankKey(title), id]));
  const topicAliases = new Map<string, string>();

  for (const topic of incoming.topics) {
    const oldSection = sectionsById.get(topic.id);
    const index = bank.topics.findIndex(({ id }) => id === topic.id);
    const old = bank.topics[index];
    const similar = topicTitles.get(bankKey(topic.title));
    if ((oldSection && oldSection !== 'topics') || (old && similar && similar !== topic.id)) {
      errors.push(`El tema «${topic.title}» entra en conflicto con un ID o título existente.`);
      continue;
    }
    if (!old && similar) {
      topicAliases.set(topic.id, similar);
      changes.push({ section: 'topics', id: topic.id, title: topic.title, status: 'duplicate', detail: `Se usa el tema existente (${similar}).` });
      continue;
    }
    const status = !old ? 'new' : JSON.stringify(old) === JSON.stringify(topic) ? 'duplicate' : 'updated';
    if (old) {
      if (topicTitles.get(bankKey(old.title)) === old.id) topicTitles.delete(bankKey(old.title));
      bank.topics[index] = topic;
    } else bank.topics.push(topic);
    topicTitles.set(bankKey(topic.title), topic.id);
    topicIds.add(topic.id);
    sectionsById.set(topic.id, 'topics');
    changes.push({ section: 'topics', id: topic.id, title: topic.title, status });
  }

  const keysFor = (entries: PersonalEntry[]) => new Map(entries.flatMap((entry) => entryKeys(entry).map((key) => [key, entry.id] as const)));
  // No desplazar el progreso de una expresión que ya se practica como palabra
  // si otro lote la vuelve a presentar con un ID de vocabulario distinto.
  const updates = new Map(incoming.sentences.map((entry) => [entry.id, entry]));
  const existingSentences = current.sentences.map((entry) => updates.get(entry.id) ?? entry);
  const vocabulary = catalogWords({ ...current, sentences: existingSentences });
  const wordKeys = keysFor(vocabulary.flatMap((word) => word.personal ? [word.personal] : []));
  const exerciseKeys = keysFor([...bank.sentences, ...bank.texts]);
  const source = official ??= officialIndex();
  for (const section of ['words', 'sentences', 'texts'] as const) {
    const known = section === 'words' ? wordKeys : exerciseKeys;
    const builtIn = section === 'words' ? source.words : source.exercises;
    for (const row of incoming[section]) {
      const entry = { ...row, topicId: topicAliases.get(row.topicId) ?? row.topicId };
      const { id, topicId } = entry;
      const title = entry.en[0];
      const oldSection = sectionsById.get(id);
      const index = bank[section].findIndex((item) => item.id === id);
      const old = bank[section][index];
      if (!topicIds.has(topicId)) {
        errors.push(`«${title.slice(0, 90)}» usa un tema que no existe (${topicId}).`);
        continue;
      }
      if ((oldSection && oldSection !== section) || (old && old.topicId !== topicId)) {
        errors.push(`«${id}» ya pertenece a otro tipo de ficha o tema. Usá el ID de la ficha que quieras actualizar.`);
        continue;
      }
      const keys = entryKeys(entry);
      if (old && JSON.stringify(old) === JSON.stringify(entry)) {
        changes.push({ section, id, title, status: 'duplicate' });
        continue;
      }
      const same = keys.some((key) => known.has(key) && known.get(key) !== id);
      const inCourse = keys.some((key) => builtIn.has(key));
      if (same || inCourse) {
        if (old) errors.push(`La actualización de «${id}» coincide con otro material existente.`);
        else changes.push({ section, id, title, status: 'duplicate', detail: inCourse ? 'Ya está en el curso de Pulí.' : 'Ya está en tu banco.' });
        continue;
      }
      const status = old ? 'updated' : 'new';
      if (old) {
        for (const key of entryKeys(old)) if (known.get(key) === id) known.delete(key);
        bank[section][index] = entry;
      } else bank[section].push(entry);
      for (const key of keys) known.set(key, id);
      sectionsById.set(id, section);
      changes.push({ section, id, title, status });
    }
  }

  if (BANK_SECTIONS.reduce((total, section) => total + bank[section].length, 0) > BANK_ROW_LIMIT) {
    errors.push(`El banco admite hasta ${BANK_ROW_LIMIT} registros en total.`);
  }
  if (new TextEncoder().encode(JSON.stringify(bank)).length > BANK_FILE_LIMIT) {
    errors.push('El banco completo supera el tamaño de 1,5 MB. No se guardó ningún cambio.');
  }
  return { bank: errors.length ? current : bank, changes, errors };
}
