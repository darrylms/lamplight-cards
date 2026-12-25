# Climate

`lamplight-climate` · `lamplight-climate-detail`

These cards show how warm a room is, how damp it is and whether it feels comfortable. The popup
explains the last day in plain words.

[← Back to the README](../../README.md)

<p align="center">
  <img src="../images/climate-row.png" alt="Climate rows that read Cool, Comfortable and Warm" width="375">
</p>

## lamplight-climate

### What it does

A row with the temperature now and a comfort word below it. On the right you'll see the humidity and how far the
temperature has moved in the last 24 hours, like "17.7–20.2° last 24 h". A soft wave along the bottom, in the
room's color, traces the same 24 hours. It's faint for yesterday and gets brighter towards now.

The comfort word looks at the humidity as well as the temperature. Between 18° and 25° (64° and 77° in
Fahrenheit) with normal
humidity it says "Comfortable". Colder is "Cool" and hotter is "Warm". Once the air gets humid (70% or
more) or dry (under 40%) the word tells you. If the temperature is fine you'll see just "Humid" or
"Dry". If it isn't you get both, like "Cool and humid". So green only shows when the room is fine on
both counts.

This is a row and not a panel, so put it inside a [`lamplight-panel`](panel.md).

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
| [Has a fan](#a-room-with-a-fan) | A ceiling fan, a tower fan, or a desk fan on a smart plug | nothing extra here. The fan gets [a row of its own](rows.md) |

The hardware is only there as an example. Any device with a `climate` entity works, and the
[example configs](../climate/examples.md) list more makes.

Give the room's popup, [`lamplight-climate-detail`](#lamplight-climate-detail), the same lines as the row.

### A room with no heating control of its own

One thermostat runs the whole house and this room just gets warm with the rest. The row shows how the room feels and there's no
line about the heating:

```yaml
- type: custom:lamplight-climate
  area: living_room
```

This is also right for the room where the thermostat hangs. Its target is for the whole house, so it belongs on
[`lamplight-thermostat`](thermostat.md) and not here.

### A room with its own heating

Tado, Drayton Wiser, evohome and Netatmo create one `climate` entity for each room, even if the room has more than one TRV. A
room thermostat for underfloor heating, like a Heatmiser Neo or a Warmup, is one entity too. Put it in `climate`:

```yaml
- type: custom:lamplight-climate
  area: living_room
  climate: climate.living_room
```

A small line then appears under the comfort word. While the room heats
you'll see a small flame and the target in ember, like "20.5° Heating". A cooling room gets a snowflake
and the target in blue. When the heating is resting the line just says "Set to 20.5°" in grey, and if
every TRV is off it goes away.

The comfort word doesn't change. It still tells you how the room feels, and the new line tells you what
the heating is doing about it. Two TRVs set to different targets show both ends, like
"19–21° Heating". A heat pump or air conditioner that holds the room between two numbers only shows the one
it's working to, like "20° Heating" or "24° Cooling". At rest you get both: "Set to 20–24°". A line that's
too long for the row carries on underneath, so nothing gets cut off.

<p align="center">
  <img src="../images/climate-heating.png" alt="A Climate row with a second line under Comfortable: a small flame, 21.5° in ember and the word Heating" width="375">
</p>

These are the lines you'll see most: heating, resting, two TRVs with different targets, and a range at rest.

<p align="center">
  <img src="../images/climate-lines.png" alt="Four climate rows: 20.5° Heating with a flame, Set to 20° in grey, 19–21° Heating for two TRVs, and Set to 20–24° for a range at rest" width="720">
</p>

### A room with several TRVs

Zigbee TRVs and Tado X have a `climate` entity for each TRV. If the room has two radiators then list both:

```yaml
climate:
  - { entity: climate.living_room_radiator_window, name: By the window }
  - { entity: climate.living_room_radiator_door, name: By the door }
```

The row treats them as one. The popup sets them together and lists what each TRV is doing.

### A TRV below a house thermostat

With Hive, or with Zigbee TRVs on an ordinary boiler, the TRV normally only opens and closes the radiator. The house thermostat decides
when the boiler runs. Put the TRV in `climate` and the house thermostat in `zone`:

```yaml
climate: climate.bedroom_trv
zone: { entity: climate.house, name: House }
```

The TRV sets the room's target. If it's open while the boiler rests, there's no flame and the popup says why: "House is set to 19°,
so it isn't heating".

Leave out `zone` if your TRVs can start the boiler themselves, for example with Hive's Heat on Demand. The house thermostat then no
longer decides whether the radiator gets warm.

### A room in a shared zone

Some houses heat by zone and not by room. Hive Multizone has a thermostat for each zone, and so does a house with a Nest on each
floor. A heat pump can have one zone for the radiators and one for the underfloor heating. Say the Study is in "Upstairs" and so is
the Bedroom. Specify the zone with `zone`:

```yaml
zone: climate.upstairs
```

While the zone heats the room, its name takes the place of the word "Heating", so you'll see a flame and
"20.5° Upstairs". That's the target, not how warm it is upstairs. Once the zone rests the name goes away
and the line says "Set to 20.5°".

<p align="center">
  <img src="../images/setup-zones-room.png" alt="The bedroom's climate row with a flame and 20° Upstairs, and its popup with a Heating section for the Upstairs zone" width="720">
</p>

A room with no TRVs takes its target and its state from the zone. If it has TRVs as well, the TRVs
lead and the zone is just the heat source. A TRV can be open while the zone rests. No heat is coming
then, so there's no flame and the line says "Set to 20°". With no room sensor the number comes from the
TRVs, then from the zone.

Don't put the same entity in both `climate` and `zone`. The card will tell you to pick one.

Several rooms can share a zone, and a room can be in more than one. Say your
bathroom gets some of its heat from downstairs and some from upstairs. List both:

```yaml
zone:
  - entity: climate.downstairs
    name: Downstairs
  - entity: climate.upstairs
    name: Upstairs
```

The row only names the zone that's working. If they both heat it says "Both zones", with both targets
when those differ, like "20–20.5°". When nothing is heating you get the target of the zone you listed
first, so put the main one at the top.

<p align="center">
  <img src="../images/climate-two-zones.png" alt="A bathroom in two zones: the row says 20° Upstairs, and the popup has a row for Downstairs, resting, and one for Upstairs, heating" width="720">
</p>

You change the target in the room's popup, so a tap on the row still opens that.

### A room with an air conditioner

A split unit from Daikin, Mitsubishi Electric or any other make is one `climate` entity. So is an older unit with an infrared
remote, once a Sensibo controls it. Put it in `air`:

```yaml
air: climate.bedroom_air_conditioner
```

<p align="center">
  <img src="../images/ac-row.png" alt="A bedroom's climate row on a warm day: 25.8 degrees, Warm, with a snowflake and 22° Cooling on the line below" width="375">
</p>

The line under the comfort word tells you what it's doing. Here the bedroom is warm and the air conditioner is
bringing it down to 22°. You'd see a flame when it heats, a drop while it dries or a small fan when it only moves
the air.

### A room with heating and an air conditioner

Say the lounge has a Tado TRV and a Daikin split unit. The heating goes in `climate`, or in `zone` if the room shares a zone. The air
conditioner goes in `air`:

```yaml
climate: climate.lounge
air: climate.lounge_air_conditioner
```

The line under the comfort word then names both. If one heats while the other cools for 10
minutes, an amber triangle lets you know. Most of the time only one of them is working:

<p align="center">
  <img src="../images/setup-both-room.png" alt="The lounge with its radiator heating to 20 degrees and its air conditioner off, and a popup with a row for each of them" width="720">
</p>

The quick start for [a room with both](../climate/quick-starts.md#a-room-with-both) shows the warning too.

### A room with a ducted vent

With AirTouch or Advantage Air there's one large unit for the house and a zone for each room. The room's zone goes in `zone` and
`unit` specifies the ducted unit:

```yaml
zone: { entity: climate.living_zone, name: Living, unit: climate.ducted_unit }
```

<p align="center">
  <img src="../images/setup-ducted-room.png" alt="The living room cooling to 22 degrees on its row, and its popup with the target and the closed Air conditioner settings box" width="720">
</p>

### A room with a fan

A fan moves the air but it doesn't change the temperature, and in Home Assistant it's a `fan` entity and not a `climate` one. The
climate row can't use it. Give the fan its own [`lamplight-row`](rows.md) below the climate row, in the same panel:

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

The fan's row says if it's on and has a switch. If the fan has presets, like Sleep, the row shows the one that's on. A tap
on the row opens the fan's details, where you can change the speed.

A fan without smart controls can go on a smart plug. The plug is a `switch`, so use `kind: toggle`:

```yaml
- type: custom:lamplight-row
  kind: toggle
  entity: switch.bedroom_desk_fan
  name: Desk fan
  icon: mdi:fan
  accent: rose
```

Here are three fans: one that's on, one with its Sleep preset and a desk fan on a smart plug that's off.

<p align="center">
  <img src="../images/climate-fan-rows.png" alt="Three fan rows: a ceiling fan that says on, a tower fan that says sleep, and a desk fan in grey that says off" width="375">
</p>

This section is about a standalone fan. The fan of an air conditioner is part of `air`, and its speed will appear in the room's popup.

### More lines you might see

Here are four more. The last room has no temperature sensor and its air conditioner doesn't measure
the temperature either, so the row shows what it's doing.

<p align="center">
  <img src="../images/ac-rows.png" alt="Four climate rows: one that dries and stops at 18 degrees, one in Fan only, one with its vent closed, and one with no temperature reading that says Cooling" width="720">
</p>

There's a lot more to say about air conditioners, so they have [their own pages](../climate/README.md). Start with
the [quick starts](../climate/quick-starts.md#one-air-conditioner).

### You need

- An area in Home Assistant with a temperature sensor [picked in its settings](../climate/how-it-fits-together.md#which-temperature-a-room-shows). A device in `climate`, `zone` or
  `air` that measures the temperature works too.
- Optional: a humidity sensor, picked in the same place.
- Optional: the room's heating zone, TRVs or air conditioner.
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

Give each row its room's color so that the wave matches the lights in that room.

### More options

<details>
<summary>All the options</summary>

| Key | Default | What it does |
|---|---|---|
| `area` | the area of the room's devices | The room's area in Home Assistant, by its name or its ID. The card uses the temperature and humidity sensors [you picked for it](../climate/how-it-fits-together.md#which-temperature-a-room-shows). A room with no `climate`, `zone` or `air` needs this one |
| `temperature`, `humidity` | the area's sensors | Only for [special cases](../climate/how-it-fits-together.md#special-cases): a sensor to use in place of the area's, or `device` |
| `climate` | none | The room's own heating zone or TRVs: one entity or a list |
| `air` | none | The room's air conditioner: one entity, or `{ entity, name }`. The entry can also hold [corrections for the unit](../climate/device-file.md) |
| `zone` | none | The shared heating zone the room is in, such as Upstairs. One entity, `{ entity, name }` or a list with the main zone first. Its name shows while it heats. For a [ducted zone](../climate/quick-starts.md#ducted-air-conditioning) add `unit` |
| `heating_color` | ember, `232,88,72` | The color of the target while the room heats. The flame keeps its own colors |
| `accent` | `90,150,245` | The room's color, for the wave and the glow under the number |
| `comfort_range` | `[18, 25]` °C (`[64.4, 77]` °F) | Below the first number is "Cool", above the second is "Warm". In your system units |
| `dry_below` | `40` | Under this humidity the comfort word says dry (%) |
| `comfort_words` | Cool, Warm, Comfortable, Humid, Dry, and | Your own words: `{ cool, warm, comfortable, humid, dry, and }`. A two-part word is put together as cool + and + humid |
| `comfort_colors` | the [comfort colors](../styling.md#reserved-styles) | Your own colors: `{ cool, warm, comfortable, humid, dry }` |
| `humidity_range` | `[45, 65]` | The dry and damp ends of the humidity color |
| `humidity_colors` | three blues | The humidity color: dry, middle, damp |
| `damp_range` | `[60, 70]` | From the second number the drop icon glows and the comfort word says humid (%) |
| `humid_icon_color` | soft white | The color of the drop icon |
| `show_wave` | `true` | `false` hides the 24-hour wave |
| `tap_action` | open the temperature's details | Any Home Assistant action. Point it at a popup to open the room's climate sheet |

</details>

### Without the extras

Without a humidity sensor, the 24-hour range moves up into its place and gets a little bigger. On a new install,
you'll see the wave and the range once there is some history to draw from.

If the temperature sensor stops, the row says "--" and "No reading". An air conditioner that doesn't measure the
temperature, in a room with no sensor, shows what it's doing in place of the number.

"No area sensor" means nobody has picked a temperature sensor for the area yet. [Here's where you do
that](../climate/how-it-fits-together.md#which-temperature-a-room-shows).

No room sensor but you have TRVs? The row uses the average of what the TRVs read. It works, but a TRV
sits right on the radiator, so it reads a degree or three high while the radiator is hot. A separate room
sensor gives you the honest number.

### Tips

- In a cold climate, try `comfort_range: [17, 23]`. In a warm one, `[20, 27]`. In Fahrenheit that's
  about `[63, 73]` and `[68, 81]`.
- Does a room read "humid" more often than you'd like? Try `damp_range: [65, 75]`. It moves the drop's
  glow too, and on the popup the "humid" notes.
- To open the room's climate popup from the row, add
  `tap_action: { action: navigate, navigation_path: '#living-room-climate' }`.

## lamplight-climate-detail

### What it does

This is the body of a room's climate popup. It's built around the questions you would actually ask
about a room.

The first is how it feels now. The temperature is in large type, with the comfort word and the
humidity beside it. The next is how it's been. For that there is a chart of the last 24 hours, which
shades the night, marks the high and low, and shows the outside temperature as a faint dotted line.
Below it is one line about the nights.

After that comes anything worth a look, but only if there is something: the room has stayed humid
all week, or it's been much colder or warmer than the week before. You won't see this part on a
normal day.

### Heating in the popup

Give the popup the same `climate` (or `zone`) as the row and it gets a Heating section between the
temperature and the chart. It shows what the heating is doing next to the target, with a minus and a plus
ring either side. You'll see a flame and "Heating", a snowflake and "Cooling", or "Set to 20.5°" when
it's resting. If your TRVs have different targets, the range is there too. Each tap moves the
target one step. The card waits a second after your last tap and then sends the new target to every
TRV in the room, so they all end up on the same number. If two TRVs were set differently, the
first tap brings them together.

While the room heats, the target is a little warmer than white and has a soft ember glow under it. A
cooling room gets a blue one. The glow fades in and out, and it's gone when the room rests.

Some heat pumps and air conditioners hold the room between two numbers. They heat below the first one and
cool above the second. For those the popup shows both, "Heat" and "Cool", between the minus and the plus.
Tap a number to pick it and the buttons change that one. The number you've picked has a soft white light
under it. While you change it, it glows in its own color (ember for Heat, blue for Cool) until the device
confirms the new number. The two never get closer than 1.5° (3°F). When one reaches the other it just stops.

<p align="center">
  <img src="../images/climate-range-room.png" alt="A garden room that heats: 20° Heating on the row, and a popup with Heat 20 and Cool 24 between the minus and the plus" width="720">
</p>

A room with a `zone` and no TRVs sets the zone, and says so: "for all of Upstairs". Anything else
in that zone changes too, so the line is worth reading. With TRVs and a zone, the
TRVs lead and a quiet line tells you what the zone is doing, like "Upstairs is heating". Two zones get
a line each.

Is the room in two zones, with no TRVs? Then you get a row for each one, in the order you listed them.
The row shows the zone's name, what it's doing ("Heating", "Cooling" or "Resting") and its own minus and
plus, so you can turn up Upstairs and leave Downstairs alone. Other rooms in that zone change with it.

#### When the TRVs and the zone disagree

Sometimes the TRVs ask for heat and the zone never calls for it. Maybe the zone is set lower than the room, like
here. Someone turned the bedroom up to 21°, but Upstairs is set to 19° and it's warm enough already.

<p align="center">
  <img src="../images/climate-zone-rests.png" alt="A bedroom at 17.4 degrees with its TRVs set to 21: the row says Set to 21° with no flame, and the popup says in red that Upstairs is set to 19°, so it isn't heating. Both TRVs read open, Upstairs resting" width="720">
</p>

If that goes on for 2 minutes the popup says "Set to 21°" with no glow, and a line in ember tells you why: "Upstairs is
set to 19°, so it isn't heating". It'd be wrong to say the room is heating when no heat is coming. To warm the bedroom,
turn Upstairs up.

Prefer a dial? Add `control: dial` and you get the same dial as the [heating popup](thermostat.md).
It's bigger, so the chart moves further down the screen.

<p align="center">
  <img src="../images/climate-dial.png" alt="The dining room heating to 20 degrees, with a dial in its popup in place of the buttons" width="720">
</p>

The chart picks up two extra things. A dashed line shows the target over the day, with the current
target written where it last changed. A thin ember strip along the bottom marks each time the heating
was on.

With an air conditioner in `air` you get an Air conditioning section, with a power switch and a box for the
mode, the fan and the rest. [How it fits together](../climate/how-it-fits-together.md#an-air-conditioners-popup)
walks you through it.

<p align="center">
  <img src="../images/ac-popup.png" alt="A bedroom with an air conditioner: 20° Heating on the row, and a popup with a power switch, the target and the open Air conditioner settings box with the mode, fan speed, swing and preset" width="720">
</p>

Does the room feel cold while the heating rests? The popup may say "The thermostat reads 20.5°", and
[that's your answer](../climate/how-it-fits-together.md#why-isnt-it-heating).

With more than one TRV you also get a TRVs list.

<p align="center">
  <img src="../images/setup-valves-room.png" alt="A bedroom with two TRVs: 20° Heating on the row, and a popup with one target and a list of the two TRVs" width="720">
</p>

Each TRV has its own reading and its target. A
TRV that's letting heat in has a small flame next to its reading and a brighter name. One that's open
while its zone rests says "open · Upstairs resting" and gets no flame. A TRV that's dropped off the
network says "not answering". This is handy when a room won't warm up: if one radiator says 23° and the other says 19.8°, the second one
probably isn't working. If a TRV's battery runs low (20% or less) you'll see "battery low" next to
its name.

The list is for reading only. The buttons above set every TRV in the room to the same target.

Add the room's window sensors with `windows` and you'll get a "Window open while heating" note when a
window has been open for 2 minutes while the heating is on. You can change the wait with
`open_window_minutes`.

The study below has two radiators. One is heating, the one by the door has a low battery, and the
window has been open for six minutes.

<p align="center">
  <img src="../images/climate-heating-popup.png" alt="A study's climate popup with a Heating section showing a flame and the word Heating, with the target between minus and plus buttons, a chart with a dashed target line and ember heating marks, a Radiators list where By the door shows battery low, and a Window open while heating note" width="375">
</p>

The picture at the top of the popup is made from the room. Below 20.5° (69° F) it's a frost crystal, which
grows as the room cools. From 20.5° it's a sun, which grows and turns from pale yellow to amber as
the room warms. If the air is damp, a soft mist gathers under it.

<p align="center">
  <img src="../images/climate-popup.png" alt="A room's climate popup, with the last 24 hours drawn as a chart" width="375">
</p>

The three rooms below each have something worth a look. The bedroom is cool, and colder than usual.
The study is warm, and warmer than usual. The bathroom has been humid for most of the week, so the
mist under its crystal is thicker. It's at 71% right now, so its word says "Cool and humid".

<p align="center">
  <img src="../images/climate-popup-notes.png" alt="Three climate popups: a cool bedroom with a frost crystal and a Colder than usual note, a warm study with a sun and a Warmer than usual note, and a bathroom reading Cool and humid, with a misty crystal and a Humid most of the week note" width="760">
</p>

### You need

- The same `area` as the room's row.
- Optional: an outside temperature sensor.
- Optional: the room's heating zone, TRVs or air conditioner, and its window sensors.
- About 8 days of history before the "worth a look" checks can compare with the week before.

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
    outside: sensor.outside_temperature
    line_color: marigold
```

### More options

<details>
<summary>All the options</summary>

| Key | Default | What it does |
|---|---|---|
| `area` | the area of the room's devices | The room's area in Home Assistant, by its name or its ID. The card uses the temperature and humidity sensors [you picked for it](../climate/how-it-fits-together.md#which-temperature-a-room-shows). A room with no `climate`, `zone` or `air` needs this one |
| `temperature`, `humidity` | the area's sensors | Only for [special cases](../climate/how-it-fits-together.md#special-cases): a sensor to use in place of the area's, or `device` |
| `air` | none | The room's air conditioner, the same as on the row |
| `settings_title` | `Air conditioner settings` | The name of the settings box |
| `climate` | none | The room's own heating zone or TRVs. Each one can be an entity or `{ entity, name }` to give a radiator your own name |
| `zone` | none | The shared heating zone the room is in. One entity, `{ entity, name }` or a list. The TRVs lead when you give both |
| `control` | `stepper` | `dial` swaps the buttons for the heating popup's dial. It does nothing in a room with both heating and an air conditioner |
| `windows` | none | The room's window sensors, for the "Window open while heating" note |
| `open_window_minutes` | `2` | How long a window has to be open while the heating is on before you see the note |
| `heating_color` | ember, `232,88,72` | The color of the heating in the section and the chart. The glow under the target keeps its own colors |
| `send_delay_ms` | `1000` | How long the card waits after your last tap before it sends the target |
| `outside` | none | The outside temperature sensor, drawn as a dotted line |
| `line_color` | white | The color of the room's line in the chart |
| `bedroom` | `false` | `true` for a bedroom: the nights line says how many nights were cool enough to sleep well |
| `sleep_max_temp` | `20` °C (`68` °F) | A night warmer than this on average is too warm for sleep. In your system units |
| `unusual_gap` | `2` °C (`3.6` °F) | How far past last week's coldest or warmest the room has to go before you see "Colder than usual" or "Warmer than usual" |
| `night_hours` | `[23, 7]` | When night starts and ends, for the shading |
| `damp_range` | `[60, 70]` | The humidity bands for "humid" (%). The comfort word says humid from the second number |
| `comfort_range`, `comfort_words`, `dry_below` | as the row | The same as on `lamplight-climate`, so the popup and the row use the same word |
| `graph` | none | Any card for the foot of the sheet, for example a [mini-graph-card](../companions.md#mini-graph-card-graphs-in-the-popups) |

</details>

### Without the extras

Without a humidity sensor, there is no humidity reading and no "humid" note. Without `outside`, the chart
only shows the room. If you leave out `graph`, the sheet ends after its own chart.

Without `climate`, `zone` or `air` there's no Heating section, no target line and no radiators. A room with
TRVs and no temperature sensor uses the average of the TRVs, shows "avg" beside the number, and says
"measured at the radiators" under it so you know where the number comes from. If the reading comes from an air
conditioner it says "measured at the air conditioner", and a room with only a zone says "measured at the Upstairs
thermostat".
