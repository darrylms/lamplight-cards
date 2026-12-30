// THE SETTINGS SURFACE, THE SIGN, THE TRACK AND THE POWER SWITCH
// Phase 14 step C, design-docs/aircon_sheet_options.html (22 December 2026), changed on 29 December 2026
// (design-docs/climate_declutter_options.html, "Say It Once"). The climate sheets use them. They hold no entity and send
// nothing, and they do not know what opened them: 19d-air-controls.js, or a card, does that.
//
//   the sign     lampSign. A gear and a chevron open settings; a chevron alone opens something to read. It is the
//                same in every place: after a name, and in the pill under a dial (lampPillHtml)
//   the surface  settings open on it: N2 One Box with K15. It is lighter to the right, with a soft light from the top right
//                corner. The surface says that something can be changed there, so a list of readings does not have it.
//                Closed, nothing of it shows. A device's row is the head of its own surface (lampRowBoxMake). The settings
//                of a whole house open under a button that is somewhere else (lampPanelMake)
//                All are closed when their sheet opens: people change a temperature more often than a mode (the
//                household, 23 December 2026)
//   the track    T4: one ground behind a group, and the words on it. G12 Bloom with P3 pearl silver: the
//                selected word has a light that rises from its foot. The track clips the light. It fades in 200 ms
//   the switch   O16: a power ring on a track. On, the ring is lit and at the right; off, it is plain and at
//                the left. So the place says on or off, and not only the light
//
// Until 29 December 2026 the settings were in a box of 52px with a name, which was always in view. It was the heaviest
// thing on the sheet, and the least used.
//
// ON A PANEL (30 December 2026, "Two Lights, One Corner" option 6, design-docs/controls_on_the_wash_options.html). A panel has a light
// in its corner already. There (`flat`) the open settings are one even surface, in the panel's colour with white, 5px in from the
// panel. Its corners are 15px, so they follow the panel's 20px. It has a quiet rim, and no light and no canvas of its own.
//
// THE SHADING IS A CANVAS
// Plain CSS showed vertical stripes in the fade, because each step of it is less than one level of colour. The
// canvas is worked out in fractions, with noise of less than one level. It is see-through, so it lies on any
// ground. It is placed from the top right in px: a box that grows shows more of the same picture.

const LAMP_BOX_WASH = { h: 640, a0: 0.037, a1: 0.064,
  // [px from the right, px from the top, x radius, y radius, strength]
  lights: [[0, 0, 240, 120, 0.024], [0, 10, 420, 280, 0.018]], ink: [238, 237, 240] };
// The space below the last item of the two climate sheets. With 8px, the last row was
// almost on the edge of the screen when the sheet was scrolled to its end (25 December 2026).
const LAMP_CLIMATE_FOOT = '32px';
const LAMP_BOX_MS = 280;
const LAMP_TRACK_FLOW = { gap: 0, min: 44 };

let lampBoxWashLast = null;   // { key, canvas }: the boxes of one sheet have one width

function lampBoxWash(w) {
  const D = Math.min(2, window.devicePixelRatio || 1), key = w + '|' + D;
  if (lampBoxWashLast && lampBoxWashLast.key === key) return lampBoxWashLast.canvas;
  const S = LAMP_BOX_WASH, W = Math.ceil(w * D), H = S.h * D, c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d'), im = x.createImageData(W, H), d = new Uint32Array(im.data.buffer);
  // One write for each pixel: alpha, blue, green, red (each device that runs Home Assistant is little-endian).
  const ink = (S.ink[2] << 16) | (S.ink[1] << 8) | S.ink[0];
  const sm = function (t) { return t * t * (3 - 2 * t); };
  const base = [];
  for (let i = 0; i < W; i++) base.push(S.a0 + (S.a1 - S.a0) * sm(i / W));
  // One level of colour on the sheet's ground is about 1/218 of white. The noise comes from a table.
  const noise = 0.75 / 218, N = new Float32Array(8191);
  for (let i = 0; i < N.length; i++) N[i] = (Math.random() - Math.random()) * noise;
  let n = 0;
  // Under the lights each row is alike, so 64px of them are worked out and then copied.
  const tile = 64 * D, lit = Math.ceil(Math.max.apply(null, S.lights.map(function (l) { return l[1] + l[3]; })) * D);
  for (let y = 0, o = 0; y < H; y++) {
    if (y >= lit + tile) { d.copyWithin(y * W, (y - tile) * W, (y - tile + 1) * W); continue; }
    const near = S.lights.map(function (l) { return Math.pow((y / D - l[1]) / l[3], 2); });
    for (let i = 0; i < W; i++, o++) {
      let a = base[i];
      for (let k = 0; k < near.length; k++) {
        if (near[k] >= 1) continue;
        const l = S.lights[k], q = Math.pow(((W - i) / D - l[0]) / l[2], 2) + near[k];
        if (q < 1) a += l[4] * sm(1 - Math.sqrt(q));
      }
      d[o] = (((a + N[n]) * 255 + 0.5) << 24) | ink;
      if (++n === N.length) n = Math.floor(Math.random() * 997);
    }
  }
  x.putImageData(im, 0, 0);
  lampBoxWashLast = { key: key, canvas: c };
  return c;
}

