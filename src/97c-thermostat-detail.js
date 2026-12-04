// lamplight-thermostat-detail. The #heating sheet body.
//
// THE DECISION (4 Dec 2026, design-docs/heating_panel_options.html, control A "The Dial"). The
// sheet header is the house plate at full size (the `house` form of 94-popup.js). The body holds:
//   the dial      270 degrees from the bottom left, the target as the knob and the fill, the house
//                 temperature as a small dot on the track. The state word, the target and the
//                 house reading stand in the middle; a − and a + button stand at the bottom.
//                 Drag the ring, or tap the buttons. The card sends the target `send_delay_ms`
//                 after the last change, so a run of taps is one call
//   the mode      the thermostat's own HVAC modes in household words (Schedule, On, Off), and
//                 Boost when the thermostat has a `boost` preset
//   hot water     only with a `hot_water` entity. Its own modes as buttons; "Tank 52°" only when
//                 it reports a current temperature
//   zones         one row for each zone, when the config gives zones
//
// THE STATE IS READ, NEVER CALCULATED. While a new target waits to be sent, the word in the
// middle stays what the device reports; the device tells the card when it starts to heat.
//
// WHAT IT LEAVES OUT. A range target (heat_cool) has no dial yet: the middle shows the range and
// the mode buttons change it. The tank target is not set here. Both wait for phase B.
//
// THE ROOM DIAL (4 Dec 2026, design-docs/heating_rooms_options.html rev 4, option C "The Dial, If You
// Want It"; master design row 205). With `climate:` in place of `thermostat:`, the card drives a
// room's own zone or valves: lamplight-climate-detail puts it in the room sheet for `control: dial`.
// The dial sets every active valve to one target (lampClimateRoomSetCalls). The middle has no house
// or room line, because the sheet's Now already gives the reading, and there are no mode buttons.
//
// THE FILL (4 Dec 2026, design-docs/dial_gradient_options.html rev 5, option 6 "Ember to Amber, Blue to
// Sky, Soft Halo"; Law 02.2 names the dial's fill as an exception). The fill is a gradient along its
// length, from the start to the knob: ember to amber while it heats, sky blue to light blue otherwise.
// It is drawn as short arcs, one every 2 degrees, because SVG has no gradient that follows a curve.
// A soft halo lies on both sides of the stroke in every state: two blurred copies of the fill, a close
// one and a wide one, so that the light falls away with no edge.
//
// Configuration: the same `thermostat`, `hot_water` and `zones` as lamplight-thermostat, and
//   climate         a room's zone or valves (one entity or a list), in place of `thermostat`
//   temperature     with `climate`: the room sensor, for the dot on the track
//   heating_color, cooling_color, idle_color, send_delay_ms,
//   dial_heating_colors, dial_idle_colors                     see 01-defaults.js

