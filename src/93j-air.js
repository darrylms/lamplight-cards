// The header of a climate sheet in a room with no temperature reading: the household's fan, or its air
// conditioner. Pictures 5b and 6 of design-docs/fan_sheet_options.html, 25 Dec 2026. They replace the wind icon,
// which said only that there is no reading. With a reading the header is the snowflake or the sun.
//
// Both are traced from two pictures of the household and drawn in code: there is no image file.
//
// THE FAN (lampHeroFan)
//   off      a dark rotor
//   on       lit and sharp: the fan is on, but it reports that it does not blow now
//   run      thin trails: it blows, and the speed is not known (a fan with only on and off, or Auto)
//   speed    the blades smear with `speed`, from 0.3 (the lowest) to 1 (the highest)
// It is silver, as the small fan beside the state is (d-232): a fan does not heat or cool.
//
// THE AIR CONDITIONER (lampHeroAc). The case is the same in every state
//   off      a dark slot and no lamp
//   idle     the slot is lit and there is no air: it is on, but it does not blow now
//   on       the slot is lit and the air flows
// `rgb` is the light: silver for Fan only, Dry and Auto; blue for cooling; the household's orange for heating.
//
// gone       both draw their off picture at 45% (unavailable), as the purifier does.
//
// MOTION. Nothing turns, and nothing moves when the sheet opens. A new state fades in over 0.6 s (lp-in and lp-out
// in 94-popup.js). The case of the air conditioner and the hub of the fan do not fade.

const LAMP_AIR_LIGHT = { quiet: [176, 188, 204], cool: [70, 150, 235], heat: [226, 142, 78] };
// The space from the sheet's right edge that each picture needs. The air conditioner gets smaller for a long title.
const LAMP_FAN_HERO = { cx: 101, cy: 71, r: 47, room: 158 };
const LAMP_AC_HERO = { right: 62, w: 132, min: 92, y: 38, spill: 18 };

const LAMP_FAN_BLADE = 'M-40-20C-150-95-237-190-237-290-237-410-90-498 46-498 130-498 204-460 204-400 204-330 130-290 75-215 45-170 30-130 30-60Z';
const LAMP_FAN_EDGE = 'M-222-215C-232-240-237-265-237-290-237-410-90-498 46-498';

const lampAirMix = (a, b, t) => a.map((v, k) => Math.round(v + (b[k] - v) * t));
const lampAirBlur = (id, W, sd) => '<filter id="' + id + '" filterUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="220"><feGaussianBlur stdDeviation="' + sd + '"/></filter>';
const lampAirStop = (at, rgb, a) => '<stop offset="' + at + '" stop-color="rgb(' + rgb + ')"' + (a === undefined ? '' : ' stop-opacity="' + a.toFixed(3) + '"') + '/>';
// Two layers of one part: the old state goes and the new one comes. `draw(state, id)` gives the part.
const lampAirFade = (o, draw) => !o.from ? draw(o, o.id + 'n')
  : '<g class="lp-out">' + draw(Object.assign({}, o, o.from), o.id + 'p') + '</g><g class="lp-in">' + draw(o, o.id + 'n') + '</g>';

// ---- the fan

