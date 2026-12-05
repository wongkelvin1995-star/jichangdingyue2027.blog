# 部署指南（需站长账号，尚未执行）

## 1. GitHub

公开仓库不包含 `imports/` 和内部报告（见 `.gitignore`），这些只保存在本机，请自行备份。首次推送步骤如下（已完成时可跳过）。

```powershell
git init -b main
```

```powershell
git add -A
```

```powershell
git commit -m "init: airport subscription 2027"
```

随后按 GitHub 给出的地址添加远程并推送。

## 2. Cloudflare Pages

| 设置 | 值 |
|---|---|
| 框架 | Astro |
| 构建命令 | `npm run build` |
| 输出目录 | `dist` |
| 环境变量 | `NODE_VERSION=24`（须满足 `>=22.23.4`） |
| 可选变量 | `PUBLIC_BING_VERIFY`、`PUBLIC_GOOGLE_VERIFY`、`PUBLIC_CONTACT_EMAIL` |

云端 Linux 构建未实际验证过。

## 3. 域名与唯一 URL

- 绑定 `jichangdingyue2027.blog`，开启 Always Use HTTPS。
- 添加 `www`，用 Redirect Rules 将 `www.jichangdingyue2027.blog/*` 301 到根域对应路径。
- 在 Redirect Rules / Bulk Redirects 中把 `*.pages.dev` 301 到正式域名。

## 4. 上线检查

首页与任意内页 200；不存在路径返回 404；`/robots.txt`、`/sitemap.xml`、`/search/`、`/tools/ip/` 正常；http 与 www 单跳 301。

## 5. 搜索引擎

- Bing Webmaster Tools 验证：用 `PUBLIC_BING_VERIFY` meta，或把 Bing 下载的 `BingSiteAuth.xml` 放入 `public/`（格式示例见 `BingSiteAuth.example.xml`）。
- 提交 `https://jichangdingyue2027.blog/sitemap.xml`。
- IndexNow：密钥文件已在 `public/`。部署成功后：

```powershell
npm run build
```

```powershell
npm run indexnow -- --submit
```

脚本把提交状态记在 `.indexnow-state.json`，之后只提交变化页面。请在固定的一台机器上运行。

## 6. 上线后

用 Lighthouse / PageSpeed 复测线上性能；在 Bing Webmaster Tools 观察抓取、收录与查询词。
