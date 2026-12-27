// lamplight-house-climate-detail. The #heating sheet body.
//
// THE DECISION (4 Dec 2026, design-docs/heating_panel_options.html, control A "The Dial"). The
// sheet header is the house plate at full size (the `house` form of 94-popup.js). The body holds:
//   the dial      (only with a `thermostat`, or `climate` for a room) 270 degrees from the bottom left, the target as the knob and the fill, the house
//                 temperature as a small dot on the track. The state word, the target and the
//                 house reading stand in the middle; a − and a + button stand at the bottom.
//                 Drag the ring, or tap the buttons. The card sends the target `send_delay_ms`
//                 after the last change, so a run of taps is one call
//   the mode      the thermostat's own HVAC modes in household words (Schedule, On, Off), and
//                 Boost when the thermostat has a `boost` preset
//   hot water     only with a `hot_water` entity. Its own modes as buttons; "Tank 52°" only when
//                 it reports a current temperature
//   house modes   only with a `modes` entity (kinds 2 and 3), above the rows
//   settings      the mode, the hot water and the tank are in one shaded box with a name (H1, 19c-settings-box.js). It
//                 is closed at first in every home: people change a temperature more often than a mode (the household,
//                 23 December 2026, in place of C2, a box that was always open with no `air:`)
//   notes         a clash of one outdoor unit, and a unit that works against the heating of its room for 10
//                 minutes: one note names all the rooms (V1)
//   air           one row for each air conditioner, of `air:` or in `rooms:`. A tap on its name opens its settings in
//                 the row, one at a time (U1, 19d-air-controls.js). All the boxes close with the pop-up
//   zones         one row for each zone or room, when the config gives them: the name, the reading and
//                 a stepper that sets its target (phase 14 step A4)
//
// The words of a track take two rows at most, then More (L4, 19-mode-button.js).
//
// THE ONE STEPPER (A4, design-docs/heating_a4_design.html, 6 and 18 Dec 2026; 18-stepper.js). The dial's
// − and + take the 32px rings, the target takes figure F2, and under the target lies the foot line, lit
// while the house heats or cools. A zone row is M2j: a hairline at the top; while the zone heats or cools,
// one smooth line of light along the top, a wash from the top right and the foot line under its figure.
// The name and the reading sit on the figure's baseline (F2 Common Baseline). The light fades
// in and out over 600ms. The selected mode has the light of G12 Bloom (19c-settings-box.js).
//
// THE STATE IS READ, NEVER CALCULATED. While a new target waits to be sent, the word in the
// middle stays what the device reports; the device tells the card when it starts to heat.
//
// TWO TARGETS (phase 14 step B, design-docs/heating_range_options.html rev 5, 20 Dec 2026; 18b-range.js).
// A thermostat in a range mode (heat_cool) has two knobs on the ring, and the fill lies between them in the
// state's colours (option 1 "The Band"). The selected knob is white, the other grey. The middle has two
// figures, "Heat to" and "Cool to": a tap selects one, and − and + change it. A drag moves the knob nearer
// to the finger. The two stop 1.5° apart (3°F) and never push each other. A zone in a range mode has the
// same two figures in its row, "Heat" and "Cool", and the reading moves under the name (the row is 64px).
// The light of the two figures is 5E, 5H and 5J (18b-range.js).
//
// THE GLOW FROM THE MIDDLE (option 1B "From the Middle"). While the house heats or cools, a soft glow
// in the state's colour lies in the middle of the dial, behind the words, with one target or two: a
// Gaussian, 212px wide, 20% at its centre. It fades in and out over 600ms.
// A second, round glow lies behind the figure that works. Two targets have it from 18b-range.js. One target has it
// too since 23 Dec 2026: with the middle glow alone, that dial was faint beside the other (the household, choice 3
// "Two Glows, as the Range"). It is 201 x 137px, 30% at its centre: wider and softer, because the figure is wider.
//
// THE TANK TARGET (question D). When the tank takes a target, a row under the hot water modes sets it:
// "Tank", the reading and a stepper. It has no light: a tank does not report when it heats. The tank's
// own limits apply.
//
// THE ROOM DIAL (4 Dec 2026, design-docs/heating_rooms_options.html rev 4, option C "The Dial, If You
// Want It"; master design row 205). With `climate:` in place of `thermostat:`, the card drives a
// room's own zone or valves: lamplight-climate-detail puts it in the room sheet for `control: dial`.
// The dial sets every active valve to one target (lampClimateRoomSetCalls). The middle has no house
// or room line, because the sheet's Now already gives the reading, and there are no mode buttons.
//
// THE ROWS OF A ROOM IN TWO ZONES (20 Dec 2026, design-docs/heating_zone_names_options.html, option F "A
// Row for Each Zone"). With `room_zones: true`, which only lamplight-climate-detail sets, the card is just
// its zone rows, in the order of the config. Each row says what its zone does under the name (the flame and
// "Heating", "Resting", "Off", "Not answering") in place of the reading, and a quiet line under the rows
// says that a change is for the whole zone. A name that does not fit wraps.
//
// THE FILL (4 Dec 2026, design-docs/dial_gradient_options.html rev 5, option 6 "Ember to Amber, Blue to
// Sky, Soft Halo"; Law 02.2 names the dial's fill as an exception). The fill is a gradient along its
// length, from the start to the knob: ember to amber while it heats, sky blue to light blue otherwise.
// It is drawn as short arcs, one every 2 degrees, because SVG has no gradient that follows a curve.
// A soft halo lies on both sides of the stroke in every state: two blurred copies of the fill, a close
// one and a wide one, so that the light falls away with no edge.
//
// Configuration: the same `system`, `thermostat`, `hot_water`, `zones`, `rooms`, `modes`, `air` and `outdoor` as
// lamplight-house-climate (05-heating.js), and
//   climate         a room's zone or valves (one entity or a list), in place of `thermostat`
//   temperature     with `climate`: the room sensor, for the dot on the track
//   settings_title  the name of the box. Default "Heating settings", "Thermostat settings" when the thermostat can
//                   also cool, or "Air conditioner settings" when it is the unit of a ducted home
//   heating_color, cooling_color, idle_color, send_delay_ms,
//   dial_heating_colors, dial_idle_colors                     see 01-defaults.js

