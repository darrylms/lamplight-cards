# How it works

This page explains what the Lamplight cards have in common: the panel, its light, the accent color and
popups.

[← Back to the README](../README.md)

## The panel

Most Lamplight cards use the same panel. It has a dark background, a soft rim and light that comes
in from the right edge. There are two exceptions. The weather card has a painted sky and the house
scenes have no panel light because their lamps glow on their own. What the light does depends on the
panel's [light style](#light-styles).

You can use the panel on its own (`custom:lamplight-panel`) and put your cards inside it. Some
cards, such as the rooms card and the waste card, already have the panel built in.

## Light styles

The `light_style` key decides how the light behaves.

<p align="center">
  <img src="images/light-styles.png" alt="Three light styles side by side: activity, accent and off" width="760">
</p>

| Style | What the light does | Good for |
|---|---|---|
| `activity` (the default) | Moves to the rows that are on and gets slightly brighter as more of them turn on. On the rooms card it spreads across the whole card. When nothing is on, the panel has a faint glow. | Lights, rooms and anything else that switches on and off |
| `accent` | Shines steadily from the top-right corner. | Panels that show information, such as climate or windows |
| `quiet` | A soft slate light that stays the same. It doesn't need an `accent`. | Panels that only have [climate controls](climate/controls.md#quiet-light-style), which have colors of their own |
| `off` | No light. The panel is dark and the cards inside it glow on their own. | Cards that already have their own light, such as the house scenes |

```yaml
type: custom:lamplight-panel
accent: lagoon
light_style: accent
cards:
  - type: custom:lamplight-climate
    area: living_room
```

With `light_from: top-edge` the light comes from the top edge instead of the corner. This is the default for `quiet`.

## What moves the light

With `light_style: activity` the panel watches the entities in its `entities` list. List them in the
same order as the rows from top to bottom. The light then moves to the rows that are on:

```yaml
type: custom:lamplight-panel
accent: marigold
entities:
  - light.living_room
  - light.living_room_lamp
  - light.kitchen
cards:
  - type: custom:lamplight-light
    light: light.living_room
    accent: marigold
  - type: custom:lamplight-light
    light: light.living_room_lamp
    accent: marigold
  - type: custom:lamplight-light
    light: light.kitchen
    accent: marigold
```

When only the kitchen light is on, the glow is low in the panel. When the top light turns on as well,
the glow moves up between the two. The whole panel is lit once all three are on.

<p align="center">
  <img src="images/light-follows.png" alt="The same lights panel twice: one lamp on at the bottom, then all three on. The sliders have the optional slider lock" width="640">
</p>

## The accent color

Each panel has one color, called its accent. It's easiest to set it with a palette name like
`marigold` or `lagoon`. All the names are in [Styling](styling.md).

The color can also follow the state of your entities. There are two rules for this.

`first-on` takes the color of the first entity in the list that is on. `fallback` sets the color to
use when none of them are on. This windows panel turns sky blue when a window opens:

```yaml
accent:
  pick: first-on
  from:
    - entity: binary_sensor.bedroom_window
      accent: window-open
    - entity: binary_sensor.kitchen_window
      accent: window-open
  fallback: denim
```

`most-recently-triggered` takes the color of the entity that ran last. This scenes panel takes the
color of the last routine that ran:

```yaml
accent:
  pick: most-recently-triggered
  from:
    - entity: script.good_morning
      accent: honey
    - entity: script.good_night
      accent: periwinkle
```

## Other cards in a panel

Any card can go in a Lamplight panel. A standard Home Assistant card such as an entities card or a
gauge takes on the Lamplight look. Its own border is removed, its text turns white and its switches
and icons use the panel's color.

```yaml
type: custom:lamplight-panel
accent: cornflower
light_style: accent
cards:
  - type: entities
    entities:
      - switch.coffee_machine
```

To let the cards keep their own colors add `restyle_children: false` to the panel.

## Popups

A popup slides up from the bottom of the screen with more detail. Each one has a hash, which is a name
that starts with `#`, such as `#today`. Any card can open it by going to that hash so one popup can be
opened from several places.

