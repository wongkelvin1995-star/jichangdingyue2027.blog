// 生成分享图与触屏图标
import { readFileSync } from 'node:fs';
import sharp from 'sharp';

await sharp(readFileSync('public/favicon.svg'), { density: 400 }).resize(180, 180).png().toFile('public/apple-touch-icon.png');
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#102040"/><rect x="80" y="440" width="220" height="10" rx="5" fill="#0d9488"/><rect x="310" y="440" width="110" height="10" rx="5" fill="#2563eb"/><g font-family="Microsoft YaHei, PingFang SC, sans-serif" fill="#fff"><text x="80" y="230" font-size="92" font-weight="800">机场订阅2027</text><text x="80" y="320" font-size="40" fill="#cbd5e1">订阅档案 · 套餐价格 · 客户端兼容性</text><text x="80" y="540" font-size="30" fill="#94a3b8">jichangdingyue2027.blog</text></g></svg>`;
await sharp(Buffer.from(og)).png().toFile('public/og.png');
console.log('已生成 apple-touch-icon.png 与 og.png');
