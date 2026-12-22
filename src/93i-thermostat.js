// lamplight-thermostat. The house's heating on the Overview.
//
// THE DECISION (4 Dec 2026, design-docs/heating_panel_options.html, rev 5: Panel 2 "A Row Like the
// Rooms" with option 4's picture). One panel between Rooms and House Scenes. The room Climate cards
// stay: this panel is the house controller, not a room (04-climate-source.js, ROLES).
//
//   left    the house temperature as the numeral, and the state word under it. With no thermostat the
//           numeral is the mean of the zones and says `avg`, and the word names what happens: "Upstairs
//           heating", "Heating and cooling", "Resting" (A4, 93h-house.js)
//   right   the readings: the target ("set to"), the hot water, and the mode only off the schedule,
//           with its own icon and no caption. On the schedule a small clock stands beside "set to"
//           (A4 revision 12, M4 and S2). Zones and rooms show nothing on the schedule (S3)
//   corner  the house plate at the top right, where the panel's light comes from (Law 05), so the
//           light has a source you can see. No glyph in the eyebrow and no glow on the numeral:
//           the plate is the light
//   foot    one chip for each zone or room, when the config gives them. One that heats or cools is a
//           glowing chip, warm or cold (C6, A4 revision 7 and 9); the others are quiet and solid. No
//           dots. Two lines at most: then resting chips give way from the end to a count (C3)
//   air     with `air:`, a second part (3B, design-docs/aircon_questions_options.html): the line "Air conditioning ·
//           Lounge cooling" and a chip for each unit. The first part speaks for the heating. The picture and the light
//           show both: a unit that cools lights the house while the boiler rests (lampHouseLook)
//   warning a 14px triangle in the chip of a unit that has worked against the heating of its room for 10 minutes
//           (W2, design-docs/aircon_sheet_options.html). It adds no height
//
// THE LIGHT. The accent family, as lamplight-waste: the fill in the state colour, at the full fill
// while the device heats or cools, at `idle_fill` of it while it rests, and none when it is off.
//
// THE FIT. The readings stop 52px short of the right edge, to clear the house. At 375px, 38px is
// left between the numeral and the readings; the household's phone draws text about 15% wider,
// which leaves about 3px. So the readings must not grow: that is why the schedule has no row.
//
// Configuration:
//   system       thermostat, zones or rooms. Required. It says which keys are valid (05-heating.js)
//   thermostat   the house controller, a climate entity. `system: thermostat`
//   hot_water    a water_heater entity. Optional: without it there is no hot water reading
//   zones        a list of climate entities, or of { entity, name, unit }. `unit` is the ducted air conditioner of
//                the zone, which can be the `thermostat` (04f-ducted.js). `zones`, or optional with `thermostat`
//   rooms        the same, for `system: rooms`
//   modes        the entity that holds the house modes: a climate, select or input_select
//   air          the air conditioners beside the heating: a list of climate entities, or of { entity, name, zone }.
//                `zone` names what heats that room (a zone or its valves); without it, the whole house does. In a
//                panel of its own, the air conditioners are the `rooms`, and each can have a `zone` too
//   outdoor      the air conditioners that share one outdoor unit: a list, or a list of lists. The panel then says
//                "Heat and Cool clash" when they disagree
//   heading      { label }. Default "Heating", or "Heating & cooling" when the thermostat can cool or with `air:`
//   heating_color, cooling_color, idle_color, idle_fill   see 01-defaults.js
//   tap_action   { action: "navigate", navigation_path: "#heating" } opens the sheet. Default:
//                more-info on the thermostat
//   plus every key of the shell (20-shell.js). The card forces the accent family.

