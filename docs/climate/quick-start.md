# Climate systems: quick start

[← Climate systems](README.md) · [← Back to the README](../../README.md)

This page has the config for each kind of home. A home normally needs four cards. Two are for the house: a panel for the home page
and the popup it opens. The other two are for a room: its climate row and the popup that the row opens. Those two are repeated for
every room.

The target can be changed in the popups. It can also be changed on the dashboard itself, which is what the "On the dashboard" lines in
each section are for. They are optional and [Layouts for the climate controls](controls.md) explains them. When a controls card is below a
climate row, add `show_heating: false` to the row so that the heating is only described once.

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
- [A room with a fan](#a-room-with-a-fan)

**Do this first:** define a temperature sensor and a humidity sensor for each Area in
[the Area's settings](how-it-fits-together.md#room-temperature-source). A room card then only needs the `area` key.

The [example configs](examples.md) are sorted by manufacturer, from Hive and Drayton Wiser to Vaillant, Heatmiser and Daikin.

You can find your entity names under **Settings > Devices & services > Entities**. Type `climate.` in the search
box.

## A house thermostat

One thermostat sets the temperature for the whole house. Examples: [ecobee or Nest](examples.md#ecobee-or-nest)
and [Vaillant, Viessmann or Worcester Bosch](examples.md#vaillant-viessmann-or-worcester-bosch).

### The house

The popup has a dial for the target.

<p align="center">
  <img src="../images/setup-thermostat.png" alt="A Heating panel at 19.4 degrees set to 20.5, and its popup with a dial and a gear button for the settings" width="720">
</p>

The panel:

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
  - type: custom:lamplight-house-climate-detail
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

The lines in the sections below go in two places. For the house they go on the `lamplight-house-climate` card and its
`lamplight-house-climate-detail` card. For a room they go on the `lamplight-climate` card and its `lamplight-climate-detail`
card.

### On the dashboard

To have the dial on the house panel add one line to it:

```yaml
control: dial
```

The rooms have nothing to control because there's one target for the whole house.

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

### On the dashboard

Add `control: dial` to the house panel. If the heat pump has two targets then the dial on the panel has both.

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

Some TRVs can start the boiler themselves, for example with Hive's Heat on Demand. Leave out the `zone` key for those because the
house thermostat then no longer decides whether the radiator gets warm.

### On the dashboard

With `control: dial` the house panel has the dial and a row for each zone.

For a room add a `lamplight-climate-controls` card below the climate row, with the same keys as the row:

```yaml
- type: custom:lamplight-climate-controls
  climate: climate.bedroom_trv
  zone: { entity: climate.house, name: House }
```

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
  <img src="../images/setup-zones-room.png" alt="The bedroom's climate row with a flame and 20° Upstairs, and its popup with a row for the Upstairs zone" width="720">
</p>

```yaml
zone: { entity: climate.upstairs, name: Upstairs }
```

Every room in the zone shares that target. Changing it in the bedroom changes it for all of Upstairs.

Some rooms get heat from two zones. List both and put the main one first:

```yaml
zone:
  - { entity: climate.downstairs, name: Downstairs }
  - { entity: climate.upstairs, name: Upstairs }
```

<p align="center">
  <img src="../images/climate-two-zones.png" alt="A bathroom in two zones: the row says 20° Upstairs, and the popup has a row for Downstairs, resting, and one for Upstairs, heating" width="720">
</p>

### On the dashboard

With `control: stepper` the house panel has a row with − and + for each zone. This is usually enough because the rooms share these
targets. A room can have the controls of its zone too:

```yaml
- type: custom:lamplight-climate-controls
  zone: { entity: climate.upstairs, name: Upstairs }
```

## Heating room by room

Every room has its own thermostat or TRVs. Examples: [Tado](examples.md#tado),
[Drayton Wiser](examples.md#drayton-wiser), [evohome](examples.md#evohome),
[Zigbee or Matter TRVs](examples.md#zigbee-or-matter-trvs) and
[underfloor heating](examples.md#underfloor-heating-in-every-room).

### The house

<p align="center">
  <img src="../images/setup-rooms.png" alt="A Heating panel that says Dining room heating with a chip for each room, and its popup with the house modes open under All rooms and a row for each room" width="720">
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
popup then has a button for each mode in the settings of "All rooms". The [example configs](examples.md#modes-and-overrides) show how to make such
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

The − and + then set them together. Tap "Radiators" in the popup to see what each TRV is doing.

<p align="center">
  <img src="../images/setup-valves-room.png" alt="A bedroom with two TRVs: 20° Heating on the row, and a popup with one target for both. The settings are open, with On and Off and the list of the two TRVs" width="720">
</p>

### On the dashboard

With `control: stepper` the house panel has a row with − and + for each room. "All rooms" opens the house modes.

To have the controls on a room's page add this below its climate row:

```yaml
- type: custom:lamplight-climate-controls
  climate: climate.dining_room
```

## One air conditioner

A home with an air conditioner in one room only needs the two room cards. Examples: [Daikin or Mitsubishi](examples.md#daikin-or-mitsubishi-multi-split) and
[a Sensibo](examples.md#an-air-conditioner-with-a-sensibo).

### A room

<p align="center">
  <img src="../images/ac-popup.png" alt="A bedroom with an air conditioner: 20° Heating on the row, and a popup with the settings of the air conditioner open: the mode, fan speed, swing and preset" width="720">
</p>

```yaml
air: climate.bedroom_air_conditioner
```

The state and the target are always visible. Tap the air conditioner's name to open the rest of its settings.

If the room has no temperature sensor then the card uses the air conditioner's own reading.

### On the dashboard

```yaml
- type: custom:lamplight-climate-controls
  air: climate.bedroom_air_conditioner
```

This card goes below the climate row. Tap the air conditioner's name for the mode and the fan speed.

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
air conditioner cools to 18°. The row has an amber triangle and a note below the controls explains what to change.

<p align="center">
  <img src="../images/two-systems.png" alt="The lounge with its radiator heating to 20 degrees and its air conditioner cooling to 18, with an amber triangle on the row and a Working against each other note in the popup" width="720">
</p>

### On the dashboard

This has a row for the radiator and one for the air conditioner:

```yaml
- type: custom:lamplight-climate-controls
  climate: climate.lounge_radiator
  air: climate.lounge_air_conditioner
```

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
  <img src="../images/one-panel-room.png" alt="The lounge at 23.8 degrees with a snowflake and 21° beside Air con on its row, and a popup where the radiator is resting and the air conditioner is cooling" width="720">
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
  <img src="../images/setup-ac-panel-room.png" alt="The bedroom at 24.3 degrees with a snowflake and 22° Cooling on its row, and its popup with a row for the air conditioner and the last 24 hours" width="720">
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
  <img src="../images/outdoor-clash.png" alt="An Air conditioning panel that says Heating and cooling clash, and its popup with a note: the lounge is set to heat and the bedroom to cool, and they share one outdoor unit" width="720">
</p>

For two outdoor units use a list for each: `outdoor: [[climate.a, climate.b], [climate.c, climate.d]]`.

The room cards don't need this key.

### On the dashboard

With `control: dial` the panel for everything has the dial and a row for each air conditioner. With `control: stepper` the
thermostat has a row as well. A separate air conditioning panel has no house thermostat so it needs `control: stepper`.

## Ducted air conditioning

One large unit blows air through ducts and each room has a vent. In Home Assistant that's one `climate` entity
for the unit and one for each zone. The `unit` key specifies which unit a zone belongs to. Example:
[AirTouch or Advantage Air](examples.md#airtouch-or-advantage-air).

### The house

<p align="center">
  <img src="../images/setup-ducted.png" alt="An Air conditioning panel for a ducted system with a cooling Living chip and a closed Bedroom chip, and its popup with a dial for the unit and a row for each zone" width="720">
</p>

```yaml
system: thermostat
thermostat: climate.ducted_unit
zones:
  - { entity: climate.living_zone, name: Living, unit: climate.ducted_unit }
  - { entity: climate.bedroom_zone, name: Bedroom, unit: climate.ducted_unit }
```

### A room

The room's popup has the target. A switch for the vent is in the settings that open from "Air conditioner". The mode and the fan belong
to the unit so they are only on the house popup.

<p align="center">
  <img src="../images/setup-ducted-room.png" alt="The living room cooling to 22 degrees on its row, and its popup with a row for the air conditioner and the last 24 hours" width="720">
</p>

```yaml
zone: { entity: climate.living_zone, name: Living, unit: climate.ducted_unit }
```

The `unit` key is needed because a ducted zone doesn't report if it's heating or cooling. The card reads that from the unit.

### On the dashboard

With `control: dial` the house panel has a dial for the unit and a row for each zone. The controls of one room are:

```yaml
- type: custom:lamplight-climate-controls
  zone: { entity: climate.living_zone, name: Living, unit: climate.ducted_unit }
```

## A room with a fan

This is for a fan that isn't part of an air conditioner, like a ceiling fan. In Home Assistant that's a `fan` entity and not a
`climate` entity. For a fan on a smart plug start with [A fan on a smart plug](#a-fan-on-a-smart-plug).

### A room

The `fan` key adds the fan to the room's popup. It goes on the `lamplight-climate-detail` card:

```yaml
fan: fan.bedroom_ceiling_fan
```

### On the dashboard

The same key on the climate row adds "Fan on" while the fan is running:

```yaml
- type: custom:lamplight-climate
  area: bedroom
  fan: fan.bedroom_ceiling_fan
```

The row doesn't have a control for the fan. The controls card has a row for it with its speed between − and +:

```yaml
- type: custom:lamplight-climate-controls
  fan: fan.bedroom_ceiling_fan
```

If the panel already has a row for the fan then leave the `fan` key out of the climate row. Both would say that it's on.

If you only want to turn the fan on and off then use a [`lamplight-row`](../cards/rows.md) below the climate row in the same panel:

```yaml
- type: custom:lamplight-row
  kind: fan
  entity: fan.bedroom_ceiling_fan
  accent: rose
```

<p align="center">
  <img src="../images/climate-fan.png" alt="The bedroom's panel on a warm day: 25.6 degrees, Warm, and below it a row for the ceiling fan with its switch on" width="375">
</p>

The row shows if the fan is on and has a toggle. If the fan has presets, like Sleep, the row shows the active one. Tapping the row
opens the fan's details in Home Assistant. If the room only has a fan then the row can open the room's popup: set its `tap_action`
to the popup's hash.

The Rooms card can show a running fan [with a chip](../cards/rooms.md#example-show-a-running-fan).

### A fan on a smart plug

A smart plug is a `switch` entity in Home Assistant and the `fan` key only takes a fan. Home Assistant has a helper that changes the
type of a switch:

1. Go to **Settings > Devices & services > Helpers** and select **Create helper**.
2. Choose **Change device type of a switch**.
3. Select the plug and choose **Fan** as the new type.

Home Assistant adds a `fan` entity and hides the switch. The new fan works everywhere on this page and has a power button because it has no
speeds. It shows if the plug is on. If the fan is turned off with its own button then the plug is still on and so is the fan entity.

A plug can also stay a switch. Then use a `lamplight-row` with `kind: toggle`:

```yaml
- type: custom:lamplight-row
  kind: toggle
  entity: switch.bedroom_desk_fan
  name: Desk fan
  icon: mdi:fan
  accent: rose
```

These are three fans: one that's on, one with its Sleep preset and a desk fan on a smart plug that's off.

<p align="center">
  <img src="../images/climate-fan-rows.png" alt="Three fan rows: a ceiling fan that says on, a tower fan that says sleep, and a desk fan in grey that says off" width="375">
</p>
