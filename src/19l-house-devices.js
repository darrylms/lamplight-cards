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
//     o.full         true: a line says how a zone works under a thermostat, and `group_by: device` names the devices
//     o.rooms        true: BY ROOM (below)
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

// BY ROOM (1 January 2027, design-docs/climate_headings/). The popup of a home with rooms and `air:` lists the rooms, each with its devices,
// because one room stood in two lists that had the same names, and its temperature stood there twice. A device has one line of text
// (lampRowShort). `group_by: device` gives the two lists, "Radiators" and "Air conditioners".

// THE HEADINGS of a popup (1 January 2027, design-docs/list_headings/, option D2a). The name of a room and the name of a list have one
// type: 15px at 400, with letters 0.03em wider than the names of the devices, in a white with a trace of warmth. A warmer white said
// "heating" in a house that cools. A heading stands over a full line, with twice as much space above it as under it. "All rooms" is
// a button for the list and not a room, so it is one step quieter. The zones or rooms have a heading only when air conditioners follow
// them: a list that is alone has 20px more space above it. On a panel a heading is a label in capitals, as the other labels there.

// The name of a zone, a room or an air conditioner: the configured name, else the entity's name with its area. `cfg` is { entries, air }
// (lampHeatingHouse). With `zone`, only for a zone in the config: else null.
function lampHouseName(hass, cfg, id, zone) {
  const c = (zone ? cfg.entries : cfg.entries.concat(cfg.air)).filter(function (x) { return x.entity === id; })[0];
  if (zone && !c) return null;
  return lampEntityName(hass, id, c && c.name, [{ type: 'area' }]) || lampEntityName(hass, id, c && c.name);
}

// The colour of the drop in Dry for a humidity, from a card's config.
function lampHouseDrop(config, h) {
  return lampClimateHumidityRgb(h, lampOpt('climate', config, 'humidity_range'), lampHumidityColours(config.humidity_colors));
}

// On a panel the heading stands nearer to its rows, and an open surface has the same space over it and under it.
function lampHouseDevicesCss() {
  const P = '.td-rows:not([data-flat])', L = ':is(.td-rm,.td-list:not([data-bare]))>.td-ln>';   // a popup, and the rows under a heading
  return '.td-zq{font-size:var(--lamplight-t-state);line-height:1.4;color:var(--lamplight-ink-quiet);padding:8px 2px 0}' +
    '[data-flat]>.td-list{--lamp-surface-foot:8px}[data-flat]>.td-list>.td-lbl{padding:18px calc(var(--lamp-row-end,2px) + 6px) 8px var(--lamp-row-start,2px)}' +
    // The headings of a popup.
    '.td-rn,' + P + '>.td-list>.td-lbl{padding:15px 2px 8px;font-size:var(--lamplight-t-name);font-weight:400;letter-spacing:.03em;text-transform:none;line-height:20px;color:' + LAMP_ROOM_NAME_INK + ';overflow-wrap:anywhere}' +
    P + ' .td-all{font-size:var(--lamplight-t-name);line-height:20px;color:var(--lamplight-ink-mid)}' + P + ' .td-all>.nm{letter-spacing:.03em}' +
    '.td-by>.td-all{margin-bottom:-6px}' + P + '>.td-list[data-bare]{padding-top:20px}' +
    // The line of a heading takes the place of the first row's own. It is 10%, as a divider on a panel: at 20% it was the brightest line of the list. When that row opens, the edge of its surface is the line, at the same height.
    L + ':first-child::before{content:"";position:absolute;left:2px;right:2px;top:0;height:1px;background:rgba(255,255,255,.1);transition:opacity ' + LAMP_BOX_MS + 'ms}' +
    L + '.sb-row:first-child::before{left:calc(var(--lamp-row-out,10px) + 2px);right:calc(var(--lamp-row-out,10px) + 2px)}' +
    L + '.sb-row[data-open]:first-child::before,.td-list>.sb-panel[data-open]+.td-ln>:first-child::before{opacity:0}' + L + '.sb-row[data-open]:first-child{margin-top:0}' +
    L + '.td-zr:first-child>[data-step-hair],' + L + '.sb:first-child>.td-zr>[data-step-hair]{opacity:0!important}' +
    // By room.
    '.td-rows .td-rm .sb>.td-zr,.td-rows .td-rm>div>.td-zr{min-height:50px;padding-top:3px;padding-bottom:3px}' +
    '.td-rows .td-rm .td-zr .nm{display:flex;flex-wrap:wrap;align-items:center;column-gap:10px}.td-rm .td-zst{margin:0}' +
    '@media (prefers-reduced-motion:reduce){' + L + ':first-child::before{transition:none}}';
}

const LAMP_ROOM_NAME_INK = 'rgb(230,226,219)';

