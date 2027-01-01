# Windows

`lamplight-window-strip` · `lamplight-windows-detail`

A small panel for the bottom of your main view and popups with the details. They show whether a window is
open and what the weather is like outside.

[← Back to the README](../../README.md)

<p align="center">
  <img src="../images/windows-house-day.png" alt="The whole-home windows popup on a sunny afternoon: sunlight falls through the window, one window is open, and it will stay dry until 21:00" width="375">
</p>

## Open window indicators

An open window shows on every card that has its sensor. The pictures below show the bedroom's left
window 35 minutes after it was opened on a cold morning. In order:

1. On the [rooms card](rooms.md) a small blue window chip counts it on the bedroom row.
2. In the bedroom's Windows panel the window's [row](rows.md) turns blue and says "open".
3. In the bedroom's windows popup the window is open in the picture with a soft blue light in the
   gap. The popup says "1 open", since when and how cold it feels.
4. On the main view the small windows panel lights up blue and shows "1 open" with the window's name. A
   small pill warns about the cold as well.
5. The whole-home popup shows the window's name in its first line with the same warning.

<p align="center">
  <img src="../images/windows-everywhere-1.png" alt="The bedroom row on the rooms card, with a window count of 1" width="300">
  <img src="../images/windows-everywhere-2.png" alt="The bedroom Windows panel, with the left window row in blue and open" width="300">
  <img src="../images/windows-everywhere-3.png" alt="The top of the bedroom windows popup: a soft blue light in the open window, 1 open, and a cold band" width="300">
  <img src="../images/windows-everywhere-4.png" alt="The window strip, lit blue, with 1 open, the window name and a cold pill" width="300">
  <img src="../images/windows-everywhere-5.png" alt="The top of the whole-home windows popup, naming the bedroom left window, with the same cold band" width="300">
</p>

All five go back to normal when the window is closed.

> [!IMPORTANT]
> Each of these cards has its own list of windows. Add a new window sensor to every card that should
> show it. A card without the sensor doesn't show the window and there is no error.

## Putting it together

### Every window in the home

