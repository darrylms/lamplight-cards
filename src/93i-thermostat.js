// lamplight-thermostat. The house's heating on the Overview.
//
// THE DECISION (4 Dec 2026, design-docs/heating_panel_options.html, rev 5: Panel 2 "A Row Like the
// Rooms" with option 4's picture). One panel between Rooms and House Scenes. The room Climate cards
// stay: this panel is the house controller, not a room (04-climate-source.js, ROLES).
//
//   left    the house temperature as the numeral, and the state word under it. With no thermostat the
//           numeral is the mean of the zones and says `avg`, and the word names what happens: "Upstairs
//           heating", "Heating and cooling", "Resting" (A4, 93h-house.js)
//   right   option 1, The Target Leads (design-docs/heating_right_column_options.html, 23 December 2026): "set to 20°" on
//           the numeral's baseline, then "Hot water Eco" and "Mode Away" on the baseline of the state word. The mode
//           shows only off the schedule. On the schedule a small clock stands beside "set to" (A4 revision 12, M4 and S2)
//   corner  the house plate at the top right, where the panel's light comes from (Law 05), so the
//           light has a source you can see. No glyph in the eyebrow and no glow on the numeral:
//           the plate is the light
//   foot    one chip for each zone or room, when the config gives them. One that heats or cools is a
//           glowing chip, warm or cold (C6, A4 revision 7 and 9); the others are quiet and solid. No
//           dots. Two lines, never a third: then chips give way to a count (lampChipPlan)
//   air     with `air:`, option 4, A Line for Each System: the heating and the air conditioning have one line each above
//           the hairline, what it does at the left and its target at the right. The hot water moves up to the numeral.
//           The rooms are under the hairline, one chip each: a unit joins the chip of the room that its `zone` names, and
//           the chip is warm and cold when both work. The picture and the light show both systems (lampHouseLook)
//   warning a 14px triangle in the chip of a unit that has worked against the heating of its room for 10 minutes
//           (W2, design-docs/aircon_sheet_options.html). It adds no height
//
// THE LIGHT. The accent family, as lamplight-waste: the fill in the state colour, at the full fill
// while the device heats or cools, at `idle_fill` of it while it rests, and none when it is off.
//
// THE FIT. The readings stand below the floor of the house (54px from the top), so they use the full width. When the two
// sides of a line do not fit, both wrap, and nothing is cut. The icons are gone: each value has its word.
//
// Configuration:
//   system       thermostat, zones or rooms. Required. It says which keys are valid (05-heating.js)
//   thermostat   the house controller, a climate entity. `system: thermostat`
//   hot_water    a water_heater entity. Optional: without it there is no hot water reading
//   zones        a list of climate entities, or of { entity, name, unit }. `unit` is the ducted air conditioner of
//                the zone, which can be the `thermostat` (04f-ducted.js). `zones`, or optional with `thermostat`
//   rooms        the same, for `system: rooms`. Each room, zone and unit can have `temperature`: a sensor, `area` or
//                `device` (lampRoomSensor). Default: area for a room and a unit, device for a zone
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
// the triangle, or nothing. The state `both` is a room that is heated and cooled at once: warm at the left, cold at the right.
function lampZoneChip(name, reading, state, warn) {
  const both = state === 'both', L = LAMP_CHIP_LIGHT[both ? 'heating' : state], K = both ? LAMP_CHIP_LIGHT.cooling : L;
  const light = function (key, a, from) {
    const c = function (x) { return 'rgba(' + x[key] + (a ? ',' + a : '') + ')'; };
    return both ? 'linear-gradient(90deg,' + c(L) + ' ' + from + '%,' + c(K) + ' ' + (100 - from) + '%)' : c(L);
  };
  // What lampChipPlan needs: a warning gives way last, and a chip at rest first.
  const data = ' data-rank="' + (warn ? 2 : L || state === 'unavailable' ? 1 : 0) + '" data-state="' + state + '"';
  const layer = 'position:absolute;pointer-events:none;';
  let inner = '';
  if (L) {
    inner =
      '<span style="' + layer + 'z-index:-1;inset:-40px;-webkit-mask-image:' + LAMP_CHIP_MASK + ';mask-image:' + LAMP_CHIP_MASK + '">' +
        '<span style="position:absolute;border-radius:50%;left:calc(12% + 30.4px);right:calc(12% + 30.4px);top:calc(100% - 40.37px);' +
          'height:2.14px;background:' + light('glow', '.80', 20) + ';filter:blur(2.62px)"></span>' +
        '<span style="position:absolute;border-radius:50%;left:calc(11.5% + 30.8px);right:calc(11.5% + 30.8px);top:calc(100% - 43.21px);' +
          'height:7.87px;background:' + light('glow', '.43', 20) + ';filter:blur(9.6px)"></span>' +
      '</span>' +
      '<span style="' + layer + 'z-index:-1;inset:-1px;border-radius:inherit;background:' + (both ? '' : 'radial-gradient(36% 1.7px at 50% 100%, rgba(' +
        L.sheen + ',.12), rgba(' + L.sheen + ',.096) 40%, rgba(' + L.sheen + ',0) 100%), ') + light('fill', '', 25) + '"></span>' +
      (both ? '' : '<span style="' + layer + 'z-index:0;left:30%;right:30%;top:calc(100% + 1px);height:1.2px;filter:blur(.3px);' +
        'background:linear-gradient(90deg, rgba(' + L.sheen + ',0), rgba(' + L.sheen + ',.17) 50%, rgba(' + L.sheen + ',0))"></span>');
  } else {
    inner = '<span style="' + layer + 'z-index:-1;inset:-1px;border-radius:inherit;background:rgba(255,255,255,.07)"></span>';
  }
  return '<span' + data + ' style="position:relative;isolation:isolate;overflow:visible;display:inline-flex;align-items:center;gap:0;' +
    'font-size:var(--lamplight-t-state);color:' + (L ? 'var(--lamplight-ink-strong)' : 'var(--lamplight-ink-mid)') + ';' +
    'border:1px solid transparent;border-radius:999px;padding:4px 10px;background:' + LAMP_GROUND + '">' + inner +
    (warn ? '<span style="position:relative;display:inline-flex;margin-right:5px">' + lampWarnMark(14, warn) + '</span>' : '') +
    lampEsc(name) + (reading ? '&nbsp;<b style="font-weight:500' + (L ? ';color:var(--lamplight-ink-strong)' : '') + '">' + lampEsc(reading) + '</b>' : '') +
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
    const sig = JSON.stringify([this._st, this._against, h.clash.length, units.map(function (r) { return [r.id, r.unit.ok, r.unit.mode, r.unit.action, lampRoomNow(r.unit), r.unit.use]; }), t && [t.ok, t.mode, t.current, t.target, t.low, t.high, t.preset, t.modes.length],
      w && [w.ok, w.mode], h.zones.map(function (z) { return [z.id, z.ok, z.mode, z.action, lampRoomNow(z), z.closed]; }), this._modeNow()]);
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

  // Two lines of chips, then a count (05-heating.js, lampChipPlan).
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
    const count = document.createElement('span');
    count.className = 'lamp-more';
    count.style.cssText = 'display:inline-flex;align-items:center;padding:0 4px;font-size:var(--lamplight-t-state);' +
      'white-space:nowrap;color:var(--lamplight-ink-quiet)';
    const colours = this._colours, states = chips.map(function (c) { return c.dataset.state; });
    const say = function (hide) {
      count.innerHTML = lampChipCount(hide.map(function (i) { return states[i]; })).map(function (p) {
        return p.state ? '<span style="color:rgb(' + colours[p.state] + ')">' + p.text + '</span>' : p.text;
      }).join(',&nbsp;');
    };
    host.appendChild(count);
    const widths = chips.map(function (c) { return c.offsetWidth; });
    const hide = lampChipPlan(widths, chips.map(function (c) { return +c.dataset.rank; }),
      function (list) { say(list); return count.offsetWidth; }, host.clientWidth, 6, states);
    count.remove();
    if (!hide.length) return;
    hide.forEach(function (i) { chips[i].style.display = 'none'; });
    say(hide);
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

    // The readings, each only when it has something to say: the target, the hot water, and the mode off the schedule.
    const mode = lampThermostatMode(this._plainPreset(t)), on = !!t && t.ok && t.mode !== 'off';
    const target = on && t.kind === 'single' ? lampClimateTargetText(t.target) + '°' : on && t.kind === 'range' ? lampClimateValueText(t) + '°' : '';
    let house = mode.row;
    if (!t && this._modeNow() !== null) {
      const info = lampModeInfo(this._modeNow());
      if (!info.schedule) house = info;
    }
    const quiet = 'color:var(--lamplight-ink-quiet)', mid = 'color:var(--lamplight-ink-mid)';
    const fact = function (label, v) { return '<span style="white-space:nowrap">' + label + ' <span style="' + mid + '">' + lampEsc(v) + '</span></span>'; };
    // A thermostat that can cool says "Heat", as its sheet does: "On" does not say that it means heating.
    const facts = (w ? fact('Hot water', w.ok ? lampHouseWord(LAMP_HOUSE_WATER_WORDS, w.mode) : '—') : '') +
      (house ? fact('Mode', house.meaning === 'manual' && lampThermostatCools(t) ? 'Heat' : house.word) : '');
    const right = '<div style="flex:0 1 auto;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:2px 12px;font-size:var(--lamplight-t-state);line-height:1.25;' + quiet + '">' + facts + '</div>';
    const clock = function (side) {
      return mode.clock ? '<ha-icon icon="mdi:clock-outline" style="--mdc-icon-size:14px;width:14px;height:14px;line-height:0;' +
        'display:inline-flex;vertical-align:-2px;margin-' + side + ':5px;color:var(--lamplight-ink-soft)"></ha-icon>' : '';
    };
    const setTo = '<span style="font-size:var(--lamplight-t-state);letter-spacing:0;margin-right:5px;' + quiet + '">set to</span>';

    // The numeral, with the small unit of the Climate row.
    const num = '<div style="font-size:var(--lamplight-t-display);font-weight:300;letter-spacing:-0.02em;line-height:1;' +
      'white-space:nowrap;color:var(--lamplight-ink-strong);font-variant-numeric:tabular-nums">' + this._fmt(cur) +
      '<i style="font-style:normal;font-size:var(--lamplight-t-state);font-weight:400;letter-spacing:0;margin-left:2px;' + quiet + '">' + lampSysTempUnit(this._hass) + '</i>' +
      (avg ? '<i style="font-style:normal;font-size:var(--lamplight-t-caption);font-weight:500;letter-spacing:.04em;margin-left:4px;' + quiet + '">avg</i>' : '') + '</div>';

    const nameOf = this._zoneName.bind(this), both = h.air.length > 0;
    // Option 1: the numeral and the target on one baseline, then the state word and the facts on the next. The lines are
    // 4px lower than with two systems, so that the target clears the floor of the house.
    const top = both
      ? '<div style="display:flex;align-items:baseline;justify-content:space-between;gap:14px">' + num + right + '</div>' + this._systems(target, clock('right'), setTo, nameOf)
      : '<div style="display:flex;align-items:baseline;justify-content:space-between;gap:14px;margin-top:4px">' + num +
        (target ? '<div style="white-space:nowrap;line-height:1;font-size:var(--lamplight-t-inline);letter-spacing:-0.01em;font-variant-numeric:tabular-nums;color:var(--lamplight-ink-strong)">' +
          setTo + target + clock('left') + '</div>' : '') + '</div>' +
        '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:14px;margin-top:5.5px">' +
          '<div style="flex:0 1 auto;min-width:0;font-size:var(--lamplight-t-state);font-weight:500;line-height:1.25">' + lampHouseWordHtml(this._counted(st, h.zones, h, nameOf), this._colours) + '</div>' + right + '</div>';

    this._content.innerHTML = top + this._chips(nameOf);
    this._fitChips();
  }

  // An air conditioner whose preset is always on, such as MyZone: that preset says nothing, so it does not show.
  _plainPreset(t) {
    if (!t || !t.preset || !lampIsAc(this._hass, t.id)) return t;
    const p = lampAcPresets(this._hass.states[t.id].attributes || {}, lampAcProfile(this._hass, t.id));
    return p && p.usual ? Object.assign({}, t, { preset: null }) : t;
  }

  // The state with two rooms or more counted. A house thermostat decides alone, and "Heating everywhere" stays in a
  // home with one system.
  _counted(st, devices, h, nameOf) {
    if (h.thermostat || st.clash || (st.state !== 'heating' && st.state !== 'cooling') || (/ everywhere$/.test(st.word) && !h.air.length)) return st;
    return Object.assign({}, st, { word: lampHouseCount(devices, st.state, h.noun || this._houseCfg.noun, nameOf) });
  }

  // Option 4: a line for each system. The mark keeps its place at rest, in grey, so that the lines do not move.
  _systems(target, clock, setTo, nameOf) {
    const h = this._house, C = this._colours, soft = 'var(--lamplight-ink-quiet)';
    const units = h.air.map(function (r) { return r.unit; }), as = lampAirState(h.air, h.clash, nameOf);
    const at = function (list, state) { return list.filter(function (d) { return lampZoneState(d) === state; }); };
    // One target, or the lowest and the highest. Of a device that holds two numbers, the one that works.
    const say = function (list, state) {
      const g = lampCombineTargets(list);
      return ['one', 'range', 'mixed'].indexOf(g.kind) < 0 ? '' : lampClimateValueText(g, state === 'heating' ? 'heat' : state === 'cooling' ? 'cool' : null) + '°';
    };
    const usable = units.filter(function (u) { return u.ok && u.mode !== 'off' && u.use === 'set'; });
    const heat = h.thermostat ? this._st : this._counted(this._st, h.zones, h, nameOf);
    const air = Object.assign({}, as);
    if (!as.clash && as.state === 'both') {
      // Some units cool and others heat: no target, because one range for both would mean nothing.
      const c = at(units, 'cooling').length, n = at(units, 'heating').length;
      air.parts = [[c + (c > 1 ? ' rooms' : ' room') + ' cooling', 'cool'], [', ', 'quiet'], [n + ' heating', 'heat']];
    } else if (!as.clash && lampHouseLit(as.state)) air.word = lampHouseCount(units, as.state, 'rooms', nameOf);
    else if (['Off', 'Idle', 'Resting', 'Unavailable'].indexOf(as.word) >= 0) air.word = 'Air con ' + as.word.toLowerCase();
    const lines = [
      { st: heat, icon: 'mdi:fire', target: h.thermostat ? target : lampHouseLit(heat.state) && heat.state !== 'both' ? say(at(h.zones, heat.state), heat.state) : '', clock: clock },
      { st: air, icon: 'mdi:snowflake', target: as.clash || as.state === 'both' ? '' : lampHouseLit(as.state) ? say(at(usable, as.state), as.state) : say(usable), clock: '' }
    ];
    return lines.map(function (l, i) {
      const lit = lampHouseLit(l.st.state);
      const mark = lit ? lampHeatMark(l.st.state === 'both' ? (i ? 'cooling' : 'heating') : l.st.state, 16)
        : '<ha-icon icon="' + l.icon + '" aria-hidden="true" style="--mdc-icon-size:15px;width:16px;height:16px;display:flex;align-items:center;justify-content:center;line-height:0;color:rgba(255,255,255,.28)"></ha-icon>';
      return '<div style="display:grid;grid-template-columns:16px minmax(0,1fr) auto;align-items:baseline;column-gap:6px;margin-top:' + (i ? 4 : 7) + 'px">' +
        '<span style="align-self:start;height:18px;display:flex;align-items:center">' + mark + '</span>' +
        '<div style="font-size:var(--lamplight-t-state);line-height:18px;font-weight:' + (lit || l.st.clash ? 500 : 400) + '">' +
          (lit || l.st.clash ? lampHouseWordHtml(l.st, C) : '<span style="color:' + soft + '">' + lampEsc(l.st.word) + '</span>') + '</div>' +
        (l.target ? '<div style="margin-left:8px;white-space:nowrap;font-size:var(--lamplight-t-name);line-height:18px;font-variant-numeric:tabular-nums;color:' +
          (lit ? 'var(--lamplight-ink-strong)' : 'var(--lamplight-ink-mid)') + '">' + l.clock + setTo + l.target + '</div>' : '<span></span>') + '</div>';
    }).join('');
  }

  // The rooms under the hairline: one chip each, with the zones first. A unit joins the chip of the zone or room that its
  // `zone` names, and the reading is then the heating's. A room with a sensor shows that (lampRoomNow).
  _chips(nameOf) {
    const h = this._house, against = this._against || {}, joined = {};
    const chip = function (d, states, unit) {
      // In a clash the chip has the mode too: "Bedroom · Cool".
      const id = unit ? unit.id : d.id, m = unit ? unit.unit.mode : d.mode, kind = against[id];
      const mode = lampAirClashes(h.clash, id) ? ' · ' + (LAMP_AC_MODES[m] || lampAcWord(m)) : d.closed ? ' · closed' : '';
      const has = function (s) { return states.indexOf(s) >= 0; };
      const state = has('heating') && has('cooling') ? 'both' : has('heating') ? 'heating' : has('cooling') ? 'cooling' : has('resting') ? 'resting' : states[0];
      return lampZoneChip(nameOf(d.id) + mode, isNaN(lampRoomNow(d)) ? '' : Math.round(lampRoomNow(d)) + '°', state,
        kind ? kind === 'set' ? 'Set against the heating' : 'Working against the heating' : '');
    };
    const list = h.zones.map(function (z) {
      const r = h.air.filter(function (x) { return x.by === z.id; })[0];
      if (r) joined[r.id] = true;
      return chip(z, [lampZoneState(z)].concat(r ? lampZoneState(r.unit) : []), r);
    }).concat(h.air.filter(function (r) { return !joined[r.id]; }).map(function (r) {
      // The heating of its room is not in this card, but `zone` names it.
      return chip(r.unit, [lampZoneState(r.unit)].concat(r.by && r.mix === 'heating' ? 'heating' : []), r);
    }));
    return list.length ? '<div class="lamp-chips" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:14px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.06)">' + list.join('') + '</div>' : '';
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
