export interface ProtocolPage {
  slug: string;
  name: string;
  match: string;
  h1: string;
  title: string;
  description: string;
  intro: string;
  sections: { h: string; p: string }[];
  clientNote: string;
  source: { title: string; url: string };
}

export const PROTOCOLS: ProtocolPage[] = [
  { slug: 'shadowsocks', name: 'Shadowsocks', match: 'Shadowsocks', h1: 'Shadowsocks（SS）机场订阅', title: 'SS机场订阅与Shadowsocks订阅说明', description: 'Shadowsocks 协议的工作方式、加密方法差异、订阅链接形式，以及本站收录中资料列出 SS 的机场品牌。', intro: 'Shadowsocks 是发布时间早、实现广泛的加密代理协议，很多客户端都能识别。', sections: [{ h: '工作方式', p: '客户端与服务器使用预共享密钥加密数据，协议本身结构简单、开销较小。' }, { h: '加密方法与版本', p: '现代实现推荐 AEAD 类加密方法；Shadowsocks 2022 是新规范，旧客户端可能无法连接。' }, { h: '订阅中的表现', p: '节点常以 ss:// 链接或 Clash YAML 中的 ss 类型出现。链接内含密钥，不能公开。' }], clientNote: '多数主流客户端支持，但 2022 版加密需确认客户端版本。', source: { title: 'Shadowsocks 官方站点', url: 'https://shadowsocks.org/' } },
  { slug: 'vless', name: 'VLESS', match: 'VLESS', h1: 'VLESS机场订阅', title: 'VLESS机场订阅与VLESS订阅链接', description: '了解 VLESS 协议特点、与传输层安全的组合方式、客户端要求，以及资料列出 VLESS 的机场订阅品牌。', intro: 'VLESS 是 Xray / V2Ray 生态中的轻量协议，加密通常交给外层的 TLS 或 REALITY。', sections: [{ h: '为什么要看外层', p: '仅写“VLESS”无法说明传输与安全层，不同组合对客户端版本要求不同。' }, { h: '与旧客户端', p: '原版 Clash 内核不支持 VLESS，需使用 Mihomo、Xray 或 sing-box 等内核。' }, { h: '订阅中的表现', p: '节点以 vless:// 链接或配置中的 vless 类型出现。' }], clientNote: '选择客户端时确认内核支持节点使用的传输方式与流控参数。', source: { title: 'Xray-core 项目', url: 'https://github.com/XTLS/Xray-core' } },
  { slug: 'reality', name: 'REALITY', match: 'REALITY', h1: 'REALITY技术与VLESS REALITY订阅', title: 'REALITY机场订阅与VLESS REALITY订阅', description: 'REALITY 传输安全技术的基本概念、客户端要求与参数匹配问题，以及资料中明确列出 REALITY 的机场品牌。', intro: 'REALITY 是 Xray 项目提出的安全层方案，常与 VLESS 组合使用。本站只在品牌资料明确写出时标记支持。', sections: [{ h: '它解决什么', p: '它改变了 TLS 握手阶段的实现方式，不需要服务端为代理域名单独配置证书。' }, { h: '参数匹配', p: '公钥、短 ID、服务器名称等参数必须与服务端一致，订阅格式转换时丢字段会直接连不上。' }, { h: '不能推断', p: '列出 VLESS 不等于使用 REALITY。需要 VLESS + REALITY 时应核对资料原文。' }], clientNote: '需要较新的 Xray、Mihomo 或 sing-box 内核。', source: { title: 'REALITY 项目', url: 'https://github.com/XTLS/REALITY' } },
  { slug: 'trojan', name: 'Trojan', match: 'Trojan', h1: 'Trojan机场订阅', title: 'Trojan机场订阅与协议说明', description: 'Trojan 协议基于 TLS 的工作方式、证书与域名注意事项，以及本站资料中列出 Trojan 的机场订阅品牌。', intro: 'Trojan 在 TLS 连接内传输代理数据，依赖域名与证书配置。', sections: [{ h: '依赖 TLS', p: '证书过期、域名解析异常或本机时间错误都会导致握手失败。' }, { h: '客户端', p: 'Mihomo、sing-box、v2rayN、Shadowrocket 等常见客户端支持。' }, { h: '安全提示', p: '不要为了连通而长期开启跳过证书验证。' }], clientNote: '检查节点是否要求特定传输方式（如 WebSocket、gRPC）。', source: { title: 'Trojan 协议项目', url: 'https://github.com/trojan-gfw/trojan' } },
  { slug: 'vmess', name: 'VMess', match: 'VMess', h1: 'VMess机场订阅', title: 'VMess机场订阅与协议说明', description: 'VMess 协议的认证特点、时间同步要求与订阅形式，并如实说明本站当前收录资料中是否有品牌列出 VMess。', intro: 'VMess 是 V2Ray 早期的主要协议，目前很多服务转向其他协议。', sections: [{ h: '时间要求', p: '认证与时间相关，设备时间偏差过大时会连接失败。' }, { h: '订阅中的表现', p: '常见为 vmess:// 加 Base64 编码的 JSON。' }, { h: '现状', p: '是否仍提供 VMess 节点由服务商决定，以其公开资料为准。' }, { h: '选购提示', p: '如果你手上的旧设备只支持 VMess，购买前应直接询问品牌是否还有该类节点，并确认能否取得第三方订阅。本站不会因为某品牌使用同一生态的 VLESS，就推断它同时提供 VMess。' }], clientNote: '主流客户端大多兼容。', source: { title: 'V2Ray 项目', url: 'https://github.com/v2fly/v2ray-core' } },
  { slug: 'hysteria2', name: 'Hysteria2', match: 'Hysteria2', h1: 'Hysteria2机场订阅', title: 'Hysteria2机场订阅与协议说明', description: 'Hysteria2 基于 QUIC 的传输特点、网络环境限制与客户端要求，以及资料列出 Hysteria2 的机场订阅。', intro: 'Hysteria2 基于 QUIC（UDP），在丢包环境中的表现与 TCP 类协议不同。', sections: [{ h: '依赖 UDP', p: '部分网络限制或降级 UDP，此时节点可能无法连接。' }, { h: '带宽参数', p: '客户端填写远超实际的带宽值并不会提升速度。' }, { h: '客户端', p: '需要支持 Hysteria2 的内核版本。' }, { h: '选购提示', p: '购买前先在自己常用的网络确认 UDP 是否通畅，例如家庭宽带、公司网络和手机流量分别尝试。若某个网络下完全无法连接，而 TCP 类节点正常，优先考虑网络对 UDP 的限制，而不是节点故障。' }], clientNote: '原版 Clash 内核不支持。', source: { title: 'Hysteria 官方文档', url: 'https://v2.hysteria.network/' } },
];
