/** Conjugador mínimo rioplatense. Personas: 0 yo · 1 vos/tú · 2 él · 3 nosotros · 4 ellos. */
export type Person = 0 | 1 | 2 | 3 | 4;
export type Tense = 'pres' | 'pret' | 'impf' | 'fut' | 'cond' | 'subj';

type Five = [string, string, string, string, string];
interface Irregular {
  pres?: Five; vos?: string; pret?: Five; impf?: Five; fut?: string; ger?: string; part?: string;
}

const IRR: Record<string, Irregular> = {
  ser: { pres: ['soy', 'eres', 'es', 'somos', 'son'], vos: 'sos', pret: ['fui', 'fuiste', 'fue', 'fuimos', 'fueron'], impf: ['era', 'eras', 'era', 'éramos', 'eran'] },
  estar: { pres: ['estoy', 'estás', 'está', 'estamos', 'están'], vos: 'estás', pret: ['estuve', 'estuviste', 'estuvo', 'estuvimos', 'estuvieron'] },
  ir: { pres: ['voy', 'vas', 'va', 'vamos', 'van'], vos: 'vas', pret: ['fui', 'fuiste', 'fue', 'fuimos', 'fueron'], impf: ['iba', 'ibas', 'iba', 'íbamos', 'iban'], ger: 'yendo' },
  haber: { pres: ['he', 'has', 'ha', 'hemos', 'han'], vos: 'has', pret: ['hube', 'hubiste', 'hubo', 'hubimos', 'hubieron'], fut: 'habr' },
  tener: { pres: ['tengo', 'tienes', 'tiene', 'tenemos', 'tienen'], pret: ['tuve', 'tuviste', 'tuvo', 'tuvimos', 'tuvieron'], fut: 'tendr' },
  hacer: { pres: ['hago', 'haces', 'hace', 'hacemos', 'hacen'], pret: ['hice', 'hiciste', 'hizo', 'hicimos', 'hicieron'], fut: 'har', part: 'hecho' },
  poner: { pres: ['pongo', 'pones', 'pone', 'ponemos', 'ponen'], pret: ['puse', 'pusiste', 'puso', 'pusimos', 'pusieron'], fut: 'pondr', part: 'puesto' },
  salir: { pres: ['salgo', 'sales', 'sale', 'salimos', 'salen'], fut: 'saldr' },
  venir: { pres: ['vengo', 'vienes', 'viene', 'venimos', 'vienen'], vos: 'venís', pret: ['vine', 'viniste', 'vino', 'vinimos', 'vinieron'], fut: 'vendr', ger: 'viniendo' },
  decir: { pres: ['digo', 'dices', 'dice', 'decimos', 'dicen'], vos: 'decís', pret: ['dije', 'dijiste', 'dijo', 'dijimos', 'dijeron'], fut: 'dir', ger: 'diciendo', part: 'dicho' },
  poder: { pres: ['puedo', 'puedes', 'puede', 'podemos', 'pueden'], pret: ['pude', 'pudiste', 'pudo', 'pudimos', 'pudieron'], fut: 'podr' },
  querer: { pres: ['quiero', 'quieres', 'quiere', 'queremos', 'quieren'], pret: ['quise', 'quisiste', 'quiso', 'quisimos', 'quisieron'], fut: 'querr' },
  saber: { pres: ['sé', 'sabes', 'sabe', 'sabemos', 'saben'], pret: ['supe', 'supiste', 'supo', 'supimos', 'supieron'], fut: 'sabr' },
  ver: { pres: ['veo', 'ves', 've', 'vemos', 'ven'], vos: 'ves', pret: ['vi', 'viste', 'vio', 'vimos', 'vieron'], impf: ['veía', 'veías', 'veía', 'veíamos', 'veían'], part: 'visto' },
  leer: { pret: ['leí', 'leíste', 'leyó', 'leímos', 'leyeron'], ger: 'leyendo', part: 'leído' },
  jugar: { pres: ['juego', 'juegas', 'juega', 'jugamos', 'juegan'] },
  almorzar: { pres: ['almuerzo', 'almuerzas', 'almuerza', 'almorzamos', 'almuerzan'] },
  acostar: { pres: ['acuesto', 'acuestas', 'acuesta', 'acostamos', 'acuestan'] },
  despertar: { pres: ['despierto', 'despiertas', 'despierta', 'despertamos', 'despiertan'] },
  dormir: { pres: ['duermo', 'duermes', 'duerme', 'dormimos', 'duermen'], pret: ['dormí', 'dormiste', 'durmió', 'dormimos', 'durmieron'], ger: 'durmiendo' },
  volver: { pres: ['vuelvo', 'vuelves', 'vuelve', 'volvemos', 'vuelven'], part: 'vuelto' },
  escribir: { part: 'escrito' },
  romper: { part: 'roto' },
  abrir: { part: 'abierto' },
  pedir: { pres: ['pido', 'pides', 'pide', 'pedimos', 'piden'], pret: ['pedí', 'pediste', 'pidió', 'pedimos', 'pidieron'], ger: 'pidiendo' },
  probar: { pres: ['pruebo', 'pruebas', 'prueba', 'probamos', 'prueban'] },
  regar: { pres: ['riego', 'riegas', 'riega', 'regamos', 'riegan'] },
  traer: { pres: ['traigo', 'traes', 'trae', 'traemos', 'traen'], pret: ['traje', 'trajiste', 'trajo', 'trajimos', 'trajeron'], ger: 'trayendo', part: 'traído' },
  dar: { pres: ['doy', 'das', 'da', 'damos', 'dan'], vos: 'das', pret: ['di', 'diste', 'dio', 'dimos', 'dieron'] },
  andar: { pret: ['anduve', 'anduviste', 'anduvo', 'anduvimos', 'anduvieron'] },
  soler: { pres: ['suelo', 'sueles', 'suele', 'solemos', 'suelen'] },
  conocer: { pres: ['conozco', 'conoces', 'conoce', 'conocemos', 'conocen'] },
  construir: { pres: ['construyo', 'construyes', 'construye', 'construimos', 'construyen'], pret: ['construí', 'construiste', 'construyó', 'construimos', 'construyeron'], ger: 'construyendo' },
};

