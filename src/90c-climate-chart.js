// The chart of the climate pop-up's last 24 hours, for lamplight-climate-detail (91-climate-detail.js).
//
// THE DECISION (28 Dec 2026, design-docs/climate_chart_options.html, option 7 "Cause and Effect" with the icons of
// option 11a). The household set the order of what the chart says:
//   1  the room's temperature: the line, in the room's colour, from edge to edge of the sheet
//      the times when a device worked: a bar with the exact start and end, orange for heat and blue for cooling, and
//      a low light that rises from it
//   2  sunrise and sunset, as small suns at their exact times. A lighter shade for the day was distracting
//   3  the weather, in a sentence
//   4  a day that is not usual for the room, in a sentence
//   5  the humidity, when it moved: a second line under the room's, on the same hours. The clock stands under both. Until 1 January 2027
//      the clock stood between the two, and the humidity had a heading in capitals, so one day looked like two charts
//      (design-docs/humidity_chart, option 2 "One Clock")
// The set temperatures are lines of their own, for one device at a time (lampClimateChartSets, 28 Dec 2026). The legend under
// the chart turns them on and off (31 Dec 2026, in 91-climate-detail.js). A chart with the settings of every device was not clear: two heating zones
// at one temperature hide each other, and a radiator beside a heat pump with a range has three lines.
// Until this date (option 2 "Three Answers", 15 Nov 2026) the weather shared the room's scale, so a room's day had 12
// to 17px of the chart's 84px; the band between the two was blue in every room; and the night was a box with a moon.
//
// A finger on the chart reads any moment: lampClimateChartHold.
//
// THE DATA, one object `o` for each function here:
//   W, L, R      the width in px; the space that the words keep at the left; the space after "now" at the right
//   now, hass    hass is optional, as in 91-climate-detail.js
//   pin, pout    the room and the weather: [[time, value]], oldest first. pout can be null
//   line         "r,g,b"
//   spells       [{ a, b, kind: 'heat' | 'cool' }]: the room's
//   own          null, or the spells of the chosen device. The other bars are then quieter
//   sets, of     null, or the settings of the chosen device, from lampClimateChartSets, and its name
//   heat, cool   { light, bar }: the colours of a device at work, each [r, g, b]
//   sun          lampClimateChartSun, or null: no daylight and no icons
//   outside_line true: the weather's line, on a small chart of its own
//   humid        [[time, %]] or null; humidity: 'auto', 'always' or 'never'
//   usual        { hour: the room's mean at that hour in the week before } or null
//   unit         1 for degrees C, 1.8 for degrees F: the size of a degree in the rules below
//   noted        { colder, warmer }: true when a note says it already

const LAMP_CHART_HOUR = 3600000;
const LAMP_CHART_POINTS = 145;      // one each 10 minutes
const LAMP_CHART_H = 192;           // from the top to the foot of the light
const LAMP_CHART_TOP = 40;          // the highest place of the line: the high's label is over it
const LAMP_CHART_BASE = 54;         // the lowest place of the line, from the foot: the low's label is under it
const LAMP_CHART_FOOT = 27;         // the clock and the two suns
const LAMP_CHART_LANE = 70;         // a small chart: its name, its line (26) and the values of its high and its low
const LAMP_CHART_LANE_LINE = 26;    // the height of its line, and the place of the top of it under the name
const LAMP_CHART_LANE_GAP = 6;      // more room over the first one, when a bar of a device stands on the foot
const LAMP_CHART_SPAN = 3.5;        // the smallest scale, in degrees C, so that a steady day looks steady
const LAMP_CHART_HUMID = 10;        // the points of humidity that open the small chart
const LAMP_CHART_USUAL = 1;         // the degrees C from the week before that make a sentence
// The heat of the chart, when the household has no heating_color. It is the light of the design document: the ember of
// the words (232,88,72) looks red as a large light.
const LAMP_CHART_HEAT = { light: [240, 104, 60], bar: [250, 118, 70] };
// The thickness of the room's line, and of the bar. The first build had 1.9 and 3.5: too thick on the household's
// phone (28 Dec 2026).
const LAMP_CHART_LINE = 1;
const LAMP_CHART_BAR = 1.5;         // a little thicker than the line, so that its round ends show
// The halo of the line: the opacity of a wide blur and of a near one. The near one stays faint, so that the line is
// crisp and does not look thicker. They were 0.13 and 0.2 until 31 Dec 2026. The halo says nothing about the room, and the light of now,
// of a device and of the suns does, so the line has only a trace of it (level 3 of design-docs/chart_care/img/line_glow_levels.png).
const LAMP_CHART_HALO = [0.04, 0.16];
// The wash under the line, for depth: ONE gradient from the highest point of the line to the foot, cut off by the line (the
// household's idea, 28 Dec 2026). A fade that starts again at each point of the line had a column of light under each low.
// Its strength at the top, and its curve.
const LAMP_CHART_WASH = 0.22;
const LAMP_CHART_WASH_P = 1.7;
// The light of a device, like the light of the stepper's foot line (18-stepper.js): strong at the bar, with a fast fall.
// [strength, fall in px] for the near part and the far part. The ends of the bar are not tapered as the stepper's are:
// they are the exact times.
const LAMP_CHART_NEAR = [0.32, 1.8];
const LAMP_CHART_FAR = [0.36, 10];
const LAMP_CHART_REACH = 44;        // no light is higher than this over the foot
const LAMP_CHART_UNDER = 14;        // the light under the bars falls faster, and is gone here
const LAMP_CHART_REST = 0.32;       // the strength of the bars of the other devices, while one device is chosen
// The settings: the strength of their light at the line, and its length in px for one target. In a range the light goes
// from one end to the other. The radius of a corner. The strength was 0.2 until 31 Dec 2026: beside the crisp line of the room it was the
// strongest glow on the plot. At 0.09 a range lost its blue, and the space between its ends did not look filled (level 2 of
// design-docs/chart_care/img/set_light_levels.png).
const LAMP_CHART_SET = [0.14, 36];
const LAMP_CHART_ROUND = 7;
// How much of the chart shows at p, 0 to 1 across the 24 hours: the oldest hours fade in from the left.
function lampClimateChartFade(p) { return lampStepSs(-0.03, 0.17, p); }
const LAMP_CHART_EDGE = 4;          // a high or low nearer to the edge has its label only: half its mark was off the screen
const LAMP_CHART_INK = 'rgba(255,255,255,';

function lampChartF(v) { return v.toFixed(1); }
function lampChartMix(a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * t; }); }
function lampChartRgb(a) { return 'rgb(' + a.map(Math.round).join(',') + ')'; }

// The two colours of a device at work, from a household colour "r,g,b".
function lampClimateChartTone(rgb) {
  const c = rgb.split(',').map(Number);
  return { light: c, bar: lampChartMix(c, [255, 255, 255], 0.1) };
}

// The colour of a setting's line.
function lampClimateChartInk(o, kind) { return lampChartRgb(lampChartMix(o[kind].bar, [255, 255, 255], 0.2)); }

// A mean over a window of 2n + 1 points. The points past an end are the mirror of those before it, so that the first and the last
// value do not change: the light at "now" stands at the reading of now.
function lampChartMean(a, n) {
  const e = a.length - 1;
  const at = function (i) { return i < 0 ? 2 * a[0] - a[Math.min(e, -i)] : i > e ? 2 * a[e] - a[Math.max(0, 2 * e - i)] : a[i]; };
  return a.map(function (_, i) {
    let t = 0;
    for (let k = i - n; k <= i + n; k++) t += at(k);
    return t / (2 * n + 1);
  });
}

// ---- the sun -----------------------------------------------------------------------

// Sunrise and sunset in the last 24 hours and near them: { events: [{ t, up }], above }.
// `st` is the state of the sun entity. `hist` is its recorded states, [[time, state]], or null: a change in it is the
// exact time. Without it, and after its end, the next sunrise less a day is used (3 minutes off at most, in spring and
// autumn at 55 degrees north). `above` is the sun now, for a place where it does not rise or set.
function lampClimateChartSun(st, hist, histEnd, now) {
  if (!st || !st.attributes || (st.state !== 'above_horizon' && st.state !== 'below_horizon')) return null;
  const DAY = 24 * LAMP_CHART_HOUR, events = [];
  const rows = (hist || []).filter(function (p) { return p[1] === 'above_horizon' || p[1] === 'below_horizon'; });
  for (let i = 1; i < rows.length; i++) if (rows[i][1] !== rows[i - 1][1]) events.push({ t: rows[i][0], up: rows[i][1] === 'above_horizon' });
  [['next_rising', true], ['next_setting', false]].forEach(function (k) {
    const t = Date.parse(st.attributes[k[0]]);
    for (let d = 0; d <= 2 && !isNaN(t); d++) {
      const e = t - d * DAY;
      // The record does not have what was before its first row: a sun that rose 10 minutes before the chart starts.
      if (rows.length && e >= rows[0][0] && e <= histEnd) continue;
      if (e > now - DAY - 2 * LAMP_CHART_HOUR && e < now + 2 * LAMP_CHART_HOUR) events.push({ t: e, up: k[1] });
    }
  });
  events.sort(function (a, b) { return a.t - b.t; });
  return { events: events, above: st.state === 'above_horizon' };
}

