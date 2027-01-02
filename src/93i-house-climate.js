// lamplight-house-climate. The house's heating on the Overview.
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
//   warning a line of its own under the numeral, when a unit has worked against the heating of its room for 10 minutes:
//           "Lounge is heated and cooled at once", then "2 rooms are ..." (warning 6, design-docs/both_light_options.html).
//           It adds 27px. Until 24 December 2026 a triangle stood in the chip, where red beside it looked like danger
//
// THE CONTROLS (30 December 2026; GitHub issue 11, option E). With `control` the card sets every device of the house, with no pop-up. The
// heading, the house and the light stay.
//   dial      the dial of the #heating sheet (19i-dial.js) takes the place of the readings, and a pill beside it opens the mode and the hot
//             water (19j-house-settings.js). design-docs/controls_on_the_wash_options.html revision 5, "The dial on the house card"
//   stepper   the temperature of the house stays. The thermostat is the first row, and its name opens the mode and the hot water. In a home
//             with no thermostat the state word stays too, and "All rooms" opens the mode of the house
//   the rows  with each of the two, a row for each zone or room and for each unit of `air:` (19l-house-devices.js), in place of the chips and
//             of the lines of the two systems. design-docs/house_devices_options.html, option 1 "Under the Dial"
//   the notes under the rows, so that no row moves when one comes: a clash of an outdoor unit, and two devices that work against each other.
//             They say what to do, so the short warning line goes
// The heading and the temperature open `tap_action`. The controls do not, because people touch them to set something.
//
// THE LIGHT. The accent family, as lamplight-waste: the fill in the state colour, at the full fill
// while the device heats or cools, at `idle_fill` of it while it rests, and none when it is off. While the house
// heats and cools at once, the light goes from the heating colour to the cooling one (LAMP_BOTH, 10-wash.js).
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
//                "Heating and cooling clash" when they disagree
//   heading      { label }. Default "Heating", or "Heating & cooling" when the thermostat can cool or with `air:`
//   heating_color, cooling_color, idle_color, idle_fill   see 01-defaults.js
//   tap_action   { action: "navigate", navigation_path: "#heating" } opens the sheet. Default:
//                more-info on the thermostat
//   control      dial or stepper: set the devices on the card. `dial` needs `system: thermostat`. Default: no control
//   send_delay_ms, dial_heating_colors, dial_idle_colors   with `control`, as in lamplight-house-climate-detail
//   light_style  quiet, only with `control`: the soft slate of a resting house in each state, so that the controls are the only light. The
//                house in the corner, the dial and the rows still say the state. Without it the light says the state
//   plus every key of the shell (20-shell.js). The card forces the accent family.

// ---- The zone chip (the Glowing Chip, C6 of A4; its light since 1 January 2027 is Warm Rises) ----
// Option 2 of design-docs/both_chip_options.html. It refines option 12 of design-docs/conflict_chip_phone.html.
// A chip that heats, cools, or does both has four layers, from the back to the front:
//   the glow    under the chip, 20px deep. It starts 5px inside, so that no gap shows at the round ends
//   the fill    solid, so a chip covers the glow of the chips above it
//   the rise    the fill becomes lighter toward the lower edge
//   the edge    a line of 1px on the lower edge. It goes round the ends and fades on its way up
// Each layer is a gradient with a mask. No layer has a blur.
// `both` goes from the fill of a heating chip to that of a cooling one through burgundy and plum, along the hues: a
// straight mix of red and blue is grey in the middle. The fade leans: the red goes further along the top and the blue
// further along the foot, because warm air rises and cold air sinks. The glow and the edge are at the foot, so their
// colours are 11% of the width further to the left, and the light has the colour of the fill above it.
// The glow is one light: two lights leave a pale patch where they cross.
// The chip says that both systems work now, not that something is wrong. The warning line says that, after 10 minutes.
// A resting chip has the base and a 7% white fill. No chip has a border colour.
// The 1px transparent border must stay: the layers are placed from inside it.
//
// The stops, in % of the width. LAMP_CHIP_GLOW is the strength of the glow at each stop, LAMP_CHIP_EDGE that of the edge.
// An edge that is much stronger looks too sharp on the phone.
const LAMP_CHIP_AT = [0, 7, 14, 26, 38, 50, 63, 75, 87, 94, 100];
const LAMP_CHIP_GLOW = [0, .035, .17, .36, .43, .45, .43, .36, .17, .035, 0];
const LAMP_CHIP_EDGE = .2;
// The lean in degrees, and the part of the gradient's line that holds the fade, so that both ends keep a pure colour.
const LAMP_CHIP_LEAN = { deg: 38, part: .8 };
const LAMP_CHIP_LIGHT = {
  heating: { fill: ['112,44,38'], rise: ['156,58,45'], glow: ['238,78,52'], edge: ['255,110,80'] },
  cooling: { fill: ['31,65,125'], rise: ['34,85,168'], glow: ['42,132,250'], edge: ['70,180,255'] },
  both: {
    fill: ['112,44,38', '111,44,42', '109,44,48', '104,45,62', '96,48,76', '86,50,90', '74,54,103', '61,58,114', '45,62,121', '36,64,124', '31,65,125'],
    rise: ['156,58,45', '154,58,52', '151,58,62', '143,60,82', '131,63,102', '118,67,121', '100,72,139', '80,77,153', '57,82,163', '43,84,167', '34,85,168'],
    glow: ['225,78,75', '211,79,91', '194,81,107', '167,84,128', '145,89,146', '129,96,169', '110,107,201', '81,121,231', '47,131,248', '42,132,250', '42,132,250'],
    edge: ['247,112,104', '238,115,123', '228,119,143', '206,128,173', '185,137,195', '164,146,216', '136,159,237', '104,171,249', '74,179,255', '70,180,255', '70,180,255'] }
};

