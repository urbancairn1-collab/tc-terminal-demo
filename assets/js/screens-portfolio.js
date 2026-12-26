/* ===========================================================================
   Screens — Positions, Holdings, Orders, Trade Book.
   The broker is the source of truth here; every screen states when it last
   reconciled and what it compared against.
   =========================================================================== */

const PORT = (() => {
  const U = UI, D = DEMO, C = CHART;
  const { inr, inr0 } = D.fmt;

  const syncBar = `<div class="card mb16" style="border-color:var(--line)">
    <div class="card-body" style="display:flex;align-items:center;gap:12px;padding:13px 18px;flex-wrap:wrap">
      <span class="chip ok">${ICON.get('check')} Reconciled with Angel One</span>
      <span style="font-size:12.5px;color:var(--muted)">Last sync 12 seconds ago · broker positions 7, ledger 7, no mismatch</span>
      <div class="spacer" style="margin-left:auto"></div>
      <button class="btn sm" onclick="UI.toast('Sync requested from broker','ok')">${ICON.get('refresh')} Sync now</button>
    </div></div>`;

  /* ======================= Positions ======================= */
  function positions() {
    const p = D.positions;
    const totalInv = p.reduce((s, x) => s + x.invested, 0);
    const totalVal = p.reduce((s, x) => s + x.value, 0);
    const totalPnl = p.reduce((s, x) => s + x.pnl, 0);

    const rows = p.map(x => {
      const t = D.traderById(x.traderId);
      return `<tr>
        <td><b>${U.esc(x.sym)}</b><span style="display:block;font-size:11px;color:var(--dim)">${U.esc(x.seg)}</span></td>
        <td class="r num ${x.qty < 0 ? 'down' : ''}">${x.qty}</td>
        <td class="r num">${inr(x.avg)}</td>
        <td class="r num">${inr(x.ltp)}</td>
        <td class="r num mut">${inr0(x.invested)}</td>
        <td class="r num">${inr0(x.value)}</td>
        <td class="r">${U.signedMoney(x.pnl)}<span style="display:block;font-size:11px" class="${x.pnl >= 0 ? 'up' : 'down'}">${U.pct(x.pnlPct)}</span></td>
        <td class="r num mut">${inr(x.sl)}</td>
        <td class="r num mut">${inr(x.tgt)}</td>
        <td>${U.traderCell(t, x.ratio + ' ratio')}</td>
        <td class="r"><button class="btn xs danger" onclick="UI.toast('Square-off sent for ${U.esc(x.sym)}','warn')">Exit</button></td>
      </tr>`;
    });

    return U.head('Positions', 'Open intraday and carry-forward positions mirrored into your broker account',
      `<button class="btn sm danger" onclick="CORE.closeAll()">${ICON.get('stop')} Close all</button>`) +
      syncBar +
      `<div class="grid g4 mb16">
        ${U.kpi('Open positions', p.length, null, 'layers')}
        ${U.kpi('Invested', inr0(totalInv), null, 'wallet', 'c')}
        ${U.kpi('Current value', inr0(totalVal), null, 'pie')}
        ${U.kpi('Unrealised P&L', inr0(totalPnl), { txt: U.pct(totalPnl / totalInv * 100), cls: 'up' }, 'trend', 'g')}
      </div>` +
      U.card('Live positions', U.table([
        { t: 'Symbol' }, { t: 'Qty', r: 1 }, { t: 'Avg price', r: 1 }, { t: 'LTP', r: 1 },
        { t: 'Invested', r: 1 }, { t: 'Current', r: 1 }, { t: 'Unrealised P&L', r: 1 },
        { t: 'Stop loss', r: 1 }, { t: 'Target', r: 1 }, { t: 'Copied from' }, { t: '', r: 1 }
      ], rows), '', 'card-body flush');
  }

  /* ======================= Holdings ======================= */
  function holdings() {
    const h = D.holdings;
    const inv = h.reduce((s, x) => s + x.invested, 0);
    const val = h.reduce((s, x) => s + x.value, 0);
    const pnl = val - inv;

    const rows = h.map(x => {
      const t = D.traderById(x.traderId);
      return `<tr>
        <td><b>${U.esc(x.sym)}</b></td>
        <td class="r num">${x.qty}</td>
        <td class="r num">${inr(x.avg)}</td>
        <td class="r num">${inr(x.ltp)}</td>
        <td class="r num mut">${inr0(x.invested)}</td>
        <td class="r num">${inr0(x.value)}</td>
        <td class="r">${U.signedMoney(x.pnl, 0)}<span style="display:block;font-size:11px" class="${x.pnl >= 0 ? 'up' : 'down'}">${U.pct(x.pnlPct)}</span></td>
        <td class="r num mut">${x.days} d</td>
        <td>${U.traderCell(t, t.strategy)}</td>
      </tr>`;
    });

    return U.head('Holdings', 'Delivery stock settled into your demat, carried across sessions') +
      syncBar +
      `<div class="grid g4 mb16">
        ${U.kpi('Holdings', h.length, null, 'briefcase')}
        ${U.kpi('Invested', inr0(inv), null, 'wallet', 'c')}
        ${U.kpi('Current value', inr0(val), null, 'pie')}
        ${U.kpi('Overall P&L', inr0(pnl), { txt: U.pct(pnl / inv * 100), cls: pnl >= 0 ? 'up' : 'down' }, 'trend', pnl >= 0 ? 'g' : 'r')}
      </div>` +
      U.card('Demat holdings', U.table([
        { t: 'Symbol' }, { t: 'Qty', r: 1 }, { t: 'Avg cost', r: 1 }, { t: 'LTP', r: 1 },
        { t: 'Invested', r: 1 }, { t: 'Current', r: 1 }, { t: 'P&L', r: 1 },
        { t: 'Held', r: 1 }, { t: 'Copied from' }
      ], rows), '', 'card-body flush');
  }

  /* ======================= Orders ======================= */
  let orderTab = 'all';
  const TABS = [
    { k: 'all', n: 'All' }, { k: 'Pending', n: 'Pending' }, { k: 'Open', n: 'Open' },
    { k: 'Filled', n: 'Filled' }, { k: 'Rejected', n: 'Rejected' }, { k: 'Cancelled', n: 'Cancelled' }
  ];

  function orders() {
    const list = orderTab === 'all'
      ? D.orders
      : D.orders.filter(o => o.status === orderTab || (orderTab === 'Open' && o.status === 'Partial'));

    const counts = k => k === 'all' ? D.orders.length
      : D.orders.filter(o => o.status === k || (k === 'Open' && o.status === 'Partial')).length;

    const rows = list.map(o => {
      const t = D.traderById(o.traderId);
      return `<tr>
        <td class="num mut" style="font-size:11.5px">${U.esc(o.id)}</td>
        <td class="num mut">${U.esc(o.t)}</td>
        <td><b>${U.esc(o.sym)}</b></td>
        <td><span class="chip ${o.act === 'BUY' ? 'ok' : 'bad'}">${o.act}</span></td>
        <td class="r num">${o.fill}/${o.qty}</td>
        <td class="r num">${inr(o.price)}</td>
        <td class="mut">${U.esc(o.type)} · ${U.esc(o.prod)}</td>
        <td>${U.statusChip(o.status)}</td>
        <td>${U.traderCell(t, t.strategy)}</td>
        <td class="num mut" style="font-size:11.5px">${U.esc(o.bId)}</td>
        <td style="font-size:11.5px;color:var(--down);max-width:180px;white-space:normal">${U.esc(o.err || '')}</td>
      </tr>`;
    });

    return U.head('Orders', 'Every order this account sent to the broker, with the broker\'s own verdict',
      `<button class="btn sm" onclick="UI.toast('Order book refreshed from broker','ok')">${ICON.get('refresh')} Refresh</button>`) +
      `<div class="seg mb16" id="ordTabs">
        ${TABS.map(t => `<button class="${t.k === orderTab ? 'on' : ''}" data-k="${t.k}">${t.n} (${counts(t.k)})</button>`).join('')}
      </div>` +
      (list.length
        ? U.card('Order book', U.table([
            { t: 'Order ID' }, { t: 'Time' }, { t: 'Symbol' }, { t: 'Side' },
            { t: 'Filled/Qty', r: 1 }, { t: 'Price', r: 1 }, { t: 'Type' },
            { t: 'Status' }, { t: 'Copied from' }, { t: 'Broker ref' }, { t: 'Reason' }
          ], rows), '', 'card-body flush')
        : U.card('', U.empty('file', 'Nothing here', 'No orders in this state right now.')));
  }

  /* ======================= Trade Book ======================= */
  function tradebook() {
    const t = D.trades;
    const gross = t.reduce((s, x) => s + x.gross, 0);
    const costs = t.reduce((s, x) => s + x.br + x.tax, 0);
    const net = t.reduce((s, x) => s + x.net, 0);
    const wins = t.filter(x => x.net > 0).length;

    const rows = t.map(x => {
      const tr = D.traderById(x.traderId);
      return `<tr>
        <td class="num mut" style="font-size:11.5px">${U.esc(x.id)}</td>
        <td><b>${U.esc(x.sym)}</b></td>
        <td class="r num">${x.qty}</td>
        <td class="r num">${inr(x.ein)}</td>
        <td class="r num">${inr(x.eout)}</td>
        <td class="r">${U.signedMoney(x.gross)}</td>
        <td class="r num mut">${inr(x.br)}</td>
        <td class="r num mut">${inr(x.tax)}</td>
        <td class="r">${U.signedMoney(x.net)}</td>
        <td class="mut" style="font-size:11.5px">${U.esc(x.open)} → ${U.esc(x.close)}</td>
        <td>${U.traderCell(tr, tr.strategy)}</td>
      </tr>`;
    });

    return U.head('Trade book', 'Closed round trips with brokerage and taxes deducted — the number that actually reached you',
      `<button class="btn sm" onclick="UI.toast('Trade book exported','ok')">${ICON.get('download')} Export</button>`) +
      `<div class="grid g4 mb16">
        ${U.kpi('Closed trades', t.length, { txt: wins + ' winners', cls: 'up' }, 'book')}
        ${U.kpi('Gross P&L', inr0(gross), null, 'trend', gross >= 0 ? 'g' : 'r')}
        ${U.kpi('Costs paid', inr0(costs), { txt: 'brokerage + taxes', cls: 'mut' }, 'scale', 'a')}
        ${U.kpi('Net P&L', inr0(net), { txt: ((net / gross) * 100).toFixed(1) + '% of gross kept', cls: 'mut' }, 'wallet', net >= 0 ? 'g' : 'r')}
      </div>` +
      U.card('Completed trades', U.table([
        { t: 'Trade ID' }, { t: 'Symbol' }, { t: 'Qty', r: 1 }, { t: 'Entry', r: 1 }, { t: 'Exit', r: 1 },
        { t: 'Gross P&L', r: 1 }, { t: 'Brokerage', r: 1 }, { t: 'Taxes', r: 1 }, { t: 'Net P&L', r: 1 },
        { t: 'Held' }, { t: 'Copied from' }
      ], rows), '', 'card-body flush');
  }

  function bind(id) {
    if (id === 'orders') {
      const tabs = document.getElementById('ordTabs');
      if (tabs) tabs.onclick = e => {
        const b = e.target.closest('button'); if (!b) return;
        orderTab = b.dataset.k; APP.render('orders');
      };
    }
  }

  return { positions, holdings, orders, tradebook, bind };
})();