const REGULAR = {
  ar: { pres: ['o', 'as', 'a', 'amos', 'an'], vos: 'ás', pret: ['é', 'aste', 'ó', 'amos', 'aron'], impf: ['aba', 'abas', 'aba', 'ábamos', 'aban'], ger: 'ando', part: 'ado' },
  er: { pres: ['o', 'es', 'e', 'emos', 'en'], vos: 'és', pret: ['í', 'iste', 'ió', 'imos', 'ieron'], impf: ['ía', 'ías', 'ía', 'íamos', 'ían'], ger: 'iendo', part: 'ido' },
  ir: { pres: ['o', 'es', 'e', 'imos', 'en'], vos: 'ís', pret: ['í', 'iste', 'ió', 'imos', 'ieron'], impf: ['ía', 'ías', 'ía', 'íamos', 'ían'], ger: 'iendo', part: 'ido' },
};

const ending = (inf: string) => (inf === 'ir' ? 'ir' : (inf.slice(-2).replace('ír', 'ir') as 'ar' | 'er' | 'ir'));

export function conjugate(inf: string, tense: Tense, p: Person, tu = false): string {
  const irr = IRR[inf] ?? {};
  const type = REGULAR[ending(inf)];
  const stem = inf.slice(0, -2);
  switch (tense) {
    case 'pres':
      if (p === 1 && !tu) return irr.vos ?? stem + type.vos;
      return irr.pres?.[p] ?? stem + type.pres[p];
    case 'pret': {
      if (irr.pret) return irr.pret[p];
      if (p === 0 && inf.endsWith('car')) return inf.slice(0, -3) + 'qué';
      if (p === 0 && inf.endsWith('gar')) return inf.slice(0, -3) + 'gué';
      if (p === 0 && inf.endsWith('zar')) return inf.slice(0, -3) + 'cé';
      return stem + type.pret[p];
    }
    case 'impf':
      return irr.impf?.[p] ?? stem + type.impf[p];
    case 'fut':
      return (irr.fut ?? inf) + ['é', 'ás', 'á', 'emos', 'án'][p];
    case 'cond':
      return (irr.fut ?? inf) + ['ía', 'ías', 'ía', 'íamos', 'ían'][p];
    case 'subj': {
      const base = conjugate(inf, 'pret', 4).slice(0, -3);
      if (p === 3) {
        const accented: Record<string, string> = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' };
        return base.slice(0, -1) + (accented[base.slice(-1)] ?? base.slice(-1)) + 'ramos';
      }
      return base + ['ra', 'ras', 'ra', '', 'ran'][p];
    }
  }
}

export const gerund = (inf: string) => IRR[inf]?.ger ?? inf.slice(0, -2) + REGULAR[ending(inf)].ger;
export const participio = (inf: string) => IRR[inf]?.part ?? inf.slice(0, -2) + REGULAR[ending(inf)].part;
export const REFLEXIVE = ['me', 'te', 'se', 'nos', 'se'] as const;
