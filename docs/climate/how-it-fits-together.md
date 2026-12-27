# How the climate cards fit together

[← Climate systems](README.md) · [← Back to the README](../../README.md)

This page explains what the cards read, what they show and why. The [quick start](quick-start.md) has configs to copy.

## Rooms and the house

The room and the house each have their own cards.

<p align="center">
  <img src="../images/rooms-and-house.png" alt="The same moment on three cards: the house panel says Dining room heating, the dining room row says 20° Heating, and the rooms card has a flame beside the dining room" width="720">
</p>

The room cards show how a room feels. [`lamplight-climate`](../cards/climate.md) is the row and
`lamplight-climate-detail` is its popup. The temperature and the comfort word come first. What the heating
or the air conditioner is doing comes after that.

The house cards show what's running. [`lamplight-house-climate`](../cards/house-climate.md) is the panel and
`lamplight-house-climate-detail` is its popup. A thermostat in the hallway belongs here because its target is for the whole
house and not for the hallway.

The [rooms card](../cards/rooms.md) shows a small flame or snowflake next to each room that's being heated or cooled.
A room that's heated and cooled at the same time has both in one icon.

All of them read the same entities so they agree with each other. In the picture the dining room is heating on all three. Each
card also works on its own.

## Which key does what

| Key | Where | It specifies |
|---|---|---|
| `area` | A room | The room's Area in Home Assistant, for its temperature and humidity |
| `climate` | A room | The room's own heating: its thermostat or its TRVs |
| `zone` | A room | The heating zone it shares with other rooms, or its ducted zone |
| `air` | A room | The room's air conditioner. One entity |
| `thermostat`, `zones`, `rooms` | The house | The heating, or a panel's own air conditioners. [`system` decides which](../cards/house-climate.md#first-what-kind-of-home-is-it) |
| `air` | The house | The air conditioners beside the heating. A list |
| `zone` | An entry in the house's `air` or `rooms` | What heats the room this air conditioner is in |
| `unit` | An entry in `zone` or `zones` | The ducted unit the zone belongs to |
| `outdoor` | The house | The air conditioners that share an outdoor unit |

An entity can only go in one of these keys. The card shows an error if the same one is in both `climate` and `air`.

### Do I need `air`?

Use the `air` key for every air conditioner because it always works.

If an air conditioner is the only device in the room then the `climate` key works too. The card recognizes the unit by its fan
speeds, its swing or a Dry or Fan mode. A few units have none of these and need the `air` key. In a room that also has
radiators, an air conditioner in the `climate` list would be treated as another TRV.

## Which temperature a room shows

Home Assistant allows an Area to have its own temperature and humidity sensors. To set them:

1. Go to **Settings > Areas, labels & zones** and select the edit button on the Area's card.
2. Under **Related sensors** choose a **Temperature sensor** and a **Humidity sensor**.