// Sunrise and sunset. x is the moment and hz the horizon. A full disc with rays rises, in yellow (11a). Half a disc sets, in
// coral: the household's own picture (28 Dec 2026), in place of a small disc in rose and violet, where the glow was seen
// before the sun. Both stand on the same thin horizon, which fades at its ends.
// The strength of each glow. The household asked if they were too strong: they are 70% of the first ones, so that the light of a
// device stays the strongest light at the foot. The sunrise has the profile of the sun of the Today pop-up
// (LAMP_SUN_PROFILE), which falls to nothing here: its halo had an edge.
// Less white (31 Dec 2026): the sunrise was the brightest mark on the chart, more than two times the bar of a device. The whole mark at a lower
// opacity looked grey, so its colours go a part of the way to gold and coral, and its glow is lower. [the part, the strength of the glow]:
// [0.45, 0.85] is level 2 of design-docs/chart_care/img/suns_gold_levels.png, and [0.7, 0.7] is level 3.
const LAMP_CHART_SUN = [0.45, 0.85];
const LAMP_CHART_GOLD = [232, 158, 70];
const LAMP_CHART_CORAL = [226, 104, 74];
const LAMP_CHART_RISE_GLOW = 0.46 * LAMP_CHART_SUN[1];
const LAMP_CHART_SET_GLOW = 0.7 * LAMP_CHART_SUN[1];
const LAMP_CHART_SUN_W = 19;   // half the width of a mark
const LAMP_CHART_HORIZON = 20; // half the width of the horizon, with its faded ends
// [px from the middle, opacity]: the horizon.
const LAMP_CHART_HORIZON_FADE = [[0, 1], [10.8, 1], [14.9, 0.63], [17.6, 0.25], [20, 0]];
// [px from the horizon, opacity]: the glow of the sunset.
const LAMP_CHART_SET_FALL = [[0, 0.6], [6, 0.56], [8.5, 0.45], [10.2, 0.308], [11.9, 0.212], [13.6, 0.142], [15.3, 0.092], [17, 0.058], [18.7, 0.034], [20.4, 0.016], [23, 0]];
function lampClimateChartSunMark(up, x, hz, id) {
  const f = lampChartF, n = id + (up ? 'r' : 's') + Math.round(x), L = LAMP_CHART_HORIZON, y = up ? hz - 4.6 : hz + 0.9, R = up ? 4.4 : 8.3, G = up ? 19.5 : 23;
  const stops = function (list) { return list.map(function (z) { return '<stop offset="' + (+z[0]).toFixed(3) + '" stop-color="rgb(' + z[1] + ')" stop-opacity="' + (+z[2]).toFixed(3) + '"/>'; }).join(''); };
  // A colour of the disc or the horizon, with less white.
  const less = function (c) { return lampChartMix(c.split(',').map(Number), up ? LAMP_CHART_GOLD : LAMP_CHART_CORAL, LAMP_CHART_SUN[0]).map(Math.round).join(','); };
  const dull = function (list) { return list.map(function (z) { return [z[0], less(z[1]), z[2]]; }); };
  // A round gradient, or a flat one with its own height.
  const rad = function (m, cy, rx, ry, list) {
    return '<radialGradient id="' + n + m + '" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(' + f(x) + ' ' + f(cy) + ') scale(' + rx + ' ' + ry + ')">' + stops(list) + '</radialGradient>';
  };
  const glow = up ? [[0, 0.95, 1]].concat(LAMP_SUN_PROFILE).map(function (q) { return [q[0], lampChartMix([246, 150, 34], [253, 196, 104], q[2]).map(Math.round).join(','), q[1] * LAMP_CHART_RISE_GLOW * (1 - lampStepSs(0.45, 1, q[0]))]; })
    : LAMP_CHART_SET_FALL.map(function (q) { return [q[0] / G, '255,116,95', q[1] * LAMP_CHART_SET_GLOW]; });
  const fade = LAMP_CHART_HORIZON_FADE.map(function (q) { return [q[0] / L / 2, up ? (q[0] ? '255,200,116' : '255,246,224') : lampChartMix([255, 232, 202], [255, 140, 104], Math.min(1, q[0] / 13)).map(Math.round).join(','), q[1]]; });
  const defs = '<clipPath id="' + n + 'c"><rect x="' + f(x - 30) + '" y="' + f(hz - 30) + '" width="60" height="30"/></clipPath>' +
    rad('g', up ? y : hz, G, G, glow) +
    (up ? rad('w', y, R * 2.1, R * 2.1, dull([[0, '255,255,255', 0.9 * LAMP_CHART_RISE_GLOW], [0.45, '255,240,206', 0.67 * LAMP_CHART_RISE_GLOW], [1, '255,214,140', 0]])) +
        rad('d', y, R, R, dull([[0, '255,255,255', 1], [0.62, '255,252,240', 1], [1, '255,222,150', 1]]))
      : rad('u', hz, 15, 6, [[0, '255,100,85', 0.2 * LAMP_CHART_SET_GLOW], [0.5, '255,100,85', 0.09 * LAMP_CHART_SET_GLOW], [1, '255,100,85', 0]]) +
        rad('d', hz, 15, 6.9, dull([[0, '255,232,204', 1], [0.13, '255,220,184', 1], [0.25, '255,198,152', 1], [0.46, '255,182,135', 1], [0.7, '254,165,124', 1], [1, '253,153,121', 1]]))) +
    '<linearGradient id="' + n + 'h" gradientUnits="userSpaceOnUse" x1="' + f(x - L) + '" x2="' + f(x + L) + '" y1="0" y2="0">' +
    stops(dull(fade.slice().reverse().map(function (q) { return [0.5 - q[0], q[1], q[2]]; }).concat(fade.slice(1).map(function (q) { return [0.5 + q[0], q[1], q[2]]; })))) + '</linearGradient>';
  const disc = function (m, r, cy) { return '<circle cx="' + f(x) + '" cy="' + f(cy) + '" r="' + f(r) + '" fill="url(#' + n + m + ')"/>'; };
  const rays = up ? [-76, -38, 0, 38, 76].map(function (q) {
    const t = q * Math.PI / 180, c = Math.sin(t), e = -Math.cos(t);
    return '<line x1="' + f(x + c * 6.8) + '" y1="' + f(y + e * 6.8) + '" x2="' + f(x + c * 9.4) + '" y2="' + f(y + e * 9.4) +
      '" stroke="rgb(240,186,108)" stroke-opacity=".8" stroke-width="1.2" stroke-linecap="round"/>';
  }).join('') : '';
  return '<defs>' + defs + '</defs>' + (up ? '' : '<ellipse cx="' + f(x) + '" cy="' + f(hz) + '" rx="15" ry="6" fill="url(#' + n + 'u)"/>') +
    '<g clip-path="url(#' + n + 'c)">' + disc('g', G, up ? y : hz) + (up ? disc('w', R * 2.1, y) : '') + disc('d', R, y) + rays + '</g>' +
    '<rect x="' + f(x - L) + '" y="' + f(hz - 0.55) + '" width="' + 2 * L + '" height="1.1" rx=".55" fill="url(#' + n + 'h)"/>';
}

// ---- the line ----------------------------------------------------------------------

