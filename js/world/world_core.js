// ============================================================================
// js/world.js (v6) — Zero-Leak Shared Geometries, Red Sands Desert Biome,
// Collidable Trees & Rocks, 7 3D Landmarks & Driveable Stunt Ramps!
// ============================================================================
window.KK = window.KK || {};

// Compact surface-code lookup tables for per-vertex baked chunk metadata
const KK_SURFACE_NAMES = [
  "grass",       // 0
  "asphalt",     // 1
  "race_tarmac", // 2
  "tarmac_line", // 3
  "kerb",        // 4
  "gravel",      // 5
  "shale",       // 6
  "bad_road",    // 7
  "mud",         // 8
  "sand",        // 9
  "snow",        // 10
  "volcanic",    // 11
  "rock",        // 12
  "wood",        // 13
  "pavement",    // 14
  "sidewalk"     // 15
];
const KK_SURFACE_TO_CODE = {
  grass: 0,
  asphalt: 1,
  race_tarmac: 2,
  tarmac_line: 3,
  kerb: 4,
  gravel: 5,
  shale: 6,
  bad_road: 7,
  mud: 8,
  sand: 9,
  snow: 10,
  volcanic: 11,
  rock: 12,
  wood: 13,
  pavement: 14,
  sidewalk: 15
};

