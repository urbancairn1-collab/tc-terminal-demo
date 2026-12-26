/* ===========================================================================
   Screens — Dashboard, Trader Discovery, Trader Detail, Copy Settings,
   My Copied Traders, Live Copy Trading, Copy History, Watchlist.
   =========================================================================== */

const CORE = (() => {
  const U = UI, D = DEMO, C = CHART;
  const { inr, inr0, compact } = D.fmt;

  /* state that survives navigation */
  let discoverSort = 'score';
  let discoverFilter = 'all';
  let discoverQuery = '';
  let currentTrader = 'T101';
  let rangeTab = '1M';

  /* ======================= 1. Dashboard ======================= */
  function dashboard() {
    const p = D.portfolio, h = D.headlineStats;

    const kpis = `<div class="grid g6 mb16">
      ${U.kpi('Total Capital', inr(p.totalCapital), null, 'wallet', '')}
      ${U.kpi('Invested Amount', inr(p.invested), null, 'pie', 'c')}
      ${U.kpi('Current P&L', inr(p.currentPnl), { txt: U.pct(p.currentPnlPct), cls: 'up' }, 'trend', 'g')}
      ${U.kpi("Today's P&L", inr(p.todayPnl), { txt: U.pct(p.todayPnlPct), cls: 'up' }, 'chart', 'g')}
      ${U.kpi('Available Balance', inr(p.available), null, 'wallet2', '')}
      ${U.kpi('Active Copy Trades', p.activeCopyTrades, { txt: p.copiedTraders + ' traders', cls: 'mut' }, 'copy', 'a')}
    </div>`;

    const ranges = ['1D', '1W', '1M', '3M', '1Y', 'All'];
    const sliceFor = r => {
      const s = p.series, n = { '1D': 8, '1W': 14, '1M': 30, '3M': 44, '1Y': 60, 'All': 60 }[r] || 30;
      return s.slice(-n);
    };
    const labels = ['20 May', '27 May', '3 Jun', '10 Jun', '17 Jun'];

    const overview = U.card('Portfolio Overview', `
      <div class="card-body">
        <div style="display:flex;align-items:flex-end;gap:14px;margin-bottom:14px">
          <div>
            <b class="num" style="font-size:26px;font-weight:800;letter-spacing:-.03em">${inr(p.totalCapital)}</b>
            <p style="font-size:12px;color:var(--muted);margin-top:2px">
              Total portfolio value <span class="up num" style="font-weight:700">▲ ${U.pct(p.currentPnlPct)} (${rangeTab})</span>
            </p>
          </div>
        </div>
        <div style="height:230px" id="pfChart">${C.area(sliceFor(rangeTab), { labels, yFmt: v => (v / 100000).toFixed(1) + 'L' })}</div>
      </div>`,
      `<div class="seg" id="rangeSeg">${ranges.map(r => `<button class="${r === rangeTab ? 'on' : ''}" data-r="${r}">${r}</button>`).join('')}</div>`
    );

    const alloc = U.card('Allocation by Strategy', `
      <div class="card-body" style="display:flex;gap:18px;align-items:center">
        <div style="width:168px;flex:0 0 auto">${C.donut(D.allocation, { centreTop: 'Total', centreBig: compact(p.invested) })}</div>
        <div style="flex:1;min-width:0">
          ${D.allocation.map(a => `
            <div style="display:flex;align-items:center;gap:9px;padding:7px 0">
              <span style="width:9px;height:9px;border-radius:50%;background:${a.colour};flex:0 0 auto"></span>
              <span style="flex:1;font-size:12.5px;font-weight:500">${a.label}</span>
              <b class="num" style="font-size:12.5px">${a.pct}%</b>
              <span class="num mut" style="font-size:11.5px;width:74px;text-align:right">${inr0(a.amt)}</span>
            </div>`).join('')}
        </div>
      </div>
      <div style="padding:0 18px 16px">
        <div class="hr" style="margin:4px 0 14px"></div>
        <div style="display:flex;gap:18px;flex-wrap:wrap;margin-bottom:14px">
          ${U.metric('Largest sleeve', 'Intraday 35%')}
          ${U.metric('Strategies held', '5')}
          ${U.metric('Cash on the side', U.pct(30, 0).replace('+', ''))}
        </div>
        <p style="font-size:12px;color:var(--muted);line-height:1.55;margin-bottom:12px">
          No single strategy holds more than 35% of deployed capital, which is inside your 40% sleeve cap.
        </p>
        <button class="link" onclick="APP.go('performance')">View full report ${ICON.get('chevron')}</button>
      </div>`);

    const topTraders = U.card('Top Performing Traders', `
      <div class="card-body flush">
        ${D.traders.slice(0, 5).map((t, i) => `
          <div class="feed-row">
            <span class="rank-badge ${i < 3 ? 'g' + (i + 1) : ''}">${i + 1}</span>
            ${U.av(t.name, t.avatar, 'sm')}
            <div class="feed-txt">
              <b>${U.esc(t.name)}</b>
              <span>${t.copiers.toLocaleString('en-IN')} copiers</span>
            </div>
            <b class="num up" style="font-size:12.5px">${U.pct(t.monthly)}</b>
            <button class="btn primary xs" onclick="CORE.openCopy('${t.id}')">Copy</button>
          </div>`).join('')}
      </div>`,
      `<button class="link" onclick="APP.go('discover')">View all</button>`);

    const copiedRows = D.copies.filter(c => c.status === 'Active').map(c => {
      const t = D.traderById(c.traderId);
      return `<tr>
        <td>${U.traderCell(t, t.handle)}</td>
        <td>${U.esc(t.strategy)}</td>
        <td class="r num">${inr0(c.allocated)}</td>
        <td class="r num">${inr0(c.current)}</td>
        <td class="r">${U.signedMoney(c.pnl, 0)}</td>
        <td class="r">${U.signedPct(c.ret)}</td>
        <td>${U.statusChip(c.status)}</td>
        <td class="r">
          <button class="btn icon xs" title="Pause copying" onclick="CORE.pause('${c.traderId}')">${ICON.get('pause')}</button>
          <button class="btn icon xs" title="Copy settings" onclick="CORE.openCopy('${c.traderId}')">${ICON.get('gear')}</button>
        </td></tr>`;
    });

    const copied = U.card('My Copied Traders',
      U.table([
        { t: 'Trader' }, { t: 'Strategy' }, { t: 'Invested', r: 1 }, { t: 'Current value', r: 1 },
        { t: 'P&L', r: 1 }, { t: 'Return', r: 1 }, { t: 'Status' }, { t: 'Action', r: 1 }
      ], copiedRows) +
      `<div style="padding:14px;text-align:center;border-top:1px solid var(--line)">
        <button class="link" onclick="APP.go('discover')">${ICON.get('plus')} Copy a new trader</button></div>`,
      `<button class="link" onclick="APP.go('copied')">View all</button>`, 'card-body flush');

    const promo = `<div class="promo">
      <h4>Become a pro trader</h4>
      <p>Publish your strategy, build a following and earn up to 20% performance fee from your copiers.</p>
      <button class="btn" onclick="APP.go('mystrategy')">Open trader dashboard</button>
    </div>`;

    const activity = U.card('Recent Activity', `
      <div class="card-body flush">
        ${D.copyHistory.slice(0, 5).map(a => {
          const t = D.traderById(a.traderId);
          return `<div class="feed-row">
            ${U.av(t.name, t.avatar, 'sm')}
            <div class="feed-txt">
              <b>${U.esc(t.name)} ${a.act === 'BUY' ? 'bought' : 'sold'} ${U.esc(a.sym)}</b>
              <span>${U.esc(a.t.split(' ').slice(1).join(' '))} · ${a.uQty} qty</span>
            </div>
            <div class="feed-amt">
              <b class="num">${inr(a.uPrice)}</b>
              <span class="chip ${a.act === 'BUY' ? 'ok' : 'bad'}" style="margin-top:3px">${a.act}</span>
            </div>
          </div>`;
        }).join('')}
      </div>`, `<button class="link" onclick="APP.go('history')">View all</button>`);

    const strip = `<div class="stat-strip mt20">
      ${[
        ['Win Rate', h.winRate.toFixed(2) + '%', 'target'],
        ['Profit Factor', h.profitFactor.toFixed(2), 'trend'],
        ['Max Drawdown', h.maxDrawdown.toFixed(2) + '%', 'arrowDown'],
        ['Sharpe Ratio', h.sharpe.toFixed(2), 'chart'],
        ['Avg. Trade', inr0(h.avgTrade), 'scale'],
        ['Total Trades', h.totalTrades, 'layers']
      ].map(([l, v, i]) => `<div class="s"><div class="ic">${ICON.get(i)}</div><div><label>${l}</label><b class="num">${v}</b></div></div>`).join('')}
    </div>`;

    const quick = `<div class="card mb16"><div class="card-body" style="display:flex;gap:9px;flex-wrap:wrap;align-items:center">
      <b style="font-size:12.5px;color:var(--muted);margin-right:4px">Quick actions</b>
      <button class="btn sm" onclick="APP.go('discover')">${ICON.get('search')} Discover traders</button>
      <button class="btn sm" onclick="APP.go('copied')">${ICON.get('users')} My copy traders</button>
      <button class="btn sm warn" onclick="CORE.pauseAll()">${ICON.get('pause')} Pause all copying</button>
      <button class="btn sm danger" onclick="CORE.closeAll()">${ICON.get('stop')} Close all positions</button>
      <button class="btn sm" onclick="APP.go('wallet')">${ICON.get('plus')} Add funds</button>
      <button class="btn sm" onclick="APP.go('wallet')">${ICON.get('download')} Withdraw</button>
      <button class="btn sm" onclick="APP.go('broker')">${ICON.get('plug')} Broker connection</button>
    </div></div>`;

    return U.head('Dashboard', 'Your capital, your copied traders and today\'s risk at a glance',
      `<button class="btn primary" onclick="APP.go('wallet')">${ICON.get('plus')} Add funds</button>`) +
      kpis + quick +
      `<div class="grid g-main mb16">
        <div class="grid" style="gap:16px">${overview}</div>
        <div class="grid" style="gap:16px">${alloc}</div>
      </div>
      <div class="grid g-main mb16">
        <div class="grid" style="gap:16px">${copied}</div>
        <div class="grid" style="gap:16px">${topTraders}</div>
      </div>
      <div class="grid g-main">
        <div class="grid" style="gap:16px">${activity}</div>
        <div class="grid" style="gap:16px">${promo}
          ${U.card('Portfolio health', `<div class="card-body">
            ${U.kv('Exposure', `<span class="num">${p.exposure}%</span>`)}
            ${U.kv('Risk level', U.riskChip(p.riskLevel))}
            ${U.kv('Realized P&L', U.signedMoney(p.realized, 0))}
            ${U.kv('Unrealized P&L', U.signedMoney(p.unrealized, 0))}
            ${U.kv('Broker sync', `<span class="chip ok">${ICON.get('check')} 12 s ago</span>`)}
            ${U.kv('Market', `<span class="chip ok">Open</span>`)}
          </div>`)}
        </div>
      </div>` + strip;
  }

  /* ======================= 2. Trader Discovery ======================= */
  const FILTERS = [
    { k: 'all', n: 'All traders' }, { k: 'Conservative', n: 'Conservative' },
    { k: 'Moderate', n: 'Moderate' }, { k: 'Aggressive', n: 'Aggressive' },
    { k: 'Intraday', n: 'Intraday' }, { k: 'Swing', n: 'Swing' },
    { k: 'Positional', n: 'Positional' }, { k: 'Options', n: 'Options' },
    { k: 'Long-term', n: 'Long-term' }, { k: 'Commodity', n: 'Commodity' }
  ];
  const SORTS = [
    { k: 'score', n: 'Balanced score' }, { k: 'ret', n: 'Highest return' },
    { k: 'dd', n: 'Lowest drawdown' }, { k: 'consistency', n: 'Most consistent' },
    { k: 'copiers', n: 'Most copied' }, { k: 'weekly', n: 'Rising this week' }
  ];

  function filteredTraders() {
    let list = D.traders.slice();
    const f = discoverFilter;
    if (f !== 'all') {
      list = list.filter(t => t.risk === f || t.strategy === f || (t.segment || '').includes(f));
    }
    if (discoverQuery) {
      const q = discoverQuery.toLowerCase();
      list = list.filter(t => (t.name + t.handle + t.strategy + t.segment).toLowerCase().includes(q));
    }
    const cmp = {
      score: (a, b) => b.score - a.score,
      ret: (a, b) => b.totalReturn - a.totalReturn,
      dd: (a, b) => a.maxDd - b.maxDd,
      consistency: (a, b) => b.consistency - a.consistency,
      copiers: (a, b) => b.copiers - a.copiers,
      weekly: (a, b) => b.weekly - a.weekly
    }[discoverSort];
    return list.sort(cmp);
  }

  function traderCard(t) {
    const colour = t.totalReturn >= 0 ? 'var(--up)' : 'var(--down)';
    return `<article class="tcard" onclick="CORE.openTrader('${t.id}')">
      <div class="tcard-top">
        ${U.av(t.name, t.avatar)}
        <div class="tcard-id">
          <b>${U.esc(t.name)}${t.verified ? ICON.get('check', 'verified') : ''}</b>
          <p>${U.esc(t.handle)} · since ${U.esc(t.since)}</p>
        </div>
        <div class="tcard-ret">
          <b class="up">${U.pct(t.totalReturn, 1)}</b>
          <span>total return</span>
        </div>
      </div>
      <div class="tcard-spark">${C.spark(t.equity, colour)}</div>
      <div class="tcard-stats">
        <div><label>Monthly</label><b class="num up">${U.pct(t.monthly, 1)}</b></div>
        <div><label>Win rate</label><b class="num">${t.winRate.toFixed(1)}%</b></div>
        <div><label>Max DD</label><b class="num down">${t.maxDd.toFixed(1)}%</b></div>
        <div><label>Copiers</label><b class="num">${(t.copiers / 1000).toFixed(1)}k</b></div>
      </div>
      <div class="tcard-foot">
        <div class="tcard-tags">
          ${U.riskChip(t.risk)}
          <span class="chip">${U.esc(t.strategy)}</span>
          <span class="chip brand">Score ${t.score}</span>
        </div>
        <button class="btn primary sm" onclick="event.stopPropagation();CORE.openCopy('${t.id}')">Copy</button>
      </div>
    </article>`;
  }

  function discover() {
    const list = filteredTraders();
    const note = `<div class="card mb16" style="border-color:var(--brand-line);background:var(--grad-soft)">
      <div class="card-body" style="display:flex;gap:12px;align-items:flex-start">
        <span style="color:var(--brand);flex:0 0 auto;width:18px;height:18px;display:block">${ICON.get('info')}</span>
        <div>
          <b style="display:block;font-size:13px;margin-bottom:3px">Ranking is not return alone</b>
          <p style="font-size:12.5px;color:var(--ink-2);line-height:1.5">
            The balanced score weighs return (34), drawdown (26), consistency (24) and risk appetite (16).
            A trader who made more but bled harder ranks below a steadier one. Sort by
            <b>Highest return</b> only if you accept that trade-off.
          </p>
        </div>
      </div></div>`;

    return U.head('Discover traders', `${list.length} verified traders matching your filters`,
      `<div style="display:flex;gap:9px;align-items:center">
        <div class="search" style="width:230px">${ICON.get('search')}
          <input class="input" id="discQ" placeholder="Search name or strategy" value="${U.esc(discoverQuery)}">
        </div>
        <select class="select" id="discSort" style="width:180px">
          ${SORTS.map(s => `<option value="${s.k}" ${s.k === discoverSort ? 'selected' : ''}>${s.n}</option>`).join('')}
        </select>
      </div>`) +
      note +
      `<div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:18px" id="discFilters">
        ${FILTERS.map(f => `<button class="chip ${f.k === discoverFilter ? 'brand' : ''}" data-f="${f.k}"
          style="cursor:pointer;padding:6px 12px;font-size:12px">${f.n}</button>`).join('')}
      </div>` +
      (list.length
        ? `<div class="trader-grid">${list.map(traderCard).join('')}</div>`
        : U.card('', U.empty('search', 'No traders match', 'Loosen a filter or clear the search to see the full roster.',
            `<button class="btn primary sm" onclick="CORE.resetFilters()">Clear filters</button>`)));
  }

  /* ======================= 3. Trader Detail ======================= */
  function traderDetail() {
    const t = D.traderById(currentTrader);
    const mine = D.copies.find(c => c.traderId === t.id);

    const hero = `<div class="card mb16">
      <div class="card-body" style="display:flex;gap:20px;align-items:flex-start;flex-wrap:wrap">
        ${U.av(t.name, t.avatar, 'xl')}
        <div style="flex:1;min-width:220px">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:5px">
            <h3 style="font-size:22px;font-weight:800;letter-spacing:-.02em">${U.esc(t.name)}</h3>
            ${t.verified ? `<span class="chip info">${ICON.get('check')} Verified</span>` : ''}
            ${U.riskChip(t.risk)}
          </div>
          <p style="font-size:12.5px;color:var(--muted);margin-bottom:10px">${U.esc(t.handle)} · ${U.esc(t.strategy)} · ${U.esc(t.segment)} · trading since ${U.esc(t.since)}</p>
          <p style="font-size:13px;color:var(--ink-2);max-width:560px;line-height:1.55">${U.esc(t.bio)}</p>
          <div style="display:flex;gap:22px;margin-top:14px;flex-wrap:wrap">
            ${U.metric('AUM', compact(t.aum))}
            ${U.metric('Followers', t.followers.toLocaleString('en-IN'))}
            ${U.metric('Copiers', t.copiers.toLocaleString('en-IN'))}
            ${U.metric('Performance fee', t.fee + '%')}
            ${U.metric('Balanced score', t.score, 'up')}
          </div>
        </div>
        <div style="text-align:right;flex:0 0 auto">
          <b class="num up" style="font-size:34px;font-weight:800;letter-spacing:-.03em;display:block">${U.pct(t.totalReturn, 1)}</b>
          <span style="font-size:11.5px;color:var(--dim);text-transform:uppercase;letter-spacing:.06em">total return</span>
          <div style="margin-top:14px;display:flex;gap:8px;justify-content:flex-end">
            <button class="btn sm" onclick="CORE.shareTrader('${t.id}')">${ICON.get('whatsapp')} Share</button>
            ${mine
              ? `<button class="btn sm ok" onclick="CORE.openCopy('${t.id}')">${ICON.get('gear')} Copy settings</button>`
              : `<button class="btn primary sm" onclick="CORE.openCopy('${t.id}')">${ICON.get('copy')} Copy this trader</button>`}
          </div>
        </div>
      </div></div>`;

    const equity = U.card('Equity curve', `<div class="card-body"><div style="height:250px">
      ${C.area(t.equity, { stroke: 'var(--up)', fill: 'var(--up)', yFmt: v => (v / 1000).toFixed(0) + 'k' })}
    </div></div>`, `<span class="chip">Base ₹1,00,000 · 90 sessions</span>`);

    const dd = U.card('Drawdown', `<div class="card-body"><div style="height:160px">${C.drawdown(t.dd)}</div>
      <div style="display:flex;gap:24px;margin-top:12px">
        ${U.metric('Max drawdown', t.maxDd.toFixed(1) + '%', 'down')}
        ${U.metric('Recovery factor', (t.totalReturn / t.maxDd).toFixed(2))}
        ${U.metric('Sharpe', t.sharpe.toFixed(2))}
      </div></div>`);

    const monthly = U.card('Monthly returns', `<div class="card-body"><div style="height:170px">
      ${C.bars(t.months, { labels: ['O','N','D','J','F','M','A','M','J','J','A','S'], fmt: v => U.pct(v, 1) })}
    </div></div>`);

    const wins = Math.round(t.trades * t.winRate / 100);
    const stats = U.card('Trading statistics', `<div class="card-body">
      <div class="grid g2" style="gap:0 24px">
        <div>
          ${U.kv('Total trades', `<span class="num">${t.trades.toLocaleString('en-IN')}</span>`)}
          ${U.kv('Winning trades', `<span class="num up">${wins.toLocaleString('en-IN')}</span>`)}
          ${U.kv('Losing trades', `<span class="num down">${(t.trades - wins).toLocaleString('en-IN')}</span>`)}
          ${U.kv('Win rate', `<span class="num">${t.winRate.toFixed(1)}%</span>`)}
          ${U.kv('Profit factor', `<span class="num">${t.profitFactor.toFixed(2)}</span>`)}
          ${U.kv('Average trade', `<span class="num">${inr0(t.avgTrade)}</span>`)}
        </div>
        <div>
          ${U.kv('Average profit', `<span class="num up">${inr0(t.avgTrade * 1.9)}</span>`)}
          ${U.kv('Average loss', `<span class="num down">${inr0(t.avgTrade * 0.94)}</span>`)}
          ${U.kv('Risk / reward', `<span class="num">1 : ${(t.profitFactor * 1.1).toFixed(2)}</span>`)}
          ${U.kv('Max consecutive wins', `<span class="num">${Math.round(t.consistency / 8)}</span>`)}
          ${U.kv('Max consecutive losses', `<span class="num">${Math.round(12 - t.consistency / 12)}</span>`)}
          ${U.kv('Recovery factor', `<span class="num">${(t.totalReturn / t.maxDd).toFixed(2)}</span>`)}
        </div>
      </div></div>`);

    const behaviour = U.card('Trading behaviour', `<div class="card-body">
      <div class="grid g2" style="gap:0 24px">
        <div>
          ${U.kv('Average position size', `<span class="num">${inr0(t.aum / 40)}</span>`)}
          ${U.kv('Average holding time', U.esc(t.avgHold))}
          ${U.kv('Trades per day', `<span class="num">${(t.trades / 480).toFixed(1)}</span>`)}
          ${U.kv('Leverage used', `<span class="num">${(1 + t.riskScore / 60).toFixed(1)}×</span>`)}
        </div>
        <div>
          ${U.kv('Instruments', U.esc(t.segment))}
          ${U.kv('Long vs short', `<span class="num">${Math.round(60 + t.consistency / 8)}% / ${100 - Math.round(60 + t.consistency / 8)}%</span>`)}
          ${U.kv('Current exposure', `<span class="num">${t.exposure}%</span>`)}
          ${U.kv('Open positions', `<span class="num">${t.openPositions}</span>`)}
        </div>
      </div>
      <div class="hr"></div>
      <label style="display:block;font-size:11.5px;color:var(--muted);margin-bottom:7px">Risk score ${t.riskScore}/100</label>
      <div class="bar ${t.riskScore > 70 ? 'bad' : t.riskScore > 45 ? 'warn' : 'ok'}"><i style="width:${t.riskScore}%"></i></div>
      </div>`);

    const openPos = D.positions.filter(p => p.traderId === t.id);
    const posCard = U.card('Current positions of this trader',
      openPos.length
        ? U.table([{ t: 'Symbol' }, { t: 'Segment' }, { t: 'Qty', r: 1 }, { t: 'Avg', r: 1 }, { t: 'LTP', r: 1 }, { t: 'P&L', r: 1 }],
            openPos.map(p => `<tr><td><b>${U.esc(p.sym)}</b></td><td>${U.esc(p.seg)}</td>
              <td class="r num">${p.qty}</td><td class="r num">${inr(p.avg)}</td>
              <td class="r num">${inr(p.ltp)}</td><td class="r">${U.signedMoney(p.pnl)}</td></tr>`))
        : U.empty('layers', 'No mirrored positions', 'You are not copying this trader yet, so nothing is mirrored into your account.'),
      '', 'card-body flush');

    return U.head('Trader profile', 'Full performance, behaviour and risk record',
      `<button class="btn sm" onclick="APP.go('discover')">${ICON.get('chevron')} Back to discovery</button>`) +
      hero +
      `<div class="grid g-main mb16"><div>${equity}</div><div>${dd}</div></div>
       <div class="grid g-main mb16"><div>${monthly}</div><div>${behaviour}</div></div>
       <div class="grid g-main mb16"><div>${stats}</div><div>${posCard}</div></div>`;
  }

  /* ======================= 4. Copy settings modal ======================= */
  const ALLOC_MODES = [
    { k: 'fixed',   n: 'Fixed amount',        d: 'Allocate a rupee figure. Position size derives from it.' },
    { k: 'pctCap',  n: 'Percentage of capital',d: 'A share of your total capital follows this trader.' },
    { k: 'pctPos',  n: '% of trader position', d: 'Mirror a fraction of whatever size the trader takes.' },
    { k: 'fixedQty',n: 'Fixed quantity',      d: 'Always trade the same quantity regardless of their size.' },
    { k: 'risk',    n: 'Risk-based',          d: 'Size so each trade risks a set % of your capital at their stop.' }
  ];

  function openCopy(id) {
    const t = D.traderById(id);
    const mine = D.copies.find(c => c.traderId === id);
    const alloc = mine ? mine.allocated : 100000;
    const ratio = mine ? mine.ratio : 25;

    const body = `
      <div style="display:flex;gap:14px;align-items:center;padding:14px;background:var(--panel-2);border:1px solid var(--line);border-radius:var(--r);margin-bottom:20px">
        ${U.av(t.name, t.avatar, 'lg')}
        <div style="flex:1">
          <b style="display:flex;align-items:center;gap:5px;font-size:15px">${U.esc(t.name)}${ICON.get('check', 'verified')}</b>
          <p style="font-size:12px;color:var(--muted);margin-top:2px">${U.esc(t.strategy)} · ${U.esc(t.segment)} · ${t.fee}% performance fee</p>
        </div>
        <div style="text-align:right">
          <b class="num up" style="font-size:19px;font-weight:800">${U.pct(t.totalReturn, 1)}</b>
          <span style="display:block;font-size:10.5px;color:var(--dim)">total return</span>
        </div>
      </div>

      <div class="sec-title">Capital allocation</div>
      <div class="field">
        <label>Allocation method</label>
        <select class="select" id="cpMode">
          ${ALLOC_MODES.map(m => `<option value="${m.k}">${m.n}</option>`).join('')}
        </select>
        <small id="cpModeHelp">${ALLOC_MODES[0].d}</small>
      </div>
      <div class="grid g2" style="gap:14px">
        <div class="field"><label>Amount allocated</label>
          <input class="input num" id="cpAmt" value="${alloc}"><small>Available balance ${inr(D.portfolio.available)}</small></div>
        <div class="field"><label>Copy ratio</label>
          <input class="input num" id="cpRatio" value="${ratio}"><small>Trader buys 100 → you buy ${Math.round(ratio)} at ${ratio}%</small></div>
      </div>

      <div style="padding:13px;background:var(--brand-bg);border:1px solid var(--brand-line);border-radius:var(--r);font-size:12.5px;line-height:1.6">
        <b style="display:block;margin-bottom:4px">Worked example</b>
        Master buys <b>RELIANCE 100 @ ₹1,400</b> (₹1,40,000 notional).
        At <b>${ratio}%</b> of a <b>${inr0(alloc)}</b> allocation your order becomes
        <b class="num">${Math.max(1, Math.round(100 * ratio / 100))} shares ≈ ${inr0(1400 * Math.round(100 * ratio / 100))}</b>,
        rounded down to a whole tradeable quantity.
      </div>

      <div class="sec-title">Risk controls</div>
      <div class="grid g2" style="gap:14px">
        <div class="field"><label>Max capital allocation</label><input class="input num" value="${mine ? mine.allocated : 150000}"></div>
        <div class="field"><label>Max position size (₹)</label><input class="input num" value="50000"></div>
        <div class="field"><label>Max daily loss (%)</label><input class="input num" value="${mine ? mine.maxDaily : 3}"></div>
        <div class="field"><label>Max overall loss (%)</label><input class="input num" value="${mine ? mine.maxOverall : 12}"></div>
        <div class="field"><label>Max drawdown (%)</label><input class="input num" value="10"></div>
        <div class="field"><label>Max open positions</label><input class="input num" value="${mine ? mine.maxPositions : 6}"></div>
        <div class="field"><label>Max leverage</label><input class="input num" value="2"></div>
        <div class="field"><label>Stop after consecutive losses</label><input class="input num" value="4"></div>
      </div>

      <div class="sec-title">Instrument controls</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
        ${['Equity', 'Futures', 'Options', 'Commodity'].map(s => {
          const on = !mine || mine.allow.includes(s);
          return `<label class="chip ${on ? 'ok' : ''}" style="cursor:pointer;padding:8px 13px;font-size:12.5px">
            <input type="checkbox" ${on ? 'checked' : ''} style="margin-right:5px;accent-color:var(--up)">${s}</label>`;
        }).join('')}
      </div>
      <div class="field"><label>Blocked symbols or sectors</label>
        <input class="input" value="${mine && mine.block.length ? U.esc(mine.block.join(', ')) : ''}" placeholder="e.g. YESBANK, penny stocks, PSU banks"></div>

      <div style="display:flex;align-items:center;gap:11px;padding:13px;background:var(--panel-2);border:1px solid var(--line);border-radius:var(--r)">
        <label class="switch"><input type="checkbox" checked><i></i></label>
        <div><b style="display:block;font-size:13px">Alert me on WhatsApp and Telegram</b>
        <span style="font-size:11.5px;color:var(--muted)">Every copy from this trader, plus any rejection.</span></div>
      </div>`;

    const foot = `
      ${mine ? `<button class="btn danger" onclick="CORE.stopCopy('${id}')">${ICON.get('stop')} Stop copying</button>` : ''}
      <div class="spacer"></div>
      <button class="btn" onclick="UI.closeModal()">Cancel</button>
      <button class="btn primary" onclick="CORE.saveCopy('${id}')">${ICON.get('check')} ${mine ? 'Save settings' : 'Start copying'}</button>`;

    U.openModal(mine ? 'Copy settings — ' + t.name : 'Copy ' + t.name, body, foot, true);

    const sel = document.getElementById('cpMode');
    const help = document.getElementById('cpModeHelp');
    if (sel) sel.onchange = () => { help.textContent = (ALLOC_MODES.find(m => m.k === sel.value) || {}).d || ''; };
  }

  /* ======================= 5. My Copied Traders ======================= */
  function copied() {
    const cards = D.copies.map(c => {
      const t = D.traderById(c.traderId);
      const tone = c.status === 'Active' ? 'ok' : c.status === 'Paused' ? 'warn' : 'bad';
      return `<div class="card">
        <div class="card-body">
          <div style="display:flex;gap:12px;align-items:flex-start;margin-bottom:14px">
            ${U.av(t.name, t.avatar, 'lg')}
            <div style="flex:1;min-width:0">
              <b style="display:flex;align-items:center;gap:5px;font-size:15px">${U.esc(t.name)}${ICON.get('check', 'verified')}</b>
              <p style="font-size:11.5px;color:var(--muted);margin-top:2px">${U.esc(c.mode)} · ${c.ratio}% · since ${U.esc(c.since)}</p>
            </div>
            <span class="chip ${tone}">${c.status}</span>
          </div>
          <div class="grid g4" style="gap:12px;margin-bottom:14px">
            ${U.metric('Allocated', inr0(c.allocated))}
            ${U.metric('Current value', inr0(c.current))}
            ${U.metric('Return', U.pct(c.ret), c.ret >= 0 ? 'up' : 'down')}
            ${U.metric('Drawdown', c.dd.toFixed(1) + '%', 'down')}
          </div>
          <div style="display:flex;align-items:center;gap:9px;margin-bottom:13px">
            <span style="font-size:11.5px;color:var(--muted);flex:0 0 auto">${c.copied} trades copied</span>
            <div class="bar ${c.ret >= 0 ? 'ok' : 'bad'}" style="flex:1"><i style="width:${Math.min(100, Math.abs(c.ret) * 4)}%"></i></div>
            <span style="font-size:13px;font-weight:700;flex:0 0 auto">${U.signedMoney(c.pnl, 0)}</span>
          </div>
          <div style="display:flex;gap:8px">
            ${c.status === 'Active'
              ? `<button class="btn sm warn" style="flex:1" onclick="CORE.pause('${c.traderId}')">${ICON.get('pause')} Pause</button>`
              : `<button class="btn sm ok" style="flex:1" onclick="CORE.resume('${c.traderId}')">${ICON.get('play')} Resume</button>`}
            <button class="btn sm danger" onclick="CORE.stopCopy('${c.traderId}')">${ICON.get('stop')} Stop</button>
            <button class="btn sm" onclick="CORE.openCopy('${c.traderId}')">${ICON.get('gear')} Settings</button>
          </div>
        </div></div>`;
    }).join('');

    const totals = D.copies.reduce((a, c) => ({
      alloc: a.alloc + c.allocated, cur: a.cur + c.current, pnl: a.pnl + c.pnl, n: a.n + c.copied
    }), { alloc: 0, cur: 0, pnl: 0, n: 0 });

    return U.head('My copied traders', `${D.copies.filter(c => c.status === 'Active').length} active · ${D.copies.length} total relationships`,
      `<button class="btn warn" onclick="CORE.pauseAll()">${ICON.get('pause')} Pause all</button>
       <button class="btn primary" onclick="APP.go('discover')">${ICON.get('plus')} Copy new trader</button>`) +
      `<div class="grid g4 mb16">
        ${U.kpi('Total allocated', inr0(totals.alloc), null, 'wallet')}
        ${U.kpi('Current value', inr0(totals.cur), null, 'pie', 'c')}
        ${U.kpi('Aggregate P&L', inr0(totals.pnl), { txt: U.pct(totals.pnl / totals.alloc * 100), cls: 'up' }, 'trend', 'g')}
        ${U.kpi('Trades copied', totals.n, null, 'copy', 'a')}
      </div>
      <div class="grid g2">${cards}</div>`;
  }

  /* ======================= 6. Live Copy Trading ======================= */
  function live() {
    const stageName = i => D.STATUSES[i] || '';
    const rows = D.liveCopy.map(r => {
      const t = D.traderById(r.traderId);
      const tone = { 'Filled': 'ok', 'Partially Filled': 'warn', 'Submitted': 'info',
        'Order Created': 'info', 'Risk Checked': 'info', 'Signal Received': 'info',
        'Rejected': 'bad', 'Cancelled': 'bad', 'Failed': 'bad' }[r.status] || '';
      return `<tr>
        <td class="num mut">${U.esc(r.t)}</td>
        <td>${U.traderCell(t, t.handle)}</td>
        <td><b>${U.esc(r.sym)}</b></td>
        <td><span class="chip ${r.act === 'BUY' ? 'ok' : 'bad'}">${r.act}</span></td>
        <td class="r num mut">${r.mQty}</td>
        <td class="r num">${r.qty}</td>
        <td class="r num">${inr(r.price)}</td>
        <td><span class="chip ${tone}">${U.esc(r.status)}</span></td>
        <td style="max-width:280px;white-space:normal;font-size:11.5px;color:var(--muted)">${U.esc(r.err || stageName(r.stage))}</td>
      </tr>`;
    });

    const pipeline = `<div class="card mb16">
      <div class="card-head"><h3>Copy execution pipeline</h3><div class="spacer"></div>
        <span class="chip ok">${ICON.get('zap')} Engine live</span></div>
      <div class="card-body">
        <div class="pipe">
          ${[
            ['Master trade', 'Raghav BUY RELIANCE 100', 'done'],
            ['Trade event bus', 'Fan-out to 4 copiers', 'done'],
            ['Risk engine', 'Limits checked · pass', 'done'],
            ['Position sizing', '25% → 20 shares', 'done'],
            ['User rules', 'Equity allowed', 'done'],
            ['Broker order', 'Angel One · MARKET', 'live'],
            ['Confirmation', 'Awaiting fill', ''],
            ['Portfolio update', 'Ledger + P&L', '']
          ].map(([l, v, c], i) => `<div class="pipe-step ${c}"><label>${i + 1}. ${l}</label><b>${v}</b></div>`).join('')}
        </div>
        <p style="font-size:12px;color:var(--muted);margin-top:14px;line-height:1.55">
          Orders are recorded only after the broker answers. The dashboard never invents a fill —
          if the broker rejects, the row turns red with the raw reason attached.
        </p>
      </div></div>`;

    return U.head('Live copy trading', 'Every master signal, its risk verdict and the order it became',
      `<span class="chip ok">${ICON.get('broadcast')} Streaming</span>
       <button class="btn sm" onclick="UI.toast('Feed refreshed','ok')">${ICON.get('refresh')} Refresh</button>`) +
      pipeline +
      U.card('Signal to order', U.table([
        { t: 'Time' }, { t: 'Trader' }, { t: 'Symbol' }, { t: 'Action' },
        { t: 'Master qty', r: 1 }, { t: 'Your qty', r: 1 }, { t: 'Price', r: 1 },
        { t: 'Status' }, { t: 'Detail' }
      ], rows), '', 'card-body flush');
  }

  /* ======================= 7. Copy History ======================= */
  function history() {
    const rows = D.copyHistory.map(h => {
      const t = D.traderById(h.traderId);
      const slipTone = Math.abs(h.slipBps) < 4 ? 'ok' : Math.abs(h.slipBps) < 8 ? 'warn' : 'bad';
      return `<tr>
        <td class="num mut">${U.esc(h.t)}</td>
        <td>${U.traderCell(t, t.strategy)}</td>
        <td><b>${U.esc(h.sym)}</b></td>
        <td><span class="chip ${h.act === 'BUY' ? 'ok' : 'bad'}">${h.act}</span></td>
        <td class="r num">${inr(h.mPrice)}</td>
        <td class="r num">${inr(h.uPrice)}</td>
        <td class="r"><span class="chip ${slipTone}">${h.slip >= 0 ? '+' : '−'}₹${Math.abs(h.slip).toFixed(2)} · ${Math.abs(h.slipBps)} bps</span></td>
        <td class="r num mut">${h.mQty} → ${h.uQty}</td>
        <td class="r num mut">${h.lag} ms</td>
        <td class="num mut" style="font-size:11.5px">${U.esc(h.bId)}</td>
        <td class="r">${h.pnl ? U.signedMoney(h.pnl, 0) : '<span class="mut">—</span>'}</td>
      </tr>`;
    });

    const avgSlip = (D.copyHistory.reduce((s, h) => s + Math.abs(h.slipBps), 0) / D.copyHistory.length).toFixed(1);
    const avgLag = Math.round(D.copyHistory.reduce((s, h) => s + h.lag, 0) / D.copyHistory.length);

    return U.head('Copy history', 'What the master did, what you actually got, and the gap between them',
      `<button class="btn sm" onclick="UI.toast('CSV export queued','ok')">${ICON.get('download')} Export CSV</button>`) +
      `<div class="grid g4 mb16">
        ${U.kpi('Copies recorded', D.copyHistory.length, null, 'history')}
        ${U.kpi('Average slippage', avgSlip + ' bps', { txt: 'well inside tolerance', cls: 'up' }, 'scale', 'g')}
        ${U.kpi('Average copy latency', avgLag + ' ms', { txt: 'master fill → your fill', cls: 'mut' }, 'clock', 'c')}
        ${U.kpi('Fill rate', '96.4%', { txt: '2 rejected of 56', cls: 'mut' }, 'target', 'a')}
      </div>` +
      U.card('Every copied trade', U.table([
        { t: 'Time' }, { t: 'Trader' }, { t: 'Symbol' }, { t: 'Action' },
        { t: 'Master price', r: 1 }, { t: 'Your price', r: 1 }, { t: 'Slippage', r: 1 },
        { t: 'Qty', r: 1 }, { t: 'Latency', r: 1 }, { t: 'Broker order ID' }, { t: 'P&L', r: 1 }
      ], rows), '', 'card-body flush');
  }

  /* ======================= 8. Watchlist ======================= */
  function watchlist() {
    const rows = D.watchlist.map(w => `<tr>
      <td><b>${U.esc(w.sym)}</b></td>
      <td class="r num">${inr(w.ltp)}</td>
      <td class="r">${U.signedMoney(w.ch)}</td>
      <td class="r">${U.signedPct(w.cp)}</td>
      <td class="r"><button class="btn xs" onclick="UI.toast('Alert set for ${U.esc(w.sym)}','ok')">${ICON.get('bell')} Alert</button></td>
    </tr>`);
    return U.head('Watchlist', 'Symbols you follow, independent of what your traders hold',
      `<button class="btn primary sm" onclick="UI.toast('Symbol search opened','info')">${ICON.get('plus')} Add symbol</button>`) +
      U.card('Tracked symbols', U.table(
        [{ t: 'Symbol' }, { t: 'LTP', r: 1 }, { t: 'Change', r: 1 }, { t: 'Change %', r: 1 }, { t: '', r: 1 }], rows),
        '', 'card-body flush');
  }

  /* ======================= actions ======================= */
  function openTrader(id) { currentTrader = id; APP.go('trader'); }
  function resetFilters() { discoverFilter = 'all'; discoverQuery = ''; APP.render('discover'); }
  function pause(id) { const t = D.traderById(id); U.toast(`Copying paused for ${t.name}`, 'warn'); }
  function resume(id) { const t = D.traderById(id); U.toast(`Copying resumed for ${t.name}`, 'ok'); }
  function stopCopy(id) {
    const t = D.traderById(id); U.closeModal();
    U.toast(`Stopped copying ${t.name}. Open positions were left untouched.`, 'bad', 4200);
  }
  function saveCopy(id) {
    const t = D.traderById(id); U.closeModal();
    U.toast(`Copy settings saved for ${t.name}`, 'ok');
  }
  function pauseAll() { U.toast('All copying paused. Open positions stay as they are.', 'warn', 4000); }
  function closeAll() {
    U.openModal('Close all positions?',
      `<p style="font-size:13.5px;line-height:1.6;color:var(--ink-2)">
        This squares off all <b>7 open positions</b> across <b>4 traders</b> at market.
        Copying itself keeps running unless you pause it separately.</p>
       <div style="margin-top:14px;padding:13px;background:var(--down-bg);border:1px solid rgba(240,82,95,.32);border-radius:var(--r);font-size:12.5px">
        <b>Estimated realisation</b> ₹8,42,180 · <b>booked P&L</b> <span class="up num">+₹66,890.50</span>
       </div>`,
      `<div class="spacer"></div>
       <button class="btn" onclick="UI.closeModal()">Cancel</button>
       <button class="btn danger" onclick="UI.closeModal();UI.toast('Square-off sent to broker for 7 positions','bad',4200)">
         ${ICON.get('stop')} Close all positions</button>`);
  }
  function shareTrader(id) {
    const t = D.traderById(id);
    U.sendWhatsApp(`I am copying ${t.name} on TradeCopy.\n${t.strategy} · ${U.pct(t.totalReturn, 1)} total return · ${t.winRate.toFixed(1)}% win rate · max DD ${t.maxDd.toFixed(1)}%\nProfile: https://tradecopy.app/t/${t.id}`);
  }

  /* ---- wire events after render ---- */
  function bind(id) {
    if (id === 'home') {
      const seg = document.getElementById('rangeSeg');
      if (seg) seg.onclick = e => {
        const b = e.target.closest('button'); if (!b) return;
        rangeTab = b.dataset.r; APP.render('home');
      };
    }
    if (id === 'discover') {
      const q = document.getElementById('discQ');
      if (q) q.oninput = e => { discoverQuery = e.target.value; renderList(); };
      const s = document.getElementById('discSort');
      if (s) s.onchange = e => { discoverSort = e.target.value; renderList(); };
      const f = document.getElementById('discFilters');
      if (f) f.onclick = e => {
        const b = e.target.closest('[data-f]'); if (!b) return;
        discoverFilter = b.dataset.f; APP.render('discover');
        const qq = document.getElementById('discQ'); if (qq) qq.focus();
      };
    }
  }
  function renderList() {
    const host = document.querySelector('#s-discover .trader-grid');
    const list = filteredTraders();
    if (host) host.innerHTML = list.map(traderCard).join('');
    else APP.render('discover');
  }

  return {
    dashboard, discover, traderDetail, copied, live, history, watchlist,
    openTrader, openCopy, resetFilters, pause, resume, stopCopy, saveCopy,
    pauseAll, closeAll, shareTrader, bind
  };
})();
