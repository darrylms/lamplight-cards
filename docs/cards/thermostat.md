# Heating and cooling

`lamplight-thermostat` · `lamplight-thermostat-detail`

These cards are for your home's heating and air conditioning. The panel tells you how warm the house is, whether
anything is running right now and what it's set to. The popup is where you change the target.

New to this? The [quick starts](../climate/quick-starts.md) have a short config for each kind of home.

[← Back to the README](../../README.md)

## First, what kind of home is it?

Both cards need to know how your home is heated or cooled, so every config starts with `system:`.

| `system:` | Your home | For example | You provide | You can add |
|---|---|---|---|---|
| `thermostat` | One thermostat runs the boiler, heat pump or ducted system for the whole house. There can be zones or TRVs below it | Hive, Nest, ecobee, Honeywell Home, the controls of a Vaillant, Viessmann or Worcester Bosch boiler, AirTouch, Advantage Air | `thermostat` | `zones`, `hot_water`, `air` |
| `zones` | A few zones such as Upstairs and Downstairs, or radiators and underfloor heating, and no thermostat above them | Hive Multizone, a Nest on each floor, a Mitsubishi Ecodan or Vaillant aroTHERM heat pump with two zones | `zones` | `modes`, `hot_water`, `air` |
| `rooms` | Every room has its own TRV, thermostat or air conditioner | Tado, Drayton Wiser, evohome, Netatmo, Zigbee TRVs, underfloor heating with Heatmiser Neo or Warmup, a Daikin or Mitsubishi multi-split | `rooms` | `modes`, `hot_water`, `air` |

The hardware is only there as an example. Any device with a `climate` entity works. You can look up more makes in the
[example configs](../climate/examples.md). The [climate guide](../climate/README.md) has a quick start for each kind of home.

