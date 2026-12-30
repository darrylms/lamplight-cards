// THE ROWS OF CLIMATE DEVICES
// A row for each device, zone or room: the name, what it does or its reading, and a stepper that sets it. The name opens
// what else there is: settings, or a list to read (option 4 "Every Name Opens", 29 December 2026). The climate sheets, the
// #heating sheet and lamplight-climate-controls all draw their rows here.
//
// WHAT IT KNOWS
// The rows get records, functions and colours from the card that owns them. They read no card configuration, and they do not
// know if a pop-up or a panel holds them.
//
//   new LampClimateRows(o)
//     o.hass()      Home Assistant now
//     o.delay       ms after the last press, before a new target is sent
//     o.colours     { heating, cooling } as "r,g,b"
//     o.words       optional: the same two colours for the words, on a ground that needs lighter ones
//     o.changed()   a control changed something: make the records again
//     o.readings    true: a row has its reading at the right, for the zones and rooms of a house. Without it a row has what the
//                   device does under its name, for the devices of a room
//     o.flat        true: the ground has a light of its own, as a panel has. The rows then add only the line under a figure that
//                   heats or cools, and the open settings are one even surface (18-stepper.js, ON A PANEL)
//     o.host(z)     optional: the element that holds the row of a record. Without it, `el`
//   el              the element of the rows, for the card to put in its body. lampClimateRowsCss() has the styles
//   air(id), vent(id), heat(id, list)
//                   the controls of a row, made once: an air conditioner or a fan (19d-air-controls.js), the vent of a ducted
//                   zone (19e-vent.js), and radiators (19f-heat-modes.js). Paint them before the records are given, because a
//                   change that waits is theirs
//   show(records)   draws the rows when something in them changed. For an owner that draws more than the rows: take(records)
//                   gives a text that changes with them, and paint() draws
//   connect(), disconnect()   when the card comes to the page and leaves it. A target that waits is sent then
//   close()         closes each open row
//
// THE RECORDS
// A device record (lampClimateDevice) with more keys: 04d-two-systems.js has the list. With `readings`, a record can also have
//   air, duct   true: the text wraps, and the row can open
//   closed      true: the vent of the zone is closed
//
// THE SPACE AT THE SIDES
// The owner can set it with CSS variables on a parent:
//   --lamp-row-start, --lamp-row-end   from the edge of a row to its name and to its last button. Default 2px
//   --lamp-row-out                     how far the open surface goes past the row. Default 10px (19c-settings-box.js)

