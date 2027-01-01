// THE AIR CONDITIONERS OF THE HOUSE
// Phase 14 step C, step 4 (22 December 2026). Two ways to show them, and the household has both (3A and 3B,
// design-docs/aircon_questions_options.html):
//   one panel    `air:` beside the heating. The card has a line and a row of chips for the units (3B); the sheet has
//                the dial, the heating's settings in a box, then a row for each unit (H1, U1)
//   two panels   the second one has `system: rooms`, with the units as its rooms
// The units come from lampHeatingHouse as records: `air` for the first, `room_air` for the second.
//   { id, unit, name, against, mix, heat, by }
//   against   does the unit work against the heating of its room now: null, 'against' or 'set' (lampAcAgainst)
//   mix       what that heating does
//   heat      the entities that say since when: [[ids], [ids]]. All the groups must hold
//   by        the entity in the entry's `zone`, or null: the whole house
//
// THE CLASH (5B). Units on one outdoor unit cannot heat and cool at once, so one of them waits. Home Assistant
// does not say which units share one: the key `outdoor` lists them. The words come from the modes. The light, the
// picture and the chips still come only from what each unit reports.

// [[ids]] from `outdoor: [a, b]`, or from a list of lists for two outdoor units or more.
function lampOutdoorList(v) {
  if (!Array.isArray(v) || !v.length) return [];
  return v.some(Array.isArray) ? v.map(lampIdList) : [lampIdList(v)];
}

// The record of one unit. `near` is the list of devices in the entry's `zone`, or null for the whole house, and
// `house` is { mix, thermostat, zones }.
function lampAirRecord(unit, entry, near, house) {
  const t = house.thermostat, reports = function (d) { return d.ok && d.action !== null; };
  const ids = function (l) { return l.map(function (d) { return d.id; }); };
  const mix = near ? lampHeatingNear(near, t) : house.mix;
  // The room's temperature, in the order of the room's own card (lampClimateRoom): its sensor, its heating, the unit.
  const warm = near ? lampMean(near.map(function (d) { return d.ok ? d.current : NaN; })) : NaN;
  const at = unit.sensor ? unit.room_now : isNaN(warm) ? unit.current : warm;
  const heat = [];
  if (t && reports(t)) heat.push([t.id]);
  if (near) heat.push(ids(near.filter(reports))); else if (!heat.length) heat.push(ids(house.zones.filter(reports)));
  return { id: unit.id, unit: unit, name: entry.name || null, against: lampAcAgainst(mix, unit, at), mix: mix,
    heat: heat.filter(function (l) { return l.length; }), by: near && near.length ? near[0].id : null };
}

// The rooms of a house with `air:`, each with its devices: [{ key, name, ids }]. `zones` are the devices of `rooms:`, in the config's order.
// An air conditioner is in the room that its `zone` names, else in the room with its name. One that is alone has a room of its own, last.
function lampHouseRooms(zones, air, nameOf) {
  const same = function (s) { return String(s || '').trim().toLowerCase(); };
  const out = zones.map(function (z) { return { key: z.id, name: nameOf(z.id), ids: [z.id] }; });
  air.forEach(function (r) {
    const name = nameOf(r.id), at = out.filter(function (g) { return g.key === r.by; })[0] || (r.by ? null : out.filter(function (g) { return same(g.name) === same(name); })[0]);
    if (at) at.ids.push(r.id); else out.push({ key: r.id, name: name, ids: [r.id] });
  });
  return out;
}

// The groups that clash: [{ hot, cold, word }], with the units in Heat and those in Cool or Dry.
function lampAirClash(records, outdoor) {
  return (outdoor || []).map(function (ids) {
    const on = records.filter(function (r) { return r.unit.ok && ids.indexOf(r.id) >= 0; });
    const hot = on.filter(function (r) { return r.unit.mode === 'heat'; });
    const cold = on.filter(function (r) { return r.unit.mode === 'cool' || r.unit.mode === 'dry'; });
    const cool = cold.some(function (r) { return r.unit.mode === 'cool'; });
    return hot.length && cold.length ? { hot: hot, cold: cold, word: 'Heating and ' + (cool ? 'cooling' : 'drying') + ' clash' } : null;
  }).filter(Boolean);
}

function lampAirClashes(clash, id) {
  return clash.some(function (c) { return c.hot.concat(c.cold).some(function (r) { return r.id === id; }); });
}

// What the units do together, as lampHouseState says it: { state, word, clash }. A unit that is on and gives no
// report is not "Resting": one is named with its mode, more are counted. The words are "set to heat", never "on heat".
function lampAirState(records, clash, nameOf) {
  const units = records.map(function (r) { return r.unit; }), m = lampZoneMix(units);
  const st = lampHouseState({ thermostat: null, zones: units, mix: m.mix, heating_ids: m.heating_ids, cooling_ids: m.cooling_ids, noun: 'rooms' }, nameOf);
  if (clash.length) return { state: st.state, word: clash[0].word, clash: true };
  if (st.state !== 'idle') return st;
  const on = units.filter(function (u) { return u.ok && u.mode !== 'off'; });
  const silent = on.filter(function (u) { return u.action === null || lampAcSay(u).mark; });
  if (silent.length) st.word = on.length === 1 ? nameOf(on[0].id) + ' set to ' + (LAMP_AC_MODES[on[0].mode] || lampAcWord(on[0].mode)).toLowerCase() : on.length + ' rooms on';
  return st;
}

