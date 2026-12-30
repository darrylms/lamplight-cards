# Climate controls

`lamplight-climate-controls`

This card puts the controls of a room's heating, air conditioner and fan on the dashboard. A popup isn't needed to change them.

[← Back to the README](../../README.md)

<p align="center">
  <img src="../images/climate-controls.png" alt="A lounge panel at 18.8 degrees, with a radiator heating to 20 degrees, an air conditioner that is off and a ceiling fan on Low" width="360">
</p>

## lamplight-climate-controls

### What it does

The card has a row for each device with its name, what it's doing and its target between a − and a + button. Tapping a name opens
the other settings of that device, like the mode or the fan speed. If a room has several TRVs then one row sets them all.

The rows are the same as in the room's popup. [Device rows](../climate/device-rows.md) explains them.

This is a row and not a panel so put it inside a [`lamplight-panel`](panel.md). It can be the only card in the panel or go below
the room's [`lamplight-climate`](climate.md) row. [Layouts for the climate controls](../climate/controls.md) has a config for both and for
the controls of the whole house.

### You need

- At least one device: a `climate` entity for the heating or the air conditioner, or a `fan` entity.
- Optional: the room's window sensors, for a note when a window is open while the room heats.

### Quick start

```yaml
type: custom:lamplight-panel
accent: marigold
light_style: accent
light_from: top-edge
heading:
  icon: mdi:thermometer
  label: Lounge
cards:
  - type: custom:lamplight-climate-controls
    area: lounge
    climate: climate.lounge_radiator
    air: climate.lounge_air_conditioner
    fan: fan.lounge_ceiling_fan
    windows: binary_sensor.lounge_window
```

Leave out the keys that your room doesn't need.

### More options

<details>
<summary>All the options</summary>

The device keys have the same meaning as on the room's popup, [`lamplight-climate-detail`](climate.md#lamplight-climate-detail). The
card needs at least one of `climate`, `zone`, `air` and `fan`.

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `climate` | climate entity or entry, or a list of them | none | The room's own heating: a thermostat or a TRV, or a list of the room's TRVs. Each one can be an entity or `{ entity, name }` |
| `zone` | climate entity or entry, or a list of them | none | The shared heating zone the room is in. One entity, `{ entity, name }` or a list. For a [ducted zone](../climate/quick-start.md#ducted-air-conditioning) add `unit` |
| `air` | climate entity or entry | none | The room's air conditioner: one entity, or `{ entity, name }` |
| `fan` | fan or climate entity, or entry | none | The room's fan: one entity, or `{ entity, name }` |
| `area` | Area name or ID | the Area of the room's devices | The room's Area in Home Assistant. Its temperature sensor is used to explain [why a room isn't heating](../climate/how-it-fits-together.md#differences-between-sensor-readings) |
| `temperature`, `humidity` | sensor entity or `device` | the Area's sensors | Only for [special cases](../climate/how-it-fits-together.md#special-cases): a sensor to use in place of the Area's, or `device` |
| `windows` | binary_sensor entity or a list of them | none | The room's window sensors, for the "Window open while heating" note |
| `open_window_minutes` | number | `2` | How long a window has to be open while the room heats before the note appears |
| `heating_color` | color | ember, `232,88,72` | The color of the word "Heating" |
| `cooling_color` | color | `78,152,255` | The color of the word "Cooling" |
| `send_delay_ms` | number | `1000` | How long the card waits after the last tap before it sends the target, in milliseconds |

</details>

The last four keys can also be [set once for the whole dashboard](../shared-settings.md).

### Without the extras

Without the `windows` key there's no note about an open window. A device that isn't in the config has no row.

The card doesn't show the room's temperature or its chart. Those are on the climate row and in the room's popup.

### Tips

- If the climate row is in the same panel then add `show_heating: false` to it. The heating is then only described once.
- For a panel that only has controls try `light_style: quiet`. It has a soft slate light and doesn't need an `accent`.
- To control several rooms from one panel use [`lamplight-house-climate`](house-climate.md#the-controls-on-the-panel) with
  `control: stepper`.