function lampClimateRowsCss() {
  return '.td-rows{font-family:var(--primary-font-family, Roboto, Noto, sans-serif);color:#fff;line-height:1.25}' +
    '.td-lbl{font-size:var(--lamplight-t-label);font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--lamplight-ink-quiet);padding:22px 2px 10px;line-height:1}' +
    // A zone row (M2j): the name, the reading and a stepper, 58px tall. The name and the reading sit 1.7px
    // lower, on the figure's baseline (F2 Common Baseline).
    '.td-zr{position:relative;display:grid;grid-template-columns:1fr auto auto;align-items:center;height:58px;box-sizing:border-box;padding:0 var(--lamp-row-end,2px) 0 var(--lamp-row-start,2px)}' +
    '.td-zr .nm{position:relative;top:1.7px;font-size:var(--lamplight-t-body);color:var(--lamplight-ink-mid);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.td-zr .rd{position:relative;top:1.7px;margin-left:10px;font-size:var(--lamplight-t-body);font-variant-numeric:tabular-nums;color:var(--lamplight-ink-strong);white-space:nowrap}' +
    '.td-zr .rd b{font-weight:400;font-size:var(--lamplight-t-state);color:var(--lamplight-ink-quiet);margin-left:6px}' +
    '.td-zr .zs{display:flex;align-items:center;gap:4px;margin-left:10px;user-select:none;-webkit-user-select:none}' +
    '.td-zb{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;' +
      'font:300 20px/1 var(--primary-font-family, Roboto, sans-serif);-webkit-tap-highlight-color:transparent;touch-action:manipulation}' +
    lampStepRingCss('.td-zb') +
    '.td-zb[disabled]{opacity:.35;cursor:default}' +
    '.td-zv{min-width:48px;text-align:center;font-size:var(--lamplight-t-room);font-weight:300;line-height:1;color:var(--lamplight-ink-strong);font-variant-numeric:tabular-nums;white-space:nowrap}' +
    '.td-zv i{font-style:normal;font-size:var(--lamplight-t-state);opacity:.8;vertical-align:top;margin-left:1px}' +
    // The rows of devices: two lines of text, and text wraps.
    '.td-rows[data-words] .td-zr{height:auto;min-height:58px;padding:5px var(--lamp-row-end,2px) 5px var(--lamp-row-start,2px);grid-template-columns:minmax(0,1fr) auto auto}' +
    // An open row has room for two lines of words, so a press on a mode does not move the settings under the finger.
    '.td-rows .sb[data-open]>.td-zr{min-height:62px}' +
    // The divider of an open list is 6px higher than the row's end (19c-settings-box.js). So keep 8px free under the words: two
    // lines of words then have the same space over the divider as one line. The name stays where it is when the list opens.
    '.sb-info[data-open]>.td-zr .nm{align-self:stretch;display:flex;flex-direction:column;align-items:flex-start}' +
    '.sb-info[data-open]>.td-zr .nm::before,.sb-info[data-open]>.td-zr .nm::after{content:"";flex:1 1 0}.sb-info[data-open]>.td-zr .nm::after{min-height:8px}' +
    '.td-rows[data-words] .td-zr .nm{white-space:normal;overflow:visible;line-height:1.3}' +
    // An air conditioner in a house (U1): the name opens its settings. Text wraps, and the row grows.
    '.td-zr[data-air]{height:auto;min-height:58px;padding:5px var(--lamp-row-end,2px) 5px var(--lamp-row-start,2px);grid-template-columns:minmax(0,1fr) auto auto}' +
    '.td-zr[data-air] .nm{white-space:normal;overflow:visible;line-height:1.3}' +
    '.td-nb>span{white-space:nowrap}.td-nb .sb-sg{margin-left:7px;vertical-align:middle;position:relative;top:-1px}' +
    '.td-nb{display:inline-block;max-width:100%;margin:0;padding:0;border:0;background:none;font:inherit;line-height:1.3;color:inherit;text-align:left;cursor:pointer;overflow-wrap:anywhere;-webkit-tap-highlight-color:transparent}' +
    // One power button in the place of the plus, or a switch in the place of the stepper. The stepper keeps its place, out of
    // sight: the row's light is drawn from its figure.
    '.td-zr .zs{position:relative}.zs[data-only]>.td-zb:not(.td-zp),.zs[data-only]>.td-zv,.zs[data-only]>.lr{visibility:hidden}' +
    '.zs>.td-zp,.zs>.sb-p{position:absolute;right:0;top:50%;margin:-22px 0 0}.zs>.sb-p{right:6px}.td-zp svg{display:block}' +
    '.td-nb:focus-visible{outline:2px solid rgba(255,255,255,.4);outline-offset:3px;border-radius:4px}' +
    // The headings on a surface with settings.
    '.sb-b .td-lbl{padding:4px 0 8px}.sb-b .sb-t+.td-lbl{padding-top:18px}' +
    // A list of readings under a row (11A): the TRVs that one stepper sets. The figures end at the ring of the plus button.
    // Under a surface with settings, the edge of the surface divides the two, so the list has no line of its own.
    '.td-ls{padding:0 0 10px}.sb-info+.sb-s .td-ls{border-top:1px solid rgba(255,255,255,.09);padding-top:6px}' +
    '.td-li{display:flex;align-items:center;gap:12px;min-height:32px;box-sizing:border-box;padding:3px calc(var(--lamp-row-end,2px) + 6px) 3px var(--lamp-row-start,2px);font-size:var(--lamplight-t-body);line-height:18px;color:var(--lamplight-ink-mid)}' +
    '.td-li .n{flex:1;min-width:0;overflow-wrap:break-word}.td-li .f{flex:none;margin-right:-9px;line-height:18px}.td-li .r{flex:none;min-width:38px;text-align:right;font-variant-numeric:tabular-nums}' +
    '.td-li .n>b{font-weight:400;margin-right:8px}.td-li em{display:inline-block;margin-right:8px;font-style:normal;font-size:var(--lamplight-t-caption);color:var(--lamplight-ink-quiet)}' +
    '.td-warn,.td-li .td-warn{color:rgb(' + LAMP_MEANINGS.battery.alert + ')}' +
    // What the closed list says goes when it opens.
    '.sb-row[data-open]>.td-zr .td-shut{display:none}' +
    // The fan speed in the place of the target: a word, that may wrap.
    '.td-zv.td-zw{min-width:56px;max-width:92px;margin:0 -4px;font-size:var(--lamplight-t-body);font-weight:400;line-height:1.2;white-space:normal;overflow-wrap:break-word}' +
    '.td-zst{display:flex;align-items:flex-start;margin-top:1px;font-size:var(--lamplight-t-state);line-height:1.35;color:var(--lamplight-ink-quiet)}' +
    '.td-zst .w{white-space:normal}.td-zst .w>span{display:inline-block}.td-zst i{font-style:normal;color:var(--lamplight-ink-quiet)}' +
    // Two targets (step B): the two figures, and a zone row with the reading under the name, 64px tall.
    lampRangeCss() +
    // A long name takes a second line, hyphenated (text may wrap, d-225): the row grows.
    '.td-zr[data-range]{height:auto;min-height:64px;padding:5px var(--lamp-row-end,2px) 5px var(--lamp-row-start,2px);grid-template-columns:minmax(0,1fr) auto auto}' +
    '.td-zr[data-range] .nm{top:0;white-space:normal;overflow:visible;text-overflow:clip;line-height:1.3;hyphens:auto;-webkit-hyphens:auto;overflow-wrap:break-word}' +
    '.td-zr[data-range] .rd{display:none}' +
    '.td-zr[data-range] .zs{gap:2px;margin-left:8px}' +
    '.td-zrd{font-size:var(--lamplight-t-state);color:var(--lamplight-ink-soft);font-variant-numeric:tabular-nums}' +
    lampBoxStepCss() + lampBoxCss();
}

