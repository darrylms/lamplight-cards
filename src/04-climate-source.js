// Climate sources: one model of a room's heating, and one of the house's, from the entities.
//
// Phase 14, step A1 (lamplight-build/plans.md, "Phase 14 — climate devices", 30 Nov 2026).
// This file has no element and draws nothing. The climate cards will read it in steps A2 to A5.
//
// ROLES, NOT DEVICE TYPES
// Home Assistant puts thermostats, TRVs, heat pumps and air conditioners in one domain, climate.*.
// HA cannot tell which role an entity has, so the household says it by where the entity goes in
// the config:
//   house controller   lamplight-heating `thermostat:`   the boiler for the whole house
//   zone or device     a room's `climate:`               the target for that room
//   air conditioner    a room's `air:`                   a second system in a room with its own heating
//                                                        (phase 14 step C; 04c-devices.js)
//   shared zone        a room's `zone:`                  one zone that covers several rooms
//                                                        (phase 14 step A4; see "Zones" below)
//   reading only       a room's `temperature:`           a climate entity there gives its
//                                                        current_temperature, never its target
// The rule: a target shows only where a change to it acts. A house thermostat in the hallway
// measures the hallway, but its target is the house's, so it goes on the Overview.
//
// WHAT THE MODEL READS
// The model reads `supported_features`, `hvac_modes` and the attributes, never the brand. Only an air
// conditioner has more: a device profile, for what Home Assistant does not say (04c-devices.js). Every
// climate entity has state (the HVAC mode), hvac_modes, min_temp, max_temp and a target. Nearly
// all have current_temperature. These are optional, and the model works without them:
// hvac_action, target_temp_step, current_humidity, preset_mode and preset_modes.
//
// THE HEATING STATE IS READ, NEVER CALCULATED
// `heating` is true only when a device reports hvac_action heating or preheating. A device with
// no hvac_action gives null, not a guess from the target and the room temperature. Measured on
// 30 Nov 2026 with a Generic Thermostat: at 18.9° and a target of 18.6° it stayed "heating",
// because 18.6 + 0.3 (its tolerance) is 18.900000000000002 in floating point. A calculated state
// would show "idle" while the boiler ran.
//
// UNITS
// HA gives climate and water_heater temperatures in the system unit. When the entity also gives
// `temperature_unit`, lampAttrTemp converts from it. Every temperature in a model is a number in
// the system unit, or NaN when it is missing.
//
// Needs lampAttrTemp, lampEntityTemp and lampSysTempUnit from 03-units.js.

const LAMP_CLIMATE_FEATURES = {
  target: 1, range: 2, humidity_target: 4, fan: 8, preset: 16, swing: 32,
  turn_off: 128, turn_on: 256, swing_horizontal: 512
};
const LAMP_WATER_FEATURES = { target: 1, operation: 2, away: 4, on_off: 8 };
// THE GAP BETWEEN TWO TARGETS (phase 14 step B, design-docs/heating_range_options.html question E, 20 Dec
// 2026). The low and the high target of a range never cross. The cards keep them this far apart: below
// about 1.4° the two knobs of the dial overlap. When one end reaches the other it stops; it does not push.
// A device that already reports a smaller gap is shown as it is. A device that wants a wider gap of its own
// refuses the change, and the card goes back to what the device reports.
const LAMP_CLIMATE_RANGE_GAP = { C: 1.5, F: 3 };
// The hvac_action values that mean the device makes heat now.
const LAMP_HEAT_ACTIONS = ['heating', 'preheating'];
// The order in which one room's actions combine: the first that one device reports wins.
const LAMP_ACTION_ORDER = ['heating', 'preheating', 'cooling', 'defrosting', 'drying', 'fan', 'idle', 'off'];

function lampNoState(s) {
  return !s || s.state == null || s.state === '' || s.state === 'unavailable' || s.state === 'unknown';
}

function lampFinite(v) {
  return v !== null && v !== '' && v !== undefined && isFinite(Number(v)) ? Number(v) : NaN;
}

// A temperature attribute of a climate or water_heater entity, in the system unit. NaN if missing.
function lampClimateAttr(hass, s, key) {
  const v = lampFinite(s && s.attributes ? s.attributes[key] : undefined);
  return isNaN(v) ? NaN : lampAttrTemp(hass, s, v);
}

// Round to 6 places, so that a sum such as 18.6 + 0.3 does not leave a binary tail.
function lampClimateClean(v) {
  return Number(Number(v).toFixed(6));
}

// One climate entity as a plain record. A missing entity gives null.
//   ok          false when the state is unavailable or unknown
//   mode        the HVAC mode (state): off, heat, cool, heat_cool, auto, dry, fan_only
//   action      hvac_action, or null when the device does not report it
//   heating     true or false from hvac_action; null when there is no hvac_action
//   target      the one target; NaN in a range mode or when there is none
//   low, high   the range targets (heat_cool); NaN when there are none
//   kind        'single', 'range' or 'none': which target the device uses now
//   step        target_temp_step; else 0.5 in °C and 1 in °F, as HA's own cards use
//   gap         the smallest gap that the cards keep between low and high: 1.5° (3°F). See
//               LAMP_CLIMATE_RANGE_GAP
function lampClimateDevice(hass, id) {
  const s = hass && hass.states && hass.states[id];
  if (!s) return null;
  const a = s.attributes || {};
  const f = Number(a.supported_features) || 0;
  const ok = !lampNoState(s);
  const action = ok && typeof a.hvac_action === 'string' && a.hvac_action ? a.hvac_action : null;
  const target = lampClimateAttr(hass, s, 'temperature');
  const low = lampClimateAttr(hass, s, 'target_temp_low');
  const high = lampClimateAttr(hass, s, 'target_temp_high');
  const kind = !isNaN(target) ? 'single' : (!isNaN(low) && !isNaN(high) ? 'range' : 'none');
  const stepAttr = lampFinite(a.target_temp_step);
  const has = function (bit) { return (f & bit) === bit; };
  return {
    id: id,
    ok: ok,
    mode: ok ? s.state : null,
    modes: Array.isArray(a.hvac_modes) ? a.hvac_modes.slice() : [],
    action: action,
    heating: action === null ? null : LAMP_HEAT_ACTIONS.indexOf(action) >= 0,
    current: lampClimateAttr(hass, s, 'current_temperature'),
    humidity: lampFinite(a.current_humidity),
    target: target,
    low: low,
    high: high,
    kind: kind,
    min: lampClimateAttr(hass, s, 'min_temp'),
    max: lampClimateAttr(hass, s, 'max_temp'),
    step: !isNaN(stepAttr) && stepAttr > 0 ? stepAttr : (lampSysTempUnit(hass) === '°F' ? 1 : 0.5),
    gap: lampSysTempUnit(hass) === '°F' ? LAMP_CLIMATE_RANGE_GAP.F : LAMP_CLIMATE_RANGE_GAP.C,
    preset: typeof a.preset_mode === 'string' ? a.preset_mode : null,
    presets: Array.isArray(a.preset_modes) ? a.preset_modes.slice() : [],
    features: {
      target: has(LAMP_CLIMATE_FEATURES.target),
      range: has(LAMP_CLIMATE_FEATURES.range),
      humidity_target: has(LAMP_CLIMATE_FEATURES.humidity_target),
      fan: has(LAMP_CLIMATE_FEATURES.fan),
      preset: has(LAMP_CLIMATE_FEATURES.preset),
      swing: has(LAMP_CLIMATE_FEATURES.swing),
      turn_off: has(LAMP_CLIMATE_FEATURES.turn_off),
      turn_on: has(LAMP_CLIMATE_FEATURES.turn_on)
    }
  };
}

