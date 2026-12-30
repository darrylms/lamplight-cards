// lamplight-climate-controls. A stepper for each thing that heats or cools a room, straight on the dashboard.
//
// THE DECISION (29 December 2026, design-docs/climate_on_dashboard_options.html "Set It Here", options A, D, I and K; GitHub
// issue 11). It is a ROW, not a panel: put it inside a `lamplight-panel`, under a `lamplight-climate` card or alone. The user
// chooses between the two by what is in the panel, so there is no key for it. Under the climate row, set `show_heating: false`
// on that row: these rows say the same.
//
// THE ROWS are those of the climate sheet (19g-climate-rows.js, 19h-room-devices.js): the name, what the device does, and a
// stepper. The name opens the settings in the row, or the list of the TRVs, one at a time. There is no pop-up. A press is
// sent `send_delay_ms` after the last one, and at once when the card leaves the page.
//
// THE NOTES (option K) stand under the rows, so that no row moves when one comes: two devices that work against each other
// for 10 minutes, and a window that is open for `open_window_minutes` while the room heats. They have no "Worth a look"
// heading: on a card the note is enough.
//
// THE SIDES. The rows go to the edges of the panel, and the text stands 16px in, as in each other card of a panel. The ring of
// the plus button is 6px in from its touch area, so the row ends 10px in.
//
// THE LIGHT (30 December 2026, "Two Lights, One Corner" option 6, design-docs/controls_on_the_wash_options.html). The panel has the light
// of this place, so the rows add only the line under a target that heats or cools, and the open settings are one even surface in
// the panel's colour (`flat` in 18-stepper.js and 19c-settings-box.js). In a pop-up the rows keep the light they had.
//
// THE WORDS "Heating" and "Cooling" have 5% white in them. The fill of a panel is lighter than the ground of a pop-up: on the open
// surface the red word was at 4.38:1 with the lightest accents, under the 4.5:1 of master design §13.
//
// Configuration: the same keys as the room's lamplight-climate-detail, with the same meaning. One of `climate`, `zone`, `air` or
// `fan` is necessary.
//   climate, zone, air, fan      the devices of the room
//   area, temperature            the room's own reading. It says why a device rests or works ("thermostat 21.5°")
//   humidity                     the colour of the drop in Dry
//   windows, open_window_minutes the note of an open window. Default 2
//   heating_color, cooling_color, send_delay_ms   as in lamplight-house-climate. These and open_window_minutes can be set once for
//                                the whole dashboard (04h-dashboard.js)

const LAMP_CONTROLS_WORDS = 0.05;

class LampClimateControls extends HTMLElement {

  static getStubConfig() {
    return { climate: '' };
  }

  setConfig(config) {
    if (!config) throw new Error('no configuration');
    lampHeatingRoomCheck(config);
    if (!['climate', 'zone', 'air', 'fan'].some(function (k) { return lampIdList(config[k]).length > 0; })) throw new Error('lamplight-climate-controls needs a `climate`, `zone`, `air` or `fan`');
    this._given = config;
    this._setup();
  }

  // The dashboard's values for the keys that this card does not have, and a climate entity that is a fan moved to `fan:`.
  _filled() { return this._hass ? lampFanConfig(this._hass, lampDashFill('climate-controls', this._given, this, this._hass)) : this._given; }

  _setup() {
    const self = this, c = this._config = this._filled();
    const colours = { heating: lampColour(lampOpt('thermostat', c, 'heating_color'), 'deep'), cooling: lampColour(lampOpt('thermostat', c, 'cooling_color'), 'deep') };
    const word = function (k) { return lampClimateMix(lampClimateTriple(colours[k]), [255, 255, 255], LAMP_CONTROLS_WORDS).join(','); };
    this._sig = JSON.stringify(c);
    if (this._devices) this._devices.disconnect();   // a target that waits is sent
    this._devices = new LampRoomDevices(lampRoomSetup(c), { hass: function () { return self._hass; }, delay: lampOpt('thermostat', c, 'send_delay_ms'),
      colours: colours, words: { heating: word('heating'), cooling: word('cooling') },
      minutes: lampOpt('climate-detail', c, 'open_window_minutes'), windows: true, flat: true, space: '10px 14px 6px', file: function () { self._update(); } });
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    this.style.display = 'block';
    const card = document.createElement('ha-card');
    [['background', 'transparent'], ['border', 'none'], ['border-radius', '0'], ['box-shadow', 'none'], ['backdrop-filter', 'none'], ['-webkit-backdrop-filter', 'none'],
     ['padding', '0 0 8px'], ['display', 'block'], ['text-align', 'left']
    ].forEach(function (p) { card.style.setProperty(p[0], p[1], 'important'); });
    card.style.cssText += ';--lamp-row-start:16px;--lamp-row-end:10px;--lamp-row-out:0px;font-family:var(--primary-font-family, Roboto, Noto, sans-serif);line-height:1.25';
    card.appendChild(this._devices.el);
    this.shadowRoot.innerHTML = '<style>' + lampLookCss() + lampClimateRowsCss() + '</style>';
    this.shadowRoot.appendChild(card);
    if (this.isConnected) this._devices.connect();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._sig !== JSON.stringify(this._filled())) this._setup();
    this._update();
  }

  _update() {
    if (!this._hass) return;
    const s = lampRoomSensors(this._hass, this._config);
    this._devices.read(s.temperature, s.humidity);
    this._devices.paint({});
  }

  connectedCallback() {
    if (!this._devices) return;
    this._devices.connect();
    if (this._hass) this.hass = this._hass;   // the dashboard's settings can be read from here on, and the watches start again
  }

  disconnectedCallback() { if (this._devices) this._devices.disconnect(); }

  getCardSize() { return 1 + this._devices.size(); }
}

customElements.define('lamplight-climate-controls', LampClimateControls);

window.customCards = window.customCards || [];
window.customCards.push({
  type: 'lamplight-climate-controls',
  name: 'Lamplight Climate Controls',
  description: 'A stepper for each heating, cooling or fan device of a room, for a panel.',
  preview: false
});
