// THE FAN OF A ROOM
// The key `fan:` of the climate sheet (design-docs/fan_sheet_options.html, K2, 25 December 2026). It takes a `fan`
// entity, or a `climate` entity that an infrared bridge made for a fan. What stands there is a fan, whatever modes
// it reports. This file holds no DOM and sends nothing.
//
// A CLIMATE ENTITY THAT IS A FAN. One with only Off and Fan only is a fan too, in any key (lampFanConfig). The card
// looks at the modes that the device has, not at the mode it is in: an air conditioner that only blows air now is
// still an air conditioner.
//
// THE RECORD (lampFanUnit) has the keys of an air conditioner's record that 19d-air-controls.js reads, so the same
// controls draw both. Its mode is only 'fan_only' or 'off'.
//
// THE SPEEDS of a `fan` entity. Home Assistant gives a percentage and the size of one step, and no names:
//   3 speeds       Low, Medium, High
//   2, or 4 to 6   1, 2, 3 and so on
//   more           a percentage, 10% a press, or the fan's own step when that is larger
//   none           no control of the speed: the switch alone

const LAMP_FAN_FEATURES = { speed: 1, oscillate: 2, direction: 4, preset: 8, turn_off: 16, turn_on: 32 };
const LAMP_FAN_NAMES = ['Low', 'Medium', 'High'];
const LAMP_FAN_MOST = 6;   // more speeds than this are a percentage

// The entry of a `fan:` key: { entity, name }, or null. An Error names what is wrong.
function lampFanEntry(v) {
  if (v == null || v === '' || (Array.isArray(v) && !v.length)) return null;
  const list = (Array.isArray(v) ? v : [v]).map(function (x) { return typeof x === 'string' ? { entity: x } : x; });
  if (list.length > 1) throw new Error('`fan` takes one entity in a room.');
  const x = list[0];
  if (!x || typeof x.entity !== 'string' || ['fan', 'climate'].indexOf(lampDomain(x.entity)) < 0) throw new Error('`fan` takes a fan or a climate entity.');
  return x;
}

// True for a climate entity that can only blow air.
function lampIsFan(hass, id) {
  const s = hass && hass.states && hass.states[id], on = s && s.attributes && Array.isArray(s.attributes.hvac_modes)
    ? s.attributes.hvac_modes.filter(function (m) { return m !== 'off'; }) : [];
  return on.length === 1 && on[0] === 'fan_only';
}

// The config with a fan in `air:`, or alone in `climate:`, moved to `fan:`. The same object when nothing moves.
function lampFanConfig(hass, config) {
  const c = config || {};
  if (lampFanEntry(c.fan)) return c;
  const key = ['air', 'climate'].filter(function (k) { const l = lampIdList(c[k]); return l.length === 1 && lampIsFan(hass, l[0]); })[0];
  if (!key) return c;
  const out = Object.assign({}, c, { fan: Array.isArray(c[key]) ? c[key][0] : c[key] });
  delete out[key];
  return out;
}

// The speeds of a `fan` entity in the form of lampAcFan, with two keys more:
//   words     what to write for a value
//   percent   true when the values are a percentage: the list is then steps, and `current` can stand between two
function lampFanSpeeds(a, on) {
  if (!((Number(a.supported_features) || 0) & LAMP_FAN_FEATURES.speed)) return null;
  const step = lampFinite(a.percentage_step) > 0 ? lampFinite(a.percentage_step) : 1, n = Math.round(100 / step), pct = n > LAMP_FAN_MOST;
  const by = pct ? Math.max(step, 10) : step, list = [], words = {};
  // Rounded down: an integration rounds a percentage up to a speed, so 67% of three speeds would be the third.
  for (let i = 1; i <= Math.round(100 / by); i++) list.push(Math.min(100, Math.floor(i * by + 1e-6)));
  list.forEach(function (v, i) { words[v] = pct ? v + '%' : n === 3 ? LAMP_FAN_NAMES[i] : String(i + 1); });
  const p = on ? lampFinite(a.percentage) : NaN, known = p > 0;
  const now = !known ? null : pct ? Math.round(p) : list[Math.max(1, Math.min(n, Math.round(p / step))) - 1];
  if (now !== null && pct) words[now] = now + '%';
  return { speeds: list, auto: null, list: list, current: now, usual: true, words: words, percent: pct };
}