// ---- The zone chip (C6 · Glowing Chip, A4 revisions 7 and 9) ----
// The chip of the household's reference, rebuilt in CSS and fitted to it (design-docs/heating_a4/glowfit/).
// Each chip is solid: a base in the panel's ground colour, so a chip covers the light of the chips above it.
// A chip that heats or cools has, inside it: a light line and a light bloom on the bottom edge, faded out by
// a mask from 4.5px to 19px under the chip; a see-through fill; a short sheen inside and under the edge. A
// resting chip has the base and a 7% white fill. No chip has a border colour. The cold chip has the warm
// chip's layers and strengths, in the blue of the stepper light (E2, equal in lightness and chroma).
// The fills are not the fit's: on the ground they have 28% more chroma at the same lightness. The warm hue is
// 7 degrees nearer to red and the cold hue 5 degrees nearer to pure blue (the household's choice, 19 Dec 2026).
// Build traps: the 1px transparent border must stay (the layers are placed from inside it and the fade was
// tuned with it); the mask needs a wrapper larger than the chip, or the blur is cut.
const LAMP_CHIP_LIGHT = {
  heating: { glow: '255,87,61', fill: '221,73,56,.40', sheen: '255,87,61' },
  cooling: { glow: '78,152,255', fill: '59,122,245,.40', sheen: '78,152,255' }
};
const LAMP_CHIP_MASK = (function () {
  const ms = 4.5, me = 19, n = 10, st = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = 1 - t * t * (3 - 2 * t);
    st.push('rgba(0,0,0,' + a.toFixed(3) + ') calc(100% - ' + (40 - (ms + t * (me - ms))).toFixed(2) + 'px)');
  }
  return 'linear-gradient(to bottom, #000 calc(100% - ' + (40 - ms).toFixed(2) + 'px), ' + st.join(', ') + ')';
})();

// One chip as HTML. `state` is a zone's state (lampZoneState): heating and cooling glow. `warn` is the words of
// the triangle, or nothing.
function lampZoneChip(name, reading, state, warn) {
  const L = LAMP_CHIP_LIGHT[state];
  // What C3 needs: a chip that heats, cools or does not answer never gives way.
  const data = ' data-keep="' + (L || warn || state === 'unavailable' ? 1 : 0) + '" data-off="' + (state === 'off' ? 1 : 0) + '"';
  const layer = 'position:absolute;pointer-events:none;';
  let inner = '';
  if (L) {
    inner =
      '<span style="' + layer + 'z-index:-1;inset:-40px;-webkit-mask-image:' + LAMP_CHIP_MASK + ';mask-image:' + LAMP_CHIP_MASK + '">' +
        '<span style="position:absolute;border-radius:50%;left:calc(12% + 30.4px);right:calc(12% + 30.4px);top:calc(100% - 40.37px);' +
          'height:2.14px;background:rgba(' + L.glow + ',.80);filter:blur(2.62px)"></span>' +
        '<span style="position:absolute;border-radius:50%;left:calc(11.5% + 30.8px);right:calc(11.5% + 30.8px);top:calc(100% - 43.21px);' +
          'height:7.87px;background:rgba(' + L.glow + ',.43);filter:blur(9.6px)"></span>' +
      '</span>' +
      '<span style="' + layer + 'z-index:-1;inset:-1px;border-radius:inherit;background:radial-gradient(36% 1.7px at 50% 100%, rgba(' +
        L.sheen + ',.12), rgba(' + L.sheen + ',.096) 40%, rgba(' + L.sheen + ',0) 100%), rgba(' + L.fill + ')"></span>' +
      '<span style="' + layer + 'z-index:0;left:30%;right:30%;top:calc(100% + 1px);height:1.2px;filter:blur(.3px);' +
        'background:linear-gradient(90deg, rgba(' + L.sheen + ',0), rgba(' + L.sheen + ',.17) 50%, rgba(' + L.sheen + ',0))"></span>';
  } else {
    inner = '<span style="' + layer + 'z-index:-1;inset:-1px;border-radius:inherit;background:rgba(255,255,255,.07)"></span>';
  }
  return '<span' + data + ' style="position:relative;isolation:isolate;overflow:visible;display:inline-flex;align-items:center;gap:0;' +
    'font-size:var(--lamplight-t-state);color:' + (L ? 'rgba(255,255,255,.95)' : 'var(--lamplight-ink-mid)') + ';' +
    'border:1px solid transparent;border-radius:999px;padding:4px 10px;background:' + LAMP_GROUND + '">' + inner +
    (warn ? '<span style="position:relative;display:inline-flex;margin-right:5px">' + lampWarnMark(14, warn) + '</span>' : '') +
    lampEsc(name) + (reading ? '&nbsp;<b style="font-weight:500' + (L ? ';color:rgba(255,255,255,.95)' : '') + '">' + lampEsc(reading) + '</b>' : '') +
    '</span>';
}

