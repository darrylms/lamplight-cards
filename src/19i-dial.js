// THE DIAL
// 270 degrees from the bottom left: the target is the knob and the fill, and the reading is a small dot on the track. The state word,
// the target and the reading stand in the middle, and a − and a + at the bottom. The #heating sheet, a room sheet with
// `control: dial` and lamplight-house-climate with `control: dial` all draw it from here (30 December 2026).
//
// WHAT IT KNOWS
// The dial gets a record, functions and colours from the card that owns it. It reads no card configuration, and it does not know if a
// pop-up or a panel holds it.
//
//   new LampDial(o)
//     o.hass()      Home Assistant now
//     o.delay       ms after the last change, before a new target is sent: a run of taps is one call
//     o.colours     { heating, cooling, idle } as "r,g,b", and o.fills: { heating, cooling, idle }, each a list of [r, g, b]
//                   (lampDialColours makes the two from a config)
//     o.reading     the word before the reading in the middle, "House". Without it the middle has no reading
//     o.changed()   the device did not take a new target in 5 s: read the state again
//   el              the element. lampDialCss() has the styles
//   take(t, st)     the thermostat (lampClimateDevice) and its state word (lampHouseState). t is null when there is none: then the
//                   dial does not show. It gives a text that changes with them
//   paint()         draws them
//   lead            the zone that was in the lead when the target was changed, while the target waits (a room with two zones)
//   connect(), disconnect()   when the card comes to the page and leaves it. A target that waits is sent then
//
// A RECORD can have more keys, for a room that has more than one device:
//   calls(v), range_calls(lo, hi)   the service calls of a new target. Without them, the ones for the device
//   mixed       true: the devices have different targets, so the value is sent even when it is their mean
//   lead        the zone in the lead
//
// THE TOUCH. Drag the knob, or tap the buttons (18-stepper.js, lampPress). The rest of the ring takes no touch, so that the page or the
// sheet can scroll from it (29 Dec 2026).
//
// THE STATE IS READ, NEVER CALCULATED. While a new target waits to be sent, the word in the middle stays what the device
// reports; the device tells the card when it starts to heat.
//
// TWO TARGETS (phase 14 step B, design-docs/heating_range_options.html rev 5, 20 Dec 2026; 18b-range.js).
// A thermostat in a range mode (heat_cool) has two knobs on the ring, and the fill lies between them in the
// state's colours (option 1 "The Band"). The selected knob is white, the other grey. The middle has two
// figures, "Heat to" and "Cool to": a tap selects one, and − and + change it. A drag that starts on
// a knob moves the knob nearer to the finger. The two stop 1.5° apart (3°F) and never push each other.
// The light of the two figures is 5E, 5H and 5J (18b-range.js).
//
// THE GLOW FROM THE MIDDLE (option 1B "From the Middle"). While the device heats or cools, a soft glow
// in the state's colour lies in the middle of the dial, behind the words, with one target or two: a
// Gaussian, 212px wide, 20% at its centre. It fades in and out over 600ms.
// A second, round glow lies behind the figure that works. Two targets have it from 18b-range.js. One target has it
// too since 23 Dec 2026: with the middle glow alone, that dial was faint beside the other (the household, choice 3
// "Two Glows, as the Range"). It is 201 x 137px, 30% at its centre: wider and softer, because the figure is wider.
//
// THE FILL (4 Dec 2026, design-docs/dial_gradient_options.html rev 5, option 6 "Ember to Amber, Blue to
// Sky, Soft Halo"; Law 02.2 names the dial's fill as an exception). The fill is a gradient along its
// length, from the start to the knob: ember to amber while it heats, sky blue to light blue otherwise.
// It is drawn as short arcs, one every 2 degrees, because SVG has no gradient that follows a curve.
// A soft halo lies on both sides of the stroke in every state: two blurred copies of the fill, a close
// one and a wide one, so that the light falls away with no edge.
//
// THE FIGURE is F2 of the one stepper, with the 32px rings and the foot line under it (18-stepper.js).

