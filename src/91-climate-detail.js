// lamplight-climate-detail. The body of a climate pop-up: three answers about a room.
//
// THE DECISION (15 Nov 2026, design-docs/climate_quiet_options.html, option 2 "Three Answers")
// The household asked the sheet to feel like a premium smart-home product, not a weather instrument.
// It asks three things of a room, in this order: how does it feel now; how has it been; is there
// anything worth addressing. The old sheet answered each question up to four times (the reading and
// the 24-hour low each appeared four times), and its last three sections had one identical form, so
// nothing told the eye which one mattered. Until this date the body was, top to bottom: the reading
// at 36px, a lead sentence, a detail line, Inside and out (a key, a gutter of 5-degree figures, the
// weather's low and high with their times), Nights, Damp (a sentence, a humidity chart, a bar of the
// week's hours) and The week (option 8 of popup_sheets_rework_options.html, 27 Sep 2026, and option 15
// "On the Clock" of climate_card_options.html, 13 Nov 2026).
//
// THE SHEET, top to bottom:
//   Now            the reading at 56px (the type table's `reading` step), and beside it the comfort
//                  word and the humidity now
//   Last 24 hours  the chart (90c-climate-chart.js): the room's line in `line_color`, an orange or a blue light
//                  under it while a device worked, the daylight with sunrise and sunset, and the low and high with
//                  their times. A finger on it reads any moment. Under it, two columns of names and values: how long the
//                  heating or the cooling was on, the weather against the room, and a day that is not usual. The humidity has a
//                  line under the room's, over the same clock, when it moved 10 points or more. Until 28 Dec 2026 the weather was a line on the
//                  room's own scale (d-156), over a blue band and a night box with a moon.
//                  The last of them is the nights: with `bedroom: true`, how many were cool enough for
//                  sleep (a night's mean at or under `sleep_max_temp`); else the range of the night means.
//   The notes      only when one of these is true; on a normal day there is none. Each has a title of its own, so no heading
//                  stands over them (until 1 January 2027: "Worth a look").
//                  Measured over a year of hourly readings (one check a day, 331 to 339 days a room):
//     humid        the week stays humid (kind `stays`, below): 43% of days in the Bedroom, 33% in the
//                  Bathroom, 0 to 8% elsewhere
//     colder       the last 24 hours went 2 degrees under the lowest of the 7 days before: 1.2 to 1.5%
//                  of days in each room
//     warmer       the last 24 hours went 2 degrees over the highest of the 7 days before: 1.8 to 3.6%
//                  A fixed rate of change was rejected: the heating and the shower set it off (a rise of
//                  2 degrees in 2 hours on 42% of the Hallway's days).
//
// THE HUMID RULE (kind `stays`, 7 Nov 2026, option 1 of design-docs/climate_damp_wording_options.html):
// a humidity peak took over 24 hours to clear, and 3/4 of the hours or more were at the middle band
// or above. "Humid all week" when every hour was, else "Humid most of the week".
//
// A ROW IS OPTIONAL WHEN ITS DATA IS
// `humidity` is optional. Without it there is no humidity beside the reading and no humid note.
// `outside` is optional. Without it there is no sentence on the weather.
// `graph` is optional: another household can still put a mini-graph-card slot at the foot of the
// sheet, with its night bands and day strip. Lamplight does not reimplement the sparkline.
//
// A ROOM'S OWN HEATING (4 Dec 2026, design-docs/heating_rooms_options.html rev 4, sheet option A "The
// Stepper", option C "The Dial, If You Want It"; master design rows 204 and 205). With `climate:` (the
// room's zone or valves):
//   the devices    between Now and Last 24 hours, a row for each device (29 December 2026, option 4 "Every Name Opens" of
//                  design-docs/climate_declutter_options.html). The rows are in 19g-climate-rows.js,
//                  and the records and the notes in 19h-room-devices.js. A row has the name, what the device does under
//                  it, and its stepper (18-stepper.js). It is the same with one device and with three, so there is no heading
//                  over the rows (R3), and no line stands alone under them (R2). The stepper is the target, so the words do
//                  not say it. A press moves one step (the largest step of the valves, else 0.5°); the card sends
//                  `send_delay_ms` after the last press.
//                  A gear and a chevron after a name: its settings open in the row. A chevron alone: something to read.
//                  Until this date a room with one device had a heading with a power switch, a stepper and a settings box.
//                    radiators   the valves of `climate:`, set together. With more than one, the name opens the TRVs (11A):
//                                each with its own reading, a flame while it gives heat, and what is not as usual. The list is
//                                on the panel, with no surface, because a reading is not a setting. "battery low" (at or under
//                                the batteries panel's replace_soon level, 20%) is on the closed row too
//                    a zone      `zone:`. A change is for the whole zone, and the words say it. Two zones have a row each. A
//                                zone of a ducted unit is "Air conditioner", and its vent is in its settings
//                    an air conditioner   `air:`, or one in `climate:` (lampIsAc). In Dry the stepper is the limit, or the
//                                humidity on a unit that dries to one; in Fan only it is the fan speed. Its settings are the mode,
//                                the fan speed, the swing and the preset (19d-air-controls.js), with Off as the last mode.
//                                A unit that is off has one power button in the stepper's place
//                    a fan       `fan:` (04g-fan.js). The stepper is its speed. A fan with no speeds has a switch
//                  `control: dial` puts the #heating dial over the rows, in place of the steppers. Then there is a row only
//                  for a name that opens something
//   W3             valves with a zone: when the valves want heat and report heating but the zone does not call, for
//                  `open_window_minutes` (2), the row says why, in ember ("Upstairs is set to 20°, so it isn't heating")
//   the warning    under the rows: the heating and the air conditioner work against each other (04d-two-systems.js)
//   a note         "Window open while heating" (ember) when one of `windows` has been open
//                  `open_window_minutes` (2) while a device heats
// LAST 24 HOURS IS CLOSED AT FIRST (5D "What the Day Did", 29 December 2026). The row has the name, what happened in words
// ("16.1–20.9° · heating 6½ h · cooling 1 h") and a small line of the day. The name opens the chart with its legend, its
// facts and the nights. The phone remembers it, in localStorage, for all the rooms: people who want the graph keep it.
// Settings start closed every time. A room with no device has the chart in view always, because there is little else.
// The legend under the chart (31 Dec 2026, design-docs/chart_tabs_options.html, option 2 with the buttons of 2E). The set temperature is
// on the chart when the sheet opens, and its name in the legend is a button that turns it off and on. With two devices each has a
// button, one line at a time, and the chart starts with the one that works or that worked last. Until then the choice was in tabs over the
// chart, which started with the room alone, and a user thought that the set temperatures were missing.
// Without `temperature`, the reading, the chart and the week come from the mean of the devices'
// current_temperature, and Now says "measured at the radiators": a valve reads high while it heats.
// With no valve reading, the zone gives the number and Now says "measured at the Upstairs thermostat".
// A mean of two valves or more says "avg" beside the number. With no temperature reading and nothing to say about the
// humidity there is no Now: the sheet starts with the device, which says "no temperature reading".
// The week then comes from the devices' history (about 90 KB a device), fetched once an hour.
//
// Configuration:
//   area            The same as the room's lamplight-climate: the room's area, for its two sensors
//   temperature     optional. The same as on the row: an entity or `device`, in place of the area's sensor
//   climate         optional. The room's valves (or its own zone): one entity, a list, or items { entity, name }
//   zone            optional (step A4). The shared zone that heats the room: an entity or { entity, name }.
//   air             optional. The room's air conditioner: a climate entity, or { entity, ... } with the keys
//                   of a device rule (04c-devices.js)
//   fan             optional. The room's fan: a fan entity, a climate entity made for a fan, or { entity, name }
//   cooling_color   "r,g,b". The state while a device cools. The thermostat's default
//   windows         optional. The room's window contacts (on = open), for the window note
//   open_window_minutes   the window note's wait. Default 2
//   control         'stepper' (default) or 'dial'
//   heating_color, send_delay_ms   the same keys and defaults as lamplight-house-climate
//   humidity        optional. See above
//   bedroom         true for a bedroom: the nights say how many nights were cool enough for sleep
//   sleep_max_temp  a night whose average is above this is warm for sleep. In the system unit.
//                   Default 20 °C (68 °F)
//   unusual_gap     the number of degrees past the lowest or highest of the week before that makes a
//                   day colder or warmer than usual. In the system unit. Default 2 °C (3.6 °F)
//   damp_range      [middle, high] humidity bands, in %. Default [60, 70]
//   night_hours     [start hour, end hour], in the profile's time zone, for the nights. Default [23, 7]
//   outside         optional. The outdoor temperature sensor, for the sentence under the chart
//   outside_line    true: the weather also has a small chart of its own. Default false
//   daylight        false: no sunrise or sunset on the chart. Default true
//   humidity_chart  'auto' (default): a small chart when the humidity moved 10 points or more. 'always' or 'never'
//   sun_entity      default sun.sun
//   line_color      "r,g,b" | hex | rgb(). The room's line. Default white
//   graph           optional. A whole card configuration for a mini-graph-card slot at the foot
//   comfort_range, comfort_words, dry_below   the same keys and defaults as lamplight-climate (comfort_range is
//                  in the system unit, default 18 to 25 °C or 64.4 to 77 °F; comfort_colors
//                  is no longer read). The word follows the same rule (lampClimateComfort): "Cool and humid"
//                  from damp_range[1], "Humid" alone when the temperature is in range.
//                  These three and damp_range can also be set once for the whole dashboard (04h-dashboard.js),
//                  and so can heating_color, cooling_color, send_delay_ms, open_window_minutes, outside,
//                  outside_line, daylight and humidity_chart

