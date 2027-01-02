// THE SETTINGS OF A HOUSE
// Behind one button: the modes of the thermostat or of the house, the modes of the hot water, and the tank's target. A ducted air
// conditioner that is the thermostat has the controls of a unit here (19d-air-controls.js). The #heating sheet and
// lamplight-house-climate with `control: dial` use it (30 December 2026).
//
// They open on one surface (H1, 19c-settings-box.js). It is closed at first in every home: people change a temperature more
// often than a mode (the household, 23 December 2026). Since 29 December 2026 it has no box with a name (design-docs/
// climate_declutter_options.html):
//   with a dial   6A: a pill with the sign of settings, at the right of − and +. What the box said on its closed face ("Hot water
//                 52°") stands at the left of them
//   with rows     12C: the heading of the rows, "All rooms", opens it
//   in a row      the name of the thermostat opens it, in its own row (19g-climate-rows.js, house). What the closed settings have to
//                 say stands under the name
//
// WHAT IT KNOWS
// It gets the house, functions and words from the card that owns it. It reads no card configuration, and it does not know if a pop-up
// or a panel holds it.
//
//   new LampHouseSettings(o)
//     o.hass()      Home Assistant now
//     o.delay       ms after the last press, before a target is sent
//     o.heading     the words of the button, "All rooms". Without it the button is the pill beside a dial
//     o.flat        true: on a panel. The surface is one even shade (19c-settings-box.js, ON A PANEL)
//     o.box         the surface of a row (lampRowBoxMake). There is then no button: the row has the name, and it calls size(), flush()
//                   and reset(), as for its other controls
//     o.changed()   a control changed something: read the state again
//   el              the surface, to put after the dial or the heading
//   head, un        the button, and beside a dial the words at its left: put both in the element of the dial
//   any             true when there is something to set
//   words           what the closed settings have to say: "Eco · hot water 52°"
//   start           a function that turns the thermostat on, or null when Home Assistant cannot
//   take(house, modes)   the house (lampHeatingHouse) and its modes (lampModeSource) or null. It gives a text that changes with them
//   paint()         draws them
//   connect(), disconnect(), close()   as the rows (19g-climate-rows.js)
//
// THE HOT WATER. Its modes are words on a track, and "Tank 52°" shows only when it reports a current temperature.
// THE TANK TARGET (question D). When the tank takes a target, a row under the hot water modes sets it:
// "Tank", the reading and a stepper. It has no light: a tank does not report when it heats. The tank's own limits apply.

// Needs lampClimateRowsCss() for the tank's row and the surface.
function lampHouseSettingsCss() {
  return '.td-hw{display:flex;justify-content:space-between;align-items:baseline}' +
    '.td-hw span{font-size:var(--lamplight-t-state);font-weight:400;letter-spacing:0;text-transform:none;color:var(--lamplight-ink-soft);padding-right:2px}' +
    // The settings beside a dial: the words at the left, the pill at the right, level with − and +. The words end
    // before the − on a narrow card.
    '.td-ctl>.td-pill{position:absolute;right:var(--lamp-row-end,2px);bottom:6px}' +
    '.td-un{position:absolute;left:var(--lamp-row-start,2px);bottom:6px;width:min(100px,calc(50% - 63px - var(--lamp-row-start,2px)));height:44px;display:flex;align-items:center;font-size:var(--lamplight-t-caption);line-height:1.3;color:var(--lamplight-ink-quiet);pointer-events:none}' +
    // The settings of all the rooms: the heading over the rows.
    '.td-all{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;box-sizing:border-box;margin:0;padding:4px 6px 4px 2px;border:0;background:none;text-align:left;cursor:pointer;' +
      'font:400 var(--lamplight-t-body)/1.3 var(--primary-font-family, Roboto, Noto, sans-serif);color:var(--lamplight-ink-strong);-webkit-tap-highlight-color:transparent}' +
    '[data-flat] .td-all{padding:4px calc(var(--lamp-row-end,2px) + 6px) 4px var(--lamp-row-start,2px)}' +
    '.td-all>.nm{display:inline-flex;align-items:center;gap:7px;flex:none;max-width:60%}.td-all>.un{flex:1;min-width:0;text-align:right;font-size:var(--lamplight-t-caption);color:var(--lamplight-ink-quiet)}' +
    '.td-all:focus-visible{outline:2px solid rgba(255,255,255,.4);outline-offset:-2px;border-radius:8px}' +
    '.sb-b [data-rest]:not(:empty){padding-bottom:12px}.sb-b .td-zr.td-tank{height:58px;min-height:0;margin:14px -6px -12px 0;padding:0;grid-template-columns:1fr auto auto}' +
    // In the row of the thermostat: the words of the row are close above, so one group has no heading.
    '.sb-row [data-rest][data-one]{padding-top:2px}.sb-row [data-one]>.td-lbl{display:none}';
}