// One water_heater entity as a plain record. A missing entity gives null.
// The state is the operation mode. Each brand names its modes: Hive and evohome use on and off
// (evohome also auto), Tado uses auto, heat and off, a tank heater uses eco, electric, gas,
// heat_pump and others. So `on` means "not off": the hot water can heat. No standard attribute
// says that it heats now.
function lampWaterHeater(hass, id) {
  const s = hass && hass.states && hass.states[id];
  if (!s) return null;
  const a = s.attributes || {};
  const f = Number(a.supported_features) || 0;
  const ok = !lampNoState(s);
  return {
    id: id,
    ok: ok,
    mode: ok ? s.state : null,
    modes: Array.isArray(a.operation_list) ? a.operation_list.slice() : [],
    on: ok ? s.state !== 'off' : null,
    away: a.away_mode === 'on' ? true : (a.away_mode === 'off' ? false : null),
    current: lampClimateAttr(hass, s, 'current_temperature'),
    target: lampClimateAttr(hass, s, 'temperature'),
    min: lampClimateAttr(hass, s, 'min_temp'),
    max: lampClimateAttr(hass, s, 'max_temp'),
    step: lampFinite(a.target_temp_step) > 0 ? lampFinite(a.target_temp_step) : (lampSysTempUnit(hass) === '°F' ? 1 : 0.5),
    features: {
      target: (f & LAMP_WATER_FEATURES.target) === LAMP_WATER_FEATURES.target,
      operation: (f & LAMP_WATER_FEATURES.operation) === LAMP_WATER_FEATURES.operation,
      away: (f & LAMP_WATER_FEATURES.away) === LAMP_WATER_FEATURES.away,
      on_off: (f & LAMP_WATER_FEATURES.on_off) === LAMP_WATER_FEATURES.on_off
    }
  };
}

// A config value that can be one entity ID or a list of them, as a list without blanks. An item can
// also be { entity, name } (a radiator with the household's name for it).
function lampIdList(v) {
  if (v == null || v === '') return [];
  return (Array.isArray(v) ? v : [v]).map(function (x) { return x && typeof x === 'object' ? x.entity : x; })
    .filter(function (x) { return typeof x === 'string' && x; });
}

// The names given in a list of that kind: { entity_id: name }.
function lampIdNames(v) {
  const out = {};
  (Array.isArray(v) ? v : [v]).forEach(function (x) {
    if (x && typeof x === 'object' && typeof x.entity === 'string' && x.name) out[x.entity] = x.name;
  });
  return out;
}

function lampDomain(id) {
  return String(id || '').split('.')[0];
}

// One reading for a room, from a sensor or from a climate entity's attribute.
// A climate entity in `temperature:` gives its current_temperature, and in `humidity:` its
// current_humidity. It never gives its target to the room.
function lampRoomReading(hass, id, kind) {
  if (!id) return NaN;
  if (lampDomain(id) === 'climate') {
    const s = hass && hass.states && hass.states[id];
    if (lampNoState(s)) return NaN;
    return kind === 'temperature' ? lampClimateAttr(hass, s, 'current_temperature')
      : lampFinite(s.attributes ? s.attributes.current_humidity : undefined);
  }
  if (kind === 'temperature') return lampEntityTemp(hass, id);
  const s = hass && hass.states && hass.states[id];
  return lampNoState(s) ? NaN : lampFinite(s.state);
}

// ---- Where a room's reading comes from ----
// `temperature:` and `humidity:` take the same three values (option D of design-docs/room_sensor_options.html,
// 23 Dec 2026). Every climate card finds the sensor here, so that they show one reading for one room:
//   area      the default. The sensor that the household chose for the area in Home Assistant (Settings > Areas).
//             With none, the reading of the devices
//   device    the reading of the devices, also when the area has a sensor
//   an entity that sensor
// `area:` names the room's area: its ID, or its name. Without it, the area is that of the room's devices. A room with
// no device needs it to use the area's sensor, and a room in a shared zone gets its own sensor with it.
// THE CARD NEVER GUESSES. A room can have more than one temperature sensor (measured 23 Dec 2026: a climate sensor
// at 19.2° and an air purifier at 24.7° in one area). Only the sensor in the settings of the area counts.
// A SHARED ZONE DOES NOT USE ITS AREA BY DEFAULT. Its thermostat can stand in the hallway and heat a whole floor.
const LAMP_ROOM_SOURCES = ['area', 'device'];

// What the device of an entity says for `key`, else what its parent device says. null with none.
// From HA 2026.9 a device can have child devices, for example one for each part of a controller. A child has no
// manufacturer or model, and with no area of its own it is in the area of its parent. There is one level only.
function lampDeviceFact(hass, id, key) {
  const e = hass && hass.entities && hass.entities[id], all = hass && hass.devices;
  const d = e && e.device_id && all && all[e.device_id];
  if (!d) return null;
  const up = d.parent_device_id && all[d.parent_device_id];
  return d[key] || (up && up[key]) || null;
}

// The area of an entity: its own, else the area of its device or of the parent device. null with none.
function lampAreaOf(hass, id) {
  const e = hass && hass.entities && hass.entities[id];
  return e ? e.area_id || lampDeviceFact(hass, id, 'area_id') : null;
}

// The ID of the area that `area:` names, or null: the ID itself, else the name (capitals do not count). A renamed area
// keeps its first ID, so the name on the screen and the ID can be different.
function lampAreaId(hass, name) {
  const all = (hass && hass.areas) || {}, want = String(name === undefined || name === null ? '' : name).trim();
  if (!want) return null;
  if (Object.prototype.hasOwnProperty.call(all, want)) return want;
  return Object.keys(all).filter(function (id) { return String(all[id].name || '').trim().toLowerCase() === want.toLowerCase(); })[0] || null;
}

// What a room with `area:` and no device says in place of its reading, or null: it has a sensor.
function lampAreaGap(hass, config) {
  if (!config || !config.area || lampRoomSensor(hass, 'temperature', config.temperature, [], [], config.area)) return null;
  return lampAreaId(hass, config.area) ? 'No area sensor' : 'No such area';
}

// The sensor that gives a room's `kind` ('temperature' or 'humidity'), or null: the devices give it.
//   given   the value of the key
//   ids     the room's own devices: its valves and its air conditioner
//   zones   the shared zones of the room. Their area counts only when `given` is 'area' and there is no device
//   area    the `area:` key. It goes before the area of a device
// Devices in different areas, or in none, give null. A sensor that is not in hass.states gives null too. A sensor
// that is there and does not answer is still the room's sensor: the card then shows "--", not a different number.
function lampRoomSensor(hass, kind, given, ids, zones, named) {
  if (given && LAMP_ROOM_SOURCES.indexOf(given) < 0) return given;
  if (given === 'device') return null;
  const from = ids.length ? ids : given === 'area' || named ? zones || [] : [];
  const areas = named ? [lampAreaId(hass, named)] : from.map(function (id) { return lampAreaOf(hass, id); }).filter(function (a, i, l) { return a && l.indexOf(a) === i; });
  const area = areas.length === 1 && areas[0] && hass.areas ? hass.areas[areas[0]] : null;
  const id = area ? area[kind + '_entity_id'] : null;
  if (!id || !hass.states[id]) return null;
  // The area's sensor can be a part of the valve. The reading is then the valve's own, and the cards say so.
  const reg = hass.entities, dev = reg[id] && reg[id].device_id;
  const own = dev && from.some(function (x) {
    const s = hass.states[x], a = s && s.attributes;
    return reg[x] && reg[x].device_id === dev && a && a['current_' + kind] != null;
  });
  return own ? null : id;
}

// The two sensors of a room card's config: { temperature, humidity }, each an entity ID or null.
function lampRoomSensors(hass, config) {
  const c = config || {}, zones = lampIdList(c.zone);
  const own = lampIdList(c.climate).concat(lampIdList(c.air));
  // A room with only a fan: the fan's area.
  const ids = own.length || zones.length ? own : lampIdList(c.fan);
  return { temperature: lampRoomSensor(hass, 'temperature', c.temperature, ids, zones, c.area),
    humidity: lampRoomSensor(hass, 'humidity', c.humidity, ids, zones, c.area) };
}

// The entity in a `temperature:` or `humidity:` key, or null for a source word or nothing.
function lampSourceEntity(v) { return v && LAMP_ROOM_SOURCES.indexOf(v) < 0 ? v : null; }

