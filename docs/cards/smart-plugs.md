# Smart plugs

`lamplight-plug-detail`, with the plug rows from [`lamplight-row`](rows.md#lamplight-row)

A row for each plug in the room with a popup that shows how much power the device is using now and
whether that's normal for it.

[← Back to the README](../../README.md)

<p align="center">
  <img src="../images/plug-popup.png" alt="A smart plug popup for a modem: the plug glowing amber at the top, 11 W, on, using the normal amount, and its energy record" width="375">
</p>

## Putting it together

Each plug has a [`lamplight-row`](rows.md#lamplight-row) in a panel and a popup. The row's
`navigation_path` and the popup's `hash` need to be the same. Tapping the row opens its popup.

```yaml
- type: custom:lamplight-panel
  accent: cornflower
  light_style: accent
  heading:
    icon: mdi:power-socket-uk
    label: Plugs
  cards:
    - type: custom:lamplight-row
      kind: toggle
      entity: switch.coffee_machine
      accent: cornflower
      power_sensor: sensor.coffee_machine_power
      tap_action:
        action: navigate
        navigation_path: '#coffee-machine'
- type: custom:lamplight-popup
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
      accent: cornflower
```

## lamplight-plug-detail

### What it does

This card goes inside a smart plug's popup. The power now is in large type. Below it a short sentence
says whether the device is using about what it usually does. After that are today so far, the last seven
days and the total since the plug was fitted.

### What the card shows

With `header_art: live` there is a smart plug at the top of the popup that lights up to match the
device. The sentence under the number says the same in words.

| State | The plug at the top | The sentence, for example |
|---|---|---|
| In use | Glowing amber with a soft amber light under it | "On, using the normal amount. 10 – 12 W today." |
| Idle | A thin amber ring | "On, under 1 W. Usually 11 W." |
| Off | Dark | "Off. It was on 6 of the last 7 days." |
| No answer | Faded | "No answer. The last reading was 11 W, at 18:02." |

<p align="center">
  <img src="../images/plug-states.png" alt="The modem popup four times: in use with the plug glowing amber; idle with a thin amber ring; off with a dark plug; and no answer with a faded plug" width="560">
</p>

Idle means that the plug is on but the device is using almost no power when it normally uses more. Some
devices always use very little power. A Wi-Fi access point might never go above 1 W so under 1 W still
counts as in use for that device.

If a device is using a lot more or a lot less than it normally does then the sentence says so, for
example: "On, using more than normal. Usually 11 W."

### The plug at the top, and the drawing beside the number

A plug popup can have two pictures. One is the painted plug at the top, set by `header_art: live` on the
popup. The other is a small drawing of the device beside the number, set by the `device_icon` key. The
popup can show both or only one of them.

| You want | Set |
|---|---|
| Both pictures | `header_art: live` on the popup. The example at the top of this page does this |
| Only the painted plug | `header_art: live` on the popup and `icon_in_header: true` on the plug card |
| Only a drawing at the top | Leave out `header_art`, set `icon_in_header: true` and choose the drawing with the popup's `icon` key, such as `lamp:access-point` |

In the last of these the drawing at the top comes from the popup's `icon` key and not from the
`device_icon` key. It still lights up with the device.

The `device_icon` key has four drawings: `plug`, `access-point`, `modem` and `string-lights`. Parts of
them light up while the device is using power.

<p align="center">
  <img src="../images/plug-drawings.png" alt="The four drawings beside the number: a plug, an access point, a modem and string lights" width="560">
</p>

### You need

- A smart plug. Home Assistant shows it as a `switch` entity, such as `switch.coffee_machine`.
- Optional: the plug's own power sensor (watts) and energy sensor (kWh). A plug that measures its energy
  use has both of them as extra entities on the same device, such as `sensor.coffee_machine_power`.
- Home Assistant's long-term statistics for the power sensor, for "Last 7 days" and "usual".

> [!IMPORTANT]
> Home Assistant only keeps long-term statistics for a power sensor that has a `state_class` of
> `measurement`. Without them the popup doesn't show "usual", "Today, so far" or "Last 7 days".

### Quick start

See [Putting it together](#putting-it-together).

### More options

<details>
<summary>All the options</summary>

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `entity` | switch entity | required | The plug's switch |
| `power_sensor` | sensor entity | none | The power now, in watts |
| `energy_sensor` | sensor entity | none | The total energy, in kWh, for "since fitted" |
| `accent` | color | `90,150,245` | The plug's color. Use the color of its row |
| `device_icon` | choice | `plug` | The drawing beside the number: `plug`, `access-point`, `modem` or `string-lights`. Hidden when `icon_in_header` is `true` |
| `icon_in_header` | true / false | `false` | `true` hides the drawing beside the number. Without `header_art` the popup's `icon` at the top lights up with the device. With `header_art: live` the painted plug stays at the top. See [the two pictures](#the-plug-at-the-top-and-the-drawing-beside-the-number) |
| `active_watts` | number | `1` | The watts at which the device counts as in use |
| `usual_tolerance` | number, 0 to 1 | `0.2` | How far from the weekly average still counts as "the normal amount" (0.2 is 20%) |
| `power_graph`, `usage_graph` | card | none | Any card for the bottom of the popup |

</details>

### Without the extras

Without the `power_sensor` key the number shows "--", the drawing follows the switch and there is no
"usual" sentence. Without the `energy_sensor` key there is no "since fitted" total. Until Home Assistant
has some history for the plug the sentence only says "On, using power."

## Ask before turning off

Some devices shouldn't be switched off by accident, like the router. With `confirm_off: true` on the
row a tap on its toggle asks for confirmation. It doesn't ask when the device is turned back on.

```yaml
- type: custom:lamplight-row
  kind: toggle
  entity: switch.router
  accent: cornflower
  confirm_off:
    title: Turn off the router?
    text: The Wi-Fi goes off for the whole house.
```

<p align="center">
  <img src="../images/plug-confirm.png" alt="A dialog asking "Turn off the router?", with the buttons Keep it on and Turn off" width="375">
</p>

"Keep it on" is already selected. The device also stays on if you tap outside the box or use your
phone's back gesture.

## Tips

- The amber glow is the same in every room so a plug that is on always looks the same. The row and
  the popup header still use your `accent`.
