// The header of a climate sheet in a room with no temperature reading: the household's fan, or its air
// conditioner. Pictures 5b and 6 of design-docs/fan_sheet_options.html, 25 Dec 2026. They replace the wind icon,
// which said only that there is no reading. With a reading the header is the snowflake or the sun.
//
// Both follow two pictures of the household. The case of the air conditioner is drawn in code. Its air and the fan are
// pictures from Blender (27 Dec 2026):
//   the air   a soft mist (93k-air-plates.js, version C of design-docs/air_blender/). Strands look like hair.
//   the fan   a rotor of frosted glass (93m-fan-plates.js, version A2 of design-docs/fan_blender/). Drawn in code, its
//             blades were flat, and its speed was three thin arcs.
//
// THE FAN (lampHeroFan)
//   off      a dark rotor
//   on       lit and sharp: the fan is on, but it reports that it does not blow now
//   run      a short blur: it blows, and the speed is not known (a fan with only on and off, or Auto)
//   speed    the blur gets longer with `speed`, one of LAMP_FAN_STEPS, from 0.3 (the lowest) to 1 (the highest)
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
// in 94-popup.js). The case of the air conditioner does not fade, and the
// hub of the fan fades only between off and on.

const LAMP_AIR_LIGHT = { quiet: [176, 188, 204], cool: [70, 150, 235], heat: [226, 142, 78] };
// The space from the sheet's right edge that each picture needs. The air conditioner gets smaller for a long title.
// `hub` is the middle of the front of the hub, from the middle of the fan, and its radius.
const LAMP_FAN_HERO = { cx: 101, cy: 71, r: 47, room: 158, hub: [1.1, -0.7, 7] };
// `reach` is the space for the air to the left of the case, in widths of the case. `room` is for the smallest case.
const LAMP_AC_HERO = { right: 62, w: 132, min: 92, y: 38, reach: 0.3, room: 182 };

const lampAirMix = (a, b, t) => a.map((v, k) => Math.round(v + (b[k] - v) * t));
const lampAirBlur = (id, W, sd) => '<filter id="' + id + '" filterUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="220"><feGaussianBlur stdDeviation="' + sd + '"/></filter>';
const lampAirStop = (at, rgb, a) => '<stop offset="' + at + '" stop-color="rgb(' + rgb + ')"' + (a === undefined ? '' : ' stop-opacity="' + a.toFixed(3) + '"') + '/>';
// Two layers of one part: the old state goes and the new one comes. `draw(state, id)` gives the part.
const lampAirFade = (o, draw) => !o.from ? draw(o, o.id + 'n')
  : '<g class="lp-out">' + draw(Object.assign({}, o, o.from), o.id + 'p') + '</g><g class="lp-in">' + draw(o, o.id + 'n') + '</g>';

// ---- the fan

// o: { W, id, state, speed, from: { state, speed } or null }.
function lampHeroFan(o) {
  const F = LAMP_FAN_HERO, P = LAMP_FAN_PLATES, cx = o.W - F.cx, dark = (q) => q.state === 'off' || q.state === 'gone';
  const image = (q, a) => '<image href="' + (dark(q) ? P.off : q.state === 'speed' ? P.speed[LAMP_FAN_STEPS.indexOf(q.speed)] : P[q.state]) + '" x="' + (cx - 1.5 * F.r) + '" y="' + (F.cy - 1.5 * F.r) +
    '" width="' + 3 * F.r + '" height="' + 3 * F.r + '"' + (a || '') + '/>';
  // The hub is the same in every lit state, so it stays while the blades fade.
  const hub = !o.from || dark(o) || dark(o.from) ? '' : '<defs><clipPath id="' + o.id + 'h"><circle cx="' + (cx + F.hub[0]) + '" cy="' + (F.cy + F.hub[1]) + '" r="' + F.hub[2] + '"/></clipPath></defs>' +
    image(o, ' clip-path="url(#' + o.id + 'h)"');
  return { svg: '<svg width="' + o.W + '" height="220" viewBox="0 0 ' + o.W + ' 220"><g' + (o.state === 'gone' ? ' opacity=".45"' : '') + '>' + lampAirFade(o, (q) => image(q)) + hub + '</g></svg>',
    x: cx, y: F.cy, at: dark(o) ? '0,0,0' : LAMP_AIR_LIGHT.quiet.join(',') };
}