const LAMP_TSD_CSS = '<style>' +
  '.td{font-family:var(--primary-font-family, Roboto, Noto, sans-serif);color:#fff;line-height:1.25}' +
  '.td-ctl{display:flex;justify-content:center;padding:4px 0 0;user-select:none;-webkit-user-select:none}' +
  '.td-dial{position:relative;width:268px;height:268px;touch-action:none}' +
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
  '.td-lbl{font-size:var(--lamplight-t-label);font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--lamplight-ink-quiet);padding:22px 2px 10px;line-height:1}' +
  '.td-hw{display:flex;justify-content:space-between;align-items:baseline}' +
  '.td-hw span{font-size:var(--lamplight-t-state);font-weight:400;letter-spacing:0;text-transform:none;color:var(--lamplight-ink-soft);padding-right:2px}' +
  // A zone row (M2j): the name, the reading and a stepper, 58px tall. The name and the reading sit 1.7px
  // lower, on the figure's baseline (F2 Common Baseline).
  '.td-zr{position:relative;display:grid;grid-template-columns:1fr auto auto;align-items:center;height:58px;box-sizing:border-box;padding:0 2px}' +
  '.td-zr .nm{position:relative;top:1.7px;font-size:var(--lamplight-t-body);color:var(--lamplight-ink-mid);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
  '.td-zr .rd{position:relative;top:1.7px;margin-left:10px;font-size:var(--lamplight-t-body);font-variant-numeric:tabular-nums;color:var(--lamplight-ink-strong);white-space:nowrap}' +
  '.td-zr .rd b{font-weight:400;font-size:var(--lamplight-t-state);color:var(--lamplight-ink-quiet);margin-left:6px}' +
  '.td-zr .zs{display:flex;align-items:center;gap:4px;margin-left:10px;user-select:none;-webkit-user-select:none}' +
  '.td-zb{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;' +
    'font:300 20px/1 var(--primary-font-family, Roboto, sans-serif);-webkit-tap-highlight-color:transparent;touch-action:manipulation}' +
  lampStepRingCss('.td-zb') +
  '.td-zb[disabled]{opacity:.35;cursor:default}' +
  '.td-zv{min-width:48px;text-align:center;font-size:var(--lamplight-t-room);font-weight:300;line-height:1;color:var(--lamplight-ink-strong);font-variant-numeric:tabular-nums;white-space:nowrap}' +
  '.td-zv i{font-style:normal;font-size:var(--lamplight-t-state);opacity:.8;vertical-align:top;margin-left:1px}' +
  // The rows of a room in two zones: two lines of text, and text wraps.
  '.td[data-room] .td-zr{height:auto;min-height:58px;padding:5px 2px;grid-template-columns:minmax(0,1fr) auto auto}' +
  '.td[data-room] .td-zr .nm{white-space:normal;overflow:visible;line-height:1.3}' +
  // An air conditioner in a house (U1): the name opens its settings. Text wraps, and the row grows.
  '.td-zr[data-air]{height:auto;min-height:58px;padding:5px 2px;grid-template-columns:minmax(0,1fr) auto auto}' +
  '.td-zr[data-air] .nm{white-space:normal;overflow:visible;line-height:1.3}' +
  '.td-nb{display:inline-flex;align-items:center;gap:5px;max-width:100%;margin:0;padding:0;border:0;background:none;font:inherit;line-height:1.3;color:inherit;text-align:left;cursor:pointer;overflow-wrap:anywhere;-webkit-tap-highlight-color:transparent}' +
  '.td-nb svg{flex:none;color:var(--lamplight-ink-quiet)}' +
  '.td-nb:focus-visible{outline:2px solid rgba(255,255,255,.4);outline-offset:3px;border-radius:4px}' +
  // The settings of the heating in their box (H1).
  '.sb-b .td-lbl{padding:4px 2px 8px}.sb-b .sb-t+.td-lbl{padding-top:18px}.sb-b [data-rest]:not(:empty){padding-bottom:12px}.sb-b .td-tank{margin-top:14px;padding:0;margin-bottom:-12px}' +
  // The fan speed in the place of the target: a word, that may wrap.
  '.td-zv.td-zw{min-width:56px;max-width:92px;margin:0 -4px;font-size:var(--lamplight-t-body);font-weight:400;line-height:1.2;white-space:normal;overflow-wrap:break-word}' +
  '.td-zst{display:flex;align-items:flex-start;margin-top:1px;font-size:var(--lamplight-t-state);line-height:1.35;color:var(--lamplight-ink-quiet)}' +
  '.td-zq{font-size:var(--lamplight-t-state);line-height:1.4;color:var(--lamplight-ink-quiet);padding:8px 2px 0}' +
  // Two targets (step B): the two figures, and a zone row with the reading under the name, 64px tall.
  lampRangeCss() +
  // A long name takes a second line, hyphenated (text may wrap, d-225): the row grows.
  '.td-zr[data-range]{height:auto;min-height:64px;padding:5px 2px;grid-template-columns:minmax(0,1fr) auto auto}' +
  '.td-zr[data-range] .nm{top:0;white-space:normal;overflow:visible;text-overflow:clip;line-height:1.3;hyphens:auto;-webkit-hyphens:auto;overflow-wrap:break-word}' +
  '.td-zr[data-range] .rd{display:none}' +
  '.td-zr[data-range] .zs{gap:2px;margin-left:8px}' +
  '.td-zrd{font-size:var(--lamplight-t-state);color:var(--lamplight-ink-soft);font-variant-numeric:tabular-nums}' +
  '.td-target{position:relative;isolation:isolate}' +
  '.td-target::before,.td-target::after{content:"";position:absolute;z-index:-1;left:50%;top:50%;width:201px;height:137px;margin:-68.5px 0 0 -100.5px;' +
    'pointer-events:none;opacity:0;transition:opacity ' + LAMP_RANGE_FADE_MS + 'ms ease}' +
  '.td-target::before{background:var(--td-round-heating)}.td-target::after{background:var(--td-round-cooling)}' +
  '.td-target[data-lit=heating]::before,.td-target[data-lit=cooling]::after{opacity:1}' +
  '.td-glow{position:absolute;left:28px;top:28px;width:212px;height:212px;pointer-events:none;opacity:0;transition:opacity ' + LAMP_RANGE_FADE_MS + 'ms ease}' +
  '.td-tank{margin-top:8px}' +
  '</style>';

// The dial: 268 x 268, the ring at r 112, 270 degrees clockwise from 135 (the bottom left).
const LAMP_TSD_DIAL = { size: 268, c: 134, r: 112, a0: 135, span: 270 };
// The colour of the house temperature dot on the track.
const LAMP_TSD_NOW_RGB = '120,190,255';
// The halo: [blur in px, opacity] for the close copy and the wide copy (option 6, matched to the
// household's reference picture, then A Dial With Depth's halo halved).
// 18 Dec 2026: half the bloom (it was 3px 45% and 10px 60%); the svg no longer clips it.
const LAMP_TSD_HALO = [[3, 0.45], [8, 0.30]];
// The blur's area: the whole dial and this many px on each side. An area sized from the fill is too narrow
// when the target is low, and it cut the halo with a hard line.
const LAMP_TSD_HALO_PAD = 32;
// One arc of the fill for each this many degrees.
const LAMP_TSD_STEP = 2;
// The glow from the middle (1B): its peak alpha. The dial knob that is not selected.
const LAMP_TSD_GLOW = 0.20;
// The round glow behind the one target: its peak alpha.
const LAMP_TSD_ROUND = 0.30;
const LAMP_TSD_KNOB_DIM = 'rgb(176,178,186)';

// The glow from the middle: a Gaussian on a 212px disc that ends at 0 at the disc's edge.
function lampTsdGlow(rgb) {
  const s = [], z = Math.exp(-4);
  for (let i = 0; i <= 24; i++) {
    const x = i / 24, g = (Math.exp(-4 * x * x) - z) / (1 - z);
    s.push('rgba(' + rgb + ',' + (LAMP_TSD_GLOW * g).toFixed(4) + ') ' + (x * 100).toFixed(1) + '%');
  }
  return 'radial-gradient(closest-side ellipse, ' + s.join(', ') + ')';
}

// A colour on a list of colours spaced evenly from 0 to 1. Each colour is [r, g, b].
function lampTsdAlong(list, k) {
  if (list.length === 1) return list[0];
  const x = Math.max(0, Math.min(1, k)) * (list.length - 1), i = Math.min(list.length - 2, Math.floor(x)), f = x - i;
  return list[i].map(function (v, j) { return Math.round(v + (list[i + 1][j] - v) * f); });
}

class LampHouseClimateDetail extends HTMLElement {

  static getStubConfig() {
    return { system: 'thermostat', thermostat: '' };
  }

