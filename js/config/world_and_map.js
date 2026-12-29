// ============================================================================
// js/config/world_and_map.js — World Geometry, Islands, Towns, Roads, Rivers, Ports, Airstrips & Landmarks
// ============================================================================
window.KK = window.KK || {};

KK.VERSION = "v" + (window.__KK_MANIFEST_VER__ || "32.19.2");
KK.VERSION_FULL = KK.VERSION + " ONLINE";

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
  { id: 5, name: "Ostrov Pepel-140",        cx:  68000, cz: -68000, rx: 16500, rz: 14500, biome: "radioactive",   peakH: 195, labelColor: "#b8ff3b" },
  // v18.5 TROPIKA TROPIKAN ARCHIPELAGO — 4 Surrounding Tropical Islands of Varying Sizes!
  { id: 6, name: "Pulau Rempah",            cx:  91200, cz:  57500, rx:  4400, rz:  3600, biome: "tropical",      peakH: 68,  labelColor: "#34d399" },
  { id: 7, name: "Pulau Batu Api",          cx:  64800, cz:  86200, rx:  7200, rz:  6000, biome: "tropical",      peakH: 145, labelColor: "#10b981" },
  { id: 8, name: "Pulau Kelapa Barat",      cx:  47500, cz:  74800, rx:  5200, rz:  4400, biome: "tropical",      peakH: 74,  labelColor: "#6ee7b7" },
  { id: 9, name: "Pulau Naga Utara",        cx:  77800, cz:  41200, rx:  3800, rz:  3200, biome: "tropical",      peakH: 52,  labelColor: "#5eead4" },
  // v21.2 ROGUE AI FORTRESS ISLAND (~2.1km radius between Severnyy Proving Ground & Ostrov Pepel-140!)
  { id: 10, name: "Bastion-140 (AI Fortress)", cx: 2000, cz: -67500, rx: 2150, rz: 2050, biome: "radioactive", peakH: 72, labelColor: "#ff3b5c", isFortress: true },
  // #74 Staging Outpost Isle just outside Bastion-140 perimeter for tank, boat & air assaults
  { id: 11, name: "Outpost Vostok (Staging Isle)", cx: -3500, cz: -65800, rx: 1150, rz: 1020, biome: "arctic", peakH: 26, labelColor: "#38bdf8" }
];

KK.AI_FORTRESS = {
  cx: 2000,
  cz: -67500,
  radius: 2100,
  plateauY: 22.0,    // Flat central vault / landing plateau elevation
  wallRadius: 1520,  // Towering perimeter fortress curtain wall radius
  rewardCash: 7000000
};

