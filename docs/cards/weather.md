# Weather

`lamplight-weather` · `lamplight-day`

A weather card with a painted sky that changes with the weather and the sun. Its Today popup shows the
whole day.

[← Back to the README](../../README.md)

<p align="center">
  <img src="../images/weather-day.png" alt="The weather card on a sunny day at noon" width="400">
  <img src="../images/weather-golden.png" alt="The weather card at golden hour, with clouds lit from below" width="400">
  <img src="../images/weather-rain.png" alt="The weather card in the rain, with the rain chart for the hours ahead" width="400">
  <img src="../images/weather-night.png" alt="The weather card on a clear night, with the moon and a few stars" width="400">
</p>

## lamplight-weather

### What it does

The top of the card is a sky. It shows the current weather (clear, cloudy, rain, snow, fog and more) in
the light of the time of day. Noon is bright, sunset is golden, twilight is deep blue and a clear
night has stars. As the sun moves the clouds keep their shape and their colors change little by little.
The card fades to a new sky when the weather changes or the next light takes over.

Below the sky the card shows:

- The current temperature and weather in plain words. The feels-like temperature is added when it's
  2 degrees or more away from the actual temperature.
- The next four hours, each with a temperature and a weather picture.
- One line about the hours ahead. Rain takes priority, for example "Dry until 15:00 · rain, 60%". On a
  dry day the line shows a strong wind, a high UV level or the time of the next sunrise or sunset.
- A rain chart once the chance of rain reaches 40% in the next 12 hours.
- Any weather warning in the color of its level.

### You need

- A weather entity with an hourly forecast. Most weather integrations have one.
- Optional: warning, wind gust, feels-like and UV sensors. See
  [Weather sensors](../weather-sensors.md).

### Quick start

```yaml
type: custom:lamplight-weather
entity: weather.home
```

This card is already a panel so don't put it inside a `lamplight-panel`.

### Open the Today popup with a tap

By default a tap opens Home Assistant's own weather details. To open the Today popup instead add a
`tap_action` and put a Today popup on the same view:

```yaml
- type: custom:lamplight-weather
  entity: weather.home
  tap_action:
    action: navigate
    navigation_path: '#today'
- type: custom:lamplight-popup
  hash: '#today'
  title: Today
  icon: 'lamp-arc:sun.sun'
  accent: honey
  cards:
    - type: custom:lamplight-day
      entity: weather.home
```

The `lamp-arc` icon draws the path of the sun across the day at the top of the popup.

### More options

