# SEO 自动检查报告

由 `npm run seo:audit` 对 dist/ 构建产物生成。

| 指标 | 结果 |
|---|---|
| HTML 页面 | 132 |
| 可索引页面 | 129 |
| Sitemap URL | 129 |
| 检查的站内链接与资源 | 8971 |
| 错误 | 0 |
| 提示 | 0 |

检查项：唯一 H1、Title / Description / H1 去重、Canonical、zh-CN、乱码与异常输出、正文长度、图片 alt、JSON-LD 语法、站内链接与锚点、推广链接 sponsored、订阅链接泄露、Sitemap 一致性、robots 与 404。

## 错误

无

## 提示

无

## 说明

本报告只验证站点自身技术项，不代表 Bing 收录或排名结果。Lighthouse、Core Web Vitals 与线上状态码需部署后实测。

## noindex 页面

- /404.html
- /contact/
- /search/
