# How it works

There are a few ideas behind Lamplight. The rest of the cards make more sense once you know them.

[← Back to the README](../README.md)

## The panel

Most Lamplight cards sit on the same panel, which has a dark background, a soft rim and light that
falls in from the right edge. There are two exceptions. The weather card has a painted sky instead,
and the house scenes have no panel light because their lamps glow on their own. What the light does
depends on the panel's [light style](#three-light-styles).

You can use the panel on its own (`custom:lamplight-panel`) and put your cards inside it. Some
cards, such as the rooms card and the waste card, already have the panel built in.

Because the panel is shared, your dashboard matches even when you mix a lot of different cards.

## Three light styles

The `light_style` key decides how the light behaves.

<p align="center">
  <img src="images/light-styles.png" alt="The three light styles side by side: activity, accent and off" width="760">
</p>

| Style | What the light does | Good for |
|---|---|---|
| `activity` (the default) | Moves to the rows that are on, and gets a bit stronger as more of them turn on. On the rooms card it spreads across the whole card. With nothing on, the panel rests in a faint glow. | Lights, rooms, anything you switch on and off |
| `accent` | Shines steadily from the top-right corner. | Panels that show information, such as climate or windows |
| `off` | No light. The panel is dark and the cards inside it glow on their own. | Cards that already have their own light, such as the house scenes |

```yaml
type: custom:lamplight-panel
accent: lagoon
light_style: accent
cards:
  - type: custom:lamplight-climate
    temperature: sensor.living_room_temperature
    humidity: sensor.living_room_humidity
```

If you would like the light to come from the top edge instead of the corner, add
`light_from: top-edge`.

## What moves the light

With `light_style: activity`, the panel watches the things in its `entities` list. List them in the
same order as the rows, from top to bottom, and the light will gather around the rows that are on:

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

If you turn on the kitchen light, the glow sits low in the panel. Turn on the top light as well and
it moves up between the two. The whole panel is lit once all three are on.

<p align="center">
  <img src="images/light-follows.png" alt="The same lights panel twice: one lamp on at the bottom, then all three on. The sliders have the optional slider lock" width="640">
</p>

## The accent color

Each panel has one color, called its accent. It's easiest to set it with a palette name like
`marigold` or `lagoon`. All the names are in [Styling](styling.md).

The color can also change with what's happening at home. There are two rules for this.

`first-on` takes the color of the first entity in the list that is on. `fallback` sets the color to
use when none of them are. This windows panel turns sky blue when a window opens:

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

`most-recently-triggered` takes the color of whichever entity ran last. Here, a scenes panel takes
the color of the last routine you ran:

```yaml
accent:
  pick: most-recently-triggered
  from:
    - entity: script.good_morning
      accent: honey
    - entity: script.good_night
      accent: periwinkle
```

## Your other cards fit in

You can put any card in a Lamplight panel, not only Lamplight ones. A standard Home Assistant card
(an entities card or a gauge, say) takes on the Lamplight look. Its own border goes, its text turns
white, and its switches and icons use the panel's color.

```yaml
type: custom:lamplight-panel
accent: cornflower
light_style: accent
cards:
  - type: entities
    entities:
      - switch.coffee_machine
```

If you would rather have a card keep its own colors, add `restyle_children: false` to the panel.

## Popups

A popup is a sheet that slides up from the bottom of the screen with more detail. Each one has a
hash, which is a name that starts with `#`, such as `#today`. Any card can open it by going to that
hash, so you can open one popup from several places.

With `header_art: live`, the top of the popup shows a picture made from the card inside it. It might
be a lit plug, or a frost crystal for a cold room, or sunlight coming through a window. You'll see
the popup's icon until the data arrives.

