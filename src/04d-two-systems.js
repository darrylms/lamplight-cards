// A ROOM WITH TWO SYSTEMS
// Phase 14 step C, design-docs/aircon_sheet_options.html (22 December 2026): a room with its heating (`climate:`
// or `zone:`) and an air conditioner (`air:`). The model is lampClimateRoom, with `two` true: the heating is the
// room's source, and the unit is `air`. This file gives the words and the numbers of the two; 90-climate.js and
// 91-climate-detail.js draw them.
//
//   the row     R4: each system that is on has its mark, its target and its name. One system alone has the usual
//               line. An amber triangle follows when the two work against each other
//   the sheet   S2: a row for each system, then the warning (M2). Since 29 December 2026 each device of every room is a
//               row, also in a room with one (design-docs/climate_declutter_options.html, option 4 "Every Name Opens"):
//               see "The rows of the sheet" below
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

// The warning in the sheet (M2): what to do. `kind` is from lampTwoAgainst. The rows over it say already that one heats and the
// other cools, so it does not say that again. When a unit reports nothing, the card has worked the conflict out, and it says so.
// A room's own heating is the one to change. A zone or a house has other rooms too, so there it is the air conditioner.
// The house sheet gives the same advice (lampAirNotes).
function lampTwoNote(room, kind) {
  const n = room.devices.length, heats = lampTwoHeat(room) === 'heating', own = room.source !== 'zone';
  const it = n === 1 ? 'the radiator' : n > 1 ? 'the radiators' : 'the heating', be = n > 1 ? ' are ' : ' is ';
  const does = lampAirFirst(it) + be + (heats ? n ? 'heating' : 'on' : 'cooling');
  const to = function (t, other) { const v = t; return v === null ? (own === heats ? 'lower' : 'higher') + ' than ' + other : (own === heats ? 'below ' : 'above ') + v; };
  return { head: kind === 'set' ? 'Set against each other' : 'Working against each other',
    text: (kind === 'set' ? does + ' while the air conditioner is set to ' + (heats ? 'cool' : 'heat') + '. ' : '') +
      'Set ' + (own ? it + ' ' + to(lampAgainstAir(room.air), 'the air conditioner') : 'the air conditioner ' + to(room.target.kind === 'one' ? lampClimateTargetText(room.target.value) + '°' : null, it)) + ', or turn one off.' };
}

// The target of an air conditioner, for "below 17.5°", or null when it has no single one.
function lampAgainstAir(u) { return u.kind === 'single' && (u.use === 'set' || u.use === 'stop') ? lampClimateTargetText(u.target) + '°' : null; }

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
// The records that LampClimateRows draws (19g-climate-rows.js). A record is a device record
// (lampClimateDevice) with these keys more:
//   name    the name of the row
//   say     what stands under the name (lampRowSay)
//   use     what the stepper changes; a target that waits is dropped when this changes
//   box     true when the name opens something: the rows have its controls
//   mixed   true for valves with different targets: the stepper shows their mean
//   pct     true for a humidity
//   fan     { word, down, up, nudge(n) } when the stepper is the fan speed
//   power   { label, press() }: one power button in the place of the stepper, for a unit that is off
//   toggle  { label, on, press(on) }: the same button for a device with nothing else to change. It stays, lit while the device is on
//   calls(v), range_calls(low, high)   what a change sends
// They hold nothing about a pop-up, so a card can draw the same rows.

// What stands under a name: { mark, word, ink, rgb, more, alert }.
//   mark, word   the state, with its mark (19b-heat-mark.js) or null
//   ink          'heating' or 'cooling': the colour of the word, when it is not the mark's
//   rgb          the colour of the drop
//   more         what is not as usual, in quiet words. Each thing that a device has to say is here, so no line is alone
//                under the rows (R1 and R2 of design-docs/climate_declutter_options.html, 29 December 2026)
//   alert        [{ text, warn }]: what a closed list has to say. It goes when the list opens, because the list says it.
//                `warn` gives it the colour of a low battery
// A device at rest says Resting only when it reports what it does. Else its mode is the word. The target is never in the
// words: the stepper beside them says it.
function lampRowSay(d, more, alert) {
  const st = lampZoneState(d), on = st === 'heating' || st === 'cooling';
  const word = on ? st === 'heating' ? 'Heating' : 'Cooling' : st === 'off' ? 'Off' : st === 'unavailable' ? 'Not answering'
    : d.action === null && d.mode ? (LAMP_AC_MODES[d.mode] || lampAcWord(d.mode)) + ' mode' : 'Resting';
  return { mark: on ? st : null, word: word, more: more || [], alert: alert || [] };
}

// "Eco · fan low" as words for `more`. A name in capitals stays.
function lampRowWords(quiet) {
  return quiet ? quiet.split(' · ').map(function (w) { return /^[A-Z][a-z]/.test(w) ? w.charAt(0).toLowerCase() + w.slice(1) : w; }) : [];
}

