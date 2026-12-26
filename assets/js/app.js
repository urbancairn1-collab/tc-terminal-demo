/* ===========================================================================
   TradeCopy — router and shell wiring.
   Screens render lazily into their own <section>; the nav is built from one
   table so a screen can never exist without a way to reach it.
   =========================================================================== */

const APP = (() => {
  const U = UI, D = DEMO;

  /* ---- one source of truth for navigation ---- */
  const NAV = [
    { group: null, items: [
      { id: 'home', label: 'Dashboard', icon: 'home', render: () => CORE.dashboard() }
    ]},
    { group: 'Copy trading', items: [
      { id: 'discover',    label: 'Discover Traders',  icon: 'search',  render: () => CORE.discover() },
      { id: 'copied',      label: 'My Copied Traders', icon: 'users',   render: () => CORE.copied() },
      { id: 'live',        label: 'Live Copy Trading', icon: 'zap',     render: () => CORE.live() },
      { id: 'history',     label: 'Copy History',      icon: 'history', render: () => CORE.history() },
      { id: 'leaderboard', label: 'Leaderboard',       icon: 'trophy',  render: () => ADMIN.leaderboard() },
      { id: 'watchlist',   label: 'Watchlist',         icon: 'star',    render: () => CORE.watchlist() }
    ]},
    { group: 'Portfolio', items: [
      { id: 'positions', label: 'Positions',  icon: 'layers',    render: () => PORT.positions() },
      { id: 'holdings',  label: 'Holdings',   icon: 'briefcase', render: () => PORT.holdings() },
      { id: 'orders',    label: 'Orders',     icon: 'file',      render: () => PORT.orders() },
      { id: 'tradebook', label: 'Trade Book', icon: 'book',      render: () => PORT.tradebook() }
    ]},
    { group: 'Analytics', items: [
      { id: 'performance',   label: 'Performance',    icon: 'chart',  render: () => ANA.performance() },
      { id: 'pnl',           label: 'P&L Analytics',  icon: 'pie',    render: () => ANA.pnl() },
      { id: 'riskanalytics', label: 'Risk Analytics', icon: 'scale',  render: () => ANA.riskAnalytics() },
      { id: 'reports',       label: 'Reports',        icon: 'report', render: () => ANA.reports() }
    ]},
    { group: 'Control', items: [
      { id: 'riskcenter', label: 'Risk Centre',      icon: 'shield',      render: () => ANA.riskCentre() },
      { id: 'webhook',    label: 'TradingView Hook', icon: 'tradingview', render: () => CONN.webhook() },
      { id: 'alerts',     label: 'Alerts',           icon: 'bell',        render: () => CONN.alerts(), badge: 3 }
    ]},
    { group: 'Funds & connect', items: [
      { id: 'wallet',       label: 'Wallet',       icon: 'wallet', render: () => CONN.wallet() },
      { id: 'transactions', label: 'Transactions', icon: 'swap',   render: () => CONN.transactions() },
      { id: 'broker',       label: 'Broker',       icon: 'plug',   render: () => CONN.broker() },
      { id: 'fox',          label: 'Fox Trader',   icon: 'fox',    render: () => CONN.fox() }
    ]},
    { group: 'Platform', items: [
      { id: 'mystrategy', label: 'Trader Dashboard', icon: 'broadcast', render: () => ADMIN.myStrategy() },
      { id: 'admin',      label: 'Admin Console',    icon: 'grid',      render: () => ADMIN.adminConsole() },
      { id: 'audit',      label: 'Audit & Security', icon: 'lock',      render: () => ADMIN.auditScreen() },
      { id: 'settings',   label: 'Settings',         icon: 'gear',      render: () => ADMIN.settings() },
      { id: 'help',       label: 'Help & Support',   icon: 'help',      render: () => ADMIN.help() }
    ]}
  ];

  /* screens reachable but not in the rail */
  const HIDDEN = { trader: () => CORE.traderDetail() };

  const findItem = id => {
    for (const g of NAV) { const f = g.items.find(i => i.id === id); if (f) return f; }
    return null;
  };

  let current = 'home';
  const rendered = new Set();

  /* ---- build sidebar ---- */
  function buildNav() {
    const host = document.getElementById('nav');
    host.innerHTML = NAV.map(g => `
      <div class="rail-group">
        ${g.group ? `<div class="rail-label">${U.esc(g.group)}</div>` : ''}
        ${g.items.map(i => `
          <div class="nav-item" data-id="${i.id}" role="button" tabindex="0" title="${U.esc(i.label)}">
            ${ICON.get(i.icon)}<span>${U.esc(i.label)}</span>
            ${i.badge ? `<span class="badge-dot">${i.badge}</span>` : ''}
          </div>`).join('')}
      </div>`).join('');

    host.addEventListener('click', e => {
      const el = e.target.closest('.nav-item'); if (!el) return;
      go(el.dataset.id);
    });
    host.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const el = e.target.closest('.nav-item'); if (!el) return;
      e.preventDefault(); go(el.dataset.id);
    });
  }

  function markNav() {
    document.querySelectorAll('.nav-item').forEach(el =>
      el.classList.toggle('active', el.dataset.id === current));
  }

  /* ---- render a screen ---- */
  function render(id) {
    const sec = document.getElementById('s-' + id);
    if (!sec) return;
    const item = findItem(id);
    const fn = item ? item.render : HIDDEN[id];
    if (!fn) return;
    sec.innerHTML = fn();
    rendered.add(id);
    // These modules are top-level `const`, which never lands on `window` —
    // a `window.CORE` guard here silently skipped every tab and filter handler.
    if (typeof CORE  !== 'undefined') CORE.bind(id);
    if (typeof PORT  !== 'undefined') PORT.bind(id);
    if (typeof ADMIN !== 'undefined') ADMIN.bind(id);
  }

  /* ---- navigate ---- */
  function go(id) {
    if (!document.getElementById('s-' + id)) return;
    current = id;
    render(id);                       // always re-render: data is cheap, staleness is not
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('on'));
    document.getElementById('s-' + id).classList.add('on');
    markNav();
    document.getElementById('canvas').scrollTop = 0;
    document.getElementById('rail').classList.remove('open');
    try { history.replaceState(null, '', '#' + id); } catch (e) {}
  }

  /* ---- ticker ---- */
  function buildTicker() {
    document.getElementById('tickers').innerHTML = DEMO.market.indices.slice(0, 2).map(i => `
      <div class="tick">
        <div class="r1"><b>${U.esc(i.s)}</b><span class="num">${i.p.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span></div>
        <div class="r2 num ${i.c >= 0 ? 'up' : 'down'}">${i.c >= 0 ? '+' : ''}${i.c.toFixed(2)} (${i.cp >= 0 ? '+' : ''}${i.cp.toFixed(2)}%)</div>
      </div>`).join('');
  }

  /* ---- theme ---- */
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    document.getElementById('themeBtn').innerHTML = ICON.get(t === 'dark' ? 'sun' : 'moon');
    try { localStorage.setItem('tc_theme', t); } catch (e) {}
  }
  function toggleTheme() {
    const now = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(now);
    if (rendered.has(current)) render(current);   // charts read CSS tokens — repaint them
  }

  /* ---- greeting matches the clock ---- */
  function greeting() {
    const h = new Date().getHours();
    const word = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    document.getElementById('greetLine').innerHTML =
      `${word}, ${U.esc(DEMO.me.name.split(' ')[0])} <span aria-hidden="true">👋</span>`;
  }

  /* ---- boot ---- */
  function init() {
    buildNav();
    buildTicker();
    greeting();

    let theme = 'dark';
    try { theme = localStorage.getItem('tc_theme') || 'dark'; } catch (e) {}
    applyTheme(theme);

    document.getElementById('railToggle').innerHTML = ICON.get('menu');
    document.getElementById('mobileNav').innerHTML = ICON.get('menu');
    document.getElementById('bellBtn').innerHTML = ICON.get('bell') + '<span class="dot">3</span>';
    document.getElementById('waBtn').innerHTML = ICON.get('whatsapp');

    document.getElementById('railToggle').onclick = () =>
      document.getElementById('app').classList.toggle('rail-collapsed');
    document.getElementById('mobileNav').onclick = () =>
      document.getElementById('rail').classList.toggle('open');
    document.getElementById('themeBtn').onclick = toggleTheme;
    document.getElementById('bellBtn').onclick = () => go('alerts');
    document.getElementById('waBtn').onclick = () => CONN.testWa();
    document.getElementById('whoBtn').onclick = () => go('settings');
    document.getElementById('inviteBtn').onclick = () =>
      UI.sendWhatsApp(DEMO.waTemplates[3].body);

    document.getElementById('scrim').onclick = e => {
      if (e.target.id === 'scrim') UI.closeModal();
    };
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') UI.closeModal();
    });

    const mq = window.matchMedia('(max-width: 860px)');
    const syncMobile = () => { document.getElementById('mobileNav').style.display = mq.matches ? 'grid' : 'none'; };
    syncMobile();
    mq.addEventListener('change', syncMobile);

    const hash = (location.hash || '').replace('#', '');
    go(document.getElementById('s-' + hash) ? hash : 'home');

    /* the demo runner drives screens through this */
    window.__tcReady = true;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  return { go, render, get current() { return current; }, NAV };
})();
