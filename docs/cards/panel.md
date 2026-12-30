# The panel

`lamplight-panel` · `lamplight-strips` · `lamplight-spacer`

The panel is the glowing background that holds your other cards. This page also covers two small
helper cards for the layout of a view.

[← Back to the README](../../README.md)

<p align="center">
  <img src="../images/panel.png" alt="A lights panel with three light rows, using the optional slider lock" width="375">
</p>

## lamplight-panel

### What it does

A dark panel with a soft rim and light that comes in from the corner. Any cards can go inside it. In the
default light style the light moves to the rows that are on and gets brighter as more of them turn on.

### You need

- The cards you want to put inside it.

### Quick start

```yaml
type: custom:lamplight-panel
accent: marigold
heading:
  icon: mdi:lightbulb-group
  label: Lights
entities:
  - light.living_room
  - light.living_room_lamp
cards:
  - type: custom:lamplight-light
    light: light.living_room
    accent: marigold
  - type: custom:lamplight-light
    light: light.living_room_lamp
    accent: marigold
```

### More options

<details>
<summary>All the options</summary>

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `accent` | color or [rule](../how-it-works.md#the-accent-color) | required, except with `quiet` or `off` | The panel's color: a [palette name](../styling.md#colors-by-name), a number or a [rule](../how-it-works.md#the-accent-color) |
| `cards` | list of cards | none | The cards inside the panel |
| `heading` | group of keys | none | A small title at the top: `{ icon, label }` |
| `entities` | list of entities | none | The entities that move the light, in the same order as the rows |
| `light_style` | choice | `activity` | `activity` (follows what's on), `accent` (steady), `quiet` (a soft slate light) or `off` |
| `light_from` | choice | `corner`, or `top-edge` with `quiet` | `corner` or `top-edge`: where the light comes from |
| `restyle_children` | true / false | `true` | Give standard cards inside the panel the Lamplight look |
| `smooth_gradient` | true / false | `true` | A fine grain over the light, so that it fades smoothly without visible stripes. `false` removes it |
| `theme` | group of keys | none | Change the background, radius or text sizes for this panel. See [Styling](../styling.md#changing-the-look) |
| `glow_strength` | number, 0 to 1 | follows the light | How strong the light on the panel is, from 0 to 1. With a fixed number the light no longer gets brighter as more rows turn on |
| `glow_position` | number, 0 to 100 | follows the rows | Where the light is, from 0 (the top) to 100 (the bottom). With a fixed number it no longer moves. Only with `light_style: activity` |
| `edge_strength` | number, 0 to 1 | follows the light | How bright the lit edge of the panel is, from 0 to 1 |
| `bounce_strength` | number, 0 to 1 | about `0.05` | How strong the faint second glow in the bottom left corner is, from 0 to 1 |
| `gap` | CSS length | Home Assistant's gap, usually `8px` | The space between the cards inside, as a CSS length such as `12px` |

</details>

### Without the extras

Without the `entities` key an `activity` panel keeps its faint resting glow.

### Tips

- Use one panel for each group, such as the living room lights, the climate readings or the plugs.
- Use `light_style: accent` for a climate or windows panel. It's easier to read.
- Use `light_style: quiet` for a panel that only has [climate controls](climate-controls.md). They have colors of their own.
- The `first-on` rule changes the color when a window opens. See [How it
  works](../how-it-works.md#the-accent-color).
- Standard Home Assistant cards work inside a panel too.

## lamplight-strips

### What it does

Puts two cards side by side with the same gap as the rest of your view. It was made for the small
batteries panel and the small windows panel at the bottom of a view. Any two cards can be used.

### Quick start

```yaml
type: custom:lamplight-strips
cards:
  - type: custom:lamplight-battery-strip
  - type: custom:lamplight-window-strip
    rooms:
      - name: Bedroom
        windows:
          - entity: binary_sensor.bedroom_window
```

### More options

<details>
<summary>All the options</summary>

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `cards` | list of two cards | required | Exactly two cards: left and then right |

</details>

## lamplight-spacer

### What it does

Adds empty space at the bottom of a view so that the last card isn't hidden behind the phone's
bottom bar.

### Quick start

```yaml
type: custom:lamplight-spacer
```

### More options

<details>
<summary>All the options</summary>

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `height` | number or CSS length | `70px` | The height of the space: a number of pixels or any CSS length |

</details>
