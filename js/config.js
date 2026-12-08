// ============================================================================
// js/config.js — KRASNO-KAMENKA OBLAST (v29.8 ONLINE):
// Oblast Free-Roam Edition — Elite Zolotoy Police Task Force, Mi-8, Mi-24 Hind & UH-60Z Blackhawk
// ============================================================================
window.KK = window.KK || {};
KK.VERSION = "v29.8";
KK.VERSION_FULL = "v29.8 ONLINE";

KK.WORLD_SIZE = 200000;
KK.HALF_WORLD = 100000;
KK.SEA_LEVEL = -32.0;

// 11-ISLAND 200x200 KM ARCHIPELAGO (Mainland + Zolotoy + Tropika & 4 Outer Tropikan Isles + Severnyy + Coral Cay + Site-140 + Bastion-140 AI Fortress!)
KK.ISLANDS = [
  { id: 0, name: "Krasno-Kamenka Mainland", cx:      0, cz:      0, rx: 48500, rz: 46500, biome: "mainland",      peakH: 0,   labelColor: "#e6f0f8" },
  { id: 1, name: "Ostrov Tropika",          cx:  69000, cz:  62000, rx: 16500, rz: 14500, biome: "tropical",      peakH: 155, labelColor: "#2de08b" },
  { id: 2, name: "Zolotoy Savanna",         cx: -68000, cz:  61000, rx: 17500, rz: 15000, biome: "savanna",       peakH: 95,  labelColor: "#ffd166" },
  { id: 3, name: "Severnyy Proving Ground", cx: -65000, cz: -67000, rx: 16500, rz: 15000, biome: "arctic",        peakH: 220, labelColor: "#8ecae6" },
  { id: 4, name: "Coral Smuggler's Cay",    cx:  77000, cz:  -6000, rx:  4800, rz:  4200, biome: "tropical",      peakH: 38,  labelColor: "#48cae4" },
  { id: 5, name: "Site-140 Black Rock",     cx:  68000, cz: -68000, rx:  4400, rz:  4100, biome: "radioactive",   peakH: 62,  labelColor: "#b8ff3b" },
  // v18.5 TROPIKA TROPIKAN ARCHIPELAGO — 4 Surrounding Tropical Islands of Varying Sizes!
  { id: 6, name: "Pulau Rempah",            cx:  91200, cz:  57500, rx:  4400, rz:  3600, biome: "tropical",      peakH: 68,  labelColor: "#34d399" },
  { id: 7, name: "Pulau Batu Api",          cx:  64800, cz:  86200, rx:  7200, rz:  6000, biome: "tropical",      peakH: 145, labelColor: "#10b981" },
  { id: 8, name: "Pulau Kelapa Barat",      cx:  47500, cz:  74800, rx:  5200, rz:  4400, biome: "tropical",      peakH: 74,  labelColor: "#6ee7b7" },
  { id: 9, name: "Pulau Naga Utara",        cx:  77800, cz:  41200, rx:  3800, rz:  3200, biome: "tropical",      peakH: 52,  labelColor: "#5eead4" },
  // v21.2 ROGUE AI FORTRESS ISLAND (~2.1km radius between Severnyy Proving Ground & Site-140 Black Rock!)
  { id: 10, name: "Bastion-140 (AI Fortress)", cx: 2000, cz: -67500, rx: 2150, rz: 2050, biome: "radioactive", peakH: 72, labelColor: "#ff3b5c", isFortress: true }
];

KK.AI_FORTRESS = {
  cx: 2000,
  cz: -67500,
  radius: 2100,
  plateauY: 22.0,    // Flat central vault / landing plateau elevation
  wallRadius: 1520,  // Towering perimeter fortress curtain wall radius
  rewardCash: 5000000
};

KK.AIRSTRIPS = [
  { id: "hq_strip",       name: "Kamenka Mainland Airstrip",       x:   1950, z:  -1150, len: 520, width: 28, yaw: 0.0,  surface: "asphalt", isInternational: false },
  { id: "tropika_strip",  name: "Tropika Jungle Airstrip",         x:  69800, z:  62400, len: 460, width: 26, yaw: 0.25, surface: "gravel",  isInternational: false },
  { id: "savanna_strip",   name: "Zolotoy Intl Airport (RWY 36L/18R)", x: -64080, z:  60800, len: 1520, width: 48, yaw: 0.0,  surface: "asphalt", isInternational: true  },
  { id: "savanna_strip_e", name: "Zolotoy Intl Airport (RWY 36R/18L)", x: -63120, z:  60800, len: 1420, width: 44, yaw: 0.0,  surface: "asphalt", isInternational: true, isSecondaryRunway: true },
  { id: "arctic_strip",   name: "Severnyy Ice Runway",             x: -64100, z: -66600, len: 560, width: 30, yaw: 0.1,  surface: "asphalt", isInternational: false },
  { id: "cay_strip",      name: "Coral Cay Bush Strip",            x:  77450, z:  -5900, len: 360, width: 22, yaw: 0.4,  surface: "gravel",  isInternational: false }
];

// Ostrov Tropika (Tropika-style) Twin Volcanoes: 1 Active Smoking Cone + 1 Dormant Crater Lake!
KK.TROPIKA_VOLCANOES = [
  { id: "gunung_api",   name: "Gunung Api (Active Volcano)",    x: 72600, z: 59000, radius: 3400, peakH: 340, active: true  },
  { id: "gunung_danau", name: "Gunung Danau (Crater Lake)",     x: 66200, z: 65200, radius: 3100, peakH: 270, active: false, lakeRad: 760 }
];

// v26.0 ZOLOTOY MEGA-CITY: 4X-AREA DUBAI-OF-THE-SAVANNA METROPOLIS (3.36 x 3.36 KM)!
KK.ZOLOTOY_CITY = {
  cx: -68000, cz: 61000,
  halfSpan: 1680,   // 3,360m x 3,360m = 11.29 km² (4x total area mega-city!)
  blockPitch: 180,  // Grand boulevard & district plazas
  ringRadius: 1360, // Sweeping 6-lane curved Outer Ring Expressway encircling all 7 districts!
  roadWidth: 22.0,  // Wide multi-lane main boulevards & Sheikh Zolotoy 8-lane spine
  tramRadius: 560,  // Expanded Downtown & Marina articulated tram loop with 4 stations
  burjHeight: 828   // 828-meter Burj Mahiba mega-tower centerpiece (IRL Burj Khalifa scale!)
};

// v26.3 ZOLOTOY INTERNATIONAL MEGA-AIRPORT (ZIA — 1,450m x 1,950m Dual Non-Intersecting Parallel Runways!)
KK.ZOLOTOY_AIRPORT = {
  cx: -63600, cz: 60800,
  halfX: 740,       // 1,480m East-West (Runway 36L at -480, Midfield Terminal at 0, Runway 36R at +480)
  halfZ: 980,       // 1,960m North-South (1,520m & 1,420m runways + approach safety buffers)
  rwyWestX: -480,   // Runway 36L / 18R local X
  rwyEastX:  480    // Runway 36R / 18L local X
};

// Colossal 6-Lane Ocean Mega-Bridge (Mainland SW <-> Zolotoy Savanna NE, auto-snapped to shorelines!)
KK.MEGA_BRIDGE = {
  id: "savanna_mega_bridge",
  name: "Krasno-Zolotoy 6-Lane Ocean Mega-Bridge",
  fromIslandId: 0,
  toIslandId: 2,
  width: 32.0,                // 6 full marked lanes (3 each direction)
  halfWidth: 16.0,
  deckElevationAboveSea: 16.0,// Cleanly 16m above KK.SEA_LEVEL
  approachLen: 260.0,         // Smooth graded coastal approach causeways on both shores
  pylonSpacing: 600.0,        // Towering twin cable-stayed pylons every 600m
  segLength: 120.0,           // Pooled streaming deck segment length
  startX: -34800, startZ: 31200,
  endX: -55200, endZ: 49500,
  midX: -45000, midZ: 40350
};

// v18.5 ENVIRONMENTAL STORYTELLING LANDMARKS (Geopolitical Lore Sites!)
KK.LORE_SITES = {
  tropikaBridgeRuins: {
    id: "tropika_bridge_ruins",
    name: "Abandoned Eastern Tropical Causeway",
    desc: "Halted mid-construction after the White Flash (Directive 140) — snapped concrete piers & rusted cranes stretching across the sea between Mainland SE and Ostrov Tropika."
  },
  ghostCities: [
    { id: "ghost_vostochny_depot", name: "Krasno-Vostochny Ghost District",   x:  15400, z:  -5800, yaw:  0.35, blocks: 5, desc: "Evacuated Soviet Central Clearinghouse residential quarter — hollowed Khrushchyovkas, rusted buses & faded Vostochny Combine signs." },
    { id: "ghost_severny_transit", name: "Old Severny Transit Ruins",         x:  -8600, z: -12400, yaw: -0.62, blocks: 4, desc: "Collapsed northern rail-freight town abandoned during the Great Evacuation after logistics relays went dark." },
    { id: "ghost_steppe_exchange", name: "Yuzhny Clearinghouse Ruins",        x:  -6200, z:  16800, yaw:  1.10, blocks: 4, desc: "Sun-bleached pre-war trade square on the southern desert highway — shattered glass, ruined trucks & quarantine murals." }
  ],
  site140SmugglerDock: {
    id: "site140_smuggler_dock",
    name: "Site-140 Frozen Syndicate Smuggler Jetty",
    x: 64100, z: -69800, islandId: 5, dirAng: 3.55,
    desc: "Clandestine red-lit drop jetty on Site-140's radiation rim where Severnyy syndicate runners offload stripped alloys en route to Coral Smuggler's Cay."
  }
};

// 13 OCEAN PORTS (Auto-snapped to exact ocean shoreline at boot + connected by coastal spur roads!)
KK.PORTS = [
  { id: "port_main_e",   name: "Vostochny Mainland Port",    x:  44500, z:   2800, dirAng:  0.08, islandId: 0, nearTownId: 4,  portTownId: null },
  { id: "port_main_w",   name: "Zapadny Mainland Port",      x: -44200, z:   3200, dirAng:  3.06, islandId: 0, nearTownId: 9,  portTownId: null },
  { id: "port_main_s",   name: "Yuzhny Desert Harbor",       x:   2400, z:  42600, dirAng:  1.52, islandId: 0, nearTownId: 3,  portTownId: null },
  { id: "port_main_n",   name: "Severny Coastal Dock",       x:  -3200, z: -42400, dirAng: -1.65, islandId: 0, nearTownId: 6,  portTownId: null },
  { id: "port_tropika",  name: "Palma Bay Port (Tropika)",   x:  58200, z:  52800, dirAng: -2.42, islandId: 1, nearTownId: 10, portTownId: 10   },
  { id: "port_savanna",  name: "Savanna Marina Port",        x: -55800, z:  70400, dirAng:  0.65, islandId: 2, nearTownId: 19, portTownId: 19   },
  { id: "port_arctic",   name: "Borey Icebreaker Port",      x: -52400, z: -58200, dirAng:  0.62, islandId: 3, nearTownId: 12, portTownId: 12   },
  { id: "port_cay",      name: "Coral Cay Smuggler Pier",    x:  72800, z:  -5600, dirAng:  3.05, islandId: 4, nearTownId: 13, portTownId: 13   },
  { id: "port_site140",  name: "Site-140 Quarantine Pier",   x:  64800, z: -65200, dirAng:  2.42, islandId: 5, nearTownId: 14, portTownId: 14   },
  // v18.5 4 New Tropika Outer Archipelago Ports!
  { id: "port_rempah",   name: "Pelabuhan Rempah (Spice Isle)",   x: 87400, z: 57600, dirAng:  3.10, islandId: 6, nearTownId: 26, portTownId: 26 },
  { id: "port_batu_api", name: "Pelabuhan Batu Api (South Isle)", x: 64600, z: 80600, dirAng: -1.55, islandId: 7, nearTownId: 27, portTownId: 27 },
  { id: "port_kelapa",   name: "Pelabuhan Kelapa (West Strait)",  x: 51800, z: 73400, dirAng: -0.35, islandId: 8, nearTownId: 29, portTownId: 29 },
  { id: "port_naga",     name: "Pelabuhan Naga (North Isle)",     x: 76200, z: 44100, dirAng:  2.15, islandId: 9, nearTownId: 30, portTownId: 30 }
];

// v15.2 REALISTIC FULL-SCALE OCEAN VESSELS, MULTI-VEHICLE DECK BAYS & PAYLOAD BUDGETS!
KK.BOATS = {
  patrol: {
    id: "patrol", name: "Krasnaya Utility Patrol Boat", price: 24000,
    topSpeedKmh: 94, accelMs2: 12.5, len: 14.8, width: 5.0, seats: 6,
    maxPayloadKg: 4500, maxCarMassKg: 4500,
    amphibious: false, deckY: 1.48, deckZ: -2.6,
    walkBounds: { minX: -2.0, maxX: 2.0, minZ: -6.4, maxZ: 4.8 },
    helmLocal: { x: 0, y: 2.1, z: 3.0 },
    bays: [{ x: 0, z: -2.6, label: "Stern Bay" }],
    desc: "14.8m × 5.0m twin-outboard harbor patrol craft. Seats 6, walkable rails & mounts 1 light 4x4 (up to 4.5t) on the aft deck!"
  },
  strela: {
    id: "strela", name: "Strela-X1 Offshore Speedboat", price: 38000,
    topSpeedKmh: 155, accelMs2: 22.0, len: 9.4, width: 2.5, seats: 1,
    maxPayloadKg: 0, maxCarMassKg: 0,
    amphibious: false, deckY: 1.0, deckZ: 0,
    walkBounds: null,
    helmLocal: { x: 0, y: 1.1, z: -0.4 },
    bays: [],
    desc: "9.4m × 2.5m blistering 155 km/h hydroplane racing speedboat! Strictly 1 person only (NO vehicles) — fastest crossing on the map."
  },
  serna: {
    id: "serna", name: "Projekt 11770 'Serna' Tank Landing Barge", price: 68000,
    topSpeedKmh: 68, accelMs2: 7.5, len: 28.0, width: 9.2, seats: 8,
    maxPayloadKg: 75000, maxCarMassKg: 75000,
    amphibious: false, deckY: 1.95, deckZ: 1.2,
    walkBounds: { minX: -4.0, maxX: 4.0, minZ: -11.5, maxZ: 12.5 },
    helmLocal: { x: 0, y: 3.4, z: -9.8 },
    bays: [
      { x: 0, z: 6.2, label: "Fwd Bay" },
      { x: 0, z: -3.4, label: "Aft Bay" }
    ],
    centerHeavyBay: { x: 0, z: 1.4, label: "Main Tank Well" },
    desc: "28m × 9.2m heavy steel landing craft with hydraulic bow ramp & walkable catwalks. Carries 1 MBT (up to 75t) OR 2 cars nose-to-tail!"
  },
  zubr: {
    id: "zubr", name: "Projekt 12322 'Zubr' LCAC Hovercraft", price: 165000,
    topSpeedKmh: 105, accelMs2: 11.8, len: 52.0, width: 22.0, seats: 12,
    maxPayloadKg: 150000, maxCarMassKg: 150000,
    amphibious: true, deckY: 3.10, deckZ: 0.0,
    walkBounds: { minX: -9.2, maxX: 9.2, minZ: -18.5, maxZ: 21.5 },
    helmLocal: { x: 7.5, y: 6.0, z: 7.5 },
    bays: [
      { x: -3.4, z:  11.0, label: "Port Fwd" },
      { x:  3.4, z:  11.0, label: "Stbd Fwd" },
      { x: -3.4, z:   0.0, label: "Port Mid" },
      { x:  3.4, z:   0.0, label: "Stbd Mid" },
      { x: -3.4, z: -11.0, label: "Port Aft" },
      { x:  3.4, z: -11.0, label: "Stbd Aft" }
    ],
    desc: "Colossal 52m × 22m amphibious Soviet assault hovercraft! 150-TON / 6-BAY deck carries multiple MBTs & 4x4s, glides over waves & beaches!"
  }
};
KK.CHUNK_SIZE = 180;
KK.CHUNK_SEGMENTS = 45;      // Exact 4.0m crisp vertex spacing (180 / 45 = 4m)
KK.CHUNK_RADIUS = 3;

KK.TOWNS = [
  { id: 0, name: "Kamenka-Central HQ", survivability: "HIGH", survScore: 92, survColor: "#2de08b", survNote: "Fortified valley HQ • Low threat • Full garage & fuel", biome: "rust_basin", x: 0, z: 0, hasGarage: true, hasDock: true, desc: "Crumbling Soviet depot. Devil's Bridge 440m East, Stunt Ramp 950m NE, Desert Dunes SE!" },
  { id: 1, name: "Kamenka Outpost East", survivability: "MODERATE", survScore: 70, survColor: "#ffd166", survNote: "Taiga edge • Occasional Yeti & deer herds • Quick bridge run", biome: "taiga", x: 1350, z: 180, hasGarage: true, hasDock: true, desc: "Quick starter haul across Devil's Plank Bridge. Watch out for the Forest Yeti just beyond!" },
  { id: 2, name: "Rzhavsk Flooded Depot", survivability: "MODERATE", survScore: 64, survColor: "#ffd166", survNote: "Flooded river crossings & deep mud • Snorkel advised", biome: "rust_basin", x: -11800, z: 14200, hasGarage: true, hasDock: true, desc: "Rust Basin lowlands. Deep river crossings — bring a Snorkel or a friend's winch." },
  { id: 3, name: "Gorge Oasis Crossing", survivability: "LOW", survScore: 38, survColor: "#ff9f1c", survNote: "Deep Red Sands Desert • Active subterranean Sandwyrm tremors", biome: "desert", x: 6200, z: 25800, hasGarage: true, hasDock: true, desc: "Red Sands Desert canyon hub. Kill your engine [I] if the Sandworm starts vibrating the dunes!" },
  { id: 4, name: "Cherny Les Logging Camp", survivability: "LOW", survScore: 32, survColor: "#ff9f1c", survNote: "Dense Black Timber Taiga • Klaxon Stalker broadcast & Yeti territory", biome: "taiga", x: 24500, z: 3800, hasGarage: true, hasDock: true, desc: "Deep Black Timber mud bogs, deer herds & prowling Forest Yetis." },
  { id: 5, name: "Klyuchi Weather Station", survivability: "EXTREME", survScore: 18, survColor: "#ff3b5c", survNote: "High snowy alpine peaks • Avalanches, Snowman & Kaiju radiation", biome: "mountains", x: -22000, z: -24500, hasGarage: true, hasDock: true, desc: "Razorback Switchbacks alpine peak. Sheer cliffs & Abominable Snowman territory!" },
  { id: 6, name: "Severny Iron Quarry", survivability: "EXTREME", survScore: 22, survColor: "#ff3b5c", survNote: "High northern peaks • Rockfalls, icy grades & Kaiju territory", biome: "mountains", x: 18200, z: -31500, hasGarage: true, hasDock: true, desc: "Brutal mountain grades, snowy ridges & massive industrial payouts." },
  { id: 7, name: "Volchya Far-East Outpost", survivability: "LOW", survScore: 34, survColor: "#ff9f1c", survNote: "Remote far-east taiga frontier • Long haul back to HQ", biome: "taiga", x: 41200, z: -17600, hasGarage: true, hasDock: true, desc: "End-of-the-line 45km taiga expedition. Maximum cash, zero mercy." },
  { id: 8, name: "Buran Desert Radar", survivability: "LOW", survScore: 30, survColor: "#ff9f1c", survNote: "Remote southwest Red Sands canyon • Heavy Sandwyrm hunting grounds", biome: "desert", x: -38800, z: 34200, hasGarage: true, hasDock: true, desc: "Remote southwest Red Sands canyon station across rotten bridges." },
  { id: 9, name: "Vulkan Geothermal Base", survivability: "EXTREME", survScore: 15, survColor: "#ff3b5c", survNote: "Active volcanic caldera • Lava bombs & 131 km/h Vulkan T-Rex", biome: "volcanic", x: -3600, z: 1100, hasGarage: true, hasDock: true, desc: "Obsidian badlands outpost at the foot of smoking Mt. Vulkan! Watch for the T-Rex — freeze motionless if it sees you!" },
  // --- STRICTLY ORDERED IDs 10..30 (KK.TOWNS[i].id === i ALWAYS!) ---
  { id: 10, name: "Palma Bay Port (Tropika)", survivability: "MODERATE", survScore: 74, survColor: "#2de08b", survNote: "Southern Defense Cooperative maritime hub • Abandoned Causeway NW", biome: "tropical", x: 64200, z: 56500, hasGarage: true, hasDock: true, isIsland: true, desc: "Ostrov Tropika's bustling agricultural port & Southern Defense Cooperative ally. Feeds the south with sawah rice & rubber; look NW for the halted Eastern Causeway ruins!" },
  { id: 11, name: "Zolotoy City (Metro Center)", survivability: "HIGH", survScore: 98, survColor: "#ffd166", survNote: "4× Area Dubai Mega-City • 828m Burj Mahiba, 8-Lane Expressway, 4-Level Parking Hub, Grand Mall, Canal & Elevated Metro", biome: "savanna", x: -68000, z: 61000, hasGarage: true, hasDock: true, isIsland: true, isMetro: true, desc: "HQ of the Southern Defense Pact & Silver Directive! Colossal 3.36×3.36 km Dubai-inspired savanna megacity crowned by the 828m Burj Mahiba, Sheikh Zolotoy 8-lane expressway with curved off-ramps into a 4-level spiral parking hub & 2-story enterable Grand Mahiba Mall, Zolotoy Canal & Marina, Old Souk, Crescent Arch Hotel & Elevated Metro!" },
  { id: 12, name: "Borey Icebreaker Port", survivability: "LOW", survScore: 42, survColor: "#8ecae6", survNote: "Frozen Syndicate polar hub • Sanctioned smugglers & sea-ice flats", biome: "arctic", x: -58500, z: -63500, hasGarage: true, hasDock: true, isIsland: true, desc: "Sanctioned Frozen Syndicate harbor run by crooked port bosses trading stripped Arctic alloys down the Site-140 Smuggler Corridor." },
  { id: 13, name: "Coral Cay Smuggler Pier", survivability: "HIGH", survScore: 84, survColor: "#48cae4", survNote: "Smuggler Corridor Exchange • Arctic alloys swapped for rice & stolen diesel", biome: "tropical", x: 77000, z: -6000, hasGarage: true, hasDock: true, isIsland: true, desc: "Neutral turquoise atoll at the mouth of the Site-140 Smuggler Corridor where Severnyy runners swap Arctic alloys for Tropikan rice & stolen Savanna diesel." },
  { id: 14, name: "Site-140 Exclusion Zone", survivability: "EXTREME", survScore: 10, survColor: "#b8ff3b", survNote: "Former Vostochny Combine • Glassed Reactor Sarcophagus & Smuggler Rim", biome: "radioactive", x: 68000, z: -68000, hasGarage: true, hasDock: true, isIsland: true, desc: "Ruins of the Vostochny Combine fast-breeder complex glassed in the White Flash 9 years ago. Cracked sarcophagus, Geiger storms, and a clandestine Syndicate smuggler jetty on its outer rim." },
  { id: 15, name: "Desa Kabut (Highland Village)", survivability: "MODERATE", survScore: 62, survColor: "#2de08b", survNote: "Large Tropikan terraced village between twin volcanoes", biome: "tropical", x: 69200, z: 62200, hasGarage: true, hasDock: true, isIsland: true, desc: "Bustling highland village packed with stilt houses, warung stalls & tight winding switchbacks between Gunung Api & Gunung Danau." },
  { id: 16, name: "Danau Merah (Crater Lake)", survivability: "LOW", survScore: 48, survColor: "#ff9f1c", survNote: "Volcanic crater lake village & dirt jungle airstrip", biome: "tropical", x: 78600, z: 69400, hasGarage: true, hasDock: true, isIsland: true, desc: "Misty highland village overlooking the volcanic crater lake. Iffy bridges & narrow hairpins — heavy trucks beware!" },
  { id: 17, name: "Solnechny Heights (Superhuman Suburb)", survivability: "HIGH", survScore: 94, survColor: "#ffd166", survNote: "Neo-futurist titanium sky-villas • Megastructure solar pylons & bridgehead defense", biome: "savanna", x: -57200, z: 53400, hasGarage: true, hasDock: true, isIsland: true, desc: "Elevated industrial-superhuman residential enclave perched above the Savanna Mega-Bridge checkpoint — glass sky-villas, glowing titanium energy pylons & automated solar arches." },
  { id: 18, name: "Steppe Hyper-Logistics Park", survivability: "HIGH", survScore: 92, survColor: "#ffd166", survNote: "Project EINHEIT heavy robotics & cryo-freight megacomplex", biome: "savanna", x: -79600, z: 56200, hasGarage: true, hasDock: true, isIsland: true, desc: "Colossal industrial-superhuman heavy logistics & robotics suburb servicing Project EINHEIT mechas, cryo-fuel silos, and automated megafreight gantries." },
  { id: 19, name: "Savanna Marina Port (Neo-Harbor)", survivability: "HIGH", survScore: 95, survColor: "#ffd166", survNote: "Fortified superhuman marina & coastal kaiju sonar array", biome: "savanna", x: -64800, z: 67200, hasGarage: true, hasDock: true, isIsland: true, desc: "Rebuilt after the Kraken siege that forged the Silver Directive — sleek Dubai-style marina towers, illuminated waterfront promenade & coastal Einheit sonar array." },
  { id: 20, name: "Poligon-9 Gunnery Range", survivability: "LOW", survScore: 34, survColor: "#8ecae6", survNote: "Frozen Syndicate stripped proving ground • Target hulks & ice runway", biome: "arctic", x: -65200, z: -67200, hasGarage: true, hasDock: true, isIsland: true, desc: "Hollowed polar weapons range run by Syndicate oligarchs stripping old armor relics for black-market export." },
  { id: 21, name: "Kholodnyy Radar Peak", survivability: "EXTREME", survScore: 22, survColor: "#ff3b5c", survNote: "Bitter high-altitude whiteout station • Severe cold soak", biome: "arctic", x: -74600, z: -74800, hasGarage: true, hasDock: true, isIsland: true, desc: "Frozen summit radar station watching the northern sea lanes. Keep your engine running — sub-zero winds rapidly chill coolant!" },
  // v18.3 OSTROV TROPIKA EXPANSION — 4 Additional Dense Tropikan Villages (7 Total!)
  { id: 22, name: "Kampung Nelayan (West Coast)", survivability: "MODERATE", survScore: 66, survColor: "#2de08b", survNote: "Crowded stilt fishing village • Flooded rutted dirt lanes", biome: "tropical", x: 61800, z: 62600, hasGarage: true, hasDock: true, isIsland: true, desc: "Dense coastal stilt village packed with wooden boats, warungs & mud-choked lanes." },
  { id: 23, name: "Desa Lereng Api (Volcano Ridge)", survivability: "LOW", survScore: 44, survColor: "#ff9f1c", survNote: "High mountain switchback village on Gunung Api's slope", biome: "tropical", x: 73400, z: 57200, hasGarage: true, hasDock: true, isIsland: true, desc: "Steep terraced clove-farm village clinging to Gunung Api's winding volcanic hairpins." },
  { id: 24, name: "Bukit Bambu (Bamboo Pass)", survivability: "MODERATE", survScore: 58, survColor: "#ffd166", survNote: "Misty bamboo-forest highland pass • Broken washboard tracks", biome: "tropical", x: 75800, z: 64200, hasGarage: true, hasDock: true, isIsland: true, desc: "Dense bamboo-grove crossroads linking the volcanic summit road to the southern lake." },
  { id: 25, name: "Ujung Karang (South Cape)", survivability: "MODERATE", survScore: 60, survColor: "#ffd166", survNote: "Remote southern jungle cape • Crumbling mud tracks & cliff drops", biome: "tropical", x: 70400, z: 70600, hasGarage: true, hasDock: true, isIsland: true, desc: "Bustling southern jungle cape village with terrible pothole-ridden dirt roads & lush rainforest." },
  // v18.5 TROPIKA OUTER TROPIKAN ARCHIPELAGO — 5 New Island Villages & Ports (IDs 26..30!)
  { id: 26, name: "Pelabuhan Rempah (Spice Isle)", survivability: "HIGH", survScore: 78, survColor: "#34d399", survNote: "Pulau Rempah • Clove & nutmeg export harbor east of Tropika", biome: "tropical", x: 90200, z: 57600, hasGarage: true, hasDock: true, isIsland: true, desc: "Sun-drenched Tropikan spice port on Pulau Rempah — stilt warehouses, clove drying decks & wooden fishing prahus." },
  { id: 27, name: "Pelabuhan Batu Api (North Port)", survivability: "MODERATE", survScore: 68, survColor: "#10b981", survNote: "Pulau Batu Api • Largest outer southern volcanic island harbor", biome: "tropical", x: 64200, z: 83400, hasGarage: true, hasDock: true, isIsland: true, desc: "Busy basalt-cliff maritime port on Pulau Batu Api linking Tropika's southern strait ferries to the island's mountain interior." },
  { id: 28, name: "Desa Karang Selatan (Basalt Ridge)", survivability: "MODERATE", survScore: 56, survColor: "#10b981", survNote: "Pulau Batu Api Highlands • Steep jungle road from Pelabuhan Batu Api", biome: "tropical", x: 66200, z: 88200, hasGarage: true, hasDock: true, isIsland: true, desc: "Isolated highland timber & rubber village perched on Pulau Batu Api's volcanic ridge — prime proving ground for Harimau & Komodo." },
  { id: 29, name: "Kampung Karet (West Strait Isle)", survivability: "HIGH", survScore: 76, survColor: "#6ee7b7", survNote: "Pulau Kelapa Barat • Rubber-tire plantation & Southern Pact sea post", biome: "tropical", x: 47800, z: 74200, hasGarage: true, hasDock: true, isIsland: true, desc: "Lush coconut & rubber-tapping island guarding the sea lane between Zolotoy Savanna and Ostrov Tropika." },
  { id: 30, name: "Pelabuhan Naga (North Isle)", survivability: "MODERATE", survScore: 70, survColor: "#5eead4", survNote: "Pulau Naga Utara • Northern Tropikan lighthouse & ferry outpost", biome: "tropical", x: 77400, z: 41600, hasGarage: true, hasDock: true, isIsland: true, desc: "Small emerald maritime island north of Tropika watching traffic drifting down from Coral Smuggler's Cay." },
  // SEVERNYY PROVING GROUND (NW ARCTIC) — 6 Dilapidated, Bleak Post-Soviet Settlements (Varying Decay Levels 1–3!)
  { id: 31, name: "Ledyanoy Coal Settlement", survivability: "LOW", survScore: 34, survColor: "#8ecae6", survNote: "Soot-stained Soviet coal monotown • Flickering lamps & frozen tipple", biome: "arctic", decayLevel: 1, decayStyle: "coal", x: -61400, z: -68800, hasGarage: true, hasDock: true, isIsland: true, desc: "Grim soot-blackened coal-mining town clinging to Severnyy's eastern tundra. Rusted hoppers, cracked concrete panels & dead boiler stacks." },
  { id: 32, name: "Zabytyy-4 Worker Barracks", survivability: "LOW", survScore: 28, survColor: "#94a3b8", survNote: "Half-evacuated barracks • Caved-in roofs & snow-buried wrecks", biome: "arctic", decayLevel: 2, decayStyle: "barracks", x: -69200, z: -61200, hasGarage: true, hasDock: true, isIsland: true, desc: "Depressing half-abandoned Soviet housing compound on the southern ice plain. Shattered black windows, collapsed corrugated roofs & frozen truck hulks." },
  { id: 33, name: "Mertvyy Rybak (Dead Fisherman's Cove)", survivability: "LOW", survScore: 26, survColor: "#64748b", survNote: "Ice-locked rotting fishing village • Beached trawlers & dead cannery", biome: "arctic", decayLevel: 2, decayStyle: "fishing", x: -53600, z: -67400, hasGarage: true, hasDock: true, isIsland: true, desc: "Bleak eastern coastal settlement frozen solid in pack ice. Leaning timber shacks, rusted trawler carcasses & a silent fish-cannery chimney." },
  { id: 34, name: "Glukhaya Gulag & Timber Depot", survivability: "EXTREME", survScore: 16, survColor: "#ff3b5c", survNote: "Collapsed labor camp ruins • Leaning watchtowers & Moroz-Wraith territory", biome: "arctic", decayLevel: 3, decayStyle: "gulag", x: -74400, z: -64200, hasGarage: true, hasDock: true, isIsland: true, desc: "Deeply bleak abandoned Arctic labor depot on the western plateau. Collapsing watchtowers, sagging barbed wire & roofless barracks choked with snowdrifts." },
  { id: 35, name: "Tumannyy Ghost Monotown", survivability: "EXTREME", survScore: 14, survColor: "#ff3b5c", survNote: "Hollowed Soviet ghost city • Sheared panel blocks & frozen Ferris wheel", biome: "arctic", decayLevel: 3, decayStyle: "monotown", x: -64600, z: -75600, hasGarage: true, hasDock: true, isIsland: true, desc: "Skeletal 5-story brutalist apartments slowly swallowed by northern blizzards. Pitch-black window cavities, rusted playground ruins & one lonely flickering bulb." },
  { id: 36, name: "Snegopad Ice-Locked Siding", survivability: "LOW", survScore: 24, survColor: "#94a3b8", survNote: "Wind-scoured rail siding • Derailed boxcars & listing water tower", biome: "arctic", decayLevel: 2, decayStyle: "siding", x: -57400, z: -58800, hasGarage: true, hasDock: true, isIsland: true, desc: "Lonely wind-scoured southern freight siding buried under permafrost. Derailed Soviet boxcars, cracked concrete water tower & dead telegraph poles." }
];

