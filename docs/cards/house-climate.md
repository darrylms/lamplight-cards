# House climate

`lamplight-house-climate` · `lamplight-house-climate-detail`

These cards are for your home's heating and cooling. The panel shows how warm the house is, whether
anything is running and what it's set to. The target can be changed in the popup or on the panel itself.

The [quick start](../climate/quick-start.md) has a short config for each kind of home.

[← Back to the README](../../README.md)

## The system key

Both cards need to know how your home is heated or cooled. The `system` key specifies this and is required. It also sets the
layout.

| `system:` | Your home | You provide | You can add |
|---|---|---|---|
| `thermostat` | One thermostat sets the target for the whole house. There can be zones or TRVs below it | `thermostat` | `zones`, `hot_water`, `air` |
| `zones` | A few zones such as Upstairs and Downstairs and no thermostat above them | `zones` | `modes`, `hot_water`, `air` |
| `rooms` | Nearly every room has its own TRV, thermostat or air conditioner | `rooms` | `modes`, `hot_water`, `air` |

[Climate systems](../climate/README.md) has a table of homes and hardware to help you choose. The `air` key is for air
conditioners that work beside the heating. See [Air conditioners](#air-conditioners).

The [room cards](climate.md#required-keys) don't have a `system` key.

A key that doesn't fit your `system` shows an error that identifies the key and says what to do. The card also suggests
the right name for a misspelled key, such as `hot_water` for `hotwater`.

## Putting it together

The panel opens the popup when it's tapped. The panel's `navigation_path` and the popup's `hash` need to be the same. This example
is for a home with one thermostat. Both cards go on the same view:

```yaml
- type: custom:lamplight-house-climate
  system: thermostat
  thermostat: climate.house
  hot_water: water_heater.hot_water
  light_from: top-edge
  tap_action:
    action: navigate
    navigation_path: '#heating'
- type: custom:lamplight-popup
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

This card is already a panel so don't put it inside a [`lamplight-panel`](panel.md). With `light_from: top-edge` the light
comes from the top edge. With `header_art: live` the popup draws the house icon at the top.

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

See [Putting it together](#putting-it-together).

### The controls on the panel

With the `control` key the target can be changed on the panel:

| `control:` | What the panel has |
|---|---|
| `dial` | A dial for the house thermostat. It needs `system: thermostat` |
| `stepper` | A row with − and + for each device. It works with every `system` |

<p align="center">
  <img src="../images/controls-house.png" alt="A Heating panel with a dial, and a Heating panel with a row for each of three rooms" width="720">
</p>

With both of them each zone, room and air conditioner has a row of its own, which replaces its chip. The mode and the hot water are
in the settings: behind the gear of the dial, the name of the thermostat or "All rooms". [Device rows](../climate/device-rows.md)
explains the rows and [The dial](#the-dial) explains the dial.

The heading still opens the `tap_action` and so does the temperature if it's shown. The controls don't. The popup is optional
with this key. [Layouts for the climate controls](../climate/controls.md#house-dial) has a config for each.

With `light_style: quiet` the panel has a soft slate light all the time and not a red or blue one. It needs the `control` key
because without controls the light shows what the heating is doing.

### More options

<details>
<summary>All the options</summary>

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `system` | choice | required | `thermostat`, `zones` or `rooms` |
| `thermostat` | climate entity | none | The thermostat for the whole house. Needed with `system: thermostat` |
| `hot_water` | water_heater entity | none | The hot water. Adds a "Hot water" reading |
| `zones` | list of climate entities or entries | none | A list of zones. Each one is an entity, or `{ entity, name, temperature }` to set a name or a sensor. Each zone has a small chip at the bottom. For a [ducted system](../climate/quick-start.md#ducted-air-conditioning) add `unit` |
| `rooms` | list of climate entities or entries | none | The same kind of list, for `system: rooms`. They can be air conditioners too |
| `air` | list of climate entities or entries | none | The air conditioners beside the heating. A list of entities, or `{ entity, name, zone, temperature }`. `zone` specifies what heats that room |
| `outdoor` | list of climate entities | none | The air conditioners that share one outdoor unit. A list, or a list of lists. The panel shows a warning when one is set to heat and another to cool |
| `modes` | climate, select or input_select entity | none | The entity that holds your house modes. A `climate`, `select` or `input_select`. Works with `zones` and `rooms` |
| `control` | choice | none | `dial` or `stepper`: [set the target on the panel](#the-controls-on-the-panel) |
| `light_style` | choice | the color of the heating | `quiet`: a soft slate light. Only with `control` |
| `heading` | group of keys | `{ label: Heating }` | The heading text. The default is "Heating & cooling" if the thermostat can cool or the `air` key is set, and "Air conditioning" if there is no heating |
| `heating_color` | color | `232,88,72` (ember) | The color of the light and the word while the house heats |
| `cooling_color` | color | `78,152,255` | The same while it cools |
| `idle_color` | color | `panel-rest` | The color while it rests or is off. `panel-rest` is a [soft slate](../styling.md#reserved-styles) |
| `idle_fill` | number, 0 to 1 | `0.35` | How strong the light is while it rests. `1` is as strong as while it heats and `0` is no light |
| `send_delay_ms`, `dial_heating_colors`, `dial_idle_colors` | the same as on the popup | as the popup | With `control`: the same as [on the popup](#lamplight-house-climate-detail) |
| `tap_action` | [action](../option-types.md#actions) | open the thermostat's details | What a tap does. Point it at `#heating` to open the popup |

The panel also takes the [panel's own options](panel.md), such as `light_from`.

</details>

### Without the extras

- Without the `hot_water` key there's no hot water reading.
- Without the `zones` or `rooms` key there are no chips at the bottom.
- When the heating is off there's no target so the "set to" line is hidden.
- For a thermostat that has a range the line shows both numbers, like "set to 19–23°".

### Zones and rooms

With `system: zones` or `system: rooms` there's no thermostat for the whole house. The [quick
start](../climate/quick-start.md#heating-zones) has the config. The large number is the average of the zones or
rooms with a small "avg" beside it.

The words under the number show which zones or rooms are running:

- One heats: "Upstairs heating".
- Two or more: "2 zones heating" (or "2 rooms heating").
- All of them heat: "Heating everywhere". Cooling works the same way.
- One heats while another cools: "Heating and cooling". The house icon shows a flame and waves together.
- Nothing is running: "Resting", or "Off" if everything is off.
- The heating is on but doesn't report what it's doing: "Heat mode" or "Schedule mode".

<p align="center">
  <img src="../images/panel-words.png" alt="Four panels for the same three rooms: 2 rooms heating, Heating everywhere, Resting, and Resting with Mode Away on the right" width="720">
</p>

With `system: thermostat` the words show what the thermostat is doing and not what the zones are doing.

Each zone or room has a chip at the bottom with its name and temperature. A chip that's heating glows ember
along the bottom edge and a cooling one glows blue. Resting chips have no glow.

A room or an air conditioner shows
[the sensor defined in its Area](../climate/how-it-fits-together.md#room-temperature-source) if there is one. A zone
shows its own reading. To specify another sensor add `temperature` to the entry:
`{ entity: climate.study, temperature: sensor.study_temperature }`. The average uses the same numbers as the chips.

Chips never take more than two lines. If there are too many then the resting ones at the end of the list are replaced by a
count, like "+3 resting". The count says "+3 more" if the rooms don't report what they're doing. In a large house some of
the running ones can be replaced too, like "+2 heating". Put the most important rooms first. The popup always lists every room.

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

The air conditioners can also have a panel of their own with `system: rooms`. The [quick start for the whole
house](../climate/quick-start.md#the-whole-house) has the config for both ways and for
[units that share an outdoor unit](../climate/quick-start.md#units-that-share-an-outdoor-unit).

### Ducted air conditioning

With a ducted system the large unit goes in the `thermostat` key and the rooms with a vent go in the `zones` key. A closed
vent is shown on its chip and on its row. The [ducted quick start](../climate/quick-start.md#ducted-air-conditioning) has the
config.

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

With `system: thermostat` there is a dial below it. Each zone, room and air conditioner has a row of its own under it. [Device
rows](../climate/device-rows.md) explains the rows.

With `system: zones` or `system: rooms` there's no dial because there's no single target. A line under the popup's title
shows which ones are running in the same words as the panel: "Upstairs heating" or "Heating and cooling". The line is
hidden when everything is resting.

### The list of rooms

With `system: rooms` and the `air` key the popup lists each room with its devices below it, like "Radiator" and "Air
conditioner". The symbol beside a device shows what it's doing: a flame for heating, a snowflake for cooling, a drop for drying
or a fan. A device that's resting has no symbol and one that's off has a power button.

<p align="center">
  <img src="../images/house-by-room.png" alt="The popup of a home with a radiator and an air conditioner in the lounge, the bedroom and the study. On a winter evening the lounge radiator and the study air conditioner are heating. On a summer day the lounge air conditioner is cooling and the one in the bedroom is drying" width="720">
</p>

An air conditioner is listed in the room whose heating its `zone` specifies. Without a `zone` it's listed in the room with
the same name. If there's no such room then it has a room of its own at the end of the list.

If you'd rather have all the radiators together and then all the air conditioners, add `group_by: device` to the popup's card:

```yaml
type: custom:lamplight-house-climate-detail
system: rooms
group_by: device
rooms:
  - entity: climate.lounge_trv
    name: Lounge
air:
  - entity: climate.lounge_ac
    name: Lounge
    zone: climate.lounge_trv
```

Each row then has the name of its room and the room's temperature. The `group_by` key has no effect without the `air` key.

<p align="center">
  <img src="../images/house-by-device.png" alt="The same home on the same winter evening with group_by set to device: a list of three radiators and below it a list of three air conditioners, each with its room's temperature" width="375">
</p>

### The dial

The dial is the same in the popup and on a panel with `control: dial`.

The bright handle is the target. Drag it around the ring or tap the − and + buttons. The card waits a second after the last
change before it sends the new target so three quick taps on + are one change for the thermostat. The small blue dot on the ring is
the current temperature.

The middle of the dial shows the target, the current temperature and what the thermostat is doing. That word only changes
when the thermostat reports something new. It doesn't change to "Heating" as soon as the target is turned up. The ring is
ember to amber while the house heats and sky blue the rest of the time. While the house heats, there is a soft ember glow
in the middle of the dial. The glow is blue while the house cools.

Some thermostats regulate the temperature within a specified range. Home Assistant calls this heat/cool. The dial then has
two handles with the lit part of the ring between them. The middle shows "Heat to" and "Cool to". Tap one of these numbers to
select it and use − and +, or drag its handle. The selected handle is white and the other one is grey. The line under a
number identifies which one the thermostat is working to. The two always stay at least 1.5° (3°F) apart.

<p align="center">
  <img src="../images/thermostat-range.png" alt="A Heating and cooling panel set to 20–25 degrees with a chip for each zone, and its popup with a dial that has two handles and a row each for Upstairs and the garden room" width="720">
</p>

### The settings of the house

The mode of the heating and the hot water are in the settings, which are closed each time the popup opens. This is the popup of a
thermostat that only heats with its settings open:

<p align="center">
  <img src="../images/thermostat-popup.png" alt="The heating popup: the lit house at the top, a dial set to 20.5 degrees with the house at 19.4, and the settings open with the mode, the hot water and the tank" width="375">
</p>

- With a dial the button with the gear at its bottom right opens them. Any setting that differs from the usual one is shown on the
  other side, like "Schedule off". The hot water's temperature is shown there too.
- With `control: stepper` and a thermostat on the panel, tap the thermostat's name.
- Without a thermostat they open from "All rooms" or "All zones" above the rows. The current mode is on the right.

The settings have the thermostat's own modes: "Schedule", "On" and "Off". If the thermostat can also cool then "On" is called
"Heat" and "Off" is at the end. If it has a boost mode then there is a "Boost" button too. The active mode has a soft
silver light along its bottom edge.

With the `hot_water` key they also have the hot water modes. If the tank's temperature can be set then there is a "Tank" row
with its own − and +. The tank's own limits still apply.

With the `modes` key the [house modes](#house-modes) come first. Mode buttons take two rows at most. If there are more then a
"More" button holds the rest. The active mode is always visible.

### You need

- The same `system` and entities as the panel.

### Quick start

See [Putting it together](#putting-it-together).

### More options

<details>
<summary>All the options</summary>

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `system`, `thermostat`, `zones`, `rooms`, `modes`, `air`, `outdoor` | the same as on the panel | as the panel | Use the same values as on the panel |
| `hot_water` | water_heater entity | none | The hot water. Adds its mode buttons, and a Tank row if the tank's temperature can be set |
| `group_by` | choice | `room` | `room` or `device`: how the popup [lists the rooms](#the-list-of-rooms). Only with `system: rooms` and `air` |
| `heating_color`, `cooling_color`, `idle_color` | color | as the panel | The color of the word. While the house cools, the ring uses `cooling_color` too |
| `dial_heating_colors` | list of colors: `[persimmon, honey]` | six colors, ember to amber | The ring's colors while the house heats, from the start of the ring to the handle. Two or more, as `r,g,b` or palette names |
| `dial_idle_colors` | list of colors: `[denim, cerulean]` | six colors, sky blue | The ring's colors the rest of the time |
| `send_delay_ms` | number | `1000` | How long the card waits after the last change before it sends the new target, in milliseconds |

</details>

The `heating_color`, `cooling_color` and `send_delay_ms` keys can also be
[set once for the whole dashboard](../shared-settings.md).

### Without the extras

With only the `thermostat` key the popup ends after the dial. With `system: zones` or `system: rooms` it has the rows
and, with the `modes` key, the house modes.
