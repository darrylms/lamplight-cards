// The device model of an air conditioner: what can this unit do, in this mode?
//
// Phase 14 step C (lamplight-build/plans.md, "Device model", agreed 21 and 22 December 2026). This file has
// no element and draws nothing.
//
// FOUR SOURCES
// Home Assistant gives the modes, the fan speeds, the swing and the presets of a unit. It does not say what
// the target does in Dry, or which fan speed is the automatic one. The answer comes from, first to last:
//   1. the card's config, for one entity     the entry in `air:`
//   2. the household's own file              see THE FILE
//   3. the entity as it is now               a target cleared to nothing; a humidity target
//   4. the built-in profile                  LAMP_DEVICE_PROFILES, by integration (04b-device-profiles.js)
// then the defaults below. A source changes only the keys that it names. A target that the entity does not
// give cannot be shown, whatever a source says.
//
// THE FILE
// One JSON file, which the household names at the top of the dashboard's configuration:
//     lamplight:
//       climate:
//         devices: /local/lamplight-devices.json
// It holds a list of rules. A rule says which units it is for, and what is different about them:
//     { "devices": [
//       { "match": { "platform": "mqtt", "model": "FTXM35" }, "like": "tado", "target": { "dry": "none" } }
//     ] }
//   match   entity, or platform, manufacturer, model and sw_version, as the registry of Home Assistant gives
//           them. Every key must agree. When two rules fit a unit, the more exact one wins.
//   like    the name of a built-in profile to start from
//   target, controls, fan, presets   as in devices/profiles.yaml
// The cards read the configuration and the file once for each dashboard, and only when a card shows an air
// conditioner. There is no default path: Home Assistant lets a browser keep a missing /local/ file for 31
// days. A fault in the file gives a warning in the browser's console, and the cards go on without that rule.

const LAMP_AC_KEYS = ['like', 'target', 'controls', 'fan', 'presets'];
const LAMP_AC_USES = ['set', 'stop', 'none'];
const LAMP_AC_TARGET = { heat: 'set', cool: 'set', heat_cool: 'set', auto: 'set', dry: 'stop', fan_only: 'none' };
const LAMP_AC_USUAL = ['none', 'home', 'auto', 'schedule'];
// How exact each key of a rule's `match` is. Each one is worth more than all the keys after it.
const LAMP_AC_MATCH = { entity: 16, sw_version: 8, model: 4, manufacturer: 2, platform: 1 };

const lampAcFiles = new Map();   // a dashboard's url path -> { rules, promise }

// A raw name for a comparison: capitals, spaces, dashes and underscores do not count.
function lampAcFlat(v) {
  return String(v == null ? '' : v).toLowerCase().replace(/[_\-\s]/g, '');
}

function lampAcHas(list, v) {
  return (list || []).some(function (x) { return lampAcFlat(x) === lampAcFlat(v); });
}

// ---- The file ----

// The faults of a set of device keys, as text. A key with a fault is not used.
function lampAcFaults(o) {
  const out = [], obj = function (v) { return !!v && typeof v === 'object' && !Array.isArray(v); };
  const names = function (v) { return Array.isArray(v) && v.length > 0 && v.every(function (x) { return typeof x === 'string'; }); };
  const each = function (key, ok) {
    if (o[key] === undefined) return;
    if (!obj(o[key])) { out.push(key); return; }
    Object.keys(o[key]).forEach(function (k) { if (!ok(k, o[key][k])) out.push(key + '.' + k); });
  };
  each('target', function (k, v) { return k in LAMP_AC_TARGET && LAMP_AC_USES.indexOf(v) >= 0; });
  each('controls', function (k, v) { return ['fan', 'swing', 'preset'].indexOf(k) >= 0 && (v === false || names(v)); });
  each('fan', function (k, v) { return (k === 'order' || k === 'auto') && names(v); });
  each('presets', function (k, v) { return k === 'usual' && names(v); });
  if (o.like !== undefined && !Object.prototype.hasOwnProperty.call(LAMP_DEVICE_PROFILES, o.like)) out.push('like');
  return out;
}