// The room's temperature between its readings: a function of the time. A monotone cubic (Fritsch and Butland): it goes through each
// reading, and not past one.
function lampClimateChartThrough(pin) {
  const p = pin.filter(function (q, i) { return !i || q[0] > pin[i - 1][0]; }), n = p.length, m = [];
  for (let i = 0; i < n - 1; i++) m.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]));
  const slope = p.map(function (_, i) {
    if (!i || i === n - 1) return m[i ? n - 2 : 0] || 0;
    return m[i - 1] * m[i] <= 0 ? 0 : 2 * m[i - 1] * m[i] / (m[i - 1] + m[i]);
  });
  let i = 0;
  return function (t) {
    if (t <= p[0][0]) return p[0][1];
    if (t >= p[n - 1][0]) return p[n - 1][1];
    if (p[i][0] > t) i = 0;
    while (p[i + 1][0] < t) i++;
    const h = p[i + 1][0] - p[i][0], u = (t - p[i][0]) / h, v = u * u, w = v * u;
    return (2 * w - 3 * v + 1) * p[i][1] + (w - 2 * v + u) * h * slope[i] + (3 * v - 2 * w) * p[i + 1][1] + (w - v) * h * slope[i + 1];
  };
}

// The room's line. It goes through the high and the low that the labels say, and it ends at the temperature of now.
// Until 31 December 2026 it was a mean over an hour, done twice. In the five rooms it then ended 0.5 to 0.6 degrees below the large
// figure of the sheet while the room became warmer, and it was up to 0.7 degrees from a reading
// (design-docs/chart_care/img/line_now_and_true.png). Now a short mean only takes the corners off the readings.
const LAMP_CHART_FINE = 5;    // steps in one point of the line: 2 minutes
const LAMP_CHART_SOFT = 4;    // half the window of the mean, in those steps. It is done twice: about 15 minutes to each side
function lampClimateChartSeries(o) {
  const H = LAMP_CHART_HOUR, M = (LAMP_CHART_POINTS - 1) * LAMP_CHART_FINE, t0 = o.now - 24 * H, read = lampClimateChartThrough(o.pin), raw = [];
  for (let i = 0; i <= M; i++) raw.push(read(t0 + i * 24 * H / M));
  let hi = o.pin[0], lo = o.pin[0];
  o.pin.forEach(function (p) { if (p[1] > hi[1]) hi = p; if (p[1] < lo[1]) lo = p; });
  let s = lampChartMean(lampChartMean(raw, LAMP_CHART_SOFT), LAMP_CHART_SOFT);
  // The mean makes a high lower and a low higher: pull the line back to the two marks, and keep its end.
  for (let k = 0; k < 4; k++) {
    [hi, lo, o.pin[o.pin.length - 1]].forEach(function (p) {
      const c = Math.round((Math.min(o.now, Math.max(p[0], t0)) - t0) / (24 * H) * M), d = p[1] - s[c];
      if (Math.abs(d) > 0.001) s = s.map(function (v, i) { return v + d * Math.exp(-Math.pow((i - c) / 12, 2)); });
    });
    s = s.map(function (v) { return Math.max(lo[1], Math.min(hi[1], v)); });
  }
  return { s: s.filter(function (_, i) { return i % LAMP_CHART_FINE === 0; }), hi: hi, lo: lo, t0: t0 };
}

function lampClimateChartGeom(o) {
  const N = LAMP_CHART_POINTS, H = LAMP_CHART_H, PW = o.W - o.R, q = lampClimateChartSeries(o), unit = o.unit || 1;
  const tv = [].concat.apply([], (o.sets || []).map(function (e) { return e.pts; })).map(function (p) { return p[1]; }).filter(function (v) { return !isNaN(v); });
  const mn = Math.min.apply(null, tv.concat(q.lo[1])), mx = Math.max.apply(null, tv.concat(q.hi[1]));
  const span = Math.max(LAMP_CHART_SPAN * unit, mx - mn), top = (mn + mx + span) / 2;
  const y = function (v) { return LAMP_CHART_TOP + (top - v) / span * (H - LAMP_CHART_TOP - LAMP_CHART_BASE); };
  const tx = function (t) { return (Math.max(t, q.t0) - q.t0) / (24 * LAMP_CHART_HOUR) * PW; };
  const g = { q: q, t0: q.t0, PW: PW, y: y, tx: tx, xs: q.s.map(function (_, i) { return i / (N - 1) * PW; }), ys: q.s.map(y) };
  // The small charts, between the foot and the clock. A high near the left edge would meet the name: its line then stands lower.
  const hv = (o.humid || []).map(function (p) { return p[1]; }), lanes = [];
  const swing = hv.length > 3 ? Math.max.apply(null, hv) - Math.min.apply(null, hv) : 0;
  if (o.outside_line && o.pout && o.pout.length) lanes.push({ kind: 'outside', name: 'Outside', mark: '°', least: 6 * unit, src: o.pout });
  if (hv.length > 1 && o.humidity !== 'never' && (o.humidity === 'always' || swing >= LAMP_CHART_HUMID)) lanes.push({ kind: 'humidity', name: 'Humidity', mark: '%', least: 12, src: o.humid });
  g.clock = H;
  g.lanes = lanes.map(function (l, i) {
    const q = l.q = lampClimateChartSeries({ now: o.now, pin: l.src }), mid = (q.hi[1] + q.lo[1]) / 2, h = LAMP_CHART_LANE_LINE, range = Math.max(l.least, q.hi[1] - q.lo[1]);
    const low = tx(q.hi[0]) - 16 < o.L + lampClimateDetailTextW(l.name) * 1.1 + 8 ? 12 : 0;
    l.y = g.clock + (!i && (o.spells || []).length ? LAMP_CHART_LANE_GAP : 0);
    l.at = function (v) { return l.y + h + low + h * (0.5 - (v - mid) / range); };
    g.clock = l.y + LAMP_CHART_LANE + low;
    return l;
  });
  g.H = g.clock + LAMP_CHART_FOOT;
  return g;
}

// The color of a small chart. The humidity keeps its cyan: a paler blue looks like the cooling.
function lampChartLaneInk(kind) { return kind === 'humidity' ? LAMP_MEANINGS.comfort.humid : '190,200,216'; }

// The height of the line at x, and the temperature there.
function lampClimateChartOn(g, x, a) {
  const i = Math.max(0, Math.min(LAMP_CHART_POINTS - 1.001, x / g.PW * (LAMP_CHART_POINTS - 1))), k = Math.floor(i);
  return a[k] + (a[k + 1] - a[k]) * (i - k);
}
function lampClimateChartY(g, x) { return lampClimateChartOn(g, x, g.ys); }

// The parts of the spells `all` that are not in `own`. A rest of less than a minute is the end of the same spell.
function lampClimateChartRest(all, own) {
  return own.reduce(function (left, q) {
    return [].concat.apply([], left.map(function (p) {
      if (p.kind !== q.kind || q.b <= p.a || q.a >= p.b) return [p];
      return [{ a: p.a, b: q.a, kind: p.kind }, { a: q.b, b: p.b, kind: p.kind }].filter(function (r) { return r.b - r.a >= 60000; });
    }));
  }, all);
}

// The bars of the devices: [{ kind, x0, x1, y, rest }]. While one device heats and another cools, the cooling's bar is
// above the heating's. `rest` is true for the bars of the other devices, while one is chosen.
function lampClimateChartBars(o, g) {
  const all = o.spells || [], heats = all.filter(function (q) { return q.kind === 'heat'; });
  const bar = function (rest) {
    return function (p) {
      const both = p.kind === 'cool' && heats.some(function (q) { return q.a < p.b && q.b > p.a; }), x0 = g.tx(p.a), x1 = g.tx(Math.min(p.b, o.now));
      return { kind: p.kind, x0: x0, x1: Math.max(x0 + 2.5, x1), y: LAMP_CHART_H - LAMP_CHART_BAR * (both ? 2 : 1) - (both ? 2 : 0), rest: rest, gone: x1 <= 0 };
    };
  };
  return (o.own ? lampClimateChartRest(all, o.own).map(bar(true)).concat(o.own.map(bar(false))) : all.map(bar(false)))
    .filter(function (b) { return !b.gone; });
}

// A smooth path through the points.
function lampClimateChartCurve(xs, ys) {
  const f = lampChartF, n = xs.length;
  let d = 'M' + f(xs[0]) + ' ' + f(ys[0]);
  for (let i = 0; i < n - 1; i++) {
    const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 2);
    d += 'C' + f(xs[i] + (xs[i + 1] - xs[a]) / 6) + ' ' + f(ys[i] + (ys[i + 1] - ys[a]) / 6) + ' ' +
      f(xs[i + 1] - (xs[b] - xs[i]) / 6) + ' ' + f(ys[i + 1] - (ys[b] - ys[i]) / 6) + ' ' + f(xs[i + 1]) + ' ' + f(ys[i + 1]);
  }
  return d;
}

// ---- the settings of one device ------------------------------------------------------

