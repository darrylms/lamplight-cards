// THE DEVICES OF A HOUSE
// The zones or rooms of a house and its air conditioners, as rows (19g-climate-rows.js) with their notes. 19h-room-devices.js does the
// same for one room. The #heating sheet uses it, and lamplight-house-climate with `control`.
//
// WHAT IT KNOWS
// It gets the house, functions and words from the card that owns it. It reads no card configuration, and it does not know if a pop-up
// or a panel holds it.
//
//   new LampHouseDevices(o)
//     o.hass(), o.delay, o.colours, o.words, o.flat   as in LampClimateRows
//     o.noun         'zones' or 'rooms'
//     o.thermostat   true: the thermostat of the house is the first row, and its name opens the settings of the house. For a card with
//                    no dial
//     o.full         true: each list has its heading, and a line says how a zone works under a thermostat. Without it the zones or
//                    rooms have a heading only when air conditioners follow them
//     o.name(id, zone)   the name of an entity (lampHouseName). With `zone`, only of a zone in the card: else null
//     o.drop(h)      the colour of the drop in Dry, for a humidity (lampHouseDrop)
//     o.space        the margin of a note, in CSS
//     o.changed()    a control changed something, or a note can be new: read the house again
//   el               the rows, for the card to put in its body. lampClimateRowsCss() and lampLookCss() have the styles
//   notes            the element of the notes: the card gives it its place
//   settings(s)      a LampHouseSettings with a heading, "All rooms": it takes the place of the heading of the zones or rooms
//   take(house)      the house (lampHeatingHouse). It gives a text that changes with the rows
//   paint()          draws them. The notes are drawn by take(), because they change with the clock too
//   connect(), disconnect(), flush()   as the rows

// The name of a zone, a room or an air conditioner: the configured name, else the entity's name with its area. `cfg` is { entries, air }
// (lampHeatingHouse). With `zone`, only for a zone in the config: else null.
function lampHouseName(hass, cfg, id, zone) {
  const c = (zone ? cfg.entries : cfg.entries.concat(cfg.air)).filter(function (x) { return x.entity === id; })[0];
  if (zone && !c) return null;
  return lampEntityName(hass, id, c && c.name, [{ type: 'area' }]) || lampEntityName(hass, id, c && c.name);
}

// The colour of the drop in Dry for a humidity, from a card's config.
function lampHouseDrop(config, h) {
  return lampClimateHumidityRgb(h, lampOpt('climate', config, 'humidity_range'), config.humidity_colors || LAMP_CLIMATE_HUMIDITY_COLORS);
}

// On a panel the heading stands nearer to its rows, and an open surface has the same space over it and under it.
function lampHouseDevicesCss() {
  return '.td-zq{font-size:var(--lamplight-t-state);line-height:1.4;color:var(--lamplight-ink-quiet);padding:8px 2px 0}' +
    '[data-flat]>.td-list{--lamp-surface-foot:8px}[data-flat]>.td-list>.td-lbl{padding:18px calc(var(--lamp-row-end,2px) + 6px) 8px var(--lamp-row-start,2px)}';
}

class LampHouseDevices {
  constructor(o) {
    const self = this;
    this._o = o;
    this._lists = {};
    this._set = null;
    this._noteKey = '';
    this.notes = document.createElement('div');
    this._watch = new LampAirWatch(o.changed);
    this.rows = new LampClimateRows({ hass: o.hass, delay: o.delay, colours: o.colours, words: o.words, flat: o.flat, changed: o.changed,
      host: function (z) { return self._host(z.list); } });
    this.el = this.rows.el;
    if (o.thermostat) this._list('house').label.style.display = 'none';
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
    const button = !!this._set && this._set.any, title = !button && (!!this._o.full || house.air.length > 0);
    zones.label.style.display = title ? '' : 'none';
    zones.el.toggleAttribute('data-bare', !button && !title);
    // The quiet line says how a zone works under a house thermostat (kind 1).
    quiet.style.display = this._o.full && house.thermostat ? '' : 'none';
    quiet.textContent = lampDuctHouse(house) ? 'Each zone follows the air conditioner.' : 'Each zone heats when the house thermostat calls.';
    this.rows.paint();
  }

