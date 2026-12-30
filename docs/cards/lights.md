# Lights

`lamplight-light` · `lamplight-scenes`

A row for each light with its brightness and color, and a collapsible list of scenes.

[← Back to the README](../../README.md)

<p align="center">
  <img src="../images/guide-lights.png" alt="The bedroom lights panel with both lights on, glowing pink" width="375">
</p>

## lamplight-light

### What it does

A row for one light or light group. It shows the light's name, how many bulbs are lit ("2 of 3
lit"), the brightness and the color in words. On the right is a round toggle with a ring that
fills with the brightness. The thin bar down the left edge glows in the bulbs' real colors.

There is space under the name for two optional extras: a brightness slider and a list of scenes.

<p align="center">
  <img src="../images/light-row.png" alt="Two light rows: one with a slider and a scene list, and one with neither" width="640">
</p>

This is the same row three times: off, on in warm white and on in blue. The ring, the slider and
the bar down the left edge take the color of the bulbs. When the light is off, the line under the name
shows when it went off.

<p align="center">
  <img src="../images/light-states-1.png" alt="The bedroom ceiling row, off since 06:59" width="300">
  <img src="../images/light-states-2.png" alt="The bedroom ceiling row on at 78% in warm white, 2700 K" width="300">
  <img src="../images/light-states-3.png" alt="The bedroom ceiling row on at 67% in blue" width="300">
</p>

### You need

- A light or a light group.
- Optional: [Bubble Card](../companions.md#bubble-card-the-brightness-slider), for the slider.

### Quick start

```yaml
type: custom:lamplight-light
light: light.living_room
accent: marigold
```

With a slider and scenes:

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
scenes:
  type: custom:lamplight-scenes
  light: light.living_room
  scenes:
    - entity: scene.living_room_relax
    - entity: scene.living_room_bright
```

### More options

<details>
<summary>All the options</summary>

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `light` | light entity | required | The light or light group |
| `accent` | color | required | The color of the icon tile |
| `name`, `icon` | text or [name parts](../how-it-works.md#names-and-icons), icon | from the light | Your own words and icon. `name` can also use [name parts](../how-it-works.md#names-and-icons) |
| `members` | list of light entities | the group's members | The bulbs in a light group, from top to bottom. The row counts them and shows their colors in this order (see Tips) |
| `side_bar` | list of light entities | `members` | The bulbs whose colors show in the left bar, top to bottom |
| `side_bar_opacity` | list of two numbers, 0 to 1: `[off, on]`, or `false` | `[0.14, 0.85]` | How strong the left bar is when the bulb is off and when it's on. Two strengths from 0 to 1, or `false` to hide the bar |
| `side_bar_default_color` | color as numbers | grey, `120,120,130` | The color of the left bar for a bulb that doesn't report one. Written as red, green and blue numbers |
| `toggle_color` | color | warm white, `255,190,120` | The color of the round toggle for a light that doesn't report one |
| `toggle_icon_color_on` | hex color | warm white, `#ffe4c0` | The color of the icon inside the toggle while the light is on. Palette names don't work here |
| `icon_on`, `icon_off` | icon | `mdi:lightbulb-on`, `mdi:lightbulb-outline` | The icon inside the toggle while the light is on and while it's off |
| `slider` | card | none | The config of a slider card, which goes below the name. See [Companion cards](../companions.md#bubble-card-the-brightness-slider) for an example |
| `scenes` | card | none | The config of a card for the bottom of the row, usually [`lamplight-scenes`](#lamplight-scenes) |
| `slider_lock` | true / false or group of keys | off | `true` puts a glass cover over the slider. `{ relock, slide, hint }` changes how it works. See [Companion cards](../companions.md#two-slider-extras) |
| `scroll_guard_ms` | number | `500` | How long the slider ignores a touch after the page was scrolled, in milliseconds. `0` turns it off |
| `tap_action` | [action](../option-types.md#actions) | open the light's details | What a tap does |
| `tap_area` | choice | `icon` | Where a tap runs the `tap_action`: only on the `icon` or anywhere on the `row` |
| `effect_colors` | group of colors | none | A color for a light effect, for example `{ Candle: honey }`. Use `white` for an effect that is white light |
| `words` | group of keys | English | Your own words for the line below the name: `{ off, off_since, one, both, all, some }`. `{on}`, `{n}` and `{t}` are replaced by how many are lit, how many there are and the time. For example `some: '{on} of {n} lit'` |

</details>

### Without the extras

Without the `slider` and `scenes` keys the row is shorter. It keeps everything else, including the
toggle.

### Tips

- Home Assistant reports the average color of a light group, which may not be the color of any of its
  bulbs. The row uses the color of the first lit bulb instead. Home Assistant doesn't keep the order of
  the bulbs so list them in the `members` key in the order you want.
- The toggle and the slider take the light's real color.
- Some of the pictures show a "Slide to unlock" cover over the slider. This is the optional
  `slider_lock` key. Without it the slider works as soon as it's touched.

## lamplight-scenes

### What it does

A collapsible list of scenes. While it's closed it's a single line, "Scenes", with a count beside it. Tapping the line
opens it. The active scene is marked. That is the last scene used on the light if the light hasn't
changed since.

<p align="center">
  <img src="../images/scenes-open.png" alt="The bedroom ceiling row with its three scenes open, and Normal marked as the active scene" width="375">
</p>

The list above is open. Normal is marked as the active scene.

### You need

- One or more scenes. You can create your own or use the ones that come with an integration. The Home
  Assistant documentation has more about [scenes](https://www.home-assistant.io/integrations/scene/).
- Optional: the light they belong to, to mark the active scene.

### Quick start

This card usually goes in the `scenes` key of a [light row](#lamplight-light). It can also be used on
its own:

```yaml
type: custom:lamplight-scenes
light: light.living_room
scenes:
  - entity: scene.living_room_relax
  - entity: scene.living_room_bright
    name: Bright
```

### More options

<details>
<summary>All the options</summary>

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `scenes` | list of entries | required | The scenes: `{ entity, name }` for each. Without `name` the scene's own name is used |
| `light` | light entity | none | The light the scenes belong to. Without it no scene is marked |
| `title` | text | Scenes | The word on the line |
| `icon` | icon | a chevron | The icon on the line |
| `accent` | color | warm orange | The color that marks the active scene |
| `show_count` | true / false | `true` | Show how many scenes there are |
| `expanded` | true / false | `false` | `true` shows the list open when the page loads |
| `animation` | true / false | `true` | `false` opens and closes the list at once, without the movement |
| `remember_open_as` | text | none | Remembers in this browser whether the list was left open. The value is any name you choose, such as `lounge-scenes`. Use a different one for each list |

</details>
