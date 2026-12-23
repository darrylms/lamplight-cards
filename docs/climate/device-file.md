# The device file

[← Heating and air conditioning](README.md) · [← Back to the README](../../README.md)

You probably don't need this page. The cards read what your air conditioner can do from Home Assistant, and for
most units that's enough.

But some things Home Assistant doesn't say. Does your unit use its target in Dry? Is "intelligent auto" a fan
speed or an automatic one? The cards know the answer for Tado, AirTouch 4, AirTouch 5 and Advantage Air. For
any other unit they make a sensible assumption. If that's wrong for yours, you can correct it here.

## Just one unit? Do it in the card

Put the correction right in the `air` entry:

```yaml
air:
  entity: climate.bedroom_air_conditioner
  target: { dry: none }
```

That hides the target while this unit is in Dry. You need the same lines on each card that shows the unit, and
that's where the file comes in.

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
     devices: /local/lamplight-devices.json
   ```

4. Save, then reload your browser.

Create the file before you add the lines. If the browser looks for it too early, it can remember for a month that
there's nothing there.

Each dashboard needs its own `lamplight:` lines. They can all point at the same file.

## Which units a rule is for

`match` picks the units. Every key you give has to fit.

| Key | It matches |
|---|---|
| `entity` | One entity |
| `platform` | The integration, like `daikin` or `mqtt` |
| `manufacturer`, `model`, `sw_version` | What the device's page in Home Assistant says |

When more than one rule fits a unit, they all count and the more exact one wins. So you can write one rule
for all your units and another for the odd one out.

## What you can change

| Key | What it does |
|---|---|
| `like` | Starts from a built-in one: `tado`, `airtouch4`, `airtouch5` or `advantage_air`. Handy if your unit reaches Home Assistant another way |
| `target` | What the target does in each mode. `set`: the unit works towards it. `stop`: the unit stops there. `none`: the unit doesn't use it, so the card hides it |
| `controls` | `fan`, `swing` or `preset`. `false` hides it. A list of modes shows it only in those |
| `fan` | `order`: the speeds from slow to fast. `auto`: the speeds that are automatic |
| `presets` | `usual`: the presets you'd call normal, so the closed settings box doesn't mention them |

The modes for `target` are `heat`, `cool`, `heat_cool`, `auto`, `dry` and `fan_only`. Without a rule, Dry is
`stop`, Fan only is `none` and the rest are `set`.

A bigger example:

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

## Who wins

If the same thing is said more than once, the first of these wins:

1. the `air` entry in the card
2. your device file
3. what the unit reports right now
4. the built-in list

## Is it not working?

Open the browser's console (F12 on most computers). A mistake in the file shows up there as a line that starts
with "Lamplight: the device file". It tells you which rule and which part. The cards skip that rule and carry on.

A mistake in a card's own `air` entry is easier to spot: the card shows the error.
