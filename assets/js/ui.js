/* ===========================================================================
   TradeCopy — shared render helpers. Every screen module builds markup
   through these so spacing, tone and number formatting stay consistent.
   =========================================================================== */

const UI = (() => {
  const { inr, inr0, pct, sgn, compact } = DEMO.fmt;

  const esc = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  /* ---- page header ---- */
  const head = (title, sub, right = '') => `
    <div class="page-head">
      <div><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div>
      ${right ? `<div class="spacer"></div>${right}` : ''}
    </div>`;

  /* ---- card wrapper ---- */
  const card = (title, body, right = '', cls = '') => `
    <div class="card ${cls}">
      ${title ? `<div class="card-head"><h3>${esc(title)}</h3>${right ? `<div class="spacer"></div>${right}` : ''}</div>` : ''}
      ${body}
    </div>`;

  /* ---- KPI tile ---- */
  const kpi = (label, value, sub, icon, tone = '') => `
    <div class="kpi">
      <div class="kpi-ic ${tone}">${ICON.get(icon)}</div>
      <div class="kpi-txt">
        <label>${esc(label)}</label>
        <b class="num">${value}</b>
        ${sub ? `<small class="${sub.cls || ''}">${sub.txt}</small>` : ''}
      </div>
    </div>`;

  /* ---- avatar ---- */
  const av = (name, colour, size = '') => {
    const ini = String(name).trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
    return `<div class="avatar ${size}" style="background:${colour}">${esc(ini)}</div>`;
  };

  /* ---- trader mini identity cell ---- */
  const traderCell = (t, sub = null) => `
    <div class="cell-2">
      ${av(t.name, t.avatar, 'sm')}
      <div>
        <b>${esc(t.name)}${t.verified ? ICON.get('check', 'verified') : ''}</b>
        <span>${esc(sub != null ? sub : t.strategy)}</span>
      </div>
    </div>`;

  /* ---- signed number: sign first, then the rupee symbol (−₹1,240, not ₹−1,240) ---- */
  const signedMoney = (n, d = 2) =>
    `<span class="num ${sgn(n)}">${n >= 0 ? '+' : '−'}₹${Math.abs(n).toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d })}</span>`;
  const money = signedMoney;
  const signedPct = (n, d = 2) => `<span class="num ${sgn(n)}">${pct(n, d)}</span>`;

  /* ---- table ---- */
  const table = (cols, rows) => `
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr>${cols.map(c => `<th class="${c.r ? 'r' : ''}">${esc(c.t)}</th>`).join('')}</tr></thead>
      <tbody>${rows.join('')}</tbody>
    </table></div>`;

  /* ---- status chip mapped from an order/copy status ---- */
  const statusChip = s => {
    const map = {
      'Filled': 'ok', 'Completed': 'ok', 'Active': 'ok', 'Connected': 'ok', 'Operational': 'ok', 'Verified': 'ok',
      'Partial': 'warn', 'Partially Filled': 'warn', 'Open': 'warn', 'Pending': 'warn', 'Processing': 'warn',
      'Paused': 'warn', 'Submitted': 'info', 'Order Created': 'info', 'Risk Checked': 'info',
      'Signal Received': 'info', 'Degraded': 'warn',
      'Rejected': 'bad', 'Cancelled': 'bad', 'Failed': 'bad', 'Stopped': 'bad', 'Not connected': 'bad'
    };
    return `<span class="chip ${map[s] || ''}">${esc(s)}</span>`;
  };

  const riskChip = r => {
    const m = { Conservative: 'ok', Moderate: 'warn', Aggressive: 'bad' };
    return `<span class="chip ${m[r] || ''}">${esc(r)}</span>`;
  };

  /* ---- key/value row ---- */
  const kv = (k, v) => `<div class="kv"><span>${esc(k)}</span><b>${v}</b></div>`;

  /* ---- metric block (label above big number) ---- */
  const metric = (label, value, cls = '') => `
    <div>
      <label style="display:block;font-size:11px;color:var(--dim);text-transform:uppercase;letter-spacing:.05em;margin-bottom:4px">${esc(label)}</label>
      <b class="num ${cls}" style="font-size:17px;font-weight:700">${value}</b>
    </div>`;

  /* ---- empty state ---- */
  const empty = (icon, title, body, action = '') => `
    <div class="empty">
      <div class="ic">${ICON.get(icon)}</div>
      <b>${esc(title)}</b><p>${esc(body)}</p>${action}
    </div>`;

  /* ---- channel pill (whatsapp / telegram / etc) ---- */
  const chPill = key => {
    const m = {
      whatsapp: { i: 'whatsapp', c: '#25D366', n: 'WhatsApp' },
      telegram: { i: 'telegram', c: '#2AABEE', n: 'Telegram' },
      email:    { i: 'mail',     c: 'var(--brand)', n: 'Email' },
      sms:      { i: 'phone',    c: 'var(--warn)', n: 'SMS' },
      inapp:    { i: 'bell',     c: 'var(--muted)', n: 'In-app' }
    }[key];
    if (!m) return '';
    return `<span class="chip" style="color:${m.c};border-color:color-mix(in srgb,${m.c} 34%,transparent);background:color-mix(in srgb,${m.c} 12%,transparent)">
      <span style="width:12px;height:12px;display:inline-flex">${ICON.get(m.i)}</span>${m.n}</span>`;
  };

  /* ---- toast ---- */
  function toast(msg, kind = 'info', ms = 3200) {
    const host = document.getElementById('toasts');
    const el = document.createElement('div');
    const ic = { ok: 'check', bad: 'close', warn: 'alert', info: 'info' }[kind] || 'info';
    el.className = `toast ${kind}`;
    el.innerHTML = `<span class="ic">${ICON.get(ic)}</span><span>${esc(msg)}</span>`;
    host.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateX(24px)'; setTimeout(() => el.remove(), 220); }, ms);
  }

  /* ---- modal ---- */
  function openModal(title, body, foot = '', wide = false) {
    const scrim = document.getElementById('scrim');
    const modal = document.getElementById('modal');
    modal.className = 'modal' + (wide ? ' wide' : '');
    modal.innerHTML = `
      <div class="modal-head">
        <h3>${esc(title)}</h3><div class="spacer"></div>
        <button class="icon-btn" style="width:32px;height:32px" onclick="UI.closeModal()" aria-label="Close">${ICON.get('close')}</button>
      </div>
      <div class="modal-body">${body}</div>
      ${foot ? `<div class="modal-foot">${foot}</div>` : ''}`;
    scrim.classList.add('open');
  }
  function closeModal() { document.getElementById('scrim').classList.remove('open'); }

  /* ---- clipboard ---- */
  function copy(text, label = 'Copied') {
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
    toast(label, 'ok', 1800);
  }

  /* ---- open a real WhatsApp / Telegram share ---- */
  function sendWhatsApp(body, phone = '') {
    const url = DEMO.waLink(phone || '919800000000', body);
    window.open(url, '_blank', 'noopener');
    toast('WhatsApp opened with the message ready to send', 'ok');
  }
  function sendTelegram(body) {
    window.open(DEMO.tgLink(body), '_blank', 'noopener');
    toast('Telegram share opened', 'ok');
  }

  return {
    esc, head, card, kpi, av, traderCell, money, signedMoney, signedPct, table,
    statusChip, riskChip, kv, metric, empty, chPill, toast, openModal, closeModal,
    copy, sendWhatsApp, sendTelegram, inr, inr0, pct, sgn, compact
  };
})();