// The dial: 268 x 268, the ring at r 112, 270 degrees clockwise from 135 (the bottom left).
const LAMP_DIAL_RING = { size: 268, c: 134, r: 112, a0: 135, span: 270 };
// A touch on a knob is a drag after this many px.
const LAMP_DIAL_DRAG = 4;
// The colour of the house temperature dot on the track.
const LAMP_DIAL_NOW_RGB = '120,190,255';
// The halo: [blur in px, opacity] for the close copy and the wide copy (option 6, matched to the
// household's reference picture, then A Dial With Depth's halo halved).
// 18 Dec 2026: half the bloom (it was 3px 45% and 10px 60%); the svg no longer clips it.
const LAMP_DIAL_HALO = [[3, 0.45], [8, 0.30]];
// The blur's area: the whole dial and this many px on each side. An area sized from the fill is too narrow
// when the target is low, and it cut the halo with a hard line.
const LAMP_DIAL_HALO_PAD = 32;
// One arc of the fill for each this many degrees.
const LAMP_DIAL_STEP = 2;
// The glow from the middle (1B): its peak alpha. The dial knob that is not selected.
const LAMP_DIAL_GLOW = 0.20;
// The round glow behind the one target: its peak alpha.
const LAMP_DIAL_ROUND = 0.30;
const LAMP_DIAL_KNOB_DIM = 'rgb(176,178,186)';
// The white in the state word. The dial's own glow lies under it: without the white, the red word "Heating" measured 4.0:1 on a panel and
// 4.1:1 in the pop-up, under the 4.5:1 of master design §13. With it, 4.6:1. "Cooling" is at 4.6:1 as it is (30 December 2026).
const LAMP_DIAL_WORD = { heating: 0.12, cooling: 0 };

// The glow from the middle: a Gaussian on a 212px disc that ends at 0 at the disc's edge.
function lampDialGlow(rgb) {
  const s = [], z = Math.exp(-4);
  for (let i = 0; i <= 24; i++) {
    const x = i / 24, g = (Math.exp(-4 * x * x) - z) / (1 - z);
    s.push('rgba(' + rgb + ',' + (LAMP_DIAL_GLOW * g).toFixed(4) + ') ' + (x * 100).toFixed(1) + '%');
  }
  return 'radial-gradient(closest-side ellipse, ' + s.join(', ') + ')';
}

// A colour on a list of colours spaced evenly from 0 to 1. Each colour is [r, g, b].
function lampDialAlong(list, k) {
  if (list.length === 1) return list[0];
  const x = Math.max(0, Math.min(1, k)) * (list.length - 1), i = Math.min(list.length - 2, Math.floor(x)), f = x - i;
  return list[i].map(function (v, j) { return Math.round(v + (list[i + 1][j] - v) * f); });
}