// An Error that says what to do when a key has none of the three values. A room with no device needs `area:`.
function lampSourceCheck(config, keys, devices) {
  const named = config && config.area;
  if (named !== undefined && named !== null && typeof named !== 'string') throw new Error('`area` takes the name or the ID of one area.');
  keys.forEach(function (k) {
    const v = config && config[k];
    if (v === undefined || v === null || v === '') return;
    if (LAMP_ROOM_SOURCES.indexOf(v) < 0 && (typeof v !== 'string' || v.indexOf('.') < 1)) throw new Error('`' + k + '` takes area, device or an entity.');
    if (v === 'area' && !devices && !named) throw new Error('`' + k + ': area` needs an `area`, or a `climate`, `air`, `fan` or `zone` in the same room. Or name a sensor.');
    if (v === 'device' && !devices) throw new Error('`' + k + ': device` needs a `climate`, `air`, `fan` or `zone` in the same room.');
  });
}

// The reading of a device on a house card: the sensor of its room (lampHeatingHouse), else its own.
function lampRoomNow(d) { return d.sensor ? d.room_now : d.current; }

function lampMean(list) {
  const v = list.filter(function (x) { return !isNaN(x); });
  if (!v.length) return NaN;
  return lampClimateClean(v.reduce(function (t, x) { return t + x; }, 0) / v.length);
}

// The heating and the action of a list of devices.
//   heating    true when one device heats; false when one or more report and none heat;
//              null when no device reports hvac_action
//   action     the first action in LAMP_ACTION_ORDER that one device reports, or null
function lampCombineActions(devices) {
  const reporting = devices.filter(function (d) { return d.ok && d.action !== null; });
  const heatingIds = reporting.filter(function (d) { return d.heating; }).map(function (d) { return d.id; });
  let action = null;
  for (let i = 0; i < LAMP_ACTION_ORDER.length && action === null; i++) {
    if (reporting.some(function (d) { return d.action === LAMP_ACTION_ORDER[i]; })) action = LAMP_ACTION_ORDER[i];
  }
  if (action === null && reporting.length) action = reporting[0].action;
  return {
    heating: reporting.length ? heatingIds.length > 0 : null,
    action: action,
    heating_ids: heatingIds,
    reporting: reporting.length
  };
}

// The target of a list of devices, from the devices that are available and not off.
//   kind 'none'   no device has a target
//        'off'    every available device is off
//        'one'    each active device has one target, and the targets are the same
//        'mixed'  each active device has one target, and the targets are different: low to high
//        'range'  one or more active devices use a range: the lowest low to the highest high
function lampCombineTargets(devices) {
  const avail = devices.filter(function (d) { return d.ok; });
  const withTarget = avail.filter(function (d) { return d.kind !== 'none'; });
  const none = { kind: 'none', value: NaN, low: NaN, high: NaN, ids: [] };
  if (!withTarget.length) return none;
  const active = withTarget.filter(function (d) { return d.mode !== 'off'; });
  if (!active.length) return { kind: 'off', value: NaN, low: NaN, high: NaN, ids: [] };
  const ids = active.map(function (d) { return d.id; });
  if (active.some(function (d) { return d.kind === 'range'; })) {
    const lows = [], highs = [];
    active.forEach(function (d) {
      if (d.kind === 'range') { lows.push(d.low); highs.push(d.high); }
      else { lows.push(d.target); highs.push(d.target); }
    });
    return { kind: 'range', value: NaN, low: Math.min.apply(null, lows), high: Math.max.apply(null, highs), ids: ids };
  }
  const t = active.map(function (d) { return d.target; });
  const lo = Math.min.apply(null, t), hi = Math.max.apply(null, t);
  if (lo === hi) return { kind: 'one', value: lo, low: lo, high: hi, ids: ids };
  return { kind: 'mixed', value: NaN, low: lo, high: hi, ids: ids };
}

// ---- Zones (phase 14 step A4) ----
// The decision: design-docs/heating_a4_design.html, 6 and 18 Dec 2026. A zone (Tado, evohome, Hive
// Multizone) is one climate entity that can cover several rooms. A room names it with `zone:`, a key
// of its own, apart from `climate:` (the room's valves). The state is READ from hvac_action, never
// worked out.

// The state of one zone record, for the votes:
//   unavailable  the entity is unavailable or unknown
//   off          the HVAC mode is off
//   heating, cooling   hvac_action says so (preheating counts as heating)
//   resting      on, and not heating or cooling (idle, or no hvac_action)
function lampZoneState(d) {
  if (!d || !d.ok) return 'unavailable';
  if (d.mode === 'off') return 'off';
  if (LAMP_HEAT_ACTIONS.indexOf(d.action) >= 0) return 'heating';
  if (d.action === 'cooling') return 'cooling';
  return 'resting';
}

// A device that is on and does not report what it does (evohome, Roth Touchline). Its state above is `resting`, but the
// cards must not say "Resting", because it can heat now.
function lampZoneSilent(d) {
  return !!d && d.ok && !!d.mode && d.mode !== 'off' && d.action === null;
}

// The rank of a state when a room in two zones picks its leading zone: heating or cooling first,
// then resting, then off, then unavailable.
const LAMP_ZONE_RANK = { heating: 0, cooling: 0, resting: 1, off: 2, unavailable: 3 };

// What a list of zones says together (the rules table of the A4 document). An unavailable zone is
// left out of the vote.
//   mix   'heating'  one or more heat, none cools
//         'cooling'  one or more cool, none heats
//         'both'     some heat and some cool
//         'resting'  every voting zone is on and does neither
//         'off'      every voting zone is off
//         'none'     no zone, or none available
//   a mix of zones that rest and zones that are off is 'resting': something is on
function lampZoneMix(zones) {
  const st = zones.map(lampZoneState);
  const heating_ids = [], cooling_ids = [];
  st.forEach(function (s, i) {
    if (s === 'heating') heating_ids.push(zones[i].id);
    if (s === 'cooling') cooling_ids.push(zones[i].id);
  });
  const voting = st.filter(function (s) { return s !== 'unavailable'; });
  let mix = 'none';
  if (heating_ids.length && cooling_ids.length) mix = 'both';
  else if (heating_ids.length) mix = 'heating';
  else if (cooling_ids.length) mix = 'cooling';
  else if (voting.length) mix = voting.some(function (s) { return s === 'resting'; }) ? 'resting' : 'off';
  return { mix: mix, heating_ids: heating_ids, cooling_ids: cooling_ids, states: st };
}

// The leading zone of a room: the zone whose state ranks first. On a tie, the zone listed first in
// the room's config leads (the household lists the main zone first). null with no zone.
function lampZoneLead(zones) {
  let best = null, rank = 99;
  zones.forEach(function (d) {
    const r = LAMP_ZONE_RANK[lampZoneState(d)];
    if (r < rank) { best = d; rank = r; }
  });
  return best;
}

// The state of one valve's row in the room sheet's valve list, by what its heat source reports.
// `source` is the room's zone, else the house thermostat (a device record), or null.
//   heating   the valve is open and the source heats; or no source is configured, or the source
//             is on and does not report hvac_action (nothing contradicts the valve)
//   open      the valve is open and the source is idle or off: no heat arrives
//   resting   the valve is closed
// `source_state` says why a valve is only open: 'resting' or 'off' (see lampZoneState).
function lampClimateValveState(valve, source) {
  if (!valve || !valve.ok || LAMP_HEAT_ACTIONS.indexOf(valve.action) < 0) return { state: 'resting', source_state: null };
  const known = source && source.ok && (source.action !== null || source.mode === 'off');
  if (!known) return { state: 'heating', source_state: null };
  const ss = lampZoneState(source);
  return ss === 'heating' ? { state: 'heating', source_state: ss } : { state: 'open', source_state: ss };
}

// True when heat arrives in a room whose valves lead: one valve heats, by lampClimateValveState. A valve
// that is open while its zone rests lets no heat in.
function lampClimateHeatArrives(room) {
  return room.devices.some(function (d) { return lampClimateValveState(d, room.lead).state === 'heating'; });
}

