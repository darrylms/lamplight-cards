// What a tap does: one function for every card (30 December 2026, 1.2.0-beta.7-dev). Until then each card had its own copy, and
// each copy accepted a different set of actions.
//
// `el` is the card, `tap` is the `tap_action` of the config, and `entity` is the one that the card opens when the action names none.
// An action with no `action` key opens the details.
//
// `navigate` and `more-info` run here, at once: a pop-up opens in the frame of the tap. Home Assistant runs all the others
// (perform-action, toggle, url, assist, fire-dom-event), and each one that asks first (`confirmation`), from the `hass-action` event
// that its own cards send. So an action that Home Assistant adds later works too.
function lampTap(el, tap, entity) {
  const a = tap || {}, id = a.entity || entity, plain = !a.confirmation;
  const act = a.action === 'call-service' ? 'perform-action' : a.action || 'more-info';
  const tell = function (name, detail) { el.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true, detail: detail })); };
  if (act === 'none') return;
  if (act === 'navigate' && a.navigation_path && plain && !a.navigation_replace) {
    history.pushState(null, '', a.navigation_path);
    tell('location-changed', { replace: false });
    return;
  }
  if (act === 'more-info') {
    if (!id) return;   // nothing to open, for example an area with no sensor
    if (plain) { tell('hass-more-info', { entityId: id }); return; }
  }
  const send = Object.assign({}, a, { action: act });
  // The names of these keys before Home Assistant 2024.8.
  if (act === 'perform-action') {
    if (!send.perform_action && a.service) send.perform_action = a.service;
    if (!send.data && a.service_data) send.data = a.service_data;
  }
  tell('hass-action', { config: { entity: id, tap_action: send }, action: 'tap' });
}
