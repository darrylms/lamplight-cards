// THE SETTINGS BOX, THE TRACK AND THE POWER SWITCH
// Phase 14 step C, design-docs/aircon_sheet_options.html (22 December 2026). The room sheet of an air
// conditioner uses all three. They hold no entity and send nothing: 19d-air-controls.js does that.
//
//   the box      N2 One Box with K15 and L2: one quiet row, 52px, that holds what is seldom changed. A tap
//                slides the controls down from it. The box has one shading, the same open and closed: lighter to
//                the right, with a soft light from the top right corner. The name is 14px, white 80%. What is
//                not as usual stands under the name (E1). In a sheet with nothing below that needs the room, the
//                box has no name and is always open (C2, the household, 22 December 2026)
//   the track    T4: one ground behind a group, and the words on it. G12 Bloom with P3 pearl silver: the
//                selected word has a light that rises from its foot. The track clips the light. It fades in 200 ms
//   the switch   O16: a power ring on a track. On, the ring is lit and at the right; off, it is plain and at
//                the left. So the place says on or off, and not only the light
//
// THE SHADING IS A CANVAS
// Plain CSS showed vertical stripes in the fade, because each step of it is less than one level of colour. The
// canvas is worked out in fractions, with noise of less than one level. It is see-through, so it lies on any
// ground. It is placed from the top right in px: a box that grows shows more of the same picture.

const LAMP_BOX_WASH = { h: 640, a0: 0.037, a1: 0.064,
  // [px from the right, px from the top, x radius, y radius, strength]
  lights: [[0, 0, 240, 120, 0.024], [0, 10, 420, 280, 0.018]], ink: [238, 237, 240] };
const LAMP_BOX_MS = 280;
const LAMP_TRACK_FLOW = { gap: 0, min: 44 };

let lampBoxWashLast = null;   // { key, canvas }: the boxes of one sheet have one width

function lampBoxWash(w) {
  const D = Math.min(2, window.devicePixelRatio || 1), key = w + '|' + D;
  if (lampBoxWashLast && lampBoxWashLast.key === key) return lampBoxWashLast.canvas;
  const S = LAMP_BOX_WASH, W = Math.ceil(w * D), H = S.h * D, c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d'), im = x.createImageData(W, H), d = new Uint32Array(im.data.buffer);
  // One write for each pixel: alpha, blue, green, red (each device that runs Home Assistant is little-endian).
  const ink = (S.ink[2] << 16) | (S.ink[1] << 8) | S.ink[0];
  const sm = function (t) { return t * t * (3 - 2 * t); };
  const base = [];
  for (let i = 0; i < W; i++) base.push(S.a0 + (S.a1 - S.a0) * sm(i / W));
  // One level of colour on the sheet's ground is about 1/218 of white. The noise comes from a table.
  const noise = 0.75 / 218, N = new Float32Array(8191);
  for (let i = 0; i < N.length; i++) N[i] = (Math.random() - Math.random()) * noise;
  let n = 0;
  // Under the lights each row is alike, so 64px of them are worked out and then copied.
  const tile = 64 * D, lit = Math.ceil(Math.max.apply(null, S.lights.map(function (l) { return l[1] + l[3]; })) * D);
  for (let y = 0, o = 0; y < H; y++) {
    if (y >= lit + tile) { d.copyWithin(y * W, (y - tile) * W, (y - tile + 1) * W); continue; }
    const near = S.lights.map(function (l) { return Math.pow((y / D - l[1]) / l[3], 2); });
    for (let i = 0; i < W; i++, o++) {
      let a = base[i];
      for (let k = 0; k < near.length; k++) {
        if (near[k] >= 1) continue;
        const l = S.lights[k], q = Math.pow(((W - i) / D - l[0]) / l[2], 2) + near[k];
        if (q < 1) a += l[4] * sm(1 - Math.sqrt(q));
      }
      d[o] = (((a + N[n]) * 255 + 0.5) << 24) | ink;
      if (++n === N.length) n = Math.floor(Math.random() * 997);
    }
  }
  x.putImageData(im, 0, 0);
  lampBoxWashLast = { key: key, canvas: c };
  return c;
}