// The heating mark of a room on the rooms card (step A5, design-docs/heating_rooms_card_options.html):
// 'heating', 'cooling' or null. It says that heat or cold arrives in the room now.
//   valves lead   one valve heats, by lampClimateValveState. A valve that is open while its zone
//                 rests gets no mark, because no heat arrives. Else 'cooling' when a device cools
//   a zone leads  the state of the leading zone
function lampClimateRoomMark(room) {
  if (room.source === 'zone') {
    const s = lampZoneState(room.lead);
    return s === 'heating' || s === 'cooling' ? s : null;
  }
  if (lampClimateHeatArrives(room)) return 'heating';
  return room.cooling === true ? 'cooling' : null;
}

// True when heat and cold arrive in the room at once from its own source: two zones, or two devices. The Climate row
// has the same rule (lampClimateRowLine). An air conditioner beside the heating is not in it: that is room.air.
function lampClimateRoomBoth(room) {
  if (room.source === 'zone') {
    const has = function (s) { return room.zones.some(function (d) { return lampZoneState(d) === s; }); };
    return has('heating') && has('cooling');
  }
  return lampClimateHeatArrives(room) && room.cooling === true;
}

// What the source of a room reports: the devices that its stepper drives, their target and their state.
function lampClimateRoomDrive(src) {
  const act = lampCombineActions(src);
  return {
    target: lampCombineTargets(src),
    heating: act.heating,
    action: act.action,
    heating_ids: act.heating_ids,
    reporting: act.reporting,
    cooling: act.reporting ? src.some(function (d) { return d.ok && d.action === 'cooling'; }) : null
  };
}

// The same room with the zone `id` in the lead. The sheet uses it while a new target waits: a zone that
// starts to heat in that second takes the lead, and the target must still go to the zone that the
// household pressed. A room whose valves lead does not change.
function lampClimateRoomLead(room, id) {
  if (!room || room.source !== 'zone' || !room.lead || room.lead.id === id) return room;
  const z = room.zones.filter(function (d) { return d.id === id; })[0];
  if (!z) return room;
  const out = Object.assign({}, room, { lead: z }, lampClimateRoomDrive([z]));
  if (room.temperature.source === 'zone') out.temperature = { value: z.current, source: 'zone', avg: false };
  return out;
}

// The model of one room. `config` holds the room's keys: temperature, humidity, climate, zone and air. A zone with
// a `unit` follows it (lampDuctZone); a card that keeps only the IDs gives `units` ({ zone: unit }).
//   temperature  { value, source, avg }   source 'sensor' (lampRoomSensor: the `temperature:` key or the area), 'device' (the
//                                    mean of the valves' current_temperature), 'zone' (the reading of
//                                    the room's leading zone) or 'none'. `avg` is true when the number
//                                    is a mean of two valves or more: the cards write "avg" beside it.
//                                    The order is the household's (A4 questions 4 and 11): the room's
//                                    own sensor, else the valves' mean, else the zone, else the air
//                                    conditioner ('air').
//   humidity     { value, source }   the same, from current_humidity
//   devices      every climate device in `climate:` that exists, available or not (the valves)
//   missing      the IDs in `climate:` that are not in hass.states
//   zones        every zone in `zone:` that exists, in the config's order
//   zone_missing the IDs in `zone:` that are not in hass.states
//   lead         the leading zone (lampZoneLead), or null
//   zone_mix     what the room's zones say together (lampZoneMix), or null with no zone
//   source       'valves' when the room has valves with a target or a report, else 'zone', else
//                'none'. The valves lead; the zone is a quiet line (A4 question 5).
//   target       see lampCombineTargets; from the source above. A room in two zones or more, with no
//                valves, takes the leading zone's own target and state (lampClimateRoomDrive)
//   heating, action, heating_ids, reporting   see lampCombineActions; from the source above
//   cooling      true when a device of the source reports cooling, else false; null when none reports
//   air          the room's air conditioner (lampAcUnit), or null: the entity in `air:`, or the one
//                device in `climate:` when it is an air conditioner by what it offers (lampIsAc)
//   two          true when the air conditioner is a second system beside the room's heating. The heating is
//                then `source`, and the unit is in `air` only. With no heating in the config the unit is
//                the room's own device: it is in `devices` too
// The source says what is CONFIGURED, so a sensor that is unavailable now still gives 'sensor'
// with NaN, and the card shows "--" in place of a different number.
function lampClimateRoom(hass, config) {
  const c = config || {}, sensors = lampRoomSensors(hass, c);
  const airIds = lampAcConfig(c.air, true), heats = lampIdList(c.climate).length + lampIdList(c.zone).length > 0;
  const ids = heats ? lampIdList(c.climate) : airIds.map(function (x) { return x.entity; });
  const own = airIds[0] || (ids.length === 1 && !lampIdList(c.zone).length && lampIsAc(hass, ids[0]) ? { entity: ids[0] } : null);
  const air = own ? lampAcUnit(hass, own.entity, own) : null;
  const fan = c.fan ? lampFanUnit(hass, lampFanEntry(c.fan)) : null;
  const devices = [], missing = [];
  ids.forEach(function (id) {
    const d = lampClimateDevice(hass, id);
    if (d) devices.push(d); else missing.push(id);
  });
  if (own && !air && missing.indexOf(own.entity) < 0) missing.push(own.entity);
  const zones = [], zoneMissing = [], units = c.units || lampDuctUnits(c.zone);
  lampIdList(c.zone).forEach(function (id) {
    const d = lampDuctZone(hass, lampClimateDevice(hass, id), units[id]);
    if (d) zones.push(d); else zoneMissing.push(id);
  });
  const lead = lampZoneLead(zones);
  const avail = devices.filter(function (d) { return d.ok; });
  const valveReadings = avail.filter(function (d) { return !isNaN(d.current); });
  let temperature;
  if (sensors.temperature) {
    temperature = { value: lampRoomReading(hass, sensors.temperature, 'temperature'), source: 'sensor', avg: false };
  } else if (devices.some(function (d) { return d.ok ? !isNaN(d.current) : true; })) {
    temperature = { value: lampMean(avail.map(function (d) { return d.current; })), source: 'device', avg: valveReadings.length > 1 };
  } else if (lead && lead.ok && !isNaN(lead.current)) {
    temperature = { value: lead.current, source: 'zone', avg: false };
  } else if (air && air.ok && !isNaN(air.current)) {
    temperature = { value: air.current, source: 'air', avg: false };
  } else if (fan && fan.ok && !isNaN(fan.current)) {
    temperature = { value: fan.current, source: 'fan', avg: false };
  } else {
    temperature = { value: NaN, source: 'none', avg: false };
  }
  const humDevices = devices.filter(function (d) {
    const s = hass.states[d.id];
    return s && s.attributes && s.attributes.current_humidity !== undefined;
  });
  const humidity = sensors.humidity
    ? { value: lampRoomReading(hass, sensors.humidity, 'humidity'), source: 'sensor' }
    : (humDevices.length
      ? { value: lampMean(humDevices.filter(function (d) { return d.ok; }).map(function (d) { return d.humidity; })), source: 'device' }
      : { value: NaN, source: 'none' });
  const valveTarget = lampCombineTargets(devices);
  // A device that is off can give no target and no report. It is still the room's own, so its zone does not take its place: the
  // household turned it off, and the row to turn it on must stay.
  const valvesLead = devices.length > 0 && (valveTarget.kind !== 'none' || devices.some(function (d) {
    return d.ok && (d.action !== null || (d.mode === 'off' && (d.features.target || d.features.range)));
  }));
  // With no valves the leading zone speaks for the room (d-208): a zone that rests must not put its
  // target beside the target of the zone that heats.
  return Object.assign({
    temperature: temperature,
    humidity: humidity,
    devices: devices,
    missing: missing,
    zones: zones,
    zone_missing: zoneMissing,
    lead: lead,
    zone_mix: zones.length ? lampZoneMix(zones) : null,
    air: air,
    fan: fan,
    two: airIds.length > 0 && heats,
    source: valvesLead ? 'valves' : (zones.length ? 'zone' : 'none')
  }, lampClimateRoomDrive(valvesLead ? devices : lead ? [lead] : []));
}

