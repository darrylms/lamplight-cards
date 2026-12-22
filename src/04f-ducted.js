// DUCTED AIR CONDITIONING: A ZONE FOLLOWS ITS UNIT
// Phase 14 step C, step 5. design-docs/aircon_questions_options.html, question 4, option 4C "Follows Its Unit,
// in Colour" (21 December 2026).
//
// A ducted system has one climate entity for the unit, with the mode and the fan, and one for each zone, with a
// target and a vent. The mode of a zone is only a label: Advantage Air says heat_cool for an open vent, and
// AirTouch says fan_only. So a zone alone cannot say whether it heats or cools.
//
// `unit:` on a zone names its unit: zone: { entity: climate.living, unit: climate.ducted }. The zone's record then
// has the mode and the action of the unit, so each card draws it as any device: blue or ember where the unit
// reports what it does. With no report the cards say the mode ("Cool mode") and light nothing (d-209).
// Only the label "off" of the zone is its own: the vent is closed.
//
// The keys that a followed zone has more:
//   unit     the record of the unit (lampAcUnit)
//   closed   true while the unit is on and the vent is closed
//   use      what the target of the zone does in the mode of the unit: set, stop or none
//   lost     true when the unit does not answer: the zone then says only its target
// The dampers of some integrations are `cover` entities. The cards do not read them.

// { zone: unit } from a `zone:`, `zones:` or `rooms:` list.
function lampDuctUnits(v) {
  const out = {};
  (Array.isArray(v) ? v : [v]).forEach(function (x) {
    if (x && typeof x === 'object' && typeof x.entity === 'string' && x.unit) out[x.entity] = x.unit;
  });
  return out;
}

// An Error when a `unit:` is not right.
function lampDuctCheck(v) {
  const units = lampDuctUnits(v);
  Object.keys(units).forEach(function (id) {
    if (typeof units[id] !== 'string' || lampDomain(units[id]) !== 'climate') throw new Error('`unit` takes one climate entity: the air conditioner that ' + id + ' belongs to.');
    if (units[id] === id) throw new Error('`' + id + '` is its own `unit`. Name the air conditioner that it belongs to.');
  });
}

// The record of a zone that follows its unit. With no unit in Home Assistant, the zone as it is.
function lampDuctZone(hass, zone, id) {
  const u = zone && id ? lampAcUnit(hass, id) : null;
  if (!u) return zone;
  const out = Object.assign({}, zone, { unit: u, closed: false, lost: !u.ok, use: 'set' });
  if (!zone.ok) return out;
  if (!u.ok) return Object.assign(out, { action: null, heating: null });
  if (u.mode === 'off' || zone.mode === 'off') return Object.assign(out, { mode: 'off', action: 'off', heating: false, closed: u.mode !== 'off' });
  // The unit can dry to a humidity. The zone's own number is then not used.
  const use = u.use === 'humidity' ? 'none' : u.use;
  return Object.assign(out, { mode: u.mode, action: u.action, heating: u.heating, use: use }, use === 'none' ? { kind: 'none', target: NaN, low: NaN, high: NaN } : {});
}

// What a followed zone says: the shape of lampAcSay.
function lampDuctSay(z) {
  if (z.ok && z.lost) return { mark: null, word: 'The unit is not answering', limit: '' };
  if (z.closed) return { mark: null, word: 'Vent closed', limit: '' };
  return lampAcSay(z);
}

// The quiet line under it in the room sheet: "unit on Cool · fan auto · vent open".
function lampDuctSub(z) {
  const u = z.unit;
  if (!z.ok || !u.ok) return '';
  if (u.mode === 'off') return 'the unit is off';
  return ['unit on ' + (LAMP_AC_MODES[u.mode] || lampAcWord(u.mode))]
    .concat(z.use === 'stop' && z.kind === 'single' ? 'stops cooling at ' + lampClimateTargetText(z.target) + '°' : [])
    .concat(u.fan && u.fan.current !== null ? 'fan ' + lampAcWord(u.fan.current).toLowerCase() : [])
    .concat(z.closed ? [] : 'vent open').join(' · ');
}

// `icon` is a quiet icon in front of the words: it says the mode, not that the unit works.
// The line of the room's row when its zone follows a unit, or null when the general line is right.
function lampDuctRowLine(room) {
  const z = room.lead;
  if (z.lost || !z.ok) return null;
  if (z.closed) return { text: 'Vent closed', tone: 'quiet', icon: 'mdi:hvac-off' };
  if (z.mode === 'off') return null;
  const line = lampAcRowLine(z);
  if (line) return line;
  const s = lampAcSay(z), target = z.kind === 'none' ? '' : lampClimateValueText(room.target, s.mark === 'heating' ? 'heat' : s.mark === 'cooling' ? 'cool' : null);
  if (s.mark && room.zones.length < 2 && target) return { marks: [s.mark], value: target, word: s.word, tone: s.mark === 'heating' ? 'heat' : 'cool' };
  // No report: the mode of the unit, and no light.
  return z.action === null && target ? { text: s.word + ' · set to ' + target + '°', tone: 'quiet', icon: { cool: 'mdi:snowflake', heat: 'mdi:fire' }[z.mode] || null } : null;
}

// Do the zones of the house follow the house's own controller: a ducted home.
function lampDuctHouse(house) {
  const t = house && house.thermostat;
  return !!t && house.zones.some(function (z) { return z.unit && z.unit.id === t.id; });
}