// The rules of the file that can be used. `warn` gets one line of text for each fault.
function lampAcRules(json, warn) {
  const list = Array.isArray(json) ? json : json && json.devices;
  if (!Array.isArray(list)) { warn('it needs a list called "devices"'); return []; }
  return list.filter(function (r, i) {
    const m = r && r.match, keys = m && typeof m === 'object' ? Object.keys(m) : [];
    const bad = !keys.length ? ['match'] : keys.filter(function (k) { return !(k in LAMP_AC_MATCH); }).map(function (k) { return 'match.' + k; })
      .concat(Object.keys(r).filter(function (k) { return k !== 'match' && LAMP_AC_KEYS.indexOf(k) < 0; }), lampAcFaults(r));
    if (bad.length) warn('rule ' + (i + 1) + ' is not used: check ' + bad.join(', '));
    return !bad.length;
  });
}

// Read the household's file for this dashboard, once. `done` runs when the rules change what a card can
// say: never when there is no file. It is safe to call this at each `set hass`.
function lampAcLoad(hass, done) {
  const at = hass && hass.panelUrl || '';
  let e = lampAcFiles.get(at);
  if (!e) {
    e = { rules: [] };
    lampAcFiles.set(at, e);
    const warn = function (text) { console.warn('Lamplight: the device file: ' + text); };
    e.promise = (async function () {
      let path = null;
      try {
        const c = await hass.connection.sendMessagePromise({ type: 'lovelace/config', url_path: at && at !== 'lovelace' ? at : null, force: false });
        path = c && c.lamplight && c.lamplight.climate && c.lamplight.climate.devices;
      } catch (err) { return false; }   // no stored dashboard here: there is no file
      if (!path) return false;
      // Only a file on this Home Assistant.
      if (typeof path !== 'string' || !/^\/(?!\/)/.test(path)) { warn('`devices` must be a path that starts with one /'); return false; }
      try {
        const r = await fetch(path, { cache: 'no-cache' });
        if (!r.ok) { warn(path + ' gives ' + r.status); return false; }
        e.rules = lampAcRules(await r.json(), warn);
      } catch (err) { warn(path + ' is not valid JSON'); }
      return e.rules.length > 0;
    })();
  }
  if (done) e.promise.then(function (changed) { if (changed) done(); });
  return e.promise;
}

// ---- The profile ----

// One profile on top of another, key by key. A list replaces a list.
function lampAcMerge(under, over) {
  const out = {};
  ['target', 'controls', 'fan', 'presets'].forEach(function (k) { out[k] = Object.assign({}, under && under[k], over && over[k]); });
  return out;
}

// What the registry says about an entity, with the names that a rule's `match` uses.
function lampAcFacts(hass, id) {
  const ent = hass && hass.entities && hass.entities[id] || {};
  const dev = function (k) { return lampDeviceFact(hass, id, k); };
  return { entity: id, platform: ent.platform, manufacturer: dev('manufacturer'), model: dev('model'), sw_version: dev('sw_version') };
}

// The profile of one unit: { given, built }. `given` is what the household says, in its file and then in
// the card's config (`own`: the entry in `air:`). `built` is the built-in profile of the integration, or of
// the one that `like` names.
function lampAcProfile(hass, id, own) {
  const facts = lampAcFacts(hass, id), file = lampAcFiles.get(hass && hass.panelUrl || '');
  const score = function (r) { return Object.keys(r.match).reduce(function (t, k) { return t + LAMP_AC_MATCH[k]; }, 0); };
  const rules = (file ? file.rules : []).filter(function (r) {
    return Object.keys(r.match).every(function (k) { return lampAcFlat(facts[k]) !== '' && lampAcFlat(facts[k]) === lampAcFlat(r.match[k]); });
  }).map(function (r, i) { return { r: r, s: score(r), i: i }; })
    .sort(function (a, b) { return a.s - b.s || a.i - b.i; }).map(function (x) { return x.r; });
  if (own && typeof own === 'object') rules.push(own);
  let given = lampAcMerge(), like = facts.platform;
  rules.forEach(function (r) { given = lampAcMerge(given, r); if (r.like) like = r.like; });
  const has = Object.prototype.hasOwnProperty.call(LAMP_DEVICE_PROFILES, like);
  return { given: given, built: lampAcMerge(has ? LAMP_DEVICE_PROFILES[like] : null) };
}

// ---- The unit ----

