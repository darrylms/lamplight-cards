// The built-in device profiles, one for each integration that needs one.
// Written by lamplight-build/tools/device_profiles.py from devices/profiles.yaml, which says where each
// fact comes from. Do not edit by hand. 04c-devices.js reads it.
const LAMP_DEVICE_PROFILES = {
  "advantage_air": {"presets": {"usual": ["MyZone", "MyTemp", "MyAuto"]}},
  "airtouch4": {"target": {"fan_only": "set"}},
  "airtouch5": {"fan": {"auto": ["auto", "intelligent auto"]}},
  "tado": {"target": {"auto": "none", "fan_only": "none"}}
};
