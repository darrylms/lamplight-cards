# Heating schedules

[← Climate systems](README.md) · [← Back to the README](../../README.md)

A heating schedule sets a different temperature for different times, for example 20° in the evening and 17° at night. The
Lamplight cards don't run a schedule themselves because a card only works while the dashboard is open. The schedule runs in the
thermostat or in Home Assistant and the cards show what it's doing.

There are three ways to set one up:

| You have | Use |
|---|---|
| A thermostat with a schedule in its own app | [Its own schedule](#a-thermostat-with-its-own-schedule) |
| A thermostat or TRVs without one | [A schedule helper](#a-schedule-in-home-assistant), built into Home Assistant |
| A lot of rooms or a week with many different times | [Schedule editors](#schedule-editors) |

Only use one of them for each thermostat. Two schedules on the same device keep changing each other's target.

## A thermostat with its own schedule

Hive, Tado, evohome and many others have a schedule of their own, which is set in the manufacturer's app. It keeps running when Home
Assistant isn't running.

The cards don't need any extra config:

<p align="center">
  <img src="../images/schedule-own.png" alt="Two Heating panels, one with a small clock beside set to 20° and one that says Mode Boost, and the popup with its settings open and the buttons Schedule, On, Off and Boost" width="720">
</p>

- While the thermostat follows its schedule there's a small clock beside the target, like on the first panel.
- When it doesn't follow the schedule, the clock is hidden and the panel says why: "Mode Boost" or "Mode Away".
- The popup has a "Schedule" button to go back to the schedule.

The cards read this from the thermostat's `auto` mode. A thermostat without that mode has no clock and no button.

### Manual changes to the target

The − and + also work while a schedule runs. The thermostat decides how long the new target lasts. Some keep it until the next
change in the schedule and others until it's cancelled. The manufacturer's app may have a setting for this.

This is what some integrations do:

| Manufacturer or model | A new target lasts |
|---|---|
| evohome | Until the next change in the schedule |
| Tado | What you set in the integration's options: until the next change in the schedule, until you cancel it, or what the Tado app says. Normally it's the Tado app |
| Vaillant | For a number of hours that you set in the integration's options. Vaillant calls it quick veto |
| Netatmo | 2 hours |
| Schluter | Until you go back to the schedule on the thermostat |

The card can't show when the change ends.

## A schedule in Home Assistant

If the thermostat has no schedule then Home Assistant can run one for it. This needs a schedule helper with the times and
temperatures and a short automation that sends them to the thermostat.

### 1. Make the schedule

1. Go to **Settings > Devices & services > Helpers**.
2. Select **Create helper**, then **Schedule**. Call it "Heating".
3. Drag over the hours when you want the house warm. Each block is one temperature.
4. Press a block and put the temperature in **Additional data**:

```yaml
temperature: 20
```

Do this for every block. Two blocks can touch, for example to change directly from 19° to 21°. The night doesn't need a block
because the automation sets the temperature between the blocks.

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

The `16` is the temperature between the blocks. Change it to the one you want.

For more than one room use a list for `entity_id`. If the rooms need different times then make a schedule and an
automation for each.

### What the cards show

The target on the cards changes when a new block starts. A change by hand lasts until the next block starts or the current one
ends.

There is no clock beside the target because the thermostat itself has no schedule.

### Add an Away button

This is for a home with [zones](quick-start.md#heating-zones) or
[heating room by room](quick-start.md#heating-room-by-room). Those popups can show the house modes as buttons.

Make a **Dropdown** helper called "House mode" with the options `schedule` and `away`. Add it to both house cards:

```yaml
modes: input_select.house_mode
```

Then change the automation so that it uses the helper too:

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

The "Away" button in the popup then sets every room to 15° and the panel says "Mode Away". The "Schedule" button sets the rooms
back to the temperature in the schedule.

## Schedule editors

The helper works well for a few blocks a day. For more than that, the community has made tools with a full schedule editor.
Two of them are:

- [Scheduler](https://github.com/nielsfaber/scheduler-component), with
  [its own card](https://github.com/nielsfaber/scheduler-card). It can switch almost anything and not only heating.
- [Climate Scheduler](https://community.home-assistant.io/t/climate-scheduler/955912), which is only for heating and
  cooling.

They change the target of the same `climate` entity so the Lamplight cards show it as usual. They haven't been tested together
with Lamplight.