// True for an entity that is an air conditioner by what it offers: a fan speed, a swing, Dry or Fan only. A
// radiator valve and a boiler offer none of them.
function lampIsAc(hass, id) {
  const s = hass && hass.states && hass.states[id], a = s && s.attributes;
  if (!a) return false;
  const some = function (v) { return Array.isArray(v) && v.length > 0; };
  return some(a.fan_modes) || some(a.swing_modes) || some(a.swing_horizontal_modes) ||
    (a.hvac_modes || []).some(function (m) { return m === 'dry' || m === 'fan_only'; });
}

// True when one of these entities is an air conditioner. A card asks this for the rooms in its config, so that it reads
// the household's file for a unit that is not in `air:` too.
function lampAcAny(hass, ids) {
  return ids.some(function (id) { return lampIsAc(hass, id); });
}

// A raw fan speed or preset as a word: "medium_low" is "Medium low", "MyZone" is "My zone".
function lampAcWord(raw) {
  const w = String(raw == null ? '' : raw).replace(/[_-]+/g, ' ').replace(/([a-z])([A-Z])/g, function (m, a, b) { return a + ' ' + b.toLowerCase(); });
  return w.charAt(0).toUpperCase() + w.slice(1);
}

// What the target does in the unit's mode now:
//   'set'       the unit works towards it
//   'stop'      it dries, and stops there ("stops at 21°")
//   'humidity'  it dries to a humidity
//   'none'      it does not use one: the cards hide it
function lampAcUse(d, humidity, profile) {
  if (!d.ok || !d.mode || d.mode === 'off') return 'none';
  const said = profile.given.target[d.mode];
  if (said === undefined && d.mode === 'dry' && !isNaN(humidity)) return 'humidity';
  if (d.kind === 'none') return 'none';
  return said || profile.built.target[d.mode] || LAMP_AC_TARGET[d.mode] || 'set';
}

// The fan speeds, or null when the unit has none. The order is the unit's own (the household, 22 December
// 2026).
//   speeds   the raw names from slow to fast, with no automatic one
//   auto     the raw name of the first automatic speed, or null
//   list     what a stepper goes through: the unit's own list. With an `order`, the automatic speeds stand at
//            the end where the unit has them
//   usual    true on an automatic speed, and always on a unit that has none
function lampAcFan(a, profile) {
  if (!Array.isArray(a.fan_modes) || !a.fan_modes.length) return null;
  const f = lampAcMerge(profile.built, profile.given).fan, order = f.order || [];
  // LG ThinQ can list one speed twice: it gives "auto" and "nature" the same name.
  const all = a.fan_modes.filter(function (m, i, l) { return l.indexOf(m) === i; });
  const autos = all.filter(function (m) { return lampAcHas(f.auto || ['auto'], m); });
  const rest = all.filter(function (m) { return autos.indexOf(m) < 0; });
  // A speed that the order does not name stays after the others.
  const at = function (m) { const i = order.findIndex(function (o) { return lampAcFlat(o) === lampAcFlat(m); }); return i < 0 ? order.length : i; };
  const speeds = rest.map(function (m, i) { return { m: m, i: i }; }).sort(function (x, y) { return at(x.m) - at(y.m) || x.i - y.i; }).map(function (x) { return x.m; });
  const now = a.fan_mode == null ? null : a.fan_mode;
  const list = !order.length ? all : autos.indexOf(all[0]) >= 0 ? autos.concat(speeds) : speeds.concat(autos);
  return { speeds: speeds, auto: autos.length ? autos[0] : null, list: list, current: now,
    usual: now === null || !autos.length || autos.indexOf(now) >= 0 };
}

const LAMP_AC_SWING_WORDS = { off: 'off', stopped: 'off', stop: 'off', on: 'on', swing: 'on', rangefull: 'on',
  vertical: 'vertical', updown: 'vertical', horizontal: 'horizontal', leftright: 'horizontal', both: 'both', '3d': 'both' };
const LAMP_AC_SWING_NAMES = { off: 'Off', on: 'On', vertical: 'Up–down', horizontal: 'Sideways', both: 'Both' };

