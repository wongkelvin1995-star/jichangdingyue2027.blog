# 订阅数据 Schema

类型定义：`src/types/index.ts`。数据文件：`src/data/airports/<slug>.json`（自动生成，勿手改）。

| 字段 | 含义 | 来源 |
|---|---|---|
| id / slug / order | 档案编号 AS27-NN、URL、编辑顺序 | curation |
| name / nameEn / aliases | 名称 | curation |
| summary / pros / limits / audience | 简介、优点、限制、人群 | curation |
| promoUrl / officialSite | 推广链接、官网 | MD / curation |
| positioning / founded | 定位、成立时间 | MD |
| subscription.status | supported / partial / contact / official-only / unknown | curation |
| subscription.discouraged / note / howTo / scope | 不推荐标记、说明、获取方式、范围 | curation |
| clients{id} | yes / plan / contact / no / unknown | curation |
| protocols / lineType / regions / regionCounts / multiplier | 网络信息 | MD |
| plans[] | name、group(cycle/annualPack/traffic/custom)、trafficGB、prices、note、couponEligible(true/false/null) | MD |
| longTermRules / trafficRules | 长周期与流量规则原文 | MD |
| devices / systemsText / os | 设备与系统 | MD / curation |
| payment / refund / trial / support / supportHours | 售后与支付 | MD |
| coupon | code、rate(可为 null)、appliesTo、excludes、limit | MD |
| benchmarks[] | type、title、when、date、slot、summary、regions、details、pending | MD |
| source / verifiedAt | 来源、核查日期 | curation |

价格单位为人民币；1.8 TB 按 1800 GB 记录。订阅额外收费、订阅有效期、订阅更新频率当前资料均未提供，未建值。
