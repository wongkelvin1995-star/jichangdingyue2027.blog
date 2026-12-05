import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string(),
    description: z.string().min(50),
    path: z.string().regex(/^\/(articles|guides|troubleshooting)\/[a-z0-9-]+\/$/),
    category: z.enum(['基础', '客户端', '协议', '价格', '设备', '故障', '安全']),
    order: z.number(),
    published: z.string(),
    updated: z.string(),
    author: z.string(),
    keywords: z.array(z.string()).default([]),
    related: z.array(z.string()).default([]),
    sources: z.array(z.object({ title: z.string(), url: z.url() })).default([]),
    faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
  }),
});

export const collections = { articles };
