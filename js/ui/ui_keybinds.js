// ============================================================================
// js/ui/ui_keybinds.js — Single-Source Keybind Registry for HUD, Controls Menu & Quick Help
// ============================================================================
window.KK = window.KK || {};

(function () {
  KK.KEYBIND_CATEGORIES = [
    { id: "driving",  label: "Driving & Drivetrain", icon: "car" },
    { id: "military", label: "Military & Combat",    icon: "tank" },
    { id: "aviation", label: "Aviation & Flight",    icon: "plane" },
    { id: "naval",    label: "Naval & Vessel Helm",  icon: "boat" },
    { id: "onfoot",   label: "On-Foot & Interaction",icon: "foot" },
    { id: "menus",    label: "Camera & Interface",   icon: "monitor" }
  ];

  KK.KEYBINDS = [
    // Driving & Drivetrain
    { id: "drive",      cat: "driving",  keys: ["W", "A", "S", "D"], label: "Drive / Steer",             desc: "Accelerate, brake/reverse, and steer ground vehicles" },
    { id: "handbrake",  cat: "driving",  keys: ["SPACE"],            label: "Handbrake / Drift",         desc: "Lock rear wheels for tight turns or drifts" },
    { id: "shift",      cat: "driving",  keys: ["Q", "E"],           label: "Manual Gear Down / Up",     desc: "Shift gears when manual gearbox is enabled" },
    { id: "gearbox",    cat: "driving",  keys: ["4"],                label: "Auto / Manual Gearbox",     desc: "Toggle automatic vs. manual transmission" },
    { id: "ignition",   cat: "driving",  keys: ["I"],                label: "Engine Ignition",           desc: "Start or shut off vehicle engine" },
    { id: "park",       cat: "driving",  keys: ["P"],                label: "Parking Brake",             desc: "Engage hill-hold parking brake" },
    { id: "drivemode",  cat: "driving",  keys: ["V"],                label: "Transfer Case",             desc: "Cycle 2H / 4H / 4L drivetrain modes" },
    { id: "difflocks",  cat: "driving",  keys: ["2", "3"],           label: "Front / Rear Diff Locks",   desc: "Lock differentials for deep mud and rock crawling" },
    { id: "lights",     cat: "driving",  keys: ["L"],                label: "Headlights",                desc: "Toggle primary headlights / nav lights" },
    { id: "roof_light", cat: "driving",  keys: ["K"],                label: "Roof Light / Searchlight",  desc: "Toggle auxiliary roof lightbar or vessel spotlight" },
    { id: "horn",       cat: "driving",  keys: ["H"],                label: "Horn / Foghorn",            desc: "Sound vehicle horn or ship foghorn" },
    { id: "wipers",     cat: "driving",  keys: ["B"],                label: "Windshield Wipers",         desc: "Clear rain, snow, and mud in cockpit view" },
    { id: "snorkel",    cat: "driving",  keys: ["6"],                label: "Deploy / Stow Snorkel",     desc: "Toggle wading snorkel on supported rigs" },
    { id: "winch",      cat: "driving",  keys: ["T", "Y"],           label: "Aim Winch / Cut Cable",     desc: "Attach & reel winch (Shift+T slack) or cut cable" },
    { id: "flip",       cat: "driving",  keys: ["U"],                label: "Flip Overturned Rig",       desc: "Jack-recover a rolled vehicle upright" },
    { id: "trailer",    cat: "driving",  keys: ["1", "5"],           label: "Hitch Trailer / Hoist",     desc: "Attach trailer or operate car-carrier ramp" },
    { id: "radio",      cat: "driving",  keys: ["."],                label: "Cycle Radio Station",       desc: "Switch Oblast FM radio channels" },

    // Military & Combat
    { id: "fire_main",  cat: "military", keys: ["LMB"],              label: "Fire Primary Weapon",       desc: "Fire cannon, rockets, Quad-23mm, or KPVT" },
    { id: "gunner_ads", cat: "military", keys: ["RMB"],              label: "Gunner Scope (Hold)",       desc: "360° turret-mounted optical/digital gunner sight" },
    { id: "turret_lock",cat: "military", keys: ["MMB"],              label: "Freeze / Unlock Turret",    desc: "Lock turret aim while orbiting camera freely" },
    { id: "shell_mode", cat: "military", keys: ["R"],                label: "Switch Shell / Strap Cargo",desc: "Cycle ammunition type (or strap cargo on trucks)" },
    { id: "sec_mg",     cat: "military", keys: ["SHIFT"],            label: "Secondary Roof MG (Hold)",  desc: "Fire coaxial / 14.5mm roof MG or 40mm AutoKanone" },
    { id: "optics",     cat: "military", keys: ["Z"],                label: "Cycle Night / FLIR Optics", desc: "Switch Day / FLIR Thermal / Green or Crimson NVD" },
    { id: "smoke_aps",  cat: "military", keys: ["G"],                label: "Smoke / Radar / APS / Race",desc: "Deploy 81mm smoke, toggle Shilka radar, APS, or Race GO" },
    { id: "xray",       cat: "military", keys: ["X"],                label: "Live 3D X-Ray (Hold)",      desc: "Inspect internal mechanical modules & autoloader" },
    { id: "armor_view", cat: "military", keys: [";"],                label: "Armor Viewer",              desc: "Toggle true silhouette armor thickness raycast" },
    { id: "fcs",        cat: "military", keys: ["`"],                label: "Laser Rangefinder / FCS",   desc: "Toggle digital FCS lead pip & Laser Warning Receiver" },

    // Aviation & Flight
    { id: "flt_thr",    cat: "aviation", keys: ["W", "S"],           label: "Throttle / WEP",            desc: "Control engine thrust & WEP afterburner" },
    { id: "flt_stick",  cat: "aviation", keys: ["↑↓", "←→"],         label: "Pitch & Roll (Keyboard)",   desc: "Control elevator pitch and aileron bank (default)" },
    { id: "flt_mode",   cat: "aviation", keys: ["N"],                label: "Switch Keyboard / Mouse",   desc: "Toggle between Keyboard and War Thunder Mouse-Aim" },
    { id: "flt_freelook",cat:"aviation", keys: ["ALT"],              label: "Free-Look Camera (Hold)",   desc: "Look around cockpit/tail without turning aircraft" },
    { id: "flt_yaw",    cat: "aviation", keys: ["A", "D"],           label: "Rudder Yaw / Roll Override",desc: "Yaw on runway or defensive roll in Mouse-Aim" },
    { id: "flt_brake",  cat: "aviation", keys: ["SPACE"],            label: "Flaps / Airbrake / Wheel Brake", desc: "Cycle Combat/Takeoff/Landing flaps in air, or brake on runway" },
    { id: "flt_gear",   cat: "aviation", keys: ["G"],                label: "Landing Gear",              desc: "Raise or lower aircraft undercarriage" },
    { id: "flt_vtol",   cat: "aviation", keys: ["V"],                label: "VTOL Hover Mode",           desc: "Toggle vertical hover thrust (Falke-140 / F-205E)" },
    { id: "flt_wpn",    cat: "aviation", keys: ["1", "2", "3", "4", "5"], label: "Select Ordnance / Wheel", desc: "Switch Guns / AAM / AGM / Bombs / Rockets (or Scroll)" },
    { id: "flt_lock",   cat: "aviation", keys: ["SHIFT"],            label: "Radar Target Lock",         desc: "Acquire and track radar targets" },
    { id: "flt_flares", cat: "aviation", keys: ["B"],                label: "Deploy Countermeasures",    desc: "Release IR flare salvo against incoming missiles" },
    { id: "flt_smoke",  cat: "aviation", keys: [","],                label: "Aerobatic Smoke",           desc: "Toggle wingtip aerobatic smoke trail" },
    { id: "flt_eject",  cat: "aviation", keys: ["SHIFT+F"],          label: "Parachute Eject",           desc: "Mid-air ejection (or double-tap F)" },
    { id: "flt_card",   cat: "aviation", keys: ["H"],                label: "Flight Controls Card",      desc: "Show or hide compact military flight card" },

    // Naval & Vessel Helm
    { id: "nav_helm",   cat: "naval",    keys: ["W", "A", "S", "D"], label: "Vessel Throttle & Rudder",  desc: "Steer boats, Liberty ship, battleships, and hovercraft" },
    { id: "nav_fire",   cat: "naval",    keys: ["LMB"],              label: "Fire Deck Guns / Broadside",desc: "Fire selected naval battery (ripple salvo on battleships)" },
    { id: "nav_sight",  cat: "naval",    keys: ["RMB"],              label: "Director Sight (Hold)",     desc: "War Thunder naval binocular sight (Scroll to Zoom)" },
    { id: "nav_lock",   cat: "naval",    keys: ["SHIFT"],            label: "Radar Lock / FCS Track",    desc: "Cycle & auto-track radar targets with ballistic lead" },
    { id: "nav_wpn",    cat: "naval",    keys: ["N"],                label: "Switch Weapon Group",       desc: "Cycle Main Battery / Secondary / Anti-Air guns" },
    { id: "nav_shell",  cat: "naval",    keys: ["R"],                label: "Cycle Shell Type",          desc: "Switch HE / AP / HE-VT proximity flak ammunition" },
    { id: "nav_bilge",  cat: "naval",    keys: ["B"],                label: "Toggle Bilge Pumps",        desc: "Pump out compartment flooding from hull breaches" },
    { id: "nav_dcp",    cat: "naval",    keys: ["T"],                label: "Damage Control / Fire",     desc: "Extinguish deck fires and patch active hull breaches" },
    { id: "nav_xray",   cat: "naval",    keys: ["X", ";"],           label: "Ship X-Ray / Armor Viewer", desc: "Hold X for live internal X-Ray or press ; for Armor Viewer" },
    { id: "nav_anchor", cat: "naval",    keys: ["P"],                label: "Drop / Weigh Anchor",       desc: "Anchor vessel or dump hovercraft air cushion" },
    { id: "nav_ramp",   cat: "naval",    keys: ["U"],                label: "Barge Ramp / Deck Lock",    desc: "Lower or raise drive-on barge ramp (Serna / Zubr)" },
    { id: "nav_cruise", cat: "naval",    keys: ["7"],                label: "Naval Autopilot Cruise",    desc: "Maintain steady open-sea cruising speed" },
    { id: "nav_deck",   cat: "naval",    keys: ["SPACE"],            label: "Walk On Boat Deck",         desc: "Leave helm to walk deck and manage parked rigs" },
    { id: "nav_lights", cat: "naval",    keys: ["L", "K"],           label: "Nav Lights / Searchlight",  desc: "Toggle vessel navigation lights or bow spotlight" },

    // On-Foot & Interaction
    { id: "interact",   cat: "onfoot",   keys: ["F"],                label: "Universal Interact",        desc: "Enter/exit vehicles, Garage, Warehouse, Armory, Port, Hangar, Gas" },
    { id: "force_exit", cat: "onfoot",   keys: ["SHIFT+F"],          label: "Force Exit / Eject",        desc: "Bail out of vehicle or eject with parachute" },
    { id: "inventory",  cat: "onfoot",   keys: ["E"],                label: "On-Foot Inventory",         desc: "Equip firearms, medkits, flashlight, and gear" },
    { id: "shoot_ads",  cat: "onfoot",   keys: ["LMB", "RMB"],       label: "Shoot / Aim Down Sights",   desc: "Fire equipped weapon or aim down sights" },
    { id: "reload",     cat: "onfoot",   keys: ["R"],                label: "Reload Weapon",             desc: "Reload current firearm magazine" },
    { id: "crouch",     cat: "onfoot",   keys: ["C", "CTRL"],      label: "Crouch (Toggle / Hold)",  desc: "Lower profile, reduce weapon recoil & spread on foot" },
    { id: "emotes",     cat: "onfoot",   keys: ["B", "RMB"],       label: "Radial Emote Wheel",        desc: "Press [B] (or Right-Click unarmed) on foot for 6-slice emotes" },

    // Camera & Interface
    { id: "camera",     cat: "menus",    keys: ["C"],                label: "Cycle Camera View",         desc: "Chase / Hood / Convoy / First-Person Cockpit (Scroll to Zoom)" },
    { id: "map",        cat: "menus",    keys: ["M"],                label: "200km Tactical Map",        desc: "Open full-screen archipelago GPS map" },
    { id: "contracts",  cat: "menus",    keys: ["J"],                label: "Contracts & Convoys",       desc: "Open freight dispatch & shared LAN convoys" },
    { id: "options",    cat: "menus",    keys: ["O"],                label: "Command Center / Options",  desc: "Settings, Controls, World Sandbox, Ranks & Guide" },
    { id: "players",    cat: "menus",    keys: ["TAB"],              label: "Online Players & Lobby",    desc: "Inspect players, friends list & cash transfers" },
    { id: "chat",       cat: "menus",    keys: ["ENTER"],            label: "LAN Radio Chat",            desc: "Focus radio chat input or advance tutorial tip" },
    { id: "photo",      cat: "menus",    keys: ["F8"],               label: "Clean Photo Mode",          desc: "Hide all HUD elements for clean screenshots" },
    { id: "snap",       cat: "menus",    keys: ["F9"],               label: "Instant PNG Screenshot",    desc: "Capture high-res PNG snapshot immediately" },
    { id: "perf_rec",   cat: "menus",    keys: ["F2"],               label: "Perf Flight Recorder",      desc: "Press once to record FPS/CPU/GPU log; press again to download" },
    { id: "perf",       cat: "menus",    keys: ["F3"],               label: "Performance Monitor",       desc: "Toggle FPS & draw-call telemetry overlay" },
    { id: "close",      cat: "menus",    keys: ["ESC"],              label: "Close Active Overlay",      desc: "Dismiss open modal, map, or popover" }
  ];

  KK.getActiveControlCategory = function (game) {
    if (!game) return "driving";
    if (game.planes && game.planes.activePlane) return "aviation";
    if (game.boats && game.boats.activeBoat) return "naval";
    if (game.onFoot) return "onfoot";
    if (game.vehicle && game.vehicle.spec && (game.vehicle.spec.isTracked || game.vehicle.spec.turret || game.vehicle.spec.military)) return "military";
    return "driving";
  };

  KK.searchKeybinds = function (query, category) {
    const q = String(query || "").trim().toLowerCase();
    return KK.KEYBINDS.filter((kb) => {
      if (category && category !== "all" && kb.cat !== category) return false;
      if (!q) return true;
      const hay = `${kb.label} ${kb.desc} ${kb.keys.join(" ")} ${kb.cat}`.toLowerCase();
      return hay.includes(q);
    });
  };
})();
