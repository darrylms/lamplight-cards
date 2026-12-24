// THE HEAT MARK
// A flame while a device heats, a snowflake while it cools. The decision: option 2 "Target First" of
// design-docs/climate_row_state_icon_options.html (20 December 2026). Four places share it: the
// Climate row (16px), the room's sheet (20px), its TRVs list (14px) and the Rooms card (14px).
//
// It is drawn in code after the household's two pictures, whose folds are finer than a pixel at this
// size. The flame goes from ember to amber, the colours of the dial, with a pale heart. The flake has
// round arms and a pale centre, so that it does not look like the thin grey frost of the day's low.
// There is no glow: Law 02.2 does not name these places.
//
// AN AIR CONDITIONER'S MODE (phase 14 step C, design-docs/air_mark_options.html rev 4, 21 December 2026)
// A drop in Dry (D1 The Tear) and a fan in Fan only (F4 One Shape). They show while the unit is in the mode
// (W2), because seven of eleven integrations do not report what the unit does. The drop has the colour of the
// room's humidity figure, lighter at the top, with a pale curve in its foot. The fan is silver: a fan does
// not heat or cool. Its three blades are one shape, and its centre is a hole, not a pale dot.
//
// THE LIFT
// A mark in the centre of its line sits low, for two reasons. The centre of the digits is about half a
// pixel above the centre of the line. The flame also has most of its area at the foot. So the flame
// goes up by 1.6px and the flake by 0.35px at 16px, and in proportion at the other sizes.

// How bright the mark is, 0 to 1, in all three places. The household will judge it on the phone.
const LAMP_HEAT_MARK_LIGHT = 1;
const LAMP_HEAT_MARK_LIFT = { heating: 1.6 / 16, cooling: 0.35 / 16, drying: 1.1 / 16, fan: 0.35 / 16 };
const LAMP_AIR_MARK_SILVER = [176, 188, 204];
let lampHeatMarkCount = 0;

// The mark as HTML. `state` is 'heating', 'cooling', 'drying' or 'fan'; anything else gives ''. `size` is in
// px. `rgb` is [r, g, b], the colour of the drop: the room's humidity colour, silver when it is not given.
// `label` is for a screen reader, where no word beside the mark says the state.
function lampHeatMark(state, size, label, rgb) {
  const lift = LAMP_HEAT_MARK_LIFT[state];
  if (lift === undefined) return '';
  // A gradient needs an id of its own: some rows of the Rooms card show a mark at the same time.
  const id = 'lamp-heat-' + (++lampHeatMarkCount);
  const open = '<svg viewBox="0 0 32 32" width="' + size + '" height="' + size + '" ' + (label ? 'role="img" aria-label="' + lampEsc(label) + '" ' : 'aria-hidden="true" ') +
    'style="display:block;flex:none;overflow:visible;opacity:' + LAMP_HEAT_MARK_LIGHT +
    ';transform:translateY(' + (-lift * size).toFixed(2) + 'px)"><defs>';
  const stop = function (at, rgb, a) {
    return '<stop offset="' + at + '" stop-color="rgb(' + rgb + ')"' + (a === undefined ? '' : ' stop-opacity="' + a + '"') + '/>';
  };
  if (state === 'cooling') {
    let arms = '';
    for (let k = 0; k < 6; k++) {
      arms += '<path transform="rotate(' + (k * 60) + ' 16 16)" d="M16 16V2.6M16 8.6L11.9 5M16 8.6L20.1 5"/>';
    }
    return open + '<radialGradient id="' + id + '" gradientUnits="userSpaceOnUse" cx="16" cy="16" r="14.5">' +
      stop(0, '176,214,255') + stop(0.55, '104,170,255') + stop(1, '78,152,255') + '</radialGradient></defs>' +
      '<g fill="none" stroke="url(#' + id + ')" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round">' + arms + '</g></svg>';
  }
  if (state === 'drying' || state === 'fan') {
    const c = state === 'drying' && rgb || LAMP_AIR_MARK_SILVER;
    const mix = function (w, k) { return c.map(function (v, i) { return Math.round(v + (w[i] - v) * k); }).join(','); };
    const W = [255, 255, 255];
    if (state === 'drying') {
      return open + '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
          stop(0, mix(W, 0.55)) + stop(0.6, mix(W, 0.12)) + stop(1, mix([10, 12, 16], 0.12)) + '</linearGradient></defs>' +
        '<path fill="url(#' + id + ')" d="M16 1.8C16 1.8 6.2 13.2 6.2 20.6 6.2 26.2 10.6 30.6 16 30.6 21.4 30.6 25.8 26.2 25.8 20.6 25.8 13.2 16 1.8Z"/>' +
        '<path fill="none" stroke="rgb(' + mix(W, 0.82) + ')" stroke-width="2.4" stroke-linecap="round" d="M11.4 20.4C11.2 23.8 13 26.3 15.8 27"/></svg>';
    }
    // The hole is 2.5px across at 14px, so that it stays open.
    const blade = 'M14.3 15C13 11.9 10.6 8.8 11 5.7 11.4 2.6 13.9 1.1 16.6 1.3 19.7 1.6 21.5 4.2 21.1 7.1 20.7 9.9 18.9 12.1 17.9 15Z';
    return open + '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="0" y1="2" x2="0" y2="30">' +
        stop(0, mix(W, 0)) + stop(1, mix(W, 0.38)) + '</linearGradient>' +
      '<mask id="' + id + 'm" maskUnits="userSpaceOnUse" x="0" y="0" width="32" height="32"><rect width="32" height="32" fill="#fff"/><circle cx="16" cy="17.4" r="2.9" fill="#000"/></mask></defs>' +
      '<g fill="url(#' + id + ')" mask="url(#' + id + 'm)"><g transform="translate(0 1.4)">' +
      [0, 120, 240].map(function (a) { return '<path transform="rotate(' + a + ' 16 16)" d="' + blade + '"/>'; }).join('') +
      '<circle cx="16" cy="16" r="4.9"/></g></g></svg>';
  }
  return open + '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
      stop(0, '232,88,72') + stop(0.55, '240,122,78') + stop(1, '246,176,104') + '</linearGradient>' +
    '<linearGradient id="' + id + 'h" x1="0" y1="0" x2="0" y2="1">' +
      stop(0, '250,190,110', 0.2) + stop(1, '255,236,190') + '</linearGradient></defs>' +
    '<path fill="url(#' + id + ')" d="M17.6 1.6C18.6 7.2 14.6 9.9 11 13.7 8.2 16.6 6.2 19.4 6.2 22.6 6.2 27.4 10.6 30.6 16 30.6' +
      ' 21.6 30.6 25.8 27.2 25.8 21.9 25.8 18.6 24.2 16.2 22.8 13.7 20.8 10.2 21.4 5.6 17.6 1.6Z"/>' +
    '<path fill="url(#' + id + 'h)" d="M18.2 13.2C18.6 17 15.6 18.4 13.6 20.8 12.4 22.2 11.6 23.6 11.6 25.2 11.6 28.2 13.6 30' +
      ' 16.2 30 19 30 21 28.2 21 25.2 21 21 17.8 18.4 18.2 13.2Z"/></svg>';
}