class LampClimateRows {
  constructor(o) {
    this._o = o;
    this.el = document.createElement('div');
    this.el.className = 'td-rows';
    if (!o.readings) this.el.dataset.words = '';
    if (o.flat) this.el.dataset.flat = '';
    this.controls = {};   // the controls of each row that opens, by the ID of its record
    this._list = [];      // the records
    this._rows = {};      // the parts of each row. A row is made once and kept, so that its light can fade in and out
    this._want = {};      // the new target of a row while it waits or is on its way: { v, sent, use }
    this._timer = {};     // the timer that sends it
    this._key = null;
  }

  // The parts of the row of a record: { row, nm, rd, zs, zv, btns, ... }.
  row(id) {
    if (this._rows[id]) return this._rows[id];
    const row = document.createElement('div'), self = this;
    row.className = 'td-zr';
    row.innerHTML = "<div class='nm'></div><div class='rd'></div><div class='zs'><button class='td-zb' data-n='-1' aria-label='Lower'>−</button>" +
      "<div class='td-zv'></div><button class='td-zb' data-n='1' aria-label='Raise'>+</button></div>";
    const r = this._rows[id] = { row: row, nm: row.querySelector('.nm'), rd: row.querySelector('.rd'), zv: row.querySelector('.td-zv'), zs: row.querySelector('.zs'),
      btns: row.querySelectorAll('.td-zb') };
    r.btns.forEach(function (b) { lampPress(b, function () { self._nudge(id, Number(b.dataset.n)); }); });
    return r;
  }

  // ---- what a name opens --------------------------------------------------------

  air(id) { return this._control(id, LampAcControls); }
  vent(id) { return this._control(id, LampVentControl); }
  // With `list` the row also opens something to read, in `box.list`.
  heat(id, list) { return this._control(id, LampHeatControls, list); }

  _control(id, Kind, list) {
    const self = this;
    if (this.controls[id]) return this.controls[id];
    const box = lampRowBoxMake(this.row(id).row, function (open) {
      if (!open) return;
      self.controls[id].size();
      Object.keys(self.controls).forEach(function (k) { if (k !== id) self.controls[k].reset(); });   // one is open at a time
    }, list, this._o.flat);
    return this.controls[id] = new Kind({ box: box, delay: this._o.delay, send: function (c) { self._send([c]); }, changed: this._o.changed });
  }

