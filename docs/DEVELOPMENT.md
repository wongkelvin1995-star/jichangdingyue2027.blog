# 开发说明

https://jichangdingyue2027.blog/ 的静态网站源码。Astro + TypeScript（strict）+ Tailwind CSS + React Islands + Content Collections + Pagefind，目标托管 Cloudflare Pages。

## 常用命令

```powershell
npm install
```

```powershell
npm run dev
```

```powershell
npm run verify
```

| 命令 | 作用 |
|---|---|
| `npm run import` | 解析 `imports/airport-md/*.md` → `src/data/airports/` |
| `npm run images` | 测试图转 WebP |
| `npm run validate` | 数据校验，更新 `docs/DATA-VALIDATION-REPORT.md` |
| `npm run check` / `lint` / `test` | 类型检查 / ESLint / 单元测试 |
| `npm run build` | 校验 + 构建 + 搜索索引 + Sitemap |
| `npm run seo:audit` | 检查 dist 并更新 `docs/SEO-AUDIT.md` |
| `node scripts/seo-audit/keyword-map.mjs` | 更新关键词与 URL 清单 |
| `npm run indexnow` | IndexNow 演练；`npm run indexnow -- --submit` 实际提交 |

站内搜索只在 `npm run build` 之后（`npm run preview` 或线上）可用。

## 目录

- `imports/` 原始资料与人工整理项（`curation.json`）
- `src/data/` 结构化数据；`src/content/articles/` 文章（Markdown / MDX）
- `src/lib/` 价格、匹配、工具计算逻辑；`tests/` 单元测试
- `src/pages/` 路由；`docs/` 项目文档（部署步骤见 [DEPLOYMENT-GUIDE.md](DEPLOYMENT-GUIDE.md)）

原始资料目录 `imports/` 与内部报告只保存在站长本机，不在本仓库中；没有它们仍可构建网站，但无法执行 `npm run import` 和 `npm run images`。请自行备份。