// The swing as one choice (part 2 of the design), or null when the unit has none.
//   choices   [{ value, word, set }]. `set` is { swing, horizontal }: the raw value for each of the two lists
//             of Home Assistant that the choice needs
//   current   the value now, or null when the air points one way: then `word` is the raw name of that way
//   word      what to write
// Some units put both directions in one list (Tado, Daikin); others have a list for each. A fixed position is
// not a choice, but it is shown when it is the state now. A list with no word that the card knows is offered as it is.
function lampAcSwing(a) {
  const list = function (v) { return Array.isArray(v) ? v : []; };
  const V = list(a.swing_modes), H = list(a.swing_horizontal_modes);
  if (!V.length && !H.length) return null;
  const mean = function (raw) { return LAMP_AC_SWING_WORDS[lampAcFlat(raw)] || null; };
  const find = function (from, m) { const r = from.filter(function (x) { return mean(x) === m; })[0]; return r === undefined ? null : r; };
  const choices = [], add = function (value, set) { choices.push({ value: value, word: LAMP_AC_SWING_NAMES[value], set: set }); };
  const one = !H.length || !V.length || V.some(function (x) { return mean(x) === 'horizontal' || mean(x) === 'both'; });
  let current = null, word = '';
  if (one) {
    const from = V.length ? V : H, key = V.length ? 'swing' : 'horizontal', now = V.length ? a.swing_mode : a.swing_horizontal_mode;
    ['off', 'on', 'vertical', 'horizontal', 'both'].forEach(function (m) {
      const raw = find(from, m);
      // Tado lists "on" beside the directions. It then says less than they do.
      if (raw === null || (m === 'on' && (find(from, 'vertical') !== null || find(from, 'horizontal') !== null))) return;
      const set = {}; set[key] = raw; add(m, set);
    });
    if (choices.length < 2) {
      choices.length = 0;
      from.forEach(function (raw) { const set = {}; set[key] = raw; choices.push({ value: raw, word: lampAcWord(raw), set: set }); });
    }
    const hit = choices.filter(function (c) { return c.set[key] === now; })[0];
    current = hit ? hit.value : null;
    word = hit ? hit.word : (now == null ? '' : lampAcWord(now));
  } else {
    const on = function (from) { return find(from, 'on') || find(from, 'vertical'); };
    const vOn = on(V), hOn = find(H, 'on') || find(H, 'horizontal'), vOff = find(V, 'off'), hOff = find(H, 'off');
    if (vOff !== null && hOff !== null) add('off', { swing: vOff, horizontal: hOff });
    if (vOn && hOff !== null) add('vertical', { swing: vOn, horizontal: hOff });
    if (hOn && vOff !== null) add('horizontal', { swing: vOff, horizontal: hOn });
    if (vOn && hOn) add('both', { swing: vOn, horizontal: hOn });
    const hit = choices.filter(function (c) { return c.set.swing === a.swing_mode && c.set.horizontal === a.swing_horizontal_mode; })[0];
    current = hit ? hit.value : null;
    // One of the two holds a position: name the direction that swings, or the first position.
    const v = mean(a.swing_mode), h = mean(a.swing_horizontal_mode);
    word = hit ? hit.word : v === 'on' ? LAMP_AC_SWING_NAMES.vertical : h === 'on' ? LAMP_AC_SWING_NAMES.horizontal
      : lampAcWord(v === null && a.swing_mode != null ? a.swing_mode : a.swing_horizontal_mode);
  }
  return choices.length ? { choices: choices, current: current, word: word } : null;
}

// The presets, or null when the unit has none. `usual` is true on a preset of a normal day.
function lampAcPresets(a, profile) {
  if (!Array.isArray(a.preset_modes) || !a.preset_modes.length) return null;
  const now = a.preset_mode == null ? null : a.preset_mode;
  const usual = LAMP_AC_USUAL.concat(lampAcMerge(profile.built, profile.given).presets.usual || []);
  return { options: a.preset_modes.slice(), current: now, usual: now === null || lampAcHas(usual, now) };
}

