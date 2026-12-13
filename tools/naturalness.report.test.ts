// Informe para revisar a mano el contenido generado. No corre con «npm test» salvo que se pida:
//   PowerShell:  $env:NATURALNESS=1; npx vitest run tools
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { curatedFor, fromPattern, patternCount, textsFor, TOPIC_IDS } from '../src/domain/bank';
import { seeded } from '../src/domain/rng';

const COMMON = new Set('a an the i you he she it we they my your his her our their is are am was were be to of in on at and or but not do does did have has had will would can could this that there with for from'.split(' '));
const words = (text: string) => text.toLowerCase().match(/[a-z']+/g) ?? [];
const pairs = (text: string) => {
  const content = words(text).filter((word) => !COMMON.has(word));
  return content.slice(1).map((word, i) => content[i] + ' ' + word);
};

describe.runIf(process.env.NATURALNESS)('naturalidad del contenido generado', () => {
  it('escribe las frases con combinaciones que no aparecen en textos escritos a mano', () => {
    const curated = new Set(TOPIC_IDS.flatMap((topic) => [...curatedFor(topic), ...textsFor(topic)]).flatMap((e) => pairs(e.en[0])));
    const rng = seeded(1);
    const odd = TOPIC_IDS.flatMap((topic) => Array.from({ length: patternCount(topic) }, (_, i) => fromPattern(topic, i, rng))
      .flatMap((exercise) => {
        const unseen = pairs(exercise.en[0]).filter((pair) => !curated.has(pair));
        const subjects = words(exercise.en[0]).filter((word) => word === 'my').length;
        return unseen.length >= 3 || subjects >= 3 ? [`${exercise.patternId} | ${exercise.en[0]} | ${exercise.es[0]} | ${unseen.join(', ')}`] : [];
      }));
    writeFileSync('naturalidad.txt', odd.join('\n'));
    expect(odd.length).toBeGreaterThanOrEqual(0);
  });
});
