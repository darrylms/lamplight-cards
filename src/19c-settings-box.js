// THE SETTINGS SURFACE, THE SIGN, THE TRACK AND THE POWER BUTTON
// Phase 14 step C, design-docs/aircon_sheet_options.html (22 December 2026), changed on 29 December 2026
// (design-docs/climate_declutter_options.html, "Say It Once"). The climate sheets use them. They hold no entity and send
// nothing, and they do not know what opened them: 19d-air-controls.js, or a card, does that.
//
//   the sign     lampSign. A gear and a chevron open settings; a chevron alone opens something to read. It is the
//                same in every place: after a name, and in the pill under a dial (lampPillHtml)
//   the surface  settings open on it: N2 One Box, one even shade with a quiet edge. The surface says that
//                something can be changed there, so a list of readings does not have it.
//                Closed, nothing of it shows. A device's row is the head of its own surface (lampRowBoxMake). The settings
//                of a whole house open under a button that is somewhere else (lampPanelMake)
//                All are closed when their sheet opens: people change a temperature more often than a mode (the
//                household, 23 December 2026)
//   the track    T4: one ground behind a group, and the words on it. G12 Bloom with P3 pearl silver: the
//                selected word has a light that rises from its foot. The track clips the light. It fades in 200 ms
//   the button   a power icon in the ring of the stepper's plus, in its place. A device that is off has it plain. A fan with only on
//                and off keeps it while it runs, and then it is lit (30 December 2026, "A Button That Stays Lit" option 12,
//                design-docs/power_button_options.html): the icon is the light, the face is lighter in its middle, and a soft halo is
//                round it. It must say "on" when it is seen alone. The light is silver, as the fan's mark is: blue is cooling here.
//                It was a ring on a track of 58px (O16)
//
// Until 29 December 2026 the settings were in a box of 52px with a name, which was always in view. It was the heaviest
// thing on the sheet, and the least used.
//
// ON A PANEL (30 December 2026, "Two Lights, One Corner" option 6, design-docs/controls_on_the_wash_options.html). A panel has a light
// in its corner already. There (`flat`) the open settings are one even surface, in the panel's colour with white, 5px in from the
// panel. Its corners are 15px, so they follow the panel's 20px. It has a quiet rim, and no light and no canvas of its own.
//
// THE LIT RIM (30 December 2026, "The Light With No Lamp" option 3, design-docs/settings_in_popups_options.html). In a pop-up the surface
// was lighter to the right (K15), with a grey light in its corner that came from nothing. Now it is one even shade in the hue of the
// sheet. While the device heats or cools, the line of light along the top of its row goes to the edge of the surface and round the
// corner, with a soft light in the corner. The light under the target stays. A surface under a button (lampPanelMake) has no light: the
// dial above it says what the house does.
// The corner's light is a canvas. Plain CSS shows stripes in it, because each step is less than one level of colour. The canvas has noise
// of one step.
//
// THE FOOT ("One Edge", the same document). The edge of an open surface divides it from the row below. So that row has no divider of its
// own, and there is the same space over the surface and under it. In a pop-up a row that heats or cools keeps its line: it is a light.

const LAMP_BOX_TINT = '190,203,238';   // the hue of the sheet, rgb(16,18,25)
// How strong the surface, its edge and the open pill are, in a pop-up (`sheet`, in the tint above) and on a panel with no light (`plain`, in
// white). There is no light behind them, so the surface is only a shade of grey, and a little is enough (31 December 2026; until then .068
// and .065). On a panel with a light, the panel gives the three colours: LAMP_PANEL_TINT in 20-shell.js.
const LAMP_BOX_SHADE = { sheet: { surface: 0.034, edge: 0.09, pill: 0.0425 }, plain: { surface: 0.033, edge: 0.065 } };
// [the colour of the edge, the colour of the corner]
const LAMP_BOX_LIT = { heat: ['218,157,144', '226,142,120'], cool: ['145,180,227', '122,170,240'] };
// Each light has its centre `x` px from the right, at the top. rx and ry are its size, a its strength.
const LAMP_BOX_RIM = { x: 14, rx: 280, ry: 40, a: 0.92 }, LAMP_BOX_CORNER = { x: 20, rx: 300, ry: 96, a: 0.115 };
// The space below the last item of the two climate sheets. With 8px, the last row was
// almost on the edge of the screen when the sheet was scrolled to its end (25 December 2026).
const LAMP_CLIMATE_FOOT = '32px';
const LAMP_BOX_MS = 280;
const LAMP_TRACK_FLOW = { gap: 0, min: 44 };

