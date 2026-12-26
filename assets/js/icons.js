/* ===========================================================================
   TradeCopy — inline icon set. Stroke icons inherit currentColor; the two
   brand marks (WhatsApp, Telegram) are filled paths so they stay recognisable.
   =========================================================================== */

const ICON = (() => {
  const S = (d, extra = '') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}${extra}</svg>`;
  const F = d => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${d}</svg>`;

  const set = {
    /* navigation */
    home:      S('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>'),
    search:    S('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    users:     S('<path d="M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="3.5"/><path d="M22 20v-2a4 4 0 0 0-3-3.85"/><path d="M16 3.6a4 4 0 0 1 0 7"/>'),
    history:   S('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v4h4"/><path d="M12 8v4.5l3 1.8"/>'),
    star:      S('<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z"/>'),
    layers:    S('<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>'),
    briefcase: S('<rect x="2.5" y="7" width="19" height="13" rx="2.5"/><path d="M8.5 7V5.5A2 2 0 0 1 10.5 3.5h3a2 2 0 0 1 2 2V7"/>'),
    file:      S('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>'),
    book:      S('<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 19.5h16"/>'),
    chart:     S('<path d="M3 3v18h18"/><path d="m7 14 3.5-4 3 3L19 6"/>'),
    pie:       S('<path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M21 9a9 9 0 0 0-6-6v6z"/>'),
    shield:    S('<path d="M12 2.5 4.5 6v6c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6z"/><path d="m9.2 12 2 2 3.6-3.8"/>'),
    report:    S('<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h5"/>'),
    wallet:    S('<path d="M20 7.5H5A2 2 0 0 1 5 3.5h12.5v4"/><rect x="3" y="7.5" width="18" height="13" rx="2.5"/><circle cx="16.5" cy="14" r="1.4" fill="currentColor" stroke="none"/>'),
    swap:      S('<path d="M7 8h13l-3.5-3.5"/><path d="M17 16H4l3.5 3.5"/>'),
    plug:      S('<path d="M9 3v6M15 3v6"/><path d="M6 9h12v3a6 6 0 0 1-12 0z"/><path d="M12 18v3"/>'),
    bell:      S('<path d="M18 9a6 6 0 1 0-12 0c0 5-2.5 6.5-2.5 6.5h17S18 14 18 9"/><path d="M10.3 19.5a2 2 0 0 0 3.4 0"/>'),
    gear:      S('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v2.6M12 18.9v2.6M21.5 12h-2.6M5.1 12H2.5M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8M18.7 18.7l-1.8-1.8M7.1 7.1 5.3 5.3"/>'),
    help:      S('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.8c0 1.7-2.4 2.2-2.4 3.7"/><circle cx="12" cy="17.2" r=".9" fill="currentColor" stroke="none"/>'),
    grid:      S('<rect x="3" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.8"/>'),
    trophy:    S('<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4.5v1A3.5 3.5 0 0 0 7 10.4M17 6h2.5v1a3.5 3.5 0 0 1-2.5 3.4"/><path d="M12 14v3.5M8.5 21h7l-.8-3.5H9.3z"/>'),
    broadcast: S('<circle cx="12" cy="12" r="2.6"/><path d="M7.4 7.4a6.5 6.5 0 0 0 0 9.2M16.6 16.6a6.5 6.5 0 0 0 0-9.2"/><path d="M4.6 4.6a10.5 10.5 0 0 0 0 14.8M19.4 19.4a10.5 10.5 0 0 0 0-14.8"/>'),

    /* actions */
    plus:      S('<path d="M12 5v14M5 12h14"/>'),
    minus:     S('<path d="M5 12h14"/>'),
    play:      S('<path d="M7 4.8 19 12 7 19.2z"/>'),
    pause:     S('<path d="M9 4.5v15M15 4.5v15"/>'),
    stop:      S('<rect x="5.5" y="5.5" width="13" height="13" rx="2.5"/>'),
    refresh:   S('<path d="M20.5 12a8.5 8.5 0 1 1-2.6-6.1"/><path d="M20.5 4v5h-5"/>'),
    download:  S('<path d="M12 3v12"/><path d="m7.5 11 4.5 4.5 4.5-4.5"/><path d="M4.5 20.5h15"/>'),
    upload:    S('<path d="M12 20V8"/><path d="m7.5 12 4.5-4.5L16.5 12"/><path d="M4.5 3.5h15"/>'),
    copy:      S('<rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M4.5 15.5A2 2 0 0 1 3.5 13.8V5.5a2 2 0 0 1 2-2h8.3a2 2 0 0 1 1.7 1"/>'),
    external:  S('<path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14v4.5a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2H10"/>'),
    close:     S('<path d="M6 6l12 12M18 6 6 18"/>'),
    check:     S('<path d="m5 12.5 4.5 4.5L19 7"/>'),
    chevron:   S('<path d="m9 5 7 7-7 7"/>'),
    chevdown:  S('<path d="m6 9 6 6 6-6"/>'),
    arrowUp:   S('<path d="M12 19V5"/><path d="m6 11 6-6 6 6"/>'),
    arrowDown: S('<path d="M12 5v14"/><path d="m6 13 6 6 6-6"/>'),
    menu:      S('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    filter:    S('<path d="M3 5h18l-7 8v6l-4 2v-8z"/>'),
    eye:       S('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12"/><circle cx="12" cy="12" r="3"/>'),
    lock:      S('<rect x="4.5" y="10" width="15" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'),
    key:       S('<circle cx="8" cy="15" r="4.5"/><path d="m11.5 12 8-8"/><path d="m16.5 7 2 2M19 4.5l2 2"/>'),
    link:      S('<path d="M10 13.5a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.7 1.7"/><path d="M14 10.5a4 4 0 0 0-5.7 0l-3 3a4 4 0 1 0 5.7 5.7l1.7-1.7"/>'),
    zap:       S('<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>'),
    clock:     S('<circle cx="12" cy="12" r="9"/><path d="M12 6.5V12l3.5 2.2"/>'),
    alert:     S('<path d="M12 3 2.5 20h19z"/><path d="M12 9.5v4.5"/><circle cx="12" cy="17" r=".9" fill="currentColor" stroke="none"/>'),
    info:      S('<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r=".9" fill="currentColor" stroke="none"/>'),
    wallet2:   S('<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H19v3"/><rect x="3" y="7.5" width="18" height="12.5" rx="2.5"/>'),
    trend:     S('<path d="m3 16 5.5-5.5 3.5 3.5L21 5"/><path d="M15 5h6v6"/>'),
    scale:     S('<path d="M12 3v18"/><path d="M4 7h16"/><path d="m7 7-3 6h6zM17 7l-3 6h6z"/>'),
    target:    S('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>'),
    mail:      S('<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>'),
    phone:     S('<path d="M6.5 3h3l1.5 4-2 1.5a12 12 0 0 0 6.5 6.5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.2 2 2 0 0 1 6.5 3"/>'),
    server:    S('<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><circle cx="7" cy="7.5" r=".9" fill="currentColor" stroke="none"/><circle cx="7" cy="16.5" r=".9" fill="currentColor" stroke="none"/>'),
    sun:       S('<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M22 12h-2.5M4.5 12H2M19 5l-1.8 1.8M6.8 17.2 5 19M19 19l-1.8-1.8M6.8 6.8 5 5"/>'),
    moon:      S('<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5"/>'),
    logout:    S('<path d="M15 4.5h3a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-3"/><path d="M10 16.5 14.5 12 10 7.5"/><path d="M14.5 12H3.5"/>'),
    user:      S('<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>'),
    sliders:   S('<path d="M4 7h10M18 7h2M4 12h4M12 12h8M4 17h9M17 17h3"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="15" cy="17" r="2"/>'),

    /* brand marks */
    whatsapp: F('<path d="M12.04 2C6.6 2 2.2 6.4 2.2 11.84c0 1.74.46 3.44 1.32 4.94L2.1 22l5.35-1.4a9.8 9.8 0 0 0 4.59 1.17h.01c5.43 0 9.84-4.4 9.84-9.84 0-2.63-1.02-5.1-2.88-6.96A9.78 9.78 0 0 0 12.04 2m0 1.8c2.15 0 4.17.84 5.69 2.36a7.99 7.99 0 0 1 2.36 5.69c0 4.46-3.62 8.08-8.08 8.08a8.1 8.1 0 0 1-4.11-1.13l-.3-.17-3.05.8.81-2.98-.19-.31a8.03 8.03 0 0 1-1.24-4.3c0-4.45 3.62-8.07 8.11-8.07m-3.7 4.32c-.17 0-.45.06-.69.32-.24.26-.91.89-.91 2.17s.93 2.52 1.06 2.69c.13.17 1.82 2.79 4.42 3.9.62.27 1.1.43 1.47.55.62.2 1.18.17 1.63.1.5-.07 1.53-.62 1.75-1.23s.22-1.13.15-1.24c-.06-.1-.24-.17-.5-.3-.26-.13-1.53-.76-1.77-.84-.24-.09-.41-.13-.58.13-.17.26-.67.84-.82 1.01-.15.17-.3.2-.56.07-.26-.13-1.09-.4-2.08-1.28-.77-.69-1.29-1.53-1.44-1.79-.15-.26-.02-.4.11-.53.12-.12.26-.3.39-.46.13-.15.17-.26.26-.43.09-.17.04-.33-.02-.46-.07-.13-.58-1.4-.79-1.92-.21-.5-.42-.44-.58-.44z"/>'),
    telegram: F('<path d="M21.9 4.3 18.6 20c-.25 1.1-.9 1.37-1.82.85l-5.03-3.7-2.43 2.33c-.27.27-.5.5-1 .5l.36-5.1L18 6.35c.4-.36-.09-.56-.62-.2L6.87 13.1l-4.96-1.55c-1.08-.34-1.1-1.08.23-1.6L20.5 2.72c.9-.33 1.68.2 1.4 1.58"/>'),
    tradingview: F('<path d="M2 3h9.5v3.6H7.6V21H4V6.6H2zM13 3h9v3.6h-9zm0 6.2h9V21h-3.6v-8.2H13z"/>'),
    fox: F('<path d="M3 3.4 5.6 9 3 10.6l3.4 2.3L12 21l5.6-8.1 3.4-2.3L18.4 9 21 3.4l-5.3 2.7L12 4.2 8.3 6.1zm5.1 6.9a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4m7.8 0a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4M12 14.6l2.4 1.3-2.4 2.6-2.4-2.6z"/>')
  };

  return {
    get: (name, cls = '') => {
      const svg = set[name] || set.info;
      return cls ? svg.replace('<svg ', `<svg class="${cls}" `) : svg;
    },
    has: n => !!set[n]
  };
})();
