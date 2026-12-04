# Krasno-Kamenka Oblast v28.0 ONLINE — Open-World Sandbox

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
| **On-Foot & Combat** | `F` Interact · `Shift+F` Exit / Parachute Eject · `E` Inventory · `LMB/RMB` Shoot / ADS · `R` Reload · `RMB` (unarmed) Emote Wheel |
| **Armor & Turrets** | `LMB` Cannon · `RMB` Scope · `Shift` Roof MG / 40mm · `Z` FLIR/NVD · `G` Smoke/APS/Radar · `;` Armor Viewer · `` ` `` LRF/FCS |
| **Aviation** | `W/S` Throttle · `Arrow Keys` Pitch/Roll · `A/D` Rudder · `G` Gear · `V` VTOL · `1/2/3` Weapons · `B` Flares · `Space` Airbrake |
| **Naval** | `W/A/S/D` Helm · `U` Barge Ramp · `P` Anchor · `Space` Walk Deck · `L/K` Nav Lights / Searchlight |
| **Camera & Menus** | `C` / `Scroll` Camera / Zoom · `M` 200 km GPS Map · `J` Contracts · `O` Options & Field Manual · `F3` Perf HUD · `F9` Screenshot |

---

## What's New in v28.0 ONLINE

### 1. Godzilla Kaiju Boss & Cryptid Combat Overhaul (`js/cryptids.js`)
- **Full Multi-Joint Kaiju Articulation:** Articulated titan legs (hip → knee → ankle), 3-segment neck & head crane, 7-segment S-wave/whip tail, articulated arms, and sequential tail-to-neck glowing dorsal plates with dynamic cyan lighting.
- **Signature Kaiju Attacks:** Sweeping **Thermal Meltdown Atomic Breath** (superheats coolant/EGT + Radiation EMP), **Close-Range Nuclear Pulse** radial shockwave ring (`<52m`), and **Coiled Tail Sweep** broadside smash, complete with combat fatigue, stagger immunity, and building collision across cryptids.

### 2. Armored Collision Tiers, Physics Guards & Pro Garage Tuning (`js/physics.js`, `js/garage_blueprint.js`, `js/config.js`)
- **Tiered Armored vs. Civilian Collision Physics:** Mass-weighted ramming across Civilian, APC, and Heavy MBT weight classes with low-bounce metallic grind, tire-pinch blowouts, headlight smashing, and exposed track wear.
- **Multi-Point Anti-Underground Floor Guard & Bridge Rails:** Center, front-bumper, and rear-bumper terrain guards prevent chassis clipping on steep mountain inclines or bridge edges, paired with smooth high-speed guardrail deflection and self-straightening.
- **Pro Tuning Studio Additions:** Live Garage controls for **AWD Center Torque Split**, **Aero Wing Downforce Trim**, **Brake Bias**, and selectable **Tire Compounds & Tire Brands**.

### 3. Mechanical Foley & Engine Lifecycle Audio (`js/audio.js`)
- **Authentic Vehicle Mechanical Soundscape:** Coolant-temperature and diesel/gas-aware engine starter cranking, realistic shutdown sequences, hot-engine metal cooling ticks, gear-shift clunks with exhaust pops, suspension thumps, handbrake clicks, and tire blowout pops.

### 4. Zolotoy Mega-City (4× Area) & Zolotoy International Mega-Airport (`js/zolotoy_city.js`, `js/zolotoy_airport.js`, `js/world.js`, `js/map_ui.js`)
- **3.36 × 3.36 km Dubai-of-the-Savanna Metropolis:** 8-lane Sheikh Zolotoy Expressway, urban canal, elevated metro line, unified **Multi-Level Surface Deck Engine** (slabs, curved ramps, spirals), dark-concrete multi-level parking garages, flush-aligned Grand Mahiba Mall escalators, and a fully furnished enterable **Ski Zolotoy Galleria**.
- **Zolotoy International Mega-Airport (ZIA):** Dual non-intersecting parallel runways (`RWY 36L/18R` at 1,520m & `RWY 36R/18L` at 1,420m), enterable 260m Midfield Terminal 1 with 10 glass jetbridges, elevated departures viaduct & 2-level parking deck, 92m ATC mega-tower with spinning radar, cargo hangars, Southern Defense Pact military wing, and ambient jet traffic.

### 5. 3D Interactive Start Menu, Tactical HUD & 60+ FPS Optimization (`js/start_menu.js`, `css/style.css`, `index.html`, `js/world.js`, `js/vehicle_builder.js`, `js/ai_entities.js`)
- **Full-Bleed 3D Showroom Stage:** Live interactive 3D vehicle + avatar turntable with orbit/zoom and camera presets (`HERO / DRIVER / LOW / OVERHEAD`), left-rail Command Hub (`GARAGE / CHARACTER / IDENTITY / SETTINGS`), boot loader, and `[F3]` performance monitor.
- **60+ FPS Performance Pass:** Instanced East/West skyline batching, `<130m` proximity streaming for city interiors/props, static town mesh merging, fast `MeshLambertMaterial` shaders for matte terrain/foliage, unified headlight SpotLight, throttled distant POI hubs, 50% lighter Savanna tall grass, and disabled ambient wildlife for maximum frame rates.

---

## Previous Milestones (v22.0 – v25.5)

- **50-Tier Progression & Garage Overhaul (`js/config.js`, `js/progression.js`, `js/garage_blueprint.js`, `css/style.css`):** Expanded progression to 50 ranks across 5 eras with real perks and cash bonuses, 42 tracked achievements, and a persistent garage service strip with quick-part pills.
- **Enterable Interiors, Motels & Settlement Detail Pass (`js/settlements.js`, `js/main.js`, `js/world.js`):** Cached procedural architectural textures (0 external assets), enterable roadside motels (\$70/night sleep to 06:30 dawn with multiplayer sync), revamped log cabins & AZS gas stations, solid on-foot building wall collision, collision-free town ring layouts, flat level mountain roads, and terrain-conforming fences.
- **Articulated 3D Trailers, Hi-Fi Procedural Radio & Armor/PvP (`js/trailer.js`, `js/audio.js`, `js/config.js`, `js/main.js`):** Full 3D articulated trailer physics, dedicated hi-fi radio music bus with ~95-second evolving procedural stations, 6-tier body armor for fortress raids, and shooter-confirmed zero-phantom-hit PvP registration.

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