<details>
<summary>All the options</summary>

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `entity` | weather entity | required | The weather entity |
| `sun_entity` | sun entity | `sun.sun` | The sun, for the sky's light, sunrise and sunset |
| `warning_sensor` | sensor entity | none | The weather warning. Without it there is no warning strip |
| `warning_count_sensor` | sensor entity | none | How many warnings there are |
| `warning_start_sensor`, `warning_end_sensor` | sensor entity | none | When the warning starts and ends |
| `gust_sensor` | sensor entity | none | Wind gusts, for a weather entity that doesn't have its own gust speed |
| `feels_like_sensor` | sensor entity | none | The feels-like temperature |
| `feels_like_gap` | number | `2` °C (`3.6` °F) | How far the feels-like temperature has to be from the actual temperature before the card shows it. A number without a unit, such as `3`. In your system units |
| `rain_bands` | list of three numbers: `[light, moderate, heavy]` | `[0.2, 1, 4]` mm (about `[0.008, 0.04, 0.16]` in) | Rain in an hour that counts as light, moderate and heavy. Below the light number it's "a trace". In your system units |
| `uv_sensor` | sensor entity | none | The UV index |
| `outlook_hours` | number | `12` | How far ahead the rain line and the rain chart look, in hours |
| `rain_ribbon_threshold` | number, 0 to 100 | `40` | The chance of rain in % that shows the rain chart |
| `forecast_slots` | number | `4` | How many hours the row at the bottom shows |
| `forecast_type` | choice | `hourly` | Which of the weather entity's forecasts to read. The card is made for the hourly one so leave this at `hourly` |
| `show_current` | true / false | `true` | `false` hides the current weather, with the temperature and the summary line. The card then only has the hours ahead, the rain chart and the warning strip |
| `show_forecast` | true / false | `true` | `false` hides the hours ahead and the rain chart. The current weather and the warning strip stay. `show_current` and `show_forecast` can't both be `false` |
| `sky_style` | choice | `plates` | `plates` (painted pictures), `painted` (drawn by the card) or `classic` (a plain gradient) |
| `plate_folder`, `mask_folder` | folder path | in `lamplight-sky/` | The folders with the sky pictures. Only needed if you move them. A `plate_folder` can also have just the 28 original pictures |
| `hide_ha_title` | true / false | `false` | `true` hides Home Assistant's own view title |
| `smooth_gradient` | true / false | `true` | A fine grain over the sky, so that it fades smoothly without visible stripes. `false` removes it |
| `tap_action` | [action](../option-types.md#actions) | open the weather details | What a tap does |

See the [Weather sensors](../weather-sensors.md) page for the sensors and their formats.

<p align="center">
  <img src="../images/weather-warning.png" alt="The weather card with a yellow wind warning" width="300">
  <img src="../images/weather-rain.png" alt="The weather card in the rain, with the rain chart for the hours ahead" width="300">
</p>

</details>

### Without the extras

| Without | The card shows |
|---|---|
| `warning_sensor` | No warning strip |
| `warning_start_sensor`, `warning_end_sensor` | The warning without its times |
| `gust_sensor` | The gust from the weather entity, if it has one |
| `feels_like_sensor` | No feels-like temperature |
| `uv_sensor` | No UV line |
| The `lamplight-sky/` folder | A sky drawn by the card itself (`painted`) |

### About the sky pictures

The painted sky pictures were made with an AI image generator (ChatGPT) and then cut to size. There are
28 of them, for seven kinds of weather in four different lights. Another 42 are copies in the colors of
the light before or after, made by a script. They're used around sunrise and sunset. With `sky_style: painted` the card
doesn't use them and draws the sky itself.

## lamplight-day

### What it does

This is the body of the Today popup. From top to bottom it shows:

- The day and date with today's high and low.
- One sentence about the day, such as "A dry, bright day, up to 21° around 15:00".
- Sunrise and sunset.
- The day in parts: this morning, this afternoon, this evening and overnight, each with its weather.
- One timeline of the hours ahead, with rain marked.
- The weather warning with when it starts and how long it lasts.

The day below has a cold start, heavy rain and strong gusts through the middle of the day, a short dry
spell and a clear, frosty night. The rain has its own chart and an hour-by-hour breakdown.

<p align="center">
  <img src="../images/today-rain.png" alt="The Today popup on a wet and windy day: a rain chart, heavy rain from 11:00 to 15:00 shown hour by hour, gusts to 62 km/h, and a frosty night" width="375">
</p>

On a day of showers, a single hour without rain doesn't start a new period. The line under the chart says
"Rain on and off" and gives the heaviest hour and the dry hours. If the rain lasts for more than six hours then the
timeline has a row for every three hours instead of every hour. Each row shows the highest chance of rain and the
largest amount in one hour.

After dark the popup shows tomorrow. The moon replaces the sun on the arc. The timeline starts
with the night. It shows how cold it gets and whether it stays clear. Then it continues with the next day.

<p align="center">
  <img src="../images/today-night.png" alt="The Today popup at night, titled Tomorrow: the moon on the arc, the night and the next day in one sentence, and a timeline from tonight into tomorrow" width="375">
</p>

### You need

- The same weather entity as the weather card.
- Optional: the same warning sensors.

### Quick start

See [Open the Today popup with a tap](#open-the-today-popup-with-a-tap).

### More options

<details>
<summary>All the options</summary>

| Key | [Type](../option-types.md) | Default | What it does |
|---|---|---|---|
| `entity` | weather entity | required | The weather entity |
| `sun_entity` | sun entity | `sun.sun` | The sun, for sunrise and sunset |
| `warning_sensor`, `warning_count_sensor` | sensor entity | none | The weather warning and how many there are |
| `warning_start_sensor`, `warning_end_sensor` | sensor entity | none | When the warning starts and ends. With both the timeline marks the hours it covers |
| `forecast_type` | choice | `hourly` | Which of the weather entity's forecasts to read. The card is made for the hourly one so leave this at `hourly` |
| `feels_like_gap` | number | `2` °C (`3.6` °F) | How far the feels-like temperature has to be from the actual temperature before the popup shows it. A number without a unit, such as `3`. In your system units |
| `rain_bands` | list of three numbers: `[light, moderate, heavy]` | `[0.2, 1, 4]` mm (about `[0.008, 0.04, 0.16]` in) | Rain in an hour that counts as light, moderate and heavy. Below the light number it's "a trace". In your system units |

</details>

### Without the extras

Without the `warning_sensor` key there is no warning block. Without the start and end sensors the
warning is shown without its times.

### A title that changes through the day

In the evening the popup shows tomorrow so a fixed title like "Today" is no longer correct. A popup's `title`
can be a template that changes with the time:

```yaml
- type: custom:lamplight-popup
  hash: '#today'
  title: >-
    {{ 'The day ahead' if now().hour < 13
       else ('Tomorrow' if now().hour >= 19 or is_state('sun.sun', 'below_horizon')
       else 'Later today') }}
  icon: 'lamp-arc:sun.sun'
  accent: honey
  cards:
    - type: custom:lamplight-day
      entity: weather.home
```

The title is "The day ahead" in the morning and "Later today" in the afternoon. From 7 in the
evening, or once the sun has set, it's "Tomorrow". Home Assistant updates the title during the day.

### Tips

- Use the same sensors for the weather card and the Today popup so that both show the same information.
- Forecasts change during the day. The popup updates when the forecast does.