// The layers of each state as HTML, made once.
const LAMP_CHIP_LAYERS = (function () {
  const layer = 'position:absolute;pointer-events:none;';
  // `alpha` is one strength, or one for each stop. `lean` is LAMP_CHIP_LEAN for the two layers that lean.
  const across = function (colours, alpha, lean) {
    return 'linear-gradient(' + (90 + (lean ? lean.deg : 0)) + 'deg,' + LAMP_CHIP_AT.map(function (at, i) {
      return 'rgba(' + (colours[i] || colours[0]) + ',' + (Array.isArray(alpha) ? alpha[i] : alpha) + ') ' + lampRound(lean ? 50 + (at - 50) * lean.part : at, 1) + '%';
    }).join(',') + ')';
  };
  // [px from the start, strength] pairs as a mask.
  const mask = function (to, stops) {
    const m = 'linear-gradient(to ' + to + ',' + stops.map(function (s) { return 'rgba(0,0,0,' + s[1] + ') ' + s[0] + 'px'; }).join(',') + ')';
    return '-webkit-mask-image:' + m + ';mask-image:' + m;
  };
  const glowFade = mask('bottom', [[0, 1], [6.7, 1], [7.2, .943], [7.6, .886], [8.55, .78], [9.5, .667], [10.9, .505], [12.3, .37],
    [14.1, .257], [16.4, .143], [18.8, .076], [21.6, .038], [24.3, .01], [26, 0]]);
  const riseFade = mask('top', [[0, 1], [1.4, 1], [2.8, .85], [4.6, .6], [7.4, .36], [12.5, .15], [19.5, 0]]);
  const edgeFade = mask('top', [[0, 1], [2, .85], [6, .4], [11, .1], [15, 0]]);
  // Only the 1px ring of a box with padding:1px.
  const ring = '-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;' +
    'mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude';
  const out = {};
  Object.keys(LAMP_CHIP_LIGHT).forEach(function (state) {
    const L = LAMP_CHIP_LIGHT[state], lean = state === 'both' ? LAMP_CHIP_LEAN : null;
    out[state] =
      '<span style="' + layer + 'z-index:-1;left:-1px;right:-1px;top:calc(100% - 5px);height:26px;background:' + across(L.glow, LAMP_CHIP_GLOW) + ';' + glowFade + '"></span>' +
      '<span style="' + layer + 'z-index:-1;inset:-1px;border-radius:inherit;overflow:hidden;background:' + across(L.fill, 1, lean) + '">' +
        '<span style="position:absolute;inset:0;background:' + across(L.rise, 1, lean) + ';' + riseFade + '"></span>' +
        '<span style="position:absolute;inset:0;border-radius:inherit;' + edgeFade + '">' +
          '<span style="position:absolute;inset:0;border-radius:inherit;padding:1px;background:' + across(L.edge, LAMP_CHIP_EDGE) + ';' + ring + '"></span></span>' +
      '</span>';
  });
  return out;
})();
const LAMP_CHIP_REST = '<span style="position:absolute;pointer-events:none;z-index:-1;inset:-1px;border-radius:inherit;background:rgba(255,255,255,.07)"></span>';

