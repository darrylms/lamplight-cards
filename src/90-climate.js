// lamplight-climate. The room header: the temperature now, the comfort word, the humidity and the range of the day.
//
// It is a ROW, not a panel: put it inside a `lamplight-panel`.
//
// THE TWO LINES (23 Dec 2026, design-docs/climate_right_column_options.html "Two Lines, Not Three", options 4,
// 8 and 14). It replaces the table of three readings, each with an icon and a label (option 11 "Softer Colour",
// 14 Nov 2026).
//
//     17.3 °C                             [drop] 64%      the number, and the reading that leads
//     (Cool)                     15.7–20.5° last 24 h     the comfort word in its pill, and the range
//     (flame) 20° Upstairs                                the heating line, over the full width
//     ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~     the wave: the last 24 hours
//
// Each side has a large line and a quiet line, on the same two baselines. The table had 11 small parts, and its
// three lines sat between the lines of the left side. The times of the high and the low are in the pop-up.
// The right side changes with what the room has: see _paintReadings. The row without a temperature: _noReading.
//
// THE PILL. Every comfort state has one, so that nothing moves when the state changes. A pill for the states
// that are not comfortable only (option 7) had to go 8px into the margin, and looked out of line.
//
// THE GLOW UNDER THE NUMBER
// Two layers in the room accent, as the wave is: a bloom shaped like the digits (two text shadows),
// and a wide, low pool under the number. The pool is an ellipse with an eased fall over seven stops
// and 6.5% at its centre, so it has no rim. The household rejected a plain radial disc at 17%
// (option 9) as too strong, and a glow in the comfort colour (0.101.0-dev) as odd beside the room's
// own colour (14 Nov 2026, 0.102.0-dev).
//
// THE DROP (14 Nov 2026, design-docs/climate_row_icons/, option A2 "Soft White, Room Tint")
// Drawn here, not taken from MDI: full, flat and one colour. It is QUIET INK: white with 20% of the room
// accent, at 56% opacity. The full accent is not used: on a lamplight-light row a glowing accent icon means
// "on", and a reading has no on state. The figure has the colour of the humidity. The drop glows only from the
// damp band's top end, the same rule as the drop on the climate sheet.
//
// THE WAVE
// The crest is the room's temperature over the last 24 hours: sampled every 30 minutes, the last
// value held, smoothed (a 7-point mean, six passes), with the newest reading at the right edge. A day
// with less than 3.5 degrees of range is drawn as 3.5 degrees, so a mild day is a calm wave. The 21 Sep
// 2026 rule "Lamplight does not reimplement the sparkline" was set aside for this wave by the household
// (14 Nov 2026).
//
// THE WAVE'S TWO COLOURS (14 Nov 2026, 0.104.0-dev; probes in design-docs/climate_wave_tune/)
// The right end is the room accent. The left end is the accent turned toward blue (HSL hue 222), the
// short way round the hue circle, by at least 45 and at most 100 degrees. The reference image goes
// from blue to violet; until 0.103.0-dev the turn was a fixed 34 degrees and no room reached blue.
//   Bedroom 326 -> 226 (blue, the 100 maximum)    Lounge 36 -> 296 (magenta, the 100 maximum)
//   Games Room 267 -> 222    Bathroom 176 -> 222    Hallway 217 -> 262 (violet, the 45 minimum)
// The minimum keeps two tones when the accent is already blue. The maximum stops a warm accent from
// going to blue through a rainbow. The left fifth holds the left colour. Then the colour goes to
// the accent in a straight line through OKLab, eased, not round the hue circle: a far pair meets
// through a quieter middle, so a fade never shows a third hue. The household rejected a fixed turn
// of -100, -75 or -50 (green starts in the Hallway and the Bathroom, or no blue in the Bedroom).
//
// THE LIGHT OF THE WAVE (23 Dec 2026, option 14 "Brighter Toward Now"; 24 Dec 2026, "Softer Line, Eased Ends",
// design-docs/wave_quiet_options.html, option 4)
// The line is the source of the light: 1.1px at 72%, with no white. At full strength with 12% white it was much
// brighter than its glow, and it came forward from the panel. Its glow lies close to it, the same
// above and below: 3px blurred 3px at 60%, 9px blurred 6px at 18%, 14px blurred 10px at 6%. The body under it goes
// from 7% to 1%. All layers have one light along the day: it rises from 24 hours ago to now, so the brightest part has
// the room's own colour. Then it eases down, to 40% at the right edge; the left edge has 15%. So the edge of the panel
// does not cut a bright line, and the line still arrives there. The light is one smooth curve. A first version faded
// over the last 16% only: the light changed from a slow rise to a steep fall inside 15px, and the household saw the
// place where the fade started, as a line that went fuzzy. The width of the line did not change there; its contrast
// fell. So the glow now also fades a little more than the line at the right (26%), and the line stays clear. The strength of a layer applies one time: until 23 Dec 2026 `layer` also put it
// on each fade, so the line had 30% in place of 55%, and the glow had no clear source.
// The crest moves between 66 and 86px of the canvas: with 60 the line crossed the pill on a day with a large swing.
// The canvas is 100px tall, so that the glow is not cut flat at the top. A triangular dither of one alpha step goes
// over the result, against banding. The panel does not clip its children, so the canvas rounds its own bottom
// corners, but only when this row is the last in its panel.
//
// THE RANGE
// The low and the high are of the LAST 24 HOURS, not of the day since midnight (13 Nov 2026: since midnight,
// the high was the evening's heat still in the room at 00:00). So the words are "last 24 h", not "today".
// The history is read when the card connects and every 10 minutes; a new reading that goes past the low or the
// high moves it at once, and moves the right end of the wave.
//
// THE COMFORT WORD (27 Nov 2026, design-docs/climate_comfort_options.html, option 2 "Two Facts, One Line")
// It says the temperature and the humidity together. The temperature gives Cool, Comfortable or Warm
// (comfort_range). The humidity is out of range from damp_range[1] (70%, where the drop starts to
// glow) and under dry_below (40%). Then:
//     temperature in range       "Humid" or "Dry", in the humidity ramp's wet or dry colour
//     temperature out of range   "Cool and humid", "Warm and dry" ..., in the temperature word's colour
// "Comfortable" means both readings are in range. Measured over 7 days (27 Nov 2026): the dew point
// is 7.6 to 9.0 degrees in every room, so a humid room here is a cold room, and "Cool and humid" is
// the common case (Bathroom 13 h, Bedroom 5 h a week). No room went under 40%. A humidity index
// (apparent temperature) was measured and not offered: it moves the Cool line by about 1.3 degrees
// at 16.5 and still does not say the humidity. The sheet's header picture stays on temperature.
// An unavailable humidity gives the temperature word alone.
//
// A ROOM'S OWN HEATING (4 Dec 2026, design-docs/heating_rooms_options.html rev 4, row option 3 "A Second
// Word"; master design row 204). With `climate:` (a zone, or the room's valves), a second line under
// the comfort word, the word's size:
//     (flame) 20.5° Heating   the target in ember, weight 500, the word quiet, while a device REPORTS
//                             hvac_action heating. A snowflake and blue while it cools (19b-heat-mark.js,
//                             option 2 of design-docs/climate_row_state_icon_options.html, 20 Dec 2026)
//     (flame) 20.5° Upstairs  in a room with `zone:`: the name of the zone that heats, in place of the word
//                             (option 2 of design-docs/heating_zone_names_options.html, 20 Dec 2026)
//     Set to 20.5°       quiet ink, at rest, or when the device reports no action
//     (drop) Drying · stops at 21°, (fan) Fan only    an air conditioner in Dry or Fan only. The drop has the
//                             colour of the humidity figure (19b-heat-mark.js). The mark names the mode, so
//                             it shows with no report: "Dry mode". No target shows where the mode does not
//                             use one (04c-devices.js, phase 14 step C)
//     (flame) 23° Radiator  (snowflake) 20° Air con  (triangle)    a room with two systems that are both on
//                             (04d-two-systems.js, R4). The amber triangle says that the two work against each
//                             other; the sheet says what to do
//     (nothing)          every device off or unavailable
//     ... (fan) Fan on   last on the line, while the room's fan runs (`fan:`, 30 Dec 2026, option 2 of
//                        design-docs/climate_fan_mark_options.html). It stands 12px after the heating and the air
//                        conditioner, in quiet ink. A name in the config replaces "Fan": "Ceiling fan on". It shows no speed:
//                        the longest line would then wrap on the phone. A fan that is off or does not answer shows nothing
// Valves with different targets give a range ("19–21° Heating"). The readings and the comfort word
// do not change: the word says how the room feels, the line says what the heating does about it.
// The row has no control; a tap opens the sheet. Without `temperature`, the numeral, the word, the wave
// and the high and low use the mean of the devices' current_temperature (a valve reads high while it
// heats; the sheet says "measured at the radiators").
//
// Configuration:
//   area            The room's area in Home Assistant: its name or ID. The card uses the temperature and the humidity
//                   sensor that the household chose for it. Default: the area of the devices. A room needs one of
//                   `area`, `climate`, `air`, `zone` or a sensor in `temperature`
//   temperature     optional. In place of the area's sensor: an entity, or `device` (04-climate-source.js,
//                   lampRoomSensor)
//   climate         optional. A climate entity or a list: the room's own zone or valves. Never the
//                   house thermostat: its target belongs to lamplight-house-climate
//   air             optional. The room's air conditioner: a climate entity, or { entity, ... } with the keys
//                   of a device rule (04c-devices.js)
//   fan             optional. The room's fan: a fan entity, a climate entity that is a fan, or { entity, name }
//                   (04g-fan.js). A climate entity with only Off and Fan only, in `air` or alone in `climate`, is a fan too.
//                   Do not use it with a row for the same fan in the same panel: the two say the same
//   heating_color   "r,g,b". The line while the room heats. Default the thermostat's ember
//   cooling_color   "r,g,b". The line while a zone cools the room. Default the thermostat's cooling colour
//   zone            optional (phase 14 step A4). A climate entity, or { entity, name }: the shared zone
//                   that heats this room (Tado, evohome, Hive Multizone). The zone's name shows
//                   only while it heats or cools the room. A room with both `zone` and `climate`: the valves
//                   lead the target and the line. Without `temperature` and with no valve reading, the
//                   numeral is the zone's reading. A list gives a room two zones or more: the line names
//                   the one that works, or "Both zones"
//   humidity        optional. The same for the humidity. With no humidity sensor, the range of the day takes its place
//   accent          "r,g,b" | hex | rgb(). The colour of the wave and of the glow under the number. Give the accent that the room's
//                   lamplight-light rows use (Bedroom 235,110,180). Default '90,150,245'
//   comfort_range   In the system unit. Default [18, 25] °C ([64.4, 77] °F). Below the low end
//                   reads "Cool", above the high end "Warm", between them "Comfortable"
//   dry_below       40. Under this humidity the word says dry. Humid starts at damp_range[1]
//   comfort_colors  {cool, warm, comfortable, humid, dry}. Defaults '90,150,245', '235,120,70',
//                   '78,200,130', '69,209,250', '160,176,188'
//   comfort_words   {cool, warm, comfortable, humid, dry, and}. Defaults 'Cool', 'Warm',
//                   'Comfortable', 'Humid', 'Dry', 'and'. A two-part word is cool + and + humid,
//                   with the humidity word in lower case
//   humidity_range  [45, 65]. The dry and wet ends of the humidity colour ramp
//   humidity_colors three colours: dry, middle, wet. The middle sits at 0.55 of the ramp,
//                   the same break lamplight-rooms uses
//   damp_range      [60, 70], as on lamplight-climate-detail. The drop glows from the second value,
//                   and the comfort word says humid from it
//   comfort_range, damp_range, dry_below and comfort_words can also be set once for the whole dashboard, in the
//   `lamplight: climate:` section at the top of its configuration (04h-dashboard.js). heating_color and cooling_color too. The card's own key wins
//   humid_icon_color "r,g,b". The drop. Default: white with 20% of the accent. Drawn at 56% opacity
//   show_wave       true. false draws no wave
//   show_heating    true. false leaves out the heating line, and the fan with it, for a panel where lamplight-climate-controls says the same
//   tap_action      default { action: more-info } on `temperature`
//   hot_icon_color, cold_icon_color   no longer read (until 1.1.5: the sun and the frost of the high and the low)
//   graph, midnight                   no longer read (until 0.98.0-dev: the sparkline slot and its midnight mark)

