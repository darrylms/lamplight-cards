# How the heating and air conditioning cards fit together

[← Heating and air conditioning](README.md) · [← Back to the README](../../README.md)

This page explains what the cards read, what they tell you and why. If you only want something on your
screen, the [quick starts](quick-starts.md) are quicker.

## Rooms and the house

There are two levels and each has its own cards.

<p align="center">
  <img src="../images/rooms-and-house.png" alt="The same moment on three cards: the house panel says Dining room heating, the dining room row says 20° Heating, and the rooms card has a flame beside the dining room" width="720">
</p>

A room is about how it feels in there. [`lamplight-climate`](../cards/climate.md) is the row and
`lamplight-climate-detail` is its popup. The temperature and the comfort word come first. What the heating
or the air conditioner is doing comes after that.

The house is about what's running. [`lamplight-thermostat`](../cards/thermostat.md) is the panel and
`lamplight-thermostat-detail` is its popup. A thermostat that hangs in the hallway belongs here, because its
target is for the whole house and not for the hallway.

The [rooms card](../cards/rooms.md) sits in between. It shows a small flame or snowflake next to each room
that's being heated or cooled.

They all read the same entities, so they agree with each other. In the picture the dining room is heating, and you can see it
on all three. You don't have to use them all.

## Which key does what

| Key | Where | It names |
|---|---|---|
| `area` | A room | The room's area in Home Assistant, for its temperature and humidity |
| `climate` | A room | The room's own heating: its thermostat or its radiator valves |
| `zone` | A room | The heating zone it shares with other rooms, or its ducted zone |
| `air` | A room | The room's air conditioner. One entity |
| `thermostat`, `zones`, `rooms` | The house | The heating, or a panel's own air conditioners. [`system` decides which](../cards/thermostat.md#first-what-kind-of-home-is-it) |
| `air` | The house | The air conditioners beside the heating. A list |
| `zone` | An entry in the house's `air` or `rooms` | What heats the room this air conditioner is in |
| `unit` | An entry in `zone` or `zones` | The ducted unit the zone belongs to |
| `outdoor` | The house | The air conditioners that share an outdoor unit |

One entity goes in one place. If you put the same one in both `climate` and `air`, the card stops and tells
you to pick.

### Do I need `air`?

If an air conditioner is the only device in the room, `climate` works too. The card recognizes it by its fan
speeds, its swing, or a Dry or Fan mode. A few units offer none of these. For those you need `air`, and since
`air` always works it's the one to use.

In a room that also has radiators, always use `air` for the air conditioner. Inside the `climate` list it would
be treated as one more radiator valve.

## Which temperature a room shows

The one from its area. In Home Assistant you can pick a temperature sensor and a humidity sensor for each area, under
**Settings > Areas, labels & zones**. Open the area, go to its settings and choose them there. Then give the card the
area:

```yaml
type: custom:lamplight-climate
area: living_room
```

Do it for the row, the popup and the rooms card and they all show the same number. If you replace the sensor one day,
you change it in the area and you're done.

You can write the area's name or its ID, so `Living room` works as well. When the card says "No area sensor" it found the
area but nobody has picked a sensor for it. "No such area" is usually a typo.

In a room with its own valves or air conditioner you can leave `area` out. The card then looks up which area those
devices are in. And if the area has no sensor, it uses what the devices read.

### Special cases

Most homes can skip this part. You can still set `temperature` and `humidity` on a card, and what you write there wins:

| You write | The card uses |
|---|---|
| `temperature: sensor.crib_temperature` | That sensor. Good for a second spot in the same area, since an area can only have one temperature sensor |
| `temperature: device` | The valve's or the air conditioner's own reading, even if the area has a sensor |

Cards from an older version that name their sensors keep working just as they did.

A few more things to know:

- Sensors that merely sit in the area don't count. An air purifier next to a sunny window may read 5° more than the sensor
  on the shelf, so only the one you picked is used.
- A shared zone doesn't use its own area. The Upstairs thermostat may well hang in the hallway, and the hallway's
  temperature says little about three bedrooms. Give each bedroom its own `area` and it shows its own temperature.
- If the room's devices are in two different areas the card can't tell which one you mean. It uses their own reading until
  you add `area`.
- On the house cards the rooms and air conditioners find their area by themselves. There you can add
  `temperature` to an entry, but not `area`.

### Why isn't it heating?