// How a light falls, from 1 at its centre (t = 0) to 0 at its end (t = 1).
function lampBoxFall(t) { return (1 - t) * (1 - t) * (1 + 1.1 * t); }

const lampBoxCorners = {};   // the light of a corner for each tint, drawn once

function lampBoxCorner(tint) {
  if (lampBoxCorners[tint]) return lampBoxCorners[tint];
  const D = Math.min(2, window.devicePixelRatio || 1), S = LAMP_BOX_CORNER, W = (S.x + S.rx) * D, H = S.ry * D, c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d'), im = x.createImageData(W, H), d = im.data, rgb = LAMP_BOX_LIT[tint][1].split(',').map(Number);
  for (let y = 0, o = 0; y < H; y++) {
    for (let i = 0; i < W; i++, o += 4) {
      const t = Math.hypot((i + 0.5 - S.rx * D) / (S.rx * D), (y + 0.5) / H);
      if (t >= 1) continue;
      d[o] = rgb[0];
      d[o + 1] = rgb[1];
      d[o + 2] = rgb[2];
      d[o + 3] = Math.max(0, Math.round(S.a * lampBoxFall(t) * 255 + Math.random() - Math.random()));
    }
  }
  x.putImageData(im, 0, 0);
  return lampBoxCorners[tint] = c;
}

// The light of the device on its open surface, in `host` (THE LIT RIM). tint is 'heat', 'cool' or null, and a change fades.
function lampBoxLight(host, tint) {
  if (!tint && !host._lampStepLit) return;
  const wrap = lampStepWrap(host, 'Lit');
  host.style.position = 'absolute';   // lampStepWrap makes a host with no styles yet `relative`
  lampStepShow(wrap, tint, ['lit'], function () {
    const from = lampBoxCorner(tint), c = document.createElement('canvas'), rim = document.createElement('i'), S = LAMP_BOX_RIM, stops = [];
    c.width = from.width;
    c.height = from.height;
    c.getContext('2d').drawImage(from, 0, 0);
    for (let t = 0; t <= 20; t++) stops.push('rgba(' + LAMP_BOX_LIT[tint][0] + ',' + (S.a * lampBoxFall(t / 20)).toFixed(3) + ') ' + t * 5 + '%');
    rim.style.background = 'radial-gradient(' + S.rx + 'px ' + S.ry + 'px at calc(100% - ' + S.x + 'px) 0,' + stops.join(',') + ')';
    return [c, rim];
  });
}

// The selected word (option 4K of design-docs/settings_choice_options.html, 31 December 2026). It fills its part of the track, from edge
// to edge, and has the corners of the track. `fill` is the satin: white, at the top and at the foot. `edge` is one faint white
// on top of it, so the edge gets darker with the satin. The track has no line, so this edge is the only line of the group. The three are a
// little lower than in 4K (.19, .055 and .055), because the surface behind them is darker and the word came forward.
const LAMP_TRACK = { ground: 0.055, fill: [0.165, 0.045], edge: 0.05, radius: 14, high: 46 };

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

// The track, and its words from edge to edge. The purifier's pop-up (97b) uses it with no settings round it.
function lampTrackCss() {
  const T = LAMP_TRACK;
  return '.sb-t{position:relative;box-sizing:border-box;border-radius:' + T.radius + 'px;overflow:hidden;background:rgba(255,255,255,' + T.ground + ')}' +
    lampModeCss('.sb-m', '255,255,255', LAMP_MODE.white) +
    lampModeFlowCss('.sb-t', '.sb-m') +
    '.sb-t,.sb-t .md-row{gap:0}' +
    '.sb-t .sb-m{isolation:isolate;height:' + T.high + 'px;border-radius:' + T.radius + 'px;padding:0 8px;background:none;transition:color .2s}' +
    '.sb-t .sb-m::before{content:"";position:absolute;left:0;top:0;right:0;bottom:0;border-radius:' + T.radius + 'px;z-index:-1;opacity:0;transition:opacity .2s;' +
      'background:linear-gradient(180deg,rgba(255,255,255,' + T.fill[0] + '),rgba(255,255,255,' + T.fill[1] + '))}' +
    '.sb-t .sb-m::after{border-radius:' + T.radius + 'px;opacity:0;transition:opacity .2s;background:rgba(255,255,255,' + T.edge + ')}' +
    '.sb-t .sb-m[aria-pressed=true]::before,.sb-t .sb-m[aria-pressed=true]::after{opacity:1}' +
    '.sb-t .sb-m[data-down]{background:rgba(255,255,255,.05)}' +
    '.sb-t .sb-m[aria-pressed=true][data-down]{background:none}.sb-t .sb-m[aria-pressed=true][data-down]::before{opacity:.7}' +
    '.sb-t .sb-m:focus-visible{outline-offset:-3px}' +
    '@media (prefers-reduced-motion:reduce){.sb-t .sb-m::before,.sb-t .sb-m::after{transition:none}}';
}

