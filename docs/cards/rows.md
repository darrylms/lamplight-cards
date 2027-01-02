# Rows

`lamplight-row`

A row for the devices in a room that aren't lights, such as a plug, a fan or a window sensor, and for
scripts and scenes. Each row shows the current state and has one control.

[← Back to the README](../../README.md)

<p align="center">
  <img src="../images/row-kinds.png" alt="Three kinds of row: an air purifier, smart plugs with their wattage, and window contacts" width="375">
</p>

## lamplight-row

### What it does

A simple row with an icon, a name, a short status line and one control on the right. There are four
kinds:

| Kind | For | On the right |
|---|---|---|
| `toggle` | A switch or a plug | A toggle. With a power sensor the row shows the watts |
| `fan` | A fan or an air purifier | A toggle. The row shows the mode and the air quality |
| `run` | A script or a scene | A play button |
| `contact` | A door or window sensor (read only) | Its state and a battery mark when the battery is low |

Below is one of each. From the top they are a plug using 11 W, an air purifier on auto, a scene
that ran yesterday evening and an open window whose sensor battery is low. The
[Windows](windows.md#open-window-indicators) page shows the other cards that change when a
window opens.

<p align="center">
  <img src="../images/row-states.png" alt="Four rows: a modem plug on at 11 W; an air purifier on auto with clean air; a scene row that ran yesterday at 19:30, with a play button; and an open window with its battery at 22%" width="375">
</p>

### You need

- The entity for the row.

### Quick start

```yaml
type: custom:lamplight-panel
accent: cornflower
light_style: accent
heading:
  icon: mdi:power-socket-uk
  label: Plugs
cards:
  - type: custom:lamplight-row
    kind: toggle
    entity: switch.coffee_machine
    accent: cornflower
    power_sensor: sensor.coffee_machine_power
  - type: custom:lamplight-row
    kind: toggle
    entity: switch.router
    accent: cornflower
    confirm_off: true
```

### More options

<details>
<summary>All the options</summary>

Every kind:

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `kind` | choice | required | `toggle`, `fan`, `run` or `contact` |
| `entity` | entity | required | The entity |
| `accent` | color | required | The color of the icon tile |
| `name`, `icon` | text or [name parts](../how-it-works.md#names-and-icons), icon | from the entity | Your own words and icon. `name` can also use [name parts](../how-it-works.md#names-and-icons) |
| `tap_action` | [action](../option-types.md#actions) | open its details (`run`: nothing) | What a tap on the row does |

`toggle` and `fan`:

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `power_sensor` | sensor entity | none | A power sensor. The row shows the watts while it's on |
| `confirm_off` | true / false or group of keys | none | `true` asks before turning off. Or `{ title, text, confirm, dismiss }` for your own words |
| `side_bar_opacity` | list of two numbers, 0 to 1: `[off, on]`, or `false` | `[0.08, 0.60]` | How strong the thin bar on the left is when the device is off and when it's on. Two strengths from 0 to 1, or `false` to hide the bar |

`fan` only:

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `air_sensor` | sensor entity | none | A PM2.5 sensor. The row shows the air quality in words |
| `air_quality_limits` | list of numbers: `[12, 35, 55]` | `[12, 35, 55]` | The highest reading for each word except the last. With the defaults up to 12 is "clean", up to 35 is "fair", up to 55 is "poor" and above that is "very poor" |
| `air_quality_labels` | list of text: `[clean, fair, poor]` | clean, fair, poor, very poor | Your own words, from the cleanest air to the worst. There has to be one more word than there are limits |
| `filters` | list of entries | none | The filters: `{ entity, name, job }` for each. `entity` is a sensor for the life that's left in %. `job` says what the filter needs at the end of it: `clean` or `replace` |
| `filter_alert_level` | number, 0 to 100 | `20` | At or below this % the row says what to do, like "replace the filter" |

`contact` only:

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `icon_on` | icon | `icon` | The icon when the sensor is on (open) |
| `icon_unknown` | icon | a question mark | The icon when the state is unknown |
| `battery_sensor` | sensor entity | none | The sensor's battery. A mark shows at 39% or less |

</details>

### Tips

- Use the `confirm_off` key on a device that shouldn't be switched off by accident, like the router. The
  row doesn't ask when it's turned back on.
- A `run` row on a scene shows when the scene was last used.
- Some rows have a popup of their own. See [Smart plugs](smart-plugs.md), the [air
  purifier](popups.md#lamplight-purifier-detail) and [Windows](windows.md).
