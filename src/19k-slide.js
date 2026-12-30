// THE SLIDE: WHAT OPENS ON A PANEL MOVES ON THE GPU
// The settings of the climate cards on a dashboard use lampSlide (30 December 2026). lamplight-scenes has the same slide of its own
// (75-scenes.js, 12 November 2026) and uses the two finders below.
//
// WHY. Until 1.2.0-beta.6-dev.17 the settings opened with CSS transitions of `grid-template-rows` and `margin`. Each frame then laid out
// and painted the panel and all below it, and the panel drew its wash two times: once in the first frame and once 150 ms after the end.
// Measured at CPU x4 and 375px (lamplight-build/tools/settings_perf.py): 11 to 22 ms of the main thread for a frame, and a hole of 45 to
// 75 ms at the start. The wash is only a part of it: with no wash and no script a frame still takes 12 ms, and the household's phone has
// 8.3 ms. A pop-up has no wash and nothing under it that moves, so it keeps its transitions.
//
// HOW. The layout changes in one step. Each element that has a new place starts at its old one with a `transform` and is let go, and each
// box that grows or shrinks has a `clip-path` at its lower edge. What closes stays in the layout until the end, with `data-held`
// (19c-settings-box.js), so there are three layouts:
//   P0   what is on the screen now, also in the middle of a slide: a press can turn it round
//   L    the layout during the slide. All that opens, and all that closes, is open
//   P1   the layout at the end
// An element goes from P0 - L to P1 - L. The panel takes its wash with it (LampShell._slideWash). At the end each animation is cancelled, and
// they write no inline style, so nothing of the slide is left.
//
// One slide runs at a time in the whole page. With `prefers-reduced-motion` nothing slides.

const LAMP_SLIDE = { ms: 280, easing: 'cubic-bezier(.3,0,.2,1)' };
let lampSlideRun = null;   // { anims, clips: Map(element -> [from, to]), held, shell }

function lampSlideParent(a) { const p = a.parentNode; return p && (p.host || p); }

// Everything after `el` in the page, at each level up to the view: later rows in the same panel, and later cards. They are found by place,
// not by type, so a card that is not a Lamplight card moves too. A card in another column has no change of place and is not animated. A
// transform has no effect on an inline box, so an inline element is left out, and the children of a `display: contents` element take its
// place. With `all`, also what is before it at the level of the view, and its own card there: they move when the page gets
// shorter while it is scrolled to its end.
function lampSlideMovers(el, all) {
  const out = [];
  function add(n) {
    if (n.localName === 'style' || n.localName === 'script' || n.localName === 'template') return;
    const d = getComputedStyle(n).display;
    if (d === 'contents') { Array.prototype.forEach.call(n.children, add); return; }
    if (d === 'none' || d === 'inline') return;
    const r = n.getBoundingClientRect();
    if (r.width || r.height) out.push(n);
  }
  let a = el, top = null;
  while (a && a.nodeType === 1 && a.localName !== 'hui-view' && a !== document.body) {
    for (let n = a.nextElementSibling; n; n = n.nextElementSibling) add(n);
    if (a.parentNode && a.parentNode.children && a.parentNode.children.length > 1) top = a;
    a = lampSlideParent(a);
  }
  if (all && top) {
    add(top);
    for (let n = top.previousElementSibling; n; n = n.previousElementSibling) add(n);
  }
  return out;
}

// The outermost `ha-card` round `el`, below the view: the panel whose bottom edge moves. Null when it is not inside one.
function lampSlidePanel(el) {
  let found = null, a = el;
  while (a && a.nodeType === 1 && a.localName !== 'hui-view' && a !== document.body) {
    a = lampSlideParent(a);
    if (a && a.localName === 'ha-card') found = a;
  }
  return found;
}

// End the slide that runs. `done`: it came to its end, so the panel draws its wash at rest.
function lampSlideStop(done) {
  const run = lampSlideRun;
  lampSlideRun = null;
  if (!run) return;
  run.held.forEach(function (e) { e.removeAttribute('data-held'); });
  run.anims.forEach(function (a) { a.cancel(); });
  if (run.shell) run.shell._slideRest(done);
}

