// The heating config and the house modes (A4 kind 3, design-docs/heating_a4_design.html, revisions 10
// to 13, 18 and 19 December 2026). lamplight-thermostat, lamplight-thermostat-detail, their sheet
// header and the room cards share it.

// ---- The system key (revision 11) ----
// The house cards say first what kind of home it is, and accept only the keys that fit:
//   thermostat   one thermostat runs the house     needs `thermostat`, allows `zones`
//   zones        a few zones, no house target      needs `zones`, allows `modes`
//   rooms        each room has its own heating     needs `rooms`, allows `modes`
// `hot_water`, `air` (the air conditioners beside the heating, phase 14 step C) and `outdoor` (the air conditioners
// that share an outdoor unit) are valid in all three. A
// wrong key is an error. A near miss of a heating key is an error too. Other unknown keys pass, because Home
// Assistant and add-ons put keys of their own on a card.
const LAMP_HEATING_SYSTEMS = ['thermostat', 'zones', 'rooms'];
const LAMP_HEATING_KEYS = ['system', 'thermostat', 'hot_water', 'zones', 'rooms', 'modes', 'air', 'outdoor'];
const LAMP_HEATING_MODE_DOMAINS = ['climate', 'select', 'input_select'];

// True when one edit turns `a` into `b`: a letter more, less or changed, or two letters swapped.
function lampOneEdit(a, b) {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (a.length > b.length) return a.slice(i + 1) === b.slice(i);
  if (b.length > a.length) return b.slice(i + 1) === a.slice(i);
  if (a.slice(i + 1) === b.slice(i + 1)) return true;
  return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
}

function lampHasKey(config, key) {
  const v = config[key];
  return v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && !v.length);
}

// The heating config of a house card, or an Error that names the key and says what to do.
//   zones   the zones or the rooms, as { entity, name, unit }. `unit` is the ducted air conditioner of a zone
//           (04f-ducted.js)
//   noun    what the words call them: 'zones' or 'rooms'
//   air     the air conditioners, as { entity, name, zone } (lampAcConfig)
//   outdoor the units that share an outdoor unit, as [[ids]] (lampOutdoorList)
function lampHeatingConfig(config) {
  const c = config || {};
  const fail = function (text) { throw new Error(text); };
  const flat = function (k) { return String(k).toLowerCase().replace(/[_\- ]/g, ''); };
  Object.keys(c).forEach(function (k) {
    if (LAMP_HEATING_KEYS.indexOf(k) >= 0) return;
    const near = LAMP_HEATING_KEYS.filter(function (x) { return flat(k) === flat(x) || lampOneEdit(flat(k), flat(x)); })[0];
    if (near) fail('`' + k + '` is not a key. Did you mean `' + near + '`?');
  });
  const system = c.system;
  if (!lampHasKey(c, 'system')) {
    fail('Add `system`: thermostat (one thermostat runs the house), zones (a few zones) or rooms (each room has its own heating).');
  }
  if (LAMP_HEATING_SYSTEMS.indexOf(system) < 0) fail('`system: ' + system + '` is not a system. Use thermostat, zones or rooms.');

  const no = function (key, advice) {
    if (lampHasKey(c, key)) fail('`' + key + '` does not work with `system: ' + system + '`. ' + advice);
  };
  if (system === 'thermostat') {
    no('rooms', 'List the zones under `zones`, or use `system: rooms`.');
    no('modes', 'The thermostat\'s own modes are shown.');
    if (!lampHasKey(c, 'thermostat')) fail('`system: thermostat` needs a `thermostat`.');
  } else {
    no('thermostat', 'Use `system: thermostat`.');
    if (system === 'zones') no('rooms', 'List the zones under `zones`, or use `system: rooms`.');
    else no('zones', 'List the rooms under `rooms`, or use `system: zones`.');
  }

  const key = system === 'rooms' ? 'rooms' : 'zones';
  const list = (Array.isArray(c[key]) ? c[key] : (lampHasKey(c, key) ? [c[key]] : []))
    .map(function (z) { return typeof z === 'string' ? { entity: z } : z; })
    .filter(function (z) { return z && z.entity; });
  if (system !== 'thermostat' && !list.length) fail('`system: ' + system + '` needs a list of `' + key + '`.');
  if (lampHasKey(c, 'modes') && (typeof c.modes !== 'string' || LAMP_HEATING_MODE_DOMAINS.indexOf(c.modes.split('.')[0]) < 0)) {
    fail('`modes` takes one entity: a climate, a select or an input_select.');
  }
  lampDuctCheck(list);
  const air = lampAcConfig(c.air), listed = list.map(function (z) { return z.entity; }).concat(c.thermostat || []);
  air.forEach(function (x) {
    if (listed.indexOf(x.entity) >= 0) fail('`' + x.entity + '` is in `air` and in the heating. Put it in one of them.');
  });
  const outdoor = lampHasKey(c, 'outdoor') ? c.outdoor : [], known = listed.concat(air.map(function (x) { return x.entity; }));
  if (!Array.isArray(outdoor)) fail('`outdoor` takes a list: the air conditioners that share one outdoor unit.');
  lampIdList(outdoor.reduce(function (a, x) { return a.concat(x); }, [])).forEach(function (id) {
    if (known.indexOf(id) < 0) fail('`' + id + '` is in `outdoor`, but not in this card. Add it to `air` or `rooms` first.');
  });
  return {
    system: system,
    thermostat: system === 'thermostat' ? c.thermostat : null,
    hot_water: c.hot_water || null,
    zones: list,
    modes: c.modes || null,
    air: air,
    outdoor: lampHasKey(c, 'outdoor') ? lampOutdoorList(outdoor) : [],
    noun: key
  };
}

