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

### What type of setup do you have?

Start with the room's `area`. What you add to it depends on what heats or cools the room:

| Your room | For example | You provide |
|---|---|---|
| [Has no heating control of its own](#a-room-with-no-heating-control-of-its-own) | A Hive, a Nest or the controls of a Vaillant or Viessmann boiler, for the whole house | only `area` |
| [Has its own heating](#a-room-with-its-own-heating) | Tado, Drayton Wiser, evohome, Netatmo, or underfloor heating with Heatmiser Neo or Warmup | `climate` |
| [Has several TRVs](#a-room-with-several-trvs) that are separate devices | Zigbee TRVs, Tado X | `climate`, with a list |
| [Has a TRV below a house thermostat](#a-trv-below-a-house-thermostat) | Hive TRVs, or Zigbee TRVs with any thermostat that runs the boiler | `climate` for the TRV and `zone` for the thermostat |
| [Shares a heating zone](#a-room-in-a-shared-zone) with other rooms | Hive Multizone, a Nest on each floor, a heat pump with two zones | `zone` |
| [Has an air conditioner](#a-room-with-an-air-conditioner) | Daikin, Mitsubishi Electric, a Sensibo | `air` |
| [Has heating and an air conditioner](#a-room-with-heating-and-an-air-conditioner) | A Tado TRV and a Daikin split unit | `climate` or `zone`, and `air` |
| [Has a ducted vent](#a-room-with-a-ducted-vent) | AirTouch, Advantage Air | `zone`, with a `unit` |
| [Has a fan](#a-room-with-a-fan) | A ceiling fan, a tower fan, or a desk fan on a smart plug | `fan`, on the popup only. The fan also gets [a row of its own](rows.md) |

The hardware is only an example. Any device with a `climate` entity works. The
[example configs](../climate/examples.md) list more manufacturers.

Use the same keys on the row and on the room's popup, [`lamplight-climate-detail`](#lamplight-climate-detail).

### A room with no heating control of its own

One thermostat runs the whole house and the room has no target of its own. The row shows how the room feels and there's no
line about the heating:

```yaml
- type: custom:lamplight-climate
  area: living_room
```

Use this for the room with the thermostat too. The thermostat's target is for the whole house so it belongs on
[`lamplight-house-climate`](house-climate.md) and not here.

### A room with its own heating

Tado, Drayton Wiser, evohome and Netatmo create one `climate` entity for each room, even if the room has more than one TRV. A
room thermostat for underfloor heating, like a Heatmiser Neo or a Warmup, is one entity too. Put it in `climate`:

```yaml
- type: custom:lamplight-climate
  area: living_room
  climate: climate.living_room
```

A small line then appears under the comfort word. While the room heats it has a small flame and the target in ember, like
"20.5° Heating". While the room cools, it has a snowflake and the target in blue. When the heating is resting the line says
"Set to 20.5°" in grey. The line is hidden if every TRV is off.

The comfort word still shows how the room feels and the new line shows what the heating is doing. Two TRVs with different
targets show both ends, like "19–21° Heating". A heat pump or air conditioner that regulates the temperature within a
range only shows the target it's working to, like "20° Heating" or "24° Cooling". At rest it shows the range: "Set to 20–24°". A long
line wraps onto a second line.

<p align="center">
  <img src="../images/climate-heating.png" alt="A Climate row with a second line under Comfortable: a small flame, 21.5° in ember and the word Heating" width="375">
</p>

These are the most common lines: heating, resting, two TRVs with different targets and a range at rest.

<p align="center">
  <img src="../images/climate-lines.png" alt="Four climate rows: 20.5° Heating with a flame, Set to 20° in grey, 19–21° Heating for two TRVs, and Set to 20–24° for a range at rest" width="720">
</p>

### A room with several TRVs

Zigbee TRVs and Tado X have a `climate` entity for each TRV. If the room has two TRVs then list both:

```yaml
climate:
  - { entity: climate.living_room_radiator_window, name: By the window }
  - { entity: climate.living_room_radiator_door, name: By the door }
```

The row treats them as one. The popup sets them together and shows what each TRV is doing.

### A TRV below a house thermostat

With Hive, or with Zigbee TRVs on an ordinary boiler, the TRV normally only opens and closes the radiator. The house thermostat decides
when the boiler runs. Put the TRV in `climate` and the house thermostat in `zone`:

```yaml
climate: climate.bedroom_trv
zone: { entity: climate.house, name: House }
```

The TRV sets the room's target. If it's open while the boiler rests then there's no flame and the popup says why: "House is
set to 19°, so it isn't heating".

Leave out the `zone` key if your TRVs can start the boiler themselves, for example with Hive's Heat on Demand. The house
thermostat then no longer decides whether the radiator gets warm.

### A room in a shared zone

Some houses heat by zone and not by room. Hive Multizone has a thermostat for each zone and so does a house with a Nest on each
floor. A heat pump can have one zone for the radiators and one for the underfloor heating. Specify the room's zone with the
`zone` key:

```yaml
zone: climate.upstairs
```

While the zone heats the room, its name replaces the word "Heating". The row shows a flame and "20.5° Upstairs". The number
is the target and not the temperature upstairs. When the zone rests the line says "Set to 20.5°".

<p align="center">
  <img src="../images/setup-zones-room.png" alt="The bedroom's climate row with a flame and 20° Upstairs, and its popup with a row for the Upstairs zone" width="720">
</p>

A room with no TRVs takes its target and its state from the zone. If it has TRVs as well then the TRVs take priority over
the zone. A TRV can be open while the zone rests. No heat reaches the room then so there's no flame and the line says "Set to
20°". Without a room sensor the temperature comes from the TRVs and then from the zone.

Don't put the same entity in both `climate` and `zone`. The card shows an error.

Several rooms can share a zone and a room can be in more than one. If a bathroom gets heat from both downstairs and upstairs then list both zones:

```yaml
zone:
  - entity: climate.downstairs
    name: Downstairs
  - entity: climate.upstairs
    name: Upstairs
```

The row only shows the name of the zone that's heating. If both are heating it says "Both zones" with both targets when
those differ, like "20–20.5°". When nothing is heating, the row shows the target of the first zone in the list. Put the main
zone first.

<p align="center">
  <img src="../images/climate-two-zones.png" alt="A bathroom in two zones: the row says 20° Upstairs, and the popup has a row for Downstairs, resting, and one for Upstairs, heating" width="720">
</p>

The target is changed in the room's popup.

### A room with an air conditioner

A split unit from Daikin, Mitsubishi Electric or any other manufacturer is one `climate` entity. An older unit with an infrared
remote is one too if a Sensibo controls it. Put it in the `air` key:

```yaml
air: climate.bedroom_air_conditioner
```

<p align="center">
  <img src="../images/ac-row.png" alt="A bedroom's climate row on a warm day: 25.8 degrees, Warm, with a snowflake and 22° Cooling on the line below" width="375">
</p>

The line under the comfort word shows what the air conditioner is doing. Here the bedroom is warm and the air conditioner is
cooling it to 22°. The line has a flame when it heats, a drop when it dries and a small fan when it only moves the air.

### A room with heating and an air conditioner

The heating goes in the `climate` key, or in the `zone` key if the room shares a zone. The air conditioner goes in the `air` key.
This is a lounge with a Tado TRV and a Daikin split unit:

```yaml
climate: climate.lounge
air: climate.lounge_air_conditioner
```

The line under the comfort word then shows both. If one heats while the other cools for 10 minutes then an amber triangle
appears. Here only the radiator is on:

<p align="center">
  <img src="../images/setup-both-room.png" alt="The lounge with its radiator heating to 20 degrees and its air conditioner off, and a popup with a row for each of them" width="720">
</p>

The quick start for [a room with both](../climate/quick-start.md#a-room-with-both) has a picture of the warning.

### A room with a ducted vent

With AirTouch or Advantage Air there's one large unit for the house and a zone for each room. The room's zone goes in the `zone`
key and `unit` specifies the ducted unit:

```yaml
zone: { entity: climate.living_zone, name: Living, unit: climate.ducted_unit }
```

<p align="center">
  <img src="../images/setup-ducted-room.png" alt="The living room cooling to 22 degrees on its row, and its popup with a row for the air conditioner and the last 24 hours" width="720">
</p>

### A room with a fan

In Home Assistant a fan is a `fan` entity and not a `climate` entity. The climate row doesn't show it. Put the fan in its own
[`lamplight-row`](rows.md) below the climate row in the same panel:

```yaml
type: custom:lamplight-panel
accent: rose
light_style: accent
heading:
  icon: mdi:thermometer
  label: Bedroom
cards:
  - type: custom:lamplight-climate
    area: bedroom
    accent: rose
  - type: custom:lamplight-row
    kind: fan
    entity: fan.bedroom_ceiling_fan
    accent: rose
```

<p align="center">
  <img src="../images/climate-fan.png" alt="The bedroom's panel on a warm day: 25.6 degrees, Warm, and below it a row for the ceiling fan with its switch on" width="375">
</p>

The fan's row shows if it's on and has a toggle. If the fan has presets, like Sleep, the row shows the active one. Tapping
the row opens the fan's details, which include the speed.

The room's popup can also have the fan's controls. Add the `fan` key to the popup's card:

```yaml
- type: custom:lamplight-climate-detail
  area: bedroom
  fan: fan.bedroom_ceiling_fan
```

[A fan in the popup](#a-fan-in-the-popup) shows what it looks like. If the room only has a fan then a tap on the fan's row can
open this popup: set the row's `tap_action` to the popup's hash.

A fan without smart controls can go on a smart plug. The plug is a `switch` entity so use `kind: toggle`:

```yaml
- type: custom:lamplight-row
  kind: toggle
  entity: switch.bedroom_desk_fan
  name: Desk fan
  icon: mdi:fan
  accent: rose
```

These are three fans: one that's on, one with its Sleep preset and a desk fan on a smart plug that's off.

<p align="center">
  <img src="../images/climate-fan-rows.png" alt="Three fan rows: a ceiling fan that says on, a tower fan that says sleep, and a desk fan in grey that says off" width="375">
</p>

This section is about a standalone fan. The fan of an air conditioner is part of `air`, and its speed is in the room's popup.

### More lines you might see

The last room has no temperature sensor and its air conditioner doesn't measure the temperature. The row shows what the air
conditioner is doing instead.

<p align="center">
  <img src="../images/ac-rows.png" alt="Four climate rows: one that dries and stops at 18 degrees, one in Fan only, one with its vent closed, and one with no temperature reading that says Cooling" width="720">
</p>

[Climate systems](../climate/README.md) has more about air conditioners. The
[quick start](../climate/quick-start.md#one-air-conditioner) has the config for one.

### You need

- An Area in Home Assistant with a temperature sensor [defined in its settings](../climate/how-it-fits-together.md#which-temperature-a-room-shows). A device in `climate`, `zone` or
  `air` that measures the temperature works too.
- Optional: a humidity sensor, defined in the same place.
- Optional: the room's heating zone, TRVs or air conditioner. A fan isn't one of this card's options. It has
  [a row of its own](#a-room-with-a-fan) and the `fan` key is on [the popup's card](#lamplight-climate-detail).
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
| `heating_color`, `cooling_color` | The same two cards, `lamplight-house-climate` and `lamplight-house-climate-detail` |
| `send_delay_ms` | `lamplight-climate-detail`, `lamplight-house-climate-detail` |
| `open_window_minutes`, `control`, `outside`, `outside_line`, `daylight`, `humidity_chart` | `lamplight-climate-detail` |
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

### Heating in the popup

With the same `climate` or `zone` key as the row, the popup has a row for the heating between the temperature and the last 24
hours. It has the target between a − and a + button. Under the name is what the heating is doing: a flame and "Heating", a
snowflake and "Cooling" or just "Resting". If the TRVs have different targets then the buttons show the average and the range is
under the name, like "set to 18–20°".

Each tap moves the target one step. The card waits a second after the last tap and then sends the new target to every TRV in
the room. If two TRVs had different targets then they have the same one afterwards.

While the room heats, the target has a soft ember glow under it. The glow is blue while the room cools. There is no glow when
the room rests.

Some heat pumps and air conditioners regulate the temperature within a specified range. They heat when the room is below the
range and cool when it's above it. The popup then shows both ends of the range, "Heat" and "Cool", between the − and the +. Tap a number to select it and the buttons
change that one. The selected number has a soft white light under it. While it's changing it glows ember (Heat) or blue
(Cool) until the device confirms the new number. The two always stay at least 1.5° (3°F) apart.

<p align="center">
  <img src="../images/climate-range-room.png" alt="A garden room that heats: 20° Heating on the row, and a popup with Heat 20 and Cool 24 between the minus and plus buttons of the air conditioner" width="720">
</p>

In a room with a `zone` and no TRVs, the buttons set the target of the zone. The row has the zone's name and says "whole zone"
because the other rooms in that zone change too. In a room with TRVs and a zone, the buttons set the TRVs.

A room in two zones with no TRVs has a row for each zone in the order of the list. Each has its own − and + so the zones can be
changed separately.

#### The mode of the heating

A TRV or a room thermostat usually has more than one mode. The popup then has a small gear next to the name. Tap the name to
see the modes: "Schedule", "On" and "Off", or "Heat", "Cool" and "Off" for a device that can also cool. Only the modes that the
device supports are shown and the current one is lit.

When the heating is off the row has a power button in place of the − and +. It starts the device's schedule if it has one. If
not then it turns the heating on.

In a room with several TRVs, only the modes that all of them support are shown and a tap changes every TRV. If they're in
different modes then none of the modes is lit.

A shared heating zone has no modes here because they would affect other rooms too.

#### When the TRVs and the zone disagree

The TRVs can ask for heat while the zone doesn't call for it. Here the bedroom's target was raised to 21° but Upstairs is set to
19° and is already warm enough.

<p align="center">
  <img src="../images/climate-zone-rests.png" alt="A bedroom at 17.4 degrees with its TRVs set to 21: the row says Set to 21° with no flame, and the popup says in red under Radiators that Upstairs is set to 19°, so it isn't heating. Both TRVs read open, Upstairs resting" width="720">
</p>

After 2 minutes the glow disappears because no heat reaches the room. The words under "Radiators" say why: "Upstairs is
set to 19°, so it isn't heating". To warm the bedroom raise the target of Upstairs.

#### A dial instead of the buttons

With `control: dial` the popup has the same dial as the [house climate popup](house-climate.md). It's larger than the buttons so the
chart is further down the screen.

<p align="center">
  <img src="../images/climate-dial.png" alt="The dining room heating to 20 degrees with a dial in its popup in place of the row" width="720">
</p>

#### The heating on the chart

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

#### An air conditioner in the popup

With the `air` key the popup has a row for the air conditioner. The small gear next to its name shows that it has more settings.
Tapping the name opens them. [How it fits together](../climate/how-it-fits-together.md#an-air-conditioners-popup) explains each part.

<p align="center">
  <img src="../images/ac-popup.png" alt="A bedroom with an air conditioner: 20° Heating on the row, and a popup with the settings of the air conditioner open: the mode, fan speed, swing and preset" width="720">
</p>

#### A fan in the popup

The `fan` key adds a row for the fan with − and + for the speed. The minus button turns the fan off when it's at its lowest
speed. A fan that's off has a power button instead, which turns it on again. Tap the fan's name to open its settings. They have
"On" and "Off" and the swing, the direction and the presets that the fan supports.

<p align="center">
  <img src="../images/fan-popup.png" alt="Three climate popups. A loft with only a fan: a picture of the fan, the speed Medium between minus and plus, and settings with On, Off and the direction. A study with an air conditioner in Fan only and a fan at 40%. A lounge with a row each for a radiator, an air conditioner and a fan" width="760">
</p>

Home Assistant doesn't provide names for a fan's speeds. Three speeds are called Low, Medium and High, and up to six are
numbers. More than six are shown as a percentage which changes by 10% with each tap. A fan that can only be turned on or off
always has the power button and it's lit while the fan is on.

Some infrared bridges add a fan as a `climate` entity. If its only modes are Off and Fan only then the popup shows it as a
fan, whichever key it's in. If it also reports modes that the fan doesn't have, like Cool, then use the `fan` key.

#### A cold room that isn't heating

The popup may say "thermostat 20.5°" under "Radiator" when a room is cold and the heating rests.
[Why isn't it heating?](../climate/how-it-fits-together.md#why-isnt-it-heating) explains when this appears.

#### The list of TRVs

A room with more than one TRV has a list of them. Tap "Radiators" to open it. The list is below the modes. If the TRVs have no
modes to choose from then there's only an arrow next to the name, without a gear, and the list opens on its own.

<p align="center">
  <img src="../images/setup-valves-room.png" alt="A bedroom with two TRVs: 20° Heating on the row, and a popup with one target and the list of the two TRVs open under Radiators" width="720">
</p>

Each TRV shows its own reading. A TRV that's heating has a small flame next to its reading. If the TRVs have different targets
then each one also shows its own, like "set to 18°". One that's turned off says "off". One that's open while its zone rests says "open · Upstairs resting" and has no flame. A TRV that has lost its
connection says "not answering". If its battery is low (20% or less) then "battery low" is next to its name. While the
list is closed "battery low" is shown under "Radiators" instead. The list can
help to find a fault: if one radiator says 23° and the other says 19.8° then the second one may not be working.

The list is read only. The buttons and the modes above it change every TRV in the room.

#### A window open while heating

With the room's window sensors in the `windows` key, a "Window open while heating" note appears when a window has been open for
2 minutes while the heating is on. The `open_window_minutes` key changes the 2 minutes.

The study below has two TRVs. One is heating and the one by the door has a low battery. The window has been open for six
minutes.

<p align="center">
  <img src="../images/climate-heating-popup.png" alt="A study's climate popup with the Radiators row heating to 20.5 degrees and its list of two TRVs open, where By the door shows battery low. The chart below shows the room temperature and the set temperature with marks for the times it was heating, and there is a Window open while heating note" width="375">
</p>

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
| `control` | `stepper` | `dial` shows the house climate popup's dial in place of the buttons. It has no effect in a room with both heating and an air conditioner |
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
