// Units, clock and locale helpers, shared by all cards.
//
// A card shows ONE unit: the Home Assistant system unit (hass.config.unit_system). An entity value
// converts once into that unit. A config value is already in the system unit. A default in
// 01-defaults.js is stored in degrees C and mm, and lampOptTemp / lampOptRain convert it on read.
// The clock, the date and the number format follow hass.locale. The time zone follows the
// profile's time_zone setting: "local" is the browser's zone, "server" is hass.config.time_zone.
// The text and the decisions about the day (today, tonight, the nights) use the same zone.
//
// Every function accepts a missing or partial hass. With no hass it gives the old output:
// degrees C, mm, en-GB and the 24-hour clock. With the units equal, a conversion returns the
// same number, so a metric household converts nothing.
//
// Needs lampDefault from 01-defaults.js.
//
// Design document: lamplight-build/plans.md, Phase 13. Written 28 Nov 2026.

// ---- Units ----

// The unit name in one short form: 'C', 'F', 'K', 'mm', 'in' or 'cm'. Unknown or empty gives ''.
function lampUnitKey(u) {
  const t = String(u == null ? '' : u).trim().toLowerCase().replace(/^°/, '');
  if (t === 'c' || t === '℃') return 'C';
  if (t === 'f' || t === '℉') return 'F';
  if (t === 'k') return 'K';
  if (t === 'mm' || t === 'in' || t === 'cm') return t;
  return '';
}

function lampUnitSystem(hass) {
  return (hass && hass.config && hass.config.unit_system) || {};
}

// The system temperature unit: '°C' or '°F'.
function lampSysTempUnit(hass) {
  return lampUnitKey(lampUnitSystem(hass).temperature) === 'F' ? '°F' : '°C';
}

// The system rain unit: 'mm', 'in' or 'cm'.
function lampSysRainUnit(hass) {
  const k = lampUnitKey(lampUnitSystem(hass).accumulated_precipitation);
  return k === 'in' || k === 'cm' ? k : 'mm';
}

// An absolute temperature. Same unit, or an unknown unit, gives v unchanged.
function lampTempTo(v, from, to) {
  const a = lampUnitKey(from), b = lampUnitKey(to);
  if (!a || !b || a === b) return v;
  let c = Number(v);
  if (a === 'F') c = (c - 32) / 1.8;
  else if (a === 'K') c = c - 273.15;
  if (b === 'F') return c * 1.8 + 32;
  if (b === 'K') return c + 273.15;
  return c;
}

// A temperature difference: only the scale of 1.8 applies, with no offset. K counts as C.
function lampTempDeltaTo(d, from, to) {
  const a = lampUnitKey(from) === 'F' ? 'F' : (lampUnitKey(from) ? 'C' : '');
  const b = lampUnitKey(to) === 'F' ? 'F' : (lampUnitKey(to) ? 'C' : '');
  if (!a || !b || a === b) return d;
  return a === 'C' ? Number(d) * 1.8 : Number(d) / 1.8;
}

const LAMP_MM_PER = { mm: 1, cm: 10, in: 25.4 };

// A rain amount in mm, cm or in.
function lampRainTo(v, from, to) {
  const a = lampUnitKey(from), b = lampUnitKey(to);
  if (!LAMP_MM_PER[a] || !LAMP_MM_PER[b] || a === b) return v;
  return Number(v) * LAMP_MM_PER[a] / LAMP_MM_PER[b];
}

// The state of an entity as a number in the system unit. NaN when it has no usable state.
function lampEntityTemp(hass, id) {
  const s = hass && hass.states && hass.states[id];
  if (!s || s.state === '' || s.state == null || s.state === 'unavailable' || s.state === 'unknown') return NaN;
  const n = Number(s.state);
  if (!isFinite(n)) return NaN;
  return lampTempTo(n, s.attributes && s.attributes.unit_of_measurement, lampSysTempUnit(hass));
}

// A weather attribute or a forecast value, from the entity's temperature_unit, in the system unit.
function lampAttrTemp(hass, stateObj, value) {
  const u = stateObj && stateObj.attributes && stateObj.attributes.temperature_unit;
  return lampTempTo(value, u, lampSysTempUnit(hass));
}