class LampHouseSettings {
  constructor(o) {
    const self = this;
    this._o = o;
    this.any = false;
    this.words = '';
    this._t = this._w = this._modes = null;
    this._wp = null;            // the tank's new target while it waits or is on its way
    this._duct = null;          // the controls of a ducted unit
    this._tank = null;
    this._key = null;           // the choices that were drawn
    this._rest = document.createElement('div');
    this._rest.dataset.rest = '';
    const box = this.box = o.box || lampPanelMake(function () { self.size(); }), at = document.createElement('div');
    box.body.appendChild(this._rest);
    if (o.box) return;
    this.el = box.el;
    if (o.heading) {
      const h = this.head = document.createElement('button');
      h.type = 'button';
      h.className = 'td-all';
      h.innerHTML = '<span class="nm">' + lampEsc(o.heading) + lampSign(true) + '</span><span class="un"></span>';
      this.un = h.lastChild;
    } else {
      at.innerHTML = '<div class="td-un"></div>' + lampPillHtml('');
      this.un = at.firstChild;
      this.head = at.lastChild;
      this.head.classList.add('td-pill');
    }
    box.head(this.head);
    box.show(false);
  }

  _call(c) { if (c) this._o.hass().callService(c.domain, c.service, c.data); }

  // ---- the page -----------------------------------------------------------------

  connect() {
    if (this._ro || typeof ResizeObserver !== 'function') return;
    const self = this;
    this._ro = new ResizeObserver(function () {
      // No width: the pop-up closed. It keeps its cards, so the settings are closed here.
      if (!self.head.clientWidth) { self.close(); return; }
      requestAnimationFrame(function () { self.size(); });
    });
    this._ro.observe(this.head);
    this._ro.observe(this.el);
    this._ro.observe(this._rest);
  }

  disconnect() {
    if (this._ro) { this._ro.disconnect(); this._ro = null; }
    this.flush();
  }

  // Closed the next time (the household, 22 December 2026).
  close() {
    this.box.toggle(false);
    if (this._duct) this._duct.reset();
    (this._tracks || []).forEach(function (e) { if (e.track && e.track._open) { e.track._open = false; e.track._w = 0; } });
  }

  reset() { this.close(); }

  // Send the target that waits.
  flush() {
    if (this._wt) { clearTimeout(this._wt); this._wt = null; this._wSend(); }
    if (this._duct) this._duct.flush();
  }

  size() {
    if (this._duct) this._duct.size();
    (this._tracks || []).forEach(function (e) { if (e.track) lampModeLayout(e.track, !!e.track._open); });
    if (this._tank && this._tank.row.isConnected) lampStepRow(this._tank.row, this._tank.zv, null, undefined, this._o.flat);
  }

  // ---- the state ----------------------------------------------------------------

  take(house, modes) {
    const t = this._t = house.thermostat, w = this._w = house.hot_water, hass = this._o.hass();
    this._modes = modes;
    this._ducted = lampDuctHouse(house);
    if (this._wp && this._wp.sent && w && w.target === this._wp.v) this._wp = null;
    return JSON.stringify([t && [t.ok, t.mode, t.preset, t.modes, t.presets], w && [w.ok, w.mode, w.modes, w.current, w.target, w.min, w.max],
      this._ducted && [t.action, t.current, t.target].concat(['fan_mode', 'swing_mode', 'swing_horizontal_mode', 'preset_mode'].map(function (k) { return hass.states[t.id].attributes[k]; })),
      modes && [modes.ok, modes.current, modes.options]]);
  }