function lampDialCss() {
  return '.td-ctl{position:relative;display:flex;justify-content:center;padding:4px 0 0;user-select:none;-webkit-user-select:none}' +
    '.td-dial{position:relative;width:268px;height:268px}' +
    // The touch area over a knob: 44px (Law 09.1). Only it keeps a touch from the page.
    '.td-grip{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;touch-action:none;cursor:grab;-webkit-tap-highlight-color:transparent}' +
    '.td-grip:active{cursor:grabbing}' +
    '.td-dial svg{position:absolute;inset:0;overflow:visible}' +
    '.td-dial[data-off] svg{opacity:.4}' +
    '.td-mid{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;pointer-events:none}' +
    '.td-state{font-size:var(--lamplight-t-name);font-weight:500;min-height:20px}' +
    '.td-target{font-size:var(--lamplight-t-reading);font-weight:300;letter-spacing:-0.02em;line-height:1;color:var(--lamplight-ink-strong);font-variant-numeric:tabular-nums}' +
    '.td-target i{font-style:normal;font-size:var(--lamplight-t-title);color:var(--lamplight-ink-soft);vertical-align:top;margin-left:2px}' +
    '.td-now{font-size:var(--lamplight-t-body);color:var(--lamplight-ink-soft);margin-top:10px}' +
    '.td-btns{position:absolute;left:0;right:0;bottom:6px;display:flex;justify-content:center;gap:28px}' +
    '.td-btn{width:44px;height:44px;border-radius:50%;' +
    'color:var(--lamplight-ink-strong);font:300 24px/1 var(--primary-font-family, Roboto, sans-serif);display:flex;align-items:center;' +
    'justify-content:center;cursor:pointer;padding:0;-webkit-tap-highlight-color:transparent;touch-action:manipulation}' +
    lampStepRingCss('.td-btn') +
    '.td-btn[disabled]{opacity:.35;cursor:default}' +
    '.td-target{position:relative;isolation:isolate}' +
    '.td-target::before,.td-target::after{content:"";position:absolute;z-index:-1;left:50%;top:50%;width:201px;height:137px;margin:-68.5px 0 0 -100.5px;' +
    'pointer-events:none;opacity:0;transition:opacity ' + LAMP_RANGE_FADE_MS + 'ms ease}' +
    '.td-target::before{background:var(--td-round-heating)}.td-target::after{background:var(--td-round-cooling)}' +
    '.td-target[data-lit=heating]::before,.td-target[data-lit=cooling]::after{opacity:1}' +
    '.td-glow{position:absolute;left:28px;top:28px;width:212px;height:212px;pointer-events:none;opacity:0;transition:opacity ' + LAMP_RANGE_FADE_MS + 'ms ease}' +
    lampRangeCss();
}

// The colours of the dial from a config: { colours, fills }.
function lampDialColours(config) {
  const deep = function (key) { return lampColour(lampOpt('thermostat', config, key), 'deep'); };
  const list = function (key) { return lampOpt('thermostat', config, key).map(function (c) { return lampColour(c, 'deep').split(',').map(Number); }); };
  const colours = { heating: deep('heating_color'), cooling: deep('cooling_color'), idle: deep('idle_color') };
  // Cooling: from the cooling colour to a lighter one, until phase B gives it its own list.
  const cool = colours.cooling.split(',').map(Number);
  return { colours: colours, fills: { heating: list('dial_heating_colors'), idle: list('dial_idle_colors'),
    cooling: [cool, cool.map(function (v) { return Math.round(v + (255 - v) * 0.4); })] } };
}

