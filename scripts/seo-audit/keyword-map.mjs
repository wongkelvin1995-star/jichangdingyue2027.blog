// 生成 docs/SEO-KEYWORD-MAP.md 与 docs/URL-MAP.md（需先 npm run build）
import { writeFileSync } from 'node:fs';
import { pages } from './lib.mjs';

// [意图分组, 主要 URL, 关键词...]
const GROUPS = [
  ['核心订阅（首页）', '/', '机场订阅', '2027机场订阅', '机场订阅2027', '机场订阅服务', '机场订阅中心', '机场订阅网站'],
  ['品牌推荐与目录', '/subscriptions/', '机场订阅推荐', '机场订阅平台', '好用的机场订阅', '优质机场订阅', '机场订阅大全'],
  ['订阅链接理解', '/guides/subscription-links/', '机场订阅链接', '机场节点订阅', '机场订阅地址', '机场订阅链接是什么', '机场订阅链接在哪里', '机场订阅链接有效期'],
  ['购买与选择', '/guides/how-to-choose/', '机场订阅购买', '机场订阅指南', '机场订阅选择', '机场订阅怎么选', '机场订阅如何购买', '机场订阅注意事项'],
  ['稳定', '/subscriptions/stable/', '稳定机场订阅', '稳定节点订阅', '机场订阅稳定性'],
  ['低价', '/subscriptions/budget/', '便宜机场订阅'],
  ['性价比', '/subscriptions/value/', '性价比机场订阅'],
  ['Clash 订阅', '/clients/clash/', 'Clash机场订阅', 'Clash订阅', 'Clash订阅链接', 'Clash节点订阅', 'Clash订阅地址', 'Clash订阅兼容性'],
  ['Clash 选购', '/articles/choose-clash-subscription/', 'Clash订阅推荐', 'Clash订阅套餐', 'Clash订阅购买'],
  ['Clash 格式与使用', '/articles/clash-subscription-format/', 'Clash订阅教程', 'Clash订阅导入', 'Clash订阅更新', 'Clash订阅格式', 'Clash订阅配置', 'Clash订阅使用指南'],
  ['订阅失败', '/troubleshooting/subscription-failed/', 'Clash订阅失败', 'v2rayN订阅失败', 'Shadowrocket订阅失败', '机场订阅失败', '机场订阅使用问题'],
  ['Clash Verge', '/clients/clash-verge/', 'Clash Verge订阅', 'Clash Verge Rev订阅'],
  ['Mihomo', '/clients/mihomo/', 'Clash Meta订阅', 'Mihomo订阅'],
  ['v2rayN', '/clients/v2rayn/', 'v2rayN机场订阅', 'v2rayN订阅', 'v2rayN订阅链接', 'v2rayN节点订阅', 'v2rayN订阅地址', 'v2rayN订阅导入', 'v2rayN订阅更新', 'V2Ray机场订阅', 'V2Ray订阅链接', 'V2Ray节点订阅', 'v2rayN订阅兼容性'],
  ['v2rayN 选购与教程', '/articles/choose-v2rayn-subscription/', 'v2rayN订阅推荐', 'v2rayN订阅教程', 'V2Ray订阅推荐', 'V2Ray订阅格式', 'V2Ray订阅使用指南'],
  ['v2rayNG', '/clients/v2rayng/', 'v2rayNG机场订阅', 'v2rayNG订阅链接', 'v2rayNG订阅教程'],
  ['Shadowrocket / 小火箭', '/clients/shadowrocket/', 'Shadowrocket机场订阅', 'Shadowrocket订阅', 'Shadowrocket订阅链接', 'Shadowrocket节点订阅', 'Shadowrocket订阅导入', 'Shadowrocket订阅更新', '小火箭机场订阅', '小火箭订阅', '小火箭订阅链接', '小火箭节点订阅', '小火箭订阅地址'],
  ['小火箭选购与教程', '/articles/shadowrocket-subscription-guide/', 'Shadowrocket订阅推荐', 'Shadowrocket订阅教程', '小火箭订阅推荐', '小火箭订阅教程'],
  ['iOS', '/devices/ios/', 'iOS机场订阅', '苹果机场订阅', 'iPhone机场订阅', 'iPad机场订阅'],
  ['苹果客户端指南', '/articles/ios-subscription-guide/', '苹果客户端订阅指南'],
  ['Shadowsocks', '/protocols/shadowsocks/', 'Shadowsocks机场订阅', 'Shadowsocks订阅', 'SS机场订阅', 'SS节点订阅'],
  ['VLESS', '/protocols/vless/', 'VLESS机场订阅', 'VLESS订阅'],
  ['REALITY', '/protocols/reality/', 'REALITY机场订阅', 'VLESS REALITY订阅'],
  ['Trojan', '/protocols/trojan/', 'Trojan机场订阅'],
  ['VMess', '/protocols/vmess/', 'VMess机场订阅'],
  ['Hysteria2', '/protocols/hysteria2/', 'Hysteria2机场订阅'],
  ['sing-box', '/clients/sing-box/', 'sing-box机场订阅', 'sing-box订阅链接', 'sing-box订阅教程'],
  ['其他客户端', '/clients/other/', 'FlClash订阅', 'Hiddify订阅', 'Surge机场订阅', 'Quantumult X订阅', 'Stash机场订阅', 'Loon机场订阅'],
  ['价格与套餐', '/pricing/', '机场订阅价格', '机场订阅多少钱', '机场订阅套餐', '机场订阅费用', '机场订阅价格比较', '机场订阅套餐对比', '机场订阅优惠', '机场订阅优惠码'],
  ['月付', '/subscriptions/monthly/', '月付机场订阅'],
  ['季付与周期比较', '/articles/monthly-vs-annual-cost/', '季付机场订阅'],
  ['年付', '/subscriptions/annual/', '年付机场订阅'],
  ['不限时与按量', '/subscriptions/pay-as-you-go/', '不限时机场订阅', '一次性机场订阅', '按量付费机场订阅', '不限流量机场订阅'],
  ['大流量', '/subscriptions/high-traffic/', '大流量机场订阅', '500GB机场订阅', '200GB机场订阅'],
  ['100GB 够不够', '/articles/is-100gb-enough/', '100GB机场订阅'],
  ['成本计算', '/tools/cost-calculator/', '机场订阅成本计算', '机场订阅成本计算器'],
  ['专线', '/subscriptions/dedicated/', '专线机场订阅', 'IEPL机场订阅', 'IPLC机场订阅', '高端机场订阅'],
  ['专线与线路知识', '/articles/dedicated-vs-normal-lines/', '机场订阅线路比较', '机场订阅网络质量'],
  ['品牌背景', '/subscriptions/', '老牌机场订阅'],
  ['实测数据', '/reports/', '低延迟机场订阅', '高速机场订阅', '机场订阅测速', '机场订阅实测', '机场订阅延迟'],
  ['地区与节点', '/finder/', '香港节点订阅', '日本节点订阅', '新加坡节点订阅', '美国节点订阅', '台湾节点订阅', '机场订阅节点选择'],
  ['Windows', '/devices/windows/', 'Windows机场订阅', 'Windows订阅客户端', 'Windows 11机场订阅', '电脑机场订阅'],
  ['macOS', '/devices/macos/', 'macOS机场订阅', 'Mac机场订阅'],
  ['Android', '/devices/android/', 'Android机场订阅', '安卓机场订阅', '安卓订阅客户端', '手机机场订阅'],
  ['Linux', '/devices/linux/', 'Linux机场订阅'],
  ['路由器', '/devices/router/', '路由器机场订阅', 'OpenWrt机场订阅'],
  ['设备与兼容', '/devices/', '跨平台机场订阅', '机场订阅设备选择'],
  ['设备限制', '/articles/device-limits/', '多设备机场订阅', '机场订阅设备限制'],
  ['兼容查询', '/tools/compatibility/', '机场订阅客户端兼容', '机场订阅兼容性查询'],
  ['协议兼容', '/protocols/', '机场订阅协议兼容', '机场订阅协议'],
  ['新手基础', '/guides/what-is-subscription/', '机场订阅是什么', '机场订阅怎么用'],
  ['格式与配置', '/troubleshooting/cannot-import/', '机场订阅格式', '机场订阅配置', '机场订阅无法导入', '机场订阅格式错误'],
  ['流量规则', '/guides/traffic/', '机场订阅流量', '机场订阅流量重置'],
  ['续费与套餐变更', '/guides/renewal/', '机场订阅到期', '机场订阅续费', '机场订阅更换套餐'],
  ['退款支付客服', '/articles/refund-and-after-sales/', '机场订阅退款', '机场订阅支付方式', '机场订阅客服咨询'],
  ['安全隐私', '/guides/privacy/', '机场订阅安全性', '机场订阅隐私保护'],
  ['更新失败', '/troubleshooting/update-failed/', '机场订阅无法更新', '机场订阅更新失败'],
  ['链接失效', '/troubleshooting/link-expired/', '机场订阅链接失效', '机场订阅链接错误'],
  ['节点问题', '/troubleshooting/node-timeout/', '机场订阅无法连接', '机场订阅节点消失', '机场订阅节点超时'],
  ['流量异常', '/troubleshooting/traffic-abnormal/', '机场订阅流量异常'],
  ['流量计算', '/tools/traffic-calculator/', '机场订阅流量计算器'],
  ['筛选与匹配', '/finder/', '机场订阅套餐筛选', '机场订阅匹配工具'],
  ['品牌比较', '/compare/', '机场订阅品牌比较'],
  ['常见问题', '/faq/', '机场订阅常见问题'],
];

