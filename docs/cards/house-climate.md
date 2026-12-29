# House climate

`lamplight-house-climate` · `lamplight-house-climate-detail`

These cards are for your home's heating and cooling. The panel shows how warm the house is, whether
anything is running and what it's set to. The target is changed in the popup.

The [quick start](../climate/quick-start.md) has a short config for each kind of home.

[← Back to the README](../../README.md)

## First, what kind of home is it?

Both cards need to know how your home is heated or cooled. The `system` key specifies this and is required.

| `system:` | Your home | For example | You provide | You can add |
|---|---|---|---|---|
| `thermostat` | One thermostat runs the boiler, heat pump or ducted system for the whole house. There can be zones or TRVs below it | Hive, Nest, ecobee, Honeywell Home, the controls of a Vaillant, Viessmann or Worcester Bosch boiler, AirTouch, Advantage Air | `thermostat` | `zones`, `hot_water`, `air` |
| `zones` | A few zones such as Upstairs and Downstairs, or radiators and underfloor heating, and no thermostat above them | Hive Multizone, a Nest on each floor, a Mitsubishi Ecodan or Vaillant aroTHERM heat pump with two zones | `zones` | `modes`, `hot_water`, `air` |
| `rooms` | Every room has its own TRV, thermostat or air conditioner | Tado, Drayton Wiser, evohome, Netatmo, Zigbee TRVs, underfloor heating with Heatmiser Neo or Warmup, a Daikin or Mitsubishi multi-split | `rooms` | `modes`, `hot_water`, `air` |

These are only examples of the kinds of hardware that is supported. Any device with a `climate` entity works. The
[example configs](../climate/examples.md) lists more models. The [climate guide](../climate/README.md) has a quick start for
each kind of home.

