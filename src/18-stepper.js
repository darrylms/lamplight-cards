// THE ONE STEPPER
// Phase 14 step A4. The decision: design-docs/heating_a4_design.html (6 and 18 Dec 2026), from
// "One Stepper" (Option 2 One Line, Option 4 core, F2 Common Baseline, M2 Lit Edge) and
// "A Light for the Heat" (M2j zone rows, E2 colours, a 600ms fade).
//
// A target is set the same way in every place: the room sheet, the zone rows of #heating and the
// dial. This file holds what they share. It draws no element of its own.
//   rings        a 32px ring, 1px white 22%, no fill, a 20px glyph. Each tap target stays 44px
//   figure F2    white toned 18% toward the state colour (lampStepTone)
//   foot line    a line 12px under the figure's baseline, with light that rises from it. It shows
//                only while a device heats or cools. In a zone row it is 17px under the baseline
//   press        lampPress: a tap acts when the finger lifts, a hold repeats, and a scroll does nothing
//   zone row     a hairline at the top (white 4% to 14%, toward the right). An active row has on it
//                one smooth rise of light over the stepper, a wash from the top right and the foot line. While its settings are
//                open, the light along the top is on the edge of their surface instead (19c-settings-box.js, THE LIT RIM)
// The state colours are E2: warm 235,126,102 to 204,84,73; cold 102,163,247 to 64,127,219. The light
// fades in and out over 600ms.
//
// THE FOOT LINE IS A LITTLE SOFT (18 Dec 2026, "a tiny bit too sharp, too sci-fi"): a Gaussian of
// sigma 0.45px, 88% at its centre (it was a hard 1px line at 98%); the bright part of the glow where it
// meets the line is 34% (it was 56%); the centre is 75% state colour (it was 60%). Its place, its width
// and the wide glow are unchanged. A feathered line under an unreduced glow reads as a thick band.
//
// THE TOP LINE (18 Dec 2026): no groove (the 1px black lines above and below made it too prominent).
// One smooth rise in luminance, s = .05 + .95 (x / (W - 30))^1.9, peak 97% of the state colour's
// luminance, a 40px fade in and a 30px fade out. The opacity is worked out from the tint's own
// luminance, so that the change of colour does not show as a dip.
// Since 30 December 2026 the rise starts 150px left of the figure and is there in full 30px left of it (LAMP_STEP_TOP_AT; the
// household's choice, version 4 of design-docs/house_devices/top_line/v4.html). It was a part of the row's width, so on a wide screen its
// grey part went far to the left. The brightness over the stepper is the same. The hairline of a row at rest lies under the light and
// goes on to the left.
//
// ON A PANEL (30 Dec 2026, "Two Lights, One Corner" option 6, design-docs/controls_on_the_wash_options.html). The light of a row was
// made for the flat charcoal of a pop-up. A panel has a light of its own in the same corner, and the two clashed. A row on a panel
// (`flat`) has only the foot line. Its divider is even, from the name to the last ring, and it is there in each state.
//
// THE LIGHT UNDER THE TOP LINE (26 Dec 2026, "a very slight hairline shadow under it" on the phone). No
// pixel was dark there. The line stopped at a hard edge on the flat wash (138 to 36 at density 3), and the eye
// sees a dark band about 1px wide beside such an edge (a Mach band). Now the line's own light falls into the
// wash: 30% at the edge, down to 1/e in 2.5px, gone at 10px. In a model of the eye the band is then gone; at
// 20%, or with a fall of 1.5px, a part of it stays. The foot line has a soft edge already.
// The line itself is 20% nearer to white than its light, so that it keeps its contrast with the lighter
// ground under it (138 to 155 above the figure for cooling, 129 to 147 for heating).