  setConfig(config) {
    // The room dial is made by the room sheet with `climate`: it has no `system`.
    const roomIds = config ? lampIdList(config.climate) : [];
    const heating = roomIds.length ? null : lampHeatingConfig(config);
    // The dashboard's values for the keys that this card does not have (04h-dashboard.js).
    this._given = config;
    this._dash = this._hass ? lampDashSig('house-climate-detail', config, this, this._hass) : '';
    if (this._hass) config = lampDashFill('house-climate-detail', config, this, this._hass);
    this._config = config;
    // The room dial: a room's own devices, not the house.
    this._roomCfg = roomIds.length ? { climate: roomIds, area: config.area || null, temperature: config.temperature || null } : null;
    this._zoneCfg = heating ? heating.zones : [];
    this._roomZones = config.room_zones === true;   // the rows of a room in two zones (option F)
    this._modesId = heating ? heating.modes : null;
    this._houseCfg = {
      thermostat: heating ? heating.thermostat : null,
      hot_water: config.hot_water || null,
      zones: this._zoneCfg.map(function (z) { return z.entity; }),
      noun: heating ? heating.noun : 'zones',
      entries: this._zoneCfg,
      air: heating ? heating.air : [],
      outdoor: heating ? heating.outdoor : []
    };
    if (this._watch) this._watch.stop();
    this._watch = new LampAirWatch(function () { self._key = null; self._update(); });
    this._acs = {};             // the controls of each air conditioner, by entity ID
    this._rows = [];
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
    const self = this;
    this._delay = lampOpt('thermostat', config, 'send_delay_ms');
    this._pending = null;       // { v, sent, at } while a new target waits or is on its way
    this._zp = {};              // the same for each zone's stepper, by entity ID
    this._zt = {};              // each zone's send timer
    this._zrows = {};           // each zone's row, kept between redraws so that its light can fade
    this._wp = null;            // the tank's new target while it waits or is on its way
    // The dial's two targets (step B): the selected figure and the values that wait.
    this._rc = new LampRangeCtl({ delay: this._delay, dev: function () { return self._t; }, paint: function () { self._drawDial(); },
      send: function (lo, hi) {
        const calls = self._roomCfg ? lampClimateRoomRangeCalls(self._room, lo, hi) : [lampClimateRangeCall(self._t, lo, hi)];
        calls.forEach(function (c) { if (c) self._hass.callService(c.domain, c.service, c.data); });
      } });
    this._key = null;
    this._render();
  }

  // The room sheet of a room with two systems sets `systems` before each `hass`: the records of its two rows
  // (lampTwoHeatRow, lampTwoAirRow), in place of the zones.
  set hass(hass) { this._hass = hass; this._share(); this._update(); }

  // A new setup when the dashboard's values changed. True: it was made.
  _share() {
    if (lampDashSig('house-climate-detail', this._given, this, this._hass) === this._dash) return false;
    this._flush();
    this.setConfig(this._given);
    return true;
  }

  getCardSize() { return 8; }

  disconnectedCallback() {
    // A target that waits is sent now: closing the sheet must not lose it.
    this._flush();
    this._watch.stop();
    if (this._ro) { this._ro.disconnect(); this._ro = null; }
  }

  // Send each target that waits.
  _flush() {
    if (this._timer) { clearTimeout(this._timer); this._timer = null; this._send(); }
    const self = this;
    Object.keys(this._zt).forEach(function (id) { if (self._zt[id]) { clearTimeout(self._zt[id]); self._zt[id] = null; self._zSend(id); } });
    this._rc.flush();
    Object.keys(this._zrows).forEach(function (id) { if (self._zrows[id].rc) self._zrows[id].rc.flush(); });
    if (this._wt) { clearTimeout(this._wt); this._wt = null; this._wSend(); }
    const acs = this._acs;
    Object.keys(acs).forEach(function (id) { acs[id].flush(); });
    if (this._duct) this._duct.flush();
  }

  connectedCallback() {
    if (this._hass && this._share()) return;   // the new setup comes back here
    // The sheet opens hidden, with no width: draw the light again when it has one.
    if (this._ro || !this._dial || typeof ResizeObserver !== 'function') return;
    const self = this;
    if (this._hass) { this._key = null; this._update(); }   // the watch starts again
    this._ro = new ResizeObserver(function () {
      // No width: the pop-up closed. It keeps its cards, so the boxes are closed here.
      if (!self._body.clientWidth) { self._closeBoxes(); return; }
      requestAnimationFrame(function () { self._sizeBoxes(); self._paintLights(); });
    });
    this._ro.observe(this._dial);
    this._ro.observe(this._zonesEl);
    this._ro.observe(this._rest);
    this._ro.observe(this._body);
  }

