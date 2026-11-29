# Krasno-Kamenka Oblast v22.0 ONLINE — Open-World Sandbox

A massive 200 km × 200 km open-world off-road driving, aviation, naval exploration, armored combat, firearms, Militsiya chase, and cryptid horror sandbox set across the Siberian frontier and surrounding 11-island geopolitical archipelago, featuring zero-dependency WebSocket-over-TLS online multiplayer.

---

## What's New in v22.0 ONLINE
- **Bastion-140 Rogue AI Fortress Island (`js/ai_fortress.js`, `js/world.js`, `js/network.js`):** A ~2.1 km fortified rogue AI island between Severnyy Proving Ground and Site-140 guarded by 3 SAM batteries, 7 AA cannons, 5 coastal guns, 4 patrolling UCAV drones, and sweeping night searchlights. All 15 installations are individually targetable and multiplayer-synced; destroying them unlocks a **$5,000,000 glowing Gold Vault** at the fortress core (rebuilds every 15 minutes).
- **3-Tier Aircraft Cockpits & Modular Per-Component Plane Damage (`js/planes.js`, `js/main.js`):** Primitive analog, Cold War standard, and modern 3-MFD HOTAS cockpits (tilting stick, sliding throttle, live artificial horizon, radar, and live aircraft damage diagram MFD). Every aircraft has individual module HP (engines, wings, tail, fuel tanks, guns, pilot, plus a unique special module per airframe), visible flush exterior battle damage/scorch marks, detaching wing stores/contrails when wings break, and fixed VTOL hover takeoff & F-205E tail insignia alignment.
- **Revamped Aviation & Handheld Weapon Audio (`js/audio.js`):** Rebuilt jet/prop engine audio with Doppler shift and exterior loudness, punchy rotary cannon & handheld firearm synthesis with canyon echo, plus Gun Shop **9K38 Igla-S MANPADS** and **9M133 Kornet ATGM** launchers.
- **Roaming Godzilla & 100 Achievements (`js/cryptids.js`, `js/config.js`, `js/progression.js`):** Godzilla now roams the archipelago organically (unmarked on the `[M]` map), Yeti/Snowman leave flying aircraft alone, and **+58 new achievements** (100 total) track stunts, close calls, combat, repairs, fortress raids, and exploration.
- **Cartographic World Map & Multi-Altitude Clouds (`js/map_ui.js`, `js/weather.js`):** Upgraded `[M]` map with smooth shaded topography, clean contours, bathymetry, and fast single-pass rendering; added jitter-free 3-deck clouds as an altitude cue.
- **Hardware Auto-Detection, GPU Pooling & Multiplayer Optimization (`js/main.js`, `js/ai_fortress.js`, `js/planes.js`, `js/network.js`):** Automatic preset selection on first launch, pooled weapon tracers & fortress shells, shared `[X]` X-Ray material, remote plane VRAM cleanup, 10 Hz radar sweeps, parked plane & NPC multiplayer sync, and adaptive sparse MP broadcasts (~45% smaller packets, ~74% less idle traffic).

## Previous Release (v21.1 ONLINE)
- **Aviation Overhaul (`js/planes.js`):** 7 detailed aircraft (including Su-34 Fullback & Falke-140 VTOL), unrestricted 6-DOF quaternion flight (barrel rolls & loops), high-G speed bleed & wingtip condensation ribbons, fuel simulation (with realistic dead-stick glide when empty), airbrakes/wheel brakes, spring-damper oleo landing gear, 5-flare salvos, tracking radar & AAM/AGM missiles, and **Godzilla Anti-Air Atomic Breath** encounters.
- **On-Foot Firearms, Parachutes & GTA-Oblast Chases (`js/main.js`, `js/vehicle_builder.js`, `js/town_npcs.js`):** Mid-air parachute ejection (`[Shift+F]` / `[F]`), 7 articulated right-handed firearms with per-weapon 1-hand/2-hand stances & barrel-line ballistics, Village Gun Shops & Armories, player HP/Kevlar armor with shell-shock & tinnitus, WASTED/BUSTED flow, 5-star Soviet Militsiya chases (Suzuki Jimny cruisers, OMON BTR-80s, Spetsnaz T-72Bs, spike-strip roadblocks), and full multiplayer sync.
- **Weak-PC Optimization & Polish (`js/main.js`, `js/ui.js`, `js/particles.js`, `js/weather.js`):** Zero shader-recompile freezes on light toggles, pooled police rigs, `POTATO / LOW / MED / HIGH` presets + live resolution scaling and individual effect toggles, universal pointer-lock across Car / Plane / Boat / On-Foot modes, and weathered in-game models for all 3 secret Soviet military wreck sites (T-72B, BM-21 Grad, ZSU-23-4 Shilka).

