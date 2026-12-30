# Room header

`lamplight-header`

This card goes at the top of a room's page. It has the room's name, a home button and a soft glow when
a light in the room is on.

[← Back to the README](../../README.md)

<p align="center">
  <img src="../images/header.png" alt="The top of the bathroom page twice: on the left the spotlights are on and a soft glow is behind the name, on the right they are off and the header is dark" width="640">
</p>

## lamplight-header

### What it does

Shows the room's name in capitals with a small home button. When a light in the room is on, a soft
silver glow appears behind the name.

### You need

- Optional: the room's lights, for the glow.

### Quick start

```yaml
type: custom:lamplight-header
name: Living room
back:
  navigation_path: /lovelace/home
lights:
  - light.living_room
  - light.living_room_lamp
```

### More options

<details>
<summary>All the options</summary>

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `name` | text | required | The room's name |
| `back` | group of keys | none | The home button: `{ navigation_path, icon, label }`. `icon` defaults to `mdi:home-outline`. `label` is read out by screen readers (default "Home"). Without `back` there is no button |
| `lights` | list of light entities or entries | none | The lights that make the glow. Each is a light, or `{ light, members }` for a light group |
| `hide_ha_title` | true / false | `false` | `true` hides Home Assistant's own view title at the top of the screen because it repeats the room name |

</details>

### Without the extras

Without the `lights` key the header never glows. Without the `back` key the name starts at the left edge.

### Tips

- The glow is the same soft silver in every room. It shows that a light is on but not its color.
- Put each room on its own view with the header as the first card. A subview works well because it has
  a back arrow.