// The light of a selected word, as CSS. The pearl silver is chroma .0148 at hue 320; the body of the piece has
// half of that at hue 300.
const LAMP_TRACK_LIGHT = (function () {
  const C = 0.0148, body = function (l, a) { return 'oklch(' + l + ' ' + (C / 2).toFixed(4) + ' 300 / ' + a + ')'; };
  const rise = function (size, at, l, k, a) {
    return 'radial-gradient(' + size + ' at ' + at + ',' + [[1, 0], [0.72, 25], [0.38, 50], [0.13, 75], [0, 100]].map(function (s) {
      return 'oklch(' + l + ' ' + (C * k).toFixed(4) + ' 320 / ' + (a * s[0]).toFixed(4) + ') ' + s[1] + '%';
    }).join(',') + ')';
  };
  return {
    fill: [rise('38% 22%', '50% 104%', 0.95, 0.9, 0.5), rise('52% 52%', '50% 104%', 0.89, 1, 0.27), rise('80% 105%', '50% 104%', 0.85, 1, 0.17),
      'linear-gradient(180deg,' + body(0.86, 0.125) + ',' + body(0.86, 0.09) + ')'].join(','),
    edge: rise('52% 60%', '50% 100%', 0.95, 1, 0.3) + ',radial-gradient(170% 85% at 88% 0,' + body(0.95, 0.24) + ',' + body(0.95, 0.12) + ' 52%,' + body(0.95, 0.041) + ')',
    glow: '0 5px 7px -5px oklch(.82 ' + (C * 1.2).toFixed(4) + ' 320 / .55)'
  };
})();

// A ring 1px wide: the content box is cut out of the whole box (17-edge.js).
const LAMP_BOX_RING = 'content:"";position:absolute;left:0;top:0;right:0;bottom:0;box-sizing:border-box;padding:1px;pointer-events:none;' +
  '-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;' +
  'mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;';
// The gear and the chevron (lampSign), for a card that draws one with no settings of its own.
function lampSignCss() {
  return '.sb-cv{display:block;flex:none;color:rgba(255,255,255,.66);transition:transform ' + LAMP_BOX_MS + 'ms}[aria-expanded=true]>.sb-cv,[aria-expanded=true] .sb-sg .sb-cv{transform:rotate(180deg)}' +
    // The sign takes no height of its own. The chevron's drawing starts 2.6px in from its box, so it is 3px from the gear.
    '.sb-sg{display:inline-flex;align-items:center;gap:.4px;flex:none;line-height:0}' +
    '.sb-sg>svg{display:block;flex:none}';
}

