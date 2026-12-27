# Climate systems

[← Back to the README](../../README.md)

Lamplight can show and control most of what heats or cools a home: a house thermostat, a heat pump, heating zones, TRVs
(thermostatic radiator valves), split air conditioners and ducted systems. They can be combined, for example a boiler for the house and an
air conditioner in the bedroom.

Start by finding your home in this table. The hardware in the third column is only an example. The cards aren't made for
particular brands. They work with any device that has a `climate` entity in Home Assistant.

| Your home | What it's made of | For example | Start here |
|---|---|---|---|
| One thermostat for the whole house | A thermostat on the wall that runs a boiler or a furnace | Nest, ecobee, Hive, Vaillant, Viessmann | [A house thermostat](quick-start.md#a-house-thermostat) |
| A heat pump that heats and cools | One heat pump with one thermostat for the house | A heat pump on an ecobee or a Nest | [A heat pump](quick-start.md#a-heat-pump) |
| A house thermostat with zones or TRVs below it | A thermostat that runs the boiler, plus zones or TRVs with their own target | Hive with Hive TRVs, any thermostat with Zigbee TRVs | [A thermostat with zones](quick-start.md#a-thermostat-with-zones) |
| Heating zones, like Upstairs and Downstairs | A thermostat for each floor, or separate circuits for the radiators and the underfloor heating | Hive Multizone, an air-to-water heat pump with two zones | [Heating zones](quick-start.md#heating-zones) |
| TRVs or a thermostat in each room | Smart TRVs on the radiators, or underfloor heating with a control in every room | Tado, Drayton Wiser, evohome, Zigbee TRVs, Heatmiser Neo, Warmup | [Heating room by room](quick-start.md#heating-room-by-room) |
| An air conditioner in a room | A split unit on the wall, or an older unit with an infrared controller | Daikin, Mitsubishi Electric, Sensibo | [One air conditioner](quick-start.md#one-air-conditioner) |
| A radiator and an air conditioner in the same room | A TRV or a heating zone, plus a split unit | A Tado TRV and a Daikin split unit | [A room with both](quick-start.md#a-room-with-both) |
| Heating plus several air conditioners | Any of the heating above, plus a split unit in some of the rooms. The units may share one outdoor unit (a multi-split) | A Hive thermostat and a Mitsubishi Electric multi-split | [The whole house](quick-start.md#the-whole-house) |
| One ducted system with a vent in each room | One large unit in the roof or the basement and a controller that opens and closes the vents | AirTouch, Advantage Air | [Ducted air conditioning](quick-start.md#ducted-air-conditioning) |

## The pages

- [Quick start](quick-start.md): a short config to copy for each kind of home.
- [Example configs](examples.md): configs by manufacturer for thermostats, boilers, heat pumps, underfloor heating
  and air conditioners.
- [How it fits together](how-it-fits-together.md): what the cards read, what the words and marks mean and how
  a room, a zone and the house relate to each other.
- [Heating schedules](schedules.md): how to set a different temperature for the evening and the night, and what the cards
  show while a schedule runs.
- [The device file](device-file.md): for an air conditioner or a room's heat pump that doesn't accurately
  report its modes. Most homes don't need it.

The card pages list every option: [Room climate](../cards/climate.md) for the rooms,
[House climate](../cards/house-climate.md) for the house and [Rooms](../cards/rooms.md) for the list on your home page.

## Good to know

These cards were built and tested with simulated devices. They follow what each Home Assistant integration
says it does. A real device may behave differently. If yours shows something wrong please
[open an issue](https://github.com/darrylms/lamplight-cards/issues) and include which integration and device you use.