---

## Previous Milestones (v18.5 ONLINE)

### 1. Ostrov Tropika Indonesian Archipelago Expansion (+4 Outer Islands)
- **4 New Surrounding Tropical Islands (`js/config.js`, `js/world.js`, `js/settlements.js`):** Added **Pulau Rempah** (Spice Isle), **Pulau Batu Api** (largest southern basalt/volcanic isle with coastal-to-highland road), **Pulau Kelapa Barat** (rubber-plantation west strait post), and **Pulau Naga Utara** (northern maritime outpost), complete with 5 new Indonesian stilt villages (`Pelabuhan Rempah`, `Pelabuhan Batu Api`, `Desa Karang Selatan`, `Kampung Karet`, `Pelabuhan Naga`) and 4 new wooden stilt boat ports.

### 2. Zolotoy City 400% Expansion, 500m Burj Mahiba & Articulated Curving Tram
- **400% Larger Non-Grid Dubai-of-the-Savanna Skyline (`js/world.js`):** Expanded to `1,680m × 1,680m` with a sweeping 6-lane Circular Ring Expressway (`R = 680m`), wide 6-lane Cross Boulevards, 4 Diagonal Grand Avenues, **The Mahiba Mall**, **Zolotoy Marina Galleria & Indoor Ski Dome**, **Burj Al-Steppe Sail Hotel**, **Silver Directive Twin Towers + Skybridge**, 12 giant illuminated lore billboards, and dynamic working night lighting.
- **500-Meter Burj Mahiba Centerpiece:** Y-shaped 3-wing spiraling setback mega-tower rising 500m above its reflecting fountain lagoon with vertical LED light strips, sky-lounge halos, and pulsing aviation beacons.
- **Proper Turning 3-Car Articulated Electric Tram:** Built curved dual steel rails with 75m rounded corner fillets and bogie-sampled articulated car placement + flexible bellows so every car smoothly bends around corners.
- **Upgraded City NPC AI:** 40 AI vehicles cruising the curved Ring Expressway, cross boulevards, and diagonal avenues (yielding cleanly for players & lighting headlights at night) + 48 strolling pedestrians.