const LAMP_CLIMATE_DETAIL_STATS_MS = 5 * 60 * 1000;
const LAMP_CLIMATE_DETAIL_HOUR = 3600000;
const LAMP_CLIMATE_DETAIL_WEEK_HOURS = 168;
// Over this time, all the peaks of a long spell wait for the same hour, so the time measures the
// spell and not a recovery. Measured 7 Nov 2026: of 415 weeks in five rooms, 39 had a clear time over
// 24 hours, and in each of the 39 the room was at the middle band or above for 95% of the hours.
const LAMP_CLIMATE_DETAIL_CLEAR_MAX_H = 24;
const LAMP_CLIMATE_DETAIL_STAYS_SHARE = 0.75;
// "Colder or warmer than usual": `unusual_gap` degrees past the lowest or highest of the 7 days
// before the last 24 hours. The rule needs 20 of the last 24 hours and 140 of the 168 before.
// The colour of the mark on each note: the humidity's blue, and the spectrum at 13 and 28 degrees.
const LAMP_CLIMATE_DETAIL_LOOK = { humid: '140,200,255', colder: 13, warmer: 28 };

// `hass` is the last parameter of each function here that prints a time or a weekday, or that
// reads an hour of the day. It is optional: with no hass the text is en-GB and 24-hour, and the
// hours are the browser's, as before phase 13. With hass, the hours are in the profile's time zone.
function lampClimateDetailWeekday(t, long, hass) {
  return lampWeekday(hass, new Date(t), long);
}

// The hour of t, on the hour: "09:00" on the 24-hour clock, "9 AM" on the 12-hour clock.
function lampClimateDetailHM(t, hass) {
  const w = lampWall(hass, t);
  return lampHourTick(hass, lampZoneDate(hass, w.y, w.mo, w.d, w.h, 0, 0));
}

// Keep the rows the recorder gives for one sensor, oldest first, inside the last `hours` (168).
// `conv` is optional: it moves a value from the unit of the entity into the system unit.
function lampClimateDetailRows(list, now, hours, conv) {
  const cv = conv || function (v) { return v; };
  return (list || [])
    .map(function (r) {
      return { t: typeof r.start === 'number' ? r.start : Date.parse(r.start),
        mean: r.mean == null ? r.mean : cv(r.mean), min: r.min == null ? r.min : cv(r.min), max: r.max == null ? r.max : cv(r.max) };
    })
    .filter(function (r) { return r.t >= now - (hours || LAMP_CLIMATE_DETAIL_WEEK_HOURS) * LAMP_CLIMATE_DETAIL_HOUR; })
    .filter(function (r) { return r.mean !== null && r.mean !== undefined; })
    .sort(function (a, b) { return a.t - b.t; });
}

// The nights, matched by the hour in the profile's time zone so a change of summer time does not break them. A night is
// kept when it has ended and half of its hours or more have a reading. Each night: its start, the
// mean and the lowest temperature, and the humidity at its first and last hour.
function lampClimateDetailNights(tRows, hRows, night, now, hass) {
  const len = night[1] > night[0] ? night[1] - night[0] : 24 - night[0] + night[1];
  const hBy = new Map(hRows.map(function (r) { return [r.t, r]; }));
  const out = [];
  tRows.forEach(function (r) {
    if (lampWall(hass, r.t).h !== night[0]) return;
    // The end is the next hour whose hour in that zone is the night's end, found on the clock, not by
    // adding `len` hours: the night the clocks change is one hour longer or shorter.
    let end = r.t + len * LAMP_CLIMATE_DETAIL_HOUR;
    for (let k = len - 1; k <= len + 1; k++) {
      const t = r.t + k * LAMP_CLIMATE_DETAIL_HOUR;
      if (lampWall(hass, t).h === night[1]) { end = t; break; }
    }
    if (end > now) return;
    const rows = tRows.filter(function (x) { return x.t >= r.t && x.t < end; });
    if (rows.length < len / 2) return;
    const last = rows[rows.length - 1];
    const ha = hBy.get(r.t), hb = hBy.get(end - LAMP_CLIMATE_DETAIL_HOUR) || hBy.get(last.t);
    out.push({
      t: r.t,
      mean: rows.reduce(function (s, x) { return s + x.mean; }, 0) / rows.length,
      min: Math.min.apply(null, rows.map(function (x) { return x.min; })),
      hStart: ha ? ha.mean : null,
      hEnd: hb ? hb.mean : null
    });
  });
  return out;
}

// The week's damp, from the hourly humidity. `bands` is [middle, high].
function lampClimateDetailDamp(hRows, nights, bands) {
  const mid = bands[0], high = bands[1], clear = (mid + high) / 2;
  const o = { under: 0, middle: 0, over: 0, total: hRows.length, peaks: [], kind: 'dry' };
  hRows.forEach(function (r) {
    if (r.mean >= high) o.over++; else if (r.mean >= mid) o.middle++; else o.under++;
  });
  // A peak is a run of hours whose highest reading reaches `high`. It clears at the first hour
  // after its highest reading whose mean is back under the middle of the two bands.
  for (let i = 0; i < hRows.length; i++) {
    if (hRows[i].max < high) continue;
    let j = i;
    while (j + 1 < hRows.length && hRows[j + 1].max >= high) j++;
    let top = hRows[i];
    for (let k = i; k <= j; k++) if (hRows[k].max > top.max) top = hRows[k];
    let cleared = null;
    for (let k = hRows.indexOf(top) + 1; k < hRows.length; k++) {
      if (hRows[k].mean < clear) { cleared = hRows[k]; break; }
    }
    // `waitH` also counts a peak that has not cleared: the time from the peak to the last reading.
    const until = cleared || hRows[hRows.length - 1];
    o.peaks.push({ v: top.max, t: top.t, clearH: cleared ? (cleared.t - top.t) / LAMP_CLIMATE_DETAIL_HOUR : null,
      waitH: (until.t - top.t) / LAMP_CLIMATE_DETAIL_HOUR });
    i = j;
  }
  const longWait = o.peaks.some(function (p) { return p.waitH > LAMP_CLIMATE_DETAIL_CLEAR_MAX_H; });
  const changes = nights.filter(function (n) { return n.hStart !== null && n.hEnd !== null; })
    .map(function (n) { return { d: n.hEnd - n.hStart, a: n.hStart, b: n.hEnd }; });
  const avg = function (a) { return a.reduce(function (s, v) { return s + v; }, 0) / a.length; };
  if (changes.length >= 3) {
    const up = changes.filter(function (c) { return c.d > 0; }).length;
    const md = avg(changes.map(function (c) { return c.d; }));
    o.nights = { n: changes.length, up: up, md: md,
      a: avg(changes.map(function (c) { return c.a; })), b: avg(changes.map(function (c) { return c.b; })) };
  }
  if (longWait && o.middle + o.over >= o.total * LAMP_CLIMATE_DETAIL_STAYS_SHARE) o.kind = 'stays';
  else if (o.peaks.length) o.kind = 'peaks';
  else if (o.nights && o.nights.up >= o.nights.n - 2 && o.nights.md >= 1) o.kind = 'rise';
  else if (o.nights && o.nights.n - o.nights.up >= o.nights.n - 2 && o.nights.md <= -1) o.kind = 'drier';
  else if (o.total && o.middle + o.over >= o.total / 2) o.kind = 'often';
  return o;
}

// "Humid all week" when every hour is at the middle band or above, else "Humid most of the week".
function lampClimateDetailStaysWord(o) {
  return o.middle + o.over === o.total ? 'humid all week' : 'humid most of the week';
}

// The nights, the last of the facts under the chart, in the form of lampClimateChartSay: { k, b, t }, or null.
// `hass` is optional: it sets the number format of the printed degrees.
function lampClimateDetailSleepSay(nights, sleep, sleepMax, hass) {
  if (!nights.length) return null;
  const n = nights.length, k = 'Nights this week';   // it covers up to seven nights, so it says so (29 December 2026)
  if (!sleep) {
    const lo = Math.min.apply(null, nights.map(function (x) { return x.mean; }));
    const hi = Math.max.apply(null, nights.map(function (x) { return x.mean; }));
    // One number when both ends are the same.
    const a = lampDisplayNum(hass, lo, 1), b = lampDisplayNum(hass, hi, 1);
    return { k: k, b: (a === b ? a : a + '–' + b) + '°' };
  }
  const good = nights.filter(function (x) { return x.mean <= sleepMax; }).length;
  return { k: k, b: good === n || !good ? 'All ' + n : good + ' of ' + n, t: good ? 'good for sleep' : 'warm for sleep' };
}

// Colder or warmer than usual. `rows` are the hourly rows of the last 192 hours, oldest first.
// Each answer: { v (the reading), t (its hour), by (degrees past the week before) }, or null.
// `gap` is in the unit of the rows. Default: the stored gap, in degrees C.
function lampClimateDetailUnusual(rows, now, gap) {
  if (gap === undefined) gap = lampDefault('climate-detail', 'unusual_gap');
  const cut = now - 24 * LAMP_CLIMATE_DETAIL_HOUR;
  const day = rows.filter(function (r) { return r.t > cut; });
  const prev = rows.filter(function (r) { return r.t <= cut && r.t > cut - LAMP_CLIMATE_DETAIL_WEEK_HOURS * LAMP_CLIMATE_DETAIL_HOUR; });
  if (day.length < 20 || prev.length < 140) return { colder: null, warmer: null };
  const lowest = function (a) { return a.reduce(function (p, q) { return q.min < p.min ? q : p; }); };
  const highest = function (a) { return a.reduce(function (p, q) { return q.max > p.max ? q : p; }); };
  const dl = lowest(day), dh = highest(day), pl = lowest(prev).min, ph = highest(prev).max;
  return {
    colder: dl.min <= pl - gap ? { v: dl.min, t: dl.t, by: pl - dl.min } : null,
    warmer: dh.max >= ph + gap ? { v: dh.max, t: dh.t, by: dh.max - ph } : null
  };
}

