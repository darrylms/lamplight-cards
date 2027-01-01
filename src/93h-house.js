// The house: the state words, the colours and the picture that lamplight-house-climate and its
// #heating sheet share.
//
// THE DECISION (4 Dec 2026, design-docs/heating_panel_options.html, rev 5)
// One picture for every device class: a house on a horizon, lit by what the house does now. The
// plates are cut from the household's reference images, or drawn to match them (93g-house-plates.js). The panel
// shows the house small at its top right; the sheet header shows it at full size.
//
// THE STATE IS READ, NEVER CALCULATED (04-climate-source.js). The picture follows hvac_action as
// the device reports it:
//   heating   hvac_action heating or preheating
//   cooling   hvac_action cooling
//   idle      the device is on and does not heat or cool now, or it reports no hvac_action
//   off       the HVAC mode is off, or the device is not there
// With `air:`, the picture and the light show the air conditioners also (lampHouseLook): one that heats or cools
// lights the house while the boiler rests.
// A device that is not there (`gone`) has its own picture, the empty house: the card does not know that it is off.
// A house with no thermostat takes the zones' state from lampHeatingHouse (mix), and has a fifth state:
//   both      one zone heats while another cools. The plate shows the flame and the waves in one house (HC1,
//             design-docs/heating_a4_design.html, A4 question 15)
// With no thermostat the word names what happens (A4 question 1, Picture 3's names): one zone, "Upstairs
// heating"; two, "Lounge and Study heating"; three or more, "3 zones heating" (or "3 rooms heating"); all of them, "Heating
// everywhere"; both kinds at once, "Heating and cooling" (L2); none, "Resting" or "Off". When nothing acts and a zone
// gives no report, the word is its mode, "Heat mode", as on the rows of the sheets (the household, 30 December 2026).

// The words in the household's language.
const LAMP_HOUSE_MODE_WORDS = {
  auto: 'Schedule', heat: 'On', off: 'Off', cool: 'Cool', heat_cool: 'Auto', dry: 'Dry', fan_only: 'Fan'
};
const LAMP_HOUSE_WATER_WORDS = { on: 'On', off: 'Off', auto: 'Schedule', eco: 'Eco', heat_pump: 'Heat pump' };
const LAMP_HOUSE_ACTION_WORDS = {
  heating: 'Heating', preheating: 'Heating', cooling: 'Cooling', idle: 'Idle', off: 'Off',
  defrosting: 'Defrosting', drying: 'Drying', fan: 'Fan'
};

// The plate frame in the sheet header: 199 x 112 at y 24. The horizon is at y 120, as on every pop-up hero.
// `past` is how far the frame goes past the right edge of the header (the household, 1 January 2027: the house was 17px from
// "Heating and cooling"). The eaves are at W - 131 and W - 55, 1px before the close button. The part that is cut has no light.
const LAMP_HOUSE_HERO = { w: 199, h: 112, top: 24, past: 12 };
// The limit for the title, from the right edge of the header. It is 12px more than the left eave needs: with the eave as the
// limit, a long title goes back to 24px and takes the space that `past` gives.
const LAMP_HOUSE_ROOM = 143;

// A thermostat that can also cool (phase 14 step B, question C, 20 Dec 2026): "On" does not say that it
// means heating, so `heat` is "Heat", and Off goes last. A thermostat that only heats keeps "On".
function lampThermostatCools(t) {
  return !!t && (t.modes.indexOf('cool') >= 0 || t.modes.indexOf('heat_cool') >= 0);
}
function lampThermostatModeWord(t, m) {
  return m === 'heat' && lampThermostatCools(t) ? 'Heat' : lampHouseWord(LAMP_HOUSE_MODE_WORDS, m);
}
// The thermostat's modes in the order of LAMP_HOUSE_MODE_WORDS; Off last when it can cool.
function lampThermostatModes(t) {
  const order = Object.keys(LAMP_HOUSE_MODE_WORDS), cools = lampThermostatCools(t);
  const rank = function (m) { const i = order.indexOf(m); return cools && m === 'off' ? 100 : cools && m === 'heat_cool' ? 0.5 : i < 0 ? 99 : i; };
  return t.modes.slice().sort(function (a, b) { return rank(a) - rank(b); });
}

