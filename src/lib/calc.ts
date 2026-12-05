// 工具计算逻辑（纯函数，浏览器本地运行）。
import { round } from './pricing';

export function compareCycles(monthly: number, longPrice: number, longMonths: number, usedMonths: number) {
  if (!(monthly > 0 && longPrice > 0 && longMonths > 0 && usedMonths > 0)) return null;
  const payMonthly = round(monthly * usedMonths);
  const payLong = round(longPrice * Math.ceil(usedMonths / longMonths));
  return { payMonthly, payLong, saving: round(payMonthly - payLong), equivalent: round(longPrice / longMonths), breakEvenMonths: Math.floor(longPrice / monthly) + 1 };
}

export function perGB(price: number, gb: number, months: number) {
  if (!(price > 0 && gb > 0 && months > 0)) return null;
  return round(price / (gb * months), 4);
}

export function trafficEstimate(rows: { hoursPerDay: number; gbPerHour: number }[], extraGB: number, days = 30) {
  const base = rows.reduce((s, r) => s + Math.max(0, r.hoursPerDay) * Math.max(0, r.gbPerHour) * days, 0) + Math.max(0, extraGB);
  return { estimate: round(base, 1), withMargin: Math.ceil(base * 1.2) };
}

export function discounted(price: number, zhe: number) {
  if (!(price > 0 && zhe > 0 && zhe <= 10)) return null;
  const pay = round(price * (zhe / 10));
  return { pay, saved: round(price - pay) };
}

const utc = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d));
};
const iso = (d: Date) => d.toISOString().slice(0, 10);

/** 按自然月顺延；目标月没有同一天时取该月最后一天 */
export function addMonths(date: string, months: number) {
  const d = utc(date);
  const day = d.getUTCDate();
  const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, 1));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, last));
  return iso(target);
}

export function addDays(date: string, days: number) {
  const d = utc(date);
  d.setUTCDate(d.getUTCDate() + days);
  return iso(d);
}

export function renewal(start: string, months: number, rule: 'month' | '30days', count = 6) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !(months > 0)) return null;
  const expiry = addMonths(start, months);
  const resets: string[] = [];
  for (let i = 1; resets.length < count; i++) {
    const next = rule === 'month' ? addMonths(start, i) : addDays(start, i * 30);
    if (next >= expiry) break;
    resets.push(next);
  }
  return { expiry, resets };
}

export interface FormatReport { kind: string; protocols: Record<string, number>; notes: string[] }

const SCHEMES = /^(ss|ssr|vmess|vless|trojan|hysteria|hysteria2|hy2|tuic):\/\//i;

function countUris(text: string) {
  const protocols: Record<string, number> = {};
  let other = 0;
  for (const line of text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
    const m = line.match(SCHEMES);
    if (m) { const k = m[1]!.toLowerCase(); protocols[k] = (protocols[k] ?? 0) + 1; } else other++;
  }
  return { protocols, other, total: Object.values(protocols).reduce((a, b) => a + b, 0) };
}

/** 只判断格式与数量，结果中不回显任何地址、密码或 Token。 */
export function checkFormat(input: string): FormatReport {
  const text = input.trim();
  const empty = { protocols: {} };
  if (!text) return { kind: '没有输入内容', ...empty, notes: [] };
  if (/^https?:\/\/\S+$/i.test(text)) {
    const notes = ['本工具不会访问这个地址，也无法判断它是否有效。', '订阅地址通常包含个人凭证，请勿截图或转发。'];
    if (/^http:/i.test(text)) notes.unshift('地址使用未加密的 http，传输过程中可能被看到。');
    return { kind: '订阅地址（URL）', ...empty, notes };
  }
  if (text.startsWith('{')) {
    try {
      const json = JSON.parse(text) as { outbounds?: { type?: string }[] };
      if (Array.isArray(json.outbounds)) {
        const protocols: Record<string, number> = {};
        for (const o of json.outbounds) if (o.type) protocols[o.type] = (protocols[o.type] ?? 0) + 1;
        return { kind: 'sing-box 风格 JSON 配置', protocols, notes: ['出站数量包含 direct、selector 等非节点类型。'] };
      }
      return { kind: 'JSON（未发现 outbounds 字段）', ...empty, notes: ['可能是其他客户端的配置格式。'] };
    } catch {
      return { kind: 'JSON 语法错误', ...empty, notes: ['内容以 { 开头但无法解析，可能复制不完整。'] };
    }
  }
  if (/^proxies:\s*$/m.test(text) || /^proxy-providers:/m.test(text)) {
    const protocols: Record<string, number> = {};
    for (const m of text.matchAll(/\btype:\s*["']?(ss|ssr|vmess|vless|trojan|hysteria2?|tuic)\b/g)) protocols[m[1]!] = (protocols[m[1]!] ?? 0) + 1;
    const notes = ['仅做特征识别，不是完整的 YAML 语法校验。'];
    if (/\t/.test(text)) notes.push('发现制表符，YAML 缩进应使用空格。');
    return { kind: 'Clash / Mihomo 风格 YAML', protocols, notes };
  }
  const direct = countUris(text);
  if (direct.total) return { kind: '节点链接列表', protocols: direct.protocols, notes: direct.other ? [`另有 ${direct.other} 行无法识别。`] : [] };
  const compact = text.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (/^[A-Za-z0-9+/]+={0,2}$/.test(compact) && compact.length > 16) {
    try {
      const decoded = countUris(atob(compact.padEnd(Math.ceil(compact.length / 4) * 4, '=')));
      if (decoded.total) return { kind: 'Base64 编码的节点订阅内容', protocols: decoded.protocols, notes: [] };
      return { kind: 'Base64 内容，但解码后未发现节点链接', ...empty, notes: [] };
    } catch {
      return { kind: 'Base64 内容损坏', ...empty, notes: ['可能复制不完整。'] };
    }
  }
  return { kind: '无法识别的格式', ...empty, notes: ['支持识别：订阅 URL、节点链接列表、Base64 订阅内容、Clash YAML、sing-box JSON。'] };
}