// "the Lounge", "the Lounge and the Study". A name with an owner has no article: "Emma’s room".
function lampAirNames(records, nameOf) {
  const n = records.map(function (r) { const x = nameOf(r.id); return /['’]s\b/.test(x) ? x : 'the ' + x; });
  return n.length < 2 ? n.join('') : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1];
}
function lampAirFirst(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

// The notes of the sheet: [{ head, text, rgb }].
//   kinds   { id: 'against' or 'set' } for the units that work against the heating (LampAirWatch)
// One note names all the rooms (V1).
function lampAirNotes(records, clash, kinds, nameOf) {
  const out = clash.map(function (c) {
    const many = c.hot.length + c.cold.length > 2, cool = c.cold.some(function (r) { return r.unit.mode === 'cool'; }) ? 'cool' : 'dry';
    return { head: c.word, rgb: LAMP_MEANINGS.attention.mark,
      text: lampAirFirst(lampAirNames(c.hot, nameOf)) + (c.hot.length > 1 ? ' are' : ' is') + ' set to heat and ' + lampAirNames(c.cold, nameOf) +
        (c.cold.length > 1 ? ' are set' : c.hot.length > 1 ? ' is set' : '') + ' to ' + cool + '. They share one outdoor unit, so ' +
        (many ? 'some have to wait. Set them all' : 'one has to wait. Set both') + ' to the same mode.' };
  });
  ['heating', 'cooling'].forEach(function (mix) {
    const list = records.filter(function (r) { return kinds[r.id] && r.mix === mix; });
    if (!list.length) return;
    const by = list[0].by, one = list.every(function (r) { return r.by === by; });
    const heating = mix === 'heating', set = list.every(function (r) { return kinds[r.id] === 'set'; });
    const other = heating ? 'cool' : 'heat', rooms = lampAirNames(list, nameOf), be = list.length > 1 ? ' are ' : ' is ';
    // The other side: the house; a zone with a name; else the heating of the room itself.
    const zone = one && by ? nameOf(by, true) : null;
    const who = one && !by ? 'the house' : zone || 'the heating';
    const does = who === 'the heating' ? (heating ? ' is on' : ' is cooling') + (list.length === 1 ? ' there' : '') : ' is ' + mix;
    out.push({ head: set ? 'Set against each other' : 'Working against each other', rgb: LAMP_MEANINGS.conflict.mark,
      text: list.length === 1 && who === 'the heating'
        // The room's own heating is the one to change: the advice of the room's sheet (lampTwoNote).
        ? lampAirFirst(rooms) + be + (set ? 'set to ' + other : other + 'ing') + ' while its heating' + (heating ? ' is on' : ' cools') + '. Set the heating ' +
          (function (v) { return v === null ? (heating ? 'lower' : 'higher') + ' than the air conditioner' : (heating ? 'below ' : 'above ') + v; })(lampAgainstAir(list[0].unit)) + ', or turn one off.'
        : lampAirFirst(who) + does + ' while ' + rooms + be + (set ? 'set to ' + other : other + 'ing') + '. Set ' + (who === 'the heating' ? 'the heating there ' + (heating ? 'lower' : 'higher') + ' than the air conditioning'
          : (list.length > 1 ? 'them' : rooms) + (heating ? ' higher' : ' lower') + ' than ' + who) + ', or turn one off.' });
  });
  return out;
}

// The warning line of the panel, or '' (24 December 2026, design-docs/both_light_options.html, warning 6 with "Count
// from Two"). `kinds` is as in lampAirNotes. One room has its name; from two the line counts, and the chips show which.
// A unit that reports nothing is only "set to" cool, and its chip does not show it, so then the rooms have their names.
function lampAirWarning(records, kinds, nameOf) {
  const list = records.filter(function (r) { return kinds[r.id]; });
  if (!list.length) return '';
  const set = list.some(function (r) { return kinds[r.id] === 'set'; });
  const names = list.map(function (r) { return nameOf(r.id); }), n = names.length;
  const who = n === 1 ? names[0] : set ? names.slice(0, -1).join(', ') + ' and ' + names[n - 1] : n + ' rooms';
  return who + (n > 1 ? ' are ' : ' is ') + (set ? 'set to heat and cool' : 'heated and cooled') + ' at once';
}

// Watches the units of a house for a conflict of 10 minutes: one LampTwoWatch for each unit.
class LampAirWatch {
  constructor(changed) { this._changed = changed; this._of = {}; }

  // { id: 'against' or 'set' } for the units to warn about now.
  look(hass, records) {
    const self = this, out = {};
    records.forEach(function (r) {
      if (!r.against && !self._of[r.id]) return;
      const w = self._of[r.id] || (self._of[r.id] = new LampTwoWatch(self._changed));
      const kind = w.at(hass, r.against ? { kind: r.against, mix: r.mix, air: r.id, heat: r.heat } : null);
      if (kind) out[r.id] = kind;
    });
    return out;
  }

  stop() { const of = this._of; Object.keys(of).forEach(function (id) { of[id].stop(); }); this._of = {}; }
}