  // The element that holds the rows of a list. With no heading between them, the thermostat and the zones are one list, so that an open
  // surface divides them as it divides other rows (19c-settings-box.js, THE FOOT).
  _host(name) {
    const zones = this._list('zones');
    return (name === 'house' && this._house.zones.length && zones.el.hasAttribute('data-bare') ? zones : this._list(name)).rows;
  }

  // One list of rows: { el, label, rows, quiet }.
  _list(name) {
    if (this._lists[name]) return this._lists[name];
    const l = this._lists[name] = { el: document.createElement('div'), label: document.createElement('div'), rows: document.createElement('div'), quiet: document.createElement('div') };
    l.el.className = 'td-list';
    l.label.className = 'td-lbl';
    l.label.textContent = 'Air conditioning';
    l.quiet.className = 'td-zq';
    l.el.append(l.label, l.rows);
    if (name === 'zones') l.el.appendChild(l.quiet);
    this.el.appendChild(l.el);
    return l;
  }

  // The records of the rows. Under each name stands what the device does, then the reading of its room: "Heating · 20.6°". The controls
  // of a row get the state before its record is made, because a change that waits is theirs.
  _records(house) {
    const o = this._o, rows = this.rows;
    const now = function (d) { const t = lampRoomNow(d); return d.ok && !isNaN(t) ? [lampDisplayNum(o.hass(), t, 1) + '°'] : []; };
    const air = function (r, list) {
      const u = r.unit, c = rows.air(r.id);
      c.paint(u);
      return Object.assign(lampTwoAirRow(u, o.name(r.id), { drop: isNaN(u.humidity) ? undefined : o.drop(u.humidity), fan: c.fanRow(), now: now(u), more: lampRowWords(u.quiet),
        turn: function (on) { c.turn(on); } }), { list: list });
    };
    const first = o.thermostat ? [this._thermostat(house)] : [];
    return first.concat(house.zones.map(function (z) {
      const r = house.room_air.filter(function (x) { return x.id === z.id; })[0], name = o.name(z.id);
      if (r) return air(r, 'zones');
      if (z.unit) {
        rows.vent(z.id).paint(z, lampDuctLast(house.zones, z.unit.id) === z.id);
        return Object.assign(lampHouseDuctRow(z, name, now(z), !house.thermostat || z.unit.id !== house.thermostat.id), { list: 'zones' });
      }
      const c = rows.heat(z.id);
      c.paint([z]);
      return Object.assign(lampHouseRow(z, name, { more: now(z), box: c.box.can, start: c.start }), { list: 'zones' });
    }), house.air.map(function (r) { return air(r, 'air'); }));
  }

  // The row of the thermostat. It has no reading: the card says the temperature of the house. Under its name stands also what its closed
  // settings have to say, as beside a dial ("hot water 52°"). Its ID is not the entity's, because a zone can be the same entity.
  _thermostat(house) {
    const t = house.thermostat, id = 'thermostat', name = 'Thermostat', c = this.rows.house(id);
    c.take(house, null);
    c.paint();
    const more = lampRowWords(c.words), start = c.start;
    if (lampDuctHouse(house)) return Object.assign(lampTwoAirRow(lampAcUnit(this._o.hass(), t.id), name, { more: more, turn: start }), { id: id, list: 'house' });
    return Object.assign(lampHouseRow(t || { ok: false, mode: null, action: null, kind: 'none', target: NaN }, name, { more: more, box: c.box.can, start: start }), { id: id, list: 'house',
      calls: function (v) { return [lampClimateSetCall(t, v)]; }, range_calls: function (lo, hi) { return [lampClimateRangeCall(t, lo, hi)]; } });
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