const LAMP_STEP_WARM = { p: [235, 126, 102], q: [204, 84, 73] };
const LAMP_STEP_COLD = { p: [102, 163, 247], q: [64, 127, 219] };
const LAMP_STEP_FADE_MS = 600;
// How far the foot line lies under the figure's baseline. A zone row has a lit line at its top, 12.5px
// above the rings. At 12px the foot line was only 2.6px below them, and the stepper looked low in its
// light (20 Dec 2026). 17px puts it 7.6px below the rings and 5px above the next row's line. At 19px
// the two lines look like one double line.
const LAMP_STEP_FOOT = 12;
const LAMP_STEP_ROW_FOOT = 17;
// The wash of a zone row keeps the width it has on a phone, where a row is 335px wide. It was a part of the
// row's width, so on a desktop (500px) it went far to the left of the stepper (26 Dec 2026). A narrower row
// uses its own width.
const LAMP_STEP_WASH_W = 335;
// The light under a zone row's top line: its strength at the edge, its fall and its height in px.
const LAMP_STEP_FALL = { a: 0.30, d: 2.5, h: 10 };
const LAMP_STEP_TOP_LIFT = 0.2;   // how far the top line's colour goes toward white
const LAMP_STEP_TOP_AT = [150, 30];   // the light starts, and is there in full, this many px left of the figure's centre

function lampStepSs(a, b, x) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
function lampStepLum(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }

// The colours of a tint: 'heat' or 'cool'. null for anything else.
function lampStepColours(tint) {
  return tint === 'heat' ? LAMP_STEP_WARM : tint === 'cool' ? LAMP_STEP_COLD : null;
}

// White toned toward the colour p by k, as a CSS colour (figure F2 is k = .18).
function lampStepTone(p, k) {
  const w = p.map(function (c) { return Math.round(255 * (1 - k) + c * k); });
  return 'rgb(' + w.join(',') + ')';
}

// The CSS of the rings, for the buttons that match `sel`. The button keeps its 44px tap target and
// draws the 32px ring inside it. `ring` is the pressed ring's background.
function lampStepRingCss(sel) {
  return sel + '{position:relative;border:1px solid transparent !important;background:none !important;color:rgba(255,255,255,.85);font-size:20px !important}' +
    sel + '::before{content:"";position:absolute;left:50%;top:50%;width:32px;height:32px;margin:-16px 0 0 -16px;border-radius:50%;' +
      'box-sizing:border-box;border:1px solid rgba(255,255,255,.22);pointer-events:none}' +
    sel + ':active::before{background:rgba(255,255,255,.12)}';
}

// THE PRESS ON − AND + (29 December 2026, "Safe touch", design-docs/climate_on_dashboard_options.html). One function for each stepper.
// `step` runs once for a tap, when the finger lifts. While the button is held, it runs after LAMP_PRESS_HOLD_MS and
// then every LAMP_PRESS_REPEAT_MS. It ran when the finger landed, so a scroll that started on + changed the target.
// The tap is the browser's own click: a scroll makes no click, and the keys and a screen reader do make one.
const LAMP_PRESS_HOLD_MS = 450;
const LAMP_PRESS_REPEAT_MS = 140;
// A finger that moves this far starts a scroll or pulls the pop-up down. No hold then. The pop-up's pull stops the browser's
// scroll, so no pointercancel comes from it.
const LAMP_PRESS_SLOP = 10;

