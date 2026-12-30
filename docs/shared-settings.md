# Settings for the whole dashboard

[← Back to the README](../README.md)

Some settings are usually the same on every card. They can be set once at the top of the dashboard's config, under `lamplight:`, so
that they don't have to be repeated. At the moment these are settings for the [climate cards](climate/README.md).

## How to set them

1. Open your dashboard and select the pencil. Then select the three dots and **Raw configuration editor**.
2. Add these lines at the very top, above `views:`

   ```yaml
   lamplight:
     climate:
       comfort_range: [20, 27]
       outside: sensor.outside_temperature
   ```

3. Save.

## Climate

These keys go under `climate:`

| Key | Cards that use it |
|---|---|
| `comfort_range`, `damp_range`, `dry_below`, `comfort_words` | `lamplight-climate`, `lamplight-climate-detail` |
| `heating_color`, `cooling_color` | Every climate card |
| `send_delay_ms` | The cards with controls: `lamplight-climate-detail`, `lamplight-climate-controls`, `lamplight-house-climate-detail` and `lamplight-house-climate` |
| `open_window_minutes` | `lamplight-climate-detail`, `lamplight-climate-controls` |
| `outside`, `outside_line`, `daylight`, `humidity_chart` | `lamplight-climate-detail` |
| `devices` | Every card that shows an air conditioner or a room's heat pump. This is the path to a [device file](climate/device-file.md) and can only be set here |

The card pages explain what each key does: [Room climate](cards/climate.md), [Climate controls](cards/climate-controls.md) and
[House climate](cards/house-climate.md).

### A different value in one room

If a room needs a different value, such as a warmer comfort range for a nursery, set the key on that room's cards. A key on a card
takes priority over the dashboard's. With `comfort_words` a card can change one word and keep the dashboard's other words. To
hide the outside temperature in one room, set `outside: false` on its card.

## Notes

Each dashboard needs its own `lamplight:` lines.

If a value isn't valid or a key is in the wrong place, the cards use the default and a warning appears in the browser's console.