class LampDial {
  constructor(o) {
    const self = this, D = LAMP_DIAL_RING, P = LAMP_DIAL_HALO_PAD, C = o.colours;
    this._o = o;
    this._t = null;
    this._st = { state: 'off', word: '' };
    this._pending = null;       // { v, sent, at, lead } while a new target waits or is on its way
    // The two targets (step B): the selected figure and the values that wait.
    this._rc = new LampRangeCtl({ delay: o.delay, dev: function () { return self._t; }, paint: function () { self.paint(); },
      send: function (lo, hi) { self._call(self._t.range_calls ? self._t.range_calls(lo, hi) : [lampClimateRangeCall(self._t, lo, hi)]); } });
    const el = this.el = document.createElement('div');
    el.className = 'td-ctl';
    el.style.setProperty('--td-round-heating', lampRangeGauss(C.heating, LAMP_DIAL_ROUND));
    el.style.setProperty('--td-round-cooling', lampRangeGauss(C.cooling, LAMP_DIAL_ROUND));
    el.innerHTML =
      "<div class='td-dial'>" +
        "<div class='td-glow' data-glow='heating' style='background:" + lampDialGlow(C.heating) + "'></div>" +
        "<div class='td-glow' data-glow='cooling' style='background:" + lampDialGlow(C.cooling) + "'></div>" +
        "<svg viewBox='0 0 " + D.size + ' ' + D.size + "' width='" + D.size + "' height='" + D.size + "'>" +
          "<path data-track fill='none' stroke='rgba(255,255,255,.09)' stroke-width='10' stroke-linecap='round'/>" +
          "<defs>" + LAMP_DIAL_HALO.map(function (h, i) {
            return "<filter id='dial-halo" + i + "' filterUnits='userSpaceOnUse' x='" + -P + "' y='" + -P + "' width='" + (D.size + 2 * P) + "' height='" + (D.size + 2 * P) + "'><feGaussianBlur stdDeviation='" + h[0] + "'/></filter>";
          }).join('') + '</defs>' +
          LAMP_DIAL_HALO.slice().reverse().map(function (h, i) {
            return "<use href='#dial-fill' filter='url(#dial-halo" + (LAMP_DIAL_HALO.length - 1 - i) + ")' opacity='" + h[1] + "'/>";
          }).join('') +
          "<g id='dial-fill' data-fill><circle r='5'/></g>" +
          "<circle data-cur r='3.5' fill='rgb(" + LAMP_DIAL_NOW_RGB + ")'/>" +
          "<circle data-knob r='13' fill='#fff' stroke='rgba(0,0,0,.25)' stroke-width='2'/>" +
          "<circle data-knob2 r='13' fill='" + LAMP_DIAL_KNOB_DIM + "' stroke='rgba(0,0,0,.25)' stroke-width='2' style='display:none'/></svg>" +
        // The mark keeps a drag of a knob from pulling the pop-up down (94-popup.js).
        "<div class='td-grip' data-lamp-own-touch></div><div class='td-grip' data-lamp-own-touch></div>" +
        "<div class='td-mid'><div class='td-state' data-state></div><div class='td-target' data-target></div><div data-range style='display:none'></div>" +
          "<div class='td-now' data-now></div></div>" +
        "<div class='td-btns'><button class='td-btn' data-step='-1' aria-label='Lower'>−</button>" +
          "<button class='td-btn' data-step='1' aria-label='Raise'>+</button></div>" +
      "</div>";
    this._dial = el.firstChild;
    this._grips = [].slice.call(el.querySelectorAll('.td-grip'));
    this._lrEl = el.querySelector('[data-range]');
    lampRangeBuild(this._lrEl, true, ['Heat to', 'Cool to'], { lo: C.heating, hi: C.cooling }, function (end) { if (self._live()) self._rc.pick(end); });
    this._dial.querySelector('[data-track]').setAttribute('d', this._arc(D.a0, D.a0 + D.span));
    this._wire();
  }

  _call(list) {
    const h = this._o.hass();
    list.forEach(function (c) { if (c) h.callService(c.domain, c.service, c.data); });
  }

  // ---- the page -----------------------------------------------------------------

  // The dial is drawn while its card is hidden, with no width: draw the light again when it has one.
  connect() {
    if (this._ro || typeof ResizeObserver !== 'function') return;
    const self = this;
    this._ro = new ResizeObserver(function () { if (self._dial.clientWidth) requestAnimationFrame(function () { self.lights(); }); });
    this._ro.observe(this._dial);
  }

  disconnect() {
    if (this._ro) { this._ro.disconnect(); this._ro = null; }
    this.flush();
  }

  // Send the target that waits.
  flush() {
    if (this._timer) { clearTimeout(this._timer); this._timer = null; this._send(); }
    this._rc.flush();
  }

  // ---- the state ----------------------------------------------------------------

  get lead() { return this._pending ? this._pending.lead : null; }

  take(t, st) {
    this._t = t || null;
    this._st = st;
    this.el.style.display = t ? '' : 'none';
    // The device has the new target: the wait is over.
    if (this._pending && this._pending.sent && t && t.target === this._pending.v) this._pending = null;
    this._rc.sync(t);
    return JSON.stringify(t && [st.state, st.word, t.ok, t.mode, t.kind, t.current, t.target, t.low, t.high, t.min, t.max, t.mixed]);
  }

  // ---- the ring -------------------------------------------------------------------

