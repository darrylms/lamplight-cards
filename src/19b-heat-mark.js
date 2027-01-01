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
// A CLOSED VENT (option 1 Shut Louvres of design-docs/vent_icon, 1 January 2027): three slats in one plate with no gap. Each is
// light at its upper edge, and in shade where the slat above lies over it. It is at rest, so it gives less light than the fan.
// Its light is stronger at the top of each slat, so the middle of the drawing looks high: it stands 0.25px lower on the line.
//
// THE SEAT (option A "Middle on middle", 27 December 2026; design-docs/climate_mark_alignment)
// The middle of the drawing is on the middle of the capitals and digits beside it. That is one rule for all the
// marks, so two marks on one line agree with each other too.
//
// The seat is a box with no height, and it stands on the baseline of the text. The browser paints a baseline on a
// whole pixel. A mark in the centre of the line's box does not move with it, and the gap then changes by 1px with
// the position of the card. A mark whose lower edge is on the baseline moves with the text. The transform then lowers it
// by a constant: the space under the drawing's middle, less half the height of a capital.
//
// Where the mark has a box of its own, give that box the font size and the line height of the words, and no
// display:flex. Its line then has the baseline of the words. Do not centre a seat in its line.

// How bright the mark is, 0 to 1, in all three places. The household will judge it on the phone.
const LAMP_HEAT_MARK_LIGHT = 1;
// The middle of each drawing, from the top of its box, as a part of the box's height. It is measured from the ink.
const LAMP_MARK_MIDDLE = { heating: 0.503, cooling: 0.5, drying: 0.506, fan: 0.47, closed: 0.484, warning: 0.479, humidity: 0.485, 'mdi:water': 0.484 };
const LAMP_AIR_MARK_SILVER = [176, 188, 204];
let lampHeatMarkCount = 0;

// The style of a drawing in its seat. `height` is in px, `middle` is from LAMP_MARK_MIDDLE. The first transform is for a
// browser that does not know the unit cap: 0.356em is half a capital of Roboto.
function lampMarkStyle(height, middle) {
  const low = ((1 - middle) * height).toFixed(2) + 'px';
  return 'display:block;position:absolute;left:0;bottom:0;transform:translateY(calc(' + low + ' - .356em));transform:translateY(calc(' + low + ' - .5cap))';
}

// The seat as HTML. `art` is a drawing with lampMarkStyle, `width` is in px.
function lampMarkSeat(art, width) {
  return '<span style="display:inline-block;position:relative;flex:none;align-self:baseline;width:' + width + 'px;height:0">' + art + '</span>';
}

// A stock icon in a seat, for the places where a mark is an ha-icon. `css` is its colour.
function lampMarkIcon(icon, size, css) {
  return lampMarkSeat('<ha-icon icon="' + lampEsc(icon) + '" aria-hidden="true" style="--mdc-icon-size:' + size + 'px;width:' + size + 'px;height:' + size + 'px;line-height:0;' +
    (css ? css + ';' : '') + lampMarkStyle(size, LAMP_MARK_MIDDLE[icon] || 0.5) + ';display:flex"></ha-icon>', size);
}

// The mark as HTML, in its seat. `state` is 'heating', 'cooling', 'drying', 'fan' or 'closed' (a vent); anything else gives ''.
// `size` is in px. `rgb` is [r, g, b], the colour of the drop: the room's humidity colour, silver when it is not given.
// `label` is for a screen reader, where no word beside the mark says the state.
function lampHeatMark(state, size, label, rgb) {
  if (['heating', 'cooling', 'drying', 'fan', 'closed'].indexOf(state) < 0) return '';
  return lampMarkSeat(lampHeatArt(state, size, label, rgb), size);
}

function lampMarkStop(at, rgb, a) {
  return '<stop offset="' + at + '" stop-color="rgb(' + rgb + ')"' + (a === undefined ? '' : ' stop-opacity="' + a + '"') + '/>';
}

// The two drawings in a box of 32 x 32: { defs, art }. `id` is for their gradients. `width` is the snowflake's line.
function lampFlakeArt(id, width) {
  const stop = lampMarkStop;
  let arms = '';
  for (let k = 0; k < 6; k++) {
    arms += '<path transform="rotate(' + (k * 60) + ' 16 16)" d="M16 16V2.6M16 8.6L11.9 5M16 8.6L20.1 5"/>';
  }
  return { defs: '<radialGradient id="' + id + '" gradientUnits="userSpaceOnUse" cx="16" cy="16" r="14.5">' +
      stop(0, '176,214,255') + stop(0.55, '104,170,255') + stop(1, '78,152,255') + '</radialGradient>',
    art: '<g fill="none" stroke="url(#' + id + ')" stroke-width="' + width + '" stroke-linecap="round" stroke-linejoin="round">' + arms + '</g>' };
}

function lampFlameArt(id) {
  const stop = lampMarkStop;
  return { defs: '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
      stop(0, '232,88,72') + stop(0.55, '240,122,78') + stop(1, '246,176,104') + '</linearGradient>' +
    '<linearGradient id="' + id + 'h" x1="0" y1="0" x2="0" y2="1">' +
      stop(0, '250,190,110', 0.2) + stop(1, '255,236,190') + '</linearGradient>',
    art: '<path fill="url(#' + id + ')" d="M17.6 1.6C18.6 7.2 14.6 9.9 11 13.7 8.2 16.6 6.2 19.4 6.2 22.6 6.2 27.4 10.6 30.6 16 30.6' +
      ' 21.6 30.6 25.8 27.2 25.8 21.9 25.8 18.6 24.2 16.2 22.8 13.7 20.8 10.2 21.4 5.6 17.6 1.6Z"/>' +
    '<path fill="url(#' + id + 'h)" d="M18.2 13.2C18.6 17 15.6 18.4 13.6 20.8 12.4 22.2 11.6 23.6 11.6 25.2 11.6 28.2 13.6 30' +
      ' 16.2 30 19 30 21 28.2 21 25.2 21 21 17.8 18.4 18.2 13.2Z"/>' };
}

