// 对构建产物做 SEO 与链接检查，生成 docs/SEO-AUDIT.md。发现错误时退出码为 1。
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pages, strip, walk } from './lib.mjs';
import { SITE_URL } from '../../site.config.mjs';

const dist = 'dist';
const all = pages(dist);
const errors = [];
const warnings = [];
const indexable = all.filter((p) => !p.noindex);

const dup = (key) => {
  const map = new Map();
  for (const p of indexable) { const v = key(p); map.set(v, [...(map.get(v) ?? []), p.url]); }
  return [...map.entries()].filter(([, u]) => u.length > 1);
};
for (const [v, u] of dup((p) => p.title)) errors.push(`重复 Title「${v}」：${u.join(' ')}`);
for (const [v, u] of dup((p) => p.h1[0] ?? '')) errors.push(`重复 H1「${v}」：${u.join(' ')}`);
for (const [v, u] of dup((p) => p.description)) errors.push(`重复 Description「${v.slice(0, 30)}」：${u.join(' ')}`);

const fileSet = new Set(walk(dist).map((f) => f.slice(dist.length).replace(/\\/g, '/')));
const idsOf = new Map(all.map((p) => [p.url, new Set([...p.html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
let links = 0;
for (const p of all) {
  if (p.h1.length !== 1) errors.push(`${p.url} H1 数量 ${p.h1.length}`);
  if (!p.description) errors.push(`${p.url} 缺少 Description`);
  if (!/<html lang="zh-CN"/.test(p.html)) errors.push(`${p.url} 缺少 zh-CN`);
  if (!p.noindex && p.canonical !== `${SITE_URL}${p.url}`) errors.push(`${p.url} Canonical 异常：${p.canonical}`);
  if (/�/.test(p.html)) errors.push(`${p.url} 含替换字符（乱码）`);
  if (/>(undefined|NaN|\[object Object\])</.test(p.html)) errors.push(`${p.url} 页面输出 undefined/NaN`);
  const main = strip((p.html.match(/<main[\s\S]*<\/main>/)?.[0] ?? '').replace(/<(script|style)[\s\S]*?<\/\1>/g, ''));
  if (!p.noindex && main.length < 300) errors.push(`${p.url} 正文过短（${main.length} 字符）`);
  for (const m of p.html.matchAll(/<img\b[^>]*>/g)) if (!/\salt(=|\s|>)/.test(m[0])) errors.push(`${p.url} 图片缺少 alt`);
  for (const m of p.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch { errors.push(`${p.url} JSON-LD 无法解析`); }
  }
  for (const m of p.html.matchAll(/<(?:a|img|link|form)\b[^>]*?\s(?:href|src|action)="(\/[^"]*)"/g)) {
    links++;
    const [path, hash] = m[1].replace(/&amp;/g, '&').split('#');
    const clean = decodeURI(path.split('?')[0]);
    const target = clean.endsWith('/') ? `${clean}index.html` : clean;
    if (!fileSet.has(target)) errors.push(`${p.url} 失效链接 ${m[1]}`);
    else if (hash && !idsOf.get(clean)?.has(decodeURIComponent(hash))) errors.push(`${p.url} 锚点不存在 ${m[1]}`);
  }
  for (const m of p.html.matchAll(/<a\b[^>]*href="https:\/\/[^"]*(?:code=)[^"]*"[^>]*>/g)) if (!/rel="[^"]*sponsored/.test(m[0])) errors.push(`${p.url} 推广链接缺少 sponsored`);
  if (/(?:vless|vmess|trojan|ss|hysteria2):\/\/[A-Za-z0-9+/=_-]{16,}@|\/api\/v1\/client\/subscribe\?token=/.test(p.html)) errors.push(`${p.url} 疑似泄露节点或订阅链接`);
  if (p.title.length > 65) warnings.push(`${p.url} Title 偏长（${p.title.length}）`);
  if (!p.noindex && (p.description.length < 40 || p.description.length > 170)) warnings.push(`${p.url} Description 长度 ${p.description.length}`);
}

const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (locs.length !== indexable.length) errors.push(`Sitemap ${locs.length} 条，可索引页面 ${indexable.length}`);
for (const l of locs) if (!fileSet.has(`${new URL(l).pathname}index.html`)) errors.push(`Sitemap 指向不存在页面 ${l}`);
if (!existsSync(join(dist, 'robots.txt'))) errors.push('缺少 robots.txt');
if (!existsSync(join(dist, '404.html'))) errors.push('缺少 404.html');

const report = `# SEO 自动检查报告

由 \`npm run seo:audit\` 对 dist/ 构建产物生成。

| 指标 | 结果 |
|---|---|
| HTML 页面 | ${all.length} |
| 可索引页面 | ${indexable.length} |
| Sitemap URL | ${locs.length} |
| 检查的站内链接与资源 | ${links} |
| 错误 | ${errors.length} |
| 提示 | ${warnings.length} |

检查项：唯一 H1、Title / Description / H1 去重、Canonical、zh-CN、乱码与异常输出、正文长度、图片 alt、JSON-LD 语法、站内链接与锚点、推广链接 sponsored、订阅链接泄露、Sitemap 一致性、robots 与 404。

## 错误

${errors.map((e) => `- ${e}`).join('\n') || '无'}

## 提示

${warnings.map((e) => `- ${e}`).join('\n') || '无'}

## 说明

本报告只验证站点自身技术项，不代表 Bing 收录或排名结果。Lighthouse、Core Web Vitals 与线上状态码需部署后实测。

## noindex 页面

${all.filter((p) => p.noindex).map((p) => `- ${p.url}`).join('\n')}
`;
writeFileSync('docs/SEO-AUDIT.md', report);
console.log(`SEO 检查：${all.length} 页，错误 ${errors.length}，提示 ${warnings.length}`);
if (errors.length) { console.log(errors.slice(0, 60).join('\n')); process.exit(1); }