// The room's mean at each hour of the day in the week before the last 24 hours: { hour: mean }, or null when the week
// has less than 140 of its 168 hours. The hour is the hour in the profile's time zone.
function lampClimateDetailUsual(rows, now, hass) {
  const cut = now - 24 * LAMP_CLIMATE_DETAIL_HOUR, by = {}, out = {};
  const prev = rows.filter(function (r) { return r.t <= cut && r.t > cut - LAMP_CLIMATE_DETAIL_WEEK_HOURS * LAMP_CLIMATE_DETAIL_HOUR; });
  if (prev.length < 140) return null;
  prev.forEach(function (r) { const h = lampWall(hass, r.t).h; (by[h] = by[h] || []).push(r.mean); });
  Object.keys(by).forEach(function (h) { out[h] = by[h].reduce(function (a, b) { return a + b; }, 0) / by[h].length; });
  return out;
}

// The notes of the week, in the order the household asked: damp first, then the temperature.
// Each: { kind, head, line }.
// `hass` is optional: it sets the number format of the printed degrees.
function lampClimateDetailLooks(damp, unusual, bands, hass) {
  const out = [];
  if (damp && damp.kind === 'stays') {
    const n = damp.middle + damp.over, word = lampClimateDetailStaysWord(damp);
    const top = damp.peaks.reduce(function (a, b) { return b.v > a.v ? b : a; });
    out.push({ kind: 'humid', head: word.charAt(0).toUpperCase() + word.slice(1),
      line: 'At ' + bands[0] + '% or more for ' + (n === damp.total ? 'every hour of the week' : n + ' of ' + damp.total + ' hours') +
        (damp.over ? ', and ' + bands[1] + '% or more for ' + damp.over : '') + '. The highest was ' + Math.round(top.v) + '%.' });
  }
  if (unusual && unusual.colder) {
    const c = unusual.colder;
    out.push({ kind: 'colder', head: 'Colder than usual',
      line: 'Down to ' + lampDisplayNum(hass, c.v, 1) + '° at ' + lampClimateDetailHM(c.t, hass) + ', ' + lampDisplayNum(hass, c.by, 1) + '° lower than any time in the week before.' });
  }
  if (unusual && unusual.warmer) {
    const w = unusual.warmer;
    out.push({ kind: 'warmer', head: 'Warmer than usual',
      line: 'Up to ' + lampDisplayNum(hass, w.v, 1) + '° at ' + lampClimateDetailHM(w.t, hass) + ', ' + lampDisplayNum(hass, w.by, 1) + '° higher than any time in the week before.' });
  }
  return out;
}

// ---- the chart of the last 24 hours ------------------------------------------------

// The value of a step series at time t: the last reading at or before t.
function lampClimateDetailAt(pts, t) {
  let v = pts[0][1];
  for (let i = 0; i < pts.length; i++) { if (pts[i][0] <= t) v = pts[i][1]; else break; }
  return v;
}

// Text width at 11px Roboto, near enough to keep two labels apart.
function lampClimateDetailTextW(txt) {
  let w = 0;
  for (const c of txt) w += /[0-9]/.test(c) ? 6.2 : /[:·.]/.test(c) ? 2.8 : /\s/.test(c) ? 2.8 : c === '°' ? 4 : /[A-Z]/.test(c) ? 7.6 : 6;
  return w;
}

const LAMP_CLIMATE_DETAIL_CSS = '<style>' +
  '.cd{font-family:var(--primary-font-family, Roboto, Noto, sans-serif);color:#fff;line-height:1.25}' +
  '.cd-now{display:flex;align-items:flex-end;gap:14px;padding:0 2px}' +
  '.cd-big{font-size:var(--lamplight-t-reading);font-weight:300;letter-spacing:-.02em;line-height:1;color:var(--lamplight-ink-strong);font-variant-numeric:tabular-nums}' +
  '.cd-big span{font-size:var(--lamplight-t-title);font-weight:300;letter-spacing:0;color:var(--lamplight-ink-soft);vertical-align:top;position:relative;top:3px;margin-left:1px}' +
  '.cd-feel{display:flex;flex-direction:column;gap:3px;padding-bottom:7px}' +
  '.cd-big em{font-style:normal;font-size:var(--lamplight-t-caption);font-weight:500;letter-spacing:.04em;color:var(--lamplight-ink-quiet);margin-left:4px}' +
  '.cd-feel b{font-size:var(--lamplight-t-name);font-weight:500;color:var(--lamplight-ink-strong)}' +
  '.cd-feel span{font-size:var(--lamplight-t-body);color:var(--lamplight-ink-soft)}' +
  '.cd-eb{display:flex;justify-content:space-between;align-items:baseline;padding:24px 2px 12px;line-height:1;font-size:var(--lamplight-t-label);font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--lamplight-ink-quiet)}' +
  '.cd-sh{' + LAMP_HEADING + ';padding:24px 2px 8px}' +
  '.cd-eb span{font-size:var(--lamplight-t-caption);font-weight:400;letter-spacing:0;text-transform:none;color:var(--lamplight-ink-quiet)}' +
  // The chart goes to the edges of the pop-up's sheet (94-popup.js gives the padding), and past the card's own 2px.
  // Outside a pop-up it stays inside the card.
  '.cd-io-chart{position:relative;margin:0 calc((var(--lamplight-sheet-pad, -2px) + 2px) * -1);touch-action:pan-y;cursor:crosshair}' +
  // The facts under the chart: the names stand in a quiet column, and the values line up beside it. Each of them can take a second line.
  '.cd-says{display:grid;grid-template-columns:fit-content(45%) minmax(0,1fr);gap:9px 16px;margin:14px 2px 0;font-size:var(--lamplight-t-body);line-height:1.35;color:var(--lamplight-ink-soft)}' +
  '.cd-says dt{color:var(--lamplight-ink-quiet)}.cd-says dd{margin:0;font-variant-numeric:tabular-nums}.cd-says b{font-weight:500;color:var(--lamplight-ink-strong)}' +
  '.cd-says dd span{display:block;font-size:var(--lamplight-t-state);color:var(--lamplight-ink-quiet)}' +
  // The time that a finger reads stands in place of the heading, so it has the heading's type (.cd-nm).
  '.cd-at{font:500 var(--lamplight-t-body)/1.3 var(--primary-font-family, Roboto, Noto, sans-serif);letter-spacing:0;text-transform:none;color:var(--lamplight-ink-strong);font-variant-numeric:tabular-nums}' +
  // Last 24 hours: a row like those of the devices while it is closed, and the heading of the chart while it is open.
  '.cd-day{display:flex;align-items:center;gap:10px;width:100%;min-height:58px;box-sizing:border-box;margin:20px 0 0;padding:5px 6px 5px 2px;border:0;border-top:1px solid rgba(255,255,255,.07);background:none;text-align:left;cursor:pointer;' +
    'font:inherit;color:inherit;-webkit-tap-highlight-color:transparent}' +
  '.cd-day .tx{flex:1;min-width:0}.cd-day svg.dl{flex:none;display:block;overflow:visible}' +
  '.cd-nm{display:inline-flex;align-items:center;gap:7px;margin:0;padding:0;border:0;background:none;text-align:left;font:500 var(--lamplight-t-body)/1.3 var(--primary-font-family, Roboto, Noto, sans-serif);letter-spacing:0;text-transform:none;color:var(--lamplight-ink-strong)}' +
  // Open, the heading keeps the line and the full width of the closed row, so all of it closes the chart. Until 31 December 2026 only the
  // words did (113px of 327px), with no line, and they looked like a caption of the chart. The words stand where they do in the closed row,
  // and most of the target is under them, down to the chart. The chart itself stays free, because a touch there reads the temperature.
  '.cd-top[data-fold]{display:block;margin:20px 0 0;padding:0;border-top:1px solid rgba(255,255,255,.07)}' +
  'button.cd-nm{position:relative;z-index:1;display:flex;width:100%;box-sizing:border-box;padding:10.8px 6px 24px 2px;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
  '.cd-day:focus-visible,button.cd-nm:focus-visible{outline:2px solid rgba(255,255,255,.4);outline-offset:-2px;border-radius:8px}' +
  '.cd-did{display:block;margin-top:1px;font-size:var(--lamplight-t-state);line-height:1.35;color:var(--lamplight-ink-quiet)}.cd-did span{white-space:nowrap}' +
  // The box that slides when the day opens or closes (_slideDay). While it slides, what goes away (.cd-gone) lies over the new content.
  // A light or the chart may go past the sides, so only the height is cut. The margins stay inside, so the height is the full height.
  '.cd-fold{position:relative;display:flow-root}.cd-fold[data-slide]{overflow-x:visible;overflow-y:clip}' +
  '.cd-gone{position:absolute;left:0;right:0;top:0;pointer-events:none}.cd-gone .cd-nm{visibility:hidden}' +
  '.cd-top{position:relative}' +
  // The legend. A button is 32px high, as the pill of the settings, and 44px to tap. Off, it has the flat ring of the minus and the plus;
  // on, the satin of the selected word in the settings (LAMP_TRACK). A sample that is off keeps its color, so that the line it brings is known.
  '.cd-key{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin:8px 0 0 2px;font-size:var(--lamplight-t-state);line-height:16px;color:var(--lamplight-ink-soft)}.cd-key:empty{display:none}' +
  '.cd-key>span{display:flex;align-items:center;min-height:44px;margin-right:8px}.cd-key[data-many]>span{flex-basis:100%;min-height:24px;margin:4px 0 0}' +
  '.cd-smp{flex:none;display:flex;flex-direction:column;gap:3px;width:16px;margin-right:7px;transition:opacity .2s}.cd-smp i{height:2px;border-radius:1px}' +
  // Two or more devices: the words stand in a column of their own, so that a button on a second line stays beside them, under the first one.
  '.cd-key>div{display:contents}.cd-key[data-many]>div{flex:1 1 100%;min-width:0;display:grid;grid-template-columns:fit-content(40%) minmax(0,1fr);align-items:start;column-gap:12px}' +
  // In place of a button: this device had no set temperature in the day, so there is no line to turn on.
  '.cd-key .no{display:flex;align-items:center;min-height:44px;margin:0;color:var(--lamplight-ink-quiet)}.cd-set+div .no{padding:0 4px}' +
  '.cd-notes:not(:empty){margin-top:22px}' +
  '.cd-set{display:flex;align-items:center;min-height:44px}.cd-set+div{display:flex;flex-wrap:wrap;gap:0 8px;min-width:0}' +
  '.cd-key button{all:unset;box-sizing:border-box;position:relative;isolation:isolate;display:flex;align-items:center;min-height:44px;max-width:100%;padding:12px;font-weight:500;color:var(--lamplight-ink-soft);cursor:pointer;transition:color .2s;-webkit-tap-highlight-color:transparent}' +
  '.cd-key button::before,.cd-key button::after{content:"";position:absolute;left:0;right:0;top:6px;bottom:6px;box-sizing:border-box;border-radius:16px;z-index:-1;pointer-events:none;transition:opacity .2s,background-color .2s}' +
  '.cd-key button::before{border:1px solid rgba(255,255,255,.22)}' +
  '.cd-key button::after{opacity:0;background:linear-gradient(180deg,rgba(255,255,255,' + LAMP_TRACK.fill[0] + '),rgba(255,255,255,' + LAMP_TRACK.fill[1] + '));box-shadow:inset 0 0 0 1px rgba(255,255,255,' + LAMP_TRACK.edge + ')}' +
  '.cd-key button .cd-smp{opacity:.45}' +
  '.cd-key [aria-pressed=true]{color:var(--lamplight-ink-strong)}.cd-key [aria-pressed=true]::before{opacity:0}.cd-key [aria-pressed=true]::after,.cd-key [aria-pressed=true] .cd-smp{opacity:1}' +
  '.cd-key button:active::before{background:rgba(255,255,255,.12)}.cd-key [aria-pressed=true]:active::after{opacity:.7}' +
  '.cd-key button:focus-visible::before{opacity:1;outline:2px solid var(--lamplight-ink-soft);outline-offset:2px}' +
  '.cd-was{position:absolute;left:0;top:0;pointer-events:none}' +
  '@media (prefers-reduced-motion:reduce){.cd-key button,.cd-key button::before,.cd-key button::after,.cd-smp{transition:none}}' +
  '.cd-live{position:absolute;left:2px;right:2px;top:24px;display:flex;justify-content:space-between;align-items:baseline}' +
  '[data-fold]>.cd-live{top:11px}' +
  '.cd-top.on>:not(.cd-live){visibility:hidden}' +
  '.cd-eb .cd-read{margin:-1px 0;white-space:nowrap;color:var(--lamplight-ink-soft);font-variant-numeric:tabular-nums}.cd-read b{font-weight:500;color:var(--lamplight-ink-strong)}' +
  lampLookCss() + lampClimateRowsCss() +
  '.cd-dev{padding-top:20px}' +
  '.cd-graph-wrap{position:relative;margin-top:4px}' +
  '.cd-bands{position:absolute;inset:0;width:100%;height:100%;z-index:0}' +
  '.cd-child{position:relative;z-index:1;display:block}' +
  '</style>';

