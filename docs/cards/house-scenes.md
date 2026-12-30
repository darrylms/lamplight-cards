# House scenes

`lamplight-routines`

This card shows your everyday routines (Morning, Evening, Good night and so on) as a row of lamps.
Tapping a lamp runs its routine. The lamp stays lit while the lights still match what the routine
set.

[← Back to the README](../../README.md)

<p align="center">
  <img src="../images/house-scenes.png" alt="The house scenes as backlit icons, with Morning lit" width="375">
</p>

## What it does

Each routine is a script. The card shows it as a lamp with its name underneath. The lamp glows in its
color while the scenes it set are still in place. If some of those lights are changed by hand then the
lamp dims and a short line under the name shows how much of the routine is still set.

The lamps can be placed along a curved path through the day or in a grid. The path is the default.
Each routine on it is a glass lamp. The lamps rise from Morning to Evening and go down again towards
Bedtime. The names are below the horizon.

<p align="center">
  <img src="../images/house-scenes-path.png" alt="The house scenes as glass lamps on a curved path over a horizon, from Morning on the left to Bedtime on the right, with Morning lit" width="375">
</p>

In the grid (`layout: grid`) each lamp can be a backlit line icon, like the picture at the top, or a
glass orb with `lamp_style: orb`. There is an orb for every palette color except the four for waste
bins. A color written as numbers, like `250,152,30`, has no orb and shows an error.

<p align="center">
  <img src="../images/house-scenes-orbs.png" alt="The same house scenes as glass orbs, with Morning lit purple and the other four orbs dim" width="375">
</p>

## You need

- A script for each routine.
- Optional, for the lamps to light up: the scenes each routine sets, and the light each scene
  changes.

> [!IMPORTANT]
> The card compares the brightness of each light with the brightness in the scene. Philips Hue scenes
> report a brightness. Scenes from some other integrations don't. The lamp never lights up for those
> and there is no error.

## Quick start

A grid of backlit icons:

```yaml
type: custom:lamplight-panel
accent: honey
light_style: 'off'
heading:
  icon: mdi:home-lightbulb-outline
  label: House scenes
cards:
  - type: custom:lamplight-routines
    layout: grid
    lamp_style: icon
    routines:
      - entity: script.good_morning
        accent: honey
        rooms:
          - scene: scene.living_room_bright
            light: light.living_room
      - entity: script.good_night
        accent: periwinkle
        rooms:
          - scene: scene.living_room_relax
            light: light.living_room
```

Each routine takes its name and icon from its script. To change them add the `name` and `icon` keys.

## Buttons under the scenes

In the pictures the row of buttons under the lamps is a second card in the same panel. It's a
[`lamplight-chips`](chips.md) card. A slightly darker strip and a thin line separate the chips from
the routines.

Add it to `cards` in the panel under the routines:

<details>
<summary>Show the YAML (38 lines)</summary>

```yaml
type: custom:lamplight-panel
accent: honey
light_style: 'off'
heading:
  icon: mdi:home-lightbulb-outline
  label: House scenes
cards:
  - type: custom:lamplight-routines
    layout: grid
    lamp_style: icon
    routines:
      - entity: script.good_morning
        accent: honey
      - entity: script.good_night
        accent: periwinkle
  - type: custom:lamplight-chips
    months: [11, 12, 1]
    chips:
      - entity: script.christmas_evening
        name: Christmas evening
        icon: mdi:pine-tree
        icon_color: '#62be85'
      - entity: script.christmas_lights_off
        name: Christmas off
        icon: mdi:lightbulb-off-outline
      - name: All lights off
        icon: mdi:lightbulb-group-off-outline
        months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
        tap_action:
          action: perform-action
          perform_action: light.turn_off
          target:
            entity_id: all
        confirm:
          title: Turn off all the lights?
          text: Every light in the house will be switched off.
          confirm: Turn off
          dismiss: Keep them on
```

</details>

Tapping a script or scene chip runs it. Any other chip opens the details of its entity unless it has its
own `tap_action`, like the **All lights off** chip above.

### Showing buttons only in some months

The `months` key is a list of month numbers from 1 for January to 12 for December. A chip only shows in
the months on its list. The other chips move together so that there is no gap.

The `months` key can go in two places:

- **On the whole card**, under `type`. Every chip follows it unless it has a list of its own.
- **On one chip.** The chip's own list takes priority over the card's list. They aren't added
  together.

In the example above the card has `[11, 12, 1]` so the two Christmas chips show from November to
January. The **All lights off** chip lists all twelve months so it shows all year. If no chip is in its
months then the whole strip is hidden, including the line.

The months don't have to be in order or next to each other. For example `[12, 1, 2]` is winter and
`[6, 7, 8]` is summer. The card takes the month from the device it's showing on. A new month starts at
midnight without a reload.

### Ask for confirmation

With the `confirm` key a chip asks for confirmation. A tap opens a small dialog. The action only runs after a tap on
the confirm button.

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `title` | text | required | The question at the top, for example "Turn off all the lights?" |
| `text` | text | none | A line under the question that says what will happen |
| `confirm` | text | `Turn off` | The words on the red button that runs the action |
| `dismiss` | text | `Cancel` | The words on the button that cancels it |

The dismiss button is already selected. A tap outside the dialog, the back gesture and the Escape key
also cancel the action.

Use the `confirm` key for an action that is hard to undo, such as turning off all the lights in the
house.

The [Chips](chips.md) page has all the chip settings.

## More options

<details>
<summary>All the options</summary>

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `routines` | list of entries | required | The routines, in the order of the day. See the next table |
| `layout` | choice | `path` | `path` (a curve through the day) or `grid` (rows of lamps) |
| `lamp_style` | choice | `glass` | `glass` (a glass lamp), `icon` (a backlit line icon) or `orb` (a glass orb). `icon` and `orb` need `layout: grid` |
| `columns` | number | `3` | The lamps in each row of the grid |
| `lit_lamps` | choice | `all` | `one` only lights the routine that is most fully set |
| `light_spill` | true / false | `false` | `true` lets the lit icon's light spread softly across the card. Only with `lamp_style: icon` |
| `brightness_tolerance` | number, 0 to 255 | `3` | How far a light's brightness can be from the scene's and still count as set. Home Assistant's brightness goes from 0 to 255 so `3` is about 1% |

Each routine:

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `entity` | script entity | required | The script. A tap runs it |
| `accent` | color | required | The lamp's color. A [palette name](../styling.md#colors-by-name) also gives the matching glow and glass |
| `name`, `icon` | text or [name parts](../how-it-works.md#names-and-icons), icon | from the script | Your own words and icon. `name` can also use [name parts](../how-it-works.md#names-and-icons) |
| `rooms` | list of entries | none | The scenes this routine sets: `{ scene, light }` for each |
| `glow_color` | color | from the accent | The color of the lamp's glow |
| `glass_color` | color | from the accent | The color of the glass while the lamp isn't lit |
| `glass_tint` | number, 0 to 1 | from the accent | How strongly the unlit glass is colored, from 0 to 1 |
| `lamp_height` | number | built in | On the path, the position of the lamp in pixels from the top |
| `tap_action` | [action](../option-types.md#actions) | run the script | Any Home Assistant action |

</details>

## Without the extras

Without the `rooms` key a lamp never lights up. A tap still runs the routine.

## Tips

- Put the card in a panel with `light_style: 'off'` because the lamps have their own light.
- Two routines can set the same scene so two lamps can be lit at once. To only light one of them use
  `lit_lamps: one`.
- The `orb` style works with any palette color except the four for waste bins (`grape`, `mustard`,
  `bluebell` and `mint`).
