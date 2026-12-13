/** Tú, vos y usted dicen lo mismo: se aceptan cuando la consigna modelo usa el voseo. */
import { conjugate } from './morph-es';
import { ACTIVITIES } from './lexicon';

const EXTRA = ['tomar', 'seguir', 'doblar', 'cruzar', 'venir', 'abrir', 'cerrar', 'pagar', 'traer', 'llevar', 'esperar', 'pasar', 'mirar', 'escuchar', 'comer', 'beber', 'leer', 'escribir', 'poner', 'salir', 'tener', 'hacer', 'decir', 'ir', 'buscar', 'usar', 'guardar', 'girar', 'caminar', 'manejar', 'levantar', 'apagar', 'prender', 'ayudar', 'preguntar', 'contestar', 'firmar', 'completar', 'dar', 'prestar', 'probar', 'elegir', 'pensar', 'mandar', 'llamar', 'volver', 'dormir', 'jugar', 'pedir', 'querer', 'poder', 'saber', 'conocer', 'trabajar', 'vivir', 'estudiar', 'sentir', 'empezar', 'ver'];

/** Formas que el conjugador mínimo no resuelve (cambios de raíz). */
const STEM: Record<string, { tu: string; ud: string }> = {
  seguir: { tu: 'sigue', ud: 'siga' }, cerrar: { tu: 'cierra', ud: 'cierre' }, pensar: { tu: 'piensa', ud: 'piense' },
  elegir: { tu: 'elige', ud: 'elija' }, empezar: { tu: 'empieza', ud: 'empiece' }, sentir: { tu: 'siente', ud: 'sienta' },
};
/** Imperativos irregulares: [tú, vos, usted]. */
const IMPERATIVE: Record<string, [string, string, string]> = {
  venir: ['ven', 'vení', 'venga'], poner: ['pon', 'poné', 'ponga'], salir: ['sal', 'salí', 'salga'], tener: ['ten', 'tené', 'tenga'],
  hacer: ['haz', 'hacé', 'haga'], decir: ['di', 'decí', 'diga'], ir: ['ve', 'andá', 'vaya'], ser: ['sé', 'sé', 'sea'],
  traer: ['trae', 'traé', 'traiga'], dar: ['da', 'dá', 'dé'], ver: ['ve', 'mirá', 'vea'],
  buscar: ['busca', 'buscá', 'busque'], sacar: ['saca', 'sacá', 'saque'], pagar: ['paga', 'pagá', 'pague'],
  apagar: ['apaga', 'apagá', 'apague'], llegar: ['llega', 'llegá', 'llegue'], volver: ['vuelve', 'volvé', 'vuelva'],
};

function imperative(verb: string): [string, string, string] {
  if (IMPERATIVE[verb]) return IMPERATIVE[verb];
  const tu = STEM[verb]?.tu ?? conjugate(verb, 'pres', 2);
  const vos = verb.slice(0, -2) + (verb.endsWith('ar') ? 'á' : verb.endsWith('er') ? 'é' : 'í');
  const stem = STEM[verb]?.ud ?? conjugate(verb, 'pres', 0).replace(/o$/, verb.endsWith('ar') ? 'e' : 'a');
  return [tu, vos, stem];
}

let table: Map<string, Set<string>> | undefined;

function build() {
  const map = new Map<string, Set<string>>();
  const add = (vos: string, ...others: string[]) => {
    const set = map.get(vos) ?? new Set<string>();
    for (const other of others) if (other !== vos) set.add(other);
    map.set(vos, set);
  };
  for (const verb of new Set([...EXTRA, ...ACTIVITIES.map((activity) => activity.esVerb)])) {
    if (!/(?:ar|er|ir|ír)$/.test(verb) || verb.length < 2) continue;
    const vosPresent = conjugate(verb, 'pres', 1);
    add(vosPresent, STEM[verb]?.tu ? STEM[verb].tu + 's' : conjugate(verb, 'pres', 1, true), STEM[verb]?.tu ?? conjugate(verb, 'pres', 2));
    const [tu, vos, ud] = imperative(verb);
    add(vos, tu, ud);
  }
  return map;
}

/** `expected` es una forma de vos y `got` la de tú o usted del mismo verbo. */
export const voseoEquivalent = (got: string, expected: string): boolean => !!(table ??= build()).get(expected)?.has(got);
