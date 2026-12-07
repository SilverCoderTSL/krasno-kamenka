# Krasno-Kamenka Oblast v29.1 ONLINE — Open-World Sandbox

A massive 200 km × 200 km browser-based open-world off-road driving, aviation, naval exploration, armored combat, firearms, Militsiya chase, and cryptid horror sandbox built with Three.js. Set across the Siberian frontier and a 10-island geopolitical archipelago, with zero-dependency WebSocket-over-TLS online multiplayer.

---

## Quick Start

Serve the folder with any static HTTP server (no build step required) and open `index.html` in a modern browser:

```bash
# Python 3
python -m http.server 8080

# or Node.js
npx serve .
```

### Core Controls
| Mode | Keybinds |
| :--- | :--- |
| **Driving** | `W/A/S/D` Drive/Steer · `Space` Handbrake · `P` Park · `V` 2H/4H/4L · `2/3` Diff Locks · `I` Ignition · `T/Y` Winch/Cut · `U` Flip Rig · `X` 3D X-Ray |
| **Racetracks** | Drive into the cyan **Start Circle** & press `G` (or click **GO**) for a personal 5→1 launch countdown |
| **On-Foot & Combat** | `F` Interact · `Shift+F` Exit / Parachute Eject · `E` Inventory · `LMB/RMB` Shoot / ADS · `R` Reload · `RMB` (unarmed) Emote Wheel |
| **Armor & Turrets** | `LMB` Cannon · `RMB` Scope · `Shift` Roof MG / 40mm · `Z` FLIR/NVD · `G` Smoke/APS/Radar · `;` Armor Viewer · `` ` `` LRF/FCS |
| **Aviation** | `W/S` Throttle · `Arrow Keys` Pitch/Roll · `A/D` Rudder · `G` Gear · `V` VTOL · `1/2/3` Weapons · `B` Flares · `Space` Airbrake |
| **Naval** | `W/A/S/D` Helm · `U` Barge Ramp · `P` Anchor · `Space` Walk Deck · `L/K` Nav Lights / Searchlight |
| **Camera & Menus** | `C` / `Scroll` Camera / Zoom · `M` 200 km GPS Map · `J` Contracts · `O` Options & Field Manual · `F3` Perf HUD · `F9` Screenshot |

---

## What's New in v29.1 ONLINE

### 1. Full Modular Architecture & Grounding Overhaul (`js/world/*`, `js/avatar/avatar_builder.js`)
- **Modular World & Avatar Builders:** Replaced the legacy `js/world.js` monolith with 10 focused `js/world/*` modules and extracted human avatars into `js/avatar/avatar_builder.js`.
- **Zero-Float Grounding & Restored Supercars:** Grounded regional/international airports, start-line grandstands, Zolotoy Airport parked jets, and North Islands compounds; restored full high-detail `Toroferro V10/V12` and `NSX Type-R` meshes; lowered 6×6 & 8×8 heavy trucks (`MAZ-537`, `KamAZ`, `BTR-80`, `BM-21`) to realistic IRL stances.
- **Open-Bay Plane Hangars & Real NPC Aircraft:** Upgraded regional and Zolotoy maintenance hangars into open-front detailed workshops (roof trusses, bay lights, workbenches, tool chests, spare turbines, fuel drums, boarding stairs) and replaced primitive patrol jets with real in-game `F-15E`, `Su-34`, and `Su-25` aircraft models.

### 2. Racetrack Clarity, Personal Start Circle & Sky/Night Visuals (`js/tracks/*`, `js/weather.js`, `js/settlements.js`, `js/zolotoy_city.js`)
- **Crystal-Clear Circuits & Personal Launch:** Added 1-draw-call instanced glowing directional chevrons along circuits and a glowing floating **Start Circle** with a clickable **GO** button / `[G]` shortcut for a personal 5→1 countdown that never affects other players or auto-starts when cruising.
- **Low Clouds, Smooth Sun Rays & Zero-PointLight Night Illumination:** Added world-wrapped low cloud decks with non-jittering crepuscular sun rays, fixed Zolotoy City distance pop-in jitter with hysteresis, and added weak-PC-friendly night streetlamp light pools & glowing Zolotoy skyscraper facades.

### 3. Directional Vehicle Damage, In-Place X-Ray Brakes & Realistic Workshop Timers (`js/physics.js`, `js/vehicles/builder_core.js`, `js/core/garage_and_world_ops.js`)
- **Directional Damage & Damageable Taillights:** Rear impacts now damage taillights, exhaust manifold, and rear shocks with zero front radiator/headlight damage; cracked windshields render on both 3D exterior glass and 1st-person cockpit/hood view.
- **In-Place X-Ray Brakes & Real Brake Wear:** X-Ray mode swaps the real wheel brake rotors/calipers in-place so alignment is 100% exact at every lift, camber, and steer angle, with real brake pad wear that persists after cooling.
- **Workshop Repair Timers & No Auto-Refuel:** Garage part/system repairs now run timed workshop jobs, and Full Overhauls no longer auto-refuel tanks.

### 4. Audio, Combat, Zolotoy Police AI, Avatars & UI Polish (`js/audio.js`, `js/ai_entities.js`, `js/ui.js`, `js/start_menu.js`)
- **Engine/Turbo Mixer & Miles-Away Jet Rumble:** Routed all turbocharger audio through the Engine volume slider, deepened fighter jet turbine rumble, added per-vehicle remote player & NPC engine/horn timbres, and extended distant plane rumble to **3.8 km**.
- **320 km/h Zolotoy Police & Combat Fixes:** Upgraded Zolotoy Police supercars to 320 km/h with predictive PIT flanking, obstacle whiskers, ambient patrol chase-joining, dedicated **Police Uniforms** (`police_cap`, badge, epaulets, holster), working NPC gunfire damage to players, and tank hits on NPC cars/drivers.
- **Articulated Avatars, Host-Only World Controls, Dev Verification & Start Menu Favorites:** Added elbow/knee joints, smooth Cossack dance, bouncy ragdolls, reorganized `[O]` Options with Host-only locks for weather/disasters/cryptids, standalone SHA-256 Dev Access verification (hiding dev-only items from non-dev shops), and Start Menu fleet search, category chips, and **★ Favorites**.

---

## Previous Milestones (v22.0 – v28.0)

- **v28.0 ONLINE — Godzilla Kaiju Boss, Zolotoy Mega-City & ZIA Mega-Airport (`js/cryptids.js`, `js/zolotoy_city.js`, `js/zolotoy_airport.js`, `js/start_menu.js`):** Multi-joint articulated Godzilla boss (Atomic Breath, Nuclear Pulse, Tail Sweep), 3.36 × 3.36 km Zolotoy Mega-City & dual-runway Zolotoy International Mega-Airport, tiered armored collision physics, mechanical foley soundscape, and full-bleed 3D Showroom Start Menu.
- **50-Tier Progression & Garage Overhaul (`js/config.js`, `js/progression.js`, `js/garage_blueprint.js`, `css/style.css`):** Expanded progression to 50 ranks across 5 eras with real perks and cash bonuses, 42 tracked achievements, and a persistent garage service strip with quick-part pills.
- **Enterable Interiors, Motels & Settlement Detail Pass (`js/settlements.js`, `js/core/*`):** Cached procedural architectural textures (0 external assets), enterable roadside motels (\$70/night sleep to 06:30 dawn with multiplayer sync), revamped log cabins & AZS gas stations, solid on-foot building wall collision, collision-free town ring layouts, flat level mountain roads, and terrain-conforming fences.
- **Articulated 3D Trailers, Hi-Fi Procedural Radio & Armor/PvP (`js/trailer.js`, `js/audio.js`, `js/config.js`):** Full 3D articulated trailer physics, dedicated hi-fi radio music bus with ~95-second evolving procedural stations, 6-tier body armor for fortress raids, and shooter-confirmed zero-phantom-hit PvP registration.

---

<details>
<summary><strong>Archive: Earlier Milestones (v16.5 – v21.1)</strong></summary>

### v21.1 ONLINE
- **Aviation Overhaul (`js/planes.js`):** 7+ detailed aircraft (including Su-34 Fullback & Falke-140 VTOL), unrestricted 6-DOF quaternion flight, high-G speed bleed & wingtip condensation, fuel simulation with dead-stick glide, spring-damper landing gear, 5-flare salvos, tracking radar & AAM/AGM missiles, and Godzilla anti-air encounters.
- **On-Foot Firearms, Parachutes & Oblast Pursuit Chases (`js/main.js`, `js/vehicle_builder.js`, `js/town_npcs.js`):** Mid-air parachute ejection, 7 articulated right-handed firearms with barrel-line ballistics, Village Gun Shops & Armories, HP/Kevlar armor with shell-shock & tinnitus, WASTED/BUSTED flow, 5-star Soviet Militsiya chases (Suzuki Jimny, OMON BTR-80, Spetsnaz T-72B, spike strips), and full multiplayer sync.
- **Weak-PC Optimization & Polish (`js/main.js`, `js/ui.js`, `js/particles.js`, `js/weather.js`):** Zero shader-recompile freezes, pooled police rigs, `POTATO / LOW / MED / HIGH` presets + live resolution scaling, universal pointer-lock, and weathered in-game models for secret Soviet wreck sites (T-72B, BM-21 Grad, ZSU-23-4 Shilka).

### v18.5 ONLINE
- **Ostrov Tropika Archipelago Expansion:** Added 4 outer tropical islands (**Pulau Rempah**, **Pulau Batu Api**, **Pulau Kelapa Barat**, **Pulau Naga Utara**) with 5 stilt villages and 4 wooden stilt boat ports.
- **Zolotoy City Expansion & Curving Tram:** 500m **Burj Mahiba** centerpiece, 3-car articulated electric tram on curved rails, 40 AI city vehicles, 48 pedestrians, and upgraded Zolotoy suburbs (**Solnechny Heights**, **Steppe Hyper-Logistics Park**, **Savanna Marina Port**).
- **Geopolitical Lore & Environmental Landmarks:** Abandoned Eastern Tropical Causeway, Savanna Mega-Bridge fortified checkpoints, Mainland Ghost-City ruins, Site-140 Frozen Syndicate Smuggler Dock, and in-game Archipelago Lore dossier.

### v17.6.1 – v18.3
- **Engine & Driving Physics (`js/physics.js`, `js/world.js`, `js/ui.js`):** Zero-GC 120 Hz physics & weather loops, 2D spatial hash grids for roads/buildings, dirty-checked HUD DOM updates, Kamm friction circle & slip-angle tires, mud wheelspin & turbo spool, and keyboard counter-steer assist.
- **Abyssal Sea Cryptids & Cat 1–5 Hurricanes (`js/ocean_cryptids.js`, `js/hazards.js`, `js/audio.js`):** Possessed Yamato ghost dreadnought, El Gran Maja (34m Megalodon), The Bloop (120m+ Kraken), volumetric Cat 1–5 hurricanes with calm eyes and storm soundscapes.
- **UX Polish:** 1-click Quick Deploy, collapsible solo ONLINE/LAN panel, bottom-center quick vehicle controls dock, and sea-threat / hurricane barometer banner.

### v16.5 – v17.6
- Recessed wheel wells across 17 wheeled vehicles, Nautical Helm & drive-on barges (`js/boats.js`), CPM2 Blueprint Garage & analog cluster, and zero-dependency WSS online multiplayer (`js/network.js`).

</details>
