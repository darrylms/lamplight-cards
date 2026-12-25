// THE CONTROLS OF ONE AIR CONDITIONER
// Phase 14 step C, design-docs/aircon_sheet_options.html, A5 "Short List". The room sheet uses them, and the
// parts are in 19c-settings-box.js. A control is there only when the unit has it now (lampAcUnit).
//
//   power      on or off. No question first. A unit that Home Assistant cannot turn on has no switch while it is
//              off: the household picks a mode, and that starts it
//   box        the mode as a track, the fan speed, then Swing and Preset, which open in place, one at a time.
//              The fan speeds are words in their row when they fit beside its name on one line, else a stepper (H2,
//              25 December 2026). The row has the same height in both
//   off_modes  the modes in view while the unit is off. To start it is then the one thing to do
//   speeds     only with `speeds`, for a fan: the speeds as one line of words, out of the box. `speeds_fit` is false when
//              they do not fit on one line, or are a percentage: the section then shows its stepper in their place
//              (layout D of design-docs/fan_sheet_options.html, 25 December 2026)
// A FAN (`is_fan`, 04g-fan.js) uses them too. It has no modes, and it can have a Direction.
// In a room with two systems (`shared`) the heading is for both, so a power switch there does not say which one it
// means. Off is then the last word of the mode track, and the box stays while the unit is off, with the modes alone.
//
// A press shows at once and is sent. The fan speed waits `delay` ms for more presses. When the unit does not
// report the new value in 5 seconds, the control goes back to what the unit reports.

const LAMP_AC_WAIT_MS = 5000;

class LampAcControls {
  // o: { title, box, delay, shared, fan_row, speeds, send(call), changed() }. `box` is a box that is there already (lampRowBoxMake).
  // `fan_row` keeps the fan speed in the box in Fan only: the sheet of an air conditioner and of a ducted unit. Until
  // 25 December 2026 the sheet had it above the box, and the box moved down 50px at a press on Fan. Without `fan_row` the
  // unit's own row has it (a room with two systems).
  // `changed` runs when a control has a new value to show.
  constructor(o) {
    this._o = o;
    this._wants = {};
    this._row = null;   // the row that is open: 'swing' or 'preset'
    const self = this;
    this.power = lampPowerMake('Power', function (on) { self.turn(on); });
    this.box = o.box || lampBoxMake(o.title, function () { self.size(); });
    this.off_modes = document.createElement('div');
    this.off_modes.style.marginTop = '4px';
    this.speeds = document.createElement('div');
    this.speeds.style.marginTop = '4px';
    this.speeds_fit = false;
    this._tracks = [];
  }

  // ---- what to show, and what to send

  _reported(k) {
    const u = this._unit;
    if (k === 'power') return u.mode !== 'off';
    if (k === 'mode') return u.mode;
    if (k === 'fan') return u.fan ? u.fan.current : null;
    if (k === 'swing') return u.swing ? u.swing.current : null;
    if (k === 'direction') return u.direction ? u.direction.current : null;
    return u.presets_now ? u.presets_now.current : null;
  }

  _shown(k) { return this._wants[k] ? this._wants[k].v : this._reported(k); }

  // Show `v` now, and send the calls now or after `delay` ms.
  _want(k, v, calls, delay) {
    const self = this, old = this._wants[k], list = calls.filter(Boolean);
    if (!list.length) return;
    if (old) clearTimeout(old.timer);
    const w = this._wants[k] = { v: v, calls: list };
    if (delay) w.timer = setTimeout(function () { self._send(k); }, delay); else this._send(k);
    this._o.changed();
  }

  _send(k) {
    const self = this, w = this._wants[k];
    if (!w || w.sent) return;
    w.sent = true;
    // Back to the value that the unit has: there is nothing to send.
    if (w.v === this._reported(k)) { delete this._wants[k]; return; }
    w.calls.forEach(function (c) { self._o.send(c); });
    w.timer = setTimeout(function () { if (self._wants[k] === w) { delete self._wants[k]; self._o.changed(); } }, LAMP_AC_WAIT_MS);
  }

  // Send what waits: the sheet closes.
  flush() {
    const self = this;
    Object.keys(this._wants).forEach(function (k) { if (!self._wants[k].sent) { clearTimeout(self._wants[k].timer); self._send(k); } });
  }

  // Is it on, with a press that waits; and turn it on or off.
  on() { return this._unit.ok && !!this._shown('power'); }
  turn(on) { this._want('power', on, [lampAcPowerCall(this._unit, on)]); }

