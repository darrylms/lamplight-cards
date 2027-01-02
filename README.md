<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/banner-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="docs/images/banner-light.png">
    <img src="docs/images/banner-dark.png" alt="Lamplight Cards: dashboard cards for Home Assistant. A lit lamp on a sideboard, with the weather card and a lights card on the wall beside it" width="800">
  </picture>
</h1>

<p align="center">
  <a href="#what-you-need">What you need</a> ·
  <a href="#quick-start">Install</a> ·
  <a href="#the-cards">The cards</a> ·
  <a href="#climate-cards">Climate</a> ·
  <a href="#full-example-dashboard">Example dashboard</a> ·
  <a href="#learn-more">All the guides</a>
</p>

This project grew out of a desire to build one card to represent the lights, temperature and humidity in a room. 
It became the rooms card which had a distinct aesthetic. I wanted to build out more of it to 
see where it would go.

So now there are far more cards.

I built them to meet the needs of my dashboard. How I use the cards is going to reflect some of my quirks:

 - The cards are sized to fit on a phone.
 - Decoration encodes state.
 - It is colorful. You can make it less colorful if you want.
 - The cards are built around the devices I use.
 - There is an optional cover that can be placed over a light's brightness slider so that I don't accidentally 
   change it while scrolling. I know there are other ways to do this. Yes, I was having fun. I told you 
   it was quirky. It's _optional_.

The cards are shared here in case you find them useful. 
 
#### So what are they?

Most of the panels have a dark background and one accent color with light coming in from the right
edge. On the rooms card and the light panels the light moves towards whatever is switched on. It gets
slightly brighter as more lights turn on. The whole rooms card gets lighter too so a house with every
light on looks warmer than one with a single lamp.

<p align="center">
  <img src="docs/images/rooms-follow.png" alt="The rooms card twice: the bedroom lit, with the glow at the bottom, then the lounge, hallway and study lit, with the glow higher up and the whole card lighter" width="640">
</p>

On panels that show information, like climate, windows and waste, the light stays where it is. The
weather card has a painted sky instead and the lamps on the house scenes card glow on their own.

<p align="center">
  <img src="docs/images/weather-day.png" alt="The weather card on a sunny day, with its painted sky" width="400">
  <img src="docs/images/climate-hallway.png" alt="The hallway climate panel, with blue light in the top right corner" width="400">
  <img src="docs/images/guide-windows.png" alt="The bedroom windows panel with both windows closed, and pink light in the top right corner" width="400">
  <img src="docs/images/waste.png" alt="The waste panel the day before a collection, with purple light in the top right corner" width="400">
</p>

Here is how it all looks together:

<p align="center">
  <img src="docs/images/hero.png" alt="Lamplight on a phone: the weather, the bins, every room, the heating, the house scenes and the two small panels at the bottom" width="375">
</p>

> [!NOTE]
> Lamplight is still in development. There is no visual editor so everything is set up in YAML.
> Every page in these docs has an example that you can copy and paste.

## Highlights

### The light cards have a glow to them

Turning on a light causes the panel's light to move towards that row. With three lights on, the whole panel
glows. This shows which lights are lit before you read the text. 

<p align="center">
  <img src="docs/images/light-follows.png" alt="The same lights panel twice: one lamp on at the bottom, then all three on. The sliders have the optional slider lock" width="640">
</p>

Each room can have its own accent color and the glow uses it. Each room can also have its own panels.
In this picture the lounge has an air purifier, the study has its smart plugs at the top and the
bedroom shows its windows. The hallway only has its lights.

<p align="center">
  <img src="docs/images/rooms-accents-fan.png" alt="Four room pages fanned out in a row, each with its own glow: the lounge in amber with an air purifier, the study in purple with smart plugs above the lights, the bedroom in pink with its windows, and the hallway in blue with its lights" width="800">
</p>

### Unified look and feel