  close() { const c = this.controls; Object.keys(c).forEach(function (id) { c[id].reset(); }); }
  size() { const c = this.controls; Object.keys(c).forEach(function (id) { c[id].size(); }); }

  // ---- the page -----------------------------------------------------------------

  // The rows are drawn while their card is hidden, with no width: draw what needs one again when it is there.
  connect() {
    if (this._ro || typeof ResizeObserver !== 'function') return;
    const self = this;
    this._ro = new ResizeObserver(function () {
      // No width: the pop-up closed, or the card is hidden. It keeps its rows, so they are closed here.
      if (!self.el.clientWidth) { self.close(); return; }
      requestAnimationFrame(function () { self.size(); self.lights(); });
    });
    this._ro.observe(this.el);
  }

  disconnect() {
    if (this._ro) { this._ro.disconnect(); this._ro = null; }
    this.close();
    this.flush();
  }

  // Send each target that waits.
  flush() {
    const self = this, rows = this._rows, c = this.controls;
    Object.keys(this._timer).forEach(function (id) { if (self._timer[id]) { clearTimeout(self._timer[id]); self._timer[id] = null; self._sendWant(id); } });
    Object.keys(rows).forEach(function (id) { if (rows[id].rc) rows[id].rc.flush(); });
    Object.keys(c).forEach(function (id) { c[id].flush(); });
  }

  // ---- the records --------------------------------------------------------------

  show(list) {
    const key = this.take(list);
    if (key === this._key) return;
    this._key = key;
    this.paint();
  }

  take(list) {
    const self = this, want = this._want, controls = this.controls;
    this._list = list;
    list.forEach(function (z) {
      const w = want[z.id];
      if (!w) return;
      // The device has the new target: the wait is over.
      if (w.sent && z.target === w.v && !z.mixed) delete want[z.id];
      // A target of one kind does not wait for a mode that uses another kind.
      else if (w.use !== z.use) { clearTimeout(self._timer[z.id]); self._timer[z.id] = null; delete want[z.id]; }
    });
    return JSON.stringify(list.map(function (z) {
      const c = controls[z.id];
      return [z.id, z.ok, z.mode, z.action, lampRoomNow(z), z.target, z.low, z.high, z.min, z.max, z.kind, z.name, z.say, z.fan, z.pct, z.closed, z.vent,
        z.power, z.toggle, z.mixed, !!c && [c.box.can, c.box.info]];
    }));
  }

  paint() {
    const self = this, o = this._o, hass = o.hass(), at = new Map(), list = this._list, words = !o.readings;
    const fmt = function (v) { return lampDisplayNum(hass, v, 1); };
    list.forEach(function (z) {
      const r = self.row(z.id), host = o.host ? o.host(z) : self.el, i = at.get(host) || 0, c = self.controls[z.id], el = c ? c.box.el : r.row;
      at.set(host, i + 1);
      if (host.children[i] !== el) host.insertBefore(el, host.children[i] || null);
      const range = z.ok && z.mode !== 'off' && z.kind === 'range';
      const live = z.ok && z.mode !== 'off' && (z.kind === 'single' || range || !!z.fan), st = lampZoneState(z);
      const tint = st === 'heating' ? 'heat' : st === 'cooling' ? 'cool' : null, sc = lampStepColours(tint);
      const now = lampRoomNow(z), reading = isNaN(now) ? '—' : fmt(now) + '°';
      r.row.toggleAttribute('data-air', !!z.air || !!z.duct);
      r.row.toggleAttribute('data-range', range);
      self._name(r, z, words ? '' : reading, range);
      r.nm.style.color = tint ? 'var(--lamplight-ink-strong)' : '';
      const p = self._want[z.id];
      r.zv.style.display = range ? 'none' : '';
      r.fig = r.zv;
      r.foot = undefined;
      r.white = null;
      r.chg = null;
      if (range) {
        // Two targets (step B): the two figures between − and +.
        if (!r.rc) self._rangeRow(r, z.id);
        r.rc.sync(z);
        const sh = r.rc.shown(z), work = lampRangeWork(st), f = { lo: sh[0], hi: sh[1], sel: r.rc.end(work), work: work, edit: r.rc.edits(), fmt: fmt, name: z.name };
        lampRangePaint(r.lr, f);
        r.fig = r.lr._lr[work || 'lo'].v;
        r.foot = LAMP_RANGE_FOOT;
        r.white = lampRangeWhite(r.lr, f);
        r.chg = lampRangeChange(r.lr, f);
      } else {
        const closed = !!z.closed && !words;
        r.zv.classList.toggle('td-zw', !!z.fan || closed);
        if (closed) r.zv.textContent = 'Closed';
        else if (z.fan) r.zv.textContent = z.fan.word;
        else r.zv.innerHTML = live ? (z.pct ? Math.round(p ? p.v : z.target) + '<i>%</i>' : fmt(p ? p.v : z.target) + '<i>°</i>') : z.mode === 'off' && !words ? 'Off' : '—';
        r.zv.style.color = sc ? lampStepTone(sc.p, 0.18) : '';
      }
      if (r.lr) r.lr.style.display = range ? '' : 'none';
      r.btns.forEach(function (b) { b.disabled = z.fan ? !(b.dataset.n === '1' ? z.fan.up : z.fan.down) : !live; });
      self._one(r, z);
      // A device with nothing to set has no stepper (d-202). It keeps its place: the row's line is drawn from it.
      const none = !live && !z.power && !z.toggle && (words || (!!z.air && z.ok && z.mode !== 'off'));
      r.zs.style.visibility = none ? 'hidden' : '';
      r.tint = words && none ? null : tint;   // the light is the stepper's
    });
    Object.keys(this._rows).forEach(function (id) {
      if (list.some(function (z) { return z.id === id; })) return;
      if (self.controls[id]) { self.controls[id].box.el.remove(); delete self.controls[id]; }
      self._rows[id].row.remove();
      delete self._rows[id];
    });
    this.lights();
  }

