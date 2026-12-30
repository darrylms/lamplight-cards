# Example configs by hardware

[← Climate systems](README.md) · [← Back to the README](../../README.md)

Find your manufacturer or model in the tables below. The last column links to its config. Each config has the lines for the
house cards and for a room. They go in the same places as in the [quick start](quick-start.md), which also has the full
config for all four cards.

The device keys are the same if you want the controls on the dashboard. Copy the lines for a room to a
`lamplight-climate-controls` card or add the `control` key to the house panel. [Layouts for the climate controls](controls.md) explains both.

If yours isn't here then use [the table on the first page](README.md) to find your setup. Any device with a `climate`
entity works.

- [Thermostats and TRVs](#thermostats-and-trvs)
- [Boilers](#boilers)
- [Heat pumps](#heat-pumps)
- [Underfloor heating](#underfloor-heating)
- [Air conditioning](#air-conditioning)
- [The configs](#the-configs)

"Built in" means that the integration comes with Home Assistant. "Community" means that other users made it and that it's
installed from the Marketplace (HACS in older versions of Home Assistant).

The configs follow what each integration says it does and haven't been tested on the hardware itself. If something is different
on yours please [open an issue](https://github.com/darrylms/lamplight-cards/issues).

## Thermostats and TRVs

| Manufacturer or model | Integration | Config |
|---|---|---|
| Hive | Built in | [Hive with TRVs](#hive-with-trvs) |
| Google Nest | Built in | [ecobee or Nest](#ecobee-or-nest) |
| ecobee | Built in | [ecobee or Nest](#ecobee-or-nest) |
| Honeywell Home, such as the T9 and T10 | Built in, as Honeywell Lyric | [ecobee or Nest](#ecobee-or-nest) |
| Tado, up to V3+ | Built in | [Tado](#tado) |
| Tado X | Built in, as Matter | [Zigbee or Matter TRVs](#zigbee-or-matter-trvs) |
| Drayton Wiser | [Community](https://github.com/asantaga/wiserHomeAssistantPlatform) | [Drayton Wiser](#drayton-wiser) |
| Honeywell evohome | Built in | [evohome](#evohome) |
| Netatmo | Built in | [Netatmo](#netatmo) |
| Bosch Smart Home, Genius Hub, Homematic IP or Plugwise Adam | Built in | [Drayton Wiser](#drayton-wiser), which works the same way |
| Zigbee TRVs from any manufacturer | Built in, as ZHA or MQTT | [Zigbee or Matter TRVs](#zigbee-or-matter-trvs) |

## Boilers

The cards show the thermostat and not the boiler. If an Ideal, a Baxi or any other boiler has a separate smart thermostat then
look for the thermostat in the table above.

Some boilers have their own smart controls:

| Manufacturer or model | Integration | Config |
|---|---|---|
| Vaillant, with the myVAILLANT app | [Community](https://github.com/signalkraft/mypyllant-component) | [Vaillant, Viessmann or Worcester Bosch](#vaillant-viessmann-or-worcester-bosch) |
| Viessmann, with the ViCare app | Built in | [Vaillant, Viessmann or Worcester Bosch](#vaillant-viessmann-or-worcester-bosch) |
| Worcester Bosch, Buderus or Nefit | [EMS-ESP](https://github.com/emsesp/EMS-ESP32), a small device that you connect to the boiler. It uses MQTT | [Vaillant, Viessmann or Worcester Bosch](#vaillant-viessmann-or-worcester-bosch) |
| A boiler and a thermostat that both use OpenTherm | Built in, with an OpenTherm Gateway between the two | [ecobee or Nest](#ecobee-or-nest) |

## Heat pumps

| Manufacturer or model | Integration | Config |
|---|---|---|
| Vaillant aroTHERM | [Community](https://github.com/signalkraft/mypyllant-component) | [Vaillant, Viessmann or Worcester Bosch](#vaillant-viessmann-or-worcester-bosch) |
| Viessmann Vitocal | Built in, as ViCare | [Vaillant, Viessmann or Worcester Bosch](#vaillant-viessmann-or-worcester-bosch) |
| Mitsubishi Electric Ecodan | Built in, as MELCloud | [A heat pump with two zones](#a-heat-pump-with-two-zones) |
| A heat pump on an ecobee or a Nest | Built in | [ecobee or Nest](#ecobee-or-nest) |

## Underfloor heating

Underfloor heating usually has a thermostat in every room. The config is the same for water and electric systems.

| Manufacturer or model | Integration | Config |
|---|---|---|
| Heatmiser Neo, with a NeoHub | [Community](https://github.com/MindrustUK/Heatmiser-for-home-assistant) | [Underfloor heating in every room](#underfloor-heating-in-every-room) |
| Warmup 4iE | [Community](https://github.com/ha-warmup/warmup) | [Underfloor heating in every room](#underfloor-heating-in-every-room) |
| Salus iT600, with a UGE600 or UG800 gateway | [Community](https://github.com/Jordi-14/homeassistant_salus) | [Underfloor heating in every room](#underfloor-heating-in-every-room) |
| Roth Touchline | Built in | [Underfloor heating in every room](#underfloor-heating-in-every-room) |
| Möhlenhoff Alpha 2 | Built in | [Underfloor heating in every room](#underfloor-heating-in-every-room) |
| Genius Hub, with wet underfloor zones | Built in | [Underfloor heating in every room](#underfloor-heating-in-every-room) |
| Schluter DITRA-HEAT, in North America | Built in | [Underfloor heating in every room](#underfloor-heating-in-every-room) |

If the underfloor heating is one zone of a heat pump or a boiler then use
[a heat pump with two zones](#a-heat-pump-with-two-zones).

## Air conditioning

| Manufacturer or model | Integration | Config |
|---|---|---|
| Daikin, Gree or LG ThinQ | Built in | [Daikin or Mitsubishi multi-split](#daikin-or-mitsubishi-multi-split) |
| Mitsubishi Electric | Built in, as MELCloud | [Daikin or Mitsubishi multi-split](#daikin-or-mitsubishi-multi-split) |
| Fujitsu | Built in, as FGLair | [Daikin or Mitsubishi multi-split](#daikin-or-mitsubishi-multi-split) |
| Samsung | Built in, as SmartThings | [Daikin or Mitsubishi multi-split](#daikin-or-mitsubishi-multi-split) |
| A unit with an infrared remote, with a Sensibo | Built in | [An air conditioner with a Sensibo](#an-air-conditioner-with-a-sensibo) |
| AirTouch 4, AirTouch 5 or Advantage Air | Built in | [AirTouch or Advantage Air](#airtouch-or-advantage-air) |

## The configs

The entity names are only examples. Replace them with yours.

Some integrations don't report when a room is heating. evohome and Roth Touchline are two of them. The temperatures, the
targets and the − and + still work but there's no flame. The house panel and the popups say "Heat mode"
instead of "Heating" or "Resting".

### Modes and overrides

Most homes only need the entities. Some setups need an extra line and these configs show how to add it:

| What you want | Example |
|---|---|
| Home and Away buttons when the heating system has those modes itself | [Tado](#tado) and [Netatmo](#netatmo) |
| Buttons for house modes that you define yourself | [evohome](#evohome) and [Drayton Wiser](#drayton-wiser) |
| A room sensor in place of the reading from the heating | [Vaillant, Viessmann or Worcester Bosch](#vaillant-viessmann-or-worcester-bosch) |
| A correction to what the card assumes about an air conditioner | [An air conditioner with a Sensibo](#an-air-conditioner-with-a-sensibo) |

The buttons come from the `modes` key, which works with `system: zones` and `system: rooms`. With `system: thermostat` the
popup shows the thermostat's own modes. There's a Boost button too if the thermostat has a boost preset, like Hive.

When a target is changed by hand, the thermostat decides how long that lasts.
[Heating schedules](schedules.md#manual-changes-to-the-target) lists what some thermostats do.

### ecobee or Nest

One thermostat controls the furnace, the air conditioning or a heat pump. In Home Assistant it's one `climate` entity.

The house:

```yaml
system: thermostat
thermostat: climate.hallway
```

Both can regulate the temperature within a specified range. The dial then has two handles and the panel says something like "set to
20–25°". If the thermostat heats and cools then use the title "Heating and cooling" for the popup.

A room only needs its Area:

```yaml
area: lounge
```

An ecobee room sensor can be the Area's temperature sensor.

Quick start: [a house thermostat](quick-start.md#a-house-thermostat) and [a heat pump](quick-start.md#a-heat-pump).

### Hive with TRVs

The Hive thermostat runs the boiler. A few rooms also have a Hive TRV. The thermostat and each TRV are separate `climate`
entities and the hot water is a `water_heater`.

The house:

```yaml
system: thermostat
thermostat: climate.hallway
hot_water: water_heater.hot_water
zones:
  - { entity: climate.bedroom_trv, name: Bedroom }
  - { entity: climate.study_trv, name: Study }
```

A room with a TRV:

```yaml
area: bedroom
climate: climate.bedroom_trv
zone: { entity: climate.hallway, name: House }
```

With the thermostat in the `zone` key the popup can explain why a TRV is open but the room isn't heating: "House is set to 19°,
so it isn't heating".

Leave out the `zone` key if your TRVs can start the boiler themselves, for example with Hive's Heat on Demand. The house
thermostat then no longer decides whether the radiator gets warm.

If you have Hive Multizone then each zone has its own thermostat. Use the config for
[heating zones](quick-start.md#heating-zones).

Quick start: [a thermostat with zones](quick-start.md#a-thermostat-with-zones).

### A heat pump with two zones

An air-to-water heat pump often has one heating circuit for the radiators and one for the underfloor heating. The MELCloud
integration for Mitsubishi Electric creates a `climate` entity for each of those zones and a `water_heater` for the tank.

The house:

```yaml
system: zones
zones:
  - { entity: climate.heat_pump_zone_1, name: Radiators }
  - { entity: climate.heat_pump_zone_2, name: Underfloor }
hot_water: water_heater.heat_pump
```

A room:

```yaml
area: bedroom
zone: { entity: climate.heat_pump_zone_1, name: Radiators }
```

> [!IMPORTANT]
> MELCloud has one power state for the whole system. If you turn one zone off then the other zone and the hot water stop too.

Quick start: [heating zones](quick-start.md#heating-zones).

### Tado

Tado creates a `climate` entity for each of its zones. That's usually one for each room, even if the room has two TRVs.

The house:

```yaml
system: rooms
rooms:
  - { entity: climate.lounge, name: Lounge }
  - { entity: climate.bedroom, name: Bedroom }
  - { entity: climate.study, name: Study }
hot_water: water_heater.hot_water
modes: climate.lounge
```

Tado's Home and Away apply to the whole home but they are set on a room. This is why the `modes` key has one of the rooms. Any
room works. The panel says "Mode Home" or "Mode Away".

A room:

```yaml
area: bedroom
climate: climate.bedroom
```

A Tado air conditioning controller goes in the `air` key instead of `climate`.

Quick start: [heating room by room](quick-start.md#heating-room-by-room).

### Drayton Wiser

Wiser creates a `climate` entity for each room, even if the room has a room thermostat and several TRVs.

The house:

```yaml
system: rooms
rooms:
  - { entity: climate.lounge, name: Lounge }
  - { entity: climate.kitchen, name: Kitchen }
  - { entity: climate.main_bedroom, name: Main bedroom }
```

A room:

```yaml
area: main_bedroom
climate: climate.main_bedroom
```

Wiser has no `water_heater` entity for the hot water so the `hot_water` key can't be used.

Away is a switch in the Wiser integration and the `modes` key can't use a switch. For an Away button make a **Dropdown** helper
called "House mode" with the options `schedule` and `away`. Add it to both house cards:

```yaml
modes: input_select.house_mode
```

This automation then turns the switch on and off:

```yaml
alias: Wiser house mode
triggers:
  - trigger: state
    entity_id: input_select.house_mode
    to: null
actions:
  - action: "switch.turn_{{ 'on' if trigger.to_state.state == 'away' else 'off' }}"
    target:
      entity_id: switch.wiser_away_mode
```

If someone sets Away in the Wiser app then the buttons on the card don't update.

Bosch Smart Home, Genius Hub, Homematic IP and Plugwise Adam also have one entity for each room or heating zone and use the same
config for the rooms.

Quick start: [heating room by room](quick-start.md#heating-room-by-room).

### Netatmo

Netatmo creates a `climate` entity for each room.

The house:

```yaml
system: rooms
rooms:
  - { entity: climate.lounge, name: Lounge }
  - { entity: climate.bedroom, name: Bedroom }
modes: climate.lounge
```

Schedule, Away and Frost guard apply to the whole home but they are set on a room. This is why the `modes` key has one of the
rooms. There's a Boost button as well. It only applies to the room in the `modes` key.

A room:

```yaml
area: bedroom
climate: climate.bedroom
```

Quick start: [heating room by room](quick-start.md#heating-room-by-room).

### evohome

The evohome controller has up to 12 zones and a zone is usually a room. Each zone is a `climate` entity. The controller is also
a `climate` entity but it has no target of its own. Leave it out of the `rooms` list.

The house:

```yaml
system: rooms
rooms:
  - { entity: climate.lounge, name: Lounge }
  - { entity: climate.kitchen, name: Kitchen }
  - { entity: climate.main_bedroom, name: Main bedroom }
hot_water: water_heater.hot_water
```

A room:

```yaml
area: main_bedroom
climate: climate.main_bedroom
```

For buttons like Eco and Away make a **Dropdown** helper called "House mode" with the options `schedule`, `eco`, `away` and
`day off`. Add it to both house cards:

```yaml
modes: input_select.house_mode
```

This automation sends the selected mode to the controller:

```yaml
alias: evohome house mode
triggers:
  - trigger: state
    entity_id: input_select.house_mode
    to: null
actions:
  - action: evohome.set_system_mode
    target:
      entity_id: climate.evohome_controller
    data:
      mode: >-
        {{ {'schedule': 'Auto', 'eco': 'AutoWithEco', 'away': 'Away',
            'day off': 'DayOff'}[trigger.to_state.state] }}
```

Not every controller has all of these modes. Leave out the ones that yours doesn't have. If someone changes the mode on the
controller itself then the buttons on the card don't update.

The controller can also go in the `modes` key itself. That needs no helper but there's no button to go back to the normal
schedule.

Quick start: [heating room by room](quick-start.md#heating-room-by-room).

### Zigbee or Matter TRVs

This is for TRVs that are paired with ZHA, Zigbee2MQTT or Matter. Each TRV is a `climate` entity. Tado X is included here
because it connects to Home Assistant through Matter.

The house:

```yaml
system: rooms
rooms:
  - { entity: climate.kitchen_trv, name: Kitchen }
  - { entity: climate.bedroom_trv_window, name: Bedroom window }
  - { entity: climate.bedroom_trv_door, name: Bedroom door }
```

An entry in the `rooms` list has one entity. A room with two TRVs therefore has two entries. The room's own cards combine
them:

```yaml
area: bedroom
climate:
  - { entity: climate.bedroom_trv_window, name: By the window }
  - { entity: climate.bedroom_trv_door, name: By the door }
```

If a thermostat runs the boiler for these TRVs then use the [Hive example](#hive-with-trvs). The config is the same for any
manufacturer.

Quick start: [heating room by room](quick-start.md#heating-room-by-room).

### Vaillant, Viessmann or Worcester Bosch

The controls on the boiler or the heat pump create a `climate` entity for each heating zone or circuit. Most homes have one.
Vaillant and Viessmann also create a `water_heater` for the hot water.

The house, with one circuit:

```yaml
system: thermostat
thermostat: climate.heating
hot_water: water_heater.hot_water
```

A room only needs its Area:

```yaml
area: lounge
```

If you have two circuits then use [a heat pump with two zones](#a-heat-pump-with-two-zones).

A Viessmann without a room sensor reports the temperature of the water in the pipes. The panel would then say something like
45°. Use `system: zones` with one zone and specify a room sensor for it:

```yaml
system: zones
zones:
  - entity: climate.heating
    name: House
    temperature: sensor.hallway_temperature
hot_water: water_heater.hot_water
```

Quick start: [a house thermostat](quick-start.md#a-house-thermostat) and [heating zones](quick-start.md#heating-zones).

### Underfloor heating in every room

Each room has its own thermostat and each thermostat is a `climate` entity.

The house:

```yaml
system: rooms
rooms:
  - { entity: climate.kitchen_floor, name: Kitchen }
  - { entity: climate.bathroom_floor, name: Bathroom }
  - { entity: climate.hallway_floor, name: Hallway }
```

A room:

```yaml
area: bathroom
climate: climate.bathroom_floor
```

Some thermostats can measure the floor instead of the air. The floor is usually warmer than the room. With a temperature sensor
defined in the Area, the cards show the temperature of the room instead.

If only the bathroom has underfloor heating and a thermostat runs the rest of the house then use the
[Hive example](#hive-with-trvs) with the floor's thermostat in place of a TRV.

Quick start: [heating room by room](quick-start.md#heating-room-by-room).

### Daikin or Mitsubishi multi-split

This is for one outdoor unit with an indoor unit in each room. Every indoor unit is a `climate` entity.

A panel for the air conditioning:

```yaml
system: rooms
rooms:
  - { entity: climate.lounge_air_conditioner, name: Lounge }
  - { entity: climate.bedroom_air_conditioner, name: Bedroom }
outdoor:
  - climate.lounge_air_conditioner
  - climate.bedroom_air_conditioner
```

A room:

```yaml
area: bedroom
air: climate.bedroom_air_conditioner
```

Leave out the `outdoor` key if every room has an outdoor unit of its own.

Quick start: [one air conditioner](quick-start.md#one-air-conditioner), [a room with both](quick-start.md#a-room-with-both)
and [the whole house](quick-start.md#the-whole-house).

### An air conditioner with a Sensibo

A Sensibo sends the same infrared signals as the remote. The unit then becomes a `climate` entity in Home Assistant.

A room:

```yaml
area: study
air: climate.study_air_conditioner
```

An infrared unit can't report what it's doing. The card may therefore show something that's wrong for your unit, like a target
in Dry or a swing button for a unit that can't swing. This can be corrected in the `air` entry:

```yaml
area: study
air:
  entity: climate.study_air_conditioner
  target: { dry: none }
  controls: { swing: false }
  fan: { order: [quiet, low, medium, high], auto: [auto] }
```

The `target` key hides the target in Dry and the `controls` key hides the swing. The `fan` key puts the speeds in order from slow
to fast. Use the names that your own unit has.

The same lines go in the unit's entry on the house cards. For several units or cards, put them once in
[the device file](device-file.md) instead. That page lists everything that can be changed. It works for any air
conditioner and not only for infrared ones. It also works for a room's heat pump that has a fan speed, a swing, Dry or Fan only.

Quick start: [one air conditioner](quick-start.md#one-air-conditioner).

### AirTouch or Advantage Air

This is for a ducted system with a controller on the wall. AirTouch creates a `climate` entity for the unit and one for each
zone. Advantage Air does the same but only for the zones that have temperature control.

The house:

```yaml
system: thermostat
thermostat: climate.ducted_unit
zones:
  - { entity: climate.living_zone, name: Living, unit: climate.ducted_unit }
  - { entity: climate.bedroom_zone, name: Bedroom, unit: climate.ducted_unit }
```

A room:

```yaml
area: living_room
zone: { entity: climate.living_zone, name: Living, unit: climate.ducted_unit }
```

Both integrations also create `cover` entities for dampers. The cards can't use those.

These models don't need the device file. The cards already have the details of their target, fan speeds and presets.

Quick start: [ducted air conditioning](quick-start.md#ducted-air-conditioning).
