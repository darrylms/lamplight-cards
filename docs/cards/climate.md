# Room climate

`lamplight-climate` · `lamplight-climate-detail`

These cards show how warm a room is, how damp it is and whether it feels comfortable. The popup
explains the last day in plain words.

[← Back to the README](../../README.md)

<p align="center">
  <img src="../images/climate-row.png" alt="Climate rows that read Cool, Comfortable and Warm" width="375">
</p>

## lamplight-climate

### What it does

A row with the current temperature and a comfort word below it. On the right are the humidity and the range of the
temperature in the last 24 hours, like "17.7–20.2° last 24 h". A soft wave along the bottom in the room's color shows the
same 24 hours. It's faint at the start and gets brighter towards the current time.

The comfort word uses the humidity as well as the temperature. Between 18° and 25° (64° and 77° in Fahrenheit) with normal
humidity it says "Comfortable" in green. Colder is "Cool" and hotter is "Warm". If the temperature is fine but the air is
humid (70% or more) or dry (under 40%) then it says "Humid" or "Dry". If neither is fine it says both, like "Cool and
humid".

This is a row and not a panel so put it inside a [`lamplight-panel`](panel.md).

### Which keys does the room need?

Start with the room's `area`. The other keys depend on what heats or cools the room. [Climate systems](../climate/README.md) has a
table to find your home and the [quick start](../climate/quick-start.md) has the config for each one.

| Key | What goes in it |
|---|---|
| `climate` | The room's own heating: its thermostat, its TRV or a list of TRVs |
| `zone` | A heating zone that the room shares with other rooms, like Upstairs. For a ducted system it's the room's zone |
| `air` | The room's air conditioner |

Use the same keys on the row, on the room's popup and on the [climate controls](climate-controls.md). A room where one thermostat
heats the whole house only needs the `area` key.

### The line below the comfort word

With a `climate`, `zone` or `air` key the row has a small line that shows what the heating or the air conditioner is doing. While the
room heats it has a flame and the target in ember, like "20.5° Heating". While the room cools it has a snowflake and the target in
blue. When nothing is running the line says "Set to 20.5°" in grey. It's hidden if every device is off.

<p align="center">
  <img src="../images/climate-lines.png" alt="Four climate rows: 20.5° Heating with a flame, Set to 20° in grey, 19–21° Heating for two TRVs, and Set to 20–24° for a range at rest" width="720">
</p>

- Two TRVs with different targets show both ends, like "19–21° Heating".
- A device that regulates the temperature within a range only shows the target it's working to, like "20° Heating". At rest it shows
  the range: "Set to 20–24°".
- When a shared zone heats the room its name replaces the word "Heating", like "20.5° Upstairs". The number is the target and not the
  temperature upstairs.
- A room in two zones shows the name of the one that's heating. If both are heating it says "Both zones". When nothing is heating it
  shows the target of the first zone in the list.
