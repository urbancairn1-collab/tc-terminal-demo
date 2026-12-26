/* ===========================================================================
   Screens — Performance, P&L Analytics, Risk Analytics, Reports, Risk Centre.
   The question these answer: where exactly did the money come from, and what
   is currently allowed to take it away.
   =========================================================================== */

const ANA = (() => {
  const U = UI, D = DEMO, C = CHART;
  const { inr, inr0, compact } = D.fmt;

  /* ======================= Performance ======================= */
  function performance() {
    const p = D.portfolio, h = D.headlineStats;
    const monthLabels = D.monthlyPnl.map(m => m.m.split(' ')[0]);

    return U.head('Performance', 'Equity, drawdown and the monthly rhythm behind the headline return',
      `<div class="seg"><button class="on">1Y</button><button>All</button></div>`) +
      `<div class="grid g4 mb16">
        ${U.kpi('Cumulative return', U.pct(p.overallReturn), { txt: 'since Jan 2026', cls: 'mut' }, 'trend', 'g')}
        ${U.kpi('Sharpe ratio', h.sharpe.toFixed(2), { txt: 'risk-adjusted', cls: 'mut' }, 'chart', 'c')}
        ${U.kpi('Max drawdown', h.maxDrawdown.toFixed(2) + '%', { txt: 'peak to trough', cls: 'down' }, 'arrowDown', 'r')}
        ${U.kpi('Recovery factor', (p.overallReturn / h.maxDrawdown).toFixed(2), { txt: 'return per unit of pain', cls: 'mut' }, 'target', 'a')}
      </div>

      <div class="grid g-main mb16">
        <div>${U.card('Equity curve', `<div class="card-body"><div style="height:260px">
          ${C.area(p.series, { yFmt: v => (v / 100000).toFixed(1) + 'L', labels: ['Jan', 'Mar', 'May', 'Jul', 'Sep'] })}
        </div></div>`)}</div>
        <div>${U.card('Drawdown', `<div class="card-body"><div style="height:180px">${C.drawdown(p.dd)}</div>
          <p style="font-size:12px;color:var(--muted);margin-top:12px;line-height:1.55">
            Deepest hole was ${h.maxDrawdown.toFixed(2)}% in June, recovered in 19 sessions.
            Your rules pause copying at 12%.</p></div>`)}</div>
      </div>

      <div class="grid g-main mb16">
        <div>${U.card('Monthly P&L', `<div class="card-body"><div style="height:190px">
          ${C.bars(D.monthlyPnl.map(m => m.v), { labels: monthLabels, fmt: v => inr0(v) })}
        </div></div>`)}</div>
        <div>${U.card('Return breakdown', `<div class="card-body">
          ${U.kv('Daily average', `<span class="num up">+₹4,277</span>`)}
          ${U.kv('Best day', `<span class="num up">+₹12,320</span>`)}
          ${U.kv('Worst day', `<span class="num down">−₹4,420</span>`)}
          ${U.kv('Best month', `<span class="num up">+₹41,280 (Jul)</span>`)}
          ${U.kv('Worst month', `<span class="num down">−₹12,460 (Jun)</span>`)}
          ${U.kv('Positive months', `<span class="num">9 of 12</span>`)}
          ${U.kv('Realized', U.signedMoney(p.realized, 0))}
          ${U.kv('Unrealized', U.signedMoney(p.unrealized, 0))}
        </div>`)}</div>
      </div>

      ${U.card('Daily P&L — last 30 sessions', `<div class="card-body">
        ${C.calendar(D.dailyPnl, { cols: 15 })}
        <div style="display:flex;gap:18px;margin-top:14px;font-size:11.5px;color:var(--muted);align-items:center">
          <span style="display:flex;align-items:center;gap:6px"><i style="width:11px;height:11px;border-radius:3px;background:color-mix(in srgb,var(--up) 70%,transparent);display:block"></i> Profit</span>
          <span style="display:flex;align-items:center;gap:6px"><i style="width:11px;height:11px;border-radius:3px;background:color-mix(in srgb,var(--down) 70%,transparent);display:block"></i> Loss</span>
          <span>Deeper shade means a bigger day either way.</span>
        </div></div>`)}`;
  }

  /* ======================= P&L Analytics ======================= */
  function pnl() {
    const attrRows = D.attribution.map(a => {
      const t = D.traderById(a.traderId);
      return `<tr>
        <td>${U.traderCell(t, t.strategy)}</td>
        <td class="r num">${a.trades}</td>
        <td class="r num">${a.win.toFixed(1)}%</td>
        <td class="r num mut">${inr0(a.fees)}</td>
        <td class="r">${U.signedMoney(a.pnl, 0)}</td>
        <td class="r">${U.signedMoney(a.pnl - a.fees, 0)}</td>
      </tr>`;
    });

    const attrBars = C.hbars(
      D.attribution.map(a => ({ k: D.traderById(a.traderId).name, v: a.pnl })),
      { fmt: v => (v >= 0 ? '+' : '−') + '₹' + Math.abs(v).toLocaleString('en-IN') }
    );

    const symBars = C.hbars(
      D.symbolPnl.map(s => ({ k: s.sym, v: s.pnl })),
      { fmt: v => (v >= 0 ? '+' : '−') + '₹' + Math.abs(v).toLocaleString('en-IN') }
    );

    const strategyPnl = D.allocation.map(a => ({
      k: a.label, v: Math.round(D.portfolio.currentPnl * (a.pct / 100) * (0.6 + a.pct / 60))
    }));

    const c = D.costs;
    const totalCost = c.brokerage + c.taxes + c.slippage + c.perfFees;

    return U.head('P&L analytics', 'Where the profit and the loss actually came from',
      `<button class="btn sm" onclick="UI.toast('Report exported','ok')">${ICON.get('download')} Export</button>`) +
      `<div class="grid g4 mb16">
        ${U.kpi('Gross P&L', inr0(D.portfolio.currentPnl + totalCost), null, 'trend', 'g')}
        ${U.kpi('Costs', inr0(totalCost), { txt: 'fees, taxes, slippage', cls: 'mut' }, 'scale', 'a')}
        ${U.kpi('Net P&L', inr0(D.portfolio.currentPnl), { txt: U.pct(D.portfolio.currentPnlPct), cls: 'up' }, 'wallet', 'g')}
        ${U.kpi('Win rate', D.headlineStats.winRate.toFixed(2) + '%', { txt: '248 trades', cls: 'mut' }, 'target', 'c')}
      </div>

      <div class="grid g-main mb16">
        <div>${U.card('Attribution by trader', `<div class="card-body">${attrBars}
          <p style="font-size:12px;color:var(--muted);margin-top:12px;line-height:1.5">
            Raghav Sharma contributed ${(48350 / D.portfolio.currentPnl * 100).toFixed(0)}% of net profit.
            Delta Neutral is the only negative contributor and is already paused.</p></div>`)}</div>
        <div>${U.card('Cost breakdown', `<div class="card-body" style="display:flex;gap:16px;align-items:center">
          <div style="width:150px;flex:0 0 auto">${C.donut([
            { label: 'Performance fees', pct: Math.round(c.perfFees / totalCost * 100), colour: '#8B5CF6' },
            { label: 'Taxes', pct: Math.round(c.taxes / totalCost * 100), colour: '#5B6CFF' },
            { label: 'Brokerage', pct: Math.round(c.brokerage / totalCost * 100), colour: '#F5A524' },
            { label: 'Slippage', pct: Math.round(c.slippage / totalCost * 100), colour: '#F0525F' }
          ], { size: 150, thick: 22, centreTop: 'Total', centreBig: compact(totalCost) })}</div>
          <div style="flex:1">
            ${U.kv('Performance fees', `<span class="num">${inr0(c.perfFees)}</span>`)}
            ${U.kv('Taxes &amp; charges', `<span class="num">${inr0(c.taxes)}</span>`)}
            ${U.kv('Brokerage', `<span class="num">${inr0(c.brokerage)}</span>`)}
            ${U.kv('Slippage', `<span class="num">${inr0(c.slippage)}</span>`)}
          </div></div>`)}</div>
      </div>

      <div class="grid g-main mb16">
        <div>${U.card('P&L by symbol', `<div class="card-body">${symBars}</div>`)}</div>
        <div>${U.card('P&L by strategy', `<div class="card-body">${C.hbars(strategyPnl, { fmt: v => (v >= 0 ? '+' : '−') + '₹' + Math.abs(v).toLocaleString('en-IN') })}</div>`)}</div>
      </div>

      ${U.card('Trader-wise ledger', U.table([
        { t: 'Trader' }, { t: 'Trades copied', r: 1 }, { t: 'Win rate', r: 1 },
        { t: 'Fees paid', r: 1 }, { t: 'Gross P&L', r: 1 }, { t: 'Net to you', r: 1 }
      ], attrRows), '', 'card-body flush')}`;
  }

  /* ======================= Risk Analytics ======================= */
  function riskAnalytics() {
    const r = D.risk;
    return U.head('Risk analytics', 'Concentration, correlation and how much room the rules still leave you') +
      `<div class="grid g-main mb16">
        <div>${U.card('Trader correlation', `<div class="card-body">${C.heat(r.correlation)}
          <p style="font-size:12px;color:var(--muted);margin-top:14px;line-height:1.55">
            Raghav and Options King move together at 0.58 — both lean on index momentum.
            When one drawdowns, expect the other to. Neha is your genuine diversifier at 0.31.</p></div>`)}</div>
        <div>${U.card('Risk appetite', `<div class="card-body" style="text-align:center">
          <div style="height:110px">${C.gauge(r.score, { label: 'Portfolio risk score', colour: 'var(--warn)' })}</div>
          <p style="font-size:12.5px;color:var(--muted);margin-top:8px;line-height:1.5">
            Moderate. Driven mostly by a 70% exposure and one 20% position.</p>
          <div class="hr"></div>
          ${U.kv('Level', U.riskChip(r.level))}
          ${U.kv('Beta to NIFTY', `<span class="num">0.86</span>`)}
          ${U.kv('Volatility (30d)', `<span class="num">11.4%</span>`)}
          ${U.kv('Value at risk (95%)', `<span class="num down">−₹28,420</span>`)}
        </div>`)}</div>
      </div>

      ${U.card('Exposure concentration', `<div class="card-body">
        ${C.hbars(D.positions.map(p => ({ k: p.sym, v: Math.round(p.value) })), { fmt: v => inr0(v) })}
        <p style="font-size:12px;color:var(--muted);margin-top:12px">
          Largest single position is 20.2% of deployed capital. Your cap is 25%.</p>
      </div>`)}`;
  }

  /* ======================= Reports ======================= */
  function reports() {
    const list = [
      { n: 'Monthly performance statement', d: 'Equity, P&L, drawdown and trader attribution for Aug 2026', s: 'PDF · 412 KB', i: 'report' },
      { n: 'Copy execution audit', d: 'Every master trade against your fill, with slippage per copy', s: 'CSV · 88 KB', i: 'history' },
      { n: 'Trade book (FY 2026-27)', d: 'Closed round trips with brokerage and STT breakdown', s: 'XLSX · 240 KB', i: 'book' },
      { n: 'Capital gains summary', d: 'Short and long term, ready for your accountant', s: 'PDF · 196 KB', i: 'file' },
      { n: 'Fees and charges', d: 'Performance fees per trader, brokerage and platform charges', s: 'PDF · 104 KB', i: 'scale' },
      { n: 'Risk event log', d: 'Every rule that fired, when, and what it blocked', s: 'CSV · 42 KB', i: 'shield' }
    ];
    return U.head('Reports', 'Statements you can hand to an accountant without editing them first') +
      `<div class="grid g2">${list.map(x => `
        <div class="card"><div class="card-body" style="display:flex;gap:14px;align-items:flex-start">
          <div class="kpi-ic" style="flex:0 0 auto">${ICON.get(x.i)}</div>
          <div style="flex:1;min-width:0">
            <b style="display:block;font-size:14px;margin-bottom:3px">${U.esc(x.n)}</b>
            <p style="font-size:12.5px;color:var(--muted);line-height:1.5;margin-bottom:11px">${U.esc(x.d)}</p>
            <div style="display:flex;align-items:center;gap:9px">
              <span class="chip">${U.esc(x.s)}</span>
              <button class="btn sm" onclick="UI.toast('${U.esc(x.n)} generated','ok')">${ICON.get('download')} Download</button>
              <button class="btn sm" onclick="ANA.mailReport('${U.esc(x.n)}')">${ICON.get('whatsapp')} Send</button>
            </div>
          </div>
        </div></div>`).join('')}</div>`;
  }

  /* ======================= Risk Centre ======================= */
  function riskCentre() {
    const r = D.risk;

    const metricCards = r.metrics.map(m => {
      const usedPct = Math.min(100, (m.v / m.cap) * 100);
      return `<div class="card"><div class="card-body">
        <div style="display:flex;align-items:baseline;gap:8px;margin-bottom:9px">
          <b style="font-size:12.5px;color:var(--muted);flex:1">${U.esc(m.k)}</b>
          <span class="chip ${m.tone}">${usedPct.toFixed(0)}% of limit</span>
        </div>
        <div style="display:flex;align-items:baseline;gap:6px;margin-bottom:10px">
          <b class="num" style="font-size:21px;font-weight:800">${m.v}${m.unit}</b>
          <span style="font-size:12px;color:var(--dim)">limit ${m.cap}${m.unit}</span>
        </div>
        <div class="bar ${m.tone === 'ok' ? 'ok' : m.tone === 'warn' ? 'warn' : 'bad'}"><i style="width:${usedPct}%"></i></div>
      </div></div>`;
    }).join('');

    const guardRows = r.guards.map((g, i) => `<tr>
      <td><b>${U.esc(g.rule)}</b></td>
      <td>${U.esc(g.act)}</td>
      <td>${g.fired ? '<span class="chip warn">Fired today</span>' : '<span class="chip">Not triggered</span>'}</td>
      <td class="r"><label class="switch"><input type="checkbox" ${g.on ? 'checked' : ''}
        onchange="UI.toast('Rule ${g.on ? 'disabled' : 'enabled'}','${g.on ? 'warn' : 'ok'}')"><i></i></label></td>
    </tr>`);

    const banner = `<div class="card mb16" style="border-color:rgba(245,165,36,.4);background:var(--warn-bg)">
      <div class="card-body" style="display:flex;gap:12px;align-items:flex-start">
        <span style="color:var(--warn);width:19px;height:19px;flex:0 0 auto;display:block">${ICON.get('alert')}</span>
        <div style="flex:1">
          <b style="display:block;font-size:13.5px;margin-bottom:3px">One rule fired today</b>
          <p style="font-size:12.5px;color:var(--ink-2);line-height:1.55">
            Delta Neutral crossed your 5% drawdown limit at 09:26. Copying for that trader was paused
            automatically and you were alerted on WhatsApp and Telegram. Nothing else was affected.</p>
        </div>
        <button class="btn sm" onclick="APP.go('copied')">Review</button>
      </div></div>`;

    return U.head('Risk centre', 'What is at risk right now, and what will stop it automatically',
      `<button class="btn danger" onclick="CORE.pauseAll()">${ICON.get('pause')} Halt all copying</button>`) +
      banner +
      `<div class="grid g4 mb16">${metricCards}</div>
       <div class="grid g-main mb16">
         <div>${U.card('Automatic protection', U.table([
            { t: 'When this happens' }, { t: 'The platform does this' }, { t: 'Today' }, { t: 'Enabled', r: 1 }
          ], guardRows), '', 'card-body flush')}</div>
         <div>${U.card('Kill switch', `<div class="card-body">
            <p style="font-size:12.5px;color:var(--ink-2);line-height:1.6;margin-bottom:14px">
              Three levels, each broader than the last. None of them touch your existing positions
              unless you pick the last one.</p>
            <button class="btn warn block mb12" onclick="CORE.pauseAll()">${ICON.get('pause')} Pause new copy trades</button>
            <button class="btn danger block mb12" onclick="UI.toast('Copying stopped for the day','bad')">${ICON.get('stop')} Stop copying for today</button>
            <button class="btn danger block" onclick="CORE.closeAll()">${ICON.get('alert')} Close every open position</button>
            <div class="hr"></div>
            ${U.kv('Broker link', '<span class="chip ok">Healthy</span>')}
            ${U.kv('Copy engine', '<span class="chip ok">Running</span>')}
            ${U.kv('Rules active', '<span class="num">5 of 6</span>')}
          </div>`)}</div>
       </div>`;
  }

  function mailReport(name) {
    U.sendWhatsApp(`📄 TradeCopy report: ${name}\nPeriod: Aug 2026\nNet P&L +₹1,28,320.50 (+14.66%)\nDownload: https://tradecopy.app/reports/aug-2026`);
  }

  return { performance, pnl, riskAnalytics, reports, riskCentre, mailReport };
})();
