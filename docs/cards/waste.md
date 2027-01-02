# Waste

`lamplight-waste`

This card shows which bin goes out next and when. The whole panel takes that bin's color.

[← Back to the README](../../README.md)

<p align="center">
  <img src="../images/waste.png" alt="The waste panel the evening before bin day" width="375">
</p>

## What it does

A panel that shows the next collection with the bin, the day and a countdown. It's more prominent on
the evening before. A second line shows the collection after that ("Then …"). If more than one bin goes
out on the same day then all of them are shown.

Earlier in the week it only shows the day. In the picture below three bins go out together on the
Thursday and the line underneath has the next collection after that.

<p align="center">
  <img src="../images/waste-week.png" alt="The waste panel earlier in the week: Thursday 26 Nov, with Food, Normal and Paper, then Thursday 3 Dec for Food and Glass and Plastics" width="375">
</p>

The card checks the date again just after midnight so that "tomorrow" is always right.

## You need

- The [Waste Collection Schedule](https://github.com/mampfes/hacs_waste_collection_schedule)
  integration with one sensor for each bin.

> [!IMPORTANT]
> This card can only read Waste Collection Schedule sensors. Other waste integrations don't work yet.
> [Setting up the sensors](#setting-up-the-sensors) lists the settings that the card needs.

## Setting up the sensors

Waste Collection Schedule lists each upcoming collection in the sensor's attributes by date, for example
`2026-12-04: Food Waste`. The card reads the collections from there. This is the default format. Check
these settings for each sensor in the UI or in YAML:

- Make one sensor for each bin. Use the **Types** filter so that it only shows the collections for
  that bin.
- Leave **Details Format** on upcoming, which is the default.
- Leave **Date Template** empty. A template changes the format of the dates and the card can't find them.

In YAML a sensor for the food bin looks like this:

```yaml
waste_collection_schedule:
  sensors:
    - name: Food waste
      details_format: upcoming
      types:
        - Food Waste
```

Write the waste type exactly as it appears in your source. To check a sensor open it in
**Developer tools > States**. Its attributes should include dates like `2026-12-04`.

## Quick start

```yaml
type: custom:lamplight-waste
heading:
  icon: mdi:delete-outline
  label: Bins
light_from: top-edge
bins:
  - entity: sensor.waste_general
    label: General
    icon: mdi:trash-can-outline
    color: mustard
  - entity: sensor.waste_recycling
    label: Recycling
    icon: mdi:recycle
    color: bluebell
  - entity: sensor.waste_garden
    label: Garden
    icon: mdi:leaf
    color: pear
```

This card is already a panel so don't put it inside a `lamplight-panel`.

## More options

<details>
<summary>All the options</summary>

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `bins` | list of entries | required | One entry for each bin. See the next table. When two bins go out on the same day the first in the list takes priority |
| `heading` | group of keys | none | A small title at the top: `{ icon, label }` |
| `show_following_collection` | true / false | `true` | Show the "Then …" line for the collection after the next |
| `locale` | language code | your profile | The language and style of the dates, for example `de-DE`. Without it the dates follow your Home Assistant profile |
| `idle_color` | color | `panel-rest` | The panel's color when no collection is coming up |
| `tap_action` | [action](../option-types.md#actions) | open the details of the next bin | What a tap does |
| `light_from` | choice | `corner` | `top-edge` starts the light from the top |

Plus the other panel keys, such as `theme`. The waste panel always uses the steady `accent` light
so it has no `light_style` key.

Each bin:

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `entity` | sensor entity | required | The bin's Waste Collection Schedule sensor |
| `label` | text | required | Your word for the bin |
| `icon` | icon | required | The bin's icon |
| `color` | color | required | A [palette name](../styling.md#colors-by-name) |

</details>

## Without the extras

With `show_following_collection: false` the card only shows the next collection. If there is no
collection coming up the panel is a muted blue-grey.

## Tips

- Four of the palette colors are made for bins: `grape` (food), `mustard` (general), `bluebell`
  (paper) and `mint` (glass and plastics). Any other palette name works too.
- For the `label` use the name that your household uses, such as "Black bin" or "Food caddy".
