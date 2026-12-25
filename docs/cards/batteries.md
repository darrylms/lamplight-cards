# Batteries

`lamplight-battery-strip` · `lamplight-batteries`

A small panel for the bottom of your main view and a popup with the details. They show which battery needs
changing next.

[← Back to the README](../../README.md)

<p align="center">
  <img src="../images/batteries-popup.png" alt="The batteries popup, sorted into worth noticing and fine" width="375">
</p>

## Putting it together

The small panel opens a popup called `#batteries`. Put this popup on the same view:

```yaml
- type: custom:lamplight-battery-strip
- type: custom:lamplight-popup
  hash: '#batteries'
  title: Batteries
  icon: 'lamp:battery'
  accent: '78,200,130'
  header_art: live
  cards:
    - type: custom:lamplight-batteries
```

The small batteries panel fits beside the small windows panel in a
[`lamplight-strips`](panel.md#lamplight-strips) card. The
[Windows](windows.md#putting-it-together) page has the config for both.

## lamplight-battery-strip

### What it does

A small panel with a battery drawn in its corner. It shows your lowest battery level in large type
("46% lowest") and the name of that battery. The drawing fills to the same level in the color of its
band. The panel's light drops as the charge does. If a battery needs replacing, the number turns orange
and the line below identifies which one. Tapping the panel opens `#batteries`.

<p align="center">
  <img src="../images/battery-strip.png" alt="The batteries panel: the Lounge dimmer is the lowest at 32%, and the battery drawing is filled to the same level" width="186">
</p>

### You need

- Nothing. The card finds your batteries by itself.

### Quick start

```yaml
type: custom:lamplight-battery-strip
```

### More options

<details>
<summary>All the options</summary>

The same keys as [`lamplight-batteries`](#lamplight-batteries), plus:

| Key | Default | What it does |
|---|---|---|
| `tap_action` | open `#batteries` | What a tap does |

</details>

> [!IMPORTANT]
> The small panel and the popup don't share their settings. Use the same `exclude`, `names` and
> `thresholds` for both so that both show the same lowest battery.

## lamplight-batteries

### What it does

This is the body of the `#batteries` popup. It finds every battery sensor in Home Assistant and
sorts them into Replace soon, Worth noticing and Fine. Full batteries are in a collapsed list at the end to
keep the popup short. The header shows the batteries themselves, each filled to its level.

### You need

- Nothing. Every sensor with the battery device class is included.

### Quick start

```yaml
type: custom:lamplight-batteries
```

### More options

<details>
<summary>All the options</summary>

| Key | Default | What it does |
|---|---|---|
| `exclude` | none | Batteries to leave out, for example a phone that reports its battery |
| `names` | from the sensor | Better names: `{ entity_id: { name, model, short } }`. `short` is used where space is limited |
| `categories` | the model | A word for each model, for the collapsed list: `{ "Hue dimmer switch": dimmer }` |
| `thresholds` | `{ replace_soon: 20, worth_noticing: 39, fine: 99 }` | Where each band ends, in % |

</details>

### Example: your own names

```yaml
type: custom:lamplight-batteries
exclude:
  - sensor.my_phone_battery_level
names:
  sensor.bedroom_dimmer_battery:
    name: Bedroom dimmer
    model: Hue dimmer switch
categories:
  Hue dimmer switch: dimmer
```

### Without the extras

Without the `names` key each battery shows the name of its device, for example "Bedroom dimmer". A
battery that isn't part of a device uses its own name without the word "Battery" at the end.

### Tips

- The battery of a window sensor also shows on its window row at 39% or less. See
  [Windows](windows.md).