// The fan of a room, or null when the entity is missing.
function lampFanUnit(hass, entry) {
  const e = entry && (typeof entry === 'string' ? { entity: entry } : entry), s = e && hass && hass.states && hass.states[e.entity];
  if (!s) return null;
  if (lampDomain(e.entity) === 'climate') {
    const u = lampAcUnit(hass, e.entity, e), on = u.ok && u.mode !== 'off', quiet = on && u.fan_quiet ? u.fan_quiet : '';
    // The mode that turns it on: Fan only, or the first mode of a bridge that gave it another name.
    const start = u.modes.indexOf('fan_only') >= 0 ? 'fan_only' : u.modes.filter(function (m) { return m !== 'off'; })[0] || null;
    return Object.assign(u, { is_fan: true, mode: on ? 'fan_only' : u.ok ? 'off' : null, modes: [], start: start, use: 'none', kind: 'none', quiet: quiet });
  }
  const a = s.attributes || {}, f = Number(a.supported_features) || 0, ok = !lampNoState(s), on = ok && s.state === 'on';
  const has = function (k) { return (f & LAMP_FAN_FEATURES[k]) !== 0; };
  const now = typeof a.preset_mode === 'string' ? a.preset_mode : null;
  const presets = has('preset') && Array.isArray(a.preset_modes) && a.preset_modes.length
    ? { options: a.preset_modes.slice(), current: now, usual: now === null || lampAcHas(LAMP_AC_USUAL.concat('normal'), now) } : null;
  const swings = a.oscillating === true, reverse = a.direction === 'reverse';
  const quiet = !on ? [] : [presets && !presets.usual ? lampAcWord(now) : '', has('oscillate') && swings ? 'swing on' : '', has('direction') && reverse ? 'reverse' : ''].filter(Boolean);
  return {
    id: e.entity, is_fan: true, entity_fan: true, ok: ok, mode: on ? 'fan_only' : ok ? 'off' : null, modes: [], action: null, heating: null, current: NaN, humidity: NaN,
    target: NaN, kind: 'none', use: 'none', features: { turn_on: has('turn_on'), turn_off: has('turn_off') },
    fan: lampFanSpeeds(a, on), presets_now: presets,
    swing: has('oscillate') ? { choices: [{ value: 'off', word: 'Off', set: { on: false } }, { value: 'on', word: 'On', set: { on: true } }], current: swings ? 'on' : 'off', word: swings ? 'On' : 'Off' } : null,
    direction: has('direction') ? { choices: [{ value: 'forward', word: 'Forward' }, { value: 'reverse', word: 'Reverse' }], current: reverse ? 'reverse' : 'forward', word: reverse ? 'Reverse' : 'Forward' } : null,
    quiet: quiet.join(' · ').replace(/^./, function (x) { return x.toUpperCase(); })
  };
}

// What the sheet says: { mark, word }.
function lampFanSay(unit) {
  return !unit.ok ? { mark: null, word: 'Not answering' } : unit.mode === 'off' ? { mark: null, word: 'Off' } : { mark: 'fan', word: 'Running' };
}

// ---- service calls: these build a call and send nothing

function lampFanCall(unit, service, data) {
  return !unit || !unit.ok ? null : { domain: 'fan', service: service, data: Object.assign({ entity_id: unit.id }, data) };
}

// The row of the fan in a sheet (6b). − at the lowest speed turns the fan off. It then has the power button of an air conditioner that is off, in the
// place of the plus. Until 30 December 2026 it had "− Off +", and + turned it on: the user did not expect that. A fan with no speeds
// has a power button in the place of the stepper, lit while it runs. `ac` is its LampAcControls. What is not as usual stands after "Running".
function lampFanRow(unit, name, ac) {
  const s = lampFanSay(unit), on = ac.on(), f = unit.fan && unit.fan.list.length > 1 ? unit.fan : null, now = f && on && unit.mode !== 'off' ? ac.fanNow() : null;
  const can = function (v) { return !!lampAcPowerCall(unit, v); };
  const r = Object.assign({}, unit, { name: name, box: true, mode: 'fan_only', fan: null,
    say: { mark: s.mark, word: s.word, more: unit.ok && unit.mode !== 'off' ? lampRowWords(unit.quiet) : [], alert: [] } });
  if (!unit.ok) return r;
  if (!f) return Object.assign(r, can(!on) ? { toggle: { label: 'Turn ' + name + ' on or off', on: on, press: function (v) { ac.turn(v); } } } : {});
  if (!on) return Object.assign(r, can(true) ? { power: { label: 'Turn on ' + name, press: function () { ac.turn(true); } } } : {});
  return Object.assign(r, { fan: {
      word: now ? now.word : 'On',
      down: !!(now && now.down) || can(false),
      up: !!(now && now.up),
      nudge: function (n) {
        const s = ac.fanNow();
        if (n > 0) { if (s && s.up) ac.fanStep(1); } else if (s && s.down) ac.fanStep(-1); else ac.turn(false);
      }
    } });
}