  // The fan speed n steps along the unit's list. A percentage can stand between two steps.
  fanStep(n) {
    const u = this._unit, f = u && u.fan;
    if (!f) return;
    const now = this._shown('fan'), at = f.list.indexOf(now);
    const to = at < 0 && f.percent && now !== null ? (n > 0 ? f.list.filter(function (v) { return v > now; })[0] : f.list.filter(function (v) { return v < now; }).pop()) : f.list[at < 0 ? 0 : at + n];
    if (to !== undefined) this._want('fan', to, [lampAcFanCall(u, to)], this._o.delay);
  }

  // { word, down, up }: the speed to show, and whether there is one below and above it.
  fanNow() {
    const u = this._unit, f = u.fan, now = this._shown('fan'), at = f.list.indexOf(now), p = u.presets_now;
    if (f.percent && now !== null) return { word: lampAcFanWord(f, now), down: now > f.list[0], up: now < f.list[f.list.length - 1] };
    // A fan that a preset drives can report no speed: the preset is then the word.
    return { word: now === null && u.entity_fan && p && p.current ? lampAcWord(p.current) : lampAcFanWord(f, now), down: at !== 0, up: at < f.list.length - 1 };
  }

  // ---- the parts

  _mode(v) { this._want('mode', v, [lampClimateModeCall(this._unit, v) || (v === 'off' ? lampAcPowerCall(this._unit, false) : null)]); }

  _track(options, label, key, pick) {
    const t = lampTrackMake(options, label, pick);
    t._key = key;
    this._tracks.push(t);
    return t;
  }

  // The fan speeds as words. A press sends the speed.
  _speedTrack(u) {
    const self = this;
    return this._track(u.fan.list.map(function (v) { return { value: v, word: lampAcFanWord(u.fan, v) }; }), 'Fan speed', 'fan',
      function (v) { self._want('fan', v, [lampAcFanCall(self._unit, v)]); });
  }

  _choice(key, label, options, pick) {
    const self = this, r = document.createElement('div');
    r.className = 'sb-r';
    r.innerHTML = '<button type="button" class="sb-l" aria-expanded="false"><span>' + label + '</span><span class="v"></span>' + lampBoxChevron(14) + '</button><div class="sb-s"><div><div class="sb-o"></div></div></div>';
    r.querySelector('.sb-o').appendChild(this._track(options, label, key, pick));
    r.querySelector('button').addEventListener('click', function () { self._row = self._row === key ? null : key; self._rows(); self.size(); });
    r._key = key;
    return r;
  }

  _rows() {
    const self = this;
    this.box.body.querySelectorAll('.sb-r').forEach(function (r) {
      if (!r._key) return;
      r.toggleAttribute('data-open', r._key === self._row);
      r.querySelector('button').setAttribute('aria-expanded', String(r._key === self._row));
    });
  }

  // Make the controls that the unit has now. They are made again only when that changes.
  _build(u, modes) {
    const self = this, body = this.box.body;
    this._tracks = [];
    body.textContent = '';
    this.off_modes.textContent = '';
    this.speeds.textContent = '';
    this._speeds = null;
    if (this._o.speeds && u.ok && u.mode === 'fan_only' && u.fan && u.fan.list.length > 1 && !u.fan.percent) {
      this._speeds = this._speedTrack(u);
      this.speeds.appendChild(this._speeds);
    }
    const pickMode = function (v) { self._mode(v); };
    if (modes.length) this.off_modes.appendChild(this._track(modes, 'Mode', 'start', pickMode));
    const first = document.createElement('div');
    first.className = 'sb-first';
    if (modes.length > 1) first.appendChild(this._track(modes, 'Mode', 'mode', pickMode));
    body.appendChild(first);
    this._fan = this._words = null;
    const rows = u.mode !== 'off';
    if (rows && u.fan && u.fan.list.length > 1 && (u.mode !== 'fan_only' || this._o.fan_row)) {
      const r = document.createElement('div');
      r.className = 'sb-r';
      r.innerHTML = '<div class="sb-l"><span>Fan speed</span><div class="cd-step"><button type="button" class="cd-btn" aria-label="Slower">−</button><div class="sb-w" aria-live="polite"></div>' +
        '<button type="button" class="cd-btn" aria-label="Faster">+</button></div></div>';
      const b = r.querySelectorAll('.cd-btn');
      b[0].addEventListener('click', function () { self.fanStep(-1); });
      b[1].addEventListener('click', function () { self.fanStep(1); });
      this._fan = { word: r.querySelector('.sb-w'), down: b[0], up: b[1] };
      if (!u.fan.percent) {
        const el = document.createElement('div'), track = this._speedTrack(u);
        el.className = 'sb-fw';
        el.appendChild(track);
        r.firstChild.appendChild(el);
        this._words = { el: el, track: track, step: r.querySelector('.cd-step') };
      }
      body.appendChild(r);
    }
    if (rows && u.swing && u.swing.choices.length > 1) body.appendChild(this._choice('swing', 'Swing', u.swing.choices, function (v) { self._want('swing', v, lampAcSwingCalls(self._unit, v)); }));
    if (rows && u.direction) body.appendChild(this._choice('direction', 'Direction', u.direction.choices, function (v) { self._want('direction', v, [lampFanCall(self._unit, 'set_direction', { direction: v })]); }));
    if (rows && u.presets_now && u.presets_now.options.length > (u.entity_fan ? 0 : 1)) {
      body.appendChild(this._choice('preset', 'Preset', u.presets_now.options.map(function (p) { return { value: p, word: lampAcWord(p) }; }),
        function (v) { self._want('preset', v, [lampAcPresetCall(self._unit, v)]); }));
    }
    // A unit with nothing to set has no box.
    this.has_box = body.children.length > 1 || first.children.length > 0;
    this._rows();
    this.size();
  }

