// THE FAN'S SECTION IN THE CLIMATE SHEET
// design-docs/fan_sheet_options.html, layout D, 25 December 2026. The key `fan:` gives it; the record is
// lampFanUnit (04g-fan.js), and the controls are those of an air conditioner (19d-air-controls.js).
//
//   heading    "Fan", or the name in the config, with the power switch at the right
//   state      the small silver fan and "Running", "Off" or "Not answering"
//   speeds     one line of words. When they do not fit on one line, or are a percentage, the − and + beside the state
//   box        Swing, Direction and Preset, closed at first. A fan with none of them has no box
//
// The styles are those of the sheet that holds it (91-climate-detail.js).

// The two buttons of a stepper: one step a tap; held, one step every 140 ms after 450 ms.
function lampStepWire(row, nudge) {
  row.querySelectorAll('.cd-btn').forEach(function (b) {
    const n = Number(b.dataset.n);
    let hold = null;
    const stop = function () { clearTimeout(hold); hold = null; };
    b.addEventListener('pointerdown', function (e) {
      if (b.disabled) return;
      e.preventDefault();
      nudge(n);
      hold = setTimeout(function rep() { nudge(n); hold = setTimeout(rep, 140); }, 450);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, stop); });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nudge(n); }
    });
  });
}

class LampFanSection {
  // o: { name, title, delay, send(call) }. `title` is the name of the settings box.
  constructor(o) {
    const self = this, el = this.el = document.createElement('div');
    el.innerHTML = '<div class="cd-eb sw"><b style="font-weight:inherit">' + lampEsc(o.name) + '</b></div>' +
      '<div class="cd-heat"><div class="cd-heat-st"><b data-st></b></div><div class="cd-step"><button class="cd-btn" data-n="-1" aria-label="Slower">−</button>' +
      '<div class="cd-val sb-w big" aria-live="polite"></div><button class="cd-btn" data-n="1" aria-label="Faster">+</button></div></div>';
    this._ac = new LampAcControls({ title: o.title, delay: o.delay, speeds: true, send: o.send, changed: function () { if (self._unit) self.paint(self._unit); } });
    this._st = el.querySelector('[data-st]');
    this._step = el.querySelector('.cd-step');
    this._val = el.querySelector('.cd-val');
    el.firstChild.appendChild(this._ac.power);
    el.appendChild(this._ac.speeds);
    el.appendChild(this._ac.box.el);
    lampStepWire(this._step, function (n) { self._ac.fanStep(n); });
  }

  paint(unit) {
    const ac = this._ac, s = lampFanSay(unit), key = JSON.stringify(s);
    this._unit = unit;
    ac.paint(unit);
    this.el.firstChild.classList.toggle('sw', ac.power.style.display !== 'none');
    if (key !== this._key) {
      this._key = key;
      if (s.mark) this._st.innerHTML = lampHeatLine([s.mark], 20, [{ text: s.word, css: '' }]);
      else this._st.textContent = s.word;
      this._st.style.color = s.mark ? 'var(--lamplight-ink-soft)' : 'var(--lamplight-ink-mid)';
    }
    const f = unit.ok && unit.mode !== 'off' && unit.fan && unit.fan.list.length > 1 && !ac.speeds_fit ? ac.fanNow() : null;
    this._step.style.display = f ? '' : 'none';
    if (!f) return;
    this._val.textContent = f.word;
    this._step.querySelectorAll('.cd-btn').forEach(function (b) { b.disabled = !(b.dataset.n === '1' ? f.up : f.down); });
  }

  size() { this._ac.size(); }
  reset() { this._ac.reset(); }
  flush() { this._ac.flush(); }
}
