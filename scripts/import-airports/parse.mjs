// 机场 MD 解析器：只抽取资料中明确写出的字段，缺失字段保持 null / 空数组。

const SECTION_RE = /^[一二三四五六七八九十]+、(.+)$/;

export function splitSections(text) {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/);
  const sections = {};
  let current = '_head';
  sections[current] = [];
  for (const line of lines) {
    const m = line.trim().match(SECTION_RE);
    if (m) {
      current = m[1].trim();
      sections[current] = [];
      continue;
    }
    if (/^[-=]{5,}$/.test(line.trim())) continue;
    sections[current].push(line);
  }
  return sections;
}

function field(lines = [], key) {
  for (const line of lines) {
    const t = line.trim();
    if (t.startsWith(`${key}：`)) return t.slice(key.length + 1).trim() || null;
  }
  return null;
}

const list = (value) =>
  value ? value.split(/[、，]/).map((s) => s.trim()).filter(Boolean) : [];

const GROUPS = [
  [/^周期套餐/, 'cycle'],
  [/^长周期/, 'longterm'],
  [/^年付(小包|轻量版)/, 'annualPack'],
  [/^不限时流量包/, 'traffic'],
  [/^独享/, 'custom'],
];

const PRICE_KEYS = { 月付: 'monthly', 季付: 'quarterly', 半年付: 'semiannual', 年付: 'annual', 两年付: 'biennial', 三年付: 'triennial' };

export function parsePlanLine(line, group) {
  const idx = line.indexOf('：');
  if (idx < 0 || !line.includes('¥')) return null;
  const name = line.slice(0, idx).trim();
  const rest = line.slice(idx + 1).trim();
  const traffic = rest.match(/^([\d.]+)\s*(GB|TB)(\/月)?/);
  const trafficGB = traffic ? Math.round(Number(traffic[1]) * (traffic[2] === 'TB' ? 1000 : 1)) : null;
  const prices = {};
  const labelled = [...rest.matchAll(/(两年付|三年付|半年付|月付|季付|年付)\s*¥([\d.]+)/g)];
  for (const m of labelled) prices[PRICE_KEYS[m[1]]] = Number(m[2]);
  if (!labelled.length) {
    const unit = rest.match(/¥([\d.]+)(?:\/(月|年))?/);
    if (unit) {
      const key = unit[2] === '月' ? 'monthly' : unit[2] === '年' ? 'annual' : group === 'traffic' ? 'once' : 'monthly';
      prices[key] = Number(unit[1]);
    }
  }
  const notes = [...rest.matchAll(/（([^（）]+)）/g)].map((m) => m[1]);
  const tail = rest.match(/，(细节[^，]+|约 [^，]+|适合[^，]+)$/);
  if (tail) notes.push(tail[1]);
  return { name, group, trafficGB, monthlyAllowance: Boolean(traffic?.[3]) || group === 'cycle', prices, note: notes.join('；') || null };
}

export function parsePlans(lines = []) {
  const plans = [];
  const longTermRules = [];
  let group = null;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const g = !raw.startsWith(' ') && GROUPS.find(([re]) => re.test(line));
    if (g) { group = g[1]; continue; }
    if (group === 'longterm') { longTermRules.push(line); continue; }
    const plan = parsePlanLine(line, group);
    if (plan) plans.push(plan);
  }
  plans.forEach((p, i) => { p.id = `p${i + 1}`; });
  return { plans, longTermRules };
}

const REGION_LAT = /^\s+(\S+?)（(\d+) 个(?:节点)?(?:，(\d+) 个响应)?）：(?:平均 )?([\d.]+) ms(?:（(\d+)–(\d+) ms）)?/;
const REGION_TIMEOUT = /^\s+(\S+?)（(\d+) 个(?:节点)?，0 个响应）：超时/;
const REGION_SPEED = /^\s+(\S+?)（(\d+) 个节点）：平均速度中位数 ([\d,]+) MB\/s（约 ([\d,]+) Mbps），TLS 延迟中位数 (\d+) ms/;
const num = (s) => Number(String(s).replace(/,/g, ''));

