import type { Kpi } from '../lib/analytics';
import { formatNumber } from '../lib/analytics';

export function KpiCard({ kpi }: { kpi: Kpi }) {
  const display =
    kpi.format === 'percent'
      ? `${(kpi.value * 100).toFixed(2).replace('.', ',')}%`
      : formatNumber(kpi.value);

  return (
    <article className="kpi-card">
      <span className="kpi-label">{kpi.label}</span>
      <strong className="kpi-value">{display}</strong>
      {kpi.deltaPct === null ? (
        <span className="kpi-delta neutral">sem período anterior</span>
      ) : (
        <span className={`kpi-delta ${kpi.deltaPct >= 0 ? 'up' : 'down'}`}>
          {kpi.deltaPct >= 0 ? '▲' : '▼'} {Math.abs(kpi.deltaPct).toFixed(1).replace('.', ',')}%
          <span className="kpi-delta-note"> vs período anterior</span>
        </span>
      )}
    </article>
  );
}
