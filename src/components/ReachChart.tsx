import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { NETWORK_COLORS, NETWORK_LABELS, type Network } from '../data/metrics';
import { formatFull, formatNumber, type NetworkFilter, type TimePoint } from '../lib/analytics';

interface Props {
  data: TimePoint[];
  filter: NetworkFilter;
}

export function ReachChart({ data, filter }: Props) {
  const networks: Network[] =
    filter === 'all' ? ['instagram', 'tiktok', 'youtube'] : [filter];

  return (
    <ResponsiveContainer width="100%" height={320}>
      <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="label" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
        <YAxis
          tick={{ fontSize: 12 }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v: number) => formatNumber(v)}
          width={56}
        />
        <Tooltip
          formatter={(value, name) => [formatFull(Number(value)), name]}
          labelFormatter={(label) => `Período: ${label}`}
        />
        <Legend />
        {networks.map((network) => (
          <Area
            key={network}
            type="monotone"
            dataKey={network}
            name={NETWORK_LABELS[network]}
            stroke={NETWORK_COLORS[network]}
            fill={NETWORK_COLORS[network]}
            fillOpacity={filter === 'all' ? 0.18 : 0.28}
            strokeWidth={2}
            stackId={filter === 'all' ? 'reach' : undefined}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}
