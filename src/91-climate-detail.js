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
//                  their times. A finger on it reads any moment. Under it, sentences: how long the heating or the
//                  cooling was on, the weather against the room, and a day that is not usual. The humidity has a
//                  small chart when it moved 10 points or more. Until 28 Dec 2026 the weather was a line on the
//                  room's own scale (d-156), over a blue band and a night box with a moon.
//                  Then one line on the nights: with `bedroom: true`, how many were cool enough for
//                  sleep (a night's mean at or under `sleep_max_temp`); else the range of the night means.
//   Worth a look   only when one of these is true; on a normal day the section does not exist.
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
//   Heating        between Now and Last 24 hours. The one stepper (A4; 18-stepper.js): a light under the
//                  target while a device REPORTS heating or cooling, in place of "heating now". The state and the
//                  target between two 44px buttons. The state is a flame and "Heating", or a
//                  snowflake and "Cooling" (19b-heat-mark.js); the stepper is the target. Valves with
//                  different targets add the range. At rest: "Set to 20.5°". A press moves one step (the largest
//                  step of the valves, else 0.5°); the card sends `send_delay_ms` after the last press,
//                  to every active valve (lampClimateRoomSetCalls). `control: dial` puts the #heating
//                  dial here in place of the buttons (lamplight-house-climate-detail with `climate`)
//   the chart      each spell a device reported heating or cooling as a bar at the foot, with a low light. The tabs over
//                  the chart (28 Dec 2026): a room icon shows the room alone, and each device or zone adds what it was
//                  set to. A legend under the chart names the lines
//   TRVs           only with more than one device, after the nights line: the name, a flame while that
//                  valve gives heat, the valve's own reading and its target, in columns that line up.
//                  "battery low" beside the name only at or under the batteries panel's replace_soon
//                  level (20%)
//   Worth a look   "Window open while heating" (ember) when one of `windows` has been open
//                  `open_window_minutes` (2) while a device heats
// A SHARED ZONE (phase 14 step A4, design-docs/heating_a4_design.html; master design rows to come with
// the build). With `zone:` the room's heating is a zone that covers other rooms too:
//   no valves      the stepper changes the zone, and says "for all of Upstairs". The temperature, the
//                  target and the heating are the zone's
//   valves + zone  the valves lead; under "two radiators" one quiet line says what the zone does
//                  ("Upstairs is heating"). W3: when the valves want heat and report heating but the zone
//                  does not call, for `open_window_minutes` (2), the state says "Set to 21°" in strong ink
//                  with no light under the target, and the zone line says why in ember ("Upstairs is set to 20°, so
//                  it isn't heating"). A zone that cools says so in the cooling colour
//   two zones      a row for each zone, in the order of the config, with its state and its own stepper
//                  (option F, 20 Dec 2026; the rows of lamplight-house-climate-detail). With valves the one
//                  stepper stays, and each zone has its quiet line
//   TRVs           heating (the valve is open and its zone heats, or it has
//                  no zone), open ("open · Upstairs resting": the valve is open, no heat arrives) or resting
// AN AIR CONDITIONER (phase 14 step C, design-docs/aircon_sheet_options.html). When the room's one device is
// an air conditioner (`air:`, or one in `climate:`, lampIsAc), the heating section is "Air conditioning":
//   heading        a power switch at the right
//   state          "Heating" or "Cooling" when the unit reports it, else the mode: "Cool mode". "Drying" with
//                  "stops cooling at 21°", and "Fan only", each with its mark (19b-heat-mark.js)
//   stepper        the target. In Dry it is the limit, or the humidity on a unit that dries to one. In a mode that uses
//                  no target, and in Fan only, there is no stepper
//   settings box   the mode, the fan speed, the swing and the preset (19d-air-controls.js)
//   off            "Off" and the modes in view, with no stepper and no box
// The fan speed is in the settings box in every mode, so nothing moves when the mode changes (H2, 25 December 2026; the
// picture is design-docs/air_flow/fan_in_settings.png). The settings box is "Settings", because the heading names the
// device; in a room with two systems it is "Air conditioner settings". With no temperature reading and nothing to say
// about the humidity there is no Now: the sheet starts with the device, which says "no temperature reading".
// A FAN (`fan:`, 04g-fan.js) has a section of its own (19f-fan-section.js), below the heating or the air conditioner.
// With `climate:` or `zone:`, `air:` and `fan:` together it is the third row (6b).
// With `air:` beside `climate:` or `zone:` the room has two systems (04d-two-systems.js, S2): a row for the heating
// and a row for the unit, each with its stepper (the rows of 97c-house-climate-detail.js), a warning when the two work
// against each other, and the settings box, with Off in its modes. `control: dial` has no effect there.
// Without `temperature`, the reading, the chart and the week come from the mean of the devices'
// current_temperature, and Now says "measured at the radiators": a valve reads high while it heats.
// With no valve reading, the zone gives the number and Now says "measured at the Upstairs thermostat".
// A mean of two valves or more says "avg" beside the number.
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
//   settings_title  the name of the settings box. Default 'Settings', or 'Air conditioner settings' in a room with two
//                   systems. With no air conditioner it names the fan's box
//   cooling_color   "r,g,b". The zone line and the state while a device cools. The thermostat's default
//   windows         optional. The room's window contacts (on = open), for the window note
//   open_window_minutes   the window note's wait. Default 2
//   control         'stepper' (default) or 'dial'
//   heating_color, send_delay_ms   the same keys and defaults as lamplight-house-climate
//   humidity        optional. See above
//   bedroom         true for a bedroom: the nights line says how many nights were cool enough for sleep
//   sleep_max_temp  a night whose average is above this is warm for sleep. In the system unit.
//                   Default 20 °C (68 °F)
//   unusual_gap     the number of degrees past the lowest or highest of the week before that makes a
//                   day colder or warmer than usual. In the system unit. Default 2 °C (3.6 °F)
//   damp_range      [middle, high] humidity bands, in %. Default [60, 70]
//   night_hours     [start hour, end hour], in the profile's time zone, for the nights line. Default [23, 7]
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
//                  and so can heating_color, cooling_color, send_delay_ms, open_window_minutes, control, outside,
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
const LAMP_CLIMATE_DETAIL_MOON = 'M5.2 -5.6A6 6 0 1 0 6 3.4A4.8 4.8 0 0 1 5.2 -5.6Z';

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


