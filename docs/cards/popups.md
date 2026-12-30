# Popups

`lamplight-popup` · `lamplight-purifier-detail`

A popup slides up from the bottom of the screen with more detail. This page describes the popup itself
and the popup body for air purifiers.

The other popup bodies are on their own pages: [smart plugs](smart-plugs.md#lamplight-plug-detail),
[Today](weather.md#lamplight-day), [room climate](climate.md#lamplight-climate-detail),
[house climate](house-climate.md#lamplight-house-climate-detail),
[batteries](batteries.md#lamplight-batteries) and [windows](windows.md#lamplight-windows-detail).

[← Back to the README](../../README.md)

<p align="center">
  <img src="../images/popups.png" alt="Three popups in full: a smart plug with its energy record, a room's climate with the last 24 hours, and every window in the home at night" width="720">
</p>

## lamplight-popup

### What it does

The popup opens when the page address ends in its hash, such as `#coffee-machine`. It has a picture at
the top, then the title and then the cards inside it. To close it use the close button, tap outside it
or use your phone's back gesture.

### You need

- The cards for its body.
- A card that opens it. See [How to open a popup](#how-to-open-a-popup).

### Quick start

```yaml
type: custom:lamplight-popup
hash: '#coffee-machine'
title: Coffee machine
icon: 'lamp:socket'
accent: cornflower
header_art: live
cards:
  - type: custom:lamplight-plug-detail
    entity: switch.coffee_machine
    power_sensor: sensor.coffee_machine_power
    energy_sensor: sensor.coffee_machine_energy
```

### More options

<details>
<summary>All the options</summary>

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `hash` | text | required | The popup's name, starting with `#` |
| `title` | text or template | required | The title. It can be a template with `{{ }}` |
| `cards` | list of cards | none | The cards in the body |
| `heading` | text or template | none | A small word above the title, such as "Climate". It can be a template |
| `icon` | icon or Lamplight drawing | none | The picture at the top: a Lamplight drawing (`lamp:battery`, `lamp:window`, `lamp:air`, `lamp:thermometer`, `lamp:socket`, `lamp:access-point`, `lamp:modem`, `lamp:string-lights`) or any `mdi:` icon |
| `accent` | color | `255,64,160` | The color of the header. Use the color of the panel that opens it |
| `header_art` | `live` | none | `live` draws the header from the first card in the body. See below |
| `header_images` | group of keys or `false` | the pictures in `lamplight-windows/` | `{ day, night }` picture addresses for the window headers, or `false` to use the drawings |
| `weather` | weather entity | the first weather entity | The weather entity for the picture at the top of a windows popup |
| `close_by_clicking_outside` | true / false | `true` | Close the popup with a tap outside it |
| `width_desktop` | CSS length | `540px` | The popup's width on a large screen |

</details>

### Live headers

With `header_art: live` the picture at the top of the popup is made from the card inside it:

| Body card | Header picture |
|---|---|
| `lamplight-plug-detail` | The plug, glowing amber while it uses power. See [Smart plugs](smart-plugs.md#what-the-card-shows) |
| `lamplight-climate-detail` | A snowflake when cool or a sun when warm, with mist around it when the air is damp |
| `lamplight-purifier-detail` | A graph of the last 24 hours of air quality |
| `lamplight-batteries` | The batteries, each filled to its level |
| `lamplight-windows-detail` (one room) | The sky through the window panes, with the sun or moon when it's clear. An open window has a soft blue light in the gap |
| `lamplight-windows-detail` (whole home) | A room with a tree outside the window, and the current weather |

The header shows the `icon` until the data arrives.

### How to open a popup

Add a `navigate` tap action with the hash to any card:

```yaml
tap_action:
  action: navigate
  navigation_path: '#coffee-machine'
```

The popup has to be on the same view as the card that opens it.

> [!IMPORTANT]
> The hash has to match exactly. If it doesn't then the tap does nothing and there is no error.

## lamplight-purifier-detail

### What it does

This is the body of an air purifier's popup. The air quality is in large type with a sentence in
plain words beside it. The modes are a row of buttons. The active mode glows in the popup's
accent color with a bright edge at the top right. Each filter has a meter that shows how
long it has until it needs cleaning or replacing.

### You need

- The purifier, as a `fan` entity.
- Optional: an air quality sensor (PM2.5) and a sensor for each filter's life in %.

### Quick start

```yaml
type: custom:lamplight-popup
hash: '#bedroom-air'
title: Air purifier
heading: Bedroom
icon: 'lamp:air'
accent: rose
header_art: live
cards:
  - type: custom:lamplight-purifier-detail
    entity: fan.bedroom_air_purifier
    air_sensor: sensor.bedroom_air_purifier_pm25
    accent: rose
    filters:
      - entity: sensor.bedroom_air_purifier_filter_life
        name: Filter
        job: replace
```

### More options

<details>
<summary>All the options</summary>

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `entity` | fan entity | required | The purifier's fan entity |
| `air_sensor` | sensor entity | none | A PM2.5 sensor, in µg/m³ |
| `air_label` | text | `PM2.5` | The word after the unit. `''` shows the unit only |
| `air_quality_limits` | list of numbers: `[12, 35, 55]` | `[12, 35, 55]` | The highest reading for each word except the last. With the defaults up to 12 is "clean", up to 35 is "fair", up to 55 is "poor" and above that is "very poor" |
| `air_quality_labels` | list of text: `[clean, fair, poor]` | clean, fair, poor, very poor | Your own words, from the cleanest air to the worst. There has to be one more word than there are limits |
| `accent` | color | `250,152,30` | The color of the selected mode. Use the room's color |
| `modes` | list of text: `[auto, sleep]` | `[auto, sleep, turbo]` | The mode buttons after Off. Use your purifier's own preset mode names |
| `filters` | list of entries | none | The filters: `{ entity, name, job }` for each. `entity` is a sensor for the life that's left in %. `job` says what the filter needs at the end of it: `clean` or `replace` |
| `filter_thresholds` | group of keys | `{ replace_soon: 20, worth_noticing: 39 }` | The highest level in each group, in %. With the defaults a filter is orange at 20% or less and yellow at 21 to 39% |

</details>

### Without the extras

Without the `air_sensor` key the large type shows the mode. Without the `filters` key there are no
filter rows.

### Tips

- Each purifier model has its own preset modes. Check the names for yours in **Developer tools >
  States** and copy them into the `modes` key.
- For the row that turns the purifier on and off use a [`lamplight-row`](rows.md#lamplight-row)
  with `kind: fan`.