// One air conditioner: the record of lampClimateDevice, and what it can do now. null when the entity is
// missing. `own` is the entry in `air:`, which can hold the device keys.
//   use        what the target does now (lampAcUse)
//   humidity_target   the humidity that it dries to, or NaN; with humidity_step, _min and _max
//   fan, swing, presets_now   see the functions above; null when there is no such control in this mode
//   quiet      the words for what is not as usual, for the closed settings: "Boost · fan quiet", or ''
function lampAcUnit(hass, id, own) {
  const d = lampClimateDevice(hass, id);
  if (!d) return null;
  const a = hass.states[id].attributes || {}, p = lampAcProfile(hass, id, own);
  const controls = lampAcMerge(p.built, p.given).controls;
  const allowed = function (k) {
    const c = controls[k];
    return c === undefined || (Array.isArray(c) && (d.mode === 'off' || c.indexOf(d.mode) >= 0));
  };
  const humidity = d.features.humidity_target ? lampFinite(a.humidity) : NaN;
  const fan = allowed('fan') ? lampAcFan(a, p) : null;
  const swing = allowed('swing') ? lampAcSwing(a) : null;
  const presets = allowed('preset') ? lampAcPresets(a, p) : null;
  const quiet = [];
  if (d.ok && d.mode !== 'off') {
    if (presets && !presets.usual) quiet.push(lampAcWord(presets.current));
    // In Fan only the speed is the subject of the sheet, so it is not said twice.
    if (fan && !fan.usual && d.mode !== 'fan_only') quiet.push('fan ' + lampAcWord(fan.current).toLowerCase());
    if (swing && swing.current !== 'off' && swing.choices.some(function (c) { return c.value === 'off'; }) && swing.word) quiet.push('swing ' + swing.word.toLowerCase());
  }
  const text = quiet.join(' · '), other = quiet.filter(function (q) { return q.indexOf('fan ') !== 0; }).join(' · ');
  return Object.assign({}, d, {
    use: lampAcUse(d, humidity, p),
    humidity_target: humidity,
    humidity_step: lampFinite(a.target_humidity_step) > 0 ? lampFinite(a.target_humidity_step) : 5,
    humidity_min: isNaN(lampFinite(a.min_humidity)) ? 30 : lampFinite(a.min_humidity),
    humidity_max: isNaN(lampFinite(a.max_humidity)) ? 99 : lampFinite(a.max_humidity),
    fan: fan,
    swing: swing,
    presets_now: presets,
    quiet: text.charAt(0).toUpperCase() + text.slice(1),
    fan_quiet: other.charAt(0).toUpperCase() + other.slice(1)   // the same for a fan: its speed is in view (04g-fan.js)
  });
}

// What to write for a fan speed: a `fan` entity has words of its own (04g-fan.js).
function lampAcFanWord(fan, v) {
  return v === null || v === undefined ? '—' : fan.words && fan.words[v] || lampAcWord(v);
}

// The rows of the unit's history (lampClimateHistoryRows) with no target where the unit's mode did not use
// one, so that the chart draws no line there.
function lampAcHistory(hass, id, own, rows) {
  const p = lampAcProfile(hass, id, own);
  return (rows || []).map(function (r) {
    const use = lampAcUse({ ok: r.mode !== null, mode: r.mode, kind: isNaN(r.target) ? 'none' : 'single' }, NaN, p);
    return use === 'none' ? Object.assign({}, r, { target: NaN }) : r;
  });
}

// ---- What the unit does, in words ----

const LAMP_AC_MODES = { auto: 'Auto', heat_cool: 'Auto', heat: 'Heat', cool: 'Cool', dry: 'Dry', fan_only: 'Fan' };

// The modes that the household can choose, in one order: [{ value, word }]. Off is not one of them: the power
// button does that. A unit with both `auto` and `heat_cool` needs two words.
function lampAcModes(unit) {
  const has = function (m) { return unit.modes.indexOf(m) >= 0; };
  return Object.keys(LAMP_AC_MODES).filter(has).map(function (m) {
    return { value: m, word: m === 'heat_cool' && has('auto') ? 'Heat or cool' : LAMP_AC_MODES[m] };
  });
}