class LampThermostat extends LampShell {

  static getStubConfig() {
    return { system: 'thermostat', thermostat: '', heading: { label: 'Heating' } };
  }

  setConfig(config) {
    super.setConfig(Object.assign({}, config, { light_style: 'accent' }));
  }

  _setup(config) {
    const heating = lampHeatingConfig(config);
    this._zoneCfg = heating.zones;
    this._modesId = heating.modes;
    this._houseCfg = {
      thermostat: heating.thermostat,
      hot_water: heating.hot_water,
      zones: this._zoneCfg.map(function (z) { return z.entity; }),
      noun: heating.noun,
      entries: heating.zones,
      air: heating.air,
      outdoor: heating.outdoor
    };
    if (this._watch) this._watch.stop();
    const self = this;
    this._watch = new LampAirWatch(function () { self._sig = null; self._onHass(); });
    this._colours = {
      heating: lampColour(lampOpt('thermostat', config, 'heating_color'), 'deep'),
      cooling: lampColour(lampOpt('thermostat', config, 'cooling_color'), 'deep'),
      idle: lampColour(lampOpt('thermostat', config, 'idle_color'), 'deep')
    };
    this._idleFill = lampOpt('thermostat', config, 'idle_fill');
    this._sig = null;
    this._house = null;
    this._st = { state: 'off', word: '' };
    this._look = this._st;
  }

  // A zone's name: the configured name, else the entity's name with its area.
  _zoneName(id) {
    const c = this._zoneCfg.concat(this._houseCfg.air).filter(function (x) { return x.entity === id; })[0] || {};
    return lampEntityName(this._hass, id, c.name, [{ type: 'area' }]) || lampEntityName(this._hass, id, c.name);
  }

  _read() {
    this._house = lampHeatingHouse(this._hass, this._houseCfg);
    this._st = lampHouseState(this._house, this._zoneName.bind(this));
    this._look = lampHouseLook(this._st, this._house);
  }

  _accent() {
    if (!this._house) this._read();
    return lampHouseColour(this._look.state, this._colours);
  }

  // The full fill while the house heats or cools, a share at rest, none when off.
  _fill(edge) {
    const full = super._fill(edge);
    const s = this._look.state;
    return lampHouseLit(s) ? full : s === 'idle' ? full * this._idleFill : 0;
  }

  _onHass() {
    // The household's device file, when a unit is in the config.
    if (!this._acFile && (this._houseCfg.air.length || Object.keys(lampDuctUnits(this._houseCfg.entries)).length)) {
      const me = this;
      this._acFile = true;
      lampAcLoad(this._hass, function () { me._sig = null; me._onHass(); });
    }
    this._read();
    if (!this._content) return;
    const h = this._house, t = h.thermostat, w = h.hot_water, units = h.air.concat(h.room_air);
    this._against = this._watch.look(this._hass, units);
    const sig = JSON.stringify([this._st, this._against, h.clash.length, units.map(function (r) { return [r.id, r.unit.ok, r.unit.mode, r.unit.action, r.unit.current, r.unit.use]; }), t && [t.ok, t.mode, t.current, t.target, t.low, t.high, t.preset, t.modes.length],
      w && [w.ok, w.mode], h.zones.map(function (z) { return [z.id, z.ok, z.mode, z.action, z.current, z.closed]; }), this._modeNow()]);
    if (sig === this._sig) return;
    this._sig = sig;
    this._draw();
  }

