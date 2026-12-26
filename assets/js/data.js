/* ===========================================================================
   TradeCopy — demo dataset.
   Every number here is fabricated for demonstration. Nothing connects to a
   real broker, exchange or bank. See README for the honesty note.
   =========================================================================== */

const DEMO = (() => {

  /* ---- deterministic pseudo-random so charts look identical every run ---- */
  let _s = 20260904;
  const rnd = () => { _s = (_s * 1103515245 + 12345) & 0x7fffffff; return _s / 0x7fffffff; };
  const between = (a, b) => a + rnd() * (b - a);

  /* ---- helpers ---- */
  const inr = (n, d = 2) => '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });
  const inr0 = n => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 });
  const pct = (n, d = 2) => (n >= 0 ? '+' : '') + Number(n).toFixed(d) + '%';
  const sgn = n => (n >= 0 ? 'up' : 'down');
  const compact = n => {
    const a = Math.abs(n);
    if (a >= 1e7) return '₹' + (n / 1e7).toFixed(2) + ' Cr';
    if (a >= 1e5) return '₹' + (n / 1e5).toFixed(2) + ' L';
    if (a >= 1e3) return '₹' + (n / 1e3).toFixed(1) + 'K';
    return '₹' + n.toFixed(0);
  };

  /* ---- equity curve builder: trending series with realistic pullbacks ---- */
  function curve(points, start, endPct, vol) {
    const out = [];
    const drift = Math.pow(1 + endPct / 100, 1 / points) - 1;
    let v = start;
    for (let i = 0; i < points; i++) {
      v = v * (1 + drift + (rnd() - 0.48) * vol);
      out.push(v);
    }
    out[out.length - 1] = start * (1 + endPct / 100);
    return out;
  }

  function drawdownSeries(equity) {
    let peak = equity[0];
    return equity.map(v => { peak = Math.max(peak, v); return -((peak - v) / peak) * 100; });
  }

  /* ======================= The account holder ======================= */
  const me = {
    name: 'Arjun Patel',
    initials: 'AP',
    plan: 'Premium Plan',
    email: 'arjun.patel@example.com',
    phone: '+91 98••• ••210',
    clientId: 'TC-100482',
    kyc: 'Verified',
    since: 'Jan 2026',
    colour: 'linear-gradient(135deg,#5B6CFF,#8B5CF6)'
  };

  /* ======================= Portfolio headline ======================= */
  const portfolioSeries = curve(60, 1086000, 14.66, 0.011);
  const portfolio = {
    totalCapital: 1245320.50,
    invested: 875000.00,
    available: 370320.50,
    currentPnl: 128320.50,
    currentPnlPct: 14.66,
    todayPnl: 12320.50,
    todayPnlPct: 1.25,
    realized: 61430.00,
    unrealized: 66890.50,
    overallReturn: 14.66,
    activeCopyTrades: 7,
    copiedTraders: 4,
    exposure: 70.3,
    riskLevel: 'Moderate',
    marginUsed: 268400,
    marginAvailable: 606920.50,
    series: portfolioSeries,
    dd: drawdownSeries(portfolioSeries)
  };

  const headlineStats = {
    winRate: 72.45, profitFactor: 1.85, maxDrawdown: 8.35,
    sharpe: 1.72, avgTrade: 3250, totalTrades: 248
  };

  const allocation = [
    { label: 'Intraday',  pct: 35, amt: 306250, colour: '#8B5CF6' },
    { label: 'Positional',pct: 30, amt: 262500, colour: '#5B6CFF' },
    { label: 'Options',   pct: 20, amt: 175000, colour: '#F5A524' },
    { label: 'Swing',     pct: 10, amt: 87500,  colour: '#22C55E' },
    { label: 'Others',    pct: 5,  amt: 43750,  colour: '#F0525F' }
  ];

  /* ======================= Market ticker ======================= */
  const market = {
    open: true, session: 'NSE 09:30:45 AM',
    indices: [
      { s: 'NIFTY',     p: 24502.15, c: 120.35, cp: 0.49 },
      { s: 'BANKNIFTY', p: 51692.30, c: 332.20, cp: 0.65 },
      { s: 'SENSEX',    p: 80412.66, c: 388.10, cp: 0.49 },
      { s: 'FINNIFTY',  p: 23188.45, c: -42.60, cp: -0.18 }
    ]
  };

  /* ======================= Master traders ======================= */
  const AV = ['#5B6CFF','#8B5CF6','#22C55E','#F5A524','#22D3EE','#F0525F','#EC4899','#14B8A6','#A855F7','#3B82F6'];

  function mkTrader(i, o) {
    const eq = curve(90, 100000, o.totalReturn, o.vol || 0.012);
    return Object.assign({
      id: 'T' + (101 + i),
      avatar: AV[i % AV.length],
      verified: true,
      equity: eq,
      dd: drawdownSeries(eq)
    }, o);
  }

  const traders = [
    mkTrader(0, {
      name: 'Raghav Sharma', handle: '@raghav_intraday', strategy: 'Intraday', segment: 'Equity · F&O',
      aum: 42800000, followers: 8420, copiers: 2431, totalReturn: 124.35,
      monthly: 24.35, weekly: 5.12, winRate: 74.2, profitFactor: 2.14, maxDd: 9.8,
      sharpe: 1.94, avgTrade: 4120, trades: 1284, avgHold: '2h 14m', riskScore: 62,
      risk: 'Moderate', since: 'Mar 2023', exposure: 68, openPositions: 5, fee: 18,
      bio: 'Momentum intraday on large-cap equity and index options. Hard 1.5% daily stop, never carries overnight risk.',
      consistency: 82, months: [3.1, 5.4, -1.2, 6.8, 4.2, 7.1, -2.4, 8.9, 5.5, 3.8, 6.2, 4.9]
    }),
    mkTrader(1, {
      name: 'Neha Trader', handle: '@neha_positional', strategy: 'Positional', segment: 'Equity',
      aum: 31500000, followers: 6180, copiers: 1987, totalReturn: 96.75,
      monthly: 18.75, weekly: 3.44, winRate: 68.9, profitFactor: 1.92, maxDd: 12.4,
      sharpe: 1.61, avgTrade: 6840, trades: 412, avgHold: '11d 6h', riskScore: 48,
      risk: 'Conservative', since: 'Jul 2022', exposure: 54, openPositions: 8, fee: 15,
      bio: 'Multi-week positional swings in quality mid and large caps. Position sized off ATR, no leverage.',
      consistency: 88, months: [2.4, 3.1, 2.8, -0.9, 4.4, 3.2, 2.1, 3.9, -1.4, 4.8, 3.3, 2.9]
    }),
    mkTrader(2, {
      name: 'Options King', handle: '@optionsking', strategy: 'Options', segment: 'F&O',
      aum: 58200000, followers: 12640, copiers: 3215, totalReturn: 88.28,
      monthly: 16.28, weekly: 4.02, winRate: 61.4, profitFactor: 1.74, maxDd: 18.6,
      sharpe: 1.32, avgTrade: 8950, trades: 966, avgHold: '4h 40m', riskScore: 84,
      risk: 'Aggressive', since: 'Nov 2021', exposure: 91, openPositions: 11, fee: 22,
      bio: 'Weekly index option buying around event volatility. High variance — sized for risk-tolerant capital only.',
      consistency: 61, months: [8.2, -4.6, 11.4, 6.2, -6.8, 14.2, 3.1, -2.9, 9.8, 7.4, -3.2, 12.1]
    }),
    mkTrader(3, {
      name: 'Chart Master', handle: '@chartmaster', strategy: 'Swing', segment: 'Equity · Commodity',
      aum: 19800000, followers: 4290, copiers: 1458, totalReturn: 72.20,
      monthly: 15.20, weekly: 2.86, winRate: 70.1, profitFactor: 1.88, maxDd: 10.2,
      sharpe: 1.55, avgTrade: 3980, trades: 588, avgHold: '5d 2h', riskScore: 55,
      risk: 'Moderate', since: 'Feb 2023', exposure: 61, openPositions: 6, fee: 15,
      bio: 'Breakout swing trading off daily structure. Trades equity cash and MCX gold/silver.',
      consistency: 79, months: [2.9, 4.1, 1.8, 3.4, -1.8, 5.2, 3.9, 2.2, 4.6, -2.1, 3.8, 4.2]
    }),
    mkTrader(4, {
      name: 'Market Wizard', handle: '@mktwizard', strategy: 'Intraday', segment: 'F&O',
      aum: 26400000, followers: 5130, copiers: 987, totalReturn: 64.65,
      monthly: 13.65, weekly: 3.18, winRate: 66.8, profitFactor: 1.71, maxDd: 14.1,
      sharpe: 1.44, avgTrade: 2980, trades: 1520, avgHold: '48m', riskScore: 71,
      risk: 'Aggressive', since: 'Sep 2023', exposure: 77, openPositions: 4, fee: 20,
      bio: 'Scalps BANKNIFTY futures on 5-minute structure. Very high trade frequency, tight stops.',
      consistency: 68, months: [4.2, -2.1, 6.4, 3.8, 5.1, -3.4, 7.2, 2.9, -1.8, 6.6, 4.1, 3.2]
    }),
    mkTrader(5, {
      name: 'Steady Compounder', handle: '@steadycompound', strategy: 'Long-term', segment: 'Equity',
      aum: 71200000, followers: 9840, copiers: 2760, totalReturn: 58.40,
      monthly: 9.40, weekly: 1.92, winRate: 78.6, profitFactor: 2.42, maxDd: 6.2,
      sharpe: 2.18, avgTrade: 12400, trades: 168, avgHold: '84d', riskScore: 28,
      risk: 'Conservative', since: 'Apr 2021', exposure: 42, openPositions: 12, fee: 12,
      bio: 'Buy-and-hold quality compounders. Lowest drawdown on the platform, longest average hold.',
      consistency: 94, months: [1.8, 2.2, 1.4, 2.9, 1.1, 2.4, 1.9, 2.6, 0.8, 2.1, 1.7, 2.3]
    }),
    mkTrader(6, {
      name: 'Commodity Pro', handle: '@commodpro', strategy: 'Swing', segment: 'Commodity',
      aum: 14600000, followers: 2870, copiers: 642, totalReturn: 51.10,
      monthly: 11.10, weekly: 2.34, winRate: 64.2, profitFactor: 1.66, maxDd: 15.8,
      sharpe: 1.28, avgTrade: 5240, trades: 344, avgHold: '3d 8h', riskScore: 66,
      risk: 'Moderate', since: 'Jun 2023', exposure: 58, openPositions: 3, fee: 16,
      bio: 'MCX crude, gold and natural gas swings driven by inventory and macro data.',
      consistency: 72, months: [3.4, -2.8, 5.1, 2.2, 4.4, -1.9, 3.8, 5.2, -3.1, 4.1, 2.8, 3.6]
    }),
    mkTrader(7, {
      name: 'Delta Neutral', handle: '@deltaneutral', strategy: 'Options', segment: 'F&O',
      aum: 38900000, followers: 4620, copiers: 1104, totalReturn: 44.85,
      monthly: 8.85, weekly: 1.64, winRate: 81.2, profitFactor: 2.06, maxDd: 7.4,
      sharpe: 1.98, avgTrade: 2140, trades: 892, avgHold: '2d 4h', riskScore: 38,
      risk: 'Conservative', since: 'Oct 2022', exposure: 49, openPositions: 9, fee: 18,
      bio: 'Non-directional option selling with defined risk. Wins often, wins small, cuts fast.',
      consistency: 91, months: [1.4, 2.1, 1.8, 0.9, 2.4, 1.6, -0.8, 2.2, 1.9, 1.2, 2.0, 1.7]
    })
  ];

  const traderById = id => traders.find(t => t.id === id) || traders[0];

  /* ---- composite score: return + drawdown + consistency + risk ---- */
  function score(t) {
    const ret  = Math.min(t.totalReturn / 130, 1) * 34;
    const dd   = (1 - Math.min(t.maxDd / 22, 1)) * 26;
    const cons = (t.consistency / 100) * 24;
    const risk = (1 - t.riskScore / 100) * 16;
    return +(ret + dd + cons + risk).toFixed(1);
  }
  traders.forEach(t => { t.score = score(t); });

  /* ======================= My copy relationships ======================= */
  const copies = [
    { traderId: 'T101', allocated: 200000, current: 248350, pnl: 48350, ret: 24.18, dd: 2.1, copied: 43,
      status: 'Active', mode: 'Percentage of capital', ratio: 25, since: '12 Mar 2026',
      maxDaily: 3, maxOverall: 12, maxPositions: 6, allow: ['Equity','Futures','Options'], block: ['Penny stocks'] },
    { traderId: 'T103', allocated: 175000, current: 203875, pnl: 28875, ret: 16.50, dd: 4.8, copied: 61,
      status: 'Active', mode: 'Fixed amount', ratio: 100, since: '02 Apr 2026',
      maxDaily: 4, maxOverall: 15, maxPositions: 8, allow: ['Options'], block: ['Commodity'] },
    { traderId: 'T102', allocated: 150000, current: 172800, pnl: 22800, ret: 15.20, dd: 1.9, copied: 18,
      status: 'Active', mode: 'Percentage of trader position', ratio: 40, since: '21 Feb 2026',
      maxDaily: 2.5, maxOverall: 10, maxPositions: 10, allow: ['Equity'], block: ['Options','Futures'] },
    { traderId: 'T104', allocated: 125000, current: 137500, pnl: 12500, ret: 10.00, dd: 3.2, copied: 27,
      status: 'Active', mode: 'Percentage of capital', ratio: 20, since: '08 May 2026',
      maxDaily: 3, maxOverall: 12, maxPositions: 5, allow: ['Equity','Commodity'], block: [] },
    { traderId: 'T108', allocated: 90000, current: 88420, pnl: -1580, ret: -1.76, dd: 5.4, copied: 12,
      status: 'Paused', mode: 'Fixed amount', ratio: 100, since: '19 Jun 2026',
      maxDaily: 2, maxOverall: 8, maxPositions: 6, allow: ['Options'], block: [] },
    { traderId: 'T106', allocated: 60000, current: 71240, pnl: 11240, ret: 18.73, dd: 2.8, copied: 34,
      status: 'Stopped', mode: 'Percentage of capital', ratio: 15, since: '05 Jan 2026',
      maxDaily: 2, maxOverall: 10, maxPositions: 4, allow: ['Equity'], block: [] }
  ];

  /* ======================= Live copy queue ======================= */
  const STATUSES = ['Signal Received','Risk Checked','Order Created','Submitted','Partially Filled','Filled','Rejected','Cancelled','Failed'];

  const liveCopy = [
    { t: '09:31:12', traderId: 'T101', sym: 'RELIANCE',              act: 'BUY',  mQty: 100, qty: 20, price: 1400.00, status: 'Filled',           stage: 5 },
    { t: '09:31:44', traderId: 'T103', sym: 'NIFTY 25SEP 24500 CE',  act: 'BUY',  mQty: 10,  qty: 2,  price: 152.40,  status: 'Filled',           stage: 5 },
    { t: '09:32:08', traderId: 'T102', sym: 'TCS',                   act: 'BUY',  mQty: 60,  qty: 24, price: 3850.25, status: 'Partially Filled', stage: 4 },
    { t: '09:32:51', traderId: 'T104', sym: 'HDFCBANK',              act: 'BUY',  mQty: 80,  qty: 16, price: 1675.80, status: 'Submitted',        stage: 3 },
    { t: '09:33:19', traderId: 'T101', sym: 'BANKNIFTY 25SEP FUT',   act: 'SELL', mQty: 4,   qty: 1,  price: 51692.30,status: 'Order Created',    stage: 2 },
    { t: '09:33:40', traderId: 'T103', sym: 'NIFTY 25SEP 24700 CE',  act: 'BUY',  mQty: 15,  qty: 3,  price: 68.90,   status: 'Risk Checked',     stage: 1 },
    { t: '09:34:02', traderId: 'T102', sym: 'INFY',                  act: 'BUY',  mQty: 120, qty: 48, price: 1892.55, status: 'Signal Received',  stage: 0 },
    { t: '09:28:36', traderId: 'T103', sym: 'NIFTY 25SEP 24300 PE',  act: 'BUY',  mQty: 20,  qty: 4,  price: 88.15,   status: 'Rejected',         stage: 6, err: 'Margin shortfall — required ₹42,180, available ₹31,240' },
    { t: '09:22:14', traderId: 'T104', sym: 'GOLDM 26SEP FUT',       act: 'BUY',  mQty: 2,   qty: 1,  price: 71240.00,status: 'Cancelled',        stage: 7, err: 'Instrument blocked by your copy rules (Commodity)' }
  ];

  /* ======================= Positions / holdings ======================= */
  const positions = [
    { sym: 'RELIANCE',             qty: 20, avg: 1400.00, ltp: 1428.60, sl: 1372.00, tgt: 1470.00, traderId: 'T101', ratio: '25%', seg: 'Equity' },
    { sym: 'TCS',                  qty: 24, avg: 3850.25, ltp: 3902.10, sl: 3770.00, tgt: 4020.00, traderId: 'T102', ratio: '40%', seg: 'Equity' },
    { sym: 'HDFCBANK',             qty: 16, avg: 1675.80, ltp: 1662.40, sl: 1640.00, tgt: 1740.00, traderId: 'T104', ratio: '20%', seg: 'Equity' },
    { sym: 'NIFTY 25SEP 24500 CE', qty: 150,avg: 152.40,  ltp: 168.75,  sl: 128.00,  tgt: 205.00,  traderId: 'T103', ratio: '100%',seg: 'Options' },
    { sym: 'INFY',                 qty: 48, avg: 1892.55, ltp: 1878.20, sl: 1848.00, tgt: 1970.00, traderId: 'T102', ratio: '40%', seg: 'Equity' },
    { sym: 'BANKNIFTY 25SEP FUT',  qty: -30,avg: 51692.30,ltp: 51548.90,sl: 51980.00,tgt: 51100.00,traderId: 'T101', ratio: '25%', seg: 'Futures' },
    { sym: 'GOLDM 26SEP FUT',      qty: 1,  avg: 71240.00,ltp: 71585.00,sl: 70600.00,tgt: 72400.00,traderId: 'T104', ratio: '20%', seg: 'Commodity' }
  ];
  positions.forEach(p => {
    p.invested = Math.abs(p.qty) * p.avg;
    p.value    = Math.abs(p.qty) * p.ltp;
    p.pnl      = (p.ltp - p.avg) * p.qty;
    p.pnlPct   = (p.pnl / p.invested) * 100;
  });

  const holdings = [
    { sym: 'ITC',        qty: 200, avg: 448.20,  ltp: 486.75,  days: 96, traderId: 'T106' },
    { sym: 'SBIN',       qty: 120, avg: 812.40,  ltp: 864.10,  days: 61, traderId: 'T106' },
    { sym: 'LT',         qty: 30,  avg: 3542.00, ltp: 3688.50, days: 44, traderId: 'T102' },
    { sym: 'ASIANPAINT', qty: 40,  avg: 2914.60, ltp: 2848.30, days: 128,traderId: 'T106' },
    { sym: 'TITAN',      qty: 25,  avg: 3388.90, ltp: 3512.40, days: 32, traderId: 'T102' }
  ];
  holdings.forEach(h => {
    h.invested = h.qty * h.avg; h.value = h.qty * h.ltp;
    h.pnl = h.value - h.invested; h.pnlPct = (h.pnl / h.invested) * 100;
  });

  /* ======================= Orders / trades ======================= */
  const orders = [
    { id: 'ORD-884213', t: '09:31:12', sym: 'RELIANCE',             act: 'BUY',  qty: 20,  fill: 20,  price: 1400.00, type: 'MARKET', prod: 'MIS',  status: 'Filled',    traderId: 'T101', bId: '2609040009812' },
    { id: 'ORD-884219', t: '09:31:44', sym: 'NIFTY 25SEP 24500 CE', act: 'BUY',  qty: 150, fill: 150, price: 152.40,  type: 'LIMIT',  prod: 'NRML', status: 'Filled',    traderId: 'T103', bId: '2609040009840' },
    { id: 'ORD-884226', t: '09:32:08', sym: 'TCS',                  act: 'BUY',  qty: 24,  fill: 16,  price: 3850.25, type: 'LIMIT',  prod: 'CNC',  status: 'Partial',   traderId: 'T102', bId: '2609040009866' },
    { id: 'ORD-884231', t: '09:32:51', sym: 'HDFCBANK',             act: 'BUY',  qty: 16,  fill: 0,   price: 1675.80, type: 'LIMIT',  prod: 'MIS',  status: 'Open',      traderId: 'T104', bId: '2609040009881' },
    { id: 'ORD-884238', t: '09:33:19', sym: 'BANKNIFTY 25SEP FUT',  act: 'SELL', qty: 30,  fill: 0,   price: 51692.30,type: 'MARKET', prod: 'NRML', status: 'Pending',   traderId: 'T101', bId: '—' },
    { id: 'ORD-884204', t: '09:28:36', sym: 'NIFTY 25SEP 24300 PE', act: 'BUY',  qty: 200, fill: 0,   price: 88.15,   type: 'LIMIT',  prod: 'NRML', status: 'Rejected',  traderId: 'T103', bId: '2609040009744', err: 'Margin shortfall' },
    { id: 'ORD-884188', t: '09:22:14', sym: 'GOLDM 26SEP FUT',      act: 'BUY',  qty: 1,   fill: 0,   price: 71240.00,type: 'LIMIT',  prod: 'NRML', status: 'Cancelled', traderId: 'T104', bId: '2609040009690', err: 'Blocked by copy rules' },
    { id: 'ORD-884142', t: '09:18:02', sym: 'INFY',                 act: 'BUY',  qty: 48,  fill: 48,  price: 1892.55, type: 'MARKET', prod: 'CNC',  status: 'Filled',    traderId: 'T102', bId: '2609040009612' }
  ];

  const trades = [
    { id: 'TRD-55021', sym: 'MARUTI',    qty: 12,  ein: 12240.00, eout: 12486.50, br: 42.60, tax: 118.20, traderId: 'T102', open: '02 Sep 10:14', close: '03 Sep 14:26' },
    { id: 'TRD-55018', sym: 'NIFTY 04SEP 24400 CE', qty: 150, ein: 118.40, eout: 146.20, br: 60.00, tax: 214.80, traderId: 'T103', open: '02 Sep 09:32', close: '02 Sep 14:48' },
    { id: 'TRD-55014', sym: 'AXISBANK',  qty: 90,  ein: 1142.80, eout: 1128.40, br: 38.20, tax: 96.40,  traderId: 'T101', open: '01 Sep 09:46', close: '01 Sep 15:04' },
    { id: 'TRD-55009', sym: 'BAJFINANCE',qty: 8,   ein: 7188.00, eout: 7402.60, br: 44.10, tax: 132.60, traderId: 'T102', open: '29 Aug 11:22', close: '02 Sep 11:08' },
    { id: 'TRD-55003', sym: 'CRUDEOIL 19SEP FUT', qty: 1, ein: 5842.00, eout: 5788.00, br: 52.00, tax: 88.40, traderId: 'T104', open: '28 Aug 18:40', close: '29 Aug 21:12' },
    { id: 'TRD-54996', sym: 'WIPRO',     qty: 220, ein: 542.60,  eout: 561.20,  br: 34.80, tax: 92.10,  traderId: 'T101', open: '27 Aug 09:52', close: '28 Aug 13:36' },
    { id: 'TRD-54988', sym: 'BANKNIFTY 28AUG 51500 PE', qty: 60, ein: 288.40, eout: 244.60, br: 48.00, tax: 104.20, traderId: 'T103', open: '26 Aug 10:04', close: '26 Aug 15:12' }
  ];
  trades.forEach(t => {
    const gross = (t.eout - t.ein) * t.qty;
    t.gross = gross; t.net = gross - t.br - t.tax;
  });

  /* ======================= Copy history (slippage audit) ======================= */
  const copyHistory = [
    { t: '04 Sep 09:31:12', traderId: 'T101', sym: 'RELIANCE',             act: 'BUY',  mPrice: 1400.00, uPrice: 1400.35, mQty: 100, uQty: 20,  lag: 412, bId: '2609040009812', pnl: 572.00 },
    { t: '04 Sep 09:31:44', traderId: 'T103', sym: 'NIFTY 25SEP 24500 CE', act: 'BUY',  mPrice: 152.40,  uPrice: 152.85,  mQty: 750, uQty: 150, lag: 386, bId: '2609040009840', pnl: 2385.00 },
    { t: '04 Sep 09:32:08', traderId: 'T102', sym: 'TCS',                  act: 'BUY',  mPrice: 3850.25, uPrice: 3851.10, mQty: 60,  uQty: 24,  lag: 508, bId: '2609040009866', pnl: 1224.00 },
    { t: '04 Sep 09:18:02', traderId: 'T102', sym: 'INFY',                 act: 'BUY',  mPrice: 1892.55, uPrice: 1893.20, mQty: 120, uQty: 48,  lag: 344, bId: '2609040009612', pnl: -720.00 },
    { t: '03 Sep 14:26:38', traderId: 'T102', sym: 'MARUTI',               act: 'SELL', mPrice: 12486.50,uPrice: 12484.20,mQty: 30,  uQty: 12,  lag: 466, bId: '2609030008914', pnl: 2958.00 },
    { t: '02 Sep 14:48:12', traderId: 'T103', sym: 'NIFTY 04SEP 24400 CE', act: 'SELL', mPrice: 146.20,  uPrice: 145.80,  mQty: 750, uQty: 150, lag: 402, bId: '2609020008442', pnl: 4110.00 },
    { t: '02 Sep 09:32:04', traderId: 'T103', sym: 'NIFTY 04SEP 24400 CE', act: 'BUY',  mPrice: 118.40,  uPrice: 118.85,  mQty: 750, uQty: 150, lag: 358, bId: '2609020008388', pnl: 0 },
    { t: '01 Sep 15:04:52', traderId: 'T101', sym: 'AXISBANK',             act: 'SELL', mPrice: 1128.40, uPrice: 1127.90, mQty: 450, uQty: 90,  lag: 428, bId: '2609010007966', pnl: -1296.00 }
  ];
  copyHistory.forEach(h => {
    h.slip = +(h.uPrice - h.mPrice).toFixed(2);
    h.slipBps = +((h.slip / h.mPrice) * 10000).toFixed(1);
  });

  /* ======================= Risk centre ======================= */
  const risk = {
    level: 'Moderate', score: 58,
    metrics: [
      { k: 'Current drawdown',   v: 2.4,  cap: 12, unit: '%',  tone: 'ok'   },
      { k: 'Daily loss',         v: 0.0,  cap: 3,  unit: '%',  tone: 'ok'   },
      { k: 'Portfolio exposure', v: 70.3, cap: 85, unit: '%',  tone: 'warn' },
      { k: 'Margin utilisation', v: 30.7, cap: 70, unit: '%',  tone: 'ok'   },
      { k: 'Leverage',           v: 1.4,  cap: 3,  unit: '×',  tone: 'ok'   },
      { k: 'Largest position',   v: 20.2, cap: 25, unit: '%',  tone: 'warn' },
      { k: 'Open positions',     v: 7,    cap: 12, unit: '',   tone: 'ok'   },
      { k: 'Trader correlation', v: 0.42, cap: 0.7,unit: '',   tone: 'ok'   }
    ],
    guards: [
      { rule: 'Portfolio loss reaches −5%',        act: 'Pause all new copy trades', on: true,  fired: false },
      { rule: 'Daily loss reaches −3%',            act: 'Stop copying for the day',  on: true,  fired: false },
      { rule: 'Broker disconnected',               act: 'Block all new orders',      on: true,  fired: false },
      { rule: 'Master trader exceeds risk limit',  act: 'Pause that trader',         on: true,  fired: true  },
      { rule: 'Margin utilisation above 70%',      act: 'Reject new entries',        on: true,  fired: false },
      { rule: '4 consecutive losing copies',       act: 'Pause that trader',         on: false, fired: false }
    ],
    correlation: [
      ['',       'Raghav','Neha','OptKing','Chart'],
      ['Raghav',  1.00,   0.31,  0.58,     0.44],
      ['Neha',    0.31,   1.00,  0.22,     0.51],
      ['OptKing', 0.58,   0.22,  1.00,     0.36],
      ['Chart',   0.44,   0.51,  0.36,     1.00]
    ]
  };

  /* ======================= Broker ======================= */
  const brokers = [
    { name: 'Angel One', key: 'angel', status: 'Connected', sync: '12 seconds ago', balance: 370320.50,
      margin: 268400, positions: 7, orders: 8, cid: 'A••••4821', latency: 214, kind: 'Broker API' },
    { name: 'Fox Trader',key: 'fox',     status: 'Connected', sync: '38 seconds ago', balance: 128400.00,
      margin: 61200, positions: 2, orders: 3, cid: 'FT••••2094', latency: 268, kind: 'Terminal bridge' },
    { name: 'Zerodha',   key: 'zerodha', status: 'Not connected', sync: '—', balance: 0, margin: 0, positions: 0, orders: 0, cid: '—', latency: 0, kind: 'Broker API' },
    { name: 'Alice Blue',key: 'alice',   status: 'Not connected', sync: '—', balance: 0, margin: 0, positions: 0, orders: 0, cid: '—', latency: 0, kind: 'Broker API' },
    { name: 'Fyers',     key: 'fyers',   status: 'Not connected', sync: '—', balance: 0, margin: 0, positions: 0, orders: 0, cid: '—', latency: 0, kind: 'Broker API' },
    { name: 'Dhan',      key: 'dhan',    status: 'Not connected', sync: '—', balance: 0, margin: 0, positions: 0, orders: 0, cid: '—', latency: 0, kind: 'Broker API' }
  ];

  /* Fox Trader terminal bridge — symbol + order-type compatibility surface */
  const foxTrader = {
    version: 'Fox Trader Terminal 4.2',
    bridge: 'TradeCopy Bridge 1.3.0',
    port: 9821,
    heartbeat: '38 seconds ago',
    connected: true,
    segments: [
      { seg: 'NSE Equity',   support: 'Full',    order: 'MARKET · LIMIT · SL · SL-M', product: 'MIS · CNC' },
      { seg: 'NSE F&O',      support: 'Full',    order: 'MARKET · LIMIT · SL · SL-M', product: 'MIS · NRML' },
      { seg: 'BSE F&O',      support: 'Full',    order: 'LIMIT · SL',                 product: 'MIS · NRML' },
      { seg: 'MCX Commodity',support: 'Full',    order: 'LIMIT · SL',                 product: 'MIS · NRML' },
      { seg: 'Currency',     support: 'Partial', order: 'LIMIT only',                 product: 'NRML' }
    ],
    mapping: [
      { tv: 'RELIANCE',              fox: 'RELIANCE-EQ',            exch: 'NSE', lot: 1,  ok: true },
      { tv: 'NIFTY250925C24500',     fox: 'NIFTY25SEP24500CE',      exch: 'NFO', lot: 75, ok: true },
      { tv: 'BANKNIFTY1!',           fox: 'BANKNIFTY25SEPFUT',      exch: 'NFO', lot: 30, ok: true },
      { tv: 'GOLDM1!',               fox: 'GOLDM26SEPFUT',          exch: 'MCX', lot: 10, ok: true },
      { tv: 'USDINR1!',              fox: 'USDINR25SEPFUT',         exch: 'CDS', lot: 1,  ok: false, note: 'Currency partial — LIMIT only' }
    ]
  };

  /* ======================= TradingView webhook ======================= */
  const webhook = {
    url: 'https://api.tradecopy.app/hooks/tv/u_100482',
    secret: 'tc_whk_7f3k9x2a4d81',
    status: 'Listening',
    todayHits: 42,
    accepted: 38,
    duplicate: 3,
    rejected: 1,
    avgLatency: 62,
    sample: {
      strategy: '{{strategy.order.id}}',
      symbol: '{{ticker}}',
      action: '{{strategy.order.action}}',
      price: '{{close}}',
      qty: '{{strategy.order.contracts}}',
      time: '{{timenow}}',
      secret: 'tc_whk_7f3k9x2a4d81'
    },
    inbound: [
      { t: '09:33:40', ip: '52.89.•.•',  sym: 'NIFTY250925C24700', act: 'BUY',  price: 68.90,   decision: 'accepted',  fanout: 4, note: 'Fanned out to 4 copiers' },
      { t: '09:33:19', ip: '52.89.•.•',  sym: 'BANKNIFTY1!',       act: 'SELL', price: 51692.30,decision: 'accepted',  fanout: 3, note: 'Routed to Fox Trader + Angel One' },
      { t: '09:32:08', ip: '52.89.•.•',  sym: 'TCS',               act: 'BUY',  price: 3850.25, decision: 'accepted',  fanout: 2, note: 'Equity CNC' },
      { t: '09:31:52', ip: '52.89.•.•',  sym: 'TCS',               act: 'BUY',  price: 3850.25, decision: 'duplicate', fanout: 0, note: 'Same bar timestamp — ignored' },
      { t: '09:31:12', ip: '52.89.•.•',  sym: 'RELIANCE',          act: 'BUY',  price: 1400.00, decision: 'accepted',  fanout: 4, note: 'Fanned out to 4 copiers' },
      { t: '09:28:36', ip: '52.89.•.•',  sym: 'NIFTY250925P24300', act: 'BUY',  price: 88.15,   decision: 'accepted',  fanout: 1, note: '3 copiers blocked — margin' },
      { t: '09:04:11', ip: '13.244.•.•', sym: 'CRUDEOIL1!',        act: 'BUY',  price: 5842.00, decision: 'rejected',  fanout: 0, note: 'Invalid secret — request dropped' }
    ]
  };

  const reconciliation = [
    { t: '09:34:00', what: 'Positions', broker: 7, ledger: 7, ok: true },
    { t: '09:34:00', what: 'Open orders', broker: 2, ledger: 2, ok: true },
    { t: '09:34:00', what: 'Available margin', broker: 370320.50, ledger: 370320.50, ok: true },
    { t: '09:29:00', what: 'Positions', broker: 7, ledger: 6, ok: false, note: 'GOLDM leg settled late — resolved on next sync' }
  ];

  /* ======================= Notifications + channels ======================= */
  const channels = [
    { key: 'inapp',    name: 'In-app',   icon: 'bell',     on: true,  detail: 'Always on', tone: 'brand' },
    { key: 'whatsapp', name: 'WhatsApp', icon: 'whatsapp', on: true,  detail: '+91 98••• ••210 · verified', tone: 'ok' },
    { key: 'telegram', name: 'Telegram', icon: 'telegram', on: true,  detail: '@arjun_tc · bot linked', tone: 'info' },
    { key: 'email',    name: 'Email',    icon: 'mail',     on: true,  detail: 'arjun.patel@example.com', tone: 'brand' },
    { key: 'sms',      name: 'SMS',      icon: 'phone',    on: false, detail: 'Charges may apply', tone: 'warn' }
  ];

  /* which alert types go to which channel */
  const alertMatrix = [
    { event: 'Copy trade executed',    inapp: true,  whatsapp: true,  telegram: true,  email: false, sms: false },
    { event: 'Order rejected',         inapp: true,  whatsapp: true,  telegram: true,  email: true,  sms: false },
    { event: 'Broker disconnected',    inapp: true,  whatsapp: true,  telegram: true,  email: true,  sms: true  },
    { event: 'Risk limit reached',     inapp: true,  whatsapp: true,  telegram: true,  email: true,  sms: true  },
    { event: 'Trader stopped trading', inapp: true,  whatsapp: true,  telegram: true,  email: true,  sms: false },
    { event: 'Trader drawdown rising', inapp: true,  whatsapp: false, telegram: true,  email: false, sms: false },
    { event: 'Copying paused',         inapp: true,  whatsapp: true,  telegram: true,  email: true,  sms: false },
    { event: 'Insufficient margin',    inapp: true,  whatsapp: true,  telegram: true,  email: true,  sms: true  },
    { event: 'Position mismatch',      inapp: true,  whatsapp: false, telegram: true,  email: true,  sms: false },
    { event: 'Sync error',             inapp: true,  whatsapp: false, telegram: true,  email: true,  sms: false },
    { event: 'Daily P&L summary',      inapp: false, whatsapp: true,  telegram: true,  email: true,  sms: false }
  ];

  const notifications = [
    { t: '2 min ago',  kind: 'ok',   ch: ['whatsapp','telegram','inapp'], title: 'Copy trade executed',
      body: 'RELIANCE BUY 20 @ ₹1,400.35 copied from Raghav Sharma. Order 2609040009812 filled.' },
    { t: '5 min ago',  kind: 'ok',   ch: ['telegram','inapp'], title: 'Copy trade executed',
      body: 'NIFTY 25SEP 24500 CE BUY 150 @ ₹152.85 copied from Options King. Order filled.' },
    { t: '11 min ago', kind: 'bad',  ch: ['whatsapp','telegram','email','inapp'], title: 'Order rejected',
      body: 'NIFTY 25SEP 24300 PE rejected — margin shortfall. Required ₹42,180, available ₹31,240.' },
    { t: '26 min ago', kind: 'warn', ch: ['telegram','inapp'], title: 'Trader drawdown rising',
      body: 'Delta Neutral drawdown moved from 4.1% to 5.4%. Copying auto-paused per your rule.' },
    { t: '48 min ago', kind: 'warn', ch: ['whatsapp','telegram','inapp'], title: 'Copying paused',
      body: 'Copying paused for Delta Neutral after risk-limit breach. Resume from My Copied Traders.' },
    { t: '1 hr ago',   kind: 'info', ch: ['telegram','email','inapp'], title: 'Position mismatch resolved',
      body: 'GOLDM 26SEP FUT ledger showed 0, broker showed 1. Reconciled on the 09:34 sync.' },
    { t: '2 hr ago',   kind: 'ok',   ch: ['whatsapp','telegram','email','inapp'], title: 'Broker connected',
      body: 'Angel One session established. Balance and positions synced successfully.' },
    { t: 'Yesterday',  kind: 'info', ch: ['whatsapp','telegram','email'], title: 'Daily P&L summary',
      body: 'Closed 3 Sep at +₹9,840 (+0.81%). Best: Raghav Sharma +₹6,120. Worst: Chart Master −₹1,240.' }
  ];

  /* WhatsApp / Telegram rendered message previews */
  const messagePreviews = {
    whatsapp: [
      { t: '09:31', body: '✅ *Copy trade executed*\nRELIANCE · BUY 20 @ ₹1,400.35\nFrom: Raghav Sharma\nOrder: 2609040009812\nP&L now: +₹1,28,320 (+14.66%)' },
      { t: '09:29', body: '⚠️ *Order rejected*\nNIFTY 25SEP 24300 PE · BUY 200\nReason: Margin shortfall\nNeed ₹42,180 · Have ₹31,240\nReply ADD to top up.' },
      { t: '08:45', body: '📊 *Yesterday closed*\n+₹9,840 (+0.81%)\nBest: Raghav Sharma +₹6,120\nWorst: Chart Master −₹1,240\n4 traders active · 7 open positions' }
    ],
    telegram: [
      { t: '09:31', body: '✅ Copy trade executed\nRELIANCE — BUY 20 @ ₹1,400.35\nMaster: Raghav Sharma (100 qty)\nYour ratio: 25% · Slippage ₹0.35\nOrder 2609040009812 · filled in 412 ms' },
      { t: '09:26', body: '🔴 Trader drawdown rising\nDelta Neutral: 4.1% → 5.4%\nYour rule: pause above 5%\nAction taken: copying paused\n/resume T108 to restart' },
      { t: '09:14', body: '🔗 Broker connected\nAngel One · A••••4821\nBalance ₹3,70,320.50\nMargin used ₹2,68,400\nLatency 214 ms' }
    ]
  };

  /* ======================= Wallet ======================= */
  const wallet = {
    balance: 370320.50, allocated: 875000, unallocated: 370320.50,
    lifetimeIn: 1200000, lifetimeOut: 180000, feesPaid: 24680, perfFees: 18420
  };

  const transactions = [
    { t: '03 Sep 2026', ref: 'TXN-99214', kind: 'Deposit',         amt: 150000, mode: 'UPI · HDFC ••4821',  status: 'Completed' },
    { t: '01 Sep 2026', ref: 'TXN-99188', kind: 'Performance fee', amt: -4820,  mode: 'Raghav Sharma · 18%', status: 'Completed' },
    { t: '31 Aug 2026', ref: 'TXN-99142', kind: 'Brokerage',       amt: -1284,  mode: 'Angel One · Aug',     status: 'Completed' },
    { t: '28 Aug 2026', ref: 'TXN-99106', kind: 'Withdrawal',      amt: -80000, mode: 'NEFT · HDFC ••4821',  status: 'Completed' },
    { t: '22 Aug 2026', ref: 'TXN-99044', kind: 'Deposit',         amt: 250000, mode: 'NEFT · HDFC ••4821',  status: 'Completed' },
    { t: '18 Aug 2026', ref: 'TXN-98991', kind: 'Performance fee', amt: -3210,  mode: 'Options King · 22%',  status: 'Completed' },
    { t: '14 Aug 2026', ref: 'TXN-98940', kind: 'Withdrawal',      amt: -50000, mode: 'NEFT · HDFC ••4821',  status: 'Processing' }
  ];

  /* ======================= Analytics ======================= */
  const dailyPnl = [
    -2140, 4820, 6210, -1180, 8940, 3260, -4420, 7810, 2140, 5680,
    -880, 9240, 4160, -2960, 6480, 8120, 1940, -3480, 7260, 4890,
    -1620, 5940, 8460, 2180, -2740, 6820, 3960, 9140, -1280, 12320
  ];

  const monthlyPnl = [
    { m: 'Oct 25', v: 18420 }, { m: 'Nov 25', v: -6240 }, { m: 'Dec 25', v: 24180 },
    { m: 'Jan 26', v: 31260 }, { m: 'Feb 26', v: -9840 }, { m: 'Mar 26', v: 28940 },
    { m: 'Apr 26', v: 16820 }, { m: 'May 26', v: 34120 }, { m: 'Jun 26', v: -12460 },
    { m: 'Jul 26', v: 41280 }, { m: 'Aug 26', v: 22640 }, { m: 'Sep 26', v: 12320 }
  ];

  const attribution = [
    { traderId: 'T101', pnl: 48350, trades: 43, win: 74.4, fees: 4820 },
    { traderId: 'T103', pnl: 28875, trades: 61, win: 60.7, fees: 3210 },
    { traderId: 'T102', pnl: 22800, trades: 18, win: 72.2, fees: 1840 },
    { traderId: 'T104', pnl: 12500, trades: 27, win: 66.7, fees: 1260 },
    { traderId: 'T106', pnl: 11240, trades: 34, win: 79.4, fees: 980 },
    { traderId: 'T108', pnl: -1580, trades: 12, win: 41.7, fees: 420 }
  ];

  const symbolPnl = [
    { sym: 'NIFTY options', pnl: 32180, trades: 68 },
    { sym: 'RELIANCE',      pnl: 14820, trades: 22 },
    { sym: 'TCS',           pnl: 11240, trades: 16 },
    { sym: 'BANKNIFTY',     pnl: 9860,  trades: 41 },
    { sym: 'HDFCBANK',      pnl: -4210, trades: 19 },
    { sym: 'INFY',          pnl: -2840, trades: 14 },
    { sym: 'GOLDM',         pnl: 6420,  trades: 11 }
  ];

  const costs = { brokerage: 8420, taxes: 12840, slippage: 3420, perfFees: 18420 };

  /* ======================= Leaderboard boards ======================= */
  const boards = {
    best:      [...traders].sort((a, b) => b.totalReturn - a.totalReturn).slice(0, 5),
    consistent:[...traders].sort((a, b) => b.consistency - a.consistency).slice(0, 5),
    lowdd:     [...traders].sort((a, b) => a.maxDd - b.maxDd).slice(0, 5),
    safe:      traders.filter(t => t.risk === 'Conservative').slice(0, 5),
    copied:    [...traders].sort((a, b) => b.copiers - a.copiers).slice(0, 5),
    rising:    [...traders].sort((a, b) => b.weekly - a.weekly).slice(0, 5)
  };

  /* ======================= Trader-side (I am a master) ======================= */
  const myStrategy = {
    live: true, name: 'Arjun · Index Momentum', aum: 4820000, followers: 312, copiers: 96,
    pnl: 184260, ret: 38.2, dd: 7.4, openPositions: 3, ordersToday: 11,
    feesEarned: 42180, feeRate: 15, since: 'May 2026',
    maxPosition: 500000, maxLeverage: 2, dailyStop: 3
  };

  /* ======================= Admin ======================= */
  const admin = {
    users: { total: 4218, active: 3140, kycPending: 82, brokerLinked: 2894, suspended: 14 },
    traders: { total: 148, verified: 96, pending: 11, aum: 842000000, copiers: 21460 },
    trading: { ordersToday: 18420, failed: 142, rejected: 386, mismatches: 3, avgLatency: 428, p99Latency: 1240 },
    services: [
      { name: 'WebSocket gateway', status: 'Operational', detail: '3,140 live sockets', ok: true },
      { name: 'Broker API pool',   status: 'Operational', detail: 'Angel One · 214 ms', ok: true },
      { name: 'Market data feed',  status: 'Operational', detail: 'NSE + MCX · 18 ms', ok: true },
      { name: 'Order service',     status: 'Degraded',    detail: 'p99 1.24 s — queue depth 84', ok: false },
      { name: 'Copy engine',       status: 'Operational', detail: '21,460 relationships', ok: true },
      { name: 'PostgreSQL',        status: 'Operational', detail: 'Replica lag 40 ms', ok: true },
      { name: 'Redis streams',     status: 'Operational', detail: '12k msg/s', ok: true },
      { name: 'Background workers',status: 'Operational', detail: '16 of 16 healthy', ok: true }
    ],
    errors: [
      { t: '09:33:52', broker: 'Angel One', code: 'AB1010', msg: 'Margin shortfall on NFO leg', count: 84 },
      { t: '09:31:04', broker: 'Angel One', code: 'AG8001', msg: 'Rate limit — backing off 2 s',  count: 42 },
      { t: '09:26:18', broker: 'Zerodha',   code: 'NRML',   msg: 'Session expired, re-auth queued',count: 11 },
      { t: '09:14:40', broker: 'Fyers',     code: 'TOTP',   msg: 'TOTP drift beyond window',      count: 3 }
    ]
  };

  /* ======================= Audit ======================= */
  const audit = [
    { t: '04 Sep 09:34:02', actor: 'system',       act: 'Reconciliation completed', scope: 'broker:angel', ip: '—',            hash: 'a91f…c204' },
    { t: '04 Sep 09:26:18', actor: 'system',       act: 'Copy paused — risk rule',  scope: 'trader:T108',  ip: '—',            hash: '7d3b…9e81' },
    { t: '04 Sep 09:12:44', actor: 'arjun.patel',  act: 'Copy ratio changed 20%→25%',scope: 'trader:T101', ip: '103.21.•.•',  hash: 'f204…1ab7' },
    { t: '04 Sep 09:08:10', actor: 'arjun.patel',  act: 'Login (2FA · TOTP)',       scope: 'session',      ip: '103.21.•.•',  hash: '2c88…40de' },
    { t: '03 Sep 18:40:26', actor: 'arjun.patel',  act: 'Withdrawal requested',     scope: 'wallet',       ip: '103.21.•.•',  hash: 'be15…77a3' },
    { t: '03 Sep 15:32:08', actor: 'admin:ops2',   act: 'Trader verified',          scope: 'trader:T106',  ip: '10.4.•.•',    hash: '5a70…c918' },
    { t: '03 Sep 10:04:52', actor: 'arjun.patel',  act: 'Max daily loss 2%→3%',     scope: 'risk-rules',   ip: '103.21.•.•',  hash: 'd6e2…3b40' }
  ];

  const sessions = [
    { device: 'Windows · Chrome 141',  loc: 'Indore, IN', ip: '103.21.•.•', last: 'Active now', current: true },
    { device: 'Android · TradeCopy app',loc: 'Indore, IN',ip: '49.36.•.•',  last: '2 hours ago', current: false },
    { device: 'macOS · Safari 18',     loc: 'Pune, IN',   ip: '106.51.•.•', last: '3 days ago',  current: false }
  ];

  /* ======================= Watchlist ======================= */
  const watchlist = [
    { sym: 'RELIANCE', ltp: 1428.60, ch: 28.60, cp: 2.04 },
    { sym: 'TCS',      ltp: 3902.10, ch: 51.85, cp: 1.35 },
    { sym: 'HDFCBANK', ltp: 1662.40, ch: -13.40, cp: -0.80 },
    { sym: 'INFY',     ltp: 1878.20, ch: -14.35, cp: -0.76 },
    { sym: 'ITC',      ltp: 486.75,  ch: 6.20,  cp: 1.29 },
    { sym: 'SBIN',     ltp: 864.10,  ch: 11.40, cp: 1.34 }
  ];

  /* WhatsApp click-to-chat — builds a real wa.me deep link */
  const waLink = (phone, text) =>
    'https://wa.me/' + String(phone).replace(/\D/g, '') + '?text=' + encodeURIComponent(text);
  const tgLink = text => 'https://t.me/share/url?url=' + encodeURIComponent('https://tradecopy.app') +
    '&text=' + encodeURIComponent(text);

  /* Ready-made message templates the user can fire from the UI */
  const waTemplates = [
    { key: 'trade',   label: 'Latest copy trade',
      body: '✅ Copy trade executed\nRELIANCE · BUY 20 @ ₹1,400.35\nFrom: Raghav Sharma\nOrder 2609040009812 · filled in 412 ms\nPortfolio P&L: +₹1,28,320.50 (+14.66%)' },
    { key: 'summary', label: 'Portfolio summary',
      body: '📊 TradeCopy portfolio\nTotal capital ₹12,45,320.50\nToday +₹12,320.50 (+1.25%)\nOverall +₹1,28,320.50 (+14.66%)\n4 traders copied · 7 open positions' },
    { key: 'risk',    label: 'Risk alert',
      body: '⚠️ Risk limit reached\nDelta Neutral drawdown 5.4% (limit 5%)\nCopying auto-paused.\nOpen TradeCopy to review or resume.' },
    { key: 'invite',  label: 'Invite a friend',
      body: 'I am using TradeCopy to copy verified traders automatically. Join with my link and we both earn rewards: https://tradecopy.app/invite/TC100482' }
  ];

  return {
    me, portfolio, headlineStats, allocation, market, traders, traderById,
    copies, liveCopy, STATUSES, positions, holdings, orders, trades, copyHistory,
    risk, brokers, foxTrader, webhook, reconciliation, channels, alertMatrix,
    notifications, messagePreviews, waLink, tgLink, waTemplates,
    wallet, transactions, dailyPnl, monthlyPnl, attribution, symbolPnl, costs,
    boards, myStrategy, admin, audit, sessions, watchlist,
    fmt: { inr, inr0, pct, sgn, compact }
  };
})();