// What the chosen device was set to: [{ word, kind, side, pts }], pts is [[time, value]] with NaN where it had no such
// setting. `rows` is { id: rows } of lampClimateHistoryRows, of one device or of TRVs that are set together: their mean.
//   word  'set' for one target, 'heat' and 'cool' for the two ends of a range
//   kind  the colour: one target is blue while the device is set to cool. `cools` says it for a mode that does not
//   side  where its light goes: 1 down, -1 up. In a range the light goes in; else, to the side that the device works from
function lampClimateChartSets(rows, cools) {
  const cold = function (r) { return r.mode === 'cool' || r.action === 'cooling' || (r.mode !== 'heat' && LAMP_HEAT_ACTIONS.indexOf(r.action) < 0 && cools); };
  const one = function (blue) {
    const q = {};
    Object.keys(rows).forEach(function (id) { q[id] = rows[id].map(function (r) { return cold(r) === blue ? r : Object.assign({}, r, { target: NaN }); }); });
    return lampClimateTargetSeries(q);
  };
  return [{ word: 'heat', kind: 'heat', side: -1, pts: lampClimateTargetSeries(rows, 'low') }, { word: 'cool', kind: 'cool', side: 1, pts: lampClimateTargetSeries(rows, 'high') },
    { word: 'set', kind: 'heat', side: 1, pts: one(false) }, { word: 'set', kind: 'cool', side: -1, pts: one(true) }]
    .filter(function (e) { return e.pts.some(function (p) { return !isNaN(p[1]); }); });
}

// The levels of a setting: [{ v, x0, x1, y, first, last }]. Each starts at the moment of the change.
function lampClimateChartLevels(pts, g) {
  const lv = [];
  pts.forEach(function (e, i) {
    const x0 = g.tx(e[0]), x1 = i + 1 < pts.length ? g.tx(pts[i + 1][0]) : g.PW, z = lv[lv.length - 1];
    if (isNaN(e[1]) || x1 - x0 < 0.5) return;
    if (z && z.v === e[1] && x0 - z.x1 < 0.6) z.x1 = x1; else lv.push({ v: e[1], x0: x0, x1: x1, y: g.y(e[1]) });
  });
  lv.forEach(function (z) { z.first = z.x0 < 2; z.last = z.x1 > g.PW - 1; });
  return lv;
}

// The levels that touch, as one line: [{ lv, x0, x1, steps: [{ x, a, b, r }] }]. A step has round corners.
function lampClimateChartJoin(lv) {
  const runs = [];
  lv.forEach(function (z) {
    const r = runs[runs.length - 1], p = r && r.lv[r.lv.length - 1];
    if (!r || z.x0 - p.x1 > 0.6) { runs.push({ lv: [z], x0: z.x0, x1: z.x1, steps: [] }); return; }
    r.steps.push({ x: z.x0, a: p.y, b: z.y, r: Math.min(LAMP_CHART_ROUND, Math.abs(z.y - p.y) / 2, (p.x1 - p.x0) / (p === r.lv[0] ? 1 : 2), (z.x1 - z.x0) / 2) });
    r.lv.push(z); r.x1 = z.x1;
  });
  return runs;
}

// The line of a run, as an SVG path.
function lampClimateChartRunPath(r, f) {
  let d = 'M' + f(r.x0) + ' ' + f(r.lv[0].y);
  r.steps.forEach(function (p) {
    const k = p.b > p.a ? 1 : -1;
    d += 'H' + f(p.x - p.r) + 'Q' + f(p.x) + ' ' + f(p.a) + ' ' + f(p.x) + ' ' + f(p.a + k * p.r) + 'V' + f(p.b - k * p.r) + 'Q' + f(p.x) + ' ' + f(p.b) + ' ' + f(p.x + p.r) + ' ' + f(p.b);
  });
  return d + 'H' + f(r.x1);
}

// For one column of the picture: a function that gives the distance from a point to the line of a run. It is negative on
// the side with no light. Only the parts of the line that are near the column count.
function lampClimateChartRunFar(r, x, side, reach) {
  const flat = [], up = [], arc = [];
  let y0 = r.lv[r.lv.length - 1].y;
  r.lv.forEach(function (z, i) {
    const a = i ? z.x0 + r.steps[i - 1].r : -1e5, b = i < r.steps.length ? z.x1 - r.steps[i].r : 1e5, dx = Math.max(0, a - x, x - b);
    if (dx < reach) flat.push([dx, z.y]);
    if (x >= (i ? z.x0 : -1e5) && x < (i < r.steps.length ? z.x1 : 1e5)) y0 = z.y;
  });
  r.steps.forEach(function (p) {
    const k = p.b > p.a ? 1 : -1, q = p.r;
    if (Math.abs(x - p.x) > reach) return;
    up.push([Math.abs(x - p.x), Math.min(p.a, p.b) + q, Math.max(p.a, p.b) - q]);
    arc.push([x - p.x + q, p.a + k * q, q], [x - p.x - q, p.b - k * q, q]);
    if (x > p.x - q && x < p.x) y0 = p.a + k * (q - Math.sqrt(q * q - Math.pow(x - p.x + q, 2)));
    if (x >= p.x && x < p.x + q) y0 = p.b - k * (q - Math.sqrt(q * q - Math.pow(p.x + q - x, 2)));
    arc[arc.length - 2][3] = [1, -k]; arc[arc.length - 1][3] = [-1, k];
  });
  return function (y) {
    let d = 1e10;
    for (const p of flat) d = Math.min(d, p[0] * p[0] + (y - p[1]) * (y - p[1]));
    for (const p of up) { const e = Math.max(0, p[1] - y, y - p[2]); d = Math.min(d, p[0] * p[0] + e * e); }
    d = Math.sqrt(d);
    for (const p of arc) { const e = y - p[1]; if (p[0] * p[3][0] >= 0 && e * p[3][1] >= 0) d = Math.min(d, Math.abs(Math.sqrt(p[0] * p[0] + e * e) - p[2])); }
    return (y - y0) * side >= 0 ? d : -d;
  };
}

// ---- the light of the chart ----------------------------------------------------------