- A TRV can be open while its zone rests. No heat reaches the room then so there's no flame.
- In a room with heating and an air conditioner the line shows both. An amber triangle appears if one has heated while the other cooled for
  [10 minutes](../climate/how-it-fits-together.md#heating-and-cooling-at-the-same-time).

An air conditioner can also dry the air or only move it. The last room in this picture has no temperature sensor and its air
conditioner doesn't measure the temperature. The row shows what the air conditioner is doing instead.

<p align="center">
  <img src="../images/ac-rows.png" alt="Four climate rows: one that dries and stops at 18 degrees, one in Fan only, one with its vent closed, and one with no temperature reading that says Cooling" width="720">
</p>

A long line wraps onto a second line. With `show_heating: false` the line is hidden.

### Changing the target

This row only shows the target. It can be changed in the room's popup or with a [`lamplight-climate-controls`](climate-controls.md)
card below the row. [Where the controls go](../climate/controls.md) has a config for each.

### You need

- An Area in Home Assistant with a temperature sensor [defined in its settings](../climate/how-it-fits-together.md#which-temperature-a-room-shows). A device in `climate`, `zone` or
  `air` that measures the temperature works too.
- Optional: a humidity sensor, defined in the same place.
- Optional: the room's heating zone, TRVs or air conditioner. A fan isn't one of this card's options.
  [A room with a fan](../climate/quick-start.md#a-room-with-a-fan) shows where it goes.
- Home Assistant's history (the recorder, which is on by default), for the wave and the 24-hour range.

### Quick start

```yaml
type: custom:lamplight-panel
accent: lagoon
light_style: accent
heading:
  icon: mdi:thermometer
  label: Climate
cards:
  - type: custom:lamplight-climate
    area: living_room
    accent: marigold
```

Use the room's color for `accent` so that the wave matches the lights in that room.

### More options

<details>
<summary>All the options</summary>

| Key | Default | What it does |
|---|---|---|
| `area` | the Area of the room's devices | The room's Area in Home Assistant, by its name or its ID. The card uses the temperature and humidity sensors [defined in the Area](../climate/how-it-fits-together.md#which-temperature-a-room-shows). Required for a room with no `climate`, `zone` or `air` |
| `temperature`, `humidity` | the Area's sensors | Only for [special cases](../climate/how-it-fits-together.md#special-cases): a sensor to use in place of the Area's, or `device` |
| `climate` | none | The room's own heating zone or TRVs: one entity or a list |
| `air` | none | The room's air conditioner: one entity, or `{ entity, name }`. The entry can also hold [corrections for the unit](../climate/device-file.md) |
| `zone` | none | The shared heating zone the room is in, such as Upstairs. One entity, `{ entity, name }` or a list with the main zone first. Its name shows while it heats. For a [ducted zone](../climate/quick-start.md#ducted-air-conditioning) add `unit` |
| `heating_color` | ember, `232,88,72` | The color of the target while the room heats. The flame keeps its own colors |
| `cooling_color` | `78,152,255` | The color of the target while the room cools |
| `accent` | `90,150,245` | The room's color, for the wave and the glow under the number |
| `comfort_range` | `[18, 25]` °C (`[64.4, 77]` °F) | Below the first number is "Cool" and above the second is "Warm". In your system units |
| `dry_below` | `40` | Under this humidity the comfort word says dry (%) |
| `comfort_words` | Cool, Warm, Comfortable, Humid, Dry, and | Your own words: `{ cool, warm, comfortable, humid, dry, and }`. A two-part word is put together as cool + and + humid |
| `comfort_colors` | the [comfort colors](../styling.md#reserved-styles) | Your own colors: `{ cool, warm, comfortable, humid, dry }` |
| `humidity_range` | `[45, 65]` | The dry and damp ends of the humidity color |
| `humidity_colors` | three blues | The humidity color: dry, middle, damp |
| `damp_range` | `[60, 70]` | From the second number the drop icon glows and the comfort word says humid (%) |
| `humid_icon_color` | soft white | The color of the drop icon |
| `show_wave` | `true` | `false` hides the 24-hour wave |
| `show_heating` | `true` | `false` hides [the line](#the-line-below-the-comfort-word) about the heating or the air conditioner. For a panel that also has the [climate controls](climate-controls.md) |
| `tap_action` | open the temperature's details | Any Home Assistant action. It can open the room's climate popup |

</details>

### Settings for the whole dashboard

Some climate settings are usually the same in every room. Setting them once for the whole dashboard is recommended, so that they
don't have to be repeated on every card.

1. Open your dashboard and select the pencil. Then select the three dots and **Raw configuration editor**.
2. Add these lines at the very top, above `views:`

   ```yaml
   lamplight:
     climate:
       comfort_range: [20, 27]
       outside: sensor.outside_temperature
   ```

3. Save.

These keys can be set under `climate:`

| Key | Cards that use it |
|---|---|
| `comfort_range`, `damp_range`, `dry_below`, `comfort_words` | `lamplight-climate`, `lamplight-climate-detail` |
| `heating_color`, `cooling_color` | Every climate card |
| `send_delay_ms` | The cards with controls: `lamplight-climate-detail`, `lamplight-climate-controls`, `lamplight-house-climate-detail` and `lamplight-house-climate` |
| `open_window_minutes` | `lamplight-climate-detail`, `lamplight-climate-controls` |
| `outside`, `outside_line`, `daylight`, `humidity_chart` | `lamplight-climate-detail` |
| `devices` | Every card that shows an air conditioner or a room's heat pump. This is the path to a [device file](../climate/device-file.md) and can only be set here |

If a room needs a different value, such as a warmer comfort range for a nursery, set the key on that room's cards. A key on a card
takes priority over the dashboard's. With `comfort_words` a card can change one word and keep the dashboard's other words. To
hide the outside temperature in one room, set `outside: false` on its card.

Each dashboard needs its own `lamplight:` lines.

If a value isn't valid or a key is in the wrong place, the cards use the default and a warning appears in the browser's console.

### Without the extras

Without a humidity sensor the 24-hour range takes its place and is slightly larger. On a new install the wave and the range
appear once there is some history.

If the temperature sensor stops then the row says "--" and "No reading". In a room with no sensor, an air conditioner that
doesn't measure the temperature shows what it's doing in place of the number.

"No area sensor" means that the Area has no temperature sensor defined yet.
[Which temperature a room shows](../climate/how-it-fits-together.md#which-temperature-a-room-shows) explains how to set it.

In a room with TRVs and no room sensor, the row uses the average reading of the TRVs. A TRV is attached to the radiator and can read
one to three degrees high while the radiator is hot. A separate room sensor is more accurate.

### Tips

- In a cold climate try `comfort_range: [17, 23]`. In a warm climate try `[20, 27]`. In Fahrenheit that's
  about `[63, 73]` and `[68, 81]`. It can be [set once for every room](#settings-for-the-whole-dashboard).
- If a room says "humid" too often then try `damp_range: [65, 75]`. This also changes the drop's glow and the "humid"
  notes in the popup.
- To open the room's climate popup from the row add
  `tap_action: { action: navigate, navigation_path: '#living-room-climate' }`.

## lamplight-climate-detail

### What it does

This is the body of a room's climate popup.

At the top is how the room feels now. The temperature is in large type with the comfort word and the humidity beside it.
Below that is a row for each device in the room and then the last 24 hours. A room without a device always shows
its chart of the day.

A "Worth a look" section appears at the end if the room has been humid for most of the week or is much colder or warmer
than the week before.

### The chart

In a room with heating, an air conditioner or a fan the chart is closed at first. The "Last 24 hours" row then shows the
lowest and highest temperature and how long the heating and cooling were on, like "16.1–20.9° · heating 6½ h · cooling 1 h". A small
line beside it shows the shape of the day. Tap the row to open the chart and tap "Last 24 hours" to close it again. Your phone
or browser remembers which one you prefer and uses it for every room.

The line is the room's temperature. The highest and lowest points are marked with their times. There's a small sun at sunrise
and another at sunset. Touch the chart and slide sideways to read the temperature,
the humidity and the outside temperature at any time of the day.

The bar at the bottom shows exactly when a device heated or cooled the room. It's orange for heating and blue for cooling
with a soft light above it. The card knows this from the device's `hvac_action` in Home Assistant, so heating
that isn't connected to Home Assistant isn't shown.

The text under the chart appears when there's something to say:

- How long the heating or the cooling was on.
- The outside temperature, whether it's rising or falling and how it compares with the room.
- How much warmer or cooler the room was than usual. This appears from 1°C (1.8°F) and compares each hour with the same hour
  in the 7 days before.

If the humidity changed by 10 points or more then it has a small chart of its own.

Three settings change what the chart shows:

| Key | Default | What it does |
|---|---|---|
| `daylight` | `true` | `false` removes the sunrise and the sunset |
| `outside_line` | `false` | `true` adds a small chart of the outside temperature. It needs the `outside` key |
| `humidity_chart` | `auto` | `always` shows the humidity chart every day and `never` hides it |

They can be set on one card or [once for the whole dashboard](#settings-for-the-whole-dashboard).

### The rows of devices

With the same `climate`, `zone` or `air` key as the row, the popup has a row for each device with its target between a − and a +
button. The `fan` key adds a row for a fan. Tapping a device's name opens its modes and other settings.

<p align="center">
  <img src="../images/ac-popup.png" alt="A bedroom with an air conditioner: 20° Heating on the row, and a popup with the settings of the air conditioner open: the mode, fan speed, swing and preset" width="720">
</p>

[How a device's row works](../climate/device-rows.md) explains the targets, the modes, the list of TRVs and the warnings. The
[climate controls](climate-controls.md) have the same rows for the dashboard.

### A dial instead of the buttons

With `control: dial` the popup has the same dial as the [house climate popup](house-climate.md). It works in a room with
its own heating or an air conditioner but not with both and not with a `zone`. It's larger than the buttons so the chart is further down the screen.

<p align="center">
  <img src="../images/climate-dial.png" alt="The dining room heating to 20 degrees, and its popup with a dial and a row below it for the radiator's settings" width="720">
</p>

### The heating on the chart

When the room has heating or an air conditioner, the chart has tabs next to "Last 24 hours". The first tab is an icon of a
room. It only shows the room's temperature and when each device was on. The popup always opens on this tab.

Every other tab is a device or a heating zone. It adds the temperatures that the device was set to during the day:

- A device with one target has one line. It's orange for heating and blue for cooling.
- A device with a range has two lines. The orange line is the temperature it heats to and the blue line is the temperature it
  cools to.
- The line changes level at the time of a new setting and each level has its temperature written on it. There's a gap in the
  line while the device was off.
- The bars of the other devices are dimmed.

A legend under the chart names the lines: Room temperature, Set temperature or, for a range, Heats to and Cools to.

TRVs that are set together share one tab. If they're set to different temperatures then the line shows their average. The tabs use
the names from the `climate` and `air` keys. A device without a name is shown as Heating, Radiator, Thermostat or Air con.

A room with two heating zones uses the zone names on its tabs. With only one zone the tab is Heating, Thermostat or, for a
ducted system, Air con.

A device that has no target temperature doesn't have a tab. [The chart](#the-chart) explains how the bars show when a device was on.

### A window open while heating

With the room's window sensors in the `windows` key, a "Window open while heating" note appears when a window has been open for
2 minutes while the heating is on. The `open_window_minutes` key changes the 2 minutes. Home Assistant can also
[send a message to your phone](../climate/controls.md#a-message-when-a-window-is-open).

### The picture at the top

The picture at the top of the popup shows the room's temperature. Below 20.5° (69°F) it's a snowflake, which grows as the
room cools. From 20.5° it's a sun, which grows and turns from gold to orange as the room warms. From 60% humidity there
is a light mist at the base of the snowflake or sun. From 70% the mist rises around it. The `damp_range` option sets both numbers.

The change at 20.5° belongs to the default `comfort_range` of 18 to 25°. If you set your own range, for the
[whole dashboard](#settings-for-the-whole-dashboard) or on the popup's `lamplight-climate-detail` card, then the change moves
with it to 1° (1.8°F) below the middle of the range. With
`comfort_range: [22, 27]` the snowflake becomes a sun at 23.5°. The sizes and the colors of the sun move by the same amount.

<p align="center">
  <img src="../images/climate-popup.png" alt="A room's climate popup, with the last 24 hours drawn as a chart" width="375">
</p>

The three rooms below each have a "Worth a look" note. The bedroom is colder than usual and the study is warmer than usual.
The bathroom has been humid for most of the week and is at 71% now. Its comfort word says "Cool and humid" and the mist has
risen around its snowflake.

<p align="center">
  <img src="../images/climate-popup-notes.png" alt="Three climate popups: a cool bedroom with a snowflake and a Colder than usual note, a warm study with a sun and a Warmer than usual note, and a bathroom reading Cool and humid with mist around its snowflake and a Humid most of the week note" width="760">
</p>

A room with no temperature reading shows its air conditioner instead. The air is blue when it cools, orange when it heats and
white in Fan only. If the room only has a fan then the picture is the fan, with blades that blur more at a higher speed.

<p align="center">
  <img src="../images/climate-popup-no-reading.png" alt="The top of four climate popups with no temperature reading: an air conditioner with blue air for cooling, orange air for heating and white air for Fan only, and a fan with three blades" width="760">
</p>

### You need

- The same `area` as the room's row.
- Optional: an outside temperature sensor.
- Optional: the room's heating zone, TRVs, air conditioner or fan, and its window sensors.
- About 8 days of history before the "Worth a look" notes can compare the room with the week before.

### Quick start

Put it in a [`lamplight-popup`](popups.md):

```yaml
type: custom:lamplight-popup
hash: '#living-room-climate'
title: Living room
heading: Climate
icon: 'lamp:thermometer'
accent: marigold
header_art: live
cards:
  - type: custom:lamplight-climate-detail
    area: living_room
    line_color: marigold
```

To show the outside temperature in every room's popup, set the sensor once at the top of the dashboard's config:

```yaml
lamplight:
  climate:
    outside: sensor.outside_temperature
```

[Settings for the whole dashboard](#settings-for-the-whole-dashboard) explains where to add it and which other settings can go
there.

### More options

<details>
<summary>All the options</summary>

| Key | Default | What it does |
|---|---|---|
| `area` | the Area of the room's devices | The room's Area in Home Assistant, by its name or its ID. The card uses the temperature and humidity sensors [defined in the Area](../climate/how-it-fits-together.md#which-temperature-a-room-shows). Required for a room with no `climate`, `zone`, `air` or `fan` |
| `temperature`, `humidity` | the Area's sensors | Only for [special cases](../climate/how-it-fits-together.md#special-cases): a sensor to use in place of the Area's, or `device` |
| `air` | none | The room's air conditioner, the same as on the row |
| `fan` | none | The room's fan: a `fan` entity, a `climate` entity that is really a fan, or `{ entity, name }` |
| `climate` | none | The room's own heating zone or TRVs. Each one can be an entity or `{ entity, name }` to set its name in the list |
| `zone` | none | The shared heating zone the room is in. One entity, `{ entity, name }` or a list. With both keys the TRVs take priority over the zone |
| `control` | `stepper` | `dial` shows the house climate popup's dial in place of the buttons. It has no effect in a room with a `zone` or with both heating and an air conditioner |
| `windows` | none | The room's window sensors, for the "Window open while heating" note |
| `open_window_minutes` | `2` | How long a window has to be open while the heating is on before the note appears |
| `heating_color` | ember, `232,88,72` | The color of the heating in the section and the chart. The chart uses a brighter orange if this key isn't set. The glow under the target keeps its own colors |
| `cooling_color` | `78,152,255` | The same while the room cools |
| `send_delay_ms` | `1000` | How long the card waits after the last tap before it sends the target, in milliseconds |
| `outside` | the dashboard's | The outside temperature sensor, for the text under the chart. [Set it once for the whole dashboard](#settings-for-the-whole-dashboard). Use the key here for a room with a different sensor, or `false` to hide it |
| `outside_line`, `daylight`, `humidity_chart` | `false`, `true`, `auto` | What [the chart](#the-chart) shows |
| `sun_entity` | `sun.sun` | The sun entity, for sunrise and sunset |
| `line_color` | white | The color of the room's line in the chart |
| `bedroom` | `false` | `true` for a bedroom: the nights line says how many nights were cool enough to sleep well |
| `sleep_max_temp` | `20` °C (`68` °F) | A night warmer than this on average is too warm for sleep. In your system units |
| `unusual_gap` | `2` °C (`3.6` °F) | How far past last week's coldest or warmest the room has to go before "Colder than usual" or "Warmer than usual" appears |
| `night_hours` | `[23, 7]` | When night starts and ends, for the line about the nights |
| `damp_range` | `[60, 70]` | The humidity bands for "humid" (%). The comfort word says humid from the second number |
| `comfort_range`, `comfort_words`, `dry_below` | as the row | The same as on `lamplight-climate`. Set them [once for every room](#settings-for-the-whole-dashboard) or use the same values on both cards, so that they show the same word. `comfort_range` also sets when the [image at the top](#the-picture-at-the-top) changes from a snowflake to a sun |
| `graph` | none | Any card for the bottom of the popup, for example a [mini-graph-card](../companions.md#mini-graph-card-graphs-in-the-popups) |

</details>

### Without the extras

Without a humidity sensor there is no humidity reading, no humidity chart and no "humid" note. Without an outside sensor the
text under the chart only describes the room. Without the `graph` key the popup has no extra graph.

Without the `climate`, `zone` or `air` key there's no row for a heating or cooling device, no set temperature on the chart and no list of TRVs.
Without the `fan` key there's no row for the fan. A room with TRVs and
no temperature sensor uses the average of the TRVs, shows "avg" beside the number and says "measured at the radiators" under
it. A reading from an air conditioner says "measured at the air conditioner". A room with only a zone says "measured at the
Upstairs thermostat".