// The light of a selected word, as CSS. The pearl silver is chroma .0148 at hue 320; the body of the piece has
// half of that at hue 300.
const LAMP_TRACK_LIGHT = (function () {
  const C = 0.0148, body = function (l, a) { return 'oklch(' + l + ' ' + (C / 2).toFixed(4) + ' 300 / ' + a + ')'; };
  const rise = function (size, at, l, k, a) {
    return 'radial-gradient(' + size + ' at ' + at + ',' + [[1, 0], [0.72, 25], [0.38, 50], [0.13, 75], [0, 100]].map(function (s) {
      return 'oklch(' + l + ' ' + (C * k).toFixed(4) + ' 320 / ' + (a * s[0]).toFixed(4) + ') ' + s[1] + '%';
    }).join(',') + ')';
  };
  return {
    fill: [rise('38% 22%', '50% 104%', 0.95, 0.9, 0.5), rise('52% 52%', '50% 104%', 0.89, 1, 0.27), rise('80% 105%', '50% 104%', 0.85, 1, 0.17),
      'linear-gradient(180deg,' + body(0.86, 0.125) + ',' + body(0.86, 0.09) + ')'].join(','),
    edge: rise('52% 60%', '50% 100%', 0.95, 1, 0.3) + ',radial-gradient(170% 85% at 88% 0,' + body(0.95, 0.24) + ',' + body(0.95, 0.12) + ' 52%,' + body(0.95, 0.041) + ')',
    glow: '0 5px 7px -5px oklch(.82 ' + (C * 1.2).toFixed(4) + ' 320 / .55)'
  };
})();

// A ring 1px wide: the content box is cut out of the whole box (17-edge.js).
const LAMP_BOX_RING = 'content:"";position:absolute;left:0;top:0;right:0;bottom:0;box-sizing:border-box;padding:1px;pointer-events:none;' +
  '-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;' +
  'mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;';