// The rotor without its hub: { state, speed } gives its light.
function lampFanRotor(o, id) {
  const F = LAMP_FAN_HERO, cx = o.W - F.cx, k = F.r / 500, c = LAMP_AIR_LIGHT.quiet, W = [255, 255, 255], f = (v) => v.toFixed(2);
  const off = o.state === 'off' || o.state === 'gone', still = off || o.state === 'on', v = still ? 0 : o.state === 'run' ? 0.22 : o.speed;
  const hi = lampAirMix(c, W, 0.45), body = (t) => lampAirMix([30, 31, 40], c, t);
  const box = (n, r, sd) => '<filter id="' + id + n + '" filterUnits="userSpaceOnUse" x="-' + r + '" y="-' + r + '" width="' + 2 * r + '" height="' + 2 * r + '"><feGaussianBlur stdDeviation="' + f(sd) + '"/></filter>';
  const line = (n, xy, stops) => '<linearGradient id="' + id + n + '" gradientUnits="userSpaceOnUse" x1="' + xy[0] + '" y1="' + xy[1] + '" x2="' + xy[2] + '" y2="' + xy[3] + '">' + stops + '</linearGradient>';
  const defs = lampAirBlur(id + 'c', o.W, 11) + lampAirBlur(id + 'b', o.W, 4) + box('i', 560, 38) + box('e', 560, 3 + 13 * v * v) + box('w', 620, 9) +
    '<clipPath id="' + id + 'k"><path d="' + LAMP_FAN_BLADE + '"/></clipPath>' +
    // The body: glass that is darker away from the leading edge. With speed its far side goes into the dark.
    line('f', [-190, -440, 60, -120], lampAirStop(0, body(off ? 0.2 : 0.62)) + lampAirStop(0.45, body(off ? 0.13 : 0.36), 1 - 0.35 * v) + lampAirStop(1, body(off ? 0.07 : 0.22), 1 - 0.8 * v)) +
    line('r', [-240, -400, 170, -230], lampAirStop(0, hi) + lampAirStop(0.6, lampAirMix(c, W, 0.2), 0.62 - 0.4 * v) + lampAirStop(1, c, 0.45 * (1 - v))) +
    line('g', [-230, -200, 40, -500], lampAirStop(0, c, 0) + lampAirStop(0.45, hi) + lampAirStop(1, c, 0.1));
  const url = (n) => 'url(#' + id + n + ')', path = '<path d="' + LAMP_FAN_BLADE + '" ';
  const three = (g, a) => [0, 120, 240].map((r) => '<g transform="rotate(' + f(r + (a || 0)) + ')">' + g + '</g>').join('');
  const blade = path + 'fill="' + url('f') + '"/><g clip-path="' + url('k') + '">' + path + 'fill="none" stroke="' + url('r') + '" stroke-width="' + f(86 + 90 * v) + '" stroke-opacity="' + (off ? 0.16 : 0.85) + '" filter="' + url('i') + '"/></g>' +
    path + 'fill="none" stroke="' + url('r') + '" stroke-width="' + (off ? 8 : 11) + '" stroke-opacity="' + f(off ? 0.38 : 1 - 0.55 * v) + '"/>';
  // The smear: copies of the body behind each blade, and before it at a high speed. The three trails are the edge.
  let smear = '', trails = '';
  if (!still) {
    for (let j = 14; j >= 1; j--) smear += three(path + 'fill="' + url('f') + '" fill-opacity="' + ((0.055 - 0.012 * v) * (1 - j / 15)).toFixed(4) + '"/>', -(14 + 50 * v) * j / 14);
    if (v > 0.4) for (let j = 1; j <= 8; j++) smear += three(path + 'fill="' + url('f') + '" fill-opacity="' + (0.055 * v * (1 - j / 9)).toFixed(4) + '"/>', 40 * v * j / 8);
    [1, 2, 3].forEach((j) => { trails += three('<path d="' + LAMP_FAN_EDGE + '" stroke-opacity="' + f((0.62 - 0.14 * j) * (1 - 0.25 * v)) + '"/>', -(7 + 5 * v) * j); });
  }
  const trail = (w) => '<g fill="none" stroke="' + url('g') + '" stroke-width="' + w + '">' + trails + '</g>';
  const T = '<g transform="translate(' + f(cx) + ' ' + F.cy + ') scale(' + k.toFixed(4) + ')">', rim = three(path + 'fill="none" stroke="' + url('r') + '" stroke-width="22"/>');
  return '<defs>' + defs + '</defs>' +
    (off ? '' : '<g filter="' + url('c') + '" opacity="' + f(0.5 + 0.2 * v) + '">' + T + rim + (v > 0.4 ? '<circle r="430" fill="rgb(' + c + ')" fill-opacity="' + f(0.35 * v) + '"/>' : '') + '</g></g>' +
      '<g filter="' + url('b') + '" opacity="' + f(0.6 - 0.2 * v) + '">' + T + rim + '</g></g>') +
    T + (still ? '' : '<g filter="' + url('w') + '">' + smear + '</g><g filter="' + url('w') + '">' + trail(9) + '</g>' + trail(5)) +
    '<g' + (still ? '' : ' filter="' + url('e') + '"') + '>' + three(blade) + '</g></g>';
}

// o: { W, id, state, speed, from: { state, speed } or null }.
function lampHeroFan(o) {
  const F = LAMP_FAN_HERO, cx = o.W - F.cx, c = LAMP_AIR_LIGHT.quiet, off = o.state === 'off' || o.state === 'gone', id = o.id;
  const body = (t) => lampAirMix([30, 31, 40], c, t);
  const hub = '<defs><radialGradient id="' + id + 'h" cx=".5" cy=".3" r=".8">' + lampAirStop(0, body(off ? 0.3 : 0.5)) + lampAirStop(1, body(0.06)) + '</radialGradient>' +
    '<linearGradient id="' + id + 'm" x1="0" y1="0" x2="0" y2="1">' + lampAirStop(0, body(off ? 0.5 : 1)) + lampAirStop(1, body(off ? 0.28 : 0.5)) + '</linearGradient></defs>' +
    '<g transform="translate(' + cx + ' ' + F.cy + ') scale(' + (F.r / 500).toFixed(4) + ')"><circle r="92" fill="#07070c"/>' +
    '<circle r="84" fill="url(#' + id + 'h)" stroke="rgb(' + lampAirMix(c, [255, 255, 255], 0.2) + ')" stroke-opacity="' + (off ? 0.4 : 0.9) + '" stroke-width="9"/>' +
    '<circle r="56" fill="#0a0a10" fill-opacity=".55"/><circle r="45" fill="url(#' + id + 'm)"/></g>';
  return { svg: '<svg width="' + o.W + '" height="220" viewBox="0 0 ' + o.W + ' 220"><g' + (o.state === 'gone' ? ' opacity=".45"' : '') + '>' + lampAirFade(o, lampFanRotor) + hub + '</g></svg>',
    x: cx, y: F.cy, at: off ? '0,0,0' : c.join(',') };
}