A radiator valve or a wall thermostat goes by its own reading and not by your room sensor. A valve sits right on the
radiator, so it can decide the room is warm while you're still cold. When that happens the popup tells you, right under
what the heating is doing: "The thermostat reads 20.5°". It says thermostat for a valve too, since that's the part that
measures. For an air conditioner it says "The air conditioner reads 21.5°".

<p align="center">
  <img src="../images/thermostat-reads.png" alt="Two room popups. In the first the room is 18.6 degrees and set to 20, and under Set to 20 it says The thermostat reads 20.5 degrees. In the second the room is 21.2 degrees and still heating, because the thermostat reads 19.5 degrees" width="720">
</p>

It works the other way too, for a room that's warm enough and still heating. You only see the line when the room is at
least half a degree (1°F) off its target and the device thinks it's fine. A hot valve that reads high while the room
warms up is normal, so then it stays quiet.

Do you see it a lot? Some valves can take their reading from a room sensor. Look for a setting like "external temperature
sensor" in the valve's own options. If yours can't, set the target a degree higher.

## The words and marks

Each state has its own small mark.

| Mark | It means | You read |
|---|---|---|
| Flame | Heat is on its way | "20° Heating" |
| Snowflake | It's cooling | "22° Cooling" |
| Drop | The air conditioner is in Dry | "Drying · stops at 18°" |
| Fan | It's in Fan only | "Fan only" |
| Amber triangle | Heating and cooling are working against each other | the note is in the popup |

<p align="center">
  <img src="../images/ac-rows.png" alt="Four climate rows: one that dries and stops at 18 degrees, one in Fan only, one with its vent closed, and one with no temperature reading that says Cooling, set to 22 degrees" width="720">
</p>

### "Cooling" or "Cool mode"?

"Cooling" means the unit says it's cooling right now. "Cool mode" means it's set to cool and that's all we
know. Many air conditioners never tell Home Assistant what they're actually doing. The card doesn't guess. It
shows you the mode, and there's no colored light because nothing has confirmed that cold air is coming.

### What happens to the target

In Heat and Cool the target is the temperature the unit works towards. In Dry it's a limit, which is why it
says "stops at". Some units aim for a humidity in Dry, and then you'll see that. In Fan only there's no target
at all, so the popup puts the fan speed in its place.

Your air conditioner may well keep sending its old target in those modes. The card hides it, because it isn't
doing anything.

### The comfort word is about the room

"Cool" in the pill under the temperature tells you how the room feels. It has nothing to do with the air
conditioner's Cool mode. A room can be "Warm" while the line below it says "22° Cooling", and that's exactly
what you'd hope to see on a hot day.

## An air conditioner's popup

At the top you get the power switch, the state and the target. The ring on the switch is lit and on the right
when the unit is on. When it's off, it's plain and on the left.

<p align="center">
  <img src="../images/ac-popup-states.png" alt="A bedroom air conditioner twice: heating to 20 degrees with a closed settings box that says Eco and swing sideways, and switched off with its five modes in view" width="720">
</p>

The rest is in the "Air conditioner settings" box: mode, fan speed, swing and preset. You only see what your unit has.
It's closed each time you open the popup. If something isn't at its usual setting, the closed box says so
under its name, like "Eco · swing sideways". That way you won't wonder why the room is taking so long.

When the unit is off, the box goes away and the modes are in plain view. Pick one and the unit starts.

A room with a radiator as well has a row for each system and no power switch, because you couldn't tell which of
the two it belongs to. "Off" is the last of the air conditioner's modes instead. On the house popup, tap a room's name
to open the settings of its air conditioner.

A tap shows on the screen at once. If the air conditioner hasn't confirmed it after 5 seconds, the control
goes back to what the unit last reported. So if a button seems to jump back, the unit never got the message
or refused it.

Want another name on the box? Use `settings_title`.

## Heating and cooling at the same time

It's easy to miss. The boiler comes on at six, the air conditioner is still set to 18° from yesterday, and the
two spend the evening undoing each other's work.

When one heats and the other cools for 10 minutes, the room's row gets an amber triangle. The popup explains:

> **Working against each other**
> The radiator is heating while the air conditioner is cooling. Set the radiator lower than the air conditioner, or turn one
> off.

<p align="center">
  <img src="../images/two-systems.png" alt="A lounge with a radiator heating to 20 degrees and an air conditioner cooling to 18, with an amber triangle on the row and a Working against each other note in the popup" width="720">