KK.World = class World {
  constructor(scene, seed = 404911, deferred = false) {
    this.scene = scene;
    // IMMUTABLE terrain seed — NEVER changes mid-session so terrain meshes & physics NEVER desync!
    this.terrainSeed = 404911;
    this.seed = this.terrainSeed;
    this.bridgeRngSeed = seed || 404911;
    this.originX = 0;
    this.originZ = 0;

    this.rootGroup = new THREE.Group();
    this.scene.add(this.rootGroup);

    this.chunks = new Map();
    this._chunkIntMap = new Map();
    this._chunkGeoPool = [];
    this._chunkQueue = [];
    this._activeChunkBuild = null;
    this._activeRoadSegs = null;
    this._inChunkBuild = false;
    this._chunkNeeded = new Set();
    this._oceanTex = null;
    this.bridgeMeshes = new Map();
    this.townGroups = new Map();
    this.settlementAnims = [];
    this.townNightLights = [];
    this.landmarkGroups = new Map();
    this.waterMeshes = [];
    this.roadSegments = [];
    this._roadGrid = null;
    this._roadGridCell = 500;
    this._rQueryStamp = 0;
    this.riverSegments = [];
    this._riverGrid = null;
    this._riverGridCell = 500;
    this.winchTrees = [];
    this.activeColliders = []; // Collidable trees, rocks, cacti & landmark pillars!
    this.buildingColliders = []; // v15.0.1 Solid collidable boxes for ALL buildings, houses, skyscrapers, ports & reactor walls!
    this._buildingGrid = null;
    this._buildingGridCell = 200;
    this._bQueryStamp = 0;
    this._nearbyBuildingsScratch = [];
    this._emptyArray = Object.freeze([]);
    this._oceanBiome = Object.freeze({
      mountains: 0, taiga: 0, desert: 0, volcanic: 0, rust: 0,
      tropical: 0, savanna: 0, arctic: 0, radioactive: 0, ocean: 1.0
    });
    // Zero-GC scratch objects for internal terrain helpers
    this._islOut = { mask: 0, island: null };
    this._islNatOut = { mask: 0, island: null };
    this._roadOut = { dist: 999999, seg: null, cx: 0, cz: 0 };
    this._riverOut = { dist: 999999, seg: null, cx: 0, cz: 0, waterY: -9999 };
    this._fordOut = { blend: 0, depth: 4.5, ford: null };
    this._craterOut = { off: 0, scorch: 0 };
    this.tramState = null;       // Working Zolotoy City Electric Tram!
    this.metroState = null;      // Elevated Driverless Zolotoy Metro!
    this.cityOverpasses = [];    // Elevated driveable city overpass bridges!
    this.surfaceDecks = [];      // Unified multi-level driveable/walkable decks (slabs, curved ramps, spirals!)
    this._surfaceDeckGrid = null;
    this._surfaceDeckGridCell = 120;
    this._sdQueryStamp = 0;
    this.tunnels = [];           // World-registered road/mountain tunnels (bore bounds, colliders & overhead clearance)
    this._tunnelGrid = null;
    this._tunnelGridCell = 200;
    this._tQueryStamp = 0;
    this.zolotoyDistrictGroups = []; // Frustum-culled per-district groups + interior streaming groups
    this.zolotoyInteriorGroups = [];
    this.cityFountainGlow = null;
    this._hasDedicatedZolotoyCaller = false;
    this.gpFloodlights = [];     // Stadium floodlights at Krasny-Ring / Zolotoy GP Circuit
    this.megaBridge = null;      // Auto-snapped 6-Lane Ocean Mega-Bridge metadata
    this.megaBridgeGroup = null;
    this._mbSegPool = [];
    this._mbPylonPool = [];
    this._lastMbSegIdx = -999999;
    this._lastMbPylonIdx = -999999;
    this.brokenTrees = new Set();   // Knocked-down tree IDs (synced over LAN!)
    this.fallingTrees = [];         // Active animated toppling trees!
    this.treeMeshMap = new Map();   // treeId -> { mesh, chunkKey }
    this.brokenFences = new Set();  // Smashed roadside fence IDs (synced over LAN!)
    this.fallingFences = [];        // Animated flying/toppling broken fences!
    this.fenceMeshMap = new Map();  // fenceId -> { mesh, chunkKey }
    this.activeFences = [];
    this.milCampPad = null; // legacy alias
    this.secretPads = {};   // { t72, bm21, shilka } -> { x, z, baseH, radius }
    this.craters = [];      // Permanent blast craters: { x, z, r, d }
    this._structureFlattenZones = []; // 200m terrain-flattening zones around every structure
    this._flattenGrid = null;
    this._flattenGridCell = 500;
    this._fQueryStamp = 0;

    if (!deferred) {
      this._initSync();
    }
  }

  _initSync() {
    this._snapPortsToRealShorelines();
    this._initMegaBridge();
    this._buildGpCircuitSegments();
    this._buildRoadNetwork();
    this._buildRiverNetwork();
    this._computeTownAndLandmarkElevations();
    this._initStructureFlattenZones();
    this._initSharedAssets();
    this._buildTowns();
    this._buildBridges();
    this._buildRivers();
    this._buildLandmarks();
    this._buildTarmacDetails();
    this._buildOceanAndFarIslands();
    this._initAviationMacroTerrain();
    this._initMegaBridgeStreamPool();
    this.updateMegaBridgeStream(0, 0);
    this._buildZolotoyMetropolis();
    this._buildOceanPorts();
    this._buildIslandSetpieces();
    this._buildLighthouses();
    this._buildSavannaRefineries();
    this._buildTropikaPaddyfields();
    this._buildTropikaBridgeRuins();
    this._buildMegaBridgeCheckpoints();
    this._buildMainlandGhostCities();
    this._buildSite140SmugglerDock();
    if (this._buildPepelWastelandCity) this._buildPepelWastelandCity();
    this._buildSavannaIronRing();
    this._buildSavannaHighwayInfrastructure();
    this._buildTropikaArchipelagoWorld();
    this._buildAirportsAndAirstrips();
    if (this._buildTunnelSpatialGrid) this._buildTunnelSpatialGrid();
    this._extractBuildingColliders();
    this._ensureAllStructuresFlattened();
    this._initWorldDistanceCulling();
    this.updateChunks(0, 0, true);
  }

  async initAsync(onProgress) {
    const yieldFrame = () => new Promise((r) => requestAnimationFrame(r));
    const report = async (pct, msg) => {
      if (onProgress) onProgress(pct, msg);
      await yieldFrame();
    };
    await report(10, "Survey & road/river network...");
    this._snapPortsToRealShorelines();
    this._initMegaBridge();
    this._buildGpCircuitSegments();
    this._buildRoadNetwork();
    this._buildRiverNetwork();
    this._computeTownAndLandmarkElevations();
    this._initStructureFlattenZones();
    this._initSharedAssets();

    await report(24, "Constructing Oblast towns, bridges & rivers...");
    this._buildTowns();
    this._buildBridges();
    this._buildRivers();
    this._buildLandmarks();
    this._buildTarmacDetails();

    await report(38, "Generating ocean archipelago & mega-bridge...");
    this._buildOceanAndFarIslands();
    this._initAviationMacroTerrain();
    this._initMegaBridgeStreamPool();
    this.updateMegaBridgeStream(0, 0);

    await report(52, "Building Zolotoy City metropolis...");
    this._buildZolotoyMetropolis();

    await report(64, "Constructing ports, refineries & Tropika islands...");
    this._buildOceanPorts();
    this._buildIslandSetpieces();
    this._buildLighthouses();
    this._buildSavannaRefineries();
    this._buildTropikaPaddyfields();
    this._buildTropikaBridgeRuins();
    this._buildMegaBridgeCheckpoints();

    await report(74, "Placing ruins, airstrips & savanna highways...");
    this._buildMainlandGhostCities();
    this._buildSite140SmugglerDock();
    if (this._buildPepelWastelandCity) this._buildPepelWastelandCity();
    this._buildSavannaIronRing();
    this._buildSavannaHighwayInfrastructure();
    this._buildTropikaArchipelagoWorld();
    this._buildAirportsAndAirstrips();

    await report(82, "Baking colliders & initial terrain chunks...");
    if (this._buildTunnelSpatialGrid) this._buildTunnelSpatialGrid();
    this._extractBuildingColliders();
    this._ensureAllStructuresFlattened();
    this._initWorldDistanceCulling();
    this.updateChunks(0, 0, true);
  }

  hash2(ix, iz) {
    let n = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(this.terrainSeed, 1442695041);
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  hashBridge(ix, iz) {
    let n = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(this.bridgeRngSeed, 1442695041);
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  valueNoise(x, z) {
    const ix = Math.floor(x), iz = Math.floor(z);
    const fx = x - ix, fz = z - iz;
    const u = fx * fx * (3 - 2 * fx);
    const v = fz * fz * (3 - 2 * fz);
    const a = this.hash2(ix, iz), b = this.hash2(ix + 1, iz);
    const c = this.hash2(ix, iz + 1), d = this.hash2(ix + 1, iz + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  fbm(x, z, octaves = 4) {
    let val = 0, amp = 0.5, freq = 1.0, norm = 0;
    for (let i = 0; i < octaves; i++) {
      val += this.valueNoise(x * freq, z * freq) * amp;
      norm += amp; amp *= 0.5; freq *= 2.04;
    }
    return val / norm;
  }

  _getIslandInfoInto(gx, gz, out) {
    const islands = KK.ISLANDS || [];
    let bestMask = 0, bestIsl = null;
    for (let i = 0; i < islands.length; i++) {
      const isl = islands[i];
      const dx = (gx - isl.cx) / isl.rx;
      const dz = (gz - isl.cz) / isl.rz;
      const rSq = dx * dx + dz * dz;
      if (rSq > 1.38) continue;
      const r = Math.sqrt(rSq);
      // Organic scalloped coastline noise
      const ang = Math.atan2(dz, dx);
      const coastNoise = (Math.sin(ang * 5.0 + isl.id * 1.7) * 0.055 + Math.cos(ang * 9.0 - isl.id * 2.3) * 0.032 +
        (this.fbm(gx * 0.00018 + isl.id * 3.1, gz * 0.00018 - isl.id * 1.9, 2) - 0.5) * 0.14);
      const effR = r + coastNoise;
      const innerR = (isl.id === 0) ? 0.86 : 0.72;
      const outerR = 1.04;
      let mask = 0;
      if (effR <= innerR) mask = 1.0;
      else if (effR < outerR) {
        const u = 1.0 - (effR - innerR) / (outerR - innerR);
        mask = u * u * (3 - 2 * u);
      }
      if (mask > bestMask) {
        bestMask = mask;
        bestIsl = isl;
      }
    }
    out.mask = bestMask;
    out.island = bestIsl;
    return out;
  }

  getIslandInfo(gx, gz) {
    return this._getIslandInfoInto(gx, gz, { mask: 0, island: null });
  }

  getAirstripInfo(gx, gz) {
    if (!KK.AIRSTRIPS) return null;
    for (let i = 0; i < KK.AIRSTRIPS.length; i++) {
      const a = KK.AIRSTRIPS[i];
      const dx = gx - a.x, dz = gz - a.z;
      const lim = Math.max(a.len * 0.65, 130);
      if (Math.abs(dx) > lim || Math.abs(dz) > lim) continue;
      // Three.js rotation.y = yaw maps local (lx,lz) -> world (lx*c + lz*s, -lx*s + lz*c),
      // so the inverse world -> local transform uses +yaw with (dx*c - dz*s, dx*s + dz*c).
      const yaw = a.yaw || 0;
      const c = Math.cos(yaw), s = Math.sin(yaw);
      const lx = dx * c - dz * s;
      const lz = dx * s + dz * c;
      const halfW = a.width * 0.5, halfL = a.len * 0.5;
      const rwyMarginX = 24, rwyMarginZ = 32;
      let blend = 0;
      // 1. Runway + PAPI + windsock corridor
      const negFlatX = halfW + 15;
      const posFlatX = halfW + 8;
      const flatZ = halfL + 16;
      if (lx > -(negFlatX + rwyMarginX) && lx < (posFlatX + rwyMarginX) && Math.abs(lz) < flatZ + rwyMarginZ) {
        const overX = lx < -negFlatX ? (-negFlatX - lx) : (lx > posFlatX ? (lx - posFlatX) : 0);
        const overZ = Math.max(0, Math.abs(lz) - flatZ);
        const bx = Math.max(0, 1.0 - overX / rwyMarginX);
        const bz = Math.max(0, 1.0 - overZ / rwyMarginZ);
        const b = bx * bz;
        blend = b * b * (3 - 2 * b);
      }
      // 2. Regional airstrip facility apron (Summon Pad at lx=34, Tower at lx=56/lz=-26, Hangar at lx=60)
      if (!a.isInternational) {
        const apMinX = 0, apMaxX = 82, apMinZ = -42, apMaxZ = 28, apBlend = 28;
        if (lx > apMinX - apBlend && lx < apMaxX + apBlend && lz > apMinZ - apBlend && lz < apMaxZ + apBlend) {
          const ox = lx < apMinX ? (apMinX - lx) : (lx > apMaxX ? (lx - apMaxX) : 0);
          const oz = lz < apMinZ ? (apMinZ - lz) : (lz > apMaxZ ? (lz - apMaxZ) : 0);
          const bx = Math.max(0, 1.0 - ox / apBlend);
          const bz = Math.max(0, 1.0 - oz / apBlend);
          const b = bx * bz;
          const apB = b * b * (3 - 2 * b);
          if (apB > blend) blend = apB;
        }
      }
      if (blend > 0.001) {
        const onRunway = (Math.abs(lx) <= halfW && Math.abs(lz) <= halfL);
        const isCenterDash = onRunway && Math.abs(lx) < 0.75 && ((Math.floor((lz + halfL) / 18) % 2) === 0);
        const isEdgeLine = onRunway && Math.abs(Math.abs(lx) - (halfW - 1.1)) < 0.45;
        return { strip: a, blend, onRunway, isLine: isCenterDash || isEdgeLine, targetY: a._baseH };
      }
    }
    return null;
  }

  getBiomeWeights(gx, gz, preIslInfo = null) {
    const islInfo = preIslInfo || this._getIslandInfoInto(gx, gz, this._islOut);
    const isl = islInfo.island;

    // Outer Islands (Tropical Jungle, Golden Savanna, Arctic Glacier, Black Rock Volcanic Fortress)
    if (isl && isl.id !== 0 && islInfo.mask > 0.02) {
      const m = islInfo.mask;
      const isTrop = isl.biome === "tropical" ? m : 0;
      const isSav  = isl.biome === "savanna" ? m : 0;
      const isArc  = isl.biome === "arctic" ? m : 0;
      const isRad  = isl.biome === "radioactive" ? m : 0;
      return {
        mountains: isArc * 0.55,
        taiga: 0,
        desert: 0,
        volcanic: 0,
        rust: 0,
        tropical: isTrop,
        savanna: isSav,
        arctic: isArc,
        radioactive: isRad,
        ocean: 1.0 - m
      };
    }

    // Open Ocean outside all islands
    if (!isl || islInfo.mask <= 0.02) {
      return this._oceanBiome;
    }

    // Island 1: Classic Krasno-Kamenka Mainland (100% original biome math preserved!)
    const mtn = Math.max(0, Math.min(1, (-gz - 2200) / 14000)) * 0.78 +
                Math.max(0, Math.min(1, (-gx - 3000) / 16000)) * 0.35;
    const nearMtnD = Math.hypot(gx + 1450, gz + 1350);
    const nearMtn = Math.max(0, 1 - nearMtnD / 1200) * 0.78;

    const taiga = Math.max(0, Math.min(1, (gx - 900) / 8500)) * (gz < 2400 ? 1.0 : Math.max(0, 1 - (gz - 2400) / 4000));

    const farDesert = Math.max(0, Math.min(1, (gz - 4800) / 8500));
    const nearDesertD = Math.hypot(gx - 2100, gz - 3000);
    const nearDesert = Math.max(0, 1 - nearDesertD / 1750);
    const desert = Math.min(1, Math.max(farDesert, nearDesert));

    const nearVolcD = Math.hypot(gx + 4350, gz - 1300);
    const nearVolc = Math.max(0, 1 - nearVolcD / 2300);
    const farVolc = Math.max(0, Math.min(1, (-gx - 15000) / 14000)) * Math.max(0, 1 - Math.abs(gz - 2000) / 16000);
    const volcanic = Math.min(1, Math.max(nearVolc, farVolc));

    const mountains = Math.min(1, Math.max(mtn, nearMtn)) * (1 - volcanic * 0.8);
    const rust = Math.max(0.08, 1.0 - Math.max(mountains, taiga, desert, volcanic));
    return { mountains, taiga, desert, volcanic, rust, tropical: 0, savanna: 0, arctic: 0, radioactive: 0, ocean: 1.0 - islInfo.mask };
  }

  getBiomeName(gx, gz) {
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const h = this._computeNaturalGroundHeight(gx, gz);
    if (h < seaL) return "Krasno-Kamenka Open Sea";
    const b = this.getBiomeWeights(gx, gz);
    if (b.tropical > 0.35) {
      const isl = this.getIslandInfo(gx, gz).island;
      return (isl && isl.id === 4) ? "Coral Smuggler's Cay (Tropical)" : "Ostrov Tropika (Tropical Jungle)";
    }
    if (b.savanna > 0.35) return "Zolotoy Steppe (Golden Savanna)";
    if (b.radioactive > 0.35) return "Site-140 Radioactive Exclusion Zone";
    if (b.arctic > 0.35) return "Severnyy Arctic Glacier";
    if (b.volcanic > 0.40) {
      const isl = this.getIslandInfo(gx, gz).island;
      return (isl && isl.id === 5) ? "Site-140 Black Rock (Volcanic Isle)" : "Mt. Vulkan Caldera (Volcanic)";
    }
    if (b.mountains > 0.45) return "Razorback Switchbacks";
    if (b.desert > 0.46) return "Krasny Red Sands Desert";
    if (b.taiga > 0.46) return "Black Timber Taiga";
    return "The Rust Basin";
  }

  isMainlandDry(gx, gz, coastMarginM = 12.0, riverPadM = 18.0) {
    const islInfo = this.getIslandInfo(gx, gz);
    if (!islInfo || !islInfo.island || islInfo.island.id !== 0 || islInfo.mask < 0.72) return false;
    return this.isDryInland(gx, gz, coastMarginM, riverPadM);
  }

  isDryInland(gx, gz, coastMarginM = 8.0, riverPadM = 16.0) {
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const islInfo = this.getIslandInfo(gx, gz);
    if (!islInfo || !islInfo.island || islInfo.mask < 0.55) return false;
    const b = this.getBiomeWeights(gx, gz);
    if ((b.ocean || 0) > 0.08) return false;
    const rc = this.getRiverChannel(gx, gz);
    if (rc && rc.seg && rc.dist < rc.seg.halfWidth + Math.max(riverPadM, 16.0)) return false;
    if (KK.RIVERS) {
      for (let i = 0; i < KK.RIVERS.length; i++) {
        const rv = KK.RIVERS[i];
        const dx = gx - rv.x, dz = gz - rv.z;
        if (Math.abs(dx) < rv.rx + 18 && Math.abs(dz) < rv.rx + 18) {
          if (Math.hypot(dx, dz) < Math.max(rv.rx, rv.rz) + 12) return false;
        }
      }
    }
    const ti = this.getTerrainInfo(gx, gz, false);
    if (ti.waterDepth > 0.02) return false;
    if (ti.height < seaL + coastMarginM) return false;
    return true;
  }

  _computeNaturalGroundHeight(gx, gz, preIslInfo = null, preBiome = null) {
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const seaFloor = seaL - 28.0; // -60m deep ocean bed
    const islInfo = preIslInfo || this._getIslandInfoInto(gx, gz, this._islNatOut);
    const mask = islInfo.mask;
    const isl = islInfo.island;

    if (!isl || mask <= 0.001) {
      return seaFloor + (this.fbm(gx * 0.0004, gz * 0.0004, 2) - 0.5) * 6.0;
    }

    // OUTER ISLANDS (Tropical Jungle, Golden Savanna, Arctic Glacier, Coral Cay, Black Rock!)
    if (isl.id !== 0) {
      const macro = (this.fbm(gx * 0.00035, gz * 0.00035, 3) - 0.5) * 28;
      const detail = (this.fbm(gx * 0.0024, gz * 0.0024, 3) - 0.5) * 7.5;
      const ridge = 1.0 - Math.abs(this.fbm(gx * 0.00055 + isl.id * 4.1, gz * 0.00055 - isl.id * 2.7, 4) * 2 - 1);
      let landH = seaL + 8.0 + macro + detail;

      if (isl.biome === "tropical") {
        // Very mountainous Tropikan jungle highlands + 2 dramatic volcanoes (Gunung Api + Gunung Danau crater lake!)
        landH += Math.pow(ridge, 1.38) * (isl.peakH || 155) * 1.45 * mask;
        if (isl.id === 1 && KK.TROPIKA_VOLCANOES) {
          for (const v of KK.TROPIKA_VOLCANOES) {
            const dv = Math.hypot(gx - v.x, gz - v.z);
            if (dv < v.radius) {
              const u = 1.0 - dv / v.radius;
              let cone = Math.pow(u, 1.45) * v.peakH;
              if (dv < (v.lakeRad || 420)) {
                const cu = 1.0 - dv / (v.lakeRad || 420);
                cone -= cu * cu * (v.active ? 55 : 78);
              }
              landH += cone;
            }
          }
        }
      } else if (isl.biome === "savanna") {
        // Wide golden rolling grasslands + flat-top mesa plateaus!
        const mesaRaw = Math.pow(ridge, 1.35) * (isl.peakH || 90);
        const mesaFlat = Math.min(mesaRaw, 58) + Math.max(0, mesaRaw - 58) * 0.18;
        landH += mesaFlat * mask;
      } else if (isl.biome === "arctic") {
        // Dramatic jagged alpine glacier peaks + frozen coastal ice shelf!
        landH += Math.pow(ridge, 1.65) * (isl.peakH || 210) * mask + 14 * mask;
      } else if (isl.isFortress) {
        // Smoothed BASTION-140 fortress island: blended rim, gradual southern beach ramp, no hard cutoffs
        const smooth01 = (edge0, edge1, val) => {
          const t = Math.max(0, Math.min(1, (val - edge0) / Math.max(1e-6, edge1 - edge0)));
          return t * t * (3 - 2 * t);
        };

        const fdx = gx - isl.cx, fdz = gz - isl.cz;
        const rDist = Math.hypot(fdx, fdz);
        const rNorm = rDist / Math.max(1, isl.rx);
        const targetPlateau = (KK.AI_FORTRESS && KK.AI_FORTRESS.plateauY !== undefined) ? KK.AI_FORTRESS.plateauY : 22.0;

        // Smoothly weight the southern landing cove in X and +Z instead of a boolean cutoff
        const rampZ = smooth01(350, 750, fdz);
        const rampX = 1.0 - smooth01(210, 360, Math.abs(fdx));
        const rampW = rampZ * rampX;

        const innerFlat = 1.0 - smooth01(0.58, 0.78, rNorm);
        const rimEnv = smooth01(0.42, 0.58, rNorm) * (1.0 - smooth01(0.62, 0.78, rNorm));
        const rimRidge = rimEnv * 14.0 * (1.0 - rampW * 0.92);

        const hCitadel = targetPlateau + rimRidge + (ridge - 0.5) * 3.5 * (1.0 - innerFlat);
        const hOuter = targetPlateau * Math.max(0.15, mask) + Math.pow(ridge, 1.5) * 18 * mask;
        const outerBlend = smooth01(0.68, 0.88, rNorm);

        landH = hCitadel * (1.0 - outerBlend) + hOuter * outerBlend;

        if (rampW > 0.001 && fdz > 750) {
          const rampT = smooth01(750, 1770, fdz) * rampW;
          const beachTarget = (KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0) + 1.2;
          landH = landH * (1.0 - rampT) + beachTarget * rampT;
        }
      } else if (isl.biome === "radioactive") {
        if (isl.id === 5) {
          // v32.2 Ostrov Pepel-140: Sunken Chernograd-0 valley ringed by dramatic alpine basalt mountains centered at d=2550m (tunnels bore cleanly through!)
          const dCity = Math.hypot(gx - isl.cx, gz - isl.cz);
          const ringEnv = Math.exp(-Math.pow((dCity - 2550) / 680, 2));
          const outerMtn = Math.max(0, (dCity - 4400) / 9000) * Math.pow(ridge, 1.5) * 120 * mask;
          landH += 14 * mask + ringEnv * (110 + Math.pow(ridge, 1.35) * 85) * mask + outerMtn + Math.pow(ridge, 2.0) * 26 * mask;
        } else {
          // Bastion-140 AI Fortress outer radioactive terrain
          landH += Math.pow(ridge, 1.8) * (isl.peakH || 58) * mask + 14 * mask;
        }
      }

      // Smooth coastal beach drop-off into ocean floor
      const coastBlend = Math.min(1.0, mask * 1.45);
      const cb = coastBlend * coastBlend * (3 - 2 * coastBlend);
      return seaFloor * (1 - cb) + landH * cb;
    }

    // ISLAND 1: CLASSIC KRASNO-KAMENKA MAINLAND (100% untouched interior!)
    const b = preBiome || this.getBiomeWeights(gx, gz, islInfo);
    const macro = (this.fbm(gx * 0.00028, gz * 0.00028, 3) - 0.5) * 42;
    const detail = (this.fbm(gx * 0.0022, gz * 0.0022, 3) - 0.5) * 8.5;
    const ridgeNoise = 1.0 - Math.abs(this.fbm(gx * 0.00045 + 11.3, gz * 0.00045 - 5.1, 4) * 2 - 1);
    const mtnHeight = Math.pow(ridgeNoise, 1.7) * 560 * b.mountains + b.mountains * 120;
    const desertDunes = (Math.sin(gx * 0.016 + Math.cos(gz * 0.012) * 2.0) * 5.8 + (this.fbm(gx * 0.0008, gz * 0.0008, 2) - 0.35) * 38) * b.desert;
    const taigaHill = (this.fbm(gx * 0.0014, gz * 0.0014, 3) - 0.45) * 30 * b.taiga;

    const southTougeEnv = Math.max(0, 1 - Math.abs(gz - 14500) / 9500) * Math.max(0, 1 - Math.abs(gx - 2500) / 17000);
    const centralRidgeEnv = Math.max(0, 1 - Math.hypot((gx + 1400) / 3600, (gz - 4200) / 2900));
    const tougeNoise = 1.0 - Math.abs(this.fbm(gx * 0.00062 - 3.4, gz * 0.00062 + 7.1, 4) * 2 - 1);
    const southTougeH = Math.pow(tougeNoise, 1.45) * 195 * southTougeEnv + Math.pow(tougeNoise, 1.35) * 92 * centralRidgeEnv;

    const rawMain = macro + detail + mtnHeight + desertDunes + taigaHill + southTougeH;
    if (mask >= 0.999) return rawMain;
    return seaFloor * (1 - mask) + rawMain * mask;
  }

  _computeTownAndLandmarkElevations() {
    const sampleRingAvg = (cx, cz, rad) => {
      let sum = this._computeNaturalGroundHeight(cx, cz) * 2.0;
      let wt = 2.0;
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        sum += this._computeNaturalGroundHeight(cx + Math.cos(ang) * rad, cz + Math.sin(ang) * rad);
        wt += 1.0;
      }
      return sum / wt;
    };

    for (const t of KK.TOWNS) {
      let avgH = sampleRingAvg(t.x, t.z, 115);
      const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
      avgH = Math.max(seaL + 3.2, avgH);
      // Keep town dry if near a river channel
      const rc = this.getRiverChannel(t.x, t.z);
      if (rc.seg && rc.dist < 220) avgH = Math.max(avgH, rc.waterY + 2.6);
      t._baseH = avgH;
    }

    for (const lm of KK.LANDMARKS) {
      let avgH = sampleRingAvg(lm.x, lm.z, 42);
      const rc = this.getRiverChannel(lm.x, lm.z);
      if (rc.seg && rc.dist < 140) avgH = Math.max(avgH, rc.waterY + 2.2);
      lm._baseH = avgH;
    }

    if (KK.SMOOTH_TARMAC_ZONES) {
      for (const tz of KK.SMOOTH_TARMAC_ZONES) {
        tz._baseH = sampleRingAvg(tz.cx, tz.cz, Math.max(tz.rx, tz.rz) * 0.75);
      }
    }
    if (KK.FAT_APE_FARM) {
      const cf = KK.FAT_APE_FARM;
      let fH = sampleRingAvg(cf.x, cf.z, cf.radius * 0.78);
      const rcF = this.getRiverChannel(cf.x, cf.z);
      if (rcF.seg && rcF.dist < cf.radius + 80) fH = Math.max(fH, rcF.waterY + 2.8);
      cf._baseH = fH;
    }
    if (KK.CAPTAIN_SLOW_BAR) {
      const jb = KK.CAPTAIN_SLOW_BAR;
      let bH = sampleRingAvg(jb.x, jb.z, jb.radius * 0.85);
      const rcB = this.getRiverChannel(jb.x, jb.z);
      if (rcB.seg && rcB.dist < jb.radius + 80) bH = Math.max(bH, rcB.waterY + 2.6);
      jb._baseH = bH;
    }
    if (KK.HOUSING_DISTRICT) {
      const hd = KK.HOUSING_DISTRICT;
      let hH = sampleRingAvg(hd.x, hd.z, hd.radius * 0.72);
      const rcH = this.getRiverChannel(hd.x, hd.z);
      if (rcH.seg && rcH.dist < hd.radius + 90) hH = Math.max(hH, rcH.waterY + 3.2);
      hd._baseH = Math.max((KK.SEA_LEVEL || -32) + 8.0, hH);
    }
    if (KK.ZOLOTOY_CITY) {
      const zc = KK.ZOLOTOY_CITY;
      zc._baseH = Math.max((KK.SEA_LEVEL || -32) + 8.0, sampleRingAvg(zc.cx, zc.cz, 180));
    }
    if (KK.ZOLOTOY_AIRPORT) {
      const za = KK.ZOLOTOY_AIRPORT;
      za._baseH = Math.max((KK.SEA_LEVEL || -32) + 8.0, sampleRingAvg(za.cx, za.cz, 160));
    }
    if (KK.PEPEL_CITY) {
      const pc = KK.PEPEL_CITY;
      pc._baseH = Math.max((KK.SEA_LEVEL || -32) + 12.0, sampleRingAvg(pc.cx, pc.cz, 180));
    }
    if (KK.PEPEL_DEAD_CITIES) {
      for (const dc of KK.PEPEL_DEAD_CITIES) {
        dc._baseH = (dc.id === "chernograd_0" && KK.PEPEL_CITY && KK.PEPEL_CITY._baseH !== undefined)
          ? KK.PEPEL_CITY._baseH
          : Math.max((KK.SEA_LEVEL || -32) + 10.0, sampleRingAvg(dc.cx, dc.cz, 150));
      }
    }
    if (KK.PEPEL_REACTOR) {
      const pr = KK.PEPEL_REACTOR;
      pr._baseH = Math.max((KK.SEA_LEVEL || -32) + 12.0, sampleRingAvg(pr.cx, pr.cz, 140));
    }
    if (KK.PEPEL_AIRPORT) {
      const pa = KK.PEPEL_AIRPORT;
      pa._baseH = (KK.PEPEL_CITY && KK.PEPEL_CITY._baseH !== undefined)
        ? KK.PEPEL_CITY._baseH
        : Math.max((KK.SEA_LEVEL || -32) + 12.0, sampleRingAvg(pa.cx, pa.cz, 160));
    }
    if (KK.AIRSTRIPS) {
      for (const a of KK.AIRSTRIPS) {
        if (a.isInternational && KK.ZOLOTOY_AIRPORT && KK.ZOLOTOY_AIRPORT._baseH !== undefined) {
          a._baseH = KK.ZOLOTOY_AIRPORT._baseH;
        } else if (a.isPepelAirport && KK.PEPEL_AIRPORT && KK.PEPEL_AIRPORT._baseH !== undefined) {
          a._baseH = KK.PEPEL_AIRPORT._baseH;
        } else {
          a._baseH = Math.max((KK.SEA_LEVEL || -32) + 4.0, sampleRingAvg(a.x, a.z, 38));
        }
      }
    }
    if (KK.BUTTONS_MESA) {
      const hm = KK.BUTTONS_MESA;
      hm._baseH = sampleRingAvg(hm.x, hm.z, hm.radius * 0.9) + (hm.mesaHeightAdd || 16);
    }
    if (KK.SAVANNA_REFINERIES) {
      for (const rf of KK.SAVANNA_REFINERIES) {
        rf._baseH = Math.max((KK.SEA_LEVEL || -32) + 8.0, sampleRingAvg(rf.x, rf.z, 75));
      }
    }
    if (KK.TROPIKA_PADDYFIELDS) {
      const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
      for (const pf of KK.TROPIKA_PADDYFIELDS) {
        const baseH = Math.max(seaL + 7.5, sampleRingAvg(pf.x, pf.z, 68));
        pf._baseH = baseH;
        const tiers = Math.max(3, pf.tiers || 5);
        const depth = pf.depth || 135;
        const stepH = 1.05;
        const tierHeights = [];
        for (let t = 0; t < tiers; t++) {
          tierHeights.push(baseH + (t - (tiers - 1) * 0.5) * stepH);
        }
        pf._stepData = { tiers, tierD: depth / tiers, stepH, tierHeights };
      }
    }
  }

  registerStructureFlattenZone(x, z, flatR = 48, blendR = 200, baseH = null) {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return null;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const effFlatR = Math.max(20, flatR);
    const effBlendR = Math.max(200, blendR, effFlatR + 40);

    // Avoid duplicating an existing zone whose center is within 32m
    for (let i = 0; i < this._structureFlattenZones.length; i++) {
      const z0 = this._structureFlattenZones[i];
      if (Math.hypot(x - z0.x, z - z0.z) < 32.0) {
        z0.flatR = Math.max(z0.flatR, effFlatR);
        z0.blendR = Math.max(z0.blendR, effBlendR);
        return z0;
      }
    }

    let hTarget = baseH;
    if (hTarget === null || hTarget === undefined || !Number.isFinite(hTarget)) {
      let sum = this._computeNaturalGroundHeight(x, z) * 2.0;
      let wt = 2.0;
      const sampleR = Math.min(85, Math.max(28, effFlatR * 0.85));
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        sum += this._computeNaturalGroundHeight(x + Math.cos(ang) * sampleR, z + Math.sin(ang) * sampleR);
        wt += 1.0;
      }
      hTarget = sum / wt;
      const rc = this.getRiverChannel(x, z);
      if (rc.seg && rc.dist < effFlatR + 60) hTarget = Math.max(hTarget, rc.waterY + 2.4);
      hTarget = Math.max(seaL + 2.2, hTarget);
    }

    const zone = { x, z, flatR: effFlatR, blendR: effBlendR, baseH: hTarget, _fStamp: 0 };
    this._structureFlattenZones.push(zone);
    return zone;
  }

  _rebuildFlattenGrid() {
    const cell = this._flattenGridCell || 500;
    const grid = new Map();
    const list = this._structureFlattenZones;
    for (let i = 0; i < list.length; i++) {
      const z = list[i];
      z._fStamp = 0;
      const r = z.blendR + 4;
      const ix0 = Math.floor((z.x - r) / cell);
      const ix1 = Math.floor((z.x + r) / cell);
      const iz0 = Math.floor((z.z - r) / cell);
      const iz1 = Math.floor((z.z + r) / cell);
      for (let ix = ix0; ix <= ix1; ix++) {
        const kx = (ix + 32768) * 65536;
        for (let iz = iz0; iz <= iz1; iz++) {
          const key = kx + (iz + 32768);
          let bucket = grid.get(key);
          if (!bucket) { bucket = []; grid.set(key, bucket); }
          bucket.push(z);
        }
      }
    }
    this._flattenGrid = grid;
  }

  _initStructureFlattenZones() {
    if (!Array.isArray(this._structureFlattenZones)) this._structureFlattenZones = [];
    // 1. Mainland Ghost Cities
    if (KK.LORE_SITES && KK.LORE_SITES.ghostCities) {
      for (const gc of KK.LORE_SITES.ghostCities) {
        this.registerStructureFlattenZone(gc.x, gc.z, 72, 200);
      }
    }
    // 2. Project EINHEIT Titan Drydock (Savanna)
    this.registerStructureFlattenZone(-60800, 68200, 76, 200);
    // 3. Ostrov Tropika & Outer Archipelago Major Structures (Geothermal, Rubber Works, Pindad Factory, Barracks, Warungs)
    const tropikaSites = [
      [71600, 58200, 72], // Gunung Api Geothermal Plant
      [63400, 58100, 78], // Palma Bay Rubber & Vulcanizing Works
      [65200, 85800, 98], // PT Pindad Armor Factory & Batu Api Barracks
      [47200, 75200, 66], // Kelapa West Strait Garrison
      [91500, 57100, 66], // Rempah Eastern Patrol Camp
      [78100, 40900, 66], // Naga Strait Intercept Base
      [69290, 62260, 42], // Desa Kabut Clove Coop
      [73470, 57260, 42], // Desa Lereng Api Clove Coop
      [64620, 56980, 34], // Warung Palma
      [68450, 61550, 34], // Warung Kabut
      [72950, 57680, 34], // Warung Lereng Api
      [75320, 64580, 34], // Warung Bukit Bambu
      [78180, 69180, 34], // Warung Danau Merah
      [62120, 62350, 34]  // Warung Pantai Nelayan
    ];
    for (const [sx, sz, sr] of tropikaSites) {
      this.registerStructureFlattenZone(sx, sz, sr, 200);
    }
    this._rebuildFlattenGrid();
  }

  _ensureAllStructuresFlattened() {
    if (!this.buildingColliders || this.buildingColliders.length === 0) return;
    const zc = KK.ZOLOTOY_CITY;
    const pc = KK.PEPEL_CITY;
    const pr = KK.PEPEL_REACTOR;
    const pa = KK.PEPEL_AIRPORT;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    let added = 0;

    const alreadyCovered = (wx, wz) => {
      if (zc && Math.max(Math.abs(wx - zc.cx), Math.abs(wz - zc.cz)) < zc.halfSpan + 220) return true;
      if (pc && Math.hypot(wx - pc.cx, wz - pc.cz) < (pc.halfSpan || 1350) + 180) return true;
      if (KK.PEPEL_DEAD_CITIES) {
        for (let i = 0; i < KK.PEPEL_DEAD_CITIES.length; i++) {
          const dc = KK.PEPEL_DEAD_CITIES[i];
          if (Math.hypot(wx - dc.cx, wz - dc.cz) < (dc.radius || 800) + 140) return true;
        }
      }
      if (pr && Math.abs(wx - pr.cx) < (pr.halfX || 280) + 140 && Math.abs(wz - pr.cz) < (pr.halfZ || 210) + 140) return true;
      if (pa && Math.abs(wx - pa.cx) < (pa.halfX || 720) + 140 && Math.abs(wz - pa.cz) < (pa.halfZ || 920) + 140) return true;
      if (KK.PEPEL_TUNNELS) {
        for (let i = 0; i < KK.PEPEL_TUNNELS.length; i++) {
          const tun = KK.PEPEL_TUNNELS[i];
          const along = tun.axis === "x" ? Math.abs(wx - tun.cx) : Math.abs(wz - tun.cz);
          const across = tun.axis === "x" ? Math.abs(wz - tun.cz) : Math.abs(wx - tun.cx);
          if (along < tun.len * 0.5 + 140 && across < (tun.halfW || 12) + 90) return true;
        }
      }
      for (let i = 0; i < KK.TOWNS.length; i++) {
        if (Math.hypot(wx - KK.TOWNS[i].x, wz - KK.TOWNS[i].z) < 115) return true;
      }
      for (let i = 0; i < KK.LANDMARKS.length; i++) {
        if (Math.hypot(wx - KK.LANDMARKS[i].x, wz - KK.LANDMARKS[i].z) < 75) return true;
      }
      if (KK.SAVANNA_REFINERIES) {
        for (let i = 0; i < KK.SAVANNA_REFINERIES.length; i++) {
          if (Math.hypot(wx - KK.SAVANNA_REFINERIES[i].x, wz - KK.SAVANNA_REFINERIES[i].z) < 155) return true;
        }
      }
      if (KK.PORTS) {
        for (let i = 0; i < KK.PORTS.length; i++) {
          if (Math.hypot(wx - KK.PORTS[i].x, wz - KK.PORTS[i].z) < 120) return true;
        }
      }
      if (KK.SMOOTH_TARMAC_ZONES) {
        for (let i = 0; i < KK.SMOOTH_TARMAC_ZONES.length; i++) {
          const tz = KK.SMOOTH_TARMAC_ZONES[i];
          if (Math.hypot(wx - tz.cx, wz - tz.cz) < Math.max(tz.rx, tz.rz) + 120) return true;
        }
      }
      if (KK.ZOLOTOY_AIRPORT) {
        const za = KK.ZOLOTOY_AIRPORT;
        if (Math.abs(wx - za.cx) < (za.halfX || 740) + 120 && Math.abs(wz - za.cz) < (za.halfZ || 980) + 120) return true;
      }
      if (KK.AIRSTRIPS) {
        for (let i = 0; i < KK.AIRSTRIPS.length; i++) {
          const a = KK.AIRSTRIPS[i];
          if (Math.hypot(wx - a.x, wz - a.z) < Math.max(a.len * 0.65, 140)) return true;
        }
      }
      for (let i = 0; i < this._structureFlattenZones.length; i++) {
        const fz = this._structureFlattenZones[i];
        if (Math.hypot(wx - fz.x, wz - fz.z) < Math.max(48, fz.flatR)) return true;
      }
      return false;
    };

    for (let i = 0; i < this.buildingColliders.length; i++) {
      const b = this.buildingColliders[i];
      if (!b) continue;
      const lbl = b.label || "";
      // Skip dynamic/bridge/pier/gate/checkpoint/tunnel colliders that intentionally sit on slopes or water
      if (lbl.includes("Flyover") || lbl.includes("GP ") || lbl.includes("Quarantine") || lbl.includes("Dragon") || lbl.includes("Sandbag") || lbl.includes("Port") || lbl.includes("Pier") || lbl.includes("Garrison Armor") || lbl.includes("Revetment") || lbl.includes("Tunnel") || lbl.includes("Bastion")) continue;
      const cx = (b.minX + b.maxX) * 0.5;
      const cz = (b.minZ + b.maxZ) * 0.5;
      if (alreadyCovered(cx, cz)) continue;
      const natH = this._computeNaturalGroundHeight(cx, cz);
      if (natH < seaL + 3.0) continue; // Don't flatten ocean/beach water props
      const footR = Math.max(24, Math.hypot(b.maxX - b.minX, b.maxZ - b.minZ) * 0.65 + 14);
      // Guard against manual colliders whose yMin is set 2-4m subterranean (prevents excavating a pit under the building!)
      let baseH = null;
      if (Number.isFinite(b.yMin)) {
        const estGround = b.yMin + 1.0;
        baseH = (estGround < natH - 1.2) ? Math.max(seaL + 2.2, natH) : Math.max(seaL + 2.2, estGround);
      }
      this.registerStructureFlattenZone(cx, cz, footR, 200, baseH);
      added++;
    }
    if (added > 0 || !this._flattenGrid) {
      this._rebuildFlattenGrid();
    }

    // UNIVERSAL FOUNDATION PLINTH SKIRTS (1 single InstancedMesh draw call!)
    // Roots EVERY inland building/warehouse/cabin solidly into sloped terrain so zero structures ever float!
    if (this.buildingColliders && this.buildingColliders.length > 0 && this.matConcrete) {
      const plinthMats = [];
      const dummy = new THREE.Object3D();
      for (let i = 0; i < this.buildingColliders.length; i++) {
        const b = this.buildingColliders[i];
        if (!b || !Number.isFinite(b.yMin)) continue;
        const lbl = b.label || "";
        if (lbl.includes("Flyover") || lbl.includes("Bridge") || lbl.includes("GP ") || lbl.includes("Port") || lbl.includes("Pier") || lbl.includes("Crane") || lbl.includes("Tower") || lbl.includes("Gate") || lbl.includes("Arch")) continue;
        const w = b.maxX - b.minX;
        const d = b.maxZ - b.minZ;
        if (w < 2.2 || d < 2.2 || w > 95 || d > 95) continue;
        const cx = (b.minX + b.maxX) * 0.5;
        const cz = (b.minZ + b.maxZ) * 0.5;
        if (b.yMin < seaL + 1.5) continue;
        // Check 4 footprint corners: if any corner sits above terrain by > 0.12m, add a 4.5m deep concrete foundation skirt!
        const h1 = this.getBaseHeight(b.minX, b.minZ);
        const h2 = this.getBaseHeight(b.maxX, b.minZ);
        const h3 = this.getBaseHeight(b.minX, b.maxZ);
        const h4 = this.getBaseHeight(b.maxX, b.maxZ);
        const minCornerH = Math.min(h1, h2, h3, h4);
        const drop = b.yMin - minCornerH;
        if (drop > 0.12) {
          const skirtH = Math.min(10.0, Math.max(2.6, drop + 1.8));
          dummy.position.set(cx, b.yMin - skirtH * 0.5 + 0.12, cz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(w + 0.28, skirtH, d + 0.28);
          dummy.updateMatrix();
          plinthMats.push(dummy.matrix.clone());
        }
      }
      if (plinthMats.length > 0) {
        const pGeo = new THREE.BoxGeometry(1, 1, 1);
        const pInst = new THREE.InstancedMesh(pGeo, this.matConcrete, plinthMats.length);
        for (let i = 0; i < plinthMats.length; i++) pInst.setMatrixAt(i, plinthMats[i]);
        pInst.instanceMatrix.needsUpdate = true;
        pInst.frustumCulled = false;
        pInst.receiveShadow = true;
        pInst.castShadow = false;
        this.rootGroup.add(pInst);
      }
    }
  }

  getBadRoadInfo(gx, gz) {
    if (!KK.BAD_ROAD_ZONES) return null;
    for (const bz of KK.BAD_ROAD_ZONES) {
      const d = Math.hypot(gx - bz.x, gz - bz.z);
      if (d < bz.radius) {
        const u = 1.0 - d / bz.radius;
        const factor = (u * u * (3 - 2 * u)) * bz.severity;
        // Intense washboard corrugation + deep asymmetric mud-filled bomb craters!
        const washboard = Math.sin(gx * 0.55 + gz * 0.35) * 0.24 * factor;
        const craterNoise = this.valueNoise(gx * 0.14, gz * 0.14);
        const deepCrater = craterNoise < 0.34 ? (0.34 - craterNoise) * 2.2 * factor : 0;
        return { zone: bz, factor, deltaH: washboard - deepCrater, mud: 0.58 * factor };
      }
    }
    return null;
  }

  getBaseHeight(gx, gz, preIslInfo = null, preBiome = null) {
    let h = this._computeNaturalGroundHeight(gx, gz, preIslInfo, preBiome);

    // Smooth 200m Landmark Pad Blending (zero floating landmark bases!)
    for (let i = 0; i < KK.LANDMARKS.length; i++) {
      const lm = KK.LANDMARKS[i];
      const dx = gx - lm.x, dz = gz - lm.z;
      if (dx > 200 || dx < -200 || dz > 200 || dz < -200) continue;
      const d = Math.hypot(dx, dz);
      if (d < 200 && lm._baseH !== undefined) {
        const blend = d < 52 ? 1.0 : (1.0 - (d - 52) / 148);
        const s = blend * blend * (3 - 2 * blend);
        h = h * (1 - s) + lm._baseH * s;
      }
    }

    // O(1) 200m Structure Flatten Checker (ghost cities, factories, drydocks, barracks, warungs, etc.)
    if (this._flattenGrid) {
      const fCell = this._flattenGridCell || 500;
      const fix = Math.floor(gx / fCell);
      const fiz = Math.floor(gz / fCell);
      const fBucket = this._flattenGrid.get((fix + 32768) * 65536 + (fiz + 32768));
      if (fBucket) {
        for (let fi = 0; fi < fBucket.length; fi++) {
          const fz = fBucket[fi];
          const dxF = gx - fz.x, dzF = gz - fz.z;
          if (dxF > fz.blendR || dxF < -fz.blendR || dzF > fz.blendR || dzF < -fz.blendR) continue;
          const dF = Math.hypot(dxF, dzF);
          if (dF < fz.blendR) {
            const uF = dF <= fz.flatR ? 1.0 : (1.0 - (dF - fz.flatR) / Math.max(1, fz.blendR - fz.flatR));
            const sF = uF * uF * (3 - 2 * uF);
            h = h * (1 - sF) + fz.baseH * sF;
          }
        }
      }
    }

    // Glass-smooth Krasny-Ring Tarmac Proving Grounds flattening
    if (KK.SAVANNA_REFINERIES) {
      for (let ri = 0; ri < KK.SAVANNA_REFINERIES.length; ri++) {
        const rf = KK.SAVANNA_REFINERIES[ri];
        if (rf._baseH === undefined) continue;
        const dr = Math.hypot(gx - rf.x, gz - rf.z);
        if (dr < rf.radius + 55) {
          const br = dr < rf.radius ? 1.0 : Math.max(0, 1.0 - (dr - rf.radius) / 55);
          const sr = br * br * (3 - 2 * br);
          h = h * (1 - sr) + rf._baseH * sr;
        }
      }
    }
        if (KK.ZOLOTOY_CITY && KK.ZOLOTOY_CITY._baseH !== undefined) {
      const zc = KK.ZOLOTOY_CITY;
      const dxC = Math.abs(gx - zc.cx), dzC = Math.abs(gz - zc.cz);
      const maxD = Math.max(dxC, dzC);
      if (maxD < zc.halfSpan + 255) {
        const bC = maxD < zc.halfSpan + 175 ? 1.0 : Math.max(0, 1.0 - (maxD - (zc.halfSpan + 175)) / 80);
        const sC = bC * bC * (3 - 2 * bC);
        h = h * (1 - sC) + zc._baseH * sC;
      }
    }
    if (KK.ZOLOTOY_AIRPORT && KK.ZOLOTOY_AIRPORT._baseH !== undefined) {
      const za = KK.ZOLOTOY_AIRPORT;
      const ox = Math.max(0, Math.abs(gx - za.cx) - za.halfX);
      const oz = Math.max(0, Math.abs(gz - za.cz) - za.halfZ);
      const edgeD = Math.max(ox, oz);
      if (edgeD < 120) {
        const bA = edgeD <= 0 ? 1.0 : Math.max(0, 1.0 - edgeD / 120);
        const sA = bA * bA * (3 - 2 * bA);
        h = h * (1 - sA) + za._baseH * sA;
      }
    }
    // v32.1 Ostrov Pepel-140: Chernograd-0 sunken valley, CZD derelict airport & 3 bored mountain tunnel corridors!
    if (KK.PEPEL_CITY && KK.PEPEL_CITY._baseH !== undefined) {
      const pc = KK.PEPEL_CITY;
      const dC = Math.hypot(gx - pc.cx, gz - pc.cz);
      if (dC < pc.halfSpan + 320) {
        const bC = dC < pc.halfSpan + 110 ? 1.0 : Math.max(0, 1.0 - (dC - (pc.halfSpan + 110)) / 210);
        const sC = bC * bC * (3 - 2 * bC);
        h = h * (1 - sC) + pc._baseH * sC;
      }
    }
    if (KK.PEPEL_AIRPORT && KK.PEPEL_AIRPORT._baseH !== undefined) {
      const pa = KK.PEPEL_AIRPORT;
      const ox = Math.max(0, Math.abs(gx - pa.cx) - pa.halfX);
      const oz = Math.max(0, Math.abs(gz - pa.cz) - pa.halfZ);
      const edgeD = Math.max(ox, oz);
      if (edgeD < 140) {
        const bA = edgeD <= 0 ? 1.0 : Math.max(0, 1.0 - edgeD / 140);
        const sA = bA * bA * (3 - 2 * bA);
        h = h * (1 - sA) + pa._baseH * sA;
      }
    }
    if (KK.PEPEL_TUNNELS && KK.PEPEL_CITY && KK.PEPEL_CITY._baseH !== undefined) {
      const tFloor = KK.PEPEL_CITY._baseH;
      for (let ti = 0; ti < KK.PEPEL_TUNNELS.length; ti++) {
        const tun = KK.PEPEL_TUNNELS[ti];
        const along = tun.axis === "x" ? Math.abs(gx - tun.cx) : Math.abs(gz - tun.cz);
        const across = tun.axis === "x" ? Math.abs(gz - tun.cz) : Math.abs(gx - tun.cx);
        const halfTunL = tun.len * 0.5;
        const halfApproach = halfTunL + 440;
        if (along < halfApproach && across < tun.halfW + 32) {
          // Keep the narrow road bore + portal aprons smoothly graded to tFloor so entrances are 100% open,
          // while letting the alpine mountain ring hug right against the outer tunnel walls!
          const flatW = along < halfTunL ? (tun.halfW + 2.2) : (tun.halfW + 9.0);
          const blendW = along < halfTunL ? 16.0 : 23.0;
          const uA = across <= flatW ? 1.0 : Math.max(0, 1.0 - (across - flatW) / blendW);
          const uL = along <= halfTunL + 220 ? 1.0 : Math.max(0, 1.0 - (along - (halfTunL + 220)) / 220);
          const u = uA * uL;
          const s = u * u * (3 - 2 * u);
          h = h * (1 - s) + tFloor * s;
        }
      }
    }
    if (KK.PEPEL_DEAD_CITIES && gx > 54000 && gz < -54000) {
      for (let di = 0; di < KK.PEPEL_DEAD_CITIES.length; di++) {
        const dc = KK.PEPEL_DEAD_CITIES[di];
        if (dc.id === "chernograd_0" || dc._baseH === undefined) continue;
        const dD = Math.hypot(gx - dc.cx, gz - dc.cz);
        if (dD < dc.radius + 240) {
          const bD = dD < dc.radius + 60 ? 1.0 : Math.max(0, 1.0 - (dD - (dc.radius + 60)) / 180);
          const sD = bD * bD * (3 - 2 * bD);
          h = h * (1 - sD) + dc._baseH * sD;
        }
      }
    }
    if (KK.PEPEL_REACTOR && KK.PEPEL_REACTOR._baseH !== undefined) {
      const pr = KK.PEPEL_REACTOR;
      const ox = Math.max(0, Math.abs(gx - pr.cx) - pr.halfX);
      const oz = Math.max(0, Math.abs(gz - pr.cz) - pr.halfZ);
      const edgeD = Math.max(ox, oz);
      if (edgeD < 150) {
        const bR = edgeD <= 0 ? 1.0 : Math.max(0, 1.0 - edgeD / 150);
        const sR = bR * bR * (3 - 2 * bR);
        h = h * (1 - sR) + pr._baseH * sR;
      }
    }
    if (KK.PORTS) {
      const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
      const targetPortY = seaL + 2.15;
      for (let i = 0; i < KK.PORTS.length; i++) {
        const pt = KK.PORTS[i];
        const ax = pt.approachX !== undefined ? pt.approachX : pt.x;
        const az = pt.approachZ !== undefined ? pt.approachZ : pt.z;
        const dP = Math.min(Math.hypot(gx - ax, gz - az), Math.hypot(gx - pt.x, gz - pt.z));
        if (dP < 110) {
          const u = dP < 48 ? 1.0 : Math.max(0, 1.0 - (dP - 48) / 62);
          const s = u * u * (3 - 2 * u);
          h = h * (1 - s) + targetPortY * s;
        }
      }
    }
    const airInfo = this.getAirstripInfo(gx, gz);
    if (airInfo && airInfo.blend > 0.001 && airInfo.targetY !== undefined) {
      h = h * (1 - airInfo.blend) + airInfo.targetY * airInfo.blend;
    }
    const tzInfo = this.getSmoothTarmacInfo(gx, gz);
    if (tzInfo && tzInfo.blend > 0.001) {
      h = h * (1 - tzInfo.blend) + tzInfo.targetY * tzInfo.blend;
    }

    if (KK.FAT_APE_FARM && KK.FAT_APE_FARM._baseH !== undefined) {
      const cf = KK.FAT_APE_FARM;
      const dF = Math.hypot(gx - cf.x, gz - cf.z);
      if (dF < cf.radius + 75) {
        const blend = dF < cf.radius - 10 ? 1.0 : Math.max(0, 1.0 - (dF - (cf.radius - 10)) / 85.0);
        const s = blend * blend * (3 - 2 * blend);
        h = h * (1 - s) + cf._baseH * s;
      }
    }
    if (KK.CAPTAIN_SLOW_BAR && KK.CAPTAIN_SLOW_BAR._baseH !== undefined) {
      const jb = KK.CAPTAIN_SLOW_BAR;
      const dB = Math.hypot(gx - jb.x, gz - jb.z);
      if (dB < jb.radius + 55) {
        const blend = dB < jb.radius - 6 ? 1.0 : Math.max(0, 1.0 - (dB - (jb.radius - 6)) / 61.0);
        const s = blend * blend * (3 - 2 * blend);
        h = h * (1 - s) + jb._baseH * s;
      }
    }
    if (KK.HOUSING_DISTRICT && KK.HOUSING_DISTRICT._baseH !== undefined) {
      const hd = KK.HOUSING_DISTRICT;
      const dxH = Math.abs(gx - hd.x), dzH = Math.abs(gz - hd.z);
      const ihx = hd.islandHalfX || 232, ihz = hd.islandHalfZ || 112;
      if (dxH < ihx + 180 && dzH < ihz + 180) {
        const exH = Math.max(0, dxH - ihx), ezH = Math.max(0, dzH - ihz);
        const dEdge = Math.hypot(exH, ezH);
        const wY = hd._baseH - (hd.lagoonWaterDrop || 2.2);
        if (dEdge <= 0) {
          h = hd._baseH;
        } else if (dEdge < 18) {
          // Gentle sandy island beach sloping into the turquoise lagoon
          const u = dEdge / 18.0;
          const s = u * u * (3 - 2 * u);
          h = hd._baseH * (1 - s) + (wY - 1.2) * s;
        } else if (dEdge < 92) {
          // Deep turquoise lagoon ring surrounding the entire island!
          const edgeDrop = Math.min(1, Math.min(dEdge - 18, 92 - dEdge) / 14.0);
          h = wY - 1.2 - edgeDrop * 2.6;
        } else if (dEdge < 116) {
          // Outer sandy shoreline rising smoothly back up to mainland level
          const u = (dEdge - 92) / 24.0;
          const s = u * u * (3 - 2 * u);
          h = (wY - 1.2) * (1 - s) + hd._baseH * s;
        } else if (dEdge < 176) {
          // Smoothstep blend from outer lagoon rim back to natural lowland meadow
          const u = 1.0 - (dEdge - 116) / 60.0;
          const s = u * u * (3 - 2 * u);
          h = h * (1 - s) + hd._baseH * s;
        }
      }
      // Scenic Blossom Lane Approach Road Corridor (flat & smooth leading straight onto West Arch Bridge!)
      const lxB = gx - hd.x, lzB = gz - hd.z;
      const bStartX = hd.blossomStartX || -780;
      if (lxB >= bStartX - 30 && lxB <= -340 && Math.abs(lzB) < 28) {
        const uZ = Math.abs(lzB) <= 10 ? 1.0 : Math.max(0, 1.0 - (Math.abs(lzB) - 10) / 18.0);
        const uX = lxB >= bStartX ? 1.0 : Math.max(0, 1.0 - (bStartX - lxB) / 30.0);
        const uB = uZ * uX;
        const sB = uB * uB * (3 - 2 * uB);
        h = h * (1 - sB) + hd._baseH * sB;
      }
    }
    if (KK.BUTTONS_MESA && KK.BUTTONS_MESA._baseH !== undefined) {
      const hm = KK.BUTTONS_MESA;
      const dx = gx - hm.x, dz = gz - hm.z;
      const dH = Math.hypot(dx, dz);
      // Wide gentle driveable North access ramp (dz < 0, |dx| < 26) up onto the +16m rock mesa!
      const onRamp = (dz < -hm.radius * 0.55 && dz > -(hm.radius + 105) && Math.abs(dx) < 28);
      if (dH < hm.radius + 70 || onRamp) {
        let blend = 0;
        if (dH < hm.radius - 14) blend = 1.0;
        else if (onRamp) {
          const tZ = Math.max(0, Math.min(1, 1.0 - (-dz - (hm.radius - 14)) / 115.0));
          const tX = Math.max(0, 1.0 - Math.max(0, Math.abs(dx) - 12) / 16.0);
          blend = tZ * tX;
        } else if (dH < hm.radius + 70) {
          blend = Math.max(0, 1.0 - (dH - (hm.radius - 14)) / 84.0);
        }
        const s = blend * blend * (3 - 2 * blend);
        h = h * (1 - s) + hm._baseH * s;
      }
    }

    for (const key in this.secretPads) {
      const mp = this.secretPads[key];
      const dM = Math.hypot(gx - mp.x, gz - mp.z);
      if (dM < mp.radius + 36) {
        const blend = dM < mp.radius ? 1.0 : Math.max(0, 1.0 - (dM - mp.radius) / 36.0);
        const s = blend * blend * (3 - 2 * blend);
        h = h * (1 - s) + mp.baseH * s;
      }
    }

    // FINAL AUTHORITATIVE 132m DEAD-FLAT VILLAGE/TOWN PLATEAU (runs LAST so ports, airstrips & nearby zones NEVER warp any town!)
    for (let i = 0; i < KK.TOWNS.length; i++) {
      const t = KK.TOWNS[i];
      if (t.isMetro || t._baseH === undefined) continue;
      const dx = gx - t.x, dz = gz - t.z;
      if (dx > 245 || dx < -245 || dz > 245 || dz < -245) continue;
      const d = Math.hypot(dx, dz);
      if (d < 245) {
        if (d <= 132) {
          h = t._baseH;
        } else {
          const blend = 1.0 - (d - 132) / 113;
          const s = blend * blend * (3 - 2 * blend);
          h = h * (1 - s) + t._baseH * s;
        }
      }
    }

    if (this.craters.length > 0) {
      h += this._getCraterOffsetInto(gx, gz, this._craterOut).off;
    }

    // #11 TERRAIN-INTEGRATED MT. VULKAN STRATOVOLCANO + SUNKEN CALDERA CRATER
    const vdx = gx - (-4635), vdz = gz - 1362;
    const vd2 = vdx * vdx + vdz * vdz;
    if (vd2 < 280 * 280) {
      const vd = Math.sqrt(vd2);
      const vang = Math.atan2(vdz, vdx);
      const ridgeNoise = Math.cos(vang * 7 + 0.4) * 5.2 + Math.sin(vang * 13 - 0.8) * 2.8;
      if (vd < 44) {
        // Sunken caldera crater bowl inside the volcanic rim
        const tRim = vd / 44;
        const rimH = 114 + ridgeNoise * 0.7;
        const bowlDrop = (1.0 - tRim * tRim) * 26.0;
        h += rimH - bowlDrop;
      } else {
        const tSlope = 1.0 - (vd - 44) / (280 - 44);
        const flank = Math.pow(tSlope, 1.85) * (114 + ridgeNoise * tSlope);
        h += flank;
      }
    }

    // #14 SMOOTH YAW-ALIGNED TERRACED RICE PADDY BASINS (bounded valley basins — never slices through mountains!)
    if (KK.TROPIKA_PADDYFIELDS && gx > 58000 && gz > 52000) {
      for (let i = 0; i < KK.TROPIKA_PADDYFIELDS.length; i++) {
        const pf = KK.TROPIKA_PADDYFIELDS[i];
        if (!pf._stepData || pf._baseH === undefined) continue;
        const hw = (pf.width || 165) * 0.5;
        const hd = (pf.depth || 135) * 0.5;
        const maxR = Math.hypot(hw, hd) + 68;
        const pdx = gx - pf.x, pdz = gz - pf.z;
        if (Math.abs(pdx) > maxR || Math.abs(pdz) > maxR) continue;
        const c = Math.cos(pf.yaw || 0), s = Math.sin(pf.yaw || 0);
        const lx = pdx * c - pdz * s;
        const lz = pdx * s + pdz * c;
        const ex = Math.max(0, Math.abs(lx) - hw);
        const ez = Math.max(0, Math.abs(lz) - hd);
        const edgeD = Math.hypot(ex, ez);
        if (edgeD < 64) {
          const u = edgeD <= 0 ? 1.0 : Math.max(0, 1.0 - edgeD / 64);
          const smoothB = u * u * (3.0 - 2.0 * u);
          const sd = pf._stepData;
          const tFloat = (lz + hd) / sd.tierD;
          const tIdx = Math.max(0, Math.min(sd.tiers - 1, Math.floor(tFloat)));
          const frac = Math.max(0, Math.min(1, tFloat - tIdx));
          // 84% dead-flat flooded terrace shelf + 16% smooth earthen riser into the next tier!
          let targetH = sd.tierHeights[tIdx];
          if (frac > 0.84 && tIdx < sd.tiers - 1) {
            const rf = (frac - 0.84) / 0.16;
            const rs = rf * rf * (3 - 2 * rf);
            targetH = sd.tierHeights[tIdx] * (1 - rs) + sd.tierHeights[tIdx + 1] * rs;
          }
          h = h * (1 - smoothB) + targetH * smoothB;
        }
      }
    }

    // #13 TROPIKA MOUNTAIN TUNNELS — Open graded road bore & portal approaches + flanking volcanic shoulders!
    if (this.tropikaTunnels && gx > 55000 && gz > 48000) {
      for (let i = 0; i < this.tropikaTunnels.length; i++) {
        const tn = this.tropikaTunnels[i];
        if (!Number.isFinite(tn._floorY)) continue;
        const tdx = gx - tn.x, tdz = gz - tn.z;
        const halfL = tn.length * 0.5;
        const halfW = (tn.width || 11.0) * 0.5;
        const maxR = halfL + 115;
        if (Math.abs(tdx) > maxR || Math.abs(tdz) > maxR) continue;
        const c = Math.cos(-tn.yaw), s = Math.sin(-tn.yaw);
        const lx = tdx * c - tdz * s;
        const lz = tdx * s + tdz * c;
        const absLx = Math.abs(lx);
        const absLz = Math.abs(lz);
        if (absLz < halfL + 95 && absLx < halfW + 18) {
          // Smoothly grade the narrow bore + 95m portal aprons to tn._floorY so both portals are 100% open!
          const uA = absLx <= halfW + 2.5 ? 1.0 : Math.max(0, 1.0 - (absLx - (halfW + 2.5)) / 15.5);
          const uL = absLz <= halfL + 22 ? 1.0 : Math.max(0, 1.0 - (absLz - (halfL + 22)) / 73);
          const u = uA * uL;
          const sm = u * u * (3 - 2 * u);
          h = h * (1 - sm) + tn._floorY * sm;
        }
        // Flanking volcanic mountain shoulders on left & right sides (never blocking the open bore!)
        if (absLz < halfL - 6 && absLx > halfW + 3.0 && absLx < 64) {
          const along = 1.0 - absLz / Math.max(10, halfL - 6);
          const sideT = Math.min(1.0, (absLx - (halfW + 3.0)) / 12.0);
          const outerT = Math.max(0, 1.0 - (absLx - (halfW + 15.0)) / 49.0);
          const shoulder = Math.sin(along * Math.PI * 0.5) * sideT * outerT * outerT * 22.0;
          h += shoulder;
        }
      }
    }

    return h;
  }

  getRampElevation(gx, gz) {
    for (let i = 0; i < KK.LANDMARKS.length; i++) {
      const lm = KK.LANDMARKS[i];
      if (!lm.hasRamp || lm._baseH === undefined) continue;
      const dx = gx - lm.x, dz = gz - lm.z;
      if (Math.abs(dx) > 36 || Math.abs(dz) > 36) continue;
      const c = Math.cos(-lm.rampYaw), s = Math.sin(-lm.rampYaw);
      const lx = dx * c - dz * s, lz = dx * s + dz * c;
      const halfL = lm.rampLen * 0.5, halfW = lm.rampWidth * 0.5;
      if (lx >= -halfL && lx <= halfL && Math.abs(lz) <= halfW) {
        const t = (lx + halfL) / lm.rampLen;
        return lm._baseH + Math.pow(t, 1.25) * lm.rampHeight;
      }
    }
    return null;
  }

  getRenderedChunkHeight(gx, gz) {
    const size = KK.CHUNK_SIZE;
    const segs = KK.CHUNK_SEGMENTS;
    const cx = Math.floor(gx / size);
    const cz = Math.floor(gz / size);
    const chunk = this._chunkIntMap.get((cx + 32768) * 65536 + (cz + 32768));
    if (!chunk || !chunk.heights) return null;

    const fx = ((gx - cx * size) / size) * segs;
    const fz = ((gz - cz * size) / size) * segs;
    const ix = Math.max(0, Math.min(segs - 1, Math.floor(fx)));
    const iz = Math.max(0, Math.min(segs - 1, Math.floor(fz)));
    const u = Math.max(0, Math.min(1, fx - ix));
    const v = Math.max(0, Math.min(1, fz - iz));

    const stride = segs + 1;
    const H = chunk.heights;
    const idxA = iz * stride + ix;
    const hA = H[idxA];           // (0,0)
    const hD = H[idxA + 1];       // (1,0)
    const hB = H[idxA + stride];  // (0,1)
    const hC = H[idxA + stride + 1]; // (1,1)

    // Matches Three.js PlaneGeometry diagonal split (b,d): u+v <= 1 vs u+v > 1!
    if (u + v <= 1.0) {
      return hA + u * (hD - hA) + v * (hB - hA);
    } else {
      return hC + (1.0 - u) * (hB - hC) + (1.0 - v) * (hD - hC);
    }
  }

  getTerrainInfo(gx, gz, forVehicle = true, refY = Infinity) {
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

    // ULTRA-FAST BAKED-CHUNK PATH: When the chunk is already loaded (and we are not inside a chunk build),
    // read exact triangle height + baked surface/mud/pothole/water metadata directly from the chunk,
    // skipping multi-octave fbm, town/landmark/mud/river loops, and road scans completely!
    if (!this._inChunkBuild) {
      const size = KK.CHUNK_SIZE;
      const cx = Math.floor(gx / size);
      const cz = Math.floor(gz / size);
      const chunk = this._chunkIntMap.get((cx + 32768) * 65536 + (cz + 32768));
      if (chunk) {
        if (chunk.isPureOcean) {
          let h = seaL - 28.0 + (this.fbm(gx * 0.0004, gz * 0.0004, 2) - 0.5) * 6.0;
          let surface = "sand";
          let waterSurfaceY = seaL;
          let waterDepth = seaL - h;
          let onBridge = false;
          if (forVehicle) {
            const mbInfo = this.getMegaBridgeInfo(gx, gz);
            if (mbInfo && mbInfo.onDeck && refY >= (mbInfo.deckY - 4.0)) {
              h = mbInfo.deckY;
              surface = mbInfo.isLine ? "tarmac_line" : "race_tarmac";
              waterDepth = 0;
              onBridge = true;
            } else if (this.boatsRef && this.boatsRef.getDriveableSurfaceAt) {
              const bs = this.boatsRef.getDriveableSurfaceAt(gx, gz, h);
              if (bs && bs.height >= h - 0.5) {
                h = bs.height;
                surface = "asphalt";
                waterDepth = 0;
                onBridge = true;
              }
            }
          }
          return { height: h, surface, roadDist: 999999, potholeDepth: 0, mudDepth: 0, waterDepth, waterSurfaceY, onBridge, bridgeHit: null, b: this._oceanBiome };
        }
        if (chunk.heights && chunk.surfaceCodes) {
          const segs = KK.CHUNK_SEGMENTS;
          const fx = ((gx - cx * size) / size) * segs;
          const fz = ((gz - cz * size) / size) * segs;
          const ix = Math.max(0, Math.min(segs - 1, Math.floor(fx)));
          const iz = Math.max(0, Math.min(segs - 1, Math.floor(fz)));
          const u = Math.max(0, Math.min(1, fx - ix));
          const v = Math.max(0, Math.min(1, fz - iz));
          const stride = segs + 1;
          const idxA = iz * stride + ix;
          const idxD = idxA + 1;
          const idxB = idxA + stride;
          const idxC = idxB + 1;
          const H = chunk.heights;
          const hA = H[idxA], hD = H[idxD], hB = H[idxB], hC = H[idxC];
          let h = (u + v <= 1.0)
            ? (hA + u * (hD - hA) + v * (hB - hA))
            : (hC + (1.0 - u) * (hB - hC) + (1.0 - v) * (hD - hC));

          const nix = u >= 0.5 ? (ix + 1) : ix;
          const niz = v >= 0.5 ? (iz + 1) : iz;
          const nIdx = niz * stride + nix;
          let surface = KK_SURFACE_NAMES[chunk.surfaceCodes[nIdx]] || "grass";
          let inTunnel = false, tunnelCeilingY = Infinity;
          if (this.getTunnelInfoAt) {
            const tHit = this.getTunnelInfoAt(gx, gz);
            if (tHit && tHit.inBore && Number.isFinite(tHit.floorY)) {
              h = h * (1.0 - tHit.blend) + tHit.floorY * tHit.blend;
              surface = "asphalt";
              inTunnel = true;
              tunnelCeilingY = tHit.ceilingY;
            }
          }

          let mudDepth = 0;
          const M = chunk.mudDepths;
          if (M !== null) {
            const omu = 1 - u, omv = 1 - v;
            mudDepth = (M[idxA] * omu * omv + M[idxD] * u * omv + M[idxB] * omu * v + M[idxC] * u * v) * 0.01;
          }

          let potholeDepth = 0;
          if (forVehicle && (surface === "asphalt" || surface === "bad_road")) {
            // Exact analytical pothole evaluation (zero 4m vertex aliasing — 100% synced to 3D craters!)
            potholeDepth = this.getPotholeDepth(gx, gz, 0, null, h);
          } else if (chunk.potholeDepths !== null) {
            const P = chunk.potholeDepths;
            const omu = 1 - u, omv = 1 - v;
            potholeDepth = (P[idxA] * omu * omv + P[idxD] * u * omv + P[idxB] * omu * v + P[idxC] * u * v) * 0.005;
          }

          let waterSurfaceY = -9999, waterDepth = 0, onBridge = false, bridgeHit = null;
          const W = chunk.waterSurfaceYs;
          if (W !== null) {
            const wA = W[idxA], wD = W[idxD], wB = W[idxB], wC = W[idxC];
            let wSum = 0, wWt = 0;
            const omu = 1 - u, omv = 1 - v;
            if (wA > -5000) { const wt = omu * omv; wSum += wA * wt; wWt += wt; }
            if (wD > -5000) { const wt = u * omv;   wSum += wD * wt; wWt += wt; }
            if (wB > -5000) { const wt = omu * v;   wSum += wB * wt; wWt += wt; }
            if (wC > -5000) { const wt = u * v;     wSum += wC * wt; wWt += wt; }
            if (wWt > 0.0001) {
              waterSurfaceY = wSum / wWt;
              if (h < waterSurfaceY) waterDepth = waterSurfaceY - h;
            }
          }

          if (forVehicle) {
            // Layer 6-Lane Ocean Mega-Bridge Deck cleanly on top (fast AABB reject when away!)
            if (chunk.hasMegaBridge) {
              const mbInfo = this.getMegaBridgeInfo(gx, gz);
              if (mbInfo && mbInfo.onDeck && refY >= (mbInfo.deckY - 4.0) && mbInfo.deckY >= h - 0.35) {
                h = mbInfo.deckY;
                surface = mbInfo.isLine ? "tarmac_line" : "race_tarmac";
                waterDepth = 0;
                mudDepth = 0;
                potholeDepth = 0;
                onBridge = true;
              }
            }

            // Layer Zolotoy City Elevated Overpass Bridges (cars can drive OVER and UNDER!)
            if (chunk.hasCityOverpass) {
              const ovInfo = this.getCityOverpassInfo(gx, gz, refY);
              if (ovInfo && ovInfo.onDeck && ovInfo.deckY >= h - 0.25) {
                h = ovInfo.deckY;
                surface = ovInfo.isCenterLine ? "tarmac_line" : "race_tarmac";
                waterDepth = 0;
                mudDepth = 0;
                potholeDepth = 0;
                onBridge = true;
              }
            }

            // Layer exact analytical Bridge Deck cleanly on top (and allow BTR-80 swimming underneath!)
            if (chunk.hasBridge) {
              const bInfo = this.getBridgeInfo(gx, gz);
              if (bInfo && bInfo.onDeck && bInfo.plankIntact && refY >= (bInfo.deckYAt - 3.2)) {
                const sag = bInfo.bridgeObj ? (bInfo.bridgeObj.plankSag[bInfo.plankIdx] || 0) : 0;
                const deckH = bInfo.deckYAt - sag;
                if (deckH >= h - 0.15) {
                  h = deckH;
                  surface = bInfo.tDef.surface || "wood";
                  waterDepth = 0;
                  mudDepth = 0;
                  potholeDepth = 0;
                  onBridge = true;
                  bridgeHit = bInfo;
                }
              }
            }

            // Custom Walkable/Driveable Cylindrical Platforms (e.g. Bastion-140 Vault Pad & Plinth)
            if (this.customPlatforms && this.customPlatforms.length > 0) {
              for (let cp = 0; cp < this.customPlatforms.length; cp++) {
                const pl = this.customPlatforms[cp];
                if (Math.abs(gx - pl.cx) > pl.rBot || Math.abs(gz - pl.cz) > pl.rBot) continue;
                const d = Math.hypot(gx - pl.cx, gz - pl.cz);
                if (d < pl.rBot) {
                  const t = d <= pl.rTop ? 1.0 : (pl.rBot - d) / Math.max(0.01, pl.rBot - pl.rTop);
                  const platY = h + (pl.topY - h) * t;
                  if (platY > h) {
                    h = platY;
                    surface = pl.surface || "asphalt";
                    waterDepth = 0;
                    mudDepth = 0;
                    potholeDepth = 0;
                  }
                }
              }
            }

            // Layer Driveable Stunt Ramp cleanly on top
            if (chunk.hasRamp) {
              const rampY = this.getRampElevation(gx, gz);
              if (rampY !== null && rampY > h) {
                h = rampY;
                surface = "asphalt";
              }
            }

            // v15.4.2 SOLID COLLIDABLE PORT PIERS + LANDWARD APPROACH RAMPS + SIDE LAUNCH RAMPS!
            if (chunk.hasPort && KK.PORTS) {
              for (let pi = 0; pi < KK.PORTS.length; pi++) {
                const pt = KK.PORTS[pi];
                const dxP = gx - pt.x, dzP = gz - pt.z;
                if (Math.abs(dxP) > 76 || Math.abs(dzP) > 76) continue;
                const cp = Math.cos(-(pt.yaw || 0)), sp = Math.sin(-(pt.yaw || 0));
                const lxP = dxP * cp + dzP * sp;
                const lzP = -dxP * sp + dzP * cp;
                const iid = pt.islandId;
                const isTropPier = (iid === 1 || iid === 4 || iid === 6 || iid === 7 || iid === 8 || iid === 9);
                const isSmallCay = (iid === 4 || iid === 9);
                const pierY = isTropPier ? (seaL + 2.825) : (seaL + 2.95);
                const halfW = (iid === 2) ? 22.0 : (isSmallCay ? 7.2 : ((iid === 1 || iid === 5 || iid === 6 || iid === 7 || iid === 8) ? 10.0 : 12.2));
                const minZ  = (iid === 2) ? -16.0 : (isTropPier ? -10.0 : -12.0);
                const maxZ  = (iid === 2) ? 53.0 : (isSmallCay ? 29.0 : ((iid === 1 || iid === 6 || iid === 7 || iid === 8) ? 34.0 : ((iid === 5) ? 31.0 : 37.0)));

                if (Math.abs(lxP) <= halfW && lzP >= minZ && lzP <= maxZ) {
                  if (pierY >= h - 0.5) {
                    h = pierY; surface = "asphalt"; waterDepth = 0; mudDepth = 0; potholeDepth = 0; onBridge = true;
                    break;
                  }
                }
                if (Math.abs(lxP) <= halfW && lzP < minZ && lzP >= minZ - 16.0) {
                  const uR = 1.0 - (minZ - lzP) / 16.0;
                  const rampH = h * (1.0 - uR) + pierY * uR;
                  if (rampH >= h - 0.25) {
                    h = rampH; surface = "asphalt"; waterDepth = 0; mudDepth = 0; potholeDepth = 0; onBridge = true;
                    break;
                  }
                }
                const rX = (iid === 2) ? 27.0 : (isSmallCay ? 11.5 : ((iid === 1 || iid === 6 || iid === 7 || iid === 8) ? 14.5 : ((iid === 5) ? 13.5 : 16.5)));
                const rW = (iid === 2) ? 7.5 : 5.5;
                const rZ0 = (iid === 2) ? 12.0 : 5.0;
                const rZ1 = (iid === 2) ? 36.0 : 28.0;
                if (Math.abs(lxP - rX) <= rW && lzP >= rZ0 && lzP <= rZ1) {
                  const uL = (lzP - rZ0) / (rZ1 - rZ0);
                  const launchH = pierY * (1.0 - uL) + (seaL - 0.6) * uL;
                  if (launchH >= h - 0.5) {
                    h = launchH; surface = "asphalt"; waterDepth = Math.max(0, seaL - h); mudDepth = 0; potholeDepth = 0; onBridge = true;
                    break;
                  }
                }
              }
            }

            // v15.4 DRIVE-ON PHYSICAL BOAT RAMPS & CARGO DECKS!
            if (this.boatsRef && this.boatsRef.getDriveableSurfaceAt) {
              const bs = this.boatsRef.getDriveableSurfaceAt(gx, gz, h);
              if (bs && bs.height >= h - 0.5) {
                h = bs.height;
                surface = "asphalt";
                waterDepth = 0;
                mudDepth = 0;
                potholeDepth = 0;
                onBridge = true;
              }
            }
            // v29.8 DRIVE-ON PHYSICAL CARGO AIRCRAFT RAMPS & HOLD DECKS (An-225 & Il-76MD!)
            if (this.planesRef && this.planesRef.getDriveableSurfaceAt) {
              const ps = this.planesRef.getDriveableSurfaceAt(gx, gz, h, refY);
              if (ps && ps.height >= h - 0.5) {
                h = ps.height;
                surface = "asphalt";
                waterDepth = 0;
                mudDepth = 0;
                potholeDepth = 0;
                onBridge = true;
              }
            }
            // Analytical racetrack ribbon height & crisp kerb surface (eliminates 4m grid aliasing & matches depressed terrain!)
            if (this.getSmoothTarmacInfo) {
              const tFast = this.getSmoothTarmacInfo(gx, gz);
              if (tFast && (tFast.onTrack || tFast.onKerb)) {
                h = tFast.targetY + (tFast.onKerb ? 0.125 : 0.085);
                potholeDepth = 0;
                mudDepth = 0;
                waterDepth = 0;
                if (tFast.zone && tFast.zone.isRallyTrack) {
                  surface = tFast.onKerb ? "kerb" : "gravel";
                } else {
                  surface = tFast.onKerb ? "kerb" : (tFast.onCenterLine ? "tarmac_line" : "race_tarmac");
                }
              }
            }
            // Ostrov Solnechny West Arch Bridge & East Wooden Lagoon Pier (solid drivable & walkable deck!)
            if (KK.HOUSING_DISTRICT && KK.HOUSING_DISTRICT._baseH !== undefined) {
              const hd = KK.HOUSING_DISTRICT;
              const lxH = gx - hd.x, lzH = gz - hd.z;
              const bStart = hd.bridgeStartX !== undefined ? hd.bridgeStartX : -352;
              const bEnd = hd.bridgeEndX !== undefined ? hd.bridgeEndX : -224;
              if (lxH >= bStart - 4 && lxH <= bEnd + 4 && Math.abs(lzH) < 7.8) {
                const tB = Math.max(0, Math.min(1, (lxH - bStart) / Math.max(1, bEnd - bStart)));
                const deckY = hd._baseH + 0.14 + Math.sin(tB * Math.PI) * (hd.bridgeArchH || 3.6);
                if (refY >= deckY - 4.5 && deckY >= h - 0.5) {
                  h = deckY;
                  surface = Math.abs(lzH) < 0.28 ? "tarmac_line" : "asphalt";
                  waterDepth = 0;
                  mudDepth = 0;
                  potholeDepth = 0;
                  onBridge = true;
                }
              } else if (lxH >= 220 && lxH <= 272 && Math.abs(lzH) < 3.8) {
                const pierY = hd._baseH - 0.35;
                if (refY >= pierY - 3.0 && pierY >= h - 0.5) {
                  h = pierY;
                  surface = "wood";
                  waterDepth = 0;
                  mudDepth = 0;
                  potholeDepth = 0;
                  onBridge = true;
                }
              } else if (Math.abs(lxH) <= (hd.islandHalfX || 232) + 2 && Math.abs(lzH) <= (hd.islandHalfZ || 118) + 2) {
                // Clean paved town/sidewalk ground across all of Ostrov Solnechny (cars NEVER get muddy/dirty inside town!)
                surface = "asphalt";
                mudDepth = 0;
                potholeDepth = 0;
              } else if (lxH >= (hd.blossomStartX || -780) - 6 && lxH <= bStart && Math.abs(lzH) < 9.5) {
                surface = "asphalt";
                mudDepth = 0;
                potholeDepth = 0;
              }
            }
          }

          const b = chunk.biomeWeights;
          if (!onBridge && h < seaL) {
            waterSurfaceY = Math.max(waterSurfaceY, seaL);
            waterDepth = Math.max(waterDepth, seaL - h);
            surface = (b.volcanic > 0.4) ? "volcanic" : "sand";
          }

          return { height: h, surface, roadDist: 999999, potholeDepth, mudDepth, waterDepth, waterSurfaceY, onBridge, bridgeHit, b, inTunnel, tunnelCeilingY };
        }
      }
    }

    // ANALYTICAL FALLBACK PATH (Used during chunk baking or when target chunk is not yet loaded)
    const islInfo = this._getIslandInfoInto(gx, gz, this._islOut);
    const b = this.getBiomeWeights(gx, gz, islInfo);
    let h = this.getBaseHeight(gx, gz, islInfo, b);
    let surface = b.volcanic > 0.42 ? "volcanic"
      : (b.arctic > 0.42 ? "snow"
      : (b.desert > 0.45 ? "sand"
      : (b.savanna > 0.42 ? "gravel"
      : (b.tropical > 0.42 ? "grass" : "grass"))));
    let potholeDepth = 0, mudDepth = 0;
    let waterSurfaceY = -9999, waterDepth = 0, onBridge = false, bridgeHit = null;

    const bInfo = this.getBridgeInfo(gx, gz);
    const abutSuppress = bInfo ? bInfo.abutmentBlend : 0;

    // 1. Road flattening + potholes (bridge causeways stay pothole-free)
    const road = this._getNearestRoadInto(gx, gz, this._roadOut);
    if (road.seg && road.dist < road.seg.width * 1.9) {
      const centerH = this.getBaseHeight(road.cx, road.cz);
      const inner = road.seg.width * 0.58, outer = road.seg.width * 1.9;
      let blend = 1.0;
      if (road.dist > inner) {
        blend = 1.0 - (road.dist - inner) / (outer - inner);
        blend = blend * blend * (3 - 2 * blend);
      }
      const camberTilt = road.seg.isMountain ? Math.sin(road.cx * 0.015) * 0.14 * (road.dist / road.seg.width) : 0;
      h = h * (1 - blend) + (centerH + camberTilt) * blend;
      if (road.dist < road.seg.width * 0.56) {
        if (road.seg.isModernHwy || road.seg.isCityGrid) {
          surface = road.dist < 0.45 ? "tarmac_line" : "race_tarmac";
        } else if ((b.tropical || 0) > 0.45) {
          surface = "bad_road";
          if (abutSuppress < 0.15) {
            potholeDepth = this.getPotholeDepth(gx, gz, road.dist, road.seg) * 1.45;
            h -= potholeDepth;
          }
        } else if ((b.arctic || 0) > 0.45 || h > 185) {
          surface = "snow";
        } else if (road.seg.isDirtSpur || (b.desert || 0) > 0.46 || (b.volcanic || 0) > 0.46) {
          surface = (b.desert || 0) > 0.46 ? "sand" : "gravel";
          if (abutSuppress < 0.15) {
            potholeDepth = this.getPotholeDepth(gx, gz, road.dist, road.seg) * 0.85;
            h -= potholeDepth;
          }
        } else {
          surface = "asphalt";
          if (abutSuppress < 0.15) {
            potholeDepth = this.getPotholeDepth(gx, gz, road.dist, road.seg);
            h -= potholeDepth;
          }
        }
      } else if (road.dist < road.seg.width * 0.95) {
        surface = "gravel";
      }
    }

    // 2. Continuous Great Krasnaya River (Clean Valley Trough Carving — NO Rim-Lift — + Wide Gentle Shallow Fords!)
    const rc = this._getRiverChannelInto(gx, gz, this._riverOut);
    if (rc.seg && rc.dist < rc.seg.halfWidth + 58) {
      const rWaterY = rc.waterY;
      const hw = rc.seg.halfWidth;
      const ford = this._getRiverFordInfoInto(gx, gz, this._fordOut);
      const targetDepth = rc.seg.depth * (1.0 - ford.blend) + ford.depth * ford.blend;
      const bedY = rWaterY - targetDepth;

      if (ford.blend > 0.01 && abutSuppress < 0.5) {
        // Wide, gentle driveable gravel ramp approaches on BOTH banks (0 .. hw+52m) down to flat 0.44-0.52m cobble bed!
        const fordBedHalf = hw * 0.85;
        const fordOuter = hw + 52.0;
        let rampBlend = 0;
        if (rc.dist <= fordBedHalf) rampBlend = 1.0;
        else if (rc.dist < fordOuter) {
          const u = 1.0 - (rc.dist - fordBedHalf) / (fordOuter - fordBedHalf);
          rampBlend = u * u * (3 - 2 * u);
        }
        const effFord = rampBlend * ford.blend * (1.0 - abutSuppress);
        if (effFord > 0.001) {
          const fordBedY = rWaterY - ford.depth;
          h = h * (1.0 - effFord) + fordBedY * effFord;
        }
        // Also blend any residual normal-channel depth outside ford core cleanly downward only
        if (ford.blend < 0.99 && rc.dist < hw + 56.0) {
          let chB = rc.dist <= hw * 0.55 ? 1.0 : Math.max(0, 1.0 - (rc.dist - hw * 0.55) / (hw * 0.45 + 56.0));
          chB = chB * chB * (3 - 2 * chB) * (1.0 - ford.blend) * (1.0 - abutSuppress);
          const carvedH = h * (1.0 - chB) + bedY * chB;
          if (carvedH < h) h = carvedH;
        }
      } else {
        // Clean valley trough out to hw + 56m, blending terrain strictly DOWN to riverbed (never pushing banks up!)
        let channelBlend = 0;
        if (rc.dist <= hw * 0.55) channelBlend = 1.0;
        else if (rc.dist < hw + 56.0) {
          const u = 1.0 - (rc.dist - hw * 0.55) / (hw * 0.45 + 56.0);
          channelBlend = u * u * (3 - 2 * u);
        }
        const effBlend = channelBlend * (1.0 - abutSuppress);
        if (effBlend > 0.001) {
          const carvedH = h * (1.0 - effBlend) + bedY * effBlend;
          if (carvedH < h) h = carvedH;
        }
      }

      if (h < rWaterY && rc.dist < hw + 24 && abutSuppress < 0.5) {
        waterSurfaceY = Math.max(waterSurfaceY, rWaterY);
        waterDepth = Math.max(waterDepth, rWaterY - h);
        if (ford.blend > 0.20) {
          surface = "gravel";
          mudDepth = 0;
          potholeDepth = 0;
        } else {
          surface = waterDepth < 0.9 ? "gravel" : "mud";
          if (waterDepth < 0.9) mudDepth = 0;
        }
      } else if (ford.blend > 0.18 && rc.dist < hw + 52 && abutSuppress < 0.45) {
        surface = "gravel";
        mudDepth = 0;
        potholeDepth = 0;
      } else if (rc.dist < hw + 18 && abutSuppress < 0.35) {
        surface = "gravel";
      }
    }

    // 2B. Smooth High-Grip Tarmac Proving Grounds & Tropika Gravel Rally Stage!
    const tarmac = this.getSmoothTarmacInfo(gx, gz);
    if (tarmac && (tarmac.onTrack || tarmac.onKerb)) {
      // Match exact 3D race mesh height (+0.085 track / +0.125 kerb) for all queries so ground normals stay 100% flat & smooth!
      h = tarmac.targetY + (tarmac.onKerb ? 0.125 : 0.085);
      potholeDepth = 0;
      mudDepth = 0;
      waterDepth = 0;
      if (tarmac.zone && tarmac.zone.isRallyTrack) {
        surface = tarmac.onKerb ? "kerb" : "gravel";
      } else {
        surface = tarmac.onKerb ? "kerb" : (tarmac.onCenterLine ? "tarmac_line" : "race_tarmac");
      }
    }

    // 2B2. Buttons' Solid Rock Desert Mesa (Sandwyrm-Proof!)
    if (KK.BUTTONS_MESA) {
      const hm = KK.BUTTONS_MESA;
      const dHm = Math.hypot(gx - hm.x, gz - hm.z);
      if (dHm < hm.radius + 10) {
        surface = "rock";
        mudDepth = 0;
        potholeDepth = 0;
      }
    }

    // 2C. Really Bad Roads ("Devil's Washbasin" & "Rzhavsk Bomb-Crater Highway")
    const badRoad = this.getBadRoadInfo(gx, gz);
    if (badRoad && abutSuppress < 0.2) {
      h += badRoad.deltaH;
      mudDepth = Math.max(mudDepth, badRoad.mud);
      if (badRoad.factor > 0.25) {
        potholeDepth = Math.max(potholeDepth, Math.max(0, -badRoad.deltaH));
        surface = badRoad.deltaH < -0.18 ? "mud" : "bad_road";
      }
    }

    // 3. Isolated River Fords & Smooth Contoured Zolotoy Savanna Oasis Lakes (#15)
    for (let i = 0; i < KK.RIVERS.length; i++) {
      const rv = KK.RIVERS[i];
      const dx = gx - rv.x, dz = gz - rv.z;
      const maxR = Math.max(rv.rx, rv.rz) * 1.45 + 35;
      if (Math.abs(dx) > maxR || Math.abs(dz) > maxR) continue;
      const c = Math.cos(-rv.yaw), s = Math.sin(-rv.yaw);
      const lx = dx * c - dz * s, lz = dx * s + dz * c;
      const angL = Math.atan2(lz, lx);
      const wobble = this._getLakeWobble(rv, i, angL);
      const effRx = rv.rx * wobble, effRz = rv.rz * wobble;
      const norm = (lx * lx) / (effRx * effRx) + (lz * lz) / (effRz * effRz);
      if (norm < 1.65) {
        const lakeY = this._getLakeWaterY(rv);
        if (rv.isSavannaLake) {
          const distF = Math.sqrt(norm);
          if (distF < 1.28) {
            const blend = distF <= 0.88 ? 1.0 : Math.max(0, 1.0 - (distF - 0.88) / 0.40);
            const sm = blend * blend * (3.0 - 2.0 * blend);
            const targetH = distF < 0.94
              ? (lakeY - Math.pow(Math.max(0, 1.0 - distF / 0.94), 0.72) * (rv.depth + 0.6))
              : (lakeY + 0.35 + (distF - 0.94) * 3.2);
            const effSm = sm * (1.0 - abutSuppress);
            h = h * (1.0 - effSm) + targetH * effSm;
            if (distF >= 0.86 && distF <= 1.14 && abutSuppress < 0.5) surface = "sand";
          }
          if (norm < 1.04) {
            waterSurfaceY = Math.max(waterSurfaceY, lakeY);
            if (h < lakeY && abutSuppress < 0.5) {
              waterDepth = Math.max(waterDepth, lakeY - h);
              surface = (waterDepth < 0.55) ? "sand" : "mud";
            }
          }
        } else if (norm < 1.35) {
          const bedDrop = Math.max(0, 1 - norm / 1.15) * (rv.depth + 0.5) * (1.0 - abutSuppress);
          h -= bedDrop;
          waterSurfaceY = Math.max(waterSurfaceY, lakeY);
          if (h < waterSurfaceY && abutSuppress < 0.5) { waterDepth = Math.max(waterDepth, waterSurfaceY - h); surface = "mud"; }
        }
      }
    }

    // 3B. Ostrov Solnechny Surrounding Turquoise Lagoon & Golden Sandy Beaches
    if (KK.HOUSING_DISTRICT && KK.HOUSING_DISTRICT._baseH !== undefined) {
      const hd = KK.HOUSING_DISTRICT;
      const dxH = Math.abs(gx - hd.x), dzH = Math.abs(gz - hd.z);
      const ihx = hd.islandHalfX || 232, ihz = hd.islandHalfZ || 112;
      if (dxH < ihx + 122 && dzH < ihz + 122) {
        const exH = Math.max(0, dxH - ihx), ezH = Math.max(0, dzH - ihz);
        const dEdge = Math.hypot(exH, ezH);
        if (dEdge > 2 && dEdge < 118) {
          const wY = hd._baseH - (hd.lagoonWaterDrop || 2.2);
          waterSurfaceY = Math.max(waterSurfaceY, wY);
          if (h < wY) {
            waterDepth = Math.max(waterDepth, wY - h);
            surface = waterDepth < 0.85 ? "sand" : "mud";
          } else if (dEdge < 18 || dEdge > 90) {
            surface = "sand";
          }
        }
      }
    }

    // 4. Mud Bogs (never spoil shallow cobble river fords!)
    const fordMudChk = this._getRiverFordInfoInto(gx, gz, this._fordOut);
    if (fordMudChk.blend < 0.25) {
      for (let i = 0; i < KK.MUD_ZONES.length; i++) {
        const m = KK.MUD_ZONES[i];
        const d = Math.hypot(gx - m.x, gz - m.z);
        if (d < m.r && abutSuppress < 0.35) {
          const f = 1 - d / m.r;
          const ruts = Math.sin(gx * 0.65) * 0.14 * f;
          mudDepth = Math.max(mudDepth, m.depth * f);
          h -= mudDepth * 0.45 + ruts;
          surface = "mud";
        }
      }
    }

    // 5. Bridge Ravine + Smooth Graded Approach Abutments
    if (bInfo) {
      if (bInfo.ravineDrop > 0.01) {
        h -= bInfo.ravineDrop * (1.0 - abutSuppress);
      }
      if (abutSuppress > 0.002) {
        h = h * (1.0 - abutSuppress) + bInfo.abutmentTargetY * abutSuppress;
        if (abutSuppress > 0.45) {
          waterDepth = 0;
          mudDepth = 0;
          surface = bInfo.bridge.style === "concrete" ? "asphalt" : "gravel";
        }
      } else if (bInfo.ravineDrop > 2.5) {
        surface = "rock";
      }
    }

    // 5B. 6-Lane Ocean Mega-Bridge Coastal Approach Embankments (zero lip/seam at both bridgeheads!)
    const mbInfo = this.getMegaBridgeInfo(gx, gz);
    if (mbInfo && mbInfo.embankmentBlend > 0.002) {
      h = h * (1.0 - mbInfo.embankmentBlend) + mbInfo.embankmentY * mbInfo.embankmentBlend;
      if (mbInfo.embankmentBlend > 0.45) {
        waterDepth = 0;
        mudDepth = 0;
        potholeDepth = 0;
        surface = mbInfo.isLine ? "tarmac_line" : "race_tarmac";
      }
    }

    // 6. For physics queries (`forVehicle = true`), SNAP base ground height to the EXACT rendered chunk triangle!
    //    This guarantees ZERO visual/physics mismatch on mountains, slopes, hills, or bridge approaches!
    if (forVehicle) {
      const meshH = this.getRenderedChunkHeight(gx, gz);
      if (meshH !== null) {
        h = meshH;
        if (waterSurfaceY > -5000 && h < waterSurfaceY) waterDepth = waterSurfaceY - h;
        else if (waterSurfaceY > -5000 && h >= waterSurfaceY) waterDepth = 0;
      }

      // Layer 6-Lane Ocean Mega-Bridge Deck cleanly on top
      if (mbInfo && mbInfo.onDeck && refY >= (mbInfo.deckY - 4.0) && mbInfo.deckY >= h - 0.35) {
        h = mbInfo.deckY;
        surface = mbInfo.isLine ? "tarmac_line" : "race_tarmac";
        waterDepth = 0;
        mudDepth = 0;
        potholeDepth = 0;
        onBridge = true;
      }

      // Layer Zolotoy City Elevated Overpass Bridges (drive OVER and UNDER!)
      const ovInfo = this.getCityOverpassInfo(gx, gz, refY);
      if (ovInfo && ovInfo.onDeck && ovInfo.deckY >= h - 0.25) {
        h = ovInfo.deckY;
        surface = ovInfo.isCenterLine ? "tarmac_line" : "race_tarmac";
        waterDepth = 0;
        mudDepth = 0;
        potholeDepth = 0;
        onBridge = true;
      }

      // Layer Ostrov Solnechny Arch Bridge (West Lagoon Crossing) & East Wooden Lagoon Pier!
      if (KK.HOUSING_DISTRICT && KK.HOUSING_DISTRICT._baseH !== undefined) {
        const hd = KK.HOUSING_DISTRICT;
        const lxH = gx - hd.x, lzH = gz - hd.z;
        const bStart = hd.bridgeStartX !== undefined ? hd.bridgeStartX : -352;
        const bEnd = hd.bridgeEndX !== undefined ? hd.bridgeEndX : -224;
        if (lxH >= bStart - 4 && lxH <= bEnd + 4 && Math.abs(lzH) < 7.8) {
          const tB = Math.max(0, Math.min(1, (lxH - bStart) / Math.max(1, bEnd - bStart)));
          const deckY = hd._baseH + 0.14 + Math.sin(tB * Math.PI) * (hd.bridgeArchH || 3.6);
          if (refY >= deckY - 3.2 && deckY >= h - 0.35) {
            h = deckY;
            surface = Math.abs(lzH) < 0.28 ? "tarmac_line" : "asphalt";
            waterDepth = 0;
            mudDepth = 0;
            potholeDepth = 0;
            onBridge = true;
          }
        } else if (lxH >= 220 && lxH <= 272 && Math.abs(lzH) < 3.8) {
          const pierY = hd._baseH - 0.35;
          if (refY >= pierY - 2.2 && pierY >= h - 0.35) {
            h = pierY;
            surface = "wood";
            waterDepth = 0;
            mudDepth = 0;
            potholeDepth = 0;
            onBridge = true;
          }
        }
      }

      // Layer exact analytical Bridge Deck cleanly on top (and allow BTR-80 swimming underneath!)
      if (bInfo && bInfo.onDeck && bInfo.plankIntact && refY >= (bInfo.deckYAt - 3.2)) {
        const sag = bInfo.bridgeObj ? (bInfo.bridgeObj.plankSag[bInfo.plankIdx] || 0) : 0;
        const deckH = bInfo.deckYAt - sag;
        if (deckH >= h - 0.15) {
          h = deckH;
          surface = bInfo.tDef.surface || "wood";
          waterDepth = 0;
          mudDepth = 0;
          onBridge = true;
          bridgeHit = bInfo;
        }
      }

      // Layer Driveable Stunt Ramp cleanly on top
      const rampY = this.getRampElevation(gx, gz);
      if (rampY !== null && rampY > h) {
        h = rampY;
        surface = "asphalt";
      }

      // v15.4.2 SOLID COLLIDABLE PORT PIERS + LANDWARD APPROACH RAMPS + SIDE LAUNCH RAMPS!
      if (KK.PORTS) {
        for (let pi = 0; pi < KK.PORTS.length; pi++) {
          const pt = KK.PORTS[pi];
          const dxP = gx - pt.x, dzP = gz - pt.z;
          if (Math.abs(dxP) > 76 || Math.abs(dzP) > 76) continue;
          const cp = Math.cos(-(pt.yaw || 0)), sp = Math.sin(-(pt.yaw || 0));
          const lxP = dxP * cp + dzP * sp;
          const lzP = -dxP * sp + dzP * cp;
          const iid = pt.islandId;
          const isTropPier = (iid === 1 || iid === 4 || iid === 6 || iid === 7 || iid === 8 || iid === 9);
          const isSmallCay = (iid === 4 || iid === 9);
          const pierY = isTropPier ? (seaL + 2.825) : (seaL + 2.95);
          const halfW = (iid === 2) ? 22.0 : (isSmallCay ? 7.2 : ((iid === 1 || iid === 5 || iid === 6 || iid === 7 || iid === 8) ? 10.0 : 12.2));
          const minZ  = (iid === 2) ? -16.0 : (isTropPier ? -10.0 : -12.0);
          const maxZ  = (iid === 2) ? 53.0 : (isSmallCay ? 29.0 : ((iid === 1 || iid === 6 || iid === 7 || iid === 8) ? 34.0 : ((iid === 5) ? 31.0 : 37.0)));

          // 1) Main horizontal pier deck (extended +1m seaward to bridge seamlessly to ship ramps!)
          if (Math.abs(lxP) <= halfW && lzP >= minZ && lzP <= maxZ) {
            if (pierY >= h - 0.5) {
              h = pierY; surface = "asphalt"; waterDepth = 0; mudDepth = 0; onBridge = true;
              break;
            }
          }
          // 2) Smooth sloped landward approach ramp (16m long) so cars climb cleanly onto the pier!
          if (Math.abs(lxP) <= halfW && lzP < minZ && lzP >= minZ - 16.0) {
            const u = 1.0 - (minZ - lzP) / 16.0;
            const rampH = h * (1.0 - u) + pierY * u;
            if (rampH >= h - 0.25) {
              h = rampH; surface = "asphalt"; waterDepth = 0; mudDepth = 0; onBridge = true;
              break;
            }
          }
          // 3) Solid driveable side boat launch ramp!
          const rX = (iid === 2) ? 27.0 : (isSmallCay ? 11.5 : ((iid === 1 || iid === 6 || iid === 7 || iid === 8) ? 14.5 : ((iid === 5) ? 13.5 : 16.5)));
          const rW = (iid === 2) ? 7.5 : 5.5;
          const rZ0 = (iid === 2) ? 12.0 : 5.0;
          const rZ1 = (iid === 2) ? 36.0 : 28.0;
          if (Math.abs(lxP - rX) <= rW && lzP >= rZ0 && lzP <= rZ1) {
            const u = (lzP - rZ0) / (rZ1 - rZ0);
            const launchH = pierY * (1.0 - u) + (seaL - 0.6) * u;
            if (launchH >= h - 0.5) {
              h = launchH; surface = "asphalt"; waterDepth = Math.max(0, seaL - h); mudDepth = 0; onBridge = true;
              break;
            }
          }
        }
      }

      // v15.4 DRIVE-ON PHYSICAL BOAT RAMPS & CARGO DECKS!
      if (this.boatsRef && this.boatsRef.getDriveableSurfaceAt) {
        const bs = this.boatsRef.getDriveableSurfaceAt(gx, gz, h);
        if (bs && bs.height >= h - 0.5) {
          h = bs.height;
          surface = "asphalt";
          waterDepth = 0;
          mudDepth = 0;
          onBridge = true;
        }
      }
      // v29.8 DRIVE-ON PHYSICAL CARGO AIRCRAFT RAMPS & HOLD DECKS (An-225 & Il-76MD!)
      if (this.planesRef && this.planesRef.getDriveableSurfaceAt) {
        const ps = this.planesRef.getDriveableSurfaceAt(gx, gz, h, refY);
        if (ps && ps.height >= h - 0.5) {
          h = ps.height;
          surface = "asphalt";
          waterDepth = 0;
          mudDepth = 0;
          onBridge = true;
        }
      }
    }

    const airInfo = this.getAirstripInfo(gx, gz);
    if (airInfo && airInfo.onRunway) {
      surface = airInfo.isLine ? "tarmac_line" : (airInfo.strip.surface === "asphalt" ? "race_tarmac" : "gravel");
    }

    // Coastal Sandy Beaches & Open Ocean Water Depth!
    if (!onBridge) {
      if (h < seaL) {
        waterSurfaceY = Math.max(waterSurfaceY, seaL);
        waterDepth = Math.max(waterDepth, seaL - h);
        surface = (b.volcanic > 0.4) ? "volcanic" : "sand";
      } else if (h < seaL + 4.8 && (b.arctic || 0) < 0.45 && b.volcanic < 0.45 && surface !== "asphalt" && surface !== "race_tarmac" && surface !== "tarmac_line") {
        surface = "sand";
      }
    }

    // Stage 2: Universal Urban, Suburban & Village Pavement (NEVER overwrites roads, tarmac, bridges or water!)
    const isRoadOrProtected = (
      onBridge || waterDepth > 0.05 ||
      surface === "asphalt" || surface === "race_tarmac" || surface === "tarmac_line" ||
      surface === "kerb" || surface === "bad_road" || surface === "wood"
    );
    if (!isRoadOrProtected) {
      let paved = false;
      if (KK.ZOLOTOY_CITY) {
        const zc = KK.ZOLOTOY_CITY;
        if (Math.abs(gx - zc.cx) < (zc.halfSpan + 24) && Math.abs(gz - zc.cz) < (zc.halfSpan + 24)) {
          surface = "pavement";
          paved = true;
        }
      }
      if (!paved) {
        for (let i = 0; i < KK.TOWNS.length; i++) {
          const tw = KK.TOWNS[i];
          const pRad = tw.isMetro ? 140 : (tw.biome === "savanna" ? 112 : 96);
          const dxT = gx - tw.x, dzT = gz - tw.z;
          if (dxT > pRad || dxT < -pRad || dzT > pRad || dzT < -pRad) continue;
          if (dxT * dxT + dzT * dzT < pRad * pRad) {
            surface = "pavement";
            break;
          }
        }
      }
    }

    return { height: h, surface, roadDist: road.dist, potholeDepth, mudDepth, waterDepth, waterSurfaceY, onBridge, bridgeHit, b };
  }

  toLocal(gx, gy, gz, outVec) {
    const v = outVec || new THREE.Vector3();
    v.set(gx - this.originX, gy, gz - this.originZ);
    return v;
  }

  checkFloatingOrigin(playerGx, playerGz) {
    const dx = playerGx - this.originX, dz = playerGz - this.originZ;
    if (Math.hypot(dx, dz) < 450) return null;
    const oldX = this.originX, oldZ = this.originZ;
    this.originX = Math.round(playerGx);
    this.originZ = Math.round(playerGz);
    this.rootGroup.position.set(-this.originX, 0, -this.originZ);
    return { dx: oldX - this.originX, dz: oldZ - this.originZ };
  }

  // =========================================================================
  // WORLD TUNNEL SYSTEM — Registration, Spatial Query, Bore Height & Colliders
  // =========================================================================
  registerTunnel(tn) {
    if (!tn || !Number.isFinite(tn.x) || !Number.isFinite(tn.z)) return null;
    const length = tn.length || 120;
    const width = tn.width || 10.0;
    const height = tn.height || 6.2;
    const yaw = tn.yaw || 0;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const halfW = width * 0.5;
    const halfL = length * 0.5;
    const pad = Math.max(halfW, halfL) + 12.0;

    let floorY = tn.floorY;
    if (!Number.isFinite(floorY)) {
      const h0 = this._computeNaturalGroundHeight(tn.x - s * halfL, tn.z - c * halfL);
      const h1 = this._computeNaturalGroundHeight(tn.x + s * halfL, tn.z + c * halfL);
      floorY = Math.min(h0, h1) + 0.35;
    }

    const entry = {
      id: tn.id || `tunnel_${this.tunnels.length}`,
      name: tn.name || "Tunnel",
      x: tn.x,
      z: tn.z,
      yaw,
      _c: c,
      _s: s,
      length,
      width,
      height,
      halfW,
      halfL,
      floorY,
      ceilingY: floorY + height,
      lining: tn.lining || "patched_concrete",
      litRatio: tn.litRatio !== undefined ? tn.litRatio : 0.5,
      minX: tn.x - pad,
      maxX: tn.x + pad,
      minZ: tn.z - pad,
      maxZ: tn.z + pad,
      _tStamp: 0
    };
    this.tunnels.push(entry);

    // Register solid left & right bore wall colliders + overhead roof & portal lintel colliders
    if (typeof this._addOrientedBoxCollider === "function") {
      for (const side of [-1, 1]) {
        const offX = side * (halfW + 0.65);
        const wx = tn.x + c * offX;
        const wz = tn.z - s * offX;
        this._addOrientedBoxCollider(
          wx, wz,
          floorY - 2.0,
          floorY + height + 2.5,
          1.4,
          length + 2.0,
          yaw,
          `${entry.name} Wall`
        );
      }
      // Solid tunnel roof slab (prevents flying/jumping vehicles, aircraft, and bullets from clipping through roof)
      this._addOrientedBoxCollider(
        tn.x, tn.z,
        floorY + height - 0.2,
        floorY + height + 3.2,
        halfW * 2.0 + 3.0,
        length + 4.0,
        yaw,
        `${entry.name} Roof`
      );
      // Portal lintel colliders at both ends
      for (const endSgn of [-1, 1]) {
        const ezOff = endSgn * (halfL + 1.2);
        const lx = tn.x + s * ezOff;
        const lz = tn.z + c * ezOff;
        this._addOrientedBoxCollider(
          lx, lz,
          floorY + height - 0.3,
          floorY + height + 6.5,
          halfW * 2.0 + 4.0,
          3.2,
          yaw,
          `${entry.name} Portal Lintel`
        );
      }
    }
    return entry;
  }

  _buildTunnelSpatialGrid() {
    const cell = this._tunnelGridCell || 200;
    const grid = new Map();
    const list = this.tunnels || [];
    for (let i = 0; i < list.length; i++) {
      const tn = list[i];
      tn._tStamp = 0;
      const ix0 = Math.floor(tn.minX / cell);
      const ix1 = Math.floor(tn.maxX / cell);
      const iz0 = Math.floor(tn.minZ / cell);
      const iz1 = Math.floor(tn.maxZ / cell);
      for (let ix = ix0; ix <= ix1; ix++) {
        const kx = (ix + 32768) * 65536;
        for (let iz = iz0; iz <= iz1; iz++) {
          const key = kx + (iz + 32768);
          let bk = grid.get(key);
          if (!bk) { bk = []; grid.set(key, bk); }
          bk.push(tn);
        }
      }
    }
    this._tunnelGrid = grid;
  }

  getTunnelInfoAt(gx, gz) {
    if (!this.tunnels || this.tunnels.length === 0) return null;
    let candidates = this.tunnels;
    if (this._tunnelGrid) {
      const cell = this._tunnelGridCell || 200;
      const ix = Math.floor(gx / cell);
      const iz = Math.floor(gz / cell);
      candidates = this._tunnelGrid.get((ix + 32768) * 65536 + (iz + 32768)) || null;
      if (!candidates || candidates.length === 0) return null;
    }

    for (let i = 0; i < candidates.length; i++) {
      const tn = candidates[i];
      if (gx < tn.minX || gx > tn.maxX || gz < tn.minZ || gz > tn.maxZ) continue;
      const dx = gx - tn.x, dz = gz - tn.z;
      const lx = dx * tn._c - dz * tn._s;
      const lz = dx * tn._s + dz * tn._c;
      if (Math.abs(lx) <= tn.halfW + 1.5 && Math.abs(lz) <= tn.halfL + 4.0) {
        const inBore = Math.abs(lz) <= tn.halfL && Math.abs(lx) <= tn.halfW;
        const blend = Math.max(0, Math.min(1, 1.0 - Math.max(0, Math.abs(lz) - tn.halfL) / 4.0));
        return {
          tunnel: tn,
          inBore,
          floorY: tn.floorY,
          ceilingY: tn.ceilingY,
          blend
        };
      }
    }
    return null;
  }

  getTunnelCeilingAt(gx, gz, refY = Infinity) {
    const info = this.getTunnelInfoAt(gx, gz);
    if (!info || !info.inBore) return Infinity;
    if (refY < info.ceilingY + 1.5) return info.ceilingY;
    return Infinity;
  }

    registerSurfaceDeck(deck) {
    if (!deck) return;
    if (deck.thickness === undefined) deck.thickness = 0.75;
    if (deck.surface === undefined) deck.surface = "race_tarmac";
    // Compute world AABB for O(1) spatial hash grid
    if (deck.kind === "flat" || deck.kind === "ramp") {
      const hx = deck.kind === "flat" ? deck.halfX : deck.halfLen;
      const hz = deck.kind === "flat" ? deck.halfZ : deck.halfW;
      const c = Math.abs(Math.cos(deck.rotY || 0));
      const s = Math.abs(Math.sin(deck.rotY || 0));
      const rx = hx * c + hz * s + 1.5;
      const rz = hx * s + hz * c + 1.5;
      deck._cos = Math.cos(deck.rotY || 0);
      deck._sin = Math.sin(deck.rotY || 0);
      deck.minX = deck.cx - rx; deck.maxX = deck.cx + rx;
      deck.minZ = deck.cz - rz; deck.maxZ = deck.cz + rz;
    } else if (deck.kind === "curve" && deck.pts && deck.pts.length >= 2) {
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      const pad = (deck.halfW || 6) + 2.0;
      for (let i = 0; i < deck.pts.length; i++) {
        const p = deck.pts[i];
        if (p.x - pad < minX) minX = p.x - pad;
        if (p.x + pad > maxX) maxX = p.x + pad;
        if (p.z - pad < minZ) minZ = p.z - pad;
        if (p.z + pad > maxZ) maxZ = p.z + pad;
      }
      deck.minX = minX; deck.maxX = maxX; deck.minZ = minZ; deck.maxZ = maxZ;
    } else if (deck.kind === "helix") {
      const rPad = (deck.rOuter || 16) + 2.0;
      deck.minX = deck.cx - rPad; deck.maxX = deck.cx + rPad;
      deck.minZ = deck.cz - rPad; deck.maxZ = deck.cz + rPad;
    } else {
      return;
    }
    this.surfaceDecks.push(deck);
  }

  _buildSurfaceDeckSpatialGrid() {
    const cell = this._surfaceDeckGridCell || 120;
    const grid = new Map();
    const list = this.surfaceDecks || [];
    for (let i = 0; i < list.length; i++) {
      const d = list[i];
      d._sdStamp = 0;
      const ix0 = Math.floor(d.minX / cell);
      const ix1 = Math.floor(d.maxX / cell);
      const iz0 = Math.floor(d.minZ / cell);
      const iz1 = Math.floor(d.maxZ / cell);
      for (let ix = ix0; ix <= ix1; ix++) {
        const kx = (ix + 32768) * 65536;
        for (let iz = iz0; iz <= iz1; iz++) {
          const key = kx + (iz + 32768);
          let bk = grid.get(key);
          if (!bk) { bk = []; grid.set(key, bk); }
          bk.push(d);
        }
      }
    }
    this._surfaceDeckGrid = grid;
  }

  _evalSurfaceDeckY(d, gx, gz, refY) {
    if (gx < d.minX || gx > d.maxX || gz < d.minZ || gz > d.maxZ) return null;
    if (d.kind === "flat") {
      const dx = gx - d.cx, dz = gz - d.cz;
      const lx = dx * d._cos - dz * d._sin;
      const lz = dx * d._sin + dz * d._cos;
      if (Math.abs(lx) > d.halfX || Math.abs(lz) > d.halfZ) return null;
      return { y: d.y, isLine: false };
    }
    if (d.kind === "ramp") {
      const dx = gx - d.cx, dz = gz - d.cz;
      const lx = dx * d._cos - dz * d._sin;
      const lz = dx * d._sin + dz * d._cos;
      if (Math.abs(lx) > d.halfLen || Math.abs(lz) > d.halfW) return null;
      let u = (lx + d.halfLen) / (d.halfLen * 2.0);
      if (u < 0) u = 0; else if (u > 1) u = 1;
      if (d.smoothStep) u = u * u * (3 - 2 * u);
      const y = d.yStart + (d.yEnd - d.yStart) * u;
      return { y, isLine: Math.abs(lz) < 0.24 };
    }
    if (d.kind === "curve") {
      const pts = d.pts;
      const hw = d.halfW || 6.0;
      const hw2 = hw * hw;
      let bestD2 = hw2;
      let bestY = null;
      let isLine = false;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const vx = b.x - a.x, vz = b.z - a.z;
        const len2 = vx * vx + vz * vz;
        if (len2 < 0.001) continue;
        let t = ((gx - a.x) * vx + (gz - a.z) * vz) / len2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const px = a.x + vx * t, pz = a.z + vz * t;
        const d2 = (gx - px) * (gx - px) + (gz - pz) * (gz - pz);
        if (d2 <= bestD2) {
          bestD2 = d2;
          bestY = a.y + (b.y - a.y) * t;
          isLine = d2 < 0.06;
        }
      }
      if (bestY === null) return null;
      return { y: bestY, isLine };
    }
    if (d.kind === "helix") {
      const dx = gx - d.cx, dz = gz - d.cz;
      const r = Math.hypot(dx, dz);
      if (r < d.rInner || r > d.rOuter) return null;
      let ang = Math.atan2(dz, dx) - (d.startAng || 0);
      const dir = d.dir || 1;
      ang *= dir;
      while (ang < 0) ang += Math.PI * 2;
      while (ang >= Math.PI * 2) ang -= Math.PI * 2;
      const turns = d.turns || 3;
      const maxAng = d.totalAng !== undefined ? d.totalAng : (turns * Math.PI * 2);
      const risePerRad = (d.risePerTurn || 5.5) / (Math.PI * 2);
      // Multi-turn helix: pick the turn closest to refY without exceeding refY + 2.2
      let bestY = null;
      for (let k = 0; k <= Math.ceil(maxAng / (Math.PI * 2)); k++) {
        const aTotal = ang + k * Math.PI * 2;
        if (aTotal < -0.05 || aTotal > maxAng + 0.05) continue;
        const y = d.baseY + aTotal * risePerRad;
        if (y <= refY + 2.2) {
          if (bestY === null || y > bestY) bestY = y;
        }
      }
      if (bestY === null) return null;
      return { y: bestY, isLine: Math.abs(r - (d.rInner + d.rOuter) * 0.5) < 0.22 };
    }
    return null;
  }

  getSurfaceDeckInfo(gx, gz, refY = Infinity) {
    if (!this._surfaceDeckGrid || !this.surfaceDecks || this.surfaceDecks.length === 0) return null;
    const cell = this._surfaceDeckGridCell || 120;
    const ix = Math.floor(gx / cell);
    const iz = Math.floor(gz / cell);
    const bucket = this._surfaceDeckGrid.get((ix + 32768) * 65536 + (iz + 32768));
    if (!bucket || bucket.length === 0) return null;

    let bestY = -Infinity;
    let bestDeck = null;
    let bestLine = false;
    for (let i = 0; i < bucket.length; i++) {
      const d = bucket[i];
      const hit = this._evalSurfaceDeckY(d, gx, gz, refY);
      if (!hit) continue;
      if (hit.y <= refY + 2.2 && hit.y > bestY) {
        bestY = hit.y;
        bestDeck = d;
        bestLine = hit.isLine;
      }
    }
    if (!bestDeck) return null;
    return {
      ov: bestDeck,
      deckY: bestY,
      deckOff: bestY,
      onDeck: true,
      surface: bestDeck.surface || "race_tarmac",
      isCenterLine: bestLine
    };
  }

  getOverheadCeilingAt(gx, gz, refY) {
    if (!this._surfaceDeckGrid || !this.surfaceDecks || this.surfaceDecks.length === 0) return Infinity;
    const cell = this._surfaceDeckGridCell || 120;
    const ix = Math.floor(gx / cell);
    const iz = Math.floor(gz / cell);
    const bucket = this._surfaceDeckGrid.get((ix + 32768) * 65536 + (iz + 32768));
    if (!bucket || bucket.length === 0) return Infinity;

    let lowestCeil = Infinity;
    for (let i = 0; i < bucket.length; i++) {
      const d = bucket[i];
      if (d.noCeiling) continue;
      if (d.kind === "helix") {
        const dx = gx - d.cx, dz = gz - d.cz;
        const r = Math.hypot(dx, dz);
        if (r < d.rInner || r > d.rOuter) continue;
        let ang = (Math.atan2(dz, dx) - (d.startAng || 0)) * (d.dir || 1);
        while (ang < 0) ang += Math.PI * 2;
        while (ang >= Math.PI * 2) ang -= Math.PI * 2;
        const maxAng = d.totalAng !== undefined ? d.totalAng : ((d.turns || 3) * Math.PI * 2);
        const risePerRad = (d.risePerTurn || 5.5) / (Math.PI * 2);
        for (let k = 0; k <= Math.ceil(maxAng / (Math.PI * 2)); k++) {
          const aTotal = ang + k * Math.PI * 2;
          if (aTotal < -0.05 || aTotal > maxAng + 0.05) continue;
          const ceilY = d.baseY + aTotal * risePerRad - (d.thickness || 0.75);
          if (ceilY > refY + 1.6 && ceilY < lowestCeil) lowestCeil = ceilY;
        }
        continue;
      }
      const hit = this._evalSurfaceDeckY(d, gx, gz, Infinity);
      if (!hit) continue;
      const ceilY = hit.y - (d.thickness || 0.75);
      if (ceilY > refY + 1.6 && ceilY < lowestCeil) lowestCeil = ceilY;
    }
    return lowestCeil;
  }

  getCityOverpassInfo(gx, gz, refY = Infinity) {
    let best = this.getSurfaceDeckInfo(gx, gz, refY);
    if (!this.cityOverpasses || this.cityOverpasses.length === 0) return best;
    for (let i = 0; i < this.cityOverpasses.length; i++) {
      const ov = this.cityOverpasses[i];
      const dx = gx - ov.cx, dz = gz - ov.cz;
      const maxSpan = ov.flatHalf + ov.rampLen + 2.0;
      const along = ov.axis === "x" ? dx : dz;
      const across = ov.axis === "x" ? dz : dx;
      const absA = Math.abs(along), absL = Math.abs(across);
      if (absA > maxSpan || absL > ov.halfW) continue;

      let deckOff = 0;
      if (absA <= ov.flatHalf) {
        deckOff = ov.deckOffY;
      } else {
        const u = Math.max(0, Math.min(1, 1.0 - (absA - ov.flatHalf) / ov.rampLen));
        deckOff = ov.deckOffY * (u * u * (3 - 2 * u));
      }
      const deckY = ov.baseY + deckOff;
      if (deckOff > 2.2 && refY < deckY - 2.4) continue;
      if (!best || deckY > best.deckY) {
        best = { ov, deckY, deckOff, onDeck: true, surface: "race_tarmac", isCenterLine: absL < 0.25 };
      }
    }
    return best;
  }

  _addOrientedBoxCollider(cx, cz, yMin, yMax, lenX, lenZ, rotY, label = "Structure") {
    const c = Math.cos(rotY || 0), s = Math.sin(rotY || 0);
    const longX = (lenX >= lenZ);
    const longDim = longX ? lenX : lenZ;
    const shortDim = longX ? lenZ : lenX;
    const segLen = Math.max(4.5, Math.min(10.0, shortDim * 1.4 + 3.0));
    const segs = Math.max(1, Math.min(24, Math.ceil(longDim / segLen)));
    const step = longDim / segs;
    const halfShort = shortDim * 0.5;
    const halfStep = step * 0.5;
    for (let i = 0; i < segs; i++) {
      const along = -longDim * 0.5 + (i + 0.5) * step;
      const lx = longX ? along : 0;
      const lz = longX ? 0 : along;
      const wx = cx + lx * c + lz * s;
      const wz = cz - lx * s + lz * c;
      const hx = Math.abs(halfStep * (longX ? c : s)) + Math.abs(halfShort * (longX ? s : c));
      const hz = Math.abs(halfStep * (longX ? s : c)) + Math.abs(halfShort * (longX ? c : s));
      this.buildingColliders.push({
        minX: wx - hx, maxX: wx + hx,
        minZ: wz - hz, maxZ: wz + hz,
        yMin, yMax, label
      });
    }
  }

  _extractBuildingColliders() {
    this.rootGroup.updateMatrixWorld(true);
    const box = new THREE.Box3();
    const size = new THREE.Vector3();
    for (const grp of this.townGroups.values()) {
      grp.traverse((obj) => {
        if (!obj.isMesh || !obj.geometry) return;
        const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
        if (mat && mat.transparent && mat.opacity < 0.7) return;
        if (mat && mat.isMeshBasicMaterial) return;
        box.setFromObject(obj);
        box.getSize(size);
        if (size.x < 2.2 || size.z < 2.2 || size.y < 2.0) return;
        if (size.x > 60 || size.z > 60) return;
        const groundY = this.getBaseHeight((box.min.x + box.max.x) * 0.5, (box.min.z + box.max.z) * 0.5);
        if (box.min.y > groundY + 2.8) return;
        this.buildingColliders.push({
          minX: box.min.x, maxX: box.max.x,
          minZ: box.min.z, maxZ: box.max.z,
          yMin: box.min.y - 1.0, yMax: box.max.y + 0.5,
          label: "Building"
        });
      });
    }
    this._buildBuildingSpatialGrid();
  }

  _buildBuildingSpatialGrid() {
    const cell = this._buildingGridCell || 200;
    const pad = 16; // Covers any vehicle collision radius in a single O(1) cell lookup!
    const grid = new Map();
    const list = this.buildingColliders;
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      b._bStamp = 0;
      const ix0 = Math.floor((b.minX - pad) / cell);
      const ix1 = Math.floor((b.maxX + pad) / cell);
      const iz0 = Math.floor((b.minZ - pad) / cell);
      const iz1 = Math.floor((b.maxZ + pad) / cell);
      for (let ix = ix0; ix <= ix1; ix++) {
        const kx = (ix + 32768) * 65536;
        for (let iz = iz0; iz <= iz1; iz++) {
          const key = kx + (iz + 32768);
          let bucket = grid.get(key);
          if (!bucket) { bucket = []; grid.set(key, bucket); }
          bucket.push(b);
        }
      }
    }
    this._buildingGrid = grid;
  }

  getNearbyBuildingColliders(gx, gz, radius = 12) {
    if (!this._buildingGrid) return this.buildingColliders;
    const cell = this._buildingGridCell;
    if (radius <= 16) {
      const ix = Math.floor(gx / cell);
      const iz = Math.floor(gz / cell);
      return this._buildingGrid.get((ix + 32768) * 65536 + (iz + 32768)) || this._emptyArray;
    }
    const out = this._nearbyBuildingsScratch;
    out.length = 0;
    const stamp = ++this._bQueryStamp;
    const ix0 = Math.floor((gx - radius) / cell);
    const ix1 = Math.floor((gx + radius) / cell);
    const iz0 = Math.floor((gz - radius) / cell);
    const iz1 = Math.floor((gz + radius) / cell);
    for (let ix = ix0; ix <= ix1; ix++) {
      const kx = (ix + 32768) * 65536;
      for (let iz = iz0; iz <= iz1; iz++) {
        const bucket = this._buildingGrid.get(kx + (iz + 32768));
        if (!bucket) continue;
        for (let i = 0; i < bucket.length; i++) {
          const b = bucket[i];
          if (b._bStamp !== stamp) {
            b._bStamp = stamp;
            out.push(b);
          }
        }
      }
    }
    return out;
  }

  raycastBuildingColliders(ox, oy, oz, dx, dy, dz, maxDist = 400) {
    if (!this.buildingColliders || this.buildingColliders.length === 0 || maxDist <= 0.1) return null;
    const ex = ox + dx * maxDist;
    const ez = oz + dz * maxDist;
    const midX = (ox + ex) * 0.5;
    const midZ = (oz + ez) * 0.5;
    const halfSpan = Math.hypot(ex - ox, ez - oz) * 0.5 + 16;
    const cols = this.getNearbyBuildingColliders(midX, midZ, Math.min(halfSpan, 900));
    if (!cols || cols.length === 0) return null;

    const invX = Math.abs(dx) > 1e-8 ? 1 / dx : (dx >= 0 ? 1e12 : -1e12);
    const invY = Math.abs(dy) > 1e-8 ? 1 / dy : (dy >= 0 ? 1e12 : -1e12);
    const invZ = Math.abs(dz) > 1e-8 ? 1 / dz : (dz >= 0 ? 1e12 : -1e12);

    let bestT = maxDist;
    let bestHit = null;

    for (let i = 0; i < cols.length; i++) {
      const b = cols[i];
      if (!b || b.disabled || b.yMin >= b.yMax) continue;
      let t1 = (b.minX - ox) * invX;
      let t2 = (b.maxX - ox) * invX;
      let nx = -1, ny = 0, nz = 0;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; nx = 1; }

      let ty1 = (b.yMin - oy) * invY;
      let ty2 = (b.yMax - oy) * invY;
      let nyCand = -1;
      if (ty1 > ty2) { const tmp = ty1; ty1 = ty2; ty2 = tmp; nyCand = 1; }

      if (t1 > ty2 || ty1 > t2) continue;
      if (ty1 > t1) { t1 = ty1; nx = 0; ny = nyCand; nz = 0; }
      if (ty2 < t2) t2 = ty2;

      let tz1 = (b.minZ - oz) * invZ;
      let tz2 = (b.maxZ - oz) * invZ;
      let nzCand = -1;
      if (tz1 > tz2) { const tmp = tz1; tz1 = tz2; tz2 = tmp; nzCand = 1; }

      if (t1 > tz2 || tz1 > t2) continue;
      if (tz1 > t1) { t1 = tz1; nx = 0; ny = 0; nz = nzCand; }
      if (tz2 < t2) t2 = tz2;

      if (t2 < 0.15) continue;
      const hitT = t1 > 0.15 ? t1 : t2;
      if (hitT >= 0.15 && hitT < bestT) {
        bestT = hitT;
        bestHit = {
          t: hitT,
          x: ox + dx * hitT,
          y: oy + dy * hitT,
          z: oz + dz * hitT,
          nx, ny, nz,
          label: b.label || "Building Wall",
          collider: b
        };
      }
    }
    return bestHit;
  }

  resolveBuildingCollision(gx, gz, gy, radius = 1.6, height = 2.6, out = null) {
    const res = out || (this._bColOut || (this._bColOut = { hit: false, x: 0, z: 0, nx: 0, nz: 0 }));
    res.hit = false;
    res.x = gx; res.z = gz; res.nx = 0; res.nz = 0;
    const cols = this.getNearbyBuildingColliders(gx, gz, Math.max(12, radius + 4));
    if (!cols || cols.length === 0) return res;
    let x = gx, z = gz;
    let nxSum = 0, nzSum = 0;
    const r2 = radius * radius;
    for (let i = 0; i < cols.length; i++) {
      const b = cols[i];
      if (gy > b.yMax || (gy + height) < b.yMin) continue;
      const cx = Math.max(b.minX, Math.min(b.maxX, x));
      const cz = Math.max(b.minZ, Math.min(b.maxZ, z));
      const dx = x - cx, dz = z - cz;
      const d2 = dx * dx + dz * dz;
      if (d2 < r2) {
        res.hit = true;
        if (d2 > 0.00001) {
          const d = Math.sqrt(d2);
          const nx = dx / d, nz = dz / d;
          x += nx * (radius - d);
          z += nz * (radius - d);
          nxSum += nx; nzSum += nz;
        } else {
          const penL = Math.abs(x - b.minX);
          const penR = Math.abs(b.maxX - x);
          const penN = Math.abs(z - b.minZ);
          const penS = Math.abs(b.maxZ - z);
          const m = Math.min(penL, penR, penN, penS);
          if (m === penL)      { x = b.minX - radius; nxSum -= 1; }
          else if (m === penR) { x = b.maxX + radius; nxSum += 1; }
          else if (m === penN) { z = b.minZ - radius; nzSum -= 1; }
          else                 { z = b.maxZ + radius; nzSum += 1; }
        }
      }
    }
    if (res.hit) {
      res.x = x; res.z = z;
      const nLen = Math.hypot(nxSum, nzSum) || 1;
      res.nx = nxSum / nLen;
      res.nz = nzSum / nLen;
    }
    return res;
  }

  _initWorldDistanceCulling() {
    this._worldCullGroups = [];
    this._lastCullX = 1e9;
    this._lastCullZ = 1e9;
    const skipSet = new Set();
    if (this.oceanMesh) skipSet.add(this.oceanMesh);
    if (this.macroTerrainMesh) skipSet.add(this.macroTerrainMesh);
    if (this.farIslandsGroup) skipSet.add(this.farIslandsGroup);
    if (this.megaBridgeGroup) skipSet.add(this.megaBridgeGroup);
    if (this.zolotoyCityGroup) skipSet.add(this.zolotoyCityGroup);
    if (this.zolotoyAirportGroup) skipSet.add(this.zolotoyAirportGroup);
    if (this.waterMeshes) { for (const wm of this.waterMeshes) if (wm) skipSet.add(wm); }
    if (this.reconJets) { for (const j of this.reconJets) if (j && j.mesh) skipSet.add(j.mesh); }
    const box = new THREE.Box3();
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();

    for (let i = 0; i < this.rootGroup.children.length; i++) {
      const child = this.rootGroup.children[i];
      if (!child || skipSet.has(child)) continue;
      // v21.1 Build dynamic-object exclusion set so ONLY truly static world props get matrixAutoUpdate=false!
      if (!this._dynMatrixSkipSet) {
        const ds = new Set();
        const addDyn = (x) => { if (x) ds.add(x); };
        const addDynArr = (arr, prop = null) => {
          if (!arr) return;
          for (let k = 0; k < arr.length; k++) addDyn(prop ? (arr[k] && arr[k][prop]) : arr[k]);
        };
        addDyn(this.site140SmugglerLamp);
        addDyn(this.zolotoyCityGroup);
        addDynArr(this.megaBridgeStrobes);
        addDynArr(this.gateSearchlights);
        addDynArr(this.ironRingBeacons);
        addDynArr(this.ironRingRadars);
        addDynArr(this.burjBeacons);
        addDynArr(this.citySirenLights);
        addDynArr(this.townNightLights);
        addDynArr(this.reconJets, "mesh");
        if (this.tramState) {
          addDynArr(this.tramState.cars, "mesh");
          addDynArr(this.tramState.bellows);
        }
        if (this.metroState) {
          if (this.metroState.mesh) addDyn(this.metroState.mesh);
          addDynArr(this.metroState.cars);
          addDynArr(this.metroState.bellows);
        }
        if (this.zolotoyAirportGroup) addDyn(this.zolotoyAirportGroup);
        addDynArr(this.zolotoyAirportDynamic);
        addDynArr(this.zolotoyAirportStreamGroups, "group");
        addDynArr(this.cityFountainJets, "mesh");
        addDynArr(this.aquariumFish, "mesh");
        addDynArr(this.showroomPlinths);
        addDynArr(this.zolotoyDistrictGroups, "group");
        addDynArr(this.zolotoyInteriorGroups, "group");
        addDynArr(this.cityTraffic, "mesh");
        addDynArr(this.cityPeds, "mesh");
        addDynArr(this.lighthouseAnims, "beamPivot");
        addDynArr(this.refineryAnims, "beamPivot");
        if (this.refineryAnims) {
          for (const ra of this.refineryAnims) addDynArr(ra && ra.smPuffs);
        }
        if (this.settlementAnims) {
          for (const sa of this.settlementAnims) {
            if (!sa) continue;
            addDyn(sa.mesh); addDyn(sa.pivot); addDyn(sa.rotor); addDyn(sa.radar); addDyn(sa.beam);
          }
        }
        if (this.bridgeMeshes) {
          for (const bObj of this.bridgeMeshes.values()) {
            if (!bObj) continue;
            addDyn(bObj.deckGrp);
            addDynArr(bObj.planks);
          }
        }
        // Protect Pepel-140 dynamic meshes (blast gates, gate lamps, watchtower beacons, survivors, Ferris wheel) from static batching!
        const addDynTree = (root) => {
          if (!root) return;
          root.traverse((n) => ds.add(n));
        };
        if (this._pepelFerrisWheel) addDynTree(this._pepelFerrisWheel);
        if (this.pepelBastions) {
          for (let bi = 0; bi < this.pepelBastions.length; bi++) {
            const b = this.pepelBastions[bi];
            if (!b) continue;
            addDynTree(b.gateLeft);
            addDynTree(b.gateRight);
            addDynTree(b.gateLamp);
            if (b.beacons) {
              for (let k = 0; k < b.beacons.length; k++) addDynTree(b.beacons[k]);
            }
            if (b.survivors) {
              for (let k = 0; k < b.survivors.length; k++) {
                if (b.survivors[k] && b.survivors[k].mesh) addDynTree(b.survivors[k].mesh);
              }
            }
          }
        }
        this._dynMatrixSkipSet = ds;
      }
      // Strip stray Point/SpotLights, disable heavy static shadow-casting & freeze static transform matrices!
      child.traverse((o) => {
        if (o.isPointLight || o.isSpotLight) {
          o.intensity = 0;
          o.visible = false;
        }
        if (o.isMesh) {
          o.castShadow = false;
        }
        if (!this._dynMatrixSkipSet.has(o)) {
          o.updateMatrix();
          o.matrixAutoUpdate = false;
        }
      });
      child.updateMatrixWorld(true);
      // v25.5 PERF: Merge static un-animated town/prop meshes by material into single draw calls!
      if (child !== this.zolotoyCityGroup && child !== this.zolotoyAirportGroup && !(child.userData && child.userData._alreadyMerged)) {
        this._mergeStaticGroupByMaterial(child, this._dynMatrixSkipSet);
      }
      box.setFromObject(child);
      if (box.isEmpty()) continue;
      box.getCenter(center);
      box.getSize(size);
      const rad = Math.hypot(size.x, size.z) * 0.5;
      // Tighter ground cull distance (rad + 820, min 1050m) cuts distant draw calls; honor landmark customCullDist!
      const cullDist = Math.max(1050, rad + 820, (child.userData && child.userData.customCullDist) || 0);
      this._worldCullGroups.push({
        obj: child,
        gx: center.x,
        gz: center.z,
        cullDistSq: cullDist * cullDist
      });
    }
    // Phase A/C FPS Overhaul: merge static non-animated terminals/hangars inside Zolotoy Airport (310 -> ~20 meshes!)
    if (this.zolotoyAirportGroup && this._mergeStaticGroupByMaterial) {
      const airSkip = new Set();
      if (this.zolotoyAirportDynamic) for (const d of this.zolotoyAirportDynamic) if (d) airSkip.add(d);
      if (this.zolotoyAirportStreamGroups) for (const sg of this.zolotoyAirportStreamGroups) if (sg && sg.group) airSkip.add(sg.group);
      this.zolotoyAirportGroup.traverse((o) => {
        if (o.isMesh && !airSkip.has(o)) o.castShadow = false;
      });
      this.zolotoyAirportGroup.updateMatrixWorld(true);
      this._mergeStaticGroupByMaterial(this.zolotoyAirportGroup, airSkip, { castShadow: false, receiveShadow: true });
      if (this.zolotoyAirportStreamGroups) {
        for (let si = 0; si < this.zolotoyAirportStreamGroups.length; si++) {
          const sg = this.zolotoyAirportStreamGroups[si];
          if (!sg || !sg.group) continue;
          const prevVis = sg.group.visible;
          sg.group.visible = true;
          sg.group.traverse((o) => { if (o.isMesh && !airSkip.has(o)) o.castShadow = false; });
          sg.group.updateMatrixWorld(true);
          this._mergeStaticGroupByMaterial(sg.group, airSkip, { castShadow: false, receiveShadow: true });
          sg.group.visible = prevVis;
        }
      }
    }
    // v32.0.7 FPS Overhaul: merge static non-animated buildings/plazas inside Zolotoy City & its district groups (~203 -> ~25 meshes!)
    if (this.zolotoyCityGroup && this._mergeStaticGroupByMaterial) {
      const citySkip = this._dynMatrixSkipSet || new Set();
      this.zolotoyCityGroup.traverse((o) => {
        if (o.isMesh && !citySkip.has(o)) o.castShadow = false;
      });
      this.zolotoyCityGroup.updateMatrixWorld(true);
      this._mergeStaticGroupByMaterial(this.zolotoyCityGroup, citySkip, { castShadow: false, receiveShadow: true });
      if (this.zolotoyDistrictGroups) {
        for (let di = 0; di < this.zolotoyDistrictGroups.length; di++) {
          const dg = this.zolotoyDistrictGroups[di];
          if (!dg || !dg.group) continue;
          const prevVis = dg.group.visible;
          dg.group.visible = true;
          dg.group.updateMatrixWorld(true);
          this._mergeStaticGroupByMaterial(dg.group, citySkip, { castShadow: false, receiveShadow: true });
          dg.group.visible = prevVis;
        }
      }
    }
  }

  _mergeStaticGroupByMaterial(rootGrp, skipSet, opts = null) {
    if (!rootGrp || typeof THREE === "undefined") return;
    const invRoot = new THREE.Matrix4().copy(rootGrp.matrixWorld).invert();
    const relMat = new THREE.Matrix4();
    const normMat = new THREE.Matrix3();
    const vTmp = new THREE.Vector3();
    const nTmp = new THREE.Vector3();

    // v32.0.11 PERF: Vertex-Color Material Collapse ("2,000 objects in 3ms" architecture!)
    // Matte tier uses ultra-fast MeshLambertMaterial (70% lighter fragment shader on Intel UHD 630!)
    if (!KK._vcMergedMats) KK._vcMergedMats = new Map();
    const getVcSharedMat = (isBasic, tier, side, flatShading) => {
      const k = `${isBasic ? "B" : tier}|${side}|${flatShading ? 1 : 0}`;
      let sm = KK._vcMergedMats.get(k);
      if (!sm) {
        if (isBasic) {
          sm = new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, side });
        } else if (tier === 0) {
          sm = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, side });
        } else {
          const rgh = tier === 1 ? 0.36 : 0.34;
          const met = tier === 1 ? 0.24 : 0.78;
          sm = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: rgh, metalness: met, side, flatShading: !!flatShading });
        }
        KK._vcMergedMats.set(k, sm);
      }
      return sm;
    };
    const canVcCollapse = (mat) => {
      if (!mat) return false;
      if (mat.type !== "MeshStandardMaterial" && mat.type !== "MeshLambertMaterial" && mat.type !== "MeshPhongMaterial" && mat.type !== "MeshBasicMaterial") return false;
      if (mat.map || mat.alphaMap || mat.emissiveMap || mat.roughnessMap || mat.metalnessMap || mat.bumpMap || mat.normalMap) return false;
      if (mat.transparent || (typeof mat.opacity === "number" && mat.opacity < 0.99)) return false;
      if (mat.depthWrite === false || mat.fog === false || mat.polygonOffset) return false;
      if (mat.blending && mat.blending !== THREE.NormalBlending) return false;
      if (mat.emissive && mat.emissive.getHex() !== 0 && (mat.emissiveIntensity === undefined || mat.emissiveIntensity > 0.001)) return false;
      return true;
    };

    const buckets = new Map();
    const matSigCache = new WeakMap();
    const getMatSig = (mat) => {
      let sig = matSigCache.get(mat);
      if (sig) return sig;
      const col = mat.color ? mat.color.getHex() : -1;
      const em  = mat.emissive ? mat.emissive.getHex() : -1;
      const emI = typeof mat.emissiveIntensity === "number" ? Math.round(mat.emissiveIntensity * 100) : 100;
      const rgh = typeof mat.roughness === "number" ? Math.round(mat.roughness * 100) : -1;
      const met = typeof mat.metalness === "number" ? Math.round(mat.metalness * 100) : -1;
      const op  = typeof mat.opacity === "number" ? Math.round(mat.opacity * 100) : 100;
      const tr  = mat.transparent ? 1 : 0;
      const dw  = mat.depthWrite === false ? 0 : 1;
      const sd  = mat.side || 0;
      const fl  = mat.flatShading ? 1 : 0;
      const vc  = mat.vertexColors ? 1 : 0;
      const fg  = mat.fog === false ? 0 : 1;
      const bl  = mat.blending || 1;
      const po  = mat.polygonOffset ? 1 : 0;
      const mU  = mat.map ? mat.map.uuid : "";
      const aU  = mat.alphaMap ? mat.alphaMap.uuid : "";
      const eU  = mat.emissiveMap ? mat.emissiveMap.uuid : "";
      const rU  = mat.roughnessMap ? mat.roughnessMap.uuid : "";
      const bU  = mat.bumpMap ? mat.bumpMap.uuid : "";
      const nU  = mat.normalMap ? mat.normalMap.uuid : "";
      sig = `${mat.type}|${col}|${em}|${emI}|${rgh}|${met}|${op}|${tr}|${dw}|${sd}|${fl}|${vc}|${fg}|${bl}|${po}|${mU}|${aU}|${eU}|${rU}|${bU}|${nU}`;
      matSigCache.set(mat, sig);
      return sig;
    };

    rootGrp.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || !o.visible || !o.geometry || !o.material) return;
      if (Array.isArray(o.material)) return;
      if (skipSet && skipSet.has(o)) return;
      if (o.userData && (o.userData.dynamic || o.userData.keepSeparate)) return;
      // Ensure no ancestor inside rootGrp is hidden or in skipSet
      let p = o.parent;
      while (p && p !== rootGrp) {
        if (!p.visible || (skipSet && skipSet.has(p))) return;
        p = p.parent;
      }
      const g = o.geometry;
      if (!g.attributes || !g.attributes.position) return;

      const mat = o.material;
      if (!(opts && opts.noVcCollapse) && canVcCollapse(mat)) {
        const isBasic = (mat.type === "MeshBasicMaterial");
        const rgh = typeof mat.roughness === "number" ? mat.roughness : 0.85;
        const met = typeof mat.metalness === "number" ? mat.metalness : 0.08;
        const tier = met >= 0.45 ? 2 : (rgh < 0.55 ? 1 : 0);
        const side = mat.side || THREE.FrontSide;
        const flat = !!mat.flatShading;
        const key = `VC|${isBasic ? "B" : tier}|${side}|${flat ? 1 : 0}`;
        let bk = buckets.get(key);
        if (!bk) {
          bk = { mat: getVcSharedMat(isBasic, tier, side, flat), vcBake: true, hasNorm: !isBasic, hasUv: false, hasCol: true, meshes: [] };
          buckets.set(key, bk);
        }
        bk.meshes.push(o);
      } else {
        const mid = getMatSig(mat);
        const hasNorm = !!g.attributes.normal;
        const hasUv = !!g.attributes.uv;
        const hasCol = !!g.attributes.color;
        const key = `${mid}|${hasNorm ? 1 : 0}|${hasUv ? 1 : 0}|${hasCol ? 1 : 0}`;
        let bk = buckets.get(key);
        if (!bk) {
          bk = { mat, vcBake: false, hasNorm, hasUv, hasCol, meshes: [] };
          buckets.set(key, bk);
        }
        bk.meshes.push(o);
      }
    });

    for (const bk of buckets.values()) {
      if (bk.meshes.length < 2) continue;
      let totalVerts = 0;
      const parts = [];
      for (let i = 0; i < bk.meshes.length; i++) {
        const m = bk.meshes[i];
        const src = m.geometry;
        const idx = src.index;
        const count = idx ? idx.count : src.attributes.position.count;
        if (count <= 0) continue;
        totalVerts += count;
        parts.push({ mesh: m, src, idx, count });
      }
      if (totalVerts <= 0 || parts.length < 2) continue;

      const posArr = new Float32Array(totalVerts * 3);
      const normArr = bk.hasNorm ? new Float32Array(totalVerts * 3) : null;
      const uvArr = bk.hasUv ? new Float32Array(totalVerts * 2) : null;
      const colArr = bk.hasCol ? new Float32Array(totalVerts * 3) : null;

      let vOff = 0;
      for (let i = 0; i < parts.length; i++) {
        const { mesh, src, idx, count } = parts[i];
        relMat.multiplyMatrices(invRoot, mesh.matrixWorld);
        if (bk.hasNorm) normMat.getNormalMatrix(relMat);
        const pAttr = src.attributes.position;
        const nAttr = bk.hasNorm ? src.attributes.normal : null;
        const uAttr = bk.hasUv ? src.attributes.uv : null;
        const cAttr = src.attributes.color || null;
        const mr = (bk.vcBake && mesh.material && mesh.material.color) ? mesh.material.color.r : 1;
        const mg = (bk.vcBake && mesh.material && mesh.material.color) ? mesh.material.color.g : 1;
        const mb = (bk.vcBake && mesh.material && mesh.material.color) ? mesh.material.color.b : 1;

        for (let k = 0; k < count; k++) {
          const vi = idx ? idx.getX(k) : k;
          vTmp.set(pAttr.getX(vi), pAttr.getY(vi), pAttr.getZ(vi)).applyMatrix4(relMat);
          const o3 = (vOff + k) * 3;
          posArr[o3] = vTmp.x; posArr[o3 + 1] = vTmp.y; posArr[o3 + 2] = vTmp.z;
          if (normArr) {
            if (nAttr) {
              nTmp.set(nAttr.getX(vi), nAttr.getY(vi), nAttr.getZ(vi)).applyMatrix3(normMat).normalize();
              normArr[o3] = nTmp.x; normArr[o3 + 1] = nTmp.y; normArr[o3 + 2] = nTmp.z;
            } else {
              normArr[o3] = 0; normArr[o3 + 1] = 1; normArr[o3 + 2] = 0;
            }
          }
          if (uvArr && uAttr) {
            const o2 = (vOff + k) * 2;
            uvArr[o2] = uAttr.getX(vi); uvArr[o2 + 1] = uAttr.getY(vi);
          }
          if (colArr) {
            if (bk.vcBake) {
              if (cAttr) {
                colArr[o3] = cAttr.getX(vi) * mr; colArr[o3 + 1] = cAttr.getY(vi) * mg; colArr[o3 + 2] = cAttr.getZ(vi) * mb;
              } else {
                colArr[o3] = mr; colArr[o3 + 1] = mg; colArr[o3 + 2] = mb;
              }
            } else if (cAttr) {
              colArr[o3] = cAttr.getX(vi); colArr[o3 + 1] = cAttr.getY(vi); colArr[o3 + 2] = cAttr.getZ(vi);
            }
          }
        }
        vOff += count;
        if (mesh.parent) mesh.parent.remove(mesh);
        if (mesh.userData && mesh.userData.disposeGeo && mesh.geometry) {
          mesh.geometry.dispose();
        }
      }

      const mergedGeo = new THREE.BufferGeometry();
      mergedGeo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
      if (normArr) mergedGeo.setAttribute("normal", new THREE.BufferAttribute(normArr, 3));
      if (uvArr) mergedGeo.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));
      if (colArr) mergedGeo.setAttribute("color", new THREE.BufferAttribute(colArr, 3));
      mergedGeo.computeBoundingSphere();

      const mergedMesh = new THREE.Mesh(mergedGeo, bk.mat);
      mergedMesh.castShadow = !!(opts && opts.castShadow);
      mergedMesh.receiveShadow = !!(opts && opts.receiveShadow);
      mergedMesh.userData.disposeGeo = true;
      mergedMesh.matrixAutoUpdate = false;
      mergedMesh.updateMatrix();
      rootGrp.add(mergedMesh);
    }
  }

  // Phase A/B FPS Overhaul: register any post-init POI (Farm, Bar, Mesa, Fortress) for static merging + distance culling!
  registerStaticCullGroup(grp, gx, gz, cullDist = 1600, skipSet = null) {
    if (!grp) return;
    grp.traverse((o) => {
      if (o.isMesh && (!skipSet || !skipSet.has(o))) {
        o.castShadow = false;
        if (!o.userData || !o.userData.dynamic) {
          o.updateMatrix();
          o.matrixAutoUpdate = false;
        }
      }
    });
    grp.updateMatrixWorld(true);
    this._mergeStaticGroupByMaterial(grp, skipSet, { castShadow: false, receiveShadow: true });
    if (!this._worldCullGroups) this._worldCullGroups = [];
    this._worldCullGroups.push({
      obj: grp,
      gx,
      gz,
      cullDistSq: cullDist * cullDist
    });
  }

  _updateWorldCullGroups(playerGx, playerGz, force = false, airborne = false) {
    if (!this._worldCullGroups || this._worldCullGroups.length === 0) return;
    const modeChanged = (this._lastCullAirborne !== !!airborne);
    if (!force && !modeChanged && ((playerGx - this._lastCullX) ** 2 + (playerGz - this._lastCullZ) ** 2) < 3600) return;
    this._lastCullX = playerGx;
    this._lastCullZ = playerGz;
    this._lastCullAirborne = !!airborne;
    const presetMultSq = KK.LOW_END_LOD ? 0.48 : (this.gfxPreset === "med" ? 0.72 : 1.0);
    const multSq = (airborne ? 5.5 : 1.0) * presetMultSq;
    const list = this._worldCullGroups;
    for (let i = 0; i < list.length; i++) {
      const e = list[i];
      const dx = e.gx - playerGx, dz = e.gz - playerGz;
      const show = (dx * dx + dz * dz) < (e.cullDistSq * multSq);
      if (e.obj.visible !== show) e.obj.visible = show;
    }
  }

  _makeLoreSignMesh(w, h, bg, accent, line1, line2, line3) {
    const aspect = Math.max(1.5, Math.min(8.0, w / Math.max(0.5, h)));
    const cw = 1024;
    const ch = Math.max(160, Math.round(cw / aspect));
    const cv = document.createElement("canvas"); cv.width = cw; cv.height = ch;
    const ctx = cv.getContext("2d");

    const fitDraw = (txt, y, maxW, maxPx, weight, family) => {
      if (!txt) return;
      let sz = Math.min(maxPx, Math.floor(ch * 0.30));
      ctx.font = `${weight} ${sz}px ${family}`;
      while (sz > 14 && ctx.measureText(txt).width > maxW) {
        sz -= 2;
        ctx.font = `${weight} ${sz}px ${family}`;
      }
      ctx.fillText(txt, cw * 0.5, y, maxW);
    };

    ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch);
    const pad = Math.max(8, Math.round(ch * 0.04));
    ctx.strokeStyle = accent; ctx.lineWidth = Math.max(8, Math.round(ch * 0.032));
    ctx.strokeRect(pad, pad, cw - pad * 2, ch - pad * 2);

    const barH = Math.round(ch * 0.24);
    ctx.fillStyle = accent;
    ctx.fillRect(pad + 4, pad + 4, cw - (pad + 4) * 2, barH);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillStyle = "#080c12";
    fitDraw(String(line1 || ""), pad + 4 + barH * 0.52, cw - pad * 6, Math.round(barH * 0.56), "900", "monospace");

    ctx.fillStyle = "#ffffff";
    fitDraw(String(line2 || ""), pad + barH + (ch - pad * 2 - barH) * 0.36, cw - pad * 6, Math.round(ch * 0.26), "900", "sans-serif");

    ctx.fillStyle = accent;
    fitDraw(String(line3 || ""), pad + barH + (ch - pad * 2 - barH) * 0.78, cw - pad * 6, Math.round(ch * 0.14), "bold", "monospace");

    const tex = new THREE.CanvasTexture(cv);
    tex.anisotropy = 4;
    const grp = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x161a20, roughness: 0.78, metalness: 0.35 });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.45, h + 0.45, 0.38), frameMat);
    grp.add(frame);
    const faceMat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide });
    const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), faceMat);
    front.position.z = 0.21;
    grp.add(front);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), faceMat);
    back.position.z = -0.21;
    back.rotation.y = Math.PI; // Rotated 180 deg so back reads Left-to-Right (NEVER mirrored!)
    grp.add(back);
    return grp;
  }

  _initSharedAssets() {
    // v25.5 PERF: Matte terrain, foliage, wood, rock & concrete use fast MeshLambertMaterial (3-4x faster fragment shader than GGX PBR!)
    this.matTerrain = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.matWood = new THREE.MeshLambertMaterial({ color: 0x6b4c30 });
    this.matWoodDark = new THREE.MeshLambertMaterial({ color: 0x45301d });
    this.matRustSteel = new THREE.MeshLambertMaterial({ color: 0x5c3a2b });
    this.matConcrete = new THREE.MeshLambertMaterial({ color: 0x7b7e7c });
    this.matRoof = new THREE.MeshLambertMaterial({ color: 0x3b484f });
    this.matGaragePad = new THREE.MeshLambertMaterial({ color: 0xe6b800, emissive: 0x4a3800 });
    this.matDockPad = new THREE.MeshLambertMaterial({ color: 0x2c9c69, emissive: 0x0f3b26 });
    this.matTrunk = new THREE.MeshLambertMaterial({ color: 0x4a3525 });
    this.matPine = new THREE.MeshLambertMaterial({ color: 0x1e3f28 });
    this.matSnowPine = new THREE.MeshLambertMaterial({ color: 0x9ab0b8 });
    this.matCactus = new THREE.MeshLambertMaterial({ color: 0x2f6b3c });
    this.matRock = new THREE.MeshLambertMaterial({ color: 0x5c5d5a });
    this.matSandRock = new THREE.MeshLambertMaterial({ color: 0x9c6e46 });
    this.matObsidian = new THREE.MeshLambertMaterial({ color: 0x222026, emissive: 0x2a0802 });
    // v15.0 New Biome Materials (Tropical Palm, Golden Savanna Acacia, Arctic Glacier Spire!)
    this.matPalmTrunk = new THREE.MeshLambertMaterial({ color: 0x765a3e });
    this.matPalmLeaf  = new THREE.MeshLambertMaterial({ color: 0x256d34, side: THREE.DoubleSide });
    this.matAcaciaLeaf = new THREE.MeshLambertMaterial({ color: 0x5d6b2d });
    this.matAcaciaBark = new THREE.MeshLambertMaterial({ color: 0x5c4732 });
    this.matGlacierIce = new THREE.MeshStandardMaterial({ color: 0xbce6ff, emissive: 0x123854, roughness: 0.28, metalness: 0.15 });
    this.geoPalmSeg = new THREE.CylinderGeometry(0.18, 0.26, 2.8, 6);
    this.geoPalmFrond = new THREE.BoxGeometry(0.62, 0.06, 3.6);
    this.matBanyanBark = new THREE.MeshLambertMaterial({ color: 0x563f2b });
    this.matBanyanLeaf = new THREE.MeshLambertMaterial({ color: 0x185226 });
    this.matBamboo     = new THREE.MeshLambertMaterial({ color: 0x4d7e2e });
    this.matFern       = new THREE.MeshLambertMaterial({ color: 0x236630, side: THREE.DoubleSide });
    this.geoBanyanTop  = new THREE.DodecahedronGeometry(3.4, 0);
    this.geoBambooStalk = new THREE.CylinderGeometry(0.11, 0.14, 9.5, 5);
    this.geoFernBush   = new THREE.ConeGeometry(1.5, 1.8, 5);
    this.geoAcaciaCanopy = new THREE.CylinderGeometry(3.8, 2.2, 0.95, 8);
    this.geoIceSpire = new THREE.ConeGeometry(1.1, 7.8, 6);
    // v15.0.2 Savanna Golden Tall Grass Tufts & Red-Clay Termite Mounds!
    this.matSavGrass  = new THREE.MeshLambertMaterial({ color: 0xd9b842, side: THREE.DoubleSide });
    this.matSavGrass2 = new THREE.MeshLambertMaterial({ color: 0xb8962e, side: THREE.DoubleSide });
    this.matTermite   = new THREE.MeshLambertMaterial({ color: 0x9c5a34 });
    this.geoSavGrass  = new THREE.ConeGeometry(0.68, 1.45, 5);
    this.geoTermite   = new THREE.ConeGeometry(1.15, 2.8, 7);
    this.matWater = new THREE.MeshLambertMaterial({ color: 0x1b6278, emissive: 0x07202a, transparent: true, opacity: 0.78, side: THREE.DoubleSide });

    // Shared reusable geometries (zero GPU leaks!)
    // TALLER TOWERING SIBERIAN TAIGA PINES (22m base height -> 21m to 40m tall!)
    this.geoTrunk = new THREE.CylinderGeometry(0.32, 0.56, 10.5, 6);
    this.geoTrunk.translate(0, 5.25, 0);
    this.geoPine1 = new THREE.ConeGeometry(3.8, 9.5, 7);
    this.geoPine1.translate(0, 10.2, 0);
    this.geoPine2 = new THREE.ConeGeometry(2.9, 8.2, 7);
    this.geoPine2.translate(0, 15.2, 0);
    this.geoPine3 = new THREE.ConeGeometry(1.9, 6.4, 7);
    this.geoPine3.translate(0, 19.6, 0);

    // Stage 3: Harmonized Biome-Cohesive Foliage Palette (Natural muted tones, zero color-blender clash!)
    this.matBirchBark   = new THREE.MeshLambertMaterial({ color: 0xdde0da });
    this.matBirchLeaf   = new THREE.MeshLambertMaterial({ color: 0x547c36 });
    this.matOakBark     = new THREE.MeshLambertMaterial({ color: 0x4b3827 });
    this.matOakLeaf     = new THREE.MeshLambertMaterial({ color: 0x8e5628 }); // Grounded russet autumn oak (clustered in groves)
    this.matOakLeafGrn  = new THREE.MeshLambertMaterial({ color: 0x345b2c }); // Deep summer broadleaf oak
    this.matLarchLeaf   = new THREE.MeshLambertMaterial({ color: 0x9c8230 }); // Natural golden-olive Siberian larch
    this.matSavCypress  = new THREE.MeshLambertMaterial({ color: 0x7a7834 }); // Sun-baked savanna fever-tree cypress
    this.matFlameLeaf   = new THREE.MeshLambertMaterial({ color: 0xa83824 }); // Rare tropical Poinciana accent
    this.matBaobabBark  = new THREE.MeshLambertMaterial({ color: 0x7a6554 });
    this.matBaobabLeaf  = new THREE.MeshLambertMaterial({ color: 0x4b6329 });
    this.matCypressLeaf = new THREE.MeshLambertMaterial({ color: 0x24462c });
    this.matDeadWood    = new THREE.MeshLambertMaterial({ color: 0x38312d });
    this.geoBirchTrunk  = new THREE.CylinderGeometry(0.18, 0.28, 12.0, 6);
    this.geoBirchTrunk.translate(0, 6.0, 0);
    this.geoBroadCrown  = new THREE.DodecahedronGeometry(3.2, 1);
    this.geoCypressCone = new THREE.ConeGeometry(1.85, 11.5, 7);
    this.geoCypressCone.translate(0, 7.6, 0);
    this.geoBaobabTrunk = new THREE.CylinderGeometry(1.25, 2.05, 8.2, 8);
    this.geoBaobabTrunk.translate(0, 4.1, 0);
    this.geoDeadBranch  = new THREE.CylinderGeometry(0.10, 0.24, 4.2, 5);
    this.geoCactusArm   = new THREE.CylinderGeometry(0.20, 0.24, 2.2, 5);

    // Taller Desert Saguaro Cactus
    this.geoCactus = new THREE.CylinderGeometry(0.32, 0.38, 5.8, 6);
    this.geoCactus.translate(0, 2.9, 0);
    this.geoRock = new THREE.DodecahedronGeometry(1.0, 0);

    // Breakable Roadside Fence Geometries & Materials (Wood Ranch Fence + Metal Highway Guardrail!)
    this.matFenceWood  = new THREE.MeshLambertMaterial({ color: 0x7c5838 });
    this.matFenceMetal = new THREE.MeshLambertMaterial({ color: 0x9aa4ae });
    this.matBrokenSlab = new THREE.MeshLambertMaterial({ color: 0x5c5f61 });
    this.geoFencePost  = new THREE.BoxGeometry(0.16, 1.35, 0.16);
    // v17.5 Zero-FPS-Hit Instanced Ground Wildflowers (Taiga, Valley, Savanna & Tropics!)
    this.geoFlowerStem  = new THREE.BoxGeometry(0.06, 0.32, 0.06);
    this.geoFlowerPetal = new THREE.DodecahedronGeometry(0.18, 0);
    this.matFlowerStem  = new THREE.MeshLambertMaterial({ color: 0x3b6e34 });
    this.matFlPurple    = new THREE.MeshLambertMaterial({ color: 0xa855f7 });
    this.matFlBlue      = new THREE.MeshLambertMaterial({ color: 0x38bdf8 });
    this.matFlYellow    = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
    this.matFlWhite     = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
    this.matFlRed       = new THREE.MeshLambertMaterial({ color: 0xf43f5e });
    this.geoFenceRailW = new THREE.BoxGeometry(5.6, 0.14, 0.10);
    this.geoGuardRail  = new THREE.BoxGeometry(5.8, 0.34, 0.14);
    this.geoBrokenSlab = new THREE.BoxGeometry(3.4, 0.35, 2.2);

    // Stage 2: High-Resolution Procedural Road Variant & Sidewalk Materials (512x512 CanvasTextures, shared zero-leak!)
    this._initRoadRibbonMaterials();
  }
};

// Phase A FPS Overhaul: reusable static mesh merger for aircraft, vehicles, and POIs
KK.mergeStaticGroup = function(rootGrp, skipSet, opts) {
  if (!rootGrp || !KK.World || !KK.World.prototype._mergeStaticGroupByMaterial) return;
  rootGrp.updateMatrixWorld(true);
  KK.World.prototype._mergeStaticGroupByMaterial.call(null, rootGrp, skipSet, opts);
};