KK.ROAD_LINKS = [
  [0, 1], [0, 2], [0, 3], [0, 5],
  [1, 4], [1, 6], [2, 3], [2, 8],
  [3, 4], [3, 8], [4, 6], [4, 7],
  [5, 6], [6, 7],
  [0, 9], [2, 9], [5, 9],
  // v18.3 Ostrov Tropika: 7-Village Mountain Switchback Ring + Volcano Highland Climb!
  [10, 22], [22, 15], [15, 25], [25, 16], [16, 24], [24, 23], [23, 10], [15, 23], [15, 24],
  // v18.5 Pulau Batu Api (Largest Outer Tropika Island) Coastal-to-Highland Road!
  [27, 28],
  // Zolotoy Savanna (Modernized Pristine Highway Network — terminates cleanly at Zolotoy Outer Ring!)
  [11, 17], [11, 18], [11, 19], [17, 19], [18, 19],
  // Severnyy Proving Ground (Arctic Polar Military & Dilapidated Monotown Roads!)
  [12, 20], [20, 21], [12, 21],
  [12, 31], [31, 33], [31, 35], [35, 21],
  [20, 32], [32, 34], [34, 21], [12, 36], [36, 32]
];

// ============================================================================
// 4 DISTINCT BRIDGE ARCHITECTURES + SEEDED RNG STRENGTH VARIATIONS
// ============================================================================
KK.BRIDGE_TYPES = {
  concrete: {
    id: "concrete",
    label: "Reinforced Concrete Viaduct",
    surface: "asphalt",
    breakable: false,
    sagMult: 0.08,
    baseMassMult: 1.0,
    desc: "Heavy Soviet steel-reinforced concrete slab bridge. Rock-solid even under loaded MAZ-537 & KamAZ convoys!"
  },
  steel_truss: {
    id: "steel_truss",
    label: "Well-Made Steel Truss",
    surface: "wood",
    breakable: true,
    sagMult: 0.35,
    baseMassMult: 1.0,
    desc: "Bolted overhead steel truss & heavy deck plates. Sturdy for pickups, SUVs, Humvees & careful trucks."
  },
  timber_wellmade: {
    id: "timber_wellmade",
    label: "Well-Made Heavy Timber",
    surface: "wood",
    breakable: true,
    sagMult: 0.65,
    baseMassMult: 1.0,
    desc: "Stout twin-log beam stringers & thick fitted timber deck. Reliable for medium rigs, risky for 8x8 giants."
  },
  rickety_wood: {
    id: "rickety_wood",
    label: "Rickety Rotten Wood",
    surface: "wood",
    breakable: true,
    sagMult: 1.15,
    baseMassMult: 1.0,
    desc: "Creaking crooked wooden planks with unpredictable RNG rot! Go slow or bring a lightweight rig!"
  }
};

// Generously sized bridges with seamless graded approach abutments touching both river banks!
KK.BRIDGES = [
  {
    id: "kamenka_ravine",
    name: "Devil's Plank Bridge (Near HQ)",
    x: 440, z: 58, yaw: Math.atan2(180, 1350),
    length: 112, width: 7.2, plankCount: 22,
    baseMaxMassKg: 4200, ravineDepth: 14, style: "rickety_wood"
  },
  {
    id: "rzhavsk_span",
    name: "Rzhavsk Concrete Highway Viaduct",
    x: -5900, z: 7100, yaw: Math.atan2(14200, -11800),
    length: 128, width: 8.4, plankCount: 20,
    baseMaxMassKg: 32000, ravineDepth: 15, style: "concrete"
  },
  {
    id: "gorge_truss",
    name: "Krasny Gorge Steel Truss",
    x: 3100, z: 12900, yaw: Math.atan2(25800, 6200),
    length: 132, width: 7.8, plankCount: 24,
    baseMaxMassKg: 11500, ravineDepth: 26, style: "steel_truss"
  },
  {
    id: "taiga_log_bridge",
    name: "Cherny Creek Heavy Timber Span",
    x: 12800, z: 2000, yaw: Math.atan2(3620, 23150),
    length: 116, width: 7.2, plankCount: 22,
    baseMaxMassKg: 6800, ravineDepth: 13, style: "timber_wellmade"
  },
  {
    id: "razorback_viaduct",
    name: "Razorback Concrete Arch Viaduct",
    x: -11000, z: -12250, yaw: Math.atan2(-24500, -22000),
    length: 118, width: 8.0, plankCount: 20,
    baseMaxMassKg: 30000, ravineDepth: 34, style: "concrete"
  },
  {
    id: "buran_chasm",
    name: "Buran Canyon Rickety Trestle",
    x: -25300, z: 24200, yaw: Math.atan2(20000, -27000),
    length: 126, width: 7.2, plankCount: 24,
    baseMaxMassKg: 4600, ravineDepth: 30, style: "rickety_wood"
  },
  {
    id: "vulkan_crossing",
    name: "Vulkan Steel Bailey Bridge",
    x: -1800, z: 550, yaw: Math.atan2(1100, -3600),
    length: 102, width: 7.8, plankCount: 20,
    baseMaxMassKg: 13500, ravineDepth: 18, style: "steel_truss"
  },
  {
    id: "north_timber_span",
    name: "Severny Old Timber Trestle",
    x: 9775, z: -15660, yaw: Math.atan2(-31680, 16850),
    length: 114, width: 7.4, plankCount: 22,
    baseMaxMassKg: 7400, ravineDepth: 22, style: "timber_wellmade"
  },
  {
    id: "tropika_kabut_bridge",
    name: "Jembatan Kabut (Iffy Jungle Crossing)",
    x: 66700, z: 59350, yaw: Math.atan2(5700, 5000),
    length: 98, width: 5.8, plankCount: 20,
    baseMaxMassKg: 4400, ravineDepth: 16, style: "rickety_wood"
  },
  {
    id: "tropika_danau_bridge",
    name: "Jembatan Merah (Rotten Ravine Span)",
    x: 71300, z: 64000, yaw: Math.atan2(3600, 4200),
    length: 92, width: 5.6, plankCount: 19,
    baseMaxMassKg: 4800, ravineDepth: 18, style: "timber_wellmade"
  },
  // --- EXPANDED STRATEGIC BRIDGES (Auto-snapped flush to road splines!) ---
  {
    id: "volchya_truss",
    name: "Volchya River Steel Truss",
    x: 18800, z: 2400, yaw: Math.atan2(3620, 23150),
    length: 124, width: 8.0, plankCount: 22,
    baseMaxMassKg: 14500, ravineDepth: 19, style: "steel_truss"
  },
  {
    id: "desert_arroyo_viaduct",
    name: "Red Sands Arroyo Viaduct",
    x: -20500, z: 21500, yaw: Math.atan2(20000, -27000),
    length: 120, width: 8.2, plankCount: 20,
    baseMaxMassKg: 28000, ravineDepth: 22, style: "concrete"
  },
  {
    id: "orbital_ring_north",
    name: "Kamenka North Ring Timber Span",
    x: -400, z: -3200, yaw: 0.12,
    length: 96, width: 8.2, plankCount: 18,
    baseMaxMassKg: 9200, ravineDepth: 14, style: "timber_wellmade"
  },
  {
    id: "savanna_solnechny_viaduct",
    name: "Solnechny Highway Concrete Viaduct",
    x: -62600, z: 57200, yaw: Math.atan2(-7600, 10800),
    length: 136, width: 11.4, plankCount: 22,
    baseMaxMassKg: 45000, ravineDepth: 18, style: "concrete"
  },
  {
    id: "savanna_logistics_viaduct",
    name: "Steppe Logistics Heavy Viaduct",
    x: -73800, z: 58600, yaw: Math.atan2(-4800, -11600),
    length: 132, width: 11.4, plankCount: 22,
    baseMaxMassKg: 48000, ravineDepth: 17, style: "concrete"
  },
  {
    id: "savanna_marina_arch",
    name: "Savanna Oasis Concrete Arch",
    x: -61000, z: 60300, yaw: Math.atan2(13800, -7600),
    length: 126, width: 11.4, plankCount: 20,
    baseMaxMassKg: 42000, ravineDepth: 16, style: "concrete"
  },
  {
    id: "tropika_nelayan_bridge",
    name: "Jembatan Nelayan (Jungle Creek Span)",
    x: 63000, z: 59550, yaw: Math.atan2(6100, -2400),
    length: 94, width: 6.0, plankCount: 19,
    baseMaxMassKg: 5400, ravineDepth: 15, style: "timber_wellmade"
  },
  {
    id: "arctic_borey_bailey",
    name: "Borey Ice Chasm Steel Bailey",
    x: -61850, z: -65350, yaw: Math.atan2(-3700, -6700),
    length: 114, width: 8.0, plankCount: 22,
    baseMaxMassKg: 16500, ravineDepth: 24, style: "steel_truss"
  }
];

KK.RIVERS = [
  { name: "Kamenka Creek Ford", x: -460, z: 360, rx: 140, rz: 48, yaw: 0.45, depth: 1.45 },
  { name: "Rzhavsk Flood Basin", x: -8400, z: 10200, rx: 320, rz: 90, yaw: -0.6, depth: 1.65 },
  { name: "Black Timber Swamp", x: 18500, z: 3200, rx: 280, rz: 120, yaw: 0.2, depth: 1.35 },
  { name: "Volchya River", x: 33000, z: -9000, rx: 360, rz: 95, yaw: 1.1, depth: 1.8 },
  // v18.3 Zolotoy Savanna Scenic Oasis Lakes
  { name: "Lake Zolotoye",           x: -65400, z: 56800, rx: 340, rz: 220, yaw:  0.35, depth: 2.3, isSavannaLake: true },
  { name: "Mirage Salt Basin",       x: -73800, z: 63600, rx: 380, rz: 250, yaw: -0.45, depth: 2.5, isSavannaLake: true },
  { name: "Savanna Flamingo Lagoon", x: -63600, z: 67800, rx: 290, rz: 210, yaw:  0.75, depth: 2.1, isSavannaLake: true }
];

// v18.3 Zolotoy Savanna Large Animated & Collidable Oil Refineries
KK.SAVANNA_REFINERIES = [
  { id: "ref_east",  name: "Zolotoy East Petrochem Refinery", x: -61400, z: 56200, yaw:  0.22, radius: 135 },
  { id: "ref_west",  name: "Steppe Heavy Cracking Refinery",  x: -75800, z: 58800, yaw: -0.58, radius: 135 },
  { id: "ref_south", name: "South Savanna Crude Terminal",    x: -70600, z: 67800, yaw:  1.15, radius: 135 }
];

// v18.3 Ostrov Tropika Terraced Tropikan Rice Paddyfields (Sawah)
KK.TROPIKA_PADDYFIELDS = [
  { id: "sawah_nw",   name: "Sawah Lembah Palma",  x: 65800, z: 59400, yaw:  0.30, tiers: 5, width: 150, depth: 120 },
  { id: "sawah_mid",  name: "Sawah Desa Kabut",    x: 71800, z: 60800, yaw: -0.42, tiers: 5, width: 165, depth: 130 },
  { id: "sawah_sw",   name: "Sawah Padi Hijau",    x: 66400, z: 65400, yaw:  0.85, tiers: 4, width: 145, depth: 115 },
  { id: "sawah_se",   name: "Sawah Danau Merah",   x: 75400, z: 65600, yaw: -0.75, tiers: 5, width: 155, depth: 125 },
  { id: "sawah_west", name: "Sawah Nelayan Indah", x: 64200, z: 62800, yaw:  0.12, tiers: 4, width: 140, depth: 110 }
];

// Continuous 95km Canyon River Network ("The Great Krasnaya River")
// Flows directly underneath Devil's Plank Bridge, Rzhavsk Trestle, Krasny Gorge Truss,
// Cherny Creek Log Bridge & Buran Chasm — so bridges are genuinely essential!
KK.RIVER_PATHS = [
  {
    id: "krasnaya_main",
    name: "The Great Krasnaya River",
    halfWidth: 24,
    depth: 4.8,
    pts: [
      { x: 14000, z: -45000 },
      { x: 6500,  z: -18000 },
      { x: 1450,  z: -3600  },
      { x: 440,   z: 58     }, // Directly beneath Devil's Plank Bridge!
      { x: -850,  z: 3100   },
      { x: -3900, z: 5100   }, // Approaches Rzhavsk Viaduct cleanly from ENE
      { x: -5900, z: 7100   }, // Crosses directly beneath Rzhavsk Concrete Highway Viaduct (~80 deg!)
      { x: -8400, z: 5400   }, // Exits cleanly WNW away from the [0,2] highway so approach ramps stay 100% dry!
      { x: -14800,z: 14200  },
      { x: -25300,z: 24200  }, // Directly beneath Buran Canyon Bridge!
      { x: -44000,z: 44000  }
    ]
  },
  {
    id: "krasnaya_south_fork",
    name: "Southern Gorge River Fork",
    halfWidth: 21,
    depth: 4.2,
    pts: [
      { x: -850,  z: 3100   },
      { x: 600,   z: 7400   },
      { x: 3100,  z: 12900  }, // Directly beneath Krasny Gorge Rusty Truss!
      { x: 11200, z: 13200  },
      { x: 12800, z: 2000   }, // Directly beneath Cherny Creek Log Bridge!
      { x: 26500, z: -11000 },
      { x: 45000, z: -29000 }
    ]
  },
  {
    id: "tropika_sungai_kabut",
    halfWidth: 20,
    depth: 3.6,
    pts: [
      { x: 63200, z: 61800 },
      { x: 66700, z: 59350 },
      { x: 69600, z: 60400 },
      { x: 71300, z: 64000 },
      { x: 75200, z: 66800 }
    ]
  }
];

// Shallow Rocky Cobble Fords along the Great Krasnaya River!
// Genuinely shallow (0.44m-0.52m) wide hard-packed cobble shoals with gentle gravel ramps so stock 4x4s/Buhankas cross safely with ZERO hydrolock!
KK.RIVER_FORDS = [
  { id: "ford_hq_south",  name: "Kamenka South Cobble Ford",   x: -110,   z: 1280,  radius: 46, depth: 0.44 },
  { id: "ford_hq_north",  name: "Kamenka North Gravel Shoal",  x: 920,    z: -1680, radius: 46, depth: 0.48 },
  { id: "ford_mid_west",  name: "Rzhavsk Shallow Crossing",    x: -3350,  z: 5050,  radius: 48, depth: 0.52 },
  { id: "ford_gorge_mid", name: "Southern Touge Stone Ford",   x: 1780,   z: 9815,  radius: 44, depth: 0.50 },
  { id: "ford_taiga_east",name: "Cherny Creek Shallow Shoal",  x: 12380,  z: 4630,  radius: 46, depth: 0.46 },
  { id: "ford_desert_sw", name: "Red Sands Oasis Ford",        x: -17710, z: 20330, radius: 52, depth: 0.44 }
];

KK.MUD_ZONES = [
  { x: -320, z: 240, r: 95, depth: 0.55 },
  { x: 960, z: 120, r: 85, depth: 0.5 },
  { x: 21000, z: 3600, r: 650, depth: 0.72 },
  { x: 35000, z: -12000, r: 800, depth: 0.78 },
  { x: -9500, z: 12500, r: 520, depth: 0.78 },
  { x: 1100, z: 320, r: 95, depth: 0.82 },
  { x: -2400, z: 4800, r: 220, depth: 0.85 },
  { x: 4500, z: 16500, r: 260, depth: 0.80 }
];

// ============================================================================
// SMOOTH HIGH-GRIP TARMAC PROVING GROUNDS & AUTOBAHN (Zero Potholes, mu = 1.26!)
// ============================================================================
KK.SMOOTH_TARMAC_ZONES = KK.SMOOTH_TARMAC_ZONES || [];

KK.LIGHTHOUSES = [
  { id: "lh_central_e",  name: "Vostochny Reef Lighthouse",   x:  51500, z:  28500, height: 48 },
  { id: "lh_central_w",  name: "Zapadny Shoal Lighthouse",    x: -51200, z:  29400, height: 48 },
  { id: "lh_south_mid",  name: "Southern Strait Lighthouse",  x:   1800, z:  56500, height: 50 },
  { id: "lh_north_w",    name: "Borey Ice-Edge Lighthouse",   x: -36500, z: -53500, height: 50 },
  { id: "lh_north_e",    name: "Site-140 Warning Lighthouse", x:  38200, z: -54200, height: 48 },
  { id: "lh_tropika_n",  name: "Selat Tropika Lighthouse",    x:  62500, z:  24500, height: 46 },
  { id: "lh_savanna_s",  name: "Cape Zolotoy Lighthouse",     x: -44500, z:  54500, height: 46 }
];

// ============================================================================
// SHATTERED HELL-ROAD ZONES (Extreme Craters, Washboard & Broken Concrete Slabs!)
// ============================================================================
KK.BAD_ROAD_ZONES = [
  { id: "tropika_mud_pass",   name: "Tropika Highland Mud-Slide Pass", x: 69400, z: 60400, radius: 1900, severity: 0.82 },
  { id: "tropika_volc_ruts",  name: "Gunung Api Broken Hairpins",      x: 74200, z: 61800, radius: 1700, severity: 0.78 },
  {
    id: "devils_washbasin",
    name: "Devil's Washbasin (Shattered Hell-Road)",
    x: 2450, z: 1450,
    radius: 620,
    severity: 1.0,
    desc: "Notorious collapsed Soviet freight highway — axle-snapping craters, deep washboard ruts, broken concrete slabs & tire-shredding mud!"
  },
  {
    id: "rzhavsk_ruins_road",
    name: "Rzhavsk Bomb-Crater Highway",
    x: -7800, z: 9800,
    radius: 580,
    severity: 0.92,
    desc: "Flood-wrecked highway stretch riddled with brutal potholes and sunken slabs. Low-range 4L & aired-down tires recommended!"
  }
];

// ============================================================================
// FAT APE'S FARM ("DIDDLY SQUAT OBLAST") — Cryptid Sanctuary, Free Repairs & Sheep!
// ============================================================================
KK.FAT_APE_FARM = {
  id: "fat_apes_farm",
  name: "Fat Ape's Farm (Diddly Squat Oblast)",
  x: -1150,
  z: 1450,
  radius: 175,       // Safe sanctuary perimeter — NO cryptid or tornado can enter!
  shopX: -1128,      // Fat Ape stands right in front of the Farm Shop!
  shopZ: 1432,
  sheepCount: 14,
  desc: "Fat Ape's arable sanctuary farm — stranded here after arriving 3 days before the Northern War to film a 'Budget Archipelago Road Trip Special' and missing the last evacuation flight. Cryptids refuse to cross his fence; drive up for FREE repairs, and DO NOT hit his sheep!"
};

// ============================================================================
// CAPTAIN SLOW'S PUB ("THE SLOW & STEADY ARMS") — Beer Deliveries & GD Niws Sandera!
// ============================================================================
KK.CAPTAIN_SLOW_BAR = {
  id: "captain_slow_bar",
  name: "Captain Slow's Pub",
  x: -1250, z: 420, radius: 68,
  pubX: -1250, pubZ: 405,
  dockX: -1228, dockZ: 432,
  sanderoX: -1268, sanderoZ: 428,
  desc: "Captain Slow's cozy British-Slavic country pub — built after the trio got stranded filming their pre-war road trip special and refused to admit the trip went wrong. Deliver Beer Kegs for cash & trivia, and don't steal his GD Niws Sandera!"
};

// ============================================================================
// BUTTONS' DESERT MESA — Sandwyrm-Safe Plateau, Oliver & BTR-80 Rearm!
// ============================================================================
KK.BUTTONS_MESA = {
  id: "buttons_mesa",
  name: "Buttons' Rocky Plateau (Desert Mesa)",
  x: 3600,
  z: 11800,
  radius: 135,
  mesaHeightAdd: 16,
  campX: 3600,
  campZ: 11810,
  desc: "Buttons' desert sanctuary on solid rock (safe from the ancient pre-war Sandwyrm!). Built after the stranded motoring journalists hunkered down in the Oblast — rearm your BTR-80 KPVT 14.5mm turret here or admire Oliver!"
};

// ============================================================================
// TIRE COMPOUNDS & BRANDS (Tunable in Garage [G] -> 2D Blueprint -> Tires!)
// ============================================================================
KK.TIRE_COMPOUNDS = {
  all_terrain: {
    id: "all_terrain", name: "All-Terrain Overland (A/T)", short: "A/T", price: 0,
    grip: { race_tarmac: 1.00, asphalt: 1.00, gravel: 1.05, dirt: 1.05, mud: 1.00, sand: 1.05, snow: 1.02, bad_road: 1.04 },
    punctureResist: 0.15, dragMult: 1.00,
    desc: "Balanced all-rounder for mixed tarmac, gravel, and moderate trails."
  },
  street_sport: {
    id: "street_sport", name: "Apex Semi-Slick Sport (Tarmac)", short: "SPORT", price: 1850,
    grip: { race_tarmac: 1.24, asphalt: 1.20, gravel: 0.92, dirt: 0.84, mud: 0.62, sand: 0.72, snow: 0.65, bad_road: 0.75 },
    punctureResist: 0.10, dragMult: 0.86,
    desc: "Razor-sharp asphalt & Krasny-Ring grip with maximum high-speed stability!"
  },
  mud_terrain: {
    id: "mud_terrain", name: "Deep-Lug Mud Bogger (M/T)", short: "MUD M/T", price: 2400,
    grip: { race_tarmac: 0.90, asphalt: 0.92, gravel: 1.12, dirt: 1.18, mud: 1.46, sand: 1.10, snow: 1.15, bad_road: 1.28 },
    punctureResist: 0.48, dragMult: 1.14,
    desc: "Massive sidewall lugs chew through Black Timber bogs & Hell-Road craters!"
  },
  snow_studded: {
    id: "snow_studded", name: "Arctic Carbide-Studded Snow", short: "STUDDED", price: 2300,
    grip: { race_tarmac: 0.92, asphalt: 0.94, gravel: 1.08, dirt: 1.05, mud: 1.08, sand: 0.95, snow: 1.52, bad_road: 1.14 },
    punctureResist: 0.42, dragMult: 1.08,
    desc: "Tungsten studs bite icy Razorback Switchbacks & snowy northern climbs!"
  },
  desert_paddle: {
    id: "desert_paddle", name: "Liwa Sand-Dune Paddle & Kevlar", short: "SAND", price: 2150,
    grip: { race_tarmac: 0.88, asphalt: 0.90, gravel: 1.04, dirt: 1.08, mud: 1.12, sand: 1.48, snow: 1.04, bad_road: 1.12 },
    punctureResist: 0.45, dragMult: 1.06,
    desc: "Wide flotation tread floats effortlessly across Red Sands Desert dunes!"
  }
};

KK.RIM_STYLES = {
  steel_mil:   { id: "steel_mil",   name: "Heavy 8-Lug Military Steel" },
  sport5:      { id: "sport5",      name: "Classic 5-Spoke Alloy" },
  te37:        { id: "te37",        name: "Volk TE37 6-Spoke" },
  mesh:        { id: "mesh",        name: "BBS Multi-Spoke Mesh" },
  turbofan:    { id: "turbofan",    name: "Rally Turbofan" },
  rpf1:        { id: "rpf1",        name: "Enkei RPF1 Twin-6" },
  ce28n:       { id: "ce28n",       name: "Volk CE28N 10-Spoke" },
  meister_s1:  { id: "meister_s1",  name: "Work Meister S1 Deep-5" },
  watanabe:    { id: "watanabe",    name: "RS Watanabe 8-Spoke" },
  oz_rally:    { id: "oz_rally",    name: "OZ Rally Racing Dish" },
  bbs_lm:      { id: "bbs_lm",      name: "BBS LM Split-Y Mesh" },
  advan_gt:    { id: "advan_gt",    name: "Advan GT Concave 5" },
  advan_sa3r:  { id: "advan_sa3r",  name: "Advan SA3R Tri-Spoke" },
  ssr_prof:    { id: "ssr_prof",    name: "SSR Professor SP1" },
  rotiform:    { id: "rotiform",    name: "Rotiform LAS-R Aero" },
  beadlock12:  { id: "beadlock12",  name: "12-Bolt Offroad Beadlock" },
  humvee_mil:  { id: "humvee_mil",  name: "HMMWV Armored Beadlock" },
  soviet_dish: { id: "soviet_dish", name: "Soviet Stamped Steel Dish" },
  deep_star5:  { id: "deep_star5",  name: "Deep-Dish 5-Star" },
  split_y10:   { id: "split_y10",   name: "GT-R NISMO Split-Y 10" },
  turbine:     { id: "turbine",     name: "Directional Turbine 12" },
  aero_disc:   { id: "aero_disc",   name: "Group-B Full Aero Disc" },
  wire_classic:{ id: "wire_classic",name: "Classic 16-Wire Spoke" },
  forged_7:    { id: "forged_7",    name: "Forged Monoblock 7-Spoke" },
  centerlock:  { id: "centerlock",  name: "GT3 Centerlock Hex-Nut" }
};
KK.getDefaultRimStyle = function(vid) {
  if (vid === "kamaz" || vid === "ural" || vid === "maz537" || vid === "btr80" || vid === "komodo_std" || vid === "komodo_recon" || vid === "komodo_turret" || vid === "uaz_buhanka" || vid === "lc79") return "steel_mil";
  if (vid === "gtr_r35" || vid === "gr_gt") return "split_y10";
  if (vid === "wrx") return "ce28n";
  if (vid === "evo") return "split_y10";
  if (vid === "supra") return "te37";
  if (vid === "porsche_dakar") return "split_y10";
  if (vid === "audi_quattro") return "turbofan";
  if (vid === "bmw_e39" || vid === "camry") return "mesh";
  return "sport5";
};

KK.PAINT_FINISHES = {
  gloss: {
    id: "gloss", name: "Factory Gloss", badge: "GLOSS",
    roughness: 0.16, metalness: 0.16, clearcoat: 0.85, clearcoatRoughness: 0.10, envMapIntensity: 0.95,
    desc: "Classic automotive clearcoat shine"
  },
  matte: {
    id: "matte", name: "Stealth Matte", badge: "MATTE",
    roughness: 0.90, metalness: 0.03, clearcoat: 0.0, clearcoatRoughness: 1.0, envMapIntensity: 0.20,
    desc: "Flat tactical non-reflective finish"
  },
  satin: {
    id: "satin", name: "Silk Satin", badge: "SATIN",
    roughness: 0.44, metalness: 0.20, clearcoat: 0.22, clearcoatRoughness: 0.46, envMapIntensity: 0.60,
    desc: "Velvety semi-gloss vinyl wrap"
  },
  metallic: {
    id: "metallic", name: "Metallic Flake", badge: "METAL",
    roughness: 0.22, metalness: 0.70, clearcoat: 0.95, clearcoatRoughness: 0.08, envMapIntensity: 1.40,
    texture: "flake", bumpScale: 0.008,
    desc: "Deep metallic sparkle under clearcoat"
  },
  chrome: {
    id: "chrome", name: "Mirror Chrome", badge: "CHROME",
    roughness: 0.05, metalness: 0.98, clearcoat: 1.0, clearcoatRoughness: 0.03, envMapIntensity: 2.05,
    desc: "Pure mirror-plated reflective chrome"
  },
  brushed: {
    id: "brushed", name: "Brushed Metal", badge: "BRUSHED",
    roughness: 0.34, metalness: 0.88, clearcoat: 0.14, clearcoatRoughness: 0.36, envMapIntensity: 1.38,
    texture: "brushed", bumpScale: 0.016,
    desc: "Machined brushed aluminum grain"
  },
  pearlescent: {
    id: "pearlescent", name: "Chameleon Pearl", badge: "PEARL",
    roughness: 0.14, metalness: 0.56, clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.55,
    sheen: 0.95, sheenColor: 0x00e5ff,
    desc: "Iridescent pearl clearcoat shimmer"
  },
  carbon: {
    id: "carbon", name: "Carbon Weave", badge: "CARBON",
    roughness: 0.26, metalness: 0.24, clearcoat: 0.92, clearcoatRoughness: 0.09, envMapIntensity: 1.20,
    texture: "carbon", bumpScale: 0.018,
    desc: "Exposed gloss-coated carbon fiber"
  },
  rusted: {
    id: "rusted", name: "Soviet Patina", badge: "PATINA",
    roughness: 0.86, metalness: 0.10, clearcoat: 0.0, clearcoatRoughness: 1.0, envMapIntensity: 0.28,
    texture: "patina", bumpScale: 0.025,
    desc: "Oxidized weathered enamel & rust"
  }
};

KK.TIRE_BRANDS = {
  krasnyscrap: { id: "krasnyscrap", name: "KrasnyScrap Retreads",   short: "KRASNY",   color: "#c6946b", gripMult: 0.92, punctureResist: 0.00, wearMult: 1.55, priceMult: 0.45, desc: "Cheap recapped Soviet rubber. Blows easily on sharp mountain rocks." },
  volgaworks:  { id: "volgaworks",  name: "VolgaWorks OEM Rubber",  short: "VOLGA",    color: "#9db4c4", gripMult: 1.00, punctureResist: 0.18, wearMult: 1.00, priceMult: 1.00, desc: "Dependable factory radial tires." },
  boreal:      { id: "boreal",      name: "Boreal Expedition 10-Ply",short: "BOREAL",  color: "#2ec4b6", gripMult: 1.06, punctureResist: 0.58, wearMult: 0.45, priceMult: 1.65, desc: "Steel-belted Siberian 10-ply sidewalls — laughs at sharp rocks & potholes!" },
  kurogane:    { id: "kurogane",    name: "Kurogane R-Spec",        short: "KUROGANE", color: "#ffb703", gripMult: 1.14, punctureResist: 0.38, wearMult: 0.82, priceMult: 2.10, desc: "Sticky Japanese rally/track compound with crisp turn-in bite." },
  valkyrie:    { id: "valkyrie",    name: "Valkyrie Kevlar Pro",    short: "VALKYRIE", color: "#ff4d6d", gripMult: 1.20, punctureResist: 0.74, wearMult: 0.52, priceMult: 3.10, desc: "Military Kevlar-woven apex rubber — extreme grip and near-unpoppable!" }
};