// ---- the air conditioner

const LAMP_AC_FLOWS = [['M128 122C116 176 78 205 34 226-4 243-32 258-60 278', 1], ['M276 122C264 176 228 203 188 224 156 240 134 256 112 274', 0.9],
  ['M394 118C386 172 356 204 318 226 292 240 276 252 262 268', 1], ['M397 122C404 174 428 208 462 232 482 246 500 258 516 272', 0.5]];

// The width of the case beside a title that ends at `end`, or 0 when there is no room.
function lampAcHeroWidth(W, end) {
  const A = LAMP_AC_HERO, w = Math.min(A.w, W - A.right - A.spill - end);
  return w >= A.min ? w : 0;
}

// o: { W, id, w (the width of the case), state, rgb, from: { state, rgb } or null }.
function lampHeroAc(o) {
  const A = LAMP_AC_HERO, w = o.w || A.w, h = w * 0.264, x = o.W - A.right - w, y = A.y, u = w / 470, L = y + h, id = o.id, f = (v) => v.toFixed(2), W = [255, 255, 255];
  const S = [150, 152, 170], m = (t) => lampAirMix([22, 23, 30], S, t), X = (a) => f(x + a * u), Y = (b) => f(y + b * u), dark = (s) => s === 'off' || s === 'gone';
  const url = (n) => 'url(#' + id + n + ')', B = (n, a, g) => '<g filter="' + url(n) + '" opacity="' + a + '">' + g + '</g>';
  // Behind the case: the air.
  const air = (q, i) => {
    if (q.state !== 'on') return '';
    const c = q.rgb, F = (n) => '<g transform="translate(' + f(x) + ' ' + f(y) + ') scale(' + u.toFixed(4) + ')" fill="none" stroke="url(#' + i + 'g)" stroke-linecap="round" stroke-width="' + n + '">' +
      LAMP_AC_FLOWS.map((d) => '<path d="' + d[0] + '" stroke-opacity="' + d[1] + '"/>').join('') + '</g>';
    return '<defs><linearGradient id="' + i + 'g" gradientUnits="userSpaceOnUse" x1="0" y1="122" x2="0" y2="276">' + lampAirStop(0, lampAirMix(c, W, 0.45)) + lampAirStop(0.45, lampAirMix(c, W, 0.12), 0.85) + lampAirStop(1, c, 0) + '</linearGradient>' +
      '<linearGradient id="' + i + 'p" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="' + f(L - 2) + '" y2="' + f(L + 40) + '">' + lampAirStop(0, c, 0.5) + lampAirStop(1, c, 0) + '</linearGradient></defs>' +
      '<path d="M' + X(60) + ' ' + f(L - 2) + 'H' + X(410) + 'L' + X(500) + ' ' + f(L + 40) + 'H' + X(-10) + 'Z" fill="url(#' + i + 'p)" opacity=".62" filter="' + url('c') + '"/>' +
      B('c', 0.7, F(26)) + B('b', 0.62, F(13)) + B('a', 0.5, F(7)) + F(3.6);
  };
  // On the case: the slot's edge, its light and the lamp.
  const slot = (q) => {
    const c = q.rgb, on = !dark(q.state), bar = (a) => '<rect x="' + X(42) + '" y="' + Y(107.5) + '" width="' + f(386 * u) + '" height="' + f(6.4 * u) + '" rx="' + f(3.2 * u) + '" ' + a + '/>';
    return '<rect x="' + X(26) + '" y="' + Y(90) + '" width="' + f(418 * u) + '" height="' + f(21 * u) + '" rx="' + f(9 * u) + '" fill="rgb(6,6,10)" stroke="rgb(' + (on ? lampAirMix(S, c, 0.5) : S) + ')" stroke-opacity=".5" stroke-width=".6"/>' +
      (!on ? '' : B('b', 0.85, bar('fill="rgb(' + c + ')" stroke="rgb(' + c + ')" stroke-width="3"')) + B('a', 0.8, bar('fill="rgb(' + lampAirMix(c, W, 0.4) + ')" stroke="rgb(' + lampAirMix(c, W, 0.3) + ')" stroke-width="1"')) +
        bar('fill="rgb(' + lampAirMix(c, W, 0.86) + ')"') + '<circle cx="' + X(429) + '" cy="' + Y(60) + '" r="4.4" fill="' + url('d') + '"/><circle cx="' + X(429) + '" cy="' + Y(60) + '" r="1.6" fill="rgb(255,247,232)"/>');
  };
  const defs = lampAirBlur(id + 'a', o.W, 1) + lampAirBlur(id + 'b', o.W, 3.4) + lampAirBlur(id + 'c', o.W, 9) + lampAirBlur(id + 's', o.W, 5) +
    '<linearGradient id="' + id + 'f" x1="0" y1="0" x2="0" y2="1">' + lampAirStop(0, m(0.78)) + lampAirStop(0.3, m(0.52)) + lampAirStop(0.68, m(0.34)) + lampAirStop(1, m(0.27)) + '</linearGradient>' +
    '<linearGradient id="' + id + 't" x1="0" y1="0" x2="0" y2="1">' + lampAirStop(0, [214, 216, 232]) + lampAirStop(0.2, [168, 170, 190], 0.6) + lampAirStop(1, [168, 170, 190], 0.18) + '</linearGradient>' +
    '<radialGradient id="' + id + 'd">' + lampAirStop(0, [255, 226, 178], 0.75) + lampAirStop(1, [255, 206, 140], 0) + '</radialGradient>';
  const box = '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" rx="' + f(27 * u) + '" fill="' + url('f') + '"/>' +
    '<rect x="' + f(x + 0.4) + '" y="' + f(y + 0.4) + '" width="' + f(w - 0.8) + '" height="' + f(h - 0.8) + '" rx="' + f(27 * u - 0.4) + '" fill="none" stroke="' + url('t') + '" stroke-width=".8"/>' +
    '<path d="M' + X(20) + ' ' + Y(84) + 'H' + X(450) + '" stroke="#fff" stroke-opacity=".13" stroke-width=".6"/>';
  const g = '<defs>' + defs + '</defs><rect x="' + f(x + 4) + '" y="' + f(y + 9) + '" width="' + f(w - 8) + '" height="' + f(h) + '" rx="9" fill="#000" fill-opacity=".65" filter="' + url('s') + '"/>' +
    lampAirFade(o, air) + box + lampAirFade(o, slot);
  return { svg: '<svg width="' + o.W + '" height="220" viewBox="0 0 ' + o.W + ' 220"><g' + (o.state === 'gone' ? ' opacity=".45"' : '') + '>' + g + '</g></svg>',
    x: x + w * 0.45, y: L + 14, at: dark(o.state) ? '0,0,0' : o.rgb.join(',') };
}

