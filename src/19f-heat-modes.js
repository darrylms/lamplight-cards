// THE MODES OF A ROOM'S OWN HEATING
// Step 2 of "Set It Here" (design-docs/climate_on_dashboard_options.html, option N, 29 December 2026). A radiator, a thermostat,
// or some radiators that are set together, get the modes that they have: Schedule, On and Off, or Heat, Cool and Off.
//
// The first part has no drawing: which modes, which one is on, and what a press sends. The class is the track of words. It has
// the functions of LampAcControls (19d-air-controls.js), so the owner of some rows can keep all their controls in one list. It
// holds nothing about a pop-up: it draws in the surface that it gets (19c-settings-box.js).
//
// Rules:
//   - radiators that are set together show the modes that all of them have, and a press sets all of them
//   - when their modes differ, no word is lit. A press on one brings them together
//   - a radiator that does not answer does not count
//   - one mode is not a choice, so there is then nothing to open

// The modes to choose from, in the order of the house's thermostat (lampThermostatModes). [] when there is no choice.
function lampHeatModes(devices) {
  const on = devices.filter(function (d) { return d.ok; });
  if (!on.length) return [];
  const all = on[0].modes.filter(function (m) { return on.every(function (d) { return d.modes.indexOf(m) >= 0; }); });
  return all.length > 1 ? lampThermostatModes({ modes: all }) : [];
}

// The one mode that they have now, or null when they differ.
function lampHeatModeNow(devices) {
  const on = devices.filter(function (d) { return d.ok; });
  return on.length && on.every(function (d) { return d.mode === on[0].mode; }) ? on[0].mode : null;
}

function lampHeatModeCalls(devices, mode) {
  return devices.map(function (d) { return lampClimateModeCall(d, mode); }).filter(Boolean);
}

// The mode that a device starts in with its power button: its schedule, else heat. `turn_on` is the last choice, because
// Home Assistant then selects the mode, and with a device that can cool it can be Cool.
function lampHeatStartMode(d) {
  return ['auto', 'heat'].filter(function (m) { return d.modes.indexOf(m) >= 0; })[0] || null;
}
function lampHeatStartCalls(devices) {
  return devices.map(function (d) {
    return lampClimateModeCall(d, lampHeatStartMode(d)) || (d.ok && d.features.turn_on ? { domain: 'climate', service: 'turn_on', data: { entity_id: d.id } } : null);
  }).filter(Boolean);
}

class LampHeatControls {
  // o: { box, send(call), changed() }. `changed` runs when the controls have a new value to show.
  constructor(o) {
    this._o = o;
    this.box = o.box;
    this._devices = [];
    this._want = null;   // { v, timer } from a press until the devices report it
    this._track = null;
    this._key = null;
  }

  _wants(v, calls) {
    const self = this;
    if (!calls.length) return;
    if (this._want) clearTimeout(this._want.timer);
    const w = this._want = { v: v };
    w.timer = setTimeout(function () { if (self._want === w) { self._want = null; self._o.changed(); } }, LAMP_AC_WAIT_MS);
    calls.forEach(function (c) { self._o.send(c); });
    this._o.changed();
  }

  _shown() { return this._want ? this._want.v : lampHeatModeNow(this._devices); }

  _press(v) { if (v !== this._shown()) this._wants(v, lampHeatModeCalls(this._devices, v)); }

  // Start them, or null when Home Assistant cannot.
  get start() {
    const self = this, calls = lampHeatStartCalls(this._devices);
    if (!calls.length) return null;
    return function () {
      const modes = self._devices.filter(function (d) { return d.ok; }).map(lampHeatStartMode);
      self._wants(modes.every(function (m) { return m === modes[0]; }) ? modes[0] : null, calls);
    };
  }

  // Show the devices as they are now.
  paint(devices) {
    const self = this, modes = lampHeatModes(devices), key = modes.join();
    this._devices = devices;
    if (this._want && this._want.v === lampHeatModeNow(devices)) { clearTimeout(this._want.timer); this._want = null; }
    if (key !== this._key) {
      this._key = key;
      this._track = null;
      this.box.body.textContent = '';
      if (modes.length) {
        const first = document.createElement('div');
        first.className = 'sb-first';
        this._track = lampTrackMake(modes.map(function (m) { return { value: m, word: lampThermostatModeWord({ modes: modes }, m) }; }), 'Mode', function (v) { self._press(v); });
        first.appendChild(this._track);
        this.box.body.appendChild(first);
      }
    }
    this.box.show(modes.length > 0);
    if (this._track) lampTrackSet(this._track, this._shown());
    this.size();
  }

  // A press is sent at once, so nothing waits.
  flush() {}

  reset() {
    if (this._track) this._track._open = false;
    this.box.toggle(false);
  }

  size() {
    this.box.size();
    if (this._track) lampModeLayout(this._track, !!this._track._open);
  }
}