function lampPress(b, step) {
  let timer = null, held = false, x = 0, y = 0;
  const stop = function () { clearTimeout(timer); timer = null; };
  const rep = function () {
    // The end of the range can disable the button under the finger, and no pointerup comes then.
    if (b.disabled || !b.isConnected) { stop(); return; }
    held = true;
    step();
    timer = setTimeout(rep, LAMP_PRESS_REPEAT_MS);
  };
  b.addEventListener('pointerdown', function (e) {
    stop();
    held = false;
    if (b.disabled || e.button > 0) return;
    e.preventDefault();
    x = e.clientX;
    y = e.clientY;
    timer = setTimeout(rep, LAMP_PRESS_HOLD_MS);
  });
  b.addEventListener('pointermove', function (e) {
    if (timer && e.pointerType !== 'mouse' && Math.hypot(e.clientX - x, e.clientY - y) > LAMP_PRESS_SLOP) stop();
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { b.addEventListener(n, stop); });
  b.addEventListener('click', function (e) {
    stop();
    // The click at the end of a hold is not one more step. A click from a key has no detail.
    if (held && e.detail) { held = false; return; }
    step();
  });
}

// The layers of the light are drawn inside one wrapper per host, so that the wrapper can fade.
function lampStepWrap(host, key) {
  const k = '_lampStep' + key;
  if (host[k]) return host[k];
  // A host that is not in the page yet answers '' for its position: make it a positioned host anyway.
  const pos = getComputedStyle(host).position;
  if (!pos || pos === 'static') host.style.position = 'relative';
  host.style.isolation = 'isolate';
  const w = document.createElement('div');
  w.setAttribute('data-step-' + key.toLowerCase(), '');
  w.style.cssText = 'position:absolute;left:0;top:0;right:0;bottom:0;z-index:-1;pointer-events:none;opacity:0;' +
    'transition:opacity ' + LAMP_STEP_FADE_MS + 'ms ease';
  host.prepend(w);
  host[k] = w;
  w._tint = null;
  w._key = null;
  return w;
}

function lampStepLayer(css, bg, z, mask) {
  const d = document.createElement('div');
  d.style.cssText = 'position:absolute;pointer-events:none;z-index:' + z + ';' + css + ';background:' + bg;
  if (mask) { d.style.webkitMaskImage = mask; d.style.maskImage = mask; }
  return d;
}

// The foot line and the light that rises from it: [glow, line] for a line centred at fx, whose
// top is y0. P and Q are the state's two colours.
// k: the width of the light, as a part of 200px. The dial with two targets takes less (LAMP_RANGE_DIAL_K).
function lampStepFootEls(P, Q, fx, y0, k) {
  const K = k || 1;   // the width: 1 is 200px
  const KC = 0.75;   // the centre of the line: 75% state colour on white
  const mixc = function (k) { return [255, 255, 255].map(function (v, i) { return v + (P[i] - v) * k; }); };
  const deep = function (k, t) { return mixc(k).map(function (v, i) { return Math.round(v + (Q[i] - v) * t); }); };
  const fl = [], gm = [], gv = [];
  for (let x = 0; x <= 200; x += 2) {
    const g = Math.exp(-0.5 * Math.pow((x - 100) / 27, 2)), c = deep(KC + (1 - KC) * (1 - g), 0.5 * (1 - g));
    fl.push('rgba(' + c.join(',') + ',' + Math.min(1, 0.88 * g + 0.03 * Math.exp(-0.5 * Math.pow((x - 100) / 60, 2))).toFixed(3) + ') ' + (x * K).toFixed(1) + 'px');
    gm.push('rgba(0,0,0,' + (Math.exp(-0.5 * Math.pow((x - 100) / 21, 2)) * lampStepSs(0, 10, x) * lampStepSs(0, 10, 200 - x)).toFixed(3) + ') ' + (x * K).toFixed(1) + 'px');
  }
  for (let y = 0; y <= 16; y += 0.5) {
    const d = 16 - y, c = deep(1, 0.35 * Math.min(1, d / 6));
    gv.push('rgba(' + c.join(',') + ',' + Math.min(1, (0.34 * Math.exp(-d / 1.5) + 0.31 * Math.exp(-d / 7)) * lampStepSs(0, 3, y)).toFixed(3) + ') ' + y + 'px');
  }
  const glow = lampStepLayer('left:' + (fx - 100 * K) + 'px;width:' + 200 * K + 'px;top:' + (y0 - 16) + 'px;height:16px', 'linear-gradient(180deg, ' + gv.join(', ') + ')', -1,
    'linear-gradient(90deg, ' + gm.join(', ') + ')');
  // The line is 9px tall with a Gaussian vertical mask (sigma 0.45px), centred where a 1px line would lie.
  const fe = [];
  for (let y = 0; y <= 9; y += 0.25) fe.push('rgba(0,0,0,' + Math.max(0, Math.exp(-0.5 * Math.pow((y - 4.5) / 0.45, 2)) - 0.004).toFixed(3) + ') ' + y + 'px');
  const line = lampStepLayer('left:' + (fx - 100 * K) + 'px;width:' + 200 * K + 'px;top:' + (y0 - 4) + 'px;height:9px', 'linear-gradient(90deg, ' + fl.join(', ') + ')', 0,
    'linear-gradient(180deg, ' + fe.join(', ') + ')');
  return [glow, line];
}

// The top of an active zone row: the wash from the top right, the light under the line, then the line. W and H are
// the row's size; fx is the figure's centre. The wash is measured from the right edge, as the stepper is.
function lampStepTopEls(P, W, H, fx) {
  const hx = W - 30, Yg = 22, PEAK = 0.97, POW = 1.9, SAT = 0.7;
  const L = P.map(function (v) { return Math.round(v + (255 - v) * 0.30); });   // a light tone of the colour
  const s = [], sl = [];   // the light under the line, and the line
  for (let x = 0; x <= W; x += 2) {
    // The tint starts 110px left of the figure and is the full state colour 20px left of it.
    const t = lampStepSs(fx - 110, fx - 20, x);
    const c0 = [255, 255, 255].map(function (v, i) { return Math.round(v + (P[i] - v) * t); });
    const Y = lampStepLum(c0), c = c0.map(function (v) { return Math.round(Y + (v - Y) * SAT); });   // 70% saturation, same luminance
    const a = Math.min(1, PEAK * (lampStepLum(P) - Yg) / (Y - Yg) * (0.05 + 0.95 * Math.pow(Math.min(1.1, x / hx), POW)) *
      lampStepSs(fx - LAMP_STEP_TOP_AT[0], fx - LAMP_STEP_TOP_AT[1], x) * lampStepSs(0, 40, x) * lampStepSs(0, 30, W - x));
    const end = ',' + a.toFixed(3) + ') ' + x + 'px';
    s.push('rgba(' + c.join(',') + end);
    sl.push('rgba(' + c.map(function (v) { return Math.round(v + (255 - v) * LAMP_STEP_TOP_LIFT); }).join(',') + end);
  }
  const wc = [255, 255, 255].map(function (v, i) { return Math.round(v + (L[i] - v) * 0.35); }), v = [], m = [];
  for (let y = 0; y <= H; y += 2) v.push('rgba(' + wc.join(',') + ',' + (0.085 * (1 - 0.7 * y / H) * lampStepSs(0, 16, H - y)).toFixed(4) + ') ' + y + 'px');
  const ww = Math.min(W, LAMP_STEP_WASH_W);
  for (let x = 0; x <= W; x += 3) m.push('rgba(0,0,0,' + (Math.pow(lampStepSs(W - 0.70 * ww, W - 0.12 * ww, x), 1.4) * lampStepSs(0, 40, W - x)).toFixed(3) + ') ' + x + 'px');
  const wash = lampStepLayer('left:0;width:' + W + 'px;top:1px;height:' + (H - 1) + 'px', 'linear-gradient(180deg, ' + v.join(', ') + ')', -1,
    'linear-gradient(90deg, ' + m.join(', ') + ')');
  const along = function (l) { return 'linear-gradient(90deg, ' + l.join(', ') + ')'; }, F = LAMP_STEP_FALL, f = [];
  for (let y = 0; y <= F.h; y += 0.5) f.push('rgba(0,0,0,' + (F.a * Math.exp(-y / F.d) * lampStepSs(0, 4, F.h - y)).toFixed(3) + ') ' + y + 'px');
  const fall = lampStepLayer('left:0;width:' + W + 'px;top:1px;height:' + F.h + 'px', along(s), -1, 'linear-gradient(180deg, ' + f.join(', ') + ')');
  const line = lampStepLayer('left:0;width:' + W + 'px;top:0;height:1px', along(sl), 0);
  return [wash, fall, line];
}

// The quiet hairline at the top of every zone row: white 4% to 14% toward the right.
function lampStepHairEl(W) {
  const s = [];
  for (let x = 0; x <= W; x += 3) {
    const a = (0.04 + 0.10 * Math.pow(x / W, 1.6)) * lampStepSs(0, 40, x) * lampStepSs(0, 18, W - x);
    s.push('rgba(255,255,255,' + a.toFixed(3) + ') ' + x + 'px');
  }
  return lampStepLayer('left:0;width:' + W + 'px;top:0;height:1px', 'linear-gradient(90deg, ' + s.join(', ') + ')', 0);
}

// The divider of a row on a panel: white 10%, a little less at its ends. It stands between the text and the last ring.
function lampStepEvenEl() {
  const a = 'rgba(255,255,255,.05)', b = 'rgba(255,255,255,.10)';
  return lampStepLayer('left:var(--lamp-row-start,2px);right:calc(var(--lamp-row-end,2px) + 6px);top:0;height:1px',
    'linear-gradient(90deg,' + a + ',' + b + ' 24px,' + b + ' calc(100% - 24px),' + a + ')', 0);
}

// Show the layers of `wrap` for a tint, with the fade. `build` makes the elements; it runs again when
// the size or the tint changes. A null tint fades the light out and leaves it in place.
function lampStepShow(wrap, tint, geom, build) {
  if (!tint) {
    if (wrap.style.opacity !== '0') wrap.style.opacity = '0';
    wrap._tint = null;
    return;
  }
  if (!geom) return;
  const key = geom.join('|') + '|' + tint, fresh = wrap._tint !== tint;
  if (wrap._key === key) { if (wrap.style.opacity !== '1') wrap.style.opacity = '1'; return; }
  wrap._key = key;
  wrap.textContent = '';
  build().forEach(function (e) { wrap.appendChild(e); });
  wrap._tint = tint;
  if (fresh) {
    wrap.style.transition = 'none';
    wrap.style.opacity = '0';
    void wrap.offsetWidth;
    wrap.style.transition = 'opacity ' + LAMP_STEP_FADE_MS + 'ms ease';
  }
  wrap.style.opacity = '1';
}

// The figure's centre and baseline, in the host's own coordinates. The figure has line-height 1, so
// its baseline lies at 0.8415 of its font size (Roboto) from its top.
function lampStepFigure(host, fig) {
  const hb = host.getBoundingClientRect(), fb = fig.getBoundingClientRect();
  if (!hb.width || !fb.width) return null;
  const fs = parseFloat(getComputedStyle(fig).fontSize) || 18;
  return { fx: fb.left + fb.width / 2 - hb.left, base: fb.top - hb.top + 0.8415 * fs, w: hb.width, h: hb.height };
}

// THE WHITE LIGHT OF A SELECTED FIGURE (phase 14 step B, option 5H "On the Light's Line",
// design-docs/heating_range_options.html rev 4, 20 Dec 2026). Of two figures, the one that − and +
// change has, while it does not work, the same light that rises from a working foot line: the same place
// and shape, in white at 60% and with no line. When the figure starts to work, its light gets the state's
// colour and its line. 18b-range.js says when it shows.
const LAMP_STEP_SEL_K = 0.6;
// The light ends where the foot line's centre lies (0.5px under y0), with the line's own soft edge
// under it (sigma 0.6px), so that its foot lies on the same line as a working figure's light.
// P and Q: the colours of a change (5J) as in lampStepFootEls; none for white.
function lampStepSelEls(fx, y0, P, Q, k) {
  const K = k || 1;
  const gm = [], gv = [];
  for (let x = 0; x <= 200; x += 2) {
    gm.push('rgba(0,0,0,' + (Math.exp(-0.5 * Math.pow((x - 100) / 21, 2)) * lampStepSs(0, 10, x) * lampStepSs(0, 10, 200 - x)).toFixed(3) + ') ' + (x * K).toFixed(1) + 'px');
  }
  for (let y = 0; y <= 18; y += 0.5) {
    const d = 16.5 - y, c = P ? [255, 255, 255].map(function (v, i) { return Math.round(P[i] + (Q[i] - P[i]) * 0.35 * Math.min(1, Math.max(0, d) / 6)); }) : [255, 255, 255];
    const a = d >= 0 ? Math.min(1, (0.34 * Math.exp(-d / 1.5) + 0.31 * Math.exp(-d / 7)) * lampStepSs(0, 3, y)) : 0.65 * Math.exp(-0.5 * Math.pow(d / 0.6, 2));
    gv.push('rgba(' + c.join(',') + ',' + (LAMP_STEP_SEL_K * a).toFixed(3) + ') ' + y + 'px');
  }
  return [lampStepLayer('left:' + (fx - 100 * K) + 'px;width:' + 200 * K + 'px;top:' + (y0 - 16) + 'px;height:18px', 'linear-gradient(180deg, ' + gv.join(', ') + ')', -1,
    'linear-gradient(90deg, ' + gm.join(', ') + ')')];
}

// The white light under `fig`, `foot` px under its baseline; a null fig fades it out.
function lampStepSel(host, fig, foot, k) {
  const w = lampStepWrap(host, 'Sel');
  if (!fig) { lampStepShow(w, null); return; }
  const g = lampStepFigure(host, fig);
  if (g) lampStepShow(w, 'white', [Math.round(g.w), Math.round(g.fx), Math.round(g.base)], function () {
    return lampStepSelEls(g.fx, g.base + foot, null, null, k);
  });
}

// The light of a change (5J) under a figure that does not work: the white light's shape, in the colour
// of the figure's target ('heat' or 'cool'). It has its own layer, so that it and the white light
// fade into each other. A null fig fades it out.
function lampStepChange(host, fig, tint, foot, k) {
  const w = lampStepWrap(host, 'Chg');
  if (!fig || !tint) { lampStepShow(w, null); return; }
  const g = lampStepFigure(host, fig), c = lampStepColours(tint);
  if (g) lampStepShow(w, tint, [Math.round(g.w), Math.round(g.fx), Math.round(g.base)], function () {
    return lampStepSelEls(g.fx, g.base + foot, c.p, c.q, k);
  });
}

// A zone row: the hairline, and on it for a heating or cooling row the top line, the wash and the foot
// line. The top of it is a layer of its own, because the open settings hide it (19c-settings-box.js, THE LIT RIM).
// `fig` is the element that holds the target. tint is 'heat', 'cool' or null. `foot` is the foot
// line's distance under the baseline, LAMP_STEP_ROW_FOOT when it is not given. `flat`: the row is on a panel, see ON A PANEL.
function lampStepRow(row, fig, tint, foot, flat) {
  const hair = lampStepWrap(row, 'Hair'), act = lampStepWrap(row, 'Act'), g = lampStepFigure(row, fig);
  const c = lampStepColours(tint), top = flat ? null : lampStepWrap(row, 'Top');
  if (!c && top) lampStepShow(top, null);
  if (!c) lampStepShow(act, null);   // also with no figure: see lampStepFoot
  if (g) {
    lampStepShow(hair, 'quiet', [Math.round(g.w)], function () { return [flat ? lampStepEvenEl() : lampStepHairEl(g.w)]; });
    const size = [Math.round(g.w), Math.round(g.h), Math.round(g.fx)];
    if (c && top) lampStepShow(top, tint, size, function () { return lampStepTopEls(c.p, g.w, g.h, g.fx); });
    if (c) lampStepShow(act, tint, size, function () {
      return lampStepFootEls(c.p, c.q, g.fx, g.base + (foot === undefined ? LAMP_STEP_ROW_FOOT : foot));
    });
  }
}

// One foot line under a figure, in a host such as the room sheet's stepper or the dial. `foot` as in
// lampStepRow, LAMP_STEP_FOOT when it is not given.
function lampStepFoot(host, fig, tint, foot, k) {
  const act = lampStepWrap(host, 'Act'), g = lampStepFigure(host, fig), c = lampStepColours(tint);
  // The light goes out with no figure to measure: a stepper that is hidden (a vent that closed) left its light behind until
  // 28 Dec 2026.
  if (!c) { lampStepShow(act, null); return; }
  if (g) lampStepShow(act, tint, [Math.round(g.w), Math.round(g.fx), Math.round(g.base), foot || 0], function () {
    return lampStepFootEls(c.p, c.q, g.fx, g.base + (foot === undefined ? LAMP_STEP_FOOT : foot), k);
  });
}