function lampBoxCss() {
  const L = LAMP_TRACK_LIGHT, slide = 'grid-template-rows ' + LAMP_BOX_MS + 'ms cubic-bezier(.3,0,.2,1),visibility ' + LAMP_BOX_MS + 'ms';
  return '.sb{position:relative;isolation:isolate;border-radius:16px;overflow:hidden}' +
    '.sb::after{' + LAMP_BOX_RING + 'border-radius:16px;background:radial-gradient(340px 190px at 100% 8px,rgba(255,255,255,.17),rgba(255,255,255,.11) 60%,rgba(255,255,255,.05))}' +
    lampSignCss() +
    // The pill: 52 x 32px, with a tap area 44px high. Its right edge is under the right edge of the rows' plus rings.
    '.sb-pill{position:relative;isolation:isolate;flex:none;width:64px;height:44px;margin:0;padding:0;border:0;background:none;display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.sb-pill::before{content:"";position:absolute;left:6px;top:6px;width:52px;height:32px;box-sizing:border-box;border-radius:16px;border:1px solid rgba(255,255,255,.22);pointer-events:none}' +
    // Open, the pill has the shading of the surface it opened, so the two are one thing (option A, 29 December 2026).
    '.sb-pill::after{content:"";position:absolute;left:6px;top:6px;width:52px;height:32px;border-radius:16px;z-index:-1;pointer-events:none;opacity:0;transition:opacity ' + LAMP_BOX_MS + 'ms;' +
      'background:radial-gradient(60px 40px at 100% 0,rgba(238,237,240,.05),rgba(238,237,240,0)),linear-gradient(90deg,rgba(238,237,240,.055),rgba(238,237,240,.095))}' +
    // Its border is then the lit edge of an icon tile that is on (17-edge.js): brighter at the top right. Closed, there is no plate
    // to light, so the border is the flat ring of the minus and the plus beside it.
    '.sb-pill i{position:absolute;left:6px;top:6px;width:52px;height:32px;opacity:0;transition:opacity ' + LAMP_BOX_MS + 'ms}' +
    '.sb-pill i::before{' + LAMP_BOX_RING + 'border-radius:16px;background:linear-gradient(' + LAMP_EDGE.angle + 'deg,rgba(255,255,255,' + LAMP_EDGE.lit[0] + '),rgba(255,255,255,' + LAMP_EDGE.lit[1] + ') 58%,rgba(255,255,255,' + LAMP_EDGE.tail + '))}' +
    '.sb-pill::before{transition:border-color ' + LAMP_BOX_MS + 'ms}.sb-pill[aria-expanded=true]::before{border-color:transparent}' +
    '.sb-pill[aria-expanded=true]::after,.sb-pill[aria-expanded=true] i{opacity:1}' +
    '.sb-pill:active::before{background:rgba(255,255,255,.12)}' +
    '.sb-pill:focus-visible{outline:2px solid rgba(255,255,255,.4);outline-offset:-2px;border-radius:22px}' +
    // What slides: a grid row from 0 to the height of its content.
    '.sb-s{display:grid;grid-template-rows:0fr;visibility:hidden;transition:' + slide + '}' +
    '.sb-s>div{overflow:hidden;min-height:0}' +
    '[data-open]>.sb-s{grid-template-rows:1fr;visibility:visible}' +
    '.sb-b{padding:0 14px 2px}' +
    '.sb-first{padding:2px 0 10px}' +
    '.sb-r{border-top:1px solid rgba(255,255,255,.07)}' +
    '.sb-first:empty+.sb-r{border-top:0}' +
    '.sb-l{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:52px;box-sizing:border-box;padding:0;margin:0;border:0;background:none;text-align:left;' +
      'font:400 var(--lamplight-t-body)/1.25 var(--primary-font-family, Roboto, Noto, sans-serif);color:var(--lamplight-ink-mid);-webkit-tap-highlight-color:transparent}' +
    'button.sb-l{cursor:pointer;padding-right:2px}' +
    'button.sb-l:focus-visible{outline:2px solid rgba(255,255,255,.4);outline-offset:-2px;border-radius:8px}' +
    '.sb-l .v{margin-left:auto;color:var(--lamplight-ink-strong);text-align:right}' +
    '.sb-l .sb-cv{margin-left:-3px}' +
    '.sb-o{padding:0 0 12px}' +
    '.sb-vent{padding:4px 0}.sb-vent>.sb-t{flex:none;width:176px;max-width:66%;margin-left:auto}.sb-row .sb-vent,.sb-row .sb-n{padding-left:2px}' +
    '.sb-n{padding:2px 0 10px;font-size:var(--lamplight-t-caption);line-height:1.4;color:var(--lamplight-ink-mid)}' +
    '.sb-l .cd-step{margin-right:-8px}.sb-fw{flex:1;min-width:0}' +
    // A fan speed in a stepper is a word, so it is smaller than a temperature, and it may wrap.
    '.sb-w{min-width:66px;max-width:104px;text-align:center;font-size:var(--lamplight-t-body);font-weight:400;letter-spacing:0;line-height:1.2;color:var(--lamplight-ink-strong);overflow-wrap:break-word}' +
    '.sb-w.big{font-size:var(--lamplight-t-name)}' +
    // In a row, the two rings stand under the rings of the row's own stepper (30 December 2026: the plus was 10px and the minus 12px
    // to the side).
    '.sb-row .cd-step{gap:4px;margin-right:calc(var(--lamp-row-end,2px) - var(--lamp-row-start,2px) + 2px)}.sb-row .sb-w{min-width:56px;margin:0 -4px}' +
    // The surface under a button that is somewhere else: closed, it takes no space.
    '.sb-panel{margin:0 -4px;transition:margin ' + LAMP_BOX_MS + 'ms}.sb-panel[data-open]{margin:10px -4px 6px}.sb-panel .sb-b{padding-top:10px}' +
    '.sb-panel>.sb-cl,.sb-panel::after{opacity:0;transition:opacity ' + LAMP_BOX_MS + 'ms}.sb-panel[data-open]>.sb-cl,.sb-panel[data-open]::after{opacity:1}' +
    // A row that is the head of its own box (U1): closed, it is only the row. The shading fades in as it opens. It goes
    // --lamp-row-out past the row, and what is in it starts with the row's name (19g-climate-rows.js).
    '.sb-row{margin:0 calc(var(--lamp-row-out,10px) * -1);padding:0 var(--lamp-row-out,10px);overflow:visible;transition:margin ' + LAMP_BOX_MS + 'ms}' +
    '.sb-row[data-open]{margin:2px calc(var(--lamp-row-out,10px) * -1) 6px;overflow:hidden}' +
    '.sb>.sb-cl{position:absolute;left:0;top:0;right:0;bottom:0;border-radius:16px;overflow:hidden;z-index:-1;pointer-events:none}' +
    '.sb-cl>canvas{position:absolute;right:0;top:0;height:' + LAMP_BOX_WASH.h + 'px}' +
    '.sb-row>.sb-cl,.sb-row::after{opacity:0;transition:opacity ' + LAMP_BOX_MS + 'ms}' +
    '.sb-row[data-open]>.sb-cl,.sb-row[data-open]::after{opacity:1}' +
    '.sb-row>.sb-s{margin:0 calc(var(--lamp-row-out,10px) * -1)}.sb-row .sb-b{padding:0 calc(var(--lamp-row-out,10px) + var(--lamp-row-start,2px) - 2px) 2px}' +   // the rings reach past the text
    // A row that opens a list of readings (11A): the list is straight on the panel, under the surface with the settings
    // (option N, 29 December 2026). With no settings there is no surface and no rim. The list's divider is then 6px higher
    // than the row's end, so that the row's foot light is on it: one line, and not two.
    '.sb-row.sb-info[data-open]{margin:0 calc(var(--lamp-row-out,10px) * -1);overflow:visible}.sb-info>.sb-cl,.sb-info::after{display:none}' +
    '.sb-two>.sb-s{transition:' + slide + ',margin ' + LAMP_BOX_MS + 'ms}.sb-two[data-open]>.sb-info+.sb-s{margin-top:-6px}' +
    // On a panel.
    '[data-flat] .sb-row::after{display:none}' +
    // It opens in one step, and 19k-slide.js moves it. What closes is `data-held` until the slide ends: it keeps its place in the layout.
    '[data-flat] .sb-s,[data-flat] .sb-row,[data-flat] .sb-panel{transition:none}' +
    '[data-held]>.sb-s{grid-template-rows:1fr;visibility:visible}.td-rows .sb[data-held]>.td-zr{margin-bottom:4px}' +   // an open row is 4px higher
    '[data-flat] .sb-row[data-held]{margin:2px calc(var(--lamp-row-out,10px) * -1) 8px;overflow:hidden}[data-flat] .sb-row.sb-info[data-held]{margin:0 calc(var(--lamp-row-out,10px) * -1);overflow:visible}' +
    '[data-flat] .sb-row[data-held]:not(.sb-info){clip-path:inset(0 5px round 15px)}.sb-two[data-held]>.sb-info+.sb-s{margin-top:-6px}' +
    '[data-flat] .sb-row>.sb-cl{left:5px;right:5px;border-radius:15px;background:rgba(var(--lamp-panel-tint,255,255,255),.065);box-shadow:inset 0 0 0 1px rgba(255,255,255,.075)}' +
    '[data-flat] .sb-row[data-open]:not(.sb-info){margin-bottom:8px;clip-path:inset(0 5px round 15px)}' +   // the foot light stays on the surface
    '[data-flat] .sb-row[data-open]:not(.sb-info)>.td-zr>[data-step-hair]{visibility:hidden}' +   // the rim is the line there
    '[data-flat] .sb-row .sb-b{padding:0 calc(var(--lamp-row-end,2px) + 6px) 2px var(--lamp-row-start,2px)}[data-flat] .sb-row:not(.sb-info) .sb-b{padding-bottom:4px}[data-flat] .sb-b .td-lbl,[data-flat] .sb-row .sb-vent,[data-flat] .sb-row .sb-n{padding-left:0}' +
    '[data-flat] .sb-row .cd-step{margin-right:-6px}' +
    // The surface of lampPanelMake there: 5px in from the panel at the sides, and what is on it starts with the text of the panel.
    // --lamp-surface-foot is the space under it: with nothing below, the card pulls its own foot in, so that this is 5px too.
    '[data-flat] .sb-panel{margin:0 5px;border-radius:15px}[data-flat] .sb-panel::after{display:none}[data-flat] .sb-panel:is([data-open],[data-held]){margin:8px 5px var(--lamp-surface-foot,0px)}' +
    '[data-flat] .sb-panel>.sb-cl{border-radius:15px;background:rgba(var(--lamp-panel-tint,255,255,255),.065);box-shadow:inset 0 0 0 1px rgba(255,255,255,.075)}' +
    '[data-flat] .sb-panel .sb-b{--lamp-row-start:0px;--lamp-row-end:0px;padding:10px 11px 2px}[data-flat] .sb-b .td-tank{margin-right:-6px}' +
    '[data-flat] .sb-info+.sb-s .td-ls{border-top:0;padding-top:7px;background:linear-gradient(rgba(255,255,255,.09),rgba(255,255,255,.09)) var(--lamp-row-start,2px) 0/calc(100% - var(--lamp-row-start,2px) - var(--lamp-row-end,2px) - 6px) 1px no-repeat}' +   // the list's divider is as long as the others
    // The track. A button is 44px tall to touch (Law 09.1) and draws 40px: its border is clear, at the top and the foot.
    '.sb-t{position:relative;box-sizing:border-box;border-radius:14px;padding:1px 3px;overflow:hidden;background:rgba(255,255,255,.04);box-shadow:inset 0 0 0 1px rgba(255,255,255,.045)}' +
    lampModeCss('.sb-m', '255,255,255', LAMP_MODE.white) +
    lampModeFlowCss('.sb-t', '.sb-m') +
    '.sb-t,.sb-t .md-row{gap:0}' +
    '.sb-t .sb-m{isolation:isolate;height:44px;border:solid transparent;border-width:2px 0;border-radius:11px/13px;padding:1px 8px;background:none padding-box;transition:color .2s}' +
    '.sb-t .sb-m::before{content:"";position:absolute;left:0;top:0;right:0;bottom:0;border-radius:11px;z-index:-1;opacity:0;transition:opacity .2s;background:' + L.fill + ';box-shadow:' + L.glow + '}' +
    '.sb-t .sb-m::after{border-radius:11px;opacity:0;transition:opacity .2s;background:' + L.edge + '}' +
    '.sb-t .sb-m[aria-pressed=true]::before,.sb-t .sb-m[aria-pressed=true]::after{opacity:1}' +
    '.sb-t .sb-m[data-down]{background:rgba(255,255,255,.05) padding-box}' +
    '.sb-t .sb-m[aria-pressed=true][data-down]{background:none}.sb-t .sb-m[aria-pressed=true][data-down]::before{opacity:.7}' +
    '.sb-t .sb-m:focus-visible{outline-offset:-3px}' +
    // The power switch: 58 x 32px, with a tap area 44px high.
    '.sb-p{position:relative;flex:none;width:58px;height:44px;margin:-6px 6px -6px 0;padding:0;border:0;background:none;cursor:pointer;color:rgba(255,255,255,.62);transition:color .2s;-webkit-tap-highlight-color:transparent}' +
    '.sb-p[aria-checked=true]{color:rgba(255,255,255,.97)}' +
    '.sb-p i{position:absolute;left:0;top:6px;width:58px;height:32px;border-radius:16px;background:rgba(255,255,255,.035);box-shadow:inset 0 0 0 1px rgba(255,255,255,.10)}' +
    '.sb-p i::before{content:"";position:absolute;left:0;top:0;right:0;bottom:0;border-radius:16px;opacity:0;transition:opacity .2s;' +
      'background:linear-gradient(90deg,rgba(255,255,255,.07),rgba(238,232,240,.17));box-shadow:inset 0 0 0 1px rgba(255,255,255,.05)}' +
    '.sb-p u{position:absolute;left:0;top:6px;width:32px;height:32px;border-radius:50%;isolation:isolate;display:flex;align-items:center;justify-content:center;text-decoration:none;' +
      'transition:transform .2s;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1px rgba(255,255,255,.22)}' +
    '.sb-p u::before{content:"";position:absolute;left:0;top:0;right:0;bottom:0;border-radius:50%;z-index:-1;opacity:0;transition:opacity .2s;' +
      'background:radial-gradient(36px 36px at 82% 6%,rgb(132,129,136),rgb(92,90,96) 62%,rgb(78,76,82))}' +
    '.sb-p u::after{' + LAMP_BOX_RING + 'border-radius:50%;opacity:0;transition:opacity .2s;' +
      'background:radial-gradient(38px 38px at 84% 8%,rgba(255,255,255,.75),rgba(255,255,255,.34) 55%,rgba(255,255,255,.18))}' +
    '.sb-p[aria-checked=true] u{transform:translateX(26px)}' +
    '.sb-p[aria-checked=true] i::before,.sb-p[aria-checked=true] u::before,.sb-p[aria-checked=true] u::after{opacity:1}' +
    '.sb-p:active u{filter:brightness(1.15)}' +
    '.sb-p:focus-visible{outline:2px solid rgba(255,255,255,.4);outline-offset:-3px;border-radius:22px}' +
    '@media (prefers-reduced-motion:reduce){.sb-row,.sb-panel,.sb-two>.sb-s,.sb-pill::before,.sb-pill::after,.sb-pill i,.sb>.sb-cl,.sb::after,.sb-s,.sb-cv,.sb-p u,.sb-p u::before,.sb-p u::after,.sb-t .sb-m::before,.sb-t .sb-m::after{transition:none}}';
}