// ---- what to draw

// The air conditioner's state: { state, rgb }. A unit with no report follows the mode that is set.
function lampAcHeroState(unit) {
  const L = LAMP_AIR_LIGHT;
  if (!unit.ok) return { state: 'gone', rgb: L.quiet };
  if (!unit.mode || unit.mode === 'off') return { state: 'off', rgb: L.quiet };
  const heats = unit.heating === true, cools = unit.action === 'cooling', busy = heats || cools || unit.action === 'drying' || unit.action === 'fan';
  const rgb = heats ? L.heat : cools ? L.cool : busy ? L.quiet : unit.mode === 'heat' ? L.heat : unit.mode === 'cool' ? L.cool : L.quiet;
  return { state: busy || unit.action === null ? 'on' : 'idle', rgb: rgb };
}

// The fan's state: { state, speed }, from a record of lampFanUnit (04g-fan.js).
function lampFanHeroState(unit) {
  if (!unit.ok) return { state: 'gone', speed: 0 };
  if (unit.mode === 'off') return { state: 'off', speed: 0 };
  if (unit.action === 'idle' || unit.action === 'off') return { state: 'on', speed: 0 };
  const s = unit.fan ? unit.fan.speeds : [], at = s.indexOf(unit.fan && unit.fan.current), pct = unit.fan && unit.fan.percent;
  const t = pct ? unit.fan.current / 100 : at < 0 || s.length < 2 ? NaN : at / (s.length - 1);
  return isNaN(t) || (pct && !unit.fan.current) ? { state: 'run', speed: 0 } : { state: 'speed', speed: Math.round((0.3 + 0.7 * Math.max(0, Math.min(1, t))) * 50) / 50 };
}