// A room card: `climate` is the room's own heating, `zone` the zone it is in, and `air` its air conditioner.
// One entity has one of these places.
function lampHeatingRoomCheck(config) {
  const own = lampIdList(config && config.climate);
  lampDuctCheck(config && config.zone);
  const both = lampIdList(config && config.zone).filter(function (id) { return own.indexOf(id) >= 0; })[0];
  if (both) throw new Error('`' + both + '` is in both `climate` and `zone`. Put it in one of them.');
  lampAcConfig(config && config.air, true).forEach(function (x) {
    if (own.concat(lampIdList(config.zone)).indexOf(x.entity) >= 0) throw new Error('`' + x.entity + '` is in `air` and in the room\'s heating. Put it in one of them.');
  });
}

// ---- The modes (revisions 12 and 13) ----
// The word and the icon come from the name Home Assistant uses inside, never from a word on the
// screen. Capitals, spaces and underscores do not count. A name that is not here is shown as it is,
// with a plain dot: the card does not guess from a part of a word.
const LAMP_MODE_MEANINGS = {
  auto: 'schedule', schedule: 'schedule', none: 'schedule',
  eco: 'eco', autowitheco: 'eco', away: 'away', dayoff: 'dayoff', off: 'off', heatingoff: 'off',
  heat: 'manual', manual: 'manual', custom: 'custom', home: 'home', comfort: 'comfort', sleep: 'sleep',
  boost: 'boost', activity: 'activity', cool: 'cool', heatcool: 'heatcool', dry: 'dry', fanonly: 'fan'
};
// [the word, the icon]. The icons of Home Assistant's own names are its own.
const LAMP_MODE_INFO = {
  schedule: ['Schedule', 'mdi:clock-outline'], eco: ['Eco', 'mdi:leaf'], away: ['Away', 'mdi:account-arrow-right'],
  dayoff: ['Day off', 'mdi:calendar-star'], off: ['Off', 'mdi:power'], manual: ['On', 'mdi:hand-back-right'],
  custom: ['Custom', 'mdi:tune-variant'], home: ['Home', 'mdi:home'], comfort: ['Comfort', 'mdi:sofa'],
  sleep: ['Sleep', 'mdi:bed'], boost: ['Boost', 'mdi:rocket-launch'], activity: ['Activity', 'mdi:motion-sensor'],
  cool: ['Cool', 'mdi:snowflake'], heatcool: ['Auto', 'mdi:sun-snowflake-variant'],
  dry: ['Dry', 'mdi:water-percent'], fan: ['Fan', 'mdi:fan']
};

function lampModeInfo(raw) {
  const s = String(raw === null || raw === undefined ? '' : raw);
  const meaning = LAMP_MODE_MEANINGS[s.toLowerCase().replace(/[_\- ]/g, '')] || null;
  if (meaning) {
    return { meaning: meaning, word: LAMP_MODE_INFO[meaning][0], icon: LAMP_MODE_INFO[meaning][1], schedule: meaning === 'schedule' };
  }
  // An unknown name, split at underscores and capitals: auto_with_reset gives "Auto with reset".
  const w = s.replace(/[_-]+/g, ' ').replace(/([a-z])([A-Z])/g, function (m, a, b) { return a + ' ' + b.toLowerCase(); });
  return { meaning: null, word: w.charAt(0).toUpperCase() + w.slice(1), icon: 'mdi:circle-medium', schedule: false };
}