// A note in a sheet: a head and a line, with a bar in the colour `--k`.
function lampLookCss() {
  return '.cd-look{position:relative;border-radius:14px;background:rgba(255,255,255,.04);padding:13px 15px 14px 18px;margin:0 2px 8px}' +
  '.cd-look::before{content:"";position:absolute;left:0;top:14px;bottom:14px;width:3px;border-radius:0 2px 2px 0;background:var(--k)}' +
  '.cd-look b{display:block;font-size:var(--lamplight-t-name);font-weight:500;color:var(--lamplight-ink-strong);margin-bottom:3px}' +
  '.cd-look span{display:block;font-size:var(--lamplight-t-body);line-height:1.45;color:var(--lamplight-ink-mid)}';
}

// The note itself, from { head, text, rgb }. A note about what happens now has a `margin`: it stands under the thing it is about,
// and a screen reader says it when it comes. Without one, it is in a list with a heading.
function lampLookHtml(n, margin) {
  return '<div class="cd-look"' + (margin ? ' role="status"' : '') + ' style="--k:rgb(' + n.rgb + ')' + (margin ? ';margin:' + margin : '') + '"><b>' + lampEsc(n.head) + '</b><span>' + lampEsc(n.text) + '</span></div>';
}

// The stepper of a sheet: two rings, 44px to touch.
function lampBoxStepCss() {
  return '.cd-step{display:flex;align-items:center;gap:6px;flex:none;user-select:none;-webkit-user-select:none}' +
  '.cd-btn{width:44px;height:44px;border-radius:50%;' +
    'color:var(--lamplight-ink-strong);font:300 24px/1 var(--primary-font-family, Roboto, sans-serif);display:flex;align-items:center;' +
    'justify-content:center;cursor:pointer;padding:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent}' +
  lampStepRingCss('.cd-btn') +
  '.cd-btn[disabled]{opacity:.35;cursor:default}';
}

