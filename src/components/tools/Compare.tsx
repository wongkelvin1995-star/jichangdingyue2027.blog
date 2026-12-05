import { useState } from 'react';
import type { Brand } from '../../types';
import { SUB_STATUS, NA, OS_LABEL } from '../../lib/labels';
import { lowestMonthly, offers, yuan } from '../../lib/pricing';

const ROWS: [string, (b: Brand) => string][] = [
  ['最低月付', (b) => { const l = lowestMonthly(b); return l ? `${yuan(l.price)}（${l.plan.trafficGB} GB）` : NA; }],
  ['最低年付小包', (b) => { const l = b.plans.filter((p) => p.group === 'annualPack').flatMap((p) => offers(p).map((o) => ({ p, o }))).sort((a, c) => a.o.price - c.o.price)[0]; return l ? `${yuan(l.o.price)}/年（${l.p.trafficGB} GB/月）` : '未列'; }],
  ['订阅政策', (b) => SUB_STATUS[b.subscription.status].label],
  ['订阅说明', (b) => b.subscription.note],
  ['协议', (b) => b.protocols.join('、')],
  ['线路', (b) => b.lineType ?? NA],
  ['节点地区', (b) => b.regionsText ?? NA],
  ['支持系统', (b) => b.os.map((o) => OS_LABEL[o]).join('、') || NA],
  ['设备限制', (b) => b.devices ?? NA],
  ['支付方式', (b) => b.payment ?? NA],
  ['退款', (b) => b.refund ?? NA],
  ['优惠码', (b) => b.coupon ? `${b.coupon.code}（${b.coupon.discountText ?? '折扣未注明'}）` : '未列'],
];

export default function Compare({ brands }: { brands: Brand[] }) {
  const [picked, setPicked] = useState<string[]>(['lingdong', 'twilight']);
  const list = picked.map((s) => brands.find((b) => b.slug === s)).filter((b): b is Brand => Boolean(b));
  const toggle = (slug: string) => setPicked((p) => p.includes(slug) ? p.filter((x) => x !== slug) : p.length < 4 ? [...p, slug] : p);
  return (
    <div className="space-y-6">
      <fieldset className="card">
        <legend className="px-2 font-semibold">选择 2–4 个品牌（已选 {picked.length}）</legend>
        <div className="form-grid">{brands.map((b) => <label className="check" key={b.slug}><input type="checkbox" checked={picked.includes(b.slug)} disabled={!picked.includes(b.slug) && picked.length >= 4} onChange={() => toggle(b.slug)} />{b.name}</label>)}</div>
      </fieldset>
      {list.length === 0 ? <p>请至少选择一个品牌。</p> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((b) => (
            <article className="card" key={b.slug}>
              <h3><a href={`/subscriptions/${b.slug}/`}>{b.name}</a></h3>
              <dl className="space-y-3 text-sm">{ROWS.map(([k, f]) => <div key={k} className="border-t border-line pt-2"><dt className="sub">{k}</dt><dd>{f(b)}</dd></div>)}</dl>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
