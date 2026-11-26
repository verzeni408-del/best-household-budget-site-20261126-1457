/* Hearth & Ledger - charts drawn as inline SVG from code.
   No chart library, no images, no network: every arc and bar is
   computed here and returned as an SVG string. */

export function donutChart(slices, size) {
  const w = size || 220;
  const cx = w / 2;
  const cy = w / 2;
  const rOuter = w / 2 - 6;
  const rInner = rOuter * 0.62;
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  if (total <= 0) {
    return '<svg viewBox="0 0 ' + w + ' ' + w + '" class="chart-svg" role="img" aria-label="No spending planned yet"><circle cx="' + cx + '" cy="' + cy + '" r="' + rOuter + '" fill="#e9e2d4"></circle></svg>';
  }
  let angle = -Math.PI / 2;
  let parts = '';
  for (const s of slices) {
    const frac = s.value / total;
    const a0 = angle;
    const a1 = angle + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + rOuter * Math.cos(a0);
    const y0 = cy + rOuter * Math.sin(a0);
    const x1 = cx + rOuter * Math.cos(a1);
    const y1 = cy + rOuter * Math.sin(a1);
    const x2 = cx + rInner * Math.cos(a1);
    const y2 = cy + rInner * Math.sin(a1);
    const x3 = cx + rInner * Math.cos(a0);
    const y3 = cy + rInner * Math.sin(a0);
    parts += '<path d="M ' + x0.toFixed(1) + ' ' + y0.toFixed(1) +
      ' A ' + rOuter + ' ' + rOuter + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
      ' L ' + x2.toFixed(1) + ' ' + y2.toFixed(1) +
      ' A ' + rInner + ' ' + rInner + ' 0 ' + large + ' 0 ' + x3.toFixed(1) + ' ' + y3.toFixed(1) +
      ' Z" fill="' + s.color + '"><title>' + s.label + ': $' + s.value.toLocaleString('en-US') + '</title></path>';
    angle = a1;
  }
  const centerLabel = '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" class="donut-center-num">$' + total.toLocaleString('en-US') + '</text>' +
    '<text x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" class="donut-center-cap">planned spending</text>';
  return '<svg viewBox="0 0 ' + w + ' ' + w + '" class="chart-svg" role="img" aria-label="Donut chart of planned spending by category">' + parts + centerLabel + '</svg>';
}

export function barChart(bars, opts) {
  const o = opts || {};
  const w = o.width || 560;
  const h = o.height || 220;
  const padL = 46;
  const padB = 28;
  const padT = 12;
  const max = Math.max.apply(null, bars.map((b) => b.value).concat([o.lineValue || 0]));
  const top = Math.ceil(max / 1000) * 1000;
  const plotW = w - padL - 12;
  const plotH = h - padT - padB;
  const slot = plotW / bars.length;
  const bw = Math.min(44, slot * 0.6);
  let svg = '<svg viewBox="0 0 ' + w + ' ' + h + '" class="chart-svg" role="img" aria-label="Bar chart of monthly spending">';
  const gridVals = [0, top / 2, top];
  for (const gv of gridVals) {
    const y = padT + plotH - (gv / top) * plotH;
    svg += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (w - 12) + '" y2="' + y.toFixed(1) + '" class="grid-line"></line>';
    svg += '<text x="' + (padL - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" class="axis-label">$' + gv.toLocaleString('en-US') + '</text>';
  }
  if (o.lineValue) {
    const y = padT + plotH - (o.lineValue / top) * plotH;
    svg += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (w - 12) + '" y2="' + y.toFixed(1) + '" class="income-line"></line>';
    svg += '<text x="' + (w - 14) + '" y="' + (y - 5).toFixed(1) + '" text-anchor="end" class="income-label">Income $' + o.lineValue.toLocaleString('en-US') + '</text>';
  }
  bars.forEach((b, i) => {
    const bh = (b.value / top) * plotH;
    const x = padL + i * slot + (slot - bw) / 2;
    const y = padT + plotH - bh;
    const fill = b.current ? '#e8a33d' : '#1d4a38';
    svg += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw + '" height="' + bh.toFixed(1) + '" rx="4" fill="' + fill + '"><title>' + b.label + ': $' + b.value.toLocaleString('en-US') + '</title></rect>';
    svg += '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 5).toFixed(1) + '" text-anchor="middle" class="bar-value">$' + b.value.toLocaleString('en-US') + '</text>';
    svg += '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" class="axis-label">' + b.label + (b.note ? ' (' + b.note + ')' : '') + '</text>';
  });
  svg += '</svg>';
  return svg;
}

/* A slim horizontal progress bar, used for savings goals and for
   each budget line's spent-versus-planned share. */
export function progressBar(percent, color) {
  const p = Math.max(0, Math.min(100, Math.round(percent)));
  const c = color || '#1d4a38';
  return '<div class="progress-track" role="progressbar" aria-valuenow="' + p + '" aria-valuemin="0" aria-valuemax="100">' +
    '<div class="progress-fill" style="width:' + p + '%;background:' + c + '"></div></div>';
}
