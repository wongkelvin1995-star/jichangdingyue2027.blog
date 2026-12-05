import { useState, type ReactNode } from 'react';
import { compareCycles, discounted, perGB, renewal, trafficEstimate } from '../../lib/calc';

function useNum(initial: string) {
  const [v, set] = useState(initial);
  return [v, set, Number(v)] as const;
}

function Num({ label, value, onChange, step = 'any' }: { label: string; value: string; onChange: (v: string) => void; step?: string }) {
  return <label className="field">{label}<input type="number" min="0" step={step} inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} /></label>;
}

function Panel({ children, result }: { children: ReactNode; result: ReactNode }) {
  return (
    <div className="space-y-4">
      <form className="card" onSubmit={(e) => e.preventDefault()}><div className="form-grid">{children}</div></form>
      <div className="result" role="status" aria-live="polite">{result ?? '请输入大于 0 的数值。'}</div>
    </div>
  );
}

function Cost() {
  const [m, setM, mn] = useNum('20');
  const [l, setL, ln] = useNum('204');
  const [months, setMonths, mm] = useNum('12');
  const [used, setUsed, un] = useNum('12');
  const r = compareCycles(mn, ln, mm, un);
  return (
    <Panel result={r && <><p>按月付 {un} 个月：<strong>¥{r.payMonthly}</strong>；按长周期购买：<strong>¥{r.payLong}</strong></p><p>{r.saving >= 0 ? `长周期节省 ¥${r.saving}` : `长周期反而多付 ¥${-r.saving}`}；长周期月均 ¥{r.equivalent}</p><p>实际使用超过 {r.breakEvenMonths - 1} 个月，长周期才开始划算。</p></>}>
      <Num label="月付价格（元）" value={m} onChange={setM} />
      <Num label="长周期总价（元）" value={l} onChange={setL} />
      <label className="field">长周期月数<select value={months} onChange={(e) => setMonths(e.target.value)}>{['3', '6', '12', '24', '36'].map((x) => <option key={x}>{x}</option>)}</select></label>
      <Num label="预计实际使用月数" value={used} onChange={setUsed} step="1" />
    </Panel>
  );
}

function PerGB() {
  const [p, setP, pn] = useNum('99');
  const [g, setG, gn] = useNum('70');
  const [m, setM, mn] = useNum('12');
  const r = perGB(pn, gn, mn);
  return (
    <Panel result={r != null && <><p className="price">¥{r}/GB</p><p>共 {gn * mn} GB。一次性流量包请把“月数”填 1、流量填总量。</p></>}>
      <Num label="实际支付金额（元）" value={p} onChange={setP} />
      <Num label="每月流量（GB）" value={g} onChange={setG} />
      <Num label="覆盖月数" value={m} onChange={setM} step="1" />
    </Panel>
  );
}

const USES = [
  { key: '网页与社交', gb: 0.2, hours: '2' }, { key: '1080p 视频', gb: 2, hours: '1' }, { key: '4K 视频', gb: 7, hours: '0' }, { key: '视频会议', gb: 1, hours: '0' },
];

function Traffic() {
  const [rows, setRows] = useState(USES.map((u) => ({ ...u, rate: String(u.gb) })));
  const [extra, setExtra, en] = useNum('10');
  const r = trafficEstimate(rows.map((x) => ({ hoursPerDay: Number(x.hours), gbPerHour: Number(x.rate) })), en);
  const edit = (i: number, patch: Partial<(typeof rows)[number]>) => setRows((p) => p.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  return (
    <div className="space-y-4">
      <p className="note">每小时流量是可修改的粗略假设，实际取决于平台码率与设置。</p>
      {rows.map((x, i) => (
        <div className="card" key={x.key}><h3>{x.key}</h3><div className="form-grid">
          <Num label="每天小时数" value={x.hours} onChange={(v) => edit(i, { hours: v })} />
          <Num label="假设每小时 GB" value={x.rate} onChange={(v) => edit(i, { rate: v })} />
        </div></div>
      ))}
      <Panel result={<><p>估算每月约 <strong>{r.estimate} GB</strong></p><p>留 20% 余量建议选择不少于 <strong>{r.withMargin} GB/月</strong> 的套餐。</p></>}>
        <Num label="每月下载与更新（GB）" value={extra} onChange={setExtra} />
      </Panel>
    </div>
  );
}

function Coupon() {
  const [p, setP, pn] = useNum('50');
  const [z, setZ, zn] = useNum('8');
  const r = discounted(pn, zn);
  return (
    <Panel result={r && <><p className="price">¥{r.pay}</p><p>节省 ¥{r.saved}。是否适用该套餐和周期，以品牌结算页为准。</p></>}>
      <Num label="原价（元）" value={p} onChange={setP} />
      <Num label="折扣（几折，如 8 或 9.5）" value={z} onChange={setZ} />
    </Panel>
  );
}

function Renewal() {
  const [start, setStart] = useState('2027-01-01');
  const [m, setM] = useState('12');
  const [rule, setRule] = useState<'month' | '30days'>('month');
  const r = renewal(start, Number(m), rule);
  return (
    <Panel result={r && <><p>预计到期日：<strong>{r.expiry}</strong></p><p>接下来的流量重置日：{r.resets.join('、') || '周期内无'}</p><p className="sub">按所选规则推算，实际以用户面板显示为准。</p></>}>
      <label className="field">开通日期<input type="date" value={start} onChange={(e) => setStart(e.target.value)} /></label>
      <label className="field">订阅月数<select value={m} onChange={(e) => setM(e.target.value)}>{['1', '3', '6', '12', '24', '36'].map((x) => <option key={x}>{x}</option>)}</select></label>
      <label className="field">重置规则<select value={rule} onChange={(e) => setRule(e.target.value as 'month')}><option value="month">按购买日每月</option><option value="30days">每 30 天</option></select></label>
    </Panel>
  );
}

const MAP = { cost: Cost, 'per-gb': PerGB, traffic: Traffic, coupon: Coupon, renewal: Renewal };

export default function Calculator({ kind }: { kind: keyof typeof MAP }) {
  const C = MAP[kind];
  return <C />;
}
