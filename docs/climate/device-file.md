# The device file

[← Climate systems](README.md) · [← Back to the README](../../README.md)

Home Assistant reports what an air conditioner can do and the cards read it from there. For most units that's enough and
this page isn't needed. In rare cases a device does not accurately report its modes. The device file corrects how the cards
show it.

Some details aren't reported, for example if the unit uses its target in Dry or if "intelligent auto" is an automatic fan
speed. The cards have these details for Tado, AirTouch 4, AirTouch 5 and Advantage Air. For any other unit they use a default.
If the default is wrong for your unit then it can be corrected here.

## Which devices it applies to

The device file applies to `climate` entities that work as an air conditioner:

- an air conditioner, including one that's controlled by infrared
- a heat pump in a room that has a fan speed, a swing, Dry or Fan only
- the unit in a ducted system
- a `climate` entity that's set as a room's `fan`

It doesn't change how the cards show a house thermostat, a boiler, a TRV, a heating zone, the hot water or a `fan` entity. On this
page a unit is any device in the list above.

## Correct one unit in the card

Put the correction in the `air` entry:

```yaml
air:
  entity: climate.bedroom_air_conditioner
  target: { dry: none }
```

This hides the target while the unit is in Dry. The same lines are needed on each card that shows the unit. The device file
puts them in one place for all the cards.

## Quick start

1. Create `lamplight-devices.json` in the `www` folder of your Home Assistant configuration:

   ```json
   {
     "devices": [
       {
         "match": { "entity": "climate.bedroom_air_conditioner" },
         "target": { "dry": "none" }
       }
     ]
   }
   ```

2. Open your dashboard and select the pencil. Then select the three dots and **Raw configuration editor**.
3. Add these lines at the very top, above `views:`

   ```yaml
   lamplight:
     climate:
       devices: /local/lamplight-devices.json
   ```

4. Save and reload your browser.

Create the file before you add the lines. If the browser looks for the file before it exists then it can remember for a month
that it's missing.

Each dashboard needs its own `lamplight:` lines. They can all use the same file. Some
[climate settings](../cards/climate.md#settings-for-the-whole-dashboard) can be set in the same place.

In the betas before 1.2.0-beta.5 the `devices` key was directly under `lamplight:`. Move it under `climate:` if you have it there.

## Which units a rule is for

The `match` key identifies the units. Every key in it has to match.

| Key | It matches |
|---|---|
| `entity` | One entity |
| `platform` | The integration, like `daikin` or `mqtt` |
| `manufacturer`, `model`, `sw_version` | What the device's page in Home Assistant says |

When more than one rule matches a unit they all apply. If they disagree then the more specific rule takes priority. This allows
one rule for all your units and another for a unit that's different.

## What you can change

| Key | What it does |
|---|---|
| `like` | Starts from a built-in rule: `tado`, `airtouch4`, `airtouch5` or `advantage_air`. For one of these units with a different integration |
| `target` | What the target does in each mode. `set`: the unit works towards it. `stop`: the unit stops there. `none`: the unit doesn't use it, so the card hides it |
| `controls` | `fan`, `swing` or `preset`. `false` hides it. A list of modes shows it only in those |
| `fan` | `order`: the speeds from slow to fast. `auto`: the speeds that are automatic |
| `presets` | `usual`: the presets that count as normal. They aren't shown while Settings is closed |

The modes for `target` are `heat`, `cool`, `heat_cool`, `auto`, `dry` and `fan_only`. Without a rule, Dry is
`stop`, Fan only is `none` and the rest are `set`.

This example has two rules:

```json
{
  "devices": [
    {
      "match": { "platform": "mqtt", "model": "AC-100" },
      "like": "tado",
      "fan": { "order": ["quiet", "low", "mid", "high"], "auto": ["auto"] },
      "controls": { "swing": false }
    },
    {
      "match": { "entity": "climate.study_air_conditioner" },
      "controls": { "fan": ["cool", "fan_only"] },
      "presets": { "usual": ["Quiet"] }
    }
  ]
}
```

## Which setting takes priority

If the same setting is in more than one place then the first of these takes priority:

1. the `air` entry in the card
2. your device file
3. what the unit currently reports
4. the built-in list

## If it doesn't work

Open the browser's console (F12 on most computers). A mistake in the file is shown there as a line that starts
with "Lamplight: the device file". It identifies the rule and the part that's wrong. The cards skip that rule and use the
others.

For a mistake in a card's own `air` entry the card shows the error.