const LAMP_CLIMATE_COLORS = LAMP_MEANINGS.comfort;
const LAMP_CLIMATE_WORDS = { cool: 'Cool', warm: 'Warm', comfortable: 'Comfortable', humid: 'Humid', dry: 'Dry', and: 'and' };
// The icons: white with this part of the room accent, drawn at this opacity.
const LAMP_CLIMATE_ICON_TINT = 0.2;
const LAMP_CLIMATE_ICON_ALPHA = 0.56;
// The tint of the comfort pill. At 16% the text of a humid room falls to 4.5:1; at 12% the lowest is 4.8:1.
const LAMP_CLIMATE_PILL = 0.12;

// Where the middle humidity colour sits on the ramp. Not configurable, the same reason
// lamplight-rooms gives: a third stop that moves is two decisions to explain and nobody has needed
// the first one.
const LAMP_CLIMATE_BREAK = 0.55;
const LAMP_CLIMATE_HOUR = 3600000;
const LAMP_CLIMATE_REFETCH_MS = 10 * 60 * 1000;

// The wave. Its box is 100px tall; the crest moves between 66px and 86px from the box's top. The
// 66px above the highest crest is for the glow.
const LAMP_CLIMATE_WAVE_H = 100;
const LAMP_CLIMATE_WAVE_TOP = 66, LAMP_CLIMATE_WAVE_RISE = 20;
// The light along the day, as knots of [position, strength, slope] on one smooth curve: faint 24 hours ago, brightest
// at three quarters of the width, softer at the right edge. DAY is for the line and the body, GLOW for the glow.
const LAMP_CLIMATE_WAVE_DAY = [[0, 0.15, 2.0], [0.24, 0.50, 0.85], [0.50, 0.72, 0.85], [0.75, 0.94, 0], [1, 0.40, -3.0]];
const LAMP_CLIMATE_WAVE_GLOW = [[0, 0.15, 2.0], [0.24, 0.50, 0.85], [0.50, 0.72, 0.85], [0.74, 0.92, 0], [1, 0.26, -3.2]];
// The left colour: the accent turned toward this HSL hue, by at least the first and at most the
// second number of degrees.
const LAMP_CLIMATE_WAVE_COOL = 222;
const LAMP_CLIMATE_WAVE_TURN = [45, 100];
const LAMP_CLIMATE_WAVE_N = 49;          // 24 hours every 30 minutes, both ends included
const LAMP_CLIMATE_WAVE_MIN_SPAN = 3.5;  // degrees C; the card converts it as a difference
const LAMP_CLIMATE_WAVE_PAD = 40;        // the row's bottom padding when it has a wave
const LAMP_CLIMATE_PANEL_RADIUS = 19;    // the panel's 20px radius inside its 1px border