// One chip as HTML. `state` is a zone's state (lampZoneState), or `both` for a room that is heated and cooled at
// once: heating, cooling and both glow. `warn` is true for a room of the warning line.
function lampZoneChip(name, reading, state, warn) {
  const L = LAMP_CHIP_LAYERS[state];
  // What lampChipPlan needs: a warning gives way last, and a chip at rest first.
  const data = ' data-rank="' + (warn ? 2 : L || state === 'unavailable' ? 1 : 0) + '" data-state="' + state + '"';
  return '<span' + data + ' style="position:relative;isolation:isolate;overflow:visible;display:inline-flex;align-items:center;gap:0;' +
    'font-size:var(--lamplight-t-state);color:' + (L ? 'var(--lamplight-ink-strong)' : 'var(--lamplight-ink-mid)') + ';' +
    'border:1px solid transparent;border-radius:999px;padding:4px 10px;background:' + LAMP_GROUND + '">' + (L || LAMP_CHIP_REST) +
    lampEsc(name) + (reading ? '&nbsp;<b style="font-weight:500' + (L ? ';color:var(--lamplight-ink-strong)' : '') + '">' + lampEsc(reading) + '</b>' : '') +
    '</span>';
}

class LampHouseClimate extends LampShell {

  static getStubConfig() {
    return { system: 'thermostat', thermostat: '', heading: { label: 'Heating' } };
  }

  setConfig(config) {
    const c = config || {}, control = c.control;
    if (Array.isArray(control)) throw new Error('`control` takes one word: dial or stepper. The rooms have their rows with each of the two.');
    if (control !== undefined && control !== null && control !== 'dial' && control !== 'stepper') throw new Error('`control: ' + control + '` is not a control of this card. Use dial or stepper, or leave it out.');
    if (control === 'dial' && c.system !== undefined && c.system !== 'thermostat') throw new Error('`control: dial` needs `system: thermostat`: the dial sets the thermostat of the house. Use `control: stepper`.');
    if (c.light_style === 'quiet' && !control) throw new Error('`light_style: quiet` needs `control` on this card. Without a control, the light says what the heating does.');
    super.setConfig(Object.assign({}, config, { light_style: c.light_style === 'quiet' ? 'quiet' : 'accent' }));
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
    this._parts().forEach(function (p) { p.disconnect(); });   // a target that waits is sent
    this._ctl = this._ctlSig = null;
    this._control = config.control || null;
    this._sig = null;
    this._house = null;
    this._st = { state: 'off', word: '' };
    this._look = this._st;
  }

  _zoneName(id, zone) { return lampHouseName(this._hass, this._houseCfg, id, zone); }

  _read() {
    this._house = lampHeatingHouse(this._hass, this._houseCfg);
    this._st = lampHouseState(this._house, this._nameOf());
    this._look = lampHouseLook(this._st, this._house);
  }

  _accent() {
    if (!this._house) this._read();
    return lampHouseColour(this._look.state, this._colours);
  }

  // The full fill while the house heats or cools, a share at rest, none when off.
  _fill(edge) {
    const full = super._fill(edge);
    if (this._quiet) return full;   // the share of quiet is in it
    const s = this._look.state;
    return lampHouseLit(s) ? full : s === 'idle' ? full * this._idleFill : 0;
  }

  // While the house heats and cools, one light has both colours (LAMP_BOTH, 10-wash.js).
  _both() {
    if (this._quiet) return false;
    if (!this._house) this._read();
    return this._look.state === 'both';
  }

  // That light is only at the top of the card, and the panel behind the settings has neither of its colours. So the settings have none. With
  // the colour of the heating, an open row that cools was red (31 December 2026).
  _tintColour() { return this._both() ? null : super._tintColour(); }

  _background() {
    if (!this._both()) return super._background();
    const edge = this._edge(), fill = this._fill(edge), own = this._config.edge_strength;
    return lampBothWash(this._colours.heating, this._colours.cooling, fill, own !== undefined ? own : edge ? LAMP_EDGE_RIM : fill, this._grain, this._bounce(), edge);
  }