`air` is for air conditioners that work beside the heating. See [Air conditioners](#air-conditioners).

Your choice also decides what the popup looks like.

### One thermostat

You get a dial for the whole house.

<p align="center">
  <img src="../images/setup-thermostat.png" alt="A Heating panel at 19.4 degrees set to 20.5, and its popup with a dial and the closed Heating settings box" width="720">
</p>

If your heating system has zones as well, add them with `zones`. They get chips on the panel and rows under the dial,
and each one has its own target. The quick start is [a thermostat with zones](../climate/quick-starts.md#a-thermostat-with-zones).

<p align="center">
  <img src="../images/thermostat-range.png" alt="A Heating and cooling panel set to 20–25 degrees with a chip for each zone, and its popup with a dial that has two knobs, the closed settings box and a row for Upstairs and the garden room" width="720">
</p>

This one is a heat pump that keeps the house between two temperatures, so the panel says "set to 20–25°" and the dial
has two knobs. A heat pump goes in `thermostat` like any other thermostat.

### Zones

There's a row for each zone with its own − and + buttons. There's no dial, because no single target covers the house.

<p align="center">
  <img src="../images/setup-zones.png" alt="A Heating panel that says Upstairs heating, with a chip for each zone, and its popup with a row for Upstairs and one for Downstairs" width="720">
</p>

### Rooms

You get the same kind of rows, one for each room. Add `modes` and buttons like Schedule and Away go above them.

<p align="center">
  <img src="../images/setup-rooms.png" alt="A Heating panel that says Dining room heating, with a chip for each room, and its popup with the house modes in the open Heating settings box and a row for each room" width="720">
</p>

A few air conditioners and nothing else? They're `rooms` too, and the panel calls itself "Air conditioning". There's a
picture under [Air conditioners](#air-conditioners).

### Which one is yours?

Not sure which one you have? Look at your `climate` entities in Home Assistant. If one of them sets
the target for the whole house, it's `thermostat`. If they're named after floors or parts of the house,
it's probably `zones`. One for nearly every room means `rooms`.

The [room cards](climate.md#what-type-of-setup-do-you-have) don't use `system:`. There you give a room its
own heating with `climate`, or the zone it shares with `zone`.

A key that doesn't fit your `system` is an error, and the card tells you which key and what to do
about it. It also catches near misses. Type `hotwater` and it asks if you meant `hot_water`.

## lamplight-thermostat

### What it does

A panel for your home page. The big number on the left is the temperature your thermostat reads,
and under it is what the heating is doing: "Heating", "Idle" or "Off". On the right you'll find the
target, like "set to 20.5°", and the hot water below it.

<p align="center">
  <img src="../images/thermostat.png" alt="The heating panel at 19.4 degrees, reading Heating, with a lit flame in the small house in its corner" width="375">
</p>

The mode only shows up when something is different from usual. While the thermostat follows its
[schedule](../climate/schedules.md) there's just a small clock beside "set to". Switch it to "Boost" and you'll read "Mode Boost". A thermostat that only knows on and off has no schedule to leave, so it never
shows a mode.

In the top right corner is a small house, and it shows what the heating is up to. There's a flame
inside it while the heating runs. When the heating is on but resting you get three small champagne
dashes and a faint light along the ground. When it's off you get a silver power symbol instead.
If the thermostat stops answering, the house is simply empty. The panel's light follows along. It's at full
strength while the house heats, softer while it rests, and gone when the heating is off. The edge
stays, so an off panel still looks like a panel.

<p align="center">
  <img src="../images/thermostat-states.png" alt="Three heating panels: heating with a lit flame and a warm glow, idle with three champagne dashes in the house, and off with a silver power symbol and no target" width="375">
</p>

The word under the number is whatever your thermostat reports. The card never guesses. If the
thermostat says it's still heating at 18.9° with a target of 18.6°, that's what you'll see. It can
look odd, but it's what the thermostat is really doing. Some
thermostats don't say whether they're heating at the moment. In that case the panel shows the mode
and keeps its resting light.

So why does the heating get a panel of its own? Plenty of thermostats hang in the hallway. The
reading belongs to the hallway, but the target is for the whole house. That's why the target lives
here and not on the hallway's climate panel. Your room climate cards stay as they are.

### You need

- A thermostat that shows up in Home Assistant as a `climate` entity. Any brand works: Hive, Nest,
  Tado, Honeywell, evohome, or a Generic Thermostat helper.
- Optional: a `water_heater` entity for your hot water.
- Optional: the `climate` entities for your heating zones, if you have zones.
- Optional: the `climate` entities for your air conditioners.

### Quick start

```yaml
type: custom:lamplight-thermostat
system: thermostat
thermostat: climate.house
hot_water: water_heater.hot_water
light_from: top-edge
tap_action:
  action: navigate
  navigation_path: '#heating'
```

This panel draws its own frame and light, so you don't need a
[`lamplight-panel`](panel.md) around it. `light_from: top-edge` lets the light fall from the top
edge, like the climate panels.

### More options

<details>
<summary>All the options</summary>

| Key | Default | What it does |
|---|---|---|
| `system` | required | `thermostat`, `zones` or `rooms` |
| `thermostat` | none | The thermostat for the whole house. Needed with `system: thermostat` |
| `hot_water` | none | The hot water. Adds a "Hot water" reading |
| `zones` | none | A list of zones. Each one is an entity, or `{ entity, name, temperature }` if you want your own name or a sensor. Each zone gets a small chip at the foot. For a [ducted system](../climate/quick-starts.md#ducted-air-conditioning) add `unit` |
| `rooms` | none | The same kind of list, for `system: rooms`. They can be air conditioners too |
| `air` | none | The air conditioners beside the heating. A list of entities, or `{ entity, name, zone, temperature }`. `zone` names what heats that room |
| `outdoor` | none | The air conditioners that share one outdoor unit. A list, or a list of lists. The panel tells you when one is set to heat and another to cool |
| `modes` | none | The entity that holds your house modes. A `climate`, `select` or `input_select`. Works with `zones` and `rooms` |
| `heading` | `{ label: Heating }` | The heading text. It says "Heating & cooling" if the thermostat can cool or you gave `air`, and "Air conditioning" if there's nothing else |
| `heating_color` | `232,88,72` (ember) | The color of the light and the word while the house heats |
| `cooling_color` | `78,152,255` | The same while it cools |
| `idle_color` | `panel-rest` | The color while it rests or is off |
| `idle_fill` | `0.35` | How strong the light is while it rests, as a share of full strength |
| `tap_action` | open the thermostat's details | Any Home Assistant action. Point it at `#heating` to open the popup |

The panel also takes the [panel's own options](panel.md), such as `light_from`.

</details>

### Without the extras

- Without `hot_water`, there's no hot water reading.
- Without `zones` or `rooms`, there are no chips at the foot.
- When the heating is off, the "set to" line goes away. There's no target to show.
- If your thermostat works with a range instead of one number, the line reads like "set to 19–23°".

### Zones and rooms

Some houses have zones instead of one thermostat. Upstairs and Downstairs are the usual pair, and
Hive Multizone, Tado and evohome can all work this way. Others give every room its own heating.

```yaml
type: custom:lamplight-thermostat
system: rooms
rooms:
  - climate.lounge
  - climate.study
  - { entity: climate.bedroom_radiator, name: Bedroom }
modes: climate.controller
```

For zones it's the same with `system: zones` and a `zones` list. Either way the big number is the
average, with a small "avg" beside it.

The word under the number says who is doing something:

- One heats: "Upstairs heating".
- Two or more: "2 zones heating" (or "2 rooms heating").
- All of them heat: "Heating everywhere". Cooling works the same way.
- One heats while another cools: "Heating and cooling", and the little house shows a flame and waves
  together.
- Nothing's running: "Resting", or "Off" if everything is off.

<p align="center">
  <img src="../images/panel-words.png" alt="Four panels for the same three rooms: 2 rooms heating, Heating everywhere, Resting, and Resting with Mode Away on the right" width="720">
</p>

With `system: thermostat` the thermostat decides. It says what the house is doing and the zones don't
get a vote.

Each one gets a chip at the foot with its name and temperature. A chip that's heating glows ember
along the bottom edge and a cooling one glows blue. Resting chips stay plain.

A room shows [the sensor you picked for its area](../climate/how-it-fits-together.md#which-temperature-a-room-shows)
if there is one, and so does each air conditioner. A zone shows its own reading. To choose the sensor
yourself, add `temperature` to the entry: `{ entity: climate.study, temperature: sensor.study_temperature }`.
The average uses the same numbers as the chips.

Chips never take more than two lines. If there are too many, resting ones drop off the end of your
list and a count takes their place, like "+3 resting". In a big house some of the working ones may have to go
too, and then you'll see "+2 heating". So put the rooms you care about first. A tap on the panel opens the popup, which lists them all.

Names come from the area if it has one. To pick your own, write
`{ entity: climate.upstairs, name: Upstairs }`.

### Air conditioners

List your air conditioners with `air` and each system gets a line of its own, with its own target on the right:

<p align="center">
  <img src="../images/one-panel.png" alt="A warm day on a Heating and cooling panel: the heating is idle and the lounge is cooling to 21 degrees. Its popup has a dial for the heating and a row for each air conditioner" width="720">
</p>

This is a warm day. The heating has nothing to do and the lounge is being cooled to 21°. The rooms sit below the
thin line, with the working one in blue.

Here's the panel with only heating, and then with one, two and three rooms cooling:

<p align="center">
  <img src="../images/panel-lines.png" alt="Four house panels: a house that heats, then a warm day with one, two and three rooms cooling" width="720">
</p>

When the house is heating and cooling at the same time, the light at the top of the panel shows both colors. If it's all
in one room, that room's chip fades from red to blue. Give it 10 minutes and you'll see a warning under the temperature,
"Lounge is heated and cooled at once", and the popup tells you what to change. You can read more about that in
[Heating and cooling at the same time](../climate/how-it-fits-together.md#heating-and-cooling-at-the-same-time).

Would you rather keep them apart? Give the air conditioners a panel of their own, with `system: rooms`:

<p align="center">
  <img src="../images/setup-ac-panel.png" alt="A Heating panel that is idle, an Air conditioning panel below it with 2 rooms cooling, and the air conditioning popup with a row for each room" width="720">
</p>

The [quick start for the whole house](../climate/quick-starts.md#the-whole-house) has the config for both ways.

Do your air conditioners share one outdoor unit? List them in `outdoor` and the panel tells you when one is set to heat
and another to cool, because most systems can't do both:

<p align="center">
  <img src="../images/outdoor-clash.png" alt="An Air conditioning panel that says Heat and Cool clash, and its popup with a note that names the lounge and the bedroom" width="720">
</p>

### Ducted air conditioning

With a ducted system the big unit is the `thermostat` and the rooms with a vent are its `zones`. A closed vent says so
on its chip and on its row.

<p align="center">
  <img src="../images/setup-ducted.png" alt="An Air conditioning panel for a ducted system with a cooling Living chip and a closed Bedroom chip, and its popup with a dial for the unit, the closed settings box and a row for each zone" width="720">
</p>

Each zone needs `unit`. The [ducted quick start](../climate/quick-starts.md#ducted-air-conditioning) shows you where it goes.

### House modes

`modes` points at the one entity that holds your whole-house mode. The panel shows the mode only when
it isn't on the schedule, so "Mode Away" on the right always means something. You can see it on the last of the four
panels [above](#zones-and-rooms).

Lamplight knows the usual names: auto, schedule, eco, away, home, comfort, sleep, boost, activity,
day off, custom, manual, heat and off (AutoWithEco and HeatingOff too). Capitals, spaces and
underscores don't matter. Each gets a tidy word.

Anything else is shown much as it is. That includes a helper you made yourself
with your own words. The card can't tell which of them means "schedule", so it'll show the word all
the time. If you're making an `input_select`, name the options `schedule`, `away`, `eco` and so on.

## lamplight-thermostat-detail

### What it does

This is the body of the heating popup. At the top is the same little house as on the panel, only
bigger, and it's lit by whatever the heating is doing right now.

Below it is a dial, if you have `system: thermostat`. The bright knob is the target. Drag it around the ring, or tap the − and +
rings. The card waits a second after your last change before it sends anything, so three quick
taps on + turn into one change for the thermostat. The small blue dot on the ring is the
temperature now. The lit part of the ring goes from deep to light on its way to the knob. It's ember
warming to amber while the house heats and sky blue the rest of the time, with a soft glow around it. In the middle you'll see the target, the temperature now and what the thermostat
says it's doing. That word only changes when the thermostat reports something new, so it won't
jump to "Heating" the moment you turn the target up. While the house heats, a soft ember glow fills the
middle of the dial, with a brighter one behind the number. It's blue while the house cools.

Does your thermostat hold the house between two numbers? Home Assistant calls this heat/cool. Then the
dial gets two knobs with the lit part of the ring between them, and the middle shows "Heat to" and "Cool
to". Tap one to pick it and use − and +. Or drag, and the knob nearer your finger moves. The knob you've
picked is white and the other is grey, and a soft white light sits under its number. While a number is
changing it glows ember (Heat to) or blue (Cool to) until the thermostat confirms it. Then it fades back.
The line under a number tells you which one the thermostat is working to right now. The two always stay
at least 1.5° (3°F) apart.

Both pictures below are the same heat pump. On the left it cools to one number, and on the right Auto gives it two:

<p align="center">
  <img src="../images/setup-heat-pump.png" alt="A heat pump popup twice: in Cool, with a blue dial set to 22 degrees, and in Auto, with two numbers: heat to 20 and cool to 25" width="720">
</p>

And here's the popup of an ordinary thermostat, with its settings box open:

<p align="center">
  <img src="../images/thermostat-popup.png" alt="The heating popup: the lit house at the top, a dial set to 20.5 degrees with the house at 19.4, and the open Heating settings box with the modes, the hot water and the tank" width="375">
</p>

Under the dial is a box called "Heating settings". It's closed when the popup opens, because you'll probably change
the temperature far more often than the mode. Tap it to open it. If something isn't as usual you'll see it under
the name while the box is closed, like "Schedule off".

Inside are the thermostat's own modes, in plain words: "Schedule", "On" and "Off". If your thermostat can cool
too, "On" becomes "Heat" so you know what it means, and "Off" moves to the end. The mode that's on has a soft
silver light rising from its foot. If your thermostat has a boost mode, "Boost" joins them. With `hot_water` you
also get the hot water modes. If your tank reports its temperature, you'll see that too, like "Tank 52°". If the
tank lets you set its temperature, that reading moves into a "Tank" row with its own − and +. It's handy when
the shower's running cool or guests are coming. The tank's own limits still apply.

With `air`, there's a row under the box for each air conditioner with its own − and +, and a tap on the room's
name opens the rest of its settings: mode, fan speed, swing and preset.

With `modes`, the house modes come first in the box. Mode buttons take two rows at most. If there are more than
that, a "More" button holds the rest, and the mode that's on always stays in view. The button sizes follow the
words, so long names get the room they need.

With `zones` or `rooms`, each one gets its own row. You'll see its name, its temperature and its target between
a − and a + button. Tap a button and the card sends that zone's new target a second later. While a
zone heats, its row has a soft ember line along the top and a glow under the target. A cooling zone
gets the same in blue. A resting zone has just a thin line above it. A zone that's off says "Off" and
has no buttons. A zone with two targets shows "Heat" and "Cool" between its buttons, just like the room
popup, and its temperature moves under its name. With a thermostat, a quiet note under the zones reminds you that each zone heats
when the house thermostat calls.

With `system: zones` or `system: rooms` there's no dial, because there's no single target. Under the
popup's title a line says which ones are running, in the same words as the panel: "Upstairs heating"
or "Heating and cooling". When everything is resting, the line goes away.

The target under the dial and in the zone rows is a little warmer than white while the house heats,
with a soft glow under it. It fades in and out. Cooling gets a blue one.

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
  - type: custom:lamplight-thermostat-detail
    system: thermostat
    thermostat: climate.house
    hot_water: water_heater.hot_water
```

With `header_art: live` the popup draws the house at the top for you.

### More options

<details>
<summary>All the options</summary>

| Key | Default | What it does |
|---|---|---|
| `system`, `thermostat`, `zones`, `rooms`, `modes`, `air`, `outdoor` | as the panel | Give the popup the same ones |
| `settings_title` | `Heating settings` | The name of the settings box. It's "Thermostat settings" if the thermostat can cool, and "Air conditioner settings" in a ducted home |
| `hot_water` | none | The hot water. Adds its mode buttons, and a Tank row if you can set the tank's temperature |
| `heating_color`, `cooling_color`, `idle_color` | as the panel | The color of the word. While the house cools, the ring uses `cooling_color` too |
| `dial_heating_colors` | six colors, ember to amber | The ring's colors while the house heats, from the start of the ring to the knob. Give two or more, as `r,g,b` or palette names |
| `dial_idle_colors` | six colors, sky blue | The ring's colors the rest of the time |
| `send_delay_ms` | `1000` | How long the card waits after your last change before it sends the new target, in milliseconds |

</details>

### Without the extras

With just a thermostat, the popup ends after its mode buttons. With zones or rooms it has no dial,
only your house modes (if you gave `modes`) and the rows.
