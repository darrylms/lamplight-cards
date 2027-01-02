# Rooms

`lamplight-rooms`

Every room in your home on one card. It shows which rooms are lit, how warm they are and whether a
window is open.

[← Back to the README](../../README.md)

<p align="center">
  <img src="../images/rooms.png" alt="The rooms card, with three rooms lit and two dark" width="375">
</p>

## lamplight-rooms

### What it does

There is one row for each room. It has the room's icon and name, how many lights are on, the temperature
and humidity, and a toggle for all of its lights. The panel's light moves to the rooms that are
lit and the whole card gets brighter as more lights turn on. Tapping a row can open the room's page.

This card is already a panel so don't put it inside a `lamplight-panel`.

### What the card shows

On the left each room's icon is on a small tile in the room's own color. The line under the name
counts the lights: "dark", "lit", "both lit", "2 of 3 lit" or "all 4 lit". The humidity has its own
color. It's paler when the air is dry and a deeper blue when it's damp.

This is the same card twice. The first is late at night with everything off. The second is in the
evening with three rooms lit, a bedroom window open and a humid bathroom:

<p align="center">
  <img src="../images/rooms-states.png" alt="The rooms card twice: every room dark, then the lounge, study and bedroom lit, an open window counted on the bedroom row, and the bathroom at 74% humidity in deep blue" width="640">
</p>

As more lights turn on, a soft glow comes in from the left and spreads across the card. The glow counts
the lights in the config and not the bulbs inside them. A group with one bulb on counts the same as a
group with all of them on. A light under `extra_lights` counts as one more.

The toggle on the right works on the whole room. If any light in the room is on then a tap turns them all
off. If the room is dark then a tap turns them all on.

### You need

