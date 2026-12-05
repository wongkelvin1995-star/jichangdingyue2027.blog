import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

export function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

export const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

export function pages(dist) {
  return walk(dist).filter((f) => f.endsWith('.html')).map((file) => {
    const html = readFileSync(file, 'utf8');
    const rel = relative(dist, file).split(sep).join('/');
    const url = `/${rel.replace(/index\.html$/, '')}`;
    return {
      file, url, html,
      title: html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '',
      description: html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '',
      canonical: html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? null,
      noindex: /<meta name="robots" content="noindex/.test(html),
      h1: [...html.matchAll(/<h1[\s>][\s\S]*?<\/h1>/g)].map((m) => strip(m[0])),
    };
  });
}
