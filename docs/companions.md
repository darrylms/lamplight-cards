# Companion cards

Lamplight only needs Home Assistant. The cards below can be used inside it. This page explains where
each one goes and what Lamplight shows without it.

[← Back to the README](../README.md)

## Summary

| Card | Where it's used | Without it |
|---|---|---|
| [Bubble Card](https://github.com/Clooos/Bubble-Card) | The brightness slider on a light row | The light row has no slider. Everything else works, including the on/off toggle. |
| [layout-card](https://github.com/thomasloven/lovelace-layout-card) | The view, as a single column | Any single-column view works. |

> [!NOTE]
> Bubble Card isn't needed for popups. Lamplight has its own popup card,
> [`lamplight-popup`](cards/popups.md).

## Bubble Card: the brightness slider

A light row has a slot for a slider just under the light's name. Put a Bubble Card slider in the
`slider` key. It fills with the light's real color.

<p align="center">
  <img src="images/light-row.png" alt="Two light rows: one with a slider and a scene list, and one with neither" width="640">
</p>

```yaml
type: custom:lamplight-light
light: light.living_room
accent: marigold
slider:
  type: custom:bubble-card
  card_type: button
  button_type: slider
  entity: light.living_room
  icon: mdi:brightness-6
  modules:
    - lamplight-slider
```

The `lamplight-slider` module makes the slider blend into the row. It clears the background, puts
the track beside the icon and fills it in the light's color. The file is in this repository at
[`companions/bubble-card/lamplight-slider.yaml`](../companions/bubble-card/lamplight-slider.yaml).
Add it to Bubble Card as a module. Bubble Card's own documentation explains how. Without the
`modules` key the slider still works and looks like a regular Bubble Card slider.

### Two slider extras

It's easy to touch a slider by accident while scrolling the page. To prevent that the row ignores any
touch on its slider for half a second after a scroll. The `scroll_guard_ms` key changes the time and
`0` turns it off.

For more protection add `slider_lock: true`. This puts a clear glass cover over the slider until
you tap it or slide it to the left. It closes again after a few seconds.

<p align="center">
  <img src="images/slider-lock.png" alt="The same light row twice: with the slider lock on the left, without it on the right" width="640">
</p>

The cover can also be set up with its own keys:

```yaml
slider_lock:
  relock: 20
  slide: false
  hint: Tap to change
```

| Key | [Type](option-types.md) | Default | What it does |
|---|---|---|---|
| `relock` | number | `10` | How many seconds after the last touch the cover closes. `0` leaves it open until you close it |
| `slide` | true / false | `true` | `false` opens the cover with a tap only |
| `hint` | text or `false` | Slide to unlock | The words on the cover, or `false` for none |

This is the "Slide to unlock" cover in some of the pictures in these docs. It's off by default so a new
slider looks like the one on the right.

### Without Bubble Card

Leave out the `slider` key. The row is slightly shorter and keeps everything else: the name, how
many bulbs are lit, the brightness, the color and the toggle. Tapping the icon opens Home
Assistant's own light controls.

## layout-card

layout-card is optional. It keeps a view in one column on a wide screen. Lamplight works in any view
and looks best in a single column.

## Any other card

Any card can go in a Lamplight panel and it takes on the Lamplight look. See [Other cards in a
panel](how-it-works.md#other-cards-in-a-panel).
