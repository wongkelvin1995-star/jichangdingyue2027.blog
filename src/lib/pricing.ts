import type { Brand, Coupon, CycleKey, Plan } from '../types';

export const CYCLE_MONTHS: Record<CycleKey, number | null> = {
  monthly: 1, quarterly: 3, semiannual: 6, annual: 12, biennial: 24, triennial: 36, once: null,
};
export const CYCLE_LABEL: Record<CycleKey, string> = {
  monthly: '月付', quarterly: '季付', semiannual: '半年付', annual: '年付', biennial: '两年付', triennial: '三年付', once: '一次性',
};
export const GROUP_LABEL = { cycle: '周期套餐', annualPack: '年付小包', traffic: '不限时流量包', custom: '独享 / 定制' } as const;

export interface Offer {
  cycle: CycleKey;
  price: number;
  months: number | null;
  /** 每月等效成本；一次性流量包为 null（没有固定使用月数） */
  monthly: number | null;
  /** 每 GB 成本：周期类按月流量 × 月数，一次性按总量 */
  perGB: number | null;
}

export const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

export function offers(plan: Plan): Offer[] {
  return (Object.entries(plan.prices) as [CycleKey, number][]).map(([cycle, price]) => {
    const months = CYCLE_MONTHS[cycle];
    const total = plan.trafficGB ? plan.trafficGB * (months ?? 1) : null;
    return {
      cycle,
      price,
      months,
      monthly: months ? round(price / months) : null,
      perGB: total ? round(price / total, 3) : null,
    };
  });
}

export function couponPrice(coupon: Coupon | null, plan: Plan, cycle: CycleKey): { price: number; confirmed: boolean } | null {
  const base = plan.prices[cycle];
  if (!coupon?.rate || base == null || plan.couponEligible === false) return null;
  if (cycle === 'monthly' && (coupon.excludes?.includes('月付') || coupon.appliesTo?.includes('季付及以上'))) return null;
  return { price: round(base * coupon.rate), confirmed: plan.couponEligible === true };
}

export function lowestMonthly(brand: Brand): { plan: Plan; price: number } | null {
  const list = brand.plans.filter((p) => p.group === 'cycle' && p.prices.monthly != null)
    .map((plan) => ({ plan, price: plan.prices.monthly as number }))
    .sort((a, b) => a.price - b.price);
  return list[0] ?? null;
}

export interface FlatOffer extends Offer { brand: Brand; plan: Plan }

export function allOffers(brands: Brand[]): FlatOffer[] {
  return brands.flatMap((brand) => brand.plans.flatMap((plan) => offers(plan).map((o) => ({ ...o, brand, plan }))));
}

export const yuan = (n: number) => `¥${Number.isInteger(n) ? n : n.toFixed(2).replace(/0$/, '')}`;
