# Heating schedules

[← Heating and air conditioning](README.md) · [← Back to the README](../../README.md)

Do you want 20° in the evening and 17° at night? The Lamplight cards don't run a schedule themselves. A card only
works while someone has the dashboard open, and nobody does at half past six in the morning. So the schedule lives in your
thermostat or in Home Assistant, and the cards show you what it's doing.

There are three ways to set one up:

| You have | Use |
|---|---|
| A thermostat with a schedule in its own app | [Its own schedule](#a-thermostat-with-its-own-schedule) |
| A thermostat or TRVs without one | [A schedule helper](#a-schedule-in-home-assistant), built into Home Assistant |
| A lot of rooms or a week that's hard to describe | [An add-on](#an-add-on) |

Pick one per thermostat. Two schedules on the same device will keep changing each other's target.

## A thermostat with its own schedule

Hive, Tado, evohome and many others keep a schedule of their own. Set it in the maker's app and leave it there. It
carries on even when Home Assistant is down.

There's nothing to add to your cards:

<p align="center">
  <img src="../images/schedule-own.png" alt="Two Heating panels, one with a small clock beside set to 20° and one that says Mode Boost, and the popup with the open Heating settings box and its buttons Schedule, On, Off and Boost" width="720">
</p>

- While the thermostat follows its schedule there's a small clock beside the target, like on the first panel.
- When it doesn't, the clock goes away and you see why: "Mode Boost" or "Mode Away".
- The popup has a "Schedule" button. Press it to go back to the schedule.

The cards know this from the thermostat's `auto` mode. If yours doesn't have one, you won't see the clock or the
button.

### If you change the target by hand

You can always use − and +. How long the new target lasts is up to your thermostat. Some keep it until the next change
in the schedule and others until you cancel it. Look for a setting in the maker's app.

This is what some integrations do:

| Make | A new target lasts |
|---|---|
| evohome | Until the next change in the schedule |
| Tado | What you set in the integration's options: until the next change in the schedule, until you cancel it, or what the Tado app says. Normally it's the Tado app |
| Vaillant | For a number of hours that you set in the integration's options. Vaillant calls it quick veto |
| Netatmo | 2 hours |
| Schluter | Until you go back to the schedule on the thermostat |

The card can't tell you when your change runs out.

## A schedule in Home Assistant

If your thermostat has no schedule, Home Assistant can keep one for it. You need a schedule helper, which holds the times and
temperatures, and a short automation that passes them on.

### 1. Make the schedule

1. Go to **Settings > Devices & services > Helpers**.
2. Select **Create helper**, then **Schedule**. Call it "Heating".
3. Drag over the hours when you want the house warm. Each block is one temperature.
4. Press a block and put the temperature in **Additional data**:

```yaml
temperature: 20
```

Do that for every block. Two blocks can touch, so you can go straight from 19° to 21°. You don't need any blocks for the
night. The automation takes care of the gaps.

### 2. Make the automation

Go to **Settings > Automations & scenes** and select **Create automation**, then **Create new automation**. Open the
menu in the top right corner and choose **Edit in YAML**. Paste this and change `climate.house` to your thermostat:

```yaml
alias: Heating schedule
triggers:
  - trigger: state
    entity_id: schedule.heating
    attribute: temperature
actions:
  - action: climate.set_temperature
    target:
      entity_id: climate.house
    data:
      temperature: "{{ state_attr('schedule.heating', 'temperature') | default(16, true) }}"
```

`16` is the temperature between the blocks. Pick your own.

For more than one room, give `entity_id` a list. If the rooms need different times, make a schedule and an
automation for each.

### What you'll see

The target on your cards changes when a new block starts. You can still turn it up by hand, and that lasts until the next
block starts or the current one ends. There's nothing to cancel.

You won't see the clock, because the thermostat itself doesn't know there's a schedule.

### Add an Away button

This is for a home with [zones](quick-starts.md#heating-zones) or
[heating room by room](quick-starts.md#heating-room-by-room). Those popups can show your house modes as buttons.

Make a **Dropdown** helper called "House mode" with the options `schedule` and `away`. Add it to both house cards:

```yaml
modes: input_select.house_mode
```

Then let the automation look at it too:

```yaml
alias: Heating schedule
triggers:
  - trigger: state
    entity_id: schedule.heating
    attribute: temperature
  - trigger: state
    entity_id: input_select.house_mode
    to: null
actions:
  - action: climate.set_temperature
    target:
      entity_id:
        - climate.kitchen
        - climate.dining_room
        - climate.office
    data:
      temperature: >-
        {% if is_state('input_select.house_mode', 'away') %}
          15
        {% else %}
          {{ state_attr('schedule.heating', 'temperature') | default(16, true) }}
        {% endif %}
```

Press "Away" in the popup and every room drops to 15°. The panel says "Mode Away" so you don't forget. Press "Schedule" and
the rooms go back to whatever the schedule says at that moment.

## An add-on

The helper is fine for a few blocks a day. For more than that, the community has made tools with a proper
schedule editor. These two are well known:

- [Scheduler](https://github.com/nielsfaber/scheduler-component), with
  [its own card](https://github.com/nielsfaber/scheduler-card). It can switch almost anything, not just heating.
- [Climate Scheduler](https://community.home-assistant.io/t/climate-scheduler/955912), which is only for heating and
  cooling.

They change the target of the same `climate` entity, so your Lamplight cards show it as usual. We haven't tested them
together with Lamplight.
