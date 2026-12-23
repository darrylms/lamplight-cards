# Heating and air conditioning: quick starts

[← Heating and air conditioning](README.md) · [← Back to the README](../../README.md)

One short config for each kind of home. Copy the one that looks like yours and change the entity names.
You can find those under **Settings > Devices & services > Entities**. Type `climate.` in the search box.

Two cards go together every time: a panel for your page and a popup that opens when you tap it. The
popup's `hash` and the panel's `navigation_path` have to match. Give the popup the same devices as the panel.

- [A house thermostat](#a-house-thermostat)
- [Heating zones](#heating-zones)
- [Heating room by room](#heating-room-by-room)
- [One air conditioner](#one-air-conditioner)
- [A room with both](#a-room-with-both)
- [The whole house](#the-whole-house)
- [Ducted air conditioning](#ducted-air-conditioning)

## A house thermostat

One thermostat sets the temperature for the whole house. The popup gives you a dial.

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

## Heating zones

Upstairs and Downstairs each have a target and there's no thermostat above them. Change three lines in the
panel above, and the same three in the popup:

```yaml
system: zones
zones:
  - { entity: climate.upstairs, name: Upstairs }
  - { entity: climate.downstairs, name: Downstairs }
```

These take the place of `system: thermostat` and `thermostat`. The popup now has a row for each zone.

In a room's own climate panel, `zone` says which zone warms it:

```yaml
type: custom:lamplight-climate
temperature: sensor.bedroom_temperature
humidity: sensor.bedroom_humidity
zone: { entity: climate.upstairs, name: Upstairs }
```

## Heating room by room

Every room has its own thermostat or radiator valves. The house panel lists the rooms:

```yaml
system: rooms
rooms:
  - { entity: climate.lounge, name: Lounge }
  - { entity: climate.study, name: Study }
```

A room names its own valves with `climate`:

```yaml
type: custom:lamplight-climate
temperature: sensor.study_temperature
humidity: sensor.study_humidity
climate:
  - climate.study_radiator_window
  - climate.study_radiator_door
```

## One air conditioner

Name the air conditioner with `air`, on the room's row and in its popup.

```yaml
type: custom:lamplight-panel
accent: rose
light_style: accent
heading:
  icon: mdi:thermometer
  label: Climate
cards:
  - type: custom:lamplight-climate
    temperature: sensor.bedroom_temperature
    humidity: sensor.bedroom_humidity
    air: climate.bedroom_air_conditioner
    accent: rose
    tap_action:
      action: navigate
      navigation_path: '#bedroom-climate'
```

```yaml
type: custom:lamplight-popup
hash: '#bedroom-climate'
heading: Bedroom
title: Climate
icon: 'lamp:thermometer'
accent: rose
header_art: live
cards:
  - type: custom:lamplight-climate-detail
    temperature: sensor.bedroom_temperature
    humidity: sensor.bedroom_humidity
    air: climate.bedroom_air_conditioner
    line_color: rose
```

<p align="center">
  <img src="../images/ac-popup.png" alt="A bedroom's climate popup with an air conditioner: a power switch, Heating with a target of 20 degrees, and the open Air con settings box with the mode, fan speed, swing and preset" width="375">
</p>

The power switch, the state and the target are always there. Everything else sits in the "Air con
settings" box. Tap the box to open it.

No temperature sensor in the room? Leave out `temperature` and the card uses the air conditioner's own
reading.

## A room with both

A radiator and an air conditioner share the room. The radiator goes in `climate` and the air conditioner
goes in `air`. If the room is warmed by a zone, use `zone` in place of `climate`.

```yaml
type: custom:lamplight-climate
temperature: sensor.lounge_temperature
humidity: sensor.lounge_humidity
climate: climate.lounge_radiator
air: climate.lounge_air_conditioner
```

Put the same two keys in the room's `lamplight-climate-detail`.

<p align="center">
  <img src="../images/two-systems.png" alt="A lounge with a radiator heating to 20 degrees and an air conditioner cooling to 18, with a yellow triangle on the row and a Working against each other note in the popup" width="720">
</p>

Here the two are fighting: the radiator heats to 20° while the air conditioner cools to 18°. Once that has
gone on for 10 minutes you get a yellow triangle and a note that tells you what to change.

## The whole house

You have heating and a few air conditioners. Do you think of them as one thing or two? Both work.

### One panel for everything

Add `air` to your heating panel and to its popup:

```yaml
type: custom:lamplight-thermostat
system: thermostat
thermostat: climate.house
air:
  - { entity: climate.lounge_air_conditioner, name: Lounge, zone: climate.lounge_radiator }
  - { entity: climate.bedroom_air_conditioner, name: Bedroom }
light_from: top-edge
tap_action:
  action: navigate
  navigation_path: '#heating'
```

`zone` is optional. It names what heats that room, so the card can tell you when the two work against each
other there. Without it, the air conditioner is compared with the whole house.

<p align="center">
  <img src="../images/one-panel.png" alt="A warm day on a Heating and cooling panel: the heating is idle and the lounge is cooling to 21 degrees. Its popup has a dial for the heating and a row for each air conditioner" width="720">
</p>

### A panel of its own

Leave your heating panel alone and add a second one. The air conditioners are its `rooms`:

```yaml
type: custom:lamplight-thermostat
system: rooms
rooms:
  - { entity: climate.lounge_air_conditioner, name: Lounge }
  - { entity: climate.bedroom_air_conditioner, name: Bedroom }
light_from: top-edge
tap_action:
  action: navigate
  navigation_path: '#air-conditioning'
```

It calls itself "Air conditioning". It needs its own popup too, with `hash: '#air-conditioning'` and the
same `system` and `rooms`.

### Do they share one outdoor unit?

Most multi-split systems can heat or cool, but not both at the same time. List the units that share an
outdoor unit and the card will say so when they disagree:

```yaml
outdoor:
  - climate.lounge_air_conditioner
  - climate.bedroom_air_conditioner
```

Got two outdoor units? Use a list for each: `outdoor: [[climate.a, climate.b], [climate.c, climate.d]]`.

## Ducted air conditioning

One big unit blows air through ducts and each room has a vent. In Home Assistant that's one `climate` entity
for the unit and one for each zone. `unit` ties them together.

The house:

```yaml
type: custom:lamplight-thermostat
system: thermostat
thermostat: climate.ducted_unit
zones:
  - { entity: climate.living_zone, name: Living, unit: climate.ducted_unit }
  - { entity: climate.bedroom_zone, name: Bedroom, unit: climate.ducted_unit }
light_from: top-edge
tap_action:
  action: navigate
  navigation_path: '#air-conditioning'
```

A room, on its row and in its popup:

```yaml
type: custom:lamplight-climate
temperature: sensor.living_room_temperature
humidity: sensor.living_room_humidity
zone: { entity: climate.living_zone, name: Living, unit: climate.ducted_unit }
```

<p align="center">
  <img src="../images/ducted.png" alt="An Air conditioning panel for a ducted system with a cooling Living chip and a closed Bedroom chip, and the living room's popup with its target and a Vent switch" width="720">
</p>

Don't skip `unit`. A ducted zone can't say whether it's heating or cooling, so without it the card can't
tell you either.