const LAMP_TSD_CSS = '<style>' +
  '.td{font-family:var(--primary-font-family, Roboto, Noto, sans-serif);color:#fff;line-height:1.25}' +
  '.td-ctl{display:flex;justify-content:center;padding:4px 0 0;user-select:none;-webkit-user-select:none}' +
  '.td-dial{position:relative;width:268px;height:268px;touch-action:none}' +
  '.td-dial svg{position:absolute;inset:0}' +
  '.td-dial[data-off] svg{opacity:.4}' +
  '.td-mid{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;pointer-events:none}' +
  '.td-state{font-size:var(--lamplight-t-name);font-weight:500;min-height:20px}' +
  '.td-target{font-size:var(--lamplight-t-reading);font-weight:300;letter-spacing:-0.02em;line-height:1;color:rgba(255,255,255,.95);font-variant-numeric:tabular-nums}' +
  '.td-target i{font-style:normal;font-size:var(--lamplight-t-title);color:var(--lamplight-ink-soft);vertical-align:top;margin-left:2px}' +
  '.td-now{font-size:var(--lamplight-t-body);color:var(--lamplight-ink-soft)}' +
  '.td-btns{position:absolute;left:0;right:0;bottom:6px;display:flex;justify-content:center;gap:28px}' +
  '.td-btn{width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.04);' +
    'color:var(--lamplight-ink-strong);font:300 24px/1 var(--primary-font-family, Roboto, sans-serif);display:flex;align-items:center;' +
    'justify-content:center;cursor:pointer;padding:0;-webkit-tap-highlight-color:transparent}' +
  '.td-btn:active{background:rgba(255,255,255,.12)}' +
  '.td-btn[disabled]{opacity:.35;cursor:default}' +
  '.td-lbl{font-size:var(--lamplight-t-label);font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--lamplight-ink-quiet);padding:22px 2px 10px;line-height:1}' +
  '.td-hw{display:flex;justify-content:space-between;align-items:baseline}' +
  '.td-hw span{font-size:var(--lamplight-t-state);font-weight:400;letter-spacing:0;text-transform:none;color:var(--lamplight-ink-soft);padding-right:2px}' +
  '.td-seg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px}' +
  '.td-mode{box-sizing:border-box;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;' +
    'font-size:var(--lamplight-t-body);font-weight:500;color:var(--lamplight-ink-mid);background:rgba(255,255,255,.05);' +
    'border:1px solid rgba(255,255,255,.08);cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent}' +
  '.td-mode[aria-pressed=true]{color:#fff;background:rgba(255,255,255,.10);border-color:rgba(255,255,255,.16)}' +
  '.td-mode[aria-disabled=true]{opacity:.4;cursor:default}' +
  '.td-mode:focus-visible{outline:2px solid rgba(255,255,255,.4);outline-offset:2px}' +
  '.td-zone{display:grid;grid-template-columns:8px 1fr auto;align-items:center;gap:10px;padding:6px 2px;min-height:40px;box-sizing:border-box}' +
  '.td-zone i{width:6px;height:6px;border-radius:50%;display:block}' +
  '.td-zone .nm{font-size:var(--lamplight-t-body);color:var(--lamplight-ink-mid);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
  '.td-zone .vv{font-size:var(--lamplight-t-body);font-variant-numeric:tabular-nums;color:var(--lamplight-ink-strong);white-space:nowrap}' +
  '.td-zone .vv b{font-weight:400;font-size:var(--lamplight-t-state);color:var(--lamplight-ink-quiet);margin-left:6px}' +
  '</style>';

// The dial: 268 x 268, the ring at r 112, 270 degrees clockwise from 135 (the bottom left).
const LAMP_TSD_DIAL = { size: 268, c: 134, r: 112, a0: 135, span: 270 };
// The colour of the house temperature dot on the track.
const LAMP_TSD_NOW_RGB = '120,190,255';
// The halo: [blur in px, opacity] for the close copy and the wide copy (option 6, matched to the
// household's reference picture).
const LAMP_TSD_HALO = [[3, 0.45], [10, 0.6]];
// One arc of the fill for each this many degrees.
const LAMP_TSD_STEP = 2;

// A colour on a list of colours spaced evenly from 0 to 1. Each colour is [r, g, b].
function lampTsdAlong(list, k) {
  if (list.length === 1) return list[0];
  const x = Math.max(0, Math.min(1, k)) * (list.length - 1), i = Math.min(list.length - 2, Math.floor(x)), f = x - i;
  return list[i].map(function (v, j) { return Math.round(v + (list[i + 1][j] - v) * f); });
}

class LampThermostatDetail extends HTMLElement {

  static getStubConfig() {
    return { thermostat: '' };
  }

