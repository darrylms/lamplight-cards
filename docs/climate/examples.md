# Example configs by hardware

[← Heating and air conditioning](README.md) · [← Back to the README](../../README.md)

These examples are for hardware you can buy. Each one gives the lines for the house cards and for a room. They go in the same
places as in the [quick starts](quick-starts.md), which also have the full config for all four cards.

- [ecobee or Nest](#ecobee-or-nest)
- [Hive with TRVs](#hive-with-trvs)
- [A heat pump with two zones](#a-heat-pump-with-two-zones)
- [Tado](#tado)
- [evohome](#evohome)
- [Zigbee TRVs](#zigbee-trvs)
- [Daikin or Mitsubishi multi-split](#daikin-or-mitsubishi-multi-split)
- [AirTouch or Advantage Air](#airtouch-or-advantage-air)

The entity names are made up. Replace them with yours. The examples follow what each Home Assistant integration says it
does and haven't been tried on the hardware itself. If something is different on yours please
[open an issue](https://github.com/darrylms/lamplight-cards/issues).

## ecobee or Nest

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

## Hive with TRVs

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

## A heat pump with two zones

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

## Tado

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

## evohome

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

The integration doesn't report when a zone is heating. The temperatures and targets are right and the − and + work, but there's
no flame and the panel says "Resting".

The controller can go in `modes` for buttons like Away and Eco. There's no button to go back to the normal schedule. Use the
controller's reset button in Home Assistant for that.

Quick start: [heating room by room](quick-starts.md#heating-room-by-room).

## Zigbee TRVs

TRVs that you paired yourself, with ZHA or Zigbee2MQTT. Each TRV is a `climate` entity.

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

## Daikin or Mitsubishi multi-split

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

## AirTouch or Advantage Air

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