// The wash under the room's line, the light of a device at work and the light of the settings. A canvas with a small random
// step in the alpha: a CSS or SVG gradient this faint shows bands on a phone (10-wash.js).
function lampClimateChartPaint(cv, o, g) {
  const ctx = cv.getContext && cv.getContext('2d');
  if (!ctx) return;
  // Two pixels for each px is enough for a soft light, and a third would double the work.
  const dpr = Math.min(2, window.devicePixelRatio || 1), CH = LAMP_CHART_H, W = Math.round(o.W * dpr), H = Math.round((CH + LAMP_CHART_UNDER) * dpr), ss = lampStepSs, mix = lampChartMix;
  cv.width = W;
  cv.height = H;
  const im = ctx.createImageData(W, H), D = im.data, own = o.line.split(',').map(Number), N = LAMP_CHART_NEAR, F = LAMP_CHART_FAR;
  const bars = lampClimateChartBars(o, g), deep = { heat: mix(o.heat.light, [0, 0, 0], 0.22), cool: mix(o.cool.light, [0, 0, 0], 0.22) };
  const top = Math.min.apply(null, g.ys), foot = CH - 6;
  const soft = (o.sets || []).map(function (e) { return { word: e.word, kind: e.kind, side: e.side, runs: lampClimateChartJoin(lampClimateChartLevels(e.pts, g)) }; });
  // Where one kind of setting follows another at once, the two lights cross. Beside a time with no setting, a light goes out.
  const meets = function (e, x, end) { return soft.some(function (q) { return q !== e && q.runs.some(function (r) { return Math.abs((end ? r.x0 : r.x1) - x) < 0.6; }); }); };
  soft.forEach(function (e) { e.runs.forEach(function (r) { r.m0 = meets(e, r.x0, 0); r.m1 = meets(e, r.x1, 1); }); });
  // The highest place of a setting: no light is over it, except the light that goes up from a target that cools.
  const high0 = Math.min.apply(null, [CH].concat([].concat.apply([], soft.map(function (e) { return [].concat.apply([], e.runs.map(function (r) { return r.lv.map(function (z) { return z.y - (e.side < 0 && e.word === 'set' ? LAMP_CHART_SET[1] : 0); }); })); }))));
  for (let px = 0; px < W; px++) {
    const x = px / dpr, yr = lampClimateChartY(g, x);
    const side = lampClimateChartFade(Math.min(1, x / g.PW)), ends = side * (1 - ss(g.PW - 22, o.W - 3, x)), past = Math.max(0, x - g.PW);
    // The light of each run in this column: [{ e, k, far }], k is its strength here.
    const lit = [];
    soft.forEach(function (e) { e.runs.forEach(function (r) {
      const a = r.x0 < 2 ? 1 : r.m0 ? ss(r.x0 - 7, r.x0 + 7, x) : ss(r.x0 - 1, r.x0 + 12, x), b = r.x1 > g.PW - 1 ? 1 : 1 - (r.m1 ? ss(r.x1 - 7, r.x1 + 7, x) : ss(r.x1 - 12, r.x1 + 1, x));
      if (a * b > 0) lit.push({ e: e, k: a * b, far: lampClimateChartRunFar(r, x, e.side, e.word === 'set' ? LAMP_CHART_SET[1] : 1e5) });
    }); });
    const low = lit.find(function (q) { return q.e.word === 'heat'; }), high = lit.find(function (q) { return q.e.word === 'cool'; });
    const near = bars.filter(function (b) { return x > b.x0 - 80 && x < b.x1 + 80; });
    const edge = side * (1 - ss(g.PW - 16, g.PW + 5, x)), from = lit.length ? Math.min(yr, high0) : yr;
    for (let py = Math.max(0, Math.floor((from - 1) * dpr)); py < H; py++) {
      const y = py / dpr, u = Math.max(0, (y - top) / (foot - top));
      let r = own[0], gr = own[1], b = own[2], a = 0;
      if (y >= yr && u < 1) a = LAMP_CHART_WASH * Math.pow(1 - u, LAMP_CHART_WASH_P) * ends * (past ? ss(0, past * 2, y - yr) : 1);
      for (const q of lit) q.d = q.far(y);
      for (const q of lit) {
        // One target: a short light. A range: the two lights share the way from one end to the other.
        const one = q.e.word === 'set', two = q === low ? high : q === high ? low : null, L = one || !two ? LAMP_CHART_SET[1] : Math.max(1, q.d + two.d);
        if (q.d < 0 || q.d > L || (two && two.d < 0)) continue;
        const l = LAMP_CHART_SET[0] * (one ? 0.75 : 1) * q.k * Math.pow(1 - q.d / L, one ? 2.4 : 1.8) * edge * Math.min(1, q.d + 0.5);
        if (l <= 0) continue;
        const c = o[q.e.kind].light, k = l / (a + l);
        r += (c[0] - r) * k; gr += (c[1] - gr) * k; b += (c[2] - b) * k;
        a = Math.min(0.8, a + l * (1 - a));
      }
      if (near.length && CH - y < LAMP_CHART_REACH && y > yr - 1) {
        // Each bar is a line of light: a point gets light from the part of the bar that it can see. So the light has round
        // shoulders, a short run has a small light, and the lights of two near runs join.
        let heat = 1, cool = 1, v = 99;
        for (const p of near) {
          const up = p.y - y, d = up > 0 ? up : Math.max(0, y - p.y - LAMP_CHART_BAR) * 1.8, e = d + 0.8, see = (Math.atan((p.x1 - x) / e) + Math.atan((x - p.x0) / e)) / Math.PI;
          if (see <= 0.004) continue;
          const l = 1 - see * (p.rest ? LAMP_CHART_REST : 1) * (N[0] * Math.exp(-d / N[1]) + F[0] * Math.exp(-d / F[1]));
          if (p.kind === 'heat') heat *= l; else cool *= l;
          v = Math.min(v, d);
        }
        const l = (1 - heat * cool) * side * ss(-1, 12, y - yr) * ss(0, 6, LAMP_CHART_REACH - CH + y) * (1 - ss(CH + 4, CH + LAMP_CHART_UNDER, y));
        if (l > 0) {
          // Deeper in colour, higher up.
          const k = (1 - cool) / (2 - heat - cool), t = 1 - Math.exp(-v / 7), at = l / (a + l), H0 = o.heat.light, C0 = o.cool.light, H1 = deep.heat, C1 = deep.cool;
          const of = function (i) { const h = H0[i] + (H1[i] - H0[i]) * t; return h + (C0[i] + (C1[i] - C0[i]) * t - h) * k; };
          r += (of(0) - r) * at; gr += (of(1) - gr) * at; b += (of(2) - b) * at;
          a = Math.min(0.8, a + l);
        }
      }
      if (a <= 0) continue;
      const i = (py * W + px) * 4;
      D[i] = r;
      D[i + 1] = gr;
      D[i + 2] = b;
      D[i + 3] = a * 255 + (Math.random() + Math.random() - 1) * 1.1;
    }
  }
  ctx.putImageData(im, 0, 0);
}

// ---- the closed day ------------------------------------------------------------------

// Is the day open on this phone? With a value, remember it. One answer for all the rooms (5D, 29 December 2026). With no store
// (a private window) the answer lasts as long as the page.
const LAMP_CLIMATE_DAY_STORE = 'lamplight-climate-day';
let lampClimateDayIs = null;
function lampClimateDayOpen(set) {
  try {
    if (set !== undefined) { lampClimateDayIs = set; localStorage.setItem(LAMP_CLIMATE_DAY_STORE, set ? 'open' : 'closed'); }
    else if (lampClimateDayIs === null) lampClimateDayIs = localStorage.getItem(LAMP_CLIMATE_DAY_STORE) === 'open';
  } catch (e) { /* no store */ }
  return !!lampClimateDayIs;
}

// What the closed row shows, from { now, hass, pin, line, spells, unit }: { words, svg }. The words are the lowest and the highest,
// then how long a device worked. They read the same for one long run and for twelve short ones. The line is 120px wide and has
// the light of the chart's, with no bars: at this size they said nothing that the words do not.
const LAMP_CHART_DAY = { w: 120, h: 34, pad: 5, span: 1.4 };
function lampClimateChartDay(o) {
  const hass = o.hass, q = lampClimateChartSeries(o), S = LAMP_CHART_DAY, f = lampChartF, n = function (v) { return lampDisplayNum(hass, v, 1); };
  const lo = n(q.lo[1]), hi = n(q.hi[1]), words = [(lo === hi ? lo : lo + '–' + hi) + '°'];
  [['heat', 'heating'], ['cool', 'cooling']].forEach(function (k) {
    const ms = (o.spells || []).reduce(function (a, p) { return p.kind === k[0] ? a + Math.max(0, Math.min(p.b, o.now) - Math.max(p.a, q.t0)) : a; }, 0);
    if (ms < 30000) return;
    const m = Math.max(1, Math.round(ms / 60000)), h = Math.round(m / 30) / 2;
    words.push(k[1] + ' ' + (h >= 23.5 ? 'all day' : m < 60 ? m + '\u00a0min' : lampDisplayNum(hass, Math.floor(h), 0) + (h % 1 ? '½' : '') + '\u00a0h'));
  });
  const s = q.s.filter(function (_, i) { return i % 3 === 0; }), mn = Math.min.apply(null, s), mx = Math.max.apply(null, s), span = Math.max(mx - mn, S.span * (o.unit || 1));
  const xs = s.map(function (_, i) { return i / (s.length - 1) * S.w; }), ys = s.map(function (v) { return S.pad + (S.h - 2 * S.pad) * (0.5 - (v - (mn + mx) / 2) / span); });
  const d = lampClimateChartCurve(xs, ys), y1 = ys[ys.length - 1], id = 'lamp-day-' + (++lampHeatMarkCount), c = 'rgb(' + o.line + ')', B = 'y="-10" height="' + (S.h + 30) + '"';
  const svg = '<svg class="dl" width="' + S.w + '" height="' + (S.h + 8) + '" aria-hidden="true"><defs>' +
    '<linearGradient id="' + id + 'w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c + '" stop-opacity=".26"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></linearGradient>' +
    '<linearGradient id="' + id + 'f"><stop offset="0" stop-color="#000"/><stop offset=".16" stop-color="#fff"/></linearGradient>' +
    '<mask id="' + id + 'm" maskUnits="userSpaceOnUse" x="0" width="' + S.w + '" ' + B + '><rect x="0" width="' + S.w + '" ' + B + ' fill="url(#' + id + 'f)"/></mask>' +
    '<filter id="' + id + 'b" filterUnits="userSpaceOnUse" x="-12" width="' + (S.w + 24) + '" ' + B + '><feGaussianBlur stdDeviation="3"/></filter></defs>' +
    '<g mask="url(#' + id + 'm)"><path d="' + d + 'L' + S.w + ' ' + S.h + 'L0 ' + S.h + 'Z" fill="url(#' + id + 'w)"/>' +
    '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="4" opacity=".3" filter="url(#' + id + 'b)"/><path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="1.25"/></g>' +
    '<circle cx="' + S.w + '" cy="' + f(y1) + '" r="5" fill="' + c + '" opacity=".5" filter="url(#' + id + 'b)"/><circle cx="' + S.w + '" cy="' + f(y1) + '" r="2" fill="#fff"/></svg>';
  return { words: words, svg: svg };
}