The small windows panel opens a popup called `#windows`. Put this popup on the same view. In this
example the panel is beside the [small batteries panel](batteries.md) in a
[`lamplight-strips`](panel.md#lamplight-strips) card:

<details>
<summary>Show the YAML (36 lines)</summary>

```yaml
- type: custom:lamplight-strips
  cards:
    - type: custom:lamplight-battery-strip
    - type: custom:lamplight-window-strip
      weather: weather.home
      rooms:
        - name: Bedroom
          windows:
            - entity: binary_sensor.bedroom_window
        - name: Kitchen
          windows:
            - entity: binary_sensor.kitchen_window
- type: custom:lamplight-popup
  hash: '#batteries'
  title: Batteries
  icon: 'lamp:battery'
  accent: '78,200,130'
  header_art: live
  cards:
    - type: custom:lamplight-batteries
- type: custom:lamplight-popup
  hash: '#windows'
  title: Windows
  icon: 'lamp:window'
  accent: window-open
  header_art: live
  cards:
    - type: custom:lamplight-windows-detail
      weather: weather.home
      rooms:
        - name: Bedroom
          windows:
            - entity: binary_sensor.bedroom_window
        - name: Kitchen
          windows:
            - entity: binary_sensor.kitchen_window
```

</details>

If you only want windows then leave out the batteries panel and its popup.

### The windows of one room

A room's windows are [`lamplight-row`](rows.md) cards that open the room's own popup. Put both on the room's page:

```yaml
- type: custom:lamplight-panel
  accent: rose
  light_style: accent
  heading:
    icon: mdi:window-closed-variant
    label: Windows
  cards:
    - type: custom:lamplight-row
      kind: contact
      entity: binary_sensor.bedroom_window
      icon: mdi:window-closed
      icon_on: mdi:window-open
      accent: window-open
      tap_action:
        action: navigate
        navigation_path: '#bedroom-windows'
- type: custom:lamplight-popup
  hash: '#bedroom-windows'
  heading: Bedroom
  title: Windows
  icon: 'lamp:window'
  accent: window-open
  header_art: live
  cards:
    - type: custom:lamplight-windows-detail
      weather: weather.home
      windows:
        - entity: binary_sensor.bedroom_window
```

## lamplight-window-strip

### What it does

A small panel with a window drawn in the corner. It shows how many windows are open ("2 open") and which
ones. When a window is open the right-hand side of the drawing swings out and the light turns sky blue.
When they're all closed the panel shows "None opened today" or the time the last window was closed.

With a weather entity a small round pill with an icon appears next to the number when a window is open
and rain, cold or a weather warning is expected. Tapping the panel opens `#windows`.

<p align="center">
  <img src="../images/strips.png" alt="The battery strip and the window strip side by side" width="375">
</p>

### You need

- A contact sensor for each window.
- Optional: a weather entity, for the weather pill.

### Quick start

```yaml
type: custom:lamplight-window-strip
rooms:
  - name: Bedroom
    windows:
      - entity: binary_sensor.bedroom_window
  - name: Study
    windows:
      - entity: binary_sensor.study_window
```

### More options

<details>
<summary>All the options</summary>

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `rooms` | list of entries | required | The rooms and their windows: `{ name, windows: [{ entity, name }] }` |
| `weather` | weather entity | none | A weather entity with an hourly forecast, for the pill |
| `warning_sensor`, `warning_count_sensor` | sensor entity | none | Weather warning sensors. See [Weather sensors](../weather-sensors.md) |
| `outlook_hours` | number | `6` | How many hours ahead to look for bad weather |
| `cold_below` | number | `12` °C (`53.6` °F) | It counts as cold when it feels this cold or colder. In your system units |
| `rain_above` | number, 0 to 100 | `40` | It counts as rain when the chance is this high or higher (%) |
| `tap_action` | [action](../option-types.md#actions) | open `#windows` | What a tap does |

</details>

### Without the extras

Without the `weather` key there is no pill. Without a window's `name` the sensor's name is used.

## lamplight-windows-detail

### What it does

This is the body of a windows popup. There are two kinds: one for a single room and one for the
whole home.

### For a single room

With the `windows` key the popup shows whether a window in the room is open and since when. An open
window moves to the top of the list. Below that, "Last 7 days" shows whether a window was open after
dark, how long one has been open today and how long one is usually open on a day when it's used.

A note appears when a window was left open after dark or has been open longer than
usual.

<p align="center">
  <img src="../images/windows-room-day.png" alt="The bedroom windows popup by day, twice: all closed on a sunny morning, and the left window open on a mild afternoon with the sun in the panes and a soft blue light in the gap" width="560">
</p>

This is the bedroom popup after dark, four times. At the top left everything is closed. At the top
right one window is open on a mild evening. At the bottom left the same window is open with rain
expected overnight. At the bottom right it's open during an amber wind warning.

<p align="center">
  <img src="../images/windows-room-states.png" alt="The bedroom windows popup four times: all closed; one window open on a mild evening with no weather band; open with a band saying rain from 01:00; and open with an amber wind warning band" width="560">
</p>

### For the whole home

With the `rooms` key the popup lists every window by room with how many are open in each. When they are
all closed it says so for the day, for example "None opened today". When a window is open the first line
shows its name. In good weather the line adds how long it will stay dry.

<p align="center">
  <img src="../images/windows-house-day-states.png" alt="The whole-home windows popup by day, twice: all closed in the sunshine, and one window open with a band saying rain from 16:00" width="560">
</p>

These are the same four evening states for the whole home:

<p align="center">
  <img src="../images/windows-house-states.png" alt="The whole-home windows popup four times: all closed; the lounge left window open on a mild evening, dry until 05:00; open with a cold band; and open with an amber wind warning band" width="560">
</p>

### The weather in the window popups

The picture at the top of a windows popup shows the weather outside.

The whole-home popup shows a room with a tree outside the window. In sunny weather the sun shines
through the leaves and onto the floor. The light turns golden near sunset. On a grey day there's
no sun and the room is soft and dim. Rain leaves drops on the glass, fog mists the panes and snow
settles on the sill. On a clear night the moon shows through the leaves in its real phase.

<p align="center">
  <img src="../images/window-weather-house.png" alt="The top of the whole-home windows popup three times: sun through the leaves on a clear day, raindrops on the glass and a dim grey room when it rains, and the moon through the leaves on a clear night" width="760">
</p>

A room's popup shows the sky through the window panes. When it's clear or partly cloudy the sun is
visible and its light comes through the window onto the floor. After dark the moon replaces it in its
real phase and the light turns a pale blue. Under cloud or fog there's no sun or moon and the light is
soft and grey.

An open window swings outwards in the picture and a soft blue light fills the gap. In a room's popup this
identifies the open window by day or by night. The whole-home popup has one window in its picture, which
opens when any window in the home is open.

<p align="center">
  <img src="../images/window-weather-room.png" alt="The top of the bedroom windows popup three times: a clear day with the sun in the window, a cloudy day, and a clear night with the moon" width="760">
</p>

If a window is open and rain, snow, cold or a weather warning is expected then a weather band appears,
as in the pictures above.

### You need

- A contact sensor for each window.
- Optional: a weather entity, for the band.
- Home Assistant's history, for "since when", "after dark" and "longer than usual".

### Quick start

See [Putting it together](#putting-it-together) for one room and for the whole home.

### More options

<details>
<summary>All the options</summary>

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `windows` | list of entries | required for one room | The room's windows: `{ entity, name, battery_sensor }` for each |
| `rooms` | list of entries | required for the whole home | `{ name, windows: [{ entity, name, long_name, battery_sensor }] }`. `long_name` is the name in a sentence, for example "bedroom left" |
| `weather` | weather entity | none | A weather entity with an hourly forecast, for the band |
| `warning_sensor`, `warning_count_sensor` | sensor entity | none | Weather warning sensors. See [Weather sensors](../weather-sensors.md) |
| `outlook_hours` | number | `6` | How many hours ahead to look |
| `cold_below` | number | `12` °C (`53.6` °F) | It counts as cold when it feels this cold or colder. In your system units |
| `rain_above` | number, 0 to 100 | `40` | The chance of rain in % that counts as rain |
| `sun_entity` | sun entity | `sun.sun` | The sun, for "after dark" (one room only) |
| `history_days` | number | `7` | How many days the history covers, including today (one room only) |
| `accent` | color | `window-open` | The "open" color |

</details>

### Without the extras

Without the `weather` key there is no band. To leave out "after dark" set `sun_entity: null`. A window's
battery only shows when it's at 39% or less.

### Tips

- "After dark" runs from sunset for 12 hours.
- Two windows open together for an hour count as one hour for the room.
- The window pictures are in the `lamplight-windows/` folder. If it's missing then the popup draws its
  own.