function lampBoxCss() {
  const S = LAMP_BOX_SHADE.sheet, P = LAMP_BOX_SHADE.plain;
  const flat = 'background:var(--lamp-panel-surface,rgba(255,255,255,' + P.surface + '));box-shadow:inset 0 0 0 1px var(--lamp-panel-edge,rgba(255,255,255,' + P.edge + '))';
  const slide = 'grid-template-rows ' + LAMP_BOX_MS + 'ms cubic-bezier(.3,0,.2,1),visibility ' + LAMP_BOX_MS + 'ms';
  return '.sb{position:relative;isolation:isolate;border-radius:16px;overflow:hidden}' +
    '.sb::after{' + LAMP_BOX_RING + 'border-radius:16px;background:rgba(' + LAMP_BOX_TINT + ',' + S.edge + ')}' +
    lampSignCss() +
    // The pill: 52 x 32px, with a tap area 44px high. Its right edge is under the right edge of the rows' plus rings.
    '.sb-pill{position:relative;isolation:isolate;flex:none;width:64px;height:44px;margin:0;padding:0;border:0;background:none;display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.sb-pill::before{content:"";position:absolute;left:6px;top:6px;width:52px;height:32px;box-sizing:border-box;border-radius:16px;border:1px solid rgba(255,255,255,.22);pointer-events:none}' +
    // Open, the pill has the shading of the surface it opened, so the two are one thing (option A, 29 December 2026).
    '.sb-pill::after{content:"";position:absolute;left:6px;top:6px;width:52px;height:32px;border-radius:16px;z-index:-1;pointer-events:none;opacity:0;transition:opacity ' + LAMP_BOX_MS + 'ms;' +
      'background:var(--lamp-panel-pill,rgba(' + LAMP_BOX_TINT + ',' + S.pill + '))}' +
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
    // The place of one setting, which comes and goes with the mode (LampAcControls). In a closed surface it is out of view too.
    '.sb-more[data-open]>.sb-s{visibility:inherit}.sb-more[data-top] .sb-r{border-top:0}' +
    '.sb-l{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:52px;box-sizing:border-box;padding:0;margin:0;border:0;background:none;text-align:left;' +
      'font:400 var(--lamplight-t-body)/1.25 var(--primary-font-family, Roboto, Noto, sans-serif);color:var(--lamplight-ink-mid);-webkit-tap-highlight-color:transparent}' +
    'button.sb-l{cursor:pointer;padding-right:2px}' +
    'button.sb-l:focus-visible{outline:2px solid rgba(255,255,255,.4);outline-offset:-2px;border-radius:8px}' +
    '.sb-l .v{margin-left:auto;color:var(--lamplight-ink-strong);text-align:right}' +
    '.sb-l .sb-cv{margin-left:-3px}' +
    '.sb-o{padding:0 0 12px}' +
    '.sb-vent{padding:4px 0}.sb-vent>.sb-t{flex:none;width:176px;max-width:66%;margin-left:auto}' +
    '.sb-n{padding:2px 0 10px;font-size:var(--lamplight-t-caption);line-height:1.4;color:var(--lamplight-ink-mid)}' +
    '.sb-l .cd-step{margin-right:-6px}.sb-fw{flex:1;min-width:0}' +
    // A fan speed in a stepper is a word, so it is smaller than a temperature, and it may wrap.
    '.sb-w{min-width:66px;max-width:104px;text-align:center;font-size:var(--lamplight-t-body);font-weight:400;letter-spacing:0;line-height:1.2;color:var(--lamplight-ink-strong);overflow-wrap:break-word}' +
    '.sb-w.big{font-size:var(--lamplight-t-name)}' +
    // In a row, the two rings stand under the rings of the row's own stepper (30 December 2026: the plus was 10px and the minus 12px
    // to the side).
    '.sb-row .cd-step{gap:4px;margin-right:calc(var(--lamp-row-end,2px) - var(--lamp-row-start,2px))}.sb-row .sb-w{min-width:56px;margin:0 -4px}' +
    // The surface under a button that is somewhere else: closed, it takes no space. It is as wide as the surface of a row.
    '.sb-panel{margin:0 -10px;transition:margin ' + LAMP_BOX_MS + 'ms}.sb-panel[data-open]{margin:8px -10px}.sb-panel .sb-b{padding:10px 12px 2px}' +
    '.sb-panel>.sb-cl,.sb-panel::after{opacity:0;transition:opacity ' + LAMP_BOX_MS + 'ms}.sb-panel[data-open]>.sb-cl,.sb-panel[data-open]::after{opacity:1}' +
    // A row that is the head of its own box (U1): closed, it is only the row. The shading fades in as it opens. It goes
    // --lamp-row-out past the row, and what is in it starts with the row's name (19g-climate-rows.js).
    '.sb-row{margin:0 calc(var(--lamp-row-out,10px) * -1);padding:0 var(--lamp-row-out,10px);overflow:visible;transition:margin ' + LAMP_BOX_MS + 'ms}' +
    '.sb-row[data-open]{margin:8px calc(var(--lamp-row-out,10px) * -1);overflow:hidden}' +
    '.sb>.sb-cl{position:absolute;left:0;top:0;right:0;bottom:0;border-radius:16px;overflow:hidden;z-index:-1;pointer-events:none;background:rgba(' + LAMP_BOX_TINT + ',' + S.surface + ')}' +
    '.sb-lt{position:absolute;left:0;top:0;right:0;bottom:0;border-radius:16px;z-index:-1;pointer-events:none}.sb-lt canvas{position:absolute;right:0;top:0;height:' + LAMP_BOX_CORNER.ry + 'px;border-top-right-radius:16px}' +
    '.sb-lt i{' + LAMP_BOX_RING.replace('content:"";', '') + 'border-radius:16px}' +
    '.sb-row>.sb-cl,.sb-row>.sb-lt,.sb-row::after{opacity:0;transition:opacity ' + LAMP_BOX_MS + 'ms}' +
    '.sb-row[data-open]>.sb-cl,.sb-row[data-open]>.sb-lt,.sb-row[data-open]::after{opacity:1}' +
    // The edge is the line at the top of an open row, and the divider of the row under any open surface (THE FOOT).
    '.sb-row[data-open]:not(.sb-info)>.td-zr>[data-step-top]{opacity:0!important;transition-duration:' + LAMP_BOX_MS + 'ms!important}' +
    ['.sb-row[data-open]:not(.sb-info)>.td-zr>', '.sb-row[data-open]:not(.sb-info)+.td-zr>', '.sb-row[data-open]:not(.sb-info)+.sb>.td-zr>', '.sb-row[data-open]:not(.sb-info)+.sb-two>.sb>.td-zr>',
      '.sb-panel[data-open]+*>.td-zr:first-child>', '.sb-panel[data-open]+*>.sb:first-child>.td-zr>', '.sb-panel[data-open]+*>.sb-two:first-child>.sb>.td-zr>',
      // The rows of a house straight under the settings of its dial, with no heading between them (19l-house-devices.js).
      '.sb-panel[data-open]+.td-rows>.td-list[data-bare]:first-child>div>.sb:first-child>.td-zr>'].map(function (s) { return s + '[data-step-hair]'; }).join(',') + '{opacity:0!important}' +
    '.sb-row>.sb-s{margin:0 calc(var(--lamp-row-out,10px) * -1)}.sb-row .sb-b{padding:0 calc(var(--lamp-row-out,10px) + var(--lamp-row-start,2px)) 2px}' +
    // A row that opens a list of readings (11A): the list is straight on the panel, under the surface with the settings
    // (option N, 29 December 2026). With no settings there is no surface and no rim. The list's divider is then 6px higher
    // than the row's end, so that the row's foot light is on it: one line, and not two.
    '.sb-row.sb-info[data-open]{margin:0 calc(var(--lamp-row-out,10px) * -1);overflow:visible}.sb-info>.sb-cl,.sb-info>.sb-lt,.sb-info::after{display:none}' +
    '.sb-two>.sb-s{transition:' + slide + ',margin ' + LAMP_BOX_MS + 'ms}.sb-two[data-open]>.sb-info+.sb-s{margin-top:-6px}' +
    // On a panel.
    '[data-flat] .sb-row::after{display:none}' +
    // It opens in one step, and 19k-slide.js moves it. What closes is `data-held` until the slide ends: it keeps its place in the layout.
    '[data-flat] .sb-s,[data-flat] .sb-row,[data-flat] .sb-panel{transition:none}' +
    '[data-held]>.sb-s{grid-template-rows:1fr;visibility:visible}.td-rows .sb[data-held]>.td-zr{margin-bottom:4px}' +   // an open row is 4px higher
    '[data-flat] .sb-row[data-held]{margin:8px calc(var(--lamp-row-out,10px) * -1);overflow:hidden}[data-flat] .sb-row.sb-info[data-held]{margin:0 calc(var(--lamp-row-out,10px) * -1);overflow:visible}' +
    '[data-flat] .sb-row[data-held]:not(.sb-info){clip-path:inset(0 5px round 15px)}.sb-two[data-held]>.sb-info+.sb-s{margin-top:-6px}' +
    '[data-flat] .sb-row>.sb-cl{left:5px;right:5px;border-radius:15px;' + flat + '}' +
    '[data-flat] .sb-row[data-open]:not(.sb-info){clip-path:inset(0 5px round 15px)}' +   // the foot light stays on the surface
    '[data-flat] .sb-row[data-open]:not(.sb-info)>.td-zr>[data-step-hair]{visibility:hidden}' +   // the rim is the line there
    '[data-flat] .sb-row .sb-b{padding:0 calc(var(--lamp-row-end,2px) + 6px) 2px var(--lamp-row-start,2px)}[data-flat] .sb-row:not(.sb-info) .sb-b{padding-bottom:4px}' +
    '[data-flat] .sb-row .cd-step{margin-right:-6px}' +
    // The surface of lampPanelMake there: 5px in from the panel at the sides, and what is on it starts with the text of the panel.
    // --lamp-surface-foot is the space under it: with nothing below, the card pulls its own foot in, so that this is 5px too.
    '[data-flat] .sb-panel{margin:0 5px;border-radius:15px}[data-flat] .sb-panel::after{display:none}[data-flat] .sb-panel:is([data-open],[data-held]){margin:8px 5px var(--lamp-surface-foot,0px)}' +
    '[data-flat] .sb-panel>.sb-cl{border-radius:15px;' + flat + '}' +
    '[data-flat] .sb-panel .sb-b{--lamp-row-start:0px;--lamp-row-end:0px;padding:10px 11px 2px}' +
    '[data-flat] .sb-info+.sb-s .td-ls{border-top:0;padding-top:7px;background:linear-gradient(rgba(255,255,255,.09),rgba(255,255,255,.09)) var(--lamp-row-start,2px) 0/calc(100% - var(--lamp-row-start,2px) - var(--lamp-row-end,2px) - 6px) 1px no-repeat}' +   // the list's divider is as long as the others
    lampTrackCss() +
    '@media (prefers-reduced-motion:reduce){.sb-row,.sb-panel,.sb-two>.sb-s,.sb-pill::before,.sb-pill::after,.sb-pill i,.sb>.sb-cl,.sb-row>.sb-lt,.sb::after,.sb-s,.sb-cv{transition:none}}';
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

// The box of a row (U1): the row is the head, and a tap on it, not on its stepper, opens the box:
// { el, body, list, can, info, show(settings), toggle(open), light(tint) }. `body` holds the settings. show(false) leaves the row,
// with nothing to open. light() says what the device does: 'heat', 'cool' or null.
// With `withList` the row also opens something to read: `list`, which stands under the surface and not on it. One tap opens the
// two. With show(false) the list is then all that opens, and `info` is true: the sign has no gear. `flat`: see ON A PANEL.
function lampRowBoxMake(row, onToggle, withList, flat) {
  const el = document.createElement('div');
  el.className = 'sb sb-row';
  el.innerHTML = '<div class="sb-cl"></div>' + (flat ? '' : '<div class="sb-lt"></div>') + '<div class="sb-s"><div><div class="sb-b"></div></div></div>';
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
    light: function (tint) { if (!flat) lampBoxLight(el.children[1], tint); }
  };
  row.addEventListener('click', function (e) {
    // A press on the stepper is not for the row. A power button can be gone from the page by now, so look at the path of the press.
    if (!box.can || e.composedPath().some(function (n) { return n.classList && n.classList.contains('zs'); })) return;
    const open = !el.hasAttribute('data-open');
    lampSlide(el, function () {
      box.toggle(open);
      if (onToggle) onToggle(open);
    });
  });
  return box;
}

