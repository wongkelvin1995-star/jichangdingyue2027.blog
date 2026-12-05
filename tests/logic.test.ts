import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Brand } from '../src/types';
import { addMonths, checkFormat, compareCycles, discounted, perGB, renewal, trafficEstimate } from '../src/lib/calc';
import { DEFAULT_CRITERIA, match } from '../src/lib/matching';
import { couponPrice, offers } from '../src/lib/pricing';

const brands: Brand[] = readdirSync('src/data/airports')
  .map((f) => JSON.parse(readFileSync(`src/data/airports/${f}`, 'utf8')) as Brand)
  .sort((a, b) => a.order - b.order);
const brand = (slug: string) => brands.find((b) => b.slug === slug)!;

describe('套餐数据与价格', () => {
  it('导入 20 个品牌且顺序与站长指定一致', () => {
    expect(brands.map((b) => b.slug)).toEqual(['lingdong', 'twilight', 'breezenet', 'flycat', 'dalao', 'flyv', 'wavenet', 'invisible', 'ladder', 'wuyou', 'firefly', 'quanqiu', 'civet', 'flashleap', 'kuajie', 'sogo', 'onlyrabbit', 'u1s1', 'lightspeed', 'stardream']);
  });
  it('年付按 12 个月折算，一次性包不折算月费', () => {
    const plan = brand('lingdong').plans[0]!;
    expect(offers(plan).find((o) => o.cycle === 'annual')).toMatchObject({ monthly: 17, perGB: 0.17 });
    const pack = brand('lingdong').plans.find((p) => p.group === 'traffic')!;
    expect(offers(pack)[0]).toMatchObject({ monthly: null, perGB: 1.327 });
  });
  it('优惠码遵守适用范围', () => {
    const fc = brand('flycat');
    expect(couponPrice(fc.coupon, fc.plans[0]!, 'monthly')).toBeNull();
    expect(couponPrice(fc.coupon, fc.plans[0]!, 'annual')?.price).toBe(192);
    const ld = brand('lingdong');
    expect(couponPrice(ld.coupon, ld.plans.find((p) => p.group === 'annualPack')!, 'annual')).toBeNull();
    const inv = brand('invisible');
    expect(couponPrice(inv.coupon, inv.plans[0]!, 'monthly')).toBeNull();
  });
});

describe('智能匹配', () => {
  it('要求 Clash 订阅时，仅官方客户端品牌不会成为匹配', () => {
    const result = match(brands, { ...DEFAULT_CRITERIA, client: 'clash', needThirdParty: true });
    const full = result.filter((r) => r.level === 'full').map((r) => r.brand.slug);
    expect(full).toContain('ladder');
    for (const r of result) if (r.brand.subscription.status === 'official-only') expect(r.level).toBe('excluded');
    expect(result.find((r) => r.brand.slug === 'lingdong')?.level).toBe('confirm');
    expect(result.filter((r) => r.level !== 'excluded').map((r) => r.brand.slug).sort()).toEqual(['dalao', 'flycat', 'ladder', 'lingdong']);
  });
  it('要求 VLESS + REALITY 时仅支持 Shadowsocks 的品牌被排除', () => {
    const result = match(brands, { ...DEFAULT_CRITERIA, protocol: 'VLESS+REALITY' });
    expect(result.filter((r) => r.level !== 'excluded').map((r) => r.brand.slug)).toEqual(['invisible']);
  });
  it('预算与流量是硬条件', () => {
    for (const r of match(brands, { ...DEFAULT_CRITERIA, budget: 25, traffic: 150, cycle: 'monthly' })) {
      if (r.level === 'excluded') continue;
      expect(r.offer!.price).toBeLessThanOrEqual(25);
      expect(r.plan!.trafficGB!).toBeGreaterThanOrEqual(150);
    }
  });
});

describe('工具计算', () => {
  it('周期成本与每 GB 成本', () => {
    expect(compareCycles(20, 204, 12, 12)).toMatchObject({ payMonthly: 240, payLong: 204, saving: 36, equivalent: 17, breakEvenMonths: 11 });
    expect(perGB(204, 100, 12)).toBe(0.17);
    expect(perGB(0, 100, 1)).toBeNull();
    expect(discounted(100, 8)).toEqual({ pay: 80, saved: 20 });
    expect(trafficEstimate([{ hoursPerDay: 2, gbPerHour: 1.5 }], 10)).toEqual({ estimate: 100, withMargin: 120 });
  });
  it('续费日期处理月末与 30 天周期', () => {
    expect(addMonths('2027-01-31', 1)).toBe('2027-02-28');
    expect(renewal('2027-01-01', 2, '30days')).toEqual({ expiry: '2027-03-01', resets: ['2027-01-31'] });
  });
  it('格式检查识别类型且不回显内容', () => {
    const secret = 'vless://11111111-2222@example.invalid:443#a\ntrojan://pw@example.invalid:443#b';
    const report = checkFormat(Buffer.from(secret).toString('base64'));
    expect(report.protocols).toEqual({ vless: 1, trojan: 1 });
    expect(JSON.stringify(report)).not.toContain('example.invalid');
    expect(checkFormat('proxies:\n  - {name: a, type: ss}').kind).toContain('Clash');
    expect(checkFormat('{"outbounds":[{"type":"vless"}]}').protocols).toEqual({ vless: 1 });
  });
});
