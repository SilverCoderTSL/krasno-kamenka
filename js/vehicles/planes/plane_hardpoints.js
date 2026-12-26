// ============================================================================
// KRASNO-KAMENKA — PHASE 8: REALISTIC AIRCRAFT HARDPOINTS, INTERNAL WEAPONS BAYS
// & X-RAY ORDNANCE SYSTEM (v32.28.0)
// ============================================================================
// - Authentic per-aircraft external pylons, conformal CFT racks, and zero-drag
//   internal weapons bays (F-205E, Falke-140, AN-225V).
// - Real mass & parasitic drag integration (internal bay stores = 0 drag!).
// - Live 3D underwing stores + X-Ray weapons bays & missiles that deplete 1-by-1.
// ============================================================================
(function () {
  "use strict";
  const KK = (window.KK = window.KK || {});

  const STORES = {
    empty: {
      id: "empty", name: "Empty Station", short: "EMPTY", kind: null,
      rounds: 0, massKg: 0, drag: 0, color: "#475569", badge: "—"
    },
    aam_1: {
      id: "aam_1", name: "1× Air-to-Air Missile", short: "AAM ×1", kind: "AAM",
      rounds: 1, massKg: 155, drag: 0.011, color: "#38bdf8", badge: "AAM"
    },
    aam_2: {
      id: "aam_2", name: "2× Dual-Rail AAM Rack", short: "AAM ×2", kind: "AAM",
      rounds: 2, massKg: 310, drag: 0.019, color: "#0ea5e9", badge: "2×AAM"
    },
    aam_4: {
      id: "aam_4", name: "4× Quad Internal AAM Rack", short: "AAM ×4", kind: "AAM",
      rounds: 4, massKg: 580, drag: 0.028, color: "#0284c7", badge: "4×AAM"
    },
    agm_1: {
      id: "agm_1", name: "1× Heavy Guided AGM / Anti-Ship", short: "AGM ×1", kind: "AGM",
      rounds: 1, massKg: 480, drag: 0.021, color: "#f97316", badge: "AGM"
    },
    agm_2: {
      id: "agm_2", name: "2× Dual AGM / ATGM Rack", short: "AGM ×2", kind: "AGM",
      rounds: 2, massKg: 640, drag: 0.027, color: "#ea580c", badge: "2×AGM"
    },
    agm_4: {
      id: "agm_4", name: "4× Quad ATGM Launcher", short: "ATGM ×4", kind: "AGM",
      rounds: 4, massKg: 380, drag: 0.024, color: "#fb923c", badge: "4×AGM"
    },
    bomb_1: {
      id: "bomb_1", name: "1× 500kg Guided / Iron Bomb", short: "BMB ×1", kind: "BOMB",
      rounds: 1, massKg: 500, drag: 0.023, color: "#eab308", badge: "BMB"
    },
    bomb_2: {
      id: "bomb_2", name: "2× Twin Heavy Bomb Rack", short: "BMB ×2", kind: "BOMB",
      rounds: 2, massKg: 980, drag: 0.035, color: "#ca8a04", badge: "2×BMB"
    },
    rocket_10: {
      id: "rocket_10", name: "10-Tube Rocket Pod", short: "RKT ×10", kind: "ROCKET",
      rounds: 10, massKg: 260, drag: 0.021, color: "#ef4444", badge: "RKT10"
    },
    rocket_20: {
      id: "rocket_20", name: "20-Tube Heavy Rocket Pod", short: "RKT ×20", kind: "ROCKET",
      rounds: 20, massKg: 450, drag: 0.028, color: "#dc2626", badge: "RKT20"
    },
    fuel_tank: {
      id: "fuel_tank", name: "External Drop Tank (+1,200L)", short: "TANK +1.2kL", kind: "FUEL",
      rounds: 0, fuelBonus: 1200, massKg: 920, drag: 0.029, color: "#2de08b", badge: "FUEL"
    }
  };

  // Helper to build mirrored L/R station pairs cleanly
  function pairStations(baseId, labelBase, xAbs, y, z, uiXOffset, uiY, opts) {
    const o = opts || {};
    const common = {
      internal: !!o.internal,
      dragMult: o.dragMult !== undefined ? o.dragMult : (o.internal ? 0 : 1.0),
      allowed: o.allowed || ["empty", "aam_1", "agm_1", "bomb_1", "rocket_10"],
      defaultStore: o.defaultStore || "empty",
      baySize: o.baySize || null
    };
    return [
      Object.assign({}, common, {
        id: `${baseId}L`, pair: `${baseId}R`, side: -1,
        label: `L ${labelBase}`, pos: [-xAbs, y, z], ui: [50 - uiXOffset, uiY]
      }),
      Object.assign({}, common, {
        id: `${baseId}R`, pair: `${baseId}L`, side: 1,
        label: `R ${labelBase}`, pos: [xAbs, y, z], ui: [50 + uiXOffset, uiY]
      })
    ];
  }

  function centerStation(id, label, x, y, z, uiX, uiY, opts) {
    const o = opts || {};
    return {
      id, pair: null, side: 0, label,
      internal: !!o.internal,
      dragMult: o.dragMult !== undefined ? o.dragMult : (o.internal ? 0 : 1.0),
      pos: [x, y, z], ui: [uiX, uiY],
      allowed: o.allowed || ["empty", "bomb_1", "agm_1", "fuel_tank"],
      defaultStore: o.defaultStore || "empty",
      baySize: o.baySize || null
    };
  }

  // Authentic per-aircraft hardpoint & internal bay configurations
  const AIRCRAFT_CONFIGS = {
    // 1. K-25SM "Grach" (Su-25SM) — 10 underwing pylons (2 outboard AAM + 8 heavy CAS pylons)
    su25: {
      shape: "attack",
      stations: [
        ...pairStations("W5", "Outboard Rail", 5.65, -0.22, -0.85, 40, 56, {
          allowed: ["empty", "aam_1", "aam_2"], defaultStore: "aam_2"
        }),
        ...pairStations("W4", "Outer Wing", 4.65, -0.32, -0.55, 32, 54, {
          allowed: ["empty", "aam_1", "agm_1", "rocket_10", "rocket_20", "bomb_1"], defaultStore: "rocket_20"
        }),
        ...pairStations("W3", "Mid Wing", 3.65, -0.38, -0.25, 24, 52, {
          allowed: ["empty", "agm_1", "agm_2", "bomb_1", "bomb_2", "rocket_20", "fuel_tank"], defaultStore: "agm_2"
        }),
        ...pairStations("W2", "Inner Wing", 2.65, -0.42, 0.05, 16, 50, {
          allowed: ["empty", "agm_1", "agm_2", "bomb_1", "bomb_2", "rocket_20", "fuel_tank"], defaultStore: "agm_2"
        }),
        ...pairStations("W1", "Root Pylon", 1.65, -0.46, 0.25, 9, 48, {
          allowed: ["empty", "bomb_1", "bomb_2", "agm_1", "fuel_tank"], defaultStore: "bomb_2"
        })
      ],
      presets: {
        default: { name: "Balanced CAS", map: { W5L: "aam_2", W5R: "aam_2", W4L: "rocket_20", W4R: "rocket_20", W3L: "agm_2", W3R: "agm_2", W2L: "agm_2", W2R: "agm_2", W1L: "bomb_2", W1R: "bomb_2" } },
        air_sup: { name: "Self-Escort",  map: { W5L: "aam_2", W5R: "aam_2", W4L: "aam_1", W4R: "aam_1", W3L: "empty", W3R: "empty", W2L: "fuel_tank", W2R: "fuel_tank", W1L: "empty", W1R: "empty" } },
        cas:     { name: "Tank Buster",  map: { W5L: "aam_1", W5R: "aam_1", W4L: "rocket_20", W4R: "rocket_20", W3L: "agm_2", W3R: "agm_2", W2L: "agm_2", W2R: "agm_2", W1L: "bomb_2", W1R: "bomb_2" } },
        anti_ship:{ name: "Heavy Strike",map: { W5L: "aam_1", W5R: "aam_1", W4L: "agm_1", W4R: "agm_1", W3L: "agm_2", W3R: "agm_2", W2L: "bomb_2", W2R: "bomb_2", W1L: "bomb_2", W1R: "bomb_2" } },
        clean:   { name: "Clean (0 Drag)", map: {} }
      }
    },

    // 2. Z-15E "Steppe Eagle" (F-15E Strike Eagle) — 4 wing + 4 low-drag CFT conformal racks + 1 centerline
    f15e: {
      shape: "fighter",
      stations: [
        ...pairStations("W2", "Outer Wing", 4.55, -0.28, -1.05, 36, 56, {
          allowed: ["empty", "aam_1", "aam_2", "rocket_10"], defaultStore: "aam_2"
        }),
        ...pairStations("W1", "Inner Wing", 3.15, -0.38, -0.45, 25, 52, {
          allowed: ["empty", "aam_2", "agm_1", "agm_2", "bomb_1", "bomb_2", "rocket_10", "fuel_tank"], defaultStore: "aam_2"
        }),
        ...pairStations("CFT2", "CFT Aft Rack", 1.55, -0.58, -1.65, 13, 62, {
          dragMult: 0.45, allowed: ["empty", "agm_1", "agm_2", "bomb_1", "bomb_2", "aam_1"], defaultStore: "agm_2"
        }),
        ...pairStations("CFT1", "CFT Fwd Rack", 1.55, -0.58, 0.55, 13, 44, {
          dragMult: 0.45, allowed: ["empty", "agm_1", "bomb_1", "bomb_2", "aam_2"], defaultStore: "bomb_2"
        }),
        centerStation("CL", "Centerline Heavy", 0, -0.68, -0.35, 50, 56, {
          allowed: ["empty", "bomb_2", "agm_2", "fuel_tank"], defaultStore: "fuel_tank"
        })
      ],
      presets: {
        default:  { name: "Multi-Role",     map: { W2L: "aam_2", W2R: "aam_2", W1L: "aam_2", W1R: "aam_2", CFT2L: "agm_2", CFT2R: "agm_2", CFT1L: "bomb_2", CFT1R: "bomb_2", CL: "fuel_tank" } },
        air_sup:  { name: "Air Superiority",map: { W2L: "aam_2", W2R: "aam_2", W1L: "aam_2", W1R: "aam_2", CFT2L: "aam_1", CFT2R: "aam_1", CFT1L: "aam_2", CFT1R: "aam_2", CL: "empty" } },
        cas:      { name: "Strike Eagle",   map: { W2L: "aam_1", W2R: "aam_1", W1L: "rocket_10", W1R: "rocket_10", CFT2L: "agm_2", CFT2R: "agm_2", CFT1L: "bomb_2", CFT1R: "bomb_2", CL: "bomb_2" } },
        anti_ship:{ name: "Maritime Strike",map: { W2L: "aam_2", W2R: "aam_2", W1L: "agm_2", W1R: "agm_2", CFT2L: "agm_2", CFT2R: "agm_2", CFT1L: "agm_1", CFT1R: "agm_1", CL: "fuel_tank" } },
        clean:    { name: "Clean (0 Drag)", map: {} }
      }
    },

    // 3. K-34 "Utkonos" (Su-34 Fullback) — 10 heavy stations (2 wingtip + 6 wing + 2 tandem centerline)
    su34: {
      shape: "fighter",
      stations: [
        ...pairStations("WT", "Wingtip AAM", 6.25, -0.18, -2.45, 42, 62, {
          allowed: ["empty", "aam_1", "aam_2"], defaultStore: "aam_2"
        }),
        ...pairStations("W3", "Outer Wing", 4.75, -0.32, -1.65, 32, 58, {
          allowed: ["empty", "aam_1", "aam_2", "agm_1", "rocket_20", "bomb_1"], defaultStore: "rocket_20"
        }),
        ...pairStations("W2", "Mid Wing", 3.45, -0.40, -0.95, 23, 54, {
          allowed: ["empty", "agm_1", "agm_2", "bomb_1", "bomb_2", "rocket_20", "fuel_tank"], defaultStore: "agm_2"
        }),
        ...pairStations("W1", "Inner Wing", 2.15, -0.46, -0.25, 14, 50, {
          allowed: ["empty", "agm_2", "bomb_2", "fuel_tank"], defaultStore: "agm_2"
        }),
        centerStation("CL1", "Centerline Fwd", 0, -0.72, 0.85, 50, 44, {
          allowed: ["empty", "bomb_2", "agm_2", "fuel_tank"], defaultStore: "bomb_2"
        }),
        centerStation("CL2", "Centerline Aft", 0, -0.72, -2.15, 50, 64, {
          allowed: ["empty", "bomb_2", "agm_2", "aam_2"], defaultStore: "bomb_2"
        })
      ],
      presets: {
        default:  { name: "Fullback Strike",map: { WTL: "aam_2", WTR: "aam_2", W3L: "rocket_20", W3R: "rocket_20", W2L: "agm_2", W2R: "agm_2", W1L: "agm_2", W1R: "agm_2", CL1: "bomb_2", CL2: "bomb_2" } },
        air_sup:  { name: "Long-Range CAP", map: { WTL: "aam_2", WTR: "aam_2", W3L: "aam_2", W3R: "aam_2", W2L: "empty", W2R: "empty", W1L: "fuel_tank", W1R: "fuel_tank", CL1: "empty", CL2: "aam_2" } },
        cas:      { name: "Carpet Bomber",  map: { WTL: "aam_1", WTR: "aam_1", W3L: "rocket_20", W3R: "rocket_20", W2L: "bomb_2", W2R: "bomb_2", W1L: "bomb_2", W1R: "bomb_2", CL1: "bomb_2", CL2: "bomb_2" } },
        anti_ship:{ name: "Ship Killer",    map: { WTL: "aam_2", WTR: "aam_2", W3L: "agm_1", W3R: "agm_1", W2L: "agm_2", W2R: "agm_2", W1L: "agm_2", W1R: "agm_2", CL1: "agm_2", CL2: "fuel_tank" } },
        clean:    { name: "Clean (0 Drag)", map: {} }
      }
    },

    // 4. EINHEIT-Sky "Falke-140" Stealth VTOL — 4 ZERO-DRAG INTERNAL BAYS + 4 optional Beast Mode wing pylons
    falke140: {
      shape: "stealth",
      bays: [
        { label: "L/R Side AAM Bays", pos: [-1.15, -0.28, 0.35], size: [0.52, 0.45, 3.2] },
        { label: "R Side AAM Bay",    pos: [1.15, -0.28, 0.35],  size: [0.52, 0.45, 3.2] },
        { label: "Main Internal Bay", pos: [0, -0.42, -0.25],    size: [1.55, 0.52, 4.1] }
      ],
      stations: [
        // Internal Stealth Bays (ZERO DRAG!)
        ...pairStations("IBS", "Side Stealth Bay", 1.12, -0.28, 0.35, 13, 44, {
          internal: true, allowed: ["empty", "aam_1", "aam_2"], defaultStore: "aam_2"
        }),
        ...pairStations("IBM", "Main Internal Bay", 0.46, -0.44, -0.25, 6, 56, {
          internal: true, allowed: ["empty", "aam_2", "agm_1", "agm_2", "bomb_1", "bomb_2"], defaultStore: "agm_2"
        }),
        // External Beast Mode Pylons (default empty for pure stealth!)
        ...pairStations("W1", "Inner Wing (EXT)", 2.75, -0.32, -0.55, 25, 54, {
          allowed: ["empty", "aam_2", "agm_2", "bomb_2", "rocket_10", "fuel_tank"], defaultStore: "empty"
        }),
        ...pairStations("W2", "Outer Wing (EXT)", 4.35, -0.24, -1.25, 37, 60, {
          allowed: ["empty", "aam_1", "aam_2", "agm_1", "rocket_10"], defaultStore: "empty"
        })
      ],
      presets: {
        default:  { name: "Stealth Bay (0 Drag)", map: { IBSL: "aam_2", IBSR: "aam_2", IBML: "agm_2", IBMR: "agm_2" } },
        air_sup:  { name: "Stealth CAP (0 Drag)", map: { IBSL: "aam_2", IBSR: "aam_2", IBML: "aam_2", IBMR: "aam_2" } },
        cas:      { name: "Stealth Strike",       map: { IBSL: "aam_2", IBSR: "aam_2", IBML: "bomb_2", IBMR: "bomb_2" } },
        anti_ship:{ name: "Beast Anti-Ship",      map: { IBSL: "aam_2", IBSR: "aam_2", IBML: "agm_2", IBMR: "agm_2", W1L: "agm_2", W1R: "agm_2", W2L: "aam_2", W2R: "aam_2" } },
        beast:    { name: "Beast Mode (Max)",     map: { IBSL: "aam_2", IBSR: "aam_2", IBML: "agm_2", IBMR: "agm_2", W1L: "bomb_2", W1R: "bomb_2", W2L: "rocket_10", W2R: "rocket_10" } },
        clean:    { name: "Clean (0 Drag)",       map: {} }
      }
    },

    // 5. Mehrzweckbomber F-205E "Edelklinge" (Dev Stealth Sovereign) — 6 ZERO-DRAG INTERNAL BAYS + 4 Beast Mode wing pylons
    f205e: {
      shape: "stealth",
      bays: [
        { label: "L Side AAM Bay",     pos: [-1.45, -0.25, 1.0],  size: [0.58, 0.48, 3.8] },
        { label: "R Side AAM Bay",     pos: [1.45, -0.25, 1.0],   size: [0.58, 0.48, 3.8] },
        { label: "Main Ventral Bay",   pos: [0, -0.45, -0.35],    size: [2.10, 0.62, 5.4] }
      ],
      stations: [
        // 6 Internal Stealth Bays (ZERO DRAG!)
        ...pairStations("IBS", "Side AAM Bay", 1.42, -0.26, 1.0, 14, 40, {
          internal: true, allowed: ["empty", "aam_2", "aam_4"], defaultStore: "aam_4"
        }),
        ...pairStations("IBF", "Main Bay Fwd", 0.58, -0.46, 0.95, 6, 48, {
          internal: true, allowed: ["empty", "aam_4", "agm_2", "agm_4", "bomb_2"], defaultStore: "agm_4"
        }),
        ...pairStations("IBA", "Main Bay Aft", 0.58, -0.46, -1.65, 6, 62, {
          internal: true, allowed: ["empty", "aam_4", "agm_4", "bomb_2", "rocket_20"], defaultStore: "bomb_2"
        }),
        // 4 External Beast Mode Pylons (default empty for pure Mach 2.4 stealth!)
        ...pairStations("W1", "Inner Wing (EXT)", 3.35, -0.32, -0.85, 26, 55, {
          allowed: ["empty", "aam_4", "agm_4", "bomb_2", "rocket_20", "fuel_tank"], defaultStore: "empty"
        }),
        ...pairStations("W2", "Outer Wing (EXT)", 5.25, -0.22, -1.85, 39, 63, {
          allowed: ["empty", "aam_2", "aam_4", "agm_2", "rocket_20"], defaultStore: "empty"
        })
      ],
      presets: {
        default:  { name: "Stealth Sovereign (0 Drag)", map: { IBSL: "aam_4", IBSR: "aam_4", IBFL: "agm_4", IBFR: "agm_4", IBAL: "bomb_2", IBAR: "bomb_2" } },
        air_sup:  { name: "Stealth Interceptor",        map: { IBSL: "aam_4", IBSR: "aam_4", IBFL: "aam_4", IBFR: "aam_4", IBAL: "aam_4", IBAR: "aam_4" } },
        cas:      { name: "Deep Strike Bay",            map: { IBSL: "aam_2", IBSR: "aam_2", IBFL: "agm_4", IBFR: "agm_4", IBAL: "bomb_2", IBAR: "bomb_2" } },
        anti_ship:{ name: "Fleet Eraser",               map: { IBSL: "aam_4", IBSR: "aam_4", IBFL: "agm_4", IBFR: "agm_4", IBAL: "agm_4", IBAR: "agm_4", W1L: "agm_4", W1R: "agm_4" } },
        beast:    { name: "Full Beast Overload",        map: { IBSL: "aam_4", IBSR: "aam_4", IBFL: "agm_4", IBFR: "agm_4", IBAL: "bomb_2", IBAR: "bomb_2", W1L: "agm_4", W1R: "agm_4", W2L: "rocket_20", W2R: "rocket_20" } },
        clean:    { name: "Clean (0 Drag)",             map: {} }
      }
    },

    // 6. Oblast M-24P "Krokodil" (Mi-24P) — 6 stub-wing stations
    mi24: {
      shape: "heli",
      stations: [
        ...pairStations("S3", "Wingtip ATGM", 3.25, 0.25, 0.45, 36, 48, {
          allowed: ["empty", "agm_2", "agm_4", "aam_2"], defaultStore: "agm_4"
        }),
        ...pairStations("S2", "Outer Stub", 2.45, 0.15, 0.55, 25, 50, {
          allowed: ["empty", "rocket_20", "rocket_10", "aam_2", "agm_2", "bomb_1"], defaultStore: "rocket_20"
        }),
        ...pairStations("S1", "Inner Stub", 1.65, 0.10, 0.65, 15, 52, {
          allowed: ["empty", "bomb_2", "bomb_1", "rocket_20", "agm_2", "fuel_tank"], defaultStore: "bomb_2"
        })
      ],
      presets: {
        default:  { name: "Gunship Standard", map: { S3L: "agm_4", S3R: "agm_4", S2L: "rocket_20", S2R: "rocket_20", S1L: "bomb_2", S1R: "bomb_2" } },
        air_sup:  { name: "Anti-Heli Escort", map: { S3L: "aam_2", S3R: "aam_2", S2L: "aam_2", S2R: "aam_2", S1L: "rocket_10", S1R: "rocket_10" } },
        cas:      { name: "Rocket Barrage",   map: { S3L: "agm_4", S3R: "agm_4", S2L: "rocket_20", S2R: "rocket_20", S1L: "rocket_20", S1R: "rocket_20" } },
        anti_ship:{ name: "Tank/Boat Hunter", map: { S3L: "agm_4", S3R: "agm_4", S2L: "agm_2", S2R: "agm_2", S1L: "bomb_2", S1R: "bomb_2" } },
        clean:    { name: "Clean Transport",  map: {} }
      }
    },

    // 7. Z-60 "Nighthawk Sovereign" (UH-60 Gunship) — 4 ESSS stub-wing stations
    uh60_zolotoy: {
      shape: "heli",
      stations: [
        ...pairStations("E2", "Outer ESSS", 2.85, 0.22, 0.85, 32, 48, {
          allowed: ["empty", "aam_2", "agm_4", "rocket_10"], defaultStore: "agm_4"
        }),
        ...pairStations("E1", "Inner ESSS", 1.85, 0.16, 0.95, 19, 50, {
          allowed: ["empty", "rocket_10", "rocket_20", "agm_4", "aam_2", "fuel_tank"], defaultStore: "rocket_20"
        })
      ],
      presets: {
        default:  { name: "Task Force",      map: { E2L: "agm_4", E2R: "agm_4", E1L: "rocket_20", E1R: "rocket_20" } },
        air_sup:  { name: "Air Intercept",   map: { E2L: "aam_2", E2R: "aam_2", E1L: "aam_2", E1R: "aam_2" } },
        cas:      { name: "Fire Support",    map: { E2L: "rocket_10", E2R: "rocket_10", E1L: "rocket_20", E1R: "rocket_20" } },
        anti_ship:{ name: "Full ATGM",       map: { E2L: "agm_4", E2R: "agm_4", E1L: "agm_4", E1R: "agm_4" } },
        clean:    { name: "Clean Insertion", map: {} }
      }
    },

    // 8. Directive K-52M "Kaiman" (Dev Coaxial Gunship) — 6 stealth stub-wing stations
    ka52_dev: {
      shape: "heli",
      stations: [
        ...pairStations("K3", "Wingtip AAM", 3.55, 0.18, 0.15, 38, 48, {
          allowed: ["empty", "aam_2", "aam_4", "agm_4"], defaultStore: "aam_4"
        }),
        ...pairStations("K2", "Outer Stub", 2.65, 0.10, 0.25, 26, 50, {
          allowed: ["empty", "agm_4", "rocket_20", "aam_2"], defaultStore: "agm_4"
        }),
        ...pairStations("K1", "Inner Stub", 1.75, 0.04, 0.35, 15, 52, {
          allowed: ["empty", "agm_4", "bomb_2", "rocket_20", "fuel_tank"], defaultStore: "rocket_20"
        })
      ],
      presets: {
        default:  { name: "Kaiman Apex",    map: { K3L: "aam_4", K3R: "aam_4", K2L: "agm_4", K2R: "agm_4", K1L: "rocket_20", K1R: "rocket_20" } },
        air_sup:  { name: "Heli Hunter",    map: { K3L: "aam_4", K3R: "aam_4", K2L: "aam_2", K2R: "aam_2", K1L: "agm_4", K1R: "agm_4" } },
        cas:      { name: "Armor Shredder", map: { K3L: "agm_4", K3R: "agm_4", K2L: "agm_4", K2R: "agm_4", K1L: "rocket_20", K1R: "rocket_20" } },
        anti_ship:{ name: "Heavy Strike",   map: { K3L: "aam_2", K3R: "aam_2", K2L: "agm_4", K2R: "agm_4", K1L: "bomb_2", K1R: "bomb_2" } },
        clean:    { name: "Clean Recon",    map: {} }
      }
    },

    // 9. AN-225V "Valkyrie" Heavy Gunship — 4 INTERNAL ROTARY BOMB/MISSILE BAYS + 4 Heavy Wing Pylons
    an225_mil: {
      shape: "heavy",
      bays: [
        { label: "Fwd Internal Rotary Bay", pos: [0, -1.65, 9.5],  size: [4.2, 1.8, 12.0] },
        { label: "Aft Internal Rotary Bay", pos: [0, -1.65, -4.5], size: [4.2, 1.8, 12.0] }
      ],
      stations: [
        ...pairStations("IBF", "Fwd Rotary Bay", 1.35, -1.65, 9.5, 10, 40, {
          internal: true, allowed: ["empty", "agm_4", "bomb_2", "aam_4"], defaultStore: "agm_4"
        }),
        ...pairStations("IBA", "Aft Rotary Bay", 1.35, -1.65, -4.5, 10, 58, {
          internal: true, allowed: ["empty", "agm_4", "bomb_2", "aam_4"], defaultStore: "bomb_2"
        }),
        ...pairStations("W1", "Inner Wing", 14.5, -1.25, 2.5, 26, 48, {
          allowed: ["empty", "agm_4", "bomb_2", "aam_4", "rocket_20"], defaultStore: "agm_4"
        }),
        ...pairStations("W2", "Outer Wing", 24.5, -1.45, -1.5, 40, 54, {
          allowed: ["empty", "aam_4", "agm_4", "rocket_20"], defaultStore: "aam_4"
        })
      ],
      presets: {
        default:  { name: "Sky Fortress",  map: { IBFL: "agm_4", IBFR: "agm_4", IBAL: "bomb_2", IBAR: "bomb_2", W1L: "agm_4", W1R: "agm_4", W2L: "aam_4", W2R: "aam_4" } },
        air_sup:  { name: "Missile Truck", map: { IBFL: "aam_4", IBFR: "aam_4", IBAL: "aam_4", IBAR: "aam_4", W1L: "aam_4", W1R: "aam_4", W2L: "aam_4", W2R: "aam_4" } },
        cas:      { name: "Heavy Bomber",  map: { IBFL: "bomb_2", IBFR: "bomb_2", IBAL: "bomb_2", IBAR: "bomb_2", W1L: "bomb_2", W1R: "bomb_2", W2L: "rocket_20", W2R: "rocket_20" } },
        anti_ship:{ name: "Fleet Killer",  map: { IBFL: "agm_4", IBFR: "agm_4", IBAL: "agm_4", IBAR: "agm_4", W1L: "agm_4", W1R: "agm_4", W2L: "agm_4", W2R: "agm_4" } },
        clean:    { name: "Clean Ferry",   map: {} }
      }
    }
  };

  // Shared geometries & materials for 3D external ordnance + X-Ray bays/missiles
  let _sharedAssets = null;
  function getSharedAssets() {
    if (_sharedAssets || typeof THREE === "undefined") return _sharedAssets;
    _sharedAssets = {
      // Exterior materials
      matPylon:  new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.45 }),
      matAam:    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.35 }),
      matAgm:    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.42, metalness: 0.4 }),
      matBomb:   new THREE.MeshStandardMaterial({ color: 0x3f4f3c, roughness: 0.62, metalness: 0.3 }),
      matPod:    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.48, metalness: 0.55 }),
      matTank:   new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.45, metalness: 0.4 }),

      // X-Ray materials (visible inside internalGroup when [X] X-Ray is active!)
      matXBay:   new THREE.MeshStandardMaterial({
        color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.45,
        transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide
      }),
      matXBayFrame: new THREE.MeshBasicMaterial({ color: 0x22d3ee, wireframe: true, transparent: true, opacity: 0.55 }),
      matXAam:   new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.72, roughness: 0.3, metalness: 0.2 }),
      matXAgm:   new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xc2410c, emissiveIntensity: 0.75, roughness: 0.3, metalness: 0.2 }),
      matXBomb:  new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xa16207, emissiveIntensity: 0.72, roughness: 0.3, metalness: 0.2 }),
      matXPod:   new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xb91c1c, emissiveIntensity: 0.72, roughness: 0.3, metalness: 0.2 }),
      matXTank:  new THREE.MeshStandardMaterial({ color: 0x2de08b, emissive: 0x059669, emissiveIntensity: 0.62, roughness: 0.3, metalness: 0.2 }),

      // Shared geometries
      geoUnitBox: new THREE.BoxGeometry(1, 1, 1),
      geoPylon:  new THREE.BoxGeometry(0.11, 0.28, 1.35),
      geoAam:    new THREE.CylinderGeometry(0.065, 0.072, 2.35, 8),
      geoAgm:    new THREE.CylinderGeometry(0.125, 0.135, 2.85, 8),
      geoBomb:   new THREE.CylinderGeometry(0.175, 0.165, 2.15, 10),
      geoPod:    new THREE.CylinderGeometry(0.20, 0.20, 1.85, 10),
      geoTank:   new THREE.CylinderGeometry(0.26, 0.24, 3.25, 12)
    };
    // Rotate cylinders along Z (forward axis of planes)
    _sharedAssets.geoAam.rotateX(Math.PI * 0.5);
    _sharedAssets.geoAgm.rotateX(Math.PI * 0.5);
    _sharedAssets.geoBomb.rotateX(Math.PI * 0.5);
    _sharedAssets.geoPod.rotateX(Math.PI * 0.5);
    _sharedAssets.geoTank.rotateX(Math.PI * 0.5);
    // Tag all shared assets so _disposePlaneMesh & SilhouetteCache never dispose them!
    for (const k in _sharedAssets) {
      const obj = _sharedAssets[k];
      if (obj) {
        if (!obj.userData) obj.userData = {};
        obj.userData.shared = true;
      }
    }
    return _sharedAssets;
  }

  function buildStoreUnitMesh(kind, isXray) {
    const a = getSharedAssets();
    if (!a) return null;
    if (kind === "AAM") {
      return new THREE.Mesh(a.geoAam, isXray ? a.matXAam : a.matAam);
    }
    if (kind === "AGM") {
      return new THREE.Mesh(a.geoAgm, isXray ? a.matXAgm : a.matAgm);
    }
    if (kind === "BOMB") {
      return new THREE.Mesh(a.geoBomb, isXray ? a.matXBomb : a.matBomb);
    }
    if (kind === "ROCKET") {
      return new THREE.Mesh(a.geoPod, isXray ? a.matXPod : a.matPod);
    }
    if (kind === "FUEL") {
      return new THREE.Mesh(a.geoTank, isXray ? a.matXTank : a.matTank);
    }
    return null;
  }

  function getUnitOffsets(storeId) {
    if (storeId === "aam_2" || storeId === "agm_2" || storeId === "bomb_2") {
      return [[-0.22, -0.14, 0], [0.22, -0.14, 0]];
    }
    if (storeId === "aam_4" || storeId === "agm_4") {
      return [[-0.22, -0.06, 0.12], [0.22, -0.06, 0.12], [-0.22, -0.26, -0.12], [0.22, -0.26, -0.12]];
    }
    return [[0, -0.18, 0]];
  }

  KK.PlaneHardpoints = {
    STORES,
    AIRCRAFT_CONFIGS,

    hasHardpoints(planeId) {
      return !!AIRCRAFT_CONFIGS[planeId];
    },

    getConfig(planeId) {
      return AIRCRAFT_CONFIGS[planeId] || null;
    },

    getDefaultMap(planeId) {
      const cfg = AIRCRAFT_CONFIGS[planeId];
      if (!cfg) return {};
      if (cfg.presets && cfg.presets.default && cfg.presets.default.map) {
        return Object.assign({}, cfg.presets.default.map);
      }
      const map = {};
      for (let i = 0; i < cfg.stations.length; i++) {
        map[cfg.stations[i].id] = cfg.stations[i].defaultStore || "empty";
      }
      return map;
    },

    getSavedLoadout(game, planeId) {
      const cfg = AIRCRAFT_CONFIGS[planeId];
      if (!cfg) return {};
      const saved = game && game.planeLoadouts && game.planeLoadouts[planeId];
      const base = this.getDefaultMap(planeId);
      if (!saved || typeof saved !== "object") return base;
      const out = {};
      for (let i = 0; i < cfg.stations.length; i++) {
        const st = cfg.stations[i];
        const v = saved[st.id];
        out[st.id] = (v && STORES[v] && st.allowed.includes(v)) ? v : "empty";
      }
      return out;
    },

    setSavedLoadout(game, planeId, map) {
      if (!game) return;
      if (!game.planeLoadouts) game.planeLoadouts = {};
      game.planeLoadouts[planeId] = Object.assign({}, map);
      if (game.saveProgress) game.saveProgress();
      // Live-update any parked/spawned plane of this type on the tarmac
      if (game.planes && Array.isArray(game.planes.spawnedPlanes)) {
        for (let i = 0; i < game.planes.spawnedPlanes.length; i++) {
          const p = game.planes.spawnedPlanes[i];
          if (p && p.id === planeId && p.onGround) {
            this.initPlaneLoadout(p, game);
          }
        }
      }
    },

    applyPreset(game, planeId, presetId) {
      const cfg = AIRCRAFT_CONFIGS[planeId];
      if (!cfg || !cfg.presets || !cfg.presets[presetId]) return null;
      const pMap = cfg.presets[presetId].map || {};
      const out = {};
      for (let i = 0; i < cfg.stations.length; i++) {
        const st = cfg.stations[i];
        out[st.id] = (pMap[st.id] && STORES[pMap[st.id]]) ? pMap[st.id] : "empty";
      }
      this.setSavedLoadout(game, planeId, out);
      return out;
    },

    computeLoadoutStats(planeId, loadoutMap) {
      const cfg = AIRCRAFT_CONFIGS[planeId];
      const res = {
        ammoAAM: 0, ammoAGM: 0, ammoBombs: 0, ammoRockets: 0,
        fuelBonus: 0, massKg: 0, externalDrag: 0,
        internalLoaded: 0, externalLoaded: 0, totalStations: cfg ? cfg.stations.length : 0,
        hasInternalBays: !!(cfg && cfg.stations.some((s) => s.internal))
      };
      if (!cfg) return res;
      for (let i = 0; i < cfg.stations.length; i++) {
        const st = cfg.stations[i];
        const sid = (loadoutMap && loadoutMap[st.id]) || "empty";
        const store = STORES[sid] || STORES.empty;
        if (store.id === "empty") continue;
        if (store.kind === "AAM") res.ammoAAM += store.rounds;
        else if (store.kind === "AGM") res.ammoAGM += store.rounds;
        else if (store.kind === "BOMB") res.ammoBombs += store.rounds;
        else if (store.kind === "ROCKET") res.ammoRockets += store.rounds;
        else if (store.kind === "FUEL") res.fuelBonus += (store.fuelBonus || 0);
        res.massKg += store.massKg || 0;
        const dMult = st.internal ? 0 : (st.dragMult !== undefined ? st.dragMult : 1.0);
        res.externalDrag += (store.drag || 0) * dMult;
        if (st.internal) res.internalLoaded++;
        else res.externalLoaded++;
      }
      return res;
    },

    // Initialize runtime hardpoints on a spawned/rearmed plane
    initPlaneLoadout(plane, game) {
      if (!plane) return false;
      const cfg = AIRCRAFT_CONFIGS[plane.id];
      if (!cfg) return false;
      const map = this.getSavedLoadout(game, plane.id);
      const list = [];
      let fuelBonus = 0;
      for (let i = 0; i < cfg.stations.length; i++) {
        const st = cfg.stations[i];
        const sid = map[st.id] || "empty";
        const store = STORES[sid] || STORES.empty;
        if (store.kind === "FUEL") fuelBonus += (store.fuelBonus || 0);
        list.push({
          id: st.id,
          label: st.label,
          side: st.side || 0,
          internal: !!st.internal,
          dragMult: st.internal ? 0 : (st.dragMult !== undefined ? st.dragMult : 1.0),
          pos: st.pos.slice(),
          storeId: store.id,
          kind: store.kind,
          rounds: store.rounds || 0,
          maxRounds: store.rounds || 0,
          massKg: store.massKg || 0,
          drag: store.drag || 0
        });
      }
      plane.hardpoints = list;
      plane._hpFireToggle = 0;
      const baseFuel = (plane.spec && plane.spec.fuelCapacity) || 2400;
      plane.fuelCapacity = baseFuel + fuelBonus;
      if (plane.fuel === undefined || plane.onGround) {
        plane.fuel = plane.fuelCapacity;
      } else {
        plane.fuel = Math.min(plane.fuel, plane.fuelCapacity);
      }
      this.recomputePlaneRuntime(plane);
      this.syncPlaneOrdnanceVisuals(plane);
      return true;
    },

    recomputePlaneRuntime(plane) {
      if (!plane || !Array.isArray(plane.hardpoints)) return;
      let aam = 0, agm = 0, bmb = 0, rkt = 0, mass = 0, drag = 0;
      for (let i = 0; i < plane.hardpoints.length; i++) {
        const hp = plane.hardpoints[i];
        if (hp.kind === "AAM") aam += hp.rounds;
        else if (hp.kind === "AGM") agm += hp.rounds;
        else if (hp.kind === "BOMB") bmb += hp.rounds;
        else if (hp.kind === "ROCKET") rkt += hp.rounds;
        if (hp.kind === "FUEL") {
          mass += hp.massKg * 0.65;
          drag += hp.drag * hp.dragMult;
        } else if (hp.rounds > 0) {
          const frac = hp.maxRounds > 0 ? (hp.rounds / hp.maxRounds) : 0;
          // Rocket pods retain pod housing drag/weight even when partially fired
          if (hp.kind === "ROCKET") {
            mass += hp.massKg * (0.35 + 0.65 * frac);
            drag += hp.drag * hp.dragMult;
          } else {
            mass += hp.massKg * frac;
            drag += hp.drag * hp.dragMult * (0.2 + 0.8 * frac);
          }
        }
      }
      plane.ammoAAM = aam;
      plane.ammoAGM = agm;
      plane.ammoBombs = bmb;
      plane.ammoRockets = rkt;
      plane.ammoOrdnance = aam + agm;
      plane.ordnanceMassKg = Math.round(mass);
      plane.ordnanceDrag = +drag.toFixed(4);
    },

    // Consume 1 round of `kind` ("AAM" | "AGM" | "BOMB" | "ROCKET"), preferring external pylons first
    // (shedding drag!), alternating L/R sides for balance, and updating 3D + X-Ray visuals.
    consumeOrdnance(plane, kind) {
      if (!plane || !Array.isArray(plane.hardpoints)) return null;
      const wantSide = (plane._hpFireToggle % 2 === 0) ? -1 : 1;
      let best = null;
      let bestScore = -1e9;
      for (let i = 0; i < plane.hardpoints.length; i++) {
        const hp = plane.hardpoints[i];
        if (hp.kind !== kind || hp.rounds <= 0) continue;
        // Prefer external over internal (shed drag first), then alternating L/R, then higher rounds
        let score = (hp.internal ? 0 : 100) + (hp.side === wantSide ? 20 : 0) + hp.rounds * 2;
        if (score > bestScore) {
          bestScore = score;
          best = hp;
        }
      }
      if (!best) return null;
      plane._hpFireToggle = (plane._hpFireToggle || 0) + 1;
      best.rounds = Math.max(0, best.rounds - 1);
      this.recomputePlaneRuntime(plane);
      this.updateStationVisualState(plane, best);
      return best;
    },

    // Update visibility of individual missile/bomb meshes on a single station (zero allocations!)
    updateStationVisualState(plane, hp) {
      if (!plane || !plane._hpVisMap || !hp) return;
      const vis = plane._hpVisMap[hp.id];
      if (!vis) return;
      const updateGroup = (units) => {
        if (!units || units.length === 0) return;
        if (hp.kind === "ROCKET") {
          // Pod stays mounted; dim/hide only if completely empty on X-Ray or keep pod shell
          for (let k = 0; k < units.length; k++) units[k].visible = true;
        } else {
          for (let k = 0; k < units.length; k++) {
            units[k].visible = (k < hp.rounds);
          }
        }
      };
      updateGroup(vis.extUnits);
      updateGroup(vis.xrayUnits);
    },

    // Build / rebuild 3D external pylon stores + X-Ray weapons bays & ordnance meshes
    syncPlaneOrdnanceVisuals(plane) {
      if (!plane || !plane.mesh || !plane.mesh.userData || typeof THREE === "undefined") return;
      const cfg = AIRCRAFT_CONFIGS[plane.id];
      if (!cfg || !Array.isArray(plane.hardpoints)) return;
      const ud = plane.mesh.userData;
      const extParent = ud.exteriorGroup || plane.mesh;
      const xrayParent = ud.internalGroup || null;
      const a = getSharedAssets();
      if (!a) return;

      // Remove previous hardpoint groups cleanly
      if (plane._extOrdnanceGrp && plane._extOrdnanceGrp.parent) {
        plane._extOrdnanceGrp.parent.remove(plane._extOrdnanceGrp);
      }
      if (plane._xrayOrdnanceGrp && plane._xrayOrdnanceGrp.parent) {
        plane._xrayOrdnanceGrp.parent.remove(plane._xrayOrdnanceGrp);
      }

      const extGrp = new THREE.Group();
      extGrp.name = "hardpoint_ordnance_ext";
      const xrayGrp = new THREE.Group();
      xrayGrp.name = "hardpoint_ordnance_xray";
      const visMap = {};

      // 1. Render glowing X-Ray Internal Weapons Bay housings for stealth / bomber planes!
      if (xrayParent && Array.isArray(cfg.bays)) {
        for (let bi = 0; bi < cfg.bays.length; bi++) {
          const b = cfg.bays[bi];
          const bBox = new THREE.Mesh(a.geoUnitBox, a.matXBay);
          bBox.position.set(b.pos[0], b.pos[1], b.pos[2]);
          bBox.scale.set(b.size[0], b.size[1], b.size[2]);
          xrayGrp.add(bBox);
          const bWire = new THREE.Mesh(a.geoUnitBox, a.matXBayFrame);
          bWire.position.set(b.pos[0], b.pos[1], b.pos[2]);
          bWire.scale.set(b.size[0], b.size[1], b.size[2]);
          xrayGrp.add(bWire);
        }
      }

      // 2. Render each loaded station's 3D stores (external underwing + X-Ray internal & external)
      for (let i = 0; i < plane.hardpoints.length; i++) {
        const hp = plane.hardpoints[i];
        if (hp.storeId === "empty") continue;
        const offsets = getUnitOffsets(hp.storeId);
        const extUnits = [];
        const xrayUnits = [];

        // External pylon adapter + visible stores for non-internal stations
        if (!hp.internal) {
          const stGrp = new THREE.Group();
          stGrp.position.set(hp.pos[0], hp.pos[1], hp.pos[2]);
          const pylon = new THREE.Mesh(a.geoPylon, a.matPylon);
          pylon.position.y = 0.04;
          stGrp.add(pylon);
          for (let k = 0; k < offsets.length; k++) {
            const um = buildStoreUnitMesh(hp.kind, false);
            if (!um) continue;
            um.position.set(offsets[k][0], offsets[k][1], offsets[k][2]);
            um.visible = (hp.kind === "FUEL" || hp.kind === "ROCKET" || k < hp.rounds);
            stGrp.add(um);
            extUnits.push(um);
          }
          extGrp.add(stGrp);
        }

        // X-Ray ordnance meshes (BOTH internal bay missiles/bombs AND external stores!)
        if (xrayParent) {
          const xStGrp = new THREE.Group();
          xStGrp.position.set(hp.pos[0], hp.pos[1], hp.pos[2]);
          for (let k = 0; k < offsets.length; k++) {
            const xm = buildStoreUnitMesh(hp.kind, true);
            if (!xm) continue;
            xm.position.set(offsets[k][0], offsets[k][1], offsets[k][2]);
            xm.visible = (hp.kind === "FUEL" || hp.kind === "ROCKET" || k < hp.rounds);
            xStGrp.add(xm);
            xrayUnits.push(xm);
          }
          xrayGrp.add(xStGrp);
        }

        visMap[hp.id] = { extUnits, xrayUnits };
      }

      extParent.add(extGrp);
      if (xrayParent) xrayParent.add(xrayGrp);
      plane._extOrdnanceGrp = extGrp;
      plane._xrayOrdnanceGrp = xrayGrp;
      plane._hpVisMap = visMap;
    }
  };
})();
