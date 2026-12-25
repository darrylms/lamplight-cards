# Heating and air conditioning: quick starts

[← Heating and air conditioning](README.md) · [← Back to the README](../../README.md)

A home needs four cards. Two are for the house: a panel for your home page and the popup it opens. The other two
are for a room: its climate row and the popup behind that. You repeat those two for every room.

[A house thermostat](#a-house-thermostat) has the full config for all four. Set that up first. For any other kind of
home you then change a few lines, first for the house and then for the room. Each section shows you which ones and
what the cards look like afterwards.

- [A house thermostat](#a-house-thermostat)
- [A heat pump](#a-heat-pump)
- [A thermostat with zones](#a-thermostat-with-zones)
- [Heating zones](#heating-zones)
- [Heating room by room](#heating-room-by-room)
- [One air conditioner](#one-air-conditioner)
- [A room with both](#a-room-with-both)
- [The whole house](#the-whole-house)
- [Ducted air conditioning](#ducted-air-conditioning)

**Do this first:** pick a temperature sensor and a humidity sensor for each area in
[the area's settings](how-it-fits-together.md#which-temperature-a-room-shows). After that a room card only needs the
name of its `area`.

There are also [example configs by make](examples.md), from Hive and Drayton Wiser to Vaillant, Heatmiser and Daikin.

You can find your entity names under **Settings > Devices & services > Entities**. Type `climate.` in the search
box.

## A house thermostat

One thermostat sets the temperature for the whole house. Examples: [ecobee or Nest](examples.md#ecobee-or-nest)
and [Vaillant, Viessmann or Worcester Bosch](examples.md#vaillant-viessmann-or-worcester-bosch).

### The house

The popup gives you a dial.

<p align="center">
  <img src="../images/setup-thermostat.png" alt="A Heating panel at 19.4 degrees set to 20.5, and its popup with a dial and the closed Heating settings box" width="720">
</p>

The panel:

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

The popup:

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

No hot water in Home Assistant? Leave out both `hot_water` lines.

### A room

With one thermostat for everything, a room has no heating of its own to show. You see how it feels in there and
how the last 24 hours went.

<p align="center">
  <img src="../images/setup-thermostat-room.png" alt="The lounge's climate row with the temperature, a comfort word, the humidity and the last 24 hours, and its popup with a chart of the day" width="720">
</p>

The row, in its panel:

```yaml
type: custom:lamplight-panel
accent: marigold
light_style: accent
heading:
  icon: mdi:thermometer
  label: Lounge
cards:
  - type: custom:lamplight-climate
    area: lounge
    accent: marigold
    tap_action:
      action: navigate
      navigation_path: '#lounge-climate'
```

The popup:

```yaml
type: custom:lamplight-popup
hash: '#lounge-climate'
heading: Lounge
title: Climate
icon: 'lamp:thermometer'
accent: marigold
header_art: live
cards:
  - type: custom:lamplight-climate-detail
    area: lounge
    line_color: marigold
```

A popup only opens if its `hash` matches the `navigation_path` on the card you tap. That goes for both pairs.

From here on, the lines you see go in two places: on the `lamplight-thermostat` and its `lamplight-thermostat-detail`
for the house, and on the `lamplight-climate` and its `lamplight-climate-detail` for a room.

## A heat pump

This works for anything that heats in winter and cools in summer. Examples: [ecobee or Nest](examples.md#ecobee-or-nest) and
[Vaillant, Viessmann or Worcester Bosch](examples.md#vaillant-viessmann-or-worcester-bosch).

### The house

<p align="center">
  <img src="../images/setup-heat-pump.png" alt="A heat pump popup twice: in Cool, with a blue dial set to 22 degrees, and in Auto, with two numbers: heat to 20 and cool to 25" width="720">
</p>

```yaml
system: thermostat
thermostat: climate.heat_pump
```

The dial is red while it heats and blue while it cools. If your heat pump takes two targets in Auto, you get both on
the same dial: heat to 20° and cool to 25°. Tap the one you want to change, then use − and +.

Give the popup a `title` that covers both, like "Heating and cooling". The panel works that out by itself.

### A room

Nothing changes here. The heat pump looks after the whole house, so the room keeps the config it has. This is the
lounge on the same warm day:

<p align="center">
  <img src="../images/setup-heat-pump-room.png" alt="The lounge's climate row and popup on a warm day: 25.2 degrees and Warm, with no heating or cooling line" width="720">
</p>

## A thermostat with zones

A house thermostat runs the boiler and some parts of the house also have a target of their own. Those can be zones like Upstairs
and Downstairs, or single rooms with a TRV. Example: [Hive with TRVs](examples.md#hive-with-trvs).

### The house

The dial is for the house thermostat. Below it there's a row for each zone and the panel has a chip for each one.

<p align="center">
  <img src="../images/setup-thermostat-zones.png" alt="A Heating panel at 19.2 degrees set to 20 with a glowing Upstairs chip and a plain Downstairs chip, and its popup with a dial for the house and a row for each zone" width="720">
</p>

```yaml
system: thermostat
thermostat: climate.house
zones:
  - { entity: climate.upstairs, name: Upstairs }
  - { entity: climate.downstairs, name: Downstairs }
```

The house thermostat decides what the panel says. If it's idle then the panel says "Idle", even if a zone still asks for heat.
That zone's chip does light up.

### A room

A room in a zone gets the same line as in [Heating zones](#heating-zones):

```yaml
zone: { entity: climate.upstairs, name: Upstairs }
```

A room with its own TRV has the TRV in `climate` and the house thermostat in `zone`:

```yaml
climate: climate.bedroom_trv
zone: { entity: climate.house, name: House }
```

The TRV then sets the room's target. If the TRV is open and the thermostat isn't calling for heat, the popup says why: "House is
set to 19°, so it isn't heating".

## Heating zones

Upstairs and Downstairs each have a target and there's no thermostat above them. Example:
[a heat pump with two zones](examples.md#a-heat-pump-with-two-zones).

### The house

There's a chip for each zone on the panel and a row for each in the popup. The dial is gone, because no single target
covers the house.

<p align="center">
  <img src="../images/setup-zones.png" alt="A Heating panel that says Upstairs heating, with a chip for each zone, and its popup with a row for Upstairs and one for Downstairs" width="720">
</p>

```yaml
system: zones
zones:
  - { entity: climate.upstairs, name: Upstairs }
  - { entity: climate.downstairs, name: Downstairs }
```

These replace `system: thermostat` and `thermostat`.

### A room

Tell the room which zone warms it. Its row then says "20° Upstairs" while that zone heats, and you can change the
target from the popup.

<p align="center">
  <img src="../images/setup-zones-room.png" alt="The bedroom's climate row with a flame and 20° Upstairs, and its popup with a Heating section for the Upstairs zone" width="720">
</p>

```yaml
zone: { entity: climate.upstairs, name: Upstairs }
```

Every room in the zone shares that target. If you change it in the bedroom, it changes for all of upstairs.

## Heating room by room

Every room has its own thermostat or TRVs. Examples: [Tado](examples.md#tado),
[Drayton Wiser](examples.md#drayton-wiser), [evohome](examples.md#evohome),
[Zigbee or Matter TRVs](examples.md#zigbee-or-matter-trvs) and
[underfloor heating](examples.md#underfloor-heating-in-every-room).

### The house

<p align="center">
  <img src="../images/setup-rooms.png" alt="A Heating panel that says Dining room heating, with a chip for each room, and its popup with the house modes in the open Heating settings box and a row for each room" width="720">
</p>

```yaml
system: rooms
rooms:
  - { entity: climate.kitchen, name: Kitchen }
  - { entity: climate.dining_room, name: Dining room }
  - { entity: climate.office, name: Office }
modes: input_select.house_mode
```

`modes` is optional. If one entity switches the whole house between Schedule, Away and so on, name it here and its
buttons go at the top of the popup. The [example configs](examples.md#modes-and-overrides) show how to make such an entity.

### A room

The heating belongs to this room alone, so it goes in `climate` and not in `zone`. The row says "20° Heating".

<p align="center">
  <img src="../images/setup-rooms-room.png" alt="The dining room's climate row with a flame and 20° Heating, and its popup with the room's own target" width="720">
</p>

```yaml
climate: climate.dining_room
```

Are there two radiators in the room? List both TRVs:

```yaml
climate:
  - { entity: climate.bedroom_radiator_window, name: By the window }
  - { entity: climate.bedroom_radiator_door, name: By the door }
```

The − and + then set them together. The popup lists what each TRV is doing and tells you when a battery is low.

<p align="center">
  <img src="../images/setup-valves-room.png" alt="A bedroom with two TRVs: 20° Heating on the row, and a popup with one target and a list of the two TRVs" width="720">
</p>

## One air conditioner

There's an air conditioner in one room and that's all you want to show. You only need the two room cards.
Examples: [Daikin or Mitsubishi](examples.md#daikin-or-mitsubishi-multi-split) and
[a Sensibo](examples.md#an-air-conditioner-with-a-sensibo).

### A room

<p align="center">
  <img src="../images/ac-popup.png" alt="A bedroom with an air conditioner: 20° Heating on the row, and a popup with a power switch, the target and the open Air conditioner settings box with the mode, fan speed, swing and preset" width="720">
</p>

```yaml
air: climate.bedroom_air_conditioner
```

The power switch, the state and the target are always there. Everything else sits in the "Air conditioner
settings" box. Tap the box to open it.

No temperature sensor in the room? The card uses the air conditioner's own reading.

## A room with both

A radiator and an air conditioner share the room.

### A room

The radiator goes in `climate` and the air conditioner goes in `air`. The popup gets a row for each.

<p align="center">
  <img src="../images/setup-both-room.png" alt="The lounge with its radiator heating to 20 degrees and its air conditioner off, and a popup with a row for each of them" width="720">
</p>

```yaml
climate: climate.lounge_radiator
air: climate.lounge_air_conditioner
```

If the room is warmed by a zone, use `zone` in place of `climate`.

What if both are on? Then you get a warning. In the next picture the radiator heats to 20° while the air conditioner
cools to 18°. Once that has gone on for 10 minutes there's an amber triangle on the row, and a note in the popup that
tells you what to change.

<p align="center">
  <img src="../images/two-systems.png" alt="The lounge with its radiator heating to 20 degrees and its air conditioner cooling to 18, with an amber triangle on the row and a Working against each other note in the popup" width="720">
</p>

### The house

Show the heating the way your home has it, using one of the sections above. To see the air conditioners there too,
carry on to the next one.

## The whole house

You have heating and a few air conditioners. Do you think of them as one thing or two? Both work. Example:
[Daikin or Mitsubishi multi-split](examples.md#daikin-or-mitsubishi-multi-split).

### One panel for everything

Add `air` to the house cards you already have:

<p align="center">
  <img src="../images/one-panel.png" alt="A warm day on a Heating and cooling panel: the heating is idle and the lounge is cooling to 21 degrees. Its popup has a dial for the heating and a row for each air conditioner" width="720">
</p>

```yaml
system: thermostat
thermostat: climate.house
air:
  - { entity: climate.lounge_air_conditioner, name: Lounge, zone: climate.lounge_radiator }
  - { entity: climate.bedroom_air_conditioner, name: Bedroom }
  - { entity: climate.study_air_conditioner, name: Study }
```

`zone` is optional. It names what heats that room, so the card can tell you when the two work against each
other there. Without it, the air conditioner is compared with the whole house.

The lounge has a radiator as well, so its room cards have both `climate` and `air`, as in
[A room with both](#a-room-with-both). Here it is at the same moment:

<p align="center">
  <img src="../images/one-panel-room.png" alt="The lounge at 23.8 degrees with a snowflake and 21° Cooling on its row, and a popup where the radiator is idle and the air conditioner is cooling" width="720">
</p>

### A panel of its own

You can have as many of these panels as you like. Leave your heating panel alone and add a second one below it for the
air conditioners. Each panel opens its own popup:

<p align="center">
  <img src="../images/setup-ac-panel.png" alt="Two panels, a Heating one that is idle and an Air conditioning one below it with 2 rooms cooling, and the air conditioning popup with a row for each room" width="720">
</p>

On the right is the popup of the second panel. The air conditioners are its `rooms`:

```yaml
system: rooms
rooms:
  - { entity: climate.lounge_air_conditioner, name: Lounge }
  - { entity: climate.bedroom_air_conditioner, name: Bedroom }
  - { entity: climate.study_air_conditioner, name: Study }
```

The panel calls itself "Air conditioning". Give it and its popup their own `navigation_path` and `hash`, like
`#air-conditioning`, so they don't open the heating by mistake.

The room cards are the same whichever panel you choose. The bedroom only has an air conditioner, so it only needs
`air`:

<p align="center">
  <img src="../images/setup-ac-panel-room.png" alt="The bedroom at 24.3 degrees with a snowflake and 22° Cooling on its row, and its popup with the power switch, the target and the closed settings box" width="720">
</p>

### Do they share one outdoor unit?

Most multi-split systems can heat or cool, but not both at the same time. List the units that share an
outdoor unit on the house cards and they will say so when two rooms disagree:

```yaml
outdoor:
  - climate.lounge_air_conditioner
  - climate.bedroom_air_conditioner
  - climate.study_air_conditioner
```

<p align="center">
  <img src="../images/outdoor-clash.png" alt="An Air conditioning panel that says Heat and Cool clash, and its popup with a note: the lounge is on Heat and the bedroom on Cool, and they share one outdoor unit" width="720">
</p>

Got two outdoor units? Use a list for each: `outdoor: [[climate.a, climate.b], [climate.c, climate.d]]`.

There's nothing to add to the rooms for this.

## Ducted air conditioning

One big unit blows air through ducts and each room has a vent. In Home Assistant that's one `climate` entity
for the unit and one for each zone. `unit` ties them together. Example:
[AirTouch or Advantage Air](examples.md#airtouch-or-advantage-air).

### The house

<p align="center">
  <img src="../images/setup-ducted.png" alt="An Air conditioning panel for a ducted system with a cooling Living chip and a closed Bedroom chip, and its popup with a dial for the unit, the closed settings box and a row for each zone" width="720">
</p>

```yaml
system: thermostat
thermostat: climate.ducted_unit
zones:
  - { entity: climate.living_zone, name: Living, unit: climate.ducted_unit }
  - { entity: climate.bedroom_zone, name: Bedroom, unit: climate.ducted_unit }
```

### A room

The room gets its target, and a switch for its vent in the "Air conditioner settings" box. The mode and the fan belong
to the unit, so those stay on the house popup.

<p align="center">
  <img src="../images/setup-ducted-room.png" alt="The living room cooling to 22 degrees on its row, and its popup with the target and the closed Air conditioner settings box" width="720">
</p>

```yaml
zone: { entity: climate.living_zone, name: Living, unit: climate.ducted_unit }
```

Don't skip `unit`. A ducted zone can't say whether it's heating or cooling, so without it the card can't
tell you either.