function lampHouseWord(map, v) {
  if (v === null || v === undefined) return '';
  if (map[v]) return map[v];
  const s = String(v).replace(/_/g, ' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// Picture 3's names for the zones that heat (or cool). `nameOf(id)` gives a zone's name.
function lampHouseActiveWord(house, mix, nameOf) {
  const ids = mix === 'heating' ? house.heating_ids : house.cooling_ids;
  const verb = mix === 'heating' ? 'heating' : 'cooling';
  const total = house.zones.filter(function (z) { return z.ok; }).length;
  const name = function (id) {
    if (nameOf) return nameOf(id);
    const z = house.zones.filter(function (d) { return d.id === id; })[0];
    return z && z.name ? z.name : id;
  };
  if (ids.length === total && total > 1) return (mix === 'heating' ? 'Heating' : 'Cooling') + ' everywhere';
  if (ids.length === 1) return name(ids[0]) + ' ' + verb;
  if (ids.length === 2) return name(ids[0]) + ' and ' + name(ids[1]) + ' ' + verb;
  return ids.length + ' ' + (house.noun || 'zones') + ' ' + verb;
}

// The Overview card counts from two: "Living room cooling", then "2 rooms cooling". Two long names took a second line
// of the card, and the chips under the words say which rooms they are (the household, 23 December 2026).
function lampHouseCount(devices, state, noun, nameOf) {
  const on = devices.filter(function (d) { return lampZoneState(d) === state; });
  return on.length === 1 ? nameOf(on[0].id) + ' ' + state : on.length + ' ' + (noun || 'zones') + ' ' + state;
}

// Is the house lit: does a zone or the thermostat heat or cool now.
function lampHouseLit(state) {
  return state === 'heating' || state === 'cooling' || state === 'both';
}

// The key of the picture in LAMP_HOUSE_PLATES.
function lampHousePlate(st) { return st.gone ? 'gone' : st.state; }

// The state of the house, for the picture and the light. `house` is from lampHeatingHouse. `nameOf` is
// optional: it gives a zone's name for Picture 3's names.
function lampHouseState(house, nameOf) {
  const st = lampHouseOwnState(house, nameOf), t = house && house.thermostat;
  // With the units of `air:` in the same card, "Off" alone would speak for them too.
  if (house && house.air && house.air.length && !lampThermostatCools(t) && ['Off', 'Idle', 'Resting'].indexOf(st.word) >= 0) st.word = 'Heating ' + st.word.toLowerCase();
  return st;
}
// The mode of the heating that gives no report, or ''. `heat` comes first, because one zone in it can heat now. The
// mode `auto` of a heating is its schedule (lampHouseRow). An air conditioner has its own words (lampAirState).
function lampHouseSilentWord(house) {
  const air = (house.room_air || []).map(function (r) { return r.id; });
  const modes = house.zones.filter(function (z) { return lampZoneSilent(z) && air.indexOf(z.id) < 0; }).map(function (z) { return z.mode; });
  const m = modes.indexOf('heat') >= 0 ? 'heat' : modes[0];
  return !m ? '' : m === 'auto' ? 'Schedule mode' : (LAMP_AC_MODES[m] || lampAcWord(m)) + ' mode';
}
function lampHouseOwnState(house, nameOf) {
  const t = house && house.thermostat;
  if (t) {
    if (!t.ok) return { state: 'off', word: 'Unavailable', gone: true };
    if (t.mode === 'off') return { state: 'off', word: 'Off' };
    const a = t.action;
    if (a === 'heating' || a === 'preheating') return { state: 'heating', word: lampHouseWord(LAMP_HOUSE_ACTION_WORDS, a) };
    if (a === 'cooling') return { state: 'cooling', word: 'Cooling' };
    if (a === 'off') return { state: 'off', word: 'Off' };
    if (a === null) return { state: 'idle', word: lampThermostatModeWord(t, t.mode) };
    return { state: 'idle', word: lampHouseWord(LAMP_HOUSE_ACTION_WORDS, a) };
  }
  // Every room is an air conditioner (04e-house-air.js).
  if (house && house.room_air && house.room_air.length && house.room_air.length === house.zones.length) {
    return lampAirState(house.room_air, house.clash, nameOf || function (id) { return id; });
  }
  const mix = house ? house.mix : 'none';
  if (mix === 'both') return { state: 'both', word: 'Heating and cooling', parts: [['Heating', 'heat'], [' and ', 'quiet'], ['cooling', 'cool']] };
  if (mix === 'heating' || mix === 'cooling') return { state: mix, word: lampHouseActiveWord(house, mix, nameOf) };
  if (mix === 'resting') return { state: 'idle', word: lampHouseSilentWord(house) || 'Resting' };
  if (mix === 'off') return { state: 'off', word: 'Off' };
  return { state: 'off', word: 'Unavailable', gone: true };
}

// The state for the picture and the light: all that the house does, the units of `air:` too (the household,
// 22 December 2026: "If any activity is active in the house then it should be reflected"). `st` is from
// lampHouseState and stays the heating's own state: the word by the numeral says it. With no unit, it is `st`.
function lampHouseLook(st, house) {
  if (!house || !house.air || !house.air.length) return st;
  const a = lampAirState(house.air, [], function (id) { return id; });
  const has = function (k) { return [st.state, a.state].some(function (s) { return s === k || s === 'both'; }); };
  const hot = has('heating'), cold = has('cooling');
  if (hot || cold) return { state: hot && cold ? 'both' : hot ? 'heating' : 'cooling' };
  if (st.state === 'idle' || a.state === 'idle') return { state: 'idle' };
  return st;
}

// The word as HTML: one colour, or the parts of "Heating and cooling" in their own colours.
function lampHouseWordHtml(st, colours) {
  const one = function (txt, css) { return '<span style="color:' + css + '">' + lampEsc(txt) + '</span>'; };
  if (st.clash) return one(st.word, 'rgb(' + LAMP_MEANINGS.attention.mark + ')');
  if (st.parts) {
    return st.parts.map(function (p) {
      return one(p[0], p[1] === 'heat' ? 'rgb(' + colours.heating + ')' : p[1] === 'cool' ? 'rgb(' + colours.cooling + ')' : 'var(--lamplight-ink-quiet)');
    }).join('');
  }
  return one(st.word, lampHouseLit(st.state) ? 'rgb(' + lampHouseColour(st.state, colours) + ')' : 'var(--lamplight-ink-soft)');
}

// The colour of a state: the word, the panel fill and the dial. Idle and off take the rest colour. `both` has no one
// colour: the light of the panel and the glow of the sheet draw the two (LAMP_BOTH, 10-wash.js; lampHeroHouse).
function lampHouseColour(state, colours) {
  return state === 'heating' || state === 'both' ? colours.heating : state === 'cooling' ? colours.cooling : colours.idle;
}

// The sheet header: the plate at the right, laid with plus-lighter. A change while the sheet is
// open fades the old plate out and the new one in (the lp-in and lp-out classes of 94-popup.js).
function lampHeroHouse(o) {
  const P = LAMP_HOUSE_HERO, x = o.W - P.w + P.past;
  const img = (plate, cls) => '<image href="' + LAMP_HOUSE_PLATES[plate] + '" x="' + x + '" y="' + P.top +
    '" width="' + P.w + '" height="' + P.h + '" style="mix-blend-mode:plus-lighter"' + (cls ? ' class="' + cls + '"' : '') + '/>';
  let g = '';
  if (o.from) g += img(o.from, 'lp-out');
  g += img(o.plate, o.from ? 'lp-in' : '');
  const lit = lampHouseLit(o.state);
  // The glow behind the title stands on the flame: x 282 of 375, y 86. With `cold`, the house heats and cools: the warm
  // glow moves left and a cold one stands at the right.
  return { svg: '<svg width="' + o.W + '" height="220" viewBox="0 0 ' + o.W + ' 220">' + g + '</svg>',
    x: o.W - (o.cold ? 145 : 105) + P.past, y: 86, at: lit ? o.acc : '0,0,0', more: o.cold ? { x: o.W - 50 + P.past, y: 86, at: o.cold } : null };
}
