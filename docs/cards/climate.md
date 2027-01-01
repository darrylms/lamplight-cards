# Room climate

`lamplight-climate` · `lamplight-climate-detail`

These cards show how warm a room is, how damp it is and whether it feels comfortable. The popup
explains the last day in plain words.

[← Back to the README](../../README.md)

<p align="center">
  <img src="../images/climate-row.png" alt="Climate rows that read Cool, Comfortable and Warm" width="375">
</p>

## Putting it together

The climate row goes in a [`lamplight-panel`](panel.md) and opens a [`lamplight-popup`](popups.md). The row's `navigation_path` and the
popup's `hash` need to be the same. Both cards go on the same view:

```yaml
- type: custom:lamplight-panel
  accent: marigold
  light_style: accent
  heading:
    icon: mdi:thermometer
    label: Climate
  cards:
    - type: custom:lamplight-climate
      area: living_room
      accent: marigold
      tap_action:
        action: navigate
        navigation_path: '#living-room-climate'
- type: custom:lamplight-popup
  hash: '#living-room-climate'
  heading: Living room
  title: Climate
  icon: 'lamp:thermometer'
  accent: marigold
  header_art: live
  cards:
    - type: custom:lamplight-climate-detail
      area: living_room
      line_color: marigold
```

Use the room's color for `accent` so that the wave matches the lights in that room.

