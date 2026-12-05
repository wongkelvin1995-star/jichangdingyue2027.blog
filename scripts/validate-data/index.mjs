// 数据校验：硬错误会让构建失败；资料冲突与缺失写入 docs/DATA-VALIDATION-REPORT.md。
import { existsSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';

const dir = 'src/data/airports';
const brands = readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'))).sort((a, b) => a.order - b.order);
const errors = [];
const warnings = [];
const missing = [];
const SENSITIVE = /(?:ss|ssr|vmess|vless|trojan|hysteria2?|hy2):\/\/[^\s"]{8,}|\/api\/v1\/client\/subscribe|[?&]token=[A-Za-z0-9]{8,}/i;

const seen = new Set();
const orders = new Set();
for (const b of brands) {
  const tag = `${b.name}(${b.slug})`;
  if (seen.has(b.slug)) errors.push(`${tag} slug 重复`);
  if (orders.has(b.order)) errors.push(`${tag} 排序号重复`);
  seen.add(b.slug); orders.add(b.order);
  if (!/^https:\/\//.test(b.promoUrl || '')) errors.push(`${tag} 缺少 https 购买链接`);
  if (!b.plans.length) errors.push(`${tag} 没有解析到套餐`);
  for (const p of b.plans) {
    const values = Object.values(p.prices);
    if (!values.length || values.some((v) => !(v > 0))) errors.push(`${tag} 套餐 ${p.name} 价格无效`);
    if (p.group !== 'custom' && !(p.trafficGB > 0)) errors.push(`${tag} 套餐 ${p.name} 缺少流量`);
    const { monthly, quarterly, semiannual, annual } = p.prices;
    for (const [label, price, months] of [['季付', quarterly, 3], ['半年付', semiannual, 6], ['年付', annual, 12]]) {
      if (monthly && price && price > monthly * months + 0.01) warnings.push(`${tag} ${p.name} ${label} ¥${price} 高于按月累计 ¥${(monthly * months).toFixed(2)}`);
    }
  }
  if (b.subscription.status === 'official-only' && Object.values(b.clients).some((v) => v === 'yes')) errors.push(`${tag} 标记仅官方客户端，但兼容矩阵出现已支持`);
  if (b.subscription.status === 'supported' && !Object.values(b.clients).includes('yes')) errors.push(`${tag} 标记支持第三方订阅，但没有任何客户端依据`);
  if (SENSITIVE.test(JSON.stringify(b))) errors.push(`${tag} 数据中疑似包含订阅地址或节点链接`);
  const sum = [...(b.regionCounts || '').matchAll(/(?:香港|台湾|日本|新加坡|美国|韩国|马来西亚|欧洲)\s*(\d+)/g)].reduce((s, m) => s + Number(m[1]), 0);
  const stated = Number((b.regionsText || '').match(/(\d+)\+? ?个节点/)?.[1] || 0);
  if (sum && stated && sum !== stated) warnings.push(`${tag} 各地区节点数合计 ${sum} 与总数 ${stated} 不一致`);
  for (const r of b.benchmarks.filter((x) => x.type === 'slot-latency' && x.summary)) {
    const responded = r.regions.filter((x) => x.avgMs != null);
    const mean = responded.reduce((s, x) => s + x.avgMs * x.responded, 0) / responded.reduce((s, x) => s + x.responded, 0);
    if (Math.abs(mean - r.summary.avgMs) > 0.3) warnings.push(`${tag} 分时段实测：按地区加权均值 ${mean.toFixed(1)} ms 与资料总均值 ${r.summary.avgMs} ms 不一致`);
  }
  const lack = [];
  if (!b.payment) lack.push('支付方式');
  if (!b.refund) lack.push('退款政策');
  if (!b.os.length) lack.push('支持系统');
  if (!b.support) lack.push('客服渠道');
  if (!b.multiplier) lack.push('节点倍率');
  if (b.coupon && b.coupon.rate == null) lack.push('优惠码折扣比例');
  if (!b.benchmarks.some((x) => x.regions.length || x.details.some((d) => d.startsWith('下载')))) lack.push('实测数据');
  if (lack.length) missing.push(`| ${b.name} | ${lack.join('、')} |`);
}

const nodes = JSON.parse(readFileSync('src/data/benchmarks/lingdong-nodes.json', 'utf8'));
const ld = brands.find((b) => b.slug === 'lingdong')?.benchmarks.find((x) => x.type === 'slot-latency');
for (const [region, values] of Object.entries(nodes.regions)) {
  const row = ld?.regions.find((r) => r.region === region);
  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  if (!row || row.nodes !== values.length || Math.abs(mean - row.avgMs) > 0.05) errors.push(`灵动云逐节点数据与地区统计不一致：${region}`);
}

// 资料冲突与处理记录只存在于本地 imports/（不进入公开仓库）；缺少时只做校验、不写报告。
if (existsSync('imports/curation.json')) {
const curation = JSON.parse(readFileSync('imports/curation.json', 'utf8'));
const internal = `## 资料冲突（内部记录，待站长确认）

${curation.brands.flatMap((c) => c.conflicts.map((x) => `- **${c.name}**：${x}`)).join('\n')}

${existsSync('imports/internal-notes.md') ? readFileSync('imports/internal-notes.md', 'utf8') : ''}`;
const report = `# 数据校验报告

由 \`npm run validate\` 自动生成。资料核查日期：${brands[0]?.verifiedAt}。

- 品牌档案：${brands.length}
- 套餐条目：${brands.reduce((s, b) => s + b.plans.length, 0)}
- 实测记录块：${brands.reduce((s, b) => s + b.benchmarks.filter((x) => !x.pending).length, 0)}
- 硬错误：${errors.length}

## 硬错误

${errors.map((e) => `- ${e}`).join('\n') || '无'}

## 自动检查警告

${warnings.map((e) => `- ${e}`).join('\n') || '无'}

${internal}## 缺失字段（页面显示“资料未说明”）

| 品牌 | 缺失项 |
|---|---|
${missing.join('\n')}
`;
writeFileSync('docs/DATA-VALIDATION-REPORT.md', report, 'utf8');
}
console.log(`校验完成：错误 ${errors.length}，警告 ${warnings.length}`);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