</p>

If your air conditioner doesn't report what it's doing, the title is "Set against each other". The card then
goes by the settings: the unit is set to cool, its target is below the room's temperature and the heating is
running. It's a fair sign, but not proof.

Why wait 10 minutes? A short overlap is normal when one system stops and the other starts. The 10 minutes come
from Home Assistant's history, so reloading the page doesn't start them again.

The house panel can warn you as well. For that it has to know what heats the room, so give the air
conditioner its `zone`:

```yaml
air:
  - { entity: climate.lounge_air_conditioner, name: Lounge, zone: climate.lounge_radiator }
```

If `zone` is also one of the panel's own zones or rooms, the two share one chip. It fades from red to blue
while both are running.

After 10 minutes the panel says so under the temperature: "Lounge is heated and cooled at once". From two rooms it
counts instead, like "2 rooms are heated and cooled at once". Which ones? Look for the red and blue chips.

An air conditioner that doesn't report what it's doing can't light up its chip. So you'll read "Lounge is set to heat
and cool at once", and the panel names every room it means.

<p align="center">
  <img src="../images/panel-conflict.png" alt="A Heating and cooling panel lit red on the left and blue on the right, with an amber triangle and Lounge is heated and cooled at once under the temperature, and a lounge chip that fades from red to blue" width="375">
</p>

### Units that share an outdoor unit

This is a different problem with a similar name. If two units share one outdoor unit and one is set to heat
while the other is set to cool, one of them has to wait. With `outdoor` set, the panel says "Heat and Cool
clash" and the popup names the rooms.

<p align="center">
  <img src="../images/outdoor-clash.png" alt="An Air conditioning panel that says Heat and Cool clash, and its popup with a note that names the lounge and the bedroom" width="720">
</p>

## What the house panel tells you

With only heating, the line under the temperature says what it's doing and the target is on the right. Add `air`
and each system gets a line of its own, with its own target. The rooms are below the thin line, one chip each.

<p align="center">
  <img src="../images/panel-lines.png" alt="Four house panels: a house that heats, then a warm day with one, two and three rooms cooling" width="720">
</p>

One room is named: "Lounge cooling". From two it counts: "2 rooms cooling". If their targets differ, you see the
range, like "set to 21–22°". When some rooms cool and others heat there's no target, because one range for both
would tell you nothing.

The chips never take more than two lines. Rooms that are resting drop off first, then the last rooms in your
list. A count takes their place, like "+2 cooling". A room with a warning goes last of all. The popup always
lists every room.

The little house in the corner shows anything that's running. It can hold a flame and cool air at the same time.

## Ducted zones

A zone in a ducted system has a vent and usually a target. The mode and the fan belong to the unit. That's why
the popup says "unit on Cool · fan auto" under the state: change the mode on the house popup and every zone
follows.

<p align="center">
  <img src="../images/ducted.png" alt="An Air conditioning panel for a ducted system with a cooling Living chip and a closed Bedroom chip, and the living room's popup with its target and a Vent switch in the open Air conditioner settings box" width="720">
</p>

You can open and close the vent in the room's popup. Tap "Air conditioner settings" to find it. While the unit is off
there's no vent control, because on some systems opening a vent also starts the unit. A closed vent says "Vent
closed" and has no target to set.

Closing the last open vent is allowed. On some systems the air conditioner then stops, so the house popup warns
you first.

## When there's no temperature

| What happened | What you see |
|---|---|
| The room's sensor stopped, whether you named it or picked it for the area | "--" and "No reading". The humidity stays if it still works |
| The room has no sensor and its air conditioner doesn't measure | The mode where the number would be, like "Cooling", and "No temperature reading" |
| The room has no sensor, but its devices do measure | Their reading. The popup says where it came from, like "measured at the air conditioner" |

There's no comfort word without a temperature. A cheap room sensor is worth it. An air conditioner
measures up near the ceiling and a valve sits on a hot radiator.

## What the cards don't do

- Dampers that Home Assistant shows as `cover` entities aren't supported. A ducted zone has to be a `climate`
  entity.
- A room's popup can't warn you about the last open vent. It only knows its own.
- They don't run a schedule. Your thermostat or Home Assistant does that, and [Heating schedules](schedules.md) shows
  you how to set one up.
- The cards don't switch anything on their own. They'll tell you that two systems disagree, and what to do about it
  is up to you.