function lampClimateRgb(c, a) {
  return a === undefined ? 'rgb(' + c.join(',') + ')' : 'rgba(' + c.join(',') + ',' + a + ')';
}
function lampClimateMix(c, d, k) {
  return c.map(function (v, i) { return Math.round(v + (d[i] - v) * k); });
}
function lampClimateTriple(s) { return String(s).split(',').map(Number); }

// The comfort word, from the raw temperature (NaN falls through to the middle word) and
// the humidity (null: not read). lamplight-climate-detail uses it too. Returns { key, word }: `key`
// names the colour in comfort_colors.
function lampClimateComfort(t, h, range, damp, dryBelow, words) {
  const tk = t < range[0] ? 'cool' : (t > range[1] ? 'warm' : 'comfortable');
  const hk = h === null || isNaN(h) ? null : (h >= damp[1] ? 'humid' : (h < dryBelow ? 'dry' : null));
  if (!hk) return { key: tk, word: words[tk] };
  if (tk === 'comfortable') return { key: hk, word: words[hk] };
  return { key: tk, word: words[tk] + ' ' + words.and + ' ' + String(words[hk]).toLowerCase() };
}

// Two straight lines through three stops, ported from the live template. Returns [r, g, b].
function lampClimateHumidityRgb(h, ramp, colors) {
  const lo = ramp[0], hi = ramp[1];
  const f = Math.max(0, Math.min(1, (h - lo) / (hi - lo)));
  const A = colors[0], B = colors[1], C = colors[2];
  const k = LAMP_CLIMATE_BREAK;
  const p = f <= k
    ? A.map(function (v, i) { return v + (B[i] - v) * (f / k); })
    : B.map(function (v, i) { return v + (C[i] - v) * ((f - k) / (1 - k)); });
  return p.map(function (v) { return Math.round(v); });
}

// ---- the glyphs: flat, one colour each, at the icon opacity -----------------------------------

// The drop: full and flat. The white highlight went with the fixed colours (option A2): on a
// near-white drop it does not show.
// `glow` is a CSS filter, or ''. The drop stands in a seat (19b-heat-mark.js).
function lampClimateDrop(c, h, glow) {
  const d = 'M13 1.6C12.5 1.6 12.1 1.9 11.8 2.3 8.6 7 3 14.6 3 21.4a10 10 0 0 0 20 0C23 14.6 17.4 7 14.2 2.3 13.9 1.9 13.5 1.6 13 1.6z';
  const w = (h * 26 / 34).toFixed(2);
  return lampMarkSeat('<svg viewBox="0 0 26 34" width="' + w + '" height="' + h + '" role="img" aria-label="Humidity" style="overflow:visible;opacity:' + LAMP_CLIMATE_ICON_ALPHA + ';' +
    (glow ? 'filter:' + glow + ';' : '') + lampMarkStyle(h, LAMP_MARK_MIDDLE.humidity) + '"><path d="' + d + '" fill="' + lampClimateRgb(c) + '"/></svg>', w);
}

// The last 24 hours of a sensor: its readings, and the lowest and highest, each with its time.
// The first row the recorder gives is the state at the start of the window; its time is clamped.
// Each value converts from the unit of the entity into the system unit, once.
async function lampClimateDay(hass, id, now) {
  const st = hass.states && hass.states[id];
  const from = st && st.attributes && st.attributes.unit_of_measurement;
  const to = lampSysTempUnit(hass);
  const t0 = now - 24 * LAMP_CLIMATE_HOUR;
  const r = await hass.connection.sendMessagePromise({
    type: 'history/history_during_period', start_time: new Date(t0).toISOString(),
    end_time: new Date(now).toISOString(), entity_ids: [id], minimal_response: true, no_attributes: true
  });
  let lo = null, hi = null;
  const rows = [];
  (r[id] || []).forEach(function (e) {
    const v0 = parseFloat(e.s !== undefined ? e.s : e.state);
    if (isNaN(v0)) return;
    const v = lampTempTo(v0, from, to);
    const t = Math.max(t0, e.lu ? e.lu * 1000 : Date.parse(e.last_updated || e.last_changed));
    rows.push({ t: t, v: v });
    if (!lo || v < lo.v) lo = { v: v, t: t };
    if (!hi || v > hi.v) hi = { v: v, t: t };
  });
  return lo ? { lo: lo, hi: hi, rows: rows, t0: t0 } : null;
}

// The same shape as lampClimateDay, from a series of [t, v] already in the system unit (the mean of
// a room's devices, when the room has no sensor).
function lampClimateDayOf(series, now) {
  const t0 = now - 24 * LAMP_CLIMATE_HOUR;
  let lo = null, hi = null;
  const rows = series.map(function (p) {
    const r = { t: Math.max(t0, p[0]), v: p[1] };
    if (!lo || r.v < lo.v) lo = { v: r.v, t: r.t };
    if (!hi || r.v > hi.v) hi = { v: r.v, t: r.t };
    return r;
  });
  return lo ? { lo: lo, hi: hi, rows: rows, t0: t0 } : null;
}

// ---- the wave ---------------------------------------------------------------------------------

// The values under the crest: every 30 minutes from t0, the last reading held, the newest value at
// the right end, then smoothed.
function lampClimateWaveValues(day, now, latest) {
  const N = LAMP_CLIMATE_WAVE_N, step = 24 * LAMP_CLIMATE_HOUR / (N - 1), t0 = now - 24 * LAMP_CLIMATE_HOUR;
  const rows = day.rows;
  const out = [];
  let j = 0, last = rows.length ? rows[0].v : latest;
  for (let i = 0; i < N; i++) {
    const t = t0 + i * step;
    while (j < rows.length && rows[j].t <= t) { last = rows[j].v; j++; }
    out.push(last);
  }
  if (latest !== null) out[N - 1] = latest;
  let sm = out;
  for (let k = 0; k < 6; k++) {
    sm = sm.map(function (x, i) {
      let a = 0;
      for (let q = -3; q <= 3; q++) a += sm[Math.max(0, Math.min(N - 1, i + q))];
      return a / 7;
    });
  }
  return sm;
}

function lampClimateHsl(c) {
  const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
  const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2;
  let h = 0, s = 0;
  if (M !== m) {
    const d = M - m;
    s = l > 0.5 ? d / (2 - M - m) : d / (M + m);
    h = M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}
function lampClimateFromHsl(h, s, l) {
  const k = function (n) { return (n + h / 30) % 12; };
  const a = s * Math.min(l, 1 - l);
  const f = function (n) { return l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); };
  return [f(0), f(8), f(4)].map(function (x) { return Math.round(x * 255); });
}
// The wave's left colour: the accent turned toward LAMP_CLIMATE_WAVE_COOL the short way round, by
// at least LAMP_CLIMATE_WAVE_TURN[0] and at most LAMP_CLIMATE_WAVE_TURN[1] degrees. HSL saturation
// and lightness stay.
function lampClimateCoolEnd(c) {
  const hsl = lampClimateHsl(c);
  const s = ((LAMP_CLIMATE_WAVE_COOL - hsl[0] + 540) % 360) - 180;
  const turn = Math.max(LAMP_CLIMATE_WAVE_TURN[0], Math.min(LAMP_CLIMATE_WAVE_TURN[1], Math.abs(s)));
  return lampClimateFromHsl((hsl[0] + (s > 0 ? turn : -turn) + 720) % 360, hsl[1], hsl[2]);
}

