# Rooms

`lamplight-rooms`

Every room in your home on one card, which usually goes at the top of your main view. You can see
which rooms are lit, how warm they are and whether a window is open.

[← Back to the README](../../README.md)

<p align="center">
  <img src="../images/rooms.png" alt="The rooms card, with three rooms lit and two dark" width="375">
</p>

## lamplight-rooms

### What it does

There is one row for each room, with its icon and name, how many lights are on, the temperature and
humidity, and a toggle for all of its lights. The panel's light gathers around the rooms that are
lit, and the whole card gets brighter as more lights come on. Tap a row to go to the room's page.

This card is already a panel, so don't put it inside a `lamplight-panel`.

### What you'll see

On the left, each room's icon is on a small tile in the room's own color. The line under the name
counts the lights: "dark", "lit", "both lit", "2 of 3 lit" or "all 4 lit". The humidity has its own
color, which is paler when the air is dry and a deeper blue when it's damp.

This is the same card twice. The first is late at night with everything off. The second is in the
evening, with three rooms lit, a bedroom window open and a steamy bathroom:

<p align="center">
  <img src="../images/rooms-states.png" alt="The rooms card twice: every room dark, then the lounge, study and bedroom lit, an open window counted on the bedroom row, and the bathroom at 74% humidity in deep blue" width="640">
</p>

As you turn on more lights, a soft glow comes in from the left and spreads across the card. With
everything off, that glow isn't there. It counts the lights you list, not the bulbs inside them, so a
group with one bulb on counts the same as a group with all of them on. A light under `extra_lights`
counts as one more.

The toggle on the right works on the whole room. If anything in the room is on, a tap turns it all
off. If the room is dark, a tap turns everything on. You never end up with half the lights on and
half off.

### You need

- A light or a light group for each room.
- Optional: a temperature and a humidity sensor for each room.
- Optional: the room's radiator valves, or the heating zone it's in.

### Quick start

Start with two rooms and add the rest once those look right. This is the longest configuration in
Lamplight, so you don't want to have to type it all out twice.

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
    temperature: sensor.living_room_temperature
    humidity: sensor.living_room_humidity
    tap_action:
      action: navigate
      navigation_path: /lovelace/living-room
  - name: Bedroom
    icon: mdi:bed-outline
    accent: rose
    light: light.bedroom
    temperature: sensor.bedroom_temperature
    humidity: sensor.bedroom_humidity
    tap_action:
      action: navigate
      navigation_path: /lovelace/bedroom
```

### More options

<details>
<summary>All the options</summary>

| Key | Default | What it does |
|---|---|---|
| `accent` | required | The color of the panel's light |
| `rooms` | required | The rooms, top to bottom. See the next table |
| `heading` | none | A small title at the top: `{ icon, label }` |
| `humidity_range` | `[45, 65]` | The dry and damp ends of the humidity color |
| `humidity_colors` | three blues | The humidity color: dry, middle, damp |
| `side_bar_opacity` | `[0.22, 0.60]` | The thin bar on the left of each row, when the room is dark and when it is lit. `false` hides it |
| `toggle_color`, `toggle_icon_color_on` | warm white | The lit toggle and its icon |
| `words` | built in | The words on the lights line |
| `entities` | the rooms' lights | What moves the light. You rarely need this |

Plus all the panel keys, such as `light_style` and `theme`. See [The panel](panel.md#more-options).

Each room:

| Key | Default | What it does |
|---|---|---|
| `name` | required | Your word for the room |
| `light` | required | The room's light or light group |
| `icon` | required | The room's icon |
| `accent` | required | The room's color |
| `extra_lights` | none | More lights that are not in the group. They count too |
| `temperature`, `humidity` | none | The room's sensors. In a room with `climate` or `air` you can leave them out and the row uses [the ones you picked for the area](../climate/how-it-fits-together.md#which-temperature-a-room-shows), or what the devices read. Otherwise it shows "--" |
| `climate` | none | The room's own valves or thermostat: one entity or a list |
| `zone` | none | The shared heating zone the room is in: one entity or a list. Don't put the same entity in both |
| `air` | none | The room's air conditioner: one entity, or `{ entity, name }` |
| `tap_action` | none | What a tap does. Without it, the row doesn't respond to a tap |
| `chips` | none | Small counters on the lights line. See the example below |
| `chip_color`, `glow_color`, `side_bar_color` | the room's accent | Fine-tune the room's colors |

</details>

### Example: show open windows on the room's row

A chip counts how many of its entities are on and hides when the count is zero. It's one of the
places where you'll see an open window. The others are on the
[Windows](windows.md#one-open-window-everywhere-it-matters) page.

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

If you don't set a `color`, the chip is orange, which means "needs a look".

### Example: show which rooms are heating or cooling

Does a room have its own valves or thermostat? Add them with `climate`. If it shares a heating zone
with other rooms, name the zone with `zone`. Both work as they do on the
[Climate row](climate.md#a-room-with-its-own-heating).

```yaml
rooms:
  - name: Bedroom
    icon: mdi:bed-outline
    accent: rose
    light: light.bedroom
    humidity: sensor.bedroom_humidity
    climate:
      - climate.bedroom_radiator
    zone: climate.upstairs
```

You'll see a small flame next to the temperature while the room is heating, or a blue snowflake while
it's cooling. The rest of the time there's no mark at all. A valve can also be open while its zone is
resting. No heat is reaching the room then, so you won't see a flame.

There's no `temperature` in this example, so the number comes from the sensor you picked for the area in Home
Assistant. If you haven't picked one it comes from the valve. With two or more valves
you get their average, and a room with only a `zone` shows the zone's reading. It's better to add a room
sensor if you have one though. A valve sits right on the radiator and can read a degree or three high
while it's hot.

An air conditioner goes in `air`, the same as on the [Climate row](climate.md#a-room-with-an-air-conditioner):

```yaml
    air: climate.bedroom_air_conditioner
```

The target isn't on this card. Tap the row and you'll find it on the room's page.

### Tips

- Use the same color for a room everywhere, meaning here, on its light rows and on its climate row.

