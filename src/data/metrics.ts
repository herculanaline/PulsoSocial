/**
 * Dados 100% simulados da marca fictícia "Café Aurora".
 *
 * A série é gerada com uma seed fixa (mulberry32), então todo mundo que
 * rodar o projeto vê exatamente os mesmos números — o que torna os
 * insights do dashboard reproduzíveis e testáveis.
 */

export type Network = 'instagram' | 'tiktok' | 'youtube';

export interface DailyMetric {
  date: string; // ISO yyyy-mm-dd
  network: Network;
  reach: number;
  impressions: number;
  engagement: number; // curtidas + comentários + compartilhamentos + salvamentos
  followers: number; // total acumulado no dia
  newFollowers: number;
  clicks: number; // cliques no link da bio / descrição
}

export interface ContentItem {
  id: string;
  network: Network;
  title: string;
  format: string;
  publishedAt: string;
  reach: number;
  engagement: number;
  clicks: number;
}

export const NETWORK_LABELS: Record<Network, string> = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  youtube: 'YouTube',
};

export const NETWORK_COLORS: Record<Network, string> = {
  instagram: '#d6336c',
  tiktok: '#0f766e',
  youtube: '#b91c1c',
};

export const BRAND = {
  name: 'Café Aurora',
  handle: '@cafeaurora.ficticio',
  segment: 'Cafeteria artesanal (marca fictícia)',
};

/** PRNG determinístico simples (mulberry32). */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface NetworkProfile {
  baseReach: number;
  monthlyGrowth: number;
  engagementRate: number;
  clickRate: number;
  startFollowers: number;
  followerConversion: number;
  weekendBoost: number;
  campaignMonths: number[]; // meses (0-11) com campanha e pico de alcance
}

const PROFILES: Record<Network, NetworkProfile> = {
  instagram: {
    baseReach: 8200,
    monthlyGrowth: 0.035,
    engagementRate: 0.052,
    clickRate: 0.011,
    startFollowers: 18400,
    followerConversion: 0.004,
    weekendBoost: 1.18,
    campaignMonths: [4, 10],
  },
  tiktok: {
    baseReach: 14500,
    monthlyGrowth: 0.06,
    engagementRate: 0.078,
    clickRate: 0.004,
    startFollowers: 9200,
    followerConversion: 0.006,
    weekendBoost: 1.32,
    campaignMonths: [6, 10],
  },
  youtube: {
    baseReach: 3900,
    monthlyGrowth: 0.028,
    engagementRate: 0.041,
    clickRate: 0.019,
    startFollowers: 6100,
    followerConversion: 0.003,
    weekendBoost: 0.92,
    campaignMonths: [2, 10],
  },
};

const DAYS = 365;
const END_DATE = new Date(Date.UTC(2026, 11, 31));

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function generateSeries(): DailyMetric[] {
  const random = mulberry32(20270101);
  const rows: DailyMetric[] = [];

  (Object.keys(PROFILES) as Network[]).forEach((network) => {
    const p = PROFILES[network];
    let followers = p.startFollowers;

    for (let i = DAYS - 1; i >= 0; i--) {
      const date = new Date(END_DATE);
      date.setUTCDate(date.getUTCDate() - i);
      const elapsedMonths = (DAYS - 1 - i) / 30.44;
      const month = date.getUTCMonth();
      const dayOfWeek = date.getUTCDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

      const trend = Math.pow(1 + p.monthlyGrowth, elapsedMonths);
      const seasonality = 1 + 0.12 * Math.sin((month / 12) * Math.PI * 2 - 1.1);
      const campaign = p.campaignMonths.includes(month) ? 1.45 : 1;
      const weekend = isWeekend ? p.weekendBoost : 1;
      const noise = 0.78 + random() * 0.5;
      // Picos virais ocasionais, mais frequentes no TikTok.
      const viral = random() > (network === 'tiktok' ? 0.965 : 0.985) ? 1.9 + random() : 1;

      const reach = Math.round(p.baseReach * trend * seasonality * campaign * weekend * noise * viral);
      const impressions = Math.round(reach * (1.25 + random() * 0.35));
      const engagement = Math.round(reach * p.engagementRate * (0.8 + random() * 0.45) * (viral > 1 ? 1.15 : 1));
      const clicks = Math.round(reach * p.clickRate * (0.7 + random() * 0.6));
      const newFollowers = Math.max(0, Math.round(reach * p.followerConversion * (0.6 + random() * 0.9)));
      followers += newFollowers;

      rows.push({
        date: isoDate(date),
        network,
        reach,
        impressions,
        engagement,
        followers,
        newFollowers,
        clicks,
      });
    }
  });

  return rows.sort((a, b) => a.date.localeCompare(b.date));
}

export const DAILY_METRICS: DailyMetric[] = generateSeries();

const CONTENT_TEMPLATES: Array<{ network: Network; format: string; title: string }> = [
  { network: 'instagram', format: 'Reels', title: 'Bastidores: torra do lote da semana em 30s' },
  { network: 'instagram', format: 'Carrossel', title: '5 jeitos de fazer café coado em casa' },
  { network: 'instagram', format: 'Reels', title: 'Latte art para iniciantes: o coração perfeito' },
  { network: 'instagram', format: 'Foto', title: 'Novo cardápio de inverno chegou' },
  { network: 'instagram', format: 'Stories', title: 'Enquete: qual drink volta ao cardápio?' },
  { network: 'tiktok', format: 'Vídeo curto', title: 'POV: o primeiro gole do espresso perfeito' },
  { network: 'tiktok', format: 'Vídeo curto', title: 'Testando moedores: vale o investimento?' },
  { network: 'tiktok', format: 'Vídeo curto', title: '3 erros que estragam seu café em casa' },
  { network: 'tiktok', format: 'Live', title: 'Live de degustação com a barista-chefe' },
  { network: 'youtube', format: 'Vídeo longo', title: 'Guia completo de métodos de preparo (12 min)' },
  { network: 'youtube', format: 'Shorts', title: 'Dica rápida: temperatura ideal da água' },
  { network: 'youtube', format: 'Vídeo longo', title: 'Visitamos uma fazenda de café especial' },
];

function generateContents(): ContentItem[] {
  const random = mulberry32(42);
  const items: ContentItem[] = [];

  CONTENT_TEMPLATES.forEach((tpl, idx) => {
    // Três publicações por template ao longo do ano, com desempenho variado.
    for (let k = 0; k < 3; k++) {
      const daysAgo = Math.floor(random() * 340) + 5;
      const date = new Date(END_DATE);
      date.setUTCDate(date.getUTCDate() - daysAgo);
      const profile = PROFILES[tpl.network];
      const reach = Math.round(profile.baseReach * (1.6 + random() * 4.2));
      items.push({
        id: `${tpl.network}-${idx}-${k}`,
        network: tpl.network,
        title: tpl.title,
        format: tpl.format,
        publishedAt: isoDate(date),
        reach,
        engagement: Math.round(reach * profile.engagementRate * (1.1 + random() * 0.9)),
        clicks: Math.round(reach * profile.clickRate * (0.8 + random() * 1.2)),
      });
    }
  });

  return items.sort((a, b) => b.engagement - a.engagement);
}

export const CONTENTS: ContentItem[] = generateContents();