// THE FAR COLOUR (14 Nov 2026, design-docs/climate_top_wash_options.html, option 8 "Warm Stays Warm,
// Ember"). The wave's left end, and the bounce of every `source: edge` panel (10-wash.js), use it.
// A warm accent (HSL hue under 90: red, orange, amber, yellow) takes its EMBER, 12 degrees toward
// red and darker. Every other accent takes the cool end above. Why: amber (hue 36) is almost
// opposite blue, so the short way to blue runs through magenta, and the Lounge got magenta beside
// its amber. The household rejected that, and rejected the darkened accent with no turn (option 9)
// as too near the yellow. Measured OKLCH hue shift: Lounge 18 toward red; Hallway 31, Games Room 34,
// Bathroom 79, Bedroom 86 toward blue or violet.
const LAMP_CLIMATE_WARM_BELOW = 90;
function lampClimateFarEnd(c) {
  if (lampClimateHsl(c)[0] < LAMP_CLIMATE_WARM_BELOW) return lampEmber(c.join(',')).split(',').map(Number);
  return lampClimateCoolEnd(c);
}

// sRGB [r, g, b] to OKLab [L, a, b], and back. A result outside sRGB is clipped per channel.
function lampClimateLab(c) {
  const lin = function (v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const r = lin(c[0]), g = lin(c[1]), b = lin(c[2]);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s];
}
function lampClimateFromLab(L) {
  const gam = function (v) {
    v = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
    return Math.max(0, Math.min(255, Math.round(v * 255)));
  };
  const l = Math.pow(L[0] + 0.3963377774 * L[1] + 0.2158037573 * L[2], 3);
  const m = Math.pow(L[0] - 0.1055613458 * L[1] - 0.0638541728 * L[2], 3);
  const s = Math.pow(L[0] - 0.0894841775 * L[1] - 1.2914855480 * L[2], 3);
  return [gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    gam(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)];
}

// The wave's colour stops, [position, [r, g, b]]: the left colour held for the first fifth, then a
// straight, eased OKLab line to the accent.
function lampClimateWaveStops(a) {
  const c0 = lampClimateFarEnd(a), A = lampClimateLab(c0), B = lampClimateLab(a), out = [[0, c0]];
  for (let i = 0; i <= 8; i++) {
    const k = i / 8, t = k * k * (3 - 2 * k);
    out.push([0.2 + 0.8 * k, lampClimateFromLab([0, 1, 2].map(function (j) { return A[j] + (B[j] - A[j]) * t; }))]);
  }
  return out;
}

// The knots of a light curve as [position, strength] stops for a gradient. Hermite cubics join the knots, so the
// slope never jumps: the eye sees a jump in the slope as a mark on the line.
function lampClimateWaveLight(knots) {
  const N = 40, out = [];
  for (let i = 0, j = 0; i <= N; i++) {
    const x = i / N;
    while (x > knots[j + 1][0]) j++;
    const a = knots[j], b = knots[j + 1], h = b[0] - a[0], t = (x - a[0]) / h, u = 1 - t;
    out.push([x, a[1] * (1 + 2 * t) * u * u + a[2] * h * t * u * u + b[1] * t * t * (3 - 2 * t) - b[2] * h * t * t * u]);
  }
  return out;
}

// Draw the wave on `canvas`. o: { w, h, dpr, values, accent [r,g,b], round, minSpan }.
// minSpan is the least span in the unit of the values. Default: 3.5 degrees.
function lampClimateWave(canvas, o) {
  const w = o.w, h = o.h, dpr = o.dpr;
  const W = Math.max(1, Math.round(w * dpr)), H = Math.max(1, Math.round(h * dpr));
  canvas.width = W; canvas.height = H;
  // willReadFrequently: the dither reads the pixels back once each draw.
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;
  ctx.clearRect(0, 0, W, H);
  const v = o.values, N = v.length;
  const mn = Math.min.apply(null, v), mx = Math.max.apply(null, v);
  const span = Math.max(o.minSpan || LAMP_CLIMATE_WAVE_MIN_SPAN, mx - mn), base = (mn + mx) / 2 - span / 2;
  const P = v.map(function (x, i) {
    return [i / (N - 1) * w, LAMP_CLIMATE_WAVE_TOP + (1 - (x - base) / span) * LAMP_CLIMATE_WAVE_RISE];
  });
  const crestTop = Math.min.apply(null, P.map(function (p) { return p[1]; }));
  // A Catmull-Rom curve through the points, as cubic Beziers.
  const trace = function (c) {
    c.beginPath();
    c.moveTo(P[0][0], P[0][1]);
    for (let i = 0; i < N - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(N - 1, i + 2)];
      c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6,
        p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
  };
  const a = o.accent;
  const stops = lampClimateWaveStops(a);
  // cols[1], the middle colour, is the colour of a blurred layer where the canvas has no filter.
  const cols = [stops[0][1], stops[5][1], a];
  const hues = function (c) {
    const g = c.createLinearGradient(0, 0, w, 0);
    stops.forEach(function (s) { g.addColorStop(s[0], lampClimateRgb(s[1])); });
    return g;
  };
  const fade = function (c, stops, vertical) {
    const g = vertical ? c.createLinearGradient(0, crestTop, 0, h) : c.createLinearGradient(0, 0, w, 0);
    stops.forEach(function (s) { g.addColorStop(s[0], 'rgba(255,255,255,' + s[1] + ')'); });
    return g;
  };
  // The glow goes to nothing before the canvas top: 0 at the top, full at 55% of the way to the crest.
  const glowTop = ctx.createLinearGradient(0, 0, 0, crestTop);
  glowTop.addColorStop(0, 'rgba(255,255,255,0)');
  glowTop.addColorStop(0.55, 'rgba(255,255,255,1)');
  glowTop.addColorStop(1, 'rgba(255,255,255,1)');
  const DOWN = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    DOWN.push([t, Math.pow(1 - t, 2.2) * 0.07 + 0.01 * (1 - t)]);
  }
  // Safari before 18 has no canvas filter. There the blurred layers use a shadow, in the middle hue.
  const filters = typeof ctx.filter === 'string';
  // One layer: draw it on its own canvas, cut it by each fade, then lay it on the wave.
  const layer = function (draw, blur, masks) {
    const t = document.createElement('canvas');
    t.width = W; t.height = H;
    const c = t.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (blur && filters) c.filter = 'blur(' + (blur * dpr).toFixed(2) + 'px)';
    draw(c, blur && !filters ? blur : 0);
    c.filter = 'none';
    c.globalAlpha = 1;   // `draw` leaves its own strength here, and a fade must not apply it again
    masks.forEach(function (m) {
      c.globalCompositeOperation = 'destination-in';
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.fillStyle = m;
      c.fillRect(0, 0, w, h);
    });
    ctx.drawImage(t, 0, 0);
  };
  // A blurred stroke without a filter: the shadow of a stroke drawn off the canvas.
  const strokeLine = function (c, width, alpha, shadowBlur) {
    c.lineWidth = width; c.lineCap = 'round'; c.globalAlpha = alpha;
    if (shadowBlur) {
      c.save();
      c.translate(-10000, 0);
      c.shadowOffsetX = 10000 * dpr; c.shadowBlur = shadowBlur * 2 * dpr;
      c.shadowColor = lampClimateRgb(cols[1]);
      c.strokeStyle = lampClimateRgb(cols[1]);
      trace(c); c.stroke();
      c.restore();
    } else {
      c.strokeStyle = hues(c); trace(c); c.stroke();
    }
  };
  const day = fade(ctx, lampClimateWaveLight(LAMP_CLIMATE_WAVE_DAY));
  const glow = fade(ctx, lampClimateWaveLight(LAMP_CLIMATE_WAVE_GLOW));
  // 1. The haze round the line.
  layer(function (c, sb) { strokeLine(c, 14, 0.06, sb); }, 10, [glow, glowTop]);
  // 2. The near glow.
  layer(function (c, sb) { strokeLine(c, 9, 0.18, sb); }, 6, [glow, glowTop]);
  // 3. The body under the crest.
  layer(function (c) {
    trace(c); c.lineTo(w, h); c.lineTo(0, h); c.closePath();
    c.fillStyle = hues(c); c.fill();
  }, filters ? 1.2 : 0, [fade(ctx, DOWN, true), day]);
  // 4. The glow on the line.
  layer(function (c, sb) { strokeLine(c, 3, 0.60, sb); }, 3, [glow]);
  // 5. The line, in the colour only.
  layer(function (c) { strokeLine(c, 1.1, 0.72, 0); }, 0, [day]);
  // The panel's bottom corners, when this row is the panel's last.
  if (o.round) {
    // The panel's radius token, inside its 1px border. 19 when the token is not set.
    const tr = parseFloat(getComputedStyle(ctx.canvas).getPropertyValue('--lamplight-radius'));
    const r = isFinite(tr) ? Math.max(0, tr - 1) : LAMP_CLIMATE_PANEL_RADIUS;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h - r);
    ctx.arc(w - r, h - r, r, 0, Math.PI / 2);
    ctx.lineTo(r, h);
    ctx.arc(r, h - r, r, Math.PI / 2, Math.PI);
    ctx.closePath(); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  // A triangular dither of one alpha step, against banding in the faint fades.
  const im = ctx.getImageData(0, 0, W, H), d = im.data;
  let seed = (Math.random() * 4294967296) >>> 0 || 1;
  const rnd = function () { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed / 4294967296; };
  for (let i = 3; i < d.length; i += 4) {
    if (d[i] === 0) continue;
    d[i] = Math.max(0, Math.min(255, Math.round(d[i] + rnd() - rnd())));
  }
  ctx.putImageData(im, 0, 0);
}

