// The settings of the climate cards, for one card or for the whole dashboard (27 Dec 2026, 1.2.0-beta.5-dev.9).
//
// Most homes want the same value on each climate card. The household can write it once, at the top of the
// dashboard's configuration:
//     lamplight:
//       climate:
//         comfort_range: [22, 27]
//         comfort_words: { cool: Chilly }
//         outside: sensor.outside_temperature
// `lamplight:` holds one section for each subject, so that a later subject can use the same key names. `climate` is the
// only section now. A key directly under `lamplight:` is not read (`devices` was there until 1.2.0-beta.4).
// The order, for each key: the card's own config, then this block, then LAMP_DEFAULTS. The comfort words are put
// together one by one, so a card can change one word and keep the others of the dashboard.
//
// `control` is only on the cards (the user, 30 December 2026): it always sets the control of the card that it is on. It was in this block in
// 1.2.0-beta.5, for the room pop-ups alone, which was not clear beside `control` on lamplight-house-climate.
//
// TWO WAYS TO READ THE BLOCK
//   lampComfortSettings   the four comfort keys, at each update
//   lampDashFill          the other keys (LAMP_DASH_FILL): the card's config with the values that it does not have.
//                         lampDashSig is a text that changes with them. A card that needs a new setup for one of
//                         them compares that text in `set hass` and in connectedCallback
//
// The block is read from hui-root, which holds the dashboard that is on the screen. It is there at the first
// paint, and it is new after a save, so no reload is necessary. A card that is not in a view (the preview of the
// card editor) takes the last configuration that a card saw on the same dashboard. A value that is not correct
// gives a warning in the browser's console, once, and is not used. `devices` in the same section is in 04c-devices.js.

const LAMP_DASH_KEYS = ['devices', 'comfort_range', 'damp_range', 'dry_below', 'comfort_words', 'heating_color', 'cooling_color',
  'send_delay_ms', 'open_window_minutes', 'outside', 'outside_line', 'daylight', 'humidity_chart'];
// The keys that each card takes with lampDashFill.
const LAMP_DASH_FILL = {
  climate: ['heating_color', 'cooling_color'],
  'climate-detail': ['heating_color', 'cooling_color', 'send_delay_ms', 'open_window_minutes', 'outside', 'outside_line',
    'daylight', 'humidity_chart'],
  'climate-controls': ['heating_color', 'cooling_color', 'send_delay_ms', 'open_window_minutes'],
  'house-climate': ['heating_color', 'cooling_color', 'send_delay_ms'],
  'house-climate-detail': ['heating_color', 'cooling_color', 'send_delay_ms']
};
const LAMP_DASH_SECTIONS = ['climate'];
const lampDashLast = new Map();      // a dashboard's url path -> its `lamplight:` block, or null
const lampDashRead = new WeakMap();  // a block -> the settings in it that can be used
const lampDashSaid = new Set();      // the warnings that were given

function lampDashBlock(el, hass) {
  const root = lampHuiRoot(el), at = (hass && hass.panelUrl) || '', ll = root && root.lovelace;
  if (ll && (ll.config || ll.rawConfig)) {
    // A dashboard with a strategy makes `config` itself: the household's own lines are in `rawConfig`.
    lampDashLast.set(at, (ll.rawConfig && ll.rawConfig.lamplight) || (ll.config && ll.config.lamplight) || null);
  }
  return lampDashLast.get(at) || null;
}

