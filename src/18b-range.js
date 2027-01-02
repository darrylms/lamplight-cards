// TWO TARGETS
// Phase 14 step B. The decision: design-docs/heating_range_options.html rev 5 (20 Dec 2026): the dial is
// option 1 "The Band" with 1B "From the Middle"; the two figures are 5E "White Until It Works" with 5H "On
// the Light's Line" and 5J "The Colour of the Change", in the dial, the zone rows and the room sheet.
//
// A device in a range mode (heat_cool) has a low and a high target: it heats below the low one and cools
// above the high one. The cards show the two as two figures, "Heat" and "Cool" ("Heat to" and "Cool to" on
// the dial), between one − and one +. A tap on a figure selects it: − and + change the selected figure.
// One figure is always selected: the household's last choice, else the one that works, else Heat.
//
// WHAT THE LIGHT SAYS (Law 02.2)
//   the foot line         under the figure that works now: Heat while the device heats, Cool while it
//                         cools. The state's own light, as for one target (18-stepper.js)
//   a round glow          behind the selected figure while it works, in the state's colour
//   a white light         rising under the selected figure while it does not work (5H, 18-stepper.js)
//   the colour of a change  while a figure's new value waits to be sent and until the device reports
//                         it, its white light takes its own colour: ember for Heat, blue for Cool (5J).
//                         Then it fades over 600ms back to white. A figure that works keeps its round
//                         glow. (The household, 20 Dec 2026: a round glow in a resting row floated; the
//                         change now lights the same shape, on the foot line, as the white light.)
// So white means selected, the figure's own colour means a change is on its way or the figure works,
// and the line under a figure means it works. The colours are the cards' heating_color and
// cooling_color. The state of the house never takes the colour of a change: the dial's glow from the
// middle and the foot line stay what the device reports.
//
// Needs lampClimateRangeFit (04-climate-source.js).

// The round glow: a Gaussian, sigma 15.5 x 13px in a row and 1.6 times that on the dial, measured from the
// household's reference pictures (inspiration/climate-popup/, 20 Dec 2026). Its peak alpha by colour.
const LAMP_RANGE_GLOW = { lo: 0.40, hi: 0.38 };
// The foot line and the white light lie this far under a figure's baseline. A row's light for one target
// lies 17px under (LAMP_STEP_ROW_FOOT); two figures have a label over the number, so the number sits lower.
const LAMP_RANGE_FOOT = 14;
// On the dial the lights are 64% as wide (23 Dec 2026, the household): each number is 43px off the middle, so the
// full 200px ran over the ring and into the light of the other number.
const LAMP_RANGE_DIAL_K = 0.64;
const LAMP_RANGE_FADE_MS = 600;

// The CSS of the two figures, for the element class `.lr`. The dial's figures are `.lr[data-big]`.
function lampRangeCss() {
  return '.lr{display:flex;gap:4px;align-items:center}' +
    '.lr[data-big]{gap:8px}' +
    '.lr-n{position:relative;isolation:isolate;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;' +
      'width:52px;height:44px;cursor:pointer;pointer-events:auto;-webkit-tap-highlight-color:transparent;outline:none}' +
    '.lr[data-big] .lr-n{width:78px;height:62px;gap:6px}' +
    '.lr-g{position:absolute;z-index:-1;pointer-events:none;opacity:0;transition:opacity ' + LAMP_RANGE_FADE_MS + 'ms ease}' +
    '.lr-w{font-size:var(--lamplight-t-caption);font-weight:400;line-height:11px;letter-spacing:0;color:var(--lamplight-ink-quiet);white-space:nowrap}' +
    '.lr[data-big] .lr-w{font-size:var(--lamplight-t-state);line-height:12px}' +
    '.lr-v{font-size:var(--lamplight-t-room);font-weight:300;line-height:18px;letter-spacing:0;color:var(--lamplight-ink-soft);font-variant-numeric:tabular-nums;white-space:nowrap}' +
    '.lr[data-big] .lr-v{font-size:32px;line-height:32px;letter-spacing:-.02em}' +
    '.lr-v i{font-style:normal;font-size:var(--lamplight-t-caption);vertical-align:top;color:inherit;opacity:.8;margin-left:1px}' +
    '.lr[data-big] .lr-v i{font-size:var(--lamplight-t-name)}' +
    '.lr-n[aria-pressed="true"] .lr-w{color:var(--lamplight-ink-strong)}' +
    '.lr-n[aria-pressed="true"] .lr-v{color:#fff}' +
    '.lr:not([data-big]) .lr-n[aria-pressed="true"] .lr-v{font-weight:400}' +
    '.lr-n:focus-visible .lr-w{text-decoration:underline}';
}

// A radial Gaussian that ends at 0, so that no edge shows: 3 sigma at the box's edge.
function lampRangeGauss(rgb, peak) {
  const s = [], z = Math.exp(-4.5);
  for (let i = 0; i <= 24; i++) {
    const x = i / 24 * 3, g = (Math.exp(-x * x / 2) - z) / (1 - z);
    s.push('rgba(' + rgb + ',' + (peak * g).toFixed(4) + ') ' + (i / 0.24).toFixed(1) + '%');
  }
  return 'radial-gradient(closest-side ellipse, ' + s.join(', ') + ')';
}