// The lamplight-panel that holds `el`, through shadow roots.
function lampClimatePanelOf(el) {
  let p = el;
  for (let i = 0; i < 16 && p; i++) {
    p = p.parentNode || p.host;
    if (p && p.tagName === 'LAMPLIGHT-PANEL') return p;
  }
  return null;
}

class LampClimate extends HTMLElement {

  static getStubConfig() {
    return { temperature: '', humidity: '' };
  }

  setConfig(config) {
    lampHeatingRoomCheck(config);
    if (!config) throw new Error('no configuration');
    this._climateIds = lampIdList(config.climate);
    // A4 (design-docs/heating_a4_design.html): `zone:` names the shared zone that heats this room.
    this._zoneIds = lampIdList(config.zone);
    this._zoneNames = lampIdNames(config.zone);
    this._units = lampDuctUnits(config.zone);
    // Phase 14 step C: `air:` names the room's air conditioner (04c-devices.js).
    this._air = lampAcConfig(config.air, true)[0] || null;
    this._heated = this._climateIds.length > 0 || this._zoneIds.length > 0 || !!this._air;
    this._fan = lampFanEntry(config.fan);
    if (!lampSourceEntity(config.temperature) && !config.area && !this._heated && !this._fan) throw new Error('lamplight-climate needs an `area`, `temperature`, `climate`, `air`, `fan` or `zone`');
    // A room with two systems (04d-two-systems.js, R4).
    this._two = !!this._air && (this._climateIds.length > 0 || this._zoneIds.length > 0);
    this._names = Object.assign({}, this._zoneNames, lampIdNames(config.climate));
    if (this._watch) this._watch.stop();
    const self = this;
    this._line = lampOpt('climate', config, 'show_heating') !== false;
    this._watch = this._two && this._line ? new LampTwoWatch(function () { self._key = null; self._update(); }) : null;
    this._config = config;
    // The two sensors. A named one is known now; the area's needs hass (_sensors).
    this._temperature = lampSourceEntity(config.temperature);
    this._heatRgb = lampColour(lampOpt('thermostat', config, 'heating_color'), 'deep');
    this._coolRgb = lampColour(lampOpt('thermostat', config, 'cooling_color'), 'deep');
    this._humidity = lampSourceEntity(config.humidity);
    this._accent = lampClimateTriple(lampColour(config.accent || LAMP_PALETTE.cornflower.soft, 'soft'));
    this._colors = {};
    const own = config.comfort_colors || {};
    Object.keys(LAMP_CLIMATE_COLORS).forEach(function (k) { self._colors[k] = lampColourTriple(own[k] || LAMP_CLIMATE_COLORS[k], 'soft'); });
    this._ramp = lampOpt('climate', config, 'humidity_range');
    this._humColors = lampHumidityColours(config.humidity_colors);
    this._feel = null;   // the comfort settings (lampComfortSettings), read at each update
    const ink = lampClimateMix([255, 255, 255], this._accent, LAMP_CLIMATE_ICON_TINT);
    this._drop = config.humid_icon_color ? lampClimateTriple(lampColour(config.humid_icon_color, 'soft')) : ink;
    this._wave = lampOpt('climate', config, 'show_wave') !== false;
    this._tap = config.tap_action || { action: 'more-info' };
    this._key = null;
    this._day = null;
    this._render();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    // A climate entity that is a fan goes to `fan:`, as in the pop-up. Only Home Assistant knows that it is one.
    const moved = lampFanConfig(hass, this._config);
    if (moved !== this._config) this.setConfig(moved);
    this._sensors();
    if (first) this._startDay();
    // The household's device file, when this room has an air conditioner.
    if (!this._acFile && (this._air || Object.keys(this._units).length || lampAcAny(hass, this._climateIds))) {
      const self = this;
      this._acFile = true;
      lampAcLoad(hass, function () { self._key = null; self._update(); });
    }
    this._update();
  }

  // The sensors of the room (lampRoomSensors). They change when the household changes the area in Home Assistant:
  // the 24 hours then belong to a different sensor, so they are fetched again.
  _sensors() {
    const s = lampRoomSensors(this._hass, this._config), moved = s.temperature !== this._temperature;
    if (!moved && s.humidity === this._humidity) return;
    this._temperature = s.temperature;
    this._humidity = s.humidity;
    this._key = null;
    if (!moved) return;
    this._day = null;
    if (this._dayTimer) this._fetchDay();
  }

  // Re-arm in connectedCallback: Home Assistant detaches and re-attaches cards during a render.
  connectedCallback() {
    if (this._hass) this._startDay();
    if (this._watch && this._hass) this._key = null;   // the watch starts again
    if (this._hass) this._update();   // the dashboard's settings can be read from here on
    if (this._ro && this._card) this._ro.observe(this._card);
  }
  disconnectedCallback() {
    clearInterval(this._dayTimer); this._dayTimer = null;
    if (this._ro) this._ro.disconnect();
    if (this._watch) this._watch.stop();
  }

  getCardSize() { return 3; }

  // ---- the card -----------------------------------------------------------

  _render() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = '';
    const self = this;
    this.style.display = 'block';