### 3. Industrial-Superhuman Zolotoy Suburbs (`js/settlements.js`)
- Upgraded **Solnechny Heights (#17)**, **Steppe Hyper-Logistics Park (#18)**, and **Savanna Marina Port (#19)** with titanium/glass sky-villas, illuminated solar gateway arches, spinning gyro energy pylons, Project EINHEIT heavy robotics gantries & cryo-silos, and a rotating Coastal Kaiju Early-Warning Sonar Tower.

### 4. Geopolitical Lore & 4 Environmental Storytelling Landmarks
- **Abandoned Eastern Tropical Causeway (`_buildTropikaBridgeRuins`):** Half-built concrete piers, snapped steel trusses, abandoned construction crane, and Directive 140 warning signs jutting into the sea from both Mainland SE and Ostrov Tropika NW.
- **Savanna Mega-Bridge Fortified Checkpoints (`_buildMegaBridgeCheckpoints`):** Armored quarantine gantries, guard bunkers, strobe beacons, floodlights, and flanking dragon's teeth tank traps on both bridgeheads.
- **Mainland Ghost-City Ruins (`_buildMainlandGhostCities`):** 3 evacuated Soviet Central Clearinghouse residential districts with hollowed Khrushchyovkas, bus wrecks, and faded Vostochny Combine signs.
- **Site-140 Frozen Syndicate Smuggler Dock (`_buildSite140SmugglerDock`):** Flickering red-lit clandestine jetty & isotope drop depot on Site-140's outer rim, paired with 5 new geopolitical smuggling & Southern Defense Pact contracts and an in-game **📜 ARCHIPELAGO LORE** dossier in `[O] OPTIONS`.

---

## Previous Milestones (v17.6.1 – v18.3)

### 1. Performance & Engine Architecture
- **Zero-GC Physics & Weather Loops:** Pre-allocated reusable scratch vectors, quaternions, typed arrays, and colors inside the 120 Hz vehicle physics substep (`js/physics.js`), main loop (`js/main.js`), and weather controller (`js/weather.js`).
- **Spatial Hash Acceleration (`js/world.js`):** Road segments and building colliders use 2D spatial hash grids alongside baked per-chunk surface/height metadata for fast vehicle terrain queries.
- **Cached & Dirty-Checked HUD (`js/ui.js`):** All HUD DOM references are cached and guarded with dirty-checking on text, style, attribute, and class writes; sensible device-pixel-ratio caps protect high-DPI laptops.

### 2. Driving Feel & Off-Road Realism (`js/physics.js`)
- **Kamm Friction Circle & Slip-Angle Tires:** Progressive lateral breakaway and combined braking/turning grip via a lightweight Pacejka-style slip curve.
- **Mud Wheelspin & Turbo Spool Model:** Driven wheels spin up naturally in deep mud and steep climbs, allowing RPM to climb into the powerband and turbos to spool when bogged.
- **Keyboard Counter-Steer Assist & Balanced Wear:** Subtle self-aligning drift recovery for keyboard play, fixed overheat part-wear keys (`fuelRails`, `fuelInjectors`, etc.), and gentler normal-cruising wear while keeping abuse damage impactful.

### 3. Foreboding Abyssal Sea Cryptids (`js/ocean_cryptids.js`)
- **Possessed Yamato (Ghost Dreadnought):** Sweeping bridge searchlight, spectral fog shroud, tracking turrets, rising sea dread, and telegraphed 460mm salvos with water-column spouts and shockwaves.
- **El Gran Maja (34m Megalodon):** 4-stage predator loop (**Stalking → Submerging → Breach / Lunge → Retreating**) across open-ocean straits, capable of rolling vessels unless evaded or repelled.
- **The Bloop (120m+ Abyssal Kraken):** Subsurface bioluminescent omen, rotating maelstrom whirlpool that pulls boats inward, and telegraphed 42m tentacle slams.

### 4. Physical Cat 1–5 Ocean Hurricanes & Storm Soundscape (`js/hazards.js`, `js/weather.js`, `js/boats.js`, `js/audio.js`)
- **Volumetric Storm Structure:** Towering rotating eyewall cloud cylinder, open **Calm Eye**, spiral rainbands, sea-spray collar, and internal eyewall lightning flashes.
- **Dynamic Sea & Weather Coupling:** Cyclonic wind drift, rogue wave heaving, wind-tilted rain, and eerie sudden calm inside the eye.
- **Procedural WebAudio Terror:** Layered hurricane roar, sub-bass thalassophobia sea-dread drone, NOAA Bloop sonar sweeps, ghost battleship foghorn, and Megalodon breach impacts.

### 5. Intuitiveness & UX Polish (`index.html`, `css/style.css`, `js/start_menu.js`, `js/ui.js`)
- **1-Click Quick Deploy:** Jump straight into Krasno-Kamenka from the first title screen with **⚡ QUICK DEPLOY**, or use the full Rig + 200 km Archipelago Spawn Map flow right beside it.
- **Cleaner Solo HUD:** Collapsible top-right **🌐 ONLINE / LAN** panel starts compact in Solo mode and auto-expands when hosting or joining a room.
- **Quick Vehicle Systems & Controls Bar:** Clickable bottom-center toggles for Lights `[L]`, 4WD `[V]`, Diffs `[2/3]`, Winch `[T]`, Flip `[U]`, Camera `[C]`, and a toggleable `[?] CONTROLS` cheat-sheet.
- **Sea Threat & Hurricane Barometer Banner:** Dedicated top-center sonar/radar threat alerts, Cat 1–5 hurricane phase & pressure readout (**APPROACHING / EYEWALL / INSIDE THE EYE**), plus 1-click **Cat-5 Hurricane / Megalodon / The Bloop / Yamato** spawn triggers in `[O] OPTIONS → World & Weather`.

---

## Previous Milestones (v16.5 – v17.6)
- **Recessed Wheel Wells & Clean Arches (`js/vehicle_builder.js`):** Clamped inner wheel-well liners across 17 wheeled vehicles and sculpted semicircular GT-R R35 arches.
- **Nautical Helm & Drive-On Barges (`js/boats.js`):** Dedicated vessel helm HUD, coastal port summon pads, Zubr Hovercraft, Serna Barge, Patrol Boat, and Strela-X1 Speedboat.
- **CPM2 Blueprint Garage & Analog Cluster:** Interactive 2D vehicle part blueprint, 5 fictional part brands, dyno tuning, and analog tachometer/speedometer cluster.
- **WSS Online Multiplayer (`js/network.js`):** Zero-dependency room-code multiplayer with shared world state, co-op convoys, rescue winches, and pit-crew field assistance.
