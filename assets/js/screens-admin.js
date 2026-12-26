/* ===========================================================================
   Screens — Leaderboard, Trader-side dashboard, Admin console,
   Audit & security, Settings, Help.
   =========================================================================== */

const ADMIN = (() => {
  const U = UI, D = DEMO, C = CHART;
  const { inr, inr0, compact } = D.fmt;

  /* ======================= Leaderboard ======================= */
  let board = 'best';
  const BOARDS = [
    { k: 'best', n: 'Best performing', d: 'Highest total return — read the drawdown column before you copy.' },
    { k: 'consistent', n: 'Most consistent', d: 'Fewest losing months. Boring is a feature here.' },
    { k: 'lowdd', n: 'Lowest drawdown', d: 'Shallowest peak-to-trough pain, whatever the return.' },
    { k: 'safe', n: 'Conservative', d: 'Low leverage, long holds, defined risk.' },
    { k: 'copied', n: 'Most copied', d: 'Largest follower capital. Popularity is not performance.' },
    { k: 'rising', n: 'Rising this week', d: 'Strongest last 7 sessions. Small sample — treat as a watchlist.' }
  ];

  function leaderboard() {
    const meta = BOARDS.find(b => b.k === board);
    const list = D.boards[board] || [];

    const rows = list.map((t, i) => `<tr>
      <td><span class="rank-badge ${i < 3 ? 'g' + (i + 1) : ''}">${i + 1}</span></td>
      <td>${U.traderCell(t, t.handle)}</td>
      <td>${U.esc(t.strategy)}</td>
      <td class="r"><span class="num up">${U.pct(t.totalReturn, 1)}</span></td>
      <td class="r"><span class="num up">${U.pct(t.monthly, 1)}</span></td>
      <td class="r num">${t.winRate.toFixed(1)}%</td>
      <td class="r"><span class="num down">${t.maxDd.toFixed(1)}%</span></td>
      <td class="r num">${t.consistency}</td>
      <td class="r num">${t.copiers.toLocaleString('en-IN')}</td>
      <td>${U.riskChip(t.risk)}</td>
      <td class="r"><span class="chip brand">${t.score}</span></td>
      <td class="r"><button class="btn primary xs" onclick="CORE.openCopy('${t.id}')">Copy</button></td>
    </tr>`);

    const caution = `<div class="card mb16" style="border-color:rgba(245,165,36,.36);background:var(--warn-bg)">
      <div class="card-body" style="display:flex;gap:12px;align-items:flex-start">
        <span style="color:var(--warn);width:19px;height:19px;flex:0 0 auto;display:block">${ICON.get('alert')}</span>
        <p style="font-size:12.5px;color:var(--ink-2);line-height:1.6">
          Every board here is sorted on one axis only, which is exactly how people pick badly.
          The <b>Score</b> column is the balanced view — return, drawdown, consistency and risk together.
          A trader can top this table and still be wrong for your capital.
        </p></div></div>`;

    return U.head('Leaderboard', U.esc(meta.d)) +
      `<div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:18px" id="lbTabs">
        ${BOARDS.map(b => `<button class="chip ${b.k === board ? 'brand' : ''}" data-b="${b.k}"
          style="cursor:pointer;padding:7px 13px;font-size:12.5px">${b.n}</button>`).join('')}
      </div>` + caution +
      U.card(meta.n, U.table([
        { t: '#' }, { t: 'Trader' }, { t: 'Strategy' }, { t: 'Total', r: 1 }, { t: 'Monthly', r: 1 },
        { t: 'Win rate', r: 1 }, { t: 'Max DD', r: 1 }, { t: 'Consistency', r: 1 },
        { t: 'Copiers', r: 1 }, { t: 'Risk' }, { t: 'Score', r: 1 }, { t: '', r: 1 }
      ], rows), '', 'card-body flush');
  }

  /* ======================= Trader-side dashboard ======================= */
  function myStrategy() {
    const s = D.myStrategy;
    const eq = D.traders[0].equity.slice(-40);

    return U.head('Trader dashboard', 'Your side of the platform — the strategy other people copy',
      `<span class="chip ok">${ICON.get('broadcast')} Strategy live</span>
       <button class="btn warn sm" onclick="UI.toast('Strategy paused — copiers notified','warn')">${ICON.get('pause')} Pause strategy</button>
       <button class="btn danger sm" onclick="UI.toast('Strategy stopped','bad')">${ICON.get('stop')} Stop</button>`) +
      `<div class="grid g6 mb16">
        ${U.kpi('Assets under copy', compact(s.aum), null, 'wallet')}
        ${U.kpi('Followers', s.followers, { txt: s.copiers + ' copying', cls: 'mut' }, 'users', 'c')}
        ${U.kpi('Total P&L', inr0(s.pnl), { txt: U.pct(s.ret), cls: 'up' }, 'trend', 'g')}
        ${U.kpi('Drawdown', s.dd + '%', { txt: 'within your 10% cap', cls: 'mut' }, 'arrowDown', 'a')}
        ${U.kpi('Open positions', s.openPositions, { txt: s.ordersToday + ' orders today', cls: 'mut' }, 'layers')}
        ${U.kpi('Fees earned', inr0(s.feesEarned), { txt: s.feeRate + '% performance fee', cls: 'up' }, 'scale', 'g')}
      </div>

      <div class="grid g-main mb16">
        <div>${U.card('Strategy equity', `<div class="card-body"><div style="height:230px">
          ${C.area(eq, { stroke: 'var(--up)', fill: 'var(--up)', yFmt: v => (v / 1000).toFixed(0) + 'k' })}
        </div></div>`, `<span class="chip">${U.esc(s.name)}</span>`)}</div>
        <div>${U.card('Strategy controls', `<div class="card-body">
          <div class="field"><label>Maximum position size</label><input class="input num" value="${s.maxPosition}"></div>
          <div class="field"><label>Maximum leverage</label><input class="input num" value="${s.maxLeverage}"></div>
          <div class="field"><label>Daily stop (%)</label><input class="input num" value="${s.dailyStop}"></div>
          <div class="field"><label>Performance fee (%)</label><input class="input num" value="${s.feeRate}"></div>
          <div style="display:flex;align-items:center;gap:11px;padding:12px;background:var(--panel-2);border:1px solid var(--line);border-radius:var(--r);margin-bottom:14px">
            <label class="switch"><input type="checkbox" checked><i></i></label>
            <div><b style="display:block;font-size:12.5px">Accept new copiers</b>
            <span style="font-size:11px;color:var(--muted)">Turn off to cap your AUM</span></div>
          </div>
          <button class="btn primary block" onclick="UI.toast('Strategy settings saved','ok')">${ICON.get('check')} Save controls</button>
        </div>`)}</div>
      </div>

      ${U.card('Your copiers', U.table([
        { t: 'Copier' }, { t: 'Allocated', r: 1 }, { t: 'Their return', r: 1 }, { t: 'Copied since' }, { t: 'Fee earned', r: 1 }, { t: 'Status' }
      ], [
        ['Meera K.', 320000, 22.4, '12 Mar 2026', 8420, 'Active'],
        ['Vikram S.', 250000, 19.8, '02 Apr 2026', 6180, 'Active'],
        ['Ananya R.', 180000, 16.2, '21 Apr 2026', 3940, 'Active'],
        ['Kabir M.', 140000, -2.4, '19 Jun 2026', 0, 'Paused'],
        ['Rhea T.', 95000, 11.6, '08 Jul 2026', 1820, 'Active']
      ].map(([n, a, r, d, f, st]) => `<tr>
        <td><div class="cell-2">${U.av(n, 'linear-gradient(135deg,#5B6CFF,#8B5CF6)', 'sm')}<div><b>${U.esc(n)}</b><span>Copier</span></div></div></td>
        <td class="r num">${inr0(a)}</td>
        <td class="r">${U.signedPct(r)}</td>
        <td class="mut">${U.esc(d)}</td>
        <td class="r num">${f ? inr0(f) : '—'}</td>
        <td>${U.statusChip(st)}</td></tr>`)), '', 'card-body flush')}`;
  }

  /* ======================= Admin console ======================= */
  function adminConsole() {
    const a = D.admin;

    const svcRows = a.services.map(s => `<tr>
      <td><b>${U.esc(s.name)}</b></td>
      <td>${s.ok ? '<span class="chip ok">Operational</span>' : '<span class="chip warn">Degraded</span>'}</td>
      <td class="mut">${U.esc(s.detail)}</td>
    </tr>`);

    const errRows = a.errors.map(e => `<tr>
      <td class="num mut">${U.esc(e.t)}</td>
      <td>${U.esc(e.broker)}</td>
      <td class="num"><span class="chip bad">${U.esc(e.code)}</span></td>
      <td style="white-space:normal">${U.esc(e.msg)}</td>
      <td class="r num">${e.count}</td>
    </tr>`);

    const traderRows = D.traders.slice(0, 6).map(t => `<tr>
      <td>${U.traderCell(t, t.handle)}</td>
      <td>${t.verified ? '<span class="chip ok">Verified</span>' : '<span class="chip warn">Pending</span>'}</td>
      <td class="r"><span class="num up">${U.pct(t.totalReturn, 1)}</span></td>
      <td class="r"><span class="num down">${t.maxDd.toFixed(1)}%</span></td>
      <td class="r num">${compact(t.aum)}</td>
      <td class="r num">${t.copiers.toLocaleString('en-IN')}</td>
      <td>${U.riskChip(t.risk)}</td>
      <td class="r"><button class="btn xs" onclick="UI.toast('Trader review opened','info')">Review</button></td>
    </tr>`);

    const alert = !a.services.every(s => s.ok) ? `
      <div class="card mb16" style="border-color:rgba(245,165,36,.4);background:var(--warn-bg)">
        <div class="card-body" style="display:flex;gap:12px;align-items:center">
          <span style="color:var(--warn);width:19px;height:19px;flex:0 0 auto;display:block">${ICON.get('alert')}</span>
          <div style="flex:1">
            <b style="display:block;font-size:13.5px">Order service is degraded</b>
            <span style="font-size:12.5px;color:var(--ink-2)">p99 latency 1.24 s, queue depth 84. Copy orders are landing but slower than target.</span>
          </div>
          <button class="btn sm" onclick="UI.toast('Runbook opened','info')">Open runbook</button>
        </div></div>` : '';

    return U.head('Admin console', 'Platform health, trader supervision and the failures worth waking up for',
      `<span class="chip ok">${ICON.get('server')} 7 of 8 services healthy</span>`) +
      alert +
      `<div class="sec-title">Users</div>
       <div class="grid g6 mb20">
        ${U.kpi('Total users', a.users.total.toLocaleString('en-IN'), null, 'users')}
        ${U.kpi('Active', a.users.active.toLocaleString('en-IN'), null, 'check', 'g')}
        ${U.kpi('KYC pending', a.users.kycPending, { txt: 'needs review', cls: 'down' }, 'alert', 'a')}
        ${U.kpi('Broker linked', a.users.brokerLinked.toLocaleString('en-IN'), null, 'plug', 'c')}
        ${U.kpi('Suspended', a.users.suspended, null, 'lock', 'r')}
        ${U.kpi('Copy relationships', a.traders.copiers.toLocaleString('en-IN'), null, 'copy')}
      </div>

      <div class="sec-title">Trading today</div>
      <div class="grid g6 mb20">
        ${U.kpi('Orders', a.trading.ordersToday.toLocaleString('en-IN'), null, 'layers')}
        ${U.kpi('Rejected', a.trading.rejected, { txt: '2.1% of total', cls: 'down' }, 'close', 'r')}
        ${U.kpi('Failed', a.trading.failed, { txt: 'never reached broker', cls: 'down' }, 'alert', 'r')}
        ${U.kpi('Position mismatches', a.trading.mismatches, { txt: 'all auto-resolved', cls: 'mut' }, 'scale', 'a')}
        ${U.kpi('Avg latency', a.trading.avgLatency + ' ms', null, 'clock', 'c')}
        ${U.kpi('p99 latency', a.trading.p99Latency + ' ms', { txt: 'above 1s target', cls: 'down' }, 'clock', 'a')}
      </div>

      <div class="grid g-main mb16">
        <div>${U.card('Master traders', U.table([
          { t: 'Trader' }, { t: 'Verification' }, { t: 'Return', r: 1 }, { t: 'Max DD', r: 1 },
          { t: 'AUM', r: 1 }, { t: 'Copiers', r: 1 }, { t: 'Risk' }, { t: '', r: 1 }
        ], traderRows), '', 'card-body flush')}</div>
        <div>${U.card('System services', U.table([
          { t: 'Service' }, { t: 'Status' }, { t: 'Detail' }
        ], svcRows), '', 'card-body flush')}</div>
      </div>

      ${U.card('Broker errors today', U.table([
        { t: 'Time' }, { t: 'Broker' }, { t: 'Code' }, { t: 'Message' }, { t: 'Count', r: 1 }
      ], errRows), '', 'card-body flush')}`;
  }

  /* ======================= Audit & security ======================= */
  function auditScreen() {
    const rows = D.audit.map(a => `<tr>
      <td class="num mut">${U.esc(a.t)}</td>
      <td><b>${U.esc(a.actor)}</b></td>
      <td>${U.esc(a.act)}</td>
      <td class="num mut">${U.esc(a.scope)}</td>
      <td class="num mut">${U.esc(a.ip)}</td>
      <td class="num mut" style="font-size:11.5px">${U.esc(a.hash)}</td>
    </tr>`);

    const sessRows = D.sessions.map(s => `<tr>
      <td><b>${U.esc(s.device)}</b>${s.current ? ' <span class="chip ok">This device</span>' : ''}</td>
      <td class="mut">${U.esc(s.loc)}</td>
      <td class="num mut">${U.esc(s.ip)}</td>
      <td class="mut">${U.esc(s.last)}</td>
      <td class="r">${s.current ? '' : `<button class="btn xs danger" onclick="UI.toast('Session revoked','bad')">Revoke</button>`}</td>
    </tr>`);

    const security = U.card('Account security', `<div class="card-body">
      ${[
        ['Two-factor authentication', 'TOTP app · enabled 12 Jan 2026', true],
        ['Withdrawal whitelist', 'Only HDFC ••4821 can receive payouts', true],
        ['API key rotation', 'Broker token rotates every 24 hours', true],
        ['Login alerts', 'New device alerts on WhatsApp and email', true],
        ['Immutable trade log', 'Every order event hash-chained', true]
      ].map(([n, d, on]) => `
        <div style="display:flex;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid var(--line)">
          <div style="flex:1"><b style="display:block;font-size:13px">${U.esc(n)}</b>
          <span style="font-size:11.5px;color:var(--muted)">${U.esc(d)}</span></div>
          <label class="switch"><input type="checkbox" ${on ? 'checked' : ''}><i></i></label>
        </div>`).join('')}
      </div>`);

    return U.head('Audit and security', 'Who did what, from where, and whether the record can be altered') +
      `<div class="grid g-main mb16">
        <div>${U.card('Activity log', U.table([
          { t: 'Time' }, { t: 'Actor' }, { t: 'Action' }, { t: 'Scope' }, { t: 'IP' }, { t: 'Event hash' }
        ], rows), `<button class="btn sm" onclick="UI.toast('Audit log exported','ok')">${ICON.get('download')} Export</button>`, 'card-body flush')}</div>
        <div>${security}</div>
      </div>

      <div class="grid g-main">
        <div>${U.card('Active sessions', U.table([
          { t: 'Device' }, { t: 'Location' }, { t: 'IP' }, { t: 'Last seen' }, { t: '', r: 1 }
        ], sessRows), '', 'card-body flush')}</div>
        <div>${U.card('Order lifecycle integrity', `<div class="card-body">
          <p style="font-size:12.5px;color:var(--ink-2);line-height:1.6;margin-bottom:14px">
            Each order writes an append-only event chain. Every entry carries the hash of the one
            before it, so a silently edited record breaks the chain and shows up on the next audit run.</p>
          <div class="pipe" style="flex-direction:column;gap:6px">
            ${['Signal received', 'Risk checked', 'Order created', 'Sent to broker', 'Broker acknowledged', 'Filled', 'Ledger updated']
              .map((s, i) => `<div class="pipe-step done" style="flex:none"><label>Event ${i + 1}</label><b>${s}</b></div>`).join('')}
          </div>
          <div class="hr"></div>
          ${U.kv('Chain verified', '<span class="chip ok">09:34 today</span>')}
          ${U.kv('Broken links', '<span class="num">0</span>')}
        </div>`)}</div>
      </div>`;
  }

  /* ======================= Settings ======================= */
  function settings() {
    const m = D.me;
    return U.head('Settings', 'Profile, defaults and how aggressive the platform is allowed to be on your behalf') +
      `<div class="grid g-main mb16">
        <div>${U.card('Profile', `<div class="card-body">
          <div style="display:flex;gap:16px;align-items:center;margin-bottom:20px">
            ${U.av(m.name, m.colour, 'xl')}
            <div>
              <b style="display:block;font-size:17px">${U.esc(m.name)}</b>
              <span style="font-size:12.5px;color:var(--muted)">${U.esc(m.email)} · client ${U.esc(m.clientId)}</span>
              <div style="display:flex;gap:6px;margin-top:8px">
                <span class="chip ok">${ICON.get('check')} KYC ${U.esc(m.kyc)}</span>
                <span class="chip brand">${U.esc(m.plan)}</span>
              </div>
            </div>
          </div>
          <div class="grid g2" style="gap:14px">
            <div class="field"><label>Full name</label><input class="input" value="${U.esc(m.name)}"></div>
            <div class="field"><label>Email</label><input class="input" value="${U.esc(m.email)}"></div>
            <div class="field"><label>Mobile</label><input class="input num" value="${U.esc(m.phone)}"></div>
            <div class="field"><label>Member since</label><input class="input" value="${U.esc(m.since)}" readonly></div>
          </div>
          <button class="btn primary" onclick="UI.toast('Profile saved','ok')">${ICON.get('check')} Save profile</button>
        </div>`)}</div>

        <div>${U.card('Copy defaults', `<div class="card-body">
          <p style="font-size:12.5px;color:var(--muted);line-height:1.55;margin-bottom:16px">
            Applied to every new trader you copy. You can still override them per trader.</p>
          <div class="field"><label>Default allocation method</label>
            <select class="select"><option>Percentage of capital</option><option>Fixed amount</option>
            <option>% of trader position</option><option>Fixed quantity</option><option>Risk-based</option></select></div>
          <div class="field"><label>Default copy ratio (%)</label><input class="input num" value="25"></div>
          <div class="field"><label>Default max daily loss (%)</label><input class="input num" value="3"></div>
          <div class="field"><label>Default max positions</label><input class="input num" value="6"></div>
          <button class="btn primary block" onclick="UI.toast('Defaults saved','ok')">Save defaults</button>
        </div>`)}</div>
      </div>

      <div class="grid g-main">
        <div>${U.card('Preferences', `<div class="card-body">
          ${[
            ['Dark theme', 'Terminal-style dark canvas', true],
            ['Confirm before every copy', 'Ask before each mirrored order', false],
            ['Sound on fill', 'Audible cue when an order fills', false],
            ['Show P&L in header', 'Keep running P&L always visible', true],
            ['Compact tables', 'Denser rows, more per screen', false]
          ].map(([n, d, on]) => `
            <div style="display:flex;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid var(--line)">
              <div style="flex:1"><b style="display:block;font-size:13px">${U.esc(n)}</b>
              <span style="font-size:11.5px;color:var(--muted)">${U.esc(d)}</span></div>
              <label class="switch"><input type="checkbox" ${on ? 'checked' : ''}><i></i></label>
            </div>`).join('')}
        </div>`)}</div>
        <div>${U.card('Danger zone', `<div class="card-body">
          <p style="font-size:12.5px;color:var(--ink-2);line-height:1.6;margin-bottom:16px">
            These actions affect live money. Copying stops immediately; open positions are only
            touched if you say so explicitly.</p>
          <button class="btn warn block mb12" onclick="CORE.pauseAll()">${ICON.get('pause')} Pause all copying</button>
          <button class="btn danger block mb12" onclick="UI.toast('All copy relationships ended','bad')">${ICON.get('stop')} End every copy relationship</button>
          <button class="btn danger block" onclick="UI.toast('Account closure needs a support call','warn')">${ICON.get('logout')} Close account</button>
        </div>`)}</div>
      </div>`;
  }

  /* ======================= Help ======================= */
  function help() {
    const faqs = [
      ['Does TradeCopy hold my money?', 'No. Funds stay in your broker account. The platform only sends orders to the broker that already holds your capital, which is why balances here are read from the broker rather than stored.'],
      ['What happens if my broker disconnects mid-session?', 'New copy orders stop immediately and you are alerted on WhatsApp and Telegram. Existing positions are untouched — the platform will not square off something it cannot currently see.'],
      ['Why is my fill price different from the trader\'s?', 'The master fills first, then your order goes out. That gap shows as slippage in Copy History, measured in basis points per copy so you can judge whether it is acceptable.'],
      ['Can I copy only part of a trader\'s position?', 'Yes. Five allocation methods are available, from a flat rupee amount to a percentage of whatever size the trader takes. Rounding always goes down to a whole tradeable quantity.'],
      ['Does Fox Trader need to stay open?', 'Yes. The bridge drives the terminal that is already logged in, so orders can only be placed while Fox Trader is running on that machine.'],
      ['Where do TradingView alerts fit in?', 'A trader\'s Pine strategy posts to your webhook endpoint. The alert is verified, deduplicated, then fanned out through the same risk engine as any other copy signal.']
    ];

    return U.head('Help and support', 'The questions people actually ask before trusting a copy platform') +
      `<div class="grid g-main mb16">
        <div>${U.card('Frequently asked', `<div class="card-body">
          ${faqs.map(([q, a], i) => `
            <details ${i === 0 ? 'open' : ''} style="border-bottom:1px solid var(--line);padding:13px 0">
              <summary style="cursor:pointer;font-size:13.5px;font-weight:600;list-style:none;display:flex;align-items:center;gap:8px">
                <span style="width:15px;height:15px;color:var(--brand);flex:0 0 auto">${ICON.get('help')}</span>${U.esc(q)}</summary>
              <p style="font-size:12.5px;color:var(--muted);line-height:1.65;margin-top:9px;padding-left:23px">${U.esc(a)}</p>
            </details>`).join('')}
        </div>`)}</div>
        <div>${U.card('Talk to us', `<div class="card-body">
          <button class="btn block mb12" style="color:#25D366;border-color:rgba(37,211,102,.35)"
            onclick="UI.sendWhatsApp('Hi TradeCopy support, I need help with my copy trading account (client TC-100482).')">
            ${ICON.get('whatsapp')} WhatsApp support</button>
          <button class="btn block mb12" style="color:#2AABEE;border-color:rgba(42,171,238,.35)"
            onclick="UI.sendTelegram('TradeCopy support request — client TC-100482')">
            ${ICON.get('telegram')} Telegram support</button>
          <button class="btn block mb12" onclick="UI.toast('Support ticket opened','ok')">${ICON.get('mail')} Raise a ticket</button>
          <div class="hr"></div>
          ${U.kv('Support hours', '08:00 – 20:00 IST')}
          ${U.kv('Typical first reply', 'Under 20 minutes')}
          ${U.kv('Market-hours escalation', '<span class="chip ok">Priority</span>')}
        </div>`)}</div>
      </div>

      ${U.card('This is a demonstration', `<div class="card-body" style="display:flex;gap:14px;align-items:flex-start">
        <span style="color:var(--warn);width:20px;height:20px;flex:0 0 auto;display:block">${ICON.get('alert')}</span>
        <div>
          <b style="display:block;font-size:14px;margin-bottom:6px">No real money, no real broker, no real traders</b>
          <p style="font-size:13px;color:var(--ink-2);line-height:1.65;max-width:820px">
            Every trader, return figure, position and transaction on this site is fabricated to show how
            the interface behaves. Nothing connects to an exchange, a broker or a bank. The WhatsApp and
            Telegram buttons genuinely open those apps with a message pre-filled, because that is a real
            browser capability — but the content of the message is demo data. Copy trading with real
            capital carries real risk of loss.
          </p>
        </div>
      </div>`)}`;
  }

  function bind(id) {
    if (id === 'leaderboard') {
      const tabs = document.getElementById('lbTabs');
      if (tabs) tabs.onclick = e => {
        const b = e.target.closest('[data-b]'); if (!b) return;
        board = b.dataset.b; APP.render('leaderboard');
      };
    }
  }

  return { leaderboard, myStrategy, adminConsole, auditScreen, settings, help, bind };
})();