    const card = document.createElement('ha-card');
    this._card = card;
    [['background', 'transparent'],
     ['backdrop-filter', 'none'],
     ['-webkit-backdrop-filter', 'none'],
     ['border', 'none'],
     ['border-radius', '0'],
     ['box-shadow', 'none'],
     ['padding', '0 16px ' + (this._wave ? LAMP_CLIMATE_WAVE_PAD : 14) + 'px'],
     ['box-sizing', 'border-box'],
     ['display', 'block'],
     ['position', 'relative']
    ].forEach(function (p) { card.style.setProperty(p[0], p[1], 'important'); });
    card.style.setProperty('font-family', 'var(--primary-font-family, Roboto, Noto, sans-serif)');
    card.style.setProperty('line-height', 'normal');
    if (this._tap.action !== 'none') card.style.cursor = 'pointer';

    // ---- the wave, under everything
    this._canvas = null;
    if (this._wave) {
      const cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;right:0;bottom:0;width:100%;height:' + LAMP_CLIMATE_WAVE_H +
        'px;pointer-events:none;z-index:0;display:block';
      card.appendChild(cv);
      this._canvas = cv;
    }

    // THE GRID (see "The two lines" at the top). The rows align on the baseline, so the humidity sits on the
    // line of the number, and the range on the line of the comfort word. A long comfort phrase wraps in its
    // pill, and the range stays level with its first line.
    const grid = document.createElement('div');
    grid.style.cssText = 'position:relative;z-index:1;display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:14px;align-items:baseline';
    const cell = function (css) {
      const e = document.createElement('div');
      e.style.cssText = css;
      grid.appendChild(e);
      return e;
    };
    this._pool = cell('position:absolute;left:-14px;top:6px;width:230px;height:96px;pointer-events:none');
    this._tWrap = cell('position:relative;grid-area:1/1;min-width:0');
    this._lead = cell('position:relative;grid-area:1/2;justify-self:end;display:flex;align-items:baseline;gap:6px;line-height:1;' +
      'font-size:var(--lamplight-t-inline);letter-spacing:-0.01em;font-variant-numeric:tabular-nums;white-space:nowrap');
    // 12px, the state step: under the number, 15px and 14px were too large (household, 14 Nov 2026).
    // From the number's baseline to the word's: 23px. From the word's to the heating line's: 22px.
    // More padding above the word than below: Roboto's letters sit high in their line, and equal padding left 3px
    // above the ink and 5px below it. The browser puts a baseline on a whole pixel. With 2.625px the ink is in
    // the centre whether the card starts on a whole or a half pixel: 2.5px fails on a desktop, 3px on a phone.
    // Keep to eighths of a pixel: the browser cuts other values to 1/64px, and the baseline then rounds down.
    this._word = cell('position:relative;grid-area:2/1;justify-self:start;box-sizing:border-box;max-width:100%;margin:2.875px 0 -1.875px;padding:2.625px 0 0.375px;' +
      'border-radius:10px;font-size:var(--lamplight-t-state);line-height:1.25;overflow-wrap:anywhere');
    this._quiet = cell('position:relative;grid-area:2/2;justify-self:end;font-size:var(--lamplight-t-state);line-height:1.25;' +
      'font-variant-numeric:tabular-nums;white-space:nowrap;color:var(--lamplight-ink-quiet)');
    // The heating line (row 204) has the full width under the two columns. It can run to a second line, for a
    // long zone name or a longer word in another language. It is never cut.
    this._heat = null;
    this._heatKey = null;
    if ((this._heated || this._fan) && this._line) {
      this._heat = cell('position:relative;grid-area:3/1/4/3;margin:8.5px 0 -1px;font-size:var(--lamplight-t-state);line-height:1.25;align-items:flex-start');
    }
    card.appendChild(grid);
    this.shadowRoot.appendChild(card);

    card.addEventListener('click', function () { self._tapRow(); });

