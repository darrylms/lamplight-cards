// lamplight-house-climate-detail. The #heating sheet body.
//
// THE DECISION (4 Dec 2026, design-docs/heating_panel_options.html, control A "The Dial"). The
// sheet header is the house plate at full size (the `house` form of 94-popup.js). The body holds:
//   the dial      (only with a `thermostat`, or `climate` for a room) the target, the state word and the house temperature
//                 (19i-dial.js)
//   the mode      the thermostat's own HVAC modes in household words (Schedule, On, Off), and
//                 Boost when the thermostat has a `boost` preset
//   hot water     only with a `hot_water` entity. Its own modes as buttons; "Tank 52°" only when
//                 it reports a current temperature
//   house modes   only with a `modes` entity (kinds 2 and 3), above the rows
//   settings      the mode, the hot water and the tank, on one surface behind one button (19j-house-settings.js): the
//                 pill beside the dial, or "All rooms" and "All zones" over the rows. With nothing to set, the heading of the
//                 rows is the plain "Rooms" or "Zones"
//   notes         a clash of one outdoor unit, and a unit that works against the heating of its room for 10
//                 minutes: one note names all the rooms (V1)
//   air           one row for each air conditioner, of `air:` or in `rooms:`. A tap on its name opens its settings in
//                 the row, one at a time (U1, 19d-air-controls.js). All the boxes close with the pop-up
//   zones         one row for each zone or room, when the config gives them: the name, the reading and
//                 a stepper that sets its target (phase 14 step A4)
//
// The words of a track take two rows at most, then More (L4, 19-mode-button.js).
//
// THE ROOM DIAL (4 Dec 2026, design-docs/heating_rooms_options.html rev 4, option C "The Dial, If You
// Want It"; master design row 205). With `climate:` in place of `thermostat:`, the card drives a
// room's own zone or valves: lamplight-climate-detail puts it in the room sheet for `control: dial`.
// The dial sets every active valve to one target (lampClimateRoomSetCalls). The middle has no house
// or room line, because the sheet's Now already gives the reading, and there are no mode buttons.
//
// THE ROWS and their notes come from 19l-house-devices.js. Under the name stands what the device does and its reading.
//
// Configuration: the same `system`, `thermostat`, `hot_water`, `zones`, `rooms`, `modes`, `air` and `outdoor` as
// lamplight-house-climate (05-heating.js), and
//   climate         a room's zone or valves (one entity or a list), in place of `thermostat`
//   temperature     with `climate`: the room sensor, for the dot on the track
//   heating_color, cooling_color, idle_color, send_delay_ms,
//   dial_heating_colors, dial_idle_colors                     see 01-defaults.js

