import { NETWORK_COLORS, NETWORK_LABELS, type ContentItem } from '../data/metrics';
import { formatNumber } from '../lib/analytics';

function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

export function TopContents({ items }: { items: ContentItem[] }) {
  if (items.length === 0) {
    return <p className="empty">Nenhum conteúdo no período selecionado.</p>;
  }

  return (
    <ol className="content-list">
      {items.map((item, index) => (
        <li key={item.id} className="content-item">
          <span className="content-rank">{index + 1}</span>
          <div className="content-main">
            <strong>{item.title}</strong>
            <span className="content-meta">
              <span className="network-dot" style={{ background: NETWORK_COLORS[item.network] }} />
              {NETWORK_LABELS[item.network]} · {item.format} · {formatDate(item.publishedAt)}
            </span>
          </div>
          <dl className="content-stats">
            <div>
              <dt>Alcance</dt>
              <dd>{formatNumber(item.reach)}</dd>
            </div>
            <div>
              <dt>Engaj.</dt>
              <dd>{formatNumber(item.engagement)}</dd>
            </div>
            <div>
              <dt>Cliques</dt>
              <dd>{formatNumber(item.clicks)}</dd>
            </div>
          </dl>
        </li>
      ))}
    </ol>
  );
}
