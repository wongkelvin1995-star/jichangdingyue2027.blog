export const MAIN_NAV = [
  { href: '/subscriptions/', label: '订阅目录' },
  { href: '/pricing/', label: '套餐价格' },
  { href: '/clients/', label: '客户端' },
  { href: '/protocols/', label: '协议' },
  { href: '/reports/', label: '实测' },
  { href: '/tools/', label: '工具' },
  { href: '/guides/', label: '知识' },
  { href: '/faq/', label: 'FAQ' },
];

export const CATEGORY_LINKS = [
  { href: '/subscriptions/stable/', label: '稳定机场订阅' },
  { href: '/subscriptions/budget/', label: '便宜机场订阅' },
  { href: '/subscriptions/value/', label: '性价比机场订阅' },
  { href: '/subscriptions/dedicated/', label: '专线机场订阅' },
  { href: '/subscriptions/monthly/', label: '月付机场订阅' },
  { href: '/subscriptions/annual/', label: '年付机场订阅' },
  { href: '/subscriptions/high-traffic/', label: '大流量机场订阅' },
  { href: '/subscriptions/pay-as-you-go/', label: '按量及不限时订阅' },
];

export const TOOL_LINKS = [
  { href: '/finder/', label: '订阅套餐匹配', desc: '按预算、流量、客户端与协议过滤套餐' },
  { href: '/compare/', label: '多品牌订阅比较', desc: '最多并排比较 4 个品牌的关键条件' },
  { href: '/tools/cost-calculator/', label: '月付与长周期成本', desc: '算清年付省多少、几个月回本' },
  { href: '/tools/per-gb/', label: '每 GB 流量成本', desc: '把不同周期的套餐换算到同一单位' },
  { href: '/tools/traffic-calculator/', label: '每月流量需求', desc: '按使用时长估算每月需要多少 GB' },
  { href: '/tools/coupon/', label: '优惠价格计算', desc: '输入原价与折扣得出实付金额' },
  { href: '/tools/renewal-date/', label: '续费与重置日期', desc: '推算到期日和流量重置日' },
  { href: '/tools/compatibility/', label: '客户端兼容性查询', desc: '按客户端查看各品牌订阅支持状态' },
  { href: '/tools/protocols/', label: '协议兼容性查询', desc: '协议对应哪些品牌和客户端' },
  { href: '/tools/format-check/', label: '订阅格式本地检查', desc: '在浏览器内识别格式，不上传内容' },
  { href: '/tools/ip/', label: 'IP 地址查询', desc: '查看当前访问本站使用的出口 IP' },
  { href: '/tools/connection/', label: '浏览器连接检测', desc: '测量到本站的请求耗时与网络信息' },
];

export const FOOTER = [
  { title: '订阅分类', links: CATEGORY_LINKS },
  { title: '客户端与设备', links: [
    { href: '/clients/clash/', label: 'Clash 机场订阅' }, { href: '/clients/v2rayn/', label: 'v2rayN 机场订阅' },
    { href: '/clients/shadowrocket/', label: 'Shadowrocket 订阅' }, { href: '/clients/sing-box/', label: 'sing-box 订阅' },
    { href: '/devices/windows/', label: 'Windows' }, { href: '/devices/ios/', label: 'iOS' },
    { href: '/devices/android/', label: '安卓' }, { href: '/devices/macos/', label: 'macOS' },
  ] },
  { title: '知识与帮助', links: [
    { href: '/guides/what-is-subscription/', label: '机场订阅是什么' }, { href: '/guides/how-to-choose/', label: '机场订阅怎么选' },
    { href: '/articles/', label: '文章中心' }, { href: '/troubleshooting/', label: '订阅故障' },
    { href: '/faq/', label: '常见问题' }, { href: '/search/', label: '站内搜索' },
  ] },
  { title: '关于本站', links: [
    { href: '/about/', label: '关于本站' }, { href: '/methodology/', label: '推荐与评估标准' },
    { href: '/editorial-policy/', label: '编辑与商业合作说明' }, { href: '/contact/', label: '联系与纠错' },
    { href: '/privacy/', label: '隐私政策' }, { href: '/terms/', label: '使用条款' },
  ] },
];
