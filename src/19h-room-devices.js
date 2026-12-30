// THE DEVICES OF A ROOM
// What heats and cools one room, as rows (19g-climate-rows.js) with the notes under them. The climate sheet of a room and
// lamplight-climate-controls use it, so a room has the same rows and the same words in the two places.
//
//   lampRoomSetup(config)      the devices that a room's configuration names. It does not need Home Assistant
//   new LampRoomDevices(setup, o)
//     o.hass()      Home Assistant now
//     o.delay, o.colours, o.words, o.flat   as in LampClimateRows
//     o.minutes     how long a window is open, or a zone rests, before a note says so
//     o.file()      the device file of the household came: read the room again
//     o.dial        true: a dial sets the target, so a row is there only when its name opens something
//     o.windows     true: the note of an open window stands under the rows too. Without it the owner asks windowNote()
//     o.space       the margin of a note, in CSS
//   el              the rows and the notes, for the card to put in its body
//   read(temperature, humidity)   reads the room, from the sensors that the card has found or null: `room`, `unit` and `fan`
//   paint(o)        draws the rows. o.bare: there is no temperature reading on the card, and the row of an air conditioner says so
//   windowNote()    "Window open while heating" as { head, text, rgb }, or null
//   connect(), disconnect()   when the card comes to the page and leaves it
//
// Each thing that a device has to say is in its own row. A note is for what two things do together: two devices that work
// against each other, and a window that is open while the room heats.

// { climate, names, zone, zoneNames, units, air, airOnly, heated, two, fan, windows, config }
function lampRoomSetup(config) {
  const s = { climate: lampIdList(config.climate), names: lampIdNames(config.climate), zone: lampIdList(config.zone), zoneNames: lampIdNames(config.zone),
    units: lampDuctUnits(config.zone), air: lampAcConfig(config.air, true)[0] || null, fan: lampFanEntry(config.fan), windows: lampIdList(config.windows), config: config };
  // `air:` alone: the unit is the room's own device, for the history and the readings too.
  s.airOnly = !!s.air && !s.climate.length && !s.zone.length;
  if (s.airOnly) s.climate = [s.air.entity];
  s.heated = s.climate.length > 0 || s.zone.length > 0;
  s.two = !!s.air && !s.airOnly;
  return s;
}

// Watches one room for valves that ask for heat while their zone rests (W3 of the A4 document). The start is in the history of
// the last hour. `changed` runs when the answer can be new.
class LampRestWatch {
  constructor(changed) { this._changed = changed; this._key = null; this._since = null; this._timer = null; }

  // True when it was so for `minutes`.
  look(hass, room, minutes) {
    const c = lampClimateW3Now(room), key = c ? [c.zone.id].concat(room.heating_ids).join() : null;
    if (key !== this._key) {
      this.stop();
      this._key = key;
      if (key) this._find(hass, room, minutes, key);
    }
    return !!key && this._since !== null && Date.now() - this._since >= minutes * 60000;
  }

  // With no answer in the history, the count starts now.
  _find(hass, room, minutes, key) {
    const self = this, now = Date.now();
    const found = function (since) {
      if (self._key !== key) return;
      self._since = since;
      self._timer = setTimeout(self._changed, Math.max(0, since + minutes * 60000 - Date.now()) + 50);
    };
    lampClimateFetchRows(hass, room.heating_ids.concat(room.lead.id), now - Math.max(60, 2 * minutes) * 60000, now).then(function (rows) {
      const w = lampClimateW3(room, rows);
      found(w ? Math.min(w.since, now) : now);
    }).catch(function () { found(now); });
  }

  stop() { clearTimeout(this._timer); this._timer = null; this._key = null; this._since = null; }
}

class LampRoomDevices {
  constructor(setup, o) {
    const self = this, again = function () { if (self._opt) self.paint(self._opt); };
    this._set = setup;
    this._o = o;
    this._opt = null;     // the options of the last paint
    this.room = null;
    this.unit = null;     // the room's one device, when it is an air conditioner
    this.fan = null;
    this.rows = new LampClimateRows({ hass: o.hass, delay: o.delay, colours: o.colours, words: o.words, flat: o.flat, changed: again });
    this._against = setup.two ? new LampTwoWatch(again) : null;
    this._rest = new LampRestWatch(again);
    this.el = document.createElement('div');
    this._notes = document.createElement('div');
    this.el.append(this.rows.el, this._notes);
  }

  connect() { this.rows.connect(); }

  // A target that waits is sent, and the settings close. The watches start again from the history at the next paint.
  disconnect() {
    this.rows.disconnect();
    this._rest.stop();
    if (this._against) this._against.stop();
  }

