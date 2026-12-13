import { BRANCHES, type Branch } from '../content/situation-branches';
import { correct, type Correction } from './correct';

const RANK: Record<Correction['verdict'], number> = { perfect: 3, good: 2, close: 1, wrong: 0 };

/** Qué quisiste decir: la respuesta que mejor coincide, si alguna otra coincide claramente mejor que la principal. */
export function chooseBranch(answer: string, main: string[]): { correction: Correction; branch?: Branch } {
  let best: { correction: Correction; branch?: Branch } = { correction: correct(answer, main, 'en') };
  for (const branch of BRANCHES[main[0]] ?? []) {
    const correction = correct(answer, branch.en, 'en');
    const better = RANK[correction.verdict] - RANK[best.correction.verdict] || correction.score - best.correction.score;
    if (correction.verdict !== 'wrong' && better > 0) best = { correction, branch };
  }
  return best;
}