// The surface of settings that a button somewhere else opens: { el, body, head(button), show(on), toggle(open) }.
// head() gives it its button, which can change.
function lampPanelMake(onToggle) {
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
      el.toggleAttribute('data-open', open);
      if (head) head.setAttribute('aria-expanded', String(open));
    }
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

// The button. `toggle` makes it a switch for a screen reader: set aria-checked to 'true' or 'false'. Without it, it is a button.
function lampPowerMake(toggle, onPress) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'td-zb td-zp';
  if (toggle) b.setAttribute('role', 'switch');
  b.innerHTML = lampPowerGlyph();
  b.addEventListener('click', function () { onPress(b.getAttribute('aria-checked') !== 'true'); });
  return b;
}

// The light of the button that is on, for the buttons that match `sel`. They already have the ring of lampStepRingCss.
// Use it only for a button that can be lit: a filter on each button that is off changes how the browser draws the parts near it.
// All the silver has the hue of the fan's mark (LAMP_AIR_MARK_SILVER). `face` is [lightness, % from the middle], `halo` is
// [blur px, spread px, lightness, alpha]. The halo can be seen for 8px, and the row has 13px over and under the ring.
// The icon must have 3:1 on the lightest spot behind it (Law 13.1): it has 4.63:1 on its own glow, and 7.39:1 on the face.
const LAMP_POWER_LIGHT = {
  hue: '.014 258',
  face: [[0.48, 0], [0.45, 26], [0.39, 53], [0.325, 79], [0.28, 100]],
  ring: [0.70, 0.8],
  halo: [[4, 0, 0.80, 0.32], [11, 1, 0.74, 0.24], [16, 2, 0.70, 0.10]],
  icon: [[1.5, 0.95, 0.525], [5, 0.88, 0.42]]   // the glow of the icon: [blur px, lightness, alpha]
};