// The same for rain, from the entity's precipitation_unit.
function lampAttrRain(hass, stateObj, value) {
  const u = stateObj && stateObj.attributes && stateObj.attributes.precipitation_unit;
  return lampRainTo(value, u, lampSysRainUnit(hass));
}

// A system-unit temperature in degrees C, for the artwork that is tuned in degrees C.
function lampSysToC(hass, v) {
  return lampTempTo(v, lampSysTempUnit(hass), '°C');
}

// A config value is in the system unit. A default is stored in the unit "from"; convert it.
// It takes a number or an array of numbers. Anything else comes back unchanged.
function lampOptConv(card, config, key, conv) {
  if (config && config[key] !== undefined) return config[key];
  const d = lampDefault(card, key);
  if (typeof d === 'number') return conv(d);
  if (Array.isArray(d)) return d.map(function (x) { return typeof x === 'number' ? conv(x) : x; });
  return d;
}

function lampOptTemp(card, config, key, hass) {
  const to = lampSysTempUnit(hass);
  return lampOptConv(card, config, key, function (x) { return lampTempTo(x, '°C', to); });
}

function lampOptTempDelta(card, config, key, hass) {
  const to = lampSysTempUnit(hass);
  return lampOptConv(card, config, key, function (x) { return lampTempDeltaTo(x, '°C', to); });
}

function lampOptRain(card, config, key, hass) {
  const to = lampSysRainUnit(hass);
  return lampOptConv(card, config, key, function (x) { return lampRainTo(x, 'mm', to); });
}

// ---- Number format ----

function lampLoc(hass) {
  return (hass && hass.locale) || null;
}

// The language of the profile. Missing gives en-GB.
function lampLang(hass) {
  const l = lampLoc(hass);
  return (l && l.language) || 'en-GB';
}

// The locale for numbers. undefined means the browser locale.
function lampNumLocale(hass) {
  const l = lampLoc(hass);
  if (!l) return 'en-GB';
  switch (l.number_format) {
    case 'system': return undefined;
    case 'comma_decimal': return 'en-US';
    case 'decimal_comma': return 'de';
    case 'space_comma': return 'fr';
    case 'quote_decimal': return 'de-CH';
    default: return lampLang(hass);     // 'language', 'none' and anything unknown
  }
}

const LAMP_NUM_CACHE = {};

// The symbols of one locale: the decimal separator, the minus sign and the ten digits.
function lampNumSymbols(loc) {
  const key = String(loc);
  if (LAMP_NUM_CACHE[key]) return LAMP_NUM_CACHE[key];
  let sym = { dec: '.', minus: '-', digits: '0123456789'.split(''), plain: true };
  try {
    const nf = new Intl.NumberFormat(loc, { useGrouping: false, maximumFractionDigits: 1 });
    const part = function (n, t) {
      const p = nf.formatToParts(n).filter(function (x) { return x.type === t; })[0];
      return p ? p.value : null;
    };
    const digits = [];
    for (let i = 0; i < 10; i++) digits.push(nf.format(i));
    sym = { dec: part(1.5, 'decimal') || '.', minus: part(-1, 'minusSign') || '-', digits: digits };
    sym.plain = sym.dec === '.' && sym.minus === '-' && digits.join('') === '0123456789';
  } catch (e) { /* keep the plain symbols */ }
  LAMP_NUM_CACHE[key] = sym;
  return sym;
}

// A number as text in the profile's format. The rounding is toFixed, as the cards had before.
// Only the symbols change: decimal separator, minus sign and digits. There is no grouping.
function lampDisplayNum(hass, v, digits) {
  const n = Number(v);
  if (v == null || v === '' || !isFinite(n)) return '--';
  const s = n.toFixed(digits);
  const sym = lampNumSymbols(lampNumLocale(hass));
  if (sym.plain) return s;
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s.charAt(i);
    if (c >= '0' && c <= '9') out += sym.digits[c.charCodeAt(0) - 48];
    else if (c === '.') out += sym.dec;
    else if (c === '-') out += sym.minus;
    else out += c;
  }
  return out;
}

// ---- Clock and date ----

const LAMP_FMT_CACHE = {};

