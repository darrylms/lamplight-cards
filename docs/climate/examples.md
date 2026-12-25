# Example configs by hardware

[← Heating and air conditioning](README.md) · [← Back to the README](../../README.md)

Find your make in the tables below. The last column links to the config that suits it. Each config has the lines for the
house cards and for a room. They go in the same places as in the [quick starts](quick-starts.md), which also have the full
config for all four cards.

Your make isn't here? That's fine. Any device with a `climate` entity works, and
[the table on the first page](README.md) helps you find your setup.

- [Thermostats and TRVs](#thermostats-and-trvs)
- [Boilers](#boilers)
- [Heat pumps](#heat-pumps)
- [Underfloor heating](#underfloor-heating)
- [Air conditioning](#air-conditioning)
- [The configs](#the-configs)

"Built in" means that the integration comes with Home Assistant. "Community" means that other users made it, and that you install
it from the Marketplace (HACS in older versions of Home Assistant).

The configs follow what each integration says it does and haven't been tried on the hardware itself. If something is different
on yours please [open an issue](https://github.com/darrylms/lamplight-cards/issues).

## Thermostats and TRVs

| Make | Integration | Config |
|---|---|---|
| Hive | Built in | [Hive with TRVs](#hive-with-trvs) |
| Google Nest | Built in | [ecobee or Nest](#ecobee-or-nest) |
| ecobee | Built in | [ecobee or Nest](#ecobee-or-nest) |
| Honeywell Home, such as the T9 and T10 | Built in, as Honeywell Lyric | [ecobee or Nest](#ecobee-or-nest) |
| Tado, up to V3+ | Built in | [Tado](#tado) |
| Tado X | Built in, as Matter | [Zigbee or Matter TRVs](#zigbee-or-matter-trvs) |
| Drayton Wiser | [Community](https://github.com/asantaga/wiserHomeAssistantPlatform) | [Drayton Wiser](#drayton-wiser) |
| Honeywell evohome | Built in | [evohome](#evohome) |
| Netatmo, Bosch Smart Home, Genius Hub, Homematic IP or Plugwise Adam | Built in | [Drayton Wiser](#drayton-wiser), which works the same way |
| Zigbee TRVs from any make | Built in, as ZHA or MQTT | [Zigbee or Matter TRVs](#zigbee-or-matter-trvs) |

## Boilers

The cards show the thermostat and not the boiler. With an Ideal, a Baxi or any other boiler that has a separate smart thermostat,
look for the thermostat in the table above.

Some boilers have their own smart controls:

| Make | Integration | Config |
|---|---|---|
| Vaillant, with the myVAILLANT app | [Community](https://github.com/signalkraft/mypyllant-component) | [Vaillant, Viessmann or Worcester Bosch](#vaillant-viessmann-or-worcester-bosch) |
| Viessmann, with the ViCare app | Built in | [Vaillant, Viessmann or Worcester Bosch](#vaillant-viessmann-or-worcester-bosch) |
| Worcester Bosch, Buderus or Nefit | [EMS-ESP](https://github.com/emsesp/EMS-ESP32), a small device that you connect to the boiler. It uses MQTT | [Vaillant, Viessmann or Worcester Bosch](#vaillant-viessmann-or-worcester-bosch) |
| A boiler and a thermostat that both use OpenTherm | Built in, with an OpenTherm Gateway between the two | [ecobee or Nest](#ecobee-or-nest) |

## Heat pumps

| Make | Integration | Config |
|---|---|---|
| Vaillant aroTHERM | [Community](https://github.com/signalkraft/mypyllant-component) | [Vaillant, Viessmann or Worcester Bosch](#vaillant-viessmann-or-worcester-bosch) |
| Viessmann Vitocal | Built in, as ViCare | [Vaillant, Viessmann or Worcester Bosch](#vaillant-viessmann-or-worcester-bosch) |
| Mitsubishi Electric Ecodan | Built in, as MELCloud | [A heat pump with two zones](#a-heat-pump-with-two-zones) |
| A heat pump on an ecobee or a Nest | Built in | [ecobee or Nest](#ecobee-or-nest) |

## Underfloor heating

Underfloor heating usually has a thermostat in every room. It makes no difference to the cards whether the floor is warmed by
water or by electricity.

| Make | Integration | Config |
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

| Make | Integration | Config |
|---|---|---|
| Daikin, Gree or LG ThinQ | Built in | [Daikin or Mitsubishi multi-split](#daikin-or-mitsubishi-multi-split) |
| Mitsubishi Electric | Built in, as MELCloud | [Daikin or Mitsubishi multi-split](#daikin-or-mitsubishi-multi-split) |
| Fujitsu | Built in, as FGLair | [Daikin or Mitsubishi multi-split](#daikin-or-mitsubishi-multi-split) |
| Samsung | Built in, as SmartThings | [Daikin or Mitsubishi multi-split](#daikin-or-mitsubishi-multi-split) |
| A unit with an infrared remote, with a Sensibo | Built in | [Daikin or Mitsubishi multi-split](#daikin-or-mitsubishi-multi-split) |
| AirTouch 4, AirTouch 5 or Advantage Air | Built in | [AirTouch or Advantage Air](#airtouch-or-advantage-air) |

## The configs

The entity names are made up. Replace them with yours.

Some integrations don't report when a room is heating. evohome and Roth Touchline are two of them. The temperatures and targets are
still right and the − and + work, but there's no flame and the house panel says "Resting".

### ecobee or Nest

One thermostat controls the furnace, the air conditioning or a heat pump. In Home Assistant it's one `climate` entity.

The house:

```yaml
system: thermostat
thermostat: climate.hallway
```

Both can keep the house between two temperatures. The dial then has two knobs and the panel says something like "set to
20–25°". Give the popup the title "Heating and cooling" if your thermostat does both.

A room only needs its Area:

```yaml
area: lounge
```

An ecobee room sensor can be the Area's temperature sensor.

Quick starts: [a house thermostat](quick-starts.md#a-house-thermostat) and [a heat pump](quick-starts.md#a-heat-pump).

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

With the thermostat in `zone` the popup can explain why a TRV is open but the room isn't heating: "House is set to 19°, so it
isn't heating".

If you have Hive Multizone then each zone has its own thermostat. Use the config for
[heating zones](quick-starts.md#heating-zones).

Quick start: [a thermostat with zones](quick-starts.md#a-thermostat-with-zones).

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

Quick start: [heating zones](quick-starts.md#heating-zones).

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

Tado's Home and Away apply to the whole home but you set them on a room. That's why `modes` has one of the rooms. It
doesn't matter which one.

A room:

```yaml
area: bedroom
climate: climate.bedroom
```

A Tado air conditioning controller goes in `air` instead of `climate`.

Quick start: [heating room by room](quick-starts.md#heating-room-by-room).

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

Wiser has no `water_heater` entity for the hot water, so it can't go in `hot_water`.

Netatmo, Bosch Smart Home, Genius Hub, Homematic IP and Plugwise Adam also have one entity for each room or heating zone and use the
same config.

Quick start: [heating room by room](quick-starts.md#heating-room-by-room).

### evohome

The evohome controller has up to 12 zones and a zone is usually a room. Each zone is a `climate` entity. The
controller is one too but it has no target of its own, so leave it out of `rooms`.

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

The controller can go in `modes` for buttons like Away and Eco. There's no button to go back to the normal schedule. Use the
controller's reset button in Home Assistant for that.

Quick start: [heating room by room](quick-starts.md#heating-room-by-room).

### Zigbee or Matter TRVs

TRVs that you paired yourself, with ZHA, Zigbee2MQTT or Matter. Each TRV is a `climate` entity. Tado X belongs here too,
because it reaches Home Assistant through Matter.

The house:

```yaml
system: rooms
rooms:
  - { entity: climate.kitchen_trv, name: Kitchen }
  - { entity: climate.bedroom_trv_window, name: Bedroom window }
  - { entity: climate.bedroom_trv_door, name: Bedroom door }
```

An entry in `rooms` takes one entity. A room with two TRVs therefore has two entries here. The room's own cards combine
them:

```yaml
area: bedroom
climate:
  - { entity: climate.bedroom_trv_window, name: By the window }
  - { entity: climate.bedroom_trv_door, name: By the door }
```

If a thermostat runs the boiler for these TRVs then use the [Hive example](#hive-with-trvs). It works the same way for any
make.

Quick start: [heating room by room](quick-starts.md#heating-room-by-room).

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

Quick starts: [a house thermostat](quick-starts.md#a-house-thermostat) and [heating zones](quick-starts.md#heating-zones).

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

Some thermostats can measure the floor instead of the air. The floor is usually warmer than the room. Set a temperature sensor for the
Area and the cards show the room instead.

If only the bathroom has underfloor heating and a thermostat runs the rest of the house, use the
[Hive example](#hive-with-trvs) with the floor's thermostat in place of a TRV.

Quick start: [heating room by room](quick-starts.md#heating-room-by-room).

### Daikin or Mitsubishi multi-split

One outdoor unit with an indoor unit in each room. Every indoor unit is a `climate` entity.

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

Leave out `outdoor` if every room has an outdoor unit of its own. An older unit with an infrared remote works the same way
once something like a Sensibo makes it a `climate` entity.

Quick starts: [one air conditioner](quick-starts.md#one-air-conditioner), [a room with both](quick-starts.md#a-room-with-both)
and [the whole house](quick-starts.md#the-whole-house).

### AirTouch or Advantage Air

A ducted system with a controller on the wall. AirTouch creates a `climate` entity for the unit and one for each zone.
Advantage Air does the same, but only for the zones that have temperature control.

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

Quick start: [ducted air conditioning](quick-starts.md#ducted-air-conditioning).
