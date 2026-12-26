import { FREQUENCIES, PRICE_BANDS, TIME_SLOTS } from '@/lib/constants';
import type { CategoryId, DemandInsights, Distribution, Post } from '@/types';
import { delay, getState, requireSession } from './mock/store';

export interface InsightFilter {
  area_id?: string;
  category?: CategoryId;
  post_id?: string;
}

/**
 * 有料プラン向けの詳細分析。
 * TODO(supabase): supabase.rpc('get_demand_insights', filter)。
 * プランの確認は必ずデータベース側で行い、画面側の表示制御だけに頼らない。
 */
export async function getDemandInsights(filter: InsightFilter): Promise<DemandInsights> {
  await delay();
  if (requireSession().plan !== 'pro') throw new Error('詳細分析は有料プランで利用できます。');

  const { posts, responses } = getState();
  const targets = posts.filter(
    (p) =>
      (!filter.post_id || p.id === filter.post_id) &&
      (!filter.area_id || p.area_id === filter.area_id) &&
      (!filter.category || p.category === filter.category),
  );
  const price = emptyCounts(PRICE_BANDS);
  const frequency = emptyCounts(FREQUENCIES);
  const time_slots = emptyCounts(TIME_SLOTS);
  let response_count = 0;

  for (const post of targets) {
    const real = responses.filter((r) => r.post_id === post.id);
    const simulated = Math.round((post.support_count - real.length) * 0.7);
    addWeighted(price, simulated, priceWeights(post));
    addWeighted(frequency, simulated, frequencyWeights(post));
    addWeighted(time_slots, Math.round(simulated * 1.4), timeWeights(post));
    response_count += simulated;

    for (const r of real) {
      if (!r.price_band && !r.frequency && r.time_slots.length === 0) continue;
      response_count += 1;
      if (r.price_band) bump(price, r.price_band);
      if (r.frequency) bump(frequency, r.frequency);
      r.time_slots.forEach((slot) => bump(time_slots, slot));
    }
  }

  const monthly_visits = Math.round(
    frequency.reduce((sum, d) => sum + d.count * (FREQUENCIES.find((f) => f.id === d.key)?.monthly ?? 0), 0),
  );
  return { response_count, price, frequency, time_slots, monthly_visits };
}

// ---- 以下、回答データがない間の架空の分布を作る処理 ----

const emptyCounts = <K extends string>(options: { id: K }[]): Distribution<K>[] =>
  options.map((o) => ({ key: o.id, count: 0 }));

function bump<K extends string>(dist: Distribution<K>[], key: K) {
  const row = dist.find((d) => d.key === key);
  if (row) row.count += 1;
}

/** 合計が total と一致するように、重みに応じて整数で割り振る */
function addWeighted<K extends string>(dist: Distribution<K>[], total: number, weights: number[]) {
  const sum = weights.reduce((a, b) => a + b, 0);
  let cumulative = 0;
  let assigned = 0;
  dist.forEach((row, i) => {
    cumulative += weights[i];
    const upTo = Math.round((total * cumulative) / sum);
    row.count += upTo - assigned;
    assigned = upTo;
  });
}

function priceWeights({ desired_price }: Post) {
  const price = desired_price ?? 900;
  const peak = [500, 800, 1200, 2000, Infinity].findIndex((max) => price <= max);
  return PRICE_BANDS.map((_, i) => [10, 5, 2, 1, 0.5][Math.abs(i - peak)]);
}

function frequencyWeights({ category }: Post) {
  if (category === 'beauty' || category === 'leisure') return [0, 1, 3, 8, 5];
  if (category === 'food' || category === 'grocery') return [2, 7, 6, 3, 1];
  return [1, 4, 6, 5, 2];
}

function timeWeights({ title, category }: Post) {
  if (/朝/.test(title)) return [10, 3, 1, 1, 0];
  if (/深夜|夜/.test(title)) return [0, 1, 3, 10, 5];
  if (category === 'food') return [1, 9, 3, 6, 2];
  return [2, 4, 6, 6, 1];
}