export function parseBenchmarks(lines = []) {
  const blocks = [];
  let block = null;
  for (const raw of lines) {
    const head = raw.trim().match(/^【(.+?)】\s*(.*)$/);
    if (head) {
      block = { title: head[1], when: head[2], lines: [] };
      blocks.push(block);
      continue;
    }
    if (block && raw.trim()) block.lines.push(raw);
  }
  return blocks.map((b) => {
    const type = b.title.includes('宽带节点实测图') ? 'slot-latency'
      : b.title.includes('品牌方提供测速') ? 'vendor-speed'
      : b.title.includes('连通性') ? 'vendor-connectivity'
      : 'owner-test';
    const regions = [];
    const details = [];
    for (const raw of b.lines) {
      let m;
      if ((m = raw.match(REGION_SPEED))) {
        regions.push({ region: m[1], nodes: num(m[2]), speedMBs: num(m[3]), speedMbps: num(m[4]), tlsMs: num(m[5]) });
      } else if ((m = raw.match(REGION_TIMEOUT))) {
        regions.push({ region: m[1], nodes: num(m[2]), responded: 0, avgMs: null, minMs: null, maxMs: null });
      } else if (type === 'slot-latency' && (m = raw.match(REGION_LAT))) {
        const avg = Number(m[4]);
        regions.push({ region: m[1], nodes: num(m[2]), responded: m[3] ? num(m[3]) : num(m[2]), avgMs: avg, minMs: m[5] ? num(m[5]) : avg, maxMs: m[6] ? num(m[6]) : avg });
      } else if (!/^各地区延迟/.test(raw.trim())) {
        details.push(raw.trim());
      }
    }
    const out = { type, title: b.title, when: b.when, date: (b.when.match(/\d{4}-\d{2}-\d{2}/) || [null])[0], regions, details, pending: details.some((d) => d.includes('待补充')) };
    if (type === 'slot-latency') {
      const all = details.join('\n');
      const stat = all.match(/平均延迟 ([\d.]+) ms｜最低 (\d+) ms｜最高 (\d+) ms/);
      out.slot = (b.when.match(/\d{2}:\d{2}–\d{2}:\d{2}/) || [null])[0];
      out.summary = stat ? {
        avgMs: Number(stat[1]), minMs: Number(stat[2]), maxMs: Number(stat[3]),
        nodes: regions.reduce((s, r) => s + r.nodes, 0),
        responded: regions.reduce((s, r) => s + r.responded, 0),
      } : null;
    }
    return out;
  });
}

export function parseCoupon(lines = []) {
  const code = field(lines, '优惠码');
  if (!code) return null;
  const discountText = field(lines, '折扣');
  const m = discountText?.match(/^(\d)(\d)? ?折/);
  const rate = m ? Number(`0.${m[1]}${m[2] ?? ''}`) : null;
  return { code, rate, discountText, appliesTo: field(lines, '适用套餐'), excludes: field(lines, '不适用'), limit: field(lines, '使用限制') };
}

/** 返回 true=资料写明适用，false=资料写明不适用，null=资料未说明 */
export function couponEligibility(coupon, plan) {
  if (!coupon) return false;
  const excluded = list(coupon.excludes);
  if (excluded.some((x) => x === plan.name || (x !== '月付' && plan.name.startsWith(x)))) return false;
  const a = coupon.appliesTo;
  if (!a) return null;
  if (a.includes('所有套餐')) return true;
  if (a.includes('周期套餐')) return plan.group === 'cycle';
  return list(a.replace(/（.*?）/g, '')).some((x) => plan.name === x || plan.name.startsWith(x));
}

export function parseAirport(text) {
  const s = splitSections(text);
  const basic = s['基本信息'];
  const net = s['线路与节点'];
  const dev = s['设备与客户端'];
  const media = s['流媒体与 AI'];
  const care = s['客服与防骗'];
  const { plans, longTermRules } = parsePlans(s['套餐与价格']);
  const coupon = parseCoupon(s['优惠码']);
  const lineTypeBlock = [];
  if (net) {
    const i = net.findIndex((l) => /^各地区线路类型|^线路类型（/.test(l.trim()));
    if (i >= 0) for (const l of net.slice(i + 1)) { if (!l.startsWith(' ')) break; lineTypeBlock.push(l.trim()); }
  }
  const protocolText = field(net, '协议') || '';
  return {
    promoUrl: field(basic, '推广链接'),
    founded: field(basic, '成立时间'),
    positioning: field(basic, '品牌定位'),
    regionsText: field(net, '节点地区'),
    regionCounts: field(net, '各地区节点数'),
    lineType: field(net, '线路类型') || (lineTypeBlock.length ? lineTypeBlock.join('；') : null),
    protocols: ['Shadowsocks', 'VLESS', 'Trojan', 'VMess', 'Hysteria2'].filter((p) => protocolText.includes(p)),
    multiplier: field(net, '倍率'),
    plans: plans.map((p) => ({ ...p, couponEligible: couponEligibility(coupon, p) })),
    longTermRules,
    trafficRules: (s['流量规则'] || []).map((l) => l.trim()).filter(Boolean),
    devices: field(dev, '设备数'),
    systemsText: field(dev, '支持系统'),
    usage: field(dev, '使用方式'),
    subscriptionText: field(dev, '订阅链接'),
    thirdPartyText: field(dev, '第三方客户端'),
    streaming: list(field(media, '流媒体')),
    ai: list(field(media, 'AI 工具')),
    coupon,
    support: field(care, '客服渠道'),
    supportHours: field(care, '客服时间'),
    refund: field(care, '退款'),
    trial: field(care, '试用'),
    payment: field(care, '付款方式'),
    benchmarks: parseBenchmarks(s['节点测速与实测']),
  };
}
