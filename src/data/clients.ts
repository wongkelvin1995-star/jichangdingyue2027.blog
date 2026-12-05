export interface ClientInfo {
  id: string;
  name: string;
  platforms: string;
  os: string[];
  official: string;
  officialLabel: string;
  format: string;
  protocols: string;
  status: string;
}

export const CLIENTS: ClientInfo[] = [
  { id: 'clash', name: 'Clash（原版内核及 Clash for Windows）', platforms: 'Windows / macOS / Linux 等', os: ['windows', 'macos', 'linux'], official: 'https://github.com/MetaCubeX/mihomo', officialLabel: '社区延续内核 Mihomo', format: 'Clash YAML', protocols: '原版不支持 VLESS、REALITY、Hysteria2', status: '原项目已于 2023 年停止维护，建议改用基于 Mihomo 的客户端' },
  { id: 'clash-verge', name: 'Clash Verge Rev', platforms: 'Windows / macOS / Linux', os: ['windows', 'macos', 'linux'], official: 'https://github.com/clash-verge-rev/clash-verge-rev', officialLabel: 'GitHub 项目', format: 'Clash / Mihomo YAML', protocols: '取决于内置 Mihomo 内核', status: '社区维护中，版本以项目发布页为准' },
  { id: 'mihomo', name: 'Mihomo', platforms: '跨平台内核，含路由器', os: ['windows', 'macos', 'linux', 'android', 'router'], official: 'https://github.com/MetaCubeX/mihomo', officialLabel: 'GitHub 项目', format: 'Clash 兼容 YAML', protocols: 'Shadowsocks、VMess、VLESS（含 REALITY）、Trojan、Hysteria2 等', status: '社区维护中' },
  { id: 'v2rayn', name: 'v2rayN', platforms: 'Windows / macOS / Linux', os: ['windows', 'macos', 'linux'], official: 'https://github.com/2dust/v2rayN', officialLabel: 'GitHub 项目', format: '节点链接列表订阅', protocols: '依内核支持 Shadowsocks、VMess、VLESS、Trojan、Hysteria2 等', status: '维护中' },
  { id: 'v2rayng', name: 'v2rayNG', platforms: 'Android', os: ['android'], official: 'https://github.com/2dust/v2rayNG', officialLabel: 'GitHub 项目', format: '节点链接列表订阅', protocols: '依内核版本，以项目说明为准', status: '维护中' },
  { id: 'shadowrocket', name: 'Shadowrocket（小火箭）', platforms: 'iOS / iPadOS', os: ['ios'], official: 'https://apps.apple.com/us/app/shadowrocket/id932747118', officialLabel: 'App Store', format: '节点链接订阅及部分配置格式', protocols: 'Shadowsocks、VMess、VLESS、Trojan、Hysteria2 等，以应用版本为准', status: '付费应用，上架地区有限' },
  { id: 'sing-box', name: 'sing-box', platforms: '跨平台内核与官方图形客户端', os: ['windows', 'macos', 'linux', 'android', 'ios', 'router'], official: 'https://sing-box.sagernet.org/', officialLabel: '官方文档', format: 'sing-box JSON', protocols: 'Shadowsocks、VMess、VLESS（含 REALITY）、Trojan、Hysteria2 等', status: '维护中；配置格式随版本有变化' },
  { id: 'flclash', name: 'FlClash', platforms: 'Windows / macOS / Linux / Android', os: ['windows', 'macos', 'linux', 'android'], official: 'https://github.com/chen08209/FlClash', officialLabel: 'GitHub 项目', format: 'Clash / Mihomo YAML', protocols: '取决于内置内核', status: '以项目发布页为准' },
  { id: 'hiddify', name: 'Hiddify', platforms: '多平台', os: ['windows', 'macos', 'linux', 'android', 'ios'], official: 'https://github.com/hiddify/hiddify-app', officialLabel: 'GitHub 项目', format: '多种订阅格式', protocols: '以项目说明为准', status: '以项目发布页为准' },
  { id: 'surge', name: 'Surge', platforms: 'iOS / macOS', os: ['ios', 'macos'], official: 'https://nssurge.com/', officialLabel: '官方网站', format: 'Surge 配置', protocols: '协议范围以官方手册为准，不要默认支持 VLESS', status: '商业软件' },
  { id: 'quantumult-x', name: 'Quantumult X', platforms: 'iOS', os: ['ios'], official: 'https://apps.apple.com/us/app/quantumult-x/id1443988620', officialLabel: 'App Store', format: '专用订阅与配置', protocols: '以应用当前版本说明为准', status: '付费应用' },
  { id: 'stash', name: 'Stash', platforms: 'iOS / macOS 等 Apple 平台', os: ['ios', 'macos'], official: 'https://stash.ws/', officialLabel: '官方网站', format: 'Clash 兼容配置', protocols: '以官方文档为准', status: '商业软件' },
  { id: 'loon', name: 'Loon', platforms: 'iOS', os: ['ios'], official: 'https://apps.apple.com/us/app/loon/id1373567447', officialLabel: 'App Store', format: '专用配置与节点订阅', protocols: '以应用当前版本说明为准', status: '付费应用' },
];