  // The choices: [{ kind, label, options, value, ok }].
  _choices() {
    const t = this._t, w = this._w, hm = this._modes, out = [];
    if (hm && hm.options.length) {
      out.push({ kind: 'house', label: 'Mode', value: hm.current, ok: hm.ok, options: hm.options.map(function (m) { return { value: m, word: lampModeInfo(m).word }; }) });
    }
    if (t && !this._duct) {
      const boost = t.presets.indexOf('boost') >= 0;
      out.push({ kind: 'mode', label: 'Mode', value: boost && t.preset === 'boost' ? 'boost' : t.mode, ok: t.ok,
        options: lampThermostatModes(t).map(function (m) { return { value: m, word: lampThermostatModeWord(t, m) }; }).concat(boost ? [{ value: 'boost', word: 'Boost' }] : []) });
    }
    if (w) {
      out.push({ kind: 'water', label: 'Hot water', value: w.mode, ok: w.ok, word: w.ok ? lampHouseWord(LAMP_HOUSE_WATER_WORDS, w.mode) : 'Not answering',
        options: w.modes.length && w.features.operation ? w.modes.map(function (m) { return { value: m, word: lampHouseWord(LAMP_HOUSE_WATER_WORDS, m) }; }) : [] });
    }
    return out;
  }

  // What stands beside the button while the settings are closed. Beside a dial, only what is not as usual, and the hot water:
  // [a mode off the schedule, "hot water 52°"], or for a ducted home what the unit does that is not as usual. On the heading of
  // the rows (12C) the mode of the house is always there: the heading has an empty side, and the mode says what all rooms do.
  _quiet() {
    const t = this._t, w = this._w, m = this._modes ? lampModeInfo(this._modes.current) : null, out = [];
    const unit = this._ducted ? lampAcUnit(this._o.hass(), t.id) : null;
    if (unit) { if (unit.quiet) out.push(unit.quiet); } else if (t && t.ok && t.mode !== 'off') {
      if (t.preset && t.preset !== 'none') out.push(lampModeInfo(t.preset).word);
      else if (t.modes.indexOf('auto') >= 0 && t.mode !== 'auto') out.push('Schedule off');
    }
    if (m) out.push(this._modes.ok ? m.word : 'Mode not answering');
    if (w && !w.ok) out.push('hot water not answering');
    if (w && w.ok) {
      if (w.mode === 'off') out.push('hot water off'); else if (!isNaN(w.current)) out.push('hot water ' + Math.round(w.current) + '°');
    }
    return lampAirFirst(out.join(' · '));
  }

  paint() {
    this._paintDuct();
    const self = this, list = this._choices(), t = this._t, some = this.any = list.length > 0 || !!this._duct, words = this.words = some ? this._quiet() : '';
    // The row of a thermostat that does not answer opens only what still works: the hot water.
    this.box.show(some && !(this._o.box && !(t && t.ok) && list.every(function (c) { return c.kind === 'mode'; })));
    this._rest.toggleAttribute('data-one', list.length === 1 && !this._duct);
    if (this._duct) this._duct.box.el.toggleAttribute('data-one', !list.length);
    if (this.head && !this._o.heading) this.head.setAttribute('aria-label', this._duct ? 'Air conditioner settings' : lampThermostatCools(t) ? 'Thermostat settings' : 'Heating settings');
    if (this.un && this.un.textContent !== words) this.un.textContent = words;
    const key = JSON.stringify(list.map(function (c) { return [c.kind, c.options]; }));
    if (key !== this._key) {
      this._key = key;
      this._rest.textContent = '';
      this._tracks = list.map(function (c) {
        const l = document.createElement('div');
        l.className = 'td-lbl td-hw';
        l.innerHTML = lampEsc(c.label) + '<span></span>';
        self._rest.appendChild(l);
        if (!c.options.length) return { say: l.querySelector('span') };
        const track = lampTrackMake(c.options, c.label, function (v) { self._press(v === 'boost' && c.kind === 'mode' ? 'boost' : c.kind, v); });
        self._rest.appendChild(track);
        return { track: track, say: l.querySelector('span') };
      });
    }
    const w = this._w, tank = w && !isNaN(w.current) && !this._tankOn() ? 'Tank ' + Math.round(w.current) + '°' : '';
    list.forEach(function (c, i) {
      const e = self._tracks[i];
      e.say.textContent = c.kind !== 'water' ? '' : e.track ? tank : c.word + (tank ? ' · ' + tank : '');
      if (!e.track) return;
      lampTrackSet(e.track, c.value);
      // Boost needs a thermostat that is on.
      if (c.kind === 'mode') e.track.querySelectorAll('.sb-m').forEach(function (b) {
        const o = c.options[b.dataset.i], no = !!o && o.value === 'boost' && t.mode === 'off';
        b.setAttribute('aria-disabled', String(no));
        b.style.opacity = no ? '.4' : '';
      });
      e.track.style.opacity = c.ok ? '' : '.4';
      e.track.style.pointerEvents = c.ok ? '' : 'none';
    });
    if (this._tank && !this._tankOn()) this._tank.row.remove();
    this._paintTank();
    this.size();
  }

