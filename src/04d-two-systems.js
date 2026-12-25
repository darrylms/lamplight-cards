// A ROOM WITH TWO SYSTEMS
// Phase 14 step C, design-docs/aircon_sheet_options.html (22 December 2026): a room with its heating (`climate:`
// or `zone:`) and an air conditioner (`air:`). The model is lampClimateRoom, with `two` true: the heating is the
// room's source, and the unit is `air`. This file gives the words and the numbers of the two; 90-climate.js and
// 91-climate-detail.js draw them.
//
//   the row     R4: each system that is on has its mark, its target and its name. One system alone has the usual
//               line. An amber triangle follows when the two work against each other
//   the sheet   S2: a row for each system, the warning (M2), then the settings of the air conditioner
//
// THE CONFLICT
// One system heats while the other cools, for 10 minutes (lampAcAgainst, 04c-devices.js). The start comes from
// the history of Home Assistant, so a reload of the page does not start the count again.

// What the room's heating does now: 'heating', 'cooling' or null. A valve that is open while its zone rests gives
// no heat, so it says null.
function lampTwoHeat(room) { return lampClimateRoomMark(room); }

function lampTwoOn(room) {
  const t = room.target.kind;
  return { heat: t !== 'none' && t !== 'off', air: room.air.ok && !!room.air.mode && room.air.mode !== 'off' };
}

// The names of the two systems. `names` is { entity_id: name } from the config (lampIdNames).
function lampTwoNames(hass, room, air, names) {
  const n = room.devices.length, given = names || {};
  let heat;
  if (n) heat = n === 1 ? given[room.devices[0].id] || 'Radiator' : 'Radiators';
  else heat = room.zones.length === 1 ? lampEntityName(hass, room.zones[0].id, given[room.zones[0].id]) : 'Heating';
  return { heat: heat, air: air && air.name || 'Air con' };
}

// The room as if the air conditioner was its only system.
function lampTwoAirAlone(room) {
  return Object.assign({}, room, { two: false, source: 'valves', devices: [room.air], zones: [], lead: null }, lampClimateRoomDrive([room.air]));
}

// The line of the row: null, a line of lampClimateRowLine when one system is on, or { pieces } when both are:
//   mark    'heating', 'cooling', 'drying', 'fan' or null at rest
//   value   the target, "20" or "20–24"; null when the mode uses none
//   name    the system
//   tone    'heat', 'cool' or 'quiet'
function lampTwoLine(hass, room, air, names) {
  const on = lampTwoOn(room);
  if (!on.air) return lampClimateRowLine(hass, room, names);
  if (!on.heat) return lampClimateRowLine(hass, lampTwoAirAlone(room), names);
  const n = lampTwoNames(hass, room, air, names), tone = { heating: 'heat', cooling: 'cool' };
  const does = lampTwoHeat(room), s = lampAcSay(room.air), u = room.air;
  const value = u.use !== 'set' ? null : lampClimateValueText(lampCombineTargets([u]), s.mark === 'heating' ? 'heat' : s.mark === 'cooling' ? 'cool' : null);
  return { pieces: [
    { mark: does, value: lampClimateValueText(room.target, tone[does] || null), name: n.heat, tone: tone[does] || 'quiet' },
    { mark: s.mark, value: value, name: n.air, tone: tone[s.mark] || 'quiet' }
  ] };
}

// Do the two work against each other now? null, 'against' or 'set' (lampAcAgainst).
function lampTwoAgainst(room) {
  if (!room || !room.two || !room.air) return null;
  const t = room.temperature.value;
  return lampAcAgainst(lampTwoHeat(room), room.air, isNaN(t) ? room.air.current : t);
}

// The warning in the sheet (M2): what each one does, and what to do. `kind` is from lampTwoAgainst.
function lampTwoNote(room, kind) {
  const n = room.devices.length, heats = lampTwoHeat(room) === 'heating';
  const it = n === 1 ? 'the radiator' : n > 1 ? 'the radiators' : 'the heating', be = n > 1 ? ' are ' : ' is ';
  const first = it.charAt(0).toUpperCase() + it.slice(1);
  const does = first + be + (heats ? n ? 'heating' : 'on' : 'cooling');
  const air = kind === 'set' ? 'set to ' + (heats ? 'cool' : 'heat') : heats ? 'cooling' : 'heating';
  return { head: kind === 'set' ? 'Set against each other' : 'Working against each other',
    text: does + ' while the air conditioner is ' + air + '. Set ' + (heats ? it + ' lower than the air conditioner' : 'the air conditioner lower than ' + it) + ', or turn one off.' };
}

// Watches one room for a conflict of 10 minutes. `changed` runs when the answer can be new.
class LampTwoWatch {
  constructor(changed) { this._changed = changed; this._key = null; this._since = null; this._timer = null; }