  // Show the unit as it is now.
  paint(unit) {
    const self = this;
    this._unit = unit;
    Object.keys(this._wants).forEach(function (k) {
      const w = self._wants[k];
      if (w.sent && w.v === self._reported(k)) { clearTimeout(w.timer); delete self._wants[k]; }
    });
    const on = unit.ok && unit.mode !== 'off', shared = !!this._o.shared;
    this._painting = true;
    const modes = unit.is_fan ? [] : lampAcModes(unit).concat(shared ? [{ value: 'off', word: 'Off' }] : []);
    const key = JSON.stringify([modes, unit.fan && unit.fan.list, unit.swing && unit.swing.choices, !!unit.direction, unit.presets_now && unit.presets_now.options, unit.mode === 'fan_only', unit.mode === 'off']);
    if (key !== this._key) { this._key = key; this._build(unit, modes); }
    this.power.setAttribute('aria-checked', String(!!this._shown('power')));
    this.power.style.display = unit.ok && lampAcPowerCall(unit, !on) ? '' : 'none';
    this.box.show((on || (shared && unit.ok)) && this.has_box);
    this.off_modes.style.display = unit.ok && !on ? '' : 'none';
    // In Fan only the speed is the one thing that the unit does, so the closed box always says it.
    const speed = this._o.fan_row && unit.mode === 'fan_only' && unit.fan ? 'Fan ' + this.fanNow().word.toLowerCase() : '';
    this.box.say(!on ? '' : [speed, unit.quiet].filter(Boolean).join(' · '));
    this._tracks.forEach(function (t) {
      // While the unit is off no mode is lit. A mode that was pressed is lit until the unit reports it.
      lampTrackSet(t, t._key === 'start' ? (self._wants.mode ? self._wants.mode.v : null) : self._shown(t._key));
    });
    if (this._fan) {
      const f = this.fanNow();
      this._fan.word.textContent = f.word;
      this._fan.down.disabled = !f.down;
      this._fan.up.disabled = !f.up;
    }
    this.box.body.querySelectorAll('.sb-r').forEach(function (r) {
      if (!r._key) return;
      const v = self._shown(r._key), from = r._key === 'preset' ? null : unit[r._key], o = from ? from.choices.filter(function (c) { return c.value === v; })[0] : null;
      r.querySelector('.v').textContent = from ? (o ? o.word : from.word) : v === null ? '—' : lampAcWord(v);
    });
    this.size();
    this._painting = false;
  }

  // The sheet is out of view: the box and its rows are closed the next time (the household, 22 December 2026).
  // Nothing slides, because nothing of it is drawn.
  reset() {
    this._row = null;
    this._tracks.forEach(function (t) { t._open = false; });
    this.box.toggle(false);
    this._rows();
  }

  // Lay out for the width now. Safe to call at any time.
  size() {
    this.box.size();
    if (this._o.speeds) this._fit();
    const speeds = this._speeds, words = this._words;
    this._tracks.forEach(function (t) { if (t !== speeds && !(words && t === words.track)) lampModeLayout(t, !!t._open); });
    if (words) this._fitWords(words);
  }

  // Do the speeds fit in their row on one line? If not, the stepper has the row.
  _fitWords(w) {
    w.el.style.display = '';
    w.step.style.display = 'none';
    if (!w.track.clientWidth) return;
    lampModeLayout(w.track, false);
    if (w.track.querySelectorAll('.md-row').length === 1) return;
    w.el.style.display = 'none';
    w.step.style.display = '';
  }

  // Do the speeds fit on one line now? The track says it itself: it measures its words on this device.
  _fit() {
    const t = this._speeds, was = this.speeds_fit;
    this.speeds.style.display = t ? '' : 'none';
    if (!t) this.speeds_fit = false;
    else if (t.clientWidth) {
      lampModeLayout(t, false);
      this.speeds_fit = t.querySelectorAll('.md-row').length === 1;
    }
    if (t && !this.speeds_fit) this.speeds.style.display = 'none';
    if (was !== this.speeds_fit && !this._painting) this._o.changed();
  }
}
