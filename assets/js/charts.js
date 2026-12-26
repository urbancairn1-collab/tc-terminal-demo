/* ===========================================================================
   TradeCopy — dependency-free SVG chart kit.
   Every chart is plain markup: no canvas, no CDN, no runtime library.
   Colour comes from the CSS token layer so light/dark swap for free.
   =========================================================================== */

const CHART = (() => {

  const uid = (() => { let n = 0; return p => `${p}-${++n}`; })();

  /* ---------------- area / line ---------------- */
  function area(series, opt = {}) {
    const {
      w = 720, h = 240, pad = 6,
      stroke = 'var(--brand)', fill = 'var(--brand)',
      grid = true, gridLines = 4, labels = null, yFmt = v => v,
      last = true
    } = opt;
    if (!series || series.length < 2) return '';

    const min = Math.min(...series), max = Math.max(...series);
    const span = (max - min) || 1;
    const padT = 14, padB = labels ? 22 : 8;
    const iw = w - pad * 2, ih = h - padT - padB;

    const X = i => pad + (i / (series.length - 1)) * iw;
    const Y = v => padT + ih - ((v - min) / span) * ih;

    // Catmull-Rom → cubic bezier for a smooth but honest line
    let d = `M ${X(0).toFixed(2)} ${Y(series[0]).toFixed(2)}`;
    for (let i = 0; i < series.length - 1; i++) {
      const p0 = series[Math.max(0, i - 1)], p1 = series[i];
      const p2 = series[i + 1], p3 = series[Math.min(series.length - 1, i + 2)];
      const c1x = X(i) + (X(i + 1) - X(i)) / 3, c1y = Y(p1) + (p2 - p0) / 6 / span * -ih;
      const c2x = X(i + 1) - (X(i + 1) - X(i)) / 3, c2y = Y(p2) - (p3 - p1) / 6 / span * -ih;
      d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${X(i + 1).toFixed(2)} ${Y(p2).toFixed(2)}`;
    }
    const areaD = `${d} L ${X(series.length - 1).toFixed(2)} ${(padT + ih).toFixed(2)} L ${X(0).toFixed(2)} ${(padT + ih).toFixed(2)} Z`;

    const gid = uid('g');
    let g = '';
    if (grid) {
      for (let i = 0; i <= gridLines; i++) {
        const y = padT + (ih / gridLines) * i;
        const v = max - (span / gridLines) * i;
        g += `<line x1="${pad}" y1="${y.toFixed(1)}" x2="${w - pad}" y2="${y.toFixed(1)}" stroke="var(--line)" stroke-width="1" stroke-dasharray="3 5"/>`;
        g += `<text x="${pad + 2}" y="${(y - 4).toFixed(1)}" font-size="9.5" fill="var(--dim)" font-family="var(--f-num)">${yFmt(v)}</text>`;
      }
    }

    let lx = '';
    if (labels) {
      const step = Math.max(1, Math.floor(series.length / labels.length));
      labels.forEach((L, i) => {
        const x = X(Math.min(series.length - 1, i * step));
        lx += `<text x="${x.toFixed(1)}" y="${h - 5}" font-size="9.5" fill="var(--dim)" text-anchor="middle">${L}</text>`;
      });
    }

    const lastX = X(series.length - 1), lastY = Y(series[series.length - 1]);
    const dot = last
      ? `<circle cx="${lastX.toFixed(1)}" cy="${lastY.toFixed(1)}" r="9" fill="${stroke}" opacity=".18"/>
         <circle cx="${lastX.toFixed(1)}" cy="${lastY.toFixed(1)}" r="4" fill="${stroke}" stroke="var(--panel)" stroke-width="2"/>` : '';

    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="width:100%;height:100%;display:block" role="img" aria-label="Performance chart">
      <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${fill}" stop-opacity=".34"/>
        <stop offset="100%" stop-color="${fill}" stop-opacity="0"/>
      </linearGradient></defs>
      ${g}
      <path d="${areaD}" fill="url(#${gid})"/>
      <path d="${d}" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      ${dot}${lx}
    </svg>`;
  }

  /* ---------------- sparkline ---------------- */
  function spark(series, colour = 'var(--up)', w = 300, h = 42) {
    if (!series || series.length < 2) return '';
    const min = Math.min(...series), max = Math.max(...series), span = (max - min) || 1;
    const X = i => (i / (series.length - 1)) * w;
    const Y = v => h - 3 - ((v - min) / span) * (h - 8);
    const pts = series.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
    const gid = uid('s');
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="width:100%;height:100%;display:block" aria-hidden="true">
      <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${colour}" stop-opacity=".28"/><stop offset="100%" stop-color="${colour}" stop-opacity="0"/>
      </linearGradient></defs>
      <polygon points="0,${h} ${pts} ${w},${h}" fill="url(#${gid})"/>
      <polyline points="${pts}" fill="none" stroke="${colour}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }

  /* ---------------- donut ---------------- */
  function donut(slices, opt = {}) {
    const { size = 200, thick = 26, centreTop = '', centreBig = '' } = opt;
    const r = (size - thick) / 2, cx = size / 2, cy = size / 2, C = 2 * Math.PI * r;
    const total = slices.reduce((s, x) => s + x.pct, 0) || 1;
    let off = 0, arcs = '';
    slices.forEach(s => {
      const len = (s.pct / total) * C;
      arcs += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.colour}" stroke-width="${thick}"
        stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}"
        transform="rotate(-90 ${cx} ${cy})" stroke-linecap="butt"><title>${s.label}: ${s.pct}%</title></circle>`;
      off += len;
    });
    return `<svg viewBox="0 0 ${size} ${size}" style="width:100%;height:100%;display:block" role="img" aria-label="Allocation breakdown">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--panel-3)" stroke-width="${thick}"/>
      ${arcs}
      <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="11" fill="var(--muted)">${centreTop}</text>
      <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="16" font-weight="700" fill="var(--ink)" font-family="var(--f-num)">${centreBig}</text>
    </svg>`;
  }

  /* ---------------- vertical bars (signed) ---------------- */
  function bars(values, opt = {}) {
    const { w = 720, h = 180, labels = null, gap = 0.34, fmt = v => v } = opt;
    if (!values.length) return '';
    const max = Math.max(...values.map(Math.abs)) || 1;
    const padB = labels ? 20 : 6, ih = h - padB - 8;
    const zero = 8 + ih / 2;
    const bw = (w / values.length) * (1 - gap);
    const step = w / values.length;
    let out = `<line x1="0" y1="${zero}" x2="${w}" y2="${zero}" stroke="var(--line)" stroke-width="1"/>`;
    values.forEach((v, i) => {
      const bh = Math.max(2, (Math.abs(v) / max) * (ih / 2));
      const x = i * step + (step - bw) / 2;
      const y = v >= 0 ? zero - bh : zero;
      const c = v >= 0 ? 'var(--up)' : 'var(--down)';
      out += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${c}" opacity=".85"><title>${fmt(v)}</title></rect>`;
      if (labels && labels[i]) out += `<text x="${(x + bw / 2).toFixed(1)}" y="${h - 5}" font-size="9" fill="var(--dim)" text-anchor="middle">${labels[i]}</text>`;
    });
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="width:100%;height:100%;display:block" role="img" aria-label="Profit and loss bars">${out}</svg>`;
  }

  /* ---------------- horizontal bars ---------------- */
  function hbars(rows, opt = {}) {
    const { fmt = v => v } = opt;
    const max = Math.max(...rows.map(r => Math.abs(r.v))) || 1;
    return rows.map(r => {
      const pctW = (Math.abs(r.v) / max) * 100;
      const cls = r.v >= 0 ? 'up' : 'down';
      const bg = r.v >= 0 ? 'var(--up)' : 'var(--down)';
      return `<div style="display:flex;align-items:center;gap:12px;padding:9px 0">
        <div style="width:132px;flex:0 0 auto;font-size:12.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${r.k}</div>
        <div style="flex:1;height:9px;border-radius:999px;background:var(--panel-3);overflow:hidden">
          <div style="height:100%;width:${pctW.toFixed(1)}%;background:${bg};border-radius:999px;opacity:.85"></div>
        </div>
        <div class="num ${cls}" style="width:96px;flex:0 0 auto;text-align:right;font-size:12.5px;font-weight:700">${fmt(r.v)}</div>
      </div>`;
    }).join('');
  }

  /* ---------------- drawdown (always ≤ 0) ---------------- */
  function drawdown(series, opt = {}) {
    const { w = 720, h = 150 } = opt;
    if (!series.length) return '';
    const min = Math.min(...series, -0.5), padT = 10, ih = h - padT - 18;
    const X = i => (i / (series.length - 1)) * w;
    const Y = v => padT + (v / min) * ih;
    const pts = series.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
    const gid = uid('dd');
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="width:100%;height:100%;display:block" role="img" aria-label="Drawdown chart">
      <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="var(--down)" stop-opacity=".06"/><stop offset="100%" stop-color="var(--down)" stop-opacity=".3"/>
      </linearGradient></defs>
      <line x1="0" y1="${padT}" x2="${w}" y2="${padT}" stroke="var(--line)" stroke-width="1"/>
      <polygon points="0,${padT} ${pts} ${w},${padT}" fill="url(#${gid})"/>
      <polyline points="${pts}" fill="none" stroke="var(--down)" stroke-width="1.8" stroke-linejoin="round"/>
      <text x="4" y="${h - 4}" font-size="9.5" fill="var(--dim)" font-family="var(--f-num)">${min.toFixed(1)}%</text>
    </svg>`;
  }

  /* ---------------- radial gauge ---------------- */
  function gauge(value, opt = {}) {
    const { size = 150, max = 100, label = '', colour = 'var(--brand)' } = opt;
    const r = size / 2 - 14, cx = size / 2, cy = size / 2;
    const C = Math.PI * r; // half circle
    const len = Math.min(value / max, 1) * C;
    return `<svg viewBox="0 0 ${size} ${size * 0.68}" style="width:100%;height:100%;display:block" role="img" aria-label="${label} ${value}">
      <path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="var(--panel-3)" stroke-width="11" stroke-linecap="round"/>
      <path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="${colour}" stroke-width="11" stroke-linecap="round"
            stroke-dasharray="${len.toFixed(1)} ${C.toFixed(1)}"/>
      <text x="${cx}" y="${cy - 8}" text-anchor="middle" font-size="24" font-weight="800" fill="var(--ink)" font-family="var(--f-num)">${value}</text>
      <text x="${cx}" y="${cy + 8}" text-anchor="middle" font-size="10" fill="var(--muted)">${label}</text>
    </svg>`;
  }

  /* ---------------- correlation heatmap ---------------- */
  function heat(matrix) {
    const head = matrix[0], rows = matrix.slice(1);
    const cell = v => {
      if (typeof v !== 'number') return `<td style="font-size:11.5px;font-weight:700;color:var(--muted);padding:9px 10px">${v}</td>`;
      const a = 0.10 + v * 0.55;
      const c = v >= 0.55 ? 'var(--down)' : v >= 0.35 ? 'var(--warn)' : 'var(--up)';
      return `<td style="padding:6px"><div style="border-radius:7px;padding:9px 0;text-align:center;font-size:12px;font-weight:700;
        background:color-mix(in srgb, ${c} ${(a * 100).toFixed(0)}%, transparent);color:var(--ink)" class="num">${v.toFixed(2)}</div></td>`;
    };
    return `<table style="width:100%;border-collapse:collapse">
      <tr>${head.map(h => `<th style="font-size:10.5px;font-weight:700;color:var(--dim);text-transform:uppercase;letter-spacing:.05em;padding:6px 8px;text-align:center">${h}</th>`).join('')}</tr>
      ${rows.map(r => `<tr>${r.map(cell).join('')}</tr>`).join('')}
    </table>`;
  }

  /* ---------------- calendar heat (daily P&L) ---------------- */
  function calendar(values, opt = {}) {
    const { cols = 10 } = opt;
    const max = Math.max(...values.map(Math.abs)) || 1;
    return `<div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:5px">` +
      values.map((v, i) => {
        const a = 0.16 + (Math.abs(v) / max) * 0.72;
        const c = v >= 0 ? 'var(--up)' : 'var(--down)';
        return `<div title="Day ${i + 1}: ${v >= 0 ? '+' : ''}₹${Math.abs(v).toLocaleString('en-IN')}"
          style="aspect-ratio:1;border-radius:6px;background:color-mix(in srgb, ${c} ${(a * 100).toFixed(0)}%, transparent);
          border:1px solid var(--line);display:grid;place-items:center;font-size:9.5px;font-weight:700;color:var(--ink);opacity:.95"
          class="num">${i + 1}</div>`;
      }).join('') + '</div>';
  }

  return { area, spark, donut, bars, hbars, drawdown, gauge, heat, calendar };
})();
