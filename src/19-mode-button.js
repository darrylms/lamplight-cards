// THE MODE BUTTON
// Option 2 "Soft Raise" of design-docs/heating_buttons_options.html. The household chose it on
// 18 December 2026. It replaces the lit edge that the mode buttons had for one build.
//
// One choice from a few: the heating sheet's Mode and Hot water, and the purifier's Mode. The selected
// button looks slightly raised, and nothing else does, so the depth says which mode is on (Law 02.2).
//   the fill   is lighter at the top than at the foot. The other buttons are flat.
//   the edge   is 1px of light along the top, strongest near the right corner, and gone at the foot.
//   no shadow  a control in a panel never has one, and on this ground it measures 1.06:1.
//   a finger   on a button dims its top light and turns the fill over, so that the button sinks.
//
// The strengths: on = the selected fill [top, foot], edge = its light [at the corner, at 52%, at the foot],
// down = the selected fill under a finger.
const LAMP_MODE = {
  white:  { on: [0.17, 0.13], edge: [0.28, 0.16, 0.02], down: [0.115, 0.13] },
  accent: { on: [0.25, 0.19], edge: [0.45, 0.24, 0.04], down: [0.17, 0.19] },
  // The buttons that are not selected, in white: the fill, the fill under a finger, the light.
  off:    { fill: 0.04, down: 0.075, edge: [0.10, 0.07, 0.025] },
  pressed: [0.10, 0.06, 0.02],   // the light of any button under a finger
  hold: 140                      // ms. A quick tap ends before the eye sees it, so the pressed look stays.
};

// The CSS of one class of mode button. rgb is the selected button's colour, "r,g,b" or a var() that holds
// it; a is LAMP_MODE.white or LAMP_MODE.accent.
function lampModeCss(sel, rgb, a) {
  const on = sel + '[aria-pressed=true]', w = '255,255,255', off = LAMP_MODE.off;
  const fill = function (f) { return 'linear-gradient(180deg,rgba(' + rgb + ',' + f[0] + '),rgba(' + rgb + ',' + f[1] + '))'; };
  const light = function (c, e) {
    return 'radial-gradient(170% 85% at 88% 0,rgba(' + c + ',' + e[0] + '),rgba(' + c + ',' + e[1] + ') 52%,rgba(' + c + ',' + e[2] + '))';
  };
  return sel + '{position:relative;box-sizing:border-box;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;' +
      'font-size:var(--lamplight-t-body);font-weight:500;color:rgba(255,255,255,.56);background:rgba(' + w + ',' + off.fill + ');' +
      'border:0;padding:1px;cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent}' +
    // The light is a ring 1px wide: the content box is cut out of the whole box (17-edge.js).
    sel + '::after{content:"";position:absolute;left:0;top:0;right:0;bottom:0;box-sizing:border-box;padding:1px;border-radius:12px;pointer-events:none;' +
      'background:' + light(w, off.edge) + ';' +
      '-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;' +
      'mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude}' +
    on + '{color:#fff;background:' + fill(a.on) + '}' +
    on + '::after{background:' + light(rgb, a.edge) + '}' +
    sel + '[data-down]{background:rgba(' + w + ',' + off.down + ')}' +
    sel + '[data-down]::after{background:' + light(w, LAMP_MODE.pressed) + '}' +
    on + '[data-down]{background:' + fill(a.down) + '}' +
    on + '[data-down]::after{background:' + light(rgb, LAMP_MODE.pressed) + '}' +
    sel + '[aria-disabled=true]{opacity:.4;cursor:default}' +
    sel + ':focus-visible{outline:2px solid rgba(255,255,255,.4);outline-offset:2px}';
}

// The pressed look. host holds the buttons, which can be drawn again at any time. A scroll that starts on a
// button sends pointercancel, and the look ends.
function lampModePress(host, sel) {
  host.addEventListener('pointerdown', function (ev) {
    const b = ev.target.closest && ev.target.closest(sel);
    if (!b || b.getAttribute('aria-disabled') === 'true') return;
    const t = performance.now(), ends = ['pointerup', 'pointercancel'];
    b.setAttribute('data-down', '');
    const end = function () {
      ends.forEach(function (n) { window.removeEventListener(n, end); });
      setTimeout(function () { b.removeAttribute('data-down'); }, Math.max(0, LAMP_MODE.hold - (performance.now() - t)));
    };
    ends.forEach(function (n) { window.addEventListener(n, end); });
  });
}