  setConfig(config) {
    const roomIds = config ? lampIdList(config.climate) : [];
    if (!config || (!config.thermostat && !roomIds.length && !(Array.isArray(config.zones) && config.zones.length))) {
      throw new Error('lamplight-thermostat-detail needs a `thermostat`, `zones` or `climate`');
    }
    this._config = config;
    // The room dial: a room's own devices, not the house.
    this._roomCfg = roomIds.length ? { climate: roomIds, temperature: config.temperature || null } : null;
    this._zoneCfg = (config.zones || []).map(function (z) {
      return typeof z === 'string' ? { entity: z } : z;
    }).filter(function (z) { return z && z.entity; });
    this._houseCfg = {
      thermostat: config.thermostat || null,
      hot_water: config.hot_water || null,
      zones: this._zoneCfg.map(function (z) { return z.entity; })
    };
    this._colours = {
      heating: lampColour(lampOpt('thermostat', config, 'heating_color'), 'deep'),
      cooling: lampColour(lampOpt('thermostat', config, 'cooling_color'), 'deep'),
      idle: lampColour(lampOpt('thermostat', config, 'idle_color'), 'deep')
    };
    const rgbList = function (key) {
      return lampOpt('thermostat', config, key).map(function (c) { return lampColour(c, 'deep').split(',').map(Number); });
    };
    // Cooling: from the cooling colour to a lighter one, until phase B gives it its own list.
    const cool = this._colours.cooling.split(',').map(Number);
    this._grads = {
      heating: rgbList('dial_heating_colors'),
      idle: rgbList('dial_idle_colors'),
      cooling: [cool, cool.map(function (v) { return Math.round(v + (255 - v) * 0.4); })]
    };
    this._delay = lampOpt('thermostat', config, 'send_delay_ms');
    this._pending = null;       // { v, sent, at } while a new target waits or is on its way
    this._key = null;
    this._render();
  }

  set hass(hass) { this._hass = hass; this._update(); }

  getCardSize() { return 8; }

  disconnectedCallback() {
    // A target that waits is sent now: closing the sheet must not lose it.
    if (this._timer) { clearTimeout(this._timer); this._timer = null; this._send(); }
  }