// A cached Intl.DateTimeFormat for a locale and options.
function lampFmt(loc, opts) {
  const key = String(loc) + '|' + JSON.stringify(opts);
  if (!LAMP_FMT_CACHE[key]) LAMP_FMT_CACHE[key] = new Intl.DateTimeFormat(loc, opts);
  return LAMP_FMT_CACHE[key];
}

// The language for times. undefined means the browser locale ('system').
function lampTimeLocale(hass) {
  const l = lampLoc(hass);
  if (!l) return 'en-GB';
  return l.time_format === 'system' ? undefined : lampLang(hass);
}

// ---- Time zone ----
//
// Phase 13 step 7 (28 Nov 2026): the cards follow the profile's time_zone, as the stock cards do.
// lampTz gives the IANA zone to use, or undefined for the browser's zone. A card must not call
// getHours, getDate, setHours or new Date(y, m, d) for a decision about the day. It calls lampWall
// for the parts of a moment, and lampZoneDate or lampDayStart for a moment from its parts.

let LAMP_BROWSER_TZ = null;

// The zone to use, or undefined for the browser's zone. When the server zone is the browser's
// zone, it is undefined too: the native calls then give the same answer, a little faster.
function lampTz(hass) {
  const l = lampLoc(hass);
  const z = l && l.time_zone === 'server' && hass.config && hass.config.time_zone;
  if (!z) return undefined;
  if (LAMP_BROWSER_TZ === null) {
    try { LAMP_BROWSER_TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { LAMP_BROWSER_TZ = ''; }
  }
  if (z === LAMP_BROWSER_TZ) return undefined;
  try { lampFmt('en-US', { timeZone: z }); } catch (e) { return undefined; }   // an unknown zone
  return z;
}

// Intl options with the zone added, when there is one.
function lampTzOpts(hass, opts) {
  const z = lampTz(hass);
  return z ? Object.assign({ timeZone: z }, opts) : opts;
}

const LAMP_WEEKDAY_NUM = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

// The wall-clock parts of moment d in the zone: { y, mo (0-11), d, h (0-23), mi, s, dow (0 = Sunday) }.
function lampWall(hass, d) {
  const t = d instanceof Date ? d : new Date(d);
  const z = lampTz(hass);
  if (!z) {
    return { y: t.getFullYear(), mo: t.getMonth(), d: t.getDate(), h: t.getHours(), mi: t.getMinutes(),
      s: t.getSeconds(), dow: t.getDay() };
  }
  return lampWallIn(z, t);
}

function lampWallIn(z, t) {
  const parts = lampFmt('en-US', { timeZone: z, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: 'numeric', second: 'numeric', weekday: 'short' }).formatToParts(t);
  const p = {};
  parts.forEach(function (x) { p[x.type] = x.value; });
  return { y: +p.year, mo: +p.month - 1, d: +p.day, h: +p.hour % 24, mi: +p.minute, s: +p.second,
    dow: LAMP_WEEKDAY_NUM[p.weekday] };
}

// The moment whose wall clock in the zone shows y-mo-d h:mi:s. Values out of range roll over, as
// with new Date(y, mo, d, ...): day 0 is the last day of the month before, hour 24 is the next day.
// In a clock change, a time that does not exist moves forward by the change, and a time that exists
// twice gives the first one (as the browser's own Date does).
function lampZoneDate(hass, y, mo, d, h, mi, s) {
  h = h || 0; mi = mi || 0; s = s || 0;
  const z = lampTz(hass);
  if (!z) return new Date(y, mo, d, h, mi, s);
  const want = Date.UTC(y, mo, d, h, mi, s);
  const off = function (t) {
    const w = lampWallIn(z, new Date(t));
    return Date.UTC(w.y, w.mo, w.d, w.h, w.mi, w.s) - Math.floor(t / 1000) * 1000;
  };
  // Two offsets at most: the zone's offset one day before and after the target.
  const o1 = off(want - 86400000), o2 = off(want + 86400000);
  const t1 = want - o1, t2 = want - o2;
  const ok1 = off(t1) === o1, ok2 = off(t2) === o2;
  if (ok1 && ok2) return new Date(Math.min(t1, t2));   // exists twice: the first
  if (ok1) return new Date(t1);
  if (ok2) return new Date(t2);
  return new Date(want - Math.min(o1, o2));            // does not exist: forward by the change
}

// The start (00:00) of the day of moment d in the zone, plus `days` days (default 0).
function lampDayStart(hass, d, days) {
  const w = lampWall(hass, d);
  return lampZoneDate(hass, w.y, w.mo, w.d + (days || 0), 0, 0, 0);
}

// true when the profile shows a 12-hour clock.
function lampHour12(hass) {
  const l = lampLoc(hass);
  if (!l) return false;
  if (l.time_format === '12') return true;
  if (l.time_format === '24') return false;
  const loc = l.time_format === 'system' ? undefined : lampLang(hass);
  try {
    const o = lampFmt(loc, { hour: 'numeric' }).resolvedOptions();
    if (o.hourCycle) return o.hourCycle === 'h11' || o.hourCycle === 'h12';
    return !!o.hour12;
  } catch (e) { return false; }
}

// A time of day: "09:05" on the 24-hour clock, "9:05 AM" on the 12-hour clock.
// The 12-hour output keeps the space character that ICU gives (often U+202F).
function lampTime(hass, d) {
  const loc = lampTimeLocale(hass);
  return lampHour12(hass)
    ? lampFmt(loc, lampTzOpts(hass, { hour: 'numeric', minute: '2-digit', hour12: true })).format(d)
    : lampFmt(loc, lampTzOpts(hass, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })).format(d);
}