// ---- the sign ------------------------------------------------------------------------

// The gear: 9F, the household's graphite gear with deeper teeth, so that they are still teeth at 14px (29 December 2026). It
// has a soft light, as an object has (Law 02.2). It is not a state, so it is darker than a mark that reports one.
const LAMP_GEAR = 'M9.10,5.14L10.00,2.00L14.00,2.00L14.90,5.14L15.73,5.55L16.49,6.06L19.66,5.27L21.66,8.73L19.39,11.08L19.45,12.00L19.39,12.92L21.66,15.27L19.66,18.73L16.49,17.94L15.73,18.45L14.90,18.86L14.00,22.00L10.00,22.00L9.10,18.86L8.28,18.45L7.51,17.94L4.34,18.73L2.34,15.27L4.61,12.92L4.55,12.00L4.61,11.08L2.34,8.73L4.34,5.27L7.51,6.06L8.27,5.55ZM8.6,12a3.4,3.4 0 1,0 6.8,0a3.4,3.4 0 1,0 -6.8,0Z';
let lampGearCount = 0;

function lampGear(size) {
  const id = 'lamp-gear-' + (++lampGearCount);
  return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="rgb(172,175,181)"/><stop offset="1" stop-color="rgb(122,127,133)"/></linearGradient></defs>' +
    '<path fill="url(#' + id + ')" fill-rule="evenodd" stroke="url(#' + id + ')" stroke-width=".6" stroke-linejoin="round" d="' + LAMP_GEAR + '"/></svg>';
}