// The readings in the right-hand table of the climate row, from the top.
// With no `readings:` key: the humidity when the room has one, else the target when the room has
// one, then the high and the low. This is the request of 30 Nov 2026: a room with a thermostat
// and no humidity sensor shows the target in the humidity's place.
// With a `readings:` key, the list keeps the household's order and drops a reading that the room
// cannot have: 'humidity' with no humidity source, 'target' with no climate device that has a
// target. The decision uses the configuration, not the state now, so the row does not change shape
// when a sensor goes unavailable.
const LAMP_CLIMATE_READINGS = ['humidity', 'target', 'high', 'low'];
function lampClimateReadings(room, given) {
  const hasHum = room.humidity.source !== 'none';
  const hasTarget = room.devices.concat(room.zones).some(function (d) { return d.features.target || d.features.range || d.kind !== 'none'; });
  const can = function (r) {
    if (r === 'humidity') return hasHum;
    if (r === 'target') return hasTarget;
    return LAMP_CLIMATE_READINGS.indexOf(r) >= 0;
  };
  if (Array.isArray(given)) {
    const seen = {};
    return given.filter(function (r) {
      if (seen[r] || !can(r)) return false;
      seen[r] = true;
      return true;
    });
  }
  if (hasHum) return ['humidity', 'high', 'low'];
  if (hasTarget) return ['target', 'high', 'low'];
  return ['high', 'low'];
}

// What the zones or the valves near an air conditioner do: 'heating', 'cooling' or null. A valve that is open
// while the house thermostat rests lets no heat in (lampClimateValveState).
function lampHeatingNear(devices, thermostat) {
  if (devices.some(function (d) { return lampClimateValveState(d, thermostat).state === 'heating'; })) return 'heating';
  return devices.some(function (d) { return d.ok && d.action === 'cooling'; }) ? 'cooling' : null;
}

// The model of the house, for lamplight-heating. `config` holds thermostat, hot_water and zones.
//   thermostat   the house controller's record, or null
//   hot_water    the water_heater's record, or null
//   zones        the records of the zones that exist
//   missing      the IDs that are not in hass.states
//                Each has `sensor` and `room_now`: the sensor of its room, or null (lampRoomNow gives the reading)
//   heating      the thermostat's heating when it reports hvac_action; else true when one zone
//                heats, false when zones report and none heats; else null
//   calling      the IDs of the zones that heat now
//   fraction     calling ÷ the zones that report hvac_action, or null. For the Law 05.1 choice of
//                fill family; the design document for step A2 decides whether a card uses it.
// Phase 14 step A4 adds:
//   mix          what the house says: 'heating', 'cooling', 'both', 'resting', 'off' or 'none' (see
//                lampZoneMix). A house thermostat that reports hvac_action decides alone, and the
//                zones do not vote; else the zones vote.
//   heating_ids, cooling_ids   the zones that heat and that cool now (the chips and rows to light)
//   temperature  { value, source, avg } the thermostat's own reading ('thermostat'); else the mean of
//                the zones ('zones'), with avg true when two zones or more give a reading
// Phase 14 step C adds:
//   air          the units of `air:`, as records (lampAirRecord, 04e-house-air.js). `against` is what
//                lampAcAgainst says of the unit and the heating of its room: the devices in the entry's `zone`, else
//                the whole house
//   room_air     the same for the rooms that are air conditioners (`system: rooms`). `config.entries` has the
//                rooms as the household wrote them. Only a room with `zone:` can work against its heating
//   clash        the units that share an outdoor unit and disagree (lampAirClash)
function lampHeatingHouse(hass, config) {
  const c = config || {};
  const missing = [];
  let thermostat = null, hotWater = null;
  if (c.thermostat) { thermostat = lampClimateDevice(hass, c.thermostat); if (!thermostat) missing.push(c.thermostat); }
  if (c.hot_water) { hotWater = lampWaterHeater(hass, c.hot_water); if (!hotWater) missing.push(c.hot_water); }
  const zones = [], units = lampDuctUnits(c.entries);
  lampIdList(c.zones).forEach(function (id) {
    const d = lampDuctZone(hass, lampClimateDevice(hass, id), units[id]);
    if (d) zones.push(d); else missing.push(id);
  });
  // A ducted unit in a mode with no target: its number is not used.
  if (thermostat && lampDuctHouse({ thermostat: thermostat, zones: zones }) && lampAcUnit(hass, thermostat.id).use === 'none') Object.assign(thermostat, { kind: 'none', target: NaN });
  // The sensor of each room or zone (option A of design-docs/room_sensor_options.html). A room uses its area's by
  // default; a zone only the one that it names. A room and its air conditioner in `air:` are one room.
  const entryOf = function (id) { return (c.entries || []).filter(function (x) { return x.entity === id; })[0] || {}; };
  const airOf = function (id) { return c.noun !== 'rooms' ? null : lampAcConfig(c.air).filter(function (x) { return lampIdList(x.zone)[0] === id; })[0] || null; };
  const sense = function (d, given, ids) {
    d.sensor = lampRoomSensor(hass, 'temperature', given, ids, []);
    d.room_now = d.sensor ? lampRoomReading(hass, d.sensor, 'temperature') : NaN;
  };
  zones.forEach(function (d) {
    const x = airOf(d.id), given = entryOf(d.id).temperature || (x && x.temperature);
    sense(d, given || (c.noun === 'rooms' ? 'area' : 'device'), x ? [d.id, x.entity] : [d.id]);
  });
  const z = lampCombineActions(zones);
  const own = thermostat && thermostat.ok && thermostat.action !== null ? thermostat.heating : null;
  const zm = lampZoneMix(zones);
  const decides = thermostat && thermostat.ok && thermostat.action !== null;
  const tm = decides ? lampZoneMix([thermostat]) : null;
  const mix = (tm || zm).mix;
  const air = [];
  const nearOf = function (x) {
    const ids = lampIdList(x.zone);
    return ids.length ? ids.map(function (id) { return lampClimateDevice(hass, id); }).filter(Boolean) : null;
  };
  lampAcConfig(c.air).forEach(function (x) {
    const unit = lampAcUnit(hass, x.entity, x);
    if (!unit) { missing.push(x.entity); return; }
    const with0 = zones.filter(function (d) { const y = airOf(d.id); return y && y.entity === x.entity; })[0];
    if (with0) { unit.sensor = with0.sensor; unit.room_now = with0.room_now; } else sense(unit, x.temperature, [x.entity]);
    air.push(lampAirRecord(unit, x, nearOf(x), { mix: mix, thermostat: thermostat, zones: zones }));
  });
  const roomAir = [];
  (c.noun === 'rooms' && c.entries || []).forEach(function (x) {
    const unit = lampIsAc(hass, x.entity) ? lampAcUnit(hass, x.entity, x) : null;
    if (unit) sense(unit, x.temperature, [x.entity]);
    if (unit) roomAir.push(lampAirRecord(unit, x, nearOf(x), { mix: 'none', thermostat: null, zones: [] }));
  });
  const readings = zones.map(lampRoomNow).filter(function (v, i) { return zones[i].ok && !isNaN(v); });
  const temperature = thermostat && thermostat.ok && !isNaN(thermostat.current)
    ? { value: thermostat.current, source: 'thermostat', avg: false }
    : (readings.length
      ? { value: lampMean(readings), source: 'zones', avg: readings.length > 1 }
      : { value: NaN, source: 'none', avg: false });
  return {
    thermostat: thermostat,
    hot_water: hotWater,
    zones: zones,
    missing: missing,
    heating: own !== null ? own : z.heating,
    calling: z.heating_ids,
    fraction: z.reporting ? z.heating_ids.length / z.reporting : null,
    mix: mix,
    heating_ids: (tm || zm).heating_ids,
    cooling_ids: (tm || zm).cooling_ids,
    temperature: temperature,
    air: air,
    room_air: roomAir,
    clash: c.outdoor && c.outdoor.length ? lampAirClash(air.concat(roomAir), c.outdoor) : [],
    noun: c.noun || 'zones'
  };
}