  _render() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = '';
    const card = document.createElement('ha-card');
    // The flat shell of every pop-up body: the sheet sits on the pop-up ground.
    [['background', 'transparent'], ['border', 'none'], ['border-radius', '0'],
     ['box-shadow', 'none'], ['backdrop-filter', 'none'], ['-webkit-backdrop-filter', 'none']
    ].forEach(function (p) { card.style.setProperty(p[0], p[1], 'important'); });
    card.style.padding = '2px 2px 8px';
    card.style.boxSizing = 'border-box';
    card.style.display = 'block';
    card.style.textAlign = 'left';
    const D = LAMP_TSD_DIAL;
    const body = document.createElement('div');
    body.className = 'td';
    body.innerHTML =
      "<div class='td-ctl'><div class='td-dial'>" +
        "<svg viewBox='0 0 " + D.size + ' ' + D.size + "' width='" + D.size + "' height='" + D.size + "'>" +
          "<path data-track fill='none' stroke='rgba(255,255,255,.09)' stroke-width='10' stroke-linecap='round'/>" +
          "<defs>" + LAMP_TSD_HALO.map(function (h, i) {
            return "<filter id='tsd-halo" + i + "' x='-30%' y='-30%' width='160%' height='160%'><feGaussianBlur stdDeviation='" + h[0] + "'/></filter>";
          }).join('') + '</defs>' +
          LAMP_TSD_HALO.slice().reverse().map(function (h, i) {
            return "<use href='#tsd-fill' filter='url(#tsd-halo" + (LAMP_TSD_HALO.length - 1 - i) + ")' opacity='" + h[1] + "'/>";
          }).join('') +
          "<g id='tsd-fill' data-fill><circle r='5'/></g>" +
          "<circle data-cur r='3.5' fill='rgb(" + LAMP_TSD_NOW_RGB + ")'/>" +
          "<circle data-knob r='13' fill='#fff' stroke='rgba(0,0,0,.25)' stroke-width='2'/></svg>" +
        "<div class='td-mid'><div class='td-state' data-state></div><div class='td-target' data-target></div>" +
          "<div class='td-now' data-now></div></div>" +
        "<div class='td-btns'><button class='td-btn' data-step='-1' aria-label='Lower'>−</button>" +
          "<button class='td-btn' data-step='1' aria-label='Raise'>+</button></div>" +
      '</div></div>' +
      "<div data-rest></div>";
    card.appendChild(body);
    this.shadowRoot.innerHTML = LAMP_TSD_CSS;
    this.shadowRoot.appendChild(card);
    this._dial = body.querySelector('.td-dial');
    this._rest = body.querySelector('[data-rest]');
    this._dial.querySelector('[data-track]').setAttribute('d', this._arc(D.a0, D.a0 + D.span));
    this._wire(body);
  }

  // ---- the dial ------------------------------------------------------------

  _pt(a) {
    const D = LAMP_TSD_DIAL, r = a * Math.PI / 180;
    return [D.c + D.r * Math.cos(r), D.c + D.r * Math.sin(r)];
  }
  _arc(a1, a2) {
    const p = this._pt(a1), q = this._pt(a2), large = (a2 - a1) > 180 ? 1 : 0, R = LAMP_TSD_DIAL.r;
    return 'M' + p[0].toFixed(2) + ' ' + p[1].toFixed(2) + ' A' + R + ' ' + R + ' 0 ' + large + ' 1 ' + q[0].toFixed(2) + ' ' + q[1].toFixed(2);
  }
  _ang(t, v) {
    const D = LAMP_TSD_DIAL, lo = isNaN(t.min) ? 7 : t.min, hi = isNaN(t.max) ? 30 : t.max;
    return D.a0 + Math.max(0, Math.min(1, (v - lo) / ((hi - lo) || 1))) * D.span;
  }

  // The fill from the start to angle a, in short arcs: each arc takes its colour from where it lies on
  // the fill. The arcs are kept and reused, so a drag only changes their attributes.
  _paintFill(a, state) {
    const D = LAMP_TSD_DIAL, g = this._dial.querySelector('[data-fill]'), list = this._grads[state] || this._grads.idle;
    const span = Math.max(0.01, a - D.a0), n = Math.max(1, Math.ceil(span / LAMP_TSD_STEP));
    const rgb = function (c) { return 'rgb(' + c.join(',') + ')'; };
    const cap = g.firstChild, p0 = this._pt(D.a0);
    cap.setAttribute('cx', p0[0].toFixed(2)); cap.setAttribute('cy', p0[1].toFixed(2));
    cap.setAttribute('fill', rgb(lampTsdAlong(list, 0)));
    while (g.childNodes.length < n + 1) {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('fill', 'none'); p.setAttribute('stroke-width', '10'); p.setAttribute('stroke-linecap', 'butt');
      g.appendChild(p);
    }
    for (let i = 1; i < g.childNodes.length; i++) {
      const p = g.childNodes[i];
      if (i > n) { p.style.display = 'none'; continue; }
      const s = D.a0 + span * (i - 1) / n, e = D.a0 + span * i / n;
      // Each arc reaches a little into the next, so no seam shows between them.
      p.setAttribute('d', this._arc(s, Math.min(D.a0 + span, e + 0.4)));
      p.setAttribute('stroke', rgb(lampTsdAlong(list, (i - 0.5) / n)));
      p.style.display = '';
    }
  }

  _wire(body) {
    const self = this, D = LAMP_TSD_DIAL;
    // The buttons: one step a tap; held, one step every 140 ms after 450 ms.
    body.querySelectorAll('.td-btn').forEach(function (b) {
      const n = Number(b.dataset.step);
      let hold = null;
      const stop = function () { clearTimeout(hold); hold = null; };
      b.addEventListener('pointerdown', function (e) {
        if (b.disabled) return;
        e.preventDefault();
        self._nudge(n);
        hold = setTimeout(function rep() { self._nudge(n); hold = setTimeout(rep, 140); }, 450);
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, stop); });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); self._nudge(n); }
      });
    });
    // The ring: a drag within 34px inside and 26px outside the track.
    const dial = this._dial;
    let drag = false;
    const at = function (e) {
      const t = self._t;
      if (!t) return;
      const b = dial.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2;
      let a = Math.atan2(y, x) * 180 / Math.PI;
      if (a < 0) a += 360;
      if (a < 90) a += 360;
      if (a > D.a0 + D.span + 20 || a < D.a0 - 20) return;
      a = Math.min(D.a0 + D.span, Math.max(D.a0, a));
      const lo = isNaN(t.min) ? 7 : t.min, hi = isNaN(t.max) ? 30 : t.max;
      self._want(lo + (a - D.a0) / D.span * (hi - lo));
    };
    dial.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button') || !self._live()) return;
      const b = dial.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2;
      const d = Math.hypot(x, y) * D.size / b.width;
      if (d < D.r - 34 || d > D.r + 26) return;
      drag = true;
      dial.setPointerCapture(e.pointerId);
      at(e);
    });
    dial.addEventListener('pointermove', function (e) { if (drag) at(e); });
    ['pointerup', 'pointercancel'].forEach(function (ev) { dial.addEventListener(ev, function () { drag = false; }); });

    // The mode and hot water buttons, drawn again on each change.
    const act = function (ev) {
      const b = ev.target.closest && ev.target.closest('.td-mode');
      if (!b || b.getAttribute('aria-disabled') === 'true' || !self._hass) return;
      if (ev.type === 'keydown' && ev.key !== 'Enter' && ev.key !== ' ') return;
      ev.preventDefault();
      self._press(b.dataset.kind, b.dataset.v);
    };
    this._rest.addEventListener('click', act);
    this._rest.addEventListener('keydown', act);
  }

  // True when the dial can set a target now.
  _live() {
    const t = this._t;
    return !!t && t.ok && t.mode !== 'off' && t.kind === 'single';
  }

  _shown() {
    return this._pending ? this._pending.v : this._t.target;
  }

  _nudge(n) {
    if (!this._live()) return;
    this._want(this._shown() + n * this._t.step);
  }

  // A new target: show it at once, send it when the changes stop.
  _want(v) {
    const t = this._t;
    const x = lampClimateSnap(t, v);
    if (this._pending && !this._pending.sent && this._pending.v === x) return;
    this._pending = { v: x, sent: false, at: Date.now() };
    clearTimeout(this._timer);
    const self = this;
    this._timer = setTimeout(function () { self._timer = null; self._send(); }, this._delay);
    this._drawDial();
  }

  _send() {
    const p = this._pending, t = this._t;
    if (!p || p.sent || !this._hass) return;
    p.sent = true;
    p.at = Date.now();
    // Valves with different targets get the value even when it is their mean.
    const mixed = this._roomCfg && this._room && this._room.target.kind === 'mixed';
    if (p.v === t.target && !mixed) { this._pending = null; this._drawDial(); return; }
    const calls = this._roomCfg ? lampClimateRoomSetCalls(this._room, p.v) : [lampClimateSetCall(t, p.v)];
    const h = this._hass;
    calls.forEach(function (call) { if (call) h.callService(call.domain, call.service, call.data); });
    // If the device does not report the new target in 5 s, the dial goes back to what it reports.
    const self = this;
    setTimeout(function () {
      if (self._pending === p) { self._pending = null; self._key = null; self._update(); }
    }, 5000);
  }

  _press(kind, v) {
    const t = this._t, w = this._w, h = this._hass;
    if (kind === 'mode' && t) {
      const call = lampClimateModeCall(t, v);
      if (call) h.callService(call.domain, call.service, call.data);
    } else if (kind === 'boost' && t) {
      const off = t.presets.indexOf('none') >= 0 ? 'none' : t.presets.filter(function (p) { return p !== 'boost'; })[0];
      const to = t.preset === 'boost' ? off : 'boost';
      if (to) h.callService('climate', 'set_preset_mode', { entity_id: t.id, preset_mode: to });
    } else if (kind === 'water' && w) {
      h.callService('water_heater', 'set_operation_mode', { entity_id: w.id, operation_mode: v });
    }
  }

  // ---- the state -------------------------------------------------------------

  _update() {
    if (!this._hass || !this._dial) return;
    let house;
    if (this._roomCfg) {
      // The room dial: one record for all the room's valves, and a house record with that record as
      // its thermostat, so that lampHouseState gives the word. The mode is 'off' only when every
      // device with a target is off.
      const room = lampClimateRoom(this._hass, this._roomCfg);
      this._room = room;
      const rec = lampClimateRoomControl(room);
      rec.action = room.action;
      rec.modes = [];
      rec.presets = [];
      rec.preset = null;
      house = { thermostat: Object.assign({}, rec, { ok: room.devices.some(function (d) { return d.ok; }),
        mode: room.target.kind === 'off' ? 'off' : 'heat' }), hot_water: null, zones: [], heating: room.heating };
      this._t = rec;
    } else {
      house = lampHeatingHouse(this._hass, this._houseCfg);
      this._t = house.thermostat;
    }
    this._house = house;
    this._w = house.hot_water;
    // The device has the new target: the wait is over.
    if (this._pending && this._pending.sent && this._t && this._t.target === this._pending.v) this._pending = null;
    const t = this._t, w = this._w;
    const key = JSON.stringify([this._room ? this._room.target.kind : null, t && [t.ok, t.mode, t.action, t.current, t.target, t.low, t.high, t.preset, t.modes, t.presets, t.min, t.max],
      w && [w.ok, w.mode, w.modes, w.current], house.zones.map(function (z) { return [z.id, z.ok, z.action, z.current, z.target]; })]);
    if (key === this._key) return;
    this._key = key;
    this._drawDial();
    this._rest.innerHTML = this._html();
  }

  _drawDial() {
    const t = this._t, d = this._dial, st = lampHouseState(this._house);
    const lit = st.state === 'heating' || st.state === 'cooling';
    const word = d.querySelector('[data-state]');
    word.textContent = st.word;
    word.style.color = lit ? 'rgb(' + lampHouseColour(st.state, this._colours) + ')' : 'var(--lamplight-ink-soft)';
    const live = this._live();
    d.toggleAttribute('data-off', !live);
    d.querySelectorAll('.td-btn').forEach(function (b) { b.disabled = !live; });
    const fill = d.querySelector('[data-fill]'), knob = d.querySelector('[data-knob]'), cur = d.querySelector('[data-cur]');
    const tgt = d.querySelector('[data-target]'), now = d.querySelector('[data-now]');
    const fmt = function (v) { return (Math.round(v * 10) / 10).toFixed(1); };
    if (t && t.kind === 'single') {
      const v = this._shown(), a = this._ang(t, v), D = LAMP_TSD_DIAL;
      this._paintFill(a, lit ? st.state : 'idle');
      const k = this._pt(a);
      knob.setAttribute('cx', k[0].toFixed(2)); knob.setAttribute('cy', k[1].toFixed(2));
      knob.style.display = '';
      fill.style.display = '';
      tgt.innerHTML = fmt(v) + '<i>°</i>';
    } else {
      knob.style.display = 'none';
      fill.style.display = 'none';
      tgt.innerHTML = t && t.kind === 'range' ? fmt(t.low) + '–' + fmt(t.high) + '<i>°</i>' : '—';
    }
    if (t && !isNaN(t.current)) {
      const c = this._pt(this._ang(t, t.current));
      cur.setAttribute('cx', c[0].toFixed(2)); cur.setAttribute('cy', c[1].toFixed(2));
      cur.style.display = '';
      // The room sheet's Now already says the reading.
      now.textContent = this._roomCfg ? '' : 'House ' + fmt(t.current) + '°';
    } else {
      cur.style.display = 'none';
      now.textContent = '';
    }
  }

  _html() {
    if (this._roomCfg) return '';
    const t = this._t, w = this._w, self = this;
    const btn = function (kind, v, label, on, off) {
      return "<div class='td-mode' role='button' tabindex='0' data-kind='" + kind + "' data-v='" + lampEsc(v) + "'" +
        " aria-pressed='" + !!on + "'" + (off ? " aria-disabled='true'" : '') + '>' + lampEsc(label) + '</div>';
    };
    let s = '';
    if (t) {
      // The thermostat's own modes, in the order of LAMP_HOUSE_MODE_WORDS.
      const order = Object.keys(LAMP_HOUSE_MODE_WORDS);
      const modes = t.modes.slice().sort(function (a, b) {
        const i = order.indexOf(a), j = order.indexOf(b);
        return (i < 0 ? 99 : i) - (j < 0 ? 99 : j);
      });
      const boost = t.presets.indexOf('boost') >= 0;
      s += "<div class='td-lbl'>Mode</div><div class='td-seg'>" +
        modes.map(function (m) { return btn('mode', m, lampHouseWord(LAMP_HOUSE_MODE_WORDS, m), t.mode === m && t.preset !== 'boost', !t.ok); }).join('') +
        (boost ? btn('boost', 'boost', 'Boost', t.preset === 'boost', !t.ok || t.mode === 'off') : '') + '</div>';
    }
    if (w) {
      const tank = !isNaN(w.current) ? '<span>Tank ' + Math.round(w.current) + '°</span>' : '';
      s += "<div class='td-lbl td-hw'>Hot water" + tank + '</div>';
      if (w.modes.length && w.features.operation) {
        s += "<div class='td-seg'>" + w.modes.map(function (m) {
          return btn('water', m, lampHouseWord(LAMP_HOUSE_WATER_WORDS, m), w.mode === m, !w.ok);
        }).join('') + '</div>';
      } else {
        s += "<div class='td-zone' style='grid-template-columns:1fr'><div class='vv'>" +
          lampEsc(w.ok ? lampHouseWord(LAMP_HOUSE_WATER_WORDS, w.mode) : 'Not answering') + '</div></div>';
      }
    }
    const zones = this._house.zones;
    if (zones.length) {
      s += "<div class='td-lbl'>Zones</div>" + zones.map(function (z) {
        const c = self._zoneCfg.filter(function (x) { return x.entity === z.id; })[0] || {};
        const name = lampEntityName(self._hass, z.id, c.name, [{ type: 'area' }]);
        const on = z.heating === true;
        const dot = on ? 'rgb(' + self._colours.heating + ');box-shadow:0 0 6px rgba(' + self._colours.heating + ',0.8)' : 'rgba(255,255,255,0.25)';
        const set = z.kind === 'single' && z.mode !== 'off' ? '<b>set ' + (Math.round(z.target * 10) / 10) + '°</b>' : (z.mode === 'off' ? '<b>off</b>' : '');
        return "<div class='td-zone'><i style='background:" + dot + "'></i><div class='nm'>" + lampEsc(name) + '</div>' +
          "<div class='vv'>" + (isNaN(z.current) ? '—' : (Math.round(z.current * 10) / 10) + '°') + set + '</div></div>';
      }).join('');
    }
    return s;
  }
}

customElements.define('lamplight-thermostat-detail', LampThermostatDetail);

window.customCards = window.customCards || [];
window.customCards.push({
  type: 'lamplight-thermostat-detail',
  name: 'Lamplight Thermostat Detail',
  description: 'The #heating sheet body: the dial for the target, the mode, the hot water and the zones.',
  preview: false
});
