import { useState } from 'react';
import type { Brand } from '../../types';
import { DEFAULT_CRITERIA, match, type Criteria, type MatchResult } from '../../lib/matching';
import { SUB_STATUS } from '../../lib/labels';

const OPTIONS: { key: keyof Criteria; label: string; options: [string, string][] }[] = [
  { key: 'cycle', label: '订阅周期', options: [['any', '不限（周期类）'], ['monthly', '月付'], ['quarterly', '季付'], ['semiannual', '半年付'], ['annual', '年付'], ['once', '一次性不限时']] },
  { key: 'os', label: '操作系统 / 设备', options: [['', '不限'], ['windows', 'Windows'], ['macos', 'macOS'], ['android', 'Android'], ['ios', 'iOS'], ['linux', 'Linux'], ['router', '路由器']] },
  { key: 'client', label: '第三方客户端要求', options: [['', '不限'], ['clash', 'Clash'], ['clash-verge', 'Clash Verge Rev'], ['mihomo', 'Mihomo'], ['v2rayn', 'v2rayN'], ['v2rayng', 'v2rayNG'], ['shadowrocket', 'Shadowrocket'], ['sing-box', 'sing-box']] },
  { key: 'protocol', label: '协议要求', options: [['', '不限'], ['Shadowsocks', 'Shadowsocks'], ['VLESS', 'VLESS'], ['VLESS+REALITY', 'VLESS + REALITY'], ['Trojan', 'Trojan'], ['Hysteria2', 'Hysteria2']] },
  { key: 'region', label: '节点地区偏好', options: [['', '不限'], ...['香港', '台湾', '日本', '新加坡', '美国', '韩国', '马来西亚', '英国', '德国', '法国'].map((r): [string, string] => [r, r])] },
  { key: 'line', label: '线路要求', options: [['', '不限'], ['IEPL', 'IEPL'], ['IPLC', 'IPLC']] },
  { key: 'payment', label: '支付方式', options: [['', '不限'], ['支付宝', '支付宝'], ['微信', '微信'], ['USDT', 'USDT']] },
];

const TOGGLES: [keyof Criteria, string][] = [
  ['needThirdParty', '必须支持第三方订阅'], ['acceptOfficialOnly', '接受仅官方客户端'], ['acceptContact', '接受联系客服领取订阅'], ['needRefund', '需要有退款渠道'],
];

const LEVEL = { full: ['完全匹配', 't-ok'], confirm: ['需向品牌确认', 't-warn'], excluded: ['不满足', 't-off'] } as const;

function Card({ r }: { r: MatchResult }) {
  const b = r.brand;
  const [label, tone] = LEVEL[r.level];
  return (
    <article className="card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3><a href={`/subscriptions/${b.slug}/`}>{b.name}</a></h3>
        <span className={`badge ${tone}`}>{label}</span>
      </div>
      {r.reasons.length > 0 && <p><strong>推荐原因：</strong>{r.reasons.join('；')}</p>}
      {r.toConfirm.length > 0 && <p><strong>需确认：</strong>{r.toConfirm.join('；')}</p>}
      {r.failed.length > 0 && <p><strong>未满足：</strong>{r.failed.join('；')}</p>}
      <p className="sub">协议：{b.protocols.join('、')}｜订阅：{SUB_STATUS[b.subscription.status].label}｜获取方式：{b.subscription.howTo}</p>
      {r.level !== 'excluded' && (
        <div className="foot">
          <a className="btn btn-ghost" href={`/subscriptions/${b.slug}/`}>品牌详情</a>
          <a className="btn btn-jade" href={b.promoUrl} target="_blank" rel="sponsored nofollow noopener noreferrer">购买入口（推广链接）</a>
        </div>
      )}
    </article>
  );
}

export default function Finder({ brands }: { brands: Brand[] }) {
  const [c, setC] = useState<Criteria>(DEFAULT_CRITERIA);
  const set = <K extends keyof Criteria>(k: K, v: Criteria[K]) => setC((prev) => ({ ...prev, [k]: v }));
  const results = match(brands, c);
  const ok = results.filter((r) => r.level !== 'excluded');
  const out = results.filter((r) => r.level === 'excluded');
  const numeric = (k: 'budget' | 'traffic' | 'devices', label: string, hint: string) => (
    <label className="field" key={k}>{label}
      <input type="number" min="0" inputMode="decimal" placeholder={hint} value={c[k] ?? ''} onChange={(e) => set(k, e.target.value === '' ? null : Number(e.target.value))} />
    </label>
  );
  return (
    <div className="space-y-6">
      <form className="card" onSubmit={(e) => e.preventDefault()}>
        <div className="form-grid">
          {numeric('budget', c.cycle === 'once' ? '总预算（元）' : '每月预算（元，按月均）', '例如 30')}
          {numeric('traffic', c.cycle === 'once' ? '需要总流量（GB）' : '每月流量（GB）', '例如 150')}
          {numeric('devices', '同时使用设备数', '例如 3')}
          {OPTIONS.map((o) => (
            <label className="field" key={o.key}>{o.label}
              <select value={String(c[o.key])} onChange={(e) => set(o.key, e.target.value as never)}>
                {o.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
          ))}
        </div>
        <div className="form-grid">
          {TOGGLES.map(([k, l]) => <label className="check" key={k}><input type="checkbox" checked={Boolean(c[k])} onChange={(e) => set(k, e.target.checked as never)} />{l}</label>)}
        </div>
        <div><button type="button" className="btn btn-ghost" onClick={() => setC(DEFAULT_CRITERIA)}>重置条件</button></div>
      </form>
      <p role="status" aria-live="polite"><strong>{ok.filter((r) => r.level === 'full').length}</strong> 个完全匹配，<strong>{ok.filter((r) => r.level === 'confirm').length}</strong> 个需确认，{out.length} 个不满足必要条件。先过滤必要条件，再按价格排序。</p>
      <h2>匹配结果</h2>
      <div className="grid gap-4 md:grid-cols-2">{ok.map((r) => <Card key={r.brand.slug} r={r} />)}</div>
      {out.length > 0 && <details><summary className="cursor-pointer py-3 font-semibold">查看不满足条件的 {out.length} 个品牌及原因</summary><div className="mt-3 grid gap-4 md:grid-cols-2">{out.map((r) => <Card key={r.brand.slug} r={r} />)}</div></details>}
    </div>
  );
}