// ---- the air conditioner

// The width of the case beside a title that ends at `end`, or 0 when there is no room.
function lampAcHeroWidth(W, end) {
  const A = LAMP_AC_HERO, w = Math.min(A.w, (W - A.right - end) / (1 + A.reach));
  return w >= A.min ? w : 0;
}

// o: { W, id, w (the width of the case), state, rgb, from: { state, rgb } or null }.
function lampHeroAc(o) {
  const A = LAMP_AC_HERO, w = o.w || A.w, h = w * 0.264, x = o.W - A.right - w, y = A.y, u = w / 470, L = y + h, id = o.id, f = (v) => v.toFixed(2), W = [255, 255, 255];
  const S = [150, 152, 170], m = (t) => lampAirMix([22, 23, 30], S, t), X = (a) => f(x + a * u), Y = (b) => f(y + b * u), dark = (s) => s === 'off' || s === 'gone';
  const url = (n) => 'url(#' + id + n + ')', B = (n, a, g) => '<g filter="' + url(n) + '" opacity="' + a + '">' + g + '</g>';
  // Behind the case: the air.
  const air = (q) => {
    if (q.state !== 'on') return '';
    const P = LAMP_AIR_PLATES[Object.keys(LAMP_AIR_LIGHT).find((k) => String(LAMP_AIR_LIGHT[k]) === String(q.rgb))] || LAMP_AIR_PLATES.quiet;
    return '<image href="' + P.src + '" x="' + f(x + P.x * w) + '" y="' + f(L + P.y * w) + '" width="' + f(P.w * w) + '" height="' + f(P.h * w) + '" preserveAspectRatio="none"/>';
  };
  // On the case: the slot's edge, its light and the lamp.
  const slot = (q) => {
    const c = q.rgb, on = !dark(q.state), bar = (a) => '<rect x="' + X(42) + '" y="' + Y(107.5) + '" width="' + f(386 * u) + '" height="' + f(6.4 * u) + '" rx="' + f(3.2 * u) + '" ' + a + '/>';
    return '<rect x="' + X(26) + '" y="' + Y(90) + '" width="' + f(418 * u) + '" height="' + f(21 * u) + '" rx="' + f(9 * u) + '" fill="rgb(6,6,10)" stroke="rgb(' + (on ? lampAirMix(S, c, 0.5) : S) + ')" stroke-opacity=".5" stroke-width=".6"/>' +
      (!on ? '' : B('b', 0.85, bar('fill="rgb(' + c + ')" stroke="rgb(' + c + ')" stroke-width="3"')) + B('a', 0.8, bar('fill="rgb(' + lampAirMix(c, W, 0.4) + ')" stroke="rgb(' + lampAirMix(c, W, 0.3) + ')" stroke-width="1"')) +
        bar('fill="rgb(' + lampAirMix(c, W, 0.86) + ')"') + '<circle cx="' + X(429) + '" cy="' + Y(60) + '" r="4.4" fill="' + url('d') + '"/><circle cx="' + X(429) + '" cy="' + Y(60) + '" r="1.6" fill="rgb(255,247,232)"/>');
  };
  const defs = lampAirBlur(id + 'a', o.W, 1) + lampAirBlur(id + 'b', o.W, 3.4) + lampAirBlur(id + 's', o.W, 5) +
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
  if (isNaN(t) || (pct && !unit.fan.current)) return { state: 'run', speed: 0 };
  // The nearest picture. Two speeds with one picture are one state, so nothing fades between them.
  const v = 0.3 + 0.7 * Math.max(0, Math.min(1, t));
  return { state: 'speed', speed: LAMP_FAN_STEPS.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a) };
}