const LAMP_TSD_CSS = '<style>' +
  '.td{font-family:var(--primary-font-family, Roboto, Noto, sans-serif);color:#fff;line-height:1.25}' +
  '.td-zq{font-size:var(--lamplight-t-state);line-height:1.4;color:var(--lamplight-ink-quiet);padding:8px 2px 0}' +
  lampDialCss() + lampHouseSettingsCss() + lampClimateRowsCss() + lampLookCss() +
  '</style>';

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
    this._looks = lampDialColours(config);
    this._delay = lampOpt('thermostat', config, 'send_delay_ms');
    this._key = null;
    this._render();
  }

  set hass(hass) { this._hass = hass; this._share(); this._update(); }

  // A new setup when the dashboard's values changed. True: it was made.
  _share() {
    if (lampDashSig('house-climate-detail', this._given, this, this._hass) === this._dash) return false;
    this._flush();
    this.setConfig(this._given);
    return true;
  }

  getCardSize() { return 8; }

  // The parts that listen to the page and keep a target that waits.
  _parts() { return [this._dial, this._settings, this._devices].filter(Boolean); }

  disconnectedCallback() {
    // A target that waits is sent now: closing the sheet must not lose it.
    this._parts().forEach(function (p) { p.disconnect(); });
  }

  // Send each target that waits.
  _flush() { this._parts().forEach(function (p) { p.flush(); }); }

  connectedCallback() {
    if (this._hass && this._share()) return;   // the new setup comes back here
    if (!this._parts().length) return;
    this._parts().forEach(function (p) { p.connect(); });
    if (this._hass) { this._key = null; this._update(); }   // the watch starts again
  }

  _render() {
    const self = this, again = function () { self._key = null; self._update(); };
    const base = { hass: function () { return self._hass; }, delay: this._delay, colours: this._looks.colours, changed: again };
    this._parts().forEach(function (p) { p.disconnect(); });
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
    const body = document.createElement('div');
    body.className = 'td';
    // No dial without a house thermostat (A4: a home of zones has a stepper for each zone, not a house target).
    const dial = this._dial = this._roomCfg || this._houseCfg.thermostat
      ? new LampDial(Object.assign({ fills: this._looks.fills, reading: this._roomCfg ? '' : 'House' }, base)) : null;
    if (dial) body.appendChild(dial.el);
    // The rows, and their notes over them, so that a note is in view when the sheet opens. A room dial has none, and no settings.
    const devices = this._devices = this._roomCfg ? null : new LampHouseDevices(Object.assign({ noun: this._houseCfg.noun, name: function (id, zone) { return self._nameOf(id, zone); },
      drop: function (h) { return lampClimateHumidityRgb(h, lampOpt('climate', self._config, 'humidity_range'), self._config.humidity_colors || LAMP_CLIMATE_HUMIDITY_COLORS); }, space: '16px 2px 0' }, base));
    // The settings: a pill beside the dial, or the heading of the rows.
    const set = this._settings = this._roomCfg ? null : new LampHouseSettings(Object.assign({ heading: dial ? '' : 'All ' + this._houseCfg.noun }, base));
    if (devices) body.append(devices.notes, devices.el);
    if (set && dial) {
      dial.el.append(set.un, set.head);
      dial.el.after(set.el);
    } else if (set) devices.settings(set);
    card.appendChild(body);
    this.shadowRoot.innerHTML = LAMP_TSD_CSS;
    this.shadowRoot.appendChild(card);
    if (this.isConnected) this.connectedCallback();
  }

  // ---- the state -------------------------------------------------------------

  _update() {
    if (!this._hass || !this._parts().length) return;
    // The household's device file, when a unit is in the config: in `air:`, in a duct, or as one of the `rooms`.
    if (!this._acFile && (this._houseCfg.air.length || Object.keys(lampDuctUnits(this._zoneCfg)).length ||
      (this._houseCfg.noun === 'rooms' && lampAcAny(this._hass, this._houseCfg.zones)))) {
      const me = this;
      this._acFile = true;
      lampAcLoad(this._hass, function () { me._key = null; me._update(); });
    }
    let house, t, keys;
    if (this._roomCfg) {
      // The room dial: one record for all the room's valves, and a house record with that record as
      // its thermostat, so that lampHouseState gives the word. The mode is 'off' only when every
      // device with a target is off.
      let room = lampClimateRoom(this._hass, this._roomCfg);
      if (this._dial.lead) room = lampClimateRoomLead(room, this._dial.lead);
      t = Object.assign(lampClimateRoomControl(room), { action: room.action, modes: [], presets: [], preset: null, mixed: room.target.kind === 'mixed',
        // The dial keeps the zone that was pressed in the lead while the target waits (lampClimateRoomLead).
        lead: room.source === 'zone' && room.lead ? room.lead.id : null,
        calls: function (v) { return lampClimateRoomSetCalls(room, v); }, range_calls: function (lo, hi) { return lampClimateRoomRangeCalls(room, lo, hi); } });
      house = { thermostat: Object.assign({}, t, { ok: lampClimateControlDevices(room).some(function (d) { return d.ok; }),
        mode: room.target.kind === 'off' ? 'off' : 'heat' }), hot_water: null, zones: [], heating: room.heating };
      keys = [this._dial.take(t, lampHouseState(house))];
    } else {
      house = lampHeatingHouse(this._hass, this._houseCfg);
      keys = [this._dial && this._dial.take(house.thermostat, lampHouseState(house)),
        this._settings.take(house, this._modesId ? lampModeSource(this._hass, this._modesId) : null), this._devices.take(house)];
    }
    const key = JSON.stringify(keys);
    if (key === this._key) return;
    this._key = key;
    if (this._dial) this._dial.paint();
    if (this._roomCfg) return;
    this._settings.paint();
    this._devices.paint();
  }

  // The name of an entity of the card. With `zone`, only of a zone in the card: else null.
  _nameOf(id, zone) {
    const c = (zone ? this._zoneCfg : this._zoneCfg.concat(this._houseCfg.air)).filter(function (x) { return x.entity === id; })[0];
    if (zone && !c) return null;
    return lampEntityName(this._hass, id, c && c.name, [{ type: 'area' }]) || lampEntityName(this._hass, id, c && c.name);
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
