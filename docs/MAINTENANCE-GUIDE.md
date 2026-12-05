# 维护指南

## 价格或政策变化

改对应 `imports/airport-md/<slug>.md`，必要时改 `curation.json`，更新 `verifiedAt`，然后 `npm run import`、`npm run verify`。

## 手写内容中的固定事实

以下位置不是自动生成，品牌变化时需同步：

- `src/pages/index.astro` 的“最新情报”和“订阅获取方式”
- `src/data/devices.ts` 的 iOS 提示
- `src/data/clients.ts` 的 v2rayN / v2rayNG 说明
- `src/data/faq.ts`
- `src/pages/privacy.astro` 的更新日期
- `docs/CLIENT-COMPATIBILITY-GUIDE.md`

## 定期事项

| 频率 | 事项 |
|---|---|
| 每次发布 | `npm run verify` 后部署，再跑 IndexNow |
| 每月 | 核对价格、优惠码、推广链接可用性 |
| 每季度 | 客户端官方链接与维护状态；依赖安全更新 |

## 注意

- `src/data/airports/*.json` 为生成物，不要手改。
- 增加分析脚本前先更新隐私政策。
- 浪网图到位后按 BENCHMARK-IMPORT-GUIDE.md 导入，图片会自动出现在报告页。
