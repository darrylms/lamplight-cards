// lamplight-thermostat. The house's heating on the Overview.
//
// THE DECISION (4 Dec 2026, design-docs/heating_panel_options.html, rev 5: Panel 2 "A Row Like the
// Rooms" with option 4's picture). One panel between Rooms and House Scenes. The room Climate cards
// stay: this panel is the house controller, not a room (04-climate-source.js, ROLES).
//
//   left    the house temperature as the numeral, and the state word under it
//   right   the readings: the target ("set to"), the hot water and the mode
//   corner  the house plate at the top right, where the panel's light comes from (Law 05), so the
//           light has a source you can see. No glyph in the eyebrow and no glow on the numeral:
//           the plate is the light
//   foot    one chip for each zone, when the config gives zones
//
// THE LIGHT. The accent family, as lamplight-waste: the fill in the state colour, at the full fill
// while the device heats or cools, at `idle_fill` of it while it rests, and none when it is off.
//
// THE FIT. The readings stop 52px short of the right edge, to clear the house. At 375px, 38px is
// left between the numeral and the readings; the household's phone draws text about 15% wider,
// which leaves about 3px. So the readings must not grow: "Schedule" is the longest word they hold.
//
// Configuration:
//   thermostat   the house controller, a climate entity. Required unless `zones` is given
//   hot_water    a water_heater entity. Optional: without it there is no hot water reading
//   zones        a list of climate entities, or of { entity, name }. Optional
//   heading      { label }. Default "Heating", or "Heating & cooling" when the thermostat can cool
//   heating_color, cooling_color, idle_color, idle_fill   see 01-defaults.js
//   tap_action   { action: "navigate", navigation_path: "#heating" } opens the sheet. Default:
//                more-info on the thermostat
//   plus every key of the shell (20-shell.js). The card forces the accent family.

class LampThermostat extends LampShell {

  static getStubConfig() {
    return { thermostat: '', heading: { label: 'Heating' } };
  }

  setConfig(config) {
    super.setConfig(Object.assign({}, config, { light_style: 'accent' }));
  }

  _setup(config) {
    if (!config.thermostat && !(Array.isArray(config.zones) && config.zones.length)) {
      throw new Error('lamplight-thermostat needs a `thermostat` or `zones`');
    }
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
    this._idleFill = lampOpt('thermostat', config, 'idle_fill');
    this._sig = null;
    this._house = null;
    this._st = { state: 'off', word: '' };
  }

  _read() {
    this._house = lampHeatingHouse(this._hass, this._houseCfg);
    this._st = lampHouseState(this._house);
  }

  _accent() {
    if (!this._house) this._read();
    return lampHouseColour(this._st.state, this._colours);
  }

  // The full fill while the house heats or cools, a share at rest, none when off.
  _fill(edge) {
    const full = super._fill(edge);
    const s = this._st.state;
    return s === 'heating' || s === 'cooling' ? full : s === 'idle' ? full * this._idleFill : 0;
  }