class LampHouseDevices {
  constructor(o) {
    const self = this;
    this._o = o;
    this._lists = {};
    this._rooms = {};     // by room: { el, label, rows } of each room, by its key
    this._groups = [];    // and what is in it (lampHouseRooms)
    this._set = null;
    this._noteKey = '';
    this.notes = document.createElement('div');
    this._watch = new LampAirWatch(o.changed);
    this.rows = new LampClimateRows({ hass: o.hass, delay: o.delay, colours: o.colours, words: o.words, flat: o.flat, changed: o.changed,
      host: function (z) { return self._host(z.list); } });
    this.el = this.rows.el;
    if (o.rooms) {
      this.el.classList.add('td-by');
      this.el.appendChild(this._all = document.createElement('div'));
      return;
    }
    if (o.thermostat) this._list('house').label.style.display = 'none';
    this._list('zones').label.textContent = o.noun === 'rooms' ? 'Rooms' : 'Zones';
  }

  settings(s) {
    this._set = s;
    if (this._o.rooms) { this.el.prepend(s.head, s.el); return; }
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
    const list = this._records(house), key = this.rows.take(this._o.rooms ? this._byRoom(house, list) : list);
    this._paintNotes(house);
    return key + JSON.stringify(this._groups);
  }

  // The rows follow the config: the zones or the rooms, then the air conditioners of `air:`. A list that is alone has no heading.
  paint() {
    if (this._o.rooms) { this._paintRooms(); this.rows.paint(); return; }
    const house = this._house, zones = this._list('zones'), quiet = zones.quiet;
    zones.el.style.display = house.zones.length ? '' : 'none';
    this._list('air').el.style.display = house.air.length ? '' : 'none';
    // The heading of the rows is the button, when there is something to set.
    const button = !!this._set && this._set.any, title = !button && house.air.length > 0;
    // `group_by: device`: a heading names the devices. "Radiators" is true only when none of them cools.
    if (this._o.full && this._o.noun === 'rooms' && house.air.length) {
      zones.label.textContent = house.room_air.length || house.zones.some(lampThermostatCools) ? 'Rooms' : 'Radiators';
      this._list('air').label.textContent = 'Air conditioners';
    }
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
    if (this._o.rooms) return this._rooms[name].rows;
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
    if (!this._o.flat) l.rows.className = 'td-ln';
    l.el.append(l.label, l.rows);
    if (name === 'zones') l.el.appendChild(l.quiet);
    this.el.appendChild(l.el);
    return l;
  }

  // By room: the records in the order of the rooms, each with the name of its device. The heating is the "Radiator" of the room's own popup.
  // Two units in one room keep their own names.
  _byRoom(house, list) {
    const name = this._o.name, units = house.air.concat(house.room_air), groups = this._groups = lampHouseRooms(house.zones, house.air, name);
    const isUnit = function (id) { return units.some(function (r) { return r.id === id; }); };
    return groups.reduce(function (out, g) {
      const many = g.ids.filter(isUnit).length > 1;
      return out.concat(g.ids.map(function (id) {
        const r = list.filter(function (z) { return z.id === id; })[0];
        const short = isUnit(id) || r.unit ? 'Air conditioner' : lampThermostatCools(r) ? 'Thermostat' : 'Radiator', own = many && isUnit(id);
        return Object.assign(lampRowShort(r, own ? name(id) : short, own ? name(id) : g.name + ' ' + short.toLowerCase()), { list: g.key });
      }));
    }, []);
  }

  // By room: the place of each room, in the config's order.
  _paintRooms() {
    const self = this, rooms = this._rooms, groups = this._groups;
    Object.keys(rooms).forEach(function (k) {
      if (groups.some(function (g) { return g.key === k; })) return;
      rooms[k].el.remove();
      delete rooms[k];
    });
    groups.forEach(function (g, i) {
      const r = rooms[g.key] = rooms[g.key] || { el: document.createElement('div'), label: document.createElement('div'), rows: document.createElement('div') };
      if (!r.el.className) {
        r.el.className = 'td-rm';
        r.label.className = 'td-rn';
        r.rows.className = 'td-ln';
        r.label.setAttribute('role', 'heading');
        r.label.setAttribute('aria-level', '3');
        r.el.append(r.label, r.rows);
      }
      if (r.label.textContent !== g.name) r.label.textContent = g.name;
      if (self._all.children[i] !== r.el) self._all.insertBefore(r.el, self._all.children[i] || null);
    });
  }

  // The records of the rows. Under each name stands what the device does, then the reading of its room: "Heating · 20.6°". The controls
  // of a row get the state before its record is made, because a change that waits is theirs.
  _records(house) {
    const o = this._o, rows = this.rows;
    const now = function (d) { if (o.rooms) return []; const t = lampRoomNow(d); return d.ok && !isNaN(t) ? [lampDisplayNum(o.hass(), t, 1) + '°'] : []; };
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