// Builds the two figures in `el` once. labels: ['Heat', 'Cool']; rgb: { lo, hi } the colours of the
// round glows; onPick(end) runs on a tap or a key on a figure.
function lampRangeBuild(el, big, labels, rgb, onPick) {
  if (el._lr) return el._lr;
  el.classList.add('lr');
  el.toggleAttribute('data-big', !!big);
  const K = big ? 1.6 : 1, sx = 15.5 * K, sy = 13 * K, cy = big ? 40 : 29;
  const lr = {};
  ['lo', 'hi'].forEach(function (end, i) {
    const n = document.createElement('div');
    n.className = 'lr-n';
    n.dataset.end = end;
    n.setAttribute('role', 'button');
    n.setAttribute('tabindex', '0');
    n.innerHTML = "<div class='lr-g'></div><span class='lr-w'></span><span class='lr-v'></span>";
    const g = n.firstChild;
    g.style.cssText += ';left:calc(50% - ' + 3 * sx + 'px);top:' + (cy - 3 * sy) + 'px;width:' + 6 * sx + 'px;height:' + 6 * sy + 'px';
    g.style.background = lampRangeGauss(rgb[end], LAMP_RANGE_GLOW[end]);
    n.children[1].textContent = labels[i];
    n.addEventListener('click', function (e) { e.stopPropagation(); onPick(end); });
    n.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(end); } });
    el.appendChild(n);
    lr[end] = { n: n, g: g, v: n.children[2], w: n.children[1] };
  });
  el._lr = lr;
  return lr;
}

// Paints the two figures. o: { lo, hi, sel, work, edit, fmt, name }. work is 'lo', 'hi' or null; edit
// is { lo, hi } for the figures whose change is on its way; fmt writes a number; name is the place for
// the screen reader ("Upstairs").
function lampRangePaint(el, o) {
  const lr = el._lr;
  ['lo', 'hi'].forEach(function (end) {
    const f = lr[end], on = end === o.sel;
    const html = o.fmt(end === 'lo' ? o.lo : o.hi) + '<i>°</i>';
    if (f.v.innerHTML !== html) f.v.innerHTML = html;
    f.n.setAttribute('aria-pressed', String(on));
    f.n.setAttribute('aria-label', (o.name ? o.name + ', ' : '') + f.w.textContent + ' ' + f.v.textContent);
    // The round glow: the selected figure while it works. A change to a figure that works keeps it; a
    // change to one that does not work takes the white light's shape (lampRangeChange).
    const round = on && end === o.work;
    f.g.style.opacity = round ? '1' : '0';
  });
}

// The figure that takes the white light: the selected one, while it neither works nor changes. null
// when there is none.
function lampRangeWhite(el, o) {
  return o.sel === o.work || (o.edit && o.edit[o.sel]) ? null : el._lr[o.sel].v;
}

// The figure whose change is on its way while it does not work, and the colour of its target:
// { fig, tint } or null. It takes the place of the white light (lampStepChange, 18-stepper.js).
function lampRangeChange(el, o) {
  if (o.sel === o.work || !(o.edit && o.edit[o.sel])) return null;
  return { fig: el._lr[o.sel].v, tint: o.sel === 'lo' ? 'heat' : 'cool' };
}

// The figure that works for a state: Heat while it heats, Cool while it cools.
function lampRangeWork(state) {
  return state === 'heating' || state === 'heat' ? 'lo' : state === 'cooling' || state === 'cool' ? 'hi' : null;
}

// One pair of targets that the household changes: which figure is selected, and the values that wait.
// o: { delay, dev(), send(lo, hi), paint() }. dev() gives the device record now (kind 'range', low,
// high, step, min, max, gap); send() sends the call; paint() draws again.
class LampRangeCtl {
  constructor(o) { this.o = o; this.sel = null; this.p = null; this.t = null; }

  // The figure that − and + change.
  end(work) { return this.sel || work || 'lo'; }

  // [low, high] as the card shows them: the values that wait, else the device's.
  shown(d) { return this.p ? [this.p.lo, this.p.hi] : [d.low, d.high]; }

  // The figures whose change is on its way (5J).
  edits() { return this.p ? this.p.ends : null; }

  pick(end) {
    if (this.sel === end) return;
    this.sel = end;
    this.o.paint();
  }

  nudge(d, work, n) {
    const end = this.end(work), s = this.shown(d);
    this.want(d, end, s[end === 'lo' ? 0 : 1] + n * d.step);
  }

  // A new value for one end: show it at once, send it when the changes stop. At the gap the end stops.
  want(d, end, v) {
    const s = this.shown(d), r = lampClimateRangeFit(d, s[0], s[1], end, v);
    const was = this.sel;
    this.sel = end;
    if (r[0] === s[0] && r[1] === s[1]) { if (was !== end) this.o.paint(); return; }
    const ends = Object.assign({}, this.p ? this.p.ends : {});
    ends[end] = true;
    this.p = { lo: r[0], hi: r[1], sent: false, ends: ends };
    clearTimeout(this.t);
    const self = this;
    this.t = setTimeout(function () { self.t = null; self.send(); }, this.o.delay);
    this.o.paint();
  }

  send() {
    const p = this.p, d = this.o.dev(), self = this;
    if (!p || p.sent || !d) return;
    p.sent = true;
    if (p.lo === d.low && p.hi === d.high) { this.p = null; this.o.paint(); return; }
    this.o.send(p.lo, p.hi);
    // If the device does not report the new targets in 5 s, the card goes back to what it reports.
    setTimeout(function () { if (self.p === p) { self.p = null; self.o.paint(); } }, 5000);
  }

  // On each new state: true when the device now reports the targets that were sent.
  sync(d) {
    const p = this.p;
    if (p && p.sent && d && d.low === p.lo && d.high === p.hi) { this.p = null; return true; }
    return false;
  }

  // A change that waits is sent now: closing the sheet must not lose it.
  flush() {
    if (this.t) { clearTimeout(this.t); this.t = null; this.send(); }
  }
}