With `header_art: live` the top of the popup shows a picture made from the card inside it, such as a
lit plug, a snowflake for a cold room or sunlight coming through a window. The popup's icon shows
until the data arrives.

[Getting started](getting-started.md#your-first-popup) explains how to make one and
[Popups](cards/popups.md) has the details.

## Names and icons

Most cards take their name and icon from the entity as Home Assistant's own cards do. Set the `name`
and `icon` keys if your household uses another name:

```yaml
name: "Lounge dimmer"
```

The `name` key doesn't have to be fixed text. It can also be built from the names that are already in
Home Assistant:

```yaml
name:
  - type: area
  - type: entity
```

The parts are `area`, `device`, `entity` and `floor`, plus `text` for your own words (written as
`type: text` with `text: Mum's` underneath). Home Assistant joins them with a space and leaves out
any that are empty. If you rename an Area in Home Assistant then the card shows the new name.

The parts are joined without any changes so a word can appear twice. A light called "Bedroom floor lamp"
in the Bedroom becomes "Bedroom Bedroom floor lamp". In that case `entity` on its own is enough.

If none of the parts gives a name then the card uses the entity's own name. Name parts work
anywhere a `name` key belongs to an entity, including the `names` list on the batteries card. A chip
with no entity still needs plain text.

## Your units, clock and dates

Home Assistant has one set of units for the whole home. They are set in **Settings > System >
General**. Lamplight shows temperatures and rain in those units.

Each user's profile sets how a number, a time or a date looks. To open yours select your name at the
bottom of the sidebar. Lamplight follows these settings:

| Profile setting | What it changes on the cards | For example |
|---|---|---|
| Language | The names of days and months, and the usual order of a date | "Saturday 28 November" in English (UK), "Samstag, 28. November" in German |
| Number format | The decimal separator, on every number that has them: temperatures, rain and a plug's watts and kWh | "21.5°" with a point, "21,5°" with a comma |
| Time format | The 12-hour or the 24-hour clock | "5:53 PM" or "17:53" |
| Date format | The order of day and month, if it's set to something other than the language's | "28 Nov" or "Nov 28" |
| Time zone | The clock the cards use for the times and for what counts as "today" and "tonight" | Your phone's zone, or your home's wherever you are |

With the number format on Auto it follows your language: English has a point and German has a comma.
Lamplight never uses a thousands separator so a plug that has used 1234 kWh shows "1234"
with any setting. Whole numbers such as humidity (61%) or a battery level look the same with every
setting.

If one sensor reports in another unit, such as Fahrenheit in a Celsius home, Lamplight converts it.

Temperatures and rain amounts in a card's options use your system units. Each table gives the default
in Celsius or millimetres with the Fahrenheit or inch value beside it. If the key is left out the card
converts the default for you.

The words on the cards don't follow your profile yet. They are only in English.

### When a line is too long

Some lines on the cards are narrow so a few times and dates have a shorter form. Each card measures
its own text on your screen. The width depends on the device's font, screen width and text size
setting. The same dashboard can show the long form on one device and the short one on another, for
example on a phone set to larger text. This is what can change:

| Where | Full form | Shorter form |
|---|---|---|
| Forecast hours on the weather card, the Today popup and the charts (12-hour clock only) | 3:00 PM | Always 3 PM because these times are on the hour |
| The warning strip on the weather card | Thunderstorms · from 11:00 PM tomorrow · 2 warnings | The count is removed first. Then the time becomes "from Sun 11:00 PM". If that still doesn't fit the strip takes a second line. The time is never removed |
| The date at the top of the Today popup | Saturday 28 November | 28 November. The sunrise mark below still shows the day |
| The rain rate in the Today popup | 2.1 mm an hour | 2.1 mm/h (or "in/h" for inches) |

On the 24-hour clock the forecast hours stay as they are ("15:00"). Other long lines, such as the rows
in the windows popup, wrap onto a second line.

## Made for a phone

Lamplight is designed for a phone first and everything is checked on a screen 375 pixels wide. It
looks best in a single column. To keep the last card clear of the phone's bottom bar add a spacer
at the bottom of the view:

```yaml
type: custom:lamplight-spacer
```