  // The name, and under it the reading of a row with two targets and what the device does. A mark gets a new ID each time it is
  // drawn, so the name is written only when its words change.
  _name(r, z, reading, range) {
    const box = this.controls[z.id] ? this.controls[z.id].box : null, under = range && reading;
    r.rd.style.display = reading ? '' : 'none';
    r.rd.textContent = reading;
    const key = JSON.stringify([z.name, z.say, under, box && box.can, box && box.info]);
    if (r.key === key) return;
    r.key = key;
    r.nm.innerHTML = (box && box.can ? this._nameButton(z.name, box) : under ? "<span lang='en'>" + lampEsc(z.name) + '</span>' : lampEsc(z.name)) +
      (under ? "<div class='td-zrd'>" + reading + '</div>' : '') + (z.say ? this._sayHtml(z.say) : '');
    r.btns.forEach(function (b) { b.setAttribute('aria-label', (b.dataset.n < 0 ? 'Lower ' : 'Raise ') + z.name); });
  }

  // The name as the button that opens the row.
  _nameButton(name, box) {
    const at = name.lastIndexOf(' ') + 1;   // the sign stays with the last word
    return '<button type="button" class="td-nb" aria-expanded="' + box.el.hasAttribute('data-open') + '">' + lampEsc(name.slice(0, at)) + '<span>' + lampEsc(name.slice(at)) + lampSign(!box.info) + '</span></button>';
  }

  // The words under a name, from { mark, word, ink, rgb, more, alert } (lampRowSay). Each stays whole when it goes to the next
  // line, and its point stays at the end of the line before.
  _sayHtml(say) {
    const ink = (this._o.words || this._o.colours)[say.ink || say.mark], parts = [{ text: say.word, css: ink ? 'color:rgb(' + ink + ')' : '' }]
      .concat((say.more || []).map(function (t) { return { text: t }; }))
      .concat((say.alert || []).map(function (a) { return { text: a.text, cls: 'td-shut' + (a.warn ? ' td-warn' : '') }; }));
    return '<div class="td-zst">' + (say.mark ? '<span style="flex:none;white-space:nowrap;margin-right:5px">' + lampHeatMark(say.mark, 14, '', say.rgb) + '</span>' : '') +
      '<span class="w">' + parts.map(function (p, i) {
        const next = parts[i + 1];
        return '<span' + (p.cls ? ' class="' + p.cls + '"' : '') + (p.css ? ' style="' + p.css + '"' : '') + '>' + lampEsc(p.text) + (next ? '<i' + (next.cls ? ' class="td-shut"' : '') + '> ·</i>' : '') + '</span>';
      }).join(' ') + '</span></div>';
  }