// The chevron is the same in every place.
function lampBoxChevron() {
  return '<svg class="sb-cv" viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 6 8 10.5 12.5 6"/></svg>';
}

// What a tap opens: `settings` true for something to change (a gear and a chevron), false for something to read (a chevron).
// The element round it says with aria-expanded if it is open. `size` is the gear's, in px.
function lampSign(settings, size) {
  return '<span class="sb-sg">' + (settings ? lampGear(size || 14) : '') + lampBoxChevron() + '</span>';
}

// The sign as a button of its own, where there is no name to stand after: beside a dial.
function lampPillHtml(label) {
  return '<button type="button" class="sb-pill" aria-expanded="false" aria-label="' + lampEsc(label) + '"><i></i>' + lampSign(true, 18) + '</button>';
}

// Puts the shading of a box, for its width now, into `host`.
function lampBoxShade(box, host) {
  const w = (box.face || box.el).clientWidth;
  if (!w || box._w === w) return;
  box._w = w;
  const from = lampBoxWash(w), c = document.createElement('canvas');
  c.width = from.width;
  c.height = from.height;
  c.style.width = w + 'px';
  c.getContext('2d').drawImage(from, 0, 0);
  const old = host.querySelector(':scope > canvas');
  if (old) old.remove();
  host.prepend(c);
}