// A tick on the hour: "09:00" on the 24-hour clock, "9 AM" on the 12-hour clock.
function lampHourTick(hass, d) {
  if (!lampHour12(hass)) return lampTime(hass, d);
  return lampFmt(lampTimeLocale(hass), lampTzOpts(hass, { hour: 'numeric', hour12: true })).format(d);
}

// A time that is often on the hour, such as a forecast hour: "3 PM" on the hour on the 12-hour
// clock, else "3:30 PM". On the 24-hour clock it is the same as lampTime ("15:00").
// Phase 13 step 5: "3:00 PM" wrapped in the day card's hour column at 375px.
function lampHourText(hass, d) {
  return lampWall(hass, d).mi === 0 ? lampHourTick(hass, d) : lampTime(hass, d);
}

// A date. date_format 'language' and the default use the language; 'system' uses the browser.
// DMY, MDY and YMD put the day, month and year parts in that order. The weekday stays first.
// Limit: the separator comes from the language's own output, and a mark that trails a part
// (the "." after the day in German) is lost when the order changes.
function lampDate(hass, d, opts) {
  const l = lampLoc(hass);
  const fmt = l && l.date_format;
  const loc = !l ? 'en-GB' : (fmt === 'system' ? undefined : lampLang(hass));
  opts = lampTzOpts(hass, opts);
  if (fmt !== 'DMY' && fmt !== 'MDY' && fmt !== 'YMD') return lampFmt(loc, opts).format(d);
  const parts = lampFmt(loc, opts).formatToParts(d);
  const by = {};
  let weekday = null, sep = null, afterWeekday = '', seenWeekday = false;
  parts.forEach(function (p, i) {
    if (p.type === 'weekday') { weekday = p.value; seenWeekday = true; }
    else if (p.type === 'literal') {
      if (seenWeekday && afterWeekday === '' && i > 0 && parts[i - 1].type === 'weekday') afterWeekday = p.value;
      else if (sep === null && i > 0 && parts[i - 1].type !== 'weekday' && i < parts.length - 1) sep = p.value;
    } else by[p.type] = p.value;
  });
  const order = fmt === 'DMY' ? ['day', 'month', 'year'] : fmt === 'MDY' ? ['month', 'day', 'year'] : ['year', 'month', 'day'];
  const body = order.filter(function (t) { return by[t] !== undefined; }).map(function (t) { return by[t]; });
  const joined = body.join(sep === null ? ' ' : sep.replace(/^[.,]\s*/, '') || ' ');
  return weekday === null ? joined : (joined ? weekday + (afterWeekday || ' ') + joined : weekday);
}

// A weekday name, short or long.
function lampWeekday(hass, d, long) {
  return lampDate(hass, d, { weekday: long ? 'long' : 'short' });
}