export interface ClientPage {
  slug: string;
  h1: string;
  title: string;
  description: string;
  ids: string[];
  intro: string;
  points: { h: string; p: string }[];
  article?: { href: string; label: string };
}

export const CLIENT_PAGES: ClientPage[] = [
  { slug: 'clash', h1: 'Clash机场订阅：支持情况与格式说明', title: 'Clash机场订阅与Clash订阅链接兼容性', description: '查看哪些机场订阅资料明确支持 Clash 导入、哪些需联系客服，了解原版 Clash 停止维护后的选择与订阅格式要求。', ids: ['clash'], intro: '“支持 Clash”需要两个条件同时成立：品牌允许第三方订阅，并能提供 Clash / Mihomo 可读取的配置。', points: [{ h: '原版已停止维护', p: '原版 Clash 内核与 Clash for Windows 在 2023 年停止维护。仍在使用的用户应注意协议支持落后与安全更新缺失，社区主流是基于 Mihomo 内核的客户端。' }, { h: '协议要对得上', p: '原版内核不支持 VLESS。若节点为 VLESS 或 REALITY，需要使用支持它们的 Mihomo 系客户端。' }], article: { href: '/articles/choose-clash-subscription/', label: '如何选择支持 Clash 订阅的机场' } },
  { slug: 'v2rayn', h1: 'v2rayN机场订阅：能否导入要看什么', title: 'v2rayN机场订阅与订阅链接兼容性', description: '整理 v2rayN 订阅格式要求与本站收录品牌的确认情况，资料未明确的品牌标记为资料不足，购买前请向客服核实。', ids: ['v2rayn'], intro: '本次收录的品牌资料中，没有一家明确点名支持 v2rayN。提供通用订阅或使用 VLESS 并不能自动推断兼容，请向品牌核实后再购买。', points: [{ h: '订阅分组', p: 'v2rayN 以订阅分组管理链接，更新分组后节点进入列表。' }, { h: '内核匹配', p: '不同协议由不同内核处理，客户端版本过旧可能导致节点无法启动。' }], article: { href: '/articles/choose-v2rayn-subscription/', label: '如何选择适合 v2rayN 的机场订阅' } },
  { slug: 'v2rayng', h1: 'v2rayNG订阅：安卓端兼容说明', title: 'v2rayNG机场订阅链接与教程要点', description: 'v2rayNG 是安卓端常用订阅客户端。了解其订阅添加方式、与 v2rayN 的区别，以及品牌资料中的确认情况。', ids: ['v2rayng'], intro: 'v2rayNG 运行在 Android 上。当前收录资料没有品牌明确点名 v2rayNG，兼容状态统一按资料不足处理。', points: [{ h: '添加方式', p: '在订阅分组设置中添加链接并更新订阅，节点会出现在主列表。' }, { h: '来源核验', p: '只从项目发布页或可信应用商店安装。' }], article: { href: '/articles/v2rayng-vs-v2rayn/', label: 'v2rayNG 与 v2rayN 的区别' } },
  { slug: 'shadowrocket', h1: 'Shadowrocket机场订阅（小火箭订阅）', title: 'Shadowrocket机场订阅与小火箭订阅链接', description: '查看资料明确支持 Shadowrocket（小火箭）导入的机场订阅，了解订阅添加要点、App Store 获取方式与注意事项。', ids: ['shadowrocket'], intro: 'Shadowrocket 是 iOS 常用的付费代理客户端，需从 App Store 获取。', points: [{ h: '不要使用共享账号', p: '他人提供的共享 Apple 账户存在锁机和数据风险。' }, { h: '订阅更新', p: '更新失败时先确认链接是否被重置、套餐是否在有效期内。' }], article: { href: '/articles/shadowrocket-subscription-guide/', label: 'Shadowrocket 机场订阅选购指南' } },
  { slug: 'clash-verge', h1: 'Clash Verge订阅与Clash Verge Rev', title: 'Clash Verge Rev订阅兼容性', description: 'Clash Verge Rev 是常见的桌面端 Mihomo 图形客户端。查看支持第三方订阅的品牌确认情况与导入注意点。', ids: ['clash-verge'], intro: '原版 Clash Verge 已不再由原作者维护，目前常用的是社区分支 Clash Verge Rev。', points: [{ h: '导入', p: '在订阅（Profiles）页添加链接，配置由内核解析。' }, { h: '系统代理与 TUN', p: '两种接管方式影响范围不同，开启 TUN 可能需要额外权限。' }], article: { href: '/articles/clash-subscription-format/', label: 'Clash 订阅格式与兼容性知识' } },
  { slug: 'mihomo', h1: 'Mihomo订阅：Clash Meta内核兼容说明', title: 'Mihomo订阅与Clash Meta订阅', description: 'Mihomo（原 Clash Meta）支持多种新协议。了解订阅配置要求，以及哪些机场资料提到 Mihomo 客户端。', ids: ['mihomo'], intro: 'Mihomo 是 Clash 配置体系的主要延续内核，常被其他图形客户端内置。', points: [{ h: '新协议支持', p: '支持 VLESS、REALITY、Hysteria2 等原版不支持的协议。' }, { h: '路由器场景', p: '可部署在软路由上，但需要品牌允许订阅导入。' }] },
  { slug: 'sing-box', h1: 'sing-box机场订阅兼容性', title: 'sing-box机场订阅链接与教程要点', description: '了解 sing-box 的 JSON 配置订阅要求、版本差异，以及资料明确支持 sing-box 导入的机场订阅。', ids: ['sing-box'], intro: 'sing-box 使用独立的 JSON 配置结构，版本升级时部分字段会调整。', points: [{ h: '格式匹配', p: '需要服务端提供 sing-box 配置，或客户端能解析节点链接。' }, { h: '版本', p: '旧配置在新版本可能报废弃字段错误，以官方迁移文档为准。' }], article: { href: '/articles/sing-box-compatibility/', label: 'sing-box 机场订阅兼容性解析' } },
  { slug: 'other', h1: '其他订阅客户端：FlClash、Hiddify、Surge等', title: 'FlClash、Hiddify、Surge、Stash、Loon订阅', description: '汇总 FlClash、Hiddify、Surge、Quantumult X、Stash、Loon 等订阅客户端的平台、格式、官方渠道与维护说明。', ids: ['flclash', 'hiddify', 'surge', 'quantumult-x', 'stash', 'loon'], intro: '这些客户端在当前收录的品牌资料中没有被逐一点名，兼容状态以向品牌确认为准。', points: [{ h: '按平台选择', p: '先确定系统，再看订阅格式是否匹配。' }, { h: '付费软件', p: '商业客户端购买前先确认品牌能提供对应格式。' }] },
];
