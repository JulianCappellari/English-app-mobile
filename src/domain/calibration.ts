// ¿Se cumple lo que el algoritmo predice? Puntaje de Brier (0 es perfecto) y tabla por franjas.
export interface Predicted { predicted?: number; outcome: string; channel: string }

export function calibration(attempts: readonly Predicted[]) {
  const scored = attempts.filter((a): a is Predicted & { predicted: number } => a.predicted !== undefined && a.outcome !== 'unscored');
  const hit = (a: Predicted) => a.outcome === 'right' ? 1 : 0;
  const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / (values.length || 1);
  const bins = [0, 0.2, 0.4, 0.6, 0.8].flatMap((from) => {
    const inside = scored.filter((a) => a.predicted >= from && (a.predicted < from + 0.2 || from === 0.8));
    return inside.length ? [{ from, n: inside.length, expected: mean(inside.map((a) => a.predicted)), real: mean(inside.map(hit)) }] : [];
  });
  return { n: scored.length, brier: scored.length ? mean(scored.map((a) => (a.predicted - hit(a)) ** 2)) : undefined, bins };
}
