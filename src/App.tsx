import { useMemo, useState } from 'react';
import { BRAND, NETWORK_LABELS, type Network } from './data/metrics';
import {
  insights,
  kpis,
  networkComparison,
  reachSeries,
  topContents,
  type NetworkFilter,
  type Period,
} from './lib/analytics';
import { KpiCard } from './components/KpiCard';
import { ReachChart } from './components/ReachChart';
import { NetworkComparison } from './components/NetworkComparison';
import { TopContents } from './components/TopContents';

const PERIODS: Array<{ value: Period; label: string }> = [
  { value: 30, label: '30 dias' },
  { value: 90, label: '90 dias' },
  { value: 365, label: '12 meses' },
];

const FILTERS: Array<{ value: NetworkFilter; label: string }> = [
  { value: 'all', label: 'Todas as redes' },
  ...(Object.keys(NETWORK_LABELS) as Network[]).map((n) => ({
    value: n as NetworkFilter,
    label: NETWORK_LABELS[n],
  })),
];

export default function App() {
  const [period, setPeriod] = useState<Period>(90);
  const [filter, setFilter] = useState<NetworkFilter>('all');

  const kpiList = useMemo(() => kpis(filter, period), [filter, period]);
  const series = useMemo(() => reachSeries(filter, period), [filter, period]);
  const comparison = useMemo(() => networkComparison(period), [period]);
  const contents = useMemo(() => topContents(filter, period), [filter, period]);
  const insightList = useMemo(() => insights(filter, period), [filter, period]);

  const granularity = period === 30 ? 'por dia' : period === 90 ? 'por semana' : 'por mês';

  return (
    <div className="page">
      <header className="hero">
        <div>
          <p className="eyebrow">Pulso Social · dashboard de métricas</p>
          <h1>{BRAND.name}</h1>
          <p className="subtitle">
            {BRAND.handle} · {BRAND.segment}
          </p>
        </div>
        <span className="badge">Dados simulados</span>
      </header>

      <section className="controls" aria-label="Filtros do dashboard">
        <div className="control-group" role="group" aria-label="Período">
          {PERIODS.map((p) => (
            <button
              key={p.value}
              type="button"
              className={period === p.value ? 'chip active' : 'chip'}
              onClick={() => setPeriod(p.value)}
              aria-pressed={period === p.value}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="control-group" role="group" aria-label="Rede social">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              className={filter === f.value ? 'chip active' : 'chip'}
              onClick={() => setFilter(f.value)}
              aria-pressed={filter === f.value}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      <section className="kpi-grid" aria-label="Indicadores principais">
        {kpiList.map((kpi) => (
          <KpiCard key={kpi.key} kpi={kpi} />
        ))}
      </section>

      <main className="layout">
        <section className="card chart-card">
          <h2>Evolução do alcance</h2>
          <p className="card-note">
            Alcance {granularity}
            {filter === 'all' ? ', empilhado por rede' : ` no ${NETWORK_LABELS[filter]}`}.
          </p>
          <ReachChart data={series} filter={filter} />
        </section>

        <section className="card">
          <h2>Comparação entre redes</h2>
          <p className="card-note">Participação e eficiência de cada rede no período.</p>
          <NetworkComparison data={comparison} />
        </section>

        <section className="card">
          <h2>Conteúdos que mais engajaram</h2>
          <p className="card-note">Ranking por engajamento no recorte selecionado.</p>
          <TopContents items={contents} />
        </section>

        <section className="card">
          <h2>Insights do período</h2>
          <p className="card-note">Leituras calculadas automaticamente a partir dos dados.</p>
          <ul className="insight-list">
            {insightList.map((insight) => (
              <li key={insight.title}>
                <strong>{insight.title}</strong>
                <p>{insight.text}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="footer">
        <p>
          Projeto de portfólio com marca e dados fictícios, gerados com seed fixa para
          demonstração. Nenhum dado real de empresa ou cliente é usado aqui.
        </p>
      </footer>
    </div>
  );
}
