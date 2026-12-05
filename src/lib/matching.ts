import type { Brand, Plan } from '../types';
import { offers, yuan, CYCLE_LABEL, type Offer } from './pricing';

export interface Criteria {
  budget: number | null;
  traffic: number | null;
  cycle: 'any' | 'monthly' | 'quarterly' | 'semiannual' | 'annual' | 'once';
  os: string;
  devices: number | null;
  client: string;
  protocol: string;
  needThirdParty: boolean;
  acceptOfficialOnly: boolean;
  acceptContact: boolean;
  region: string;
  line: '' | 'IEPL' | 'IPLC';
  needRefund: boolean;
  payment: string;
}

export const DEFAULT_CRITERIA: Criteria = {
  budget: null, traffic: null, cycle: 'any', os: '', devices: null, client: '', protocol: '',
  needThirdParty: false, acceptOfficialOnly: true, acceptContact: true, region: '', line: '', needRefund: false, payment: '',
};

export interface MatchResult {
  brand: Brand;
  plan: Plan | null;
  offer: Offer | null;
  level: 'full' | 'confirm' | 'excluded';
  reasons: string[];
  toConfirm: string[];
  failed: string[];
}

function candidateOffers(brand: Brand, c: Criteria) {
  return brand.plans.flatMap((plan) => {
    if (plan.group === 'custom') return [];
    const limit = Number(plan.note?.match(/限 (\d+) 台/)?.[1] ?? 0);
    if (limit && c.devices && c.devices > limit) return [];
    return offers(plan)
      .filter((o) => c.cycle === 'any' ? o.cycle !== 'once' : o.cycle === c.cycle)
      .filter(() => c.traffic == null || (plan.trafficGB ?? 0) >= c.traffic)
      .filter((o) => c.budget == null || (o.monthly ?? o.price) <= c.budget)
      .map((offer) => ({ plan, offer }));
  }).sort((a, b) => (a.offer.monthly ?? a.offer.price) - (b.offer.monthly ?? b.offer.price) || a.offer.price - b.offer.price);
}

export function matchBrand(brand: Brand, c: Criteria): MatchResult {
  const reasons: string[] = [];
  const toConfirm: string[] = [];
  const failed: string[] = [];
  const status = brand.subscription.status;

  const pick = candidateOffers(brand, c)[0] ?? null;
  if (!pick) failed.push('没有同时满足周期、流量、预算与设备条件的公开套餐');
  else {
    const { plan, offer } = pick;
    reasons.push(`${plan.name}：${CYCLE_LABEL[offer.cycle]} ${yuan(offer.price)}${offer.monthly && offer.cycle !== 'monthly' ? `（月均 ${yuan(offer.monthly)}）` : ''}，${plan.trafficGB} GB${offer.cycle === 'once' ? ' 总量' : '/月'}`);
    const limit = plan.note?.match(/限 (\d+) 台/)?.[0];
    if (limit) toConfirm.push(`该套餐${limit}设备`);
  }

  if (!c.acceptOfficialOnly && status === 'official-only') failed.push('仅支持官方客户端');
  if ((c.needThirdParty || c.client) && status === 'unknown') failed.push('资料只写不推荐使用订阅，无法确认能否取得第三方订阅');
  if (c.needThirdParty) {
    if (status === 'supported') {
      reasons.push('资料写明可使用第三方订阅或导入');
      if (brand.subscription.discouraged) toConfirm.push('品牌同时注明不推荐使用订阅链接');
    } else if (status === 'contact' || status === 'partial') {
      if (c.acceptContact) toConfirm.push(brand.subscription.note);
      else failed.push('第三方订阅需联系客服确认');
    } else if (status === 'official-only') failed.push('不提供第三方订阅');
  }
  if (c.client) {
    const v = brand.clients[c.client] ?? 'unknown';
    if (v === 'yes') reasons.push('指定客户端：资料已确认');
    else if (v === 'no') failed.push('指定客户端不支持');
    else if (v === 'contact' || v === 'plan') {
      if (c.acceptContact) toConfirm.push('指定客户端需客服或指定套餐确认');
      else failed.push('指定客户端需联系客服');
    } else toConfirm.push('指定客户端兼容性资料不足');
  }
  if (c.protocol) {
    const need = c.protocol.split('+');
    if (need.every((p) => brand.protocols.includes(p))) reasons.push(`协议包含 ${need.join(' + ')}`);
    else failed.push(`资料列出的协议不满足 ${need.join(' + ')}`);
  }
  if (c.os) {
    if (!brand.os.length) toConfirm.push('支持系统资料未说明');
    else if (!brand.os.includes(c.os)) failed.push('资料列出的支持系统不含所选系统');
  }
  if (c.devices && c.devices > 1 && !brand.devices) toConfirm.push('设备数量限制资料未说明');
  if (c.region && !brand.regions.includes(c.region)) failed.push(`节点地区未列出${c.region}`);
  if (c.line) {
    const text = brand.lineType ?? '';
    if (!text.includes(c.line)) failed.push(`线路资料未包含 ${c.line}`);
    else if (/套餐为|初阶|轻量版为|加强专线为/.test(text)) toConfirm.push(`线路随套餐档位不同，请确认所选套餐是否为 ${c.line}`);
  }
  if (c.needRefund) {
    if (!brand.refund) toConfirm.push('退款政策资料未说明');
    else if (brand.refund.startsWith('不支持')) failed.push('资料写明不支持退款');
    else toConfirm.push(`退款：${brand.refund}`);
  }
  if (c.payment) {
    const text = brand.payment;
    if (!text) toConfirm.push('支付方式资料未说明');
    else if (!text.includes(c.payment)) failed.push(`支付方式未列出${c.payment}`);
    else if (text.includes('需联系客服') && text.indexOf(c.payment) > text.indexOf('；')) toConfirm.push(`${c.payment}需联系客服`);
  }

  const level = failed.length ? 'excluded' : toConfirm.length ? 'confirm' : 'full';
  return { brand, plan: pick?.plan ?? null, offer: pick?.offer ?? null, level, reasons, toConfirm, failed };
}

/** 先按必要条件过滤，再按价格排序，同价按编辑顺序。 */
export function match(brands: Brand[], c: Criteria): MatchResult[] {
  const rank = { full: 0, confirm: 1, excluded: 2 };
  const cost = (r: MatchResult) => r.offer?.monthly ?? r.offer?.price ?? Number.MAX_SAFE_INTEGER;
  return brands.map((b) => matchBrand(b, c)).sort((a, b) => rank[a.level] - rank[b.level] || cost(a) - cost(b) || a.brand.order - b.brand.order);
}