  _pt(a) {
    const D = LAMP_DIAL_RING, r = a * Math.PI / 180;
    return [D.c + D.r * Math.cos(r), D.c + D.r * Math.sin(r)];
  }
  _arc(a1, a2) {
    const p = this._pt(a1), q = this._pt(a2), large = (a2 - a1) > 180 ? 1 : 0, R = LAMP_DIAL_RING.r;
    return 'M' + p[0].toFixed(2) + ' ' + p[1].toFixed(2) + ' A' + R + ' ' + R + ' 0 ' + large + ' 1 ' + q[0].toFixed(2) + ' ' + q[1].toFixed(2);
  }
  _ang(t, v) {
    const D = LAMP_DIAL_RING, lo = isNaN(t.min) ? 7 : t.min, hi = isNaN(t.max) ? 30 : t.max;
    return D.a0 + Math.max(0, Math.min(1, (v - lo) / ((hi - lo) || 1))) * D.span;
  }

  // The fill from the start to angle a, in short arcs: each arc takes its colour from where it lies on
  // the fill. The arcs are kept and reused, so a drag only changes their attributes.
  // With `from`, the fill is the band of two targets, from one knob to the other: the knobs cover its
  // ends, so it has no round cap.
  _paintFill(a, state, from) {
    const D = LAMP_DIAL_RING, g = this._dial.querySelector('[data-fill]'), list = this._o.fills[state] || this._o.fills.idle;
    const a0 = from === undefined ? D.a0 : from;
    const span = Math.max(0.01, a - a0), n = Math.max(1, Math.ceil(span / LAMP_DIAL_STEP));
    const rgb = function (c) { return 'rgb(' + c.join(',') + ')'; };
    const cap = g.firstChild, p0 = this._pt(a0);
    cap.setAttribute('cx', p0[0].toFixed(2)); cap.setAttribute('cy', p0[1].toFixed(2));
    cap.setAttribute('fill', rgb(lampDialAlong(list, 0)));
    cap.style.display = from === undefined ? '' : 'none';
    while (g.childNodes.length < n + 1) {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('fill', 'none'); p.setAttribute('stroke-width', '10'); p.setAttribute('stroke-linecap', 'butt');
      g.appendChild(p);
    }
    for (let i = 1; i < g.childNodes.length; i++) {
      const p = g.childNodes[i];
      if (i > n) { p.style.display = 'none'; continue; }
      const s = a0 + span * (i - 1) / n, e = a0 + span * i / n;
      // Each arc reaches a little into the next, so no seam shows between them.
      p.setAttribute('d', this._arc(s, Math.min(a0 + span, e + 0.4)));
      p.setAttribute('stroke', rgb(lampDialAlong(list, (i - 0.5) / n)));
      p.style.display = '';
    }
  }

