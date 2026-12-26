/* ===========================================================================
   Screens — Broker connection, Fox Trader bridge, TradingView webhook,
   Alerts (WhatsApp / Telegram / email / SMS), Wallet, Transactions.
   =========================================================================== */

const CONN = (() => {
  const U = UI, D = DEMO, C = CHART;
  const { inr, inr0, compact } = D.fmt;

  /* ======================= Broker connection ======================= */
  function broker() {
    const live = D.brokers.filter(b => b.status === 'Connected');
    const rest = D.brokers.filter(b => b.status !== 'Connected');

    const liveCards = live.map(b => `
      <div class="card"><div class="card-body">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
          <div class="kpi-ic g" style="flex:0 0 auto">${ICON.get(b.key === 'fox' ? 'fox' : 'plug')}</div>
          <div style="flex:1">
            <b style="display:block;font-size:15px">${U.esc(b.name)}</b>
            <span style="font-size:11.5px;color:var(--muted)">${U.esc(b.kind)} · ${U.esc(b.cid)}</span>
          </div>
          <span class="chip ok">${ICON.get('check')} Connected</span>
        </div>
        <div class="grid g2" style="gap:0 20px">
          ${U.kv('Last sync', U.esc(b.sync))}
          ${U.kv('Round-trip latency', `<span class="num">${b.latency} ms</span>`)}
          ${U.kv('Available balance', `<span class="num">${inr(b.balance)}</span>`)}
          ${U.kv('Margin used', `<span class="num">${inr0(b.margin)}</span>`)}
          ${U.kv('Open positions', `<span class="num">${b.positions}</span>`)}
          ${U.kv('Orders today', `<span class="num">${b.orders}</span>`)}
        </div>
        <div style="display:flex;gap:8px;margin-top:16px">
          <button class="btn sm" style="flex:1" onclick="UI.toast('Sync requested from ${U.esc(b.name)}','ok')">${ICON.get('refresh')} Sync now</button>
          <button class="btn sm" onclick="UI.toast('Re-authentication started','info')">${ICON.get('key')} Reconnect</button>
          <button class="btn sm danger" onclick="UI.toast('${U.esc(b.name)} disconnected','bad')">Disconnect</button>
        </div>
      </div></div>`).join('');

    const restCards = rest.map(b => `
      <div class="card"><div class="card-body" style="display:flex;align-items:center;gap:12px">
        <div class="kpi-ic" style="flex:0 0 auto;background:var(--panel-3);color:var(--dim)">${ICON.get('plug')}</div>
        <div style="flex:1">
          <b style="display:block;font-size:14px">${U.esc(b.name)}</b>
          <span style="font-size:11.5px;color:var(--muted)">${U.esc(b.kind)} · not linked</span>
        </div>
        <button class="btn primary sm" onclick="UI.toast('${U.esc(b.name)} login opened','info')">Connect</button>
      </div></div>`).join('');

    const recRows = D.reconciliation.map(r => `<tr>
      <td class="num mut">${U.esc(r.t)}</td>
      <td><b>${U.esc(r.what)}</b></td>
      <td class="r num">${typeof r.broker === 'number' && r.broker > 1000 ? inr(r.broker) : r.broker}</td>
      <td class="r num">${typeof r.ledger === 'number' && r.ledger > 1000 ? inr(r.ledger) : r.ledger}</td>
      <td>${r.ok ? '<span class="chip ok">Match</span>' : '<span class="chip warn">Mismatch</span>'}</td>
      <td style="font-size:11.5px;color:var(--muted);white-space:normal;max-width:320px">${U.esc(r.note || 'Broker and ledger agree')}</td>
    </tr>`);

    const truth = `<div class="card mb16" style="border-color:var(--brand-line);background:var(--grad-soft)">
      <div class="card-body" style="display:flex;gap:12px;align-items:flex-start">
        <span style="color:var(--brand);width:19px;height:19px;flex:0 0 auto;display:block">${ICON.get('shield')}</span>
        <div>
          <b style="display:block;font-size:13.5px;margin-bottom:4px">The broker is the source of truth</b>
          <p style="font-size:12.5px;color:var(--ink-2);line-height:1.6;max-width:760px">
            This dashboard never decides what you hold. Positions, margin and P&amp;L are read from the
            broker, written into an internal ledger, and only then rendered. Every sync compares the two
            and shows you the result below — so a number on this screen can always be traced back to a
            broker response, not a local calculation.
          </p>
        </div>
      </div></div>`;

    return U.head('Broker connection', 'Linked accounts, live balances and the reconciliation trail',
      `<button class="btn primary sm" onclick="UI.toast('Broker directory opened','info')">${ICON.get('plus')} Add broker</button>`) +
      truth +
      `<div class="grid g2 mb16">${liveCards}</div>
       <div class="sec-title">Available integrations</div>
       <div class="grid g4 mb16">${restCards}</div>` +
      U.card('Reconciliation log', U.table([
        { t: 'Time' }, { t: 'Checked' }, { t: 'Broker says', r: 1 }, { t: 'Ledger says', r: 1 }, { t: 'Result' }, { t: 'Note' }
      ], recRows), '', 'card-body flush');
  }

  /* ======================= Fox Trader bridge ======================= */
  function fox() {
    const f = D.foxTrader;

    const segRows = f.segments.map(s => `<tr>
      <td><b>${U.esc(s.seg)}</b></td>
      <td>${s.support === 'Full' ? '<span class="chip ok">Full support</span>' : '<span class="chip warn">Partial</span>'}</td>
      <td class="mut">${U.esc(s.order)}</td>
      <td class="mut">${U.esc(s.product)}</td>
    </tr>`);

    const mapRows = f.mapping.map(m => `<tr>
      <td class="num">${U.esc(m.tv)}</td>
      <td style="text-align:center;color:var(--dim)">${ICON.get('chevron')}</td>
      <td class="num"><b>${U.esc(m.fox)}</b></td>
      <td>${U.esc(m.exch)}</td>
      <td class="r num">${m.lot}</td>
      <td>${m.ok ? '<span class="chip ok">Resolved</span>' : '<span class="chip warn">Limited</span>'}</td>
      <td style="font-size:11.5px;color:var(--muted);white-space:normal">${U.esc(m.note || 'Contract found in Fox Trader master')}</td>
    </tr>`);

    const status = `<div class="card mb16">
      <div class="card-body" style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">
        <div class="kpi-ic g" style="width:52px;height:52px;flex:0 0 auto">${ICON.get('fox')}</div>
        <div style="flex:1;min-width:200px">
          <b style="display:block;font-size:16px">${U.esc(f.version)}</b>
          <span style="font-size:12.5px;color:var(--muted)">${U.esc(f.bridge)} · listening on localhost:${f.port} · heartbeat ${U.esc(f.heartbeat)}</span>
        </div>
        <span class="chip ok">${ICON.get('check')} Bridge connected</span>
        <button class="btn sm" onclick="UI.toast('Bridge handshake re-sent','ok')">${ICON.get('refresh')} Test connection</button>
        <button class="btn sm" onclick="CONN.foxSetup()">${ICON.get('download')} Setup guide</button>
      </div></div>`;

    const how = U.card('How the bridge routes an order', `<div class="card-body">
      <div class="pipe">
        ${[
          ['Copy engine', 'Sizes your order', 'done'],
          ['Bridge client', 'Local agent on your PC', 'done'],
          ['Symbol mapping', 'TV name → Fox contract', 'done'],
          ['Fox Trader', 'Terminal places order', 'live'],
          ['Exchange', 'NSE / BSE / MCX', ''],
          ['Confirmation', 'Back to your ledger', '']
        ].map(([l, v, c], i) => `<div class="pipe-step ${c}"><label>${i + 1}. ${l}</label><b>${v}</b></div>`).join('')}
      </div>
      <p style="font-size:12.5px;color:var(--muted);margin-top:14px;line-height:1.6">
        Fox Trader has no public REST API, so the bridge speaks to the terminal locally over
        port ${f.port} instead. Your credentials never leave the machine — the cloud only sends the
        sized order, and the terminal returns the broker's own confirmation.
      </p></div>`);

    return U.head('Fox Trader compatibility', 'Copy trades routed through the Fox Trader terminal on your own machine') +
      status + how +
      `<div class="grid g-main mt16 mb16">
        <div>${U.card('Segment support', U.table([
          { t: 'Segment' }, { t: 'Support' }, { t: 'Order types' }, { t: 'Products' }
        ], segRows), '', 'card-body flush')}</div>
        <div>${U.card('Bridge health', `<div class="card-body">
          ${U.kv('Status', '<span class="chip ok">Connected</span>')}
          ${U.kv('Terminal version', U.esc(f.version.replace('Fox Trader Terminal ', 'v')))}
          ${U.kv('Bridge version', U.esc(f.bridge.replace('TradeCopy Bridge ', 'v')))}
          ${U.kv('Local port', `<span class="num">${f.port}</span>`)}
          ${U.kv('Heartbeat', U.esc(f.heartbeat))}
          ${U.kv('Orders routed today', '<span class="num">3</span>')}
          ${U.kv('Average round trip', '<span class="num">268 ms</span>')}
          ${U.kv('Failed handshakes', '<span class="num">0</span>')}
        </div>`)}</div>
      </div>` +
      U.card('Symbol mapping', U.table([
        { t: 'TradingView symbol' }, { t: '' }, { t: 'Fox Trader contract' }, { t: 'Exchange' },
        { t: 'Lot', r: 1 }, { t: 'Status' }, { t: 'Note' }
      ], mapRows), `<button class="btn sm" onclick="UI.toast('Contract master refreshed','ok')">${ICON.get('refresh')} Refresh masters</button>`, 'card-body flush');
  }

  function foxSetup() {
    U.openModal('Connect Fox Trader', `
      <ol style="font-size:13.5px;line-height:1.8;color:var(--ink-2);padding-left:20px">
        <li>Download <b>TradeCopy Bridge</b> for Windows and install it on the same PC that runs Fox Trader.</li>
        <li>Open Fox Trader and log in to your broker as you normally would.</li>
        <li>In the bridge window paste this pairing token — it links the terminal to this account.</li>
        <li>Leave the bridge running. It idles until a copy order arrives.</li>
      </ol>
      <div style="margin-top:16px;padding:13px;background:var(--panel-2);border:1px solid var(--line);border-radius:var(--r);display:flex;gap:10px;align-items:center">
        <code class="num" style="flex:1;font-size:13px;color:var(--brand)">FOX-PAIR-8K2M-4X91-TC482</code>
        <button class="btn sm" onclick="UI.copy('FOX-PAIR-8K2M-4X91-TC482','Pairing token copied')">${ICON.get('copy')} Copy</button>
      </div>
      <p style="font-size:12px;color:var(--muted);margin-top:14px;line-height:1.6">
        The bridge never sees your broker password. It drives the terminal that is already logged in,
        which is why Fox Trader must stay open while you are copying.
      </p>`,
      `<div class="spacer"></div><button class="btn" onclick="UI.closeModal()">Close</button>
       <button class="btn primary" onclick="UI.closeModal();UI.toast('Bridge installer download started','ok')">${ICON.get('download')} Download bridge</button>`);
  }

  /* ======================= TradingView webhook ======================= */
  function webhook() {
    const w = D.webhook;
    const json = JSON.stringify(w.sample, null, 2);

    const rows = w.inbound.map(h => {
      const tone = { accepted: 'ok', duplicate: 'warn', rejected: 'bad' }[h.decision] || '';
      return `<tr>
        <td class="num mut">${U.esc(h.t)}</td>
        <td class="num mut">${U.esc(h.ip)}</td>
        <td class="num"><b>${U.esc(h.sym)}</b></td>
        <td><span class="chip ${h.act === 'BUY' ? 'ok' : 'bad'}">${h.act}</span></td>
        <td class="r num">${inr(h.price)}</td>
        <td><span class="chip ${tone}">${U.esc(h.decision)}</span></td>
        <td class="r num">${h.fanout}</td>
        <td style="font-size:11.5px;color:var(--muted);white-space:normal">${U.esc(h.note)}</td>
      </tr>`;
    });

    const endpoint = U.card('Your webhook endpoint', `<div class="card-body">
      <div class="field">
        <label>Webhook URL — paste this into the TradingView alert dialog</label>
        <div style="display:flex;gap:8px">
          <input class="input num" value="${U.esc(w.url)}" readonly style="flex:1;color:var(--brand)">
          <button class="btn" onclick="UI.copy('${U.esc(w.url)}','Webhook URL copied')">${ICON.get('copy')} Copy</button>
        </div>
        <small>TradingView posts here the moment your Pine strategy fires an alert.</small>
      </div>
      <div class="field">
        <label>Shared secret</label>
        <div style="display:flex;gap:8px">
          <input class="input num" id="whSecret" type="password" value="${U.esc(w.secret)}" readonly style="flex:1">
          <button class="btn icon" onclick="CONN.peekSecret()" title="Reveal">${ICON.get('eye')}</button>
          <button class="btn" onclick="UI.copy('${U.esc(w.secret)}','Secret copied')">${ICON.get('copy')} Copy</button>
        </div>
        <small>Requests without a matching secret are dropped before anything is parsed.</small>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px">
        <button class="btn sm" onclick="UI.toast('New secret generated — update your alerts','warn',4200)">${ICON.get('refresh')} Rotate secret</button>
        <button class="btn sm" onclick="CONN.testHook()">${ICON.get('zap')} Send test alert</button>
        <button class="btn sm" onclick="CONN.shareHook()">${ICON.get('whatsapp')} Send setup to WhatsApp</button>
      </div>
    </div>`, `<span class="chip ok">${ICON.get('broadcast')} ${U.esc(w.status)}</span>`);

    const payload = U.card('Alert message body', `<div class="card-body">
      <p style="font-size:12.5px;color:var(--muted);margin-bottom:11px;line-height:1.55">
        Paste this into the alert's <b>Message</b> box. The double-brace placeholders are
        TradingView's own variables — it fills them in at fire time.
      </p>
      <pre class="num" style="background:var(--panel-2);border:1px solid var(--line);border-radius:var(--r);
        padding:14px;font-size:12px;line-height:1.65;overflow-x:auto;color:var(--ink-2)">${U.esc(json)}</pre>
      <button class="btn sm mt16" onclick='UI.copy(${JSON.stringify(json)},"Alert JSON copied")'>${ICON.get('copy')} Copy JSON</button>
    </div>`, `<span class="chip">${ICON.get('tradingview')} TradingView</span>`);

    const flow = U.card('What happens to an alert', `<div class="card-body">
      <div class="pipe">
        ${[
          ['Alert fires', 'Pine strategy on TradingView', 'done'],
          ['Webhook POST', 'Secret verified', 'done'],
          ['Deduplicated', 'Same bar ignored', 'done'],
          ['Copy engine', 'Fan-out to your copiers', 'live'],
          ['Risk engine', 'Per-user limits applied', ''],
          ['Broker / Fox', 'Order placed', '']
        ].map(([l, v, c], i) => `<div class="pipe-step ${c}"><label>${i + 1}. ${l}</label><b>${v}</b></div>`).join('')}
      </div>
      <p style="font-size:12.5px;color:var(--muted);margin-top:14px;line-height:1.6">
        A repeated alert carrying the same bar timestamp is treated as a retry, not a second trade —
        which is why the log below shows one <b>duplicate</b> row that placed nothing.
      </p></div>`);

    return U.head('TradingView webhook', 'Alerts arrive here, get verified, and become copy orders',
      `<span class="chip ok">${ICON.get('check')} Listening</span>`) +
      `<div class="grid g4 mb16">
        ${U.kpi('Alerts today', w.todayHits, null, 'broadcast')}
        ${U.kpi('Accepted', w.accepted, { txt: 'became copy orders', cls: 'up' }, 'check', 'g')}
        ${U.kpi('Duplicates ignored', w.duplicate, { txt: 'same bar retries', cls: 'mut' }, 'copy', 'a')}
        ${U.kpi('Intake latency', w.avgLatency + ' ms', { txt: 'alert → fan-out', cls: 'mut' }, 'clock', 'c')}
      </div>
      <div class="grid g-main mb16"><div>${endpoint}</div><div>${payload}</div></div>
      ${flow}
      <div class="mt16">${U.card('Inbound alert log', U.table([
        { t: 'Time' }, { t: 'Source IP' }, { t: 'Symbol' }, { t: 'Action' },
        { t: 'Price', r: 1 }, { t: 'Decision' }, { t: 'Copiers', r: 1 }, { t: 'Note' }
      ], rows), `<button class="btn sm" onclick="UI.toast('Log refreshed','ok')">${ICON.get('refresh')} Refresh</button>`, 'card-body flush')}</div>`;
  }

  function peekSecret() {
    const el = document.getElementById('whSecret');
    if (!el) return;
    el.type = el.type === 'password' ? 'text' : 'password';
  }
  function testHook() {
    U.toast('Test alert sent — check the inbound log', 'ok');
    setTimeout(() => U.toast('Accepted · fanned out to 4 copiers', 'ok'), 900);
  }
  function shareHook() {
    U.sendWhatsApp(`🔗 TradeCopy webhook setup\n\nWebhook URL:\n${D.webhook.url}\n\nAlert message:\n${JSON.stringify(D.webhook.sample)}\n\nPaste both into your TradingView alert. Keep the secret private.`);
  }

  /* ======================= Alerts (WhatsApp / Telegram) ======================= */
  function alerts() {
    const chCards = D.channels.map(c => {
      const brand = { whatsapp: '#25D366', telegram: '#2AABEE' }[c.key];
      return `<div class="card"><div class="card-body">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
          <div class="kpi-ic ${c.tone === 'ok' ? 'g' : c.tone === 'info' ? 'c' : c.tone === 'warn' ? 'a' : ''}"
               style="flex:0 0 auto${brand ? `;background:color-mix(in srgb,${brand} 14%,transparent);color:${brand}` : ''}">
            ${ICON.get(c.icon)}</div>
          <div style="flex:1;min-width:0">
            <b style="display:block;font-size:14px">${U.esc(c.name)}</b>
            <span style="font-size:11.5px;color:var(--muted)">${U.esc(c.detail)}</span>
          </div>
          <label class="switch"><input type="checkbox" ${c.on ? 'checked' : ''}
            onchange="UI.toast('${U.esc(c.name)} alerts ${c.on ? 'turned off' : 'turned on'}','${c.on ? 'warn' : 'ok'}')"><i></i></label>
        </div>
        ${c.key === 'whatsapp'
          ? `<button class="btn sm block" style="color:#25D366;border-color:rgba(37,211,102,.35)" onclick="CONN.testWa()">${ICON.get('whatsapp')} Send a test message</button>`
          : c.key === 'telegram'
          ? `<button class="btn sm block" style="color:#2AABEE;border-color:rgba(42,171,238,.35)" onclick="CONN.testTg()">${ICON.get('telegram')} Send a test message</button>`
          : `<button class="btn sm block" onclick="UI.toast('Test ${U.esc(c.name)} alert queued','ok')">Send a test</button>`}
      </div></div>`;
    }).join('');

    const matrixRows = D.alertMatrix.map(m => `<tr>
      <td><b>${U.esc(m.event)}</b></td>
      ${['inapp', 'whatsapp', 'telegram', 'email', 'sms'].map(k =>
        `<td style="text-align:center"><label class="switch" style="margin:0 auto">
          <input type="checkbox" ${m[k] ? 'checked' : ''}><i></i></label></td>`).join('')}
    </tr>`);

    const preview = (kind, colour, label) => {
      const msgs = D.messagePreviews[kind];
      return `<div class="card"><div class="card-head">
          <span style="width:19px;height:19px;color:${colour};display:block">${ICON.get(kind)}</span>
          <h3>${label} preview</h3><div class="spacer"></div>
          <button class="btn xs" onclick="CONN.${kind === 'whatsapp' ? 'testWa' : 'testTg'}()">Send now</button>
        </div>
        <div class="card-body" style="background:${kind === 'whatsapp' ? 'rgba(37,211,102,.04)' : 'rgba(42,171,238,.04)'}">
          ${msgs.map(m => `
            <div style="margin-bottom:11px;padding:11px 13px;border-radius:12px;border-top-left-radius:3px;
                 background:var(--panel-2);border:1px solid ${kind === 'whatsapp' ? 'rgba(37,211,102,.22)' : 'rgba(42,171,238,.22)'};max-width:92%">
              <div style="font-size:12.5px;line-height:1.6;white-space:pre-wrap;color:var(--ink)">${U.esc(m.body)}</div>
              <div style="font-size:10.5px;color:var(--dim);text-align:right;margin-top:5px">${U.esc(m.t)} ✓✓</div>
            </div>`).join('')}
        </div></div>`;
    };

    const feed = D.notifications.map(n => {
      const tone = { ok: 'ok', bad: 'bad', warn: 'warn', info: 'info' }[n.kind];
      const ic = { ok: 'check', bad: 'close', warn: 'alert', info: 'info' }[n.kind];
      return `<div class="feed-row" style="align-items:flex-start">
        <div class="kpi-ic ${tone === 'ok' ? 'g' : tone === 'bad' ? 'r' : tone === 'warn' ? 'a' : 'c'}"
             style="width:32px;height:32px;border-radius:9px;flex:0 0 auto">
          <span style="width:15px;height:15px;display:block">${ICON.get(ic)}</span></div>
        <div class="feed-txt" style="white-space:normal">
          <b style="white-space:normal">${U.esc(n.title)}</b>
          <span style="white-space:normal;line-height:1.5;color:var(--muted);font-size:11.5px">${U.esc(n.body)}</span>
          <div style="display:flex;gap:5px;margin-top:6px;flex-wrap:wrap">${n.ch.map(U.chPill).join('')}</div>
        </div>
        <span style="font-size:11px;color:var(--dim);flex:0 0 auto">${U.esc(n.t)}</span>
      </div>`;
    }).join('');

    const composer = U.card('Send an update yourself', `<div class="card-body">
      <p style="font-size:12.5px;color:var(--muted);line-height:1.55;margin-bottom:14px">
        Pick a template and fire it to WhatsApp or Telegram. These open the real app with the
        message pre-filled, so nothing is sent until you press send there.
      </p>
      <div class="field"><label>Message template</label>
        <select class="select" id="waTpl">
          ${D.waTemplates.map(t => `<option value="${t.key}">${U.esc(t.label)}</option>`).join('')}
        </select>
      </div>
      <div class="field"><label>Message</label>
        <textarea class="input" id="waBody" rows="7" style="height:auto;padding:12px;line-height:1.6;resize:vertical">${U.esc(D.waTemplates[0].body)}</textarea>
      </div>
      <div class="field"><label>Send to (WhatsApp number, with country code)</label>
        <input class="input num" id="waPhone" value="+91 98000 00000"></div>
      <div style="display:flex;gap:9px">
        <button class="btn block" style="color:#25D366;border-color:rgba(37,211,102,.35)" onclick="CONN.composeWa()">
          ${ICON.get('whatsapp')} Open in WhatsApp</button>
        <button class="btn block" style="color:#2AABEE;border-color:rgba(42,171,238,.35)" onclick="CONN.composeTg()">
          ${ICON.get('telegram')} Share on Telegram</button>
      </div>
    </div>`);

    return U.head('Notifications and alerts', 'Where each event goes, and what it looks like when it lands',
      `<button class="btn sm" onclick="UI.toast('All notifications marked read','ok')">${ICON.get('check')} Mark all read</button>`) +
      `<div class="sec-title">Channels</div>
       <div class="grid g4 mb20" style="grid-template-columns:repeat(5,minmax(0,1fr))">${chCards}</div>

       <div class="grid g-main mb16">
         <div>${U.card('Alert routing', U.table([
            { t: 'Event' }, { t: 'In-app' }, { t: 'WhatsApp' }, { t: 'Telegram' }, { t: 'Email' }, { t: 'SMS' }
          ], matrixRows), '', 'card-body flush')}</div>
         <div>${composer}</div>
       </div>

       <div class="grid g2 mb16">
         ${preview('whatsapp', '#25D366', 'WhatsApp')}
         ${preview('telegram', '#2AABEE', 'Telegram')}
       </div>

       ${U.card('Alert history', `<div class="card-body flush"><div class="feed">${feed}</div></div>`)}`;
  }

  function testWa() {
    U.sendWhatsApp(D.messagePreviews.whatsapp[0].body.replace(/\*/g, ''));
  }
  function testTg() {
    U.sendTelegram(D.messagePreviews.telegram[0].body);
  }
  function composeWa() {
    const body = (document.getElementById('waBody') || {}).value || '';
    const phone = (document.getElementById('waPhone') || {}).value || '';
    U.sendWhatsApp(body, phone);
  }
  function composeTg() {
    const body = (document.getElementById('waBody') || {}).value || '';
    U.sendTelegram(body);
  }

  /* ======================= Wallet ======================= */
  function wallet() {
    const w = D.wallet;
    return U.head('Wallet', 'Money in, money allocated, money you can still deploy',
      `<button class="btn primary" onclick="CONN.addFunds()">${ICON.get('plus')} Add funds</button>
       <button class="btn" onclick="CONN.withdraw()">${ICON.get('download')} Withdraw</button>`) +
      `<div class="grid g4 mb16">
        ${U.kpi('Available balance', inr(w.balance), { txt: 'ready to allocate', cls: 'mut' }, 'wallet', '')}
        ${U.kpi('Allocated to traders', inr0(w.allocated), { txt: '4 active relationships', cls: 'mut' }, 'users', 'c')}
        ${U.kpi('Lifetime deposits', inr0(w.lifetimeIn), null, 'arrowUp', 'g')}
        ${U.kpi('Lifetime withdrawals', inr0(w.lifetimeOut), null, 'arrowDown', 'a')}
      </div>

      <div class="grid g-main mb16">
        <div>${U.card('Capital deployment', `<div class="card-body" style="display:flex;gap:20px;align-items:center">
          <div style="width:170px;flex:0 0 auto">${C.donut([
            { label: 'Allocated', pct: 70, colour: '#5B6CFF' },
            { label: 'Free', pct: 30, colour: '#22C55E' }
          ], { centreTop: 'Capital', centreBig: compact(w.allocated + w.balance) })}</div>
          <div style="flex:1">
            ${U.kv('Total capital', `<span class="num">${inr(w.allocated + w.balance)}</span>`)}
            ${U.kv('Allocated', `<span class="num">${inr0(w.allocated)} · 70%</span>`)}
            ${U.kv('Unallocated', `<span class="num">${inr0(w.balance)} · 30%</span>`)}
            ${U.kv('Fees paid to date', `<span class="num">${inr0(w.feesPaid)}</span>`)}
            ${U.kv('Performance fees', `<span class="num">${inr0(w.perfFees)}</span>`)}
          </div></div>`)}</div>
        <div>${U.card('Payout schedule', `<div class="card-body">
          <p style="font-size:12.5px;color:var(--ink-2);line-height:1.6;margin-bottom:14px">
            Performance fees are charged monthly on new profit only. A trader who loses in a month
            carries that loss forward and earns nothing until it is made back.</p>
          ${U.kv('Next fee run', '5 Oct 2026')}
          ${U.kv('Estimated fee', '<span class="num">₹6,240</span>')}
          ${U.kv('High-water mark', '<span class="num">₹12,45,320</span>')}
          ${U.kv('Withdrawal cutoff', '2 working days')}
          <button class="btn block mt16" onclick="APP.go('transactions')">View all transactions</button>
        </div>`)}</div>
      </div>`;
  }

  function transactions() {
    const rows = D.transactions.map(t => `<tr>
      <td class="num mut">${U.esc(t.t)}</td>
      <td class="num mut" style="font-size:11.5px">${U.esc(t.ref)}</td>
      <td><b>${U.esc(t.kind)}</b></td>
      <td class="mut">${U.esc(t.mode)}</td>
      <td class="r">${U.signedMoney(t.amt, 0)}</td>
      <td>${U.statusChip(t.status)}</td>
    </tr>`);
    return U.head('Transactions', 'Every rupee that entered or left this account',
      `<button class="btn sm" onclick="UI.toast('Statement downloaded','ok')">${ICON.get('download')} Statement</button>`) +
      U.card('Ledger', U.table([
        { t: 'Date' }, { t: 'Reference' }, { t: 'Type' }, { t: 'Mode' }, { t: 'Amount', r: 1 }, { t: 'Status' }
      ], rows), '', 'card-body flush');
  }

  function addFunds() {
    U.openModal('Add funds', `
      <div class="field"><label>Amount</label><input class="input num" value="50000" id="fundAmt"></div>
      <div style="display:flex;gap:8px;margin-bottom:18px">
        ${[25000, 50000, 100000, 250000].map(a => `<button class="chip" style="cursor:pointer;padding:7px 13px"
          onclick="document.getElementById('fundAmt').value=${a}">${inr0(a)}</button>`).join('')}
      </div>
      <div class="field"><label>Payment method</label>
        <select class="select"><option>UPI · HDFC ••4821</option><option>Net banking</option><option>NEFT / RTGS</option></select></div>
      <div style="padding:13px;background:var(--panel-2);border:1px solid var(--line);border-radius:var(--r);font-size:12.5px;line-height:1.6;color:var(--ink-2)">
        Funds land in your <b>broker</b> account, not with TradeCopy. This platform never custodies
        your money — it only sends orders to the broker holding it.
      </div>`,
      `<div class="spacer"></div><button class="btn" onclick="UI.closeModal()">Cancel</button>
       <button class="btn primary" onclick="UI.closeModal();UI.toast('Payment window opened','ok')">Continue</button>`);
  }

  function withdraw() {
    U.openModal('Withdraw funds', `
      <div class="field"><label>Amount</label><input class="input num" value="25000"></div>
      <div class="field"><label>To account</label>
        <select class="select"><option>HDFC Bank ••4821 (primary)</option></select></div>
      <div style="padding:13px;background:var(--warn-bg);border:1px solid rgba(245,165,36,.32);border-radius:var(--r);font-size:12.5px;line-height:1.6">
        Only unallocated balance can be withdrawn. Pausing a trader frees their allocation on the
        next settlement, not instantly.
      </div>`,
      `<div class="spacer"></div><button class="btn" onclick="UI.closeModal()">Cancel</button>
       <button class="btn primary" onclick="UI.closeModal();UI.toast('Withdrawal request submitted','ok')">Request withdrawal</button>`);
  }

  return {
    broker, fox, foxSetup, webhook, peekSecret, testHook, shareHook,
    alerts, testWa, testTg, composeWa, composeTg,
    wallet, transactions, addFunds, withdraw
  };
})();