// ---- the words ---------------------------------------------------------------------

function lampClimateChartLong(ms, hass) {
  const m = Math.max(1, Math.round(ms / 60000));
  if (m < 60) return m + (m === 1 ? ' minute' : ' minutes');
  const h = Math.round(m / 30) / 2;
  return lampDisplayNum(hass, Math.floor(h), 0) + (h % 1 ? '½' : '') + (h === 1 ? ' hour' : ' hours');
}

// The facts under the chart, in the household's order: [{ k, b, t, more }]. `k` is the quiet name, `b` the value, `t` the words after
// it, and `more` a second line in small type. Until 1 January 2027 each was a sentence with a bold start. The bold part was a state, a
// name or a comparison, so the eye had no column to read (design-docs/chart_words, option 3).
// A device with no set temperature has no line here: the legend says it (_paintKey), and its row over the chart says why.
function lampClimateChartSay(o, g) {
  const out = [], hass = o.hass, unit = o.unit || 1, n0 = function (v) { return lampDisplayNum(hass, Math.round(v), 0) + '°'; };
  [['heat', 'Heating'], ['cool', 'Cooling']].forEach(function (k) {
    const ms = (o.spells || []).reduce(function (a, p) { return p.kind === k[0] ? a + Math.max(0, Math.min(p.b, o.now) - Math.max(p.a, g.t0)) : a; }, 0);
    if (ms >= 30000) out.push({ k: k[1], b: lampClimateChartLong(ms, hass) });
  });
  // Two lines with the same time are one (29 December 2026).
  if (out.length === 2 && out[0].b === out[1].b) out.splice(0, 2, { k: 'Heating and cooling', b: out[0].b });
  if (o.pout && o.pout.length) {
    const v = o.pout[o.pout.length - 1][1], d = Math.round(o.pin[o.pin.length - 1][1]) - Math.round(v);
    const tr = v - lampClimateDetailAt(o.pout, o.now - 3 * LAMP_CHART_HOUR);
    out.push({ k: 'Outside', b: n0(v) + (Math.abs(tr) >= unit ? ' and ' + (tr > 0 ? 'rising' : 'falling') : ''),
      more: d ? n0(Math.abs(d)) + ' ' + (d > 0 ? 'cooler' : 'warmer') + ' than in here' : 'The same as in here' });
  }
  if (o.usual) {
    let sum = 0, n = 0;
    g.q.s.forEach(function (v, i) {
      const u = o.usual[lampWall(hass, g.t0 + i / (LAMP_CHART_POINTS - 1) * 24 * LAMP_CHART_HOUR).h];
      if (u !== undefined) { sum += v - u; n++; }
    });
    const m = n ? sum / n : 0, said = o.noted && (m > 0 ? o.noted.warmer : o.noted.colder);
    if (!said && Math.abs(m) >= LAMP_CHART_USUAL * unit) out.push({ k: 'On average', b: lampDisplayNum(hass, Math.abs(m), 1) + '° ' + (m > 0 ? 'warmer' : 'cooler'), t: 'than usual' });
  }
  return out;
}

// The same facts as two columns: the names, then the values.
function lampClimateChartSayHtml(rows) {
  return rows.length ? '<dl class="cd-says">' + rows.map(function (r) {
    return '<dt>' + lampEsc(r.k) + '</dt><dd><b>' + lampEsc(r.b) + '</b>' + (r.t ? ' ' + lampEsc(r.t) : '') + (r.more ? '<span>' + lampEsc(r.more) + '</span>' : '') + '</dd>';
  }).join('') + '</dl>' : '';
}

// The chart in words, for a screen reader.
function lampClimateChartAria(o, g) {
  const set = lampClimateChartSetAt(o, o.now);
  const n1 = function (v) { return lampDisplayNum(o.hass, v, 1) + '°'; }, hm = function (t) { return lampTime(o.hass, new Date(t)); };
  return 'The last 24 hours. ' + (n1(g.q.hi[1]) === n1(g.q.lo[1]) ? n1(g.q.hi[1]) + ' all day.' : 'High ' + n1(g.q.hi[1]) + ' at ' + hm(g.q.hi[0]) + ', low ' + n1(g.q.lo[1]) + ' at ' + hm(g.q.lo[0]) + '.') +
    (o.sun ? o.sun.events.filter(function (e) { return e.t > g.t0 && e.t < o.now; }).map(function (e) { return ' ' + (e.up ? 'Sunrise ' : 'Sunset ') + hm(e.t) + '.'; }).join('') : '') + (set ? ' ' + lampEsc(o.of || '') + ': set to ' + set + '°.' : '') +
    g.lanes.map(function (l) { const n = function (v) { return lampDisplayNum(o.hass, Math.round(v), 0) + l.mark; }; return ' ' + l.name + ' ' + n(l.q.lo[1]) + ' to ' + n(l.q.hi[1]) + '.'; }).join('');
}

// ---- the chart ---------------------------------------------------------------------

let LAMP_CHART_SEQ = 0;

