# Device rows

[← Climate systems](README.md) · [← Back to the README](../../README.md)

Every thermostat, TRV, heating zone, air conditioner and fan has the same kind of row. The rows are in the room popup, the house
popup and, if you [put the controls there](controls.md), on the dashboard.

<p align="center">
  <img src="../images/setup-both-room.png" alt="The lounge with its radiator heating to 20 degrees and its air conditioner off, and a popup with a row for each of them" width="720">
</p>

On the left are the device's name and what it's doing: a flame and "Heating", a snowflake and "Cooling" or just "Resting". The house
cards also show the temperature of each room there, like "Heating · 20.6°". A house popup that [lists each room with its
devices](../cards/house-climate.md#the-list-of-rooms) shows the symbol without the word or the temperature. On the right is the target between a − and a + button.
It has a soft ember light under it while the device heats. The light is blue while it cools.

## Changing the target

Each tap on − or + moves the target one step. Hold the button to move it faster. The card waits a second after the last tap
and then sends the new target, so three quick taps are one change for the device.

- If a room has several TRVs then the buttons set them all. While their targets differ, the row shows the average and the range is
  under the name, like "set to 18–20°".
- If a room shares a heating zone then the buttons set the target of the whole zone. The row has the zone's name and says "whole
  zone" because the other rooms change too.
- If a room has both TRVs and a zone then the buttons set the TRVs.
- A room in two zones with no TRVs has a row for each zone.

### Two targets

Some heat pumps and air conditioners regulate the temperature within a specified range. They heat when the room is below the
range and cool when it's above it. The row then shows both ends of the range, "Heat" and "Cool", between the − and the +.

<p align="center">
  <img src="../images/climate-range-room.png" alt="A garden room that heats: 20° Heating on the row, and a popup with Heat 20 and Cool 24 between the minus and plus buttons of the air conditioner" width="720">
</p>

Tap a number to select it and the buttons change that one. The selected number has a soft white light under it. While it's
changing it glows ember (Heat) or blue (Cool) until the device confirms the new number. The two always stay at least 1.5° (3°F)
apart.

No extra key is needed. The second number appears when the device reports two targets.

## The settings of a device

A small gear next to the name shows that there are more settings. Tap the name to open them and tap it again to close them. Only
one device is open at a time. Any setting that differs from the usual one is shown under the name, like "Heating · eco · swing
sideways".

A tap shows on the screen immediately. If the device hasn't confirmed it after 5 seconds then the control goes back to what the
device last reported. This means that the device didn't get the command or refused it.

### The modes of the heating

A TRV or a thermostat usually has more than one mode: "Schedule", "On" and "Off", or "Heat", "Cool" and "Off" for a device that can
also cool. Only the modes that the device supports are shown and the current one is highlighted.

In a room with several TRVs, only the modes that all of them support are shown and a tap changes every TRV. If they're in
different modes then none of the modes is highlighted.

A shared heating zone has no modes in a room because they would affect the other rooms too. They're on the house cards.

### The list of TRVs

In a room with more than one TRV the row is called "Radiators". Tap the name to see the list of them below the modes. If the
TRVs have no modes to choose from then there's only an arrow next to the name and the list opens on its own.

<p align="center">
  <img src="../images/setup-valves-room.png" alt="A bedroom with two TRVs: 20° Heating on the row, and a popup with one target for both. The settings are open, with On and Off and the list of the two TRVs" width="720">
</p>

Each TRV shows its own reading and has a small flame while it's heating. It also shows anything that's unusual:

| Words | What they mean |
|---|---|
| "set to 18°" | Its target is different from the others |
| "off" | This TRV is turned off |
| "open · Upstairs resting" | The TRV asks for heat but its zone doesn't provide any |
| "not answering" | It has lost its connection |
| "battery low" | Its battery is at 20% or less. While the list is closed this is shown under "Radiators" |

The list can help to find a fault. If one radiator says 23° and the other says 19.8° then the second one may not be working.

The list is read only. The buttons and the modes above it change every TRV in the room.

### Air conditioners

The settings are the mode, fan speed, swing and preset. Only the ones that the unit supports are shown.

<p align="center">
  <img src="../images/ac-popup-states.png" alt="The popup of a bedroom air conditioner twice: heating to 20 degrees with eco and swing sideways under its name, and switched off with a power button in place of the target" width="720">
</p>

"Off" is the last of the modes. When the unit is off only the modes are shown and selecting one starts the unit in that mode.

The fan speeds are buttons if they fit on one line. If they don't fit then − and + change the speed. In Fan only the unit's row
shows the fan speed in place of the target because there is no target.

A zone of a ducted system has a switch for its vent in place of these settings. [Ducted zones](how-it-fits-together.md#ducted-zones)
explains it.

### Fans

The − and + change the speed. The minus button turns the fan off when it's at its lowest speed. The settings have "On" and "Off" and
the swing, the direction and the presets that the fan supports.

<p align="center">
  <img src="../images/fan-popup.png" alt="Three climate popups. A loft with only a fan: a picture of the fan, the speed Medium between minus and plus, and settings with On, Off and the direction. A study with an air conditioner in Fan only and a fan at 40%. A lounge with a row each for a radiator, an air conditioner and a fan" width="760">
</p>

Home Assistant doesn't provide names for a fan's speeds. Three speeds are called Low, Medium and High, and up to six are
numbers. More than six are shown as a percentage which changes by 10% with each tap.

Some infrared bridges add a fan as a `climate` entity. If its only modes are Off and Fan only then the cards show it as a
fan, whichever key it's in. If it also reports modes that the fan doesn't have, like Cool, then use the `fan` key.

## Devices that are off

A device that's off has a power button in place of the − and +. For heating it starts the device's schedule if there is one. If
not then it turns the heating on.

A fan that can only be turned on or off always has the power button. It's lit while the fan is on.

## Reasons for no heat

The row of a radiator can say why no heat is arriving.

### The zone doesn't call for heat

The TRVs can ask for heat while their zone or the house thermostat is resting. Here the bedroom's target was raised to 21° but
Upstairs is set to 19° and is already warm enough.

<p align="center">
  <img src="../images/climate-zone-rests.png" alt="A bedroom at 17.4 degrees with its TRVs set to 21: the row says Set to 21° with no flame, and the popup says in red under Radiators that Upstairs is set to 19°, so it isn't heating. Both TRVs read open, Upstairs resting" width="720">
</p>

After 2 minutes the words under "Radiators" say why: "Upstairs is set to 19°, so it isn't heating". To warm the bedroom raise the
target of Upstairs.

### The thermostat reads a different temperature

The row may say "thermostat 20.5°" when a room is cold and its heating rests.
[Differences between sensor readings](how-it-fits-together.md#differences-between-sensor-readings) explains when this appears and what to do.

## Notes below the rows

A note appears when two things don't work well together. It says what to change and disappears once the problem is resolved.

| Note | When it appears | Where |
|---|---|---|
| "Window open while heating" | A window has been open for 2 minutes while the room heats | A room's popup and the controls on its panel. They need the `windows` key |
| "Working against each other" | One device has heated a room for 10 minutes while another cooled it. [More about this](how-it-fits-together.md#heating-and-cooling-at-the-same-time) | The room and the house |
| "Heating and cooling clash" | One air conditioner is set to heat and another to cool but they [share an outdoor unit](how-it-fits-together.md#units-that-share-an-outdoor-unit) | The house. It needs the `outdoor` key |

This study has two TRVs. One is heating and the one by the door has a low battery. The window has been open for six minutes:

<p align="center">
  <img src="../images/climate-heating-popup.png" alt="A study's climate popup with the Radiators row heating to 20.5 degrees and its settings open: On and Off and a list of two TRVs, where By the door shows battery low. The chart below shows the room temperature and the set temperature with marks for the times it was heating, and there is a Window open while heating note" width="375">
</p>

The `open_window_minutes` key changes the 2 minutes. A card can only show a note while the dashboard is open.
[Open window note](controls.md#open-window-note) explains how to get a message on your phone.