  // The house mode of zones and rooms (`modes:`), as the entity reports it. null with none.
  _modeNow() {
    const m = this._modesId ? lampModeSource(this._hass, this._modesId) : null;
    return m ? m.current : null;
  }

  connectedCallback() {
    super.connectedCallback();
    if (this._hass && this._content && this._houseCfg.air.concat(this._houseCfg.entries).length) this._onHass();   // the watch starts again
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._watch) this._watch.stop();
  }

  // Two lines of chips at most, then a count (C3, 05-heating.js lampChipPlan).
  _fitChips() {
    const self = this;
    if (this._content) this._content.querySelectorAll('.lamp-chips').forEach(function (host) { self._fitRow(host); });
  }

  _fitRow(host) {
    if (!host.clientWidth) return;
    this._chipW = host.clientWidth;
    const old = host.querySelector('.lamp-more');
    if (old) old.remove();
    const chips = [].slice.call(host.children);
    chips.forEach(function (c) { c.style.display = 'inline-flex'; });
    const keep = chips.map(function (c) { return c.dataset.keep === '1'; });
    const count = document.createElement('span');
    count.className = 'lamp-more';
    count.style.cssText = 'display:inline-flex;align-items:center;padding:0 4px;font-size:var(--lamplight-t-state);' +
      'white-space:nowrap;color:var(--lamplight-ink-quiet)';
    const label = function (hide) {
      const off = hide.every(function (i) { return chips[i].dataset.off === '1'; });
      return '+' + hide.length + (off ? ' off' : ' resting');
    };
    // The width of the count: measured once, with the longest word it can hold.
    count.textContent = '+' + chips.length + ' resting';
    host.appendChild(count);
    const countW = count.offsetWidth;
    count.remove();
    const hide = lampChipPlan(chips.map(function (c) { return c.offsetWidth; }), keep,
      function () { return countW; }, host.clientWidth, 6);
    if (!hide.length) return;
    hide.forEach(function (i) { chips[i].style.display = 'none'; });
    count.textContent = label(hide);
    host.appendChild(count);
  }

  // ---- the card ----------------------------------------------------------

  _build() {
    const self = this;
    this._eyebrow = lampEyebrow(null, '');
    this._ebText = this._eyebrow.firstChild.lastChild;     // the label's text node
    this._body.appendChild(this._eyebrow);
    this._content = document.createElement('div');
    this._content.className = 'lamp-thermostat-body';
    this._content.style.cssText = 'padding:0 16px 18px;margin-top:-2px';
    const tap = this._config.tap_action || { action: 'more-info' };
    if (tap.action !== 'none') {
      this._content.style.cursor = 'pointer';
      this._eyebrow.style.cursor = 'pointer';
      const go = function () { self._tap(tap); };
      this._content.addEventListener('click', go);
      this._eyebrow.addEventListener('click', go);
    }
    this._body.appendChild(this._content);
    // A new width: fit the chips again.
    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(function () { requestAnimationFrame(function () {
        if (self._content.clientWidth && self._chipW !== self._content.clientWidth - 32) self._fitChips();
      }); })
        .observe(this._content);
    }

    // The house, 105 x 59: the full plate at 0.53. Its right 17px are past the panel edge. The
    // mask fades the horizon out before the edge (the live probe of 4 Dec 2026 showed the line
    // running into the rim), and left of the house, where it ran into the "set to" label.
    this._card.style.setProperty('position', 'relative');
    this._plate = document.createElement('img');
    this._plate.alt = '';
    this._plate.className = 'lamp-thermostat-house';
    this._plate.style.cssText = 'position:absolute;right:-17px;top:3px;width:105px;height:59px;' +
      'mix-blend-mode:plus-lighter;pointer-events:none;' +
      '-webkit-mask-image:linear-gradient(90deg,transparent 8%,#000 26%,#000 68%,transparent 84%);' +
      'mask-image:linear-gradient(90deg,transparent 8%,#000 26%,#000 68%,transparent 84%)';
    this._card.appendChild(this._plate);
    this._sig = null;
    if (this._hass) this._onHass(this._hass);
  }

  _tap(a) {
    if (a.action === 'navigate' && a.navigation_path) {
      history.pushState(null, '', a.navigation_path);
      this.dispatchEvent(new Event('location-changed', { bubbles: true, composed: true }));
      return;
    }
    const h = this._houseCfg;
    this._moreInfo(a.entity || h.thermostat || h.zones[0]);
  }

  _fmt(v) {
    return isNaN(v) ? '—' : (Math.round(v * 10) / 10).toFixed(1);
  }

  _draw() {
    const h = this._house, t = h.thermostat, w = h.hot_water, st = this._st;
    const cfg = this._config.heading || {};
    const cools = !!t && t.modes.some(function (m) { return m === 'cool' || m === 'heat_cool'; });
    const allAir = h.room_air.length > 0 && h.room_air.length === h.zones.length;
    this._ebText.textContent = cfg.label || (lampDuctHouse(h) ? 'Air conditioning' : cools || h.air.length ? 'Heating & cooling' : allAir ? 'Air conditioning' : 'Heating');

    const plate = lampHousePlate(this._look);
    if (this._plate.dataset.state !== plate) {
      this._plate.dataset.state = plate;
      this._plate.src = LAMP_HOUSE_PLATES[plate];
    }

    // The numeral: the thermostat's own reading, else the mean of the zones, which says `avg`.
    const cur = h.temperature.value, avg = h.temperature.avg && !isNaN(cur);

    // The readings, each only when it has something to say. The mode has a row only off the schedule.
    const rows = [], mode = lampThermostatMode(t);
    if (t && t.ok && t.mode !== 'off') {
      if (t.kind === 'single') rows.push(['mdi:thermostat', this._fmtSet(t.target), 'set to']);
      else if (t.kind === 'range') rows.push(['mdi:thermostat', this._fmtSet(t.low) + '–' + this._fmtSet(t.high), 'set to']);
    }
    if (w) rows.push(['mdi:water-boiler', w.ok ? lampHouseWord(LAMP_HOUSE_WATER_WORDS, w.mode) : '—', 'hot water']);
    let house = mode.row;
    if (!t && this._modeNow() !== null) {
      const info = lampModeInfo(this._modeNow());
      if (!info.schedule) house = info;
    }
    if (house) rows.push([house.icon, house.word, '']);
    const clock = '<ha-icon icon="mdi:clock-outline" style="--mdc-icon-size:14px;width:14px;height:14px;line-height:0;' +
      'display:inline-flex;vertical-align:-2px;margin-left:5px;color:var(--lamplight-ink-soft)"></ha-icon>';

    const read = rows.map(function (r) {
      return '<ha-icon icon="' + r[0] + '" style="--mdc-icon-size:18px;width:18px;height:18px;line-height:0;' +
        'display:flex;justify-content:center;color:var(--lamplight-ink-soft)"></ha-icon>' +
        '<span style="font-size:var(--lamplight-t-name);font-weight:400;line-height:18px;text-align:right;' +
        'font-variant-numeric:tabular-nums;white-space:nowrap;color:var(--lamplight-ink-strong)">' + lampEsc(r[1]) + '</span>' +
        '<span style="font-size:var(--lamplight-t-caption);line-height:14px;white-space:nowrap;color:var(--lamplight-ink-quiet)">' +
        lampEsc(r[2]) + (mode.clock && r[2] === 'set to' ? clock : '') + '</span>';
    }).join('');

    // The zones or rooms: a chip for each, glowing while it heats or cools.
    const self = this;
    const nameOf = this._zoneName.bind(this), against = this._against || {};
    const chip = function (z) {
      // In a clash the chip has the mode too: "Bedroom · Cool".
      const mode = lampAirClashes(h.clash, z.id) ? ' · ' + (LAMP_AC_MODES[z.mode] || lampAcWord(z.mode)) : z.closed ? ' · closed' : '', kind = against[z.id];
      return lampZoneChip(nameOf(z.id) + mode, isNaN(z.current) ? '' : Math.round(z.current) + '°', lampZoneState(z),
        kind ? kind === 'set' ? 'Set against the heating' : 'Working against the heating' : '');
    };
    const row = function (list, css) { return '<div class="lamp-chips" style="display:flex;gap:6px;flex-wrap:wrap;' + css + '">' + list.map(chip).join('') + '</div>'; };
    const rule = 'margin-top:14px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.06)';
    let foot = h.zones.length ? row(h.zones, rule) : '';
    if (h.air.length) {
      // The second part (3B): what the units do, then their chips.
      const s = lampAirState(h.air, h.clash, nameOf), marks = s.clash ? [] : s.state === 'both' ? ['heating', 'cooling'] : lampHouseLit(s.state) ? [s.state] : [];
      const soft = 'color:var(--lamplight-ink-soft)', ink = { heat: 'color:rgb(' + this._colours.heating + ')', cool: 'color:rgb(' + this._colours.cooling + ')', quiet: soft };
      const says = s.clash ? [{ text: s.word, css: 'color:rgb(' + LAMP_MEANINGS.attention.mark + ')' }]
        : s.parts ? s.parts.map(function (p) { return { text: p[0].trim(), css: ink[p[1]] }; })
          : [{ text: s.word, css: ink[s.state === 'heating' ? 'heat' : s.state === 'cooling' ? 'cool' : 'quiet'] }];
      foot += '<div style="' + rule + '"><div style="display:flex;align-items:flex-start;line-height:1.25;font-size:var(--lamplight-t-state);font-weight:500;margin-bottom:10px">' +
        lampHeatLine(marks, 16, [{ text: 'Air conditioning ·', css: soft }].concat(says)) + '</div>' +
        row(h.air.map(function (r) { return r.unit; }), '') + '</div>';
    }

    this._content.innerHTML =
      '<div style="display:grid;grid-template-columns:1fr auto;align-items:center;column-gap:10px;padding-right:52px">' +
        '<div style="min-width:0">' +
          '<div style="font-size:var(--lamplight-t-display);font-weight:300;letter-spacing:-0.02em;line-height:1;' +
          'white-space:nowrap;color:rgba(255,255,255,0.95);font-variant-numeric:tabular-nums">' + this._fmt(cur) +
          '<i style="font-style:normal;font-size:14px;font-weight:400;letter-spacing:0;color:var(--lamplight-ink-soft);' +
          'margin-left:3px;vertical-align:top">°</i>' +
          (avg ? '<i style="font-style:normal;font-size:var(--lamplight-t-caption);font-weight:500;letter-spacing:.04em;' +
            'color:var(--lamplight-ink-quiet);margin-left:4px">avg</i>' : '') + '</div>' +
          '<div style="font-size:var(--lamplight-t-state);font-weight:500;margin-top:8px;white-space:nowrap">' +
          lampHouseWordHtml(st, this._colours) + '</div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:20px auto auto;column-gap:10px;row-gap:7px;align-items:center">' +
          read + '</div>' +
      '</div>' +
      foot;
    this._fitChips();
  }

  _fmtSet(v) {
    return isNaN(v) ? '—' : (Math.round(v * 10) / 10) + '°';
  }
}

customElements.define('lamplight-thermostat', LampThermostat);

window.customCards = window.customCards || [];
window.customCards.push({
  type: 'lamplight-thermostat',
  name: 'Lamplight Thermostat',
  description: 'The house heating: the temperature, what the heating does now, the target, the hot water and the mode.',
  preview: false
});
