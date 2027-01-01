import {
  CONTENTS,
  DAILY_METRICS,
  NETWORK_LABELS,
  type ContentItem,
  type DailyMetric,
  type Network,
} from '../data/metrics';

export type Period = 30 | 90 | 365;
export type NetworkFilter = Network | 'all';

export interface Totals {
  reach: number;
  impressions: number;
  engagement: number;
  clicks: number;
  newFollowers: number;
  followers: number;
  engagementRate: number; // engajamento / alcance
}

export interface Kpi {
  key: keyof Totals;
  label: string;
  value: number;
  deltaPct: number | null; // variação vs período anterior de mesmo tamanho
  format: 'number' | 'percent';
}

const ALL_NETWORKS: Network[] = ['instagram', 'tiktok', 'youtube'];

function networksOf(filter: NetworkFilter): Network[] {
  return filter === 'all' ? ALL_NETWORKS : [filter];
}

/** Últimas `days` datas da série, deslocadas `offset` dias para trás. */
function windowRows(filter: NetworkFilter, days: number, offset = 0): DailyMetric[] {
  const dates = [...new Set(DAILY_METRICS.map((r) => r.date))].sort();
  const end = dates.length - offset;
  const selected = new Set(dates.slice(Math.max(0, end - days), end));
  const nets = new Set(networksOf(filter));
  return DAILY_METRICS.filter((r) => selected.has(r.date) && nets.has(r.network));
}

export function totals(rows: DailyMetric[]): Totals {
  const sum = (pick: (r: DailyMetric) => number) => rows.reduce((acc, r) => acc + pick(r), 0);
  const reach = sum((r) => r.reach);
  const engagement = sum((r) => r.engagement);

  // Seguidores é estoque, não fluxo: vale o último dia de cada rede.
  const lastByNetwork = new Map<Network, DailyMetric>();
  rows.forEach((r) => {
    const current = lastByNetwork.get(r.network);
    if (!current || r.date > current.date) lastByNetwork.set(r.network, r);
  });

  return {
    reach,
    impressions: sum((r) => r.impressions),
    engagement,
    clicks: sum((r) => r.clicks),
    newFollowers: sum((r) => r.newFollowers),
    followers: [...lastByNetwork.values()].reduce((acc, r) => acc + r.followers, 0),
    engagementRate: reach > 0 ? engagement / reach : 0,
  };
}

