# Where the controls go

[← Climate systems](README.md) · [← Back to the README](../../README.md)

The temperature, the modes and the fan speed can be changed in a popup, on the dashboard itself or in both. Each room can be
different and so can the house.

<p align="center">
  <img src="../images/controls-choices.png" alt="Three versions of a lounge panel: the climate row with 20 degrees Heating, the climate row with a radiator and an air conditioner to control below it, and the controls without the climate row" width="900">
</p>

Your devices are specified with the same keys wherever the controls are. Start with the config for your home from the
[quick start](quick-start.md), which has the controls in popups. Then use this page to put them on the dashboard:

| You want | What to change |
|---|---|
| [A room's controls below its climate row](#a-rooms-controls-below-its-climate-row) | Add a `lamplight-climate-controls` card to the room's panel |
| [Only the controls of a room](#only-the-controls-of-a-room) | Put a `lamplight-climate-controls` card in a panel |
| [A dial for the house](#a-dial-for-the-house) | Add `control: dial` to the house panel |
| [A stepper for every room or zone](#a-stepper-for-every-room-or-zone) | Add `control: stepper` to the house panel |
| [A mix](#a-mix) | Any of the above, one room at a time |

[How a device's row works](device-rows.md) explains the targets, the modes and the warnings. They are the same in a popup
and on the dashboard.

## A room's controls below its climate row

The climate row shows how the room feels and the controls are right below it. Tapping the climate row still opens the popup with
the chart of the last 24 hours.

<p align="center">
  <img src="../images/controls-lounge.png" alt="A lounge panel at 18.8 degrees, with a radiator heating to 20 degrees and an air conditioner that is off" width="360">
</p>

```yaml
type: custom:lamplight-panel
accent: marigold
light_style: accent
light_from: top-edge
heading:
  icon: mdi:thermometer
  label: Lounge
cards:
  - type: custom:lamplight-climate
    area: lounge
    climate: climate.lounge_radiator
    air: climate.lounge_air_conditioner
    accent: marigold
    show_heating: false
    tap_action:
      action: navigate
      navigation_path: '#lounge-climate'
  - type: custom:lamplight-climate-controls
    area: lounge
    climate: climate.lounge_radiator
    air: climate.lounge_air_conditioner
```

The popup doesn't change. Its config is in the [quick start](quick-start.md#a-room).

Each device has a row with a stepper: its target between a − and a + button. Tapping the device's name opens its other settings
in the same row.

With `show_heating: false` the climate row no longer has its own line about the heating, like "20° Heating". The controls below
it already show this.

## Only the controls of a room

This is a smaller panel for a room where the temperature and the chart aren't needed. It has no popup.

<p align="center">
  <img src="../images/controls-bedroom.png" alt="A bedroom panel with one row, a radiator heating to 19 degrees" width="360">
</p>

```yaml
type: custom:lamplight-panel
accent: rose
light_style: accent
light_from: top-edge
heading:
  icon: mdi:thermometer
  label: Bedroom
cards:
  - type: custom:lamplight-climate-controls
    area: bedroom
    climate: climate.bedroom_radiator
```

The card needs at least one of the `climate`, `zone`, `air` and `fan` keys and has a row for each device. The
[card's page](../cards/climate-controls.md) lists all the options.

To show the temperature as well use the config in the section above and leave out the `tap_action`. Tapping the climate row
then opens Home Assistant's own details for the temperature sensor.

## A dial for the house

If one thermostat sets the target for the whole house then add `control: dial` to the house panel:

<p align="center">
  <img src="../images/controls-dial.png" alt="A Heating panel with a dial set to 20.5 degrees, the house at 19.4, and a − button, a + button and a gear button below it" width="360">
</p>

```yaml
type: custom:lamplight-house-climate
system: thermostat
thermostat: climate.house
hot_water: water_heater.hot_water
light_from: top-edge
control: dial
tap_action:
  action: navigate
  navigation_path: '#heating'
```

The button with the gear opens the mode and the hot water. If the panel has the `zones` or the `air` key then each zone and air
conditioner has a row below the dial.

Tapping the panel's heading opens the popup. With the controls on the panel the house popup is optional. If you don't want it
then leave out the `tap_action` and the heading opens Home Assistant's own details for the thermostat.

## A stepper for every room or zone

With `control: stepper` the house panel has a row with a stepper for every device. It works for every kind of home. This one
has heating in each room:

<p align="center">
  <img src="../images/controls-stepper.png" alt="A Heating panel with an average of 19.8 degrees, All rooms on Schedule, and a row with − and + for the kitchen, the dining room and the office" width="360">
</p>

```yaml
type: custom:lamplight-house-climate
system: rooms
rooms:
  - { entity: climate.kitchen, name: Kitchen }
  - { entity: climate.dining_room, name: Dining room }
  - { entity: climate.office, name: Office }
modes: input_select.house_mode
light_from: top-edge
control: stepper
```

What the rows are depends on your home:

- With `system: rooms` or `system: zones` there's a row for each room or zone. If the house has modes or hot water then they
  open from "All rooms" or "All zones" above the rows.
- With `system: thermostat` the thermostat is the first row and any zones are below it. Tapping the thermostat's name opens the
  mode and the hot water.
- With the `air` key the air conditioners have rows of their own under an "Air conditioning" heading.

The rows replace the small chips at the bottom of the panel. The heading and the temperature open the `tap_action`, as in the
section above.

## A mix

The house and the rooms don't have to match. A common choice is to have the house on the dashboard and the rooms in popups. The
house panel then has a `control` key and the room cards stay as they are in the quick start.

A single room can also be different. If the nursery is the only room that's changed often then add the controls card to the
nursery's panel and leave the other rooms alone.

The popup and the dashboard always show the same target because both read it from the device.

## A quieter panel

With `light_style: quiet` a panel has a soft slate light in place of its usual color. This suits a dial or a panel that only has
controls. It works on a `lamplight-panel` and on a house panel that has the `control` key:

<p align="center">
  <img src="../images/controls-quiet.png" alt="The same heating panel with a dial twice: with a red light at the top, and with the quiet slate light" width="720">
</p>

```yaml
light_style: quiet
```

A house panel normally glows red while it heats and blue while it cools. A quiet one keeps the same light all the time. The dial,
the rows and the house icon still show what the heating is doing.

## What to know before you choose

- The chart of the last 24 hours is only in the room's popup. So are the outside temperature and the "Worth a look" notes about
  an unusually cold, warm or humid room.
- A dial on the dashboard is only for the house and needs `system: thermostat`. A room can have a dial in its popup with
  `control: dial` on the [`lamplight-climate-detail`](../cards/climate.md#a-dial-instead-of-the-buttons) card.
- A controls card is for one room. If its `climate` key has several TRVs then they're set together. For several rooms in one
  panel use [the house panel](#a-stepper-for-every-room-or-zone).
- The target of a shared zone is the same everywhere. Changing Upstairs in one room changes it for every room in that zone.
- The warning about an open window is only for rooms. It appears in the room's popup and below the controls on its panel. The house panel
  doesn't have it.

## A message when a window is open

The room's popup and the controls card can show a "Window open while heating" note. Add the room's window sensor to the card:

```yaml
windows: binary_sensor.lounge_window
```

The note appears after 2 minutes but a card only works while the dashboard is open. Home Assistant can send a message to your
phone the rest of the time.

This automation sends one when a window has been open for 10 minutes while the room heats.
[Make the automation](schedules.md#2-make-the-automation) explains where to paste it:

```yaml
alias: Lounge window open while heating
triggers:
  - trigger: template
    value_template: >-
      {{ is_state('binary_sensor.lounge_window', 'on')
         and is_state_attr('climate.lounge_radiator', 'hvac_action', 'heating') }}
    for: "00:10:00"
actions:
  - action: notify.mobile_app_your_phone
    data:
      title: Window open
      message: The lounge window has been open for 10 minutes while the radiator is on.
```

Change the window, the radiator and the name of your phone. The phone needs the Home Assistant app. Its action starts with
`notify.mobile_app_` and is listed in **Developer tools > Actions**.

The automation needs a device that reports whether it's heating. To check this, find the device in
**Developer tools > States** and look for `hvac_action` in its attributes.
