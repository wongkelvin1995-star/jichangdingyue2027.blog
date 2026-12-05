# 客户端兼容性维护指南

客户端清单与官方渠道：`src/data/clients.ts`。品牌状态：`imports/curation.json` 的 `clients`。

| 状态 | 何时使用 |
|---|---|
| yes | 资料点名该客户端可用或可导入 |
| plan | 资料写明仅指定套餐 |
| contact | 须联系客服获取 |
| no | 仅官方客户端或不发放订阅（导入脚本自动置为 no） |
| unknown | 其他所有情况 |

不得根据协议、"通用订阅"或同系内核推断未点名的客户端。

## 当前结论（资料核查 2026-12-03）

- 梯子云：Clash、Clash Verge、Shadowrocket、sing-box 已确认。
- 飞猫云：Clash、Shadowrocket；大佬云：Clash（两家均注明不推荐使用订阅链接）。
- 灵动云：Clash、Mihomo 需联系客服。
- 8 家仅官方客户端；8 家资料只写不推荐，无法确认。
- 没有品牌点名 v2rayN / v2rayNG。

匹配规则：要求第三方订阅或指定客户端时，“仅官方”和“无法确认”的品牌一律排除。

客户端维护状态建议每季度对照项目发布页复核。
