import { NETWORK_COLORS } from '../data/metrics';
import { formatNumber, type NetworkShare } from '../lib/analytics';

export function NetworkComparison({ data }: { data: NetworkShare[] }) {
  return (
    <div className="network-list">
      {data.map((n) => (
        <article key={n.network} className="network-row">
          <header>
            <span className="network-dot" style={{ background: NETWORK_COLORS[n.network] }} />
            <strong>{n.label}</strong>
            <span className="network-share">{n.sharePct.toFixed(1).replace('.', ',')}% do alcance</span>
          </header>
          <div className="share-bar" role="img" aria-label={`${n.label}: ${n.sharePct.toFixed(0)}% do alcance`}>
            <div
              className="share-fill"
              style={{ width: `${n.sharePct}%`, background: NETWORK_COLORS[n.network] }}
            />
          </div>
          <dl className="network-stats">
            <div>
              <dt>Alcance</dt>
              <dd>{formatNumber(n.reach)}</dd>
            </div>
            <div>
              <dt>Engajamento</dt>
              <dd>{formatNumber(n.engagement)}</dd>
            </div>
            <div>
              <dt>Taxa</dt>
              <dd>{(n.engagementRate * 100).toFixed(1).replace('.', ',')}%</dd>
            </div>
            <div>
              <dt>Seguidores</dt>
              <dd>{formatNumber(n.followers)}</dd>
            </div>
          </dl>
        </article>
      ))}
    </div>
  );
}