Most of the cards use the same dark panel so they match even though their light behaves differently.
You choose a color for each panel from a list of names (`marigold`, `lagoon`, `rose` and [so on](docs/styling.md))
so there's no need to look up RGB values.

A standard Home Assistant card can go in a Lamplight panel too. It takes on the same colors but it
might need some additional styling.

### Custom weather card with its own popup

The sky is painted and it follows both the weather and the sun. It's bright blue at midday and turns
a warm gold as the sun goes down. Rain brings grey streaks and a clear night has stars. The moon appears
after dark in its real phase for that night. If there are clouds it's behind them. On a hot day
the sun is amber and in a thunderstorm the clouds turn purple. The sky blends slowly from one light to
the next during the day.

<p align="center">
  <img src="docs/images/weather-day.png" alt="The weather card on a sunny day at noon" width="400">
  <img src="docs/images/weather-golden.png" alt="The weather card at golden hour, with clouds lit from below" width="400">
  <img src="docs/images/weather-hot.png" alt="The weather card on a hot, partly cloudy afternoon, 31 degrees, with the sun glowing amber over the clouds" width="400">
  <img src="docs/images/weather-rain.png" alt="The weather card in the rain, with the rain chart for the hours ahead" width="400">
  <img src="docs/images/weather-storm.png" alt="The weather card in a thunderstorm, with purple storm clouds and the rain chart" width="400">
  <img src="docs/images/weather-night.png" alt="The weather card on a clear night, with the moon and a few stars" width="400">
</p>

Below the sky are the next few hours and a one-line summary of the weather. If rain looks likely
there is a rain chart at the bottom. Weather warnings are shown too.

