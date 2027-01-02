// THE MODE BUTTON
// Option 2 "Soft Raise" of design-docs/heating_buttons_options.html. The household chose it on
// 18 December 2026. It replaces the lit edge that the mode buttons had for one build.
//
// One choice from a few: the heating sheet's Mode and Hot water, and the purifier's Mode. The selected
// button looks slightly raised, and nothing else does, so the depth says which mode is on (Law 02.2).
//   the fill   is lighter at the top than at the foot. The other buttons are flat.
//   the edge   is 1px of light along the top, strongest near the right corner, and gone at the foot.
//   no shadow  a control in a panel never has one, and on this ground it measures 1.06:1.
//   a finger   on a button dims its top light and turns the fill over, so that the button sinks.
//
// The strengths: on = the selected fill [top, foot], edge = its light [at the corner, at 52%, at the foot],
// down = the selected fill under a finger.
const LAMP_MODE = {
  white:  { on: [0.17, 0.13], edge: [0.28, 0.16, 0.02], down: [0.115, 0.13] },
  accent: { on: [0.25, 0.19], edge: [0.45, 0.24, 0.04], down: [0.17, 0.19] },
  // The buttons that are not selected, in white: the fill, the fill under a finger, the light.
  off:    { fill: 0.04, down: 0.075, edge: [0.10, 0.07, 0.025] },
  pressed: [0.10, 0.06, 0.02],   // the light of any button under a finger
  hold: 140                      // ms. A quick tap ends before the eye sees it, so the pressed look stays.
};

// The CSS of one class of mode button. rgb is the selected button's colour, "r,g,b" or a var() that holds
// it; a is LAMP_MODE.white or LAMP_MODE.accent.
function lampModeCss(sel, rgb, a) {
  const on = sel + '[aria-pressed=true]', w = '255,255,255', off = LAMP_MODE.off;
  const fill = function (f) { return 'linear-gradient(180deg,rgba(' + rgb + ',' + f[0] + '),rgba(' + rgb + ',' + f[1] + '))'; };
  const light = function (c, e) {
    return 'radial-gradient(170% 85% at 88% 0,rgba(' + c + ',' + e[0] + '),rgba(' + c + ',' + e[1] + ') 52%,rgba(' + c + ',' + e[2] + '))';
  };
  return sel + '{position:relative;box-sizing:border-box;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;' +
      'font-size:var(--lamplight-t-body);font-weight:500;color:var(--lamplight-ink-soft);background:rgba(' + w + ',' + off.fill + ');' +
      'border:0;padding:1px;cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent}' +
    // The light is a ring 1px wide: the content box is cut out of the whole box (17-edge.js).
    sel + '::after{content:"";position:absolute;left:0;top:0;right:0;bottom:0;box-sizing:border-box;padding:1px;border-radius:12px;pointer-events:none;' +
      'background:' + light(w, off.edge) + ';' +
      '-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;' +
      'mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude}' +
    on + '{color:#fff;background:' + fill(a.on) + '}' +
    on + '::after{background:' + light(rgb, a.edge) + '}' +
    sel + '[data-down]{background:rgba(' + w + ',' + off.down + ')}' +
    sel + '[data-down]::after{background:' + light(w, LAMP_MODE.pressed) + '}' +
    on + '[data-down]{background:' + fill(a.down) + '}' +
    on + '[data-down]::after{background:' + light(rgb, LAMP_MODE.pressed) + '}' +
    sel + '[aria-disabled=true]{opacity:.4;cursor:default}' +
    sel + ':focus-visible{outline:2px solid rgba(255,255,255,.4);outline-offset:2px}';
}

// The pressed look. host holds the buttons, which can be drawn again at any time. A scroll that starts on a
// button sends pointercancel, and the look ends.
function lampModePress(host, sel) {
  host.addEventListener('pointerdown', function (ev) {
    const b = ev.target.closest && ev.target.closest(sel);
    if (!b || b.getAttribute('aria-disabled') === 'true') return;
    const t = performance.now(), ends = ['pointerup', 'pointercancel'];
    b.setAttribute('data-down', '');
    const end = function () {
      ends.forEach(function (n) { window.removeEventListener(n, end); });
      setTimeout(function () { b.removeAttribute('data-down'); }, Math.max(0, LAMP_MODE.hold - (performance.now() - t)));
    };
    ends.forEach(function (n) { window.addEventListener(n, end); });
  });
}

// ---- L4 · Two Rows, Then More (A4 revision 12, 19 December 2026) ----
// The words decide the rows, not a count of columns, because the words are longer in other languages.
// A button is its word plus 12px on each side, and never under 44px. One row if everything fits, else
// two, as even as they can be, in order. The buttons of a row are equal when its widest word allows.
// More than two rows: "More" takes the last place of the second row and hides at least two modes.
// The selected mode is always in view. The card measures the words on the device.
const LAMP_MODE_FLOW = { pad: 12, gap: 6, min: 44 };