// The nights line, under the chart. Bold, because it is the answer and not a note.
// `hass` is optional: it sets the number format of the printed degrees.
function lampClimateDetailSleepSay(nights, sleep, sleepMax, hass) {
  if (!nights.length) return null;
  const n = nights.length;
  if (!sleep) {
    const lo = Math.min.apply(null, nights.map(function (x) { return x.mean; }));
    const hi = Math.max.apply(null, nights.map(function (x) { return x.mean; }));
    return 'Overnight ' + lampDisplayNum(hass, lo, 1) + '–' + lampDisplayNum(hass, hi, 1) + '° on average';
  }
  const good = nights.filter(function (x) { return x.mean <= sleepMax; }).length;
  if (good === n) return 'Good for sleep, all ' + n + ' nights';
  if (good === 0) return 'Warm for sleep, all ' + n + ' nights';
  return good + ' of ' + n + ' nights good for sleep';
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

// The notes of Worth a look, in the order the household asked: damp first, then the temperature.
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
      line: 'Down to ' + lampDisplayNum(hass, c.v, 1) + '° at ' + lampClimateDetailHM(c.t, hass) + ' — ' + lampDisplayNum(hass, c.by, 1) + '° under the coldest of the week before.' });
  }
  if (unusual && unusual.warmer) {
    const w = unusual.warmer;
    out.push({ kind: 'warmer', head: 'Warmer than usual',
      line: 'Up to ' + lampDisplayNum(hass, w.v, 1) + '° at ' + lampClimateDetailHM(w.t, hass) + ' — ' + lampDisplayNum(hass, w.by, 1) + '° over the warmest of the week before.' });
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
  '.cd-zone{display:block;margin-top:2px}' +
  '.cd-feel b{font-size:var(--lamplight-t-name);font-weight:500;color:var(--lamplight-ink-strong)}' +
  '.cd-feel span{font-size:var(--lamplight-t-body);color:var(--lamplight-ink-soft)}' +
  '.cd-eb{display:flex;justify-content:space-between;align-items:baseline;padding:24px 2px 12px;line-height:1;font-size:var(--lamplight-t-label);font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--lamplight-ink-quiet)}' +
  '.cd-eb span{font-size:var(--lamplight-t-caption);font-weight:400;letter-spacing:0;text-transform:none;color:var(--lamplight-ink-quiet)}' +
  // The chart goes to the edges of the pop-up's sheet (94-popup.js gives the padding), and past the card's own 2px.
  // Outside a pop-up it stays inside the card.
  '.cd-io-chart{position:relative;margin:0 calc((var(--lamplight-sheet-pad, -2px) + 2px) * -1);touch-action:pan-y;cursor:crosshair}' +
  '.cd-says{margin:10px 2px 0;font-size:var(--lamplight-t-body);line-height:1.55;color:var(--lamplight-ink-soft)}' +
  '.cd-says:empty{display:none}.cd-says b{font-weight:500;color:var(--lamplight-ink-strong)}' +
  '.cd-at{font-weight:inherit;color:var(--lamplight-ink-strong);font-variant-numeric:tabular-nums}' +
  // The tabs over the chart. With no room beside "Last 24 hours" they take a line of their own. Each is 44px high.
  '.cd-top{position:relative;flex-wrap:wrap;gap:16px}.cd-top:has(.cd-tabs){align-items:center;padding-bottom:8px}' +
  '.cd-tabs{display:flex;flex-wrap:wrap;gap:16px}' +
  '.cd-tabs button{all:unset;box-sizing:border-box;position:relative;z-index:1;margin:-16px -8px;padding:16px 8px;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
  '.cd-eb .cd-tabs span{display:block;padding-bottom:5px;margin-bottom:-5px;font-size:var(--lamplight-t-body);font-weight:500;line-height:1}' +
  '.cd-eb .cd-tabs .cd-room{padding-bottom:1px;margin:-6px 0 -5px}.cd-room svg{display:block}' +
  '.cd-key{display:flex;flex-wrap:wrap;gap:4px 14px;margin:14px 2px 2px;font-size:var(--lamplight-t-state);line-height:16px;color:var(--lamplight-ink-soft)}.cd-key:empty{display:none}' +
  '.cd-key span{display:flex;align-items:center;gap:7px}.cd-key i{flex:none;width:16px;height:2px;border-radius:1px}' +
  '.cd-tabs [aria-pressed=true] span{color:var(--lamplight-ink-strong);box-shadow:0 1.5px 0 rgb(var(--cd-line))}' +
  '.cd-tabs button:focus-visible span{outline:2px solid var(--lamplight-ink-soft);outline-offset:4px;border-radius:2px}' +
  '.cd-live{position:absolute;left:2px;right:2px;top:24px;display:flex;justify-content:space-between;align-items:baseline}' +
  '.cd-top.on>:not(.cd-live){visibility:hidden}' +
  '.cd-eb .cd-read{margin:-1px 0;white-space:nowrap;color:var(--lamplight-ink-soft);font-variant-numeric:tabular-nums}.cd-read b{font-weight:500;color:var(--lamplight-ink-strong)}' +
  '.cd-sleep{display:flex;gap:9px;align-items:center;font-size:var(--lamplight-t-body);line-height:1.35;color:var(--lamplight-ink-soft);margin:12px 2px 0}' +
  '.cd-sleep svg{flex:none}' +
  '.cd-sleep b{font-weight:500;color:var(--lamplight-ink-strong)}' +
  lampLookCss() +
  '.cd-heat{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:52px;padding:0 2px}' +
  '.cd-heat-st{min-width:0;line-height:1.25}' +
  '.cd-heat-st b{display:flex;align-items:flex-start;font-size:var(--lamplight-t-name);font-weight:500}' +
  '.cd-heat-st>span,.cd-heat-st .cd-zone{display:block;font-size:var(--lamplight-t-state);color:var(--lamplight-ink-quiet)}' +
  lampBoxStepCss() +
  '.cd-val{min-width:66px;text-align:center;font-size:var(--lamplight-t-title);font-weight:300;letter-spacing:-.02em;line-height:1;color:var(--lamplight-ink-strong);font-variant-numeric:tabular-nums}' +
  '.cd-val i{font-style:normal;font-size:var(--lamplight-t-body);color:var(--lamplight-ink-soft);vertical-align:top;margin-left:1px}' +
  // Two targets (phase 14 step B): "Heat" and "Cool" between − and + (18b-range.js).
  lampRangeCss() +
  // An air conditioner: the power switch in the heading, and the settings box.
  '.cd-eb.sw{align-items:center;padding-top:16px;padding-bottom:4px}' +
  lampBoxCss() +
  // The TRVs list is one grid: name, flame, reading, target. Each row takes its columns from the list, so
  // the flames and the readings line up when the targets have different widths. A browser with no subgrid
  // gives each row columns of its own.
  '.cd-rads{display:grid;grid-template-columns:minmax(0,1fr) max-content max-content max-content}' +
  '.cd-rads>*{grid-column:1/-1}' +
  '.cd-rad{display:grid;grid-template-columns:minmax(0,1fr) max-content max-content max-content;grid-template-columns:subgrid;' +
    'align-items:baseline;align-content:center;min-height:40px;padding:4px 2px;box-sizing:border-box}' +
  '.cd-rad .nm{padding-right:10px;font-size:var(--lamplight-t-body);line-height:1.3;color:var(--lamplight-ink-mid);overflow-wrap:anywhere}' +
  '.cd-rad .nm span,.cd-rad .nm em{display:inline-block;margin-right:8px}' +
  '.cd-rad .nm em{font-style:normal;font-size:var(--lamplight-t-caption)}' +
  '.cd-rad .fl{font-size:var(--lamplight-t-body);line-height:1}' +
  '.cd-rad .fl>span{margin-right:5px}' +
  '.cd-rad .rd{font-size:var(--lamplight-t-body);line-height:1;color:var(--lamplight-ink-strong);text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}' +
  '.cd-rad b{font-weight:400;font-size:var(--lamplight-t-state);color:var(--lamplight-ink-quiet);text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}' +
  '.cd-rad b:not(:empty){margin-left:6px}' +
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
    this._climateIds = lampIdList(config.climate);
    this._zoneIds = lampIdList(config.zone);
    this._zoneNames = lampIdNames(config.zone);
    this._units = lampDuctUnits(config.zone);
    this._air = lampAcConfig(config.air, true)[0] || null;
    // `air:` alone: the unit is the room's own device, for the history and the readings too.
    this._airOnly = !!this._air && !this._climateIds.length && !this._zoneIds.length;
    if (this._airOnly) this._climateIds = [this._air.entity];
    this._heated = this._climateIds.length > 0 || this._zoneIds.length > 0;
    this._two = !!this._air && !this._airOnly;
    if (this._watch) this._watch.stop();
    this._fanEntry = lampFanEntry(config.fan);
    if (!lampSourceEntity(config.temperature) && !config.area && !this._heated && !this._fanEntry) throw new Error('lamplight-climate-detail needs an `area`, `temperature`, `climate`, `air`, `fan` or `zone`');
    this._config = config;
    // A named sensor is known now; the area's needs hass (_sensors).
    this._temperature = lampSourceEntity(config.temperature);
    // The room's own heating (step A3).
    this._names = lampIdNames(config.climate);
    this._windows = lampIdList(config.windows);
    this._winMin = lampOpt('climate-detail', config, 'open_window_minutes');
    this._dialMode = !this._two && this._climateIds.length > 0 && !this._zoneIds.length && lampOpt('climate-detail', config, 'control') === 'dial';
    // A room in two zones and no valves: a row for each zone in place of the one stepper.
    this._rowsMode = !this._two && this._zoneIds.length > 1 && !this._climateIds.length;
    this._heatRgb = lampColour(lampOpt('thermostat', config, 'heating_color'), 'deep');
    this._coolRgb = lampColour(lampOpt('thermostat', config, 'cooling_color'), 'deep');
    this._delay = lampOpt('thermostat', config, 'send_delay_ms');
    this._pending = null;
    if (this._ac) this._ac.flush();
    this._ac = null;
    this._vent = null;
    if (this._fanCtl) this._fanCtl.flush();
    this._fanCtl = null;
    this._fan = null;
    this._acFile = false;
    const self = this;
    this._watch = this._two ? new LampTwoWatch(function () { if (self._room) self._paintHeat(); }) : null;
    // Two targets (step B): the selected figure and the values that wait.
    this._rc = new LampRangeCtl({ delay: this._delay, dev: function () { return self._ctl; }, paint: function () { self._paintHeat(); },
      send: function (lo, hi) { lampClimateRoomRangeCalls(self._room, lo, hi).forEach(function (c) { if (c) self._hass.callService(c.domain, c.service, c.data); }); } });
    this._w3 = null;
    this._w3Rows = null;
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
    this._tab = '';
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
      // A target that waits is sent before the new setup.
      if (this._timer) { clearTimeout(this._timer); this._timer = null; this._send(); }
      this._rc.flush();
      this._moved = moved;
      this._dash = dash;
      this._setup(c);
      if (this._statsTimer) this._fetchStats();
    }
    this._sensors();
    if (this._child) this._child.hass = hass;
    if (this._dialEl && !this._two) this._dialEl.hass = hass;   // the two rows get it with their records
    if (first) this._startStats();
    // The household's device file, when this room has an air conditioner.
    if (!this._acFile && (this._air || (this._fanEntry && lampDomain(this._fanEntry.entity) === 'climate') || Object.keys(this._units).length || lampAcAny(hass, this._climateIds))) {
      const self = this;
      this._acFile = true;
      lampAcLoad(hass, function () { if (self._hass) { self._ioKey = null; self._update(); self._fetchDay(); } });
    }
    this._update();
  }

  // The sensors of the room (lampRoomSensors). When the household changes the area in Home Assistant, the day and
  // the week belong to a different sensor, so they are fetched again.
  _sensors() {
    const s = lampRoomSensors(this._hass, this._config);
    if (s.temperature === this._temperature && s.humidity === this._humidity) return;
    this._temperature = s.temperature;
    this._humidity = s.humidity;
    this._daySeries = this._stats = this._devWeek = this._usual = null;
    this._ioKey = null;
    if (this._statsTimer) this._fetchStats();
  }

  connectedCallback() {
    if (!this._hass) return;
    this.hass = this._hass;   // the dashboard's settings can be read from here on
    this._startStats();
    if (this._watch && this._room) this._paintHeat();
  }
  disconnectedCallback() {
    this._stopStats();
    // A target that waits is sent now: closing the sheet must not lose it.
    if (this._timer) { clearTimeout(this._timer); this._timer = null; this._send(); }
    this._rc.flush();
    if (this._ac) this._ac.flush();
    if (this._fanCtl) this._fanCtl.flush();
    if (this._watch) this._watch.stop();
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
    this._heroHtml = this._looksHtml = this._radHtml = this._ioKey = null;
    this._heroEl = document.createElement('div');
    sheet.appendChild(this._heroEl);
    // ---- the room's own heating, between Now and Last 24 hours
    this._heatEl = null;
    this._dialEl = null;
    if (this._heated) {
      this._heatEl = document.createElement('div');
      this._heatEl.style.setProperty('--k', 'rgb(' + this._heatRgb + ')');
      this._heatEl.innerHTML = '<div class="cd-eb"><b style="font-weight:inherit">Heating</b></div>';
      this._stKey = null;
      if (this._dialMode) {
        const c = this._config, dial = document.createElement('lamplight-house-climate-detail');
        dial.setConfig({ climate: c.climate, area: c.area, temperature: c.temperature, heating_color: c.heating_color, send_delay_ms: c.send_delay_ms });
        this._heatEl.appendChild(dial);
        this._dialEl = dial;
      } else if (this._two) {
        const c = this._config, rows = document.createElement('lamplight-house-climate-detail');
        this._heatEl.querySelector('b').textContent = this._fanEntry ? 'Heating, air conditioning and fan' : 'Heating and air conditioning';
        rows.setConfig({ system: 'zones', room_zones: true, heating_color: c.heating_color, cooling_color: c.cooling_color, send_delay_ms: c.send_delay_ms,
          zones: this._climateIds.concat(this._zoneIds, this._air.entity).filter(function (id, i, l) { return l.indexOf(id) === i; }) });
        this._heatEl.appendChild(rows);
        this._dialEl = rows;
        this._noteEl = document.createElement('div');
        this._heatEl.appendChild(this._noteEl);
        this._noteKey = '';
      } else if (this._rowsMode) {
        const c = this._config, names = this._zoneNames, units = this._units, rows = document.createElement('lamplight-house-climate-detail');
        rows.setConfig({ system: 'zones', room_zones: true, heating_color: c.heating_color, cooling_color: c.cooling_color, send_delay_ms: c.send_delay_ms,
          zones: this._zoneIds.map(function (id) { return Object.assign({ entity: id }, names[id] ? { name: names[id] } : {}, units[id] ? { unit: units[id] } : {}); }) });
        this._heatEl.appendChild(rows);
        this._dialEl = rows;
      } else {
        const row = document.createElement('div');
        row.className = 'cd-heat';
        row.innerHTML = '<div class="cd-heat-st"><b data-st></b><span data-sub></span></div>' +
          '<div class="cd-step"><button class="cd-btn" data-n="-1" aria-label="Lower">−</button>' +
          '<div class="cd-val" data-val></div><button class="cd-btn" data-n="1" aria-label="Raise">+</button></div>';
        this._heatEl.appendChild(row);
        this._wireStepper(row);
        const lr = document.createElement('div'), self = this;
        lr.style.display = 'none';
        row.querySelector('[data-val]').after(lr);
        lampRangeBuild(lr, false, ['Heat', 'Cool'], { lo: this._heatRgb, hi: this._coolRgb }, function (end) { if (self._live()) self._rc.pick(end); });
        this._lrEl = lr;
      }
      sheet.appendChild(this._heatEl);
    }
    // ---- the fan, in a section of its own. In a room with two systems it is a row (_paintTwo).
    if (this._fanEntry && !this._two) {
      const self = this;
      this._fanCtl = new LampFanSection({ name: this._fanEntry.name || 'Fan', title: (!this._heated && this._config.settings_title) || 'Settings', delay: this._delay,
        send: function (c) { self._hass.callService(c.domain, c.service, c.data); } });
      this._fanCtl.el.style.display = 'none';
      sheet.appendChild(this._fanCtl.el);
    }
    // ---- how it's been. A ResizeObserver draws it: the sheet opens hidden, with no width.
    this._ioEl = document.createElement('div');
    sheet.appendChild(this._ioEl);
    this._ioW = 0;
    if (this._ro) this._ro.disconnect();
    this._ro = new ResizeObserver(() => {
      const w = Math.round(this._ioEl.clientWidth);
      if (w > 0 && w !== this._ioW) { this._ioW = w; this._paintIO(); }
      // The foot line under the target is placed in pixels: draw it again at a new width.
      if (this._heatEl && this._hass) this._paintHeat();
      // No width: the pop-up closed. It keeps its cards, so the settings box is closed here.
      if (this._vent) { if (w > 0) this._vent.size(); else this._vent.reset(); }
      [this._ac, this._fanCtl].forEach(function (c) { if (c && w > 0) c.size(); else if (c) c.reset(); });
      if (w === 0) this._tab = '';   // the next time the chart starts with the room
    });
    this._ro.observe(this._ioEl);
    // The nights line, the radiators, then Worth a look.
    this._sectionsEl = document.createElement('div');
    this._sleepEl = document.createElement('div');
    this._radEl = document.createElement('div');
    this._radEl.className = 'cd-rads';
    this._looksEl = document.createElement('div');
    this._sectionsEl.appendChild(this._sleepEl);
    this._sectionsEl.appendChild(this._radEl);
    this._sectionsEl.appendChild(this._looksEl);
    sheet.appendChild(this._sectionsEl);

    // ---- the optional graph slot, at the foot
    if (this._graph) {
      const eb = document.createElement('div');
      eb.className = 'cd-eb';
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
    const f = this._fanEntry && lampDomain(this._fanEntry.entity) === 'climate' ? [this._fanEntry.entity] : [];
    return this._climateIds.length ? this._climateIds : this._zoneIds.length ? this._zoneIds : f;
  }

  // The name of a zone: the household's, else the entity's own.
  _zoneName(d) { return lampEntityName(this._hass, d.id, this._zoneNames[d.id]); }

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
        // The valves, or the zone with no valves; with both, the zone's rows too, for W3. In a room with two systems the
        // air conditioner's rows are for its times at work only.
        const ctl = this._ctlIds(), cooler = this._two && ctl.indexOf(this._air.entity) < 0 ? [this._air.entity] : [];
        const all = await lampClimateFetchRows(this._hass, (this._climateIds.length ? ctl.concat(this._zoneIds) : ctl).concat(cooler), t0, now);
        this._w3Rows = all;
        const dr = {};
        ctl.forEach(function (id) { if (all[id]) dr[id] = all[id]; });
        const mean = lampClimateMeanSeries(dr);
        // A fan has no target and gives no heat.
        const work = {};
        ctl.concat(cooler).forEach(function (id) { if (all[id]) work[id] = all[id]; });
        // The devices of the tabs, each with its own rows.
        const own = {}, air = this._room && this._room.air;
        ctl.concat(cooler).forEach(function (id) { if (all[id]) own[id] = air && air.id === id ? lampAcHistory(self._hass, id, self._air, all[id]) : all[id]; });
        dev = { own: this._heated ? own : {}, spells: this._heated ? lampClimateWorkSpells(work, now) : [], mean: mean.length ? mean : null };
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
    this._fan = this._fanEntry ? lampFanUnit(this._hass, this._fanEntry) : null;
    const room = this._heated
      ? lampClimateRoom(this._hass, { temperature: this._temperature || 'device', humidity: this._humidity || 'device', climate: this._airOnly ? [] : this._climateIds, zone: this._zoneIds, units: this._units, air: this._air, fan: this._config.fan }) : null;
    // The room's one device, when it is an air conditioner.
    const unit = this._unit = room && room.air && !room.two ? room.air : null;
    // A target of one kind does not wait for a mode that uses another kind.
    if (this._use !== undefined && unit && this._use !== unit.use && this._pending) { clearTimeout(this._timer); this._timer = null; this._pending = null; }
    this._use = unit ? unit.use : undefined;
    // While a new target waits, the zone that the household pressed keeps the lead (lampClimateRoomLead).
    this._room = this._pending && this._pending.zone ? lampClimateRoomLead(room, this._pending.zone) : room;
    // W3: the valves want heat and the zone does not call. Shown after the window note's wait.
    const w3 = lampClimateW3(this._room, this._w3Rows);
    this._w3 = w3 && Date.now() - w3.since >= this._winMin * 60000 ? w3 : null;
    // The devices have the new target: the wait is over.
    const p = this._pending;
    let t = this._room && this._room.target;
    if (p && p.sent && t && (unit && unit.use === 'humidity' ? unit.humidity_target === p.v : t.kind === 'one' && t.value === p.v)) { this._pending = null; this._room = room; t = room.target; }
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
    this._paintHeat();
    this._paintFan();
    this._paintIO();
    this._paintRadiators();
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
    this._bare = !this._two && tVal === null && hVal === null && !!(never || (!this._heated && this._fan && !this._temperature));
    if (this._bare) { if (this._heroHtml !== '') { this._heroHtml = ''; this._heroEl.innerHTML = ''; } return; }
    const word = tVal === null ? (never ? 'No temperature reading' : (!this._heated && lampAreaGap(this._hass, this._config)) || 'No reading')
      : lampClimateComfort(tRaw, hVal, feel.range, feel.damp, feel.dry, feel.words).word;
    const html = '<div class="cd-now"><div class="cd-big">' + (tVal === null ? '--' : lampDisplayNum(this._hass, tVal, 1)) + '<span>°</span>' + avg + '</div>' +
      '<div class="cd-feel"><b>' + lampEsc(word) + '</b>' + (hVal !== null ? '<span>' + Math.round(hVal) + '% humidity</span>' : '') + where + '</div></div>';
    if (html !== this._heroHtml) { this._heroHtml = html; this._heroEl.innerHTML = html; }
  }

  // The tabs over the chart: the room (an icon), then one for each thing that the household sets on its own (28 Dec 2026). TRVs that the
  // stepper sets together are one tab; each heating zone has one, and so has the air conditioner of a room with two systems.
  // [{ key, name, ids }], or [] when nothing in the room takes a temperature. There is no tab for all of them: see
  // 90c-climate-chart.js.
  _tabList() {
    const room = this._room, hass = this._hass, own = this._daySeries && this._daySeries.dev && this._daySeries.dev.own;
    if (!room || !own) return [];
    const given = Object.assign({}, this._zoneNames, this._names), ids = room.devices.map(function (d) { return d.id; }), first = room.devices[0], tabs = [];
    const kind = function (list) { return list.some(function (d) { return d.unit; }) ? 'Air con' : list.some(lampThermostatCools) ? 'Thermostat' : 'Heating'; };
    // A zone's name is there to tell two zones apart. Alone it is odd: the zone "Living" in the Living room (household, 28 Dec 2026).
    if (room.source === 'zone') room.zones.forEach((z) => { tabs.push({ name: room.zones.length > 1 ? this._zoneName(z) : kind([z]), ids: [z.id] }); });
    else if (ids.length) {
      tabs.push({ ids: ids, name: this._two ? lampTwoNames(hass, room, this._air, given).heat : room.air ? this._air && this._air.name || given[first.id] || 'Air con'
        : ids.length === 1 && given[first.id] || kind(room.devices) });
    }
    if (this._two && room.air) tabs.push({ name: this._air.name || 'Air con', ids: [room.air.id] });
    return tabs.filter(function (t) {
      t.key = t.ids.join();
      return t.ids.some(function (id) {
        const d = lampClimateDevice(hass, id);
        return (d && (d.kind !== 'none' || d.features.target || d.features.range)) || (own[id] || []).some(function (r) { return !isNaN(r.target) || !isNaN(r.low); });
      });
    });
  }

  // The settings and the spells of one tab, for the chart: { of, why, sets, own }. The devices as they are now end the record,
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
      rows[id] = r.concat(air && air.id === id ? lampAcHistory(hass, id, this._air, [live]) : [live]);
      heats = heats || (d.ok && d.heating === true);
      cools = cools || (d.ok && d.action === 'cooling');
      heat = heat || d.modes.indexOf('heat') >= 0 || d.modes.indexOf('cool') < 0;
    });
    const own = lampClimateWorkSpells(past, ds.now).map(function (p) { return p.b >= ds.now && (p.kind === 'heat' ? heats : cools) ? { a: p.a, b: now, kind: p.kind } : p; });
    const kinds = own.map(function (p) { return p.kind; });
    // Why there is no setting now, for the sentence of a day with none.
    const recs = tab.ids.map(function (id) { return known.find(function (x) { return x.id === id; }) || lampClimateDevice(hass, id); }), d0 = recs[0];
    const why = d0 && d0.closed ? 'Vent closed' : d0 && d0.unit && d0.unit.mode === 'off' ? 'Unit off' : recs.every(function (d) { return d && d.ok && d.mode === 'off'; }) ? tab.name + ' off' : null;
    return { of: tab.name, why: why, own: own, sets: lampClimateChartSets(rows, !heat || (kinds.indexOf('cool') >= 0 && kinds.indexOf('heat') < 0)) };
  }

  // Last 24 hours: the heading with its tabs, the chart and its sentences.
  _paintIO() {
    const ds = this._daySeries, W = this._ioW;
    if (!ds || !ds.pin || !W) { this._ioEl.innerHTML = ''; this._ioKey = null; this._touch = false; return; }
    if (this._touch) return;   // a finger is on the chart: draw when it goes
    const tr = this._roomTempRaw(), tin = isNaN(tr) ? null : tr, tout = this._outside ? this._temp(this._outside) : null;
    const hum = this._humidity ? this._number(this._humidity) : null, now = Date.now(), room = this._room, hass = this._hass;
    const tabs = this._tabList(), tab = tabs.find((t) => t.key === this._tab) || null;
    // hass is set on every state change in the house; draw again only when this chart would change.
    const k = [tin, tout, hum, ds.now, W, Math.floor(now / 60000), tabs.map(function (t) { return t.key + t.name; }), tab && tab.key,
      (tab ? tab.ids : []).map(function (id) { const d = lampClimateDevice(hass, id); return d ? [d.mode, d.action, d.target, d.low, d.high].join() : ''; })].join('|');
    if (k === this._ioKey) return;
    this._ioKey = k;
    // The newest reading closes each line at now.
    const end = function (pts, v) { return pts && v !== null ? pts.concat([[now, v]]) : pts; };
    // A spell that went on at the last fetch goes on until now, if the room still says so.
    const on = { heat: !!room && !!room.heating, cool: !!room && !!room.cooling };
    const spells = (ds.dev ? ds.dev.spells : []).map(function (p) { return p.b >= ds.now && on[p.kind] ? { a: p.a, b: now, kind: p.kind } : p; });
    const sun = this._sun ? lampClimateChartSun(hass.states[this._sun], ds.sun, ds.now, now) : null;
    const looks = this._stats ? this._stats.looks.map(function (l) { return l.kind; }) : [];

    this._paintTop(tabs, tab);
    const box = this._ioEl.querySelector('.cd-io-chart'), full = box.clientWidth || W, edge = full > W;
    // Edge to edge, "now" stands 22px in, as the words of the sheet do. In a card of its own it needs room for its dot only.
    const o = Object.assign({ W: full, L: edge ? 22 : 2, R: edge ? 22 : 8, now: now, hass: hass, pin: end(ds.pin, tin), pout: tout === null ? null : end(ds.pout, tout), line: this._line,
      spells: spells, heat: this._config.heating_color === undefined ? LAMP_CHART_HEAT : lampClimateChartTone(this._heatRgb), cool: lampClimateChartTone(this._coolRgb),
      sun: sun, outside_line: this._outLine, humid: end(ds.humid, hum), humidity: this._humidChart, usual: this._usual, unit: lampSysTempUnit(hass) === '°F' ? 1.8 : 1,
      noted: { colder: looks.indexOf('colder') >= 0, warmer: looks.indexOf('warmer') >= 0 } }, tab ? this._tabData(tab, now) : {});
    const c = lampClimateChart(o);
    this._io = { o: o, g: c.g };
    box.innerHTML = c.html;
    lampClimateChartPaint(box.querySelector('canvas'), o, c.g);
    this._ioEl.querySelector('.cd-key').innerHTML = tabs.length ? lampClimateChartKey(o).map(function (k) { return '<span><i style="background:' + k[0] + '"></i>' + k[1] + '</span>'; }).join('') : '';
    this._ioEl.querySelector('.cd-says').innerHTML = lampClimateChartSay(o, c.g).map(function (x) { return '<div>' + x + '</div>'; }).join('');
  }

  // The heading and its tabs. They stay when the chart is drawn again, so that a tab keeps the keyboard's focus.
  _paintTop(tabs, tab) {
    const self = this, key = tabs.map(function (t) { return t.key + '=' + t.name; }).join('|');
    let top = this._ioEl.querySelector('.cd-top');
    if (!top || this._topKey !== key) {
      this._topKey = key;
      this._ioEl.innerHTML = '<div class="cd-eb cd-top"><b style="font-weight:inherit">Last 24 hours</b>' + (tabs.length ? '<div class="cd-tabs" role="group" aria-label="Set temperatures on the chart">' +
        '<button type="button" aria-label="Room temperature" title="Room temperature"><span class="cd-room">' + lampRoomIcon(24) + '</span></button>' +
        tabs.map(function (t) { return '<button type="button"><span>' + lampEsc(t.name) + '</span></button>'; }).join('') + '</div>' : '') +
        '<div class="cd-live"></div></div><div class="cd-io-chart"></div><div class="cd-key"></div><div class="cd-says"></div>';
      top = this._ioEl.querySelector('.cd-top');
      top.style.setProperty('--cd-line', this._line);
      const keys = [''].concat(tabs.map(function (t) { return t.key; }));
      top.querySelectorAll('button').forEach(function (b, i) { b.addEventListener('click', function () { self._tab = keys[i]; self._paintIO(); }); });
      this._wireChart(this._ioEl.querySelector('.cd-io-chart'), top);
    }
    const at = tab ? tabs.indexOf(tab) + 1 : 0;
    top.querySelectorAll('button').forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === at)); });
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

  // The nights line, and Worth a look when there is something to say.
  _paintSections() {
    const s = this._stats;
    if (!s) { this._sleepEl.innerHTML = ''; this._paintLooks(); return; }
    const sleepMax = typeof this._config.sleep_max_temp === 'number' ? this._config.sleep_max_temp
      : lampOptTemp('climate-detail', {}, 'sleep_max_temp', this._hass);
    const sleep = lampClimateDetailSleepSay(s.nights, this._sleep, sleepMax, this._hass);
    this._sleepEl.innerHTML = sleep ? '<p class="cd-sleep"><svg viewBox="-7 -7 14 14" width="13" height="13" aria-hidden="true"><path d="' +
      LAMP_CLIMATE_DETAIL_MOON + '" fill="rgba(255,255,255,.56)"/></svg><span><b>' + lampEsc(sleep) + '</b></span></p>' : '';
    this._paintLooks();
  }

  // Worth a look: the notes of the week, then the window note, which can start at any minute.
  _paintLooks() {
    const looks = this._stats ? this._stats.looks.slice() : [];
    const w = this._windowLook();
    if (w) looks.push(w);
    const heat = this._heatRgb;
    const html = looks.length ? '<div class="cd-eb">Worth a look</div>' + looks.map(function (l) {
      const k = l.kind === 'window' ? heat : LAMP_CLIMATE_DETAIL_LOOK[l.kind], col = typeof k === 'number' ? lampComfortColour(k) : k;
      return '<div class="cd-look" style="--k:rgb(' + col + ')"><b>' + lampEsc(l.head) + '</b><span>' + lampEsc(l.line) + '</span></div>';
    }).join('') : '';
    if (html !== this._looksHtml) { this._looksHtml = html; this._looksEl.innerHTML = html; }
  }

  // "Window open while heating", or null.
  _windowLook() {
    const room = this._room;
    if (!room || !this._windows.length) return null;
    const now = Date.now(), n = lampClimateWindowNote(this._hass, this._windows, room, this._winMin, now);
    if (!n) return null;
    const min = Math.floor((now - n.since) / 60000), hr = Math.floor(min / 60);
    const long = min < 60 ? min + (min === 1 ? ' minute' : ' minutes') : hr + (hr === 1 ? ' hour' : ' hours');
    const all = room.devices.length, on = room.heating_ids.length;
    const who = room.source === 'zone' && room.lead ? this._zoneName(room.lead) + ' is heating' : this._unit ? 'the air conditioner is heating' : all < 2 ? 'the heating is on' : on === all ? (all === 2 ? 'both radiators are on' : 'all the radiators are on')
      : on === 1 ? 'one radiator is on' : on + ' radiators are on';
    return { kind: 'window', head: 'Window open while heating',
      line: lampEntityName(this._hass, n.id) + ' has been open ' + long + ', and ' + who + '.' };
  }

  // ---- the room's own heating ------------------------------------------------

  _wireStepper(row) {
    const self = this;
    lampStepWire(row, function (n) { self._nudge(n); });
  }

  _live() {
    const c = this._ctl;
    return !!c && c.ok && (c.kind === 'single' || c.kind === 'range');
  }

  _nudge(n) {
    if (!this._live()) return;
    if (this._ctl.kind === 'range') { this._rc.nudge(this._ctl, this._work, n); return; }
    this._want((this._pending ? this._pending.v : this._ctl.target) + n * this._ctl.step);
  }

  // A new target: show it at once, send it when the presses stop.
  _want(v) {
    const x = lampClimateSnap(this._ctl, v);
    if (this._pending && !this._pending.sent && this._pending.v === x) return;
    const room = this._room;
    this._pending = { v: x, sent: false, zone: room && room.source === 'zone' && room.lead ? room.lead.id : null };
    clearTimeout(this._timer);
    const self = this;
    this._timer = setTimeout(function () { self._timer = null; self._send(); }, this._delay);
    this._paintHeat();
  }

  _send() {
    const p = this._pending, room = this._room;
    if (!p || p.sent || !this._hass || !room) return;
    p.sent = true;
    // Valves with different targets get the value even when it is their mean.
    if (p.v === this._ctl.target && room.target.kind !== 'mixed') { this._pending = null; this._update(); return; }
    const h = this._hass;
    (this._ctl.humidity ? [lampAcHumidityCall(this._unit, p.v)] : lampClimateRoomSetCalls(room, p.v)).forEach(function (c) { if (c) h.callService(c.domain, c.service, c.data); });
    // If the devices do not report the new target in 5 s, the stepper goes back to what they report.
    const self = this;
    setTimeout(function () { if (self._pending === p) { self._pending = null; self._update(); } }, 5000);
  }

  // The eyebrow, the state and the stepper. The state is what the devices report: while a new target
  // waits, only the number changes. Under the state (A4): "two radiators" with the zone's line, or
  // "for all of Upstairs" when the zone is the only heating.
  _paintHeat() {
    const el = this._heatEl, room = this._room;
    if (!el || !room) return;
    const w3 = this._w3;
    if (this._two) { this._paintTwo(room); return; }
    // A zone of a ducted air conditioner (4C).
    const duct = room.source === 'zone' && room.lead && room.lead.unit ? room.lead : null;
    if (duct) el.querySelector('.cd-eb').firstChild.textContent = 'Air conditioning';
    if (this._dialEl) return;   // the dial and the zone rows draw themselves
    const unit = this._unit;
    if (unit) this._paintAir(unit);
    if (duct) this._paintVent(duct);
    const line = lampClimateHeatLine(room), ctl = unit ? this._airCtl(unit, room) : lampClimateRoomControl(room);
    this._ctl = ctl;
    this._rc.sync(ctl);
    const st = el.querySelector('[data-st]'), sub = el.querySelector('[data-sub]'), val = el.querySelector('[data-val]');
    const hass = this._hass, esc = lampEsc, zone = room.lead;
    const devs = lampClimateControlDevices(room);
    const anyOk = devs.some(function (d) { return d.ok; });
    const word = !w3 && line ? line.word : null;
    const text = w3 && line ? 'Set to ' + line.value + '°' : line ? line.text : room.target.kind === 'off' ? 'Off' : anyOk ? 'No target' : 'Not answering';
    // While it heats or cools: the mark and the word (20 Dec 2026). The stepper beside it is the target,
    // so the line does not say the number again. Valves with different targets are the exception: the
    // stepper shows their mean, so the line gives the range.
    const range = word && room.target.kind === 'mixed' ? line.value + '°' : '';
    const key = [text, word, range].join('|');
    if (unit) this._sayAir(lampAcSay(unit), st); else if (duct) this._sayAir(lampDuctSay(duct), st);
    else if (key !== this._stKey) {
      this._stKey = key;
      const ink = 'color:rgb(' + (line && line.heating ? this._heatRgb : this._coolRgb) + ')';
      // A value does not break at its dash: "Set to" / "20–24°" (text may wrap, d-225). U+2060 joins.
      if (!word) st.textContent = text.replace('–', '\u2060–\u2060');
      else st.innerHTML = lampHeatLine([line.heating ? 'heating' : 'cooling'], 20, range
        ? [{ text: range, whole: true, css: ink + ';margin-right:2px' }, { text: word, css: 'color:var(--lamplight-ink-quiet);font-weight:400' }]
        : [{ text: word, css: ink }]);
    }
    st.style.color = w3 ? 'var(--lamplight-ink-strong)' : (unit || duct) && (unit || duct).mode === 'off' ? 'var(--lamplight-ink-mid)' : 'var(--lamplight-ink-soft)';
    // The one stepper (A4): figure F2 and the foot line under it while a device heats or cools. W3 shows
    // no light, because no heat comes.
    const tint = w3 || !line ? null : line.heating ? 'heat' : line.cooling ? 'cool' : null, sc = lampStepColours(tint);
    val.style.color = sc ? lampStepTone(sc.p, 0.18) : '';
    this._tint = tint;
    const n = room.devices.length;
    const parts = [];
    // Why it rests in a cold room, or works in a warm one (lampClimateApart). W3 is a reason already.
    // Home Assistant does not say if a device is a valve or a thermostat on the wall. A valve has a thermostat too, so
    // the word is right for both (the household's choice, 23 Dec 2026).
    const own = w3 || duct ? NaN : lampClimateApart(hass, room), reads = isNaN(own) ? '' : ' reads\u00a0' + lampDisplayNum(hass, own, 1) + '°';
    if (unit && unit.use === 'stop' && ctl.ok) parts.push('stops cooling at ' + lampClimateTargetText(unit.target) + '°');
    if (unit && unit.use === 'humidity') parts.push('stops at ' + Math.round(unit.humidity_target) + '% humidity');
    if (duct) parts.push(esc(lampDuctSub(duct)));
    else if (room.source === 'zone' && zone) parts.push(esc('for all of ' + this._zoneName(zone) + (reads && ', which' + reads)));
    else if (reads) parts.push('<span class="cd-zone">The ' + (unit ? 'air conditioner' : 'thermostat') + reads + '</span>');
    else if (unit && this._bare) parts.push('<span class="cd-zone">no temperature reading</span>');
    else if (n > 1) parts.push((['', '', 'two', 'three', 'four', 'five', 'six'][n] || n) + ' radiators');
    if (room.source === 'valves' && zone) {
      // Each zone is one quiet line; W3 turns the leading zone's into the reason, in ember.
      const self = this;
      const fmt1 = function (v) { return lampDisplayNum(hass, v, Math.round(v * 10) % 10 ? 1 : 0); };
      room.zones.forEach(function (z) {
        const nm = esc(self._zoneName(z)), zs = lampZoneState(z), why = w3 && z.id === zone.id;
        const text = why ? nm + (zone.kind === 'single' ? ' is set to ' + fmt1(zone.target) + '°, so it isn’t heating' : ' isn’t heating')
          : zs === 'heating' ? nm + ' is heating' : zs === 'cooling' ? nm + ' is cooling' : zs === 'off' ? nm + ' is off'
          : zs === 'unavailable' ? nm + ' unavailable' : nm + ' is resting';
        const col = why ? 'rgb(' + self._heatRgb + ')' : zs === 'cooling' ? 'rgb(' + self._coolRgb + ')' : 'var(--lamplight-ink-quiet)';
        parts.push('<span class="cd-zone" style="color:' + col + '">' + text + '</span>');
      });
    }
    // The zone line is a block of its own, so only the first part needs a break before it.
    const html = parts.join('');
    if (sub.innerHTML !== html) sub.innerHTML = html;
    const live = this._live();
    const fmt = function (v) { return lampDisplayNum(hass, v, ctl.humidity ? 0 : 1); };
    const two = live && ctl.kind === 'range', lr = this._lrEl, host = el.querySelector('.cd-heat');
    val.style.display = two ? 'none' : '';
    lr.style.display = two ? '' : 'none';
    let fig = val, foot, white = null, chg = null;
    this._work = tint === 'heat' ? 'lo' : tint === 'cool' ? 'hi' : null;
    if (two) {
      // Two targets (step B, question A): the two figures, 5E with 5H and 5J.
      const s = this._rc.shown(ctl), o = { lo: s[0], hi: s[1], sel: this._rc.end(this._work), work: this._work, edit: this._rc.edits(), fmt: fmt };
      lampRangePaint(lr, o);
      fig = lr._lr[this._work || 'lo'].v;
      foot = LAMP_RANGE_FOOT;
      white = lampRangeWhite(lr, o);
      chg = lampRangeChange(lr, o);
    } else {
      val.innerHTML = live ? fmt(this._pending ? this._pending.v : ctl.target) + '<i>' + (ctl.humidity ? '%' : '°') + '</i>'
        : ctl.kind === 'range' ? fmt(ctl.low) + '–' + fmt(ctl.high) + '<i>°</i>' : '—';
      const unit = val.querySelector('i');
      if (unit) { unit.style.color = sc ? val.style.color : ''; unit.style.opacity = sc ? '.8' : ''; }
    }
    host.querySelectorAll('.cd-btn').forEach(function (b) { b.disabled = !live; });
    // An air conditioner in a mode with no target has no stepper (d-202).
    const gone = (unit || duct) && !live;
    host.querySelector('.cd-step').style.display = gone ? 'none' : '';
    lampStepFoot(host, fig, gone ? null : tint, foot);
    lampStepSel(host, white, LAMP_RANGE_FOOT);
    lampStepChange(host, chg && chg.fig, chg && chg.tint, LAMP_RANGE_FOOT);
  }

  // ---- the room's air conditioner (step C)

  // What the stepper changes: the room's target, the humidity in Dry, or nothing.
  _airCtl(unit, room) {
    const c = lampClimateRoomControl(room);
    if (unit.use === 'humidity') {
      return Object.assign(c, { ok: true, kind: 'single', humidity: true, target: unit.humidity_target, step: unit.humidity_step, min: unit.humidity_min, max: unit.humidity_max });
    }
    return unit.use === 'none' ? Object.assign(c, { ok: false, kind: 'none' }) : c;
  }

  // The vent of the room's ducted zone (option B): a settings box, closed at first, under the stepper.
  _paintVent(zone) {
    if (!this._vent) {
      const self = this, box = lampBoxMake(this._config.settings_title || 'Settings', function () { self._vent.size(); });
      this._heatEl.appendChild(box.el);
      this._vent = new LampVentControl({ box: box, send: function (c) { self._hass.callService(c.domain, c.service, c.data); }, changed: function () { if (self._room) self._paintHeat(); } });
    }
    this._vent.paint(zone, false);
  }

  // The colour of the drop in Dry: the humidity of the room, or undefined with no reading.
  _dropRgb() {
    const room = this._room, h = this._humidity ? this._number(this._humidity) : isNaN(room.humidity.value) ? null : room.humidity.value;
    return h === null ? undefined
      : lampClimateHumidityRgb(h, lampOpt('climate', this._config, 'humidity_range'), this._config.humidity_colors || LAMP_CLIMATE_HUMIDITY_COLORS);
  }

  _makeAc(shared) {
    const self = this;
    this._ac = new LampAcControls({ title: this._config.settings_title || (shared ? 'Air conditioner settings' : 'Settings'), delay: this._delay, shared: shared, fan_row: !shared,
      send: function (c) { self._hass.callService(c.domain, c.service, c.data); }, changed: function () { if (self._room) self._paintHeat(); } });
  }

  // A room with two systems: its two rows, the warning and the settings of the unit.
  _paintTwo(room) {
    const hass = this._hass, unit = room.air, names = lampTwoNames(hass, room, this._air, Object.assign({}, this._zoneNames, this._names));
    // The popup has room for the full words. The row and the panels say "Air con" (the household, 23 December 2026).
    names.air = this._air.name || 'Air conditioner';
    const zone = room.lead, rows = [lampTwoHeatRow(hass, room, names.heat, this._w3 && zone ? this._zoneName(zone) + ' isn’t heating' : null)];
    if (unit) {
      if (!this._ac) { this._makeAc(true); this._heatEl.appendChild(this._ac.box.el); }
      this._ac.paint(unit);
      const ac = this._ac, fan = unit.ok && unit.mode === 'fan_only' && unit.fan && unit.fan.list.length > 1
        ? Object.assign(ac.fanNow(), { nudge: function (n) { ac.fanStep(n); } }) : null;
      const s = lampAcSay(unit);
      rows.push(lampTwoAirRow(unit, names.air, s.mark === 'drying' ? this._dropRgb() : undefined, fan));
    }
    if (this._fan) {
      const self = this, id = this._fanEntry.entity;
      this._fanCtl = this._dialEl.rowControls(id, function (box) {
        return new LampAcControls({ box: box, delay: self._delay, send: function (c) { self._hass.callService(c.domain, c.service, c.data); }, changed: function () { if (self._room) self._paintHeat(); } });
      });
      this._fanCtl.paint(this._fan);
      rows.push(lampFanRow(this._fan, this._fanEntry.name || 'Fan', this._fanCtl));
    }
    this._dialEl.systems = rows;
    this._dialEl.hass = hass;
    const kind = this._watch.look(hass, room), note = kind ? lampTwoNote(room, kind) : null, key = JSON.stringify(note);
    if (key === this._noteKey) return;
    this._noteKey = key;
    this._noteEl.innerHTML = note ? '<div class="cd-look" role="status" style="--k:rgb(' + LAMP_MEANINGS.conflict.mark + ');margin:14px 2px 0"><b>' + lampEsc(note.head) + '</b><span>' + lampEsc(note.text) + '</span></div>' : '';
  }

  // The fan's section. A fan that Home Assistant does not have shows nothing.
  _paintFan() {
    if (this._two || !this._fanCtl) return;
    this._fanCtl.el.style.display = this._fan ? '' : 'none';
    if (this._fan) this._fanCtl.paint(this._fan);
  }

  // The state: the mark and the word.
  _sayAir(s, st) {
    const drop = s.mark === 'drying' ? this._dropRgb() : undefined;
    const key = JSON.stringify(['air', s, drop]);
    if (key === this._stKey) return;
    this._stKey = key;
    const ink = s.mark === 'heating' ? 'color:rgb(' + this._heatRgb + ')' : s.mark === 'cooling' ? 'color:rgb(' + this._coolRgb + ')' : '';
    if (s.mark) st.innerHTML = lampHeatLine([s.mark], 20, [{ text: s.word, css: ink }], null, drop);
    else st.textContent = s.word;
  }

  // The heading, the power switch, the modes while it is off and the settings box.
  _paintAir(unit) {
    const eb = this._heatEl.querySelector('.cd-eb');
    if (!this._ac) {
      this._makeAc(false);
      eb.firstChild.textContent = 'Air conditioning';
      eb.classList.add('sw');
      eb.appendChild(this._ac.power);
      this._heatEl.appendChild(this._ac.off_modes);
      this._heatEl.appendChild(this._ac.box.el);
    }
    this._ac.paint(unit);
    // With no switch the heading has its usual height.
    eb.classList.toggle('sw', this._ac.power.style.display !== 'none');
  }

  // TRVs: only with more than one device. Each valve is heating (it is open and its zone heats, or it has
  // no zone), open (it is open and no heat arrives: "open · Upstairs resting") or resting. While heat
  // arrives the name is brighter and a flame stands left of the reading, as on the Rooms card (option E
  // of design-docs/heating_zone_names_options.html, 20 Dec 2026). The notes stand beside the name, and
  // one that does not fit goes under it: open, not answering, and battery low.
  _paintRadiators() {
    const room = this._room;
    if (!room || room.devices.length < 2) { if (this._radHtml) { this._radHtml = ''; this._radEl.innerHTML = ''; } return; }
    const hass = this._hass, names = this._names, self = this;
    const low = lampDefault('batteries', 'thresholds').replace_soon, alert = LAMP_MEANINGS.battery.alert;
    const one = function (v) { return lampDisplayNum(hass, v, Math.round(v * 10) % 10 ? 1 : 0); };
    const note = function (text, colour) { return '<em style="color:' + colour + '">' + text + '</em>'; };
    // A flame has an id of its own each time, so it goes in after the comparison.
    const FLAME = '\u0000';
    // "TRVs": the heading is upper case, so the small s sits in its own element.
    const html = '<div class="cd-eb"><b style="font-weight:inherit">TRV<i style="font-style:normal;text-transform:none">s</i></b></div>' + room.devices.map(function (d) {
      const bat = lampClimateValveBattery(hass, d.id);
      const vs = lampClimateValveState(d, room.lead);
      const set = !d.ok ? '' : d.mode === 'off' ? 'off' : d.kind === 'single' ? 'set ' + one(d.target) + '°'
        : d.kind === 'range' ? 'set ' + one(d.low) + '–' + one(d.high) + '°' : '';
      return '<div class="cd-rad"><div class="nm"' + (vs.state === 'resting' ? '' : ' style="color:var(--lamplight-ink-strong)"') + '>' +
        '<span>' + lampEsc(lampEntityName(hass, d.id, names[d.id])) + '</span>' +
        (vs.state === 'open' && room.lead ? note('open · ' + lampEsc(self._zoneName(room.lead)) + ' ' + (vs.source_state === 'off' ? 'off' : 'resting'), 'var(--lamplight-ink-quiet)') : '') +
        (d.ok ? '' : note('not answering', 'var(--lamplight-ink-quiet)')) +
        (bat !== null && bat <= low ? note('battery low', 'rgb(' + alert + ')') : '') + '</div>' +
        '<span class="fl">' + (vs.state === 'heating' ? FLAME : '') + '</span>' +
        '<span class="rd">' + (isNaN(d.current) ? '—' : lampDisplayNum(hass, d.current, 1) + '°') + '</span><b>' + set + '</b></div>';
    }).join('');
    if (html === this._radHtml) return;
    this._radHtml = html;
    this._radEl.innerHTML = html.split(FLAME).reduce(function (a, b) { return a + lampHeatMark('heating', 14, 'Heating') + b; });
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
  description: 'A climate pop-up body: the room now, its last 24 hours, and a note when something is worth a look.',
  preview: false
});
