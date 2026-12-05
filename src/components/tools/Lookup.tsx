import { useState } from 'react';
import type { Brand, CompatStatus } from '../../types';
import { COMPAT } from '../../lib/labels';
import { CLIENTS } from '../../data/clients';
import { PROTOCOLS } from '../../data/protocols';

const ORDER: CompatStatus[] = ['yes', 'plan', 'contact', 'unknown', 'no'];

export function Compatibility({ brands }: { brands: Brand[] }) {
  const [id, setId] = useState('clash');
  const info = CLIENTS.find((c) => c.id === id)!;
  return (
    <div className="space-y-4">
      <div className="card"><label className="field">选择客户端<select value={id} onChange={(e) => setId(e.target.value)}>{CLIENTS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <p>{info.platforms}｜订阅格式：{info.format}｜{info.status}｜<a href={info.official} target="_blank" rel="noopener noreferrer">{info.officialLabel}</a></p></div>
      <div className="bento">
        {ORDER.map((s) => {
          const list = brands.filter((b) => b.clients[id] === s);
          return list.length ? (
            <section className="card c6" key={s}><h2 className="!text-lg"><span className={`badge t-${COMPAT[s].tone}`}>{COMPAT[s].label}</span> {list.length} 个</h2>
              <ul className="space-y-1">{list.map((b) => <li key={b.slug}><a href={`/subscriptions/${b.slug}/`}>{b.name}</a></li>)}</ul></section>
          ) : null;
        })}
      </div>
    </div>
  );
}

export function ProtocolLookup({ brands }: { brands: Brand[] }) {
  const [slug, setSlug] = useState('vless');
  const p = PROTOCOLS.find((x) => x.slug === slug)!;
  const list = brands.filter((b) => b.protocols.includes(p.match));
  return (
    <div className="space-y-4">
      <div className="card"><label className="field">选择协议<select value={slug} onChange={(e) => setSlug(e.target.value)}>{PROTOCOLS.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}</select></label>
        <p>{p.intro}</p><p><strong>客户端提示：</strong>{p.clientNote} <a href={`/protocols/${p.slug}/`}>{p.name}说明页</a></p></div>
      <section className="card"><h2 className="!text-lg">资料列出 {p.name} 的品牌（{list.length}）</h2>
        {list.length ? <ul className="grid gap-2 sm:grid-cols-3">{list.map((b) => <li key={b.slug}><a href={`/subscriptions/${b.slug}/`}>{b.name}</a></li>)}</ul> : <p>本次收录资料中没有品牌列出该协议。</p>}
        <p className="sub">品牌使用该协议，不代表提供第三方订阅。</p></section>
    </div>
  );
}