// The entity that holds the house modes (`modes:`), as one record. null when it is not there.
//   options   the raw names, in the entity's own order
//   current   the raw name that is on now; null when the entity does not answer
// A climate entity gives its preset modes, else its HVAC modes. A select gives its options.
function lampModeSource(hass, id) {
  const s = id && hass && hass.states && hass.states[id];
  if (!s) return null;
  const a = s.attributes || {}, domain = id.split('.')[0], ok = !lampNoState(s);
  let options, current, call;
  if (domain === 'climate') {
    const presets = Array.isArray(a.preset_modes) && a.preset_modes.length > 0;
    options = presets ? a.preset_modes : (Array.isArray(a.hvac_modes) ? a.hvac_modes : []);
    current = presets ? (a.preset_mode || 'none') : s.state;
    call = presets ? { domain: 'climate', service: 'set_preset_mode', key: 'preset_mode' }
      : { domain: 'climate', service: 'set_hvac_mode', key: 'hvac_mode' };
  } else {
    options = Array.isArray(a.options) ? a.options : [];
    current = s.state;
    call = { domain: domain, service: 'select_option', key: 'option' };
  }
  return { id: id, ok: ok, options: options.slice(), current: ok ? current : null, call: call };
}

// The service call that sets a house mode, when the entity lists it. Else null.
function lampModeSetCall(source, value) {
  if (!source || !source.ok || source.options.indexOf(value) < 0) return null;
  const data = { entity_id: source.id };
  data[source.call.key] = value;
  return { domain: source.call.domain, service: source.call.service, data: data };
}

// The mode a house thermostat shows on the Overview (revision 12, M4 and S2).
//   clock   true while it follows its schedule: a clock stands beside "set to"
//   row     the mode off the schedule (lampModeInfo), or null
// A thermostat with no schedule and only On and Off shows no mode. Off is already the word under the
// temperature.
function lampThermostatMode(t) {
  const out = { clock: false, row: null };
  if (!t || !t.ok || t.mode === 'off') return out;
  if (t.preset && t.preset !== 'none') { out.row = lampModeInfo(t.preset); return out; }
  if (t.modes.indexOf('auto') >= 0) {
    if (t.mode === 'auto') out.clock = true;
    else out.row = lampModeInfo(t.mode);
  } else if (t.modes.some(function (m) { return m !== 'heat' && m !== 'off'; })) {
    out.row = lampModeInfo(t.mode);
  }
  return out;
}

// ---- Many zones or rooms: two lines of chips, never a third (23 December 2026) ----
// The first rule (revision 12, C3) let a chip that heats or cools make a third line, and the card then looked too
// busy (the household). The words above the chips say how many rooms work, and the sheet has them all.
// widths   the width of each chip, in the config's order
// ranks    who gives way first: 0 at rest or off, 1 at work or not answering, 2 with a warning
// countW   gives the width of the count when n chips are hidden
// The result is the indexes to hide: the lowest rank first, from the end, at least two, or none. The chips that
// stay keep their order. One chip always stays.
function lampChipPlan(widths, ranks, countW, width, gap) {
  const lines = function (list) {
    let n = 1, x = -gap;
    list.forEach(function (w) {
      if (x + gap + w > width + 0.5 && x >= 0) { n++; x = w; } else x += gap + w;
    });
    return n;
  };
  if (lines(widths) <= 2) return [];
  const order = widths.map(function (w, i) { return i; }).sort(function (a, b) { return ranks[a] - ranks[b] || b - a; });
  for (let n = 2; n < order.length; n++) {
    const hide = order.slice(0, n);
    const shown = widths.filter(function (w, i) { return hide.indexOf(i) < 0; });
    if (lines(shown.concat([countW(n)])) <= 2) return hide;
  }
  return order.slice(0, -1);
}

// The words of the count, from the states of the hidden chips: { text, state }. `state` is heating or cooling when
// they all do that, else null.
function lampChipCount(states) {
  const all = function (s) { return states.every(function (x) { return x === s; }); }, n = '+' + states.length + ' ';
  if (all('heating') || all('cooling')) return { text: n + states[0], state: states[0] };
  if (all('off')) return { text: n + 'off', state: null };
  if (states.every(function (x) { return x === 'off' || x === 'resting'; })) return { text: n + 'resting', state: null };
  return { text: n + 'more', state: null };
}