// ---- Service calls ----
// These functions build a call and send nothing. A card sends it with
// hass.callService(call.domain, call.service, call.data). Law 14.1: a test never sends one to a
// real device; it catches hass.callService and compares the call.

// A target that HA accepts: on the device's step, inside min_temp and max_temp, with no binary
// tail (20.1 stays 20.1, not 20.100000000000001).
function lampClimateSnap(device, v) {
  const step = device.step > 0 ? device.step : 0.5;
  let x = Math.round(lampClimateClean(Number(v) / step)) * step;
  if (!isNaN(device.min)) x = Math.max(device.min, x);
  if (!isNaN(device.max)) x = Math.min(device.max, x);
  return lampClimateClean(x);
}

// The call that sets one device's target. null when the device has no single target now.
function lampClimateSetCall(device, v) {
  if (!device || !device.ok || device.kind !== 'single') return null;
  return { domain: 'climate', service: 'set_temperature', data: { entity_id: device.id, temperature: lampClimateSnap(device, v) } };
}

// A pair of targets that HA accepts, after the household moved one end (`end` is 'lo' or 'hi') to v.
// Both are snapped (lampClimateSnap). The end that moved stops `gap` from the other: it never pushes
// the other end. Returns [low, high].
function lampClimateRangeFit(device, low, high, end, v) {
  const gap = device.gap > 0 ? device.gap : LAMP_CLIMATE_RANGE_GAP.C;
  let lo = lampClimateSnap(device, end === 'lo' ? v : low), hi = lampClimateSnap(device, end === 'hi' ? v : high);
  // The stop is on the step: 20 + 1.5 with a step of 1 is 22, not 21.5.
  const step = device.step > 0 ? device.step : 0.5, room = Math.ceil(lampClimateClean(gap / step)) * step;
  // Past the stop the end stays at the stop; an end that is already closer does not move closer.
  const lo0 = lampClimateSnap(device, low), hi0 = lampClimateSnap(device, high);
  if (end === 'lo' && lo > hi - room) lo = Math.max(lampClimateClean(hi - room), Math.min(lo0, lo));
  if (end === 'hi' && hi < lo + room) hi = Math.min(lampClimateClean(lo + room), Math.max(hi0, hi));
  return [lo, hi];
}

// The call that sets one device's two targets. null when the device has no range now.
function lampClimateRangeCall(device, low, high) {
  if (!device || !device.ok || device.kind !== 'range') return null;
  return { domain: 'climate', service: 'set_temperature',
    data: { entity_id: device.id, target_temp_low: lampClimateSnap(device, low), target_temp_high: lampClimateSnap(device, high) } };
}

// The call that sets a tank's target (phase 14 step B, question D). null when the tank takes no target.
function lampWaterSetCall(w, v) {
  if (!w || !w.ok || !w.features.target || isNaN(w.target)) return null;
  return { domain: 'water_heater', service: 'set_temperature', data: { entity_id: w.id, temperature: lampClimateSnap(w, v) } };
}

// The call that moves one device's target by n steps (n = 1 up, n = -1 down).
function lampClimateStepCall(device, n) {
  if (!device || device.kind !== 'single') return null;
  return lampClimateSetCall(device, device.target + n * device.step);
}

// The calls that set a room's target: one call for each active device with a single target, so
// that all the room's valves get the same value. A room whose devices are all off gives no call.
function lampClimateRoomSetCalls(room, v) {
  return lampClimateControlDevices(room)
    .filter(function (d) { return d.ok && d.mode !== 'off' && d.kind === 'single'; })
    .map(function (d) { return lampClimateSetCall(d, v); });
}

// The calls that set a room's two targets: one call for each active device with a range.
function lampClimateRoomRangeCalls(room, low, high) {
  return lampClimateControlDevices(room)
    .filter(function (d) { return d.ok && d.mode !== 'off' && d.kind === 'range'; })
    .map(function (d) { return lampClimateRangeCall(d, low, high); });
}

// The call that sets the HVAC mode, when the device lists that mode. Else null.
function lampClimateModeCall(device, mode) {
  if (!device || !device.ok || device.modes.indexOf(mode) < 0) return null;
  return { domain: 'climate', service: 'set_hvac_mode', data: { entity_id: device.id, hvac_mode: mode } };
}

// ---- Room heating: the row's second line, the sheet's control and chart (phase 14 step A3) ----
// The decision: design-docs/heating_rooms_options.html rev 4, 4 Dec 2026 (master design rows 204
// and 205). Row option 3 "A Second Word", sheet option A "The Stepper", option C "The Dial" with
// `control: dial`.

// A target as the cards write it: one decimal only when it has one (20.5, 20). The degree sign is
// the caller's.
function lampClimateTargetText(v) {
  return isNaN(v) ? '—' : String(Math.round(v * 10) / 10);
}

// A combined target (lampCombineTargets) as the cards write it: "20.5", or "19–21" for a range.
// With `work` ('heat' or 'cool'), a range gives only the end that works now (phase 14 step B, question B,
// 20 Dec 2026): a house that heats to 20° in a range of 20–24° is not heating to 24°. Targets that only
// differ ('mixed') keep both ends.
function lampClimateValueText(t, work) {
  if (t.kind === 'range' && work === 'heat') return lampClimateTargetText(t.low);
  if (t.kind === 'range' && work === 'cool') return lampClimateTargetText(t.high);
  return t.kind === 'one' ? lampClimateTargetText(t.value) : lampClimateTargetText(t.low) + '–' + lampClimateTargetText(t.high);
}

// The row's second line and the sheet's state, from a room model. null when the room says nothing
// about heating: no device with a target, or every device off or unavailable.
//   heating   true only when a device reports hvac_action heating (never worked out)
//   cooling   true only when a device reports hvac_action cooling (step A4; cooling is read)
//   value     "20.5" for one target, "19–21" for targets that differ or a range at rest; of a range
//             that heats or cools, only the end that works
//   word      'Heating' or 'Cooling', the word after the target; null at rest
//   text      the line as one sentence: "Heating to 20.5°", "Cooling to 22°" or "Set to 20.5°"
function lampClimateHeatLine(room) {
  const t = room && room.target;
  if (!t || t.kind === 'none' || t.kind === 'off') return null;
  const heating = room.heating === true;
  const cooling = !heating && room.cooling === true;
  const value = lampClimateValueText(t, heating ? 'heat' : cooling ? 'cool' : null);
  return { heating: heating, cooling: cooling, value: value, word: heating ? 'Heating' : cooling ? 'Cooling' : null, text: (heating ? 'Heating to ' : cooling ? 'Cooling to ' : 'Set to ') + value + '°' };
}