  // The conflict of a room to show now: null, 'against' or 'set'.
  look(hass, room) {
    const kind = lampTwoAgainst(room);
    if (!kind) return this.at(hass, null);
    // A valve gives heat only while its zone does, so both must hold. One that does not report has no start.
    const reports = function (d) { return d.ok && d.action !== null; }, ids = function (l) { return l.map(function (d) { return d.id; }); };
    const heat = [room.lead ? [room.lead] : [], room.devices].map(function (l) { return ids(l.filter(reports)); }).filter(function (l) { return l.length; });
    return this.at(hass, { kind: kind, mix: lampTwoHeat(room), air: room.air.id, heat: heat });
  }

  // The same for any heating: { kind, mix, air, heat }, with heat as [[ids], [ids]]: all the groups must hold, and
  // in a group one entity is enough. null when there is no conflict now.
  at(hass, c) {
    const kind = c && c.kind, key = c ? [c.kind, c.mix, c.air].join('|') : null;
    if (key !== this._key) {
      this.stop();
      this._key = key;
      if (key) this._find(hass, c, key);
    }
    return key && this._since !== null && Date.now() - this._since >= LAMP_AC_AGAINST_MINUTES * 60000 ? kind : null;
  }

  // The start, from the history. With no answer there, the count starts now.
  _find(hass, c, key) {
    const self = this, now = Date.now(), air = c.air, all = c.heat.reduce(function (a, l) { return a.concat(l); }, []);
    const found = function (since) {
      if (self._key !== key) return;
      self._since = since === null ? now : Math.min(since, now);
      self._timer = setTimeout(self._changed, Math.max(0, self._since + LAMP_AC_AGAINST_MINUTES * 60000 - Date.now()) + 50);
    };
    lampClimateFetchRows(hass, all.concat(air), now - 3 * LAMP_AC_AGAINST_MINUTES * 60000, now).then(function (rows) {
      const starts = c.heat.map(function (ids) {
        const own = {};
        ids.forEach(function (id) { own[id] = rows[id] || []; });
        return lampAcAgainstSince(c.mix, own, rows[air]);
      });
      found(!starts.length || starts.indexOf(null) >= 0 ? null : Math.max.apply(null, starts));
    }).catch(function () { found(null); });
  }

  // Also when the card leaves the page. The next look() starts again from the history.
  stop() { clearTimeout(this._timer); this._timer = null; this._key = null; this._since = null; }
}

// ---- The rows of the sheet ----
// The two records that lamplight-house-climate-detail draws as rows (its `systems`). A record is a device record
// (lampClimateDevice) with these keys more:
//   name    the name of the row
//   use     what the stepper changes; a target that waits is dropped when this changes
//   say     { mark, word, rgb } under the name; without it the usual word of the state
//   pct     true for a humidity
//   fan     { word, down, up, nudge(n) } when the stepper is the fan speed
//   calls(v), range_calls(low, high)   what a change sends

function lampTwoHeatRow(hass, room, name, why) {
  const c = lampClimateRoomControl(room), ok = lampClimateControlDevices(room).some(function (d) { return d.ok; });
  return Object.assign({}, c, { id: 'heating', name: name, use: 'heating', ok: ok, mode: room.target.kind === 'off' ? 'off' : 'heat',
    action: lampTwoHeat(room) || 'idle', kind: c.ok ? c.kind : 'none', say: why ? { mark: null, word: why } : null,
    calls: function (v) { return lampClimateRoomSetCalls(room, v); },
    range_calls: function (lo, hi) { return lampClimateRoomRangeCalls(room, lo, hi); } });
}

// `drop` is the colour of the humidity; `fan` is null, or { word, down, up, nudge }.
function lampTwoAirRow(unit, name, drop, fan) {
  const s = lampAcSay(unit), r = Object.assign({}, unit, { name: name, use: unit.use, fan: null,
    say: { mark: s.mark, word: s.word + (s.limit ? ' · stops at ' + s.limit : ''), rgb: drop },
    calls: function (v) { return [lampClimateSetCall(unit, v)]; },
    range_calls: function (lo, hi) { return [lampClimateRangeCall(unit, lo, hi)]; } });
  if (unit.use === 'humidity') {
    return Object.assign(r, { kind: 'single', pct: true, target: unit.humidity_target, step: unit.humidity_step, min: unit.humidity_min, max: unit.humidity_max,
      calls: function (v) { return [lampAcHumidityCall(unit, v)]; } });
  }
  if (unit.mode === 'fan_only' && fan) return Object.assign(r, { kind: 'none', fan: fan });
  return unit.use === 'none' ? Object.assign(r, { kind: 'none' }) : r;
}
