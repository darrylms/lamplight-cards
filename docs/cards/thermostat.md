# Heating

`lamplight-thermostat` · `lamplight-thermostat-detail`

These cards are for your home's heating. The panel tells you how warm the house is, whether the
heating is running right now and what it's set to. Its popup has a dial for changing the target.

[← Back to the README](../../README.md)

<p align="center">
  <img src="../images/thermostat.png" alt="The heating panel at 19.4 degrees, reading Heating, with a lit flame in the small house in its corner" width="375">
</p>

## lamplight-thermostat

### What it does

A panel for your home page. The big number on the left is the temperature your thermostat reads,
and under it is what the heating is doing: "Heating", "Idle" or "Off". On the right you'll find the
target ("set to"), the hot water and the mode, such as "Schedule".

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

### Quick start

```yaml
type: custom:lamplight-thermostat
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
| `thermostat` | required, unless you give `zones` | The thermostat for the whole house |
| `hot_water` | none | The hot water. Adds a "hot water" line |
| `zones` | none | A list of zones. Each one is an entity, or `{ entity, name }` if you want your own name. Each zone gets a small chip at the foot |
| `heading` | `{ label: Heating }` | The heading text. It says "Heating & cooling" if the thermostat can cool |
| `heating_color` | `232,88,72` (ember) | The color of the light and the word while the house heats |
| `cooling_color` | `110,170,255` | The same while it cools |
| `idle_color` | `panel-rest` | The color while it rests or is off |
| `idle_fill` | `0.35` | How strong the light is while it rests, as a share of full strength |
| `tap_action` | open the thermostat's details | Any Home Assistant action. Point it at `#heating` to open the popup |

The panel also takes the [panel's own options](panel.md), such as `light_from`.

</details>

### Without the extras

- Without `hot_water`, there's no hot water line.
- Without `zones`, there are no chips at the foot.
- When the heating is off, the "set to" line goes away. There's no target to show.
- If your thermostat works with a range instead of one number, the line reads like "set to 19–23°".

### Zones

Some houses have zones instead of one thermostat. Upstairs and Downstairs are the usual pair, and
Hive Multizone, Tado and evohome all work this way. Give the panel `zones` and leave out `thermostat`.
The big number is then the average of the zones, with a small "avg" beside it.

The word under the number says which zones are doing something:

- One zone heats: "Upstairs heating".
- Two zones heat: "Lounge and Study heating".
- Three or more: "3 zones heating".
- Every zone heats: "Heating everywhere". Cooling works the same way.
- One zone heats and another cools: "Heating and cooling", and the little house shows a flame and
  waves together.
- Nothing's running: "Resting", or "Off" if every zone is off.

With a `thermostat` as well, the thermostat decides. It says what the house is doing, and the zones
don't get a vote.

Each zone gets a chip at the foot with its name and its temperature. A zone that's heating glows
ember along the bottom edge. One that's cooling glows blue. Zones that are resting stay plain. The
chips have no dots.

Each zone uses its area's name if it has one. To pick your own, write
`zones: [{ entity: climate.upstairs, name: Upstairs }]`.

## lamplight-thermostat-detail

### What it does

This is the body of the heating popup. At the top is the same little house as on the panel, only
bigger, and it's lit by whatever the heating is doing right now.

Below it is a dial, if you gave a `thermostat`. The bright knob is the target. Drag it around the ring, or tap the − and +
rings. The card waits a second after your last change before it sends anything, so three quick
taps on + turn into one change for the thermostat. The small blue dot on the ring is the
temperature now. The lit part of the ring goes from deep to light on its way to the knob. It's ember
warming to amber while the house heats and sky blue the rest of the time, with a soft glow around it. In the middle you'll see the target, the temperature now and what the thermostat
says it's doing. That word only changes when the thermostat reports something new, so it won't
jump to "Heating" the moment you turn the target up.

<p align="center">
  <img src="../images/thermostat-popup.png" alt="The heating popup: the lit house at the top, a dial set to 20.5 degrees with the house at 19.4, the mode buttons and the hot water buttons" width="375">
</p>

Under the dial are the thermostat's own modes as buttons, in plain words: "Schedule", "On" and
"Off". The mode that's on has a bright edge at the top right, and the others have a faint one. If
your thermostat has a boost mode, a "Boost" button joins them. With `hot_water` you also get the hot
water modes. If your tank reports its temperature, you'll see that too, like "Tank 52°".

With `zones`, each zone gets its own row. You'll see its name, its temperature and its target between
a − and a + button. Tap a button and the card sends that zone's new target a second later. While a
zone heats, its row has a soft ember line along the top and a glow under the target. A cooling zone
gets the same in blue. A resting zone has just a thin line above it. A zone that's off says "Off" and
has no buttons. With a `thermostat`, a quiet note under the zones reminds you that each zone heats
when the house thermostat calls.

If you leave out `thermostat`, there's no dial. A house of zones has no single target. Under the
popup's title a line says which zones are running, in the same words as the panel: "Upstairs heating"
or "Heating and cooling". When every zone is resting, the line goes away.

The target under the dial and in the zone rows is a little warmer than white while the house heats,
with a soft glow under it. It fades in and out. Cooling gets a blue one.

### You need

- The same thermostat as the panel.
- Optional: the same `hot_water` and `zones`.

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
    thermostat: climate.house
    hot_water: water_heater.hot_water
```

With `header_art: live` the popup draws the house at the top for you.

### More options

<details>
<summary>All the options</summary>

| Key | Default | What it does |
|---|---|---|
| `thermostat` | required, unless you give `zones` | The thermostat for the whole house |
| `hot_water` | none | The hot water. Adds its mode buttons |
| `zones` | none | The same list as on the panel |
| `heating_color`, `cooling_color`, `idle_color` | as the panel | The color of the word. While the house cools, the ring uses `cooling_color` too |
| `dial_heating_colors` | six colors, ember to amber | The ring's colors while the house heats, from the start of the ring to the knob. Give two or more, as `r,g,b` or palette names |
| `dial_idle_colors` | six colors, sky blue | The ring's colors the rest of the time |
| `send_delay_ms` | `1000` | How long the card waits after your last change before it sends the new target, in milliseconds |

</details>

### Without the extras

Without `hot_water` or `zones`, the popup ends after the mode buttons. Without a `thermostat`, it
has no dial and no mode buttons, only the zones.

A few things aren't here yet. If your thermostat works with a range, the dial is missing, and the
middle just shows the range. Change it from the thermostat's own details for now. You can't set
the tank's target here either.
