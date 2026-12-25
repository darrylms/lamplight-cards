# Heating and air conditioning: quick starts

[← Heating and air conditioning](README.md) · [← Back to the README](../../README.md)

A home needs four cards. Two are for the house: a panel for the home page and the popup it opens. The other two
are for a room: its climate row and the popup that the row opens. Those two are repeated for every room.

[A house thermostat](#a-house-thermostat) has the full config for all four so start there. The other kinds of home change a
few lines of it, first for the house and then for the room. Each section has those lines and a picture of the result.

- [A house thermostat](#a-house-thermostat)
- [A heat pump](#a-heat-pump)
- [A thermostat with zones](#a-thermostat-with-zones)
- [Heating zones](#heating-zones)
- [Heating room by room](#heating-room-by-room)
- [One air conditioner](#one-air-conditioner)
- [A room with both](#a-room-with-both)
- [The whole house](#the-whole-house)
- [Ducted air conditioning](#ducted-air-conditioning)

**Do this first:** define a temperature sensor and a humidity sensor for each Area in
[the Area's settings](how-it-fits-together.md#which-temperature-a-room-shows). A room card then only needs the `area` key.

The [example configs](examples.md) are sorted by make, from Hive and Drayton Wiser to Vaillant, Heatmiser and Daikin.

You can find your entity names under **Settings > Devices & services > Entities**. Type `climate.` in the search
box.

## A house thermostat

One thermostat sets the temperature for the whole house. Examples: [ecobee or Nest](examples.md#ecobee-or-nest)
and [Vaillant, Viessmann or Worcester Bosch](examples.md#vaillant-viessmann-or-worcester-bosch).

### The house

The popup has a dial for the target.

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

If the hot water isn't in Home Assistant then leave out both `hot_water` lines.

### A room

With one thermostat for the whole house, a room has no heating of its own to show. The cards show how the room feels and its
last 24 hours.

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

A popup only opens if its `hash` matches the `navigation_path` on the card that's tapped. This applies to the house and to
the rooms.

The lines in the sections below go in two places. For the house they go on the `lamplight-thermostat` card and its
`lamplight-thermostat-detail` card. For a room they go on the `lamplight-climate` card and its `lamplight-climate-detail`
card.

## A heat pump

This is for any thermostat that both heats and cools. Examples: [ecobee or Nest](examples.md#ecobee-or-nest) and
[Vaillant, Viessmann or Worcester Bosch](examples.md#vaillant-viessmann-or-worcester-bosch).

### The house

<p align="center">
  <img src="../images/setup-heat-pump.png" alt="A heat pump popup twice: in Cool, with a blue dial set to 22 degrees, and in Auto, with two numbers: heat to 20 and cool to 25" width="720">
</p>

```yaml
system: thermostat
thermostat: climate.heat_pump
```

The dial is red while it heats and blue while it cools. If the heat pump has two targets in Auto then both are on the same
dial: heat to 20° and cool to 25°. Tap one of them to select it and change it with − and +.

Use a `title` for the popup that covers both, like "Heating and cooling". The panel sets its own title.

### A room

The heat pump controls the whole house so the room's config doesn't change. This is the lounge on the same warm day:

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

The panel shows the state of the house thermostat. If it's idle then the panel says "Idle", even if a zone still asks for
heat. That zone's chip still lights up.

### A room

A room in a zone gets the same line as in [Heating zones](#heating-zones):

```yaml
zone: { entity: climate.upstairs, name: Upstairs }
```

A room with its own TRV has the TRV in the `climate` key and the house thermostat in the `zone` key:

```yaml
climate: climate.bedroom_trv
zone: { entity: climate.house, name: House }
```

The TRV then sets the room's target. If the TRV is open and the thermostat isn't calling for heat then the popup says why:
"House is set to 19°, so it isn't heating".

## Heating zones

Upstairs and Downstairs each have a target and there's no thermostat above them. Example:
[a heat pump with two zones](examples.md#a-heat-pump-with-two-zones).

### The house

There's a chip for each zone on the panel and a row for each in the popup. There is no dial because no single target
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

The `zone` key specifies which zone heats the room. The row then says "20° Upstairs" while that zone heats. The target can be
changed in the popup.

<p align="center">
  <img src="../images/setup-zones-room.png" alt="The bedroom's climate row with a flame and 20° Upstairs, and its popup with a Heating section for the Upstairs zone" width="720">
</p>

```yaml
zone: { entity: climate.upstairs, name: Upstairs }
```

Every room in the zone shares that target. Changing it in the bedroom changes it for all of Upstairs.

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

The `modes` key is optional. It specifies an entity that switches the whole house between modes like Schedule and Away. The
popup then has a button for each mode at the top. The [example configs](examples.md#modes-and-overrides) show how to make such
an entity.

### A room

The heating is only for this room so it goes in the `climate` key and not in the `zone` key. The row says "20° Heating".

<p align="center">
  <img src="../images/setup-rooms-room.png" alt="The dining room's climate row with a flame and 20° Heating, and its popup with the room's own target" width="720">
</p>

```yaml
climate: climate.dining_room
```

If the room has two TRVs then list both:

```yaml
climate:
  - { entity: climate.bedroom_radiator_window, name: By the window }
  - { entity: climate.bedroom_radiator_door, name: By the door }
```

The − and + then set them together. The popup shows what each TRV is doing and if its battery is low.

<p align="center">
  <img src="../images/setup-valves-room.png" alt="A bedroom with two TRVs: 20° Heating on the row, and a popup with one target and a list of the two TRVs" width="720">
</p>

## One air conditioner

A home with an air conditioner in one room only needs the two room cards. Examples: [Daikin or Mitsubishi](examples.md#daikin-or-mitsubishi-multi-split) and
[a Sensibo](examples.md#an-air-conditioner-with-a-sensibo).

### A room

<p align="center">
  <img src="../images/ac-popup.png" alt="A bedroom with an air conditioner: 20° Heating on the row, and a popup with a power switch, the target and the open Air conditioner settings box with the mode, fan speed, swing and preset" width="720">
</p>

```yaml
air: climate.bedroom_air_conditioner
```

The power switch, the state and the target are always visible. Everything else is in the "Air conditioner
settings" box. Tap the box to open it.

If the room has no temperature sensor then the card uses the air conditioner's own reading.

## A room with both

This is for a room with a radiator and an air conditioner.

### A room

The radiator goes in the `climate` key and the air conditioner goes in the `air` key. The popup has a row for each.

<p align="center">
  <img src="../images/setup-both-room.png" alt="The lounge with its radiator heating to 20 degrees and its air conditioner off, and a popup with a row for each of them" width="720">
</p>

```yaml
climate: climate.lounge_radiator
air: climate.lounge_air_conditioner
```

If a zone heats the room then use the `zone` key in place of `climate`.

A warning appears if one heats while the other cools for 10 minutes. In the next picture the radiator heats to 20° while the
air conditioner cools to 18°. The row has an amber triangle and a note in the popup explains what to change.

<p align="center">
  <img src="../images/two-systems.png" alt="The lounge with its radiator heating to 20 degrees and its air conditioner cooling to 18, with an amber triangle on the row and a Working against each other note in the popup" width="720">
</p>

### The house

Use the section above that matches your heating. The next section adds the air conditioners to the house cards.

## The whole house

This is for a home with heating and air conditioners. They can share one panel or have a panel each. Example:
[Daikin or Mitsubishi multi-split](examples.md#daikin-or-mitsubishi-multi-split).

### One panel for everything

Add the `air` key to the house cards for your heating:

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

The `zone` key is optional. It specifies what heats that room so that the card can show a warning when the two work against
each other. Without it the air conditioner is compared with the heating of the whole house.

The lounge has a radiator as well. Its room cards have both the `climate` and the `air` key, as in
[A room with both](#a-room-with-both). This is the lounge at the same moment:

<p align="center">
  <img src="../images/one-panel-room.png" alt="The lounge at 23.8 degrees with a snowflake and 21° Cooling on its row, and a popup where the radiator is idle and the air conditioner is cooling" width="720">
</p>

### A panel of its own

The air conditioners can also have a second panel below the heating panel. The heating panel doesn't change. Each panel opens
its own popup:

<p align="center">
  <img src="../images/setup-ac-panel.png" alt="Two panels, a Heating one that is idle and an Air conditioning one below it with 2 rooms cooling, and the air conditioning popup with a row for each room" width="720">
</p>

On the right is the popup of the second panel. The air conditioners go in its `rooms` key:

```yaml
system: rooms
rooms:
  - { entity: climate.lounge_air_conditioner, name: Lounge }
  - { entity: climate.bedroom_air_conditioner, name: Bedroom }
  - { entity: climate.study_air_conditioner, name: Study }
```

The panel's title is "Air conditioning". The panel and its popup need their own `navigation_path` and `hash`, like
`#air-conditioning`. If they were the same as the heating's, the panel would open the heating popup.

The room cards are the same for one panel or two. The bedroom only has an air conditioner so it only needs the `air` key:

<p align="center">
  <img src="../images/setup-ac-panel-room.png" alt="The bedroom at 24.3 degrees with a snowflake and 22° Cooling on its row, and its popup with the power switch, the target and the closed settings box" width="720">
</p>

### Units that share an outdoor unit

Most multi-split systems can heat or cool but not both at the same time. The `outdoor` key on the house cards lists the units
that share an outdoor unit. A warning then appears when one is set to heat and another is set to cool:

```yaml
outdoor:
  - climate.lounge_air_conditioner
  - climate.bedroom_air_conditioner
  - climate.study_air_conditioner
```

<p align="center">
  <img src="../images/outdoor-clash.png" alt="An Air conditioning panel that says Heat and Cool clash, and its popup with a note: the lounge is on Heat and the bedroom on Cool, and they share one outdoor unit" width="720">
</p>

For two outdoor units use a list for each: `outdoor: [[climate.a, climate.b], [climate.c, climate.d]]`.

The room cards don't need this key.

## Ducted air conditioning

One large unit blows air through ducts and each room has a vent. In Home Assistant that's one `climate` entity
for the unit and one for each zone. The `unit` key specifies which unit a zone belongs to. Example:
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

The room's popup has the target and a switch for the vent in the "Air conditioner settings" box. The mode and the fan belong
to the unit so they are only on the house popup.

<p align="center">
  <img src="../images/setup-ducted-room.png" alt="The living room cooling to 22 degrees on its row, and its popup with the target and the closed Air conditioner settings box" width="720">
</p>

```yaml
zone: { entity: climate.living_zone, name: Living, unit: climate.ducted_unit }
```

The `unit` key is needed because a ducted zone doesn't report if it's heating or cooling. The card reads that from the unit.
