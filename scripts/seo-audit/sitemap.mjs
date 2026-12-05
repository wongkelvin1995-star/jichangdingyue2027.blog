// 构建后根据实际 HTML 生成 sitemap.xml：只收录有 canonical、未设 noindex 的页面。
import { readFileSync, writeFileSync } from 'node:fs';
import { pages } from './lib.mjs';

const urls = pages('dist')
  .filter((p) => !p.noindex && p.canonical)
  .map((p) => ({ loc: p.canonical, lastmod: p.html.match(/"dateModified":"([\d-]+)"/)?.[1] }))
  .sort((a, b) => a.loc.localeCompare(b.loc));
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
writeFileSync('dist/sitemap.xml', xml);
readFileSync('dist/sitemap.xml');
console.log(`sitemap.xml：${urls.length} 个 URL`);