// The heating line of a room's row ("The Flame Says Heating", option 2 of
// design-docs/heating_zone_names_options.html, 20 Dec 2026). null when the room says nothing about
// heating.
//   { text, tone }                 at rest: "Set to 20.5°", with no zone
//   { marks, value, word, tone }   while it heats or cools: a flame, 20.5, and where the heat comes from.
//                                  `word` is the name of the one zone that works ("Upstairs"), "Both
//                                  zones" or "3 zones" (lampClimateWhere), or "Heating" in a room with no
//                                  zone
//   { marks, names }               zones that heat and cool at once: both marks, and the name of each
//                                  zone that works, [{ text, tone }], in the colour of its state
//   { marks, text, tone }          the room's own devices heat and cool at once: "Heating and cooling"; or the
//                                  room's one device is an air conditioner in Dry or Fan only (lampAcRowLine)
// A zone is named only while it heats or cools this room, so a zone at rest has no name here; the sheet
// gives it. The value is the target of the zones that work. At rest it is the leading zone's.
// No mark while no heat arrives: valves that are open while their zone rests read "Set to 20°" at once,
// as the Rooms card shows no flame (20 Dec 2026). The sheet says why (lampClimateW3).
// `names` is { entity_id: name } from the config (lampIdNames); else the entity's own name.
// A room with two systems has a line of its own (lampTwoLine). So has a zone that follows a ducted unit
// (lampDuctRowLine).
function lampClimateRowLine(hass, room, names) {
  if (room && room.air && !room.two) {
    const a = lampAcRowLine(room.air);
    if (a) return a;
  }
  const duct = room && room.source === 'zone' && room.lead && room.lead.unit ? lampDuctRowLine(room) : null;
  if (duct) return duct;
  const l = lampClimateHeatLine(room);
  if (!l) return null;
  const inState = function (s) { return room.zones.filter(function (d) { return lampZoneState(d) === s; }); };
  const hot = inState('heating'), cold = inState('cooling');
  const ofZone = room.source === 'zone';
  const heats = ofZone ? hot.length > 0 : l.heating && (room.source !== 'valves' || lampClimateHeatArrives(room));
  const cools = ofZone ? cold.length > 0 : room.cooling === true;
  const name = function (d) { return lampEntityName(hass, d.id, names && names[d.id]); };
  if (heats && cools) {
    const marks = ['heating', 'cooling'];
    if (!ofZone) return { marks: marks, text: 'Heating and cooling', tone: 'strong' };
    return { marks: marks, names: hot.concat(cold).map(function (d) {
      return { text: name(d), tone: hot.indexOf(d) >= 0 ? 'heat' : 'cool' };
    }) };
  }
  if (!heats && !cools) return { text: 'Set to ' + l.value + '°', tone: 'quiet' };
  const work = heats ? hot : cold;
  // Two zones that work can have different targets: the range of the two.
  const t = ofZone ? lampCombineTargets(work) : room.target;
  return { marks: [heats ? 'heating' : 'cooling'], value: lampClimateValueText(t, heats ? 'heat' : 'cool'),
    word: lampClimateWhere(work.map(name), room.zones.length) || (heats ? 'Heating' : 'Cooling'), tone: heats ? 'heat' : 'cool' };
}

// Where the heat comes from, in few words: the zone's name, "Both zones" when the room has two and the
// two work, else a count. '' with no zone. Two names take three lines on the household's phone.
function lampClimateWhere(names, total) {
  if (names.length < 2) return names[0] || '';
  return names.length === 2 && total === 2 ? 'Both zones' : names.length + ' zones';
}

// The devices that a room's stepper drives: the valves, or the room's leading zone when it has no
// valves with a target (A4: the stepper changes all of Upstairs). In a room with two zones the stepper
// changes only the zone that the sheet names (20 Dec 2026); #heating sets the other.
function lampClimateControlDevices(room) {
  return room.source === 'zone' ? (room.lead ? [room.lead] : []) : room.devices;
}

// ---- "The thermostat reads 20.5°" (option 1 of design-docs/room_sensor_options.html, 23 Dec 2026) ----
// A device acts on its own reading, not on the room's sensor. This gives that reading when the two lead to opposite
// conclusions, and else NaN:
//   it rests, and the room is short of the target by the gap or more, but the device's reading is not
//   it works, and the room is past the target by the gap or more, but the device's reading is not
// The two readings are also the gap or more apart. A hot valve reads 1-3° high in every heating run, so a difference
// alone is not enough: the line would then be there most of the time.
// Only for one device with one target that reports what it does: the card does not guess it (see the top). Two valves
// or more have the list of TRVs, which shows each reading.
const LAMP_CLIMATE_APART = { C: 0.5, F: 1 };
function lampClimateApart(hass, room) {
  const devs = room && room.temperature.source === 'sensor' ? lampClimateControlDevices(room) : [];
  const d = devs.length === 1 ? devs[0] : null, now = room ? room.temperature.value : NaN;
  if (!d || !d.ok || d.mode === 'off' || d.kind !== 'single' || d.action === null || isNaN(now) || isNaN(d.current) || isNaN(d.target)) return NaN;
  const heats = LAMP_HEAT_ACTIONS.indexOf(d.action) >= 0, cools = d.action === 'cooling';
  // Which way the device works. At rest its mode says it; a mode that does both gives no answer.
  const both = d.modes.indexOf('cool') >= 0 || d.modes.indexOf('heat_cool') >= 0;
  const way = heats ? 1 : cools ? -1 : d.action !== 'idle' ? 0 : d.mode === 'heat' ? 1 : d.mode === 'cool' ? -1 : both ? 0 : 1;
  if (!way) return NaN;
  const gap = LAMP_CLIMATE_APART[lampSysTempUnit(hass) === '°F' ? 'F' : 'C'];
  // How much each still wants: above 0 is short of the target.
  const wants = function (v) { return lampClimateClean((d.target - v) * way); }, side = heats || cools ? -1 : 1;
  const odd = wants(now) * side >= gap && wants(d.current) * side < gap && Math.abs(lampClimateClean(now - d.current)) >= gap;
  return odd ? d.current : NaN;
}

// Is it so now, however long: { zone, target }, or null.
function lampClimateW3Now(room) {
  if (!room || room.source !== 'valves' || room.heating !== true || !room.lead) return null;
  const z = room.lead, t = room.target;
  if (!z.ok || z.mode === 'off') return null;
  const tv = t.kind === 'one' ? t.value : t.kind === 'mixed' ? t.high : NaN, cur = room.temperature.value;
  if (isNaN(tv) || isNaN(cur) || cur >= tv) return null;
  // The zone does not call: it reports idle; with no hvac_action, its own target is met.
  const idle = z.action !== null ? LAMP_HEAT_ACTIONS.indexOf(z.action) < 0 && z.action !== 'cooling'
    : z.kind === 'single' && !isNaN(z.current) && z.current >= z.target;
  return idle ? { zone: z, target: tv } : null;
}

// "W3, the state told straight" (A4 question 16). The room's valves want heat and report heating,
// but the room's leading zone does not call: no heat comes. Returns null, or
//   { zone, target, since }   since is when both had been true, from the devices' rows (the time of the
//                             later of: the valves' heating spell began, the zone's idle run began)
// The caller shows the note when now - since is at least the wait (2 minutes, the window note's).
// `rows` is { id: [rows] } from lampClimateHistoryRows, for the valves and the zone. With no rows
// there is no evidence of how long, and the answer is null.
function lampClimateW3(room, rows) {
  const c = rows ? lampClimateW3Now(room) : null;
  if (!c) return null;
  const z = c.zone;
  const zrows = rows[z.id] || [];
  if (!zrows.length) return null;
  // The start of the zone's idle run: walk back from the newest row while the zone does not heat.
  let since = null;
  for (let i = zrows.length - 1; i >= 0; i--) {
    const r = zrows[i];
    if (r.mode === 'off' || LAMP_HEAT_ACTIONS.indexOf(r.action) >= 0 || r.action === 'cooling') break;
    since = r.t;
  }
  if (since === null) return null;
  // The start of the valves' heating spell: the last spell that is still open.
  const vrows = {};
  room.heating_ids.forEach(function (id) { if (rows[id]) vrows[id] = rows[id]; });
  if (!Object.keys(vrows).length) return null;
  const spells = lampClimateHeatSpells(vrows, Infinity);
  const open = spells.length ? spells[spells.length - 1] : null;
  if (!open || open.b !== Infinity) return null;
  return { zone: z, target: c.target, since: Math.max(since, open.a) };
}