const built = pages('dist');
const urls = new Set(built.map((p) => p.url));
const all = GROUPS.flatMap(([, , ...k]) => k);
const dup = all.filter((k, i) => all.indexOf(k) !== i);
const missing = GROUPS.filter(([, u]) => !urls.has(u)).map(([, u]) => u);
if (all.length !== 200 || dup.length || missing.length) {
  console.error({ count: all.length, dup, missing });
  process.exit(1);
}
writeFileSync('docs/SEO-KEYWORD-MAP.md', `# SEO 关键词与 URL 映射（200 个）

由 \`node scripts/seo-audit/keyword-map.mjs\` 生成。优先级为内容规划权重，**不是已核实的 Bing 搜索量**。排名目标尚未实现，需部署后用 Bing Webmaster Tools 跟踪。

原则：一个搜索意图一个主 URL，同组关键词不另建页面。首页第一关键词为“机场订阅”。

| 意图分组 | 主要 URL | 关键词数 | 关键词 |
|---|---|---|---|
${GROUPS.map(([g, u, ...k]) => `| ${g} | ${u} | ${k.length} | ${k.join('、')} |`).join('\n')}
`);

writeFileSync('docs/URL-MAP.md', `# URL 清单

按构建产物生成。noindex 页面不进入 Sitemap。

| URL | 索引 | Title |
|---|---|---|
${built.sort((a, b) => a.url.localeCompare(b.url)).map((p) => `| ${p.url} | ${p.noindex ? '否' : '是'} | ${p.title.replace(/\|/g, '/')} |`).join('\n')}
`);
console.log(`关键词 ${all.length} 个，URL ${built.length} 个`);