  read(temperature, humidity) {
    const s = this._set, hass = this._o.hass();
    this.fan = s.fan ? lampFanUnit(hass, s.fan) : null;
    const room = this.room = s.heated ? lampClimateRoom(hass, { temperature: temperature || 'device', humidity: humidity || 'device', climate: s.airOnly ? [] : s.climate, zone: s.zone,
      units: s.units, air: s.air, fan: s.config.fan }) : null;
    this.unit = room && room.air && !room.two ? room.air : null;
    // The household's device file, when this room has an air conditioner.
    if (!this._file && (s.air || (s.fan && lampDomain(s.fan.entity) === 'climate') || Object.keys(s.units).length || lampAcAny(hass, s.climate))) {
      this._file = true;
      lampAcLoad(hass, this._o.file);
    }
  }

  // The number of rows, for getCardSize.
  size() { const s = this._set; return (s.zone.length && !s.climate.length ? s.zone.length : s.climate.length ? 1 : 0) + (s.two ? 1 : 0) + (s.fan ? 1 : 0); }

  // The name of a zone: the household's, else the entity's own.
  zoneName(d) { return lampEntityName(this._o.hass(), d.id, this._set.zoneNames[d.id]); }

  paint(o) {
    this._opt = o;
    const list = this._records(o);
    this.rows.el.style.display = list.length ? '' : 'none';
    this.rows.show(list);
    this._paintNotes();
  }

  // ---- the records of the rows ----------------------------------------------------

  _records(o) {
    const s = this._set, room = this.room, hass = this._o.hass(), self = this, rows = [];
    if (room) {
      const unit = s.two ? room.air : this.unit, valves = s.two || !unit;
      // The valves ask for heat and no heat comes.
      const rests = this._rest.look(hass, room, this._o.minutes);
      // Why it rests in a cold room, or works in a warm one (lampClimateApart). A zone that rests is a reason already. Home
      // Assistant does not say if a device is a valve or a thermostat on the wall. A valve has a thermostat too, so the word is
      // right for both (the household's choice, 23 Dec 2026).
      const own = rests ? NaN : lampClimateApart(hass, room), reads = isNaN(own) ? '' : '\u00a0' + lampDisplayNum(hass, own, 1) + '°';
      if (room.source === 'zone' && valves) {
        room.zones.forEach(function (z) {
          if (z.unit) self.rows.vent(z.id).paint(z, false);
          rows.push(lampZoneRow(z, z.unit && room.zones.length < 2 ? 'Air conditioner' : self.zoneName(z), reads && z.id === room.lead.id ? ['thermostat' + reads] : []));
        });
      } else if (room.devices.length && valves) rows.push(this._valves(room, reads, rests));
      if (unit) {
        const ac = this.rows.air(unit.id), more = lampRowWords(unit.quiet).concat(!s.two && reads ? 'reads' + reads : [], o.bare ? 'no temperature reading' : []);
        ac.paint(unit);
        rows.push(lampTwoAirRow(unit, s.air && s.air.name || s.names[unit.id] || 'Air conditioner', { more: more, drop: lampAcSay(unit).mark === 'drying' ? this._dropRgb(room) : undefined,
          fan: ac.fanRow(), turn: function (on) { ac.turn(on); } }));
      }
      // An entity that Home Assistant does not have: the room has no record of it.
      if (!rows.length) rows.push({ id: 'heating', name: 'Heating', ok: false, mode: null, action: null, kind: 'none', target: NaN, say: lampRowSay(null) });
      // The dial has the target, so a row has no stepper, and it is there only when its name opens something.
      if (this._o.dial) rows.splice(0, rows.length, ...rows.filter(function (r) { return r.box || r.id === (unit && unit.id); }).map(function (r) { return Object.assign(r, r.fan ? {} : { kind: 'none' }); }));
    }
    if (this.fan) {
      const ac = this.rows.air(this.fan.id);
      ac.paint(this.fan);
      rows.push(lampFanRow(this.fan, s.fan.name || 'Fan', ac));
    }
    return rows;
  }

  // The colour of the drop in Dry: the humidity of the room, or undefined with no reading.
  _dropRgb(room) {
    const h = room.humidity.value, c = this._set.config;
    return isNaN(h) ? undefined : lampClimateHumidityRgb(h, lampOpt('climate', c, 'humidity_range'), c.humidity_colors || LAMP_CLIMATE_HUMIDITY_COLORS);
  }

