// THE DEVICES OF A HOUSE
// The zones or rooms of a house and its air conditioners, as rows (19g-climate-rows.js) with their notes. 19h-room-devices.js does the
// same for one room. The #heating sheet uses it.
//
// WHAT IT KNOWS
// It gets the house, functions and words from the card that owns it. It reads no card configuration, and it does not know if a pop-up
// or a panel holds it.
//
//   new LampHouseDevices(o)
//     o.hass(), o.delay, o.colours   as in LampClimateRows
//     o.noun         'zones' or 'rooms'
//     o.name(id, zone)   the name of an entity. With `zone`, only of a zone in the card: else null
//     o.drop(h)      the colour of the drop in Dry, for a humidity
//     o.space        the margin of a note, in CSS
//     o.changed()    a control changed something, or a note can be new: read the house again
//   el               the rows, for the card to put in its body. lampClimateRowsCss() and lampLookCss() have the styles
//   notes            the element of the notes: the card gives it its place
//   settings(s)      a LampHouseSettings with a heading, "All rooms": it takes the place of the heading of the zones or rooms
//   take(house)      the house (lampHeatingHouse). It gives a text that changes with the rows
//   paint()          draws them. The notes are drawn by take(), because they change with the clock too
//   connect(), disconnect(), flush()   as the rows

class LampHouseDevices {
  constructor(o) {
    const self = this;
    this._o = o;
    this._lists = {};
    this._set = null;
    this._noteKey = '';
    this.notes = document.createElement('div');
    this._watch = new LampAirWatch(o.changed);
    this.rows = new LampClimateRows({ hass: o.hass, delay: o.delay, colours: o.colours, changed: o.changed, readings: true,
      host: function (z) { return self._list(z.list).rows; } });
    this.el = this.rows.el;
    this._list('zones').label.textContent = o.noun === 'rooms' ? 'Rooms' : 'Zones';
  }

  settings(s) {
    this._set = s;
    this._list('zones').label.after(s.head, s.el);
  }

  // ---- the page -----------------------------------------------------------------

  connect() { this.rows.connect(); }

  // A target that waits is sent. The watch starts again from the history at the next take().
  disconnect() {
    this.rows.disconnect();
    this._watch.stop();
  }

  flush() { this.rows.flush(); }

  // ---- the state ----------------------------------------------------------------

  take(house) {
    this._house = house;
    const key = this.rows.take(this._records(house));
    this._paintNotes(house);
    return key;
  }

  // The rows follow the config: the zones or the rooms, then the air conditioners of `air:`. Each list has its heading.
  paint() {
    const house = this._house, zones = this._list('zones'), quiet = zones.quiet;
    zones.el.style.display = house.zones.length ? '' : 'none';
    this._list('air').el.style.display = house.air.length ? '' : 'none';
    // The heading of the rows is the button, when there is something to set.
    zones.label.style.display = this._set && this._set.any ? 'none' : '';
    // The quiet line says how a zone works under a house thermostat (kind 1).
    quiet.style.display = house.thermostat ? '' : 'none';
    quiet.textContent = lampDuctHouse(house) ? 'Each zone follows the air conditioner.' : 'Each zone heats when the house thermostat calls.';
    this.rows.paint();
  }

  // One list of rows: { el, label, rows, quiet }.
  _list(name) {
    if (this._lists[name]) return this._lists[name];
    const l = this._lists[name] = { el: document.createElement('div'), label: document.createElement('div'), rows: document.createElement('div'), quiet: document.createElement('div') };
    l.label.className = 'td-lbl';
    l.label.textContent = 'Air conditioning';
    l.quiet.className = 'td-zq';
    l.el.append(l.label, l.rows);
    if (name === 'zones') l.el.appendChild(l.quiet);
    this.el.appendChild(l.el);
    return l;
  }

  // The records of the rows. A room that is an air conditioner, and each unit of `air:`, has the record of lampTwoAirRow: its
  // controls get the state first, because a fan speed that waits is theirs. Under its name stands what the light does not say:
  // a mode with no report, Dry and Fan only. In a clash each row of the outdoor unit says it.
  _records(house) {
    const self = this, o = this._o;
    const air = function (r, list) {
      const u = r.unit, ac = self.rows.air(r.id);
      ac.paint(u);
      const z = Object.assign(lampTwoAirRow(u, o.name(r.id), { drop: isNaN(u.humidity) ? undefined : o.drop(u.humidity), fan: ac.fanRow(), turn: function (on) { ac.turn(on); } }), { list: list, air: true });
      const st = lampZoneState(z), lit = st === 'heating' || st === 'cooling';
      if (!z.power && (z.mode === 'off' || (z.ok && lit && !lampAirClashes(house.clash, r.id)))) z.say = null;
      return z;
    };
    return house.zones.map(function (z) {
      const r = house.room_air.filter(function (x) { return x.id === z.id; })[0], own = { list: 'zones', name: o.name(z.id), say: null };
      if (r) return air(r, 'zones');
      if (!z.unit) return Object.assign({}, z, own);
      self.rows.vent(z.id).paint(z, lampDuctLast(house.zones, z.unit.id) === z.id);
      return Object.assign({}, z, own, { duct: true });
    }).concat(house.air.map(function (r) { return air(r, 'air'); }));
  }

  // The notes: a clash of one outdoor unit, and a unit that works against the heating for 10 minutes (V1).
  _paintNotes(house) {
    const units = house.air.concat(house.room_air), space = this._o.space;
    const notes = lampAirNotes(units, house.clash, this._watch.look(this._o.hass(), units), this._o.name);
    const key = JSON.stringify(notes);
    if (key === this._noteKey) return;
    this._noteKey = key;
    this.notes.innerHTML = notes.map(function (n) { return lampLookHtml(n, space); }).join('');
  }
}
