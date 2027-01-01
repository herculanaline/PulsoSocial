import { describe, expect, it } from 'vitest';
import { DAILY_METRICS } from '../data/metrics';
import { insights, kpis, networkComparison, reachSeries, topContents } from './analytics';

describe('dados simulados', () => {
  it('tem 365 dias para cada uma das 3 redes', () => {
    expect(DAILY_METRICS).toHaveLength(365 * 3);
    expect(new Set(DAILY_METRICS.map((r) => r.date)).size).toBe(365);
  });

  it('é determinístico: seguidores só crescem', () => {
    const instagram = DAILY_METRICS.filter((r) => r.network === 'instagram');
    for (let i = 1; i < instagram.length; i++) {
      expect(instagram[i].followers).toBeGreaterThanOrEqual(instagram[i - 1].followers);
    }
  });
});

describe('kpis', () => {
  it('compara com o período anterior em 30 e 90 dias', () => {
    for (const period of [30, 90] as const) {
      const list = kpis('all', period);
      expect(list).toHaveLength(6);
      expect(list.every((k) => k.deltaPct !== null)).toBe(true);
    }
  });

  it('não inventa comparação para 12 meses', () => {
    expect(kpis('all', 365).every((k) => k.deltaPct === null)).toBe(true);
  });

  it('filtro por rede reduz o alcance total', () => {
    const all = kpis('all', 90).find((k) => k.key === 'reach')!.value;
    const insta = kpis('instagram', 90).find((k) => k.key === 'reach')!.value;
    expect(insta).toBeLessThan(all);
    expect(insta).toBeGreaterThan(0);
  });
});

describe('séries e comparações', () => {
  it('agrega a série por dia, semana e mês', () => {
    expect(reachSeries('all', 30)).toHaveLength(30);
    expect(reachSeries('all', 365)).toHaveLength(12);
    const weekly = reachSeries('all', 90);
    expect(weekly.length).toBeGreaterThanOrEqual(13);
    expect(weekly.length).toBeLessThanOrEqual(14);
  });

  it('participações das redes somam 100%', () => {
    const sum = networkComparison(90).reduce((acc, n) => acc + n.sharePct, 0);
    expect(sum).toBeCloseTo(100, 5);
  });

  it('ranking de conteúdos respeita filtro e limite', () => {
    const items = topContents('tiktok', 365, 5);
    expect(items.length).toBeLessThanOrEqual(5);
    expect(items.every((i) => i.network === 'tiktok')).toBe(true);
  });

  it('insights são gerados para qualquer recorte', () => {
    expect(insights('all', 90).length).toBeGreaterThanOrEqual(3);
    expect(insights('youtube', 365).length).toBeGreaterThanOrEqual(3);
  });
});