This is enough for a room that only has a temperature sensor. If the room has its own heating or air conditioner then
[identify your system](../climate/README.md#1-identify-your-system) to find the keys to add to both cards.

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

### Required keys

Start with the room's `area`. The other keys depend on what heats or cools the room. [Climate systems](../climate/README.md) has a
table to identify your system and the [quick start](../climate/quick-start.md) has the config for each one.

| Key | What goes in it |
|---|---|
| `climate` | The room's own heating: its thermostat, its TRV or a list of TRVs |
| `zone` | A heating zone that the room shares with other rooms, like Upstairs. For a ducted system it's the room's zone |
| `air` | The room's air conditioner |
| `fan` | The room's fan |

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
- A TRV can be open while its zone rests. No heat reaches the room then so there's no flame. In a room with two zones the
  card doesn't know which zone each TRV is on so an open TRV shows a flame if either zone is heating.
- In a room with heating and an air conditioner the line shows both. An amber triangle appears if one has heated while the other cooled for
  [10 minutes](../climate/how-it-fits-together.md#heating-and-cooling-at-the-same-time).

An air conditioner can also dry the air or only move it. The last room in this picture has no temperature sensor and its air
conditioner doesn't measure the temperature. The row shows what the air conditioner is doing instead.

<p align="center">
  <img src="../images/ac-rows.png" alt="Four climate rows: one that dries and stops at 18 degrees, one in Fan only, one with its vent closed, and one with no temperature reading that says Cooling" width="720">
</p>

A fan specified with the `fan` key is at the end of the line while it's running, as in "20.5° Heating" and then "Fan on". If the fan
has a `name` then the line uses it: "Ceiling fan on".

<p align="center">
  <img src="../images/climate-row-fan.png" alt="Two climate rows on a warm day: a bedroom with only a fan says Fan on, and a lounge with its air conditioner cooling to 22 degrees says Ceiling fan on" width="720">
</p>

A long line wraps onto a second line. With `show_heating: false` the line is hidden.

### Changing the target

This row only shows the target. It can be changed in the room's popup or with a [`lamplight-climate-controls`](climate-controls.md)
card below the row. [Layouts for the climate controls](../climate/controls.md) has a config for each.

### You need

- An Area in Home Assistant with a temperature sensor [defined in its settings](../climate/how-it-fits-together.md#room-temperature-source). A device in `climate`, `zone` or
  `air` that measures the temperature works too.
- Optional: a humidity sensor, defined in the same place.
- Optional: the room's heating zone, TRVs, air conditioner or fan. [A room with a fan](../climate/quick-start.md#a-room-with-a-fan) has
  the configs for a fan.
- Home Assistant's history (the recorder, which is on by default), for the wave and the 24-hour range.

### Quick start

See [Putting it together](#putting-it-together).

### More options

<details>
<summary>All the options</summary>

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `area` | Area name or ID | the Area of the room's devices | The room's Area in Home Assistant, by its name or its ID. The card uses the temperature and humidity sensors [defined in the Area](../climate/how-it-fits-together.md#room-temperature-source). Required for a room with no `climate`, `zone`, `air` or `fan` |
| `temperature`, `humidity` | sensor entity or `device` | the Area's sensors | Only for [special cases](../climate/how-it-fits-together.md#special-cases): a sensor to use in place of the Area's, or `device` |
| `climate` | climate entity or entry, or a list of them | none | The room's own heating zone or TRVs: one entity or a list |
| `air` | climate entity or entry | none | The room's air conditioner: one entity, or `{ entity, name }`. The entry can also hold [corrections for the unit](../climate/device-file.md) |
| `zone` | climate entity or entry, or a list of them | none | The shared heating zone the room is in, such as Upstairs. One entity, `{ entity, name }` or a list with the main zone first. Its name shows while it heats. For a [ducted zone](../climate/quick-start.md#ducted-air-conditioning) add `unit` |
| `fan` | fan or climate entity, or entry | none | The room's fan. The line shows "Fan on" while it's running. A `fan` entity, a `climate` entity that is really a fan, or `{ entity, name }` |
| `heating_color` | color | ember, `232,88,72` | The color of the target while the room heats. The flame keeps its own colors |
| `cooling_color` | color | `78,152,255` | The color of the target while the room cools |
| `accent` | color | `90,150,245` | The room's color, for the wave and the glow under the number |
| `comfort_range` | list of two numbers: `[low, high]` | `[18, 25]` °C (`[64.4, 77]` °F) | Below the low number is "Cool" and above the high one is "Warm". In your system units |
| `dry_below` | number | `40` | Under this humidity the comfort word says dry (%) |
| `comfort_words` | group of keys | Cool, Warm, Comfortable, Humid, Dry, and | Your own words: `{ cool, warm, comfortable, humid, dry, and }`. A two-part word is put together as cool + and + humid |
| `comfort_colors` | group of colors | the [comfort colors](../styling.md#reserved-styles) | Your own colors: `{ cool, warm, comfortable, humid, dry }` |
| `humidity_range` | list of two numbers: `[low, high]` | `[45, 65]` | The humidity number changes color between these two values, from the dry color to the damp one (%) |
| `humidity_colors` | list of three colors: `[dry, middle, damp]` | grey to blue | The three colors of the humidity number, for example `[sand, mint, denim]` |
| `damp_range` | list of two numbers: `[low, high]` | `[60, 70]` | From the higher number the drop icon glows and the comfort word says humid (%). The lower number is only used by the popup |
| `humid_icon_color` | color | soft white | The color of the drop icon |
| `show_wave` | true / false | `true` | `false` hides the 24-hour wave |
| `show_heating` | true / false | `true` | `false` hides [the line](#the-line-below-the-comfort-word) about the heating, the air conditioner and the fan. For a panel that also has the [climate controls](climate-controls.md) |
| `tap_action` | [action](../option-types.md#actions) | open the temperature's details | What a tap does. It can open the room's climate popup |

</details>

The comfort keys and the colors can also be [set once for the whole dashboard](../shared-settings.md).

### Without the extras

Without a humidity sensor the 24-hour range takes its place and is slightly larger. On a new install the wave and the range
appear once there is some history.

If the temperature sensor stops then the row says "--" and "No reading". In a room with no sensor, an air conditioner that
doesn't measure the temperature shows what it's doing in place of the number.

"No area sensor" means that the Area has no temperature sensor defined yet.
[Room temperature source](../climate/how-it-fits-together.md#room-temperature-source) explains how to set it.

In a room with TRVs and no room sensor, the row uses the average reading of the TRVs. A TRV is attached to the radiator and can read
one to three degrees high while the radiator is hot. A separate room sensor is more accurate.

### Tips

- In a cold climate try `comfort_range: [17, 23]`. In a warm climate try `[20, 27]`. In Fahrenheit that's
  about `[63, 73]` and `[68, 81]`. It can be [set once for every room](../shared-settings.md).
- If a room says "humid" too often then try `damp_range: [65, 75]`. This also changes the drop's glow and the "humid"
  notes in the popup.

## lamplight-climate-detail

### What it does

This is the body of a room's climate popup.

At the top is how the room feels now. The temperature is in large type with the comfort word and the humidity beside it.
Below that is a row for each device in the room and then the last 24 hours. A room without a device always shows
its chart of the day.

A note appears at the end if the room has been humid for most of the week or is much colder or warmer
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
- How warm the nights were in the last week, like "17.2–19°". With `bedroom: true` it says how many were good for sleep instead.

If the humidity changed by 10 points or more then its line appears under the temperature with its highest and lowest values marked.
Both lines share the clock at the bottom.

Three settings change what the chart shows:

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `daylight` | true / false | `true` | `false` removes the sunrise and the sunset |
| `outside_line` | true / false | `false` | `true` adds a line for the outside temperature under the room's. It needs the `outside` key |
| `humidity_chart` | choice | `auto` | `always` shows the humidity chart every day and `never` hides it |

They can be set on one card or [once for the whole dashboard](../shared-settings.md).

### The rows of devices

With the same `climate`, `zone` or `air` key as the row, the popup has a row for each device with its target between a − and a +
button. The `fan` key adds a row for a fan. Tapping a device's name opens its modes and other settings.

<p align="center">
  <img src="../images/ac-popup.png" alt="A bedroom with an air conditioner: 20° Heating on the row, and a popup with the settings of the air conditioner open: the mode, fan speed, swing and preset" width="720">
</p>

[Device rows](../climate/device-rows.md) explains the targets, the modes, the list of TRVs and the warnings. The
[climate controls](climate-controls.md) have the same rows for the dashboard.

### A dial instead of the buttons

With `control: dial` the popup has the same dial as the [house climate popup](house-climate.md). It works in a room with
its own heating or an air conditioner but not with both and not with a `zone`. It's larger than the buttons so the chart is further down the screen.

<p align="center">
  <img src="../images/climate-dial.png" alt="The dining room heating to 20 degrees, and its popup with a dial and a row below it for the radiator's settings" width="720">
</p>

### The heating on the chart

When the room has heating or an air conditioner, the chart also shows the temperatures that the device was set to during the
day. The line is there each time the popup opens. "Set temperature" under the chart is a button that hides the line and brings it
back.

- A device with one target has one line. It's orange for heating and blue for cooling.
- A device with a range has two lines. The orange line is the temperature it heats to and the blue line is the temperature it
  cools to. One button controls both lines.
- The line changes level at the time of a new setting and each level has its temperature written on it. There's a gap in the
  line while the device was off.
- If the device had no set temperature all day then "No set temperature" appears in place of the button.

A room with two devices or two heating zones has a button for each one. The chart shows one of them at a time and the bars of the
other devices are dimmed. When the popup opens it shows the device that is heating or cooling now. If none of them is on then it
shows the one that was on last.

The buttons use the names from the `climate`, `zone` and `air` keys. A device without a name is shown as Heating, Radiator or
Air con. TRVs that are set together share one button. If they're set to different temperatures then the line shows their average.

A device that has no target temperature doesn't have a button. [The chart](#the-chart) explains how the bars show when a device was on.

### A window open while heating

With the room's window sensors in the `windows` key, a "Window open while heating" note appears when a window has been open for
2 minutes while the heating is on. The `open_window_minutes` key changes the 2 minutes. Home Assistant can also
[send a message to your phone](../climate/controls.md#open-window-note).

### The picture at the top

The picture at the top of the popup shows the room's temperature. Below 20.5° (69°F) it's a snowflake, which grows as the
room cools. From 20.5° it's a sun, which grows and turns from gold to orange as the room warms. From 60% humidity there
is a light mist at the base of the snowflake or sun. From 70% the mist rises around it. The `damp_range` option sets both numbers.

The change at 20.5° belongs to the default `comfort_range` of 18 to 25°. If you set your own range, for the
[whole dashboard](../shared-settings.md) or on the popup's `lamplight-climate-detail` card, then the change moves
with it to 1° (1.8°F) below the middle of the range. With
`comfort_range: [22, 27]` the snowflake becomes a sun at 23.5°. The sizes and the colors of the sun move by the same amount.

<p align="center">
  <img src="../images/climate-popup.png" alt="A room's climate popup, with the last 24 hours drawn as a chart" width="375">
</p>

The three rooms below each have a note. The bedroom is colder than usual and the study is warmer than usual.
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
- About 8 days of history before the notes can compare the room with the week before.

### Quick start

See [Putting it together](#putting-it-together).

### More options

<details>
<summary>All the options</summary>

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `area` | Area name or ID | the Area of the room's devices | The room's Area in Home Assistant, by its name or its ID. The card uses the temperature and humidity sensors [defined in the Area](../climate/how-it-fits-together.md#room-temperature-source). Required for a room with no `climate`, `zone`, `air` or `fan` |
| `temperature`, `humidity` | sensor entity or `device` | the Area's sensors | Only for [special cases](../climate/how-it-fits-together.md#special-cases): a sensor to use in place of the Area's, or `device` |
| `air` | climate entity or entry | none | The room's air conditioner, the same as on the row |
| `fan` | fan or climate entity, or entry | none | The room's fan: a `fan` entity, a `climate` entity that is really a fan, or `{ entity, name }` |
| `climate` | climate entity or entry, or a list of them | none | The room's own heating zone or TRVs. Each one can be an entity or `{ entity, name }` to set its name in the list |
| `zone` | climate entity or entry, or a list of them | none | The shared heating zone the room is in. One entity, `{ entity, name }` or a list. With both keys the TRVs take priority over the zone |
| `control` | choice | `stepper` | `dial` shows the house climate popup's dial in place of the buttons. It has no effect in a room with a `zone` or with both heating and an air conditioner |
| `windows` | binary_sensor entity or a list of them | none | The room's window sensors, for the "Window open while heating" note |
| `open_window_minutes` | number | `2` | How long a window has to be open while the heating is on before the note appears |
| `heating_color` | color | ember, `232,88,72` | The color of the heating in the section and the chart. The chart uses a brighter orange if this key isn't set. The glow under the target keeps its own colors |
| `cooling_color` | color | `78,152,255` | The same while the room cools |
| `send_delay_ms` | number | `1000` | How long the card waits after the last tap before it sends the target, in milliseconds |
| `outside` | sensor entity or `false` | the dashboard's | The outside temperature sensor, for the text under the chart. [Set it once for the whole dashboard](../shared-settings.md). Use the key here for a room with a different sensor, or `false` to hide it |
| `outside_line`, `daylight`, `humidity_chart` | true / false for the first two, choice | `false`, `true`, `auto` | Show the outside temperature, sunrise and sunset, or the humidity on the chart. [The chart](#the-chart) explains the values |
| `sun_entity` | sun entity | `sun.sun` | The sun entity, for sunrise and sunset |
| `line_color` | color | white | The color of the room's line in the chart |
| `bedroom` | true / false | `false` | `true` for a bedroom: the text under the chart says how many of the last nights were cool enough to sleep well, like "5 of 7 nights good for sleep" |
| `sleep_max_temp` | number | `20` °C (`68` °F) | With `bedroom: true`, a night with a higher average than this is too warm for sleep. In your system units |
| `unusual_gap` | number | `2` °C (`3.6` °F) | How far past last week's coldest or warmest the room has to go before "Colder than usual" or "Warmer than usual" appears |
| `night_hours` | list of two numbers, 0 to 23: `[start, end]` | `[23, 7]` | The hours when night starts and ends, on the 24-hour clock. Used for the text about the nights |
| `damp_range` | list of two numbers: `[low, high]` | `[60, 70]` | From the lower number there is a light mist in [the picture at the top](#the-picture-at-the-top). From the higher one the mist rises and the comfort word says humid (%) |
| `comfort_range`, `comfort_words`, `dry_below` | the same as on the row | as the row | The same as on `lamplight-climate`. Set them [once for every room](../shared-settings.md) or use the same values on both cards, so that they show the same word. `comfort_range` also sets when the [image at the top](#the-picture-at-the-top) changes from a snowflake to a sun |
| `graph` | card | none | Any card for the bottom of the popup |

</details>

### Without the extras

Without a humidity sensor there is no humidity reading, no humidity chart and no "humid" note. Without an outside sensor the
text under the chart only describes the room. Without the `graph` key the popup has no extra graph.

Without the `climate`, `zone` or `air` key there's no row for a heating or cooling device, no set temperature on the chart and no list of TRVs.
Without the `fan` key there's no row for the fan. A room with TRVs and
no temperature sensor uses the average of the TRVs, shows "avg" beside the number and says "measured at the radiators" under
it. A reading from an air conditioner says "measured at the air conditioner". A room with only a zone says "measured at the
Upstairs thermostat".