- A light or a light group for each room.
- Optional: a temperature and a humidity sensor for each room,
  [set in the room's Area](../climate/how-it-fits-together.md#room-temperature-source).
- Optional: the room's TRVs, the heating zone it's in or its air conditioner.

### Quick start

This example has two rooms. Add one block for each of your own.

```yaml
type: custom:lamplight-rooms
accent: marigold
heading:
  icon: mdi:home-outline
  label: Rooms
rooms:
  - name: Living room
    icon: mdi:sofa-outline
    accent: marigold
    light: light.living_room
    area: living_room
    tap_action:
      action: navigate
      navigation_path: /lovelace/living-room
  - name: Bedroom
    icon: mdi:bed-outline
    accent: rose
    light: light.bedroom
    area: bedroom
    tap_action:
      action: navigate
      navigation_path: /lovelace/bedroom
```

### More options

<details>
<summary>All the options</summary>

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `accent` | color | required | The color of the panel's light |
| `rooms` | list of entries | required | The rooms, top to bottom. See the next table |
| `heading` | group of keys | none | A small title at the top: `{ icon, label }` |
| `humidity_range` | list of two numbers: `[low, high]` | `[45, 65]` | The humidity number changes color between these two values, from the dry color to the damp one (%) |
| `humidity_colors` | list of three colors: `[dry, middle, damp]` | grey to blue | The three colors of the humidity number, for example `[sand, mint, denim]` |
| `side_bar_opacity` | list of two numbers, 0 to 1: `[dark, lit]`, or `false` | `[0.22, 0.60]` | How strong the thin bar on the left of each row is when the room is dark and when it's lit. Two strengths from 0 to 1, or `false` to hide the bar |
| `toggle_color`, `toggle_icon_color_on` | color | warm white | The color of the round toggle and of the icon inside it while a room is lit |
| `words` | group of keys | English | Your own words for the line about the lights: `{ none, one, both, all, some, unavailable }`. `{on}` and `{n}` are replaced by how many are lit and how many there are. For example `none: 'all off'` |
| `entities` | list of entities | the rooms' lights | The entities that move the panel's light. Most dashboards don't need this |

Plus all the panel keys, such as `light_style` and `theme`. See [The panel](panel.md#more-options).

Each room:

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `name` | text | required | Your word for the room |
| `light` | light entity | required | The room's light or light group |
| `icon` | icon | required | The room's icon |
| `accent` | color | required | The room's color |
| `extra_lights` | list of light entities | none | More lights that are not in the group. They count too |
| `area` | Area name or ID | the Area of the room's devices | The room's Area in Home Assistant, by its name or its ID. The row uses the temperature and humidity sensors [defined in the Area](../climate/how-it-fits-together.md#room-temperature-source). With no sensor and no device that measures the row shows "--" |
| `temperature`, `humidity` | sensor entity or `device` | the Area's sensors | Only for [special cases](../climate/how-it-fits-together.md#special-cases) |
| `climate` | climate entity or entry, or a list of them | none | The room's own TRVs or thermostat: one entity or a list |
| `zone` | climate entity or entry, or a list of them | none | The shared heating zone the room is in: one entity or a list. Don't put the same entity in both `climate` and `zone` |
| `air` | climate entity or entry | none | The room's air conditioner: one entity, or `{ entity, name }` |
| `tap_action` | [action](../option-types.md#actions) | none | What a tap does. Without it the row doesn't respond to a tap |
| `chips` | list of entries | none | Small counters on the line about the lights: `{ entities, icon, color, state }` for each. `state` is the state to count and is `on` by default. See the [example](#example-show-open-windows-on-the-rooms-row) |
| `chip_color`, `glow_color`, `side_bar_color` | color | the room's accent | A different color for the tile behind the icon, for the icon's glow or for the bar on the left |

</details>

### Example: show open windows on the room's row

A chip counts how many of its entities are on and hides when the count is zero. The
[Windows](windows.md#open-window-indicators) page shows the other cards that show an open
window.

```yaml
rooms:
  - name: Bedroom
    icon: mdi:bed-outline
    accent: rose
    light: light.bedroom
    chips:
      - entities:
          - binary_sensor.bedroom_window
        icon: mdi:window-open-variant
        color: window-open
```

Without the `color` key the chip is orange, which means that something needs attention.

### Example: show a running fan

A chip can also show that a fan was left on. The number is how many of the fans in `entities` are running:

```yaml
rooms:
  - name: Bedroom
    icon: mdi:bed-outline
    accent: rose
    light: light.bedroom
    chips:
      - entities:
          - fan.bedroom_ceiling_fan
        icon: mdi:fan
        color: 176,188,204
```

A fan on a smart plug works too. Use the plug's `switch` entity.

### Example: show which rooms are heating or cooling

If a room has its own TRVs or thermostat then specify them with the `climate` key. If it shares a heating
zone with other rooms then specify the zone with the `zone` key. Both work as they do on the
[climate row](climate.md#required-keys).

```yaml
rooms:
  - name: Bedroom
    icon: mdi:bed-outline
    accent: rose
    light: light.bedroom
    area: bedroom
    climate:
      - climate.bedroom_radiator
    zone: climate.upstairs
```

A small flame shows next to the temperature while the room is heating. A blue snowflake shows while it's
cooling. If the room is heated and cooled at the same time then one icon shows a flame and a snowflake
together. A TRV can also be open while its zone is resting. No heat is reaching the room then so there is
no flame.

The temperature is the one from the bedroom's Area. If the Area has no sensor then the TRV's reading is
used. With two or more TRVs the row shows their average. A room with only a `zone` shows the zone's
reading. A room sensor is more accurate because a TRV is attached to the radiator and can read one to three
degrees high while it's hot.

An air conditioner goes in the `air` key, the same as on the
[climate row](climate.md#required-keys):

```yaml
    air: climate.bedroom_air_conditioner
```

The target isn't on this card. It's on the climate row, in the room's popup and on the
[climate controls](climate-controls.md).

### Tips

- Use the same color for a room here, on its light rows and on its climate row.

