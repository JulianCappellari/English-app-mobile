// Nivel aproximado (MCER) de cada tema. Es una propuesta para revisar, no una clasificación oficial.
export type Cefr = 'A1' | 'A2' | 'B1' | 'B2';
export const CEFR: Cefr[] = ['A1', 'A2', 'B1', 'B2'];

const BY_LEVEL: Record<Cefr, string> = {
  A1: 'u1 v-plurals v-jobs v-habits v-possessive v-timeprep v-rooms v-furniture v-food v-animals v-school v-add v-feelings v-likes',
  A2: 'u2 u5 u6 u7 v-modifiers v-placeprep v-where v-weather v-leisure v-past v-travel v-directions v-house v-shop v-city v-study v-cause v-result v-time v-life',
  B1: 'u3 u4 u8 g9a g9b g9c g10a g11a g11b g11c v-contrast v-story v-purpose v-opinion v-pairs1 v-pairs2 v-phrasal',
  B2: 'g10b g10c g12a g12b g12c',
};
export const TOPIC_LEVELS: Record<string, Cefr> = Object.fromEntries(
  CEFR.flatMap((level) => BY_LEVEL[level].split(' ').map((id) => [id, level] as const)));
/** Las situaciones de conversación y los temas propios se practican en cualquier momento. */
export const topicLevel = (id: string): Cefr => TOPIC_LEVELS[id] ?? 'A2';