// Run `change`, which opens or closes settings round `el`, and slide to the result. Not on a panel, or not in view: only `change`.
function lampSlide(el, change) {
  const scope = el.closest('[data-flat]'), still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!scope || !scope.clientWidth || still || typeof el.animate !== 'function' || document.visibilityState !== 'visible') {
    lampSlideStop(true);
    change();
    return;
  }
  const list = function (s) { return [].slice.call(scope.querySelectorAll(s)); };
  const top = function (e) { return e.getBoundingClientRect().top; }, tall = function (e) { return e.getBoundingClientRect().height; };
  const panel = lampSlidePanel(scope), host = panel && panel.getRootNode().host, shell = host && host._slideWash ? host : null;

  // What is on the screen now.
  const was = list('[data-open],[data-held]'), run = lampSlideRun;
  const parts = Array.from(new Set([].slice.call(scope.children).concat(list('.td-list>*,.td-list>div>.sb,.sb-two>*,.sb-row>.sb-s,.sb-panel>.sb-s'),
    list('.sb-r').filter(function (r) { return was.some(function (b) { return b !== r && b.contains(r); }); }), lampSlideMovers(scope, true))));
  const boxes = list('.sb-row:not(.sb-info),.sb-panel,.sb-two>.sb-s,.sb-r>.sb-s,.sb-more>.sb-s').concat(panel || []);
  const p0 = parts.map(top), part = run ? run.anims[0].effect.getComputedTiming().progress : null;
  const h0 = boxes.map(function (b) {
    const c = run && run.clips.get(b);
    return tall(b) - (c ? c[0] + (c[1] - c[0]) * (part === null ? 1 : part) : 0);
  });
  const scrolled = [];
  for (let a = scope; a && a.nodeType === 1; a = lampSlideParent(a)) if (a.scrollTop) scrolled.push([a, a.scrollTop]);

  // The end, then the layout during the slide.
  lampSlideStop(false);
  change();
  const held = was.filter(function (e) { return e.isConnected && !e.hasAttribute('data-open'); });
  let p1 = parts.map(top), h1 = boxes.map(tall), pL = p1, hL = h1;
  if (held.length) {
    held.forEach(function (e) { e.setAttribute('data-held', ''); });
    pL = parts.map(top);                 // the page is as long as it was, so it can have its place again
    scrolled.forEach(function (s) { s[0].scrollTop = s[1]; });
    pL = parts.map(top);
    hL = boxes.map(tall);
  }

  const o = { duration: LAMP_SLIDE.ms, easing: LAMP_SLIDE.easing, fill: 'forwards' }, anims = [], clips = new Map(), at = new Map();
  parts.forEach(function (e, i) { at.set(e, i); });
  parts.forEach(function (e, i) {
    if (!e.isConnected) return;
    // A part inside a part has the movement of the outer one already.
    let up = lampSlideParent(e);
    while (up && !at.has(up)) up = lampSlideParent(up);
    const j = up ? at.get(up) : -1;
    const a = p0[i] - pL[i] - (up ? p0[j] - pL[j] : 0), b = p1[i] - pL[i] - (up ? p1[j] - pL[j] : 0);
    if (Math.abs(a) > 0.1 || Math.abs(b) > 0.1) anims.push(e.animate([{ transform: 'translateY(' + a + 'px)' }, { transform: 'translateY(' + b + 'px)' }], o));
  });
  boxes.forEach(function (b, i) {
    const from = Math.max(0, hL[i] - h0[i]), to = Math.max(0, hL[i] - h1[i]);
    if (!b.isConnected || (from < 0.1 && to < 0.1)) return;
    const c = getComputedStyle(b), row = b.classList.contains('sb-row');
    const round = ' round ' + (row ? '15px' : [c.borderTopLeftRadius, c.borderTopRightRadius, c.borderBottomRightRadius, c.borderBottomLeftRadius].join(' '));
    const css = function (v) { return { clipPath: 'inset(0px ' + (row ? 5 : 0) + 'px ' + v + 'px ' + (row ? 5 : 0) + 'px' + round + ')' }; };
    clips.set(b, [from, to]);
    anims.push(b.animate([css(from), css(to)], o));
  });
  if (!anims.length) { held.forEach(function (e) { e.removeAttribute('data-held'); }); if (shell && run) shell._slideRest(true); return; }
  const n = boxes.length - 1;
  if (shell) anims.push.apply(anims, shell._slideWash(h0[n], h1[n], o, part));
  const mine = lampSlideRun = { anims: anims, clips: clips, held: held, shell: shell };
  anims[0].finished.then(function () { if (lampSlideRun === mine) lampSlideStop(true); }, function () { /* a newer slide */ });
}