  _onHass() {
    this._read();
    if (!this._content) return;
    const h = this._house, t = h.thermostat, w = h.hot_water;
    const sig = JSON.stringify([this._st, t && [t.ok, t.mode, t.current, t.target, t.low, t.high, t.preset, t.modes.length],
      w && [w.ok, w.mode], h.zones.map(function (z) { return [z.id, z.ok, z.action, z.current]; })]);
    if (sig === this._sig) return;
    this._sig = sig;
    this._draw();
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
    this._ebText.textContent = cfg.label || (cools ? 'Heating & cooling' : 'Heating');

    if (this._plate.dataset.state !== st.state) {
      this._plate.dataset.state = st.state;
      this._plate.src = LAMP_HOUSE_PLATES[st.state];
    }

    // The numeral: the thermostat's own reading, else the mean of the zones.
    let cur = t ? t.current : NaN;
    if (isNaN(cur)) {
      const list = h.zones.map(function (z) { return z.current; }).filter(function (v) { return !isNaN(v); });
      if (list.length) cur = list.reduce(function (a, b) { return a + b; }, 0) / list.length;
    }
    const lit = st.state === 'heating' || st.state === 'cooling';
    const wordColour = lit ? 'rgb(' + lampHouseColour(st.state, this._colours) + ')' : 'var(--lamplight-ink-soft)';

    // The readings, each only when it has something to say.
    const rows = [];
    if (t && t.ok && t.mode !== 'off') {
      if (t.kind === 'single') rows.push(['mdi:thermostat', this._fmtSet(t.target), 'set to']);
      else if (t.kind === 'range') rows.push(['mdi:thermostat', this._fmtSet(t.low) + '–' + this._fmtSet(t.high), 'set to']);
    }
    if (w) rows.push(['mdi:water-boiler', w.ok ? lampHouseWord(LAMP_HOUSE_WATER_WORDS, w.mode) : '—', 'hot water']);
    if (t && t.ok) rows.push(['mdi:calendar-clock', lampHouseModeWord(t), 'mode']);

    const read = rows.map(function (r) {
      return '<ha-icon icon="' + r[0] + '" style="--mdc-icon-size:18px;width:18px;height:18px;line-height:0;' +
        'display:flex;justify-content:center;color:var(--lamplight-ink-soft)"></ha-icon>' +
        '<span style="font-size:var(--lamplight-t-name);font-weight:400;line-height:18px;text-align:right;' +
        'font-variant-numeric:tabular-nums;white-space:nowrap;color:var(--lamplight-ink-strong)">' + lampEsc(r[1]) + '</span>' +
        '<span style="font-size:var(--lamplight-t-caption);line-height:14px;white-space:nowrap;color:var(--lamplight-ink-quiet)">' +
        lampEsc(r[2]) + '</span>';
    }).join('');

    // The zones: a dot that lights while the zone heats, the name and its reading.
    const self = this;
    const chips = h.zones.map(function (z) {
      const c = self._zoneCfg.filter(function (x) { return x.entity === z.id; })[0] || {};
      const name = lampEntityName(self._hass, z.id, c.name, [{ type: 'area' }]) || lampEntityName(self._hass, z.id, c.name);
      const on = z.heating === true;
      return '<span style="display:inline-flex;align-items:center;gap:6px;font-size:var(--lamplight-t-state);' +
        'color:var(--lamplight-ink-mid);border:1px solid rgba(255,255,255,0.10);border-radius:999px;padding:4px 10px">' +
        '<i style="width:6px;height:6px;border-radius:50%;display:block;background:' +
        (on ? 'rgb(' + self._colours.heating + ');box-shadow:0 0 6px rgba(' + self._colours.heating + ',0.8)' : 'rgba(255,255,255,0.25)') +
        '"></i>' + lampEsc(name) + (isNaN(z.current) ? '' : ' <b style="font-weight:500">' + Math.round(z.current) + '°</b>') +
        '</span>';
    }).join('');

    this._content.innerHTML =
      '<div style="display:grid;grid-template-columns:1fr auto;align-items:center;column-gap:10px;padding-right:52px">' +
        '<div style="min-width:0">' +
          '<div style="font-size:var(--lamplight-t-display);font-weight:300;letter-spacing:-0.02em;line-height:1;' +
          'white-space:nowrap;color:rgba(255,255,255,0.95);font-variant-numeric:tabular-nums">' + this._fmt(cur) +
          '<i style="font-style:normal;font-size:14px;font-weight:400;letter-spacing:0;color:var(--lamplight-ink-soft);' +
          'margin-left:3px;vertical-align:top">°</i></div>' +
          '<div style="font-size:var(--lamplight-t-state);font-weight:500;margin-top:8px;white-space:nowrap;color:' +
          wordColour + '">' + lampEsc(st.word) + '</div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:20px auto auto;column-gap:10px;row-gap:7px;align-items:center">' +
          read + '</div>' +
      '</div>' +
      (chips ? '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:14px;padding-top:12px;' +
        'border-top:1px solid rgba(255,255,255,0.06)">' + chips + '</div>' : '');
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