function lampPowerCss(sel) {
  const L = LAMP_POWER_LIGHT, k = function (l, a) { return 'oklch(' + l + ' ' + L.hue + (a === undefined ? '' : ' / ' + a) + ')'; };
  const on = sel + '[aria-checked=true]', glow = function (s) { return L.icon.map(function (g) { return 'drop-shadow(0 0 ' + g[0] + 'px ' + k(g[1], g[2] * s) + ')'; }).join(' '); };
  return sel + '{isolation:isolate;transition:color .2s}' +
    sel + '::before{transition:opacity .2s}' +
    sel + '::after{content:"";position:absolute;left:50%;top:50%;width:32px;height:32px;margin:-16px 0 0 -16px;border-radius:50%;z-index:-1;pointer-events:none;opacity:0;transition:opacity .2s;' +
      'background:radial-gradient(circle at 50% 50%,' + L.face.map(function (s) { return k(s[0]) + ' ' + s[1] + '%'; }).join(',') + ');' +
      'box-shadow:' + ['inset 0 0 0 1px ' + k(L.ring[0], L.ring[1])].concat(L.halo.map(function (h) { return '0 0 ' + h[0] + 'px ' + h[1] + 'px ' + k(h[2], h[3]); })).join(',') + '}' +
    sel + ' svg{overflow:visible;filter:' + glow(0) + ';transition:filter .2s}' +
    on + '{color:rgba(255,255,255,.97)}' +
    on + '::before{opacity:0}' + on + '::after{opacity:1}' + on + ' svg{filter:' + glow(1) + '}' +
    on + ':active::after{filter:brightness(1.15)}' +
    sel + ':focus-visible{outline:2px solid rgba(255,255,255,.4);outline-offset:-3px}' +
    '@media (prefers-reduced-motion:reduce){' + sel + ',' + sel + '::before,' + sel + '::after,' + sel + ' svg{transition:none}}';
}
