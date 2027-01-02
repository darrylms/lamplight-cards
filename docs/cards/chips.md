# Chips

`lamplight-chips`

A row of small buttons for common actions, like a scene for the evening or turning off every light. The
row can go at the bottom of a panel or in a panel of its own.

[← Back to the README](../../README.md)

<p align="center">
  <img src="../images/chips.png" alt="Three chips at the bottom of the House Scenes panel: Christmas evening, Christmas off and All lights off" width="375">
</p>

## lamplight-chips

### What it does

A row of chips that run a scene or a script or open the details of a device. A chip can be set to
only show in certain months, for example a heating chip in winter.

### You need

- The scenes, scripts or devices you want to run.

### Quick start

```yaml
type: custom:lamplight-chips
chips:
  - entity: scene.living_room_relax
  - entity: scene.living_room_bright
  - entity: script.good_night
```

Each chip takes its name and icon from its entity. Tapping a scene or script chip runs it. Any other
chip opens the details of its entity.

### On its own

The chips can also go anywhere on a view. Put them in their own `lamplight-panel` with no heading. The
panel puts a frame around the row so that it matches the other cards.

```yaml
type: custom:lamplight-panel
accent: denim
light_style: 'off'
cards:
  - type: custom:lamplight-chips
    chips:
      - entity: scene.living_room_relax
      - entity: script.good_night
```

<p align="center">
  <img src="../images/chips-alone.png" alt="Three chips in a panel of their own, with a rounded frame" width="375">
</p>

Without the panel the chips are on a plain strip with square edges and a line along the top.

### More options

<details>
<summary>All the options</summary>

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `chips` | list of entries | required | The chips. See the next table |
| `label` | text | none | A small title in capitals above the chips |
| `months` | list of numbers, 1 to 12: `[11, 12, 1]` | all year | The months the whole strip shows, as numbers: `[11, 12, 1, 2, 3]` is November to March |
| `full_width` | true / false | `false` | `true` spreads the chips across the whole row |
| `raised` | true / false | `false` | `true` gives the chips a stronger border and a soft shadow |

Each chip:

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `entity` | entity | required, unless `tap_action` says what to do | The scene, script or device |
| `name`, `icon` | text or [name parts](../how-it-works.md#names-and-icons), icon | from the entity | Your own words and icon. `name` can also use [name parts](../how-it-works.md#names-and-icons) |
| `icon_color` | color | soft white | The icon's color: numbers or a [palette name](../styling.md#colors-by-name) |
| `tap_action` | [action](../option-types.md#actions) | run it or open its details | Any Home Assistant action |
| `months` | list of numbers, 1 to 12: `[11, 12, 1]` | the strip's months | The months this chip shows |
| `confirm` | group of keys | none | Ask before running: `{ title, text, confirm, dismiss }`. `title` is required |

</details>

### Example: a chip that asks for confirmation

```yaml
type: custom:lamplight-chips
label: Whole home
chips:
  - name: All lights off
    icon: mdi:lightbulb-group-off
    tap_action:
      action: perform-action
      perform_action: light.turn_off
      target:
        entity_id: all
    confirm:
      title: Turn off every light?
      text: This turns off all the lights in the home.
      confirm: Turn off
      dismiss: Cancel
```

### Without the extras

A chip isn't shown outside its months. If that leaves no chips then the whole row is hidden and there is
no gap.