function lampBoxCss() {
  const L = LAMP_TRACK_LIGHT, slide = 'grid-template-rows ' + LAMP_BOX_MS + 'ms cubic-bezier(.3,0,.2,1),visibility ' + LAMP_BOX_MS + 'ms';
  return '.sb{position:relative;isolation:isolate;margin:18px -4px 0;border-radius:16px;overflow:hidden}' +
    '.sb>canvas{position:absolute;right:0;top:0;height:' + LAMP_BOX_WASH.h + 'px;z-index:-1;pointer-events:none}' +
    '.sb::after{' + LAMP_BOX_RING + 'border-radius:16px;background:radial-gradient(340px 190px at 100% 8px,rgba(255,255,255,.17),rgba(255,255,255,.11) 60%,rgba(255,255,255,.05))}' +
    '.sb-h{display:flex;align-items:center;gap:11px;width:100%;min-height:52px;box-sizing:border-box;padding:6px 15px 6px 14px;border:0;background:none;margin:0;cursor:pointer;' +
      'font:400 var(--lamplight-t-body)/1.15 var(--primary-font-family, Roboto, Noto, sans-serif);letter-spacing:.02em;color:var(--lamplight-ink-mid);text-align:left;-webkit-tap-highlight-color:transparent}' +
    '.sb-h svg{flex:none;opacity:.72;color:var(--lamplight-ink-mid)}' +
    '.sb-h .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}' +
    '.sb-h .un{font-size:var(--lamplight-t-caption);letter-spacing:0;color:var(--lamplight-ink-quiet)}' +
    '.sb-h .un:empty{display:none}' +
    '.sb-h:focus-visible{outline:2px solid rgba(255,255,255,.4);outline-offset:-4px;border-radius:16px}' +
    '.sb-cv{transition:transform ' + LAMP_BOX_MS + 'ms}[data-open]>.sb-h .sb-cv,[aria-expanded=true]>.sb-cv{transform:rotate(180deg)}' +
    // What slides: a grid row from 0 to the height of its content.
    '.sb-s{display:grid;grid-template-rows:0fr;visibility:hidden;transition:' + slide + '}' +
    '.sb-s>div{overflow:hidden;min-height:0}' +
    '[data-open]>.sb-s{grid-template-rows:1fr;visibility:visible}' +
    '.sb-b{padding:0 14px 2px}' +
    '.sb-fix>.sb-b{padding-top:10px}' +
    '.sb-first{padding:2px 0 10px}' +
    '.sb-r{border-top:1px solid rgba(255,255,255,.07)}' +
    '.sb-first:empty+.sb-r{border-top:0}' +
    '.sb-l{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:52px;box-sizing:border-box;padding:0;margin:0;border:0;background:none;text-align:left;' +
      'font:400 var(--lamplight-t-body)/1.25 var(--primary-font-family, Roboto, Noto, sans-serif);color:var(--lamplight-ink-mid);-webkit-tap-highlight-color:transparent}' +
    'button.sb-l{cursor:pointer;padding-right:2px}' +
    'button.sb-l:focus-visible{outline:2px solid rgba(255,255,255,.4);outline-offset:-2px;border-radius:8px}' +
    '.sb-l .v{margin-left:auto;color:var(--lamplight-ink-strong);text-align:right}' +
    '.sb-l .sb-cv{flex:none;margin-left:-3px;color:var(--lamplight-ink-quiet)}' +
    '.sb-o{padding:0 0 12px}' +
    '.sb-vent{padding:4px 0}.sb-vent>.sb-t{flex:none;width:176px;max-width:66%;margin-left:auto}.sb-fix .sb-vent{margin:-8px 0 0}.sb-row .sb-vent,.sb-row .sb-n{padding-left:2px}' +
    '.sb-n{padding:2px 0 10px;font-size:var(--lamplight-t-caption);line-height:1.4;color:var(--lamplight-ink-mid)}' +
    '.sb-l .cd-step{margin-right:-8px}' +
    // A fan speed in a stepper is a word, so it is smaller than a temperature, and it may wrap.
    '.sb-w{min-width:66px;max-width:104px;text-align:center;font-size:var(--lamplight-t-body);font-weight:400;letter-spacing:0;line-height:1.2;color:var(--lamplight-ink-strong);overflow-wrap:break-word}' +
    '.sb-w.big{font-size:var(--lamplight-t-name)}' +
    // A row that is the head of its own box (U1): closed, it is only the row. The shading fades in as it opens.
    '.sb-row{margin:0 -10px;padding:0 10px;overflow:visible;transition:margin ' + LAMP_BOX_MS + 'ms}' +
    '.sb-row[data-open]{margin:2px -10px 6px;overflow:hidden}' +
    '.sb-row>.sb-cl{position:absolute;left:0;top:0;right:0;bottom:0;border-radius:16px;overflow:hidden;z-index:-1;pointer-events:none}' +
    '.sb-cl>canvas{position:absolute;right:0;top:0;height:' + LAMP_BOX_WASH.h + 'px}' +
    '.sb-row>.sb-cl,.sb-row::after{opacity:0;transition:opacity ' + LAMP_BOX_MS + 'ms}' +
    '.sb-row[data-open]>.sb-cl,.sb-row[data-open]::after{opacity:1}' +
    '.sb-row>.sb-s{margin:0 -10px}.sb-row .sb-b{padding:0 10px 2px}' +   // the rings reach past the text
    // The track. A button is 44px tall to touch (Law 09.1) and draws 40px: its border is clear, at the top and the foot.
    '.sb-t{position:relative;box-sizing:border-box;border-radius:14px;padding:1px 3px;overflow:hidden;background:rgba(255,255,255,.04);box-shadow:inset 0 0 0 1px rgba(255,255,255,.045)}' +
    lampModeCss('.sb-m', '255,255,255', LAMP_MODE.white) +
    lampModeFlowCss('.sb-t', '.sb-m') +
    '.sb-t,.sb-t .md-row{gap:0}' +
    '.sb-t .sb-m{isolation:isolate;height:44px;border:solid transparent;border-width:2px 0;border-radius:11px/13px;padding:1px 8px;background:none padding-box;transition:color .2s}' +
    '.sb-t .sb-m::before{content:"";position:absolute;left:0;top:0;right:0;bottom:0;border-radius:11px;z-index:-1;opacity:0;transition:opacity .2s;background:' + L.fill + ';box-shadow:' + L.glow + '}' +
    '.sb-t .sb-m::after{border-radius:11px;opacity:0;transition:opacity .2s;background:' + L.edge + '}' +
    '.sb-t .sb-m[aria-pressed=true]::before,.sb-t .sb-m[aria-pressed=true]::after{opacity:1}' +
    '.sb-t .sb-m[data-down]{background:rgba(255,255,255,.05) padding-box}' +
    '.sb-t .sb-m[aria-pressed=true][data-down]{background:none}.sb-t .sb-m[aria-pressed=true][data-down]::before{opacity:.7}' +
    '.sb-t .sb-m:focus-visible{outline-offset:-3px}' +
    // The power switch: 58 x 32px, with a tap area 44px high.
    '.sb-p{position:relative;flex:none;width:58px;height:44px;margin:-6px 6px -6px 0;padding:0;border:0;background:none;cursor:pointer;color:rgba(255,255,255,.62);transition:color .2s;-webkit-tap-highlight-color:transparent}' +
    '.sb-p[aria-checked=true]{color:rgba(255,255,255,.97)}' +
    '.sb-p i{position:absolute;left:0;top:6px;width:58px;height:32px;border-radius:16px;background:rgba(255,255,255,.035);box-shadow:inset 0 0 0 1px rgba(255,255,255,.10)}' +
    '.sb-p i::before{content:"";position:absolute;left:0;top:0;right:0;bottom:0;border-radius:16px;opacity:0;transition:opacity .2s;' +
      'background:linear-gradient(90deg,rgba(255,255,255,.07),rgba(238,232,240,.17));box-shadow:inset 0 0 0 1px rgba(255,255,255,.05)}' +
    '.sb-p u{position:absolute;left:0;top:6px;width:32px;height:32px;border-radius:50%;isolation:isolate;display:flex;align-items:center;justify-content:center;text-decoration:none;' +
      'transition:transform .2s;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1px rgba(255,255,255,.22)}' +
    '.sb-p u::before{content:"";position:absolute;left:0;top:0;right:0;bottom:0;border-radius:50%;z-index:-1;opacity:0;transition:opacity .2s;' +
      'background:radial-gradient(36px 36px at 82% 6%,rgb(132,129,136),rgb(92,90,96) 62%,rgb(78,76,82))}' +
    '.sb-p u::after{' + LAMP_BOX_RING + 'border-radius:50%;opacity:0;transition:opacity .2s;' +
      'background:radial-gradient(38px 38px at 84% 8%,rgba(255,255,255,.75),rgba(255,255,255,.34) 55%,rgba(255,255,255,.18))}' +
    '.sb-p[aria-checked=true] u{transform:translateX(26px)}' +
    '.sb-p[aria-checked=true] i::before,.sb-p[aria-checked=true] u::before,.sb-p[aria-checked=true] u::after{opacity:1}' +
    '.sb-p:active u{filter:brightness(1.15)}' +
    '.sb-p:focus-visible{outline:2px solid rgba(255,255,255,.4);outline-offset:-3px;border-radius:22px}' +
    '@media (prefers-reduced-motion:reduce){.sb-row,.sb-row>.sb-cl,.sb-row::after,.sb-s,.sb-cv,.sb-p u,.sb-p u::before,.sb-p u::after,.sb-t .sb-m::before,.sb-t .sb-m::after{transition:none}}';
}