The Home Assistant documentation has more about
[editing an Area](https://www.home-assistant.io/docs/organizing/areas/#editing-an-area).

The room cards show the sensors of the Area in their `area` key:

```yaml
type: custom:lamplight-climate
area: living_room
```

With the same `area` on the row, the popup and the rooms card they all show the same number. If a sensor is replaced it only
has to be changed in the Area.

The value can be the Area's name or its ID so `Living room` works as well. "No area sensor" means that the Area has no
temperature sensor defined. "No such area" means that there is no Area with that name.

A room with its own TRVs or air conditioner can leave `area` out because the card looks up the Area of those devices. If the
Area has no sensor then the card uses what the devices read.

### Special cases

A sensor can also be specified with the `temperature` and `humidity` keys on a card. That sensor takes priority over the
Area's sensor. Most homes don't need this:

| Config | The card uses |
|---|---|
| `temperature: sensor.crib_temperature` | That sensor. For a second place in the same Area because an Area can only have one temperature sensor |
| `temperature: device` | The TRV's or the air conditioner's own reading, even if the Area has a sensor |

Cards from an older version that specify their sensors work as they did before.

These rules also apply:

- Other sensors in the Area aren't used. An air purifier next to a sunny window can read 5° more than the room sensor so only
  the sensor defined in the Area counts.
- A shared zone doesn't use its own Area. The Upstairs thermostat may be in the hallway and the hallway's temperature isn't
  the temperature of the bedrooms. With its own `area` key each bedroom shows its own temperature.
- If the room's devices are in two different Areas then the card uses their own reading until the `area` key is set.
- On the house cards the rooms and air conditioners find their Area by themselves. An entry there can have a `temperature` key
  but not an `area` key.

### Why isn't it heating?

A TRV or a wall thermostat uses its own reading and not the room sensor. A TRV is attached to the radiator so it can read that
the room is warm enough while the rest of the room is still cold. When that happens the popup says so under what the heating is
doing: "The thermostat reads 20.5°". The word is thermostat for a TRV too. For an air conditioner it says "The air conditioner
reads 21.5°".

<p align="center">
  <img src="../images/thermostat-reads.png" alt="Two room popups. In the first the room is 18.6 degrees and set to 20, and under Set to 20 it says The thermostat reads 20.5 degrees. In the second the room is 21.2 degrees and still heating, because the thermostat reads 19.5 degrees" width="720">
</p>

The same line appears when a room is warm enough and still heating. It only appears when the room is at least half a degree
(1°F) off its target and the device reads that the target is reached. It doesn't appear while the room is heating up because
a hot TRV normally reads high then.

If the line appears often then check if the TRV can use a room sensor. Look for a setting like "external temperature sensor"
in the TRV's own options. If it has no such setting then set the target a degree higher.

## The words and marks

Each state has its own small mark.

| Mark | It means | The words |
|---|---|---|
| Flame | The room is heating | "20° Heating" |
| Snowflake | The room is cooling | "22° Cooling" |
| Drop | The air conditioner is in Dry | "Drying · stops at 18°" |
| Fan | The air conditioner is in Fan only | "Fan only" |
| Amber triangle | Heating and cooling are working against each other | The note is in the popup |

<p align="center">
  <img src="../images/ac-rows.png" alt="Four climate rows: one that dries and stops at 18 degrees, one in Fan only, one with its vent closed, and one with no temperature reading that says Cooling, set to 22 degrees" width="720">
</p>

### "Cooling" or "Cool mode"?

"Cooling" means that the unit reports that it's cooling now. "Cool mode" means that it's set to cool but doesn't report what
it's doing. Many air conditioners only report their mode to Home Assistant. The card then shows the mode without a colored
light.

### What happens to the target

In Heat and Cool the target is the temperature the unit works towards. In Dry it's a limit so the card says "stops at". Some
units have a target humidity in Dry and the card shows that. In Fan only there's no target so the popup doesn't
show one.

Some air conditioners still report their old target in Fan only. The card hides it because it has no effect.

### The comfort word is about the room

"Cool" in the pill under the temperature is how the room feels. It isn't the air conditioner's Cool mode. On a hot day a room
can be "Warm" while the line below it says "22° Cooling".

## An air conditioner's popup

At the top are the power switch, the state and the target. The ring on the switch is lit and on the right
when the unit is on. When the unit is off the ring is plain and on the left.

<p align="center">
  <img src="../images/ac-popup-states.png" alt="A bedroom air conditioner twice: heating to 20 degrees with Settings closed and Eco and swing sideways shown under its name, and switched off with its five modes in view" width="720">
</p>

The mode, fan speed, swing and preset are in Settings. Only the ones that the unit supports are shown. Settings is closed
each time the popup opens. While it's closed any setting that differs from the usual one is shown under its name, like
"Eco · swing sideways".

When the unit is off Settings is hidden and the popup shows the modes. Selecting one starts the unit.

The fan speeds are buttons if they fit on one line. If they don't fit then the minus and plus buttons change the speed. In Fan
only the speed is always shown while Settings is closed.

A room that also has a radiator has a row for each system, and Settings is called "Air conditioner settings". There is no power switch because it wouldn't be clear which system
it belongs to. "Off" is the last of the air conditioner's modes instead. In Fan only the air conditioner's row shows the fan speed in place of the target. On the house popup, tap a room's name to open the
settings of its air conditioner.

A tap shows on the screen immediately. If the air conditioner hasn't confirmed it after 5 seconds then the control goes back to
what the unit last reported. This means that the unit didn't get the command or refused it.

The `settings_title` key changes the name of Settings.

## Heating and cooling at the same time

A radiator and an air conditioner in the same room can work against each other, for example when the heating starts while the
air conditioner is still set to 18°. When one heats and the other cools for 10 minutes, an amber triangle appears on the room's
row. The popup explains:

> **Working against each other**
> The radiator is heating while the air conditioner is cooling. Set the radiator lower than the air conditioner, or turn one
> off.

<p align="center">
  <img src="../images/two-systems.png" alt="A lounge with a radiator heating to 20 degrees and an air conditioner cooling to 18, with an amber triangle on the row and a Working against each other note in the popup" width="720">
</p>

If the air conditioner doesn't report what it's doing then the title is "Set against each other". The card then uses the
settings: the unit is set to cool, its target is below the room's temperature and the heating is running.

The card waits 10 minutes because a short overlap is normal when the room changes from one system to the other. The time comes from Home
Assistant's history so reloading the page doesn't start it again.

The house panel can show a warning as well. The `zone` key on the air conditioner specifies what heats its room:

```yaml
air:
  - { entity: climate.lounge_air_conditioner, name: Lounge, zone: climate.lounge_radiator }
```

If `zone` is also one of the panel's own zones or rooms then the two share one chip. It fades from red to blue
while both are running.

After 10 minutes a warning appears under the temperature: "Lounge is heated and cooled at once". With two or more rooms it
counts them: "2 rooms are heated and cooled at once". The red and blue chips identify the rooms.

An air conditioner that doesn't report what it's doing can't light up its chip. The warning is then "Lounge is set to heat
and cool at once" and it lists every room that's affected.

<p align="center">
  <img src="../images/panel-conflict.png" alt="A Heating and cooling panel lit red on the left and blue on the right, with an amber triangle and Lounge is heated and cooled at once under the temperature, and a lounge chip that fades from red to blue" width="375">
</p>

### Units that share an outdoor unit

If two units share one outdoor unit and one is set to heat while the other is set to cool then one of them has to wait. With
the `outdoor` key the panel says "Heating and cooling clash" and the popup identifies the rooms.

<p align="center">
  <img src="../images/outdoor-clash.png" alt="An Air conditioning panel that says Heating and cooling clash, and its popup with a note that names the lounge and the bedroom" width="720">
</p>

## What the house panel shows

With only heating, the line under the temperature says what it's doing and the target is on the right. With the `air` key each
system has a line of its own with its own target. The rooms are below the thin line with one chip each.

<p align="center">
  <img src="../images/panel-lines.png" alt="Four house panels: a house that heats, then a warm day with one, two and three rooms cooling" width="720">
</p>

One room is shown by name: "Lounge cooling". Two or more are counted: "2 rooms cooling". If their targets differ then the
panel shows the range, like "set to 21–22°". When some rooms cool and others heat, there's no target because one range can't
cover both.

The chips never take more than two lines. If there are too many then a count like "+2 cooling" replaces the resting rooms first
and then the last rooms in the list. A room with a warning is the last to be replaced. The popup always lists every room.

The house icon in the corner shows everything that's running. It can have a flame and waves of cool air at the same time.

## Ducted zones

A zone in a ducted system has a vent and usually a target. The mode and the fan belong to the unit. The popup of a room shows
them under the state, like "unit set to cool · fan auto". Changing the mode on the house popup changes it for every zone.

<p align="center">
  <img src="../images/ducted.png" alt="An Air conditioning panel for a ducted system with a cooling Living chip and a closed Bedroom chip, and the living room's popup with its target and a Vent switch in Settings" width="720">
</p>

The switch for the vent is in Settings in the room's popup. While the unit is off there's no switch
because on some systems opening a vent also starts the unit. A closed vent says "Vent closed" and has no target.

The last open vent can be closed too. On some systems the air conditioner then stops so the house popup shows a warning
first.

## When there's no temperature

| What happened | What the card shows |
|---|---|
| The room's sensor stopped, either the Area's sensor or one specified on the card | "--" and "No reading". The humidity stays if it still works |
| The room has no sensor and its air conditioner doesn't measure | The state in place of the number, like "Cooling", and "No temperature reading" |
| The room has no sensor but its devices do measure | Their reading. The popup says where it came from, like "measured at the air conditioner" |

There's no comfort word without a temperature. A room sensor is more accurate than the devices because an air conditioner
measures near the ceiling and a TRV is attached to a hot radiator.

## What the cards don't do

- Dampers that Home Assistant shows as `cover` entities aren't supported. A ducted zone has to be a `climate`
  entity.
- A room's popup has no warning about the last open vent because it only reads its own vent.
- The cards don't run a schedule. Your thermostat or Home Assistant does that. [Heating schedules](schedules.md) explains how
  to set one up.
- The cards don't switch anything on their own. They show a warning when two systems work against each other but they don't change either
  of them.