// The box of a row (U1): the row is the head, and a tap on it, not on its stepper, opens the box:
// { el, body, list, can, info, show(settings), toggle(open), size() }. `body` holds the settings. show(false) leaves the row,
// with nothing to open. Call size() when the width can have changed.
// With `withList` the row also opens something to read: `list`, which stands under the surface and not on it. One tap opens the
// two. With show(false) the list is then all that opens, and `info` is true: the sign has no gear. `flat`: see ON A PANEL.
function lampRowBoxMake(row, onToggle, withList, flat) {
  const el = document.createElement('div');
  el.className = 'sb sb-row';
  el.innerHTML = '<div class="sb-cl"></div><div class="sb-s"><div><div class="sb-b"></div></div></div>';
  el.insertBefore(row, el.lastChild);
  let out = el;
  if (withList) {
    out = document.createElement('div');
    out.className = 'sb-two';
    out.innerHTML = '<div class="sb-s"><div></div></div>';
    out.insertBefore(el, out.firstChild);
  }
  const box = {
    el: out,
    face: el,
    body: el.querySelector('.sb-b'),
    list: withList ? out.lastChild.firstChild : null,
    can: false,
    info: false,
    show: function (settings) {
      box.can = settings || !!withList;
      box.info = !settings && !!withList;
      el.classList.toggle('sb-info', box.info);
      if (!box.can) box.toggle(false);
    },
    toggle: function (open) {
      out.toggleAttribute('data-open', open);
      el.toggleAttribute('data-open', open);
      const b = row.querySelector('[aria-expanded]');
      if (b) b.setAttribute('aria-expanded', String(open));
    },
    size: function () { if (!box.info && !flat) lampBoxShade(box, el.firstChild); }
  };
  row.addEventListener('click', function (e) {
    if (!box.can || e.target.closest('.zs')) return;
    const open = !el.hasAttribute('data-open');
    lampSlide(el, function () {
      if (open) box.size();
      box.toggle(open);
      if (onToggle) onToggle(open);
    });
  });
  return box;
}