// The CSS of a group of mode buttons (.pu-seg, or a track) and of its rows.
function lampModeFlowCss(seg, button) {
  const F = LAMP_MODE_FLOW;
  return seg + '{display:flex;flex-direction:column;gap:' + F.gap + 'px}' +
    seg + ' .md-row{display:flex;gap:' + F.gap + 'px}' +
    button + '{flex:1 1 auto;white-space:nowrap;min-width:' + F.min + 'px;padding:1px ' + F.pad + 'px}' +
    button + ' ha-icon{--mdc-icon-size:16px;width:16px;height:16px;line-height:0;margin:0 -4px 0 3px;flex:none}';
}

// Splits the buttons of widths `w` into r rows, in order. Every row fits in W. The most even counts
// win, then the longer first row. Each row is a list of indexes. null when r rows cannot hold them.
function lampModeSplit(w, W, r, gap) {
  let best = null;
  const fits = function (row) { return row.reduce(function (s, i) { return s + w[i]; }, 0) + gap * (row.length - 1) <= W + 0.5; };
  const go = function (from, rows) {
    if (rows.length === r - 1) {
      const last = [];
      for (let i = from; i < w.length; i++) last.push(i);
      if (!last.length || !fits(last)) return;
      const all = rows.concat([last]), n = all.map(function (x) { return x.length; });
      const score = (Math.max.apply(null, n) - Math.min.apply(null, n)) * 100 - n[0];
      if (!best || score < best.score) best = { score: score, rows: all };
      return;
    }
    const row = [];
    for (let i = from; i < w.length; i++) {
      row.push(i);
      if (!fits(row)) break;
      go(i + 1, rows.concat([row.slice()]));
    }
  };
  go(0, []);
  return best && best.rows;
}

// The rows of one group. In a row, -1 is More (or Less, when open).
//   w        the natural width of each button      moreW    of the More button
//   active   the selected index, or -1             open     More was pressed
// Returns { rows, hidden }. hidden is the number of modes that More holds.
function lampModePlan(w, moreW, W, active, open, gap) {
  const n = w.length, all = w.map(function (x, i) { return i; });
  const place = function (ids, max) {
    const widths = ids.map(function (i) { return i < 0 ? moreW : w[i]; });
    for (let r = 1; r <= max; r++) {
      const p = lampModeSplit(widths, W, r, gap);
      if (p) return p.map(function (row) { return row.map(function (k) { return ids[k]; }); });
    }
    return null;
  };
  const plain = place(all, 2);
  if (plain) return { rows: plain, hidden: 0 };
  // One button to a row when nothing else fits.
  const column = all.map(function (i) { return [i]; });
  if (open) return { rows: place(all.concat([-1]), n + 1) || column.concat([[-1]]), hidden: n };
  for (let v = n - 2; v >= 1; v--) {
    const ids = all.slice(0, v);
    if (active >= v) ids[v - 1] = active;
    const p = place(ids.concat([-1]), 2);
    if (p) return { rows: p, hidden: n - v };
  }
  return { rows: column, hidden: 0 };
}

// Puts the buttons of one group (`seg`) into rows. The buttons are seg's own children when this is
// first called; it keeps them, so that it can be called again when the width changes. `open` is true
// after More; `force` draws again at the same width. Nothing happens while seg has no width.
function lampModeLayout(seg, open, force) {
  if (!seg._btns) seg._btns = [].slice.call(seg.children);
  // A track (19c-settings-box.js) has its own gap, and padding of its own.
  const F = Object.assign({}, LAMP_MODE_FLOW, seg._flow), cs = getComputedStyle(seg);
  const W = seg.clientWidth && seg.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
  if (!W || (!force && seg._w === W)) return;
  seg._w = W;
  if (!seg._more) {
    const m = document.createElement('div');
    m.className = seg._btns[0].className;
    m.setAttribute('role', 'button');
    m.setAttribute('tabindex', '0');
    m.setAttribute('aria-pressed', 'false');
    m.dataset.kind = 'more';
    m.dataset.v = seg.dataset.group;
    seg._more = m;
  }
  const more = seg._more;
  more.setAttribute('aria-expanded', String(!!open));
  more.textContent = open ? 'Less' : 'More';
  const icon = document.createElement('ha-icon');
  icon.setAttribute('icon', open ? 'mdi:chevron-up' : 'mdi:chevron-down');
  more.appendChild(icon);
  // The natural widths: each button alone, as wide as its word.
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;visibility:hidden;display:flex';
  seg.textContent = '';
  seg.appendChild(probe);
  const natural = function (b) {
    b.style.flex = 'none';
    probe.appendChild(b);
    const v = Math.max(F.min, b.offsetWidth + 0.5);
    b.remove();
    b.style.flex = '';
    return v;
  };
  const w = seg._btns.map(natural), moreW = natural(more);
  probe.remove();
  const active = seg._btns.map(function (b) { return b.getAttribute('aria-pressed') === 'true'; }).indexOf(true);
  lampModePlan(w, moreW, W, active, open, F.gap).rows.forEach(function (ids) {
    const row = document.createElement('div');
    row.className = 'md-row';
    const widest = Math.max.apply(null, ids.map(function (i) { return i < 0 ? moreW : w[i]; }));
    const equal = widest <= (W - F.gap * (ids.length - 1)) / ids.length;
    ids.forEach(function (i) {
      const b = i < 0 ? more : seg._btns[i];
      b.style.flex = equal ? '1 1 0' : '1 1 auto';
      row.appendChild(b);
    });
    seg.appendChild(row);
  });
}