  get start() {
    const self = this, t = this._t, d = this._duct;
    if (d) return lampAcPowerCall(lampAcUnit(this._o.hass(), t.id), true) ? function () { d.turn(true); } : null;
    const calls = t ? lampHeatStartCalls([t]) : [];
    return calls.length ? function () { calls.forEach(function (c) { self._call(c); }); } : null;
  }

  _press(kind, v) {
    const t = this._t, w = this._w, h = this._o.hass();
    if (kind === 'house') this._call(lampModeSetCall(this._modes, v));
    else if (kind === 'mode' && t) this._call(lampClimateModeCall(t, v));
    else if (kind === 'boost' && t) {
      const off = t.presets.indexOf('none') >= 0 ? 'none' : t.presets.filter(function (p) { return p !== 'boost'; })[0];
      const to = t.preset === 'boost' ? off : 'boost';
      if (to) h.callService('climate', 'set_preset_mode', { entity_id: t.id, preset_mode: to });
    } else if (kind === 'water' && w) {
      h.callService('water_heater', 'set_operation_mode', { entity_id: w.id, operation_mode: v });
    }
  }

  // The unit of a ducted home has a fan, swing and presets of its own, so it has the controls of an air conditioner.
  _paintDuct() {
    const self = this;
    if (!this._ducted) { if (this._duct) { this._duct.box.el.remove(); this._duct = null; } return; }
    if (!this._duct) {
      const el = document.createElement('div'), none = function () {};
      el.innerHTML = '<div class="td-lbl">Mode</div><div></div>';
      this._rest.before(el);
      this._duct = new LampAcControls({ box: { el: el, body: el.lastChild, show: none, toggle: none }, delay: this._o.delay,
        fan_row: true, send: function (c) { self._call(c); }, changed: this._o.changed });
    }
    this._duct.paint(lampAcUnit(this._o.hass(), this._t.id));
  }

  // ---- the tank target (step B, question D) ----------------------------------

  // True when the tank takes a target that the card can set.
  _tankOn() {
    const w = this._w;
    return !!w && w.ok && w.features.target && !isNaN(w.target);
  }

  // The tank row, made once and put after the hot water buttons each time they are drawn.
  _paintTank() {
    if (!this._tankOn()) return;
    const w = this._w, hass = this._o.hass(), self = this;
    if (!this._tank) {
      const row = document.createElement('div');
      row.className = 'td-zr td-tank';
      row.innerHTML = "<div class='nm'>Tank</div><div class='rd'></div><div class='zs'><button class='td-zb' data-n='-1' aria-label='Lower the tank target'>−</button>" +
        "<div class='td-zv'></div><button class='td-zb' data-n='1' aria-label='Raise the tank target'>+</button></div>";
      this._tank = { row: row, rd: row.querySelector('.rd'), zv: row.querySelector('.td-zv') };
      row.querySelectorAll('.td-zb').forEach(function (b) { lampPress(b, function () { self._wNudge(Number(b.dataset.n)); }); });
    }
    const fmt = function (v) { return lampDisplayNum(hass, v, 1); };
    this._tank.rd.textContent = isNaN(w.current) ? '' : fmt(w.current) + '°';
    this._tank.zv.innerHTML = fmt(this._wp ? this._wp.v : w.target) + '<i>°</i>';
    if (this._tank.row.parentNode !== this._rest) this._rest.appendChild(this._tank.row);
    lampStepRow(this._tank.row, this._tank.zv, null, undefined, this._o.flat);
  }

  _wNudge(n) {
    const w = this._w;
    if (!this._tankOn()) return;
    const x = lampClimateSnap(w, (this._wp ? this._wp.v : w.target) + n * w.step);
    if (this._wp && !this._wp.sent && this._wp.v === x) return;
    this._wp = { v: x, sent: false };
    clearTimeout(this._wt);
    const self = this;
    this._wt = setTimeout(function () { self._wt = null; self._wSend(); }, this._o.delay);
    this._paintTank();
  }

  _wSend() {
    const p = this._wp, w = this._w, self = this;
    if (!p || p.sent || !this._o.hass() || !w) return;
    p.sent = true;
    if (p.v === w.target) { this._wp = null; this._paintTank(); return; }
    this._call(lampWaterSetCall(w, p.v));
    // If the tank does not report the new target in 5 s, the row goes back to what it reports.
    setTimeout(function () { if (self._wp === p) { self._wp = null; self._paintTank(); } }, 5000);
  }
}