// The heating of a room: its valves, set together. `o` is { why, more, alert, box, start }; `why` says that no heat comes
// ("Upstairs is set to 20°, so it isn’t heating"), in the colour of the heat. `start` turns them on: with it, a row that is off
// has the power button.
function lampTwoHeatRow(hass, room, name, o) {
  const c = lampClimateRoomControl(room), devs = lampClimateControlDevices(room), p = o || {};
  const on = devs.filter(function (d) { return d.ok && d.mode !== 'off'; }), mute = on.length > 0 && on.every(function (d) { return d.action === null; });
  // Some devices report no target while they are off, so the target cannot say that all are off.
  const ok = devs.filter(function (d) { return d.ok; }), off = ok.length > 0 && !on.length;
  const r = Object.assign({}, c, { id: 'heating', name: name, use: 'heating', box: !!p.box, ok: ok.length > 0,
    mode: off ? 'off' : mute ? on[0].mode : 'heat', action: lampTwoHeat(room) || (mute ? null : 'idle'),
    kind: c.ok ? c.kind : 'none', mixed: room.target.kind === 'mixed',
    calls: function (v) { return lampClimateRoomSetCalls(room, v); },
    range_calls: function (lo, hi) { return lampClimateRoomRangeCalls(room, lo, hi); } });
  const more = (r.mixed ? ['set to ' + lampClimateValueText(room.target, null) + '°'] : []).concat(p.more || []);
  r.say = p.why ? { mark: null, word: p.why, ink: 'heating', more: more, alert: p.alert || [] } : lampRowSay(r, more, p.alert);
  // The mode `auto` of a heating is its schedule, as in the words of its modes.
  if (!p.why && mute && r.mode === 'auto' && !r.say.mark) r.say.word = 'Schedule mode';
  return off && p.start ? Object.assign(r, { kind: 'none', power: { label: 'Turn on ' + name, press: p.start } }) : r;
}

// A zone that heats the room. The room shares it, so a change is for all of it. A ducted zone is the room's own.
function lampZoneRow(z, name, more) {
  const words = more || [];
  if (!z.unit) return Object.assign({}, z, { name: name, say: lampRowSay(z, ['whole zone'].concat(words)) });
  const s = lampDuctSay(z);
  return Object.assign({}, z, { name: name, box: true,
    say: { mark: s.mark, word: s.word, more: (s.limit ? ['stops at ' + s.limit] : []).concat(lampDuctWords(z), words), alert: [] } });
}

// The row of a radiator, a zone or a thermostat of a house (19l-house-devices.js), with the modes of its own. `o` is
// { more, box, start }, as in lampTwoHeatRow.
function lampHouseRow(z, name, o) {
  const r = Object.assign({}, z, { name: name, box: !!o.box, say: lampRowSay(z, o.more) });
  // The mode `auto` of a heating is its schedule, as in the words of its modes.
  if (z.ok && z.mode === 'auto' && z.action === null) r.say.word = 'Schedule mode';
  return z.ok && z.mode === 'off' && o.start ? Object.assign(r, { kind: 'none', power: { label: 'Turn on ' + name, press: o.start } }) : r;
}

// The row of a ducted zone in a house. `now` is its reading, as words. With `apart`, the unit has no place of its own on the card, so
// the row also says what the unit does that is not as usual. Else the dial or the thermostat's row says it once for all the zones.
function lampHouseDuctRow(z, name, now, apart) {
  const s = lampDuctSay(z);
  return Object.assign({}, z, { name: name, box: !!z.vent,
    say: { mark: s.mark, word: s.word, more: now.concat(apart ? (s.limit ? ['stops at ' + s.limit] : []).concat(lampDuctWords(z)) : []), alert: [] } });
}

// The record `r` of a row under the name of its room, on one line: `short` is the device ("Radiator"), and `full` is for a screen reader
// ("Bedroom radiator"). A mark says its word, no mark says that the device rests, and the power button says that it is off. What is left
// as words is what is not as usual. The limit of Dry is not one of them: the stepper beside it has the same number, and the words made a
// second line on a phone (design-docs/dry_row, option 1, 1 January 2027). A screen reader hears it with the mark: "Drying, stops at 21°".
function lampRowShort(r, short, full) {
  const s = r.say, plain = !s.mark && (s.word === 'Resting' || (s.word === 'Off' && !!r.power)), say = Object.assign({}, s, s.mark ? { word: '', label: s.word } : plain ? { word: '' } : {});
  if (s.mark && r.limit) { say.label += ', ' + r.limit; say.more = s.more.filter(function (t) { return t !== r.limit; }); }
  if (r.power) r.power.label = 'Turn on ' + full;
  return Object.assign(r, { name: short, full: full, say: say.mark || say.word || say.more.length || say.alert.length ? say : null });
}

// An air conditioner. `o` is { drop, fan, now, more, turn }: the colour of the humidity; { word, down, up, nudge } for the fan speed
// in Fan only; its reading as words, which stand straight after what it does; more words; and turn(on), which gives a unit that is off its power button. One that Home Assistant cannot
// turn on has none: a mode in its settings starts it.
function lampTwoAirRow(unit, name, o) {
  const p = o || {}, s = lampAcSay(unit), limit = s.limit ? 'stops at ' + s.limit : '', r = Object.assign({}, unit, { name: name, use: unit.use, fan: null, limit: limit,
    say: { mark: s.mark, word: s.word, rgb: p.drop, more: (p.now || []).concat(limit || [], p.more || []), alert: [] },
    calls: function (v) { return [lampClimateSetCall(unit, v)]; },
    range_calls: function (lo, hi) { return [lampClimateRangeCall(unit, lo, hi)]; } });
  if (p.turn && unit.ok && unit.mode === 'off' && lampAcPowerCall(unit, true)) {
    return Object.assign(r, { kind: 'none', power: { label: 'Turn on ' + name, press: function () { p.turn(true); } } });
  }
  if (unit.use === 'humidity') {
    return Object.assign(r, { kind: 'single', pct: true, target: unit.humidity_target, step: unit.humidity_step, min: unit.humidity_min, max: unit.humidity_max,
      calls: function (v) { return [lampAcHumidityCall(unit, v)]; } });
  }
  if (unit.mode === 'fan_only' && p.fan) return Object.assign(r, { kind: 'none', fan: p.fan });
  return unit.use === 'none' ? Object.assign(r, { kind: 'none' }) : r;
}
