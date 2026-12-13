# ANOMALY-09: THE SITE 140 WRAITH
**Game:** *Krasno-Kamenka Oblast*  
**Biome / Sector:** Site 140 (Radioactive Exclusion Wasteland & Overgrown Jungle Perimeter)  
**Archetype:** Multi-Phase Psychological Stalker & Vehicular Pursuit Boss  

---

## 1. Lore & Acoustic Signature
Born from the collective grief and radiation-charred remains of civilians trapped during the Site 140 nuclear detonation, **The Wraith** is a towering (~2.75 m), emaciated humanoid manifestation of charred necrotic flesh, exposed ivory ribs over glistening internal viscera, and a pale blood-streaked feminine face framed by ragged black hair.

- **Visual Identifiers:**
  - Asymmetrical hollow pitch-black eye sockets (oversized staring left eye, smaller strained right eye) with tiny glowing white pinhole pupils.
  - In **Phase 3**, her mouth stretches inside her cheeks into a razor-toothed U-shaped Cheshire grin.
  - In **Phase 4**, her white pupils roll upward into her upper lids to leave pure black voids, her right hand rises palm-forward with 5 gleaming bone-chrome fingers, and once the countdown hits zero, her lower mandible unhinges downward in a cavernous vertical gape.
- **Acoustic Cues (Web Audio API):**
  - **Phase 1:** Sparse, wet formant-filtered throat sobs separated by 6–11 seconds of dead, eerie silence.
  - **Phase 2–3:** Wet glottal vocal-fry breathing and Geiger-counter static bleeding into the vehicle's dashboard radio.
  - **Phase 4 Countdown:** Hard electrical ignition-kill relay click, followed by a crisp bone-knuckle snap and descending sub-bass thud every **2.0 seconds** as each finger curls down (`5 -> 4 -> 3 -> 2 -> 1 -> 0`).
  - **Phase 4 Pursuit:** Dissonant dual-voice banshee wail (`310 Hz` + `329 Hz` minor-second harmonic shimmer + `920 Hz` hollow throat formant) paired with heavy bounding footfall sub-thuds.

---

## 2. Four-Phase Escalation & Trigger Logic

| Phase | Trigger Condition | Behavior & Player Feedback | Combat State |
| :--- | :--- | :--- | :--- |
| **Phase 1: Weeping Roam** | Entering Site 140 perimeter | Appears distantly in jungle fog, hunched and weeping. Backs away if approached directly. | **Invulnerable** (bullets pass through into static, advancing phase timer). |
| **Phase 2: Roadside Stare** | Driving through Site 140 for >90s | Stands motionless near the road shoulder staring directly at the player vehicle. | **Invulnerable** |
| **Phase 3: Cheshire Grin** | Nighttime or >180s in Site 140 | Spawns closer to the road, twitching erratically with a wide U-shaped grin and loud wet breathing. | **Invulnerable** |
| **Phase 4: Countdown & Chase** | Random night ambush after Phase 3 | Teleports ~12m ahead in headlights, **kills vehicle ignition**, rolls pupils up into black sockets, and raises her right hand palm-forward. Drops **1 finger every 2.0s (10s total)**. At `0`, unhinges jaw and chases from **20 km/h** up to **320 km/h**. | **Corporeal / Killable Boss (2,500 HP)** |

---

## 3. Boss Combat & Survival Mechanics (`cryptids.js` Integration)
1. **Escape Option:** During the 10-second 5-finger countdown, rapidly crank the starter (`E` / ignition key), execute a J-turn or reverse out, and floor it. Her acceleration uses a slow-creep power curve (`20 + 300 * (t / 28)^3.4`), taking ~3 seconds to crawl from `20.0` to `21.0 km/h` before surging to `320.0 km/h`. Breaking line-of-sight outside Site 140's perimeter despawns the chase.
2. **Boss Fight Option (2,500 HP):**
   - **Open Maw / Throat Core (`2.5x` Critical Damage + Velocity Stagger):** Shooting into her unhinged jaw during the chase deals `2.5x` damage and cuts her current sprint speed by `55%`, resetting her acceleration curve.
   - **Raised Right Hand (`Stagger +2.0s`):** Shooting her gleaming palm during the countdown interrupts the active finger curl, buying 2 extra seconds to restart the engine or reload heavy weapons (e.g., Zolotoy MG3/MG42).
   - **Torso / Ribcage (`1.0x` Normal Damage):** Standard rifle/MG fire chips away at her 2,500 HP pool.
   - **Catch Condition:** If she closes within `1.6m` of the player during Phase 4 pursuit, trigger the full-screen jumpscare stinger and return the player to the main menu.