The `air` key is for air conditioners that work beside the heating. See [Air conditioners](#air-conditioners).

The `system` key also sets the layout of the popup.

### One thermostat

The popup has a dial for the whole house.

<p align="center">
  <img src="../images/setup-thermostat.png" alt="A Heating panel at 19.4 degrees set to 20.5, and its popup with a dial and Heating settings closed" width="720">
</p>

If your heating system has zones as well then add them with the `zones` key. Each zone has a chip on the panel and a row
under the dial with its own target. The quick start is
[a thermostat with zones](../climate/quick-start.md#a-thermostat-with-zones).

<p align="center">
  <img src="../images/thermostat-range.png" alt="A Heating and cooling panel set to 20–25 degrees with a chip for each zone, and its popup with a dial that has two handles, Settings closed and a row for Upstairs and the garden room" width="720">
</p>

This example is a heat pump that regulates the temperature within a specified range. The panel says "set to 20–25°" and the dial
has two handles. A heat pump goes in the `thermostat` key like any other thermostat.

### Zones

The popup has a row for each zone with its own − and + buttons. There's no dial because no single target covers the house.

<p align="center">
  <img src="../images/setup-zones.png" alt="A Heating panel that says Upstairs heating, with a chip for each zone, and its popup with a row for Upstairs and one for Downstairs" width="720">
</p>

### Rooms

The popup has the same kind of row for each room. With the `modes` key, buttons like Schedule and Away go above them.

<p align="center">
  <img src="../images/setup-rooms.png" alt="A Heating panel that says Dining room heating, with a chip for each room, and its popup with the house modes in Heating settings and a row for each room" width="720">
</p>

A home that only has air conditioners also uses `system: rooms`. The panel's heading is then "Air conditioning". There's a
picture under [Air conditioners](#air-conditioners).

### Which one is yours?

Look at your `climate` entities in Home Assistant. If one of them sets the target for the whole house then use
`thermostat`. If they're named after floors or parts of the house then use `zones`. If there is one for nearly every
room then use `rooms`.

The [room cards](climate.md#what-type-of-setup-do-you-have) don't have a `system` key. They use the `climate` key for a
room's own heating and the `zone` key for a zone that the room shares.

A key that doesn't fit your `system` shows an error that identifies the key and says what to do. The card also suggests
the right name for a misspelled key, such as `hot_water` for `hotwater`.

## lamplight-house-climate

### What it does

A panel for your home page. The large number on the left is the temperature your thermostat reads.
Below it is what the heating is doing: "Heating", "Idle" or "Off". On the right is the target, like
"set to 20.5°", with the hot water below it.

<p align="center">
  <img src="../images/thermostat.png" alt="The heating panel at 19.4 degrees, reading Heating, with a lit flame in the small house in its corner" width="375">
</p>

The mode only shows when it's different from usual. While the thermostat follows its
[schedule](../climate/schedules.md) there's a small clock beside "set to". In Boost mode the panel says "Mode Boost". A
thermostat that only has on and off has no schedule so it never shows a mode.

The house icon in the top right corner shows what the heating is doing. It has a flame inside it while the heating runs.
When the heating is on but resting it has three small champagne dashes and a faint light along the ground. When the
heating is off it has a silver power symbol. If the thermostat stops responding then the house is empty.

The panel's light is at full strength while the house heats and softer while it rests. When the heating is off only the
edge of the panel is lit.

<p align="center">
  <img src="../images/thermostat-states.png" alt="Three heating panels: heating with a lit flame and a warm glow, idle with three champagne dashes in the house, and off with a silver power symbol and no target" width="375">
</p>

The word under the number is what your thermostat reports. A thermostat can report that it's heating at 18.9° with a
target of 18.6° and the panel then says "Heating". Some thermostats don't report whether they're heating. In that case the
panel shows the mode and keeps its resting light.

The heating has a panel of its own because the target is for the whole house. Many thermostats are in the hallway but the
target doesn't belong on the hallway's climate row.

### You need

- A thermostat with a `climate` entity in Home Assistant. Any brand works, and so does a Generic Thermostat helper.
- Optional: a `water_heater` entity for your hot water.
- Optional: the `climate` entities for your heating zones.
- Optional: the `climate` entities for your air conditioners.

### Quick start

```yaml
type: custom:lamplight-house-climate
system: thermostat
thermostat: climate.house
hot_water: water_heater.hot_water
light_from: top-edge
tap_action:
  action: navigate
  navigation_path: '#heating'
```

This card is already a panel so don't put it inside a [`lamplight-panel`](panel.md). With `light_from: top-edge` the light
comes from the top edge.

### More options

<details>
<summary>All the options</summary>

| Key | Default | What it does |
|---|---|---|
| `system` | required | `thermostat`, `zones` or `rooms` |
| `thermostat` | none | The thermostat for the whole house. Needed with `system: thermostat` |
| `hot_water` | none | The hot water. Adds a "Hot water" reading |
| `zones` | none | A list of zones. Each one is an entity, or `{ entity, name, temperature }` to set a name or a sensor. Each zone has a small chip at the bottom. For a [ducted system](../climate/quick-start.md#ducted-air-conditioning) add `unit` |
| `rooms` | none | The same kind of list, for `system: rooms`. They can be air conditioners too |
| `air` | none | The air conditioners beside the heating. A list of entities, or `{ entity, name, zone, temperature }`. `zone` specifies what heats that room |
| `outdoor` | none | The air conditioners that share one outdoor unit. A list, or a list of lists. The panel shows a warning when one is set to heat and another to cool |
| `modes` | none | The entity that holds your house modes. A `climate`, `select` or `input_select`. Works with `zones` and `rooms` |
| `heading` | `{ label: Heating }` | The heading text. The default is "Heating & cooling" if the thermostat can cool or the `air` key is set, and "Air conditioning" if there is no heating |
| `heating_color` | `232,88,72` (ember) | The color of the light and the word while the house heats |
| `cooling_color` | `78,152,255` | The same while it cools |
| `idle_color` | `panel-rest` | The color while it rests or is off |
| `idle_fill` | `0.35` | How strong the light is while it rests, as a share of full strength |
| `tap_action` | open the thermostat's details | Any Home Assistant action. Point it at `#heating` to open the popup |

The panel also takes the [panel's own options](panel.md), such as `light_from`.

</details>

### Without the extras

- Without the `hot_water` key there's no hot water reading.
- Without the `zones` or `rooms` key there are no chips at the bottom.
- When the heating is off there's no target so the "set to" line is hidden.
- For a thermostat that has a range the line shows both numbers, like "set to 19–23°".

### Zones and rooms

Some houses have zones, such as Upstairs and Downstairs, instead of one thermostat. In others every room has its own
heating. This is the config for rooms:

```yaml
type: custom:lamplight-house-climate
system: rooms
rooms:
  - climate.lounge
  - climate.study
  - { entity: climate.bedroom_radiator, name: Bedroom }
modes: climate.controller
```

For zones use `system: zones` and a `zones` list. In both cases the large number is the average with a small "avg" beside
it.

The words under the number show which zones or rooms are running:

- One heats: "Upstairs heating".
- Two or more: "2 zones heating" (or "2 rooms heating").
- All of them heat: "Heating everywhere". Cooling works the same way.
- One heats while another cools: "Heating and cooling". The house icon shows a flame and waves together.
- Nothing is running: "Resting", or "Off" if everything is off.

<p align="center">
  <img src="../images/panel-words.png" alt="Four panels for the same three rooms: 2 rooms heating, Heating everywhere, Resting, and Resting with Mode Away on the right" width="720">
</p>

With `system: thermostat` the words show what the thermostat is doing and not what the zones are doing.

Each zone or room has a chip at the bottom with its name and temperature. A chip that's heating glows ember
along the bottom edge and a cooling one glows blue. Resting chips have no glow.

A room or an air conditioner shows
[the sensor defined in its Area](../climate/how-it-fits-together.md#which-temperature-a-room-shows) if there is one. A zone
shows its own reading. To specify another sensor add `temperature` to the entry:
`{ entity: climate.study, temperature: sensor.study_temperature }`. The average uses the same numbers as the chips.

Chips never take more than two lines. If there are too many then the resting ones at the end of the list are replaced by a
count, like "+3 resting". In a large house some of the running ones can be replaced too, like "+2 heating". Put the most
important rooms first. The popup always lists every room.

The name comes from the Area if the device has one. To set another name use
`{ entity: climate.upstairs, name: Upstairs }`.

### Air conditioners

With the `air` key the heating and the air conditioning each have a line of their own with the target on the right:

<p align="center">
  <img src="../images/one-panel.png" alt="A warm day on a Heating and cooling panel: the heating is idle and the lounge is cooling to 21 degrees. Its popup has a dial for the heating and a row for each air conditioner" width="720">
</p>

This is a warm day. The heating is idle and the lounge is being cooled to 21°. The rooms are below the thin line with the
running one in blue.

This is the panel with only heating and then with one, two and three rooms cooling:

<p align="center">
  <img src="../images/panel-lines.png" alt="Four house panels: a house that heats, then a warm day with one, two and three rooms cooling" width="720">
</p>

When the house is heating and cooling at the same time the light at the top of the panel shows both colors. If both are
in one room then that room's chip fades from red to blue. After 10 minutes a warning appears under the temperature,
"Lounge is heated and cooled at once", and the popup says what to change.
[Heating and cooling at the same time](../climate/how-it-fits-together.md#heating-and-cooling-at-the-same-time) has the
details.

The air conditioners can also have a panel of their own with `system: rooms`:

<p align="center">
  <img src="../images/setup-ac-panel.png" alt="A Heating panel that is idle, an Air conditioning panel below it with 2 rooms cooling, and the air conditioning popup with a row for each room" width="720">
</p>

The [quick start for the whole house](../climate/quick-start.md#the-whole-house) has the config for both ways.

Most air conditioners that share one outdoor unit can't heat and cool at the same time. List them in the `outdoor` key and
a warning appears when one is set to heat and another to cool:

<p align="center">
  <img src="../images/outdoor-clash.png" alt="An Air conditioning panel that says Heating and cooling clash, and its popup with a note that names the lounge and the bedroom" width="720">
</p>

### Ducted air conditioning

With a ducted system the large unit goes in the `thermostat` key and the rooms with a vent go in the `zones` key. A closed
vent is shown on its chip and on its row.

<p align="center">
  <img src="../images/setup-ducted.png" alt="An Air conditioning panel for a ducted system with a cooling Living chip and a closed Bedroom chip, and its popup with a dial for the unit, Settings closed and a row for each zone" width="720">
</p>

Each zone needs the `unit` key. The [ducted quick start](../climate/quick-start.md#ducted-air-conditioning) has the config.

### House modes

The `modes` key specifies the entity that holds the mode of the whole house. The panel only shows the mode when it isn't on
the schedule. The last of the four panels [above](#zones-and-rooms) has "Mode Away" on the right.

Lamplight has a word for the usual names: auto, schedule, eco, away, home, comfort, sleep, boost, activity,
day off, custom, manual, heat and off (AutoWithEco and HeatingOff too). Capitals, spaces and
underscores don't matter.

Any other name is shown almost unchanged. The card doesn't know if it means "schedule" so it always shows the word. If you
create an `input_select` for the modes then use options such as `schedule`, `away` and `eco`.

## lamplight-house-climate-detail

### What it does

This is the body of the house climate popup. At the top is a larger version of the house icon on the panel. It shows what the
heating is doing.

With `system: thermostat` there is a dial below it. The bright handle is the target. Drag it around the ring or tap the −
and + buttons. The card waits a second after the last change before it sends the new target so three quick taps on + are one
change for the thermostat. The small blue dot on the ring is the current temperature.

The middle of the dial shows the target, the current temperature and what the thermostat is doing. That word only changes
when the thermostat reports something new. It doesn't change to "Heating" as soon as the target is turned up. The ring is
ember to amber while the house heats and sky blue the rest of the time. While the house heats, there is a soft ember glow
in the middle of the dial. The glow is blue while the house cools.

Some thermostats regulate the temperature within a specified range. Home Assistant calls this heat/cool. The dial then has
two handles with the lit part of the ring between them. The middle shows "Heat to" and "Cool to". Tap one of these numbers to
select it and use − and +, or drag its handle. The selected handle is white and its number has a soft white light under it. The other handle is grey.
While a number is changing it glows ember (Heat to) or blue (Cool to) until the thermostat confirms it. The line under a
number identifies which one the thermostat is working to. The two always stay at least 1.5° (3°F) apart.

Both pictures below are the same heat pump. On the left it cools to one number. On the right it has two in Auto:

<p align="center">
  <img src="../images/setup-heat-pump.png" alt="A heat pump popup twice: in Cool, with a blue dial set to 22 degrees, and in Auto, with two numbers: heat to 20 and cool to 25" width="720">
</p>

This is the popup of a thermostat that only heats with its settings open:

<p align="center">
  <img src="../images/thermostat-popup.png" alt="The heating popup: the lit house at the top, a dial set to 20.5 degrees with the house at 19.4, and Heating settings open with the modes, the hot water and the tank" width="375">
</p>

The button with the gear at the bottom right of the dial opens the settings. They're closed each time the popup opens. Any
setting that differs from the usual one is shown on the other side, like "Schedule off". The hot water's temperature is shown
there too.

The settings have the thermostat's own modes: "Schedule", "On" and "Off". If the thermostat can also cool then "On" is called
"Heat" and "Off" is at the end. If it has a boost mode then there is a "Boost" button too. The active mode has a soft
silver light along its bottom edge.

With the `hot_water` key they also have the hot water modes. If the tank's temperature can be set then there is a "Tank" row
with its own − and +. The tank's own limits
still apply.

With the `air` key there's a row under the dial for each air conditioner with its own − and +. A small gear next to the room's
name shows that it has more settings. Tapping the name opens them: mode, fan speed, swing and preset. An air conditioner that's
off has a power button in place of the target.

With the `modes` key the house modes come first in the settings. Mode buttons take two rows at most. If there are more then a
"More" button holds the rest. The active mode is always visible.

With the `zones` or `rooms` key each one has its own row. The row shows the name, the temperature and the target between a −
and a + button. The card sends the new target a second after the last tap. While a zone heats, its row has a soft ember line
along the top and a glow under the target. Both are blue for a cooling zone. A resting zone only has a thin line above it. A
zone that's off says "Off" and has no buttons. A zone with two targets shows "Heat" and "Cool" between its buttons and its
temperature is under its name. With a house thermostat, a note under the zones says that each zone heats when the house thermostat
calls for heat.

With `system: zones` or `system: rooms` there's no dial because there's no single target. A line under the popup's title
shows which ones are running in the same words as the panel: "Upstairs heating" or "Heating and cooling". The line is
hidden when everything is resting.

If there are settings for the whole house, like the house modes, then "All rooms" or "All zones" is above the rows with the
current mode on the right. Tap it to open the settings.

### You need

- The same `system` and entities as the panel.

### Quick start

Put it in a [`lamplight-popup`](popups.md):

```yaml
type: custom:lamplight-popup
hash: '#heating'
heading: House
title: Heating
icon: mdi:radiator
accent: '232,88,72'
header_art: live
cards:
  - type: custom:lamplight-house-climate-detail
    system: thermostat
    thermostat: climate.house
    hot_water: water_heater.hot_water
```

With `header_art: live` the popup draws the house icon at the top.

### More options

<details>
<summary>All the options</summary>

| Key | Default | What it does |
|---|---|---|
| `system`, `thermostat`, `zones`, `rooms`, `modes`, `air`, `outdoor` | as the panel | Use the same values as on the panel |
| `hot_water` | none | The hot water. Adds its mode buttons, and a Tank row if the tank's temperature can be set |
| `heating_color`, `cooling_color`, `idle_color` | as the panel | The color of the word. While the house cools, the ring uses `cooling_color` too |
| `dial_heating_colors` | six colors, ember to amber | The ring's colors while the house heats, from the start of the ring to the handle. Two or more, as `r,g,b` or palette names |
| `dial_idle_colors` | six colors, sky blue | The ring's colors the rest of the time |
| `send_delay_ms` | `1000` | How long the card waits after the last change before it sends the new target, in milliseconds |

</details>

The `heating_color`, `cooling_color` and `send_delay_ms` keys can also be
[set once for the whole dashboard](climate.md#settings-for-the-whole-dashboard).

### Without the extras

With only the `thermostat` key the popup ends after the settings. With `system: zones` or `system: rooms` it has the rows
and, with the `modes` key, the house modes.