// ============================================================================
// VEHICLE MANUFACTURERS & CUSTOM SVG LOGOS (Clickable Dealership Brands!)
// ============================================================================
KK.MANUFACTURERS = {
  toyota: {
    id: "toyota", name: "Oregga", country: "Japan", tagline: "Unbreakable Overland Legends", color: "#eb0a1e",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><polygon points="40,5 68,16 68,34 40,45 12,34 12,16" fill="#1b0d10" stroke="#eb0a1e" stroke-width="3.5"/><circle cx="40" cy="25" r="10" fill="none" stroke="#fff" stroke-width="3.2"/><line x1="22" y1="25" x2="58" y2="25" stroke="#eb0a1e" stroke-width="3"/></svg>`
  },
  nissan: {
    id: "nissan", name: "Travolt", country: "Japan", tagline: "Garuda & Desert Safari Icons", color: "#c3002f",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><circle cx="40" cy="25" r="20" fill="#18121a" stroke="#dce4ec" stroke-width="3.5"/><polygon points="44,9 26,27 38,27 34,41 54,22 41,22" fill="#ffbe0b" stroke="#c3002f" stroke-width="1.5"/></svg>`
  },
  subaru: {
    id: "subaru", name: "Sabeeru", country: "Japan", tagline: "Symmetrical AWD Boxer Rally", color: "#1554d1",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><ellipse cx="40" cy="25" rx="34" ry="19" fill="#0d2f7a" stroke="#c8d6e5" stroke-width="3"/><rect x="18" y="21" width="14" height="8" rx="2" fill="#38bdf8"/><rect x="48" y="21" width="14" height="8" rx="2" fill="#38bdf8"/><polygon points="40,12 43,21 51,25 43,29 40,38 37,29 29,25 37,21" fill="#ffd166"/></svg>`
  },
  mitsubishi: {
    id: "mitsubishi", name: "Molibition", country: "Japan", tagline: "Revolution Rally & Alpine 4x4s", color: "#e60012",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><path d="M12 37 L26 11 L40 27 L54 11 L68 37 L57 37 L51 24 L40 37 L29 24 L23 37 Z" fill="#e60012" stroke="#fff" stroke-width="1.2"/></svg>`
  },
  suzuki: {
    id: "suzuki", name: "Sushizi", country: "Japan", tagline: "Featherweight Mountain Goats", color: "#0055a5",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><polygon points="40,6 70,40 10,40" fill="#0d2238" stroke="#38bdf8" stroke-width="3"/><text x="40" y="34" text-anchor="middle" fill="#ff4d6d" font-family="monospace" font-size="14" font-weight="900">SZ</text></svg>`
  },
  landrover: {
    id: "landrover", name: "Groundover", country: "UK", tagline: "Posh Supercharged V8 Luxury", color: "#005a2b",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><ellipse cx="40" cy="25" rx="34" ry="18" fill="#005a2b" stroke="#d4af37" stroke-width="3"/><text x="40" y="23" text-anchor="middle" fill="#fff" font-family="monospace" font-size="8.5" font-weight="bold">GROUND</text><text x="40" y="34" text-anchor="middle" fill="#ffd166" font-family="monospace" font-size="9" font-weight="bold">OVER</text></svg>`
  },
  uaz: {
    id: "uaz", name: "Argent", country: "USSR / Russia", tagline: "Glorious Indestructible Loaf Vans", color: "#558c52",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><ellipse cx="40" cy="25" rx="33" ry="18" fill="#1e2d1e" stroke="#85b87e" stroke-width="3"/><polygon points="40,10 58,34 49,34 40,21 31,34 22,34" fill="#85b87e"/><text x="40" y="39" text-anchor="middle" fill="#dce6dc" font-family="monospace" font-size="7.5" font-weight="bold">ARGENT</text></svg>`
  },
  amgeneral: {
    id: "amgeneral", name: "Ironforge Tactical", country: "USA", tagline: "Ultra-Wide Tactical Utility", color: "#b59d6b",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><rect x="10" y="10" width="60" height="30" rx="4" fill="#3a3628" stroke="#b59d6b" stroke-width="3"/><polygon points="40,14 54,25 40,36 26,25" fill="none" stroke="#e6cf95" stroke-width="3"/><circle cx="40" cy="25" r="4.5" fill="#e6cf95"/></svg>`
  },
  kamaz: {
    id: "kamaz", name: "Kamstroy", country: "Russia", tagline: "6x6 Heavy Expedition Titans", color: "#2d7dd2",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><rect x="8" y="12" width="64" height="26" rx="4" fill="#1b3552" stroke="#5aa9e6" stroke-width="3"/><text x="40" y="29" text-anchor="middle" fill="#fff" font-family="monospace" font-size="10.5" font-weight="bold">KAMSTROY</text></svg>`
  },
  gaz: {
    id: "gaz", name: "Volgastroy", country: "USSR / Russia", tagline: "Amphibious 8x8 Rescue Armor", color: "#e87a1a",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><polygon points="40,5 70,20 62,43 18,43 10,20" fill="#2b3828" stroke="#e87a1a" stroke-width="3"/><text x="40" y="30" text-anchor="middle" fill="#ffbe5c" font-family="monospace" font-size="11.5" font-weight="bold">VTR</text></svg>`
  },
  maz: {
    id: "maz", name: "Beloruss Heavy", country: "Belarus", tagline: "38.8L Tank V12 8x8 Leviathans", color: "#c9382a",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><rect x="10" y="10" width="60" height="30" rx="3" fill="#2e1818" stroke="#e64c3c" stroke-width="3"/><text x="40" y="30" text-anchor="middle" fill="#ffd166" font-family="monospace" font-size="14" font-weight="bold">BMZ</text></svg>`
  },
  jeep: {
    id: "jeep", name: "Beep", country: "USA", tagline: "Trail-Rated Solid-Axle Icons", color: "#d98218",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><rect x="8" y="11" width="64" height="28" rx="4" fill="#1e241b" stroke="#d98218" stroke-width="3"/><circle cx="18" cy="25" r="4.5" fill="#fff4c2"/><circle cx="62" cy="25" r="4.5" fill="#fff4c2"/><text x="40" y="29" text-anchor="middle" fill="#ffd166" font-family="monospace" font-size="12" font-weight="900">BEEP</text></svg>`
  },
  dacia: {
    id: "dacia", name: "GD Niws", country: "Romania", tagline: "Good News! Sensible Transport", color: "#5f7a52",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><rect x="10" y="11" width="60" height="28" rx="6" fill="#1b2618" stroke="#9ec48b" stroke-width="3"/><text x="40" y="29" text-anchor="middle" fill="#c7e8b4" font-family="monospace" font-size="12" font-weight="900">GD NIWS</text></svg>`
  },
  lamborghini: {
    id: "lamborghini", name: "Toroferro Automobili & Trattori", country: "Italy", tagline: "Italian Hypercars & Giant Tractors", color: "#d4af37",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><path d="M18 8 L62 8 L58 34 L40 45 L22 34 Z" fill="#16181c" stroke="#d4af37" stroke-width="3"/><text x="40" y="23" text-anchor="middle" fill="#d4af37" font-family="monospace" font-size="7.5" font-weight="bold">TOROFERRO</text><text x="40" y="34" text-anchor="middle" fill="#e6ebef" font-family="monospace" font-size="6.8" font-weight="bold">TRATTORI</text></svg>`
  },
  uvz: {
    id: "uvz", name: "Krasnomash Works", country: "USSR / Russia", tagline: "Classified Heavy Armored Works", color: "#6b8e4e", secretOnly: true,
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><polygon points="40,5 72,18 64,44 16,44 8,18" fill="#1b2618" stroke="#85b865" stroke-width="3"/><polygon points="40,12 44,23 55,23 46,29 49,39 40,33 31,39 34,29 25,23 36,23" fill="#e63946"/></svg>`
  },
  porsche: {
    id: "porsche", name: "Grandektov", country: "Germany", tagline: "Donneripp Dakar Rally Engineering", color: "#e63946",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><path d="M20 6 L60 6 L56 36 L40 46 L24 36 Z" fill="#d4af37" stroke="#181a1e" stroke-width="2.5"/><rect x="24" y="10" width="16" height="12" fill="#c1121f"/><rect x="40" y="22" width="14" height="12" fill="#c1121f"/><text x="40" y="20" text-anchor="middle" fill="#111" font-family="monospace" font-size="7.5" font-weight="900">GTD</text></svg>`
  },
  pindad: {
    id: "pindad", name: "DT Trindad", country: "Tropika", tagline: "Tropical Tactical Armor & Medium Tanks", color: "#2de08b",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><polygon points="40,4 68,14 62,38 40,47 18,38 12,14" fill="#1e3528" stroke="#2de08b" stroke-width="3"/><polygon points="40,10 43.5,19 53,19 45.5,24.5 48.5,33.5 40,28 31.5,33.5 34.5,24.5 27,19 36.5,19" fill="#ffd166"/><text x="40" y="42" text-anchor="middle" fill="#e6f4ea" font-family="monospace" font-size="7" font-weight="900">TRINDAD</text></svg>`
  },
  silver_directive: {
    id: "silver_directive", name: "The Silver Directive", country: "Imperium", tagline: "Dev-Exclusive Breakthrough Armor", color: "#d62828", secretOnly: true, devOnly: true,
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><polygon points="40,4 72,16 64,44 16,44 8,16" fill="#14181e" stroke="#d9e2ec" stroke-width="3"/><text x="40" y="31" text-anchor="middle" fill="#e63946" font-family="monospace" font-size="18" font-weight="900">7</text></svg>`
  },
  hokura: {
    id: "hokura", name: "Hokura Motorsport", country: "Japan", tagline: "Dev-Exclusive 1990 NA1 Type-R Heritage", color: "#c81d25", secretOnly: true, devOnly: true,
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><rect x="12" y="8" width="56" height="34" rx="8" fill="#c81d25" stroke="#f8fafc" stroke-width="3"/><path d="M25 14 L32 14 L35 23 L45 23 L48 14 L55 14 L52 36 L45 36 L44 28 L36 28 L35 36 L28 36 Z" fill="#ffffff"/></svg>`
  }
};

// ============================================================================
// 7 LANDMARKS, CASH TEMPLES, DREARY CASTLE & SILLY SHENANIGANS SPOTS!
// ============================================================================
KK.LANDMARKS = [
  {
    id: "samovar_stunt",
    type: "samovar",
    name: "Giant Golden Samovar & Bus Jump",
    x: -640, z: -690,
    rewardCash: 3500,
    interactRadius: 24,
    hasRamp: true, rampYaw: 0.4, rampLen: 22, rampWidth: 8.5, rampHeight: 4.8,
    desc: "Monumental 16m Soviet golden teapot & rusty bus jump! Claim the monument stash or launch off the ramp!"
  },
  {
    id: "mega_ramp_hq",
    type: "ramp",
    name: "Kamenka Concrete Mega-Ramp",
    x: 840, z: -540,
    rewardCash: 2800,
    interactRadius: 22,
    hasRamp: true, rampYaw: -0.5, rampLen: 28, rampWidth: 10.0, rampHeight: 6.5,
    desc: "Colossal concrete stunt jump right outside HQ. Floor it in a Sabeeru Boxer or Revolution IX for massive dust clouds!"
  },
  {
    id: "castle_raven",
    type: "castle",
    name: "Castle Raven-Kamen (Dreary Fortress)",
    x: -2250, z: -2050,
    rewardCash: 8500,
    interactRadius: 26,
    desc: "Spooky gothic stone fortress with glowing red slit windows and an ancient $8,500 relic chest inside the courtyard!"
  },
  {
    id: "desert_temple",
    type: "temple",
    name: "Sunken Golden Temple of the Sands",
    x: 2350, z: 3250,
    rewardCash: 12500,
    interactRadius: 24,
    desc: "Ancient sandstone ziggurat in the Red Sands Desert with glowing fire braziers and a $12,500 Golden Offering Vault! Beware the Sandworm!"
  },
  {
    id: "rubber_duck",
    type: "duck",
    name: "Colossal Rubber Duck Canyon",
    x: -2650, z: 2250,
    rewardCash: 5500,
    interactRadius: 24,
    hasRamp: true, rampYaw: 2.2, rampLen: 20, rampWidth: 8.0, rampHeight: 4.4,
    desc: "Nobody knows why a 15-meter bright-yellow rubber duck watches over this valley, but there is $5,500 taped to its beak."
  },
  {
    id: "crashed_ufo",
    type: "ufo",
    name: "Crashed Oblast UFO Telemetry Site",
    x: 3350, z: -1850,
    rewardCash: 9500,
    interactRadius: 24,
    desc: "Smoking alien saucer pulsing with green light in the northern pine woods. Collect the $9,500 scrap bounty!"
  },
  {
    id: "alpine_shrine",
    type: "shrine",
    name: "Frost-Peak Alpine Treasury Shrine",
    x: -14800, z: -16500,
    rewardCash: 19500,
    interactRadius: 26,
    desc: "Remote snowy mountain temple guarded by the Abominable Snowman. Worth a massive $19,500 payout!"
  },
  {
    id: "mt_vulkan_caldera",
    type: "volcano",
    name: "Mt. Vulkan Magma Caldera (T-Rex Territory)",
    x: -4550, z: 1350,
    rewardCash: 16500,
    interactRadius: 34,
    desc: "Smoking volcanic caldera with a glowing molten lava lake and $16,500 in rare obsidian samples! Guarded by a stomping T-Rex!"
  },
  // --- NORTHERN ISLANDS EASTER EGGS & EXPLORATION SITES (Severnyy NW & Site-140 NE) ---
  {
    id: "north_borehole",
    type: "north_custom",
    name: "SG-3 Superdeep Borehole (12,262m)",
    x: -67800, z: -64600,
    rewardCash: 28000,
    interactRadius: 28,
    desc: "Sealed Soviet 12 km permafrost drilling shaft on Severnyy. Listen closely at night—and beware the Moroz-Wraith stalking the ice!"
  },
  {
    id: "north_ekranoplan",
    type: "north_custom",
    name: "Frozen Ekranoplan 'Lun-140' Wreck",
    x: -58200, z: -73600,
    rewardCash: 45000,
    interactRadius: 36,
    desc: "Colossal 8-engine Soviet Caspian Sea Monster half-buried in Severnyy's northern glacier shelf. Recover the $45,000 flight recorder!"
  },
  {
    id: "north_uvb76",
    type: "north_custom",
    name: "UVB-76 Numbers-Station Buzzer Mast",
    x: -71800, z: -69200,
    rewardCash: 32000,
    interactRadius: 26,
    desc: "Lone 64m shortwave transmitter humming across Severnyy's frozen ridge with a hidden $32,000 Syndicate dead-drop cache!"
  },
  {
    id: "north_blacksite",
    type: "north_custom",
    name: "Syndicate Arctic Black-Site Bunker",
    x: -72200, z: -73400,
    rewardCash: 65000,
    interactRadius: 30,
    desc: "Heavily guarded Frozen Syndicate compound near Kholodnyy with hostile gunners & 23mm sentry turrets protecting a $65,000 vault!"
  },
  {
    id: "north_elephants_foot",
    type: "north_custom",
    name: "Site-140 'Elephant's Foot' Reactor Breach",
    x: 68065, z: -68025,
    rewardCash: 75000,
    interactRadius: 24,
    desc: "Cracked lower chamber of Site-140's Reactor Sarcophagus glowing with Cherenkov blue radiation. Grab the $75,000 isotope core and get out fast!"
  },
  {
    id: "north_anomaly_crater",
    type: "north_custom",
    name: "Site-140 Gravity Anomaly Crater",
    x: 69650, z: -67200,
    rewardCash: 55000,
    interactRadius: 24,
    desc: "Scorched impact crater ringed by shimmering gravity-electro vortices tossing debris into the sky. Weave inside for the $55,000 Cherenkov Heart artifact!"
  },
  {
    id: "north_liquidator_convoy",
    type: "north_custom",
    name: "Liquidator Ghost Convoy Ridge",
    x: 66550, z: -67400,
    rewardCash: 36000,
    interactRadius: 28,
    desc: "Silent column of lead-lined irradiated Soviet trucks & BTR-60s abandoned after the White Flash—one still blinks its hazards!"
  },
  {
    id: "north_smuggler_ambush",
    type: "north_custom",
    name: "Site-140 Syndicate Smuggler Stronghold",
    x: 65400, z: -69100,
    rewardCash: 50000,
    interactRadius: 28,
    desc: "Armed Syndicate smugglers & mutated Rad-Hounds guarding black-market alloy crates above Site-140's clandestine drop cove!"
  }
];

// ============================================================================
// 5 FICTIONAL AFTERMARKET COMPANIES
// ============================================================================
KK.BRANDS = {
  krasnyscrap: { id: "krasnyscrap", name: "KrasnyScrap Surplus", short: "KRASNY", tier: "Budget Junkyard", color: "#c6946b", perfMult: 0.90, wearMult: 1.75, priceMult: 0.45, desc: "Salvaged Soviet depot parts. Dirt cheap, wears fast, slightly down on power." },
  volgaworks:  { id: "volgaworks",  name: "VolgaWorks OEM",      short: "VOLGA OEM", tier: "Factory Standard", color: "#9db4c4", perfMult: 1.00, wearMult: 1.00, priceMult: 1.00, desc: "Balanced factory-spec replacement parts." },
  boreal:      { id: "boreal",      name: "Boreal Heavy-Duty",   short: "BOREAL HD", tier: "Siberian Endurance", color: "#2ec4b6", perfMult: 1.07, wearMult: 0.42, priceMult: 1.65, desc: "Overbuilt expedition steel — 2.4x longer lifespan!" },
  kurogane:    { id: "kurogane",    name: "Kurogane Motorsport", short: "KUROGANE", tier: "JDM Rally Spec", color: "#ffb703", perfMult: 1.18, wearMult: 0.80, priceMult: 2.15, desc: "Precision Japanese gravel rally hardware. Crisp response & high output." },
  valkyrie:    { id: "valkyrie",    name: "Valkyrie Apex Racing",short: "VALKYRIE", tier: "Pro Billet Titanium", color: "#ff4d6d", perfMult: 1.34, wearMult: 0.58, priceMult: 3.40, desc: "Forged titanium motorsport parts. Insane output & reliability." }
};

KK.BRAND_ORDER = ["krasnyscrap", "volgaworks", "boreal", "kurogane", "valkyrie"];

// ============================================================================
// DEEP CPM2-STYLE MULTI-PART CATALOG
// ============================================================================
KK.PARTS_CATALOG = {
  airFilter:       { id: "airFilter",       cat: "engine", sub: "Fuel & Air System",         name: "Air Intake & Filter",       basePrice: 360,  effect: "Airflow & peak HP; clogs on dusty trails" },
  fuelRails:       { id: "fuelRails",       cat: "engine", sub: "Fuel & Air System",         name: "High-Pressure Fuel Rails",  basePrice: 540,  effect: "High-RPM fuel delivery & top-end torque" },
  fuelInjectors:   { id: "fuelInjectors",   cat: "engine", sub: "Fuel & Air System",         name: "Fuel Injectors / Carb",     basePrice: 680,  effect: "Throttle response & economy; misfires when worn" },
  sparkPlugs:      { id: "sparkPlugs",      cat: "engine", sub: "Fuel & Air System",         name: "Spark / Glow Plugs",        basePrice: 320,  effect: "Clean ignition; sputters under boost when worn" },

  radiator:        { id: "radiator",        cat: "engine", sub: "Cooling & Exhaust System",  name: "Radiator Core",             basePrice: 780,  effect: "Heat rejection on steep mountain climbs" },
  waterPump:       { id: "waterPump",       cat: "engine", sub: "Cooling & Exhaust System",  name: "Water Pump & Thermostat",   basePrice: 490,  effect: "Coolant circulation; boiling spikes if it fails" },
  intercooler:     { id: "intercooler",     cat: "engine", sub: "Cooling & Exhaust System",  name: "Intercooler & Piping",      basePrice: 820,  effect: "Boost density & EGT cooling; leaks when worn" },
  exhaustManifold: { id: "exhaustManifold", cat: "engine", sub: "Cooling & Exhaust System",  name: "Exhaust Manifold & Turbo",  basePrice: 950,  effect: "Spool speed, backfire pops & peak boost" },

  pistons:         { id: "pistons",         cat: "engine", sub: "Engine Body & Internals",   name: "Pistons & Compression Rings", basePrice: 1250, effect: "Compression power & over-boost durability" },
  crankshaft:      { id: "crankshaft",      cat: "engine", sub: "Engine Body & Internals",   name: "Crankshaft & Bearings",     basePrice: 1450, effect: "Safe redline RPM & bottom-end torque" },
  camshaft:        { id: "camshaft",        cat: "engine", sub: "Engine Body & Internals",   name: "Camshaft & Valvetrain",     basePrice: 1100, effect: "Mid-to-high RPM powerband curve" },
  headGasket:      { id: "headGasket",      cat: "engine", sub: "Engine Body & Internals",   name: "Engine Block & Head Gasket",basePrice: 1350, effect: "Core engine integrity; white smoke if blown" },

  flywheel:        { id: "flywheel",        cat: "transmission", sub: "Clutch & Flywheel",   name: "Flywheel",                  basePrice: 640,  effect: "Lighter high-tier flywheels rev WAY faster!" },
  clutchPack:      { id: "clutchPack",      cat: "transmission", sub: "Clutch & Flywheel",   name: "Clutch Plate & Pressure",   basePrice: 760,  effect: "Torque clamping; slips RPM when worn" },
  gearboxGears:    { id: "gearboxGears",    cat: "transmission", sub: "Gearbox & Axles",     name: "Gearbox Gearset & Synchros",basePrice: 1180, effect: "Shift crispness & mechanical power transfer" },
  transferCase:    { id: "transferCase",    cat: "transmission", sub: "Gearbox & Axles",     name: "4WD/AWD Transfer Case",     basePrice: 960,  effect: "4H/4L & AWD traction efficiency" },
  driveshaft:      { id: "driveshaft",      cat: "transmission", sub: "Gearbox & Axles",     name: "Driveshaft & U-Joints",     basePrice: 620,  effect: "Drivetrain rigidity & torque delivery" },

  coilSprings:     { id: "coilSprings",     cat: "suspension", sub: "Springs & Dampers",     name: "Coilover / Leaf Springs",   basePrice: 720,  effect: "Load support & bump-stop resistance" },
  shockFL:         { id: "shockFL",         cat: "suspension", sub: "Springs & Dampers",     name: "Front-Left Shock Damper",   basePrice: 440,  effect: "Controls FL wheel bounce on potholes" },
  shockFR:         { id: "shockFR",         cat: "suspension", sub: "Springs & Dampers",     name: "Front-Right Shock Damper",  basePrice: 440,  effect: "Controls FR wheel bounce on potholes" },
  shockRL:         { id: "shockRL",         cat: "suspension", sub: "Springs & Dampers",     name: "Rear-Left Shock Damper",    basePrice: 440,  effect: "Controls RL wheel bounce under cargo" },
  shockRR:         { id: "shockRR",         cat: "suspension", sub: "Springs & Dampers",     name: "Rear-Right Shock Damper",   basePrice: 440,  effect: "Controls RR wheel bounce under cargo" },
  tieRods:         { id: "tieRods",         cat: "suspension", sub: "Steering, Hubs & Brakes", name: "Tie-Rods & Steering Rack",basePrice: 520,  effect: "Steering precision & pothole bend resistance" },
  antiRollBar:     { id: "antiRollBar",     cat: "suspension", sub: "Steering, Hubs & Brakes", name: "Sway / Anti-Roll Bars",   basePrice: 580,  effect: "Cornering flatness & rollover prevention" },
  wheelHubs:       { id: "wheelHubs",       cat: "suspension", sub: "Steering, Hubs & Brakes", name: "Wheel Bearings & Hubs",   basePrice: 540,  effect: "Low rolling drag & cornering bite" },
  brakeSystem:     { id: "brakeSystem",     cat: "suspension", sub: "Steering, Hubs & Brakes", name: "Brake Pads & Rotors",     basePrice: 660,  effect: "Stopping power down mountain cliffs" }
};

// ============================================================================
// 11 ENGINES — EVERY ENGINE HAS ITS OWN UNIQUE AUDIO SYNTHESIS PROFILE!
// ============================================================================
KK.ENGINES = {
  umz_24: {
    id: "umz_24", name: "2.4L UMZ-417 Carb I4 (Argent Factory)", layout: "2.4L OHV Inline-4",
    price: 0, fuelType: "petrol", stockHp: 82, baseTorqueNm: 175,
    peakTorqueRpm: 2200, redlineRpm: 4300, idleRpm: 780, basePitch: 0.84, heatRate: 1.25,
    throttleResp: 5.0, stockTurbo: false, stockBoostPsi: 0, antiLag: false,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.98, subLvl: 0.56, bodyLvl: 0.44, growlLvl: 0.24, filterBase: 140, filterMax: 680, wobbleHz: 7.5, wobbleAmt: 0.20, airLvl: 0.04, warmth: 7 }
  },
  suzuki_k15b: {
    id: "suzuki_k15b", name: "1.5L K15B High-Rev NA I4 (Sushizi Kimo Factory)", layout: "1.5L DOHC Inline-4",
    price: 2400, fuelType: "petrol", stockHp: 105, baseTorqueNm: 145,
    peakTorqueRpm: 4200, redlineRpm: 6600, idleRpm: 880, basePitch: 1.18, heatRate: 0.78,
    throttleResp: 11.5, stockTurbo: false, stockBoostPsi: 0, antiLag: false,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 2.00, subLvl: 0.42, bodyLvl: 0.46, growlLvl: 0.22, filterBase: 210, filterMax: 1020, wobbleHz: 0, wobbleAmt: 0, airLvl: 0.055, warmth: 4 }
  },
  mitsu_4d56: {
    id: "mitsu_4d56", name: "2.5L 4D56T Turbo-Diesel (Molibition Po-Teto Factory)", layout: "2.5L Turbo-Diesel I4",
    price: 4800, fuelType: "diesel", stockHp: 112, baseTorqueNm: 255,
    peakTorqueRpm: 2000, redlineRpm: 4400, idleRpm: 740, basePitch: 0.76, heatRate: 1.05,
    throttleResp: 6.4, stockTurbo: true, stockBoostPsi: 11, antiLag: false,
    soundProfile: { subWave: "triangle", bodyWave: "sawtooth", growlWave: "triangle", subMult: 0.50, bodyMult: 1.00, growlMult: 2.25, subLvl: 0.55, bodyLvl: 0.34, growlLvl: 0.22, filterBase: 155, filterMax: 660, wobbleHz: 13.0, wobbleAmt: 0.16, airLvl: 0.05, warmth: 8 }
  },
  toyota_1gd: {
    id: "toyota_1gd", name: "2.8L Oregga 1GD-FTV Turbo-Diesel (Taurus Factory)", layout: "2.8L VNT Turbo-Diesel",
    price: 9800, fuelType: "diesel", stockHp: 204, baseTorqueNm: 500,
    peakTorqueRpm: 1850, redlineRpm: 4500, idleRpm: 680, basePitch: 0.70, heatRate: 0.84,
    throttleResp: 8.5, stockTurbo: true, stockBoostPsi: 15, antiLag: false,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.58, bodyLvl: 0.42, growlLvl: 0.24, filterBase: 145, filterMax: 720, wobbleHz: 10.5, wobbleAmt: 0.12, airLvl: 0.048, warmth: 6 }
  },
  toyota_1hz: {
    id: "toyota_1hz", name: "4.2L Oregga 1HZ Inline-6 Diesel", layout: "4.2L NA Inline-6 Diesel",
    price: 11500, fuelType: "diesel", stockHp: 138, baseTorqueNm: 325,
    peakTorqueRpm: 2000, redlineRpm: 4600, idleRpm: 640, basePitch: 0.68, heatRate: 0.62,
    throttleResp: 7.2, stockTurbo: false, stockBoostPsi: 0, antiLag: false,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.56, bodyLvl: 0.45, growlLvl: 0.20, filterBase: 140, filterMax: 680, wobbleHz: 4.5, wobbleAmt: 0.08, airLvl: 0.04, warmth: 5 }
  },
  nissan_tb48: {
    id: "nissan_tb48", name: "4.8L Travolt TB48DE Inline-6 (Kraton Y61 Factory)", layout: "4.8L DOHC Inline-6 Petrol",
    price: 15800, fuelType: "petrol", stockHp: 280, baseTorqueNm: 451,
    peakTorqueRpm: 3600, redlineRpm: 5800, idleRpm: 720, basePitch: 0.84, heatRate: 0.80,
    throttleResp: 11.8, stockTurbo: false, stockBoostPsi: 0, antiLag: true,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.58, bodyLvl: 0.48, growlLvl: 0.28, filterBase: 175, filterMax: 980, wobbleHz: 3.5, wobbleAmt: 0.06, airLvl: 0.058, warmth: 6 }
  },
  detroit_65v8: {
    id: "detroit_65v8", name: "6.5L Detroit Turbo-Diesel V8 (Ironforge M998 Factory)", layout: "6.5L Military V8 Diesel",
    price: 14200, fuelType: "diesel", stockHp: 205, baseTorqueNm: 590,
    peakTorqueRpm: 1700, redlineRpm: 3400, idleRpm: 600, basePitch: 0.52, heatRate: 0.72,
    throttleResp: 6.2, stockTurbo: true, stockBoostPsi: 12, antiLag: false,
    soundProfile: { subWave: "triangle", bodyWave: "sawtooth", growlWave: "triangle", subMult: 0.495, bodyMult: 0.99, growlMult: 1.25, subLvl: 0.64, bodyLvl: 0.38, growlLvl: 0.26, filterBase: 115, filterMax: 560, wobbleHz: 11.5, wobbleAmt: 0.22, airLvl: 0.06, warmth: 9 }
  },
  toyota_1vd: {
    id: "toyota_1vd", name: "4.5L Oregga 1VD-FTV V8 Diesel (Frontier 79 Factory)", layout: "4.5L Twin-Turbo V8 Diesel",
    price: 16800, fuelType: "diesel", stockHp: 235, baseTorqueNm: 560,
    peakTorqueRpm: 1750, redlineRpm: 4400, idleRpm: 620, basePitch: 0.58, heatRate: 0.80,
    throttleResp: 8.0, stockTurbo: true, stockBoostPsi: 14, antiLag: false, isTwinTurbo: true,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.495, bodyMult: 1.00, growlMult: 1.25, subLvl: 0.62, bodyLvl: 0.40, growlLvl: 0.25, filterBase: 125, filterMax: 620, wobbleHz: 8.5, wobbleAmt: 0.14, airLvl: 0.052, warmth: 7 }
  },
  subaru_ej257: {
    id: "subaru_ej257", name: "2.5L EJ257 Boxer Turbo (Sabeeru Boxer STI Factory)", layout: "2.5L Flat-4 Boxer Turbo",
    price: 14500, fuelType: "petrol", stockHp: 305, baseTorqueNm: 410,
    peakTorqueRpm: 4000, redlineRpm: 7000, idleRpm: 860, basePitch: 0.86, heatRate: 0.95,
    throttleResp: 13.0, stockTurbo: true, stockBoostPsi: 16, antiLag: true, isBoxer: true,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.625, bodyMult: 1.00, growlMult: 1.33, subLvl: 0.58, bodyLvl: 0.44, growlLvl: 0.28, filterBase: 175, filterMax: 920, wobbleHz: 15.5, wobbleAmt: 0.22, airLvl: 0.055, warmth: 7 }
  },
  mitsu_4g63t: {
    id: "mitsu_4g63t", name: "2.0L 4G63T MIVEC Turbo (Molibition Revolution IX Factory)", layout: "2.0L DOHC Turbo I4",
    price: 15500, fuelType: "petrol", stockHp: 295, baseTorqueNm: 405,
    peakTorqueRpm: 3800, redlineRpm: 7600, idleRpm: 900, basePitch: 1.04, heatRate: 0.96,
    throttleResp: 14.2, stockTurbo: true, stockBoostPsi: 18, antiLag: true,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.99, subLvl: 0.48, bodyLvl: 0.44, growlLvl: 0.27, filterBase: 200, filterMax: 1080, wobbleHz: 0, wobbleAmt: 0, airLvl: 0.065, warmth: 6 }
  },
  rover_ajv8: {
    id: "rover_ajv8", name: "4.4L Supercharged AJ-V8 (Groundover Monarch Factory)", layout: "4.4L Supercharged V8",
    price: 19500, fuelType: "petrol", stockHp: 396, baseTorqueNm: 560,
    peakTorqueRpm: 3500, redlineRpm: 6200, idleRpm: 680, basePitch: 0.64, heatRate: 0.88,
    throttleResp: 10.5, stockTurbo: true, stockBoostPsi: 12, antiLag: false, isSupercharged: true,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.503, bodyMult: 1.00, growlMult: 1.25, subLvl: 0.60, bodyLvl: 0.42, growlLvl: 0.24, filterBase: 165, filterMax: 840, wobbleHz: 6.0, wobbleAmt: 0.11, airLvl: 0.045, warmth: 5 }
  },
  nissan_vr38: {
    id: "nissan_vr38", name: "3.8L Travolt VR38 Twin-Turbo V6 (Garuda PT-R Factory)", layout: "3.8L Twin-Turbo 60° V6",
    price: 26500, fuelType: "petrol", stockHp: 565, baseTorqueNm: 637,
    peakTorqueRpm: 3800, redlineRpm: 7100, idleRpm: 820, basePitch: 0.92, heatRate: 0.94,
    throttleResp: 15.0, stockTurbo: true, stockBoostPsi: 17, antiLag: true, isTwinTurbo: true,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.498, subLvl: 0.58, bodyLvl: 0.46, growlLvl: 0.30, filterBase: 190, filterMax: 1120, wobbleHz: 4.0, wobbleAmt: 0.07, airLvl: 0.068, warmth: 6 }
  },
  toyota_2jz: {
    id: "toyota_2jz", name: "3.0L 2JZ-GTE Twin-Turbo I6 (TT Legend)", layout: "3.0L Twin-Turbo Inline-6",
    price: 24000, fuelType: "petrol", stockHp: 395, baseTorqueNm: 525,
    peakTorqueRpm: 4500, redlineRpm: 7800, idleRpm: 940, basePitch: 0.98, heatRate: 1.12,
    throttleResp: 13.8, stockTurbo: true, stockBoostPsi: 18, antiLag: true, isTwinTurbo: true,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.75, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.50, bodyLvl: 0.48, growlLvl: 0.28, filterBase: 195, filterMax: 1140, wobbleHz: 0, wobbleAmt: 0, airLvl: 0.062, warmth: 5 }
  },
  kamaz_740: {
    id: "kamaz_740", name: "10.8L Kamstroy K-740 Twin-Turbo V8 Diesel", layout: "10.8L Heavy TT V8 Diesel",
    price: 28000, fuelType: "diesel", stockHp: 270, baseTorqueNm: 850,
    peakTorqueRpm: 1450, redlineRpm: 2700, idleRpm: 540, basePitch: 0.44, heatRate: 0.72,
    throttleResp: 5.2, stockTurbo: true, stockBoostPsi: 14, antiLag: false, isTwinTurbo: true,
    soundProfile: { subWave: "triangle", bodyWave: "sawtooth", growlWave: "triangle", subMult: 0.49, bodyMult: 0.98, growlMult: 1.24, subLvl: 0.68, bodyLvl: 0.36, growlLvl: 0.24, filterBase: 100, filterMax: 460, wobbleHz: 11.0, wobbleAmt: 0.20, airLvl: 0.055, warmth: 8 }
  },
  kamaz_7403: {
    id: "kamaz_7403", name: "10.8L Volgastroy V-7403 Armor Turbo V8 (VTR-80 Factory)", layout: "10.8L Armored V8 Diesel",
    price: 22000, fuelType: "diesel", stockHp: 260, baseTorqueNm: 790,
    peakTorqueRpm: 1600, redlineRpm: 2900, idleRpm: 580, basePitch: 0.48, heatRate: 0.66,
    throttleResp: 6.4, stockTurbo: true, stockBoostPsi: 14, antiLag: false,
    soundProfile: { subWave: "sine", bodyWave: "sawtooth", growlWave: "triangle", subMult: 0.50, bodyMult: 1.00, growlMult: 1.32, subLvl: 0.64, bodyLvl: 0.40, growlLvl: 0.24, filterBase: 110, filterMax: 510, wobbleHz: 9.5, wobbleAmt: 0.16, airLvl: 0.05, warmth: 7 }
  },
  d12a_v12: {
    id: "d12a_v12", name: "38.8L D12A-525 Tank V12 Diesel (Beloruss M-537 Factory)", layout: "38.8L Tank V12 Diesel",
    price: 36000, fuelType: "diesel", stockHp: 525, baseTorqueNm: 2150,
    peakTorqueRpm: 1350, redlineRpm: 2200, idleRpm: 480, basePitch: 0.38, heatRate: 0.64,
    throttleResp: 4.4, stockTurbo: true, stockBoostPsi: 15, antiLag: false, isTwinTurbo: true,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.72, bodyLvl: 0.46, growlLvl: 0.28, filterBase: 95, filterMax: 440, wobbleHz: 6.5, wobbleAmt: 0.14, airLvl: 0.065, warmth: 9 }
  },
  deutz_71: {
    id: "deutz_71", name: "7.1L Deutz Turbo-Diesel I6 (Toroferro Tractor)", layout: "7.1L Agricultural Turbo-Diesel",
    price: 12000, fuelType: "diesel", stockHp: 270, baseTorqueNm: 1080,
    peakTorqueRpm: 1450, redlineRpm: 2400, idleRpm: 560, basePitch: 0.45, heatRate: 0.60,
    throttleResp: 5.5, stockTurbo: true, stockBoostPsi: 14, antiLag: false,
    soundProfile: { subWave: "triangle", bodyWave: "sawtooth", growlWave: "triangle", subMult: 0.50, bodyMult: 1.00, growlMult: 1.48, subLvl: 0.66, bodyLvl: 0.42, growlLvl: 0.24, filterBase: 105, filterMax: 470, wobbleHz: 11.5, wobbleAmt: 0.22, airLvl: 0.05, warmth: 8 }
  },
  renault_09t: {
    id: "renault_09t", name: "0.9L TCe 3-Cylinder (GD Niws Sandera Factory)", layout: "0.9L 3-Cyl Economy Turbo",
    price: 1500, fuelType: "petrol", stockHp: 90, baseTorqueNm: 140,
    peakTorqueRpm: 2600, redlineRpm: 5800, idleRpm: 820, basePitch: 1.15, heatRate: 0.76,
    throttleResp: 9.8, stockTurbo: true, stockBoostPsi: 9, antiLag: false,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.44, bodyLvl: 0.48, growlLvl: 0.22, filterBase: 190, filterMax: 890, wobbleHz: 14.5, wobbleAmt: 0.14, airLvl: 0.045, warmth: 5 }
  },
  jeep_36v6: {
    id: "jeep_36v6", name: "3.6L Pentastar V6 (Beep Trailhawk Factory)", layout: "3.6L DOHC 60° V6 Petrol",
    price: 11200, fuelType: "petrol", stockHp: 285, baseTorqueNm: 365,
    peakTorqueRpm: 4200, redlineRpm: 6400, idleRpm: 740, basePitch: 0.88, heatRate: 0.82,
    throttleResp: 12.2, stockTurbo: false, stockBoostPsi: 0, antiLag: false,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.54, bodyLvl: 0.46, growlLvl: 0.26, filterBase: 175, filterMax: 960, wobbleHz: 3.0, wobbleAmt: 0.05, airLvl: 0.055, warmth: 5 }
  },
  toyota_15b: {
    id: "toyota_15b", name: "4.1L Oregga 15B-FTE Turbo-Diesel (Mammoth)", layout: "4.1L Heavy Inline-4 Diesel",
    price: 14800, fuelType: "diesel", stockHp: 170, baseTorqueNm: 420,
    peakTorqueRpm: 1800, redlineRpm: 3800, idleRpm: 620, basePitch: 0.60, heatRate: 0.68,
    throttleResp: 7.4, stockTurbo: true, stockBoostPsi: 14, antiLag: false,
    soundProfile: { subWave: "triangle", bodyWave: "sawtooth", growlWave: "triangle", subMult: 0.50, bodyMult: 1.00, growlMult: 1.98, subLvl: 0.62, bodyLvl: 0.40, growlLvl: 0.24, filterBase: 125, filterMax: 580, wobbleHz: 10.0, wobbleAmt: 0.16, airLvl: 0.052, warmth: 7 }
  },
  v84ms_v12: {
    id: "v84ms_v12", name: "38.8L V-84MS Supercharged V12 (T-72B Factory)", layout: "38.8L Centrifugal-Blown Tank V12",
    price: 42000, fuelType: "diesel", stockHp: 840, baseTorqueNm: 3340,
    peakTorqueRpm: 1350, redlineRpm: 2250, idleRpm: 580, basePitch: 0.40, heatRate: 0.52,
    throttleResp: 6.2, stockTurbo: true, stockBoostPsi: 16, antiLag: false,
    soundProfile: { subWave: "sine", bodyWave: "sawtooth", growlWave: "triangle", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.78, bodyLvl: 0.46, growlLvl: 0.30, filterBase: 92, filterMax: 460, wobbleHz: 7.5, wobbleAmt: 0.18, airLvl: 0.075, warmth: 10 }
  },
  porsche_f6_tt: {
    id: "porsche_f6_tt", name: "3.0L Twin-Turbo Flat-6 (Donneripp GTD Dakar)", layout: "3.0L Twin-Turbo Boxer-6",
    price: 26500, fuelType: "petrol", stockHp: 480, baseTorqueNm: 570,
    peakTorqueRpm: 4200, redlineRpm: 7500, idleRpm: 880, basePitch: 1.18, heatRate: 0.92,
    throttleResp: 14.5, stockTurbo: true, isTwinTurbo: true, stockBoostPsi: 18, antiLag: true,
    soundProfile: { subWave: "triangle", bodyWave: "sawtooth", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.42, bodyLvl: 0.54, growlLvl: 0.38, filterBase: 220, filterMax: 1220, wobbleHz: 15.5, wobbleAmt: 0.18, airLvl: 0.055, warmth: 5 }
  },
  toyota_1hz_bus: {
    id: "toyota_1hz_bus", name: "4.2L 1HD-T Inline-6 Commercial Diesel (Travolt Bis)", layout: "4.2L Turbodiesel I6",
    price: 11200, fuelType: "diesel", stockHp: 210, baseTorqueNm: 460,
    peakTorqueRpm: 2000, redlineRpm: 4200, idleRpm: 720, basePitch: 0.66, heatRate: 0.62,
    throttleResp: 7.5, stockTurbo: true, stockBoostPsi: 13, antiLag: false,
    soundProfile: { subWave: "triangle", bodyWave: "sawtooth", growlWave: "triangle", subMult: 0.50, bodyMult: 1.00, growlMult: 1.96, subLvl: 0.60, bodyLvl: 0.42, growlLvl: 0.24, filterBase: 135, filterMax: 620, wobbleHz: 10.5, wobbleAmt: 0.14, airLvl: 0.050, warmth: 7 }
  },
  mdv16_diesel: {
    id: "mdv16_diesel", name: "Vorderblock-Diesel MDV-16 (1,600 HP Mechanical V16)", layout: "EMP-Hard Mechanical V16 Diesel",
    price: 95000, fuelType: "diesel", stockHp: 1600, baseTorqueNm: 5400,
    peakTorqueRpm: 1650, redlineRpm: 2450, idleRpm: 600, basePitch: 0.46, heatRate: 0.42,
    throttleResp: 7.8, stockTurbo: true, isTwinTurbo: true, stockBoostPsi: 22, antiLag: false,
    soundProfile: { subWave: "sawtooth", bodyWave: "sawtooth", growlWave: "triangle", subMult: 0.50, bodyMult: 1.00, growlMult: 2.00, subLvl: 0.88, bodyLvl: 0.58, growlLvl: 0.42, filterBase: 125, filterMax: 680, wobbleHz: 14.0, wobbleAmt: 0.20, airLvl: 0.095, warmth: 12 }
  },
  pindad_215_td: {
    id: "pindad_215_td", name: "DT Trindad 5.2L Intercooled Turbodiesel (215 HP)", layout: "Inline-4 Tactical Turbodiesel",
    price: 11500, fuelType: "diesel", stockHp: 215, baseTorqueNm: 760,
    peakTorqueRpm: 1600, redlineRpm: 3200, idleRpm: 720, basePitch: 0.72, heatRate: 0.65,
    throttleResp: 6.4, stockTurbo: true, isTwinTurbo: false, stockBoostPsi: 18, antiLag: false,
    soundProfile: { subWave: "sawtooth", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.62, bodyLvl: 0.48, growlLvl: 0.28, filterBase: 165, filterMax: 740, wobbleHz: 9.2, wobbleAmt: 0.14, airLvl: 0.055, warmth: 6 }
  },
  cat_c13_711: {
    id: "cat_c13_711", name: "Caterpillar C13 12.5L Diesel (711 HP / 2,714 Nm)", layout: "Inline-6 Heavy Turbo Diesel",
    price: 42000, fuelType: "diesel", stockHp: 711, baseTorqueNm: 2714,
    peakTorqueRpm: 1500, redlineRpm: 2350, idleRpm: 620, basePitch: 0.54, heatRate: 0.56,
    throttleResp: 7.4, stockTurbo: true, isTwinTurbo: true, stockBoostPsi: 24, antiLag: false,
    soundProfile: { subWave: "sawtooth", bodyWave: "sawtooth", growlWave: "triangle", subMult: 0.50, bodyMult: 1.00, growlMult: 1.98, subLvl: 0.80, bodyLvl: 0.54, growlLvl: 0.34, filterBase: 135, filterMax: 660, wobbleHz: 11.8, wobbleAmt: 0.16, airLvl: 0.080, warmth: 9 }
  },
  toro_v10: {
    id: "toro_v10", name: "5.2L Toroferro NA V10 (Tempesta Factory)", layout: "5.2L Screaming 90° NA V10",
    price: 88000, fuelType: "petrol", stockHp: 640, baseTorqueNm: 600,
    peakTorqueRpm: 6500, redlineRpm: 9000, idleRpm: 980, basePitch: 0.90, heatRate: 1.38,
    throttleResp: 18.5, stockTurbo: false, stockBoostPsi: 0, antiLag: true,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.84, bodyLvl: 0.62, growlLvl: 0.44, filterBase: 220, filterMax: 1380, wobbleHz: 6.5, wobbleAmt: 0.14, airLvl: 0.08, warmth: 10 }
  },
  toro_v12: {
    id: "toro_v12", name: "6.5L Toroferro Banshee V12 (Apocalisse Factory)", layout: "6.5L High-Rev 60° NA V12",
    price: 145000, fuelType: "petrol", stockHp: 860, baseTorqueNm: 760,
    peakTorqueRpm: 6900, redlineRpm: 9400, idleRpm: 1020, basePitch: 0.98, heatRate: 1.55,
    throttleResp: 20.0, stockTurbo: false, stockBoostPsi: 0, antiLag: true,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.88, bodyLvl: 0.66, growlLvl: 0.48, filterBase: 240, filterMax: 1520, wobbleHz: 5.0, wobbleAmt: 0.10, airLvl: 0.09, warmth: 11 }
  },
  hokura_c30a: {
    id: "hokura_c30a", name: "3.0L Hokura C30A-R DOHC VTEC V6 (AXL-R Factory)", layout: "3.0L Mid-Rear NA DOHC VTEC V6",
    price: 42000, fuelType: "petrol", stockHp: 395, baseTorqueNm: 425,
    peakTorqueRpm: 6200, redlineRpm: 8400, idleRpm: 860, basePitch: 0.94, heatRate: 0.82,
    throttleResp: 17.5, stockTurbo: false, stockBoostPsi: 0, antiLag: false, isVtec: true,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.68, bodyLvl: 0.58, growlLvl: 0.42, filterBase: 220, filterMax: 1850, wobbleHz: 0, wobbleAmt: 0, airLvl: 0.085, warmth: 8 }
  },
  toyota_g40e: {
    id: "toyota_g40e", name: "4.0L Oregga G40E Hot-Vee TT V8 Hybrid (GG-T Factory)", layout: "4.0L 90° Hot-Vee Twin-Turbo V8 + E-Transaxle",
    price: 58000, fuelType: "petrol", stockHp: 650, baseTorqueNm: 850,
    peakTorqueRpm: 4400, redlineRpm: 8000, idleRpm: 760, basePitch: 0.72, heatRate: 0.90,
    throttleResp: 17.0, stockTurbo: true, stockBoostPsi: 19, antiLag: true, isTwinTurbo: true, isHybridV8: true,
    soundProfile: { subWave: "sine", bodyWave: "sawtooth", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.25, subLvl: 0.86, bodyLvl: 0.68, growlLvl: 0.52, filterBase: 195, filterMax: 1720, wobbleHz: 11.0, wobbleAmt: 0.24, airLvl: 0.125, warmth: 12 }
  }
};

KK.VEHICLES = {
  uaz452: {
    id: "uaz452", brand: "uaz", name: '1968 Argent 700 "Bukhanka"', category: "Vintage Soviet 4x4 Bread-Loaf Van",
    suspensionType: "Front/Rear Leaf Springs (Soft, Bouncy, High Roll)",
    price: 0, color: "#4d593d", accentColor: "#2b2e26", massKg: 1880, cargoSlots: 3, enclosedCargo: true,
    bodyLen: 4.363, bodyWidth: 1.94, bodyHeight: 2.064, cogOffsetY: 0.42, intakeHeight: 0.90,
    fuelCapacity: 65, stockEngineId: "umz_24",
    repairCostMult: 0.18, fuelCostMult: 0.35, washCost: 15, tireRestockCost: 75, fieldJerrycanCost: 25,
    compatibleEngines: ["umz_24", "mitsu_4d56", "toyota_1gd", "subaru_ej257", "toyota_2jz"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: false, hasFactoryFrontLock: false,
    defaultFinalDrive: 4.62, defaultGears: [4.12, 2.64, 1.58, 1.00],
    wheelRadius: 0.375, wheelWidth: 0.225, restLength: 0.44, maxTravel: 0.34,
    baseSpringK: 30000, baseDamperC: 2800, baseAntiRoll: 3800, maxSteerDeg: 32, brakeForce: 15000,
    bedOffset: { x: 0, y: 1.16, z: -1.45 },
    wheels: [
      { id: "FL", x: -0.745, y: 0.24, z:  1.18, steer: true,  axle: "front" },
      { id: "FR", x:  0.745, y: 0.24, z:  1.18, steer: true,  axle: "front" },
      { id: "RL", x: -0.745, y: 0.24, z: -1.12, steer: false, axle: "rear"  },
      { id: "RR", x:  0.745, y: 0.24, z: -1.12, steer: false, axle: "rear"  }
    ],
    desc: "Battle-scarred 1968 Soviet 4x4 bread-loaf van! Oxidized olive enamel with rust streaks, sunken sealed-beam lamps, stamped side louvers, split rear barn doors & bouncy leaf springs."
  },
  jimny: {
    id: "jimny", brand: "suzuki", name: "Sushizi Kimo JB74 Sierra 4x4", category: "Featherweight Mountain Goat Icon",
    suspensionType: "3-Link Rigid Axles w/ Supple Articulating Coils",
    price: 14500, color: "#c4d42a", accentColor: "#181b20", massKg: 1135, cargoSlots: 2, enclosedCargo: true,
    bodyLen: 3.55, bodyWidth: 1.645, bodyHeight: 1.73, cogOffsetY: 0.20, intakeHeight: 0.96,
    fuelCapacity: 45, stockEngineId: "suzuki_k15b",
    compatibleEngines: ["suzuki_k15b", "mitsu_4d56", "mitsu_4g63t", "toyota_1gd"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: false, hasFactoryFrontLock: false,
    defaultFinalDrive: 4.09, defaultGears: [4.42, 2.30, 1.67, 1.19, 1.00],
    wheelRadius: 0.348, wheelWidth: 0.205, restLength: 0.41, maxTravel: 0.34,
    baseSpringK: 32000, baseDamperC: 3900, baseAntiRoll: 7200, maxSteerDeg: 52, agileSteer: true, brakeForce: 19500,
    bedOffset: { x: 0, y: 0.58, z: -1.24 },
    wheels: [
      { id: "FL", x: -0.698, y: 0.22, z:  1.140, steer: true,  axle: "front" },
      { id: "FR", x:  0.698, y: 0.22, z:  1.140, steer: true,  axle: "front" },
      { id: "RL", x: -0.703, y: 0.22, z: -1.110, steer: false, axle: "rear"  },
      { id: "RR", x:  0.703, y: 0.22, z: -1.110, steer: false, axle: "rear"  }
    ],
    desc: "True 1:1 JB74 Sushizi Kimo Sierra! 3,550 × 1,645 × 1,730 mm, 2,250 mm wheelbase, Kinetic Yellow w/ gloss-black roof, 5-slot honeycomb grille & round LED headlights, chunky matte-black trapezoidal flares, stepped front window sills & swing-gate spare!"
  },
  delica: {
    id: "delica", brand: "mitsubishi", name: "Molibition Po-Teto 4x4", category: "JDM Cab-Over Alpine Van",
    suspensionType: "Pajero Front Torsion Bars + Plush Long-Travel Rear",
    price: 14000, color: "#234f42", accentColor: "#98a1a8", massKg: 1760, cargoSlots: 4, enclosedCargo: true,
    bodyLen: 4.28, bodyWidth: 1.78, bodyHeight: 1.84, cogOffsetY: 0.40, intakeHeight: 1.00,
    fuelCapacity: 75, stockEngineId: "mitsu_4d56",
    compatibleEngines: ["mitsu_4d56", "mitsu_4g63t", "toyota_1gd", "toyota_1hz"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: false, hasFactoryFrontLock: false,
    defaultFinalDrive: 4.87, defaultGears: [3.96, 2.14, 1.36, 1.00, 0.85],
    wheelRadius: 0.41, wheelWidth: 0.25, restLength: 0.48, maxTravel: 0.39,
    baseSpringK: 35000, baseDamperC: 4400, baseAntiRoll: 6400, maxSteerDeg: 47, agileSteer: true, brakeForce: 19000,
    bedOffset: { x: 0, y: 0.72, z: -0.96 },
    wheels: [
      { id: "FL", x: -0.88, y: 0.24, z:  1.26, steer: true,  axle: "front" },
      { id: "FR", x:  0.88, y: 0.24, z:  1.26, steer: true,  axle: "front" },
      { id: "RL", x: -0.88, y: 0.24, z: -1.10, steer: false, axle: "rear"  },
      { id: "RR", x:  0.88, y: 0.24, z: -1.10, steer: false, axle: "rear"  }
    ],
    desc: "112 HP 4D56T turbo-diesel on heavy-duty Molibition 4x4 gear. Plush pothole ride, tight turning, enclosed cargo."
  },
  hilux: {
    id: "hilux", brand: "toyota", name: "Oregga Taurus N70 Double-Cab 4x4", category: "Unbreakable GCC 4x4 Double-Cab Pickup",
    suspensionType: "IFS Double-Wishbone Coilovers / Heavy Rear Leaf Springs",
    price: 18500, color: "#f3f4ef", accentColor: "#22272e", massKg: 1885, cargoSlots: 5, enclosedCargo: false,
    bodyLen: 5.255, bodyWidth: 1.835, bodyHeight: 1.81, cogOffsetY: 0.18, intakeHeight: 1.08,
    fuelCapacity: 80, stockEngineId: "toyota_1gd",
    compatibleEngines: ["toyota_1gd", "toyota_1hz", "toyota_1vd", "toyota_2jz"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: false,
    defaultFinalDrive: 3.91, defaultGears: [4.31, 2.33, 1.44, 1.00, 0.84, 0.70],
    wheelRadius: 0.375, wheelWidth: 0.255, restLength: 0.44, maxTravel: 0.34,
    baseSpringK: 48000, baseDamperC: 6000, baseAntiRoll: 13200, maxSteerDeg: 47, agileSteer: true, brakeForce: 26500,
    bedOffset: { x: 0, y: 0.65, z: -1.68 },
    wheels: [
      { id: "FL", x: -0.785, y: 0.24, z:  1.640, steer: true,  axle: "front" },
      { id: "FR", x:  0.785, y: 0.24, z:  1.640, steer: true,  axle: "front" },
      { id: "RL", x: -0.785, y: 0.24, z: -1.445, steer: false, axle: "rear"  },
      { id: "RR", x:  0.785, y: 0.24, z: -1.445, steer: false, axle: "rear"  }
    ],
    desc: "True 1:1 Wide-Body 7th-Gen GCC Double-Cab 4x4 Oregga Taurus! 5,255 × 1,835 × 1,810 mm, 3,085 mm wheelbase, iconic red & gold desert side stripes, chrome mirrors & step bumper, steel cab headache rack, bold red OREGGA tailgate & unbreakable open cargo bed!"
  },
  wrx: {
    id: "wrx", brand: "subaru", name: "2004 Sabeeru Boxer STI (GDB)", category: "AWD Rally Express Legend",
    suspensionType: "Inverted Rally Struts w/ Symmetrical AWD Gravel Spec",
    price: 26500, color: "#1546b8", accentColor: "#d4af37", massKg: 1470, cargoSlots: 2, enclosedCargo: true,
    bodyLen: 4.415, bodyWidth: 1.74, bodyHeight: 1.44, cogOffsetY: 0.08, intakeHeight: 0.84,
    fuelCapacity: 60, stockEngineId: "subaru_ej257",
    compatibleEngines: ["subaru_ej257", "mitsu_4g63t", "toyota_2jz"],
    driveType: "AWD_FULL", defaultDriveMode: "AWD", hasFactoryRearLock: true, hasFactoryFrontLock: true, factoryRearLsd: true, factoryFrontLsd: true,
    engineLayout: "front", aeroDownforceCl: 0.24, aeroRearBias: 0.60,
    defaultFinalDrive: 3.90, defaultGears: [3.63, 2.37, 1.76, 1.34, 0.97, 0.76],
    wheelRadius: 0.325, wheelWidth: 0.235, restLength: 0.35, maxTravel: 0.26,
    baseSpringK: 44000, baseDamperC: 5800, baseAntiRoll: 15500, maxSteerDeg: 48, agileSteer: true, brakeForce: 28000,
    bedOffset: { x: 0, y: 0.28, z: -1.64 },
    wheels: [
      { id: "FL", x: -0.7450, y: 0.22, z:  1.305, steer: true,  axle: "front" },
      { id: "FR", x:  0.7450, y: 0.22, z:  1.305, steer: true,  axle: "front" },
      { id: "RL", x: -0.7475, y: 0.22, z: -1.235, steer: false, axle: "rear"  },
      { id: "RR", x:  0.7475, y: 0.22, z: -1.235, steer: false, axle: "rear"  }
    ],
    desc: "True 1:1 2004 GDB Blobeye Boxer STI! 4,415 × 1,740 × 1,440 mm (1,470 kg), 305 HP EJ257 Boxer Turbo w/ UEL rumble & anti-lag pops, gold 10-spoke BBS wheels, giant hood scoop & tall STI rally wing!"
  },
  evo: {
    id: "evo", brand: "mitsubishi", name: "2005 Molibition Revolution IX (CT9A)", category: "AWD Tarmac & Gravel Weapon",
    suspensionType: "Bilstein Rally Coilovers + Active Yaw Control (AYC)",
    price: 28500, color: "#edf0f5", accentColor: "#1a1d22", massKg: 1440, cargoSlots: 2, enclosedCargo: true,
    bodyLen: 4.49, bodyWidth: 1.77, bodyHeight: 1.45, cogOffsetY: 0.07, intakeHeight: 0.84,
    fuelCapacity: 58, stockEngineId: "mitsu_4g63t",
    compatibleEngines: ["mitsu_4g63t", "subaru_ej257", "toyota_2jz"],
    driveType: "AWD_FULL", defaultDriveMode: "AWD", hasFactoryRearLock: true, hasFactoryFrontLock: true, factoryRearLsd: true, factoryFrontLsd: true,
    engineLayout: "front", aeroDownforceCl: 0.26, aeroRearBias: 0.60,
    defaultFinalDrive: 4.53, defaultGears: [2.93, 1.95, 1.41, 1.03, 0.72],
    wheelRadius: 0.330, wheelWidth: 0.245, restLength: 0.35, maxTravel: 0.25,
    baseSpringK: 48500, baseDamperC: 6400, baseAntiRoll: 16800, maxSteerDeg: 50, agileSteer: true, brakeForce: 29500,
    bedOffset: { x: 0, y: 0.28, z: -1.70 },
    wheels: [
      { id: "FL", x: -0.7575, y: 0.22, z:  1.345, steer: true,  axle: "front" },
      { id: "FR", x:  0.7575, y: 0.22, z:  1.345, steer: true,  axle: "front" },
      { id: "RL", x: -0.7575, y: 0.22, z: -1.280, steer: false, axle: "rear"  },
      { id: "RR", x:  0.7575, y: 0.22, z: -1.280, steer: false, axle: "rear"  }
    ],
    desc: "True 1:1 CT9A Revolution VIII/IX! 4,490 × 1,770 × 1,450 mm (1,440 kg), 7,600 RPM 4G63T turbo screamer, massive FMIC nose mouth, vented aluminum hood, Altezza clear tail pods & carbon Revolution wing!"
  },
  rangerover: {
    id: "rangerover", brand: "landrover", name: "Groundover Monarch L405 V8 Autobiography", category: "Flagship British Luxury V8 Off-Roader",
    suspensionType: "Cross-Linked Electronic Air Suspension (Ultra-Plush Pothole Soak)",
    price: 48500, color: "#1c2a44", accentColor: "#cfd6df", massKg: 2420, cargoSlots: 4, enclosedCargo: true,
    bodyLen: 4.999, bodyWidth: 1.984, bodyHeight: 1.835, cogOffsetY: 0.16, intakeHeight: 1.12,
    fuelCapacity: 105, stockEngineId: "rover_ajv8",
    compatibleEngines: ["rover_ajv8", "toyota_1vd", "toyota_2jz", "toyota_g40e"],
    driveType: "4WD_FULL", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: false,
    defaultFinalDrive: 3.73, defaultGears: [4.17, 2.34, 1.52, 1.14, 0.87, 0.69],
    wheelRadius: 0.390, wheelWidth: 0.275, restLength: 0.44, maxTravel: 0.34,
    baseSpringK: 54000, baseDamperC: 6900, baseAntiRoll: 15500, maxSteerDeg: 45, agileSteer: true, brakeForce: 32000,
    bedOffset: { x: 0, y: 0.58, z: -1.66 },
    wheels: [
      { id: "FL", x: -0.845, y: 0.24, z:  1.545, steer: true,  axle: "front" },
      { id: "FR", x:  0.845, y: 0.24, z:  1.545, steer: true,  axle: "front" },
      { id: "RL", x: -0.842, y: 0.24, z: -1.377, steer: false, axle: "rear"  },
      { id: "RR", x:  0.842, y: 0.24, z: -1.377, steer: false, axle: "rear"  }
    ],
    desc: "True 1:1 L405 Groundover Monarch V8 Autobiography! 4,999 × 1,984 × 1,835 mm, 2,922 mm wheelbase, floating-roof glasshouse, clamshell hood, Atlas-silver side gills & mesh grille, Pixel-LED twin-loop DRLs, twin-halo LED tail lamps & buttery V8 air suspension!"
  },
  humvee: {
    id: "humvee", brand: "amgeneral", name: "Ironforge M998 Tactical 4x4", category: "Ultra-Wide Military Tactical 4x4",
    suspensionType: "Portal-Axle Geared Hubs + Heavy Independent Double-Wishbone",
    price: 35500, color: "#8c7f63", accentColor: "#242622", massKg: 2950, cargoSlots: 5, enclosedCargo: false,
    bodyLen: 4.72, bodyWidth: 2.18, bodyHeight: 1.76, cogOffsetY: 0.22, intakeHeight: 1.45,
    fuelCapacity: 115, stockEngineId: "detroit_65v8",
    compatibleEngines: ["detroit_65v8", "toyota_1vd", "rover_ajv8", "nissan_vr38", "kamaz_740"],
    driveType: "4WD_FULL", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true, factoryRearLsd: true, factoryFrontLsd: true,
    defaultFinalDrive: 4.56, defaultGears: [3.85, 2.24, 1.44, 1.00, 0.78],
    wheelRadius: 0.49, wheelWidth: 0.33, restLength: 0.54, maxTravel: 0.45,
    baseSpringK: 64000, baseDamperC: 7200, baseAntiRoll: 14500, maxSteerDeg: 37, brakeForce: 32000,
    bedOffset: { x: 0, y: 0.92, z: -1.46 },
    wheels: [
      { id: "FL", x: -1.09, y: 0.28, z:  1.65, steer: true,  axle: "front" },
      { id: "FR", x:  1.09, y: 0.28, z:  1.65, steer: true,  axle: "front" },
      { id: "RL", x: -1.09, y: 0.28, z: -1.65, steer: false, axle: "rear"  },
      { id: "RR", x:  1.09, y: 0.28, z: -1.65, steer: false, axle: "rear"  }
    ],
    desc: "Ultra-wide 2.18m military beast with 6.5L V8 Diesel, portal axles, twin lockers, brush guard & almost zero rollover risk on cliff switchbacks!"
  },
  gtr_r35: {
    id: "gtr_r35", brand: "nissan", name: 'Travolt Garuda PT-R NISMO', category: "Twin-Turbo AWD Track Supercar",
    suspensionType: "Bilstein DampTronic Track Coilovers + ATTESA E-TS AWD",
    price: 46500, color: "#edf0f5", accentColor: "#d61c24", massKg: 1680, cargoSlots: 3, enclosedCargo: true,
    bodyLen: 4.70, bodyWidth: 1.895, bodyHeight: 1.37, cogOffsetY: 0.08, intakeHeight: 0.90,
    fuelCapacity: 78, stockEngineId: "nissan_vr38",
    compatibleEngines: ["nissan_vr38", "toyota_2jz", "rover_ajv8"],
    driveType: "AWD_FULL", defaultDriveMode: "AWD", hasFactoryRearLock: true, hasFactoryFrontLock: false, factoryRearLsd: true, factoryFrontLsd: false,
    engineLayout: "front", aeroDownforceCl: 0.38, aeroRearBias: 0.58,
    defaultFinalDrive: 3.70, defaultGears: [4.05, 2.30, 1.59, 1.24, 1.00, 0.79],
    wheelRadius: 0.36, wheelWidth: 0.28, restLength: 0.36, maxTravel: 0.26,
    baseSpringK: 52000, baseDamperC: 6800, baseAntiRoll: 16800, maxSteerDeg: 46, agileSteer: true, brakeForce: 34500,
    bedOffset: { x: 0, y: 0.26, z: -1.70 },
    wheels: [
      { id: "FL", x: -0.795, y: 0.26, z:  1.41, steer: true,  axle: "front" },
      { id: "FR", x:  0.795, y: 0.26, z:  1.41, steer: true,  axle: "front" },
      { id: "RL", x: -0.805, y: 0.26, z: -1.37, steer: false, axle: "rear"  },
      { id: "RR", x:  0.805, y: 0.26, z: -1.37, steer: false, axle: "rear"  }
    ],
    desc: "565 HP Travolt VR38 Twin-Turbo V6 Garuda PT-R NISMO! Sculpted curved widebody, exposed carbon roof & aero, GT3 fender louvers, V-Motion honeycomb grille, quad burnt-titanium exhausts & iconic quad halo taillights."
  },
  fortuner: {
    id: "fortuner", brand: "toyota", name: "Oregga Atlas (AN60) 4x4 SUV", category: "Legendary 7-Seat Body-on-Frame 4x4 SUV",
    suspensionType: "IFS Double-Wishbone Coilovers + 4-Link Rear Coil Suspension",
    price: 24500, color: "#eef1f5", accentColor: "#1f252b", massKg: 1960, cargoSlots: 4, enclosedCargo: true,
    bodyLen: 4.705, bodyWidth: 1.84, bodyHeight: 1.795, cogOffsetY: 0.18, intakeHeight: 1.08,
    fuelCapacity: 80, stockEngineId: "toyota_1gd",
    compatibleEngines: ["toyota_1gd", "toyota_1vd", "toyota_1hz", "toyota_2jz"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: false,
    defaultFinalDrive: 3.91, defaultGears: [4.31, 2.33, 1.44, 1.00, 0.84, 0.70],
    wheelRadius: 0.388, wheelWidth: 0.265, restLength: 0.44, maxTravel: 0.34,
    baseSpringK: 49000, baseDamperC: 6100, baseAntiRoll: 13200, maxSteerDeg: 48, agileSteer: true, brakeForce: 27500,
    bedOffset: { x: 0, y: 0.56, z: -1.56 },
    wheels: [
      { id: "FL", x: -0.770, y: 0.24, z:  1.425, steer: true,  axle: "front" },
      { id: "FR", x:  0.770, y: 0.24, z:  1.425, steer: true,  axle: "front" },
      { id: "RL", x: -0.770, y: 0.24, z: -1.325, steer: false, axle: "rear"  },
      { id: "RR", x:  0.770, y: 0.24, z: -1.325, steer: false, axle: "rear"  }
    ],
    desc: "True 1:1 2012–2015 AN60 Oregga Atlas! 4,705 × 1,840 × 1,795 mm (1,850 mm w/ roof rails), 2,750 mm wheelbase, 265/65R17 silver alloys, iconic 3-bar chrome grille, side running boards, clear dual-circle taillights & unbreakable family-hauler 4x4 poise!"
  },
  lc100: {
    id: "lc100", brand: "toyota", name: "Oregga Frontier 100 GXR (4500 EFI)", category: "Flagship GCC 7-Seat Desert Station Wagon",
    suspensionType: "Independent Torsion-Bar IFS + Heavy-Duty 4-Link Solid Rear Axle",
    price: 34500, color: "#f2f1eb", accentColor: "#b5aa94", massKg: 2480, cargoSlots: 5, enclosedCargo: true,
    bodyLen: 5.115, bodyWidth: 1.98, bodyHeight: 1.91, cogOffsetY: 0.20, intakeHeight: 1.18,
    fuelCapacity: 138, stockEngineId: "toyota_1vd",
    compatibleEngines: ["toyota_1vd", "toyota_1hz", "toyota_1gd", "toyota_2jz", "nissan_tb48"],
    driveType: "4WD_FULL", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 4.10, defaultGears: [4.53, 2.46, 1.49, 1.00, 0.82],
    wheelRadius: 0.415, wheelWidth: 0.285, restLength: 0.50, maxTravel: 0.40,
    baseSpringK: 58000, baseDamperC: 6800, baseAntiRoll: 13500, maxSteerDeg: 45, agileSteer: true, brakeForce: 30500,
    bedOffset: { x: 0, y: 0.60, z: -1.62 },
    wheels: [
      { id: "FL", x: -0.815, y: 0.25, z:  1.475, steer: true,  axle: "front" },
      { id: "FR", x:  0.815, y: 0.25, z:  1.475, steer: true,  axle: "front" },
      { id: "RL", x: -0.815, y: 0.25, z: -1.375, steer: false, axle: "rear"  },
      { id: "RR", x:  0.815, y: 0.25, z: -1.375, steer: false, axle: "rear"  }
    ],
    desc: "Iconic UAE-Spec 100-Series Oregga Frontier GXR (4500 EFI)! 5,115 × 1,980 × 1,910 mm, 2,850 mm wheelbase, 235 mm clearance, two-tone champagne ribbed lower cladding, 4-bar chrome grille, crystal quad-lamp front, split clamshell tailgate, 138L dual fuel tank & twin diff-locks!"
  },
  patrol_y61: {
    id: "patrol_y61", brand: "nissan", name: "Travolt Kraton Y61 Super Safari", category: "Desert Dune King & Solid-Axle 4x4 Icon",
    suspensionType: "Heavy Live Solid Axles + Long-Travel Desert Coils (Front/Rear Lockers)",
    price: 29500, color: "#f2f2ec", accentColor: "#6e747c", massKg: 2380, cargoSlots: 5, enclosedCargo: true,
    bodyLen: 5.08, bodyWidth: 1.94, bodyHeight: 1.855, cogOffsetY: 0.20, intakeHeight: 1.18,
    fuelCapacity: 135, stockEngineId: "nissan_tb48",
    compatibleEngines: ["nissan_tb48", "toyota_1vd", "toyota_2jz", "nissan_vr38"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 4.11, defaultGears: [4.35, 2.52, 1.52, 1.00, 0.81],
    wheelRadius: 0.415, wheelWidth: 0.285, restLength: 0.49, maxTravel: 0.40,
    baseSpringK: 54000, baseDamperC: 6400, baseAntiRoll: 12200, maxSteerDeg: 45, agileSteer: true, brakeForce: 29500,
    bedOffset: { x: 0, y: 0.60, z: -1.58 },
    wheels: [
      { id: "FL", x: -0.805, y: 0.25, z:  1.515, steer: true,  axle: "front" },
      { id: "FR", x:  0.805, y: 0.25, z:  1.515, steer: true,  axle: "front" },
      { id: "RL", x: -0.812, y: 0.25, z: -1.455, steer: false, axle: "rear"  },
      { id: "RR", x:  0.812, y: 0.25, z: -1.455, steer: false, axle: "rear"  }
    ],
    desc: "True 1:1 GCC Travolt Kraton Y61 Super Safari (4800 VTC)! 5,080 × 1,940 × 1,855 mm, 2,970 mm wheelbase, two-tone gunmetal widebody flares, 3-bay chrome grille, asymmetric 60/40 barn doors w/ rear spare wheel, twin diff-locks & 135L dual fuel tank!"
  },
  btr80: {
    id: "btr80", brand: "gaz", rearEngine: true, name: "Volgastroy VTR-80 8x8 Amphibious", category: "Amphibious 8x8 Rescue APC",
    suspensionType: "8-Wheel Independent Torsion-Bar Armor Suspension (4-Wheel Front Steer!)",
    price: 49000, color: "#4d5e48", accentColor: "#d98218", massKg: 5800, cargoSlots: 5, enclosedCargo: true,
    amphibious: true,
    bodyLen: 7.55, bodyWidth: 2.78, bodyHeight: 2.24, cogOffsetY: 0.30, intakeHeight: 2.40,
    fuelCapacity: 290, stockEngineId: "kamaz_7403",
    compatibleEngines: ["kamaz_7403", "kamaz_740", "d12a_v12", "toyota_1vd"],
    driveType: "8WD_FULL", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 5.45, defaultGears: [5.62, 3.15, 1.98, 1.28, 0.85],
    wheelRadius: 0.56, wheelWidth: 0.36, restLength: 0.40, maxTravel: 0.32,
    baseSpringK: 86000, baseDamperC: 9600, baseAntiRoll: 24000, maxSteerDeg: 35, brakeForce: 58000,
    bedOffset: { x: 0, y: 0.92, z: -0.50 },
    wheels: [
      { id: "F1L", x: -1.34, y: 0.48, z:  2.45, steer: true,  steerScale: 1.00, axle: "front" },
      { id: "F1R", x:  1.34, y: 0.48, z:  2.45, steer: true,  steerScale: 1.00, axle: "front" },
      { id: "F2L", x: -1.34, y: 0.48, z:  0.88, steer: true,  steerScale: 0.58, axle: "front2" },
      { id: "F2R", x:  1.34, y: 0.48, z:  0.88, steer: true,  steerScale: 0.58, axle: "front2" },
      { id: "R1L", x: -1.34, y: 0.48, z: -0.82, steer: false, axle: "rear" },
      { id: "R1R", x:  1.34, y: 0.48, z: -0.82, steer: false, axle: "rear" },
      { id: "R2L", x: -1.34, y: 0.48, z: -2.35, steer: false, axle: "rear2" },
      { id: "R2R", x:  1.34, y: 0.48, z: -2.35, steer: false, axle: "rear2" }
    ],
    desc: "ACTUALLY AMPHIBIOUS 8x8 rescue beast! Floats & waterjet-drives straight across the Great Krasnaya River without bridges or hydrolocking!"
  },
  maz537: {
    id: "maz537", brand: "maz", name: "Beloruss M-537 8x8 Heavy Tractor", category: "Colossal 38.8L V12 8x8 Titan",
    suspensionType: "Heavy Front 4-Wheel Steer Torsion + Rear Walking-Beam Bogie",
    price: 74000, color: "#3b4734", accentColor: "#1b1f1a", massKg: 11800, cargoSlots: 14, enclosedCargo: false,
    canCarryLogsInBed: true,
    bodyLen: 8.95, bodyWidth: 2.86, bodyHeight: 2.84, cogOffsetY: 0.44, intakeHeight: 2.25,
    fuelCapacity: 420, stockEngineId: "d12a_v12",
    compatibleEngines: ["d12a_v12", "kamaz_740"],
    driveType: "8WD_FULL", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 7.45, defaultGears: [6.80, 3.65, 2.20, 1.38, 0.92],
    wheelRadius: 0.69, wheelWidth: 0.48, restLength: 0.44, maxTravel: 0.36,
    baseSpringK: 175000, baseDamperC: 19500, baseAntiRoll: 42000, maxSteerDeg: 34, brakeForce: 96000,
    bedOffset: { x: 0, y: 1.47, z: -2.42 },
    wheels: [
      { id: "F1L", x: -1.38, y: 0.54, z:  3.05, steer: true,  steerScale: 1.00, axle: "front" },
      { id: "F1R", x:  1.38, y: 0.54, z:  3.05, steer: true,  steerScale: 1.00, axle: "front" },
      { id: "F2L", x: -1.38, y: 0.54, z:  1.15, steer: true,  steerScale: 0.55, axle: "front2" },
      { id: "F2R", x:  1.38, y: 0.54, z:  1.15, steer: true,  steerScale: 0.55, axle: "front2" },
      { id: "R1L", x: -1.38, y: 0.54, z: -1.45, steer: false, axle: "rear" },
      { id: "R1R", x:  1.38, y: 0.54, z: -1.45, steer: false, axle: "rear" },
      { id: "R2L", x: -1.38, y: 0.54, z: -3.25, steer: false, axle: "rear2" },
      { id: "R2R", x:  1.38, y: 0.54, z: -3.25, steer: false, axle: "rear2" }
    ],
    desc: "525 HP / 2,150 Nm 38.8L Tank V12 8x8 leviathan! Hauls 14 crates or Giant Logs through lethal mud like dry pavement — WILL shred wooden bridges!"
  },
  dacia_sandero: {
    id: "dacia_sandero", brand: "dacia", name: "GD Niws Sandera (Captain Slow's Special)", category: "Good News! Compact 5-Door Hatchback",
    suspensionType: "Sensible MacPherson Struts + Soft British Country Springs",
    price: 8200, color: "#1f3c70", accentColor: "#1d2128", massKg: 1080, cargoSlots: 2, enclosedCargo: true,
    bodyLen: 4.088, bodyWidth: 1.78, bodyHeight: 1.499, cogOffsetY: 0.14, intakeHeight: 0.80,
    fuelCapacity: 50, stockEngineId: "renault_09t",
    compatibleEngines: ["renault_09t", "subaru_ej257", "mitsu_4g63t", "toyota_2jz", "nissan_vr38"],
    driveType: "FWD", defaultDriveMode: "FWD", hasFactoryRearLock: false, hasFactoryFrontLock: false,
    engineLayout: "front", aeroDownforceCl: 0.04,
    defaultFinalDrive: 4.18, defaultGears: [3.72, 2.05, 1.32, 0.97, 0.76],
    wheelRadius: 0.318, wheelWidth: 0.195, restLength: 0.36, maxTravel: 0.28,
    baseSpringK: 28000, baseDamperC: 3600, baseAntiRoll: 8400, maxSteerDeg: 50, agileSteer: true, brakeForce: 20500,
    bedOffset: { x: 0, y: 0.52, z: -1.44 },
    wheels: [
      { id: "FL", x: -0.760, y: 0.20, z:  1.345, steer: true,  axle: "front" },
      { id: "FR", x:  0.760, y: 0.20, z:  1.345, steer: true,  axle: "front" },
      { id: "RL", x: -0.760, y: 0.20, z: -1.259, steer: false, axle: "rear"  },
      { id: "RR", x:  0.760, y: 0.20, z: -1.259, steer: false, axle: "rear"  }
    ],
    desc: "GOOD NEWS! True 1:1 Iron Blue GD Niws Sandera! 4,088 × 1,780 × 1,499 mm, 2,604 mm wheelbase, Mk3 Y-LED DRL headlights, matte-black mirrors, 5-spoke silver hubcaps & classic curved 5-door hatchback — ready for a VR38 sleeper swap!"
  },
  jeep_wrangler: {
    id: "jeep_wrangler", brand: "jeep", name: "Beep Trailhawk Rubicon Unlimited 4x4", category: "4-Door Trail-Rated Rock Crawler Icon",
    suspensionType: "Dana 44 Solid Axles + Long-Travel Rock-Crawler Coils (Front/Rear Lockers)",
    price: 25500, color: "#7b8187", accentColor: "#1b1e22", massKg: 2040, cargoSlots: 4, enclosedCargo: true,
    bodyLen: 4.785, bodyWidth: 1.877, bodyHeight: 1.868, cogOffsetY: 0.20, intakeHeight: 1.15,
    fuelCapacity: 81, stockEngineId: "jeep_36v6",
    compatibleEngines: ["jeep_36v6", "toyota_1gd", "toyota_1vd", "rover_ajv8", "toyota_2jz"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 4.10, defaultGears: [4.46, 2.50, 1.56, 1.00, 0.80],
    wheelRadius: 0.420, wheelWidth: 0.285, restLength: 0.50, maxTravel: 0.42,
    baseSpringK: 46000, baseDamperC: 5800, baseAntiRoll: 9600, maxSteerDeg: 48, agileSteer: true, brakeForce: 27500,
    bedOffset: { x: 0, y: 0.54, z: -1.54 },
    wheels: [
      { id: "FL", x: -0.799, y: 0.25, z:  1.560, steer: true,  axle: "front" },
      { id: "FR", x:  0.799, y: 0.25, z:  1.560, steer: true,  axle: "front" },
      { id: "RL", x: -0.799, y: 0.25, z: -1.448, steer: false, axle: "rear"  },
      { id: "RR", x:  0.799, y: 0.25, z: -1.448, steer: false, axle: "rear"  }
    ],
    desc: "True 1:1 4-Door Beep Trailhawk Rubicon Unlimited! 4,785 × 1,877 × 1,868 mm, 3,008 mm wheelbase, iconic 7-slot grille & round crystal headlights, matte-black Freedom Hardtop & high-clearance flat flares, exposed door hinges, red tow hooks & swing-gate full-size 33\" spare!"
  },
  mega_cruiser: {
    id: "mega_cruiser", brand: "toyota", name: "Oregga Mammoth BXD20 (4WS Portal Titan)", category: "Ultra-Wide 4-Wheel-Steer Portal Titan",
    suspensionType: "Portal-Hub Independent Double-Wishbone + Rear-Axle 4WS Counter-Steering!",
    price: 41500, color: "#4e5c4a", accentColor: "#222620", massKg: 2880, cargoSlots: 6, enclosedCargo: true,
    bodyLen: 5.09, bodyWidth: 2.17, bodyHeight: 2.075, cogOffsetY: 0.20, intakeHeight: 1.56,
    fuelCapacity: 130, stockEngineId: "toyota_15b",
    compatibleEngines: ["toyota_15b", "toyota_1vd", "nissan_tb48", "rover_ajv8", "nissan_vr38"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 4.56, defaultGears: [4.25, 2.38, 1.48, 1.00, 0.78],
    wheelRadius: 0.465, wheelWidth: 0.315, restLength: 0.56, maxTravel: 0.44,
    baseSpringK: 64000, baseDamperC: 7400, baseAntiRoll: 16500, maxSteerDeg: 44, agileSteer: true, brakeForce: 34500,
    bedOffset: { x: 0, y: 0.58, z: -1.66 },
    wheels: [
      { id: "FL", x: -0.895, y: 0.28, z:  1.755, steer: true, steerScale:  1.00, axle: "front" },
      { id: "FR", x:  0.895, y: 0.28, z:  1.755, steer: true, steerScale:  1.00, axle: "front" },
      { id: "RL", x: -0.895, y: 0.28, z: -1.640, steer: true, steerScale: -0.32, axle: "rear"  },
      { id: "RR", x:  0.895, y: 0.28, z: -1.640, steer: true, steerScale: -0.32, axle: "rear"  }
    ],
    desc: "True 1:1 BXD20 Oregga Mammoth! 5,090 × 2,170 × 2,075 mm, massive 3,395 mm wheelbase, 420 mm portal-axle clearance, TRUE 4-Wheel Counter-Steering, recessed rectangular twin headlights, front recovery winch, aluminum expedition rack & swing-out 37\" rear spare!"
  },
  lambo_tractor: {
    id: "lambo_tractor", brand: "lamborghini", name: "Toroferro R8.270 (Fat Ape's Tractor)", category: "Comically Giant Agricultural Beast",
    suspensionType: "Heavy Front Pivoting Beam + Colossal 2-Meter Rear Agricultural Lugs",
    price: 39000, color: "#edf2f5", accentColor: "#1b1f24", massKg: 6400, cargoSlots: 4, enclosedCargo: false,
    canCarryLogsInBed: true,
    bodyLen: 5.20, bodyWidth: 2.55, bodyHeight: 2.95, cogOffsetY: 0.48, intakeHeight: 2.15,
    fuelCapacity: 240, stockEngineId: "deutz_71",
    compatibleEngines: ["deutz_71", "kamaz_740", "d12a_v12", "nissan_vr38"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 6.80, defaultGears: [6.40, 3.85, 2.40, 1.52, 1.00],
    wheelRadius: 0.82, wheelWidth: 0.56, restLength: 0.56, maxTravel: 0.36,
    baseSpringK: 125000, baseDamperC: 14500, baseAntiRoll: 28000, maxSteerDeg: 46, brakeForce: 58000,
    bedOffset: { x: 0, y: 1.50, z: -1.78 },
    wheels: [
      { id: "FL", x: -1.16, y: 0.28, z:  1.65, steer: true,  axle: "front", radiusScale: 0.72 },
      { id: "FR", x:  1.16, y: 0.28, z:  1.65, steer: true,  axle: "front", radiusScale: 0.72 },
      { id: "RL", x: -1.24, y: 0.36, z: -1.35, steer: false, axle: "rear",  radiusScale: 1.15 },
      { id: "RR", x:  1.24, y: 0.36, z: -1.35, steer: false, axle: "rear",  radiusScale: 1.15 }
    ],
    desc: "\"I bought a Toroferro!\" — 1,080 Nm of pure agricultural mud-shredding torque! Borrow Fat Ape's right at Fat Ape's Farm or buy your own."
  },
  t72: {
    id: "t72", brand: "uvz", name: "T-72B Main Battle Tank (Kontakt-1)", category: "43.5T Tracked Apex Counter-Threat",
    suspensionType: "12 Independent Torsion-Bar Roadwheels + Articulated Closed-Loop Steel Tracks",
    price: 75000, secretUnlock: true, isTracked: true, rearEngine: true,
    color: "#3d4c33", accentColor: "#242c1e", massKg: 43500, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 6.95, bodyWidth: 3.59, bodyHeight: 2.23, cogOffsetY: 0.36, intakeHeight: 2.05,
    fuelCapacity: 1200, stockEngineId: "v84ms_v12",
    compatibleEngines: ["v84ms_v12", "d12a_v12"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 5.95, defaultGears: [6.80, 4.45, 3.05, 2.15, 1.52, 1.12, 0.85],
    wheelRadius: 0.44, wheelWidth: 0.58, restLength: 0.58, maxTravel: 0.48,
    baseSpringK: 265000, baseDamperC: 29500, baseAntiRoll: 155000, maxSteerDeg: 32, brakeForce: 340000,
    bedOffset: { x: 0, y: 1.5, z: -2.0 },
    wheels: [
      { id: "L1", x: -1.46, y: 0.46, z:  2.36, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "R1", x:  1.46, y: 0.46, z:  2.36, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "L2", x: -1.46, y: 0.46, z:  1.42, steer: true,  steerScale:  0.5, axle: "front2" },
      { id: "R2", x:  1.46, y: 0.46, z:  1.42, steer: true,  steerScale:  0.5, axle: "front2" },
      { id: "L3", x: -1.46, y: 0.46, z:  0.48, steer: false, axle: "mid"    },
      { id: "R3", x:  1.46, y: 0.46, z:  0.48, steer: false, axle: "mid"    },
      { id: "L4", x: -1.46, y: 0.46, z: -0.46, steer: false, axle: "mid2"   },
      { id: "R4", x:  1.46, y: 0.46, z: -0.46, steer: false, axle: "mid2"   },
      { id: "L5", x: -1.46, y: 0.46, z: -1.40, steer: false, axle: "rear"   },
      { id: "R5", x:  1.46, y: 0.46, z: -1.40, steer: false, axle: "rear"   },
      { id: "L6", x: -1.46, y: 0.46, z: -2.34, steer: true,  steerScale: -0.6, axle: "rear2"  },
      { id: "R6", x:  1.46, y: 0.46, z: -2.34, steer: true,  steerScale: -0.6, axle: "rear2"  }
    ],
    desc: "True-scale 9.53m x 3.59m x 2.23m (43.5T) Soviet MBT! 125mm 2A46M + live AZ-184 Carousel Autoloader, 14.5mm Roof MG, FLIR Thermal, Deep-Wading Snorkel & Cryptid Countermeasures!"
  },
  bm21: {
    id: "bm21", brand: "uvz", name: 'BM-21 "Grad" 6x6 Katyusha MLRS', category: "13.7T 40-Tube 122mm Rocket Artillery",
    suspensionType: "Heavy Ural-4320 6x6 Solid-Axle Leaf Springs",
    price: 65000, secretUnlock: true, isArtillery: true,
    color: "#43533a", accentColor: "#283322", massKg: 13700, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 7.35, bodyWidth: 2.48, bodyHeight: 2.85, cogOffsetY: 0.42, intakeHeight: 1.72,
    fuelCapacity: 600, stockEngineId: "kamaz_740",
    compatibleEngines: ["kamaz_740", "v84ms_v12", "d12a_v12"],
    driveType: "6WD_LOCK", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 5.40, defaultGears: [6.40, 4.10, 2.75, 1.85, 1.32, 0.96],
    wheelRadius: 0.56, wheelWidth: 0.40, restLength: 0.44, maxTravel: 0.34,
    baseSpringK: 135000, baseDamperC: 16500, baseAntiRoll: 52000, maxSteerDeg: 34, brakeForce: 115000,
    bedOffset: { x: 0, y: 1.6, z: -1.6 },
    wheels: [
      { id: "FL", x: -1.06, y: 0.54, z:  2.28, steer: true,  axle: "front" },
      { id: "FR", x:  1.06, y: 0.54, z:  2.28, steer: true,  axle: "front" },
      { id: "ML", x: -1.06, y: 0.54, z: -0.95, steer: false, axle: "mid"   },
      { id: "MR", x:  1.06, y: 0.54, z: -0.95, steer: false, axle: "mid"   },
      { id: "RL", x: -1.06, y: 0.54, z: -2.35, steer: false, axle: "rear"  },
      { id: "RR", x:  1.06, y: 0.54, z: -2.35, steer: false, axle: "rear"  }
    ],
    desc: "Salvaged from the secret Desert Rocket Battery & restored by Buttons! 40-Tube 122mm Katyusha/Grad MLRS — fire precision rockets or full ripple salvos [R] that carve PERMANENT blast craters into the terrain!"
  },
  shilka: {
    id: "shilka", brand: "uvz", name: 'ZSU-23-4 "Shilka" Quad-23mm SPAAG', category: "19T Tracked Radar Cryptid Shredder",
    suspensionType: "12 Independent Torsion-Bar Roadwheels + Articulated Steel Tracks",
    price: 70000, secretUnlock: true, isTracked: true, rearEngine: true, isShilka: true,
    color: "#4a5942", accentColor: "#273123", massKg: 19000, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 6.54, bodyWidth: 3.12, bodyHeight: 2.58, cogOffsetY: 0.36, intakeHeight: 1.85,
    fuelCapacity: 520, stockEngineId: "kamaz_740",
    compatibleEngines: ["kamaz_740", "v84ms_v12", "d12a_v12"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 5.55, defaultGears: [6.40, 4.15, 2.80, 1.95, 1.38, 0.98],
    wheelRadius: 0.38, wheelWidth: 0.48, restLength: 0.50, maxTravel: 0.42,
    baseSpringK: 155000, baseDamperC: 18500, baseAntiRoll: 82000, maxSteerDeg: 34, brakeForce: 180000,
    bedOffset: { x: 0, y: 1.4, z: -1.8 },
    wheels: [
      { id: "L1", x: -1.28, y: 0.42, z:  2.20, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "R1", x:  1.28, y: 0.42, z:  2.20, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "L2", x: -1.28, y: 0.42, z:  1.32, steer: true,  steerScale:  0.5, axle: "front2" },
      { id: "R2", x:  1.28, y: 0.42, z:  1.32, steer: true,  steerScale:  0.5, axle: "front2" },
      { id: "L3", x: -1.28, y: 0.42, z:  0.44, steer: false, axle: "mid"    },
      { id: "R3", x:  1.28, y: 0.42, z:  0.44, steer: false, axle: "mid"    },
      { id: "L4", x: -1.28, y: 0.42, z: -0.44, steer: false, axle: "mid2"   },
      { id: "R4", x:  1.28, y: 0.42, z: -0.44, steer: false, axle: "mid2"   },
      { id: "L5", x: -1.28, y: 0.42, z: -1.32, steer: false, axle: "rear"   },
      { id: "R5", x:  1.28, y: 0.42, z: -1.32, steer: false, axle: "rear"   },
      { id: "L6", x: -1.28, y: 0.42, z: -2.20, steer: true,  steerScale: -0.6, axle: "rear2"  },
      { id: "R6", x:  1.28, y: 0.42, z: -2.20, steer: true,  steerScale: -0.6, axle: "rear2"  }
    ],
    desc: "Salvaged from the secret Western Air-Defense Bunker & restored by Buttons! Quad-23mm AZP-23 Autocannon Shredder + Active 360° 1RL33 Moving-Target Cryptid & Tornado Radar [G] + FLIR Thermal [Z]!"
  },
  porsche_dakar: {
    id: "porsche_dakar", brand: "porsche", name: "Grandektov Donneripp 992 GT3", category: "Track-Bred Rear-Engine Flat-6 Icon",
    suspensionType: "Motorsport Double-Wishbone PASM Coilovers + Rear-Axle Steer",
    price: 168000, color: "#f0f3f7", accentColor: "#14181e", massKg: 1479, cargoSlots: 1, enclosedCargo: true,
    rearEngine: true,
    bodyLen: 4.57, bodyWidth: 1.852, bodyHeight: 1.279, cogOffsetY: -0.18, intakeHeight: 0.92,
    fuelCapacity: 64, stockEngineId: "porsche_f6_tt",
    compatibleEngines: ["porsche_f6_tt", "nissan_vr38", "toyota_g40e", "toro_v10"],
    driveType: "RWD", defaultDriveMode: "RWD", hasFactoryRearLock: true, hasFactoryFrontLock: false, factoryRearLsd: true,
    engineLayout: "rear", aeroDownforceCl: 0.88, aeroRearBias: 0.62,
    defaultFinalDrive: 3.72, defaultGears: [3.65, 2.32, 1.65, 1.26, 1.00, 0.82, 0.68],
    wheelRadius: 0.352, wheelWidth: 0.28, restLength: 0.34, maxTravel: 0.22,
    baseSpringK: 54000, baseDamperC: 6400, baseAntiRoll: 21500, maxSteerDeg: 40, agileSteer: true, brakeForce: 36000, aeroDrag: 0.29,
    bedOffset: { x: 0, y: 0.38, z: -0.88 },
    wheels: [
      { id: "FL", x: -0.765, y: 0.22, z:  1.250, steer: true,  steerScale:  1.00, axle: "front", radiusScale: 0.975 },
      { id: "FR", x:  0.765, y: 0.22, z:  1.250, steer: true,  steerScale:  1.00, axle: "front", radiusScale: 0.975 },
      { id: "RL", x: -0.785, y: 0.22, z: -1.207, steer: true,  steerScale: -0.18, axle: "rear",  radiusScale: 1.025 },
      { id: "RR", x:  0.785, y: 0.22, z: -1.207, steer: true,  steerScale: -0.18, axle: "rear",  radiusScale: 1.025 }
    ],
    desc: "True 1:1 992.2 Donneripp GT3! 4,570 × 1,852 × 1,279 mm (1,479 kg), screaming 9,000 RPM rear-mounted flat-6, swan-neck GT3 carbon wing, twin hood nostrils, Matrix LED frog-eye headlights, center-exit twin exhausts & staggered 20/21-inch bronze centerlock forged wheels!"
  },
  toyota_coaster: {
    id: "toyota_coaster", brand: "toyota", name: "Oregga Coaster B50 (4.2D Minibus)", category: "Long-Wheelbase Commercial Minibus",
    suspensionType: "Heavy Commercial Multi-Leaf Beam Axle + Air Assist",
    price: 34000, color: "#d8ceb4", accentColor: "#f0efe8", massKg: 3950, cargoSlots: 10, enclosedCargo: true,
    bodyLen: 6.99, bodyWidth: 2.035, bodyHeight: 2.60, cogOffsetY: 0.34, intakeHeight: 1.44,
    fuelCapacity: 145, stockEngineId: "toyota_1hz_bus",
    compatibleEngines: ["toyota_1hz_bus", "toyota_1vd", "toyota_15b", "kamaz_740"],
    driveType: "RWD", defaultDriveMode: "RWD", hasFactoryRearLock: false, hasFactoryFrontLock: false,
    defaultFinalDrive: 4.56, defaultGears: [4.65, 2.72, 1.72, 1.15, 0.85],
    wheelRadius: 0.390, wheelWidth: 0.240, restLength: 0.46, maxTravel: 0.36,
    baseSpringK: 76000, baseDamperC: 8800, baseAntiRoll: 24000, maxSteerDeg: 42, brakeForce: 42000,
    bedOffset: { x: 0, y: 0.67, z: -1.05 },
    wheels: [
      { id: "FL", x: -0.845, y: 0.22, z:  1.965, steer: true,  axle: "front" },
      { id: "FR", x:  0.845, y: 0.22, z:  1.965, steer: true,  axle: "front" },
      { id: "RL", x: -0.835, y: 0.22, z: -1.970, steer: false, axle: "rear"  },
      { id: "RR", x:  0.835, y: 0.22, z: -1.970, steer: false, axle: "rear"  }
    ],
    desc: "True 1:1 B50 Long-Wheelbase Commercial Minibus! 6,990 × 2,035 × 2,600 mm, 3,935 mm wheelbase, two-tone champagne-over-white livery, bi-fold passenger door, panoramic curtained coach cabin, roof escape hatch & indestructible 4.2L diesel!"
  },
  pzkpfw_140a4: {
    id: "pzkpfw_140a4", brand: "silver_directive", name: 'PzKpfw 140A4 "Schreckensfürst"', category: "68T Dev-Exclusive Gen 4.5/5 Breakthrough MBT",
    suspensionType: "14 Hydropneumatic Roadwheels + Wide Composite Steel Tracks",
    price: 0, secretUnlock: true, devOnly: true, isTracked: true, rearEngine: false, isSchreckensfurst: true, empImmune: true,
    color: "#364431", accentColor: "#c1121f", massKg: 68000, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 8.10, bodyWidth: 3.90, bodyHeight: 2.65, cogOffsetY: 0.38, intakeHeight: 2.40,
    fuelCapacity: 1850, stockEngineId: "mdv16_diesel",
    compatibleEngines: ["mdv16_diesel", "v84ms_v12"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 6.40, defaultGears: [7.10, 4.70, 3.20, 2.25, 1.58, 1.15, 0.86],
    wheelRadius: 0.45, wheelWidth: 0.66, restLength: 0.60, maxTravel: 0.50,
    baseSpringK: 425000, baseDamperC: 48000, baseAntiRoll: 220000, maxSteerDeg: 34, brakeForce: 540000,
    bedOffset: { x: 0, y: 1.8, z: -2.5 },
    wheels: [
      { id: "L1", x: -1.60, y: 0.48, z:  2.88, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "R1", x:  1.60, y: 0.48, z:  2.88, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "L2", x: -1.60, y: 0.48, z:  1.92, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "R2", x:  1.60, y: 0.48, z:  1.92, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "L3", x: -1.60, y: 0.48, z:  0.96, steer: false, axle: "mid"    },
      { id: "R3", x:  1.60, y: 0.48, z:  0.96, steer: false, axle: "mid"    },
      { id: "L4", x: -1.60, y: 0.48, z:  0.00, steer: false, axle: "mid2"   },
      { id: "R4", x:  1.60, y: 0.48, z:  0.00, steer: false, axle: "mid2"   },
      { id: "L5", x: -1.60, y: 0.48, z: -0.96, steer: false, axle: "mid3"   },
      { id: "R5", x:  1.60, y: 0.48, z: -0.96, steer: false, axle: "mid3"   },
      { id: "L6", x: -1.60, y: 0.48, z: -1.92, steer: false, axle: "rear"   },
      { id: "R6", x:  1.60, y: 0.48, z: -1.92, steer: false, axle: "rear"   },
      { id: "L7", x: -1.60, y: 0.48, z: -2.88, steer: true,  steerScale: -0.6, axle: "rear2"  },
      { id: "R7", x:  1.60, y: 0.48, z: -2.88, steer: true,  steerScale: -0.6, axle: "rear2"  }
    ],
    desc: 'The Silver Directive flagship MBT (Dev-Only: Silver)! 68T front-engine MDV-16 V16 (1,600 HP, EMP-immune), 140mm Rh-140/56 ETC w/ Linear Ram Autoloader (APFSDS / HESH / Thermo / RLG-140K Guided!), Remote 40mm AutoKanone, Donnerschild A7 APS & Crimson Red NVD!'
  },
  kamaz: {
    id: "kamaz", brand: "kamaz", name: "Kamstroy K-4310 6x6 Heavy Truck", category: "End-Game Soviet 6x6 Monster",
    suspensionType: "Heavy Front Leafs + Rear 6x6 Tandem Walking-Beam Bogie",
    price: 58000, color: "#3f5037", accentColor: "#1d211b", massKg: 7400, cargoSlots: 10, enclosedCargo: false, canCarryLogsInBed: true,
    bodyLen: 7.65, bodyWidth: 2.52, bodyHeight: 2.68, cogOffsetY: 0.52, intakeHeight: 1.92,
    fuelCapacity: 260, stockEngineId: "kamaz_740",
    compatibleEngines: ["kamaz_740", "toyota_1vd", "rover_ajv8", "toyota_2jz"],
    driveType: "6WD_FULL", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 6.53, defaultGears: [7.82, 4.03, 2.50, 1.53, 1.00, 0.81],
    wheelRadius: 0.62, wheelWidth: 0.42, restLength: 0.44, maxTravel: 0.36,
    baseSpringK: 138000, baseDamperC: 15500, baseAntiRoll: 32000, maxSteerDeg: 33, brakeForce: 72000,
    bedOffset: { x: 0, y: 1.38, z: -1.60 },
    wheels: [
      { id: "FL",  x: -1.22, y: 0.50, z:  2.35, steer: true,  axle: "front" },
      { id: "FR",  x:  1.22, y: 0.50, z:  2.35, steer: true,  axle: "front" },
      { id: "ML",  x: -1.22, y: 0.50, z: -1.15, steer: false, axle: "mid"   },
      { id: "MR",  x:  1.22, y: 0.50, z: -1.15, steer: false, axle: "mid"   },
      { id: "RL",  x: -1.22, y: 0.50, z: -2.55, steer: false, axle: "rear"  },
      { id: "RR",  x:  1.22, y: 0.50, z: -2.55, steer: false, axle: "rear"  }
    ],
    desc: "850 Nm 10.8L Twin-Turbo V8 diesel 6x6 titan. Unstoppable pulling power — WILL smash wooden bridges!"
  },
  komodo_std: {
    id: "komodo_std", brand: "pindad", name: "DT Trindad Komodo 4x4 (Standard APC)", category: "Tropikan 4x4 Tactical Armored Car",
    suspensionType: "Heavy-Duty 4x4 Independent Coil Tactical Suspension (440mm Clearance)",
    price: 48000, color: "#4e5c42", accentColor: "#21261e", massKg: 7300, cargoSlots: 4, enclosedCargo: true,
    bodyLen: 5.65, bodyWidth: 2.25, bodyHeight: 2.15, cogOffsetY: 0.28, intakeHeight: 1.75,
    fuelCapacity: 200, stockEngineId: "pindad_215_td",
    compatibleEngines: ["pindad_215_td", "toyota_1vd", "kamaz_740", "cat_c13_711"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 5.12, defaultGears: [5.40, 3.15, 1.98, 1.32, 1.00, 0.78],
    wheelRadius: 0.55, wheelWidth: 0.36, restLength: 0.58, maxTravel: 0.44,
    baseSpringK: 122000, baseDamperC: 13800, baseAntiRoll: 28000, maxSteerDeg: 35, brakeForce: 62000,
    bedOffset: { x: 0, y: 0.96, z: -1.30 },
    wheels: [
      { id: "FL", x: -0.95, y: 0.20, z:  1.80, steer: true,  axle: "front" },
      { id: "FR", x:  0.95, y: 0.20, z:  1.80, steer: true,  axle: "front" },
      { id: "RL", x: -0.95, y: 0.20, z: -1.80, steer: false, axle: "rear"  },
      { id: "RR", x:  0.95, y: 0.20, z: -1.80, steer: false, axle: "rear"  }
    ],
    desc: "DT Trindad Komodo 4x4 Standard APC (5.65m × 2.25m × 2.15m, 7.3t). High-clearance monocoque armored 4x4 built for brutal tropical mountain passes!"
  },
  komodo_recon: {
    id: "komodo_recon", brand: "pindad", name: "DT Trindad Komodo 4x4 (Reconnaissance)", category: "Tropikan 4x4 Thermal Recon Vehicle",
    suspensionType: "Heavy-Duty 4x4 Independent Coil Tactical Suspension (440mm Clearance)",
    price: 62000, color: "#43523a", accentColor: "#1b2019", massKg: 8000, cargoSlots: 3, enclosedCargo: true,
    bodyLen: 5.50, bodyWidth: 2.30, bodyHeight: 2.20, cogOffsetY: 0.30, intakeHeight: 1.82,
    fuelCapacity: 220, stockEngineId: "pindad_215_td",
    compatibleEngines: ["pindad_215_td", "toyota_1vd", "kamaz_740", "cat_c13_711"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 4.88, defaultGears: [5.20, 3.05, 1.92, 1.28, 1.00, 0.76],
    wheelRadius: 0.56, wheelWidth: 0.38, restLength: 0.60, maxTravel: 0.46,
    baseSpringK: 132000, baseDamperC: 14800, baseAntiRoll: 30000, maxSteerDeg: 36, brakeForce: 68000,
    bedOffset: { x: 0, y: 0.98, z: -1.28 },
    wheels: [
      { id: "FL", x: -1.00, y: 0.20, z:  1.78, steer: true,  axle: "front" },
      { id: "FR", x:  1.00, y: 0.20, z:  1.78, steer: true,  axle: "front" },
      { id: "RL", x: -1.00, y: 0.20, z: -1.78, steer: false, axle: "rear"  },
      { id: "RR", x:  1.00, y: 0.20, z: -1.78, steer: false, axle: "rear"  }
    ],
    desc: "DT Trindad Komodo 4x4 Recon (5.50m × 2.30m × 2.20m, 8.0t). Telescoping thermal/EO surveillance mast, VHF/HF comms & built-in FLIR Thermal / NVG [Z]!"
  },
  komodo_turret: {
    id: "komodo_turret", brand: "pindad", name: "DT Trindad Komodo 4x4 (CPWS 30mm Turret)", category: "Tropikan 4x4 Autocannon Combat Car",
    suspensionType: "Reinforced 4x4 Tactical Combat Suspension (440mm Clearance)",
    price: 94000, color: "#3d4a35", accentColor: "#1a1f18", massKg: 8200, cargoSlots: 2, enclosedCargo: true,
    bodyLen: 5.65, bodyWidth: 2.25, bodyHeight: 2.15, cogOffsetY: 0.34, intakeHeight: 1.80,
    fuelCapacity: 210, stockEngineId: "pindad_215_td",
    compatibleEngines: ["pindad_215_td", "toyota_1vd", "kamaz_740", "cat_c13_711"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 4.95, defaultGears: [5.30, 3.10, 1.95, 1.30, 1.00, 0.77],
    wheelRadius: 0.56, wheelWidth: 0.38, restLength: 0.58, maxTravel: 0.44,
    baseSpringK: 138000, baseDamperC: 15500, baseAntiRoll: 34000, maxSteerDeg: 35, brakeForce: 72000,
    bedOffset: { x: 0, y: 0.96, z: -1.35 },
    wheels: [
      { id: "FL", x: -1.00, y: 0.20, z:  1.80, steer: true,  axle: "front" },
      { id: "FR", x:  1.00, y: 0.20, z:  1.80, steer: true,  axle: "front" },
      { id: "RL", x: -1.00, y: 0.20, z: -1.80, steer: false, axle: "rear"  },
      { id: "RR", x:  1.00, y: 0.20, z: -1.80, steer: false, axle: "rear"  }
    ],
    desc: "DT Trindad Komodo 4x4 armed with a John Cockerill CPWS 30mm Remote Autocannon Turret (8.2t)! Right-click toggle scope, Left-click 30mm fire & FLIR [Z]!"
  },
  harimau: {
    id: "harimau", brand: "pindad", name: "DT Trindad Harimau (105mm Medium Tank)", category: "Tropikan-Turkish 31.5t Medium Tank",
    suspensionType: "6-Roadwheel Torsion-Bar Tropical Tracked Suspension (STANAG Lvl 4)",
    price: 215000, color: "#4a593d", accentColor: "#232a1e", massKg: 31500, cargoSlots: 4, enclosedCargo: true,
    isTracked: true, isHarimau: true, rearEngine: true,
    bodyLen: 7.00, bodyWidth: 3.20, bodyHeight: 2.90, cogOffsetY: 0.24, intakeHeight: 2.05,
    fuelCapacity: 480, stockEngineId: "cat_c13_711",
    compatibleEngines: ["cat_c13_711", "v84ms_v12", "mdv16_diesel"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 5.40, defaultGears: [6.40, 3.85, 2.35, 1.52, 1.05, 0.78],
    wheelRadius: 0.44, wheelWidth: 0.56, restLength: 0.52, maxTravel: 0.36,
    baseSpringK: 420000, baseDamperC: 48000, baseAntiRoll: 96000, maxSteerDeg: 30, brakeForce: 290000,
    bedOffset: { x: 0, y: 1.63, z: -2.02 },
    wheels: [
      { id: "L1", x: -1.36, y: 0.14, z:  2.55, steer: false, axle: "front" },
      { id: "R1", x:  1.36, y: 0.14, z:  2.55, steer: false, axle: "front" },
      { id: "L2", x: -1.36, y: 0.14, z:  1.53, steer: false, axle: "mid"   },
      { id: "R2", x:  1.36, y: 0.14, z:  1.53, steer: false, axle: "mid"   },
      { id: "L3", x: -1.36, y: 0.14, z:  0.51, steer: false, axle: "mid"   },
      { id: "R3", x:  1.36, y: 0.14, z:  0.51, steer: false, axle: "mid"   },
      { id: "L4", x: -1.36, y: 0.14, z: -0.51, steer: false, axle: "mid"   },
      { id: "R4", x:  1.36, y: 0.14, z: -0.51, steer: false, axle: "mid"   },
      { id: "L5", x: -1.36, y: 0.14, z: -1.53, steer: false, axle: "mid"   },
      { id: "R5", x:  1.36, y: 0.14, z: -1.53, steer: false, axle: "mid"   },
      { id: "L6", x: -1.36, y: 0.14, z: -2.55, steer: false, axle: "rear"  },
      { id: "R6", x:  1.36, y: 0.14, z: -2.55, steer: false, axle: "rear"  }
    ],
    desc: "DT Trindad Harimau / Kaplan MT (7.0m × 3.2m × 2.9m, 31.5t). 711 HP Cat C13 diesel (70 km/h!), Cockerill 3105 105mm autoloader (5.0s reload!), 7.62mm MG, Smoke [G] & Hunter-Killer FLIR [Z]!"
  },
  toroferro_v10: {
    id: "toroferro_v10", brand: "lamborghini", name: "Toroferro Tempesta EVO V10", category: "Hyper-Performance Italian V10 Supercar",
    suspensionType: "Carbon Pushrod Double-Wishbone + Active MagneRide",
    price: 485000, color: "#4cd926", accentColor: "#14161a", massKg: 1422, cargoSlots: 1, enclosedCargo: true,
    rearEngine: true, agileSteer: true, wearMult: 2.35, repairCostMult: 3.6,
    bodyLen: 4.52, bodyWidth: 1.933, bodyHeight: 1.165, cogOffsetY: -0.32, intakeHeight: 0.92,
    fuelCapacity: 82, stockEngineId: "toro_v10",
    compatibleEngines: ["toro_v10", "toro_v12", "nissan_vr38", "porsche_f6_tt"],
    driveType: "AWD_FULL", defaultDriveMode: "AWD", hasFactoryRearLock: true, hasFactoryFrontLock: false, factoryRearLsd: true, factoryFrontLsd: false,
    engineLayout: "mid", aeroDownforceCl: 0.65, aeroRearBias: 0.60,
    defaultFinalDrive: 3.85, defaultGears: [3.10, 2.22, 1.66, 1.28, 1.00, 0.80],
    wheelRadius: 0.340, wheelWidth: 0.275, restLength: 0.31, maxTravel: 0.14,
    baseSpringK: 54000, baseDamperC: 6000, baseAntiRoll: 26000, maxSteerDeg: 38, brakeForce: 31500, aeroDrag: 0.29,
    bedOffset: { x: 0, y: 0.20, z: 1.32 },
    wheels: [
      { id: "FL", x: -0.825, y: 0.16, z:  1.335, steer: true,  axle: "front" },
      { id: "FR", x:  0.825, y: 0.16, z:  1.335, steer: true,  axle: "front" },
      { id: "RL", x: -0.825, y: 0.16, z: -1.285, steer: false, axle: "rear" },
      { id: "RR", x:  0.825, y: 0.16, z: -1.285, steer: false, axle: "rear" }
    ],
    desc: "True 1:1 640 HP / 9,000 RPM 5.2L V10 Tempesta EVO! 4,520 × 1,933 × 1,165 mm, 2,620 mm wheelbase, Y-fin front aero bumper, double-Y LED DRLs, louvered V10 decklid, swan-neck track wing & high-mounted twin titanium cannons!"
  },
  toroferro_v12: {
    id: "toroferro_v12", brand: "lamborghini", name: "Toroferro Apocalisse V12 SVJ", category: "Apex Flagship Italian V12 Hypercar",
    suspensionType: "Titanium F1 Pushrod Inboard + ALA 2.0 Active Aero",
    price: 890000, color: "#a89268", accentColor: "#111317", massKg: 1525, cargoSlots: 1, enclosedCargo: true,
    rearEngine: true, agileSteer: true, wearMult: 2.85, repairCostMult: 4.8,
    bodyLen: 4.943, bodyWidth: 2.098, bodyHeight: 1.136, cogOffsetY: -0.34, intakeHeight: 0.90,
    fuelCapacity: 90, stockEngineId: "toro_v12",
    compatibleEngines: ["toro_v12", "toro_v10", "nissan_vr38"],
    driveType: "AWD_FULL", defaultDriveMode: "AWD", hasFactoryRearLock: true, hasFactoryFrontLock: false, factoryRearLsd: true, factoryFrontLsd: false,
    engineLayout: "mid", aeroDownforceCl: 1.00, aeroRearBias: 0.62,
    defaultFinalDrive: 3.72, defaultGears: [3.00, 2.15, 1.60, 1.22, 0.96, 0.75],
    wheelRadius: 0.355, wheelWidth: 0.310, restLength: 0.31, maxTravel: 0.14,
    baseSpringK: 60000, baseDamperC: 6600, baseAntiRoll: 30000, maxSteerDeg: 38, brakeForce: 36000, aeroDrag: 0.27,
    bedOffset: { x: 0, y: 0.19, z: 1.40 },
    wheels: [
      { id: "FL", x: -0.885, y: 0.16, z:  1.385, steer: true,  axle: "front" },
      { id: "FR", x:  0.885, y: 0.16, z:  1.385, steer: true,  axle: "front" },
      { id: "RL", x: -0.885, y: 0.16, z: -1.315, steer: false, axle: "rear" },
      { id: "RR", x:  0.885, y: 0.16, z: -1.315, steer: false, axle: "rear" }
    ],
    desc: "True 1:1 770+ HP 6.5L NA V12 Apocalisse SVJ! Ultra-wide 4,943 × 2,098 × 1,136 mm stealth wedge, twin nose nostril vents, ALA 2.0 3-pillar carbon rear wing, colossal side air intakes, triple-Y LED taillights, high twin exhausts & 6-fin carbon diffuser!"
  },
  nsx_typer: {
    id: "nsx_typer", brand: "hokura", name: "1991 Hokura AXL-R Type-R (NA1)", category: "Dev-Exclusive 1991 Mid-Engine VTEC Icon",
    suspensionType: "Forged Aluminum Double-Wishbone (Suzuka Type-R Spec)",
    price: 0, secretUnlock: true, devOnly: true, color: "#cf1420", accentColor: "#14161a", massKg: 1230, cargoSlots: 1, enclosedCargo: true,
    rearEngine: true, agileSteer: true,
    bodyLen: 4.42, bodyWidth: 1.81, bodyHeight: 1.17, cogOffsetY: -0.28, intakeHeight: 0.86,
    fuelCapacity: 70, stockEngineId: "hokura_c30a",
    compatibleEngines: ["hokura_c30a", "toyota_2jz", "porsche_f6_tt", "toro_v10"],
    driveType: "RWD", defaultDriveMode: "RWD", hasFactoryRearLock: true, hasFactoryFrontLock: false, factoryRearLsd: true,
    engineLayout: "mid", aeroDownforceCl: 0.12, aeroRearBias: 0.56,
    defaultFinalDrive: 4.24, defaultGears: [3.07, 1.95, 1.40, 1.03, 0.77],
    wheelRadius: 0.31, wheelWidth: 0.24, restLength: 0.34, maxTravel: 0.22,
    baseSpringK: 42000, baseDamperC: 5000, baseAntiRoll: 19500, maxSteerDeg: 42, brakeForce: 30000, aeroDrag: 0.27,
    bedOffset: { x: 0, y: 0.22, z: -1.86 },
    wheels: [
      { id: "FL", x: -0.755, y: 0.19, z:  1.31, steer: true,  axle: "front", radiusScale: 0.98 },
      { id: "FR", x:  0.755, y: 0.19, z:  1.31, steer: true,  axle: "front", radiusScale: 0.98 },
      { id: "RL", x: -0.770, y: 0.19, z: -1.22, steer: false, axle: "rear",  radiusScale: 1.03 },
      { id: "RR", x:  0.770, y: 0.19, z: -1.22, steer: false, axle: "rear",  radiusScale: 1.03 }
    ],
    desc: "Dev-Exclusive 1991 Hokura AXL-R Type-R (NA1) in Formula Red! 4.42m × 1.81m × 1.17m aluminum monocoque (1,230 kg), screaming 8,400 RPM mid-rear 3.0L C30A-R DOHC VTEC V6, motorized pop-up headlights, Championship White 5-spoke forged wheels, full-width smoked rear light bar & bespoke fighter-jet Type-R cockpit!"
  },
  gr_gt: {
    id: "gr_gt", brand: "toyota", name: "2026 Oregga GG-T (4.0L TT V8 Hybrid)", category: "Flagship Front-Mid-Engine V8 Supercar",
    suspensionType: "Low-Mount Forged Double-Wishbone + Carbon-Ceramic Brembos",
    price: 235000, color: "#565c66", accentColor: "#d91822", massKg: 1750, cargoSlots: 1, enclosedCargo: true,
    agileSteer: true,
    bodyLen: 4.82, bodyWidth: 2.00, bodyHeight: 1.195, cogOffsetY: -0.44, intakeHeight: 0.88,
    fuelCapacity: 80, stockEngineId: "toyota_g40e",
    compatibleEngines: ["toyota_g40e", "nissan_vr38", "toyota_2jz", "toro_v10", "toro_v12"],
    driveType: "RWD", defaultDriveMode: "RWD", hasFactoryRearLock: true, hasFactoryFrontLock: false, factoryRearLsd: true,
    engineLayout: "front", aeroRearBias: 0.58,
    defaultFinalDrive: 3.42, defaultGears: [4.25, 2.72, 1.92, 1.46, 1.16, 0.94, 0.78, 0.65],
    wheelRadius: 0.35, wheelWidth: 0.29, restLength: 0.35, maxTravel: 0.25,
    baseSpringK: 62000, baseDamperC: 7800, baseAntiRoll: 36000, maxSteerDeg: 34, aeroDownforceCl: 1.15, brakeForce: 36500, aeroDrag: 0.28,
    bedOffset: { x: 0, y: 0.24, z: -1.68 },
    wheels: [
      { id: "FL", x: -0.845, y: 0.23, z:  1.475, steer: true,  axle: "front", radiusScale: 0.99 },
      { id: "FR", x:  0.845, y: 0.23, z:  1.475, steer: true,  axle: "front", radiusScale: 0.99 },
      { id: "RL", x: -0.855, y: 0.23, z: -1.250, steer: false, axle: "rear",  radiusScale: 1.01 },
      { id: "RR", x:  0.855, y: 0.23, z: -1.250, steer: false, axle: "rear",  radiusScale: 1.01 }
    ],
    desc: "Flagship 2026 Oregga GG-T! True 1:1 4,820 × 2,000 × 1,195 mm all-aluminum spaceframe with CFRP panels (1,750 kg), 650 PS / 850 Nm 4.0L Hot-Vee Twin-Turbo V8 Hybrid, 8-speed wet-clutch rear transaxle, 320+ km/h Hammerhead aero, massive fender extractor vents, boomerang full-width LED tail & quad exhausts!"
  }
};

KK.getAvailableDriveModes = function(spec) {
  if (!spec) return ["4H"];
  if (spec.isTracked || spec.driveType === "TRACKED") return ["TRK"];
  switch (spec.driveType) {
    case "RWD":      return ["RWD"];
    case "FWD":      return ["FWD"];
    case "AWD_FULL": return ["AWD"];
    case "4WD_FULL":
    case "6WD_FULL":
    case "6WD_LOCK":
    case "8WD_FULL": return ["4H", "4L"];
    case "4WD_PART":
    default:         return ["2H", "4H", "4L"];
  }
};

KK.canLockAxle = function(spec, axle) {
  if (!spec || spec.isTracked || spec.driveType === "TRACKED") return false;
  if (axle === "front") return spec.driveType !== "RWD";
  if (axle === "rear")  return spec.driveType !== "FWD";
  return false;
};

KK.UPGRADES = {
  turboKit:      { id: "turboKit",      name: "Single Variable-Geometry Turbo",       price: 3800, desc: "Unlocks Boost PSI slider up to 24 PSI + crisp turbo spool." },
  twinTurboKit:  { id: "twinTurboKit",  name: "Sequential Twin-Turbo (TT) Kit",       price: 7200, desc: "Unlocks 30 PSI Boost + smooth turbine rush & legendary 7-chop STUTUTUTU BOV flutter!" },
  snorkel:       { id: "snorkel",       name: "Safari Roof Snorkel",                  price: 1800, desc: "Raises air intake by +1.15m. Prevents river hydrolock engine death!" },
  diffLocks:     { id: "diffLocks",     name: "Air-Actuated Front & Rear Diff Locks", price: 3400, desc: "Unlocks manual Front & Rear Differential Locks ([2] Front / [3] Rear)." },
  mudTires:      { id: "mudTires",      name: '37" Mud-Terrain Crawler Tires',        price: 2900, desc: "+45% mud/snow/rock traction and +6cm ground clearance." },
  hdSuspension:  { id: "hdSuspension",  name: "Extended Lift Kit Brackets",           price: 3200, desc: "Unlocks maximum Ride Height Lift Kit up to +28 cm!" },
  ledLightbar:   { id: "ledLightbar",   name: "50-Inch Roof LED Lightbar",            price: 1400, desc: "Blinds the Forest Yeti & lights pitch-black taiga nights ([K])!" },
  hdWinch:       { id: "hdWinch",       name: "12-Ton Hydraulic Steel Winch",         price: 2200, desc: "120m cable reach and 2.5x pulling force for dragging buddies up cliffs!" },
  bullbar:       { id: "bullbar",       name: "Steel Kangaroo Bullbar + Rollcage",    price: 2100, desc: "Reduces tree, boulder, deer & Yeti impact damage by 65%!" },
  driftAngleKit: { id: "driftAngleKit", name: "62° Drift Steering Angle Kit",         price: 2800, desc: "Extended drift knuckles! Unlocks deep 62° counter-steer lock & snappy drift transitions." },

  // CLASSIFIED T-72B TANK UPGRADES (Deep-Water Wading & Cryptid-Targeted Countermeasures!)
  t72Snorkel:       { id: "t72Snorkel",       t72Only: true, name: "OPVT Deep-Wading Tank Snorkel Tube",           price: 8500,  desc: "Mounts a 4.5m vertical Soviet turret wading tube! Drive completely submerged across deep riverbeds & oceans without hydrolocking!" },
  t72EmpShield:     { id: "t72EmpShield",     t72Only: true, name: "Shtora-1 IR Dazzlers & Faraday EMP Cage",      price: 16500, desc: "Glowing red Shtora-1 eyes + Faraday braids! Cuts Tetsujira Atomic EMP & Klaxon Stalker Sonic gauge scramble by 82% and internal wear by 80%!" },
  t72AcousticJammer:{ id: "t72AcousticJammer",t72Only: true, name: "LRAD Ultrasonic Siren-Disruptor Array",        price: 14000, desc: "Turret-mounted anti-Klaxon Stalker dish! Halves Klaxon Stalker's sprint speed within 260m, cuts sonic jitter by 70% & doubles stagger power!" },
  t72Kontakt5:      { id: "t72Kontakt5",      t72Only: true, name: "Kontakt-5 Heavy Wedge ERA + Spall Liner",      price: 22000, desc: "Bolts heavy Kontakt-5 wedge armor onto hull & turret! Cuts launch fling & internal damage from Tetsujira, T-Rex, Sandwyrm & Klaxon Stalker by 65%!" },
  t72SeismicFcs:    { id: "t72SeismicFcs",    t72Only: true, name: "1A45 Fire-Control + 3BK-THERM Thermobaric",    price: 26000, desc: "Speeds AZ-184 Autoloader (6.5s -> 4.8s), +45% turret slew & unlocks 3rd 125mm shell [R]: 3BK-THERM Thermobaric (12.5s Tetsujira stagger, 65s monster panic!)" },
  sturmKit:         { id: "sturmKit",         pzkpfwOnly: true, name: "STURM Breakthrough Kit (Dozer Blade + NERA)", price: 0, desc: "Mounts heavy hydraulic front dozer blade & additional STURM NERA/ERA armor modules onto the Schreckensfürst!" }
};

KK.CARGO_TYPES = {
  standard:     { id: "standard",     name: "Industrial Supply Crates",               color: "#a8763e", massPerUnitKg: 260, fragility: 0.35, payMult: 1.0 },
  fuel_drums:   { id: "fuel_drums",   name: "Heavy Diesel Drums",                     color: "#b03227", massPerUnitKg: 420, fragility: 0.55, payMult: 1.35 },
  fragile:      { id: "fragile",      name: "Seismograph & Glass Lab Cargo",          color: "#3a89c9", massPerUnitKg: 190, fragility: 1.65, payMult: 1.85 },
  medical:      { id: "medical",      name: "Timed Emergency Medical Run",            color: "#e6ecf0", massPerUnitKg: 160, fragility: 0.95, payMult: 2.05, timed: true },
  generator:    { id: "generator",    name: "Heavy Industrial Generator",             color: "#d4a017", massPerUnitKg: 680, fragility: 0.45, payMult: 2.25 },
  logs:         { id: "logs",         name: "Giant Timber Logs (Trailer/KamAZ)",      color: "#6e4726", massPerUnitKg: 540, fragility: 0.30, payMult: 2.15, requiresTrailerOrHeavy: true },
  beer:         { id: "beer",         name: "Craft Pub Beer Kegs (For Captain Slow)",    color: "#d49b24", massPerUnitKg: 210, fragility: 0.65, payMult: 1.65 },
  spices_rice:  { id: "spices_rice",  name: "Tropikan Sawah Rice & Archipelago Spices", color: "#4ade80", massPerUnitKg: 240, fragility: 0.55, payMult: 1.95 },
  contraband:   { id: "contraband",   name: "Syndicate Black-Market Arctic Alloys",   color: "#a3e635", massPerUnitKg: 460, fragility: 0.70, payMult: 2.65 },
  einheit_core: { id: "einheit_core", name: "Project EINHEIT Hydraulic Core Module",  color: "#00e5ff", massPerUnitKg: 720, fragility: 1.15, payMult: 2.85 }
};

// ============================================================================
// v18.5 CHARACTER SYSTEM — 10 FACIAL EXPRESSIONS (5 MALE, 5 FEMALE) & DEFAULTS
// ============================================================================
KK.CHARACTER_FACES = [
  // 5 Male 2D Art Expressions
  { id: "m_stoic",     gender: "male",   name: "Stoic Frontier", icon: "😐" },
  { id: "m_smirk",     gender: "male",   name: "Smug Courier",   icon: "😏" },
  { id: "m_grit",      gender: "male",   name: "Battle Grit",    icon: "😠" },
  { id: "m_tired",     gender: "male",   name: "Night Shift",    icon: "😑" },
  { id: "m_cheer",     gender: "male",   name: "Happy Slav",     icon: "😄" },
  // 5 Female 2D Art Expressions
  { id: "f_confident", gender: "female", name: "Confident Ace",  icon: "😌" },
  { id: "f_smile",     gender: "female", name: "Warm Smile",     icon: "😊" },
  { id: "f_fierce",    gender: "female", name: "Valkyrie Glare", icon: "😤" },
  { id: "f_cool",      gender: "female", name: "Chill Shades",   icon: "😎" },
  { id: "f_wink",      gender: "female", name: "Playful Wink",   icon: "😉" }
];

KK.SHIRT_PATTERNS = {
  male: [
    { id: "m_top_camo",   name: "Woodland Camo",  cat: "Military" },
    { id: "m_top_tac",    name: "Tactical Rig",   cat: "Military" },
    { id: "m_top_racer",  name: "Racing Stripes", cat: "Civilian" },
    { id: "m_top_star",   name: "Frontier Crest", cat: "Civilian" },
    { id: "m_top_plaid",  name: "Flannel Plaid",  cat: "Civilian" }
  ],
  female: [
    { id: "f_top_digicam", name: "Digital Camo",  cat: "Military" },
    { id: "f_top_pilot",   name: "Aviator Jacket",cat: "Military" },
    { id: "f_top_floral",  name: "Tropika Floral",cat: "Civilian" },
    { id: "f_top_wave",    name: "Street Wave",   cat: "Civilian" },
    { id: "f_top_stripe",  name: "Sailor Stripes",cat: "Civilian" }
  ]
};
KK.PANTS_PATTERNS = {
  male: [
    { id: "m_bot_camo",   name: "Combat Camo",    cat: "Military" },
    { id: "m_bot_cargo",  name: "Tactical Cargo", cat: "Military" },
    { id: "m_bot_denim",  name: "Stitched Denim", cat: "Civilian" },
    { id: "m_bot_track",  name: "Track Stripes",  cat: "Civilian" },
    { id: "m_bot_work",   name: "Mechanic Utility",cat: "Civilian" }
  ],
  female: [
    { id: "f_bot_digicam", name: "Urban Digital", cat: "Military" },
    { id: "f_bot_tactical",name: "Ranger Kneepad",cat: "Military" },
    { id: "f_bot_denim",   name: "Classic Jeans", cat: "Civilian" },
    { id: "f_bot_athl",    name: "Sport Stripe",  cat: "Civilian" },
    { id: "f_bot_safari",  name: "Safari Belted", cat: "Civilian" }
  ]
};
KK.DEFAULT_CHARACTER = {
  gender: "male",
  faceId: "m_smirk",
  shirtColor: "#d96b27",
  pantsColor: "#26323e",
  shirtPattern: "m_top_racer",
  pantsPattern: "m_bot_cargo",
  hairColor: "#2b211a",
  skinColor: "#e3b38a",
  height: 1.0,
  width: 1.0
};

// ============================================================================
// v18.5 PERSONAL FIREARMS & TOWN GUN SHOP (7 DISTINCT WEAPONS + STARTER MOSIN!)
// ============================================================================
KK.WEAPONS = {
  mosin: {
    id: "mosin", name: "Mosin-Nagant M91/30", category: "Bolt-Action Rifle (Starter)",
    price: 0, starterAmmo: 35, ammoPack: 20, ammoPrice: 280,
    damage: 78, fireInterval: 1.05, magSize: 5, reloadTime: 2.2, range: 280, spread: 0.008, pellets: 1, auto: false,
    caliber: "7.62×54mmR", color: "#6e4726",
    desc: "Classic Soviet bolt-action service rifle issued to every frontier courier with 35 starter rounds. Hard-hitting & razor accurate!"
  },
  makarov: {
    id: "makarov", name: "Makarov PM 9mm", category: "Sidearm Pistol",
    price: 850, starterAmmo: 24, ammoPack: 24, ammoPrice: 160,
    damage: 28, fireInterval: 0.24, magSize: 8, reloadTime: 1.3, range: 110, spread: 0.024, pellets: 1, auto: false,
    caliber: "9×18mm", color: "#2b3036",
    desc: "Compact, reliable Oblast sidearm for quick close-quarters defense."
  },
  toz34: {
    id: "toz34", name: "TOZ-34 Double-Barrel", category: "12G Hunting Shotgun",
    price: 2200, starterAmmo: 16, ammoPack: 12, ammoPrice: 240,
    damage: 20, fireInterval: 0.45, magSize: 2, reloadTime: 1.8, range: 68, spread: 0.075, pellets: 6, auto: false,
    caliber: "12 Gauge (6 Pellets)", color: "#5c3b22",
    desc: "Devastating 6-pellet buckshot blast (120 max dmg) that staggers charging forest cryptids up close!"
  },
  ak74: {
    id: "ak74", name: "AK-74M Assault Rifle", category: "Full-Auto Rifle",
    price: 4800, starterAmmo: 60, ammoPack: 60, ammoPrice: 420,
    damage: 36, fireInterval: 0.11, magSize: 30, reloadTime: 2.0, range: 210, spread: 0.026, pellets: 1, auto: true,
    caliber: "5.45×39mm", color: "#3b3026",
    desc: "Rugged full-auto frontier workhorse. High rate of fire & 30-round polymer magazines."
  },
  ss2_pindad: {
    id: "ss2_pindad", name: "PT Pindad SS2-V4", category: "Tropika Tactical Rifle",
    price: 6400, starterAmmo: 60, ammoPack: 60, ammoPrice: 480,
    damage: 44, fireInterval: 0.105, magSize: 30, reloadTime: 1.85, range: 245, spread: 0.017, pellets: 1, auto: true,
    caliber: "5.56×45mm NATO", color: "#2f3d2e",
    desc: "Ostrov Tropika's precision PT Pindad rifle — tighter grouping, higher velocity & crisp tactical ergonomics."
  },
  svd: {
    id: "svd", name: "SVD Dragunov DMR", category: "Marksman Sniper Rifle",
    price: 9500, starterAmmo: 30, ammoPack: 20, ammoPrice: 520,
    damage: 94, fireInterval: 0.42, magSize: 10, reloadTime: 2.3, range: 380, spread: 0.004, pellets: 1, auto: false,
    caliber: "7.62×54mmR Match", color: "#4a3726",
    desc: "Semi-auto 10-round precision sniper rifle capable of punching through cryptids & light vehicle tires at 380m!"
  },
  pkm: {
    id: "pkm", name: "PKM 7.62mm Heavy LMG", category: "Belt-Fed Machine Gun",
    price: 14500, starterAmmo: 100, ammoPack: 100, ammoPrice: 850,
    damage: 48, fireInterval: 0.095, magSize: 100, reloadTime: 3.4, range: 260, spread: 0.032, pellets: 1, auto: true,
    caliber: "7.62×54mmR Belt", color: "#262b30",
    desc: "100-round belt-fed general-purpose machine gun. Turns lone couriers into a mobile suppression squad!"
  },
  ppsh41: {
    id: "ppsh41", name: "PPSh-41 Drum SMG", category: "Submachine Gun (900 RPM)",
    price: 3200, starterAmmo: 142, ammoPack: 71, ammoPrice: 360,
    damage: 24, fireInterval: 0.068, magSize: 71, reloadTime: 2.3, range: 135, spread: 0.038, pellets: 1, auto: true,
    caliber: "7.62×25mm Tokarev", color: "#5e3a20",
    desc: "Legendary 71-round drum Soviet bullet hose. Built for clearing D-Day trenches & ruined houses at 900 RPM!"
  },
  saiga12: {
    id: "saiga12", name: "Saiga-12K Tactical", category: "Semi-Auto 12G Shotgun",
    price: 5400, starterAmmo: 24, ammoPack: 16, ammoPrice: 320,
    damage: 21, fireInterval: 0.28, magSize: 8, reloadTime: 2.1, range: 78, spread: 0.068, pellets: 6, auto: false,
    caliber: "12 Gauge (6 Pellets)", color: "#24282e",
    desc: "8-round mag-fed semi-auto buckshot shredder — rapid close-quarters firepower for bunkers & cryptids!"
  },
  asval: {
    id: "asval", name: "AS VAL Suppressed", category: "Integrally Suppressed AP",
    price: 8200, starterAmmo: 60, ammoPack: 40, ammoPrice: 520,
    damage: 46, fireInterval: 0.092, magSize: 20, reloadTime: 1.9, range: 235, spread: 0.015, pellets: 1, auto: true,
    caliber: "9×39mm SP-6 AP", color: "#1d2228",
    desc: "Whisper-quiet Spetsnaz integrally suppressed carbine firing heavy subsonic armor-piercing 9×39mm rounds."
  },
  ksvk: {
    id: "ksvk", name: "KSVK 12.7mm Anti-Materiel", category: "Heavy .50-Cal Sniper",
    price: 18500, starterAmmo: 15, ammoPack: 10, ammoPrice: 750,
    damage: 155, fireInterval: 1.25, magSize: 5, reloadTime: 2.8, range: 460, spread: 0.0025, pellets: 1, auto: false,
    caliber: "12.7×108mm", color: "#2c332d",
    desc: "Brutal bullpup 12.7mm anti-materiel rifle. Punches through light armor, tires & Bastion-140 pillboxes at 460m!"
  },
  rpg7: {
    id: "rpg7", name: "RPG-7V Anti-Tank", category: "Explosive Rocket Launcher",
    price: 22000, starterAmmo: 4, ammoPack: 3, ammoPrice: 1200,
    damage: 240, fireInterval: 1.6, magSize: 1, reloadTime: 2.6, range: 380, spread: 0.012, pellets: 1, auto: false,
    isRpg: true, caliber: "85mm PG-7V HEAT", color: "#4d3822",
    desc: "Shoulder-fired 85mm HEAT rocket launcher! Cracks D-Day MG pillboxes, coastal bunkers, BTRs & cryptids!"
  },
  igla: {
    id: "igla", name: "9K38 Igla-S MANPADS", category: "IR-Homing Anti-Air SAM",
    price: 28500, starterAmmo: 4, ammoPack: 2, ammoPrice: 1650,
    damage: 210, fireInterval: 1.8, magSize: 1, reloadTime: 2.9, range: 2800, spread: 0.004, pellets: 1, auto: false,
    isManpads: true, caliber: "72mm IR-SAM", color: "#3b4a32",
    desc: "Man-Portable Air-Defense System! Press [Shift] to lock Bastion-140 UCAV drones & warplanes, [LMB] to fire IR SAM!"
  },
  zolotoy_mg3: {
    id: "zolotoy_mg3", name: "Zolotoy MG-3/42 'Buzzsaw'", category: "DEV-ONLY Supersoldier GPMG",
    devOnly: true, price: 0, starterAmmo: 1000, ammoPack: 500, ammoPrice: 0,
    damage: 62, fireInterval: 0.050, magSize: 250, reloadTime: 2.6, range: 340, spread: 0.022, pellets: 1, auto: true,
    caliber: "7.92×57mm Heavy", color: "#2b3038",
    desc: "DEV-EXCLUSIVE (Silver): Oversized Zolotoy-forged MG-42/MG-3 rotary buzzsaw built for power-armored supersoldiers. 1,200 RPM & 250-round twin-drum!"
  }
};
KK.WEAPON_ORDER = ["mosin", "makarov", "toz34", "ppsh41", "ak74", "saiga12", "ss2_pindad", "asval", "svd", "pkm", "ksvk", "rpg7", "igla", "zolotoy_mg3"];

// v22.0 STAGE 2: 6 Tiered Body Armors for AI Fortress Island Raids (#13)
KK.BODY_ARMORS = {
  kevlar_light: {
    id: "kevlar_light", name: "Concealed Kevlar Vest", short: "KEVLAR-I",
    price: 450, maxAp: 80, ballisticMit: 0.12, blastMit: 0.05, color: "#64748b",
    desc: "Lightweight soft aramid weave. Stops pistol rounds and stray shrapnel."
  },
  militsiya_tac: {
    id: "militsiya_tac", name: "Militsiya Tactical Vest", short: "TAC-II",
    price: 1100, maxAp: 130, ballisticMit: 0.20, blastMit: 0.12, color: "#38bdf8",
    desc: "Standard-issue patrol vest with steel trauma insert for town firefights."
  },
  ratnik_6b45: {
    id: "ratnik_6b45", name: "6B45 Ratnik Plate Carrier", short: "RATNIK-III",
    price: 2600, maxAp: 190, ballisticMit: 0.30, blastMit: 0.25, color: "#2de08b",
    desc: "Granit-5A composite rifle plates + shoulder pads. Built for coastal raids."
  },
  ceramic_iv: {
    id: "ceramic_iv", name: "Level-IV Ceramic Assault Rig", short: "CERAMIC-IV",
    price: 5200, maxAp: 260, ballisticMit: 0.40, blastMit: 0.35, color: "#ffd166",
    desc: "Multi-hit boron-carbide rifle armor. Shrugs off 7.62mm bursts & grenades."
  },
  eod_juggernaut: {
    id: "eod_juggernaut", name: "Heavy EOD Juggernaut Suit", short: "EOD-V",
    price: 11000, maxAp: 360, ballisticMit: 0.50, blastMit: 0.58, color: "#ff9f1c",
    desc: "Full blast-collar & ballistic visor suit engineered for AI Island artillery."
  },
  silver_exo: {
    id: "silver_exo", name: "Silver Directive Exo-Plate", short: "EXO-VI",
    price: 21000, maxAp: 480, ballisticMit: 0.60, blastMit: 0.68, color: "#e879f9",
    desc: "Prototype titanium-ceramic exoskeleton plates for deep fortress assaults."
  }
};
KK.BODY_ARMOR_ORDER = ["kevlar_light", "militsiya_tac", "ratnik_6b45", "ceramic_iv", "eod_juggernaut", "silver_exo"];

// ============================================================================
// v19.0 AIRCRAFT FLEET (3 CIVILIAN + 3 MILITARY, SPAWNED AT AIRSTRIPS ONLY!)
// ============================================================================
KK.SMOKE_COLORS = [
  { id: "white",   name: "Pure White",    hex: "#f1f5f9", rgb: [0.95, 0.97, 1.00] },
  { id: "red",     name: "Crimson Red",   hex: "#ff3b5c", rgb: [1.00, 0.22, 0.36] },
  { id: "gold",    name: "Zolotoy Gold",  hex: "#ffd166", rgb: [1.00, 0.82, 0.40] },
  { id: "cyan",    name: "Arctic Cyan",   hex: "#00f0ff", rgb: [0.00, 0.94, 1.00] },
  { id: "emerald", name: "Tropika Green", hex: "#2de08b", rgb: [0.18, 0.88, 0.55] },
  { id: "orange",  name: "Frontier Blaze",hex: "#ff7b1c", rgb: [1.00, 0.48, 0.11] },
  { id: "violet",  name: "Aurora Violet", hex: "#c084fc", rgb: [0.75, 0.52, 0.99] },
  { id: "blue",    name: "Royal Cobalt",  hex: "#3b82f6", rgb: [0.23, 0.51, 0.96] }
];

KK.PLANES = {
  an2: {
    id: "an2", name: 'Antonov An-2 "Kukuruznik"', role: "Civilian STOL Bush Biplane",
    military: false, engineType: "prop", price: 18000,
    maxKmh: 245, cruiseKmh: 195, stallKmh: 58, takeoffKmh: 76, accel: 16,
    turnRate: 1.05, pitchRate: 1.35, rollRate: 1.95,
    amphibious: false, retractableGear: false, vtol: false, isTaildragger: true, groundPitchRad: -0.184,
    wingspan: 18.2, length: 12.7, gearHeight: 2.35, passengerSeats: 12,
    fuelCapacity: 1200, fuelBurnPerSec: 0.75, maxHp: 80,
    bodyColor: "#d9e2ec", accentColor: "#2e7d32",
    ammoCannon: 0, ammoOrdnance: 0, ammoAAM: 0, ammoAGM: 0, flaresMax: 0,
    armor: { front: 6, sideFront: 4, sideRear: 4, rear: 4, roof: 4, belly: 8, turret: 6, label: "Aluminum Fabric Skin (4–8mm)" },
    desc: "Legendary Soviet bush biplane. Ultra-forgiving STOL takeoff on short gravel strips like Coral Cay!"
  },
  pelikan: {
    id: "pelikan", name: 'DHC-2 "Pelikan" Floatplane', role: "Civilian Amphibious Seaplane",
    military: false, engineType: "prop", price: 46000,
    maxKmh: 315, cruiseKmh: 255, stallKmh: 74, takeoffKmh: 94, accel: 20,
    turnRate: 1.12, pitchRate: 1.42, rollRate: 2.10,
    amphibious: true, retractableGear: true, vtol: false,
    wingspan: 14.6, length: 10.4, gearHeight: 2.25, passengerSeats: 6,
    fuelCapacity: 950, fuelBurnPerSec: 0.82, maxHp: 85,
    bodyColor: "#f8fafc", accentColor: "#00b4d8",
    ammoCannon: 0, ammoOrdnance: 0, ammoAAM: 0, ammoAGM: 0, flaresMax: 0,
    armor: { front: 8, sideFront: 5, sideRear: 5, rear: 5, roof: 5, belly: 12, turret: 6, label: "Reinforced Marine Alloy & Floats (5–12mm)" },
    desc: "Tropikan archipelago floatplane — lands smoothly on BOTH runways AND open ocean, rivers, or Crater Lake!"
  },
  sokol700: {
    id: "sokol700", name: 'Zolotoy "Sokol-700" BizJet', role: "Civilian Supersonic-Class Executive Jet",
    military: false, engineType: "jet", price: 135000,
    maxKmh: 790, cruiseKmh: 640, stallKmh: 138, takeoffKmh: 175, accel: 38,
    turnRate: 0.96, pitchRate: 1.38, rollRate: 2.25,
    amphibious: false, retractableGear: true, vtol: false,
    wingspan: 19.6, length: 21.4, gearHeight: 2.20, passengerSeats: 8,
    fuelCapacity: 5600, fuelBurnPerSec: 3.1, maxHp: 110,
    bodyColor: "#f1f5f9", accentColor: "#d4a017",
    ammoCannon: 0, ammoOrdnance: 0, ammoAAM: 0, ammoAGM: 0, flaresMax: 0,
    armor: { front: 12, sideFront: 8, sideRear: 8, rear: 8, roof: 8, belly: 10, turret: 10, label: "Pressurized Carbon-Titanium Fuselage (8–12mm)" },
    desc: "Flagship Zolotoy Savanna twin-turbofan executive jet. Crosses the entire 100 km sea gap in minutes!"
  },
  su25: {
    id: "su25", name: 'Su-25SM "Grach" (Frogfoot)', role: "IRL Military Close-Air-Support Attack Jet",
    military: true, engineType: "jet", price: 295000,
    maxKmh: 950, cruiseKmh: 760, stallKmh: 150, takeoffKmh: 190, accel: 46,
    turnRate: 1.08, pitchRate: 1.55, rollRate: 2.65,
    amphibious: false, retractableGear: true, vtol: false,
    wingspan: 14.4, length: 15.5, gearHeight: 2.15,
    fuelCapacity: 3800, fuelBurnPerSec: 3.4, maxHp: 175,
    bodyColor: "#4a5844", accentColor: "#2c3528",
    cannonName: "30mm GSh-30-2", cannonCal: 30, cannonRpm: 720, ammoCannon: 250,
    ordnanceName: "Kh-29T AGM / R-60M AAM", ordnanceType: "missile", ammoOrdnance: 12,
    aamName: "R-60M AAM", ammoAAM: 4, agmName: "Kh-29T AGM", ammoAGM: 8, flaresMax: 60,
    radarName: "KOPYO-25", radarRange: 2600, radarBlindspots: [[95, 265]],
    armor: { front: 28, sideFront: 24, sideRear: 14, rear: 12, roof: 16, belly: 34, turret: 26, label: "Welded Titanium Cockpit Bathtub (24–34mm RHA)" },
    desc: "Armored Soviet ground-attack beast with titanium cockpit tub, 30mm GSh-30-2 autocannon, 8× Kh-29T AGMs, 4× R-60M AAMs & 5-flare salvos [B]!"
  },
  f15e: {
    id: "f15e", name: 'F-15E "Strike Eagle"', role: "IRL Military Twin-Engine Strike Fighter",
    military: true, engineType: "afterburner", price: 410000,
    maxKmh: 1460, cruiseKmh: 1080, stallKmh: 162, takeoffKmh: 205, accel: 68,
    turnRate: 1.28, pitchRate: 1.75, rollRate: 3.25,
    amphibious: false, retractableGear: true, vtol: false,
    wingspan: 13.1, length: 19.4, gearHeight: 2.25, passengerSeats: 1,
    fuelCapacity: 7800, fuelBurnPerSec: 5.2, maxHp: 145,
    bodyColor: "#47515c", accentColor: "#262d36",
    cannonName: "20mm M61A1 Vulcan", cannonCal: 20, cannonRpm: 1100, ammoCannon: 510,
    ordnanceName: "AIM-120 AAM / AGM-65 AGM", ordnanceType: "missile", ammoOrdnance: 14,
    aamName: "AIM-120 AMRAAM", ammoAAM: 8, agmName: "AGM-65E Maverick", ammoAGM: 6, flaresMax: 80,
    radarName: "AN/APG-70", radarRange: 5400, radarBlindspots: [[115, 245]],
    armor: { front: 22, sideFront: 18, sideRear: 14, rear: 16, roof: 14, belly: 20, turret: 20, label: "Titanium-Alloy Twin-Spar Airframe (14–22mm)" },
    desc: "Iconic Mach 1.3+ twin-tail strike fighter! Twin afterburners, 20mm Vulcan rotary cannon, 8× AIM-120 AAMs & 6× AGM-65 Mavericks!"
  },
  su34: {
    id: "su34", name: 'Su-34 "Fullback" (Hellduck)', role: "IRL Military Twin-Seat Fighter-Bomber",
    military: true, engineType: "afterburner", price: 485000,
    maxKmh: 1420, cruiseKmh: 1040, stallKmh: 158, takeoffKmh: 200, accel: 64,
    turnRate: 1.24, pitchRate: 1.68, rollRate: 2.95,
    amphibious: false, retractableGear: true, vtol: false,
    wingspan: 14.7, length: 23.3, gearHeight: 2.38, passengerSeats: 1,
    fuelCapacity: 11200, fuelBurnPerSec: 5.4, maxHp: 195,
    bodyColor: "#5b89a6", accentColor: "#2b4252",
    cannonName: "30mm GSh-30-1", cannonCal: 30, cannonRpm: 850, ammoCannon: 320,
    ordnanceName: "R-77 AAM / Kh-59 AGM", ordnanceType: "missile", ammoOrdnance: 16,
    aamName: "R-77 Adder AAM", ammoAAM: 6, agmName: "Kh-59 Ovod AGM", ammoAGM: 10, flaresMax: 100,
    radarName: "SH-141+TAIL", radarRange: 6200, radarBlindspots: [[85, 145], [215, 275]],
    armor: { front: 34, sideFront: 28, sideRear: 18, rear: 16, roof: 20, belly: 36, turret: 30, label: "Armored Side-by-Side Titanium Cockpit (28–36mm)" },
    desc: "Legendary Sukhoi duckbill-nose side-by-side strike bomber! Huge 11,200L fuel range, forward canards, giant tail radar sting, 6× R-77 AAMs & 10× Kh-59 AGMs!"
  },
  falke140: {
    id: "falke140", name: 'EINHEIT-Sky "Falke-140" VTOL', role: "Savanna Military VTOL Strike Fighter",
    military: true, engineType: "afterburner", price: 560000,
    maxKmh: 1320, cruiseKmh: 980, stallKmh: 120, takeoffKmh: 155, accel: 62,
    turnRate: 1.35, pitchRate: 1.82, rollRate: 3.15,
    amphibious: false, retractableGear: true, vtol: true,
    wingspan: 13.8, length: 17.8, gearHeight: 2.20,
    fuelCapacity: 6800, fuelBurnPerSec: 4.8, maxHp: 165,
    bodyColor: "#1f2937", accentColor: "#00e5ff",
    cannonName: "25mm GAU-22 Rotary", cannonCal: 25, cannonRpm: 900, ammoCannon: 360,
    ordnanceName: "EINHEIT AAM / AGM Seekers", ordnanceType: "missile", ammoOrdnance: 16,
    aamName: "EINHEIT-AA Seeker", ammoAAM: 8, agmName: "EINHEIT-AG Anti-Armor", ammoAGM: 8, flaresMax: 100,
    radarName: "EINHEIT-AESA", radarRange: 6800, radarBlindspots: [[140, 220]],
    armor: { front: 32, sideFront: 26, sideRear: 20, rear: 18, roof: 22, belly: 30, turret: 28, label: "Composite Stealth Titanium-Ceramic (18–32mm)" },
    desc: "Southern Defense Pact flagship! Press [V] for VTOL Hover Mode, lock targets with [Shift], & launch 8× AAM + 8× AGM smart missiles!"
  },
  f205e: {
    id: "f205e", name: 'Mehrzweckbomber F-205 E "Edelklinge"', role: "Dev-Exclusive Deep Penetration Strike & Air Superiority Fighter",
    military: true, devOnly: true, engineType: "afterburner", price: 0,
    maxKmh: 2880, cruiseKmh: 1680, stallKmh: 112, takeoffKmh: 145, accel: 112,
    turnRate: 1.56, pitchRate: 2.18, rollRate: 3.85,
    amphibious: false, retractableGear: true, vtol: true,
    wingspan: 16.4, length: 22.8, gearHeight: 2.25, passengerSeats: 1,
    fuelCapacity: 18500, fuelBurnPerSec: 3.8, maxHp: 420,
    bodyColor: "#1a1e24", accentColor: "#e85d1a",
    cannonName: "35mm Twin Rail-Autocannon", cannonCal: 35, cannonRpm: 1200, ammoCannon: 960,
    ordnanceName: "Edel-AA / Edel-AG Hypersonic Seekers", ordnanceType: "missile", ammoOrdnance: 48,
    aamName: "Edel-AA Hyper-AAM", ammoAAM: 24, agmName: "Edel-AG Penetrator AGM", ammoAGM: 24, flaresMax: 160,
    radarName: "EDEL-AESA MK.V", radarRange: 9200, radarBlindspots: [[166, 194]],
    armor: { front: 95, sideFront: 80, sideRear: 65, rear: 55, roof: 75, belly: 110, turret: 85, label: "Dev Stealth Titanium-Carbon Composite (55–110mm)" },
    desc: "The Silver Directive's apex Mach 2.4+ stealth strike & air-superiority sovereign (Dev-Only: Silver)! Burnt-orange stealth canopy, twin 35mm rail-autocannons, 24× Hyper-AAMs, 24× Penetrator AGMs, VTOL, 9.2km near-360° AESA radar & 160 flares!"
  },
  il76: {
    id: "il76", name: 'Ilyushin Il-76MD "Candid"', role: "Heavy Soviet 4-Engine Strategic Vehicle & Cargo Airlifter",
    military: false, cargoTransport: true, rampType: "rear", enginesCount: 4, engineType: "jet", price: 195000,
    maxKmh: 850, cruiseKmh: 760, stallKmh: 145, takeoffKmh: 185, accel: 30,
    turnRate: 0.72, pitchRate: 0.92, rollRate: 1.25,
    amphibious: false, retractableGear: true, vtol: false,
    wingspan: 36.0, length: 34.0, gearHeight: 3.15, passengerSeats: 18,
    cargoDeckY: -0.58, cargoBayZ: -1.6,
    fuelCapacity: 24000, fuelBurnPerSec: 3.6, maxHp: 340,
    bodyColor: "#dde3ea", accentColor: "#1d4ed8",
    ammoCannon: 0, ammoOrdnance: 0, ammoAAM: 0, ammoAGM: 0, flaresMax: 60,
    armor: { front: 18, sideFront: 14, sideRear: 12, rear: 12, roof: 10, belly: 20, turret: 12, label: "Heavy Pressurized Aluminum-Alloy Transport Airframe (12–20mm)" },
    desc: "Iconic Soviet 4-jet strategic airlifter! Glazed navigator's nose, T-tail, rear clamshell ramp [U] & cargo hold capable of airlifting cars, delivery trucks & tanks [V] across the Oblast!"
  },
  an225: {
    id: "an225", name: 'Antonov An-225 "Mriya" (UR-82060)', role: "Super-Heavy 6-Engine Strategic Airlifter — World's Largest Aircraft (1:1 IRL Scale)",
    military: false, cargoTransport: true, rampType: "nose", enginesCount: 6, engineType: "jet", price: 440000,
    maxKmh: 850, cruiseKmh: 780, stallKmh: 155, takeoffKmh: 195, accel: 28,
    turnRate: 0.56, pitchRate: 0.76, rollRate: 0.98,
    amphibious: false, retractableGear: true, vtol: false,
    wingspan: 88.4, length: 84.0, gearHeight: 4.95, passengerSeats: 24,
    cargoDeckY: -1.15, cargoBayZ: 4.5,
    fuelCapacity: 48000, fuelBurnPerSec: 4.8, maxHp: 640,
    bodyColor: "#f8fafc", accentColor: "#0057b7",
    ammoCannon: 0, ammoOrdnance: 0, ammoAAM: 0, ammoAGM: 0, flaresMax: 80,
    armor: { front: 24, sideFront: 18, sideRear: 16, rear: 16, roof: 14, belly: 26, turret: 16, label: "Colossal Reinforced Antonov Widebody Airframe (16–26mm)" },
    desc: "TRUE 1:1 IRL SCALE (88.4m wingspan, 84m length, 43.35m × 6.4m × 4.4m hollow hold)! Hinged nose visor & ramp [U], twin H-tail, 6 individual D-18T turbofans & 4-section modular wings!"
  },
  mi8: {
    id: "mi8", name: 'Mil Mi-8MT "Hip" Utility Helicopter', role: "Soviet Twin-Turbine Heavy Transport Helicopter",
    military: false, isHelicopter: true, engineType: "prop", price: 115000,
    maxKmh: 260, cruiseKmh: 225, stallKmh: 0, takeoffKmh: 0, accel: 24,
    turnRate: 1.45, pitchRate: 1.35, rollRate: 1.65,
    amphibious: false, retractableGear: false, vtol: true,
    wingspan: 21.3, length: 18.4, gearHeight: 2.05, passengerSeats: 16,
    fuelCapacity: 3700, fuelBurnPerSec: 1.4, maxHp: 195,
    bodyColor: "#d8e0e8", accentColor: "#d9534f",
    ammoCannon: 0, ammoOrdnance: 0, ammoAAM: 0, ammoAGM: 0, flaresMax: 40,
    armor: { front: 10, sideFront: 8, sideRear: 8, rear: 8, roof: 8, belly: 12, turret: 8, label: "Riveted Soviet Transport Airframe (8–12mm)" },
    desc: "Legendary Soviet workhorse twin-turbine helicopter! 5-blade main rotor, glazed cockpit, 16 passenger seats & effortless vertical takeoff/hover anywhere ([W/S] Collective, [Space] Auto-Hover)!"
  },
  mi24: {
    id: "mi24", name: 'Mil Mi-24P "Hind-F" Gunship', role: "Soviet Armored Flying-Tank Attack Helicopter",
    military: true, isHelicopter: true, engineType: "prop", price: 325000,
    maxKmh: 335, cruiseKmh: 280, stallKmh: 0, takeoffKmh: 0, accel: 34,
    turnRate: 1.55, pitchRate: 1.50, rollRate: 1.95,
    amphibious: false, retractableGear: true, vtol: true,
    wingspan: 17.3, length: 17.5, gearHeight: 2.05, passengerSeats: 8,
    fuelCapacity: 4200, fuelBurnPerSec: 2.1, maxHp: 310,
    bodyColor: "#46543f", accentColor: "#2d3828",
    cannonName: "30mm GSh-30-2K Twin", cannonCal: 30, cannonRpm: 750, ammoCannon: 350,
    ordnanceName: "9M114 Shturm AGM / R-60M AAM", ordnanceType: "missile", ammoOrdnance: 12,
    aamName: "R-60M AAM", ammoAAM: 4, agmName: "9M114 Shturm ATGM", ammoAGM: 8, flaresMax: 80,
    radarName: "RADUGA-SH FLIR", radarRange: 3800, radarBlindspots: [[110, 250]],
    armor: { front: 32, sideFront: 26, sideRear: 18, rear: 16, roof: 18, belly: 34, turret: 28, label: "Titanium Flying-Tank Armored Tub (18–34mm RHA)" },
    desc: "The feared Soviet 'Crocodile' Flying Tank! Faceted tandem armored cockpit, starboard twin 30mm GSh-30-2K autocannon, 8× Shturm ATGMs, 4× R-60M AAMs, 8 troop seats & 335 km/h gunship speed!"
  },
  uh60_zolotoy: {
    id: "uh60_zolotoy", name: 'UH-60Z "Blackhawk Sovereign" (Zolotoy Task Force)', role: "Western Stealth Metropolitan Tactical Police Gunship",
    military: true, isHelicopter: true, isPoliceHeli: true, engineType: "prop", price: 365000,
    maxKmh: 315, cruiseKmh: 270, stallKmh: 0, takeoffKmh: 0, accel: 36,
    turnRate: 1.72, pitchRate: 1.62, rollRate: 2.15,
    amphibious: false, retractableGear: false, vtol: true,
    wingspan: 16.4, length: 15.6, gearHeight: 1.95, passengerSeats: 10,
    fuelCapacity: 4600, fuelBurnPerSec: 1.9, maxHp: 280,
    bodyColor: "#141c24", accentColor: "#10b981",
    cannonName: "20mm M197 / Twin M134", cannonCal: 20, cannonRpm: 1100, ammoCannon: 600,
    ordnanceName: "AGM-114 Hellfire / AIM-92 Stinger", ordnanceType: "missile", ammoOrdnance: 12,
    aamName: "AIM-92 Stinger AAM", ammoAAM: 4, agmName: "AGM-114 Hellfire AGM", ammoAGM: 8, flaresMax: 90,
    radarName: "ZTF-FLIR/AESA", radarRange: 4600, radarBlindspots: [[130, 230]],
    armor: { front: 26, sideFront: 22, sideRear: 18, rear: 16, roof: 16, belly: 28, turret: 22, label: "Kevlar-Titanium Western Tactical Airframe (18–28mm)" },
    desc: "Flagship Western helicopter of the Zolotoy Metropolitan Task Force! Emerald-obsidian stealth livery, flashing police strobes, canted 20° tail rotor, twin rotary cannons, 8× Hellfires & 10 SWAT seats!"
  },
  ka52_dev: {
    id: "ka52_dev", name: 'Kamov Ka-52M "Alligator" (Silver Directive Dev)', role: "Dev-Exclusive Coaxial Stealth Reconnaissance & Heavy Attack Gunship",
    military: true, devOnly: true, isHelicopter: true, isCoaxial: true, engineType: "prop", price: 0,
    maxKmh: 385, cruiseKmh: 315, stallKmh: 0, takeoffKmh: 0, accel: 46,
    turnRate: 2.15, pitchRate: 1.95, rollRate: 2.45,
    amphibious: false, retractableGear: true, vtol: true,
    wingspan: 14.5, length: 16.0, gearHeight: 1.95, passengerSeats: 2,
    fuelCapacity: 6400, fuelBurnPerSec: 1.8, maxHp: 460,
    bodyColor: "#141820", accentColor: "#dc2626",
    cannonName: "30mm Shipunov 2A42 Autocannon", cannonCal: 30, cannonRpm: 900, ammoCannon: 900,
    ordnanceName: "9K121 Vikhr-M Hyper-ATGM / R-73 AAM", ordnanceType: "missile", ammoOrdnance: 36,
    aamName: "R-73 Archer AAM", ammoAAM: 12, agmName: "9K121 Vikhr-M ATGM", ammoAGM: 24, flaresMax: 160,
    radarName: "ARBALET-52 AESA", radarRange: 6800, radarBlindspots: [[155, 205]],
    armor: { front: 58, sideFront: 46, sideRear: 36, rear: 32, roof: 38, belly: 64, turret: 48, label: "Dev-Grade Ceramic-Titanium Coaxial Armor (32–64mm)" },
    desc: "Dev-Exclusive Kamov Ka-52M Alligator! True contra-rotating coaxial twin 3-blade rotors (zero tail rotor!), side-by-side armored glass cockpit, starboard 30mm 2A42 autocannon, 24× Vikhr-M ATGMs & 12× R-73 AAMs!"
  }
};
KK.PLANE_ORDER = ["an2", "pelikan", "sokol700", "il76", "an225", "mi8", "mi24", "uh60_zolotoy", "ka52_dev", "su25", "f15e", "su34", "falke140", "f205e"];

// ============================================================================
// v25.5 RANKS (50 TIERS ACROSS 5 ERAS WITH REAL PERKS & CASH BONUSES) & ACHIEVEMENTS
// ============================================================================
KK.RANKS = (function build50Ranks() {
  const tierDefs = [
    // Levels 1..10: Oblast Frontier
    { max: 2,  title: "Oblast Rookie",         badge: "🥉", color: "#94a3b8" },
    { max: 4,  title: "Mud Runner",            badge: "🛞", color: "#a3e635" },
    { max: 6,  title: "Bridge Crosser",        badge: "🌉", color: "#4ade80" },
    { max: 8,  title: "Frontier Courier",      badge: "📦", color: "#34d399" },
    { max: 10, title: "Kamenka Hauler",        badge: "🚛", color: "#2dd4bf" },
    // Levels 11..20: Taiga & Highway
    { max: 12, title: "Convoy Specialist",     badge: "🚚", color: "#22d3ee" },
    { max: 14, title: "Taiga Pathfinder",      badge: "🌲", color: "#38bdf8" },
    { max: 16, title: "Desert Raider",         badge: "🏜", color: "#60a5fa" },
    { max: 18, title: "Alpine Mountaineer",    badge: "🏔", color: "#818cf8" },
    { max: 20, title: "Zolotoy Highway Ace",   badge: "🏎", color: "#a78bfa" },
    // Levels 21..30: Sea & Sky
    { max: 22, title: "Barge Quartermaster",   badge: "⚓", color: "#38bdf8" },
    { max: 24, title: "Archipelago Captain",   badge: "🚢", color: "#0ea5e9" },
    { max: 26, title: "Bush Pilot",            badge: "🛩", color: "#fbbf24" },
    { max: 28, title: "Tropika Navigator",     badge: "🌴", color: "#f59e0b" },
    { max: 30, title: "Sky & Sea Commander",   badge: "✈", color: "#fb923c" },
    // Levels 31..40: Heavy Combat & Cryptids
    { max: 32, title: "Storm Chaser",          badge: "🌀", color: "#fb923c" },
    { max: 34, title: "Cryptid Stalker",       badge: "🎯", color: "#f97316" },
    { max: 36, title: "Iron Ring Veteran",     badge: "🛡", color: "#ef4444" },
    { max: 38, title: "Armor Commander",       badge: "⚔", color: "#e879f9" },
    { max: 40, title: "Site-140 Survivor",     badge: "☢", color: "#c084fc" },
    // Levels 41..50: Silver Directive Elite
    { max: 42, title: "Wing Commander",        badge: "🦅", color: "#f43f5e" },
    { max: 44, title: "Directive Vanguard",    badge: "⭐", color: "#fb7185" },
    { max: 46, title: "Silver Directive Ace",  badge: "🌟", color: "#f59e0b" },
    { max: 48, title: "Archipelago Marshal",   badge: "🎖", color: "#facc15" },
    { max: 50, title: "Supreme Oblast Legend", badge: "👑", color: "#ffd166" }
  ];
  const milestoneCash = { 5: 6000, 10: 15000, 15: 25000, 20: 35000, 25: 50000, 30: 65000, 35: 80000, 40: 95000, 45: 115000, 50: 150000 };
  const out = [];
  for (let lvl = 1; lvl <= 50; lvl++) {
    const t = tierDefs.find((d) => lvl <= d.max) || tierDefs[tierDefs.length - 1];
    const xp = (lvl === 1) ? 0 : (lvl === 2 ? 200 : (lvl === 50 ? 250000 : Math.round((Math.pow(lvl - 1, 2.05) * 86) / 50) * 50));
    const contractBonus = (lvl === 1) ? 0 : +(Math.min(0.75, ((lvl - 1) / 49) * 0.75)).toFixed(2);
    const discount = (lvl <= 2) ? 0 : +(Math.min(0.40, ((lvl - 2) / 48) * 0.40)).toFixed(2);
    const cashBonus = (lvl === 1) ? 0 : (milestoneCash[lvl] || (1200 + lvl * 450));
    const perk = (lvl === 1)
      ? "Starter Mosin-Nagant • Rookie Insurance (-50% Repairs/Fuel thru Lv 5)"
      : `+${Math.round(contractBonus * 100)}% Contracts${discount > 0 ? ` • -${Math.round(discount * 100)}% Costs` : ""} • +$${cashBonus.toLocaleString()} Rank Bonus`;
    out.push({ level: lvl, xp, title: t.title, badge: t.badge, color: t.color, contractBonus, discount, cashBonus, perk });
  }
  return out;
})();

KK.ACHIEVEMENTS = [
  // Aviation (v19.0)
  { id: "first_flight",     cat: "Aviation",    name: "Cleared for Takeoff",   icon: "🛫", xp: 180, cash: 5000,  desc: "Lift off from any airstrip in an aircraft." },
  { id: "butter_landing",   cat: "Aviation",    name: "Butter Landing",        icon: "🛬", xp: 240, cash: 7500,  desc: "Touch down smoothly after reaching 60m+ altitude." },
  { id: "water_skimmer",    cat: "Aviation",    name: "Water Skimmer",         icon: "🌊", xp: 260, cash: 8000,  desc: "Land the Pelikan Floatplane on open water." },
  { id: "supersonic",       cat: "Aviation",    name: "Sound Barrier Shattered",icon: "⚡", xp: 400, cash: 18000, desc: "Break Mach 1 (1,225+ km/h) in a military jet." },
  { id: "sky_artist",       cat: "Aviation",    name: "Sky Painter",           icon: "🌈", xp: 140, cash: 3500,  desc: "Activate colored aerobatic smoke [,] in flight." },
  { id: "flare_show",       cat: "Aviation",    name: "Angel Wings",           icon: "🎇", xp: 160, cash: 4000,  desc: "Deploy countermeasure flares [B] in a military warplane." },
  { id: "vtol_ace",         cat: "Aviation",    name: "Hover Ace",             icon: "🛸", xp: 300, cash: 12000, desc: "Engage VTOL Hover Mode [V] in the Falke-140." },
  { id: "burj_flyby",       cat: "Aviation",    name: "Tower Buzz",            icon: "🏙", xp: 320, cash: 15000, desc: "Fly past the 828m Burj Mahiba spire in Zolotoy City." },
  { id: "air_strike",       cat: "Aviation",    name: "Danger Close",          icon: "🎯", xp: 350, cash: 16000, desc: "Fire autocannon or missiles from a military warplane." },
  // Exploration & Driving
  { id: "first_delivery",   cat: "Driving",     name: "First Haul",            icon: "📦", xp: 150, cash: 3000,  desc: "Complete your first cargo delivery contract." },
  { id: "veteran_hauler",   cat: "Driving",     name: "Oblast Logistics",      icon: "🚛", xp: 420, cash: 15000, desc: "Complete 5 delivery contracts." },
  { id: "speed_demon",      cat: "Driving",     name: "200 km/h Autobahn",     icon: "🏎", xp: 220, cash: 6000,  desc: "Hit 200+ km/h on land." },
  { id: "island_hopper",    cat: "Exploration", name: "Island Hopper",         icon: "🏝", xp: 300, cash: 10000, desc: "Visit at least 3 distinct islands of the archipelago." },
  { id: "archipelago_tour", cat: "Exploration", name: "Master Explorer",       icon: "🧭", xp: 600, cash: 30000, desc: "Visit 6 or more islands across the 200 km map." },
  { id: "zolotoy_airport",  cat: "Exploration", name: "Zolotoy International", icon: "✈", xp: 200, cash: 6000,  desc: "Arrive at the massive Zolotoy International Airport." },
  { id: "stash_hunter",     cat: "Exploration", name: "Treasure Raider",       icon: "💰", xp: 240, cash: 5000,  desc: "Claim any secret treasure stash landmark." },
  // Combat & Character
  { id: "mosin_shot",       cat: "Combat",      name: "Frontier Marksman",     icon: "🔫", xp: 140, cash: 3000,  desc: "Equip a firearm from [E] Inventory and fire a shot." },
  { id: "armory_collector", cat: "Combat",      name: "Oblast Armory",         icon: "🧰", xp: 320, cash: 12000, desc: "Own 3 or more firearms from the Town Gun Shop." },
  { id: "armor_inspector",  cat: "Combat",      name: "Ballistics Analyst",    icon: "🛡", xp: 120, cash: 2500,  desc: "Inspect vehicle or aircraft armor with [;]." },
  { id: "social_emote",     cat: "Social",      name: "Friendly Courier",      icon: "👋", xp: 100, cash: 2000,  desc: "Perform an on-foot emote via the Radial Circle." },
  // Naval & Wealth
  { id: "sea_captain",      cat: "Naval",       name: "Sea Captain",           icon: "⚓", xp: 200, cash: 6000,  desc: "Take the helm of any boat or hovercraft." },
  { id: "collector_fleet",  cat: "Wealth",      name: "Garage Mogul",          icon: "🔑", xp: 360, cash: 15000, desc: "Own 4 or more vehicles in your fleet." },
  { id: "air_baron",        cat: "Wealth",      name: "Aviation Baron",        icon: "🛩", xp: 500, cash: 25000, desc: "Own 3 or more aircraft in your Hangar." },
  { id: "millionaire",      cat: "Wealth",      name: "Savanna Tycoon",        icon: "💎", xp: 750, cash: 50000, desc: "Hold $1,000,000 or more in cash." },
  // v20.0 Oblast Pursuit Mayhem, Militsiya Pursuits, Heists & Survival (18 New Achievements!)
  { id: "wanted_1",         cat: "Outlaw",      name: "Oblast Troublemaker",   icon: "🚨", xp: 120, cash: 2000,  desc: "Attract your first Soviet Militsiya Wanted Star (â˜…)." },
  { id: "wanted_3",         cat: "Outlaw",      name: "OMON Most Wanted",      icon: "🚓", xp: 260, cash: 6500,  desc: "Escalate to a 3-Star (â˜…â˜…â˜…) OMON BTR-80 pursuit." },
  { id: "wanted_5",         cat: "Outlaw",      name: "Public Enemy #1",       icon: "â˜ ️", xp: 550, cash: 22000, desc: "Reach maximum 5-Star (â˜…â˜…â˜…â˜…â˜…) heat and summon the Spetsnaz T-72B!" },
  { id: "escape_militia",   cat: "Outlaw",      name: "Ghost of the Oblast",   icon: "💨", xp: 240, cash: 7500,  desc: "Successfully outrun and evade an active Soviet Militsiya pursuit." },
  { id: "pay_n_spray",      cat: "Outlaw",      name: "Fresh Coat, New Identity",icon: "🎨", xp: 180, cash: 4000, desc: "Clear an active Wanted Level by respraying your car at a Town Garage." },
  { id: "first_holdup",     cat: "Outlaw",      name: "Armory Bandit",         icon: "💰", xp: 300, cash: 9000,  desc: "Complete a Village Armory Vault Holdup [H] and bag the cash." },
  { id: "heist_master",     cat: "Outlaw",      name: "Mastermind of Kamenka", icon: "🏦", xp: 620, cash: 28000, desc: "Complete 3 Village Armory Vault Holdups." },
  { id: "cop_breaker",      cat: "Combat",      name: "Cruiser Crusher",       icon: "💥", xp: 200, cash: 5000,  desc: "Disable a pursuing Soviet Militsiya Suzuki Jimny." },
  { id: "btr_killer",       cat: "Combat",      name: "BTR Buster",            icon: "🔥", xp: 360, cash: 14000, desc: "Destroy an armored OMON BTR-80 patrol vehicle." },
  { id: "tank_duelist",     cat: "Combat",      name: "Spetsnaz Slayer",       icon: "🛡ï¸", xp: 680, cash: 32000, desc: "Disable a 5-Star Spetsnaz T-72B Tank Interceptor!" },
  { id: "bounty_hunter",    cat: "Combat",      name: "Oblast Bounty Hunter",  icon: "🎯", xp: 340, cash: 12000, desc: "Claim a live Multiplayer Bounty on another driver." },
  { id: "pvp_marksman",     cat: "Combat",      name: "Duelist of the Steppe", icon: "⚔️", xp: 280, cash: 8500,  desc: "Eliminate another player in multiplayer combat." },
  { id: "insane_stunt",     cat: "Driving",     name: "Gravity Optional",      icon: "🚀", xp: 260, cash: 8000,  desc: "Land a massive 40m+ Insane Stunt Jump in any vehicle." },
  { id: "skydiver_ace",     cat: "Aviation",    name: "Airborne Desantnik",    icon: "🪂", xp: 220, cash: 6500,  desc: "Eject mid-flight and touch down safely under your parachute canopy." },
  { id: "shell_shocked",    cat: "Survival",    name: "Ears Still Ringing",    icon: "🔔", xp: 150, cash: 3000,  desc: "Survive a close-range blast or bullet crack with tinnitus shell shock." },
  { id: "wasted_first",     cat: "Survival",    name: "Clinic Regular",        icon: "🏥", xp: 100, cash: 1500,  desc: "Experience your first WASTED ragdoll recovery at an Oblast Garage." },
  { id: "busted_first",     cat: "Survival",    name: "Hands Behind Your Back",icon: "⛓️", xp: 100, cash: 1500,  desc: "Get cornered and BUSTED by the Soviet Militsiya." },
  { id: "self_sabotage",    cat: "Survival",    name: "Check Your Safety!",    icon: "🛞", xp: 140, cash: 2500,  desc: "Accidentally shoot out a tire on your own parked vehicle." },
  // Bastion-140 Rogue AI Fortress Raid
  { id: "fortress_sight",   cat: "Fortress",    name: "Into the Hornet's Nest",icon: "☠️", xp: 220, cash: 6000,  desc: "Enter the contested airspace or waters of Bastion-140 AI Fortress." },
  { id: "fortress_sam",     cat: "Fortress",    name: "Wild Weasel",           icon: "🚀", xp: 380, cash: 14000, desc: "Destroy a Bastion-140 SAM Missile Battery." },
  { id: "fortress_aa",      cat: "Fortress",    name: "Flak Suppressor",       icon: "🔫", xp: 300, cash: 10000, desc: "Destroy a Bastion-140 AA Autocannon Tower." },
  { id: "fortress_coast",   cat: "Fortress",    name: "Shore Bombardment",     icon: "💣", xp: 360, cash: 12500, desc: "Destroy a Bastion-140 Heavy Coastal Artillery Gun." },
  { id: "fortress_drone",   cat: "Fortress",    name: "Drone Swatter",         icon: "🛸", xp: 340, cash: 12000, desc: "Shoot down a patrolling Bastion-140 AI UCAV Combat Drone." },
  { id: "fortress_clear",   cat: "Fortress",    name: "Citadel Breaker",       icon: "🏰", xp: 900, cash: 65000, desc: "Neutralize all 15 defense installations on Bastion-140!" },
  { id: "fortress_gold",    cat: "Fortress",    name: "Five Million in Gold",  icon: "🏆", xp: 1500, cash: 100000, desc: "Extract the $5,000,000 Gold Bullion Vault from Bastion-140!" }
];

// ============================================================================
// HITCHABLE TRAILERS (Press [1] to Hitch / Unhitch, or spawn at Dock/Garage!)
// ============================================================================
KK.TRAILERS = {
  log_trailer: {
    id: "log_trailer",
    name: "Krasny-Log Twin-Axle Timber Trailer",
    price: 4200,
    emptyMassKg: 1050,
    cargoSlots: 4,
    canCarryLogs: true,
    length: 5.4,
    width: 2.15,
    hitchDist: 3.15,   // Distance from hitch ball to trailer axle center
    wheelRadius: 0.41,
    color: "#c47d1e",
    desc: "Heavy steel bunk trailer with twin axles and red stanchions. Lets ANY car (even a WRX or Jimny!) haul giant Timber Logs!"
  },
  flatbed_trailer: {
    id: "flatbed_trailer",
    name: "Boreal Heavy Tandem Flatbed Trailer",
    price: 5800,
    emptyMassKg: 1380,
    cargoSlots: 6,
    canCarryLogs: true,
    length: 6.1,
    width: 2.25,
    hitchDist: 3.45,
    wheelRadius: 0.43,
    color: "#3f5366",
    desc: "Massive 6-slot tandem flatbed trailer for huge multi-ton generator, fuel drum, and timber log runs."
  },
  support_trailer: {
    id: "support_trailer",
    name: "Boreal Dakar Fuel & Repair Support Trailer",
    price: 6400,
    emptyMassKg: 1480,
    cargoSlots: 0,
    canCarryLogs: false,
    isSupportTrailer: true,
    length: 5.5,
    width: 2.18,
    hitchDist: 3.15,
    wheelRadius: 0.42,
    color: "#c92a2a",
    desc: "Mobile 2,000L Diesel Cistern + Field Mechanic Workshop + Spare Tire Rack! Pull up & press [F] to refuel to 100%, replace blown tires, restock spares/flares & repair to 90% anywhere (works for LAN friends too!)."
  },
  car_carrier: {
    id: "car_carrier",
    name: "Boreal Hydraulic Car-Carrier Recovery Trailer",
    price: 6800,
    emptyMassKg: 1550,
    cargoSlots: 0,
    canCarryLogs: false,
    isCarCarrier: true,
    length: 6.4,
    width: 2.48,
    hitchDist: 3.65,
    wheelRadius: 0.41,
    color: "#e09f1f",
    desc: "Heavy flatbed vehicle hauler with steel wheel ramps & tie-down chains! Pull near any LAN friend's broken car (or load one of your own fleet rigs!) and press [5] to load & tow it safely to a garage!"
  }
};

KK.ensurePartsInitialized = function(vState) {
  if (!vState.parts || typeof vState.parts !== "object") vState.parts = {};
  const defaultBrand = (vState.vehicleId === "uaz452") ? "krasnyscrap"
    : ((vState.vehicleId === "wrx" || vState.vehicleId === "evo" || vState.vehicleId === "gtr_r35" || vState.vehicleId === "gr_gt") ? "kurogane"
      : ((vState.vehicleId === "rangerover" || vState.vehicleId === "humvee" || vState.vehicleId === "btr80" || vState.vehicleId === "maz537" || vState.vehicleId === "patrol_y61" || vState.vehicleId === "mega_cruiser" || vState.vehicleId === "lambo_tractor" || vState.vehicleId === "jeep_wrangler" || vState.vehicleId === "t72" || vState.vehicleId === "bm21" || vState.vehicleId === "shilka" || vState.vehicleId === "pzkpfw_140a4") ? "boreal" : "volgaworks"));
  for (const pid of Object.keys(KK.PARTS_CATALOG)) {
    if (!vState.parts[pid]) vState.parts[pid] = { brand: defaultBrand, hp: 100 };
    else {
      if (!KK.BRANDS[vState.parts[pid].brand]) vState.parts[pid].brand = "volgaworks";
      if (typeof vState.parts[pid].hp !== "number") vState.parts[pid].hp = 100;
    }
  }
  if (typeof vState.dirtLevel !== "number") vState.dirtLevel = 0;
  if (vState.upgrades && typeof vState.upgrades.twinTurboKit === "undefined") {
    const eng = KK.ENGINES[vState.engineId];
    vState.upgrades.twinTurboKit = !!(eng && eng.isTwinTurbo);
  }
  const spec = KK.VEHICLES[vState.vehicleId] || KK.VEHICLES.uaz452;
  const wCount = spec.wheels.length;
  if (!Array.isArray(vState.tiresHP) || vState.tiresHP.length !== wCount) {
    vState.tiresHP = new Array(wCount).fill(100);
  }
  if (!Array.isArray(vState.blownTires) || vState.blownTires.length !== wCount) {
    vState.blownTires = new Array(wCount).fill(false);
  }
  if (typeof vState.spareTires !== "number") {
    vState.spareTires = (wCount >= 6) ? 3 : 2;
  }
  if (!vState.health) vState.health = { mudClog: 0, tieRodBias: 0, tires: 100, body: 100, headlightL: 100, headlightR: 100 };
  if (typeof vState.health.headlightL !== "number") vState.health.headlightL = 100;
  if (typeof vState.health.headlightR !== "number") vState.health.headlightR = 100;
  if (!vState.tireCompound || !KK.TIRE_COMPOUNDS[vState.tireCompound]) {
    vState.tireCompound = (vState.upgrades && vState.upgrades.mudTires) ? "mud_terrain"
      : ((vState.vehicleId === "gtr_r35" || vState.vehicleId === "gr_gt" || vState.vehicleId === "porsche_dakar" || vState.vehicleId === "wrx" || vState.vehicleId === "evo" || vState.vehicleId === "nsx_typer" || vState.vehicleId === "toroferro_v10" || vState.vehicleId === "toroferro_v12") ? "street_sport" : "all_terrain");
  }
  if (!vState.tireBrand || !KK.TIRE_BRANDS[vState.tireBrand]) {
    vState.tireBrand = (vState.vehicleId === "gtr_r35" || vState.vehicleId === "gr_gt" || vState.vehicleId === "porsche_dakar" || vState.vehicleId === "wrx" || vState.vehicleId === "evo" || vState.vehicleId === "nsx_typer" || vState.vehicleId === "toroferro_v10" || vState.vehicleId === "toroferro_v12") ? "kurogane"
      : ((vState.vehicleId === "btr80" || vState.vehicleId === "humvee" || vState.vehicleId === "mega_cruiser") ? "boreal" : "volgaworks");
  }
  if (vState.upgrades && typeof vState.upgrades.btrTurret === "undefined") vState.upgrades.btrTurret = false;
  if (typeof vState.btrAmmo !== "number") vState.btrAmmo = (vState.upgrades && vState.upgrades.btrTurret) ? 120 : 0;
  if (typeof vState.t72HeAmmo !== "number") vState.t72HeAmmo = (vState.vehicleId === "t72") ? 18 : 0;
  if (typeof vState.t72ApAmmo !== "number") vState.t72ApAmmo = (vState.vehicleId === "t72") ? 14 : 0;
  if (typeof vState.t72CoaxAmmo !== "number") vState.t72CoaxAmmo = (vState.vehicleId === "t72") ? 300 : 0;
  if (typeof vState.t72SmokeCharges !== "number") vState.t72SmokeCharges = (vState.vehicleId === "t72") ? 4 : 0;
  if (!vState.t72ShellType) vState.t72ShellType = "he";
  if (typeof vState.t72ThermAmmo !== "number") vState.t72ThermAmmo = (vState.vehicleId === "t72" && vState.upgrades && vState.upgrades.t72SeismicFcs) ? 10 : 0;
  if (typeof vState.bm21Rockets !== "number") vState.bm21Rockets = (vState.vehicleId === "bm21") ? 40 : 0;
  if (!vState.bm21FireMode) vState.bm21FireMode = "single"; // single | salvo
  if (typeof vState.shilkaAmmo !== "number") vState.shilkaAmmo = (vState.vehicleId === "shilka") ? 800 : 0;
  if (typeof vState.p140ApAmmo !== "number") vState.p140ApAmmo = (vState.vehicleId === "pzkpfw_140a4") ? 14 : 0;
  if (typeof vState.p140HeshAmmo !== "number") vState.p140HeshAmmo = (vState.vehicleId === "pzkpfw_140a4") ? 10 : 0;
  if (typeof vState.p140ThermAmmo !== "number") vState.p140ThermAmmo = (vState.vehicleId === "pzkpfw_140a4") ? 8 : 0;
  if (typeof vState.p140RlgAmmo !== "number") vState.p140RlgAmmo = (vState.vehicleId === "pzkpfw_140a4") ? 8 : 0;
  if (typeof vState.p140AutoAmmo !== "number") vState.p140AutoAmmo = (vState.vehicleId === "pzkpfw_140a4") ? 240 : 0;
  if (!vState.p140ShellType) vState.p140ShellType = "ap140";
  if (vState.vehicleId === "pzkpfw_140a4" && vState.upgrades) {
    vState.upgrades.ledLightbar = true;
    vState.upgrades.hdWinch = true;
    if (typeof vState.upgrades.sturmKit === "undefined") vState.upgrades.sturmKit = false;
  }
  if (vState.health) {
    if (typeof vState.health.lightbar !== "number") vState.health.lightbar = 100;
    if (typeof vState.health.taillightL !== "number") vState.health.taillightL = 100;
    if (typeof vState.health.taillightR !== "number") vState.health.taillightR = 100;
  }
  if (!vState.paintFinish || (KK.PAINT_FINISHES && !KK.PAINT_FINISHES[vState.paintFinish])) vState.paintFinish = "gloss";
  if (!vState.stowedUpgrades || typeof vState.stowedUpgrades !== "object") vState.stowedUpgrades = {};
  if (vState.tuning && (typeof vState.tuning.tireSizeScale !== "number" || !Number.isFinite(vState.tuning.tireSizeScale))) vState.tuning.tireSizeScale = 1.0;
  if (vState.tuning && (typeof vState.tuning.wheelOffset !== "number" || !Number.isFinite(vState.tuning.wheelOffset))) vState.tuning.wheelOffset = 0.0;
  if (vState.tuning && (typeof vState.tuning.brakeBias !== "number" || !Number.isFinite(vState.tuning.brakeBias))) vState.tuning.brakeBias = 0.68;
  if (vState.tuning && (typeof vState.tuning.aeroTrim !== "number" || !Number.isFinite(vState.tuning.aeroTrim))) vState.tuning.aeroTrim = 1.0;
  if (vState.tuning && vState.tuning.awdFrontBias !== null && typeof vState.tuning.awdFrontBias !== "number") vState.tuning.awdFrontBias = null;
  if (vState.upgrades) {
    if (typeof vState.upgrades.driftAngleKit === "undefined") vState.upgrades.driftAngleKit = false;
    for (const uk of ["t72Snorkel", "t72EmpShield", "t72AcousticJammer", "t72Kontakt5", "t72SeismicFcs"]) {
      if (typeof vState.upgrades[uk] === "undefined") vState.upgrades[uk] = false;
    }
  }
  return vState;
};

KK.createDefaultVehicleState = function(vehicleId) {
  const spec = KK.VEHICLES[vehicleId] || KK.VEHICLES.uaz452;
  const eng = KK.ENGINES[spec.stockEngineId];
  const st = {
    vehicleId: spec.id, paintColor: spec.color, paintFinish: "gloss", engineId: spec.stockEngineId, dirtLevel: 0.0,
    upgrades: {
      turboKit: !!eng.stockTurbo,
      twinTurboKit: !!eng.isTwinTurbo,
      snorkel: false, diffLocks: !!(spec.hasFactoryFrontLock && spec.hasFactoryRearLock),
      mudTires: false, hdSuspension: false, ledLightbar: false, hdWinch: false, bullbar: false, driftAngleKit: false
    },
    tuning: {
      boostPsi: eng.stockTurbo ? (eng.stockBoostPsi || 12) : 0,
      finalDrive: spec.defaultFinalDrive, gears: spec.defaultGears.slice(),
      rideHeight: 0.0, springStiffness: 1.0, damperRebound: 1.0, antiRoll: 1.0,
      camberDeg: -0.5, toeDeg: 0.0, frontPsi: 30, rearPsi: 30, tireSizeScale: 1.0, wheelOffset: 0.0, brakeBias: 0.68, aeroTrim: 1.0, awdFrontBias: null
    },
    health: { mudClog: 0, tieRodBias: 0.0, tires: 100, body: 100, headlightL: 100, headlightR: 100, lightbar: 100, taillightL: 100, taillightR: 100, trackL: 100, trackR: 100, glass: 100 },
    parts: {}, fuel: spec.fuelCapacity
  };
  if (spec.id === "harimau") {
    st.t72HeAmmo = 22; st.t72ApAmmo = 16; st.t72CoaxAmmo = 400; st.t72SmokeCharges = 6; st.t72ShellType = "he";
  } else if (spec.id === "komodo_turret") {
    st.btrAmmo = 180;
  } else if (spec.id === "komodo_std") {
    st.btrAmmo = 300;
  }
  return KK.ensurePartsInitialized(st);
};

KK.getPartPerf = function(vState, partId) {
  KK.ensurePartsInitialized(vState);
  const p = vState.parts[partId];
  const br = KK.BRANDS[p.brand] || KK.BRANDS.volgaworks;
  return br.perfMult * (0.25 + 0.75 * Math.max(0, Math.min(1, p.hp / 100)));
};
KK.getPartWearMult = function(vState, partId) {
  KK.ensurePartsInitialized(vState);
  return (KK.BRANDS[vState.parts[partId].brand] || KK.BRANDS.volgaworks).wearMult;
};
KK.getPartPrice = function(partId, brandId) {
  return Math.round(KK.PARTS_CATALOG[partId].basePrice * (KK.BRANDS[brandId] || KK.BRANDS.volgaworks).priceMult);
};
KK.getEngineOverallHealth = function(vState) {
  KK.ensurePartsInitialized(vState);
  const ids = ["airFilter", "fuelRails", "fuelInjectors", "sparkPlugs", "radiator", "waterPump", "intercooler", "exhaustManifold", "pistons", "crankshaft", "camshaft", "headGasket"];
  let sum = 0; for (const id of ids) sum += vState.parts[id].hp;
  return sum / ids.length;
};

KK.computeEngineOutput = function(vState, rpm, throttle, currentBoostPsi) {
  KK.ensurePartsInitialized(vState);
  const eng = KK.ENGINES[vState.engineId] || KK.ENGINES.umz_24;
  const crankPerf = KK.getPartPerf(vState, "crankshaft");
  const effectiveRedline = Math.round(eng.redlineRpm * (0.94 + Math.min(0.16, (crankPerf - 0.85) * 0.22)));
  if (rpm >= effectiveRedline * 1.01) {
    return { torqueNm: 0, hp: 0, redline: effectiveRedline, idle: eng.idleRpm, limiter: true };
  }
  const fuelAirMult = (KK.getPartPerf(vState, "airFilter") * 0.22 + KK.getPartPerf(vState, "fuelRails") * 0.26 + KK.getPartPerf(vState, "fuelInjectors") * 0.28 + KK.getPartPerf(vState, "sparkPlugs") * 0.24);
  const internalsMult = (KK.getPartPerf(vState, "pistons") * 0.30 + crankPerf * 0.25 + KK.getPartPerf(vState, "camshaft") * 0.25 + KK.getPartPerf(vState, "headGasket") * 0.20);
  const exhaustMult = (KK.getPartPerf(vState, "intercooler") + KK.getPartPerf(vState, "exhaustManifold")) * 0.5;
  const normRpm = Math.max(0, Math.min(1.0, (rpm - eng.idleRpm) / (effectiveRedline - eng.idleRpm)));
  const peakNorm = (eng.peakTorqueRpm - eng.idleRpm) / (effectiveRedline - eng.idleRpm);
  const dist = normRpm - peakNorm;
  const curve = Math.max(0.32, 1.0 - (dist * dist) * (dist < 0 ? 1.7 : 2.1));
  const stockB = eng.stockTurbo ? (eng.stockBoostPsi || 12) : 0;
  const extraBoost = Math.max(0, currentBoostPsi - stockB);
  const ttBonus = (vState.upgrades.twinTurboKit || eng.isTwinTurbo) ? 1.08 : 1.0;
  const boostMult = (1.0 + extraBoost * 0.044 * Math.max(0.5, exhaustMult)) * ttBonus;
  const totalPartsMult = (0.5 + 0.5 * fuelAirMult) * (0.45 + 0.55 * internalsMult);
  const torqueNm = eng.baseTorqueNm * curve * boostMult * totalPartsMult * Math.max(0, throttle);
  const hp = (torqueNm * rpm) / 7127.0;
  return { torqueNm, hp, redline: effectiveRedline, idle: eng.idleRpm, limiter: false };
};