KK.AIRSTRIPS = [
  { id: "hq_strip",       name: "Kamenka Mainland Airstrip",       x:   1950, z:  -1150, len: 520, width: 28, yaw: 0.0,  surface: "asphalt", isInternational: false },
  { id: "tropika_strip",  name: "Tropika Jungle Airstrip",         x:  69800, z:  62400, len: 460, width: 26, yaw: 0.25, surface: "gravel",  isInternational: false },
  { id: "savanna_strip",   name: "Zolotoy Intl Airport (RWY 36L/18R)", x: -64080, z:  60800, len: 1520, width: 48, yaw: 0.0,  surface: "asphalt", isInternational: true  },
  { id: "vostok_staging_strip", name: "Outpost Vostok Staging Airfield", x: -3620, z: -65900, len: 540, width: 30, yaw: 0.0, surface: "asphalt", isInternational: false },
  { id: "savanna_strip_e", name: "Zolotoy Intl Airport (RWY 36R/18L)", x: -63120, z:  60800, len: 1420, width: 44, yaw: 0.0,  surface: "asphalt", isInternational: true, isSecondaryRunway: true },
  { id: "pepel140_strip", name: "Chernograd-0 Dead-Zone Airfield (CZD)", x: 72960, z: -68200, len: 1420, width: 44, yaw: 0.0, surface: "asphalt", isPepelAirport: true },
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

// v32.2.4 OSTROV PEPEL-140: 3 DEAD NUCLEAR-WINTER CITIES, ISOLATED UNIT-4 REACTOR & 3 WALLED SURVIVOR BASTIONS
KK.PEPEL_CITY = {
  cx: 68000, cz: -68000,
  halfSpan: 1350,   // Central dead metropolis (ZERO active signs of life!)
  ringRadius: 1120,
  roadWidth: 20.0,
  spireHeight: 680  // Half-sheared leaning Bastion Spire centerpiece
};
KK.PEPEL_DEAD_CITIES = [
  { id: "chernograd_0", name: "Chernograd-0 (Central Dead Metropolis)", cx: 68000, cz: -68000, radius: 1350, fogDensity: 0.0026, fogHex: 0x4a504d, snowRate: 1.0,  style: "metro" },
  { id: "severo_zavod", name: "Severo-Zavod (West Industrial Ruins)",   cx: 62200, cz: -66400, radius: 780,  fogDensity: 0.0020, fogHex: 0x5c6670, snowRate: 0.85, style: "industrial" },
  { id: "krasny_mir",   name: "Krasny-Mir (SE Dead Residential City)",  cx: 72400, cz: -63200, radius: 740,  fogDensity: 0.0017, fogHex: 0x697063, snowRate: 0.70, style: "residential" }
];
KK.PEPEL_AIRPORT = {
  cx: 73400, cz: -68200,
  halfX: 720,
  halfZ: 920,
  rwyWestX: -440,   // Clear landable west runway (36L/18R at x=72960)
  rwyEastX:  440    // Cratered east runway with snapped airliner wreck
};
KK.PEPEL_TUNNELS = [
  { id: "pepel_tun_west",  name: "West Quarantine Mountain Tunnel", cx: 65450, cz: -68000, len: 1050, halfW: 11.5, h: 10.5, axis: "x" },
  { id: "pepel_tun_east",  name: "East CZD Airfield Tunnel",        cx: 70550, cz: -68000, len: 1050, halfW: 11.5, h: 10.5, axis: "x" },
  { id: "pepel_tun_north", name: "North Reactor Pass Tunnel",       cx: 68000, cz: -70550, len: 920,  halfW: 11.5, h: 10.5, axis: "z" }
];
KK.PEPEL_REACTOR = {
  cx: 68000, cz: -75800, // Far north & completely isolated from all living settlements!
  halfX: 280, halfZ: 210,
  name: "Vostochny Unit-4 Nuclear Complex (Isolated Ground Zero)"
};
KK.PEPEL_FARMS = [
  { cx: 66200, cz: -64400, name: "Dead Collective Farm 'Zarya-0'" },
  { cx: 70200, cz: -64600, name: "Scorched Grain Silos 'Kolos-0'" }
];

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
  { id: "port_site140",  name: "Pepel-140 Quarantine Pier",   x:  56800, z: -61800, dirAng:  2.42, islandId: 5, nearTownId: 14, portTownId: null },
  // v18.5 4 New Tropika Outer Archipelago Ports!
  { id: "port_rempah",   name: "Pelabuhan Rempah (Spice Isle)",   x: 87400, z: 57600, dirAng:  3.10, islandId: 6, nearTownId: 26, portTownId: 26 },
  { id: "port_batu_api", name: "Pelabuhan Batu Api (South Isle)", x: 64600, z: 80600, dirAng: -1.55, islandId: 7, nearTownId: 27, portTownId: 27 },
  { id: "port_kelapa",   name: "Pelabuhan Kelapa (West Strait)",  x: 51800, z: 73400, dirAng: -0.35, islandId: 8, nearTownId: 29, portTownId: 29 },
  { id: "port_naga",     name: "Pelabuhan Naga (North Isle)",     x: 76200, z: 44100, dirAng:  2.15, islandId: 9, nearTownId: 30, portTownId: 30 },
  { id: "port_vostok_staging", name: "Outpost Vostok Assault Pier", x: -2480, z: -65800, dirAng: 0.0, islandId: 11, nearTownId: 37, portTownId: 37 }
];