  _wire() {
    const self = this, D = LAMP_DIAL_RING;
    this.el.querySelectorAll('.td-btn').forEach(function (b) { lampPress(b, function () { self._nudge(Number(b.dataset.step)); }); });
    // The knobs: a drag that starts on a grip. The grip keeps its distance from the finger, so a touch with no movement sets
    // nothing. The rest of the dial takes no touch, and the page scrolls from there (29 December 2026: a scroll that started on
    // the ring set 15.5° in place of 25°).
    const dial = this._dial;
    let drag = null;
    // The angle of a pointer, 90 to 450 degrees; null in the gap at the bottom.
    const angle = function (e) {
      const b = dial.getBoundingClientRect(), a = Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180 / Math.PI;
      const x = a < 90 ? a + 360 : a;
      return x > D.a0 + D.span + 20 || x < D.a0 - 20 ? null : x;
    };
    this._grips.forEach(function (g) {
      g.addEventListener('pointerdown', function (e) {
        const t = self._t, a = angle(e);
        if (e.button > 0 || a === null || !self._live()) return;
        drag = { end: null };
        let v = t.kind === 'range' ? null : self._shown();
        if (v === null) {
          // Two targets: the knob nearer to the finger. The grips cover each other where the knobs are near.
          const s = self._rc.shown(t), lo = Math.abs(a - self._ang(t, s[0])), hi = Math.abs(a - self._ang(t, s[1]));
          drag.end = lo <= hi ? 'lo' : 'hi';
          v = s[lo <= hi ? 0 : 1];
          self._rc.pick(drag.end);
        }
        drag.off = self._ang(t, v) - a;
        drag.x = e.clientX;
        drag.y = e.clientY;
        try { g.setPointerCapture(e.pointerId); } catch (x) { /* the pointer went */ }
      });
      g.addEventListener('pointermove', function (e) {
        const t = self._t, a = drag ? angle(e) : null;
        if (a === null || !self._live() || (drag.end !== null) !== (t.kind === 'range')) return;
        if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < LAMP_DIAL_DRAG) return;
        drag.on = true;
        const lo = isNaN(t.min) ? 7 : t.min, hi = isNaN(t.max) ? 30 : t.max;
        const v = lo + (Math.min(D.a0 + D.span, Math.max(D.a0, a + drag.off)) - D.a0) / D.span * (hi - lo);
        if (drag.end) self._rc.want(t, drag.end, v); else self._want(v);
      });
      ['pointerup', 'pointercancel'].forEach(function (n) { g.addEventListener(n, function () { drag = null; }); });
    });
  }

  // True when the dial can set a target now.
  _live() {
    const t = this._t;
    return !!t && t.ok && t.mode !== 'off' && (t.kind === 'single' || t.kind === 'range');
  }

  _shown() {
    return this._pending ? this._pending.v : this._t.target;
  }

  _nudge(n) {
    if (!this._live()) return;
    if (this._t.kind === 'range') { this._rc.nudge(this._t, lampRangeWork(this._st.state), n); return; }
    this._want(this._shown() + n * this._t.step);
  }

  // A new target: show it at once, send it when the changes stop.
  _want(v) {
    const t = this._t;
    const x = lampClimateSnap(t, v);
    if (this._pending && !this._pending.sent && this._pending.v === x) return;
    this._pending = { v: x, sent: false, at: Date.now(), lead: t.lead || null };
    clearTimeout(this._timer);
    const self = this;
    this._timer = setTimeout(function () { self._timer = null; self._send(); }, this._o.delay);
    this.paint();
  }

  _send() {
    const p = this._pending, t = this._t;
    if (!p || p.sent || !this._o.hass()) return;
    p.sent = true;
    p.at = Date.now();
    if (p.v === t.target && !t.mixed) { this._pending = null; this.paint(); return; }
    this._call(t.calls ? t.calls(p.v) : [lampClimateSetCall(t, p.v)]);
    // If the device does not report the new target in 5 s, the dial goes back to what it reports.
    const self = this;
    setTimeout(function () {
      if (self._pending === p) { self._pending = null; self._o.changed(); }
    }, 5000);
  }

  paint() {
    const t = this._t, d = this._dial, st = this._st;
    const lit = st.state === 'heating' || st.state === 'cooling';
    const word = d.querySelector('[data-state]');
    word.textContent = st.word;
    word.style.color = lit ? 'rgb(' + lampClimateMix(lampClimateTriple(this._o.colours[st.state]), [255, 255, 255], LAMP_DIAL_WORD[st.state]).join(',') + ')' : 'var(--lamplight-ink-soft)';
    const live = this._live();
    d.toggleAttribute('data-off', !live);
    d.querySelectorAll('.td-btn').forEach(function (b) { b.disabled = !live; });
    // 1B: the glow from the middle, while the house heats or cools.
    d.querySelectorAll('[data-glow]').forEach(function (g) { g.style.opacity = g.dataset.glow === st.state ? '1' : '0'; });
    const fill = d.querySelector('[data-fill]'), knob = d.querySelector('[data-knob]'), knob2 = d.querySelector('[data-knob2]'), cur = d.querySelector('[data-cur]');
    const tgt = d.querySelector('[data-target]'), now = d.querySelector('[data-now]'), lr = this._lrEl;
    const fmt = function (v) { return (Math.round(v * 10) / 10).toFixed(1); };
    const self = this, place = function (k, a) { const p = self._pt(a); k.setAttribute('cx', p[0].toFixed(2)); k.setAttribute('cy', p[1].toFixed(2)); k.style.display = '';
      const g = self._grips[k === knob ? 0 : 1];
      g.style.display = live ? '' : 'none';
      g.style.left = p[0].toFixed(2) + 'px';
      g.style.top = p[1].toFixed(2) + 'px';
    };
    this._grips.forEach(function (g) { g.style.display = 'none'; });
    const range = !!t && t.kind === 'range';
    this._foot = { fig: tgt, off: undefined };
    this._white = null;
    this._chg = null;
    tgt.style.display = range ? 'none' : '';
    tgt.dataset.lit = lit && t && t.kind === 'single' ? st.state : '';
    lr.style.display = range ? '' : 'none';
    now.style.marginTop = range ? '12px' : '';
    knob2.style.display = 'none';
    knob.setAttribute('fill', '#fff');
    if (t && t.kind === 'single') {
      const v = this._shown(), a = this._ang(t, v);
      this._paintFill(a, lit ? st.state : 'idle');
      place(knob, a);
      fill.style.display = '';
      tgt.innerHTML = fmt(v) + '<i>°</i>';
    } else if (range) {
      // The band between the two knobs; the selected knob is white (option 1, 5E).
      const s = this._rc.shown(t), a1 = this._ang(t, s[0]), a2 = this._ang(t, s[1]);
      const work = lampRangeWork(st.state), sel = this._rc.end(work);
      this._paintFill(a2, lit ? st.state : 'idle', a1);
      fill.style.display = '';
      place(knob, a1);
      place(knob2, a2);
      knob.setAttribute('fill', sel === 'lo' ? '#fff' : LAMP_DIAL_KNOB_DIM);
      knob2.setAttribute('fill', sel === 'hi' ? '#fff' : LAMP_DIAL_KNOB_DIM);
      // The selected knob lies over the other where they meet.
      const top = sel === 'lo' ? knob : knob2;
      if (top.parentNode.lastChild !== top) top.parentNode.appendChild(top);
      const o = { lo: s[0], hi: s[1], sel: sel, work: live ? work : null, edit: this._rc.edits(), fmt: fmt };
      lampRangePaint(lr, o);
      this._foot = { fig: lr._lr[work || 'lo'].v, off: LAMP_RANGE_FOOT, k: LAMP_RANGE_DIAL_K };
      this._white = live ? lampRangeWhite(lr, o) : null;
      this._chg = live ? lampRangeChange(lr, o) : null;
    } else {
      knob.style.display = 'none';
      fill.style.display = 'none';
      tgt.innerHTML = '—';
    }
    // Figure F2 and the foot line (18-stepper.js): lit while the house heats or cools. Two figures keep
    // their own colours (5E): the light under the working figure says the state.
    const tint = st.state === 'heating' ? 'heat' : st.state === 'cooling' ? 'cool' : null, sc = lampStepColours(tint);
    const f2 = sc && !range ? lampStepTone(sc.p, 0.18) : '';
    tgt.style.color = f2;
    const unit = tgt.querySelector('i');
    if (unit) { unit.style.color = f2; unit.style.opacity = f2 ? '.8' : ''; }
    this._tint = tint;
    this.lights();
    if (t && !isNaN(t.current)) {
      const c = this._pt(this._ang(t, t.current));
      cur.setAttribute('cx', c[0].toFixed(2)); cur.setAttribute('cy', c[1].toFixed(2));
      cur.style.display = '';
      now.textContent = this._o.reading ? this._o.reading + ' ' + fmt(t.current) + '°' : '';
    } else {
      cur.style.display = 'none';
      now.textContent = '';
    }
  }

  // The light under the figures: drawn again when the size changes.
  lights() {
    const d = this._dial;
    if (!this._foot || this._tint === undefined) return;
    lampStepFoot(d, this._foot.fig, this._tint, this._foot.off, this._foot.k);
    lampStepSel(d, this._white, LAMP_RANGE_FOOT, LAMP_RANGE_DIAL_K);
    lampStepChange(d, this._chg && this._chg.fig, this._chg && this._chg.tint, LAMP_RANGE_FOOT, LAMP_RANGE_DIAL_K);
  }
}
