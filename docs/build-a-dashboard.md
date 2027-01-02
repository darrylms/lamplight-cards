# Build a dashboard from scratch

This page builds the whole Lamplight dashboard from the pictures one card at a time. It starts with an
empty dashboard and a dark background. Next is the home page and then a page for each room.

You don't need to know YAML. Every step has a block to copy and says what to change.

[← Back to the README](../README.md)

<p align="center">
  <img src="images/hero.png" alt="The finished home page: the weather, the bins, every room, the heating, the house scenes and the two small panels at the bottom" width="300">
  <img src="images/room-bedroom.png" alt="The finished bedroom page, with its lights on" width="300">
</p>

## Before you start

- **Install Lamplight first.** [Getting started](getting-started.md) explains how.
- **Find your entity names.** The names on this page are only examples, such as `light.bedroom`
  or `sensor.paper_cardboard`. Change each one to your own. To find yours go to
  **Settings > Devices & services > Entities** and search.
- **Choose the sensors of each Area.** Home Assistant allows an Area to have its own temperature and
  humidity sensors. [Which temperature a room
  shows](climate/how-it-fits-together.md#room-temperature-source) has the steps. The cards with
  `area: bedroom` then use the sensors of that Area.
- **Skip what you don't have.** Leave out the bins if you have no bin sensors and the windows if you
  have no window sensors. Every card works on its own.
- **Use dark mode.** Lamplight is made for a dark screen. If your Home Assistant looks light, open
  your profile (your name at the bottom of the sidebar) and switch the theme to dark.

The dashboard in the pictures uses two extra cards. Both are optional:

- [layout-card](https://github.com/thomasloven/lovelace-layout-card) keeps everything in one
  column, even on a wider display (i.e. not a phone).
- [Bubble Card](https://github.com/Clooos/Bubble-Card) adds the brightness sliders under each light.

Both are available from the Marketplace (HACS on older versions). The details are in [Companion
cards](companions.md).

## Part 1: A new, empty dashboard

### Step 1: Create the dashboard

1. Go to **Settings > Dashboards**.
2. Select **Add dashboard** in the bottom-right corner.
3. Choose **New dashboard from scratch**.
4. Give it the title `Lamplight` and the icon `mdi:lamp`. Leave **Show in sidebar** on.
5. Select **Create**.

Your new dashboard is now in the sidebar. Open it and look at the address bar. Home Assistant has
made an address from the title, for example `/dashboard-lamplight/`. Make a note of it because it's
needed later for the room buttons.

### Step 2: Add the background and the home page

This step replaces everything in the new, empty dashboard.

1. Select the pencil icon in the top-right corner to start editing.
2. Select the three dots in the top-right corner and then **Raw configuration editor**.
3. Delete everything in the editor and paste this in:

```yaml
title: Lamplight
background: >-
  radial-gradient(circle at 12% 12%, rgba(40, 95, 105, 0.22) 0%, transparent 42%),
  radial-gradient(circle at 88% 78%, rgba(55, 65, 120, 0.18) 0%, transparent 48%),
  radial-gradient(circle at 50% 0%, #16161d 0%, #09090b 62%)
views:
  - title: Home
    path: home
    icon: mdi:home-outline
    type: custom:grid-layout
    layout:
      grid-template-columns: min(400px, 100%)
      place-content: start center
      grid-gap: 0px
    cards: []
```

4. Select **Save** and close the editor.

The `background` in this example is almost black with a faint teal glow in the top-left corner and
a faint blue one lower down. The `layout` lines make a single column in the middle of the screen.
It's 400 pixels wide, which is about the width of a phone.

> [!TIP]
> If you aren't using layout-card then leave out the `type` and `layout` lines. There is still one
> column on a phone. On a wider display (i.e. not a phone) the cards spread out into several columns.

The page is empty for now. The next steps add one card at a time.

## Part 2: The home page

Every card on this page is added in the same way:

1. Select the pencil icon to start editing.
2. Select **Add card**, search for **Manual** and choose it.
3. Paste in the block, change the entity names to yours and select **Save**.

New cards go to the bottom of the page so add them in the order below. A card in the wrong place can
be dragged.

Some of the steps add a popup as well. A popup card stays hidden until something opens it so it
can go anywhere on the page.

### Step 3: The weather

The weather card goes at the top. It needs a weather entity with an hourly forecast. The other sensors
are optional. [Weather sensors](weather-sensors.md) explains where they come from.

```yaml
type: custom:lamplight-weather
entity: weather.home
feels_like_sensor: sensor.home_feels_like_temperature
uv_sensor: sensor.home_uv_index
gust_sensor: sensor.home_wind_gust
hide_ha_title: true
tap_action:
  action: navigate
  navigation_path: '#today'
```

The `hide_ha_title` key hides Home Assistant's own title at the top of the screen. The `tap_action` key
opens the Today popup. Add that popup next as a second Manual card:

```yaml
type: custom:lamplight-popup
hash: '#today'
heading: Home
title: The day ahead
icon: lamp-arc:sun.sun
accent: cornflower.soft
cards:
  - type: custom:lamplight-day
    entity: weather.home
```

<p align="center">
  <img src="images/weather-day.png" alt="The weather card on a sunny day" width="300">
  <img src="images/today-popup.png" alt="The Today popup that opens when you tap it" width="300">
</p>

The popup's title can also change with the time of day. To do that replace the `title` line with this:

```yaml
title: >-
  {{ 'The day ahead' if now().hour < 13
     else ('Tomorrow' if now().hour >= 19 or is_state('sun.sun', 'below_horizon')
     else 'Later today') }}
```

The title is "The day ahead" in the morning and "Later today" in the afternoon. From 7 in the
evening, or once the sun has set, it's "Tomorrow" because the popup then shows the next day. Home
Assistant updates the title during the day.

If you have weather warning sensors then add the four `warning_` keys from [Weather
sensors](weather-sensors.md) to both cards.

### Step 4: The bins

This card needs [Waste Collection
Schedule](https://github.com/mampfes/hacs_waste_collection_schedule) with one sensor for each bin.
The [Waste](cards/waste.md) page explains how to set those up.

```yaml
type: custom:lamplight-waste
light_from: top-edge
heading:
  icon: mdi:delete-outline
  label: Waste Collection
bins:
  - entity: sensor.food_waste
    label: Food
    icon: mdi:food-apple-outline
    color: grape
  - entity: sensor.general_waste
    label: Normal
    icon: mdi:trash-can-outline
    color: mustard
  - entity: sensor.paper_cardboard
    label: Paper
    icon: mdi:newspaper-variant-multiple-outline
    color: bluebell
  - entity: sensor.mixed_recycling
    label: Glass & Plastics
    icon: mdi:recycle
    color: mint
```

Each bin has its own name, icon and color. The color names are from the
[palette](styling.md#colors-by-name).

<p align="center">
  <img src="images/waste-week.png" alt="The waste card: Food, Normal and Paper go out on Thursday" width="300">
</p>

### Step 5: The rooms

This card has one row for each room with its lights, temperature and humidity. Tapping a row opens
the room's own page. Those pages are made in Part 3 so the taps don't work yet.

```yaml
type: custom:lamplight-rooms
accent: 255,146,28
heading:
  icon: mdi:home-thermometer-outline
  label: Rooms
rooms:
  - name: Lounge & Kitchen
    icon: mdi:sofa
    accent: marigold
    light: light.lounge
    area: lounge
    tap_action:
      action: navigate
      navigation_path: /dashboard-lamplight/lounge
  - name: Bedroom
    icon: mdi:bed
    accent: rose
    light: light.bedroom
    area: bedroom
    tap_action:
      action: navigate
      navigation_path: /dashboard-lamplight/bedroom
```

Add one block for each of your rooms, starting at `- name:`. Change `/dashboard-lamplight/` to the
address from step 1. Give each room its own `accent`, which is the room's color. The room's page uses
the same color.

<p align="center">
  <img src="images/rooms.png" alt="The rooms card, with three rooms lit and two dark" width="300">
</p>

### Step 6: The heating

Skip this step if Home Assistant doesn't control your heating or air conditioning. This panel shows the
temperature of the house, what the heating is doing and the target. The example is for a home with one
thermostat. The [quick start](climate/quick-start.md) has the config for other kinds of home.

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

Tapping the panel opens the popup with the dial. Add it as another Manual card:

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

<p align="center">
  <img src="images/setup-thermostat.png" alt="A Heating panel at 19.4 degrees set to 20.5, and its popup with a dial and a gear button for the settings" width="640">
</p>

The dial can also be on the home page itself. Add `control: dial` to the panel for this. The popup is then optional.
[Layouts for the climate controls](climate/controls.md#house-dial) has more about this.

<p align="center">
  <img src="images/controls-dial.png" alt="A Heating panel with a dial set to 20.5 degrees, the house at 19.4, and a − button, a + button and a gear button below it" width="300">
</p>

### Step 7: The house scenes

This card has a lamp for each of your everyday routines. Tapping a lamp runs its script. The lamp stays
lit while the lights still match what the script set.

```yaml
type: custom:lamplight-panel
light_style: 'off'
heading:
  icon: mdi:lightning-bolt-outline
  label: House Scenes
cards:
  - type: custom:lamplight-routines
    layout: grid
    lamp_style: icon
    lit_lamps: one
    light_spill: true
    routines:
      - entity: script.morning
        name: Morning
        icon: mdi:weather-sunset-up
        accent: heather
        rooms:
          - scene: scene.lounge_bright
            light: light.lounge
      - entity: script.evening
        name: Evening
        icon: mdi:weather-sunset-down
        accent: persimmon
        rooms:
          - scene: scene.lounge_relax
            light: light.lounge
      - entity: script.bedtime
        name: Bedtime
        icon: mdi:weather-night
        accent: periwinkle
        rooms:
          - scene: scene.bedroom_night
            light: light.bedroom
```

Under `rooms` list the scenes that each script sets and the light that each scene changes. The
lamp uses these to know when to light up. Without `rooms` a tap still runs the script but the lamp
never lights.

<p align="center">
  <img src="images/house-scenes.png" alt="The house scenes as backlit icons, with Morning lit" width="300">
</p>

The example dashboard also has a row of chips at the bottom. They are a
[`lamplight-chips`](cards/chips.md) card inside the same panel, added to `cards` under the routines.
[House scenes](cards/house-scenes.md#buttons-under-the-scenes) explains how to add them.

### Step 8: Batteries and windows

At the bottom of the page are two small panels side by side. The batteries panel finds every battery
in your home by itself. The windows panel needs your window sensors.

```yaml
type: custom:lamplight-strips
cards:
  - type: custom:lamplight-battery-strip
  - type: custom:lamplight-window-strip
    weather: weather.home
    rooms:
      - name: Lounge & Kitchen
        windows:
          - entity: binary_sensor.lounge_window
            name: Lounge
      - name: Bedroom
        windows:
          - entity: binary_sensor.bedroom_window_left
            name: Bedroom left
          - entity: binary_sensor.bedroom_window_right
            name: Bedroom right
```

Tapping a panel opens its popup, `#batteries` or `#windows`. Add both of these as two more Manual
cards:

```yaml
type: custom:lamplight-popup
hash: '#batteries'
heading: House
title: Batteries
icon: lamp:battery
accent: 78,200,130
header_art: live
cards:
  - type: custom:lamplight-batteries
```

```yaml
type: custom:lamplight-popup
hash: '#windows'
heading: House
title: Windows
icon: lamp:window
accent: panel-rest
header_art: live
cards:
  - type: custom:lamplight-windows-detail
    weather: weather.home
    rooms:
      - name: Lounge & Kitchen
        windows:
          - entity: binary_sensor.lounge_window
            name: Lounge
      - name: Bedroom
        windows:
          - entity: binary_sensor.bedroom_window_left
            name: Left
          - entity: binary_sensor.bedroom_window_right
            name: Right
```

<p align="center">
  <img src="images/strips.png" alt="The batteries and windows panels side by side" width="300">
</p>

If phones or watches appear in the batteries list then add the `exclude` key with their sensors to both
battery cards. The [Batteries](cards/batteries.md) page has an example. Sensors that are hidden in Home
Assistant are already left out.

### Step 9: Space at the end

The last card is a spacer. It keeps the bottom panels away from the edge of the screen:

```yaml
type: custom:lamplight-spacer
```

The home page is done. When a light turns on, its room lights up on the rooms card.

## Part 3: A page for each room

Each room has a page of its own. The example here is the bedroom with a header, the climate, the
lights and the windows. The other rooms work the same way.

### Step 10: Add the room's page

Home Assistant allows a view to be a subview. A subview isn't in the row of tabs at the top and it has a
back arrow. The room pages are subviews that open from the rooms card.

1. Open the **Raw configuration editor** again.
2. Find the end of the file and paste this in with the same indentation as `- title: Home`:

```yaml
  - title: Bedroom
    path: bedroom
    icon: mdi:bed
    subview: true
    back_path: /dashboard-lamplight/home
    type: custom:grid-layout
    layout:
      grid-template-columns: min(400px, 100%)
      place-content: start center
      grid-gap: 0px
    cards: []
```

3. Change `/dashboard-lamplight/` to your address and select **Save**.

The `path` has to match the end of the room's `navigation_path` from step 5. Tapping the bedroom on the
rooms card now opens its new, empty page.

### Step 11: The header

The header has the room's name and a home button. It glows softly when a light in the room is on.

```yaml
type: custom:lamplight-header
name: Bedroom
hide_ha_title: true
back:
  label: Home
  navigation_path: /dashboard-lamplight/home
lights:
  - light.bedroom
```

The header has no `accent` key. Its glow is the same soft silver in every room and shows that a light
is on. The panels below show the room's color.

<p align="center">
  <img src="images/guide-header.png" alt="The bedroom header twice: with the lights on, a soft silver glow is behind the name, and with them off it's dark" width="640">
</p>

### Step 12: The climate

This shows the room's temperature and humidity in a panel of the room's color. Tapping it opens a popup
with the last 24 hours.

```yaml
type: custom:lamplight-panel
accent: rose
light_style: accent
light_from: top-edge
heading:
  icon: mdi:thermometer
  label: Climate
cards:
  - type: custom:lamplight-climate
    area: bedroom
    accent: rose
    tap_action:
      action: navigate
      navigation_path: '#climate-bedroom'
```

This is the popup it opens:

```yaml
type: custom:lamplight-popup
hash: '#climate-bedroom'
heading: Bedroom
title: Climate
icon: lamp:air
accent: rose
header_art: live
cards:
  - type: custom:lamplight-climate-detail
    area: bedroom
    line_color: rose
```

The popup can also compare the room with the outside temperature. If you have a sensor for it, open the
**Raw configuration editor** and add these lines at the very top, above `views:`

```yaml
lamplight:
  climate:
    outside: sensor.home_temperature
```

It's then used in every room's climate popup. Some
[other climate settings](shared-settings.md) can be set there too.

<p align="center">
  <img src="images/guide-climate.png" alt="The bedroom climate panel: 17.2 degrees, Cool, with the humidity and the range of the last 24 hours" width="300">
  <img src="images/guide-climate-popup.png" alt="The bedroom climate popup, with the last 24 hours as a chart" width="300">
</p>

If the bedroom has a radiator with a smart TRV, an air conditioner or a fan then it can be controlled from the popup. The
[quick start](climate/quick-start.md) has the lines to add for each kind of heating.

It can also be controlled from the dashboard. Add this card to the climate panel below `lamplight-climate`:

```yaml
  - type: custom:lamplight-climate-controls
    climate: climate.bedroom_radiator
```

It has a − and a + button for the target. [Layouts for the climate controls](climate/controls.md) has the config for other rooms and for a room
without a popup.

<p align="center">
  <img src="images/guide-controls.png" alt="The bedroom climate panel at 17.2 degrees, with a radiator heating to 19 degrees below the climate row" width="300">
</p>

### Step 13: The lights

Add one row for each light. The panel's light moves towards the ones that are on.

```yaml
type: custom:lamplight-panel
accent: rose
light_from: top-edge
heading:
  icon: mdi:lightbulb-group
  label: Lights
entities:
  - light.bedroom_ceiling
  - light.bedroom_floor_lamp
cards:
  - type: custom:lamplight-light
    light: light.bedroom_ceiling
    name: Ceiling
    icon: mdi:ceiling-light
    accent: rose
    scenes:
      type: custom:lamplight-scenes
      light: light.bedroom_ceiling
      scenes:
        - entity: scene.bedroom_bright
          name: Bright
        - entity: scene.bedroom_night
          name: Night glow
  - type: custom:lamplight-light
    light: light.bedroom_floor_lamp
    name: Floor Lamp
    icon: mdi:floor-lamp
    accent: rose
```

List the same lights under `entities` and under `cards` in the same order. The `scenes` key adds the
**Scenes** list under a light and is optional.

<p align="center">
  <img src="images/guide-lights.png" alt="The bedroom lights panel with both lights on, glowing pink" width="300">
</p>

The sliders in the picture are from Bubble Card. [Companion
cards](companions.md#bubble-card-the-brightness-slider) explains how to add them.

### Step 14: The windows

Add a row for each window. The panel turns sky blue while a window is open. Tapping it opens the
room's windows popup.

```yaml
type: custom:lamplight-panel
light_style: accent
light_from: top-edge
accent:
  pick: first-on
  from:
    - entity: binary_sensor.bedroom_window_left
      accent: window-open
    - entity: binary_sensor.bedroom_window_right
      accent: window-open
  fallback: rose
heading:
  icon: mdi:window-closed-variant
  label: Windows
entities:
  - binary_sensor.bedroom_window_left
  - binary_sensor.bedroom_window_right
cards:
  - type: custom:lamplight-row
    kind: contact
    entity: binary_sensor.bedroom_window_left
    name: Left
    icon: mdi:window-closed
    icon_on: mdi:window-open
    accent: window-open
    tap_action:
      action: navigate
      navigation_path: '#windows-bedroom'
  - type: custom:lamplight-row
    kind: contact
    entity: binary_sensor.bedroom_window_right
    name: Right
    icon: mdi:window-closed
    icon_on: mdi:window-open
    accent: window-open
    tap_action:
      action: navigate
      navigation_path: '#windows-bedroom'
```

In the `accent` block the panel uses the `window-open` color if any window is open. Otherwise it uses
the room's own `rose`.

This is the popup for it:

```yaml
type: custom:lamplight-popup
hash: '#windows-bedroom'
heading: Bedroom
title: Windows
icon: lamp:window
accent: rose
header_art: live
cards:
  - type: custom:lamplight-windows-detail
    weather: weather.home
    windows:
      - entity: binary_sensor.bedroom_window_left
        name: Left
      - entity: binary_sensor.bedroom_window_right
        name: Right
```

<p align="center">
  <img src="images/guide-windows.png" alt="The bedroom windows panel with both windows closed" width="300">
  <img src="images/guide-windows-popup.png" alt="The bedroom windows popup" width="300">
</p>

### Step 15: The spacer

Finish this page in the same way as the home page:

```yaml
type: custom:lamplight-spacer
```

Go back to the home page and tap the bedroom. Its page should open and the back arrow should go back to
the home page.

## Part 4: The other rooms

Repeat Part 3 for each room on your rooms card. Copy the bedroom's cards and change the room's
name, its color and its entities. Leave out anything the room doesn't have. The example hallway
only has a climate panel and a lights panel.

A room can have other rows too. The example lounge has an air purifier and smart plugs that show their
wattage. [Smart plugs](cards/smart-plugs.md) and [Popups](cards/popups.md) explain how to add them.

These are four of the example room pages with the lights on:

<table>
  <tr>
    <td valign="top"><img src="images/room-hallway.png" alt="The hallway page, glowing blue" width="200"></td>
    <td valign="top"><img src="images/room-study.png" alt="The study page, glowing purple" width="200"></td>
    <td valign="top"><img src="images/room-bathroom.png" alt="The bathroom page, glowing teal" width="200"></td>
    <td valign="top"><img src="images/room-bedroom.png" alt="The bedroom page, glowing pink" width="200"></td>
  </tr>
</table>

## Troubleshooting

| What you see | What to do |
|---|---|
| A red box that names a missing key | Add the key it names. The error always says which one. |
| "Custom element doesn't exist" | Lamplight isn't loading. Go back to [Getting started](getting-started.md#check-that-it-works). |
| "Custom element doesn't exist: grid-layout" | layout-card isn't installed. Install it or leave out the `type` and `layout` lines. |
| A tap on a room does nothing | Check that the `navigation_path` on the rooms card matches your address and the room's `path`. |
| A tap on a panel doesn't open its popup | The popup's `hash` has to match the `navigation_path` exactly. Both cards must be on the same page. |
| The page is light grey, not dark | Switch the theme in your profile to dark. |