  // The row of the room's own valves: one stepper sets them all, and so do the modes that its name opens. With more than one
  // valve, the list of them stands under the modes. `reads` is a reading that is not the room's, or ''.
  _valves(room, reads, rests) {
    const n = room.devices.length, d = room.devices[0], w = rests && room.lead;
    const name = n > 1 ? 'Radiators' : this._set.names[d.id] || (lampThermostatCools(d) ? 'Thermostat' : 'Radiator');
    const why = w ? this.zoneName(w) + (w.kind === 'single' ? ' is set to ' + lampClimateTargetText(w.target) + '°, so it isn’t heating' : ' isn’t heating') : null;
    const c = this.rows.heat('heating', n > 1);
    c.paint(room.devices);
    const alert = n > 1 ? this._paintValves(c.box.list, room) : [];
    return lampTwoHeatRow(this._o.hass(), room, name, { why: why, more: reads ? ['thermostat' + reads] : [], alert: alert, box: c.box.can, start: c.start });
  }

  // The list of the TRVs (11A, 29 December 2026): the name, a flame while heat arrives, and the valve's own reading. Each valve is
  // heating (it is open and its zone heats, or it has no zone), open (it is open and no heat arrives: "open · Upstairs
  // resting") or resting. After the name stands only what is not as usual. The target is there only when the valves have
  // different ones: the stepper over the list has it. Gives the words for the closed row.
  _paintValves(body, room) {
    const hass = this._o.hass(), names = this._set.names, self = this, low = lampDefault('batteries', 'thresholds').replace_soon;
    let weak = false, gone = 0;
    const list = room.devices.map(function (d) {
      const bat = lampClimateValveBattery(hass, d.id), vs = lampClimateValveState(d, room.lead), notes = [];
      if (!d.ok) { notes.push('not answering'); gone++; }
      else if (d.mode === 'off') notes.push('off');
      else if (room.target.kind === 'mixed' && d.kind === 'single') notes.push('set to ' + lampClimateTargetText(d.target) + '°');
      if (vs.state === 'open' && room.lead) notes.push('open · ' + self.zoneName(room.lead) + ' ' + (vs.source_state === 'off' ? 'off' : 'resting'));
      const weakOne = bat !== null && bat <= low;
      weak = weak || weakOne;
      return [lampEntityName(hass, d.id, names[d.id]), notes, weakOne, vs.state === 'heating', !d.ok || isNaN(d.current) ? '—' : lampDisplayNum(hass, d.current, 1) + '°'];
    });
    const key = JSON.stringify(list);
    if (body._key !== key) {   // a flame has an ID of its own each time, so the comparison is on the words
      body._key = key;
      body.innerHTML = '<div class="td-ls" role="list">' + list.map(function (v) {
        return '<div class="td-li" role="listitem"><span class="n"><b>' + lampEsc(v[0]) + '</b>' + v[1].map(function (t) { return ' <em>' + lampEsc(t) + '</em>'; }).join('') + (v[2] ? ' <em class="td-warn">battery low</em>' : '') + '</span>' +
          (v[3] ? '<span class="f">' + lampHeatMark('heating', 14, 'Heating') + '</span>' : '') + '<span class="r">' + v[4] + '</span></div>';
      }).join('') + '</div>';
    }
    return (gone && gone < list.length ? [{ text: gone === 1 ? 'one not answering' : gone + ' not answering' }] : []).concat(weak ? [{ text: 'battery low', warn: true }] : []);
  }

  // ---- the notes --------------------------------------------------------------------

  _paintNotes() {
    const kind = this._against && this.room ? this._against.look(this._o.hass(), this.room) : null;
    const list = [kind ? Object.assign(lampTwoNote(this.room, kind), { rgb: LAMP_MEANINGS.conflict.mark }) : null, this._o.windows ? this.windowNote() : null].filter(Boolean);
    const key = JSON.stringify(list), space = this._o.space;
    if (key === (this._noteKey || '[]')) return;
    this._noteKey = key;
    this._notes.innerHTML = list.map(function (n) { return lampLookHtml(n, space); }).join('');
  }

  windowNote() {
    const room = this.room, s = this._set, hass = this._o.hass();
    if (!room || !s.windows.length) return null;
    const now = Date.now(), n = lampClimateWindowNote(hass, s.windows, room, this._o.minutes, now);
    if (!n) return null;
    const min = Math.floor((now - n.since) / 60000), hr = Math.floor(min / 60);
    const long = min < 60 ? min + (min === 1 ? ' minute' : ' minutes') : hr + (hr === 1 ? ' hour' : ' hours');
    const all = room.devices.length, on = room.heating_ids.length;
    const who = room.source === 'zone' && room.lead ? this.zoneName(room.lead) + ' is heating' : this.unit ? 'the air conditioner is heating' : all < 2 ? 'the heating is on' : on === all ? (all === 2 ? 'both radiators are on' : 'all the radiators are on')
      : on === 1 ? 'one radiator is on' : on + ' radiators are on';
    return { head: 'Window open while heating', text: lampEntityName(hass, n.id) + ' has been open ' + long + ', and ' + who + '.', rgb: this._o.colours.heating };
  }
}