function delta(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

export function kpis(filter: NetworkFilter, period: Period): Kpi[] {
  const current = totals(windowRows(filter, period));
  // Para 365 dias não há ano anterior na série: sem comparação.
  const previous = period === 365 ? null : totals(windowRows(filter, period, period));

  const defs: Array<{ key: keyof Totals; label: string; format: Kpi['format'] }> = [
    { key: 'reach', label: 'Alcance', format: 'number' },
    { key: 'impressions', label: 'Impressões', format: 'number' },
    { key: 'engagement', label: 'Engajamento', format: 'number' },
    { key: 'engagementRate', label: 'Taxa de engajamento', format: 'percent' },
    { key: 'followers', label: 'Seguidores', format: 'number' },
    { key: 'clicks', label: 'Cliques no link', format: 'number' },
  ];

  return defs.map((d) => ({
    ...d,
    value: current[d.key],
    deltaPct: previous ? delta(current[d.key], previous[d.key]) : null,
  }));
}

export interface TimePoint {
  date: string;
  label: string;
  instagram: number;
  tiktok: number;
  youtube: number;
  total: number;
}

/** Série temporal de alcance, agregada por dia (30d), semana (90d) ou mês (365d). */
export function reachSeries(filter: NetworkFilter, period: Period): TimePoint[] {
  const rows = windowRows(filter, period);
  const bucketOf = (date: string) => {
    if (period === 30) return date;
    if (period === 365) return date.slice(0, 7); // yyyy-mm
    const d = new Date(`${date}T00:00:00Z`);
    const monday = new Date(d);
    monday.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    return monday.toISOString().slice(0, 10);
  };

  const buckets = new Map<string, TimePoint>();
  rows.forEach((r) => {
    const key = bucketOf(r.date);
    const point =
      buckets.get(key) ??
      ({ date: key, label: formatBucket(key, period), instagram: 0, tiktok: 0, youtube: 0, total: 0 } as TimePoint);
    point[r.network] += r.reach;
    point.total += r.reach;
    buckets.set(key, point);
  });

  return [...buckets.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function formatBucket(key: string, period: Period): string {
  if (period === 365) {
    const [year, month] = key.split('-');
    const names = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    return `${names[Number(month) - 1]}/${year.slice(2)}`;
  }
  const [, month, day] = key.split('-');
  return `${day}/${month}`;
}

export interface NetworkShare {
  network: Network;
  label: string;
  reach: number;
  engagement: number;
  engagementRate: number;
  followers: number;
  sharePct: number;
}

export function networkComparison(period: Period): NetworkShare[] {
  const perNetwork = ALL_NETWORKS.map((network) => ({
    network,
    totals: totals(windowRows(network, period)),
  }));
  const totalReach = perNetwork.reduce((acc, n) => acc + n.totals.reach, 0);

  return perNetwork.map(({ network, totals: t }) => ({
    network,
    label: NETWORK_LABELS[network],
    reach: t.reach,
    engagement: t.engagement,
    engagementRate: t.engagementRate,
    followers: t.followers,
    sharePct: totalReach > 0 ? (t.reach / totalReach) * 100 : 0,
  }));
}

export function topContents(filter: NetworkFilter, period: Period, limit = 5): ContentItem[] {
  const dates = [...new Set(DAILY_METRICS.map((r) => r.date))].sort();
  const cutoff = dates[Math.max(0, dates.length - period)];
  const nets = new Set(networksOf(filter));
  return CONTENTS.filter((c) => nets.has(c.network) && c.publishedAt >= cutoff).slice(0, limit);
}

export interface Insight {
  title: string;
  text: string;
}

/** Insights calculados dos dados do período — nada de texto fixo disfarçado. */
export function insights(filter: NetworkFilter, period: Period): Insight[] {
  const result: Insight[] = [];
  const comparison = networkComparison(period);
  const current = totals(windowRows(filter, period));

  const bestRate = [...comparison].sort((a, b) => b.engagementRate - a.engagementRate)[0];
  const biggestReach = [...comparison].sort((a, b) => b.reach - a.reach)[0];

  result.push({
    title: `${bestRate.label} engaja mais por alcance`,
    text: `Taxa de engajamento de ${(bestRate.engagementRate * 100).toFixed(1).replace('.', ',')}% no período, a maior entre as três redes. Conteúdo pensado para essa rede tende a render mais interação por pessoa alcançada.`,
  });

  result.push({
    title: `${biggestReach.label} concentra o alcance`,
    text: `${biggestReach.sharePct.toFixed(0)}% de todo o alcance do período veio do ${biggestReach.label}. É a rede de descoberta da marca; as outras convertem melhor em clique e seguidor fiel.`,
  });

  // Melhor dia da semana em alcance médio.
  const rows = windowRows(filter, period);
  const byWeekday = new Map<number, { sum: number; count: number }>();
  rows.forEach((r) => {
    const wd = new Date(`${r.date}T00:00:00Z`).getUTCDay();
    const entry = byWeekday.get(wd) ?? { sum: 0, count: 0 };
    entry.sum += r.reach;
    entry.count += 1;
    byWeekday.set(wd, entry);
  });
  const weekdayNames = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const bestDay = [...byWeekday.entries()].sort((a, b) => b[1].sum / b[1].count - a[1].sum / a[1].count)[0];
  result.push({
    title: `${capitalize(weekdayNames[bestDay[0]])} é o melhor dia para publicar`,
    text: `O alcance médio de ${weekdayNames[bestDay[0]]} foi o maior da semana no período analisado. Vale concentrar os lançamentos e conteúdos principais nesse dia.`,
  });

  if (period !== 365) {
    const previous = totals(windowRows(filter, period, period));
    const growth = delta(current.reach, previous.reach);
    if (growth !== null) {
      result.push({
        title: growth >= 0 ? 'Alcance em crescimento' : 'Alcance em queda',
        text: `O alcance ${growth >= 0 ? 'cresceu' : 'caiu'} ${Math.abs(growth).toFixed(1).replace('.', ',')}% em relação ao período anterior de ${period} dias, com ${formatNumber(current.newFollowers)} novos seguidores no recorte selecionado.`,
      });
    }
  } else {
    result.push({
      title: 'Base de seguidores no ano',
      text: `A marca somou ${formatNumber(current.newFollowers)} novos seguidores nos últimos 12 meses e fechou o período com ${formatNumber(current.followers)} seguidores nas redes selecionadas.`,
    });
  }

  return result;
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('pt-BR', { notation: value >= 100_000 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(value);
}

export function formatFull(value: number): string {
  return new Intl.NumberFormat('pt-BR').format(Math.round(value));
}