// The surface of settings that a button somewhere else opens: { el, body, head(button), show(on), toggle(open), size() }.
// head() gives it its button, which can change. `flat`: see ON A PANEL.
function lampPanelMake(onToggle, flat) {
  const el = document.createElement('div');
  let head = null;
  el.className = 'sb sb-panel';
  el.innerHTML = '<div class="sb-cl"></div><div class="sb-s"><div><div class="sb-b"></div></div></div>';
  const press = function () { const open = !el.hasAttribute('data-open'); lampSlide(el, function () { box.toggle(open); if (onToggle) onToggle(open); }); };
  const box = {
    el: el,
    body: el.querySelector('.sb-b'),
    head: function (b) {
      if (b === head) return;
      if (head) head.removeEventListener('click', press);
      head = b;
      if (head) { head.addEventListener('click', press); head.setAttribute('aria-expanded', String(el.hasAttribute('data-open'))); }
    },
    show: function (on) { if (!on) box.toggle(false); el.style.display = on ? '' : 'none'; if (head) head.style.display = on ? '' : 'none'; },
    toggle: function (open) {
      if (open) box.size();
      el.toggleAttribute('data-open', open);
      if (head) head.setAttribute('aria-expanded', String(open));
    },
    size: function () { if (!flat) lampBoxShade(box, el.firstChild); }
  };
  return box;
}

// A track of words, for one choice. options: [{ value, word }]. `label` is for a screen reader.
function lampTrackMake(options, label, onPick) {
  const seg = document.createElement('div');
  seg.className = 'sb-t';
  seg.setAttribute('role', 'group');
  seg.setAttribute('aria-label', label);
  seg.dataset.group = label;
  seg._flow = LAMP_TRACK_FLOW;
  options.forEach(function (o, i) {
    const b = document.createElement('div');
    b.className = 'sb-m';
    b.setAttribute('role', 'button');
    b.setAttribute('tabindex', '0');
    b.setAttribute('aria-pressed', 'false');
    b.dataset.i = i;
    b.textContent = o.word;
    seg.appendChild(b);
  });
  const press = function (ev) {
    const b = ev.target.closest && ev.target.closest('.sb-m');
    if (!b || b.getAttribute('aria-disabled') === 'true') return;
    if (b.dataset.kind === 'more') { seg._open = !seg._open; lampModeLayout(seg, seg._open, true); return; }
    onPick(options[b.dataset.i].value);
  };
  seg.addEventListener('click', press);
  seg.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); press(ev); } });
  lampModePress(seg, '.sb-m');
  seg._options = options;
  return seg;
}

// Light the word of `value`, or none.
function lampTrackSet(seg, value) {
  let moved = false;
  (seg._btns || [].slice.call(seg.children)).forEach(function (b) {
    const on = String(seg._options[b.dataset.i].value === value);
    if (b.getAttribute('aria-pressed') !== on) { b.setAttribute('aria-pressed', on); moved = true; }
  });
  // With More, the selected word can be one that was not in view.
  if (moved && seg._more && seg._more.isConnected) lampModeLayout(seg, seg._open, true);
}

function lampPowerGlyph() {
  return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 3.6v8"/><path d="M7.1 6.7a7.6 7.6 0 1 0 9.8 0"/></svg>';
}

// The power switch.
function lampPowerMake(label, onPress) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'sb-p';
  b.setAttribute('role', 'switch');
  b.setAttribute('aria-label', label);
  b.innerHTML = '<i></i><u>' + lampPowerGlyph() + '</u>';
  b.addEventListener('click', function () { onPress(b.getAttribute('aria-checked') !== 'true'); });
  return b;
}
