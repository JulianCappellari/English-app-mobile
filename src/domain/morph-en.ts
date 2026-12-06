const IRREGULAR: Record<string, [string, string]> = {
  be: ['was', 'been'], become: ['became', 'become'], begin: ['began', 'begun'], bite: ['bit', 'bitten'],
  break: ['broke', 'broken'], bring: ['brought', 'brought'], build: ['built', 'built'], buy: ['bought', 'bought'],
  catch: ['caught', 'caught'], come: ['came', 'come'], cut: ['cut', 'cut'], do: ['did', 'done'], drink: ['drank', 'drunk'],
  drive: ['drove', 'driven'], eat: ['ate', 'eaten'], fall: ['fell', 'fallen'], feed: ['fed', 'fed'], find: ['found', 'found'],
  fly: ['flew', 'flown'], forget: ['forgot', 'forgotten'], get: ['got', 'got'], give: ['gave', 'given'],
  go: ['went', 'gone'], have: ['had', 'had'], hear: ['heard', 'heard'], know: ['knew', 'known'], lay: ['laid', 'laid'],
  leave: ['left', 'left'], lend: ['lent', 'lent'], lose: ['lost', 'lost'], make: ['made', 'made'], meet: ['met', 'met'],
  pay: ['paid', 'paid'], put: ['put', 'put'], read: ['read', 'read'], ride: ['rode', 'ridden'], ring: ['rang', 'rung'],
  run: ['ran', 'run'], say: ['said', 'said'], see: ['saw', 'seen'], sell: ['sold', 'sold'], send: ['sent', 'sent'],
  set: ['set', 'set'], sing: ['sang', 'sung'], sleep: ['slept', 'slept'], speak: ['spoke', 'spoken'],
  spend: ['spent', 'spent'], steal: ['stole', 'stolen'], sting: ['stung', 'stung'], sweep: ['swept', 'swept'],
  swim: ['swam', 'swum'], take: ['took', 'taken'], tell: ['told', 'told'], think: ['thought', 'thought'],
  throw: ['threw', 'thrown'], understand: ['understood', 'understood'], wake: ['woke', 'woken'], wear: ['wore', 'worn'],
  win: ['won', 'won'], write: ['wrote', 'written'], teach: ['taught', 'taught'], feel: ['felt', 'felt'],
};
const DOUBLE = new Set(['run', 'swim', 'sit', 'get', 'put', 'stop', 'plan', 'shop', 'jog', 'chat', 'cut', 'set', 'win', 'drop', 'begin', 'forget']);

export function thirdPerson(v: string): string {
  if (v === 'have') return 'has';
  if (v === 'be') return 'is';
  if (/(o|ch|sh|s|x)$/.test(v)) return v + 'es';
  if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ies';
  return v + 's';
}

function regularPast(v: string): string {
  if (v.endsWith('e')) return v + 'd';
  if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ied';
  if (DOUBLE.has(v)) return v + v.slice(-1) + 'ed';
  return v + 'ed';
}

export const past = (v: string) => IRREGULAR[v]?.[0] ?? regularPast(v);
export const participle = (v: string) => IRREGULAR[v]?.[1] ?? regularPast(v);

export function ing(v: string): string {
  if (v === 'be') return 'being';
  if (v.endsWith('ie')) return v.slice(0, -2) + 'ying';
  if (v.endsWith('e') && !v.endsWith('ee')) return v.slice(0, -1) + 'ing';
  if (DOUBLE.has(v)) return v + v.slice(-1) + 'ing';
  return v + 'ing';
}

export const IRREGULAR_VERBS = Object.keys(IRREGULAR);