// What the sheet and the row say about the unit now:
//   mark    'heating', 'cooling', 'drying', 'fan' or null. A flame and a snowflake need a report (d-209). The
//           drop and the fan name the mode, so they show with no report
//   word    "Heating", "Drying"; with no report the mode: "Cool mode", "Dry mode", "Fan only"; "Off"
//   limit   where Dry stops: "21°" or "50%", else ''
// The mode is in the word because no button in view shows it.
function lampAcSay(unit) {
  if (!unit.ok) return { mark: null, word: 'Not answering', limit: '' };
  if (!unit.mode || unit.mode === 'off') return { mark: null, word: 'Off', limit: '' };
  if (unit.heating === true) return { mark: 'heating', word: 'Heating', limit: '' };
  if (unit.action === 'cooling') return { mark: 'cooling', word: 'Cooling', limit: '' };
  const limit = unit.use === 'stop' && unit.kind === 'single' ? lampClimateTargetText(unit.target) + '°'
    : unit.use === 'humidity' ? Math.round(unit.humidity_target) + '%' : '';
  if (unit.mode === 'dry' || unit.action === 'drying') return { mark: 'drying', word: unit.action === 'drying' ? 'Drying' : 'Dry mode', limit: limit };
  if (unit.mode === 'fan_only') return { mark: 'fan', word: 'Fan only', limit: '' };
  return { mark: null, word: (LAMP_AC_MODES[unit.mode] || lampAcWord(unit.mode)) + ' mode', limit: '' };
}

// The line of a room whose own device is an air conditioner, for the row (lampClimateRowLine), or null when
// the general line is right: a target that the unit works towards. `rest` is the part that goes to a second
// line as a whole when the two do not fit.
function lampAcRowLine(unit) {
  if (!unit.ok || !unit.mode || unit.mode === 'off') return null;
  const s = lampAcSay(unit);
  if (s.mark === 'drying') {
    if (!s.limit) return { marks: [s.mark], text: s.word, tone: 'quiet' };
    if (unit.use === 'humidity' && s.word === 'Drying') return { marks: [s.mark], text: 'Drying to ' + s.limit, tone: 'quiet' };
    return { marks: [s.mark], text: s.word + ' ·', rest: 'stops at ' + s.limit, tone: 'quiet' };
  }
  if (s.mark === 'fan') return { marks: [s.mark], text: s.word, tone: 'quiet' };
  if (unit.use !== 'none') return null;
  return s.mark ? { marks: [s.mark], text: s.word, tone: s.mark === 'heating' ? 'heat' : 'cool' } : { text: s.word, tone: 'quiet' };
}

// ---- The config of `air:` ----

// The entries of an `air:` key: [{ entity, name, zone, ... }]. An entry is an entity or an object. `zone`
// names what heats the same room: a zone, or its valves. An Error names a key that is wrong.
function lampAcConfig(v, one) {
  if (v == null || v === '' || (Array.isArray(v) && !v.length)) return [];
  const list = (Array.isArray(v) ? v : [v]).map(function (x) { return typeof x === 'string' ? { entity: x } : x; });
  list.forEach(function (x) {
    if (!x || typeof x.entity !== 'string' || lampDomain(x.entity) !== 'climate') throw new Error('`air` takes a climate entity.');
    const bad = lampAcFaults(x);
    lampSourceCheck(x, ['temperature'], true);
    if (bad.length) throw new Error('`' + bad[0] + '` in `air` is not valid for ' + x.entity + '.');
  });
  if (one && list.length > 1) throw new Error('`air` takes one entity in a room.');
  return list;
}

// ---- Two systems against each other ----

// The minutes that both must hold before a card says so.
const LAMP_AC_AGAINST_MINUTES = 10;

// Does the unit work against the heating of its room now? null, or 'against' when both report it, or 'set'
// when the unit reports no action: it is set to Cool below the room's temperature while the heating runs.
//   mix    what the heating does: 'heating' or 'cooling'; anything else gives null
//   room   the room's temperature
function lampAcAgainst(mix, unit, room) {
  if (!unit || !unit.ok || unit.mode === 'off' || (mix !== 'heating' && mix !== 'cooling')) return null;
  const other = mix === 'heating' ? 'cooling' : 'heating';
  if (unit.action !== null) {
    return (other === 'heating' ? LAMP_HEAT_ACTIONS.indexOf(unit.action) >= 0 : unit.action === 'cooling') ? 'against' : null;
  }
  if (unit.mode !== (other === 'cooling' ? 'cool' : 'heat') || unit.kind !== 'single' || isNaN(room)) return null;
  return (other === 'cooling' ? unit.target < room : unit.target > room) ? 'set' : null;
}

