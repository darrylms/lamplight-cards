// THE VENT OF A DUCTED ZONE
// Option B of design-docs/aircon/vent_options.png (22 December 2026): a row "Vent: Open | Closed" in a settings box.
// The room sheet has it in a box that is always open. In the house sheet, and in a room with two zones, a tap on the
// zone's name opens it. It has the functions of LampAcControls, so a sheet can keep the two in one list.
//
// Two rules of the household:
//   - no control while the unit is off: with AirTouch 4 a vent that opens also starts the unit
//   - the last open vent can close, and `last` says first that the air conditioner can stop (AirTouch does that)

class LampVentControl {
  // o: { box, send(call), changed() }
  constructor(o) {
    this._o = o;
    this.box = o.box;
    this._want = null;   // { v, timer } from a press until the zone reports it
    const self = this;
    this._row = document.createElement('div');
    this._row.className = 'sb-l sb-vent';
    this._row.innerHTML = '<span>Vent</span>';
    this._track = lampTrackMake([{ value: 'open', word: 'Open' }, { value: 'closed', word: 'Closed' }], 'Vent', function (v) { self._press(v); });
    this._row.appendChild(this._track);
    this._note = document.createElement('div');
    this._note.className = 'sb-n';
    this._note.textContent = 'This is the last open vent. The air conditioner can stop when it closes.';
    this.box.body.appendChild(this._row);
    this.box.body.appendChild(this._note);
  }

  _press(v) {
    const self = this, call = lampDuctVentCall(this._zone, v);
    if (!call || v === (this._want ? this._want.v : this._zone.vent)) return;
    if (this._want) clearTimeout(this._want.timer);
    const w = this._want = { v: v };
    w.timer = setTimeout(function () { if (self._want === w) { self._want = null; self._o.changed(); } }, LAMP_AC_WAIT_MS);
    this._o.send(call);
    this._o.changed();
  }

  // `last` is true when no other vent of the unit is open.
  paint(zone, last) {
    this._zone = zone;
    if (this._want && (this._want.v === zone.vent || !zone.vent)) { clearTimeout(this._want.timer); this._want = null; }
    this.box.show(!!zone.vent);
    const now = this._want ? this._want.v : zone.vent;
    lampTrackSet(this._track, now);
    this._note.style.display = last && now === 'open' ? '' : 'none';
    this.size();
  }

  // A press is sent at once, so nothing waits.
  flush() {}

  reset() { this.box.toggle(false); }

  size() {
    this.box.size();
    lampModeLayout(this._track, false);
  }
}
