# Option types

[← Back to the README](../README.md)

Every card page has a table of its options. The **Type** column says what each option expects. This page has an example of each type.

## Single values

| Type | Format | Example |
|---|---|---|
| text | Any words. Use quotes if the text contains `#` or `:` or starts with `{` | `title: Batteries` |
| number | A number without a unit. The description says what it measures | `outlook_hours: 12` |
| true / false | `true` or `false` without quotes | `hide_ha_title: true` |
| choice | One of the words in the option's description. Put quotes around `off` because it can be read as `false` without them | `light_style: 'off'` |
| icon | An icon name that starts with `mdi:` | `icon: mdi:sofa` |
| color | A [palette name](styling.md#colors-by-name) or [numbers](styling.md#other-ways-to-write-a-color). A hex color needs quotes | `accent: marigold` |
| color as numbers | Red, green and blue from 0 to 255. Palette names and hex colors don't work here | `side_bar_default_color: "120,120,130"` |
| hex color | A hex color in quotes. Palette names don't work here | `toggle_icon_color_on: "#ffe4c0"` |
| CSS length | A number with a unit | `gap: 12px` |

## Entities

An entity is written as its ID. The word before the dot is its kind. To find the ID go to **Settings > Devices & services > Entities**.

| Type | Format | Example |
|---|---|---|
| light entity, sensor entity and so on | The ID of one entity of that kind | `light: light.living_room` |
| entity | The ID of one entity. The description says if only some kinds work | `entity: switch.coffee_machine` |

If the type says "entity or entry" then you can write the ID on its own or use an entry to add more keys, such as a name:

```yaml
air: climate.bedroom_air_conditioner
```

```yaml
air:
  entity: climate.bedroom_air_conditioner
  name: Bedroom
```

## Lists

A list can be written in two ways. Both work for every list.

A short list goes on one line inside square brackets with a comma between the values:

```yaml
comfort_range: [18, 25]
```

A longer list has one line for each value and each line starts with a dash:

```yaml
members:
  - light.lounge_lamp_left
  - light.lounge_lamp_right
```

The brackets or the dashes are required. `comfort_range: 18, 25` doesn't work.

If the order matters then the type names each position. For `comfort_range` it's `[low, high]`, so in `[18, 25]` the low number is
18 and the high number is 25.

A color written as numbers needs quotes in a list because it has commas of its own:

```yaml
dial_heating_colors: ["232,88,72", honey]
```

If the type is "list of entries" then each item has keys of its own. The description names them:

```yaml
filters:
  - entity: sensor.purifier_hepa_filter
    name: HEPA filter
    job: replace
  - entity: sensor.purifier_pre_filter
    name: pre-filter
    job: clean
```

## A group of keys

The option has its own keys below it. You only need the ones that you want to set:

```yaml
heading:
  icon: mdi:thermometer
  label: Climate
```

It can also go on one line inside curly brackets with a comma between the keys:

```yaml
heading: { icon: mdi:thermometer, label: Climate }
```

The tables only show the names of the keys, like `{ icon, label }`. Each key still needs a value.

## Actions

An action says what a tap does. It's written the same way as on Home Assistant's own cards and every card accepts all of Home Assistant's actions. These are the most common ones:

```yaml
tap_action:
  action: navigate                    # open a popup or another page
  navigation_path: '#batteries'
```

```yaml
tap_action:
  action: more-info                   # open the entity's details
```

```yaml
tap_action:
  action: perform-action              # do something
  perform_action: light.turn_off
  target:
    entity_id: light.living_room
```

```yaml
tap_action:
  action: none                        # do nothing
```

With `more-info` a card opens the details of its own entity. The `entity` key opens a different one. Some cards show more than one
entity and these are the ones they open:

| Card | Opens the details of |
|---|---|
| Batteries | The lowest battery |
| Windows | The first open window, or the first window in the list if they're all closed |
| Waste | The next bin |
| Rooms | The room's light |

With the `confirmation` key Home Assistant asks for confirmation before it runs the action:

```yaml
tap_action:
  action: perform-action
  perform_action: light.turn_off
  target:
    entity_id: light.living_room
  confirmation: true
```

## Cards

The option takes the whole config of another card, starting with its `type`:

```yaml
slider:
  type: custom:bubble-card
  card_type: button
  button_type: slider
  entity: light.living_room
```

The `cards` option takes a list of them, with a dash before each `type`.