// Since when both have been true, from the history (lampClimateHistoryRows), or null when it does not show
// it. The start comes from the history, so that a reload of the page does not start the count again.
//   heat   the rows of the heating of the room: { id: [rows] }
//   air    the rows of the unit: [rows]
function lampAcAgainstSince(mix, heat, air) {
  const works = function (r, m) {
    if (r.action !== null) return m === 'heating' ? LAMP_HEAT_ACTIONS.indexOf(r.action) >= 0 : r.action === 'cooling';
    return r.mode === (m === 'heating' ? 'heat' : 'cool');
  };
  // The start of the run that is open at the end of a series of [t, 0 or 1].
  const start = function (s) {
    let t = null;
    for (let i = s.length - 1; i >= 0 && s[i][1] === 1; i--) t = s[i][0];
    return t;
  };
  const run = function (rows, m, reported) {
    return start(lampClimateCombine(rows, function (l) { return l.some(function (r) { return (!reported || r.action !== null) && works(r, m); }) ? 1 : 0; }));
  };
  // The heating must report what it does: a valve set to heat does not say that heat arrives.
  const a = run(heat || {}, mix, true), b = run({ air: air || [] }, mix === 'heating' ? 'cooling' : 'heating', false);
  return a === null || b === null ? null : Math.max(a, b);
}

// ---- Service calls ----
// As in 04-climate-source.js, these build a call and send nothing.

function lampAcCall(unit, service, key, value) {
  const data = { entity_id: unit.id };
  if (key) data[key] = value;
  return { domain: 'climate', service: service, data: data };
}

function lampAcFanCall(unit, value) {
  if (!unit || !unit.ok || !unit.fan || unit.fan.list.indexOf(value) < 0) return null;
  return unit.entity_fan ? lampFanCall(unit, 'set_percentage', { percentage: value }) : lampAcCall(unit, 'set_fan_mode', 'fan_mode', value);
}

function lampAcPresetCall(unit, value) {
  if (!unit || !unit.ok || !unit.presets_now || unit.presets_now.options.indexOf(value) < 0) return null;
  return unit.entity_fan ? lampFanCall(unit, 'set_preset_mode', { preset_mode: value }) : lampAcCall(unit, 'set_preset_mode', 'preset_mode', value);
}

// One call or two: a unit with a list for each direction needs both.
function lampAcSwingCalls(unit, value) {
  const c = unit && unit.ok && unit.swing && unit.swing.choices.filter(function (x) { return x.value === value; })[0];
  if (!c) return [];
  if (unit.entity_fan) return [lampFanCall(unit, 'oscillate', { oscillating: c.set.on })];
  const out = [];
  if (c.set.swing !== undefined) out.push(lampAcCall(unit, 'set_swing_mode', 'swing_mode', c.set.swing));
  if (c.set.horizontal !== undefined) out.push(lampAcCall(unit, 'set_swing_horizontal_mode', 'swing_horizontal_mode', c.set.horizontal));
  return out;
}

function lampAcHumidityCall(unit, value) {
  return unit && unit.ok && unit.use === 'humidity' ? lampAcCall(unit, 'set_humidity', 'humidity', Math.round(value)) : null;
}

// Turn the unit on or off. Off works on every unit that lists the mode. On needs the TURN_ON feature: with
// no such feature Home Assistant cannot say in which mode the unit starts, and the household picks a mode.
function lampAcPowerCall(unit, on) {
  if (!unit || !unit.ok) return null;
  if (unit.entity_fan) return unit.features[on ? 'turn_on' : 'turn_off'] ? lampFanCall(unit, on ? 'turn_on' : 'turn_off') : null;
  // A fan in a climate entity starts in Fan only: TURN_ON can start a mode that an infrared bridge made up.
  if (unit.is_fan) return on ? unit.start && lampAcCall(unit, 'set_hvac_mode', 'hvac_mode', unit.start) : lampAcCall(unit, 'set_hvac_mode', 'hvac_mode', 'off');
  if (on) return unit.features.turn_on ? lampAcCall(unit, 'turn_on') : null;
  return unit.features.turn_off ? lampAcCall(unit, 'turn_off') : lampClimateModeCall(unit, 'off');
}
