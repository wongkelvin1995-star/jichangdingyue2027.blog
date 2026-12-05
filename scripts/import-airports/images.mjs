// 将 imports/benchmark-images 中的测试图转为 WebP。发布前须人工确认图片不含 IP、账号、订阅 Token。
import { readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import sharp from 'sharp';

const src = 'imports/benchmark-images';
const out = 'public/images/benchmarks';
mkdirSync(out, { recursive: true });
const manifest = {};
for (const f of readdirSync(src).filter((f) => /\.(png|jpe?g|webp)$/i.test(f))) {
  const name = f.replace(/\.[^.]+$/, '');
  const info = await sharp(`${src}/${f}`).resize({ width: 1400, withoutEnlargement: true }).webp({ quality: 82 }).toFile(`${out}/${name}.webp`);
  const small = await sharp(`${src}/${f}`).resize({ width: 640 }).webp({ quality: 78 }).toFile(`${out}/${name}-640.webp`);
  manifest[name] = { src: `/images/benchmarks/${name}.webp`, width: info.width, height: info.height, small: `/images/benchmarks/${name}-640.webp`, smallWidth: small.width };
}
writeFileSync('src/data/benchmarks/images.json', `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`已处理 ${Object.keys(manifest).length} 张测试图`);
