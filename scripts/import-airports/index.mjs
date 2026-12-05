// 用法：npm run import
// 读取 imports/airport-md/<slug>.md + imports/curation.json → src/data/airports/<slug>.json
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { parseAirport } from './parse.mjs';

const curation = JSON.parse(readFileSync('imports/curation.json', 'utf8'));
const outDir = 'src/data/airports';
mkdirSync(outDir, { recursive: true });

const OS_KEYS = [['windows', /Windows/], ['macos', /macOS/i], ['android', /Android/i], ['ios', /iOS/], ['linux', /Linux/i], ['router', /路由/]];
const REGIONS = ['香港', '台湾', '日本', '新加坡', '美国', '韩国', '马来西亚', '越南', '菲律宾', '泰国', '印度', '英国', '法国', '德国', '阿根廷', '欧洲'];
const CLIENTS = ['clash', 'clash-verge', 'mihomo', 'v2rayn', 'v2rayng', 'shadowrocket', 'sing-box', 'flclash', 'hiddify', 'surge', 'quantumult-x', 'stash', 'loon'];

const known = new Set(curation.brands.map((b) => b.slug));
for (const f of readdirSync('imports/airport-md').filter((f) => f.endsWith('.md'))) {
  if (!known.has(f.slice(0, -3))) console.warn(`[未收录] ${f} 没有对应的 curation 条目，已跳过`);
}

let count = 0;
for (const c of curation.brands) {
  const file = `imports/airport-md/${c.slug}.md`;
  if (!existsSync(file)) { console.error(`缺少资料文件：${file}`); process.exitCode = 1; continue; }
  const p = parseAirport(readFileSync(file, 'utf8'));
  const os = c.os ?? OS_KEYS.filter(([, re]) => re.test(p.systemsText || '')).map(([k]) => k);
  const clients = Object.fromEntries(CLIENTS.map((id) => [id, c.subscription.status === 'official-only' ? 'no' : c.clients?.[id] ?? 'unknown']));
  const record = {
    id: `AS27-${String(c.order).padStart(2, '0')}`,
    slug: c.slug, order: c.order, name: c.name, shortName: c.shortName ?? c.name, nameEn: c.nameEn,
    aliases: c.aliases ?? [], officialSite: c.officialSite ?? null,
    summary: c.summary,
    ...p,
    protocols: [...p.protocols, ...(c.protocolsExtra ?? [])],
    regions: REGIONS.filter((r) => (p.regionsText || '').includes(r)),
    os,
    subscription: c.subscription,
    clients,
    pros: c.pros, limits: c.limits, audience: c.audience,
    source: '站长提供的品牌资料',
    verifiedAt: curation.verifiedAt,
  };
  writeFileSync(`${outDir}/${c.slug}.json`, `${JSON.stringify(record, null, 2)}\n`, 'utf8');
  count += 1;
}
console.log(`已导入 ${count} 个品牌档案`);