// A note in a sheet: a head and a line, with a bar in the colour `--k`.
function lampLookCss() {
  return '.cd-look{position:relative;border-radius:14px;background:rgba(255,255,255,.04);padding:13px 15px 14px 18px;margin:0 2px 8px}' +
  '.cd-look::before{content:"";position:absolute;left:0;top:14px;bottom:14px;width:3px;border-radius:0 2px 2px 0;background:var(--k)}' +
  '.cd-look b{display:block;font-size:var(--lamplight-t-name);font-weight:500;color:var(--lamplight-ink-strong);margin-bottom:3px}' +
  '.cd-look span{display:block;font-size:var(--lamplight-t-body);line-height:1.45;color:var(--lamplight-ink-mid)}';
}

// The stepper of a sheet: two rings, 44px to touch.
function lampBoxStepCss() {
  return '.cd-step{display:flex;align-items:center;gap:6px;flex:none;user-select:none;-webkit-user-select:none}' +
  '.cd-btn{width:44px;height:44px;border-radius:50%;' +
    'color:var(--lamplight-ink-strong);font:300 24px/1 var(--primary-font-family, Roboto, sans-serif);display:flex;align-items:center;' +
    'justify-content:center;cursor:pointer;padding:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent}' +
  lampStepRingCss('.cd-btn') +
  '.cd-btn[disabled]{opacity:.35;cursor:default}';
}

