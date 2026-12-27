# Krasno-Kamenka Oblast v32.42.0 ONLINE — Open-World Sandbox

> **▶ [Play Instantly in Your Browser — https://silvercodertsl.github.io/krasno-kamenka/](https://silvercodertsl.github.io/krasno-kamenka/)**

A massive 200 km × 200 km browser-based open-world off-road driving, aviation, naval exploration, armored combat, firearms, Militsiya chase, and cryptid horror sandbox built with Three.js. Set across the Siberian frontier and an 11-island geopolitical archipelago, with zero-dependency WebSocket-over-TLS online multiplayer.

---

## Quick Start

Play immediately online at **[silvercodertsl.github.io/krasno-kamenka](https://silvercodertsl.github.io/krasno-kamenka/)**, or serve the folder locally with any static HTTP server (no build step required) and open `index.html` in a modern browser:

```bash
# Python 3
python -m http.server 8080

# or Node.js
npx serve .
```

### Core Controls
| Mode | Keybinds |
| :--- | :--- |
| **Driving** | `W/A/S/D` Drive/Steer · `Space` Handbrake · `P` Park · `V` 2H/4H/4L · `1` Trailer Hitch · `2/3` Front/Rear Diff Locks · `4` Auto/Manual · `I` Ignition · `T/Y` Winch/Cut · `U` Flip Rig · `X` 3D X-Ray |
| **Racetracks** | Drive into the cyan **Start Circle** & press `G` (or click **GO**) for a personal 5→1 launch countdown |
| **On-Foot & Combat** | `F` Interact · `Shift+F` Exit / Parachute Eject · `E` Inventory · `L` Flashlight · `LMB/RMB` Shoot / ADS · `R` Reload · `RMB` (unarmed) Emote Wheel |
| **Armor, AA & SAMs** | `LMB` Main Cannon / AA Gun / SAM · `Q` Launch Ground-to-Air SAM · `RMB` Gunner Sight (`Scroll` 2×–12× Zoom) · `R` Switch Ammo · `Shift` Air Radar Lock / Roof MG · `Z` FLIR/NVD · `G` Smoke / APS / AA Radar · `;` Protection Analysis · `` ` `` LRF/FCS · `MMB` Turret Freeze |
| **Aviation** | `Arrow Keys` / `Mouse` (`N` Switch KB/Mouse) · `Alt` Free-Look · `W/S` Throttle / WEP · `A/D` Rudder / Roll · `Space` Flaps / Airbrake · `G` Gear · `V` VTOL · `1-5` Guns/AAM/AGM/Bombs/Rockets · `B` Flares |
| **Naval** | `W/A/S/D` Helm · `LMB` Broadside / Missiles · `RMB` Naval Director Binoculars (`Scroll` 2×/4×/8× Zoom) · `Shift` Fire-Control Radar Lock (Crosshair-Priority) · `N` Switch Battery (Main / Secondary / AA) · `R` Switch Shells (HE / AP / VT) · `X` Naval X-Ray · `;` Armor Viewer · `B` Bilge Pump · `T` Damage Control · `U` Barge Ramp · `P` Anchor · `Space` Walk Deck · `G` Decoy Flare |
| **Camera & Menus** | `C` / `Scroll` Camera / Zoom (works for passengers too) · `M` Full-Screen 200 km Map · `J` Contracts · `O` Command Center · `TAB` Lobby · `F2` Perf Log · `F3` Perf HUD · `F8` Photo Mode · `F9` Screenshot |

---

## What's New in v32.42.0 ONLINE — 6 New Anti-Air / SAM Vehicles & Amphibious Landkreuzer P.1000 "Ratte"

- **Starter & Mid-Tier Ground Anti-Air Fleet (Purchasable in Garage):**
  - **Oregga Taurus N70 ZPU-2 AA (`hilux_aa` — $55k):** Lifted 4×4 technical with a 360° bed-mounted **Twin 14.5mm Heavy AA MG** (500 rds, `+85°` elevation, spiderweb AA ring sight, splinter shield).
  - **Oregga Taurus N70 SAM-Technical (`hilux_sam` — $85k):** Mobile pedestal **Quad Strela-2M IR SAM** technical (4 depleting tubes, 3.4 km `[Shift]` optical lock, `[LMB]`/`[Q]` launch).
  - **Oregga Mammoth "Type-93" Kin-SAM (`megacruiser_sam` — $240k):** JGSDF 3-tone woodland camo 4WS Mega Cruiser carrying twin **4-cell square SAM pods (8 depleting Type-91 missiles)** flanking a central **EO/IR + laser tracking sensor box** (5.2 km lock, FLIR `[Z]`).
  - **M42 "Duster" Twin-40mm SPAAG (`tm_m42_duster` — $118k, *The Tonk Museum*):** Tracked M41 Bulldog chassis with open-top gun tub and alternating **Twin 40mm M2A1 Bofors** flak cannons (240 rds, `+85°` elevation, manual optical sight — keeping the hidden Shilka relic king of the skies).
- **Dev-Exclusive Silver Directive Flagships:**
  - **Pantsir-S1M "Silver Aegis" 8×8 (`pantsir_dev`):** Heavy 8×8 armored complex with **Quad 30mm 2A38M autocannons** (2,000 rds, 3.2 km radar lead), **12× 57E6M Hyper-SAMs** (7.8 km lock), 360° AESA radar `[G]`, FLIR `[Z]`, and **Active CIWS Point-Defense** that shoots down incoming enemy missiles.
  - **Landkreuzer P.1000 "Ratte" (`p1000_ratte`):** Colossal 26.8m **amphibious** triple-track land-battleship powered by 16,000 HP Twin U-Boat Marine Diesels (~55 km/h on land, swims ocean beaches), armed with **Twin 280mm Scharnhorst Naval Main Guns (`[LMB]`)**, **2× Rear Maus 128mm/75mm Turrets**, and **4× Autonomous Mid-Deck Twin-37mm Auto-Flak Turrets**.

---

## What's New in v32.41.0 – v32.41.4 ONLINE — Major 60 FPS Draw-Call Overhaul, Ship HUD Revamp & Combat QoL

- **60 FPS Rendering & Draw-Call Overhaul (`v32.41.1`, `v32.41.4`):**
  - Collapsed **~2,200 unmerged Bastion-140 meshes → ~100 batched draw calls**, batched **M48A3 Patton** static hull/turret/wheel meshes (~296 shadow casters → ~25 while preserving X-Ray), batched **An-225** turbofan blades (**132 → 6 draw calls**) & gear, added universal `_batchAircraftExterior` for every plane/helicopter, distance-culled parked ground vehicles during air/naval combat, set `MED` shadow stride to `2`, and removed per-frame live HUD `backdrop-filter: blur(...)` D3D11 compositor stalls.
- **Ship HUD Revamp & Battleship Anti-Air Fixes (`v32.41.0`, `v32.41.3`):**
  - Overhauled Ship HUD with a live Hull bar, clickable **`💧 BILGE [B]`**, **`🔧 REPAIR [T]`**, **`🌊 FLOOD %`** strip, and Quick Dock buttons; cleared all plane HUD remnants on bailout/ship handoff; and moved the red `TARGET DESTROYED` banner cleanly to the left side.
  - Enabled battleship radar lock (`[Shift]` crosshair-priority), extended heavy auto-flak range to 2.6 km, added swept-segment air-hit detection against Bastion-140 drones & interceptors, and stopped radar lock from forcibly switching your gun group to AA.
- **Precision Vision-Blur QoL (`v32.41.2`):** Gated `#shellshock-overlay` vision blur strictly to actual player injury, pilot/crew hits, or real armor/hull penetration — near-misses and ricochets keep their audio & shake without blurring your screen.

---

## What's New in v32.39.0 – v32.40.2 ONLINE — Bastion-140: Iron Citadel ($7,000,000 Raid) & Cinematic Loading Slideshow

- **Bastion-140: Iron Citadel ($7,000,000 Raid) (`v32.39.0`, `v32.40.2`):**
  - Expanded Bastion-140 into a 22-defense fortress with **2× S-400 Triumf** high-altitude SAM batteries, **3× Pantsir CIWS** domes that actively intercept incoming AGMs/bombs/rockets, an **Early-Warning Radar Dome**, a **Krasukha-4 EW Jammer** (Home-on-Jam), **6 upgraded 3-tier UCAV drones**, a scrambled **Ace Interceptor Wing** with full module damage & countermeasure flares, **DEFCON 3 → 1 escalation**, and a 10-second hold-to-extract **$7,000,000 gold vault**.
  - Switched drones, interceptors, and CIWS to MG tracers and added pooled fortress shells & altitude-culled cover checks.
- **Cinematic Loading Screen Slideshow (`v32.40.0`, `v32.40.1`):** Replaced the plain boot screen with a smooth, decode-first Ken Burns WebP slideshow with tactical tips and zero snap jitter.

---

## What's New in v32.35.0 – v32.38.4 ONLINE — Realistic Car Physics, 3D Ordnance Hardpoints, Patton CAD Rebuild & Hangars

- **Realistic Car Physics, Tire Compounds & Front/Rear Tuning (`v32.37.0`, `v32.37.1`):** Overhauled Pacejka tire grip/slip curves, surface/wetness/temperature dynamics, independent front/rear spring/ARB/camber/brake-bias tuning, and fixed headlight glare, contrail origin flicker, and ekranoplan camera jitter.
- **Manufacturer Hangars & Alphabetical Car Garage (`v32.38.0` – `v32.38.4`):** Alphabetized the car dealership, organized Plane & Ship Hangars by manufacturer, revamped **An-225 / `an225_mil`** turbofans (anti-strobe motion-blur disc + safety spiral) & heavy contrails, throttled `manifest.js` to 12 concurrent fetches with automatic 503 retry, and removed duplicate blue kill toasts.
- **Armor, Crew, 3D Hardpoints & M48A3 Patton Rebuild (`v32.35.0` – `v32.36.6`):** Unified HEAT/ERA/spall-cone ballistics, RPG OBB self-hit, visible shot-by-shot X-Ray ammo rack depletion, 3D underwing aircraft ordnance models, and a dev-tank-grade lofted CAD rebuild of the **M48A3 Patton**.

---

## What's New in v32.22.0 – v32.22.1 ONLINE — Combined-Arms vs. Ships & Apocalyptic IRL Naval Explosions

- **Class-Scaled IRL Catastrophic Naval Explosions (`v32.22.1`):** Magazine detonations and fatal sinkings/capsizes now unleash vessel-scaled multi-stage explosions (from ~38m fuel blasts on speedboats to **375m *HMS Barham*-scale** columns on *Marat* and **540m *IJN Yamato*-scale** mushroom clouds on *Sovetsky Soyuz*), complete with blinding screen flash, vertical cordite fire-jet, Wilson condensation vapor dome, water-column base skirt, boiling 9-lobe black mushroom cap with molten underbelly, Mach-1 ocean shockwave rings, flaming steel debris, WebAudio sub-bass pressure thump, multiplayer `boat_detonate` sync, and massive AoE shockwave damage to nearby ships, tanks, planes, Bastion-140, and ocean cryptids.
- **Full Combined-Arms vs. Ships (`v32.22.0`):** Added universal naval OBB raycast & explosive splash APIs (`raycastBoatHit`, `applyNavalExplosionAt`) so **all tank cannons, 20–40mm autocannons, coax MGs, BTRs, ZSU-23-4 Shilka, ATGMs, RPG-7V, BM-21 Grad 122mm rockets, and infantry hand arms** can hit and damage local, PvP multiplayer, and AI warships with realistic belt-armor ricochets, sparks, War Thunder Hit-Cam, and sinking.

---

## What's New in v32.21.0 – v32.21.9 ONLINE — Project 903 "Lun" Ekranoplan, Full Naval PvP Sync & Tactical Rebalance

- **Playable Project 903 "Lun" Ekranoplan ("Caspian Sea Monster") (`v32.21.0`, `v32.21.2`):** 1:1 73.8m × 44.0m Soviet Wing-In-Ground-Effect monster with 8× nose NK-87 turbofans, stepped V-hull, 500 km/h sea-skimming WIG cushion physics, 6× dorsal 9.4m 4-intake **P-270 "Moskit" (SS-N-22 Sunburn)** supersonic anti-ship missiles, twin 23mm GSh-23L turrets, and full Naval X-Ray (`[X]`).
- **Full Naval PvP Multiplayer Sync & Ship-vs-Ship Combat (`v32.21.6` – `v32.21.8`):**
  - Enabled ship-vs-ship combat between local spawned vessels and full multiplayer PvP (`boat_fire`, `boat_hit`, `boat_detonate`, `[SHIFT]` radar lock on remote players, and live synced pitch/roll/list/fire/turret yaw/sinking).
  - Rebalanced naval PvP for tactical **5–8+ salvo duels** with real hull-angling ricochets (`>64°` off broadside), ship `armorBeltMm` checks (`420mm` Soyuz, `225mm` Marat), rare earned magazine detonations (`<45%` HP broadside citadel), scaled warship HP, controlled flooding, and buffed `[B]` Bilge Pumps & `[T]`/`[R]` Damage Control.
- **Dynamic Waves, Curved Kelvin Wake, Infinite Auto-Flak & Burnt-Out Tank Fix (`v32.21.1`, `v32.21.3` – `v32.21.5`, `v32.21.9`):**
  - Revamped ship wake into curved world-space prop-wash & diverging Kelvin V-wave ribbons with `AdditiveBlending` fade and bow-cut spray.
  - Scaled ship wave bobbing, pitch/roll, and swell period dynamically by vessel length.
  - Made ship/ekranoplan AA flak infinite & autonomous against air threats, removed Bastion-140 ship/ekranoplan HP invincibility clamp, and froze tank turrets/RWS/weapons when burned out or turret-popped.

---

## What's New in v32.20.0 – v32.20.9 ONLINE — CPM2 Garage UI, Catastrophic Turret-Toss, 3D Bomb CCIP & Battleship FCS

- **CPM2-Inspired Garage UI Overhaul (`v32.20.0`):** Slim actionable service bar, compact visual spec-bar vehicle cards, 4-category Parts & Repair with collapsible systems and a secondary 2D schematic toggle, tank-aware Exterior sub-tabs, and live 3D + Dyno Tuning with zero duplicate sliders.
- **Catastrophic Tank Ammo-Rack Explosions & Turret-Toss (`v32.20.1` – `v32.20.3`):** Plane-scale masking fireballs, 3D ballistic turret-toss with ground-slam bounce, roaring blowtorch ammo cook-offs, blackened wreck charring, random hull rip-apart (severed barrel/wheels/plates), fixed police T-72B turret-pop & dead-tank firing bug, and fixed rocket `hitOwnVeh` crash.
- **Aviation & Naval Precision Upgrades (`v32.20.4` – `v32.20.9`):**
  - Aligned aircraft engine smoke/fire directly to exact 3D exhaust nozzle ends, overhauled 5-layer plane autocannon audio, and upgraded the **3D ground-projected CCIP bomb cursor** (`depthTest: false`, 24s Verlet sim, 40m blast ring, single clean cursor in `BOMB` mode).
  - Fixed battleship radar FCS parabolic lead math, 20m muzzle-offset overshoot, Yamato velocity lead, Verlet shell physics, swept Bastion-140 direct hits, and updated in-game naval controls menus.

---

## What's New in v32.18.0 – v32.19.3 ONLINE — "The Tonk Museum" (8 Historic Bovington Tanks) & War-Thunder 1:1 Overhaul

- **New Dealership — "The Tonk Museum" (`v32.18.0`):** Added **8 historically accurate, non-modernized Bovington Tank Museum vehicles** (*Tiger 131*, *Panther Ausf. G*, *T-34/85*, *M4A2E8 Sherman*, *Centurion Mk 10*, *Chieftain Mk 10*, *Challenger 1*, and *TOG II* / historic lineup) with period-authentic optics, guns, and perks.
- **War-Thunder 1:1 Accuracy, Radar Fix & Armor Analyzer (`v32.19.0` – `v32.19.3`):**
  - Fixed naval/air radar target boxes vanishing at certain angles (far-clip frustum fix), removed duplicate headlights/license plates, sculpted authentic sloped T-34/85 turret, fixed coax MG muzzle origin, added full human-crew & ammo X-Rays, and prevented small arms from treating tanks like cars.
  - Upgraded the **`[;]` Armor Analyzer** with all 8 museum shells, live penetration bar, armor material readout, and X-Ray toggle; enabled RPG-7V self-damage & Hit-Cam on own tanks; and synced front-end version badges directly from `js/manifest.js`.

---

## What's New in v32.14.0 – v32.17.0 ONLINE — Silver Directive Dev Super-Heavy Tanks & Trophy/Arena-M APS

- **Silver Directive Dev-Only Super-Heavy Lineup (`v32.14.0`, `v32.15.0`, `v32.16.0`):** Added **PzKpfw 140-II *Eisenkoloss*** (118-ton quad-track twin-140mm land dreadnought), **PzKpfw VIII *Maus-M*** (modernized super-heavy), **Tiger I-M**, and **Königstiger-M**, all upgraded to 140A4 gold-standard detail with working X-Ray (`[X]`), Thermal/Crimson NVD (`[Z]`), FCS, and rear-engine layouts.
- **Hard-Kill Trophy/Arena-M APS & Major Geometry Rework (`v32.15.0`, `v32.17.0`):** Replaced the basic blue APS bubble with directional hard-kill Trophy/Arena-M radar & interceptor counter-blasts, fixed quad-track crashes, and rebuilt hull glacis slopes, track fitment, turret angles, and internal X-Ray ammo racks across all 4 Silver Directive dev tanks.

---

## What's New in v32.13.0 – v32.13.1 ONLINE — Modularity & Decoupling Architecture

- **Clean Modular Engine Architecture:** Introduced `EventBus`, `CombatRegistry`, `VehicleCapabilities`, `InputRouter`, `StateContainers`, plug-and-play `KK.UpgradeRegistry` unified stat modifier pipeline, a **4-module naval split** (`boat_core.js`, `boat_mesh_builder.js`, `boat_combat.js`, `boat_radar_hud.js`), and the layered sequential `js/manifest.js` script loader.

---

## What's New in v32.11.0 – v32.12.5 ONLINE — Naval Fire-Control Radar, Sovetsky Soyuz Remodel & FPS Batching

- **Naval Fire-Control Radar & Battery Switching (`v32.11.0`, `v32.12.0` – `v32.12.3`):** Added Surface/Air PPI radar with **`[SHIFT]` target lock**, 3D on-screen radar brackets, parabolic auto-lead FCS turret tracking, IRL slow turret traverse, **`[N]` Main / Secondary / AA battery switching**, working 1st-person bridge helm, 8.5 km *Sovetsky Soyuz* radar reach, and **HE-VT proximity flak airbursts** against Bastion-140 UCAV drones.
- **Museum-Grade *Sovetsky Soyuz* Remodel & 10× FPS Optimization (`v32.10.1` – `v32.11.3`):** Rebuilt *Sovetsky Soyuz* with polygonal 406mm/152mm/100mm/37mm turrets, Redut-K radar, ripple broadsides, 3D muzzle fireballs, and `[;]` Naval Protection Analysis; batched battleship draw calls from `600+` down to `~50` with zero PointLight stutter; and enabled reliable hits & Hit-Cam against the immortal *IJN Yamato*, Kraken, Megalodon, and Bastion-140 fortress.

---

## What's New in v32.10.0 ONLINE — Soviet Battleships & Naval Controls Polish

### 1. Museum-Grade Playable Soviet Battleships (`js/config/world_and_map.js`, `js/vehicles/boats/boats.js`, `js/audio/audio_weapons.js`, `js/core/game_camera_and_prompts.js`, `js/ui/ui_modals.js`)
- **Soviet Battleship *Marat* (Gangut-Class Dreadnought, 1931 Refit — Purchasable in Harbor):** 184m × 27m historic Baltic Fleet dreadnought with **4× Triple 305mm (12-inch) Obukhovskii rotating/recoiling turrets (12-gun broadside!)**, iconic backward-curved forward smoke-deflector funnel, tripod foremast & fighting top, 16× 120mm casemate guns, teak deck, Soviet Navy ensign, 6 watertight bulkheads, and full animated Naval X-Ray (`[X]`).
- **DEV-ONLY: Project 23 *Sovetsky Soyuz* (Scrapped 1938 Super-Battleship):** 269m × 38.9m 65,000-ton planned-but-scrapped Soviet colossus (unlocked via Dev Mode) featuring **3× Triple 406mm (16-inch) B-37 superfiring turrets (9-gun broadside!)**, 6× Twin 152mm B-38 secondary turrets, towering Stalin-era armored citadel & dual rotating KDP-8 directors, twin raked armored funnels, stern catapult + **Kor-2 reconnaissance seaplane**, and 7-bulkhead armored citadel X-Ray.
- **Seismic Broadside Audio, Recoil & Colossal Sea Splashes:** New staggered multi-turret `playBattleshipBroadside()` acoustic engine (down to 15 Hz sub-bass + rolling ocean horizon echo), real broadside hull-roll recoil, scaled chase/bridge camera framing, and 16m multi-tier sea-geyser splashes.

### 2. Floating Ship Wake Fix & Restored `[R]` / `[1–4]` Keybinds (`js/vehicles/boats/boats.js`, `js/core/input_and_boarding.js`, `js/ui/ui_hud_and_radar.js`, `index.html`)
- **Fixed Floating Wavy Wake Above Ships:** Fixed `boatWake` falling back to `y = 0` instead of `KK.SEA_LEVEL` (`-32.0`), pinning the wake cleanly to the ocean surface beneath every vessel.
- **Restored `[1–4]` Vehicle Keys & Unified `[R]` Ammo Switch:** Removed `[1–4]` ammo overrides so `[1]` (Trailer Hitch), `[2/3]` (Front/Rear Diff Locks), and `[4]` (Auto/Manual Transmission) keep their original functions; `[R]` now switches ammo on both tanks and armed warships, while Naval Damage Control moved to `[T]`.

---

## What's New in v32.9.0 ONLINE — War Thunder Naval Forces Overhaul

### 1. War Thunder Naval Director Binoculars (`[RMB]`) & Watertight Compartment Paper-Doll HUD (`index.html`, `css/style.css`, `js/core/input_and_boarding.js`, `js/core/game_camera_and_prompts.js`, `js/ui/ui_hud_and_radar.js`)
- **Naval Director Binoculars (`RMB` at Helm):** Elevated fire-control binocular view with horizontal naval lead ticks (`-16 -8 | +8 +16`), 3-step **Scroll Wheel Optical Zoom (`2× / 4× / 8×`)**, live target rangefinder (`TGT • 480m`), active shell readout, and salvo readiness status.
- **Watertight Compartment Paper-Doll & `[1/2/3]` Shell Bar:** Live color-coded compartment strip (`BOW | FWD | MID | AFT | STN`) on the Helm HUD showing intact (green), flooded (blue `%`), and breached (red) holds, plus clickable `[1] HE-FRAG`, `[2] SAP-AP`, and `[3] HE-VT` shell chips.

### 2. Physical Parabolic Naval Broadsides, HE/AP/VT Shells & AI Enemy Warships (`js/vehicles/boats/boats.js`, `js/core/world_and_settings.js`, `js/ui/ui_modals.js`)
- **Physical Flying Naval Shells & Full Broadsides:** All bearing deck turrets fire together in real parabolic arcs (`activeNavalShells`) with glowing tracers, towering white sea-splash geysers, **HE-VT proximity flak airbursts** against aircraft, and **SAP-AP citadel magazine detonations**.
- **AI Hostile Naval Corvettes & 1-Click Fleet Summon (`[O]` Command Center):** Added **`⚓ FLEET` (Summon Enemy Naval Squadron)** deploying 2× Hostile Corvettes + 1× Heavy Gunboat (`~500m` off your bow) that orbit, fire parabolic naval salvos back at your ship (breaching real compartments!), show the **War Thunder Hit-Cam X-Ray Card** + **`💥 SHIP SUNK — TARGET DESTROYED`** rewards (`+$5,000 • +300 XP`), and list & sink when destroyed!

---

## What's New in v32.8.0 ONLINE — War Thunder Ground Forces & Protection Analysis Overhaul

### 1. Interactive War Thunder Protection Analysis (`[;]`) & Click-to-Simulate 3D X-Ray Shot (`js/core/ballistics_and_armor.js`, `index.html`, `css/style.css`)
- **Protection Analysis Toolbar:** Pressing `[;]` opens a floating threat bar with a **9-Shell Threat Selector** (`125mm 3BM42 APFSDS`, `140mm PzFz-140`, `105mm M1060`, `125mm 3BK29 HEAT-FS`, `HESH-140`, `3OF26 HE`, `85mm PG-7V HEAT`, `40mm AP`, `30mm AP`) and a **`50m–2000m` Firing Range Slider** showing live kinetic penetration falloff, effective RHAe (+ ERA bonus), impact angle, ricochet probability, and Green/Yellow/Red penetration verdicts.
- **Click-to-Simulate 3D X-Ray Shot:** Clicking any armor plate ghosts your tank into 3D X-Ray, fires a 3D penetrator + 8-ray volumetric spall cone (or deflected ricochet vector) inside the hull, and opens the top-right **War Thunder Hit-Cam X-Ray Card** listing struck internal modules.

### 2. Unified Ballistics Solver, ERA/STURM Fixes & Directional AI Tank Armor (`js/core/ballistics_and_armor.js`, `js/core/police_and_wanted.js`, `js/core/world_and_settings.js`, `js/ui/ui_modals.js`)
- **Single-Source Armor & Penetration Math:** Fixed kinetic penetration range decay, RPG-7V HEAT (`280mm`) & HE-FRAG (`52mm`) values, Kontakt-5 ERA KE+CE degradation (respecting stowed ERA!), active `sturmKit` NERA/ERA protection, `bm21` armor profile, turret-space `gunBarrel` hitboxes, lower-hull T-72B carousel checks, and `RLG-140K` local/militia splash damage.
- **Directional AI Enemy Tanks & Top-Right Hit-Cam:** Spetsnaz T-72Bs and OMON BTR-80s now feature directional armor zones (Front Glacis, Lower Glacis, Turret, Side Hull, Rear Engine) — side/lower-glacis APFSDS shots can **ammo-rack AI T-72Bs** with `💥 TARGET DESTROYED` + `$CASH / XP` banners while glancing front hits ricochet with sparks & metallic clang! Enemy T-72B shots now route through your ERA & APS pipeline, and `[O]` Command Center adds a 1-click **`🛡 TANKS` (Summon Armored Platoon)** battle button.

### 3. War Thunder Gunner Sight, Variable Scroll Zoom, `[1–4]` Direct Shells & Time-Scaled Audio (`js/core/game_loop_main.js`, `js/core/game_camera_and_prompts.js`, `js/core/input_and_boarding.js`, `js/ui/ui_hud_and_radar.js`, `js/audio/audio_weapons.js`)
- **Gunner Sight (`RMB`) Overhaul:** Added 4-step **Scroll Wheel Optical Zoom (`2× / 4× / 8× / 12×`)**, **SVG Radial Reload Progress Ring**, projected **Physical Barrel-Bore Lag Circle**, shared FCS/LWR/Zoom/LRF top bar (now visible on T-72B too!), finer `6m` LRF stepping up to `1200m`, and shell-accurate gravity-compensated FCS lead pips.
- **`[1–4]` Direct Shell Bar, Balanced APS & Synced Audio:** Keys `1–4` directly select tank shells (plus clickable glowing HUD chips) with zero toast spam; Donnerschild APS (`[G]`) now has `6` charges + `3.5s` cooldown; and `playTankAutoloader(dur)` time-scales to exact reload time with a breech-ready chime.

---

## What's New in v32.7.0 ONLINE — War Thunder Aviation Overhaul

### 1. War Thunder Mouse-Aim Instructor, Hold `[Alt]` Free-Look & Dynamic Chase Camera (`js/core/game_loop_main.js`, `js/core/game_camera_and_prompts.js`, `js/core/game_boot.js`, `js/core/input_and_boarding.js`)
- **Mouse-Aim Instructor Default ON (`[N]` to toggle Keyboard):** Smooth lift-vector bank-and-pull steering (up to 86° bank with coordinated minimal rudder so turns no longer bleed all airspeed), left-hand `A/D` direct roll override, gentle chase decay, and **Hold `[Alt]` Free-Look** to check your six while the Instructor keeps your jet flying straight.
- **Dynamic Chase Camera & HUD Reticle:** Wingspan-scaled chase distance, G-load pullback, overspeed wing-flutter shake, relative-to-`maxKmh` FOV speed rush, floating **Mouse-Aim Circle**, **Aircraft Nose Crosshair**, and unified `camera.near` (eliminating per-frame projection matrix thrash).

### 2. Real Energy Fighting, AoA, WEP Overheat, Flaps, Fires & G-LOC (`js/vehicles/planes/plane_physics.js`, `js/vehicles/planes/plane_core.js`, `js/config/weapons_and_planes.js`)
- **True Energy & Gravity Physics:** Full `9.81 m/s²` climb/dive gravity exchange, quadratic ($v^2$) parasitic drag, aircraft-specific `vneKmh` dive limits with overspeed wing flutter, **Corner-Speed Turn Curves** (`cornerKmh`) with high-speed compression, and pseudo-AoA velocity-vector lag (`_velDir`) with AoA stall & asymmetric wing-drop.
- **Universal WEP, Engine Thermals & Active Fires:** Every aircraft supports WEP (`110–115%`) with live `engineTemp` overheating; engine/fuel hits can ignite real fires that deal DoT until you cut throttle (`[S]`) and dive to blow them out.
- **Multi-Stage Flaps (`[Q]`):** Cycle `OFF → COMBAT → TAKEOFF → LANDING` for tighter turn rates and lower stall speeds, with automatic overspeed retraction.
- **Signed G-Load & Pilot G-LOC:** Real `-5G` to `+12.5G` normal load tracking, pilot stamina depletion, progressive tunnel-vision blackout / negative-G redout vignette, and heavy pilot G-strain breathing.

### 3. War Thunder Combat: Ballistic Lead Pipper, Seeker Rings, PN Missiles, Bombs & CCIP (`js/vehicles/planes/plane_combat.js`, `js/audio/audio_aviation.js`, `js/audio/audio_weapons.js`)
- **True Ballistic Lead Indicator & Tightened Gun Convergence:** Calculates exact time-of-flight, target velocity, own-plane velocity, and gravity drop for every aircraft's muzzle velocity (`cannonMuzzleVel`), linked to the target box with a War Thunder tether line; tightened fixed-cannon aim cone so shots stay true to your nose.
- **IR Seeker Rings & Sidewinder Growl:** Dual-ring HUD seeker (`#wt-seeker-outer`/`#wt-seeker-inner`) with continuous WebAudio low-growl search → high-pitched solid lock tone, plus **Proportional Navigation (PN)** lead-intercept guidance on AAMs/AGMs.
- **Free-Fall Bombs (`[4]`), Live CCIP Pipper & Unguided Rocket Salvos (`[5]`):** Drop FAB-500 / Mk-82 bombs onto a live ground-projected CCIP impact pipper or fire S-8 / Hydra rocket salvos, backed by War Thunder **HIT / CRITICAL HIT / TARGET DESTROYED** kill banners and de-phased rotary/heavy cannon audio.

### 4. Dogfighting AI Bandits & Instant Scramble (`js/world/zolotoy_savanna/zolotoy_city.js`, `js/core/world_and_settings.js`, `js/ui/ui_modals.js`, `js/ui/ui_hud_and_radar.js`)
- **Interactive AI Bandits:** Oblast patrol jets now execute evasive break-turns when you close within `2.4 km`, pop defensive countermeasure flares against incoming AAMs, trail damage smoke/fire when hit, and return 23mm tracer bursts when provoked.
- **1-Click Scramble Bandit Squadron (`[O]` Command Center):** Vector 3 evasive hostile jets directly into your airspace (`~1.2 km` out) for instant dogfights anywhere on the map.

---

## What's New in v32.6.4 ONLINE — Naval Overhaul, WW2 Liberty Ship, Pepel-140 & Wraith Revamp, F-205E Twin Rail-Autocannons & World Polish

### 1. Naval Mortality, Animated Naval X-Ray (`[X]`) & WW2 EC2-S-C1 Liberty-Class Cargo Ship (`js/vehicles/boats/boats.js`, `js/config/world_and_map.js`, `js/ocean_cryptids.js`, `js/hazards.js`, `js/ui/*`)
- **Drivable WW2 Liberty Ship (`SS Krasnaya Liberty`):** Added a 112m × 16.8m EC2-S-C1 Liberty-Class cargo vessel built with clean multi-tier `ExtrudeGeometry` raked-bow/cruiser-stern hulls, 5 cargo holds, 3 kingpost masts & derrick booms, 3-tier bridge superstructure with working 1st-person bridge helm view (`[C]`), raked funnel with live smoke plume, 4 lifeboats, 4 heavy vehicle tie-down bays (250t payload), stern loading ramp, and live camera-tracking **Bow 3"/50 (76mm)** + **Stern 5"/38 (127mm)** rotating/elevating/recoiling naval turrets (`[LMB]`).
- **Naval Mortality, Progressive Flooding & Damage Control:** Vessels are no longer immortal — all 5 ships feature Hull HP, watertight bulkheads with progressive overflow flooding across compartments, open-ramp downflooding in rough seas, bilge pumps (`[B]`), damage control patching & firefighting (`[R]`), capsizing, sinking, Harbor Modal repair/salvage, rudder inertia, multi-point shoal grounding, and real hull-breaching threats from **Cat 2–5 Hurricanes**, **Phantom Dreadnought (460mm)**, **Abyssal Megalodon**, and **Kraken**.
- **Animated 3D Naval X-Ray (`[X]`):** Hold `[X]` at the helm to inspect live animated internals (Liberty Ship's 3-cylinder triple-expansion steam engine, boilers, shaft tunnel, live rudder quadrant, magazines, and rising translucent blue compartmental floodwater).
- **Naval UX & Spawning:** Launched ships spawn cleanly offshore in deep water away from coasts, increased Yamato spawn distances (`780m` natural / `560m` forced summon), fixed `[G]` bridge decoy flares, removed overlapping bottom boat toast/ramp bars, and upgraded the Naval HUD & Harbor Modal.

### 2. Ostrov Pepel-140 (Site-140) & Anomaly-09 "Plakuchiy" Overhaul (`js/cryptids/wraith_*.js`, `js/world/outer_islands/pepel140_chernograd.js`, `js/world/road_river_network.js`, `js/world/structures/*`)
- **Full Island Road Network & Clean Tunnels:** Connected Chernograd-0, dead cities, Unit-4 Reactor, CZD Airfield, Duga-140, and survivor bastions with terrain-conforming roads; removed raised tunnel floor slabs and excluded roadside fences & trees from tunnel bores and landmarks.
- **Overhauled Wraith AI, Hitboxes, Audio & Multiplayer Sync:** Upgraded Anomaly-09 "Plakuchiy" stalking/ambush/combat behavior, anatomical hitboxes, procedural audio, unified Unit-4/Pepel-140 radiation zones, and host-synced Wraith & Bastion gate multiplayer state.
- **CZD Airfield Hangar Restored:** Restored the visible open-bay steel aircraft hangar, glowing cyan summon pad, and beacon beside the Chernograd-0 Dead-Zone Airfield runway.

### 3. F-205E "Edelklinge" Twin 35mm Rail-Autocannons & Aviation Polish (`js/vehicles/planes/*`, `js/audio/audio_weapons.js`, `js/core/input_and_boarding.js`)
- **Twin 35mm Rail-Autocannons:** Added symmetric exterior stealth cheek pods with recoiling barrels & 3D muzzle-flash cones, symmetric twin rail-autocannon 3D X-Ray internals (dual drums, chutes, breeches, recoil dampers, rail coils), simultaneous twin-barrel firing with burnt-orange tracers, dedicated rail-autocannon audio, and twin-bar cockpit MFD indicators.
- **Cockpit MFD X-Ray & Breakup Fixes:** Fixed the cockpit MFD damage/X-Ray diagram so engines, weapons, fuel tanks, and pilot render properly; refined mid-air breakup to cleanly sever the aft tail section with weighted tumble; and permanently blocked re-boarding split-in-two aircraft so panic double-tapping `[F]` keeps you parachuting safely.

### 4. Ocean Ports Remake, Spawnable Airfields, Custom Cockpits & Vehicle Dirt (`js/world/outer_islands/ports_airports.js`, `js/start_menu.js`, `js/vehicles/cockpits/american_trucks_muscle.js`, `js/physics.js`)
- **Ocean Ports / Moats Drastic Remake:** Replaced axis-aligned port colliders with yaw-oriented box colliders (eliminating invisible walls on rotated piers), added visible shore causeways and 1:1-aligned side boat launch slipways (eliminating invisible ramps), and upgraded all ports with harbor master towers, floodlights, bollards, rubber fenders, channel beacons, stacked containers, and articulated cranes.
- **Spawnable Airfields:** Airfields (`✈`) are now directly selectable on the Start Menu spawn map alongside Settlements and Ocean Ports, deploying right beside the Hangar Summon Pad.
- **Custom Truck & Muscle Car Cockpits:** Added classic 6-dial analog old-school cockpits (mechanical odometer, `P R N D 2 1` indicator, woodgrain trim, cassette radio, rotary HVAC knobs, column shifter) for **Bowline Silvano 1500** & **Valford V-150**, and modern track racing cockpits (14-LED shift bar, digital tach, angled carbon telemetry screen, dual dash gauge pods, red push-start button) for **Bowline Corsair SS** & **Valford Stallion GT**.
- **Off-Road Vehicle Dirt Restored:** Expanded dirty surface detection (`bad_road`, `grass`, `sand`, `volcanic`, `mud`, `dirt`, `gravel`, `shale`) and forced paint dirt shader compilation so off-roading visibly coats vehicles again.

---

## What's New in v32.3.1 ONLINE — Combat, VFX, Audio, Modular Structures & Fortress Buff
- **Zero-Freeze Headlights (`[L]`) & K-Lamp (`[K]`):** Exempted player headlights (`spotL`), roof/turret searchlight (`ledSpot`), and handheld flashlight from `syncL` visibility culling and reparented `ledSpot` off `lightbarGroup`, eliminating the ~0.5s WebGL shader-recompilation freeze when toggling lights.
- **Building Wall Collision & Ballistic Drop for Bullets & Tank Shells:** Added `world.raycastBuildingColliders()` (spatial-grid 3D ray-vs-AABB) and realistic caliber-based parabolic gravity drop with curved ballistic tracer arcs across on-foot firearms, 105mm/125mm/140mm tank cannons, coax MGs, 23mm/30mm/40mm autocannons, aircraft cannons, and AI police/tank shots.
- **Radar Auto-Lead Aiming for MGs & Cannons:** When radar tracks any target (remote players on foot, in vehicles, or in aircraft, plus patrol jets, drones, and installations), aircraft cannons, 360° gun turrets, Shilka 23mm, and vehicle MGs automatically aim at the calculated ballistic lead point with time-of-flight and gravity-drop compensation.
- **Revamped Water Wake & Low-Altitude Ground-Effect VFX:** Replaced flat rectangular wake strips and hard-edged downwash rings with feathered procedural `CanvasTexture` V-wake ribbons, scrolling sea-foam plumes, 3-layer expanding ripples, counter-rotating swirling land downwash vortex clouds, and feathered boat V-wakes.
- **Plakuchiy Passive-Ram Exploit Fixed:** Ram damage against Anomaly-09 Plakuchiy now requires active high-speed forward closing velocity directly into it — letting Plakuchiy rear-end a stationary or fleeing car no longer damages it.
- **Tank Driving Clicking Sound Removed:** Removed the random triangle-wave click impulse from tracked vehicle audio in `js/audio/audio_engines.js`.
- **Modular Landmark Structure Files (`js/world/structures/`):** Extracted major landmarks into dedicated files — `elephants_foot_reactor.js` (Vostochny Unit-4 Reactor + Elephant's Foot & Site-140 Breach), `pepel_dead_farms.js`, and `pepel_czd_airfield.js` — for easy standalone customization.
- **KK-225V Red-Star Fortress (`an225_mil`) Rebalance & 360° Turrets:** Scaled airframe HP to 10× (`12,500 HP`), all 15 individual modules to 10× (`1,000 HP` each, including all 6 D-18T engines & 4-section wings), turret HP to 10× (`3,200–3,800 HP`), unlocked full 360° gun turret rotation, and tuned ordnance to `48× Kh-29T AGMs`, `24× R-73 AAMs`, `3,000× 30mm` rounds, and `48×` flares.

---

## What's New in v32.2.8 ONLINE — Arcade Garage Showroom Overhaul (`js/start_menu.js`, `css/menu.css`, `index.html`)
- **Detailed 3D Garage Bay & Overhead Lights:** Rebuilt the start menu backdrop into an enclosed industrial mechanic garage with concrete epoxy flooring, hazard-striped turntable bay, roll-up shutter door, illuminated `KRASNO GARAGE // BAY 04` sign, roof trusses, 3 overhead light banks with volumetric light cones, rolling red tool chest, tire stacks, oil drums, and a telemetry workbench.
- **Native Wheel Suspension Bounce, Engine Audio & Menu Music:** Vehicles spin centered on the turntable, drop in with native per-wheel suspension & strut compression, idle with the game's real bespoke engine synthesizer + `"Second Chance"` by White Bat Audio looping exclusively in the menu (with smooth fade-out on deploy), and rev to redline with backfire flames when launching.
- **Class-Colored Stage Mood & Real Physics Telemetry:** Overhauled the start menu into a bold arcade garage UI with class-colored neon lighting, canonical 34-vehicle sorting, live physics-calculated Top Speed (`km/h`), `0–100 km/h`, Turning Radius & Agility, Power, Torque, and Mass/Armor bars, plus reactive 3D driver emotes.
- **Arcade Iris Wipe Launch Transition:** Pressing **LAUNCH INTO OBLAST** revs the vehicle while a glowing circular iris wipe shrinks to black, loads you into the world, and smoothly grows back open into live gameplay.

---

## What's New in v32.1.3 ONLINE

### 1. Unified Ballistics, Tank Combat & Armored Overhaul (`js/core/projectiles.js`, `js/vehicles/cars/uvz/t72.js`, `js/vehicles/cars/pindad/harimau.js`, `js/vehicles/builder_vehicle_assembly.js`)
- **Unified `KK.BaseProjectile` & `KK.OrdnanceMeshFactory`:** Centralized shells, rockets, MANPADS, and Yamato 460mm ogive shells so RPG-7V warheads damage vehicles/aircraft, gunfire and autocannons fell trees consistently, and MANPADS lock onto drones and helicopters.
- **Spinning Tank Roadwheels, Rollers & Tracks:** Removed duplicate generic wheel sets on the T-72B and Harimau; custom roadwheels, return rollers, sprockets, idlers, and closed-loop track cleats now spin and bounce in lockstep with left/right track drives, alongside working cooling fans, whip antennas, and Harimau CITV sweep.
- **T-72B & Harimau Polish:** Wired the T-72B's active roof searchlight to its MG spotlight, made T-72 ammo cook-offs violent and fire-locking, lowered Harimau side skirts, added Harimau 105mm ammo HUD, upgraded the 2-axis FCS stabilizer during `MMB` turret freeze, replaced ricochet toasts with metallic sparks + audio, and dampened NVG/FLIR palettes.
- **Tuning, Detuning & Physics:** Added universal upgrade detuning, dialed back stock supercars to reward tuning, stabilized the NSX, matched 3D garage suspension height, smoothed trailer hitches (with auto-unhitch in planes), fixed NPC suspension/bridge rocking and parked-car collisions, enabled passenger `[C]` cockpit view, and reversed cockpit steering hand animations.

### 2. Aviation Flight Model, Combat & Hangar Overhaul (`js/vehicles/planes/*`, `js/ui/ui_modals.js`)
- **Realistic Mass, Inertia & Wing Damage:** Heavy transports (An-225, Il-76) now carry realistic takeoff/landing roll and turn inertia; rudder inputs generate G-load and drag; damaged wings degrade roll authority progressively instead of instantly killing flight; hurricanes and tornadoes now buffet aircraft.
- **Missile RWR & Heat-Seeking:** Incoming missiles aim for engines (with per-engine 3D damaged-engine smoke) and display a hollow red targeting triangle, off-axis edge chevron, and pitch-escalating RWR tone instead of toast spam.
- **Hangar & Cockpit Polish:** Grouped the Aircraft Hangar by manufacturer with both the realistic stock An-225 and armed Monster An-225, streamlined plane cameras to Chase & Cockpit with clip-free POV, reparented the An-225 nose radar dish to its visor, respawned crashed pilots at the nearest airfield, removed `[H]` clutter, and shifted the radar clear of the HUD.

### 3. World, Landmarks, Wildlife & Atmosphere (`js/world/*`, `js/north_islands.js`, `js/weather.js`, `js/ai_entities.js`)
- **Island #11 — Outpost Vostok:** Added a new staging island off Bastion-140 complete with an airfield, port, and spawnable Town #37 garage for armored and amphibious assaults.
- **Landmarks & Infrastructure:** Expanded Fat Ape's Farm off the highway, added solid collisions to Captain Slow's Bar, Buttons' Mesa, and the Zolotoy City center fountain (with road-safe spawning), fixed Zolotoy bridge overhangs, opened Tropika tunnel portals, added active smoke plumes to Mt. Vulkan & Tropika volcanoes, and included racetrack garages in tow/respawn searches.
- **Wildlife & Audio/Visuals:** Re-enabled graphics-tier-scaled deer (one-hit kills) and shootable river fish (host-synced in multiplayer), rebuilt Sirenhead's hands, added horizon-matched twilight fog, Bastion-140 air-raid sirens, terrifying AA flak & tornado vortex audio, smooth Krasno-Mecha dance transitions, and tornado physics affecting players on foot and NPCs.

### 4. Onboarding, Multiplayer Sync & Performance (`js/core/game_boot.js`, `js/core/session_and_tutorial.js`, `js/network.js`, `js/core/game_loop_main.js`)
- **Boot & Intro Revamp:** Added a seamless pre-menu headphones audio splash, revamped the intro with manual `[I]` reignition and a 5° bent tie-rod repair tutorial, added the `"67"` emote to the radial wheel, and added `$1 / 100m` vehicle exploration earnings (including passengers).
- **Multiplayer & FPS:** Eliminated ghost winches and winch GC churn, synced racetrack leaderboards and host wildlife density, added direct player teleportation in `[O]` Options, fixed `[L]` on-foot flashlight and `[Space]` boat disembark, and added dynamic shadow-map stride + zero-allocation chunk rebuilding for smoother driving and flight FPS.

---

## What's New in v30.9 ONLINE

### Quality-of-Life & Polish Pass (`js/avatar/avatar_builder.js`, `js/core/game_loop_main.js`, `js/garage_blueprint.js`, `js/krasno_mechas.js`, `js/audio/audio_aviation.js`, `js/core/input_and_boarding.js`, `js/vehicles/planes/plane_core.js`)
- **Moscow / Kazachok Dance Fix:** Fixed inverted arm Z-rotations on the local player avatar so both forearms cross cleanly across the chest during the Cossack dance emote.
- **Live 3D Garage Suspension Preview:** Wired live smoothed `rideHeight` tuning into the 3D garage X-Ray/Showroom viewer so dragging the Ride Height / Lift slider visibly raises and lowers the chassis in real time.
- **Handheld Flashlight Orientation:** Rotated the handheld LED flashlight mesh forward along the forearm/aim axis instead of pointing straight up.
- **Krasno-Division Mecha Dance Easter Egg:** Dancing near a Krasno-Division mecha causes it to look down at you, shrug, and join in with a heavy Soviet Kazachok squat-kick (Zolotoy mechas remain stoic).
- **Aviation Engine Audio Overhaul:** Removed metallic grating waveshaper brickwalling and gunfire `crackleBuf` spikes from aircraft audio—fighter jets now deliver a deep, chest-filling jet rumble & smooth afterburner roar, while standard jets and prop planes run warm and smooth.
- **Seamless Transport Plane Auto-Strapping:** Fixed the ignition-off `[I]` (and added parking-brake `[P]`) auto-strap check on Il-76MD & An-225 cargo holds so strapping/unstrapping vehicles inside transport planes works seamlessly just like naval barges.

---

## What's New in v30.8 ONLINE

### 0. Original In-Universe Branding & IP Clean-Room Pass (`js/config/*`, `js/tracks/*`, `js/cryptids/*`, `js/ocean_cryptids.js`)
- Replaced all real-world car trims (`NISMO` → `TRAMO`, `STI` → `STR`, `Type-R/VTEC` → `Spec-R/V-CAM`, etc.), 11 aftermarket rim brands, engine codes, circuit trademarks (`Zolotoy Nord-Ring`, `Zolotoy GP Complex`), aircraft & firearm designations, `Aramid` armor/tires, and cryptids (`Kamen-Kaiju`, `Klaxon Stalker`, `Phantom Dreadnought`) with 100% original in-universe lore names while preserving full save compatibility.

### 1. Synergistic Dynamic Weather & Fixed-Altitude Clouds (`js/weather.js`, `js/audio/audio_world_and_sfx.js`, `js/audio/audio_engines.js`)
- **Auto-Evolving Weather Fronts:** Weather evolves naturally every **3.5–6.5 minutes** (`Clear ↔ Overcast ↔ Rain ↔ Storm`, plus `Fog` & `Snow`), synced by the Room Host and toggleable in `[O] World & Weather`.
- **20–30 Second Staged Buildups:** Replaced instant weather snaps with a continuous atmospheric state (`cloudCover`, `cloudDarkness`, `windSpeed`, `gust`, `rainIntensity`, `snowIntensity`, `stormEnergy`, `wetness`). Clouds thicken and wind rises before rain starts, and road wetness smoothly alters tire grip and dries gradually afterward.
- **Fixed World-Altitude Multi-Layer Clouds:** Clouds stay at true world altitudes (**248–304m** low cumulus/storm deck with sunlit tops & dark storm bases, **585–640m** high cirrus deck) instead of chasing player height—pilots can climb into cloud mist, punch through storms, and break out into bright sunlight above the cloud layer.
- **Gradient Sky Dome & Grounded Sun Shafts:** Added a custom shader Sky Dome (zenith-to-horizon gradient, golden-hour warmth belt, Mie sun halo) and replaced random midday light streaks with subtle, sun-anchored shafts appearing **strictly during golden hour or post-storm clearing**.
- **Slanted Rain, Snow Sprites & Distance-Delayed Thunder:** Wind-slanted `LineSegments` rain streaks, soft circular snowflakes, double-flicker sheet lightning with distant horizon bolts, and **0.4s–2.5s distance-delayed thunder** paired with continuous wind/rain audio crossfading.

### 2. Tactical Telemetry UI/UX Revamp & Contracts Route Filtering (`css/tokens.css`, `css/hud.css`, `css/menu.css`, `css/map.css`, `css/modals.css`, `js/ui/*`, `js/map_ui.js`, `js/start_menu.js`)
- **Full-Screen 200 km Tactical Map (`[M]`):** Edge-to-edge viewport map with floating **Island Quick-Jump bar**, collapsible glass POI/Layer drawer, sharper biome cache, and dynamic resize.
- **Unified Context Action Dock & Adaptive Mini-Radar:** Bottom-center on-screen dock adapts across **Driving, Naval, Aviation, and On-Foot** modes with a live `HUD: FULL / MINIMAL / CLEAN` toggle and dynamic active-mode `CONTROLS ?` popover; mini-radar scales automatically by domain & speed (`300m` on foot up to `6.0 km` in jets); Solo radio chat collapses cleanly.
- **7-Section Sidebar Command Center (`[O]`):** Reorganized Options into **Controls & Input** (searchable single-source `KK.KEYBINDS` directory), **Graphics & HUD** (HUD Density/Scale/Opacity + toggle switches), **Audio & Radio**, **World & Weather** (with live Cloud/Wind/Wetness/Grip telemetry), **Tools & Summons**, **Ranks & Records**, and **Manual & Dev**.
- **Contracts Island & Route Filters (`[J]`):** Intra-island contracts now filter by **Island chips** + Start/Destination towns; Inter-island & All contracts support **From Island / Start Point / To Island / Destination** dropdowns, **`⇄ SWAP`**, **`Nearest`** pickup sorting, and 1-click Reset.
- **Streamlined 3D Showroom Start Menu:** Added `STAGE VIEW` toggle, fixed live fleet search focus, and synced Settings with the in-game Command Center.

---

## Previous Milestones (v22.0 – v30.3)

- **v29.1 – v30.3 ONLINE — Modular World & Avatar Builders, Realistic Part Failures & Racetrack Polish (`js/world/*`, `js/tracks/*`, `js/physics.js`):** Split world generation into 10 modular `js/world/*` files, added realistic part failure physics (brakes, drivetrain, steering, engine, suspension, hubs, tires), open-bay hangars, real 3D AI patrol jets (`Z-15E`, `K-34`, `K-25`, `Falke-140`), personal Start Circle racing with 2× off-track penalty, directional vehicle damage, and 320 km/h Zolotoy Police AI.
- **v28.0 ONLINE — Kamen-Kaiju Boss, Zolotoy Mega-City & ZIA Mega-Airport (`js/cryptids.js`, `js/zolotoy_city.js`, `js/zolotoy_airport.js`, `js/start_menu.js`):** Multi-joint articulated Kamen-Kaiju boss (Plasma Breath, Nuclear Pulse, Tail Sweep), 3.36 × 3.36 km Zolotoy Mega-City & dual-runway Zolotoy International Mega-Airport, tiered armored collision physics, mechanical foley soundscape, and full-bleed 3D Showroom Start Menu.
- **50-Tier Progression & Garage Overhaul (`js/config.js`, `js/progression.js`, `js/garage_blueprint.js`, `css/style.css`):** Expanded progression to 50 ranks across 5 eras with real perks and cash bonuses, 42 tracked achievements, and a persistent garage service strip with quick-part pills.
- **Enterable Interiors, Motels & Settlement Detail Pass (`js/settlements.js`, `js/core/*`):** Cached procedural architectural textures (0 external assets), enterable roadside motels (\$70/night sleep to 06:30 dawn with multiplayer sync), revamped log cabins & AZS gas stations, solid on-foot building wall collision, collision-free town ring layouts, flat level mountain roads, and terrain-conforming fences.
- **Articulated 3D Trailers, Hi-Fi Procedural Radio & Armor/PvP (`js/trailer.js`, `js/audio.js`, `js/config.js`):** Full 3D articulated trailer physics, dedicated hi-fi radio music bus with ~95-second evolving procedural stations, 6-tier body armor for fortress raids, and shooter-confirmed zero-phantom-hit PvP registration.

---

<details>
<summary><strong>Archive: Earlier Milestones (v16.5 – v21.1)</strong></summary>

### v21.1 ONLINE
- **Aviation Overhaul (`js/planes.js`):** 7+ detailed aircraft (including K-34 Utkonos & Falke-140 VTOL), unrestricted 6-DOF quaternion flight, high-G speed bleed & wingtip condensation, fuel simulation with dead-stick glide, spring-damper landing gear, 5-flare salvos, tracking radar & AAM/AGM missiles, and Kamen-Kaiju anti-air encounters.
- **On-Foot Firearms, Parachutes & Oblast Pursuit Chases (`js/main.js`, `js/vehicle_builder.js`, `js/town_npcs.js`):** Mid-air parachute ejection, 7 articulated right-handed firearms with barrel-line ballistics, Village Gun Shops & Armories, HP/Aramid armor with shell-shock & tinnitus, WASTED/BUSTED flow, 5-star Soviet Militsiya chases (Sushizi Kimo, OMON VTR-80, Spetsnaz K-72B, spike strips), and full multiplayer sync.
- **Weak-PC Optimization & Polish (`js/main.js`, `js/ui.js`, `js/particles.js`, `js/weather.js`):** Zero shader-recompile freezes, pooled police rigs, `POTATO / LOW / MED / HIGH` presets + live resolution scaling, universal pointer-lock, and weathered in-game models for secret Soviet wreck sites (T-72B, BM-21 Grad, ZSU-23-4 Shilka).

### v18.5 ONLINE
- **Ostrov Tropika Archipelago Expansion:** Added 4 outer tropical islands (**Pulau Rempah**, **Pulau Batu Api**, **Pulau Kelapa Barat**, **Pulau Naga Utara**) with 5 stilt villages and 4 wooden stilt boat ports.
- **Zolotoy City Expansion & Curving Tram:** 500m **Burj Mahiba** centerpiece, 3-car articulated electric tram on curved rails, 40 AI city vehicles, 48 pedestrians, and upgraded Zolotoy suburbs (**Solnechny Heights**, **Steppe Hyper-Logistics Park**, **Savanna Marina Port**).
- **Geopolitical Lore & Environmental Landmarks:** Abandoned Eastern Tropical Causeway, Savanna Mega-Bridge fortified checkpoints, Mainland Ghost-City ruins, Site-140 Frozen Syndicate Smuggler Dock, and in-game Archipelago Lore dossier.

### v17.6.1 – v18.3
- **Engine & Driving Physics (`js/physics.js`, `js/world.js`, `js/ui.js`):** Zero-GC 120 Hz physics & weather loops, 2D spatial hash grids for roads/buildings, dirty-checked HUD DOM updates, Kamm friction circle & slip-angle tires, mud wheelspin & turbo spool, and keyboard counter-steer assist.
- **Abyssal Sea Cryptids & Cat 1–5 Hurricanes (`js/ocean_cryptids.js`, `js/hazards.js`, `js/audio.js`):** Phantom Ghost Dreadnought, El Gran Maja (34m Megalodon), The Bloop (120m+ Kraken), volumetric Cat 1–5 hurricanes with calm eyes and storm soundscapes.
- **UX Polish:** 1-click Quick Deploy, collapsible solo ONLINE/LAN panel, bottom-center quick vehicle controls dock, and sea-threat / hurricane barometer banner.

### v16.5 – v17.6
- Recessed wheel wells across 17 wheeled vehicles, Nautical Helm & drive-on barges (`js/boats.js`), CPM2 Blueprint Garage & analog cluster, and zero-dependency WSS online multiplayer (`js/network.js`).

</details>
