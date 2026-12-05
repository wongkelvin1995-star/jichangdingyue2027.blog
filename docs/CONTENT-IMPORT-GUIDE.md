# 机场 MD 导入指南

1. 把资料保存为 `imports/airport-md/<slug>.md`（UTF-8），沿用现有的“一、基本信息 …… 十、节点测速与实测”结构和 `字段：值` 写法。
2. 在 `imports/curation.json` 添加或修改条目。这里存放需要人工判断的内容：顺序、订阅状态、客户端依据、简介、优缺点、适用人群、冲突记录，并更新 `verifiedAt`。
3. 运行：

```powershell
npm run import
```

```powershell
npm run verify
```

套餐行格式示例：

```text
周期套餐：
  名称：100 GB/月，月付 ¥20｜季付 ¥57｜年付 ¥204
年付小包：
  名称：70 GB/月，¥99/年（每 30 天刷新）
不限时流量包（流量不过期，用完为止）：
  名称：150 GB，¥199
```

注意：

- 解析不到的字段保持为空，页面显示“资料未说明”。导入后请对照原文抽查价格。
- 订阅状态与客户端兼容性**不会**自动推断，必须依据资料原文填写。
- 资料互相矛盾时写入该品牌的 `conflicts`，不要挑对推广有利的数字。
- 导入文件中不得包含订阅地址、节点链接、Token 或账号。
- 新增品牌后同步调整 `tests/logic.test.ts` 中的顺序断言。

新文章放入 `src/content/articles/`，frontmatter 字段见 `src/content.config.ts`，`path` 决定 URL。
