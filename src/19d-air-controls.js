// THE CONTROLS OF ONE AIR CONDITIONER
// Phase 14 step C, design-docs/aircon_sheet_options.html, A5 "Short List". The rows of the climate sheets use them, and the
// parts are in 19c-settings-box.js. A control is there only when the unit has it now (lampAcUnit).
//
// The box has the mode as a track, the fan speed, then Swing and Preset, which open in place, one at a time. The fan
// speeds are words in their row when they fit beside its name on one line, else a stepper (H2, 25 December 2026). The row
// has the same height in both. In Fan only the unit's own row has the speed, in the place of the target.
//
// Off is the last word of the mode track. So the box stays while the unit is off, with the modes alone: that is how a unit
// starts in a mode. Until 29 December 2026 the sheet of a room with one unit had a power switch beside its heading; now each
// device is a row, and its row has one power button while it is off (lampTwoAirRow).
//
// A FAN (`is_fan`, 04g-fan.js) uses them too. It has On and Off in the place of the modes, and it can have a Direction.
//
// A press shows at once and is sent. The fan speed waits `delay` ms for more presses. When the unit does not
// report the new value in 5 seconds, the control goes back to what the unit reports.

const LAMP_AC_WAIT_MS = 5000;

class LampAcControls {
  // o: { box, delay, fan_row, send(call), changed() }. `box` is the surface that holds the controls (lampRowBoxMake).
  // `fan_row` keeps the fan speed in the box in Fan only: the unit of a ducted home has no row to show it.
  // `changed` runs when a control has a new value to show.
  constructor(o) {
    this._o = o;
    this._wants = {};
    this._row = null;   // the row that is open: 'swing' or 'preset'
    this.box = o.box;
    this._modes = [];   // the track of the modes, or none
    this._into = null;  // the list that a new track goes in
    this._places = ['fan', 'swing', 'direction', 'preset'].map(function (id) {
      const el = document.createElement('div');
      el.className = 'sb-more';
      el.innerHTML = '<div class="sb-s"><div></div></div>';
      return { id: id, el: el, in: el.firstChild.firstChild, on: false, key: null, tracks: [], timer: null };
    });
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

  // Show `v` now, and send the calls now or after `delay` ms. `after` says that an earlier press was sent and the unit did not
  // report it yet. So the value that the unit reports is old, and `v` is sent even when it is the same (30 December 2026). The
  // power and the mode change the same thing, so a press on one takes the place of a press on the other.
  _want(k, v, calls, delay) {
    const self = this, pair = { power: 'mode', mode: 'power' }[k], old = this._wants[k], other = pair && this._wants[pair], list = calls.filter(Boolean);
    if (!list.length) return;
    if (old) clearTimeout(old.timer);
    if (other) { clearTimeout(other.timer); delete this._wants[pair]; }
    const w = this._wants[k] = { v: v, calls: list, after: !!(old && (old.sent || old.after)) || !!(other && (other.sent || other.after)) };
    if (delay) w.timer = setTimeout(function () { self._send(k); }, delay); else this._send(k);
    this._o.changed();
  }

  _send(k) {
    const self = this, w = this._wants[k];
    if (!w || w.sent) return;
    w.sent = true;
    // Back to the value that the unit has: there is nothing to send.
    if (w.v === this._reported(k) && !w.after) { delete this._wants[k]; return; }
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

  // The fan speed as the stepper of a row, in Fan only: { word, down, up, nudge(n) }, else null.
  fanRow() {
    const u = this._unit, self = this;
    return u.ok && u.mode === 'fan_only' && u.fan && u.fan.list.length > 1 ? Object.assign(this.fanNow(), { nudge: function (n) { self.fanStep(n); } }) : null;
  }

  // ---- the parts

  // The tracks that are in view, or come into view.
  get _tracks() { return this._places.reduce(function (a, s) { return s.on ? a.concat(s.tracks) : a; }, this._modes); }

  _mode(v) { this._want('mode', v, [lampClimateModeCall(this._unit, v) || (v === 'off' ? lampAcPowerCall(this._unit, false) : null)]); }

  _track(options, label, key, pick) {
    const t = lampTrackMake(options, label, pick);
    t._key = key;
    this._into.push(t);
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
    r.innerHTML = '<button type="button" class="sb-l" aria-expanded="false"><span>' + label + '</span><span class="v"></span>' + lampBoxChevron() + '</button><div class="sb-s"><div><div class="sb-o"></div></div></div>';
    r.querySelector('.sb-o').appendChild(this._track(options, label, key, pick));
    r.querySelector('button').addEventListener('click', function () { lampSlide(r, function () { self._row = self._row === key ? null : key; self._rows(); self.size(); }); });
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

  // The modes, made again only when the unit has other ones.
  _buildModes(u, modes) {
    const self = this, first = this._first;
    first.textContent = '';
    this._modes = this._into = [];
    if (u.is_fan) { if (modes.length) first.appendChild(this._track(modes, 'Power', 'power', function (v) { self.turn(v); })); }
    else if (modes.length > 1) first.appendChild(this._track(modes, 'Mode', 'mode', function (v) { self._mode(v); }));
  }

  // The fan speed: words, and a stepper for when they do not fit.
  _speeds(u) {
    const self = this, r = document.createElement('div');
    r.className = 'sb-r';
    r.innerHTML = '<div class="sb-l"><span>Fan speed</span><div class="cd-step"><button type="button" class="cd-btn" aria-label="Slower">−</button><div class="sb-w" aria-live="polite"></div>' +
      '<button type="button" class="cd-btn" aria-label="Faster">+</button></div></div>';
    const b = r.querySelectorAll('.cd-btn');
    b[0].addEventListener('click', function () { self.fanStep(-1); });
    b[1].addEventListener('click', function () { self.fanStep(1); });
    this._fan = { word: r.querySelector('.sb-w'), down: b[0], up: b[1] };
    this._words = null;
    if (!u.fan.percent) {
      const el = document.createElement('div'), track = this._speedTrack(u);
      el.className = 'sb-fw';
      el.appendChild(track);
      r.firstChild.appendChild(el);
      this._words = { el: el, track: track, step: r.querySelector('.cd-step') };
    }
    return r;
  }

  // The settings under the modes that the unit has now: { key: [what they are made from, make()] }. A unit that is off has none. A press on Off
  // counts at once: until 1.2.0-beta.6-dev.22 they stayed until the unit reported it, and then went in one frame.
  _settings(u) {
    const self = this, w = this._wants, off = !u.ok || u.mode === 'off' || (w.mode && w.mode.v === 'off') || (w.power && w.power.v === false), out = {};
    if (off) return out;
    if (u.fan && u.fan.list.length > 1 && (u.mode !== 'fan_only' || this._o.fan_row)) out.fan = [[u.fan.list, u.fan.percent], function () { return self._speeds(u); }];
    if (u.swing && u.swing.choices.length > 1) {
      out.swing = [u.swing.choices, function () { return self._choice('swing', 'Swing', u.swing.choices, function (v) { self._want('swing', v, lampAcSwingCalls(self._unit, v)); }); }];
    }
    if (u.direction) {
      out.direction = [u.direction.choices, function () { return self._choice('direction', 'Direction', u.direction.choices, function (v) { self._want('direction', v, [lampFanCall(self._unit, 'set_direction', { direction: v })]); }); }];
    }
    if (u.presets_now && u.presets_now.options.length > (u.entity_fan ? 0 : 1)) {
      out.preset = [u.presets_now.options, function () {
        return self._choice('preset', 'Preset', u.presets_now.options.map(function (p) { return { value: p, word: lampAcWord(p) }; }), function (v) { self._want('preset', v, [lampAcPresetCall(self._unit, v)]); });
      }];
    }
    return out;
  }

  // Each setting has a place of its own that opens and closes (`.sb-more`), so one that comes or goes slides, and the others and the modes are
  // not made again. One that closes keeps what it says until it is out of view, and then it is emptied.
  _place(s, to) {
    const self = this, key = to && JSON.stringify(to[0]);
    clearTimeout(s.timer);
    s.on = !!to;
    if (to && key !== s.key) {
      s.key = key;
      s.tracks = this._into = [];
      s.in.replaceChildren(to[1]());
    }
    s.el.toggleAttribute('data-open', s.on);
    if (s.on || s.key === null) return;
    const empty = function () {
      if (s.el.hasAttribute('data-held')) { s.timer = setTimeout(empty, LAMP_BOX_MS); return; }   // a slide on a panel still shows it
      s.key = null;
      s.tracks = [];
      s.in.textContent = '';
      if (s.id === 'fan') self._fan = self._words = null;
    };
    if (this.box.el.closest('[data-open]')) s.timer = setTimeout(empty, LAMP_BOX_MS + 40); else empty();
  }

  // Show the unit as it is now.
  paint(unit) {
    const self = this, body = this.box.body;
    this._unit = unit;
    Object.keys(this._wants).forEach(function (k) {
      const w = self._wants[k];
      if (w.v !== self._reported(k)) w.after = false;   // the unit reported the earlier press
      else if (w.sent && !w.after) { clearTimeout(w.timer); delete self._wants[k]; }
    });
    const on = unit.ok && unit.mode !== 'off';
    // A fan with speeds has On and Off: from a high speed, − is many presses (the user, 29 December 2026). One with no speeds has
    // a power button in its row.
    const speeds = unit.fan && unit.fan.list.length > 1, power = speeds && lampAcPowerCall(unit, true) && lampAcPowerCall(unit, false);
    const modes = unit.is_fan ? (power ? [{ value: true, word: 'On' }, { value: false, word: 'Off' }] : []) : lampAcModes(unit).concat({ value: 'off', word: 'Off' });
    if (!this._first) {
      this._first = document.createElement('div');
      this._first.className = 'sb-first';
      body.replaceChildren.apply(body, [this._first].concat(this._places.map(function (s) { return s.el; })));
    }
    const mkey = JSON.stringify(modes), to = this._settings(unit);
    if (mkey !== this._mkey) { this._mkey = mkey; this._buildModes(unit, modes); }
    if (this._places.some(function (s) { return s.on !== !!to[s.id] || (s.on && s.key !== JSON.stringify(to[s.id][0])); })) {
      const place = function () {
        self._places.forEach(function (s) { self._place(s, to[s.id]); });
        // With no modes over them, the first has no line at its top.
        const top = self._first.children.length ? null : self._places.filter(function (s) { return s.on; })[0];
        self._places.forEach(function (s) { if (s.on) s.el.toggleAttribute('data-top', s === top); });
        self._rows();
        self.size();
      };
      // On a panel, what is under it moves too (19k-slide.js). A closed surface has nothing to move.
      if (this.box.el.closest('[data-open]')) lampSlide(body, place); else place();
    }
    // A unit with nothing to set has no box.
    this.has_box = this._first.children.length > 0 || this._places.some(function (s) { return s.on; });
    this.box.show((on || (unit.ok && modes.length > 0)) && this.has_box);
    // A mode that was pressed is lit until the unit reports it.
    this._tracks.forEach(function (t) { lampTrackSet(t, self._shown(t._key)); });
    if (this._fan && this._places[0].on) {
      const f = this.fanNow();
      this._fan.word.textContent = f.word;
      this._fan.down.disabled = !f.down;
      this._fan.up.disabled = !f.up;
    }
    body.querySelectorAll('.sb-more[data-open] .sb-r').forEach(function (r) {
      if (!r._key) return;
      const v = self._shown(r._key), from = r._key === 'preset' ? null : unit[r._key], o = from ? from.choices.filter(function (c) { return c.value === v; })[0] : null;
      r.querySelector('.v').textContent = from ? (o ? o.word : from.word) : v === null ? '—' : lampAcWord(v);
    });
    this.size();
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
    const words = this._places[0].on ? this._words : null;
    this._tracks.forEach(function (t) { if (!(words && t === words.track)) lampModeLayout(t, !!t._open); });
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
}