  // The one button that a row can have in the place of its stepper: the power button of a unit that is off, or the switch of a
  // device with nothing else to change.
  _one(r, z) {
    const self = this, id = z.id, kind = z.power ? 'power' : z.toggle ? 'toggle' : '';
    if ((r.only || '') !== kind) {
      r.only = kind;
      if (r.one) r.one.remove();
      r.one = null;
      r.zs.toggleAttribute('data-only', !!kind);
      if (kind === 'power') {
        r.one = document.createElement('button');
        r.one.type = 'button';
        r.one.className = 'td-zb td-zp';
        r.one.innerHTML = lampPowerGlyph();
        r.one.addEventListener('click', function () { const d = self._record(id); if (d && d.power) d.power.press(); });
      } else if (kind) r.one = lampPowerMake('', function (on) { const d = self._record(id); if (d && d.toggle) d.toggle.press(on); });
      if (r.one) r.zs.appendChild(r.one);
    }
    if (!r.one) return;
    r.one.setAttribute('aria-label', (z.power || z.toggle).label);
    if (z.toggle) r.one.setAttribute('aria-checked', String(!!z.toggle.on));
  }

  // The two figures of a row in a range mode, made once (step B).
  _rangeRow(r, id) {
    const self = this, c = this._o.colours;
    r.lr = document.createElement('div');
    r.zv.after(r.lr);
    lampRangeBuild(r.lr, false, ['Heat', 'Cool'], { lo: c.heating, hi: c.cooling }, function (end) { r.rc.pick(end); });
    r.rc = new LampRangeCtl({ delay: this._o.delay, dev: function () { return self._record(id); }, paint: function () { self.paint(); },
      send: function (lo, hi) { const z = self._record(id); self._send(z && z.range_calls ? z.range_calls(lo, hi) : [lampClimateRangeCall(z, lo, hi)]); } });
  }

  // The light of every row: drawn again when the size changes.
  lights() {
    const self = this, rows = this._rows, flat = this._o.flat;
    Object.keys(rows).forEach(function (id) {
      const r = rows[id];
      lampStepRow(r.row, r.fig || r.zv, r.tint || null, r.foot, flat);
      lampStepSel(r.row, r.white || null, LAMP_RANGE_FOOT);
      if (self.controls[id]) self.controls[id].box.light(r.tint || null);
      lampStepChange(r.row, r.chg && r.chg.fig, r.chg && r.chg.tint, LAMP_RANGE_FOOT);
    });
  }

  // ---- a new target ---------------------------------------------------------------

  _record(id) { return this._list.filter(function (z) { return z.id === id; })[0] || null; }

  _send(list) {
    const h = this._o.hass();
    list.forEach(function (c) { if (c) h.callService(c.domain, c.service, c.data); });
  }

  _nudge(id, n) {
    const z = this._record(id), r = this._rows[id];
    if (z && z.fan) { z.fan.nudge(n); return; }
    if (!z || !z.ok || z.mode === 'off') return;
    if (z.kind === 'range' && r && r.rc) { r.rc.nudge(z, lampRangeWork(lampZoneState(z)), n); return; }
    if (z.kind !== 'single') return;
    // Show the new target at once, and send it when the presses stop.
    const w = this._want[id], v = lampClimateSnap(z, (w ? w.v : z.target) + n * z.step), self = this;
    if (w && !w.sent && w.v === v) return;
    this._want[id] = { v: v, sent: false, use: z.use };
    clearTimeout(this._timer[id]);
    this._timer[id] = setTimeout(function () { self._timer[id] = null; self._sendWant(id); }, this._o.delay);
    this.paint();
  }

  _sendWant(id) {
    const w = this._want[id], z = this._record(id), self = this;
    if (!w || w.sent || !z) return;
    w.sent = true;
    // Valves with different targets get the value even when it is their mean.
    if (w.v === z.target && !z.mixed) { delete this._want[id]; this.paint(); return; }
    this._send(z.calls ? z.calls(w.v) : [lampClimateSetCall(z, w.v)]);
    // If the device does not report the new target in 5 s, the stepper goes back to what it reports.
    setTimeout(function () { if (self._want[id] === w) { delete self._want[id]; self.paint(); } }, 5000);
  }
}