// LAMP_SVG_NS is declared in 97-plug-detail.js; every module shares one closure.

class LampClimateDetail extends HTMLElement {

  static getStubConfig() {
    return { temperature: '' };
  }

  setConfig(config) {
    lampHeatingRoomCheck(config);
    if (!config) throw new Error('no configuration');
    this._given = config;
    // The dashboard's values for the keys that this card does not have (04h-dashboard.js).
    const base = this._hass ? lampDashFill('climate-detail', config, this, this._hass) : config;
    this._dash = this._hass ? lampDashSig('climate-detail', config, this, this._hass) : '';
    const c = this._hass ? lampFanConfig(this._hass, base) : base;
    this._moved = c !== base;
    this._setup(c);
  }

  // `config` is the household's, with a climate entity that is a fan moved to `fan:` (lampFanConfig).
  _setup(config) {
    const s = this._set = lampRoomSetup(config);   // the devices of the room (19h-room-devices.js)
    if (!lampSourceEntity(config.temperature) && !config.area && !s.heated && !s.fan) throw new Error('lamplight-climate-detail needs an `area`, `temperature`, `climate`, `air`, `fan` or `zone`');
    this._config = config;
    // A named sensor is known now; the area's needs hass (_sensors).
    this._temperature = lampSourceEntity(config.temperature);
    // The room's own heating (step A3).
    this._dialMode = !s.two && s.climate.length > 0 && !s.zone.length && lampOpt('climate-detail', config, 'control') === 'dial';
    this._heatRgb = lampColour(lampOpt('thermostat', config, 'heating_color'), 'deep');
    this._coolRgb = lampColour(lampOpt('thermostat', config, 'cooling_color'), 'deep');
    this._fan = null;
    this._room = null;
    this._devWeek = null;
    this._humidity = lampSourceEntity(config.humidity);
    this._graph = config.graph || null;
    this._outside = config.outside || null;
    this._outLine = lampOpt('climate-detail', config, 'outside_line') === true;
    this._sun = lampOpt('climate-detail', config, 'daylight') === false ? null : lampOpt('climate-detail', config, 'sun_entity');
    this._humidChart = lampOpt('climate-detail', config, 'humidity_chart');
    this._usual = null;
    this._touch = false;
    this._tab = null;   // the device whose line is on the chart: its key, '' for none, null before the chart selects one
    this._line = lampColour(config.line_color || '255,255,255', 'soft');
    this._daySeries = null;
    this._sleep = config.bedroom === true;
    this._feel = null;   // the comfort settings (lampComfortSettings), read at each update
    this._night = Array.isArray(config.night_hours) && config.night_hours.length === 2 ? config.night_hours : lampDefault('climate-detail', 'night_hours');
    this._stats = null;
    this._render();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    const base = lampDashFill('climate-detail', this._given, this, hass), dash = lampDashSig('climate-detail', this._given, this, hass);
    const c = lampFanConfig(hass, base), moved = c !== base;
    if (moved !== this._moved || dash !== this._dash) {
      // A target that waits is sent when the old rows leave the page.
      this._moved = moved;
      this._dash = dash;
      this._setup(c);
      if (this._statsTimer) this._fetchStats();
    }
    this._sensors();
    if (this._child) this._child.hass = hass;
    if (this._dialEl) this._dialEl.hass = hass;
    if (first) this._startStats();
    this._update();
  }

  // The sensors of the room (lampRoomSensors). When the household changes the area in Home Assistant, the day and
  // the week belong to a different sensor, so they are fetched again.
  _sensors() {
    const s = lampRoomSensors(this._hass, this._config);
    if (s.temperature === this._temperature && s.humidity === this._humidity) return;
    this._temperature = s.temperature;
    this._humidity = s.humidity;
    this._daySeries = this._stats = this._nights = this._devWeek = this._usual = null;
    this._ioKey = null;
    if (this._statsTimer) this._fetchStats();
  }

  connectedCallback() {
    if (this._devices) this._devices.connect();
    if (!this._hass) return;
    this.hass = this._hass;   // the dashboard's settings can be read from here on
    this._startStats();
  }
  disconnectedCallback() {
    this._stopStats();
    if (this._devices) this._devices.disconnect();   // a target that waits is sent; the dial leaves the page too, and sends its own
  }

  getCardSize() { return this._graph ? 7 : 5; }

  // ---- the card -------------------------------------------------------------

  _render() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = '';
    this.style.display = 'block';

    const card = document.createElement('ha-card');
    this._card = card;
    [['background', 'transparent'], ['border', 'none'], ['border-radius', '0'],
     ['box-shadow', 'none'], ['backdrop-filter', 'none'], ['-webkit-backdrop-filter', 'none']
    ].forEach(function (p) { card.style.setProperty(p[0], p[1], 'important'); });
    card.style.padding = '2px 2px ' + LAMP_CLIMATE_FOOT;
    card.style.boxSizing = 'border-box';
    card.style.display = 'block';
    card.style.textAlign = 'left';

    const sheet = document.createElement('div');
    sheet.className = 'cd';
    sheet.innerHTML = LAMP_CLIMATE_DETAIL_CSS;
    this._body = sheet;

    // A second setConfig makes new, empty parts, so forget what the old parts showed.
    this._heroHtml = this._looksHtml = this._ioKey = this._keyOf = null;
    this._heroEl = document.createElement('div');
    sheet.appendChild(this._heroEl);
    // ---- the devices of the room, between Now and Last 24 hours
    if (this._devices) this._devices.disconnect();
    this._dialEl = this._devices = null;
    if (this._set.heated || this._set.fan) {
      const c = this._config, el = document.createElement('div'), self = this;
      el.className = 'cd-dev';
      if (this._dialMode) {
        this._dialEl = document.createElement('lamplight-house-climate-detail');
        this._dialEl.setConfig({ climate: c.climate, area: c.area, temperature: c.temperature, heating_color: c.heating_color, send_delay_ms: c.send_delay_ms });
        el.appendChild(this._dialEl);
      }
      this._devices = new LampRoomDevices(this._set, { hass: function () { return self._hass; }, delay: lampOpt('thermostat', c, 'send_delay_ms'), colours: { heating: this._heatRgb, cooling: this._coolRgb },
        minutes: lampOpt('climate-detail', c, 'open_window_minutes'), dial: this._dialMode, space: '14px 2px 0',
        file: function () { if (self._hass) { self._ioKey = null; self._update(); self._fetchDay(); } } });
      if (this.isConnected) this._devices.connect();
      el.appendChild(this._devices.el);
      sheet.appendChild(el);
    }
    // ---- how it's been. A ResizeObserver draws it: the sheet opens hidden, with no width.
    this._ioEl = document.createElement('div');
    this._dayEl = document.createElement('div');
    this._dayEl.className = 'cd-fold';
    this._dayEl.appendChild(this._ioEl);
    this._dayRun = null;
    sheet.appendChild(this._dayEl);
    this._ioW = 0;
    if (this._ro) this._ro.disconnect();
    this._ro = new ResizeObserver(() => {
      const w = Math.round(this._ioEl.clientWidth);
      if (w > 0 && w !== this._ioW) { this._ioW = w; this._paintIO(); }
      if (w === 0) this._tab = null;   // the next time the line is on again
    });
    this._ro.observe(this._ioEl);
    // The nights, when there is no chart to have them under it, then the notes.
    this._sectionsEl = document.createElement('div');
    this._sleepEl = document.createElement('div');
    this._looksEl = document.createElement('div');
    this._looksEl.className = 'cd-notes';
    this._sectionsEl.appendChild(this._sleepEl);
    this._sectionsEl.appendChild(this._looksEl);
    sheet.appendChild(this._sectionsEl);