// The warning triangle: two systems of a room work against each other (04d-two-systems.js). It is solid, with the
// weight of the flame and the snowflake, and its mark is dark. `label` is for a screen reader; leave it out when the
// words stand beside the triangle.
function lampWarnMark(size, label) {
  const c = 'rgb(' + LAMP_MEANINGS.conflict.mark + ')';
  return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" ' + (label ? 'role="img" aria-label="' + lampEsc(label) + '"' : 'aria-hidden="true"') +
    ' style="flex:none;display:block;overflow:visible" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M12 3.6 21 19.4H3Z" fill="' + c + '" stroke="' + c + '" stroke-width="3"/>' +
    '<path d="M12 8.6v5.2M12 17.3v.1" fill="none" stroke="rgb(28,22,12)" stroke-width="2.4"/></svg>';
}

// A line that a mark leads, as HTML for an element with `display:flex;align-items:flex-start;
// line-height:1.25`. `states` is the list of marks: one, or two for a room that heats and cools at once.
// `parts` is [{ text, css, whole }].
//
// The line may run to a second line, because a translated word can be longer. Text is never cut. The
// mark stays on the first line, and the second line starts under the text. A part with `whole` never
// breaks: a temperature. The other parts drop whole when they fit on the next line. `labels`, when
// given, holds the word of each mark for a screen reader. `rgb` is the drop's colour (lampHeatMark). `gap` is the space
// after the marks, in px. Default 5; the Climate row uses 4.
function lampHeatLine(states, size, parts, labels, rgb, gap) {
  const marks = states.map(function (s, i) { return lampHeatMark(s, size, labels && labels[i], rgb); }).join('');
  return (marks ? '<span style="flex:none;display:flex;align-items:center;gap:3px;height:1.25em;margin-right:' + (gap || 5) + 'px">' + marks + '</span>' : '') +
    '<span style="min-width:0">' + parts.map(function (p) {
      return '<span style="' + (p.whole ? 'white-space:nowrap' : 'display:inline-block') + ';' + p.css + '">' + lampEsc(p.text) + '</span>';
    }).join(' ') + '</span>';
}