// Returns { html, g }. The canvas in the html is empty: lampClimateChartPaint draws it.
function lampClimateChart(o) {
  const g = lampClimateChartGeom(o), H = LAMP_CHART_H, INK = LAMP_CHART_INK, f = lampChartF, ss = lampStepSs, tw = lampClimateDetailTextW, id = 'lcc' + (++LAMP_CHART_SEQ);
  const hm = function (t) { return lampTime(o.hass, new Date(t)); };
  const line = lampClimateChartCurve(g.xs, g.ys), own = o.line.split(',').map(Number), last = g.ys[g.ys.length - 1];
  const halo = 'style="text-shadow:0 0 3px rgba(14,16,24,.75),0 1px 2px rgba(14,16,24,.5);font-variant-numeric:tabular-nums"';
  const text = function (x, y, t, anchor, ink) {
    return '<text x="' + f(x) + '" y="' + f(y) + '" font-size="11" text-anchor="' + anchor + '" fill="' + INK + ink + ')" ' + halo + '>' + t + '</text>';
  };
  let s = '';

  // Sunrise and sunset: a dotted line at the moment, the mark on the horizon, and the time on the night's side of it.
  // In a short night a time would meet the other mark: it then takes the day's side, else there is only its mark.
  const marks = [], free = function (a, b) { return !marks.some(function (m) { return a < m[1] + 5 && b > m[0] - 5; }); };
  const suns = (o.sun ? o.sun.events : []).filter(function (e) { return e.t > g.t0 + 20 * 60000 && e.t < o.now - 20 * 60000; });
  suns.forEach(function (e) {
    const others = suns.filter(function (q) { return q !== e; }).map(function (q) { return [g.tx(q.t) - LAMP_CHART_SUN_W, g.tx(q.t) + LAMP_CHART_SUN_W]; });
    const x = g.tx(e.t), txt = hm(e.t), w = tw(txt) + 4, M = LAMP_CHART_SUN_W;
    const places = [e.up ? -1 : 1, e.up ? 1 : -1, 0].map(function (side) {
      const l = M + (side < 0 ? w : 0), r = M + (side > 0 ? w : 0), at = Math.min(Math.max(x, 8 + l), o.W - 6 - r);
      return { side: side, x: at, a: at - l, b: at + r };
    });
    const p = places.find(function (q) { return free(q.a, q.b) && !others.some(function (m) { return q.a < m[1] + 3 && q.b > m[0] - 3; }); }) || places[2];
    s += lampClimateChartSunMark(e.up, p.x, g.clock + 19.5, id) + (p.side ? text(p.x + p.side * (M + 4), g.clock + 20, txt, p.side < 0 ? 'end' : 'start', '.82') : '');
    marks.push([p.a, p.b]);
  });

  // The clock: midnight first, then noon, then 18:00 and 06:00, where the two suns leave room.
  const w0 = lampWall(o.hass, g.t0), hours = [];
  for (let t = lampZoneDate(o.hass, w0.y, w0.mo, w0.d, w0.h, 0, 0).getTime(); t < o.now; t += LAMP_CHART_HOUR) {
    const h = lampWall(o.hass, t).h;
    if (t > g.t0 && h % 6 === 0) hours.push([t, h]);
  }
  hours.sort(function (a, b) { return a[1] % 12 - b[1] % 12 || a[1] - b[1]; }).forEach(function (q) {
    const x = g.tx(q[0]), t = q[1] ? lampHourTick(o.hass, new Date(q[0])) : 'midnight', w = tw(t) / 2;
    if (x - w < Math.min(14, o.L) || x + w > o.W - 10 || !free(x - w, x + w)) return;
    marks.push([x - w, x + w]);
    s += text(x, g.clock + 20, t, 'middle', '.5');
  });

  // A device at work: the bar, with round ends and a small light of its own.
  lampClimateChartBars(o, g).forEach(function (b) {
    const r = '<rect x="' + f(b.x0) + '" y="' + f(b.y) + '" width="' + f(b.x1 - b.x0) + '" height="' + LAMP_CHART_BAR + '" rx="' + LAMP_CHART_BAR / 2 + '" fill="' + lampChartRgb(lampChartMix((b.kind === 'cool' ? o.cool : o.heat).bar, [255, 255, 255], 0.18)) + '"';
    s += r + ' mask="url(#' + id + 'e)"' + (b.rest ? ' fill-opacity="' + LAMP_CHART_REST + '" data-rest' : '') + ' data-spell="' + b.kind + '"/>';
  });

  // The settings of the chosen device, between the halo of the room's line and the line itself: the room's line is the
  // first thing to see, and its light does not colour them.
  const ends = (o.sets || []).map(function (e) {
    return { word: e.word, kind: e.kind, ink: lampClimateChartInk(o, e.kind), lv: lampClimateChartLevels(e.pts, g) };
  });
  // One line for each colour: when one target becomes a range, the line of the same colour goes on.
  let aims = '';
  ['heat', 'cool'].forEach(function (kind) {
    const mine = ends.filter(function (e) { return e.kind === kind; }), lv = [].concat.apply([], mine.map(function (e) { return e.lv; })).sort(function (a, b) { return a.x0 - b.x0; });
    lampClimateChartJoin(lv).forEach(function (r) {
      aims += '<path data-target="' + kind + '" d="' + lampClimateChartRunPath(r, f) + '" fill="none" mask="url(#' + id + 'm)" stroke="' + mine[0].ink + '" stroke-opacity=".66" stroke-linecap="round"/>';
    });
  });

  // The line. The oldest hours are quieter.
  const st = [];
  for (let i = 0; i <= 24; i++) {
    const p = i / 24;
    st.push('<stop offset="' + p.toFixed(4) + '" stop-color="rgb(' + o.line + ')" stop-opacity="' + lampClimateChartFade(p).toFixed(3) + '"/>');
  }
  const stroke = '<path fill="none" stroke="url(#' + id + 's)" stroke-linecap="round" stroke-linejoin="round" d="' + line + '"';
  s += stroke + ' stroke-width="11" opacity="' + LAMP_CHART_HALO[0] + '" filter="url(#' + id + 'a)"/>' + stroke + ' stroke-width="3" opacity="' + LAMP_CHART_HALO[1] + '" filter="url(#' + id + 'b)"/>' +
    aims + stroke + ' stroke-width="' + LAMP_CHART_LINE + '"/>';

  // The high and the low, each with its time. A day with one reading from start to end has one label and no time.
  const boxes = [], n1 = function (v) { return lampDisplayNum(o.hass, v, 1) + '°'; }, flat = n1(g.q.hi[1]) === n1(g.q.lo[1]);
  (flat ? [[[g.t0 + 12 * LAMP_CHART_HOUR, g.q.hi[1]], 1]] : [[g.q.hi, 1], [g.q.lo, 0]]).forEach(function (q) {
    const p = q[0], x = g.tx(p[0]), y = g.y(p[1]), a = n1(p[1]), b = flat ? '' : hm(Math.max(p[0], g.t0)), w = Math.max(tw(a) * 1.3, tw(b));
    const bx = Math.min(Math.max(x, o.L + w / 2), g.PW - w / 2 - 6);
    let y0 = q[1] ? y - (flat ? 10 : 23) : y + 20;
    // A setting that would go through the label: the label moves to the far side of it.
    ends.forEach(function (e) { e.lv.forEach(function (z) {
      if (z.x1 < bx - w / 2 - 3 || z.x0 > bx + w / 2 + 3) return;
      if (q[1] && z.y > y0 - 13 && z.y < y0 + 17) y0 = Math.max(12, z.y - 21);
      if (!q[1] && z.y > y0 - 14 && z.y < y0 + 15) y0 = Math.min(H - 21, z.y + 15);
    }); });
    boxes.push([bx - w / 2, y0 - 12, w, flat ? 14 : 28]);
    const at = '" cx="' + f(x) + '" cy="' + f(y) + '" r="';
    s += flat || x < LAMP_CHART_EDGE || g.PW - x < 7 ? '' : '<circle data-mark="' + at + '1.7" fill="#fff" fill-opacity=".92"/>';
    s += '<text x="' + f(bx) + '" y="' + f(y0) + '" font-size="14" font-weight="500" text-anchor="middle" fill="' + INK + '.94)" ' + halo + '>' + a + '</text>' + (flat ? '' : text(bx, y0 + 13, b, 'middle', '.72'));
  });

  // The settings: a value for each level, at its start; the one now first, then the longest. The word goes when the level
  // is short. With no free place there is no value: a finger on the chart reads it.
  const todo = [], ups = [];   // ups: the upright parts of the lines, which no value covers
  ends.forEach(function (e) { e.lv.forEach(function (z) { todo.push({ e: e, z: z }); }); });
  todo.forEach(function (p) { todo.forEach(function (q) { if (p.e.kind === q.e.kind && p.z !== q.z && Math.abs(p.z.x1 - q.z.x0) < 0.6) ups.push([q.z.x0, Math.min(p.z.y, q.z.y), Math.max(p.z.y, q.z.y)]); }); });
  todo.sort(function (a, b) { return b.z.last - a.z.last || b.z.x1 - b.z.x0 - a.z.x1 + a.z.x0; }).forEach(function (q) {
    const e = q.e, z = q.z, n = lampDisplayNum(o.hass, z.v, Math.round(z.v * 10) % 10 ? 1 : 0) + '°', sides = e.word === 'heat' ? [z.y + 14, z.y - 6] : [z.y - 6, z.y + 14],
      far = [z.y + 22, z.y - 14];   // a room at its setting: its line fills the near places (31 Dec 2026)
    const clear = function (x, yy, w) {
      return yy > 11 && yy < H - 7 && x + w < o.W - 4 &&
        !boxes.some(function (b) { return x < b[0] + b[2] + 5 && b[0] < x + w + 5 && yy - 10 < b[1] + b[3] && b[1] < yy + 2; }) &&
        !ups.some(function (u) { return u[0] > x - 3 && u[0] < x + w + 3 && u[1] < yy + 2 && u[2] > yy - 10; }) &&
        !todo.some(function (m) { return m.z !== z && x < m.z.x1 + 2 && m.z.x0 < x + w + 2 && m.z.y > yy - 11 && m.z.y < yy + 4; }) &&
        !g.xs.some(function (p, i) { return p > x - 3 && p < x + w + 3 && g.ys[i] > yy - 12 && g.ys[i] < yy + 5; });
    };
    let best = null;
    [[e.word + ' ' + n, sides], [n, sides], [e.word + ' ' + n, far], [n, far]].some(function (c) {
      const t = c[0], w = tw(t), a = Math.max(o.L, z.x0 + (z.first ? 0 : 6)), b = Math.max(z.x1, g.PW * (z.last ? 1 : 0)) - w + (t === n ? 6 : 0);
      return c[1].some(function (yy) {
        for (let x = a; x <= b; x += 2) if (clear(x, yy, w)) { best = [x, yy, t, w]; return true; }
        // A level that is shorter than its value: over its middle, or past one of its ends.
        const m = t === n ? [(z.x0 + z.x1 - w) / 2, z.x0 + 5, z.x1 - w - 5].find(function (x) { return x >= o.L && clear(x, yy, w); }) : undefined;
        if (m === undefined) return false;
        best = [m, yy, t, w];
        return true;
      });
    });
    if (!best) return;
    boxes.push([best[0], best[1] - 11, best[3], 14]);
    s += '<text data-to x="' + f(best[0]) + '" y="' + f(best[1]) + '" font-size="11" fill="' + lampChartRgb(lampChartMix(o[e.kind].bar, [255, 255, 255], 0.45)) + '" fill-opacity="' + (z.last ? '.98' : '.76') + '" ' + halo + '>' + best[2] + '</text>';
  });

  // Now, a small light: a white centre that goes into the room's colour, then into the dark.
  const c0 = function (r, fill, a) { return '<circle cx="' + f(g.PW) + '" cy="' + f(last) + '" r="' + r + '" fill="' + fill + '"' + (a ? ' fill-opacity="' + a + '"' : '') + '/>'; };
  s += '<radialGradient id="' + id + 'n">' + [[0, 0.62], [0.22, 0.36], [0.5, 0.12], [1, 0]].map(function (z) { return '<stop offset="' + z[0] + '" stop-color="' + lampChartRgb(own) + '" stop-opacity="' + z[1] + '"/>'; }).join('') + '</radialGradient>' +
    c0(14, 'url(#' + id + 'n)') + c0(2.6, lampChartRgb(lampChartMix(own, [255, 255, 255], 0.25))) + c0(1.9, '#fff', '.96');

  // The small charts, with the finish of the room's line: the oldest hours are quieter, and the halo is a trace. They are second in rank,
  // so a value has no time of its own: the clock is under it.
  g.lanes.forEach(function (l, i) {
    const d = '<path d="' + lampClimateChartCurve(g.xs, l.q.s.map(l.at)) + '" fill="none" stroke="url(#' + id + 'l' + i + ')" stroke-linecap="round"', c = lampChartLaneInk(l.kind), end = l.at(l.q.s[l.q.s.length - 1]);
    const ball = function (r, more) { return '<circle cx="' + f(g.PW) + '" cy="' + f(end) + '" r="' + r + '" fill="rgb(' + c + ')"' + more + '/>'; };
    const say = function (v) { return lampDisplayNum(o.hass, Math.round(v), 0) + l.mark; }, hi = say(l.q.hi[1]), lo = say(l.q.lo[1]);
    s += '<text x="' + o.L + '" y="' + f(l.y + 12) + '" font-size="12" fill="' + INK + '.56)" ' + halo + '>' + l.name + '</text>' +
      d + ' stroke-width="3" opacity="' + LAMP_CHART_HALO[1] + '" filter="url(#' + id + 'b)"/>' + d + ' data-lane="' + l.kind + '" stroke-width="' + LAMP_CHART_LINE + '" stroke-opacity=".8"/>' +
      ball(5, ' opacity=".22" filter="url(#' + id + 'b)"') + ball(2, '');
    (hi === lo ? [[l.q.hi, hi, -8]] : [[l.q.hi, hi, -8], [l.q.lo, lo, 17]]).forEach(function (m) {
      const x = g.tx(m[0][0]), y = l.at(m[0][1]), w = tw(m[1]) * 1.1 / 2;
      s += (x < LAMP_CHART_EDGE || g.PW - x < 7 ? '' : '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="1.5" fill="#fff" fill-opacity=".85"/>') +
        '<text x="' + f(Math.min(Math.max(x, o.L + w), g.PW - w)) + '" y="' + f(y + m[2]) + '" font-size="12" font-weight="500" text-anchor="middle" fill="' + INK + '.86)" ' + halo + '>' + m[1] + '</text>';
    });
  });

  const lin = function (n, stops) { return '<linearGradient id="' + id + n + '" gradientUnits="userSpaceOnUse" x1="0" x2="' + f(g.PW) + '" y1="0" y2="0">' + stops.join('') + '</linearGradient>'; };
  const blur = function (n, d) { return '<filter id="' + id + n + '" filterUnits="userSpaceOnUse" x="-30" y="-30" width="' + (o.W + 60) + '" height="' + (g.H + 60) + '"><feGaussianBlur stdDeviation="' + d + '"/></filter>'; };
  // No line of a setting goes behind a label: the label would lose its contrast.
  const mask = '<mask id="' + id + 'm" maskUnits="userSpaceOnUse" x="0" y="0" width="' + o.W + '" height="' + g.H + '"><rect width="' + o.W + '" height="' + g.H + '" fill="url(#' + id + 'w)"/>' +
    boxes.map(function (z) { return '<rect x="' + f(z[0] - 3) + '" y="' + f(z[1] - 2) + '" width="' + f(z[2] + 6) + '" height="' + f(z[3] + 4) + '" rx="4" fill="#000"/>'; }).join('') + '</mask>';
  return { g: g, html: '<canvas style="position:absolute;left:0;top:0;width:' + o.W + 'px;height:' + (LAMP_CHART_H + LAMP_CHART_UNDER) + 'px"></canvas>' +
    '<svg role="img" aria-label="' + lampEsc(lampClimateChartAria(o, g)) + '" width="' + o.W + '" height="' + g.H + '" style="position:relative;display:block;overflow:visible">' +
    '<defs>' + lin('s', st) + g.lanes.map(function (l, i) { return lin('l' + i, st.map(function (q) { return q.replace(/stop-color="[^"]*"/, 'stop-color="rgb(' + lampChartLaneInk(l.kind) + ')"'); })); }).join('') + blur('a', 7) + blur('b', 2.6) + lin('w', st.map(function (q) { return q.replace(/stop-color="[^"]*"/, 'stop-color="#fff"'); })) + mask +
    '<mask id="' + id + 'e" maskUnits="userSpaceOnUse" x="0" y="0" width="' + o.W + '" height="' + g.H + '"><rect width="' + o.W + '" height="' + g.H + '" fill="url(#' + id + 'w)"/></mask></defs>' + s + '<g data-hold></g></svg>' };
}

// The value of a step series at time t: the last one before it.
function lampClimateChartHeld(p, t) {
  let v = NaN;
  p.forEach(function (q) { if (q[0] <= t) v = q[1]; });
  return v;
}

// The samples of a device's lines, for its button in the legend: one color for one target, and two for a range or for a day with
// two kinds of target. The one that cools is first, because it is the higher line on the chart. `cools` is for a day with no line.
function lampClimateChartSamples(o, sets, cools) {
  const kinds = ['cool', 'heat'].filter(function (k) { return sets.some(function (e) { return e.kind === k; }); });
  return (kinds.length ? kinds : [cools ? 'cool' : 'heat']).map(function (k) { return lampClimateChartInk(o, k); });
}

// What the chosen device was set to at time t: "20.5", "18–26" or ''.
function lampClimateChartSetAt(o, t) {
  return (o.sets || []).map(function (e) { return lampClimateChartHeld(e.pts, t); }).filter(function (v) { return !isNaN(v); })
    .map(function (v) { return lampDisplayNum(o.hass, v, Math.round(v * 10) % 10 ? 1 : 0); }).join('–');
}

// The reading at x: a line, a dot on the room's line, and [the time, the words] for the heading. x null takes them away.
// The time stands in place of "Last 24 hours", so that there is room for the word "humidity": a bare "51%" was not clear
// (household, 28 Dec 2026).
// The room's temperature is the line's, so that the words and the dot always agree (31 Dec 2026).
function lampClimateChartHold(svg, o, g, x) {
  const h = svg.querySelector('[data-hold]');
  if (x === null) { h.innerHTML = ''; return null; }
  x = Math.max(0, Math.min(g.PW, x));
  const f = lampChartF, t = g.t0 + x / g.PW * 24 * LAMP_CHART_HOUR;
  h.innerHTML = '<line x1="' + f(x) + '" x2="' + f(x) + '" y1="4" y2="' + g.clock + '" stroke="' + LAMP_CHART_INK + '.5)"/>' +
    '<circle cx="' + f(x) + '" cy="' + f(lampClimateChartY(g, x)) + '" r="5" fill="#fff"/>';
  const at = function (p, d) { return lampDisplayNum(o.hass, lampClimateDetailAt(p, t), d); };
  const set = lampClimateChartSetAt(o, t);
  // On five minutes, but never after now.
  const T = Math.min(o.now, Math.round(t / 300000) * 300000);
  return [lampTime(o.hass, new Date(T)), '<b>' + lampDisplayNum(o.hass, lampClimateChartOn(g, x, g.q.s), 1) + '°</b>' + (set ? ' · set to ' + set + '°' : '') + (o.humid && o.humid.length ? ' · ' + at(o.humid, 0) + '% humidity' : '') +
    (o.pout && o.pout.length ? ' · outside ' + at(o.pout, 0) + '°' : '')];
}