const LAMP_BOX_GLYPH = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">' +
  '<path d="M3.5 6.5h8.2M16.3 6.5h4.2M3.5 12h2.7M10.8 12h9.7M3.5 17.5h10.2M18.3 17.5h2.2"/><circle cx="14" cy="6.5" r="2.1"/><circle cx="8.5" cy="12" r="2.1"/><circle cx="16" cy="17.5" r="2.1"/></svg>';

function lampBoxChevron(size) {
  return '<svg class="sb-cv" viewBox="0 0 16 16" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 6 8 10.5 12.5 6"/></svg>';
}

// Puts the shading of a box, for its width now, into `host`.
function lampBoxShade(box, host) {
  const w = box.el.clientWidth;
  if (!w || box._w === w) return;
  box._w = w;
  const from = lampBoxWash(w), c = document.createElement('canvas');
  c.width = from.width;
  c.height = from.height;
  c.style.width = w + 'px';
  c.getContext('2d').drawImage(from, 0, 0);
  const old = host.querySelector(':scope > canvas');
  if (old) old.remove();
  host.prepend(c);
}

// The box of a row (U1): the row is the head, and a tap on it, not on its stepper, opens the box. It has the same
// functions as lampBoxMake. show(false) leaves the row, with nothing to open.
function lampRowBoxMake(row, onToggle) {
  const el = document.createElement('div');
  el.className = 'sb sb-row';
  el.innerHTML = '<div class="sb-cl"></div><div class="sb-s"><div><div class="sb-b"></div></div></div>';
  el.insertBefore(row, el.lastChild);
  const box = {
    el: el,
    body: el.querySelector('.sb-b'),
    can: false,
    say: function () {},
    show: function (can) { box.can = can; if (!can) box.toggle(false); },
    toggle: function (open) {
      el.toggleAttribute('data-open', open);
      const b = row.querySelector('[aria-expanded]');
      if (b) b.setAttribute('aria-expanded', String(open));
    },
    size: function () { lampBoxShade(box, el.firstChild); }
  };
  row.addEventListener('click', function (e) {
    if (!box.can || e.target.closest('.zs')) return;
    const open = !el.hasAttribute('data-open');
    if (open) box.size();
    box.toggle(open);
    if (onToggle) onToggle(open);
  });
  return box;
}