Tapping the card opens the Today popup. It covers the whole day: the high and low, sunrise and
sunset, a one-sentence summary of the day and a single timeline of the hours ahead. When rain is
forecast the timeline shows when it starts, how heavy it is and when it stops. The tap needs one
extra step to set up. It's described on the
[weather page](docs/cards/weather.md#open-the-today-popup-with-a-tap).

<p align="center">
  <img src="docs/images/today-popup.png" alt="The Today popup on a bright morning: the high and low, sunrise and sunset, and a timeline through the day" width="375">
</p>

### The same sky persists through the dashboard

Some of the other cards use the weather too.

The Today popup and the windows popups show the same moon in the same phase. The phase is calculated
from the date so it doesn't need a sensor.

The windows popup for a room shows that same sky through the window with the current weather and time
of day. On a clear day it's blue with the sun in the window and its light on the floor. Cloud or fog
makes everything soft and grey. A clear night has the moon and a paler light.

<p align="center">
  <img src="docs/images/window-weather-room.png" alt="The top of the bedroom windows popup three times: a clear day with the sun in the window, a cloudy day, and a clear night with the moon" width="640">
</p>

The smaller details use weather data as well. The climate popup shows sunrise and
sunset on its chart of the last 24 hours. It also compares the room with the outside temperature, which it reads from a
sensor like the one from your weather integration. The windows popups check the forecast for rain,
snow or cold in the next few hours.

### Popups for smart plugs, climate and window sensors

Tapping a panel opens a popup with the details. The picture at the top shows the current state.
A smart plug glows while it's drawing power and a battery is filled to its level. The climate popup
has a snowflake when the room is cold and a sun when it's warm.

The light in the windows popups matches the light outside. Sunlight comes in at the sun's actual
height and softens under cloud. At night there is moonlight. If a window is open and rain or cold is
expected then the popup says so.

<p align="center">
  <img src="docs/images/popups.png" alt="Three popups in full: a smart plug with its energy record, a room's climate with the last 24 hours, and every window in the home at night" width="720">
</p>

### Climate systems

The house panel shows the temperature and what the heating or air conditioning is doing. It also shows the target if
one thermostat controls the whole house. A flame appears in the house icon while the heating is on. Each room can have
its own card. The target, the modes and the fan speed can be changed in a popup, on the dashboard itself or in both.

<p align="center">
  <img src="docs/images/controls-overview.png" alt="A Heating panel with a dial set to 20.5 degrees, and a lounge panel with a radiator and an air conditioner to control below the temperature" width="720">
</p>

#### A climate card for each room

The card shows the room's temperature and humidity and says whether it's comfortable, cool, warm, humid or dry.
The wave along the bottom is the temperature over the last 24 hours.

If the room has TRVs, heating zones or an air conditioner then the card also shows the target and whether the
room is being heated or cooled. The popup has buttons to change the target and a chart of the last 24 hours.

<p align="center">
  <img src="docs/images/setup-rooms-room.png" alt="The dining room's climate card with a flame and 20° Heating, and its popup with the room's own target" width="640">
</p>

#### Heating and cooling together

Some homes have heating for the whole house and a split air conditioner in some of the rooms. The heating and the air
conditioners can have a panel each or share one. Here is the same home both ways, with two panels on the left and one
on the right:

<p align="center">
  <img src="docs/images/separate-or-combined.png" alt="The same home shown two ways. On the left a Heating panel that is idle and an Air conditioning panel below it with 2 rooms cooling. On the right one Heating and cooling panel with a line for each system and a chip for each room" width="640">
</p>

Some thermostats and heat pumps have two targets, one for heating and one for cooling. Both are then on
[the same dial](docs/climate/quick-start.md#a-heat-pump).

#### Which systems do they work with?

The cards work with one thermostat, heat pumps, heating zones, TRVs in every room, split air conditioners and ducted
systems. [Climate cards](#climate-cards) explains what you need and where to start.

### See the important things only when needed

When something needs your attention a note in plain words appears on the card it belongs to. The note
disappears once the problem is resolved.

Weather warnings are the most prominent. The weather card shows a warning in the color of its level
along with when it starts or ends. The Today popup shows it at the top and marks the hours it covers
on the timeline.

<p align="center">
  <img src="docs/images/heads-up-cards.png" alt="The weather card with an amber wind warning, and below it the two small panels: a battery at 14% that needs replacing, and an open window with a warning mark" width="375">
</p>

<p align="center">
  <img src="docs/images/heads-up-popups.png" alt="Three popups with a note: the Today popup with an amber wind warning marked on its timeline, a bedroom window left open during the warning, and a bathroom that's cool and humid now, and has been humid most of the week" width="720">
</p>

The climate cards show a warning when something wastes energy or stops a room from heating:

- If a room is [heated and cooled at the same time](docs/climate/how-it-fits-together.md#heating-and-cooling-at-the-same-time)
  for 10 minutes then an amber triangle appears on its climate
  row. A note explains what to change. The house panel can show this warning too.
- If a [window has been open](docs/climate/device-rows.md#notes-below-the-rows) for 2 minutes while the heating
  is on then a note says "Window open
  while heating".
- If air conditioners [share one outdoor unit](docs/climate/how-it-fits-together.md#units-that-share-an-outdoor-unit) and one is set to heat while another is set to cool then the
  house panel says "Heating and cooling clash".
- If a room is cold but isn't heating then its controls can show [the reason](docs/climate/device-rows.md#reasons-for-no-heat), like "Upstairs is set to 19°, so it isn't
  heating".

<p align="center">
  <img src="docs/images/two-systems.png" alt="A lounge with its radiator heating to 20 degrees and its air conditioner cooling to 18, with an amber triangle on the row and a Working against each other note in the popup" width="640">
</p>



There are some smaller notes too:

- If a window is open and rain, snow, cold or a weather warning is expected then the windows popup says so.
  The small windows panel shows a mark as well. An open window appears on
  [five cards at once](docs/cards/windows.md#open-window-indicators).
- The batteries panel turns orange when a battery is low and identifies which one to replace. The
  batteries popup lists it under Replace soon.
- The climate popup adds a note when a room has been humid for most of the week or is
  much colder or warmer than the week before.

### A batteries card and popup that can find its entities

The batteries card finds every battery in your home by itself so there is no list to keep up to date.
Batteries that are hidden in Home Assistant are left out.
The popup sorts them into "replace soon", "getting low" and "fine".

<p align="center">
  <img src="docs/images/battery-strip.png" alt="The batteries panel on its own, showing its lowest battery: the Lounge dimmer at 32%" width="186"><br>
  <img src="docs/images/batteries-popup.png" alt="The batteries popup listing all 18 batteries: one getting low, nine fine and eight full" width="300">
</p>

### No other dashboard plugins needed

Lamplight works without any other plugins. If you already use
[Bubble Card](https://github.com/Clooos/Bubble-Card) then it can add a brightness slider to each light.

## The cards

There are 25 cards in 16 groups and each group has its own page. Select a picture to open it.
The panel and the popup come first because most of the others use them. The rest are sorted by where they usually go on a
dashboard, except for heating and cooling. Those are together under [Climate cards](#climate-cards).

### The basics

Most of the other cards go inside a panel or open a popup.

<table>
  <tr>
    <td align="center" valign="top" width="50%">
      <a href="docs/cards/panel.md"><img src="docs/images/tiles/panel.webp" alt="A lights panel with its lamps on" width="360"></a><br>
      <b><a href="docs/cards/panel.md">The panel</a></b><br>
      <sub>The glowing panel that holds your other cards, a card that puts two side by side and a spacer</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <a href="docs/cards/popups.md"><img src="docs/images/tiles/popups.webp" alt="Two popups side by side: a network plug and a room climate" width="360"></a><br>
      <b><a href="docs/cards/popups.md">Popups</a></b><br>
      <sub>Opens from the bottom of the screen with the details. Also the content for an air purifier's popup</sub>
    </td>
  </tr>
</table>

### On the home page

<table>
  <tr>
    <td align="center" valign="top" width="50%">
      <a href="docs/cards/weather.md"><img src="docs/images/tiles/weather.webp" alt="The weather card on a sunny day, with the Today popup behind it" width="360"></a><br>
      <b><a href="docs/cards/weather.md">Weather</a></b><br>
      <sub>The painted sky and forecast, and the Today popup</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <a href="docs/cards/rooms.md"><img src="docs/images/tiles/rooms.webp" alt="The rooms card, with three rooms lit" width="360"></a><br>
      <b><a href="docs/cards/rooms.md">Rooms</a></b><br>
      <sub>Every room on one card: lights, temperature, humidity, open windows</sub>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top" width="50%">
      <a href="docs/cards/house-scenes.md"><img src="docs/images/tiles/scenes.webp" alt="The house scenes panel, with Morning lit" width="360"></a><br>
      <b><a href="docs/cards/house-scenes.md">House scenes</a></b><br>
      <sub>Your scenes and routines as a row of lamps</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <a href="docs/cards/waste.md"><img src="docs/images/tiles/waste.webp" alt="The waste card the day before a collection" width="360"></a><br>
      <b><a href="docs/cards/waste.md">Waste</a></b><br>
      <sub>Which bin goes out next, and when</sub>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top" width="50%">
      <a href="docs/cards/batteries.md"><img src="docs/images/tiles/batteries.webp" alt="The batteries panel at 32%, with the batteries popup behind it" width="360"></a><br>
      <b><a href="docs/cards/batteries.md">Batteries</a></b><br>
      <sub>A small panel and a popup that lists every battery</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <a href="docs/cards/windows.md"><img src="docs/images/tiles/windows.webp" alt="The bedroom windows panel, with its popup behind it showing the night sky in the window" width="360"></a><br>
      <b><a href="docs/cards/windows.md">Windows</a></b><br>
      <sub>A small panel, and popups with the weather outside</sub>
    </td>
  </tr>
</table>

### On a room's page

<table>
  <tr>
    <td align="center" valign="top" width="50%">
      <a href="docs/cards/room-header.md"><img src="docs/images/tiles/header.webp" alt="A room header for the bathroom, with a glow along its bottom edge" width="360"></a><br>
      <b><a href="docs/cards/room-header.md">Room header</a></b><br>
      <sub>The top of a room's page, with a glow when a lamp is on</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <a href="docs/cards/lights.md"><img src="docs/images/tiles/lights.webp" alt="A light row, on in warm white, with its brightness slider" width="360"></a><br>
      <b><a href="docs/cards/lights.md">Lights</a></b><br>
      <sub>A light with its brightness and color, and a list of scenes</sub>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top" width="50%">
      <a href="docs/cards/rows.md"><img src="docs/images/tiles/rows.webp" alt="Rows for a modem, an air purifier and a script" width="360"></a><br>
      <b><a href="docs/cards/rows.md">Rows</a></b><br>
      <sub>A simple row for a plug, a fan, a script or a window sensor</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <a href="docs/cards/smart-plugs.md"><img src="docs/images/tiles/plugs.webp" alt="A smart plug popup for the modem, with its energy record" width="360"></a><br>
      <b><a href="docs/cards/smart-plugs.md">Smart plugs</a></b><br>
      <sub>The power now, whether that's usual, and the energy record</sub>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top" width="50%">
      <a href="docs/cards/chips.md"><img src="docs/images/tiles/chips.webp" alt="Three chips at the bottom of a panel" width="360"></a><br>
      <b><a href="docs/cards/chips.md">Chips</a></b><br>
      <sub>A row of small buttons for the things you do most</sub>
    </td>
    <td width="50%"></td>
  </tr>
</table>

### Climate cards

These cards show and control the heating and cooling of the whole home and of each room. Which ones you can use
depends on what you have in Home Assistant:

| You have | Cards you can use |
|---|---|
| A temperature sensor in a room | Room climate |
| A thermostat, TRV, heating zone or air conditioner (a `climate` entity) | House climate, Room climate and Climate controls |
| A fan (a `fan` entity) | Climate controls and the Room climate popup |

A humidity sensor is optional.

**Where to start:**

1. If a room has a temperature sensor then set it in [the Area's settings](docs/climate/how-it-fits-together.md#room-temperature-source)
   in Home Assistant.
2. [Identify your system](docs/climate/README.md#1-identify-your-system) in the table of heating and cooling systems. Each row has a link
   to a config that you can copy.
3. Decide [where the controls go](docs/climate/controls.md): in a popup, on the dashboard or in both.

If you only have temperature sensors then skip steps 2 and 3. The [Room climate](docs/cards/climate.md#putting-it-together) page has
a config to copy.

<table>
  <tr>
    <td align="center" valign="top" width="50%">
      <a href="docs/cards/house-climate.md"><img src="docs/images/tiles/heating.webp" alt="The Heating and cooling panel, with two of its popups behind it: one heating to 20.5 degrees in red, one cooling to 22 degrees in blue" width="360"></a><br>
      <b><a href="docs/cards/house-climate.md">House climate</a></b><br>
      <sub>The whole home on one panel: your thermostat, hot water and air conditioners</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <a href="docs/cards/climate.md"><img src="docs/images/tiles/climate.webp" alt="The climate panel, with the climate popup behind it" width="360"></a><br>
      <b><a href="docs/cards/climate.md">Room climate</a></b><br>
      <sub>Temperature, humidity and comfort, with a popup that explains them</sub>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top" width="50%">
      <a href="docs/cards/climate-controls.md"><img src="docs/images/tiles/climate-controls.webp" alt="A lounge panel with a radiator and an air conditioner to control below the temperature" width="360"></a><br>
      <b><a href="docs/cards/climate-controls.md">Climate controls</a></b><br>
      <sub>A room's heating, air conditioner and fan with − and + on the dashboard</sub>
    </td>
    <td width="50%"></td>
  </tr>
</table>

## What you need

You need Home Assistant 2026.9 or later. The cards are designed for a phone first and everything is
checked at 375 pixels wide. They also work in a desktop browser. Bubble Card is optional.
See [Companion cards](docs/companions.md) for more about it.

Two of the cards were built around a particular integration. The weather warnings use the format of the
UK Met Office and the waste card reads
[Waste Collection Schedule](https://github.com/mampfes/hacs_waste_collection_schedule). If you use
something else then the card's own page explains what it needs and what the alternatives are.

What the climate cards need is listed under [Climate cards](#climate-cards).

## Quick start

1. In Home Assistant, go to **Settings > Marketplace** and select **Add from link**.
   Enter `darrylms/lamplight-cards`, choose **Dashboards** if it asks for a type and select **Add**.
   Then open **Lamplight Cards**, select **Install** and reload your browser. The Marketplace copies
   the cards and their pictures and adds the dashboard resource for you.

      On Home Assistant 2026.10 and earlier use HACS in the same way. To install it by hand
   follow the steps in [Getting started](docs/getting-started.md).

2. Edit your dashboard, add a **Manual** card and paste in the text below. Remember to change
   `light.living_room` to one of your own lights.

   ```yaml
   type: custom:lamplight-panel
   accent: marigold
   heading:
     icon: mdi:lightbulb-group
     label: Lights
   entities:
     - light.living_room
   cards:
     - type: custom:lamplight-light
       light: light.living_room
       name: Living room
       icon: mdi:floor-lamp
       accent: marigold
   ```

3. Turn the light on. The panel lights up.

<p align="center">
  <img src="docs/images/quick-start.png" alt="The quick-start panel with the light off, then on" width="640">
</p>

## Full example dashboard

[Build a dashboard from scratch](docs/build-a-dashboard.md) goes through the whole dashboard in these
pictures one card at a time. It starts with a new, empty dashboard and the dark background. Next is the
home page and then a page for each room. Every step has a block to copy and most have a picture of the
result. You don't need to know YAML.

## Learn more

- [Getting started](docs/getting-started.md) covers installing, the picture folders and your first
  panel and popup.
- [Build a dashboard from scratch](docs/build-a-dashboard.md) goes through the whole example
  dashboard step by step.
- [Climate systems](docs/climate/README.md) helps you find the setup that matches your
  home and has a quick start for each one.
- [Layouts for the climate controls](docs/climate/controls.md) shows how to control the heating from the dashboard, a popup or both.
- [How it works](docs/how-it-works.md) explains panels, light, accent colors and popups.
- [Styling](docs/styling.md) has the color palette and shows you how to change the look.
- [Option types](docs/option-types.md) explains the type of value each option takes, with an example of each.
- [Settings for the whole dashboard](docs/shared-settings.md) lists the settings that can be set once for every card. They are
  all for the climate cards at the moment.
- [Weather sensors](docs/weather-sensors.md) is about what the weather cards read. It includes a full
  Met Office example.
- [Companion cards](docs/companions.md) explains how to use Bubble Card with Lamplight.

## About the pictures

The weather card has 28 sky pictures. They were all made with an AI image generator (ChatGPT) and then
cut to size. A script made another 42 from them by changing only their colors. Three more pictures are
cut from images made with an AI image generator: the air purifier in its popup, the house on the house
climate card, and the mist in a humid room in the climate popup. The fan in the climate popup and the
air that flows from the air conditioner are made in Blender. The window pictures are drawn by a
program. The room in the banner is a small scene, also made in Blender, and the two cards on its wall
are real screenshots. Everything else is drawn in code by the cards themselves.

## Licence

Lamplight is free to use under the [MIT licence](LICENSE). That includes both the code and the
pictures.