See [Getting started](getting-started.md#your-first-popup) for how to make one, and
[Popups](cards/popups.md) for the details.

## Names and icons

Most cards take their name and icon from the entity, as Home Assistant's own cards do. If your
household calls something by another name, set `name:` and `icon:` yourself. The words on the screen
should be the ones your family actually says.

```yaml
name: "Lounge dimmer"
```

`name:` doesn't have to be fixed text. You can also build it from the names you've already given
things in Home Assistant:

```yaml
name:
  - type: area
  - type: entity
```

The parts are `area`, `device`, `entity` and `floor`, plus `text` for your own words (written as
`type: text` with `text: Mum's` underneath). Home Assistant joins them with a space and leaves out
any that are empty. So if you rename a room in Home Assistant the card picks up the new name.

Watch out for doubled words, though. The parts are joined just as they are, so a light called
"Bedroom floor lamp" in the Bedroom comes out as "Bedroom Bedroom floor lamp". In that case
`entity` on its own is enough.

If none of the parts gives a name, the card falls back to the entity's own name. Name parts work
anywhere a `name:` belongs to an entity, including the `names` list on the batteries card. A chip
with no entity still needs plain text.

## Your units, clock and dates

Lamplight shows temperatures and rain in the units your Home Assistant uses. You set those in
**Settings > System > General**.

How a number, a time or a date looks comes from your own profile. To find it, select your name at the
foot of the sidebar. Lamplight follows these settings:

| Profile setting | What it changes on the cards | For example |
|---|---|---|
| Language | The names of days and months, and the usual order of a date | "Saturday 28 November" in English (UK), "Samstag, 28. November" in German |
| Number format | The mark before the decimals, on every number that has them: temperatures, rain and a plug's watts and kWh | "21.5°" with a point, "21,5°" with a comma |
| Time format | The 12-hour or the 24-hour clock | "5:53 PM" or "17:53" |
| Date format | The order of day and month, if you pick one instead of the language's | "28 Nov" or "Nov 28" |
| Time zone | The clock the cards use, for the times and for what counts as "today" and "tonight" | Your phone's zone, or your home's wherever you are |

Leave the number format on Auto and it follows your language, so English gives a point and German a
comma. Lamplight never puts a mark between the thousands, so a plug that has used 1234 kWh shows "1234"
with any setting. Whole numbers such as humidity (61%) or a battery level look the same whatever you
pick.

What if one sensor reports in another unit? Say you have a Fahrenheit sensor in a Celsius home.
Lamplight converts it, so every card shows one unit.

When you write a temperature or a rain amount in a card's options, use your system units. Each table
gives the default in Celsius or millimetres with the Fahrenheit or inch value beside it. If you leave
the key out the card converts the default for you.

One thing doesn't follow your profile yet: the words on the cards are still in English.

### When a line runs short of room

Some lines on the cards are narrow, so a few times and dates get a shorter form. Each card measures
its own text on your screen, and how wide the text comes out depends on the device: its font, its
screen width and its text size setting. So the same dashboard can show the long form on one device
and the short one on another, for example on a phone set to larger text. This is what can change:

| Where | Full form | Shorter form |
|---|---|---|
| Forecast hours on the weather card, the Today popup and the charts (12-hour clock only) | 3:00 PM | 3 PM, always, because these times are always on the hour |
| The warning strip on the weather card | Thunderstorms · from 11:00 PM tomorrow · 2 warnings | First the count goes, then the time becomes "from Sun 11:00 PM". If that still doesn't fit, the strip takes a second line. It never drops the time |
| The date at the top of the Today popup | Saturday 28 November | 28 November. The sunrise mark below still names the day |
| The rain rate in the Today popup | 2.1 mm an hour | 2.1 mm/h (or "in/h" for inches) |

On the 24-hour clock the forecast hours stay as they are ("15:00"). Other long lines, such as the rows
in the windows popup, wrap onto a second line instead of getting shorter.

## Made for a phone

Lamplight was designed to be phone-first, and everything is checked on a screen 375 pixels wide. It
looks best in a single column. To keep your last card clear of the phone's bottom bar, add a spacer
at the foot of the view:

```yaml
type: custom:lamplight-spacer
```