// A box: { el, body, name(title), say(words), show(on), toggle(open), size() }. `body` takes the controls. Call size() when the
// width can have changed. With no title the box has no head and is always open (C2): nothing is below it that needs
// the room, so there is nothing to tap.
function lampBoxMake(title, onToggle) {
  const el = document.createElement('div');
  el.className = 'sb';
  if (title === null) {
    el.className += ' sb-fix';
    el.innerHTML = '<div class="sb-b"></div>';
    const none = function () {}, fix = { el: el, body: el.firstChild, say: none, name: none, toggle: none,
      show: function (on) { el.style.display = on ? '' : 'none'; }, size: function () { lampBoxShade(fix, el); } };
    return fix;
  }
  el.innerHTML = '<button type="button" class="sb-h" aria-expanded="false">' + LAMP_BOX_GLYPH +
    '<span class="tx"><span>' + lampEsc(title) + '</span><span class="un"></span></span>' + lampBoxChevron(16) + '</button>' +
    '<div class="sb-s"><div><div class="sb-b"></div></div></div>';
  const head = el.querySelector('.sb-h'), words = el.querySelector('.un');
  const box = {
    el: el,
    body: el.querySelector('.sb-b'),
    say: function (t) { if (words.textContent !== t) words.textContent = t; },
    name: function (t) { const n = words.previousSibling; if (n.textContent !== t) n.textContent = t; },
    toggle: function (open) {
      el.toggleAttribute('data-open', open);
      head.setAttribute('aria-expanded', String(open));
    },
    show: function (on) { el.style.display = on ? '' : 'none'; },
    size: function () { lampBoxShade(box, el); }
  };
  head.addEventListener('click', function () {
    const open = !el.hasAttribute('data-open');
    box.toggle(open);
    if (onToggle) onToggle(open);
  });
  return box;
}

// A track of words, for one choice. options: [{ value, word }]. `label` is for a screen reader.
function lampTrackMake(options, label, onPick) {
  const seg = document.createElement('div');
  seg.className = 'sb-t';
  seg.setAttribute('role', 'group');
  seg.setAttribute('aria-label', label);
  seg.dataset.group = label;
  seg._flow = LAMP_TRACK_FLOW;
  options.forEach(function (o, i) {
    const b = document.createElement('div');
    b.className = 'sb-m';
    b.setAttribute('role', 'button');
    b.setAttribute('tabindex', '0');
    b.setAttribute('aria-pressed', 'false');
    b.dataset.i = i;
    b.textContent = o.word;
    seg.appendChild(b);
  });
  const press = function (ev) {
    const b = ev.target.closest && ev.target.closest('.sb-m');
    if (!b || b.getAttribute('aria-disabled') === 'true') return;
    if (b.dataset.kind === 'more') { seg._open = !seg._open; lampModeLayout(seg, seg._open, true); return; }
    onPick(options[b.dataset.i].value);
  };
  seg.addEventListener('click', press);
  seg.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); press(ev); } });
  lampModePress(seg, '.sb-m');
  seg._options = options;
  return seg;
}

// Light the word of `value`, or none.
function lampTrackSet(seg, value) {
  let moved = false;
  (seg._btns || [].slice.call(seg.children)).forEach(function (b) {
    const on = String(seg._options[b.dataset.i].value === value);
    if (b.getAttribute('aria-pressed') !== on) { b.setAttribute('aria-pressed', on); moved = true; }
  });
  // With More, the selected word can be one that was not in view.
  if (moved && seg._more && seg._more.isConnected) lampModeLayout(seg, seg._open, true);
}

// The power switch.
function lampPowerMake(label, onPress) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'sb-p';
  b.setAttribute('role', 'switch');
  b.setAttribute('aria-label', label);
  b.innerHTML = '<i></i><u><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' +
    '<path d="M12 3.6v8"/><path d="M7.1 6.7a7.6 7.6 0 1 0 9.8 0"/></svg></u>';
  b.addEventListener('click', function () { onPress(b.getAttribute('aria-checked') !== 'true'); });
  return b;
}