  _washLayers() {
    if (!this._both() || !this._grain) return super._washLayers();
    const edge = this._edge();
    return lampBothLayers(this._colours.heating, this._colours.cooling, this._fill(edge), this._bounce(), edge);
  }

  _onHass() {
    // The household's device file, when a unit is in the config: in `air:`, in a duct, or as one of the `rooms`.
    if (!this._acFile && (this._houseCfg.air.length || Object.keys(lampDuctUnits(this._houseCfg.entries)).length ||
      (this._houseCfg.noun === 'rooms' && lampAcAny(this._hass, this._houseCfg.zones)))) {
      const me = this;
      this._acFile = true;
      lampAcLoad(this._hass, function () { me._sig = null; me._onHass(); });
    }
    // The colours can come from the dashboard (04h-dashboard.js).
    const own = lampDashFill('house-climate', this._config, this, this._hass);
    this._colours.heating = lampColour(lampOpt('thermostat', own, 'heating_color'), 'deep');
    this._colours.cooling = lampColour(lampOpt('thermostat', own, 'cooling_color'), 'deep');
    this._read();
    if (!this._content) return;
    if (this._control) this._paintControls(own);
    const h = this._house, t = h.thermostat, w = h.hot_water, units = h.air.concat(h.room_air);
    this._against = this._control ? {} : this._watch.look(this._hass, units);   // the rows have their own watch, for the notes
    const sig = JSON.stringify([this._colours, this._st, this._against, h.clash.length, units.map(function (r) { return [r.id, r.unit.ok, r.unit.mode, r.unit.action, lampRoomNow(r.unit), r.unit.use]; }), t && [t.ok, t.mode, t.current, t.target, t.low, t.high, t.preset, t.modes.length],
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
    this._parts().forEach(function (p) { p.connect(); });
    if (this._hass && this._content) this.hass = this._hass;   // the watch starts again, and the dashboard's colours can be read
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._parts().forEach(function (p) { p.disconnect(); });   // a target that waits is sent
    if (this._watch) this._watch.stop();
  }

  // ---- the controls (`control`) -----------------------------------------------

  _parts() { return this._ctl ? [this._ctl.dial, this._ctl.set, this._ctl.devices].filter(Boolean) : []; }

  // Makes the controls, and again when the dashboard gives other colours. Then draws what changed.
  _paintControls(own) {
    const looks = lampDialColours(own), delay = lampOpt('thermostat', own, 'send_delay_ms'), sig = JSON.stringify([looks, delay]), self = this;
    if (sig !== this._ctlSig) {
      this._ctlSig = sig;
      this._parts().forEach(function (p) { p.disconnect(); });
      const cfg = this._houseCfg, dialled = this._control === 'dial', many = !dialled || cfg.zones.length + cfg.air.length > 0;
      const base = { hass: function () { return self._hass; }, delay: delay, colours: looks.colours, flat: true,
        changed: function () { if (self._ctl) self._ctl.key = null; self._onHass(); } };
      const dial = dialled ? new LampDial(Object.assign({ fills: looks.fills, reading: 'House' }, base)) : null;
      // The settings of the house: beside the dial, in the row of the thermostat, or under "All rooms".
      const set = dialled || !cfg.thermostat ? new LampHouseSettings(Object.assign({ heading: dialled ? '' : 'All ' + cfg.noun }, base)) : null;
      const devices = many ? new LampHouseDevices(Object.assign({ words: lampRowPanelWords(looks.colours), noun: cfg.noun, thermostat: !dialled && !!cfg.thermostat,
        name: function (id, zone) { return self._zoneName(id, zone); }, drop: function (h) { return lampHouseDrop(own, h); }, space: '10px 14px 6px' }, base)) : null;
      this._ctlEl.replaceChildren();
      if (dial) { dial.el.append(set.un, set.head); this._ctlEl.append(dial.el, set.el); }
      else if (set) devices.settings(set);
      if (devices) this._ctlEl.append(devices.el, devices.notes);
      if (dial && devices) devices.el.style.paddingTop = '20px';
      this._ctlEl.style.paddingBottom = devices ? '10px' : '16px';
      // 8px between an open surface and the rows, and 5px between it and the foot of the card.
      this._ctlEl.style.setProperty('--lamp-surface-foot', devices ? '-12px' : '-11px');
      this._ctl = { dial: dial, set: set, devices: devices, key: null };
      if (this.isConnected) this._parts().forEach(function (p) { p.connect(); });
    }
    const c = this._ctl, h = this._house;
    const key = JSON.stringify([c.dial && c.dial.take(h.thermostat, this._st), c.set && c.set.take(h, this._modesId ? lampModeSource(this._hass, this._modesId) : null), c.devices && c.devices.take(h)]);
    if (key === c.key) return;
    c.key = key;
    this._parts().forEach(function (p) { p.paint(); });
  }

  // A zone's name, for the functions that make words.
  _nameOf() {
    const self = this;
    return function (id) { return self._zoneName(id); };
  }

  _paint() {
    super._paint();
    if (this._control) this._writeTint();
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
    this._content.className = 'lamp-house-climate-body';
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
    if (this._control) {
      const css = document.createElement('style');
      css.textContent = lampDialCss() + lampHouseSettingsCss() + lampClimateRowsCss() + lampHouseDevicesCss() + lampLookCss();
      this.shadowRoot.appendChild(css);
      this._ctl = this._ctlSig = null;
      this._ctlEl = document.createElement('div');
      this._ctlEl.dataset.flat = '';
      this._ctlEl.style.cssText = 'color:#fff;line-height:1.25;--lamp-row-start:16px;--lamp-row-end:10px;--lamp-row-out:0px';
      this._body.appendChild(this._ctlEl);
      // The dial says what the readings say.
      if (this._control === 'dial') this._content.style.display = 'none';
      else this._content.style.paddingBottom = '12px';
    }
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
    this._plate.className = 'lamp-house-climate-house';
    this._plate.style.cssText = 'position:absolute;right:-17px;top:3px;width:105px;height:59px;' +
      'mix-blend-mode:plus-lighter;pointer-events:none;' +
      '-webkit-mask-image:linear-gradient(90deg,transparent 8%,#000 26%,#000 68%,transparent 84%);' +
      'mask-image:linear-gradient(90deg,transparent 8%,#000 26%,#000 68%,transparent 84%)';
    this._card.appendChild(this._plate);
    this._sig = null;
    if (this._hass) this._onHass(this._hass);
  }

  _tap(a) { lampTap(this, a, this._houseCfg.thermostat || this._houseCfg.zones[0]); }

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

    const nameOf = this._nameOf(), both = h.air.length > 0;
    // Option 1: the numeral and the target on one baseline, then the state word and the facts on the next. The lines are
    // 4px lower than with two systems, so that the target clears the floor of the house.
    // The warning. A long name or a translation can take a second line.
    const words = lampAirWarning(h.air.concat(h.room_air), this._against || {}, nameOf);
    const warning = words ? '<div class="lamp-warning" style="display:grid;grid-template-columns:16px minmax(0,1fr);column-gap:6px;margin-top:9px;font-size:var(--lamplight-t-state);' +
      'line-height:18px;font-weight:500;color:rgb(' + LAMP_MEANINGS.conflict.ink + ')"><span>' + lampWarnMark(16) + '</span>' +
      '<span>' + lampEsc(words) + '</span></div>' : '';
    const top = both
      ? '<div style="display:flex;align-items:baseline;justify-content:space-between;gap:14px">' + num + right + '</div>' + warning + this._systems(target, clock('right'), setTo, nameOf)
      : '<div style="display:flex;align-items:baseline;justify-content:space-between;gap:14px;margin-top:4px">' + num +
        (target ? '<div style="white-space:nowrap;line-height:1;font-size:var(--lamplight-t-inline);letter-spacing:-0.01em;font-variant-numeric:tabular-nums;color:var(--lamplight-ink-strong)">' +
          setTo + target + clock('left') + '</div>' : '') + '</div>' + warning +
        '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:14px;margin-top:5.5px">' +
          '<div style="flex:0 1 auto;min-width:0;font-size:var(--lamplight-t-state);font-weight:500;line-height:1.25">' + lampHouseWordHtml(this._counted(st, h.zones, h, nameOf), this._colours) + '</div>' + right + '</div>';

    if (this._control === 'dial') return;
    if (this._control) {
      // Over the rows: the temperature, and in a home with no thermostat what the heating does. The rows say the rest.
      this._content.innerHTML = '<div style="margin-top:4px">' + num + '</div>' + (t || this._houseCfg.thermostat ? '' :
        '<div style="margin-top:5.5px;font-size:var(--lamplight-t-state);font-weight:500;line-height:1.25">' + lampHouseWordHtml(this._counted(st, h.zones, h, nameOf), this._colours) + '</div>');
      return;
    }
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
        : lampMarkIcon(l.icon, 15, 'color:rgba(255,255,255,.28)');
      return '<div style="display:grid;grid-template-columns:16px minmax(0,1fr) auto;align-items:baseline;column-gap:6px;margin-top:' + (i ? 4 : 7) + 'px">' +
        '<span style="text-align:center;font-size:var(--lamplight-t-state);line-height:18px;white-space:nowrap">' + mark + '</span>' +
        '<div style="font-size:var(--lamplight-t-state);line-height:18px;font-weight:' + (lit || l.st.clash ? 500 : 400) + '">' +
          (lit || l.st.clash ? lampHouseWordHtml(l.st, C) : '<span style="color:' + soft + '">' + lampEsc(l.st.word) + '</span>') + '</div>' +
        (l.target ? '<div style="margin-left:8px;white-space:nowrap;font-size:var(--lamplight-t-name);line-height:18px;font-variant-numeric:tabular-nums;color:' +
          (lit ? 'var(--lamplight-ink-strong)' : 'var(--lamplight-ink-mid)') + '">' + l.clock + setTo + l.target + '</div>' : '<span></span>') + '</div>';
    }).join('');
  }

  // The rooms under the hairline: one chip each, with the zones first. A unit joins the chip of the zone or room that its
  // `zone` names, and the reading is then the heating's. A room with a sensor shows that (lampRoomNow).
  // The rows are 10px apart and the chips 6px, so that a glow can fade before the row below cuts it.
  _chips(nameOf) {
    const h = this._house, against = this._against || {}, joined = {};
    const chip = function (d, states, unit) {
      // In a clash the chip has the mode too: "Bedroom · Cool".
      const id = unit ? unit.id : d.id, m = unit ? unit.unit.mode : d.mode, kind = against[id];
      const mode = lampAirClashes(h.clash, id) ? ' · ' + (LAMP_AC_MODES[m] || lampAcWord(m)) : d.closed ? ' · closed' : '';
      // The warning says that this room is heated and cooled, so its chip shows both. Without a `zone` the whole house
      // heats the room, and the chip alone would only be blue.
      const mix = kind === 'against' && (unit || h.room_air.filter(function (r) { return r.id === id; })[0]).mix;
      if (mix) states = states.concat(mix);
      const has = function (s) { return states.indexOf(s) >= 0; };
      const state = has('heating') && has('cooling') ? 'both' : has('heating') ? 'heating' : has('cooling') ? 'cooling'
        // With no report the count of the hidden chips says "+3 more", not "+3 resting" (lampChipCount).
        : has('resting') ? (lampZoneSilent(d) || (unit && lampZoneSilent(unit.unit)) ? 'silent' : 'resting') : states[0];
      return lampZoneChip(nameOf(d.id) + mode, isNaN(lampRoomNow(d)) ? '' : Math.round(lampRoomNow(d)) + '°', state, !!kind);
    };
    const list = h.zones.map(function (z) {
      const r = h.air.filter(function (x) { return x.by === z.id; })[0];
      if (r) joined[r.id] = true;
      return chip(z, [lampZoneState(z)].concat(r ? lampZoneState(r.unit) : []), r);
    }).concat(h.air.filter(function (r) { return !joined[r.id]; }).map(function (r) {
      // The heating of its room is not in this card, but `zone` names it.
      return chip(r.unit, [lampZoneState(r.unit)].concat(r.by && r.mix === 'heating' ? 'heating' : []), r);
    }));
    return list.length ? '<div class="lamp-chips" style="display:flex;gap:10px 6px;flex-wrap:wrap;margin-top:14px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.06)">' + list.join('') + '</div>' : '';
  }
}

customElements.define('lamplight-house-climate', LampHouseClimate);

window.customCards = window.customCards || [];
window.customCards.push({
  type: 'lamplight-house-climate',
  name: 'Lamplight House Climate',
  description: 'The house heating: the temperature, what the heating does now, the target, the hot water and the mode.',
  preview: false
});