    // Draw the wave again when the row changes size.
    if (this._ro) this._ro.disconnect();
    this._ro = null;
    if (this._wave && typeof ResizeObserver === 'function') {
      this._ro = new ResizeObserver(function () {
        clearTimeout(self._waveWait);
        self._waveWait = setTimeout(function () { self._paintWave(); }, LAMP_REDRAW_WAIT);
      });
      if (this.isConnected) this._ro.observe(card);
    }
  }

  _tapRow() {
    lampTap(this, this._tap, this._temperature || this._climateIds[0] || this._zoneIds[0] || (this._air && this._air.entity) || (this._fan && this._fan.entity));
  }

  // ---- the last 24 hours -----------------------------------------------------

  _startDay() {
    if (this._dayTimer || !this.isConnected) return;
    const self = this;
    this._fetchDay();
    this._dayTimer = setInterval(function () { self._fetchDay(); }, LAMP_CLIMATE_REFETCH_MS);
  }

  async _fetchDay() {
    if (!this._hass) return;
    const own = this._climateIds.length ? this._climateIds : this._zoneIds.length ? this._zoneIds : this._air ? [this._air.entity]
      : this._fan && lampDomain(this._fan.entity) === 'climate' ? [this._fan.entity] : [];
    if (!this._temperature && !own.length) return;   // `area:` alone, and the area has no sensor
    try {
      const now = Date.now(), from = this._temperature;
      const day = from ? await lampClimateDay(this._hass, from, now)
        : lampClimateDayOf(lampClimateMeanSeries(await lampClimateFetchRows(this._hass, own, now - 24 * LAMP_CLIMATE_HOUR, now)), now);
      if (from !== this._temperature) return;   // the sensor changed while this ran
      this._day = day;
    } catch (e) {
      // Keep the last good figures; the next tick tries again.
    }
    this._key = null;
    this._update();
  }

  // ---- the state ------------------------------------------------------------

  _number(id) {
    const s = this._hass.states[id];
    const v = s ? parseFloat(s.state) : NaN;
    return isNaN(v) ? null : v;
  }

  // A temperature sensor in the system unit, or null.
  _temp(id) {
    const v = lampEntityTemp(this._hass, id);
    return isNaN(v) ? null : v;
  }

  // The room's temperature: the sensor, else the mean of the devices' readings. NaN when missing.
  _roomTempRaw() {
    if (this._temperature) return lampEntityTemp(this._hass, this._temperature);
    return this._room ? this._room.temperature.value : NaN;
  }
  _roomTemp() {
    const v = this._roomTempRaw();
    return isNaN(v) ? null : v;
  }

  _stateKey() {
    const t = this._temperature ? this._hass.states[this._temperature] : null;
    const h = this._humidity ? this._hass.states[this._humidity] : null;
    const self = this;
    const units = this._units;
    const dev = this._climateIds.concat(this._zoneIds, Object.keys(units).map(function (id) { return units[id]; }), this._air ? [this._air.entity] : [], this._fan ? [this._fan.entity] : []).map(function (id) {
      const s = self._hass.states[id], a = (s && s.attributes) || {};
      return s ? [s.state, a.hvac_action, a.temperature, a.target_temp_low, a.target_temp_high, a.current_temperature, a.humidity].join(',') : '-';
    }).join(';');
    return (t ? t.state + ':' + t.last_changed : '-') + '|' +
           (h ? h.state + ':' + h.last_changed : '-') + '|' + dev;
  }

  _update() {
    if (!this._hass || !this._card) return;
    this._feel = lampComfortSettings('climate', this._config, this, this._hass);
    const own = lampDashFill('climate', this._config, this, this._hass);
    const heat = lampColour(lampOpt('thermostat', own, 'heating_color'), 'deep'), cool = lampColour(lampOpt('thermostat', own, 'cooling_color'), 'deep');
    if (heat !== this._heatRgb || cool !== this._coolRgb) { this._heatRgb = heat; this._coolRgb = cool; this._heatKey = null; }
    const key = [this._stateKey(), this._feel.key, heat, cool].join('|');
    if (key === this._key) return;
    this._key = key;
    this._room = this._heated || this._fan
      ? lampClimateRoom(this._hass, { temperature: this._temperature || 'device', humidity: this._humidity || 'device', climate: this._climateIds, zone: this._zoneIds, units: this._units, air: this._air, fan: this._fan }) : null;
    this._paintTemperature();
    this._paintComfort();
    this._paintHeat();
    this._paintReadings();
    this._paintWave();
  }

  // The comfort state as { word, colour [r,g,b] }. Only for a room with a reading: see _noReading.
  _comfort() {
    const t = this._roomTempRaw();
    const h = this._humidity ? this._number(this._humidity) : null;
    const f = this._feel || lampComfortSettings('climate', this._config, this, this._hass);
    const k = lampClimateComfort(t, h, f.range, f.damp, f.dry, f.words);
    return { word: k.word, colour: this._colors[k.key] };
  }

  // What the row says when the room has no temperature reading. null: it has one. Two causes:
  //   { word }              it stopped, or its device does not answer: "--" and "No reading"
  //   { word, say, line }   an air conditioner that never gives one (infrared control): what the unit does takes
  //                         the place of the number, and its target goes on the heating line. So does a fan with no
  //                         other device in the room: "Fan on"
  _noReading() {
    if (this._roomTemp() !== null) return null;
    const u = this._room && this._room.air, on = u && u.ok && !this._temperature && !(this._day && this._day.rows.length);
    const f = this._heated ? null : this._fanNow();
    if (f && !this._temperature) return { word: 'No temperature reading', say: { mark: f.on ? 'fan' : null, word: f.name + (f.on ? ' on' : ' off') }, line: '', fan: true };
    if (!on) return { word: (!this._heated && lampAreaGap(this._hass, this._config)) || 'No reading' };
    if (this._two && lampTwoOn(this._room).heat) return { word: 'No temperature reading' };   // the heating line names the two
    const s = lampAcSay(u);
    const target = u.use === 'set' ? lampClimateValueText(lampCombineTargets([u]), s.mark === 'heating' ? 'heat' : s.mark === 'cooling' ? 'cool' : null) : '';
    return { word: 'No temperature reading', say: s,
      line: s.limit ? (u.use === 'humidity' ? 'Set to ' : 'Stops at ') + s.limit : target ? 'Set to ' + target + '°' : '' };
  }

  _paintTemperature() {
    const v = this._roomTemp();
    const c = this._accent;
    const no = this._none = this._noReading();
    this._tWrap.innerHTML = '';
    const num = document.createElement('div');
    num.style.cssText = 'font-weight:300;line-height:1;color:var(--lamplight-ink-strong);' + (no && no.say
      ? 'display:flex;align-items:center;min-height:36px;font-size:var(--lamplight-t-title)'
      : 'font-size:var(--lamplight-t-display);letter-spacing:-0.02em;font-variant-numeric:tabular-nums;white-space:nowrap');
    // The bloom: the light comes from the digits.
    num.style.textShadow = '0 0 10px ' + lampClimateRgb(c, 0.22) + ', 0 0 28px ' + lampClimateRgb(c, 0.10);
    this._tWrap.appendChild(num);
    if (no && no.say) {
      num.innerHTML = '<span style="display:flex;align-items:baseline;gap:9px;min-width:0">' + lampHeatMark(no.say.mark, 26, '', this._dropRgb()) + '<span style="min-width:0">' + lampEsc(no.say.word) + '</span></span>';
    } else {
      num.textContent = v === null ? '--' : lampDisplayNum(this._hass, v, 1);
      const small = function (text, css) {
        const e = document.createElement('i');
        e.style.cssText = 'font-style:normal;letter-spacing:0;color:var(--lamplight-ink-quiet);' + css;
        e.textContent = text;
        num.appendChild(e);
      };
      // The unit is small and close to the digits, so that the number leads.
      small(lampSysTempUnit(this._hass), 'font-size:var(--lamplight-t-state);font-weight:400;margin-left:2px');
      // A mean of the room's valves says so (A4 questions 11 and 13).
      if (this._room && this._room.temperature.avg && v !== null) small('avg', 'font-size:var(--lamplight-t-caption);font-weight:500;letter-spacing:.04em;margin-left:4px');
    }
    // The pool under the number: an eased fall over seven stops, 6.5% at the centre.
    const pool = [[0, 0.065], [0.18, 0.055], [0.36, 0.038], [0.54, 0.022], [0.72, 0.010], [0.88, 0.003], [1, 0]]
      .map(function (s) { return lampClimateRgb(c, s[1]) + ' ' + (s[0] * 100) + '%'; }).join(',');
    this._pool.style.background = 'radial-gradient(ellipse closest-side at 38% 50%,' + pool + ')';
  }

  // The comfort word in its pill: a light tint of the word's own colour, with no outline. Its edge is 2px in
  // from the content edge, in line with the ink of the digits and of the flame. No reading: quiet text, no pill.
  _paintComfort() {
    const st = this._word.style, no = this._none, k = no ? null : this._comfort();
    this._word.textContent = no ? no.word : k.word;
    st.color = no ? 'var(--lamplight-ink-quiet)' : lampClimateRgb(k.colour);
    st.background = no ? 'none' : lampClimateRgb(k.colour, LAMP_CLIMATE_PILL);
    st.fontWeight = no ? 400 : 500;
    st.marginLeft = no ? '0' : '2px';
    st.paddingLeft = st.paddingRight = no ? '0' : '8px';
  }

  // The colour of the drop while the unit dries: the colour of the humidity figure. undefined: no reading.
  _dropRgb() {
    const h = this._humidity ? this._number(this._humidity) : this._room && !isNaN(this._room.humidity.value) ? this._room.humidity.value : null;
    return h === null ? undefined : lampClimateHumidityRgb(h, this._ramp, this._humColors);
  }

  // The room's fan: { on, name }, or null when there is none or it does not answer.
  _fanNow() {
    const u = this._room && this._room.fan;
    return u && u.ok ? { on: u.mode !== 'off', name: this._fan.name || 'Fan' } : null;
  }

  // The fan as the last piece of the line. What is there keeps its colour and moves into a box of its own, so that the two
  // wrap as wholes, as the pieces of a room with two systems do.
  _paintFan(text) {
    const line = this._heat, s = line.style;
    if (s.flexWrap !== 'wrap' && line.firstChild) {
      const box = document.createElement('span');
      box.style.cssText = 'display:inline-flex;align-items:flex-start;min-width:0';
      while (line.firstChild) box.appendChild(line.firstChild);
      line.appendChild(box);
    }
    s.flexWrap = 'wrap';
    s.gap = '4px 12px';
    line.insertAdjacentHTML('beforeend', '<span data-fan style="display:inline-flex;align-items:flex-start;min-width:0">' +
      lampHeatLine(['fan'], 16, [{ text: text, css: 'color:var(--lamplight-ink-quiet);overflow-wrap:anywhere' }], null, undefined, 4) + '</span>');
  }

  // The second line: what the room's heating does now, as the devices report it (lampClimateRowLine).
  // The zone that works takes the place of the word "Heating": the flame already says it.
  _paintHeat() {
    if (!this._heat) return;
    const two = this._two && this._room && this._room.air;
    const no = this._none;
    const l = !this._room ? null : no && no.say ? (no.line ? { text: no.line, tone: 'quiet' } : null) : two ? lampTwoLine(this._hass, this._room, this._air, this._names) : lampClimateRowLine(this._hass, this._room, this._zoneNames);
    const against = two ? this._watch.look(this._hass, this._room) : null;
    // Draw the line only when it says something new: a mark is an SVG with its own gradient.
    const drop = l && ((l.marks && l.marks[0] === 'drying') || (l.pieces && l.pieces[1].mark === 'drying')) ? this._dropRgb() : undefined;
    const f = no && no.fan ? null : this._fanNow(), fan = f && f.on ? f.name + ' on' : '';
    const key = JSON.stringify([l, drop, against, fan]);
    if (key === this._heatKey) return;
    this._heatKey = key;
    this._heat.style.display = l || fan ? 'flex' : 'none';
    this._heat.textContent = '';
    this._heat.style.flexWrap = '';
    this._heat.style.gap = '';
    if (l) this._paintLine(l, drop, against);
    if (fan) this._paintFan(fan);
  }

  _paintLine(l, drop, against) {
    const tone = { heat: 'rgb(' + this._heatRgb + ')', cool: 'rgb(' + this._coolRgb + ')', strong: 'var(--lamplight-ink-strong)', quiet: 'var(--lamplight-ink-quiet)' };
    if (l.pieces) {
      this._heat.style.flexWrap = 'wrap';
      this._heat.style.gap = '4px 12px';
      const spoken = { heating: 'Heating', cooling: 'Cooling', drying: 'Drying', fan: 'Fan only' };
      this._heat.innerHTML = l.pieces.map(function (p) {
        const words = (p.value ? [{ text: p.value + '°', whole: true, css: 'color:' + tone[p.tone] + (p.tone === 'quiet' ? '' : ';font-weight:500') }] : [])
          .concat({ text: p.name, css: 'color:' + tone.quiet + ';overflow-wrap:anywhere' });
        return '<span style="display:inline-flex;align-items:flex-start;min-width:0">' + lampHeatLine(p.mark ? [p.mark] : [], 16, words, [spoken[p.mark]], drop, 4) + '</span>';
      }).join('') + (against ? '<span style="white-space:nowrap">' + lampWarnMark(16, lampTwoNote(this._room, against).head) + '</span>' : '');
      return;
    }
    if (l.icon) {
      this._heat.innerHTML = '<span style="flex:none;margin-right:4px">' + lampMarkIcon(l.icon, 16, 'color:rgba(255,255,255,.62)') + '</span><span style="min-width:0">' + lampEsc(l.text) + '</span>';
      this._heat.style.color = tone[l.tone];
      return;
    }
    if (!l.marks) { this._heat.textContent = l.text; this._heat.style.color = tone[l.tone]; return; }
    const parts = [];
    if (l.names) l.names.forEach(function (n, i) {
      if (i) parts.push({ text: '·', css: 'color:' + tone.quiet });
      parts.push({ text: n.text, css: 'color:' + tone[n.tone] + ';font-weight:500;overflow-wrap:anywhere' });
    });
    else if (l.word) parts.push({ text: l.value + '°', whole: true, css: 'color:' + tone[l.tone] + ';font-weight:500' },
      { text: l.word, css: 'color:' + tone.quiet + ';overflow-wrap:anywhere' });
    else parts.push({ text: l.text, css: 'color:' + tone[l.tone] + (l.tone === 'quiet' ? '' : ';font-weight:500') });
    if (l.rest) parts.push({ text: l.rest, css: 'color:' + tone[l.tone] });
    // A screen reader hears the state from the mark when the line has the zone's name in place of the word.
    const said = !l.names && (!l.word || l.word === 'Heating' || l.word === 'Cooling');
    this._heat.innerHTML = lampHeatLine(l.marks, 16, parts, said ? null : l.marks.map(function (m) { return m === 'heating' ? 'Heating' : 'Cooling'; }), drop, 4);
  }

  // The low and the high, with a new reading taken in.
  _extremes() {
    const v = this._roomTemp(), now = Date.now();
    let lo = this._day ? Object.assign({}, this._day.lo) : null;
    let hi = this._day ? Object.assign({}, this._day.hi) : null;
    if (v !== null) {
      if (!lo || v < lo.v) lo = { v: v, t: now };
      if (!hi || v > hi.v) hi = { v: v, t: now };
    }
    return { lo: lo, hi: hi };
  }

  // The right side: the reading that leads, and the quiet line under it. The rule for every room:
  //   a humidity sensor       the humidity leads and the range goes under it. A sensor that stopped shows "--" and
  //                           keeps its place, so that the row does not move
  //   no humidity sensor      the range leads, in a softer ink than the number: it is not a second reading of now
  //   one value all day       one figure on the quiet line. It never leads
  //   no history yet          no range. No temperature reading: no range, and no "--" for the humidity
  _paintReadings() {
    const x = this._extremes(), no = this._none;
    const f = function (r) { return lampDisplayNum(this._hass, r.v, 1); }.bind(this);
    let range = null, flat = false;
    if (!no && this._day && x.lo && x.hi) {
      flat = f(x.lo) === f(x.hi);
      range = (flat ? f(x.lo) : f(x.lo) + '–' + f(x.hi)) + '°';
    }
    const h = this._humidity ? this._number(this._humidity) : null;
    const wet = !!this._humidity && !(no && h === null), leads = !wet && range !== null && !flat;
    this._lead.style.display = wet || leads ? 'flex' : 'none';
    this._lead.style.color = !wet ? 'var(--lamplight-ink-mid)' : h === null ? 'rgba(255,255,255,0.30)' : lampClimateRgb(lampClimateHumidityRgb(h, this._ramp, this._humColors));
    // The drop glows from the damp band's top end, as the sheet's drop does.
    const glow = h !== null && h >= this._feel.damp[1] ? 'drop-shadow(0 0 3px ' + lampClimateRgb(this._drop, 0.45) + ')' : '';
    // A whole number, as on the Rooms row and the pop-up (critique F20, 31 Oct 2026).
    this._lead.innerHTML = wet ? lampClimateDrop(this._drop, 15, glow) + '<span>' + (h === null ? '--' : Math.round(h) + '%') + '</span>'
      : leads ? '<span>' + range + '</span>' : '';
    this._quiet.style.display = range === null ? 'none' : '';
    this._quiet.innerHTML = range === null ? '' : (leads ? '' : '<span style="color:var(--lamplight-ink-mid);margin-right:5px">' + range + '</span>') + 'last 24 h';
  }

  _paintWave() {
    const cv = this._canvas;
    if (!cv || !this._hass) return;
    if (!this._day || !this._day.rows.length) {
      const c = cv.getContext('2d', { willReadFrequently: true });
      if (c) c.clearRect(0, 0, cv.width, cv.height);
      return;
    }
    const w = this._card.getBoundingClientRect().width;
    if (w < 10) return;
    // Round the corners only when this row is the last in its panel.
    const panel = lampClimatePanelOf(this);
    const pb = panel ? panel.getBoundingClientRect().bottom : null;
    const round = pb !== null && Math.abs(pb - this._card.getBoundingClientRect().bottom) < 3;
    lampClimateWave(cv, {
      w: w, h: LAMP_CLIMATE_WAVE_H, dpr: window.devicePixelRatio || 1,
      values: lampClimateWaveValues(this._day, Date.now(), this._roomTemp()),
      accent: this._accent, round: round,
      minSpan: lampTempDeltaTo(LAMP_CLIMATE_WAVE_MIN_SPAN, '°C', lampSysTempUnit(this._hass))
    });
  }
}

customElements.define('lamplight-climate', LampClimate);

window.customCards = window.customCards || [];
window.customCards.push({
  type: 'lamplight-climate',
  name: 'Lamplight Climate Row',
  description: 'A room header: the temperature and its comfort word, the humidity, the range of the last 24 hours, and a wave of the day.',
  preview: false
});