    // ---- the optional graph slot, at the foot
    if (this._graph) {
      const eb = document.createElement('div');
      eb.className = 'cd-sh';
      eb.textContent = 'Last 7 days';
      sheet.appendChild(eb);
      this._gWrap = document.createElement('div');
      this._gWrap.className = 'cd-graph-wrap';
      const gh = typeof this._graph.height === 'number' ? this._graph.height : 192;
      this._gWrap.style.aspectRatio = '500 / ' + gh;
      this._bandsSvg = document.createElementNS(LAMP_SVG_NS, 'svg');
      this._bandsSvg.setAttribute('class', 'cd-bands');
      this._bandsSvg.setAttribute('preserveAspectRatio', 'none');
      this._gWrap.appendChild(this._bandsSvg);
      sheet.appendChild(this._gWrap);
      this._daysSvg = document.createElementNS(LAMP_SVG_NS, 'svg');
      this._daysSvg.setAttribute('height', '26');
      this._daysSvg.style.display = 'block';
      this._daysSvg.style.width = '100%';
      sheet.appendChild(this._daysSvg);
    }

    card.appendChild(sheet);
    this.shadowRoot.appendChild(card);
    this._buildChild();
  }

  // ---- the statistics ---------------------------------------------------------

  _startStats() {
    if (this._statsTimer || !this.isConnected) return;
    const self = this;
    this._fetchStats();
    this._statsTimer = setInterval(function () { self._fetchStats(); }, LAMP_CLIMATE_DETAIL_STATS_MS);
  }

  _stopStats() {
    clearInterval(this._statsTimer);
    this._statsTimer = null;
  }

  // One query for both sensors: 194 hours of hourly mean, min and max. The week is the last 168;
  // "than usual" needs the 168 hours before the last 24 as well.
  async _fetchStats() {
    if (!this._hass) return;
    const ids = this._temperature ? [this._temperature] : [];
    if (this._humidity) ids.push(this._humidity);
    const now = Date.now(), from = ids.join();
    try {
      const st = ids.length ? await this._hass.connection.sendMessagePromise({
        type: 'recorder/statistics_during_period', period: 'hour', types: ['mean', 'min', 'max'],
        statistic_ids: ids, start_time: new Date(now - 194 * LAMP_CLIMATE_DETAIL_HOUR).toISOString(),
        end_time: new Date(now).toISOString()
      }) : {};
      // A climate entity has no long-term statistics: with no room sensor, the hours come from the
      // devices' history.
      const tRows = this._temperature ? lampClimateDetailRows(st[this._temperature], now, 192, this._unitConv(this._temperature))
        : await this._deviceHours(now);
      if (from !== [this._temperature, this._humidity].filter(Boolean).join()) return;   // a sensor changed while this ran
      this._setStats(tRows, this._humidity ? lampClimateDetailRows(st[this._humidity], now) : [], now);
      this._paintBandsAndStrip();
    } catch (e) {
      // Keep the last good statistics; the next tick tries again.
    }
    this._fetchDay();
  }

  // The devices that give the room's temperature, target and heating history: the valves, or the
  // zone with no valves. In a room with only a fan that is a climate entity, the fan.
  _ctlIds() {
    const f = this._set.fan && lampDomain(this._set.fan.entity) === 'climate' ? [this._set.fan.entity] : [];
    return this._set.climate.length ? this._set.climate : this._set.zone.length ? this._set.zone : f;
  }

  _zoneName(d) { return this._devices.zoneName(d); }

  // The hourly rows (the shape of lampClimateDetailRows) of the mean of the devices' readings, 194
  // hours, from their history. Fetched again after an hour, not every five minutes: about 90 KB a device.
  async _deviceHours(now) {
    if (this._devWeek && now - this._devWeek.at < LAMP_CLIMATE_DETAIL_HOUR) return this._devWeek.rows;
    const t0 = now - 194 * LAMP_CLIMATE_DETAIL_HOUR;
    const pts = lampClimateMeanSeries(await lampClimateFetchRows(this._hass, this._ctlIds(), t0, now));
    const rows = [];
    // Twelve samples an hour, each the reading held at that time.
    for (let h = Math.floor(t0 / LAMP_CLIMATE_DETAIL_HOUR) * LAMP_CLIMATE_DETAIL_HOUR; pts.length && h < now; h += LAMP_CLIMATE_DETAIL_HOUR) {
      const v = [];
      for (let k = 0; k < 12; k++) {
        const t = h + k * 300000;
        if (t >= pts[0][0] && t <= now) v.push(lampClimateDetailAt(pts, t));
      }
      if (!v.length) continue;
      rows.push({ t: h, mean: v.reduce(function (a, b) { return a + b; }, 0) / v.length,
        min: Math.min.apply(null, v), max: Math.max.apply(null, v) });
    }
    this._devWeek = { at: now, rows: rows };
    return rows;
  }

  // The last 24 hours of the room and the weather, as recorded: one query, and one more for the
  // room's devices.
  async _fetchDay() {
    const ids = this._temperature ? [this._temperature] : [];
    if (this._outside) ids.push(this._outside);
    if (this._humidity && this._humidChart !== 'never') ids.push(this._humidity);
    if (this._sun && this._hass.states[this._sun]) ids.push(this._sun);
    const self = this;
    const from = this._temperature, now = Date.now(), t0 = now - 24 * LAMP_CLIMATE_DETAIL_HOUR;
    try {
      const r = ids.length ? await this._hass.connection.sendMessagePromise({
        type: 'history/history_during_period', start_time: new Date(t0).toISOString(),
        end_time: new Date(now).toISOString(), entity_ids: ids, minimal_response: true, no_attributes: true
      }) : {};
      const said = function (id) {
        return (r[id] || []).map(function (e) {
          return [Math.max(t0, e.lu ? e.lu * 1000 : Date.parse(e.last_updated || e.last_changed)), e.s !== undefined ? e.s : e.state];
        });
      };
      const rows = function (id) {
        if (!id) return null;
        const conv = self._unitConv(id);
        const pts = said(id).map(function (p) { return [p[0], conv(parseFloat(p[1]))]; }).filter(function (p) { return !isNaN(p[1]); });
        return pts.length ? pts : null;
      };
      let dev = null;
      if (this._ctlIds().length) {
        // In a room with two systems the air conditioner's rows are for its times at work only.
        const ctl = this._ctlIds(), cooler = this._set.two && ctl.indexOf(this._set.air.entity) < 0 ? [this._set.air.entity] : [];
        const all = await lampClimateFetchRows(this._hass, ctl.concat(cooler), t0, now);
        const dr = {};
        ctl.forEach(function (id) { if (all[id]) dr[id] = all[id]; });
        const mean = lampClimateMeanSeries(dr);
        // A fan has no target and gives no heat.
        const work = {};
        ctl.concat(cooler).forEach(function (id) { if (all[id]) work[id] = all[id]; });
        // The devices of the legend, each with its own rows.
        const own = {}, air = this._room && this._room.air;
        ctl.concat(cooler).forEach(function (id) { if (all[id]) own[id] = air && air.id === id ? lampAcHistory(self._hass, id, self._air, all[id]) : all[id]; });
        dev = { own: this._set.heated ? own : {}, spells: this._set.heated ? lampClimateWorkSpells(work, now) : [], mean: mean.length ? mean : null };
      }
      if (from !== this._temperature) return;   // the sensor changed while this ran
      this._daySeries = { now: now, pin: this._temperature ? rows(this._temperature) : dev && dev.mean, pout: rows(this._outside), dev: dev,
        humid: this._humidChart === 'never' ? null : rows(this._humidity), sun: this._sun ? said(this._sun) : null };
    } catch (e) {
      // Keep the last good series; the next tick tries again.
    }
    this._update();
  }

  // Everything the sheet says, from the hourly rows. The tests call this directly. `tRows` may hold
  // up to 192 hours; the week is the last 168 of them.
  _setStats(tRows, hRows, now) {
    const feel = lampComfortSettings('climate-detail', this._config, this, this._hass);
    const weekStart = now - LAMP_CLIMATE_DETAIL_WEEK_HOURS * LAMP_CLIMATE_DETAIL_HOUR;
    const week = tRows.filter(function (r) { return r.t >= weekStart; });
    const nights = lampClimateDetailNights(week, hRows, this._night, now, this._hass);
    const damp = this._humidity && hRows.length ? lampClimateDetailDamp(hRows, nights, feel.damp) : null;
    this._stats = {
      now: now,
      nights: nights,
      damp: damp,
      looks: lampClimateDetailLooks(damp, lampClimateDetailUnusual(tRows, now,
        lampOptTempDelta('climate-detail', this._config, 'unusual_gap', this._hass)), feel.damp, this._hass)
    };
    this._usual = lampClimateDetailUsual(tRows, now, this._hass);
    this._ioKey = null;
    this._paintSections();
    if (this._body) this._paintIO();
  }

  // ---- the state ------------------------------------------------------------

  _number(id) {
    if (!id) return null;
    const s = this._hass.states[id];
    const v = s ? parseFloat(s.state) : NaN;
    return isNaN(v) ? null : v;
  }

  // A temperature sensor in the system unit, or null.
  _temp(id) {
    if (!id) return null;
    const v = lampEntityTemp(this._hass, id);
    return isNaN(v) ? null : v;
  }

  // A function that moves a recorded value of this sensor into the system unit. The unit is the
  // one the sensor has now.
  _unitConv(id) {
    const s = this._hass && this._hass.states[id];
    const from = s && s.attributes && s.attributes.unit_of_measurement;
    const to = lampSysTempUnit(this._hass);
    return function (v) { return lampTempTo(v, from, to); };
  }

  _update() {
    if (!this._hass || !this._body) return;
    const feel = lampComfortSettings('climate-detail', this._config, this, this._hass), was = this._feel;
    this._feel = feel;
    // The dashboard's damp range changed: the week's notes use it too.
    if (was && String(was.damp) !== String(feel.damp) && this._statsTimer) this._fetchStats();
    const d = this._devices;
    if (d) d.read(this._temperature, this._humidity);
    this._fan = d && d.fan;
    const room = this._room = d && d.room, unit = this._unit = d && d.unit;
    const t = room && room.target;
    // A new target or a new heating state: fetch the day again when the recorder has it (measured
    // 4 Dec 2026: more than 8 s late), so that the strip does not wait for the 5-minute tick. The step
    // line does not wait: _paintIO ends it at the live target.
    if (t && this._daySeries) {
      const dk = [t.kind, t.value, t.low, t.high, this._room.heating, this._room.cooling, this._room.source === 'zone' && this._room.lead ? this._room.lead.id : '', unit ? unit.use : ''].join(',');
      if (this._devKey !== undefined && dk !== this._devKey) {
        clearTimeout(this._refetch);
        this._refetch = setTimeout(() => this._fetchDay(), 30000);
      }
      this._devKey = dk;
    }
    this._paintHero();
    if (d) d.paint({ bare: this._bare });
    this._paintIO();
    this._paintLooks();
  }

  // The room's temperature: the sensor, else the mean of the devices. NaN when missing.
  _roomTempRaw() {
    if (this._temperature) return lampEntityTemp(this._hass, this._temperature);
    return this._room ? this._room.temperature.value : this._fan && this._fan.ok ? this._fan.current : NaN;
  }

  // Now: the reading, the comfort word, the humidity. The word takes the humidity into account by
  // lamplight-climate's rule (lampClimateComfort). With no reading there is no comfort word. The words are
  // those of the row (90-climate.js, _noReading): "No reading" when it stopped, "No temperature reading" for an
  // air conditioner that never gives one.
  _paintHero() {
    const tRaw = this._roomTempRaw();
    const tVal = isNaN(tRaw) ? null : tRaw;
    const room = this._room;
    const hVal = this._humidity ? this._number(this._humidity)
      : room && room.humidity.source === 'device' && !isNaN(room.humidity.value) ? room.humidity.value : null;
    // A valve reads high while it heats: say where the reading comes from. A radiator cannot cool, so a device that
    // can is an air conditioner, also when it reports no fan (lampIsAc does not know that one).
    const src = room ? room.temperature.source : null;
    const read = room ? (room.devices || []).filter(function (d) { return d.ok && !isNaN(d.current); }) : [];
    const cools = read.length > 0 && read.every(lampThermostatCools);
    const where = (this._unit && (src === 'device' || src === 'air')) || (src === 'device' && cools) ? '<span>measured at the air conditioner</span>'
      : src === 'device' ? '<span>measured at the radiators</span>'
      : src === 'zone' && room.lead && room.lead.unit ? '<span>measured in the ' + lampEsc(this._zoneName(room.lead)) + ' zone</span>'
      : src === 'zone' && room.lead ? '<span>measured at the ' + lampEsc(this._zoneName(room.lead)) + ' thermostat</span>'
      : src === 'fan' || (!room && !this._temperature && tVal !== null) ? '<span>measured at the fan</span>' : '';
    const avg = room && room.temperature.avg && tVal !== null ? '<em>avg</em>' : '';
    const feel = this._feel;
    const air = room && room.air, never = air && air.ok && !this._temperature && !(this._daySeries && this._daySeries.pin);
    // No reading ever, and nothing else to say: the sheet starts with the device.
    this._bare = !this._set.two && tVal === null && hVal === null && !!(never || (!this._set.heated && this._fan && !this._temperature));
    if (this._bare) { if (this._heroHtml !== '') { this._heroHtml = ''; this._heroEl.innerHTML = ''; } return; }
    const word = tVal === null ? (never ? 'No temperature reading' : (!this._set.heated && lampAreaGap(this._hass, this._config)) || 'No reading')
      : lampClimateComfort(tRaw, hVal, feel.range, feel.damp, feel.dry, feel.words).word;
    const html = '<div class="cd-now"><div class="cd-big">' + (tVal === null ? '--' : lampDisplayNum(this._hass, tVal, 1)) + '<span>°</span>' + avg + '</div>' +
      '<div class="cd-feel"><b>' + lampEsc(word) + '</b>' + (hVal !== null ? '<span>' + Math.round(hVal) + '% humidity</span>' : '') + where + '</div></div>';
    if (html !== this._heroHtml) { this._heroHtml = html; this._heroEl.innerHTML = html; }
  }

  // The lines that the legend can show: one for each thing that the household sets on its own (28 Dec 2026). TRVs that the
  // stepper sets together are one; each heating zone has one, and so has the air conditioner of a room with two systems.
  // [{ key, name, ids }], or [] when nothing in the room takes a temperature. There is nothing for all of them at once: see
  // 90c-climate-chart.js.
  _tabList() {
    const room = this._room, hass = this._hass, own = this._daySeries && this._daySeries.dev && this._daySeries.dev.own;
    if (!room || !own) return [];
    const given = Object.assign({}, this._set.zoneNames, this._set.names), ids = room.devices.map(function (d) { return d.id; }), first = room.devices[0], tabs = [];
    const kind = function (list) { return list.some(function (d) { return d.unit; }) ? 'Air con' : list.some(lampThermostatCools) ? 'Thermostat' : 'Heating'; };
    // A zone's name is there to tell two zones apart. Alone it is odd: the zone "Living" in the Living room (household, 28 Dec 2026).
    if (room.source === 'zone') room.zones.forEach((z) => { tabs.push({ name: room.zones.length > 1 ? this._zoneName(z) : kind([z]), ids: [z.id] }); });
    else if (ids.length) {
      tabs.push({ ids: ids, name: this._set.two ? lampTwoNames(hass, room, this._set.air, given).heat : room.air ? this._set.air && this._set.air.name || given[first.id] || 'Air con'
        : ids.length === 1 && given[first.id] || kind(room.devices) });
    }
    if (this._set.two && room.air) tabs.push({ name: this._set.air.name || 'Air con', ids: [room.air.id] });
    return tabs.filter(function (t) {
      t.key = t.ids.join();
      return t.ids.some(function (id) {
        const d = lampClimateDevice(hass, id);
        return (d && (d.kind !== 'none' || d.features.target || d.features.range)) || (own[id] || []).some(function (r) { return !isNaN(r.target) || !isNaN(r.low); });
      });
    });
  }

  // The settings and the spells of one of them, for the chart: { of, sets, own, cools }. The devices as they are now end the record,
  // which can be five minutes behind.
  _tabData(tab, now) {
    const hass = this._hass, ds = this._daySeries, air = this._room.air, known = this._room.devices.concat(this._room.zones), rows = {}, past = {};
    let heats = false, cools = false, heat = false;
    tab.ids.forEach((id) => {
      // A zone of a ducted system rests when its unit is off: the room's record knows it.
      const d = known.find(function (x) { return x.id === id; }) || lampClimateDevice(hass, id), r = past[id] = ds.dev.own[id] || [];
      rows[id] = r;
      if (!d) return;
      const off = !d.ok || d.mode === 'off', live = { t: now, mode: d.mode, action: d.action, target: off ? NaN : d.target, low: off ? NaN : d.low, high: off ? NaN : d.high, current: d.current };
      rows[id] = r.concat(air && air.id === id ? lampAcHistory(hass, id, this._set.air, [live]) : [live]);
      heats = heats || (d.ok && d.heating === true);
      cools = cools || (d.ok && d.action === 'cooling');
      heat = heat || d.modes.indexOf('heat') >= 0 || d.modes.indexOf('cool') < 0;
    });
    const own = lampClimateWorkSpells(past, ds.now).map(function (p) { return p.b >= ds.now && (p.kind === 'heat' ? heats : cools) ? { a: p.a, b: now, kind: p.kind } : p; });
    const kinds = own.map(function (p) { return p.kind; });
    const cold = !heat || (kinds.indexOf('cool') >= 0 && kinds.indexOf('heat') < 0);
    return { of: tab.name, own: own, cools: cold, sets: lampClimateChartSets(rows, cold) };
  }

  // The line at the start: the device that works now, else the one that worked last, else the first. Two that work now: the one that
  // started last. A device with no setting in the whole day comes after the others.
  _startTab(tabs, data) {
    let best = 0;
    const rank = data.map(function (d) { const p = d.own.slice().sort(function (x, y) { return y.b - x.b || y.a - x.a; })[0]; return [d.sets.length ? 1 : 0, p ? p.b : 0, p ? p.a : 0]; });
    rank.forEach(function (r, i) { const z = rank[best], n = [0, 1, 2].find(function (k) { return r[k] !== z[k]; }); if (n !== undefined && r[n] > z[n]) best = i; });
    return tabs[best].key;
  }

  // Last 24 hours, closed: what happened in words, and a small line. Open: the heading, the chart, its legend and its sentences.
  _paintIO() {
    const ds = this._daySeries, W = this._ioW;
    const fold = this._set.heated || !!this._set.fan, open = !fold || lampClimateDayOpen();
    const chart = !!(ds && ds.pin && W), alone = !chart && open && this._nights ? lampClimateChartSayHtml([this._nights]) : '';
    if (this._sleepEl.innerHTML !== alone) this._sleepEl.innerHTML = alone;
    if (!chart) { this._ioEl.innerHTML = ''; this._ioKey = null; this._touch = false; return; }
    if (this._touch) return;   // a finger is on the chart: draw when it goes
    const tr = this._roomTempRaw(), tin = isNaN(tr) ? null : tr, tout = this._outside ? this._temp(this._outside) : null;
    const hum = this._humidity ? this._number(this._humidity) : null, now = Date.now(), room = this._room, hass = this._hass;
    const tabs = open ? this._tabList() : [], data = tabs.map((t) => this._tabData(t, now));
    // The start is selected once. A device that starts to work while the sheet is open does not change the chart.
    if (tabs.length && this._tab !== '' && !tabs.some((t) => t.key === this._tab)) this._tab = this._startTab(tabs, data);
    const at = tabs.findIndex((t, i) => t.key === this._tab && data[i].sets.length > 0), tab = tabs[at] || null;
    // hass is set on every state change in the house; draw again only when this chart would change.
    const k = [open, tin, tout, hum, ds.now, W, Math.floor(now / 60000), this._nights ? Object.values(this._nights).join() : '', tabs.map(function (t, i) { return t.key + t.name + !!data[i].sets.length; }), tab && tab.key,
      (tab ? tab.ids : []).map(function (id) { const d = lampClimateDevice(hass, id); return d ? [d.mode, d.action, d.target, d.low, d.high].join() : ''; })].join('|');
    if (k === this._ioKey) return;
    this._ioKey = k;
    // The newest reading closes each line at now.
    const end = function (pts, v) { return pts && v !== null ? pts.concat([[now, v]]) : pts; };
    // A spell that went on at the last fetch goes on until now, if the room still says so.
    const on = { heat: !!room && !!room.heating, cool: !!room && !!room.cooling };
    const spells = (ds.dev ? ds.dev.spells : []).map(function (p) { return p.b >= ds.now && on[p.kind] ? { a: p.a, b: now, kind: p.kind } : p; });
    if (!open) {
      const d = lampClimateChartDay({ now: now, hass: hass, pin: end(ds.pin, tin), line: this._line, spells: spells, unit: lampSysTempUnit(hass) === '°F' ? 1.8 : 1 });
      let row = this._ioEl.querySelector('.cd-day');
      if (!row) {
        this._ioEl.innerHTML = '<button type="button" class="cd-day" aria-expanded="false"><span class="tx"><span class="cd-nm">Last 24 hours' + lampSign(false) + '</span><span class="cd-did"></span></span><span class="sp"></span></button>';
        row = this._ioEl.firstChild;
        row.addEventListener('click', () => this._foldDay(true));
      }
      row.querySelector('.cd-did').innerHTML = d.words.map(function (x, i, l) { return '<span>' + lampEsc(x) + (i < l.length - 1 ? ' ·' : '') + '</span>'; }).join(' ');
      row.lastChild.innerHTML = d.svg;
      return;
    }
    const sun = this._sun ? lampClimateChartSun(hass.states[this._sun], ds.sun, ds.now, now) : null;
    const looks = this._stats ? this._stats.looks.map(function (l) { return l.kind; }) : [];

    this._paintTop(fold);
    const box = this._ioEl.querySelector('.cd-io-chart'), full = box.clientWidth || W, edge = full > W;
    // Edge to edge, "now" stands 22px in, as the words of the sheet do. In a card of its own it needs room for its dot only.
    const o = Object.assign({ W: full, L: edge ? 22 : 2, R: edge ? 22 : 8, now: now, hass: hass, pin: end(ds.pin, tin), pout: tout === null ? null : end(ds.pout, tout), line: this._line,
      spells: spells, heat: this._config.heating_color === undefined ? LAMP_CHART_HEAT : lampClimateChartTone(this._heatRgb), cool: lampClimateChartTone(this._coolRgb),
      sun: sun, outside_line: this._outLine, humid: end(ds.humid, hum), humidity: this._humidChart, usual: this._usual, unit: lampSysTempUnit(hass) === '°F' ? 1.8 : 1,
      noted: { colder: looks.indexOf('colder') >= 0, warmer: looks.indexOf('warmer') >= 0 } }, tab ? data[at] : {});
    const c = lampClimateChart(o), was = this._fade ? this._oldChart(box) : null;
    this._fade = false;
    this._io = { o: o, g: c.g };
    box.innerHTML = c.html;
    if (was) was(box);
    lampClimateChartPaint(box.querySelector('canvas'), o, c.g);
    this._paintKey(tabs, tab, data.map(function (d) { return d.sets.length ? lampClimateChartSamples(o, d.sets, d.cools) : null; }));
    this._ioEl.querySelector('.cd-facts').innerHTML = lampClimateChartSayHtml(lampClimateChartSay(o, c.g).concat(this._nights || []));
  }

  // Open or close the day, on this phone. With a keyboard the new button takes the focus. After a tap it must not: the browser
  // would draw the ring.
  _foldDay(open) {
    const old = this.shadowRoot.activeElement, keys = !!old && old.matches(':focus-visible');
    const slide = this._slideDay();
    lampClimateDayOpen(open);
    this._paintIO();
    if (slide) slide();
    const b = this._ioEl.querySelector('.cd-day, button.cd-nm');
    if (b && keys) b.focus({ preventScroll: true });
  }

  // Slide from the day as it is now to the day as _paintIO makes it, with the time and the easing of the settings (19c-settings-box.js).
  // Call it before the change, then call what it returns. The content is made new, so the old content stays over it and fades out,
  // while the box takes its new height and the heading goes to its new place. The sheet scrolls with the height, so it does not jump
  // at its end. A press during a slide starts from what is on the screen. Null when nothing can slide.
  _slideDay() {
    const box = this._dayEl, io = this._ioEl, run = this._dayRun;
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still || this._touch || !io.clientWidth || typeof io.animate !== 'function' || document.visibilityState !== 'visible') { if (run) run.stop(); return null; }
    const tall = function (e) { return e.getBoundingClientRect().height; };
    // The chevron gives the place of the heading: its middle stays the same while it turns.
    const sign = function () { return io.querySelector('.cd-nm .sb-cv'); };
    const at = function (e) { const r = e.getBoundingClientRect(); return r.top + r.height / 2 - box.getBoundingClientRect().top; };
    const turned = function (e) { const m = new DOMMatrix(getComputedStyle(e).transform); return Math.abs(Math.atan2(m.b, m.a)) * 180 / Math.PI; };
    // All but the heading fades.
    const fades = function () { return [].slice.call(io.querySelectorAll('.cd-did,.cd-day>.sp,.cd-top>:not(.cd-nm)')).concat([].filter.call(io.children, function (e) { return !e.matches('.cd-day,.cd-top'); })); };
    if (!sign()) { if (run) run.stop(); return null; }
    const h0 = tall(box), y0 = at(sign()), turn0 = turned(sign()), seen = run ? +getComputedStyle(fades()[0]).opacity : 1;
    // The new content is measured in a sheet that is as long as it was. Without this, a sheet that is scrolled to its end jumps up at once.
    const body = this._body;
    body.style.minHeight = tall(body) + 'px';
    const gone = document.createElement('div');
    gone.className = 'cd-gone';
    gone.setAttribute('aria-hidden', 'true');
    gone.inert = true;
    if (run) run.stop();
    while (io.firstChild) gone.appendChild(io.firstChild);

    return () => {
      const cv = sign();
      if (!cv) { body.style.minHeight = ''; return; }
      const h1 = tall(box), dy = y0 - at(cv), anims = [], row = io.querySelector('.cd-day,.cd-top');
      const go = function (e, frames, easing) { anims.push(e.animate(frames, { duration: LAMP_BOX_MS, easing: easing || 'cubic-bezier(.3,0,.2,1)', fill: 'forwards' })); };
      box.appendChild(gone);
      box.setAttribute('data-slide', '');
      go(box, [{ height: h0 + 'px' }, { height: h1 + 'px' }]);
      go(cv.closest('.cd-nm'), [{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }]);
      go(cv, [{ transform: 'rotate(' + turn0 + 'deg)' }, { transform: 'rotate(' + turned(cv) + 'deg)' }]);
      go(gone, [{ opacity: seen }, { opacity: 0, offset: .7 }, { opacity: 0 }], 'linear');
      fades().forEach(function (e) { go(e, [{ opacity: 1 - seen }, { opacity: 1 - seen, offset: .2 }, { opacity: 1 }], 'linear'); });
      if (row) go(row, [{ borderTopColor: 'transparent' }, { borderTopColor: getComputedStyle(row).borderTopColor }]);
      body.style.minHeight = '';
      const mine = this._dayRun = { stop: () => {
        if (this._dayRun === mine) this._dayRun = null;
        anims.forEach(function (a) { a.cancel(); });
        gone.remove();
        box.removeAttribute('data-slide');
      } };
      anims[0].finished.then(mine.stop, function () { /* a newer slide */ });
    };
  }

  // The heading, and the places of the chart, its legend and its sentences. They stay when the chart is drawn again.
  _paintTop(fold) {
    let top = this._ioEl.querySelector('.cd-top');
    if (top) return;
    this._ioEl.innerHTML = '<div class="cd-eb cd-top"' + (fold ? ' data-fold' : '') + '>' + (fold ? '<button type="button" class="cd-nm" aria-expanded="true">Last 24 hours' + lampSign(false) + '</button>' : '<b class="cd-nm">Last 24 hours</b>') +
      '<div class="cd-live"></div></div><div class="cd-io-chart"></div><div class="cd-key"></div><div class="cd-facts"></div>';
    top = this._ioEl.querySelector('.cd-top');
    this._keyOf = null;
    if (fold) top.firstChild.addEventListener('click', () => this._foldDay(false));
    this._wireChart(this._ioEl.querySelector('.cd-io-chart'), top);
  }

  // The legend: the room's line, and a button for each device. With one device the button says "Set temperature"; with more, those words
  // stand beside the names. `inks` has the colors of the samples, or null for a device that had no set temperature in the day. A button
  // would bring no line then, so quiet words take its place (1 January 2027). The buttons stay when the chart is drawn again, so that they
  // keep the keyboard's focus and their colors change smoothly.
  _paintKey(tabs, tab, inks) {
    const box = this._ioEl.querySelector('.cd-key'), key = [this._line].concat(tabs.map(function (t, i) { return [t.key, t.name, inks[i]].join('='); })).join('|');
    const smp = function (l) { return '<span class="cd-smp">' + l.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</span>'; };
    const live = tabs.filter(function (t, i) { return inks[i]; }), many = tabs.length > 1 && live.length > 0;
    if (this._keyOf !== key) {
      const old = this.shadowRoot.activeElement, had = old && box.contains(old) ? [].indexOf.call(box.querySelectorAll('button'), old) : -1;
      this._keyOf = key;
      box.toggleAttribute('data-many', many);
      box.innerHTML = tabs.length ? '<span>' + smp(['rgb(' + this._line + ')']) + 'Room temperature</span>' + (!live.length ? '<span class="no">No set temperature</span>'
        : (many ? '<div><span class="cd-set" aria-hidden="true">Set temperature</span>' : '') + '<div role="group" aria-label="Lines on the chart">' + tabs.map(function (t, i) {
          return !inks[i] ? '<span class="no" role="img" aria-label="' + lampEsc(t.name) + ', no set temperature">' + lampEsc(t.name) + ': none</span>'
            : '<button type="button"' + (many ? ' aria-label="' + lampEsc(t.name) + ', set temperature"' : '') + '>' + smp(inks[i]) + (many ? lampEsc(t.name) : 'Set temperature') + '</button>'; }).join('') + '</div>' + (many ? '</div>' : '')) : '';
      box.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => { this._tab = this._tab === live[i].key ? '' : live[i].key; this._fade = true; this._paintIO(); }));
      if (had >= 0 && box.querySelectorAll('button')[had]) box.querySelectorAll('button')[had].focus({ preventScroll: true });
    }
    box.querySelectorAll('button').forEach(function (b, i) { b.setAttribute('aria-pressed', String(live[i] === tab)); });
  }

  // The chart as it is now, to fade out over the new one, in the time that the legend's button takes. Call it before the change, and
  // call what it returns after it. Null when nothing moves.
  _oldChart(box) {
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still || document.visibilityState !== 'visible' || typeof box.animate !== 'function') return null;
    const was = document.createElement('div');
    was.className = 'cd-was';
    was.setAttribute('aria-hidden', 'true');
    [].slice.call(box.children).forEach(function (e) { if (e.matches('.cd-was')) e.remove(); else was.appendChild(e); });
    return function () {
      [].forEach.call(box.children, function (e) { e.animate([{ opacity: 0 }, { opacity: 1 }], 200); });
      box.appendChild(was);
      was.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
      setTimeout(function () { was.remove(); }, 200);   // not the end of the animation: a page that goes to the back stops it
    };
  }

  // A finger or a mouse on the chart reads that moment, in the heading. A sideways finger reads; the sheet keeps a
  // vertical one (touch-action), and the browser then cancels the reading.
  _wireChart(box, top) {
    const self = this, live = top.querySelector('.cd-live');
    const show = function (q) {
      top.classList.toggle('on', !!q);
      live.innerHTML = q ? '<b class="cd-at">' + q[0] + '</b><span class="cd-read">' + q[1] + '</span>' : '';
    };
    const read = function (e) {
      const svg = box.querySelector('svg'), r = svg.getBoundingClientRect(), io = self._io;
      self._touch = true;
      show(lampClimateChartHold(svg, io.o, io.g, (e.clientX - r.left) * io.o.W / r.width));
    };
    const end = function () {
      if (!self._touch) return;
      self._touch = false;
      lampClimateChartHold(box.querySelector('svg'), self._io.o, self._io.g, null);
      show(null);
      self._paintIO();
    };
    box.addEventListener('pointerdown', function (e) { try { box.setPointerCapture(e.pointerId); } catch (x) { /* the pointer went */ } read(e); });
    box.addEventListener('pointermove', function (e) { if (self._touch || e.pointerType === 'mouse') read(e); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { box.addEventListener(n, end); });
  }

  // The nights, for the facts under the chart (_paintIO draws them), and the notes when there is something to say.
  _paintSections() {
    const s = this._stats, sleepMax = typeof this._config.sleep_max_temp === 'number' ? this._config.sleep_max_temp
      : lampOptTemp('climate-detail', {}, 'sleep_max_temp', this._hass);
    this._nights = s ? lampClimateDetailSleepSay(s.nights, this._sleep, sleepMax, this._hass) : null;
    this._paintLooks();
  }

  // The notes of the week, then the window note, which can start at any minute.
  _paintLooks() {
    const looks = this._stats ? this._stats.looks.slice() : [];
    const w = this._devices && this._devices.windowNote();
    if (w) looks.push(w);
    const html = looks.map(function (l) {
      const k = LAMP_CLIMATE_DETAIL_LOOK[l.kind];
      return lampLookHtml(l.rgb ? l : { head: l.head, text: l.line, rgb: typeof k === 'number' ? lampComfortColour(k) : k });
    }).join('');
    if (html !== this._looksHtml) { this._looksHtml = html; this._looksEl.innerHTML = html; }
  }

  // ---- the optional graph slot -------------------------------------------------

  // Build the graph child as a <hui-card>, the way lamplight-climate builds its sparkline.
  async _buildChild() {
    if (!this._graph) return;
    await window.loadCardHelpers();
    const el = document.createElement('hui-card');
    el.className = 'cd-child';
    if (this._hass) el.hass = this._hass;
    el.config = this._graph;
    this._gWrap.appendChild(el);
    this._child = el;
    this._flattenChild(el);
  }

  // Take the theme's blur and the child's own box away, the same trap lamplight-climate records:
  // the theme blurs a child ha-card with backdrop-filter, which blurs the night bands behind it.
  _flattenChild(huiCard) {
    const apply = function () {
      const el = huiCard.firstElementChild || huiCard;
      const sr = el.shadowRoot;
      if (!sr) return false;
      if (sr.querySelector('style[data-lamp]')) return true;
      const s = document.createElement('style');
      s.setAttribute('data-lamp', '');
      s.textContent = 'ha-card, .card-content > ha-card {' +
        'background: none !important; box-shadow: none !important; border: none !important;' +
        'border-radius: 0 !important; padding: 0 !important;' +
        'backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }';
      sr.appendChild(s);
      return true;
    };
    if (apply()) return;
    let n = 0;
    const t = setInterval(function () { if (apply() || ++n > 50) clearInterval(t); }, 40);
  }

  // The slot draws `hours_to_show` points, point `i` being the hour bucket ending
  // `hours_to_show - 1 - i` hours before now, so time `t` maps to x with
  // first = end - hours_to_show * 1h + 0.5h and x = (t - first) / ((hours_to_show - 1) * 1h) * width.
  _paintBandsAndStrip() {
    if (!this._graph) return;
    const w = this._gWrap.clientWidth || 339;
    const gh = this._gWrap.clientHeight || (w * (typeof this._graph.height === 'number' ? this._graph.height : 192) / 500);
    const hoursToShow = typeof this._graph.hours_to_show === 'number' ? this._graph.hours_to_show : 24;
    const end = Date.now();
    const first = end - hoursToShow * LAMP_CLIMATE_DETAIL_HOUR + LAMP_CLIMATE_DETAIL_HOUR / 2;
    const span = (hoursToShow - 1) * LAMP_CLIMATE_DETAIL_HOUR;
    const xOf = function (t) { return ((t - first) / span) * w; };

    this._bandsSvg.setAttribute('viewBox', '0 0 ' + w + ' ' + gh);
    let bands = '';
    const nightLenH = this._night[1] > this._night[0] ? this._night[1] - this._night[0] : 24 - this._night[0] + this._night[1];
    const hassZ = this._hass;
    for (let t = first; t <= end; t += LAMP_CLIMATE_DETAIL_HOUR) {
      if (lampWall(hassZ, t).h !== this._night[0]) continue;
      const x0 = Math.max(0, xOf(t)), x1 = Math.min(w, xOf(t + nightLenH * LAMP_CLIMATE_DETAIL_HOUR));
      if (x1 > x0) bands += '<rect x="' + x0.toFixed(1) + '" y="0" width="' + (x1 - x0).toFixed(1) + '" height="' + gh + '" fill="rgba(255,255,255,.045)"/>';
    }
    this._bandsSvg.innerHTML = bands;

    let d = '<line x1="0" x2="' + w + '" y1="0.5" y2="0.5" stroke="rgba(255,255,255,.10)"/>';
    const mids = [];
    const hassNow = this._hass;
    for (let t = first; t <= end; t += LAMP_CLIMATE_DETAIL_HOUR) {
      if (lampWall(hassNow, t).h === 0 && xOf(t) >= 0) mids.push(t);
    }
    mids.forEach(function (t, i) {
      const x = xOf(t), nx = i + 1 < mids.length ? xOf(mids[i + 1]) : w, last = i === mids.length - 1;
      d += '<line x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="0" y2="5" stroke="rgba(255,255,255,.25)"/>';
      const segW = (last ? w : nx) - x;
      const label = last ? 'Today' : lampClimateDetailWeekday(t, false, hassNow);
      const labelW = label.length * 6.5 + 6;
      const midX = last ? w : (x + nx) / 2;
      if (i > 0 || segW >= labelW || last) {
        d += '<text x="' + midX.toFixed(1) + '" y="19" font-size="11" font-family="Roboto,sans-serif" ' +
          'text-anchor="' + (last ? 'end' : 'middle') + '" fill="rgba(255,255,255,' + (last ? '.92' : '.5') + ')" ' +
          'font-weight="' + (last ? '500' : '400') + '">' + label + '</text>';
      }
    });
    this._daysSvg.setAttribute('viewBox', '0 0 ' + w + ' 26');
    this._daysSvg.innerHTML = d;
  }
}

customElements.define('lamplight-climate-detail', LampClimateDetail);

window.customCards = window.customCards || [];
window.customCards.push({
  type: 'lamplight-climate-detail',
  name: 'Lamplight Climate Detail',
  description: 'A climate pop-up body: the room now, its last 24 hours, and a note when something is unusual.',
  preview: false
});
