import { useState } from 'react';
import { checkFormat, type FormatReport } from '../../lib/calc';

export function FormatCheck() {
  const [text, setText] = useState('');
  const [report, setReport] = useState<FormatReport | null>(null);
  return (
    <div className="space-y-4">
      <p className="note">内容只在你的浏览器内分析，不发送、不保存。仍建议先删去不必要的个人信息。</p>
      <form className="card" onSubmit={(e) => { e.preventDefault(); setReport(checkFormat(text)); }}>
        <label className="field">粘贴订阅地址或配置文本<textarea rows={8} spellCheck={false} autoComplete="off" value={text} onChange={(e) => setText(e.target.value)} /></label>
        <div className="flex flex-wrap gap-2"><button className="btn" type="submit">本地检查</button><button className="btn btn-ghost" type="button" onClick={() => { setText(''); setReport(null); }}>清空</button></div>
      </form>
      {report && (
        <div className="result" role="status">
          <p>识别结果：<strong>{report.kind}</strong></p>
          {Object.keys(report.protocols).length > 0 && <p>类型统计：{Object.entries(report.protocols).map(([k, v]) => `${k} × ${v}`).join('，')}</p>}
          <ul className="list-disc pl-5">{report.notes.map((n) => <li key={n}>{n}</li>)}</ul>
        </div>
      )}
    </div>
  );
}

export function IpLookup() {
  const [state, setState] = useState<{ loading?: boolean; error?: string; data?: Record<string, string> }>({});
  const run = async () => {
    setState({ loading: true });
    try {
      const res = await fetch('/cdn-cgi/trace', { cache: 'no-store', signal: AbortSignal.timeout(8000) });
      const body = await res.text();
      const data = Object.fromEntries(body.split('\n').filter((l) => l.includes('=')).map((l) => l.split('=') as [string, string]));
      if (!res.ok || !data.ip) throw new Error('unavailable');
      setState({ data });
    } catch {
      setState({ error: '查询接口不可用。该接口由 Cloudflare 在正式域名上提供，本地预览或其他托管环境中无法返回结果。' });
    }
  };
  return (
    <div className="space-y-4">
      <p className="note">点击后向本站域名下的 Cloudflare 诊断接口 /cdn-cgi/trace 发一次请求。结果只显示在页面上，本站脚本不保存；托管服务商按其政策处理访问日志。</p>
      <button type="button" className="btn" onClick={run} disabled={state.loading}>{state.loading ? '查询中…' : '查询我的出口 IP'}</button>
      <div role="status" aria-live="polite">
        {state.error && <div className="result">{state.error}</div>}
        {state.data && <div className="result"><p>IP：<strong>{state.data.ip}</strong></p><p>国家或地区代码：{state.data.loc ?? '未返回'}｜接入机房：{state.data.colo ?? '未返回'}</p><p className="sub">若使用了分流规则，访问其他网站时的出口可能不同。</p></div>}
      </div>
    </div>
  );
}

export function Connection() {
  const [state, setState] = useState<{ running?: boolean; samples?: number[]; failed?: number; online?: boolean; type?: string }>({});
  const run = async () => {
    setState({ running: true });
    const samples: number[] = [];
    let failed = 0;
    for (let i = 0; i < 5; i++) {
      const t = performance.now();
      try {
        const res = await fetch(`/favicon.svg?probe=${Date.now()}-${i}`, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
        if (!res.ok) throw new Error('bad');
        await res.arrayBuffer();
        samples.push(Math.round(performance.now() - t));
      } catch { failed++; }
    }
    const nav = navigator as Navigator & { connection?: { effectiveType?: string } };
    setState({ samples, failed, online: navigator.onLine, type: nav.connection?.effectiveType });
  };
  const sorted = [...(state.samples ?? [])].sort((a, b) => a - b);
  return (
    <div className="space-y-4">
      <p className="note">测的是你的浏览器到本站的 HTTP 请求耗时（含服务器处理），不是代理节点延迟，也不是网速测试。</p>
      <button type="button" className="btn" onClick={run} disabled={state.running}>{state.running ? '检测中…' : '开始检测'}</button>
      <div role="status" aria-live="polite">
        {state.samples && <div className="result">
          <p>浏览器在线状态：{state.online ? '在线' : '离线'}｜网络类型估计：{state.type ?? '浏览器未提供'}</p>
          {sorted.length ? <p>5 次请求成功 {sorted.length} 次；中位耗时 <strong>{sorted[Math.floor(sorted.length / 2)]} ms</strong>（最小 {sorted[0]}，最大 {sorted.at(-1)}）</p> : <p>全部请求失败，请检查网络。</p>}
          {state.failed ? <p>失败 {state.failed} 次。</p> : null}
        </div>}
      </div>
    </div>
  );
}