// One record that the stepper and the dial can drive for a whole room, shaped as a device record
// (lampClimateDevice) so that lampClimateSnap works on it.
//   kind     'single' when the active devices have one target, or targets that differ (the first
//            press brings them to one value); 'range' when every active device has a range (step B:
//            low and high are the snapped means, and gap is the widest gap); 'none' otherwise
//   target   the one target; for targets that differ, the mean, snapped
//   step     the largest step of the active devices, so that each device can take the value
//   min,max  the range that every active device accepts
function lampClimateRoomControl(room) {
  const on = lampClimateControlDevices(room).filter(function (d) { return d.ok && d.mode !== 'off'; });
  const singles = on.filter(function (d) { return d.kind === 'single'; }), ranges = on.filter(function (d) { return d.kind === 'range'; });
  const isRange = ranges.length > 0 && !singles.length, active = isRange ? ranges : singles;
  const t = room.target;
  const base = { id: active.length ? active[0].id : null, ok: active.length > 0, mode: active.length ? 'heat' : 'off',
    current: room.temperature.value, low: t.low, high: t.high, gap: LAMP_CLIMATE_RANGE_GAP.C };
  if (!active.length || (!isRange && t.kind === 'range') || t.kind === 'none' || t.kind === 'off') {
    return Object.assign(base, { kind: t.kind === 'range' ? 'range' : 'none', ok: false, target: NaN, step: 0.5, min: NaN, max: NaN });
  }
  const finite = function (a) { return a.filter(function (x) { return !isNaN(x); }); };
  const mins = finite(active.map(function (d) { return d.min; })), maxs = finite(active.map(function (d) { return d.max; }));
  const rec = Object.assign(base, {
    kind: isRange ? 'range' : 'single',
    step: Math.max.apply(null, active.map(function (d) { return d.step; })),
    gap: Math.max.apply(null, active.map(function (d) { return d.gap > 0 ? d.gap : LAMP_CLIMATE_RANGE_GAP.C; })),
    min: mins.length ? Math.max.apply(null, mins) : NaN,
    max: maxs.length ? Math.min.apply(null, maxs) : NaN
  });
  if (isRange) {
    rec.target = NaN;
    rec.low = lampClimateSnap(rec, lampMean(active.map(function (d) { return d.low; })));
    rec.high = lampClimateSnap(rec, lampMean(active.map(function (d) { return d.high; })));
    return rec;
  }
  rec.target = t.kind === 'one' ? t.value : lampClimateSnap(rec, lampMean(active.map(function (d) { return d.target; })));
  return rec;
}

// The 24 hours (or more) of each device, from history/history_during_period with attributes.
// `raw` is the reply: { id: [ { s, a, lu } ... ] } (minimal_response keeps the attributes of each row).
// Each row: { t, mode, action, target, low, high, current }, temperatures in the system unit. The first row is
// the state at the window's start; its time is clamped to t0.
function lampClimateHistoryRows(hass, raw, ids, t0) {
  const out = {};
  ids.forEach(function (id) {
    const st = hass.states && hass.states[id];
    let last = {};
    out[id] = (raw && raw[id] || []).map(function (e) {
      // A row whose attributes did not change can come without them: keep the last ones.
      const a = e.a || e.attributes || last;
      last = a;
      const conv = function (k) {
        const v = lampFinite(a[k]);
        return isNaN(v) ? NaN : lampAttrTemp(hass, st || { attributes: a }, v);
      };
      const s = e.s !== undefined ? e.s : e.state;
      return {
        t: Math.max(t0, e.lu ? e.lu * 1000 : Date.parse(e.last_updated || e.last_changed)),
        mode: s === 'unavailable' || s === 'unknown' ? null : s,
        action: typeof a.hvac_action === 'string' && a.hvac_action ? a.hvac_action : null,
        target: s === 'off' ? NaN : conv('temperature'),
        low: s === 'off' ? NaN : conv('target_temp_low'),
        high: s === 'off' ? NaN : conv('target_temp_high'),
        current: conv('current_temperature')
      };
    });
  });
  return out;
}

// A series of [t, value] from the devices' rows: at each change, f(the last row of each device).
// f returns a number or NaN; NaN leaves a gap (no point).
function lampClimateCombine(rows, f) {
  const ids = Object.keys(rows), last = {}, all = [];
  ids.forEach(function (id) { rows[id].forEach(function (r) { all.push({ id: id, r: r }); }); });
  all.sort(function (a, b) { return a.r.t - b.r.t; });
  const out = [];
  all.forEach(function (e) {
    last[e.id] = e.r;
    const v = f(ids.map(function (id) { return last[id]; }).filter(Boolean));
    if (out.length && out[out.length - 1][0] === e.r.t) out[out.length - 1][1] = v;
    else out.push([e.r.t, v]);
  });
  return out;
}

// The room's temperature from its devices: the mean of their readings.
function lampClimateMeanSeries(rows) {
  return lampClimateCombine(rows, function (list) { return lampMean(list.map(function (r) { return r.current; })); })
    .filter(function (p) { return !isNaN(p[1]); });
}

// The room's target over time, for the chart's step line: the mean of the active targets, or NaN
// while every device is off. Points that repeat the value before are dropped. `key` 'low' or 'high' gives one end of a range.
function lampClimateTargetSeries(rows, key) {
  const s = lampClimateCombine(rows, function (list) { return lampMean(list.map(function (r) { return r[key || 'target']; })); });
  return s.filter(function (p, i) { return i === 0 || !(p[1] === s[i - 1][1] || (isNaN(p[1]) && isNaN(s[i - 1][1]))); });
}

// The spells when one device or more reported heating: [{ a, b }], b capped at now.
function lampClimateHeatSpells(rows, now) { return lampClimateSpells(rows, now, LAMP_HEAT_ACTIONS); }

// The spells of heating and of cooling together, oldest first: [{ a, b, kind: 'heat' | 'cool' }].
function lampClimateWorkSpells(rows, now) {
  const of = function (kind, actions) {
    return lampClimateSpells(rows, now, actions).map(function (x) { return { a: x.a, b: x.b, kind: kind }; });
  };
  return of('heat', LAMP_HEAT_ACTIONS).concat(of('cool', ['cooling'])).sort(function (p, q) { return p.a - q.a; });
}

function lampClimateSpells(rows, now, actions) {
  const s = lampClimateCombine(rows, function (list) {
    return list.some(function (r) { return actions.indexOf(r.action) >= 0; }) ? 1 : 0;
  });
  const out = [];
  let open = null;
  s.forEach(function (p) {
    if (p[1] === 1 && open === null) open = p[0];
    if (p[1] === 0 && open !== null) { out.push({ a: open, b: p[0] }); open = null; }
  });
  if (open !== null) out.push({ a: open, b: now });
  return out.filter(function (x) { return x.b > x.a; });
}

// A valve's own battery, found through its device in the entity registry (hass.entities). Its
// percentage, or null when the device has no battery sensor. A battery binary_sensor gives 0 when
// it says low, 100 when it does not.
function lampClimateValveBattery(hass, id) {
  const reg = hass && hass.entities;
  const me = reg && reg[id];
  if (!me || !me.device_id) return null;
  let pct = null;
  Object.keys(reg).forEach(function (eid) {
    if (pct !== null || eid === id || reg[eid].device_id !== me.device_id) return;
    const s = hass.states[eid];
    if (!s || lampNoState(s) || !s.attributes || s.attributes.device_class !== 'battery') return;
    if (eid.indexOf('sensor.') === 0) { const v = lampFinite(s.state); if (!isNaN(v)) pct = v; }
    else if (eid.indexOf('binary_sensor.') === 0) pct = s.state === 'on' ? 0 : 100;
  });
  return pct;
}

// "Window open while heating": the window of `windows` open longest, when it has been open
// `minutes` or more and the room heats now. null otherwise. A window is open when its state is 'on'.
function lampClimateWindowNote(hass, windows, room, minutes, now) {
  if (!room || room.heating !== true) return null;
  let best = null;
  lampIdList(windows).forEach(function (id) {
    const s = hass.states[id];
    if (!s || s.state !== 'on') return;
    const since = Date.parse(s.last_changed);
    if (isNaN(since) || now - since < minutes * 60000) return;
    if (!best || since < best.since) best = { id: id, since: since };
  });
  return best;
}

// Fetch the devices' history from t0 to now, with attributes (the target, the reading and the
// action are attributes). About 11 KB a device a day (measured 30 Nov 2026).
async function lampClimateFetchRows(hass, ids, t0, now) {
  if (!ids.length) return {};
  const raw = await hass.connection.sendMessagePromise({
    type: 'history/history_during_period', start_time: new Date(t0).toISOString(),
    end_time: new Date(now).toISOString(), entity_ids: ids, minimal_response: false,
    significant_changes_only: false, no_attributes: false
  });
  return lampClimateHistoryRows(hass, raw, ids, t0);
}