// THE PAIR (option 1b of design-docs/rooms_both_mark, 27 December 2026): the flame at the top left and the snowflake
// at the bottom right, in one mark, for a room that is heated and cooled at once. The Rooms card uses it at 20px,
// because its row has one place; the Climate row has space for two marks. The snowflake's line is thicker, so that it
// stays 1.2px at this size. The two drawings do not touch.
function lampPairMark(size, label) {
  const id = 'lamp-heat-' + (++lampHeatMarkCount), hot = lampFlameArt(id), cold = lampFlakeArt(id + 'c', 3.2);
  return lampMarkSeat('<svg viewBox="0 0 32 32" width="' + size + '" height="' + size + '" ' + (label ? 'role="img" aria-label="' + lampEsc(label) + '" ' : 'aria-hidden="true" ') +
    'style="overflow:visible;opacity:' + LAMP_HEAT_MARK_LIGHT + ';' + lampMarkStyle(size, 0.5) + '"><defs>' + hot.defs + cold.defs + '</defs>' +
    '<g transform="translate(-3.09 -0.46) scale(0.66)">' + hot.art + '</g><g transform="translate(13.57 13.57) scale(0.58)">' + cold.art + '</g></svg>', size);
}

function lampHeatArt(state, size, label, rgb) {
  // A gradient needs an id of its own: some rows of the Rooms card show a mark at the same time.
  const id = 'lamp-heat-' + (++lampHeatMarkCount);
  const open = '<svg viewBox="0 0 32 32" width="' + size + '" height="' + size + '" ' + (label ? 'role="img" aria-label="' + lampEsc(label) + '" ' : 'aria-hidden="true" ') +
    'style="overflow:visible;opacity:' + LAMP_HEAT_MARK_LIGHT + ';' + lampMarkStyle(size, LAMP_MARK_MIDDLE[state]) + '"><defs>';
  const stop = lampMarkStop;
  if (state === 'cooling') { const a = lampFlakeArt(id, 2.7); return open + a.defs + '</defs>' + a.art + '</svg>'; }
  if (state === 'closed') {
    const slat = 20 / 3, y = [0, 1, 2].map(function (k) { return (6 + k * slat).toFixed(2); });
    return open + y.map(function (v, k) {
      return '<linearGradient id="' + id + k + '" gradientUnits="userSpaceOnUse" x1="0" y1="' + v + '" x2="0" y2="' + (+v + slat).toFixed(2) + '">' +
        stop(0, '214,221,231', 0.88) + stop(1, '120,131,148', 0.36) + '</linearGradient>';
    }).join('') + '<clipPath id="' + id + 'c"><rect x="2.6" y="6" width="26.8" height="20" rx="3.8"/></clipPath></defs><g clip-path="url(#' + id + 'c)">' +
      y.map(function (v, k) { return '<rect x="2.6" y="' + v + '" width="26.8" height="' + slat.toFixed(2) + '" fill="url(#' + id + k + ')"/>'; }).join('') + '</g></svg>';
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
  const a = lampFlameArt(id);
  return open + a.defs + '</defs>' + a.art + '</svg>';
}

// The warning triangle: two systems of a room work against each other (04d-two-systems.js). It is solid, with the
// weight of the flame and the snowflake, and its mark is dark. Its amber is lighter at the top and deeper at the foot,
// as the drop is (option A of design-docs/warning_mark_shading, 28 December 2026). The palette's amber is in the middle.
// `label` is for a screen reader; leave it out when the words stand beside the triangle.
function lampWarnMark(size, label) {
  const id = 'lamp-heat-' + (++lampHeatMarkCount), stop = lampMarkStop;
  // The gradient runs over the ink. The outline has the same gradient, so it does not show as a line.
  return lampMarkSeat('<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" ' + (label ? 'role="img" aria-label="' + lampEsc(label) + '"' : 'aria-hidden="true"') +
    ' style="overflow:visible;' + lampMarkStyle(size, LAMP_MARK_MIDDLE.warning) + '" stroke-linecap="round" stroke-linejoin="round">' +
    '<defs><linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="0" y1="2.1" x2="0" y2="20.9">' +
      stop(0, '252,214,136') + stop(0.55, LAMP_MEANINGS.conflict.mark) + stop(1, '218,146,48') + '</linearGradient></defs>' +
    '<path d="M12 3.6 21 19.4H3Z" fill="url(#' + id + ')" stroke="url(#' + id + ')" stroke-width="3"/>' +
    '<path d="M12 8.6v5.2M12 17.3v.1" fill="none" stroke="rgb(28,22,12)" stroke-width="2.4"/></svg>', size);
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
  const marks = states.map(function (s, i) { return lampHeatMark(s, size, labels && labels[i], rgb); }).filter(Boolean).join('<span style="display:inline-block;width:3px"></span>');
  return (marks ? '<span style="flex:none;white-space:nowrap;margin-right:' + (gap || 5) + 'px">' + marks + '</span>' : '') +
    '<span style="min-width:0">' + parts.map(function (p) {
      return '<span style="' + (p.whole ? 'white-space:nowrap' : 'display:inline-block') + ';' + p.css + '">' + lampEsc(p.text) + '</span>';
    }).join(' ') + '</span>';
}