KK.SHIP_MANUFACTURERS = {
  baltic_verf: {
    id: "baltic_verf", name: "Baltic Ironclad Shipyards", country: "USSR / Russia", tagline: "Heavy Dreadnoughts & Super-Battleships", color: "#ef4444",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><polygon points="40,5 70,17 62,43 18,43 10,17" fill="#1e1416" stroke="#ef4444" stroke-width="2.8"/><path d="M22 29 L58 29 L52 36 L28 36 Z" fill="#cbd5e1"/><rect x="33" y="19" width="14" height="10" fill="#ef4444"/><line x1="25" y1="22" x2="36" y2="22" stroke="#ffd166" stroke-width="2.4"/><line x1="44" y1="22" x2="55" y2="22" stroke="#ffd166" stroke-width="2.4"/></svg>`
  },
  caspian_ekrano: {
    id: "caspian_ekrano", name: "Caspian WIG Design Bureau", country: "USSR / Caspian", tagline: "500 km/h Ground-Effect Sea Monsters", color: "#f59e0b",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><rect x="8" y="9" width="64" height="32" rx="6" fill="#21190c" stroke="#f59e0b" stroke-width="2.8"/><path d="M16 32 Q32 27 40 32 T64 32" fill="none" stroke="#38bdf8" stroke-width="2.2"/><polygon points="40,12 62,25 40,22 18,25" fill="#fbbf24"/></svg>`
  },
  atlantic_liberty: {
    id: "atlantic_liberty", name: "Krasnaya-Atlantic Maritime", country: "Allied / Convoy", tagline: "Ocean-Going Liberty Freighters", color: "#94a3b8",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><ellipse cx="40" cy="25" rx="33" ry="18" fill="#18202c" stroke="#94a3b8" stroke-width="2.8"/><path d="M20 27 L60 27 L55 34 L25 34 Z" fill="#cbd5e1"/><rect x="35" y="16" width="10" height="11" fill="#e2e8f0"/><rect x="37" y="12" width="6" height="5" fill="#ef4444"/></svg>`
  },
  krasnaya_yard: {
    id: "krasnaya_yard", name: "Krasnaya Marine Works", country: "Oblast", tagline: "Harbor Patrol Craft & Offshore Hydroplanes", color: "#38bdf8",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><rect x="9" y="9" width="62" height="32" rx="10" fill="#0d1e2e" stroke="#38bdf8" stroke-width="2.8"/><path d="M18 30 L56 30 L64 23 L32 23 Z" fill="#38bdf8"/><text x="40" y="20" text-anchor="middle" fill="#e0f2fe" font-family="monospace" font-size="7.5" font-weight="900">KMW</text></svg>`
  },
  severny_naval: {
    id: "severny_naval", name: "Severny Amphibious Works", country: "USSR / Russia", tagline: "Heavy Tank Barges & LCAC Hovercraft", color: "#2ec4b6",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><polygon points="12,10 68,10 72,25 68,40 12,40 8,25" fill="#0e2424" stroke="#2ec4b6" stroke-width="2.8"/><rect x="20" y="25" width="40" height="8" rx="3" fill="#2ec4b6"/><rect x="28" y="16" width="24" height="9" fill="#99f6e4"/></svg>`
  }
};

// v15.2 REALISTIC FULL-SCALE OCEAN VESSELS, MULTI-VEHICLE DECK BAYS, NAVAL X-RAY & WW2 LIBERTY SHIP!
KK.BOATS = {
  patrol: {
    id: "patrol", brand: "krasnaya_yard", name: "Krasnaya Utility Patrol Boat", price: 24000,
    topSpeedKmh: 94, accelMs2: 12.5, len: 14.8, width: 5.0, seats: 6,
    maxPayloadKg: 4500, maxCarMassKg: 4500,
    maxHp: 350, armorBeltMm: 12, compartments: 3, massScale: 0.92, turnRate: 0.86, hullWaveDamp: 1.0, capsizeRad: 1.02,
    amphibious: false, deckY: 1.48, deckZ: -2.6,
    walkBounds: { minX: -2.0, maxX: 2.0, minZ: -6.4, maxZ: 4.8 },
    helmLocal: { x: 0, y: 2.1, z: 3.0 },
    bays: [{ x: 0, z: -2.6, label: "Stern Bay" }],
    desc: "14.8m × 5.0m twin-outboard harbor patrol craft. 3 watertight compartments, Naval X-Ray [X], bilge pump [B] & mounts 1 light 4x4 (up to 4.5t)."
  },
  strela: {
    id: "strela", brand: "krasnaya_yard", name: "Strela-X1 Offshore Speedboat", price: 38000,
    topSpeedKmh: 155, accelMs2: 22.0, len: 9.4, width: 2.5, seats: 1,
    maxPayloadKg: 0, maxCarMassKg: 0,
    maxHp: 180, armorBeltMm: 8, compartments: 2, massScale: 1.25, turnRate: 1.08, hullWaveDamp: 1.22, capsizeRad: 0.92,
    amphibious: false, deckY: 1.0, deckZ: 0,
    walkBounds: null,
    helmLocal: { x: 0, y: 1.1, z: -0.4 },
    bays: [],
    desc: "9.4m × 2.5m blistering 155 km/h hydroplane racing speedboat! Fast & fragile — watch beam seas in Cat 3–5 hurricanes!"
  },
  serna: {
    id: "serna", brand: "severny_naval", name: "Projekt 11770 'Serna' Tank Landing Barge", price: 68000,
    topSpeedKmh: 68, accelMs2: 7.5, len: 28.0, width: 9.2, seats: 8,
    maxPayloadKg: 75000, maxCarMassKg: 75000,
    maxHp: 750, armorBeltMm: 24, compartments: 4, massScale: 0.56, turnRate: 0.62, hullWaveDamp: 0.62, capsizeRad: 1.08,
    amphibious: false, deckY: 1.95, deckZ: 1.2,
    walkBounds: { minX: -4.0, maxX: 4.0, minZ: -11.5, maxZ: 12.5 },
    helmLocal: { x: 0, y: 3.4, z: -9.8 },
    bays: [
      { x: 0, z: 6.2, label: "Fwd Bay" },
      { x: 0, z: -3.4, label: "Aft Bay" }
    ],
    centerHeavyBay: { x: 0, z: 1.4, label: "Main Tank Well" },
    desc: "28m × 9.2m heavy steel landing craft with hydraulic bow ramp (keep locked [U] in rough seas!). Carries 1 MBT (75t) OR 2 cars."
  },
  zubr: {
    id: "zubr", brand: "severny_naval", name: "Projekt 12322 'Zubr' LCAC Hovercraft", price: 165000,
    topSpeedKmh: 105, accelMs2: 11.8, len: 52.0, width: 22.0, seats: 12,
    maxPayloadKg: 150000, maxCarMassKg: 150000,
    maxHp: 1400, armorBeltMm: 35, compartments: 4, massScale: 0.36, turnRate: 0.54, hullWaveDamp: 0.36, capsizeRad: 1.15,
    armed: true, gunName: "Twin AK-630 30mm CIWS", gunCal: 30, gunRpm: 480, gunAmmo: 600,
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
    desc: "52m × 22m amphibious Soviet assault hovercraft! 150-TON / 6-BAY deck, functional Twin 30mm AK-630 CIWS [LMB] & full Naval X-Ray [X]!"
  },
  liberty: {
    id: "liberty", brand: "atlantic_liberty", name: "EC2-S-C1 'SS Krasnaya Liberty' (WW2 Liberty Ship)", price: 285000,
    topSpeedKmh: 36, accelMs2: 3.8, len: 112.0, width: 16.8, seats: 24,
    maxPayloadKg: 250000, maxCarMassKg: 250000,
    maxHp: 2600, armorBeltMm: 55, compartments: 5, massScale: 0.18, turnRate: 0.28, hullWaveDamp: 0.22, capsizeRad: 1.18,
    armed: true, gunName: "5\"/38 Main + 3\"/50 Bow + 20mm Oerlikons", gunCal: 127, gunRpm: 24, gunAmmo: 120,
    amphibious: false, deckY: 4.85, deckZ: 0.0,
    walkBounds: { minX: -7.6, maxX: 7.6, minZ: -48.0, maxZ: 46.0 },
    helmLocal: { x: 0, y: 12.75, z: 2.35 },
    bays: [
      { x: -3.4, z:  24.0, label: "Hold 2 Port" },
      { x:  3.4, z:  24.0, label: "Hold 2 Stbd" },
      { x: -3.4, z: -26.0, label: "Hold 4 Port" },
      { x:  3.4, z: -26.0, label: "Hold 4 Stbd" }
    ],
    desc: "Museum-grade 112m WW2 EC2-S-C1 Liberty-Class Cargo Ship! Animated 3-cyl triple-expansion steam engine & twin boilers in X-Ray [X], 5 watertight compartments, 250t vehicle deck & functional 5\"/38 + 3\"/50 deck guns [LMB]!"
  },
  marat: {
    id: "marat", brand: "baltic_verf", name: "Soviet Battleship 'Marat' (Gangut-Class Dreadnought, 1931)", price: 1250000,
    isBattleship: true,
    topSpeedKmh: 43, accelMs2: 3.1, len: 184.0, width: 27.0, seats: 48,
    maxPayloadKg: 0, maxCarMassKg: 0,
    maxHp: 9500, armorBeltMm: 225, compartments: 6, massScale: 0.08, turnRate: 0.21, hullWaveDamp: 0.14, capsizeRad: 1.24,
    armed: true, gunName: "12× 305mm (4×3) Obukhovskii + 120mm Casemates", gunCal: 305, gunRpm: 11, gunAmmo: 360,
    amphibious: false, deckY: 5.8, deckZ: 0.0,
    walkBounds: { minX: -11.5, maxX: 11.5, minZ: -80.0, maxZ: 78.0 },
    helmLocal: { x: 0, y: 20.8, z: 27.5 },
    bays: [],
    desc: "Historic 1911/1931 Soviet Baltic Fleet Gangut-class dreadnought! 184m armored steel hull, 4× Triple 305mm (12-inch) rotating turrets (12-gun broadside!), iconic curved-cap forward funnel, teak deck & full animated Battleship X-Ray [X]!"
  },
  sovetsky_soyuz: {
    id: "sovetsky_soyuz", brand: "baltic_verf", name: "Project 23 'Sovetsky Soyuz' (Scrapped 1938 Super-Battleship)", price: 0,
    devOnly: true, isBattleship: true,
    topSpeedKmh: 54, accelMs2: 3.6, len: 269.0, width: 38.9, seats: 64,
    maxPayloadKg: 0, maxCarMassKg: 0,
    maxHp: 16500, armorBeltMm: 420, compartments: 7, massScale: 0.05, turnRate: 0.18, hullWaveDamp: 0.10, capsizeRad: 1.28,
    armed: true, gunName: "9× 406mm (3×3) B-37 + 12× 152mm B-38", gunCal: 406, gunRpm: 12, gunAmmo: 480,
    amphibious: false, deckY: 7.4, deckZ: 0.0,
    walkBounds: { minX: -16.5, maxX: 16.5, minZ: -118.0, maxZ: 116.0 },
    helmLocal: { x: 0, y: 28.4, z: 36.0 },
    bays: [],
    desc: "DEV-ONLY: 65,000-ton planned-but-scrapped Project 23 Soviet Super-Battleship! 269m clipper-bow colossus with 3× Triple 406mm (16-inch) B-37 superfiring turrets, 6× Twin 152mm secondaries, stern Kor-2 catapult seaplane & 7-bulkhead armored citadel!"
  },
  cruiser_atlant: {
    id: "cruiser_atlant", brand: "baltic_verf", name: 'Project 1164 "Atlant-140" Guided-Missile Cruiser', price: 1100000,
    isBattleship: true, isCruiser: true, hasVlsCruise: true, vlsAmmoMax: 16, hasNavalCiws: true, hasNavalSam: true,
    topSpeedKmh: 62, accelMs2: 5.2, len: 186.4, width: 20.8, seats: 24,
    maxPayloadKg: 0, maxCarMassKg: 0,
    maxHp: 7200, armorBeltMm: 110, compartments: 6, massScale: 0.09, turnRate: 0.34, hullWaveDamp: 0.16, capsizeRad: 1.24,
    armed: true, gunName: "16× P-1000 VLS Cruise [V] + AK-130 + Dual AK-630M CIWS + Fort-M SAM", gunCal: 130, gunRpm: 35, gunAmmo: 320,
    amphibious: false, deckY: 5.85, deckZ: 0.0,
    walkBounds: { minX: -9.0, maxX: 9.0, minZ: -83.0, maxZ: 80.0 },
    helmLocal: { x: 0, y: 16.5, z: 20.8 },
    bays: [],
    desc: "Modern 1:1 IRL 186.4m × 20.8m Project 1164 Guided-Missile Cruiser! Press [V] to launch 2-missile P-1000 VLS Cruise Salvos (16 cells, 6.5km range) onto AWACS-painted targets, while Dual AK-630M Auto-CIWS & Fort-M SAMs shield your fleet from Bastion kamikazes & interceptors!"
  },
  lun_ekranoplan: {
    id: "lun_ekranoplan", brand: "caspian_ekrano", name: "Project 903 'Lun' Ekranoplan (Caspian Sea Monster)", price: 880000,
    isEkranoplan: true,
    topSpeedKmh: 500, accelMs2: 26.0, len: 73.8, width: 44.0, seats: 15,
    maxPayloadKg: 0, maxCarMassKg: 0,
    maxHp: 1850, armorBeltMm: 42, compartments: 5, massScale: 0.12, turnRate: 0.42, hullWaveDamp: 0.18, capsizeRad: 1.15,
    armed: true, gunName: "6× P-270 Moskit ASM + 2× Twin 23mm GSh-23L", gunCal: 380, gunRpm: 24, gunAmmo: 360, missileAmmo: 24,
    amphibious: false, deckY: 3.6, deckZ: 0.0,
    walkBounds: { minX: -2.8, maxX: 2.8, minZ: -20.0, maxZ: 22.0 },
    helmLocal: { x: 0, y: 8.65, z: 22.8 },
    bays: [],
    desc: "1:1 Museum-grade 73.8m Soviet Project 903 'Lun' Ground-Effect Ekranoplan! 8× nose NK-87 turbofans skim 5m above the waves at 500 km/h on a Wing-In-Ground-Effect air cushion, firing 6× dorsal P-270 'Moskit' supersonic anti-ship missiles [LMB / SHIFT Lock] & twin 23mm GSh-23L turrets [N]!"
  }
};
KK.CHUNK_SIZE = 180;
KK.CHUNK_SEGMENTS = 45;      // Exact 4.0m crisp vertex spacing (180 / 45 = 4m)
KK.CHUNK_RADIUS = 3;

KK.TOWNS = [
  { id: 0, name: "Kamenka-Central HQ", survivability: "HIGH", survScore: 92, survColor: "#2de08b", survNote: "Fortified Soviet HQ City • Kamenka Kremlin & 3 Krasno-Division Mechas guarding Rust Basin", biome: "rust_basin", x: 0, z: 0, hasGarage: true, hasDock: true, desc: "Fortified Soviet administrative city & semi-independent Krasno Division headquarters (originally sponsored by Zolotoy City). Crowned by the red-brick Kamenka Kremlin, Stalinkas, watchtowers & 3 Soviet-spec Krasno mechas keeping the Rust Basin safe. Devil's Plank Bridge lies 440m East!" },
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
  { id: 14, name: "Zastava-14 Quarantine Bastion", survivability: "EXTREME", survScore: 16, survColor: "#b8ff3b", survNote: "Walled West Perimeter Sanctuary • Scrap Shanties, Blast Gate [N] & Garage", biome: "radioactive", x: 64200, z: -68000, hasGarage: true, hasDock: true, isIsland: true, desc: "Fortified 12m-walled survivor outpost outside the dead city of Chernograd-0. Scraping by on salvaged generators, burn barrels & rusted scrap shanties." },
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
  { id: 36, name: "Snegopad Ice-Locked Siding", survivability: "LOW", survScore: 24, survColor: "#94a3b8", survNote: "Wind-scoured rail siding • Derailed boxcars & listing water tower", biome: "arctic", decayLevel: 2, decayStyle: "siding", x: -57400, z: -58800, hasGarage: true, hasDock: true, isIsland: true, desc: "Lonely wind-scoured southern freight siding buried under permafrost. Derailed Soviet boxcars, cracked concrete water tower & dead telegraph poles." },
  { id: 37, name: "Outpost Vostok (Bastion Staging)", survivability: "HIGH", survScore: 86, survColor: "#38bdf8", survNote: "Forward staging isle just outside Bastion-140 • Airfield, Port & Tank Garage", biome: "arctic", x: -3400, z: -65700, hasGarage: true, hasDock: true, isIsland: true, desc: "Tactical forward staging island situated right outside Bastion-140's perimeter firing range! Features a full spawnable tank garage, assault pier & 540m airstrip for launching armored, naval, and air raids." },
  { id: 38, name: "CZD Airfield Refugee Bastion", survivability: "EXTREME", survScore: 14, survColor: "#b8ff3b", survNote: "Walled Eastern Airfield Sanctuary • Blast Gate [N], Garage & Freight Hub (West of Runway)", biome: "radioactive", x: 72250, z: -68000, hasGarage: true, hasDock: true, isIsland: true, desc: "Fortified survivor compound situated cleanly west of the derelict CZD runway on Ostrov Pepel-140's eastern shelf. Reached straight through the East Mountain Tunnel." },
  { id: 39, name: "Severnyy Salvage Outpost", survivability: "EXTREME", survScore: 12, survColor: "#b8ff3b", survNote: "Walled North Perimeter Outpost • Blast Gate [N] & Garage (3.8km South of Unit-4!)", biome: "radioactive", x: 68000, z: -72000, hasGarage: true, hasDock: true, isIsland: true, desc: "Decaying walled salvage outpost north of Chernograd-0's mountain ring, safely 3.8km south of the isolated Vostochny Unit-4 nuclear ruins." }
];

KK.ROAD_LINKS = [
  [0, 1], [0, 2], [0, 3], [0, 5],
  [1, 4], [1, 6], [2, 3], [2, 8],
  [3, 4], [3, 8], [4, 6], [4, 7],
  [5, 6], [6, 7],
  [0, 9], [2, 9], [5, 9],
  // v32.2.4 Ostrov Pepel-140 Straight Tunnel Highway ([14,38] runs dead-straight along z=-68000 through West & East Tunnels — ZERO runway overlap!)
  [14, 38],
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

// v32.2 Ostrov Tropika Terraced Tropikan Rice Paddyfields (Sawah) — Placed in gentle lowland valleys clear of both volcanoes & towns!
KK.TROPIKA_PADDYFIELDS = [
  { id: "sawah_nw",   name: "Sawah Lembah Palma",  x: 66400, z: 56800, yaw:  0.26, tiers: 5, width: 170, depth: 140 },
  { id: "sawah_west", name: "Sawah Nelayan Indah", x: 63400, z: 59800, yaw:  0.14, tiers: 4, width: 155, depth: 125 },
  { id: "sawah_sw",   name: "Sawah Padi Hijau",    x: 67400, z: 70600, yaw:  0.62, tiers: 5, width: 165, depth: 135 },
  { id: "sawah_mid",  name: "Sawah Bukit Hijau",   x: 73400, z: 67800, yaw: -0.38, tiers: 5, width: 175, depth: 140 },
  { id: "sawah_se",   name: "Sawah Lembah Timur",  x: 78200, z: 61600, yaw: -0.52, tiers: 5, width: 165, depth: 135 }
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
  name: "Fat Ape's Farm (Mud-Plot Oblast)",
  x: -2440, z: 1400, radius: 640,       // Safe sanctuary perimeter — NO cryptid or tornado can enter!
  shopX: -1988,      // Fat Ape stands right in front of the Farm Shop! (same +452/-188 offset from farm center)
  shopZ: 1212,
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
// KAMENKA PINES RESIDENTIAL DISTRICT — 10-Plot Street Grid & 5 Walk-In Houses!
// ============================================================================
KK.RADIO_STATION_NAMES = [
  "OFF",
  "Daybreak - White Bat Audio",
  "Icon - White Bat Audio",
  "Scorched Earth - White Bat Audio",
  "Second Chance - White Bat Audio",
  "Sleepless - White Bat Audio",
  "Solara - White Bat Audio"
];

KK.HOUSING_DISTRICT = {
  id: "kamenka_pines",
  name: "Ostrov Solnechny (Mini-Town Island)",
  x: 1160,
  z: 1778,
  radius: 360,
  islandHalfX: 232,
  islandHalfZ: 118,
  lagoonWaterDrop: 2.2,
  bridgeStartX: -352,
  bridgeEndX: -224,
  bridgeArchH: 3.6,
  blossomStartX: -780,
  streetHalfLen: 120,
  plotSpacingX: 48,
  rowOffsetZ: 34,
  desc: "Ostrov Solnechny — Scenic Resort Mini-Town & RP Haven! Drive down flower-lined Blossom Lane across the Arch Bridge to 10 walk-in house plots (7 variants up to $4M), 24/7 Solnechny Mart, Local Town Garage, Kamenka Café, Aqua-Kamenka Water Park & Community Foundation!"
};

KK.HOUSE_VARIANTS = {
  dacha: {
    id: "dacha", name: "Cozy A-Frame Timber Cabin", price: 15000, bedrooms: 1, floors: 1, hasPool: false, hasHelipad: false, hasDj: false,
    wallColor: "#b8895c", accentColor: "#4a3222", roofColor: "#3e2723",
    desc: "Dramatic steep-peaked A-frame cabin with floor-to-peak panoramic glass gable, timber wrap deck, stone hearth, 3-ch TV, home radio & campfire."
  },
  cottage: {
    id: "cottage", name: "Suburban Craftsman Split-Level", price: 85000, bedrooms: 2, floors: 1, hasPool: false, hasHelipad: false, hasDj: false,
    wallColor: "#efe7d6", accentColor: "#3f5e4d", roofColor: "#334155",
    desc: "L-shaped twin-wing Craftsman home with asymmetric pitched roofs, tall stone fireplace chimney, covered wrap porch, carport & backyard BBQ."
  },
  townhouse: {
    id: "townhouse", name: "Cantilevered Glass Cube Loft", price: 220000, bedrooms: 2, floors: 2, hasPool: false, hasHelipad: false, hasDj: false,
    wallColor: "#f8fafc", accentColor: "#c87d55", roofColor: "#1e293b",
    desc: "Modernist offset-cube 2-story loft — overhanging 2nd-floor glass suite, floor-to-ceiling curtain walls, floating timber stairs & safe sky-terrace!"
  },
  villa: {
    id: "villa", name: "Mediterranean Courtyard Villa", price: 550000, bedrooms: 3, floors: 2, hasPool: true, hasHelipad: false, hasDj: false,
    wallColor: "#faf3e3", accentColor: "#c26d48", roofColor: "#9a3412",
    desc: "Spanish stucco & terracotta hip-roof resort villa with grand arched front colonnade, safe wrap-around upstairs balcony, 3 suites & luxury pool."
  },
  estate: {
    id: "estate", name: "Cyber-Neon Glass Penthouse", price: 1250000, bedrooms: 4, floors: 2, hasPool: true, hasHelipad: true, hasDj: true,
    wallColor: "#1e293b", accentColor: "#0f172a", roofColor: "#090d16",
    desc: "Stepped futuristic obsidian & cyan-neon tower with giant panoramic glass corners, rooftop sky-lounge & helipad, DJ deck & illuminated waterfall pool!"
  },
  mansion: {
    id: "mansion", name: "Malibu Cliffside Dual-Wing Mansion", price: 2400000, bedrooms: 4, floors: 2, hasPool: true, hasHelipad: false, hasDj: true, hasShowroom: true,
    wallColor: "#f1f5f9", accentColor: "#8c5a3c", roofColor: "#18181b",
    desc: "Asymmetric dual-wing Malibu showpiece ($2.4M) — 6.4m vaulted glass atrium, bridged upper sky-gallery, 2-car glass showroom & waterfall infinity pool!"
  },
  palace: {
    id: "palace", name: "Imperial Gen-Future Sky-Compound", price: 4000000, bedrooms: 5, floors: 2, hasPool: true, hasHelipad: true, hasDj: true, hasShowroom: true,
    wallColor: "#ffffff", accentColor: "#b48a4e", roofColor: "#090d16",
    desc: "Flagship $4.0M Imperial Compound — grand marble portico, glowing sky-pavilion crown, 2-car glass showroom, 5 suites, wrap terraces, DJ stage & helipad!"
  }
};
KK.HOUSE_VARIANT_ORDER = ["dacha", "cottage", "townhouse", "villa", "estate", "mansion", "palace"];

KK.FOOD_RECIPES = {
  coffee: {
    id: "coffee", name: "Hot Oblast Coffee", icon: "☕", cost: 0, maxStack: 6,
    durSec: 480, healHp: 15, maxHp: 100, sprintMult: 1.24, payMult: 1.0, dmgResist: 0,
    buffLabel: "CAFFEINATED (+24% Sprint, Clears Shellshock)",
    desc: "Freshly brewed stove espresso. Drink anywhere from [E] Inventory for +24% sprint speed & instant shellshock recovery (8m)."
  },
  croissant: {
    id: "croissant", name: "Warm Butter Croissant", icon: "🥐", cost: 25, maxStack: 6,
    durSec: 540, healHp: 45, maxHp: 110, sprintMult: 1.12, payMult: 1.10, dmgResist: 0.08,
    buffLabel: "BAKERY FRESH (+12% Sprint, +10% Pay)",
    desc: "Flaky golden Kamenka Café pastry. Restores +45 HP (up to 110 HP) + +12% sprint & +10% delivery pay for 9 minutes."
  },
  gelato: {
    id: "gelato", name: "Lagoon Berry Gelato", icon: "🍨", cost: 30, maxStack: 6,
    durSec: 480, healHp: 40, maxHp: 110, sprintMult: 1.28, payMult: 1.05, dmgResist: 0.05,
    buffLabel: "SUGAR RUSH (+28% Sprint, Clears Shellshock)",
    desc: "Chilled Aqua-Kamenka boardwalk gelato! +28% sprint speed & instant refresh for 8 minutes."
  },
  borscht: {
    id: "borscht", name: "Babushka's Borscht", icon: "🍲", cost: 40, maxStack: 6,
    durSec: 720, healHp: 65, maxHp: 125, sprintMult: 1.05, payMult: 1.05, dmgResist: 0.15,
    buffLabel: "WARM BORSCHT (125 Max HP, +15% Armor)",
    desc: "Rich crimson beet soup. Restores +65 HP (overheals up to 125 HP!) & grants +15% damage resistance for 12 minutes."
  },
  pelmeni: {
    id: "pelmeni", name: "Golden Pelmeni", icon: "🥟", cost: 65, maxStack: 6,
    durSec: 720, healHp: 50, maxHp: 115, sprintMult: 1.08, payMult: 1.20, dmgResist: 0.22,
    buffLabel: "HEARTY PELMENI (+20% Pay, +22% Resist)",
    desc: "Steaming Siberian dumplings with sour cream. Grants +20% delivery cash/XP & +22% impact resistance for 12 minutes."
  },
  shashlik: {
    id: "shashlik", name: "Charcoal Shashlik", icon: "🍢", cost: 110, maxStack: 6,
    durSec: 900, healHp: 125, maxHp: 125, sprintMult: 1.15, payMult: 1.18, dmgResist: 0.25,
    buffLabel: "SHASHLIK FEAST (Full 125 HP, +15% Sprint, +18% Pay)",
    desc: "Fire-grilled skewers. Full 125 HP overheal + +15% sprint + +18% delivery pay + +25% damage resistance for 15 minutes!"
  },
  pancakes: {
    id: "pancakes", name: "Solnechny Berry Pancakes", icon: "🥞", cost: 80, needsGrocery: true, maxStack: 6,
    durSec: 1080, healHp: 100, maxHp: 130, sprintMult: 1.22, payMult: 1.22, dmgResist: 0.18,
    buffLabel: "GOURMET BREAKFAST (130 HP, +22% Sprint & Pay)",
    desc: "Home-cooked gourmet stack using Fresh Groceries from Solnechny 24/7 Mart! 130 HP overheal + +22% sprint & delivery pay (18m)."
  },
  feast: {
    id: "feast", name: "Grandma's Sunday Feast", icon: "🍗", cost: 150, needsGrocery: true, maxStack: 6,
    durSec: 1200, healHp: 140, maxHp: 140, sprintMult: 1.18, payMult: 1.30, dmgResist: 0.30,
    buffLabel: "SUNDAY FEAST (140 HP, +30% Pay, +30% Armor)",
    desc: "Ultimate home-cooked gourmet banquet using Fresh Groceries from Solnechny 24/7 Mart! 140 HP + +30% Pay + +30% Resist (20m)!"
  }
};
KK.FOOD_RECIPE_ORDER = ["coffee", "croissant", "gelato", "borscht", "pelmeni", "shashlik", "pancakes", "feast"];

KK.CHARITY_MILESTONES = [
  { amount: 100000,  title: "Town Donor",           perk: "Callsign on Fountain Plaque + Scaling Delivery Boost" },
  { amount: 500000,  title: "Solnechny Benefactor", perk: "Blossom Plaza Upgrade + 5% Garage/Mart Discount" },
  { amount: 1500000, title: "Town Patron",          perk: "Golden Courier Statue + FREE Café & Mart Food/Groceries" },
  { amount: 3000000, title: "Oblast Philanthropist",perk: "Golden Bridge Arch Lights + 10% Garage Discount + Arrival Fireworks" },
  { amount: 5000000, title: "Legend of Solnechny",  perk: "Golden Monument Fountain + Maximum Goodwill Prestige" }
];

// ============================================================================
// TIRE COMPOUNDS & BRANDS (Tunable in Garage [G] -> 2D Blueprint -> Tires!)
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
    name: "Vostochny Unit-4 'Elephant's Foot' Reactor Breach",
    x: 68000, z: -75778,
    rewardCash: 75000,
    interactRadius: 28,
    desc: "Blown-open core chamber of Ostrov Pepel-140's colossal Unit-4 Nuclear Complex glowing with molten corium & Cherenkov blue radiation. Grab the $75,000 isotope core and get out fast!"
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
