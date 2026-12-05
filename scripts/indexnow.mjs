// IndexNow：只通知新增、内容变化、删除的 URL。默认演练；正式部署后加 --submit 才会发送。
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { SITE_URL } from '../site.config.mjs';

const key = readFileSync('scripts/indexnow.key', 'utf8').trim();
const stateFile = '.indexnow-state.json';
const locs = [...readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const current = Object.fromEntries(locs.map((u) => {
  const html = readFileSync(`dist${new URL(u).pathname}index.html`, 'utf8');
  const main = (html.match(/<main[\s\S]*<\/main>/)?.[0] ?? html).replace(/<(script|style|astro-island)[^>]*>|\/_astro\/[^"' ]+/g, '');
  return [u, createHash('sha256').update(main).digest('hex')];
}));
const previous = existsSync(stateFile) ? JSON.parse(readFileSync(stateFile, 'utf8')) : {};
const changed = [...Object.keys(current).filter((u) => current[u] !== previous[u]), ...Object.keys(previous).filter((u) => !current[u])];

console.log(`变化 URL：${changed.length}`);
if (!process.argv.includes('--submit')) {
  console.log(changed.slice(0, 20).join('\n'));
  console.log('演练模式，未发送。部署完成后运行：npm run indexnow -- --submit');
} else if (changed.length) {
  const live = await fetch(`${SITE_URL}/${key}.txt`);
  if (!live.ok || (await live.text()).trim() !== key) throw new Error('线上密钥文件不可访问，请先完成部署');
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(SITE_URL).host, key, keyLocation: `${SITE_URL}/${key}.txt`, urlList: changed.slice(0, 10000) }),
  });
  if (!res.ok) throw new Error(`IndexNow 返回 ${res.status}`);
  writeFileSync(stateFile, JSON.stringify(current, null, 2));
  console.log(`已提交，状态码 ${res.status}`);
}