function lampDashSettings(block) {
  const obj = function (v) { return !!v && typeof v === 'object' && !Array.isArray(v); };
  const num = function (v) { return typeof v === 'number' && isFinite(v); };
  const pair = function (v) { return Array.isArray(v) && v.length === 2 && v.every(num) && v[0] < v[1]; };
  const warn = function (text) {
    if (lampDashSaid.has(text)) return;
    lampDashSaid.add(text);
    console.warn('Lamplight: `lamplight:` in the dashboard: ' + text);
  };
  if (block === null || block === undefined) return {};
  if (!obj(block)) { warn('it needs a section, for example climate:'); return {}; }
  if (lampDashRead.has(block)) return lampDashRead.get(block);
  const out = {}, climate = block.climate;
  lampDashRead.set(block, out);
  Object.keys(block).forEach(function (k) {
    if (LAMP_DASH_SECTIONS.indexOf(k) >= 0) return;
    if (LAMP_DASH_KEYS.indexOf(k) >= 0) warn('`' + k + '` is not used here. Move it under `climate:`');
    else warn('`' + k + '` is not a section. Sections: ' + LAMP_DASH_SECTIONS.join(', '));
  });
  if (climate === null || climate === undefined) return out;
  if (!obj(climate)) { warn('`climate` needs keys, for example comfort_range: [18, 25]'); return out; }
  Object.keys(climate).forEach(function (k) {
    const v = climate[k];
    if (k === 'control') warn('`control` is not a key of `climate`. Set it on each card that needs it');
    else if (LAMP_DASH_KEYS.indexOf(k) < 0) warn('`' + k + '` is not a key of `climate`. Keys: ' + LAMP_DASH_KEYS.join(', '));
    else if (k === 'comfort_range' || k === 'damp_range') {
      if (pair(v)) out[k] = v; else warn('`' + k + '` needs two numbers, the lower one first');
    } else if (k === 'dry_below') {
      if (num(v)) out[k] = v; else warn('`dry_below` needs a number');
    } else if (k === 'send_delay_ms' || k === 'open_window_minutes') {
      if (num(v) && v >= 0) out[k] = v; else warn('`' + k + '` needs a number, 0 or more');
    } else if (k === 'outside_line' || k === 'daylight') {
      if (typeof v === 'boolean') out[k] = v; else warn('`' + k + '` is true or false');
    } else if (k === 'humidity_chart') {
      if (v === 'auto' || v === 'always' || v === 'never') out[k] = v; else warn('`humidity_chart` is auto, always or never');
    } else if (k === 'outside') {
      if (typeof v === 'string' && /^[a-z_]+\.[a-z0-9_]+$/.test(v)) out[k] = v; else warn('`outside` needs one entity');
    } else if (k === 'heating_color' || k === 'cooling_color') {
      let c = '';
      try { c = lampColour(v, 'deep'); } catch (e) { /* the warning below */ }
      if (/^\s*\d+\s*,\s*\d+\s*,\s*\d+\s*$/.test(c)) out[k] = v; else warn('`' + k + '` is not a color');
    } else if (k === 'comfort_words') {
      if (!obj(v)) { warn('`comfort_words` needs a list of words, for example { cool: Chilly }'); return; }
      out[k] = {};
      Object.keys(v).forEach(function (w) {
        if (LAMP_CLIMATE_WORDS[w] !== undefined && typeof v[w] === 'string') out[k][w] = v[w];
        else warn('`comfort_words.' + w + '` is not used. Words: ' + Object.keys(LAMP_CLIMATE_WORDS).join(', '));
      });
    }
  });
  return out;
}

// The household's config with the dashboard's value for each key of LAMP_DASH_FILL that it does not have.
// The same object when there is nothing to add.
function lampDashFill(card, config, el, hass) {
  const d = lampDashSettings(lampDashBlock(el, hass)), add = {};
  LAMP_DASH_FILL[card].forEach(function (k) { if (config[k] === undefined && d[k] !== undefined) add[k] = d[k]; });
  return Object.keys(add).length ? Object.assign({}, config, add) : config;
}

// What lampDashFill adds, as text. '' when it adds nothing.
function lampDashSig(card, config, el, hass) {
  const c = lampDashFill(card, config, el, hass);
  return c === config ? '' : JSON.stringify(LAMP_DASH_FILL[card].map(function (k) { return config[k] === undefined ? c[k] : null; }));
}

// The comfort settings of one card: { range (system unit), damp, dry, words, key }. `card` is the name in LAMP_DEFAULTS, and
// `el` is an element in the view. `key` changes when a setting changes.
function lampComfortSettings(card, config, el, hass) {
  const c = config || {}, d = lampDashSettings(lampDashBlock(el, hass));
  const range = c.comfort_range === undefined && d.comfort_range ? d.comfort_range : lampOptTemp(card, c, 'comfort_range', hass);
  const damp = Array.isArray(c.damp_range) && c.damp_range.length === 2 ? c.damp_range : d.damp_range || lampDefault(card, 'damp_range');
  const dry = c.dry_below === undefined && d.dry_below !== undefined ? d.dry_below : lampOpt(card, c, 'dry_below');
  const words = Object.assign({}, LAMP_CLIMATE_WORDS, d.comfort_words || {}, c.comfort_words || {});
  return { range: range, damp: damp, dry: dry, words: words, key: JSON.stringify([range, damp, dry, words]) };
}