  _render() {
    const self = this;
    if (this._ro) { this._ro.disconnect(); this._ro = null; }
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = '';
    const card = document.createElement('ha-card');
    // The flat shell of every pop-up body: the sheet sits on the pop-up ground.
    [['background', 'transparent'], ['border', 'none'], ['border-radius', '0'],
     ['box-shadow', 'none'], ['backdrop-filter', 'none'], ['-webkit-backdrop-filter', 'none']
    ].forEach(function (p) { card.style.setProperty(p[0], p[1], 'important'); });
    card.style.padding = '2px 2px ' + LAMP_CLIMATE_FOOT;
    card.style.boxSizing = 'border-box';
    card.style.display = 'block';
    card.style.textAlign = 'left';
    if (this._roomZones) card.style.padding = '0';   // the rows start where the sheet's eyebrow starts
    const D = LAMP_TSD_DIAL, P = LAMP_TSD_HALO_PAD;
    const body = document.createElement('div');
    body.className = 'td';
    if (this._roomZones) body.dataset.room = '';
    body.style.setProperty('--td-round-heating', lampRangeGauss(this._colours.heating, LAMP_TSD_ROUND));
    body.style.setProperty('--td-round-cooling', lampRangeGauss(this._colours.cooling, LAMP_TSD_ROUND));
    body.innerHTML =
      // The mark keeps a drag on the dial from pulling the pop-up down (94-popup.js).
      "<div class='td-ctl'><div class='td-dial' data-lamp-own-touch>" +
        "<div class='td-glow' data-glow='heating' style='background:" + lampTsdGlow(this._colours.heating) + "'></div>" +
        "<div class='td-glow' data-glow='cooling' style='background:" + lampTsdGlow(this._colours.cooling) + "'></div>" +
        "<svg viewBox='0 0 " + D.size + ' ' + D.size + "' width='" + D.size + "' height='" + D.size + "'>" +
          "<path data-track fill='none' stroke='rgba(255,255,255,.09)' stroke-width='10' stroke-linecap='round'/>" +
          "<defs>" + LAMP_TSD_HALO.map(function (h, i) {
            return "<filter id='tsd-halo" + i + "' filterUnits='userSpaceOnUse' x='" + -P + "' y='" + -P + "' width='" + (D.size + 2 * P) + "' height='" + (D.size + 2 * P) + "'><feGaussianBlur stdDeviation='" + h[0] + "'/></filter>";
          }).join('') + '</defs>' +
          LAMP_TSD_HALO.slice().reverse().map(function (h, i) {
            return "<use href='#tsd-fill' filter='url(#tsd-halo" + (LAMP_TSD_HALO.length - 1 - i) + ")' opacity='" + h[1] + "'/>";
          }).join('') +
          "<g id='tsd-fill' data-fill><circle r='5'/></g>" +
          "<circle data-cur r='3.5' fill='rgb(" + LAMP_TSD_NOW_RGB + ")'/>" +
          "<circle data-knob r='13' fill='#fff' stroke='rgba(0,0,0,.25)' stroke-width='2'/>" +
          "<circle data-knob2 r='13' fill='" + LAMP_TSD_KNOB_DIM + "' stroke='rgba(0,0,0,.25)' stroke-width='2' style='display:none'/></svg>" +
        "<div class='td-mid'><div class='td-state' data-state></div><div class='td-target' data-target></div><div data-range style='display:none'></div>" +
          "<div class='td-now' data-now></div></div>" +
        "<div class='td-btns'><button class='td-btn' data-step='-1' aria-label='Lower'>−</button>" +
          "<button class='td-btn' data-step='1' aria-label='Raise'>+</button></div>" +
      '</div></div>' +
      "<div data-rest></div><div data-notes></div><div data-zones></div>";
    card.appendChild(body);
    this.shadowRoot.innerHTML = LAMP_TSD_CSS;
    if (!this._roomCfg) this.shadowRoot.innerHTML += '<style>' + lampLookCss() + lampBoxStepCss() + lampBoxCss() + '</style>';
    this.shadowRoot.appendChild(card);
    this._dial = body.querySelector('.td-dial');
    this._rest = body.querySelector('[data-rest]');
    this._zonesEl = body.querySelector('[data-zones]');
    this._ctlEl = body.querySelector('.td-ctl');
    this._noteEl = body.querySelector('[data-notes]');
    this._noteKey = '';
    this._body = body;
    this._zrows = {};
    this._lists = null;
    this._box = null;
    this._duct = null;
    if (!this._roomCfg) {
      // One panel for all the settings (H1), closed at first.
      const box = this._box = lampBoxMake('', function () { self._sizeBoxes(); });
      this._rest.before(box.el);
      box.body.appendChild(this._rest);
      this._boxKey = null;
    }
    this._tank = null;
    this._lrEl = body.querySelector('[data-range]');
    lampRangeBuild(this._lrEl, true, ['Heat to', 'Cool to'], { lo: this._colours.heating, hi: this._colours.cooling },
      function (end) { if (self._live()) self._rc.pick(end); });
    this._dial.querySelector('[data-track]').setAttribute('d', this._arc(D.a0, D.a0 + D.span));
    this._wire(body);
    if (this.isConnected) this.connectedCallback();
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
  // With `from`, the fill is the band of two targets, from one knob to the other: the knobs cover its
  // ends, so it has no round cap.
  _paintFill(a, state, from) {
    const D = LAMP_TSD_DIAL, g = this._dial.querySelector('[data-fill]'), list = this._grads[state] || this._grads.idle;
    const a0 = from === undefined ? D.a0 : from;
    const span = Math.max(0.01, a - a0), n = Math.max(1, Math.ceil(span / LAMP_TSD_STEP));
    const rgb = function (c) { return 'rgb(' + c.join(',') + ')'; };
    const cap = g.firstChild, p0 = this._pt(a0);
    cap.setAttribute('cx', p0[0].toFixed(2)); cap.setAttribute('cy', p0[1].toFixed(2));
    cap.setAttribute('fill', rgb(lampTsdAlong(list, 0)));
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
      const lo = isNaN(t.min) ? 7 : t.min, hi = isNaN(t.max) ? 30 : t.max, v = lo + (a - D.a0) / D.span * (hi - lo);
      if (t.kind !== 'range') { self._want(v); return; }
      // Two targets: the drag moves the knob that was nearer when it began.
      if (!self._dragEnd) {
        const s = self._rc.shown(t);
        self._dragEnd = Math.abs(a - self._ang(t, s[0])) <= Math.abs(a - self._ang(t, s[1])) ? 'lo' : 'hi';
      }
      self._rc.want(t, self._dragEnd, v);
    };
    dial.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button') || !self._live()) return;
      const b = dial.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2;
      const d = Math.hypot(x, y) * D.size / b.width;
      if (d < D.r - 34 || d > D.r + 26) return;
      drag = true;
      self._dragEnd = null;
      dial.setPointerCapture(e.pointerId);
      at(e);
    });
    dial.addEventListener('pointermove', function (e) { if (drag) at(e); });
    ['pointerup', 'pointercancel'].forEach(function (ev) { dial.addEventListener(ev, function () { drag = false; }); });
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
    if (this._t.kind === 'range') { this._rc.nudge(this._t, lampRangeWork(lampHouseState(this._house).state), n); return; }
    this._want(this._shown() + n * this._t.step);
  }

  // A new target: show it at once, send it when the changes stop.
  _want(v) {
    const t = this._t;
    const x = lampClimateSnap(t, v);
    if (this._pending && !this._pending.sent && this._pending.v === x) return;
    // The room dial keeps the zone that was pressed in the lead while the target waits (lampClimateRoomLead).
    const zone = this._roomCfg && this._room && this._room.source === 'zone' && this._room.lead ? this._room.lead.id : null;
    this._pending = { v: x, sent: false, at: Date.now(), zone: zone };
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
    if (kind === 'house') {
      const call = lampModeSetCall(this._modes, v);
      if (call) h.callService(call.domain, call.service, call.data);
    } else if (kind === 'mode' && t) {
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
    // The household's device file, when a unit is in the config: in `air:`, in a duct, or as one of the `rooms`.
    if (!this._acFile && (this._houseCfg.air.length || Object.keys(lampDuctUnits(this._zoneCfg)).length ||
      (this._houseCfg.noun === 'rooms' && lampAcAny(this._hass, this._houseCfg.zones)))) {
      const me = this;
      this._acFile = true;
      lampAcLoad(this._hass, function () { me._key = null; me._update(); });
    }
    let house;
    if (this._roomCfg) {
      // The room dial: one record for all the room's valves, and a house record with that record as
      // its thermostat, so that lampHouseState gives the word. The mode is 'off' only when every
      // device with a target is off.
      let room = lampClimateRoom(this._hass, this._roomCfg);
      if (this._pending && this._pending.zone) room = lampClimateRoomLead(room, this._pending.zone);
      this._room = room;
      const rec = lampClimateRoomControl(room);
      rec.action = room.action;
      rec.modes = [];
      rec.presets = [];
      rec.preset = null;
      house = { thermostat: Object.assign({}, rec, { ok: lampClimateControlDevices(room).some(function (d) { return d.ok; }),
        mode: room.target.kind === 'off' ? 'off' : 'heat' }), hot_water: null, zones: [], heating: room.heating };
      this._t = rec;
    } else {
      house = this.systems ? Object.assign(lampHeatingHouse(this._hass, {}), { zones: this.systems }) : lampHeatingHouse(this._hass, this._houseCfg);
      this._t = house.thermostat;
    }
    this._house = house;
    this._w = house.hot_water;
    this._modes = this._modesId ? lampModeSource(this._hass, this._modesId) : null;
    // No dial without a house thermostat (A4: a home of zones has a stepper for each zone, not a house target).
    this._ctlEl.style.display = this._roomCfg || house.thermostat ? '' : 'none';
    // The device has the new target: the wait is over.
    if (this._pending && this._pending.sent && this._t && this._t.target === this._pending.v) this._pending = null;
    this._rc.sync(this._t);
    if (this._wp && this._wp.sent && this._w && this._w.target === this._wp.v) this._wp = null;
    const zp = this._zp;
    const zt = this._zt;
    // The dial of a room is alone: no rows and no notes.
    this._rows = this.systems || this._roomCfg ? house.zones : this._rowsOf(house);
    if (!this._roomCfg) this._paintNotes(house);
    this._rows.forEach(function (z) {
      if (zp[z.id] && zp[z.id].sent && z.target === zp[z.id].v) delete zp[z.id];
      // A target of one kind does not wait for a mode that uses another kind.
      if (zp[z.id] && zp[z.id].use !== z.use) { clearTimeout(zt[z.id]); zt[z.id] = null; delete zp[z.id]; }
    });
    const t = this._t, w = this._w;
    const key = JSON.stringify([this._room ? this._room.target.kind : null, t && [t.ok, t.mode, t.action, t.current, t.target, t.low, t.high, t.preset, t.modes, t.presets, t.min, t.max],
      w && [w.ok, w.mode, w.modes, w.current, w.target, w.min, w.max], this._rows.map(function (z) { return [z.id, z.ok, z.mode, z.action, lampRoomNow(z), z.target, z.low, z.high, z.min, z.max, z.kind, z.name, z.say, z.fan, z.pct, z.clash, z.closed, z.vent]; }),
      lampDuctHouse(house) && ['fan_mode', 'swing_mode', 'swing_horizontal_mode', 'preset_mode'].map(function (k) { return this._hass.states[t.id].attributes[k]; }, this),
      this._modes && [this._modes.ok, this._modes.current, this._modes.options]]);
    if (key === this._key) return;
    this._key = key;
    this._drawDial();
    this._paintDuct();
    if (this._box) this._paintBox();
    this._paintTank();
    this._paintZones();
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
    // 1B: the glow from the middle, while the house heats or cools.
    d.querySelectorAll('[data-glow]').forEach(function (g) { g.style.opacity = g.dataset.glow === st.state ? '1' : '0'; });
    const fill = d.querySelector('[data-fill]'), knob = d.querySelector('[data-knob]'), knob2 = d.querySelector('[data-knob2]'), cur = d.querySelector('[data-cur]');
    const tgt = d.querySelector('[data-target]'), now = d.querySelector('[data-now]'), lr = this._lrEl;
    const fmt = function (v) { return (Math.round(v * 10) / 10).toFixed(1); };
    const self = this, place = function (k, a) { const p = self._pt(a); k.setAttribute('cx', p[0].toFixed(2)); k.setAttribute('cy', p[1].toFixed(2)); k.style.display = ''; };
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
      knob.setAttribute('fill', sel === 'lo' ? '#fff' : LAMP_TSD_KNOB_DIM);
      knob2.setAttribute('fill', sel === 'hi' ? '#fff' : LAMP_TSD_KNOB_DIM);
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
    lampStepFoot(d, this._foot.fig, tint, this._foot.off, this._foot.k);
    lampStepSel(d, this._white, LAMP_RANGE_FOOT, LAMP_RANGE_DIAL_K);
    lampStepChange(d, this._chg && this._chg.fig, this._chg && this._chg.tint, LAMP_RANGE_FOOT, LAMP_RANGE_DIAL_K);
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

  // ---- the zones: a stepper for each zone (A4) ---------------------------------

  // A row is made once and kept, so that its light can fade in and out. The rows follow the config: the zones or
  // the rooms, then the air conditioners of `air:`.
  _paintZones() {
    if (!this._zonesEl) return;
    const zones = this._roomCfg ? [] : this._rows, self = this, hass = this._hass;
    const lists = { zones: this._list('zones'), air: this._list('air') };
    lists.zones.el.style.display = zones.some(function (z) { return z.list !== 'air'; }) ? '' : 'none';
    lists.air.el.style.display = zones.some(function (z) { return z.list === 'air'; }) ? '' : 'none';
    lists.zones.label.textContent = this._houseCfg.noun === 'rooms' ? 'Rooms' : 'Zones';
    // The quiet line says how a zone works under a house thermostat (kind 1).
    lists.zones.quiet.style.display = !this.systems && (this._house.thermostat || this._roomZones) ? '' : 'none';
    if (!this._roomZones) lists.zones.quiet.textContent = lampDuctHouse(this._house) ? 'Each zone follows the air conditioner.' : 'Each zone heats when the house thermostat calls.';
    const fmt = function (v) { return lampDisplayNum(hass, v, 1); };
    const at = { zones: 0, air: 0 };
    zones.forEach(function (z) {
      const r = self._rowOf(z.id), name0 = z.list === 'air' ? 'air' : 'zones', host = lists[name0].rows, i = at[name0]++;
      const el = z.air || z.duct || z.box ? self._acs[z.id].box.el : r.row;
      if (host.children[i] !== el) host.insertBefore(el, host.children[i] || null);
      r.row.toggleAttribute('data-air', !!z.air || !!z.duct);
      const c = self._zoneCfg.filter(function (x) { return x.entity === z.id; })[0] || {};
      const range = z.ok && z.mode !== 'off' && z.kind === 'range';
      const live = z.ok && z.mode !== 'off' && (z.kind === 'single' || range || !!z.fan), st = lampZoneState(z);
      const tint = st === 'heating' ? 'heat' : st === 'cooling' ? 'cool' : null, sc = lampStepColours(tint);
      const name = self._roomZones ? null : lampEntityName(hass, z.id, c.name, [{ type: 'area' }]);
      const now = lampRoomNow(z), reading = isNaN(now) ? '—' : fmt(now) + '°';
      r.row.toggleAttribute('data-range', range);
      if (self._roomZones) self._paintRoomZone(r, z, c, st);
      else if (z.air || z.duct) self._paintAirName(r, z, st, reading);
      else if (range) r.nm.innerHTML = "<span lang='en'>" + lampEsc(name) + "</span><div class='td-zrd'>" + reading + '</div>';   // the reading under the name
      else r.nm.textContent = name;
      r.nm.style.color = tint ? 'var(--lamplight-ink-strong)' : '';
      r.rd.innerHTML = reading;
      const p = self._zp[z.id];
      r.zv.style.display = range ? 'none' : '';
      r.fig = r.zv;
      r.foot = undefined;
      r.white = null;
      r.chg = null;
      if (range) {
        // Two targets (step B): the two figures between − and +.
        if (!r.rc) self._rangeRow(r, z.id);
        r.rc.sync(z);
        const sh = r.rc.shown(z), work = lampRangeWork(st), o = { lo: sh[0], hi: sh[1], sel: r.rc.end(work), work: work, edit: r.rc.edits(), fmt: fmt,
          name: name || lampEntityName(hass, z.id, c.name) };
        lampRangePaint(r.lr, o);
        r.fig = r.lr._lr[work || 'lo'].v;
        r.foot = LAMP_RANGE_FOOT;
        r.white = lampRangeWhite(r.lr, o);
        r.chg = lampRangeChange(r.lr, o);
      } else {
        r.zv.classList.toggle('td-zw', !!z.fan || (!!z.closed && !self._roomZones));
        if (z.closed && !self._roomZones) r.zv.textContent = 'Closed';
        else if (z.fan) r.zv.textContent = z.fan.word;
        else r.zv.innerHTML = live ? (z.pct ? Math.round(p ? p.v : z.target) + '<i>%</i>' : fmt(p ? p.v : z.target) + '<i>°</i>') : z.mode === 'off' ? (self._roomZones ? '—' : 'Off') : '—';
        r.zv.style.color = sc ? lampStepTone(sc.p, 0.18) : '';
      }
      if (r.lr) r.lr.style.display = range ? '' : 'none';
      r.btns.forEach(function (b) { b.disabled = z.fan ? !(b.dataset.n === '1' ? z.fan.up : z.fan.down) : !live; });
      // A system with nothing to set has no stepper (d-202). It keeps its place: the row's line is drawn from it.
      r.zs.style.visibility = !live && (self.systems || (z.air && z.ok && z.mode !== 'off')) ? 'hidden' : '';
      r.tint = tint;
    });
    Object.keys(this._zrows).forEach(function (id) {
      if (zones.some(function (z) { return z.id === id; })) return;
      if (self._acs[id]) { self._acs[id].box.el.remove(); delete self._acs[id]; }
      self._zrows[id].row.remove();
      delete self._zrows[id];
    });
    this._paintLights();
  }

  // The name of a row in a room with two zones, and under it what the zone does. The mark gets a new ID each
  // time it is drawn, so the row is written only when its words change.
  _paintRoomZone(r, z, c, st) {
    const name = z.name || lampEntityName(this._hass, z.id, c.name), on = st === 'heating' || st === 'cooling', box = z.duct || z.box ? this._acs[z.id].box : null, key = JSON.stringify([name, st, z.say, box && box.can]);
    if (r.key === key) return;
    r.key = key;
    r.rd.style.display = 'none';
    const say = z.say, ink = say && this._colours[say.mark] ? 'color:rgb(' + this._colours[say.mark] + ')' : '';
    r.nm.innerHTML = (box ? this._nameButton(name, box) : lampEsc(name)) + '<div class="td-zst">' + (say ? say.mark ? lampHeatLine([say.mark], 14, [{ text: say.word, css: ink }], null, say.rgb) : lampEsc(say.word) : on
      ? lampHeatLine([st], 14, [{ text: st === 'heating' ? 'Heating' : 'Cooling', css: 'color:rgb(' + this._colours[st] + ')' }])
      : st === 'off' ? 'Off' : st === 'unavailable' ? 'Not answering' : 'Resting') + '</div>';
    r.btns.forEach(function (b) { b.setAttribute('aria-label', (b.dataset.n < 0 ? 'Lower ' : 'Raise ') + name); });
  }

  // The two figures of a zone in a range mode, made once (step B).
  _rangeRow(r, id) {
    const self = this;
    r.lr = document.createElement('div');
    r.zv.after(r.lr);
    lampRangeBuild(r.lr, false, ['Heat', 'Cool'], { lo: this._colours.heating, hi: this._colours.cooling }, function (end) { r.rc.pick(end); });
    r.rc = new LampRangeCtl({ delay: this._delay, dev: function () { return self._zone(id); }, paint: function () { self._paintZones(); },
      send: function (lo, hi) { const z = self._zone(id); self._calls(z && z.range_calls ? z.range_calls(lo, hi) : [lampClimateRangeCall(z, lo, hi)]); } });
  }

  // The light of every zone row and of the dial: drawn again when the size changes.
  _paintLights() {
    const self = this;
    Object.keys(this._zrows).forEach(function (id) {
      const r = self._zrows[id];
      lampStepRow(r.row, r.fig || r.zv, r.tint || null, r.foot);
      lampStepSel(r.row, r.white || null, LAMP_RANGE_FOOT);
      lampStepChange(r.row, r.chg && r.chg.fig, r.chg && r.chg.tint, LAMP_RANGE_FOOT);
    });
    if (this._tank && this._tank.row.isConnected) lampStepRow(this._tank.row, this._tank.zv, null);
    if (this._dial && this._tint !== undefined && this._foot) {
      lampStepFoot(this._dial, this._foot.fig, this._tint, this._foot.off, this._foot.k);
      lampStepSel(this._dial, this._white, LAMP_RANGE_FOOT, LAMP_RANGE_DIAL_K);
      lampStepChange(this._dial, this._chg && this._chg.fig, this._chg && this._chg.tint, LAMP_RANGE_FOOT, LAMP_RANGE_DIAL_K);
    }
  }

  // The row of an entity, made once.
  _rowOf(id) {
    if (this._zrows[id]) return this._zrows[id];
    const row = document.createElement('div');
    row.className = 'td-zr';
    row.innerHTML = "<div class='nm'></div><div class='rd'></div><div class='zs'><button class='td-zb' data-n='-1' aria-label='Lower'>−</button>" +
      "<div class='td-zv'></div><button class='td-zb' data-n='1' aria-label='Raise'>+</button></div>";
    const r = this._zrows[id] = { row: row, nm: row.querySelector('.nm'), rd: row.querySelector('.rd'), zv: row.querySelector('.td-zv'), zs: row.querySelector('.zs'),
      btns: row.querySelectorAll('.td-zb') };
    this._wireZone(r, id);
    return r;
  }

  // One list of rows: { el, label, rows, quiet }.
  _list(name) {
    if (!this._lists) this._lists = {};
    if (this._lists[name]) return this._lists[name];
    const l = this._lists[name] = { el: document.createElement('div'), label: document.createElement('div'), rows: document.createElement('div'), quiet: document.createElement('div') };
    l.label.className = 'td-lbl';
    l.label.textContent = 'Air conditioning';
    l.quiet.className = 'td-zq';
    l.el.appendChild(l.label); l.el.appendChild(l.rows);
    if (name === 'zones') {
      l.quiet.textContent = this._roomZones ? 'Each change is for the whole zone.' : '';
      if (this._roomZones) { l.label.style.display = 'none'; l.quiet.style.paddingTop = '6px'; }
      l.el.appendChild(l.quiet);
    }
    this._zonesEl.appendChild(l.el);
    return l;
  }

  // ---- the air conditioners (U1) ------------------------------------------------

  // The controls of one unit, made once. Its row is the head of the box that holds them.
  _airOf(id, row) {
    const self = this;
    if (this._acs[id]) return this._acs[id];
    return this._acs[id] = new LampAcControls({ box: this._rowBox(id, row), delay: this._delay, shared: true, send: function (c) { self._calls([c]); },
      changed: function () { self._key = null; self._update(); } });
  }

  // The vent of a ducted zone: its row opens in the same way.
  _ventOf(id, row) {
    const self = this;
    return this._acs[id] || (this._acs[id] = new LampVentControl({ box: this._rowBox(id, row), send: function (c) { self._calls([c]); },
      changed: function () { self._key = null; self._update(); } }));
  }

  // A row of the room sheet whose controls the sheet holds: the fan (04g-fan.js). `make(box)` makes them, once.
  rowControls(id, make) { return this._acs[id] || (this._acs[id] = make(this._rowBox(id, this._rowOf(id).row))); }

  _rowBox(id, row) {
    const self = this;
    return lampRowBoxMake(row, function (open) {
      if (!open) return;
      self._acs[id].size();
      Object.keys(self._acs).forEach(function (k) { if (k !== id) self._acs[k].reset(); });   // one is open at a time
    });
  }

  // The name of an entity of the card. With `zone`, only of a zone in the card: else null.
  _nameOf(id, zone) {
    const c = (zone ? this._zoneCfg : this._zoneCfg.concat(this._houseCfg.air)).filter(function (x) { return x.entity === id; })[0];
    if (zone && !c) return null;
    return lampEntityName(this._hass, id, c && c.name, [{ type: 'area' }]) || lampEntityName(this._hass, id, c && c.name);
  }

  // The rows to draw. A room that is an air conditioner, and each unit of `air:`, has the record of
  // lampTwoAirRow: its controls get the state first, because a fan speed that waits is theirs.
  _rowsOf(house) {
    const self = this;
    const air = function (r, list) {
      const u = r.unit, row = self._rowOf(r.id), ac = self._airOf(r.id, row.row);
      ac.paint(u);
      const fan = u.ok && u.mode === 'fan_only' && u.fan && u.fan.list.length > 1 ? Object.assign(ac.fanNow(), { nudge: function (n) { ac.fanStep(n); } }) : null;
      const h = u.humidity, o = self._config;
      const drop = isNaN(h) ? undefined : lampClimateHumidityRgb(h, lampOpt('climate', o, 'humidity_range'), o.humidity_colors || LAMP_CLIMATE_HUMIDITY_COLORS);
      return Object.assign(lampTwoAirRow(u, self._nameOf(r.id), drop, fan), { list: list, air: true, clash: lampAirClashes(house.clash, r.id) });
    };
    return house.zones.map(function (z) {
      const r = house.room_air.filter(function (x) { return x.id === z.id; })[0];
      if (r) return air(r, 'zones');
      // A room in two ducted zones: each row says what its zone does.
      if (!z.unit) return z;
      const s = self._roomZones ? lampDuctSay(z) : null;
      self._ventOf(z.id, self._rowOf(z.id).row).paint(z, !self._roomZones && lampDuctLast(house.zones, z.unit.id) === z.id);
      return Object.assign({}, z, { duct: true, name: self._nameOf(z.id), say: s ? { mark: s.mark, word: s.word + (s.limit ? ' · stops at ' + s.limit : '') } : null });
    }).concat(house.air.map(function (r) { return air(r, 'air'); }));
  }

  // The name in a row, as the button that opens the box of the row when it has something to set.
  _nameButton(name, box) {
    return box.can ? '<button type="button" class="td-nb" aria-expanded="' + box.el.hasAttribute('data-open') + '">' + lampEsc(name) + lampBoxChevron(12) + '</button>' : lampEsc(name);
  }

  // The name of a unit's row, which opens its settings. Under it stands what the light does not say: a mode with
  // no report, Dry and Fan only. In a clash each row of the outdoor unit says it.
  _paintAirName(r, z, st, reading) {
    const box = this._acs[z.id].box, range = r.row.hasAttribute('data-range');
    const say = z.mode !== 'off' && (z.clash || !z.ok || (st !== 'heating' && st !== 'cooling')) ? z.say : null;
    const key = JSON.stringify([z.name, say, box.can, range && reading]);
    if (r.key === key) return;
    r.key = key;
    const ink = say && this._colours[say.mark] ? 'color:rgb(' + this._colours[say.mark] + ')' : '';
    r.nm.innerHTML = this._nameButton(z.name, box) +
      (range ? "<div class='td-zrd'>" + reading + '</div>' : '') +
      (say ? '<div class="td-zst">' + (say.mark ? lampHeatLine([say.mark], 14, [{ text: say.word, css: ink }], null, say.rgb) : lampEsc(say.word)) + '</div>' : '');
    const name = z.name;
    r.btns.forEach(function (b) { b.setAttribute('aria-label', (b.dataset.n < 0 ? 'Lower ' : 'Raise ') + name); });
  }

  // The notes: a clash of one outdoor unit, and a unit that works against the heating (V1). They stand above the
  // lists, so that they are in view when the sheet opens.
  _paintNotes(house) {
    const units = house.air.concat(house.room_air), self = this;
    const kinds = this._watch.look(this._hass, units);
    const notes = lampAirNotes(units, house.clash, kinds, function (id, zone) { return self._nameOf(id, zone); });
    const key = JSON.stringify(notes);
    if (key === this._noteKey) return;
    this._noteKey = key;
    this._noteEl.innerHTML = notes.map(function (n) {
      return '<div class="cd-look" role="status" style="--k:rgb(' + n.rgb + ');margin:16px 2px 0"><b>' + lampEsc(n.head) + '</b><span>' + lampEsc(n.text) + '</span></div>';
    }).join('');
  }

  // ---- the heating's settings in a box (H1) --------------------------------------

  // The choices of the box: [{ kind, label, options, value, ok }].
  _choices() {
    const t = this._t, w = this._w, hm = this._modes, out = [];
    if (hm && hm.options.length) {
      out.push({ kind: 'house', label: 'Mode', value: hm.current, ok: hm.ok, options: hm.options.map(function (m) { return { value: m, word: lampModeInfo(m).word }; }) });
    }
    if (t && !this._duct) {
      const boost = t.presets.indexOf('boost') >= 0;
      out.push({ kind: 'mode', label: 'Mode', value: boost && t.preset === 'boost' ? 'boost' : t.mode, ok: t.ok,
        options: lampThermostatModes(t).map(function (m) { return { value: m, word: lampThermostatModeWord(t, m) }; }).concat(boost ? [{ value: 'boost', word: 'Boost' }] : []) });
    }
    if (w) {
      out.push({ kind: 'water', label: 'Hot water', value: w.mode, ok: w.ok, word: w.ok ? lampHouseWord(LAMP_HOUSE_WATER_WORDS, w.mode) : 'Not answering',
        options: w.modes.length && w.features.operation ? w.modes.map(function (m) { return { value: m, word: lampHouseWord(LAMP_HOUSE_WATER_WORDS, m) }; }) : [] });
    }
    return out;
  }

  // What the closed box says under its name: a mode off the schedule, and the hot water. For a ducted home, what the
  // unit does that is not as usual.
  _quiet() {
    const t = this._t, w = this._w, m = this._modes ? lampModeInfo(this._modes.current) : null, out = [];
    const unit = lampDuctHouse(this._house) ? lampAcUnit(this._hass, t.id) : null;
    if (unit) { if (unit.quiet) out.push(unit.quiet); } else if (t && t.ok && t.mode !== 'off') {
      if (t.preset && t.preset !== 'none') out.push(lampModeInfo(t.preset).word);
      else if (t.modes.indexOf('auto') >= 0 && t.mode !== 'auto') out.push('Schedule off');
    }
    if (m && this._modes.ok && !m.schedule) out.push(m.word);
    if (w && !w.ok) out.push('hot water not answering');
    if (w && w.ok) {
      if (w.mode === 'off') out.push('hot water off'); else if (!isNaN(w.current)) out.push('hot water ' + Math.round(w.current) + '°');
    }
    return lampAirFirst(out.join(' · '));
  }

  // The unit of a ducted home has a fan, swing and presets of its own, so it has the controls of an air conditioner.
  _paintDuct() {
    const on = lampDuctHouse(this._house), self = this;
    if (!on || !this._box) { if (this._duct) { this._duct.box.el.remove(); this._duct = null; } return; }
    if (!this._duct) {
      const el = document.createElement('div'), none = function () {};
      el.innerHTML = '<div class="td-lbl">Mode</div><div></div>';
      this._rest.before(el);
      this._duct = new LampAcControls({ box: { el: el, body: el.lastChild, say: none, name: none, show: none, toggle: none, size: none }, delay: this._delay,
        shared: true, fan_row: true, send: function (c) { self._calls([c]); }, changed: function () { self._key = null; self._update(); } });
    }
    this._duct.paint(lampAcUnit(this._hass, this._t.id));
  }

  _paintBox() {
    const self = this, box = this._box, list = this._choices(), t = this._t;
    box.show(list.length > 0 || !!this._duct);
    box.name(this._config.settings_title || (this._duct ? 'Air conditioner settings' : lampThermostatCools(t) ? 'Thermostat settings' : 'Heating settings'));
    box.say(this._quiet());
    const key = JSON.stringify(list.map(function (c) { return [c.kind, c.options]; }));
    if (key !== this._boxKey) {
      this._boxKey = key;
      this._rest.textContent = '';
      this._tracks = list.map(function (c) {
        const l = document.createElement('div');
        l.className = 'td-lbl td-hw';
        l.innerHTML = lampEsc(c.label) + '<span></span>';
        self._rest.appendChild(l);
        if (!c.options.length) return { say: l.querySelector('span') };
        const track = lampTrackMake(c.options, c.label, function (v) { self._press(v === 'boost' && c.kind === 'mode' ? 'boost' : c.kind, v); });
        self._rest.appendChild(track);
        return { track: track, say: l.querySelector('span') };
      });
    }
    const w = this._w, tank = w && !isNaN(w.current) && !this._tankOn() ? 'Tank ' + Math.round(w.current) + '°' : '';
    list.forEach(function (c, i) {
      const e = self._tracks[i];
      e.say.textContent = c.kind !== 'water' ? '' : e.track ? tank : c.word + (tank ? ' · ' + tank : '');
      if (!e.track) return;
      lampTrackSet(e.track, c.value);
      // Boost needs a thermostat that is on.
      if (c.kind === 'mode') e.track.querySelectorAll('.sb-m').forEach(function (b) {
        const o = c.options[b.dataset.i], no = !!o && o.value === 'boost' && t.mode === 'off';
        b.setAttribute('aria-disabled', String(no));
        b.style.opacity = no ? '.4' : '';
      });
      e.track.style.opacity = c.ok ? '' : '.4';
      e.track.style.pointerEvents = c.ok ? '' : 'none';
    });
    if (this._tank && !this._tankOn()) this._tank.row.remove();
    this._sizeBoxes();
  }

  _sizeBoxes() {
    const acs = this._acs;
    if (this._duct) this._duct.size();
    if (this._box) {
      this._box.size();
      (this._tracks || []).forEach(function (e) { if (e.track) lampModeLayout(e.track, !!e.track._open); });
    }
    Object.keys(acs).forEach(function (id) { acs[id].size(); });
  }

  // The pop-up closed: every box is closed the next time (the household, 22 December 2026).
  _closeBoxes() {
    const acs = this._acs;
    if (this._box) this._box.toggle(false);
    if (this._duct) this._duct.reset();
    (this._tracks || []).forEach(function (e) { if (e.track && e.track._open) { e.track._open = false; e.track._w = 0; } });
    Object.keys(acs).forEach(function (id) { acs[id].reset(); });
  }

  _zone(id) {
    return this._rows && this._rows.filter(function (z) { return z.id === id; })[0] || null;
  }

  _wireZone(r, id) {
    const self = this;
    r.btns.forEach(function (b) {
      const n = Number(b.dataset.n);
      let hold = null;
      const stop = function () { clearTimeout(hold); hold = null; };
      b.addEventListener('pointerdown', function (e) {
        if (b.disabled) return;
        e.preventDefault();
        self._zNudge(id, n);
        hold = setTimeout(function rep() { self._zNudge(id, n); hold = setTimeout(rep, 140); }, 450);
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, stop); });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); self._zNudge(id, n); }
      });
    });
  }

  _zNudge(id, n) {
    const z = this._zone(id), r = this._zrows[id];
    if (z && z.fan) { z.fan.nudge(n); return; }
    if (z && z.ok && z.mode !== 'off' && z.kind === 'range' && r && r.rc) { r.rc.nudge(z, lampRangeWork(lampZoneState(z)), n); return; }
    if (!z || !z.ok || z.mode === 'off' || z.kind !== 'single') return;
    const p = this._zp[id];
    this._zWant(id, (p ? p.v : z.target) + n * z.step);
  }

  // A new target for one zone: show it at once, send it when the presses stop.
  _zWant(id, v) {
    const z = this._zone(id);
    if (!z) return;
    const x = lampClimateSnap(z, v), p = this._zp[id];
    if (p && !p.sent && p.v === x) return;
    this._zp[id] = { v: x, sent: false, use: z.use };
    clearTimeout(this._zt[id]);
    const self = this;
    this._zt[id] = setTimeout(function () { self._zt[id] = null; self._zSend(id); }, this._delay);
    this._paintZones();
  }

  _calls(list) {
    const h = this._hass;
    list.forEach(function (c) { if (c) h.callService(c.domain, c.service, c.data); });
  }

  _zSend(id) {
    const p = this._zp[id], z = this._zone(id);
    if (!p || p.sent || !this._hass || !z) return;
    p.sent = true;
    if (p.v === z.target) { delete this._zp[id]; this._paintZones(); return; }
    this._calls(z.calls ? z.calls(p.v) : [lampClimateSetCall(z, p.v)]);
    // If the zone does not report the new target in 5 s, the stepper goes back to what it reports.
    const self = this;
    setTimeout(function () { if (self._zp[id] === p) { delete self._zp[id]; self._paintZones(); } }, 5000);
  }

  // ---- the tank target (step B, question D) ----------------------------------

  // True when the tank takes a target that the card can set.
  _tankOn() {
    const w = this._w;
    return !!w && w.ok && w.features.target && !isNaN(w.target);
  }

  // The tank row, made once and put after the hot water buttons each time they are drawn.
  _paintTank() {
    if (this._roomCfg || !this._tankOn()) return;
    const w = this._w, hass = this._hass, self = this;
    if (!this._tank) {
      const row = document.createElement('div');
      row.className = 'td-zr td-tank';
      row.innerHTML = "<div class='nm'>Tank</div><div class='rd'></div><div class='zs'><button class='td-zb' data-n='-1' aria-label='Lower the tank target'>−</button>" +
        "<div class='td-zv'></div><button class='td-zb' data-n='1' aria-label='Raise the tank target'>+</button></div>";
      this._tank = { row: row, rd: row.querySelector('.rd'), zv: row.querySelector('.td-zv') };
      row.querySelectorAll('.td-zb').forEach(function (b) {
        const n = Number(b.dataset.n);
        let hold = null;
        const stop = function () { clearTimeout(hold); hold = null; };
        b.addEventListener('pointerdown', function (e) {
          e.preventDefault();
          self._wNudge(n);
          hold = setTimeout(function rep() { self._wNudge(n); hold = setTimeout(rep, 140); }, 450);
        });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, stop); });
        b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); self._wNudge(n); } });
      });
    }
    const fmt = function (v) { return lampDisplayNum(hass, v, 1); };
    this._tank.rd.textContent = isNaN(w.current) ? '' : fmt(w.current) + '°';
    this._tank.zv.innerHTML = fmt(this._wp ? this._wp.v : w.target) + '<i>°</i>';
    if (this._tank.row.parentNode !== this._rest) this._rest.appendChild(this._tank.row);
    lampStepRow(this._tank.row, this._tank.zv, null);
  }

  _wNudge(n) {
    const w = this._w;
    if (!this._tankOn()) return;
    const x = lampClimateSnap(w, (this._wp ? this._wp.v : w.target) + n * w.step);
    if (this._wp && !this._wp.sent && this._wp.v === x) return;
    this._wp = { v: x, sent: false };
    clearTimeout(this._wt);
    const self = this;
    this._wt = setTimeout(function () { self._wt = null; self._wSend(); }, this._delay);
    this._paintTank();
  }

  _wSend() {
    const p = this._wp, w = this._w, self = this;
    if (!p || p.sent || !this._hass || !w) return;
    p.sent = true;
    if (p.v === w.target) { this._wp = null; this._paintTank(); return; }
    const call = lampWaterSetCall(w, p.v);
    if (call) this._hass.callService(call.domain, call.service, call.data);
    // If the tank does not report the new target in 5 s, the row goes back to what it reports.
    setTimeout(function () { if (self._wp === p) { self._wp = null; self._paintTank(); } }, 5000);
  }
}

customElements.define('lamplight-house-climate-detail', LampHouseClimateDetail);

window.customCards = window.customCards || [];
window.customCards.push({
  type: 'lamplight-house-climate-detail',
  name: 'Lamplight House Climate Detail',
  description: 'The #heating sheet body: the dial for the target, the mode, the hot water and the zones.',
  preview: false
});
