// The house: the state words, the colours and the picture that lamplight-thermostat and its
// #heating sheet share.
//
// THE DECISION (4 Dec 2026, design-docs/heating_panel_options.html, rev 5)
// One picture for every device class: a house on a horizon, lit by what the house does now. The
// four plates are cut from the household's reference images (93g-house-plates.js). The panel
// shows the house small at its top right; the sheet header shows it at full size.
//
// THE STATE IS READ, NEVER CALCULATED (04-climate-source.js). The picture follows hvac_action as
// the device reports it:
//   heating   hvac_action heating or preheating
//   cooling   hvac_action cooling
//   idle      the device is on and does not heat or cool now, or it reports no hvac_action
//   off       the HVAC mode is off, or the device is not there
// A house with no thermostat takes the zones' state from lampHeatingHouse.

// The words in the household's language.
const LAMP_HOUSE_MODE_WORDS = {
  auto: 'Schedule', heat: 'On', off: 'Off', cool: 'Cool', heat_cool: 'Auto', dry: 'Dry', fan_only: 'Fan'
};
const LAMP_HOUSE_WATER_WORDS = { on: 'On', off: 'Off', auto: 'Schedule', eco: 'Eco', heat_pump: 'Heat pump' };
const LAMP_HOUSE_ACTION_WORDS = {
  heating: 'Heating', preheating: 'Heating', cooling: 'Cooling', idle: 'Idle', off: 'Off',
  defrosting: 'Defrosting', drying: 'Drying', fan: 'Fan'
};

// The plate frame in the sheet header, from its right edge: 199 x 112 at y 24. The horizon is at
// y 120, as on every pop-up hero.
const LAMP_HOUSE_HERO = { w: 199, h: 112, top: 24 };
// The title must end this far from the right edge of the header: the left eave is at W - 143.
const LAMP_HOUSE_ROOM = 143;

function lampHouseWord(map, v) {
  if (v === null || v === undefined) return '';
  if (map[v]) return map[v];
  const s = String(v).replace(/_/g, ' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// The state of the house, for the picture and the light. `house` is from lampHeatingHouse.
function lampHouseState(house) {
  const t = house && house.thermostat;
  if (t) {
    if (!t.ok) return { state: 'off', word: 'Unavailable', gone: true };
    if (t.mode === 'off') return { state: 'off', word: 'Off' };
    const a = t.action;
    if (a === 'heating' || a === 'preheating') return { state: 'heating', word: lampHouseWord(LAMP_HOUSE_ACTION_WORDS, a) };
    if (a === 'cooling') return { state: 'cooling', word: 'Cooling' };
    if (a === 'off') return { state: 'off', word: 'Off' };
    if (a === null) return { state: 'idle', word: lampHouseWord(LAMP_HOUSE_MODE_WORDS, t.mode) };
    return { state: 'idle', word: lampHouseWord(LAMP_HOUSE_ACTION_WORDS, a) };
  }
  if (house && house.heating === true) return { state: 'heating', word: 'Heating' };
  if (house && house.heating === false) return { state: 'idle', word: 'Idle' };
  return { state: 'off', word: house && house.zones.length ? 'Off' : 'Unavailable', gone: !(house && house.zones.length) };
}

// The colour of a state: the word, the panel fill and the dial. Idle and off take the rest colour.
function lampHouseColour(state, colours) {
  return state === 'heating' ? colours.heating : state === 'cooling' ? colours.cooling : colours.idle;
}

// The mode word: Boost when the boost preset is on, else the HVAC mode in household words.
function lampHouseModeWord(t) {
  if (!t || !t.ok) return '';
  if (t.preset === 'boost') return 'Boost';
  return lampHouseWord(LAMP_HOUSE_MODE_WORDS, t.mode);
}

// The sheet header: the plate at the right, laid with plus-lighter. A change while the sheet is
// open fades the old plate out and the new one in (the lp-in and lp-out classes of 94-popup.js).
function lampHeroHouse(o) {
  const P = LAMP_HOUSE_HERO, x = o.W - P.w;
  const img = (state, cls) => '<image href="' + LAMP_HOUSE_PLATES[state] + '" x="' + x + '" y="' + P.top +
    '" width="' + P.w + '" height="' + P.h + '" style="mix-blend-mode:plus-lighter"' + (cls ? ' class="' + cls + '"' : '') + '/>';
  let g = '';
  if (o.from) g += img(o.from, 'lp-out');
  g += img(o.state, o.from ? 'lp-in' : '');
  const lit = o.state === 'heating' || o.state === 'cooling';
  // The glow behind the title stands on the flame: x 270 of 375, y 86.
  return { svg: '<svg width="' + o.W + '" height="220" viewBox="0 0 ' + o.W + ' 220">' + g + '</svg>',
    x: o.W - 105, y: 86, at: lit ? o.acc : '0,0,0' };
}
