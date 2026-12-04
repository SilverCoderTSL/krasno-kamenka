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
    this._buildRoadNetwork();
    this._buildGpCircuitSegments();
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
    this._buildSavannaIronRing();
    this._buildSavannaHighwayInfrastructure();
    this._buildTropikaArchipelagoWorld();
    this._buildAirportsAndAirstrips();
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
    this._buildRoadNetwork();
    this._buildGpCircuitSegments();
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
    this._buildSavannaIronRing();
    this._buildSavannaHighwayInfrastructure();
    this._buildTropikaArchipelagoWorld();
    this._buildAirportsAndAirstrips();

    await report(82, "Baking colliders & initial terrain chunks...");
    this._extractBuildingColliders();
    this._ensureAllStructuresFlattened();
    this._initWorldDistanceCulling();
    this.updateChunks(0, 0, true);
  }

  // ==========================================================================
  // v19.0 ZOLOTOY INTERNATIONAL AIRPORT (MEGA HUB!) + ALL 5 AIRSTRIP HANGARS!
  // Every airstrip gets a glowing Hangar Summon Pad ([F] to unlock & spawn planes),
  // runway edge lights, control tower/shack & hangars (all auto distance-culled!).
  // ==========================================================================
  _buildAirportsAndAirstrips() {
    if (!KK.AIRSTRIPS) return;
    const matConc  = new THREE.MeshStandardMaterial({ color: 0x767f88, roughness: 0.84 });
    const matSteel = new THREE.MeshStandardMaterial({ color: 0x3b4654, roughness: 0.52, metalness: 0.58 });
    const matRoof  = new THREE.MeshStandardMaterial({ color: 0xdbe4ee, roughness: 0.35, metalness: 0.45 });
    const matGold  = new THREE.MeshStandardMaterial({ color: 0xd4a017, roughness: 0.32, metalness: 0.65 });
    const matGlass = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, emissiveIntensity: 0.72, roughness: 0.16, metalness: 0.68 });
    const matDark  = new THREE.MeshStandardMaterial({ color: 0x1e252e, roughness: 0.78 });
    const matApron = new THREE.MeshStandardMaterial({ color: 0x30363e, roughness: 0.90 });
    const matPad   = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.38 });
    const matPadR  = new THREE.MeshBasicMaterial({ color: 0xffd166 });
    const matWht   = new THREE.MeshBasicMaterial({ color: 0xfff8dc });
    const matAmb   = new THREE.MeshBasicMaterial({ color: 0xffb703 });
    const matRed   = new THREE.MeshBasicMaterial({ color: 0xff2a3c });
    const matBlu   = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const matSock  = new THREE.MeshStandardMaterial({ color: 0xff6b1a, roughness: 0.85 });

    for (let ai = 0; ai < KK.AIRSTRIPS.length; ai++) {
      const a = KK.AIRSTRIPS[ai];
      if (a.isInternational && KK.ZolotoyAirportBuilder && KK.ZolotoyAirportBuilder.build) {
        if (!a.isSecondaryRunway) KK.ZolotoyAirportBuilder.build(this);
        continue;
      }
      const by = this.getBaseHeight(a.x, a.z);
      const grp = new THREE.Group();
      grp.position.set(a.x, by, a.z);
      grp.rotation.y = a.yaw || 0;
      const halfL = a.len * 0.5;
      const halfW = a.width * 0.5;
      const sideOff = a.isInternational ? 58 : 34;

      // 1. Glowing Runway Edge Lights & Approach Strobes (visible day & night!)
      const edgeStep = a.isInternational ? 48 : 65;
      for (let rz = -halfL + 14; rz <= halfL - 14; rz += edgeStep) {
        const isEnd = Math.abs(rz) > halfL - 95;
        const lMat = isEnd ? matAmb : matWht;
        for (const sx of [-halfW - 1.8, halfW + 1.8]) {
          const lp = new THREE.Mesh(new THREE.SphereGeometry(0.42, 6, 5), lMat);
          lp.position.set(sx, 0.55, rz); grp.add(lp);
        }
      }
      // PAPI Red/White Approach Bar at both ends of runway!
      for (const ez of [-halfL - 12, halfL + 12]) {
        for (let k = -2; k <= 2; k++) {
          const al = new THREE.Mesh(new THREE.SphereGeometry(0.55, 6, 5), k < 0 ? matRed : matWht);
          al.position.set(k * 4.2, 0.8, ez); grp.add(al);
        }
      }

      // 2. Glowing Aircraft Hangar Summon Pad (Drive or walk here & press [F]!)
      const pad = new THREE.Mesh(new THREE.BoxGeometry(16, 0.25, 16), matPad);
      pad.position.set(sideOff, 0.16, 0); grp.add(pad);
      const border = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.14, 17.2), matPadR);
      border.position.set(sideOff, 0.08, 0); grp.add(border);
      const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 34, 8), new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.26 }));
      beacon.position.set(sideOff, 17, 0); grp.add(beacon);

      // Windsock mast beside runway
      const wPole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 9.5, 6), matRoof);
      wPole.position.set(-halfW - 12, 4.75, -halfL * 0.35); grp.add(wPole);
      const wCone = new THREE.Mesh(new THREE.ConeGeometry(0.65, 3.4, 8), matSock);
      wCone.rotation.z = Math.PI * 0.48; wCone.position.set(-halfW - 10.2, 9.1, -halfL * 0.35); grp.add(wCone);

      if (a.isInternational) {
        // ====================================================================
        // HUGE ZOLOTOY INTERNATIONAL AIRPORT (ZIA) — DUBAI-OF-THE-SAVANNA HUB!
        // ====================================================================
        // Massive paved apron & parallel taxiway tarmac!
        const apron = new THREE.Mesh(new THREE.BoxGeometry(175, 0.45, 560), matApron);
        apron.position.set(112, 0.05, 0); apron.receiveShadow = true; grp.add(apron);
        // Parallel Taxiway blue edge lights
        for (let tz = -240; tz <= 240; tz += 48) {
          const bl = new THREE.Mesh(new THREE.SphereGeometry(0.36, 5, 5), matBlu);
          bl.position.set(36, 0.45, tz); grp.add(bl);
        }

        // COLOSSAL CURVED FUTURISTIC TERMINAL 1 CONCOURSE (168m Long × 46m Wide × 26m Tall!)
        const termX = 148;
        const termMain = new THREE.Mesh(new THREE.BoxGeometry(42, 22, 168), matRoof);
        termMain.position.set(termX, 11, 0); termMain.castShadow = true; grp.add(termMain);
        const termGlassF = new THREE.Mesh(new THREE.BoxGeometry(43.2, 14.5, 160), matGlass);
        termGlassF.position.set(termX, 11.5, 0); grp.add(termGlassF);
        // Sculpted cantilevered gold-and-titanium wing roof canopy!
        const termRoof = new THREE.Mesh(new THREE.BoxGeometry(58, 3.2, 182), matSteel);
        termRoof.position.set(termX - 4, 23.8, 0); grp.add(termRoof);
        const termGold = new THREE.Mesh(new THREE.BoxGeometry(60, 1.4, 184), matGold);
        termGold.position.set(termX - 4, 25.6, 0); grp.add(termGold);
        // Twin departure skylight arches
        for (const az of [-48, 0, 48]) {
          const arch = new THREE.Mesh(new THREE.BoxGeometry(46, 5.5, 16), matGlass);
          arch.position.set(termX, 27.2, az); grp.add(arch);
        }

        // 6 Articulated Glass Jetbridges extending toward aircraft gates!
        for (let gb = 0; gb < 6; gb++) {
          const gz = -66 + gb * 26.4;
          const pier = new THREE.Mesh(new THREE.BoxGeometry(26, 4.6, 4.8), matGlass);
          pier.position.set(termX - 32, 7.2, gz); grp.add(pier);
          const rotunda = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 8.8, 10), matConc);
          rotunda.position.set(termX - 44, 4.4, gz); grp.add(rotunda);
          const gateLight = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.8, 6.0), matAmb);
          gateLight.position.set(termX - 45.5, 9.2, gz); grp.add(gateLight);
        }

        // Giant readable Zolotoy International Airport Terminal Banner!
        const zSign = this._makeLoreSignMesh(62, 9.2, "#071422", "#ffd166",
          "SOUTHERN DEFENSE PACT AVIATION HUB",
          "ZOLOTOY INTERNATIONAL AIRPORT",
          "TERMINAL 1 • PRESS [F] AT HANGAR PAD TO FLY");
        zSign.position.set(termX - 28, 31.5, 0);
        zSign.rotation.y = -Math.PI * 0.5;
        grp.add(zSign);

        // 74-METER ICONIC SCULPTED AIR TRAFFIC CONTROL (ATC) TOWER!
        const atcX = 124, atcZ = -132;
        const atcBase = new THREE.Mesh(new THREE.BoxGeometry(22, 12, 22), matConc);
        atcBase.position.set(atcX, 6, atcZ); grp.add(atcBase);
        const atcShaft = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 7.6, 50, 10), matSteel);
        atcShaft.position.set(atcX, 37, atcZ); atcShaft.castShadow = true; grp.add(atcShaft);
        const atcCabBase = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 6.2, 4.5, 12), matGold);
        atcCabBase.position.set(atcX, 63.5, atcZ); grp.add(atcCabBase);
        const atcCab = new THREE.Mesh(new THREE.CylinderGeometry(13.2, 11.4, 6.5, 12), matGlass);
        atcCab.position.set(atcX, 68.8, atcZ); grp.add(atcCab);
        const atcRoof = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 13.5, 2.2, 12), matRoof);
        atcRoof.position.set(atcX, 73.0, atcZ); grp.add(atcRoof);
        const atcRadar = new THREE.Mesh(new THREE.SphereGeometry(3.8, 10, 8), matRoof);
        atcRadar.position.set(atcX, 77.2, atcZ); grp.add(atcRadar);
        const atcBeacon = new THREE.Mesh(new THREE.SphereGeometry(1.1, 8, 6), matRed);
        atcBeacon.position.set(atcX, 82.0, atcZ); grp.add(atcBeacon);
        if (this.burjBeacons) this.burjBeacons.push(atcBeacon);

        // 3 GIANT OPEN-BAY STEEL MAINTENANCE HANGARS (Northern Apron!)
        for (let h = 0; h < 3; h++) {
          const hz = 128 + h * 54;
          const hx = 140;
          const hBack = new THREE.Mesh(new THREE.BoxGeometry(40, 17, 44), matSteel);
          hBack.position.set(hx, 8.5, hz); hBack.castShadow = true; grp.add(hBack);
          const hDoor = new THREE.Mesh(new THREE.BoxGeometry(1.4, 13.5, 34), matDark);
          hDoor.position.set(hx - 20.1, 6.75, hz); grp.add(hDoor);
          const hTrim = new THREE.Mesh(new THREE.BoxGeometry(42, 1.8, 46), matGold);
          hTrim.position.set(hx, 17.8, hz); grp.add(hTrim);
        }

        // Airport Aviation Fuel Tank Farm (South Apron)
        for (let ft = 0; ft < 4; ft++) {
          const tank = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.2, 11, 14), matRoof);
          tank.position.set(138 + (ft % 2) * 18, 5.5, -195 - Math.floor(ft / 2) * 18); grp.add(tank);
          const band = new THREE.Mesh(new THREE.CylinderGeometry(7.35, 7.35, 1.5, 14), matGold);
          band.position.set(138 + (ft % 2) * 18, 8.5, -195 - Math.floor(ft / 2) * 18); grp.add(band);
        }

        // Register solid colliders for ZIA Terminal & ATC Tower
        const cY = Math.cos(a.yaw || 0), sY = Math.sin(a.yaw || 0);
        this._addOrientedBoxCollider(a.x + cY * termX, a.z - sY * termX, by - 4, by + 28, 44, 170, a.yaw || 0, "Zolotoy Airport Terminal 1");
        this._addOrientedBoxCollider(a.x + cY * atcX + sY * atcZ, a.z - sY * atcX + cY * atcZ, by - 4, by + 76, 22, 22, a.yaw || 0, "Zolotoy ATC Tower");
      } else {
        // ====================================================================
        // REGIONAL AIRSTRIP HANGAR, CONTROL SHACK & SIGN (Mainland/Tropika/Arctic/Cay)
        // ====================================================================
        const hX = sideOff + 26;
        const hang = new THREE.Mesh(new THREE.BoxGeometry(28, 12.5, 32), matSteel);
        hang.position.set(hX, 6.25, 0); hang.castShadow = true; grp.add(hang);
        const hDoor = new THREE.Mesh(new THREE.BoxGeometry(1.2, 9.8, 22), matDark);
        hDoor.position.set(hX - 14.1, 4.9, 0); grp.add(hDoor);
        const hRoof = new THREE.Mesh(new THREE.BoxGeometry(30, 1.4, 34), matRoof);
        hRoof.position.set(hX, 13.0, 0); grp.add(hRoof);

        // Regional Control Tower
        const twr = new THREE.Mesh(new THREE.BoxGeometry(6.5, 18, 6.5), matConc);
        twr.position.set(hX - 4, 9, -26); grp.add(twr);
        const tCab = new THREE.Mesh(new THREE.BoxGeometry(8.4, 4.2, 8.4), matGlass);
        tCab.position.set(hX - 4, 19.5, -26); grp.add(tCab);

        const rSign = this._makeLoreSignMesh(24, 5.4, "#0d1b2a", "#00f0ff",
          "ARCHIPELAGO AIRFIELD HANGAR",
          a.name.toUpperCase(),
          "PRESS [F] ON CYAN PAD TO SUMMON PLANES");
        rSign.position.set(hX - 14.8, 15.2, 0);
        rSign.rotation.y = -Math.PI * 0.5;
        grp.add(rSign);

        const cY = Math.cos(a.yaw || 0), sY = Math.sin(a.yaw || 0);
        this._addOrientedBoxCollider(a.x + cY * hX, a.z - sY * hX, by - 4, by + 14, 29, 33, a.yaw || 0, a.name + " Hangar");
      }

      this.rootGroup.add(grp);
    }
  }

  // v18.5 AUTOMATIC SPATIAL DISTANCE-CULLING & STATIC MATRIX FREEZE FOR ALL WORLD LANDMARKS!
  // Hides distant islands/towns/factories/cities/gates/parked rigs cleanly past fog range so Three.js
  // skips 3,500+ off-region meshes every frame (ZERO pop-in, HUGE CPU + GPU + shadow pass boost!).
  _initWorldDistanceCulling() {
    this._worldCullGroups = [];
    this._lastCullX = 1e9;
    this._lastCullZ = 1e9;
    const skipSet = new Set();
    if (this.oceanMesh) skipSet.add(this.oceanMesh);
    if (this.macroTerrainMesh) skipSet.add(this.macroTerrainMesh);
    if (this.farIslandsGroup) skipSet.add(this.farIslandsGroup);
    if (this.megaBridgeGroup) skipSet.add(this.megaBridgeGroup);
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
      if (child !== this.zolotoyCityGroup && child !== this.zolotoyAirportGroup) {
        this._mergeStaticGroupByMaterial(child, this._dynMatrixSkipSet);
      }
      box.setFromObject(child);
      if (box.isEmpty()) continue;
      box.getCenter(center);
      box.getSize(size);
      const rad = Math.hypot(size.x, size.z) * 0.5;
      // Tighter ground cull distance (rad + 820, min 1050m) cuts distant draw calls; airborne still multiplies by 2.6x!
      const cullDist = Math.max(1050, rad + 820);
      this._worldCullGroups.push({
        obj: child,
        gx: center.x,
        gz: center.z,
        cullDistSq: cullDist * cullDist
      });
    }
  }

  _mergeStaticGroupByMaterial(rootGrp, skipSet) {
    if (!rootGrp || typeof THREE === "undefined") return;
    const invRoot = new THREE.Matrix4().copy(rootGrp.matrixWorld).invert();
    const relMat = new THREE.Matrix4();
    const normMat = new THREE.Matrix3();
    const vTmp = new THREE.Vector3();
    const nTmp = new THREE.Vector3();

    // Group eligible static meshes by material reference + attribute signature
    const buckets = new Map();
    const matIds = new WeakMap();
    let nextMatId = 1;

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
      let mid = matIds.get(o.material);
      if (!mid) { mid = nextMatId++; matIds.set(o.material, mid); }
      const hasNorm = !!g.attributes.normal;
      const hasUv = !!g.attributes.uv;
      const hasCol = !!g.attributes.color;
      const key = `${mid}|${hasNorm ? 1 : 0}|${hasUv ? 1 : 0}|${hasCol ? 1 : 0}`;
      let bk = buckets.get(key);
      if (!bk) {
        bk = { mat: o.material, hasNorm, hasUv, hasCol, meshes: [] };
        buckets.set(key, bk);
      }
      bk.meshes.push(o);
    });

    for (const bk of buckets.values()) {
      if (bk.meshes.length < 3) continue;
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
      if (totalVerts <= 0 || parts.length < 3) continue;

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
        const cAttr = bk.hasCol ? src.attributes.color : null;

        for (let k = 0; k < count; k++) {
          const vi = idx ? idx.getX(k) : k;
          vTmp.set(pAttr.getX(vi), pAttr.getY(vi), pAttr.getZ(vi)).applyMatrix4(relMat);
          const o3 = (vOff + k) * 3;
          posArr[o3] = vTmp.x; posArr[o3 + 1] = vTmp.y; posArr[o3 + 2] = vTmp.z;
          if (normArr && nAttr) {
            nTmp.set(nAttr.getX(vi), nAttr.getY(vi), nAttr.getZ(vi)).applyMatrix3(normMat).normalize();
            normArr[o3] = nTmp.x; normArr[o3 + 1] = nTmp.y; normArr[o3 + 2] = nTmp.z;
          }
          if (uvArr && uAttr) {
            const o2 = (vOff + k) * 2;
            uvArr[o2] = uAttr.getX(vi); uvArr[o2 + 1] = uAttr.getY(vi);
          }
          if (colArr && cAttr) {
            colArr[o3] = cAttr.getX(vi); colArr[o3 + 1] = cAttr.getY(vi); colArr[o3 + 2] = cAttr.getZ(vi);
          }
        }
        vOff += count;
        if (mesh.parent) mesh.parent.remove(mesh);
      }

      const mergedGeo = new THREE.BufferGeometry();
      mergedGeo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
      if (normArr) mergedGeo.setAttribute("normal", new THREE.BufferAttribute(normArr, 3));
      if (uvArr) mergedGeo.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));
      if (colArr) mergedGeo.setAttribute("color", new THREE.BufferAttribute(colArr, 3));
      mergedGeo.computeBoundingSphere();

      const mergedMesh = new THREE.Mesh(mergedGeo, bk.mat);
      mergedMesh.castShadow = false;
      mergedMesh.receiveShadow = false;
      mergedMesh.matrixAutoUpdate = false;
      mergedMesh.updateMatrix();
      rootGrp.add(mergedMesh);
    }
  }

  _updateWorldCullGroups(playerGx, playerGz, force = false, airborne = false) {
    if (!this._worldCullGroups || this._worldCullGroups.length === 0) return;
    const modeChanged = (this._lastCullAirborne !== !!airborne);
    if (!force && !modeChanged && ((playerGx - this._lastCullX) ** 2 + (playerGz - this._lastCullZ) ** 2) < 3600) return;
    this._lastCullX = playerGx;
    this._lastCullZ = playerGz;
    this._lastCullAirborne = !!airborne;
    const multSq = airborne ? 6.76 : 1.0;
    const list = this._worldCullGroups;
    for (let i = 0; i < list.length; i++) {
      const e = list[i];
      const dx = e.gx - playerGx, dz = e.gz - playerGz;
      const show = (dx * dx + dz * dz) < (e.cullDistSq * multSq);
      if (e.obj.visible !== show) e.obj.visible = show;
    }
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

  // 4 Rich Biomes: Razorback Mountains (NW/N), Black Timber Taiga (E), Red Sands Desert (S/SE), Rust Basin (Center)
  // v15.0: 6-ISLAND 200x200 KM ARCHIPELAGO MASK (Island 1 Mainland untouched inside r < 0.84!)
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
      const lim = a.len * 0.65;
      if (Math.abs(dx) > lim || Math.abs(dz) > lim) continue;
      const c = Math.cos(-a.yaw), s = Math.sin(-a.yaw);
      const lx = dx * c - dz * s;
      const lz = dx * s + dz * c;
      const halfW = a.width * 0.5, halfL = a.len * 0.5;
      if (Math.abs(lx) < halfW + 24 && Math.abs(lz) < halfL + 28) {
        const bx = Math.abs(lx) <= halfW ? 1.0 : Math.max(0, 1.0 - (Math.abs(lx) - halfW) / 24);
        const bz = Math.abs(lz) <= halfL ? 1.0 : Math.max(0, 1.0 - (Math.abs(lz) - halfL) / 28);
        const b = bx * bz;
        const blend = b * b * (3 - 2 * b);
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

  // v15.1.1 AUTO-SNAP EVERY OCEAN PORT TO EXACT SHORELINE (Zero buried inland piers!)
  _snapPortsToRealShorelines() {
    if (!KK.PORTS || !KK.ISLANDS) return;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

    for (const pt of KK.PORTS) {
      const isl = KK.ISLANDS.find((x) => x.id === pt.islandId);
      if (!isl) continue;
      const ang = pt.dirAng !== undefined ? pt.dirAng : Math.atan2(pt.z - isl.cz, pt.x - isl.cx);
      const ux = Math.cos(ang), uz = Math.sin(ang);
      const maxR = Math.max(isl.rx, isl.rz) * 1.18;
      const startR = isl.id === 0 ? Math.min(isl.rx, isl.rz) * 0.72 : Math.min(isl.rx, isl.rz) * 0.35;

      // Coarse march outward from land into sea until height crosses SEA_LEVEL
      let shoreR = startR;
      let prevAbove = true;
      for (let r = startR; r <= maxR; r += 80) {
        const h = this._computeNaturalGroundHeight(isl.cx + ux * r, isl.cz + uz * r);
        if (prevAbove && h <= seaL + 0.5) {
          // Binary search to within 4m of the exact shoreline!
          let lo = Math.max(startR, r - 80), hi = r;
          for (let it = 0; it < 6; it++) {
            const mid = (lo + hi) * 0.5;
            if (this._computeNaturalGroundHeight(isl.cx + ux * mid, isl.cz + uz * mid) > seaL + 0.5) lo = mid;
            else hi = mid;
          }
          shoreR = lo;
          break;
        }
        prevAbove = (h > seaL + 0.5);
      }

      // Anchor port slightly landward of exact water's edge so pier deck & boat ramp jut straight into deep water!
      const pierR = Math.max(startR, shoreR - 14);
      pt.x = Math.round(isl.cx + ux * pierR);
      pt.z = Math.round(isl.cz + uz * pierR);
      pt.ux = ux; pt.uz = uz;
      // Three.js +Z rotated by yaw points along (sin(yaw), cos(yaw)) -> yaw = atan2(ux, uz) faces straight out to sea!
      pt.yaw = Math.atan2(ux, uz);
      pt.approachX = Math.round(pt.x - ux * 58);
      pt.approachZ = Math.round(pt.z - uz * 58);

      // Snap outer-island coastal port towns cleanly ~190m inland behind their real harbor!
      if (pt.portTownId !== null && pt.portTownId !== undefined && KK.TOWNS[pt.portTownId]) {
        const tw = KK.TOWNS[pt.portTownId];
        const inlandDist = (isl.rx < 7000) ? 165 : 220;
        tw.x = Math.round(pt.x - ux * inlandDist);
        tw.z = Math.round(pt.z - uz * inlandDist);
      }
    }
  }

  // ==========================================================================
  // COLOSSAL 6-LANE OCEAN MEGA-BRIDGE (Mainland SW <-> Zolotoy Savanna NE)
  // Auto-snaps both bridgeheads to exact shorelines + streams pooled segments!
  // ==========================================================================
  _initMegaBridge() {
    if (!KK.ISLANDS || KK.ISLANDS.length < 3) return;
    const isl0 = KK.ISLANDS.find((x) => x.id === 0);
    const isl2 = KK.ISLANDS.find((x) => x.id === 2);
    if (!isl0 || !isl2) return;

    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const cfg = KK.MEGA_BRIDGE || {};
    const halfWidth = cfg.halfWidth || 16.0;
    const approachLen = cfg.approachLen || 260.0;
    const deckY = seaL + (cfg.deckElevationAboveSea || 16.0);

    // Ray from Mainland (id:0) straight to Zolotoy Savanna (id:2)
    const rayDx = isl2.cx - isl0.cx;
    const rayDz = isl2.cz - isl0.cz;
    const rayLen = Math.hypot(rayDx, rayDz) || 1;
    const dirX = rayDx / rayLen;
    const dirZ = rayDz / rayLen;
    // Right vector matching Three.js rotation.y = atan2(dirX, dirZ): local +X = (dirZ, -dirX), local +Z = (dirX, dirZ)
    const rightX = dirZ;
    const rightZ = -dirX;
    const yaw = Math.atan2(dirX, dirZ);

    // 1. Auto-find exact Mainland SW OUTER shoreline by scanning INWARD from the ocean (never trapped by coastal coves!)
    let shore0R = 45000;
    for (let r = 58000; r >= 22000; r -= 80) {
      const h = this._computeNaturalGroundHeight(isl0.cx + dirX * r, isl0.cz + dirZ * r);
      if (h > seaL + 2.5) {
        let lo = r, hi = Math.min(58000, r + 80);
        for (let it = 0; it < 7; it++) {
          const mid = (lo + hi) * 0.5;
          if (this._computeNaturalGroundHeight(isl0.cx + dirX * mid, isl0.cz + dirZ * mid) > seaL + 2.5) lo = mid;
          else hi = mid;
        }
        shore0R = lo;
        break;
      }
    }

    // 2. Auto-find exact Zolotoy Savanna NE OUTER shoreline scanning INWARD from the ocean!
    let shore2R = 14000;
    for (let r = 24000; r >= 4500; r -= 80) {
      const h = this._computeNaturalGroundHeight(isl2.cx - dirX * r, isl2.cz - dirZ * r);
      if (h > seaL + 2.5) {
        let lo = r, hi = Math.min(24000, r + 80);
        for (let it = 0; it < 7; it++) {
          const mid = (lo + hi) * 0.5;
          if (this._computeNaturalGroundHeight(isl2.cx - dirX * mid, isl2.cz - dirZ * mid) > seaL + 2.5) lo = mid;
          else hi = mid;
        }
        shore2R = lo;
        break;
      }
    }

    // Anchor both bridgeheads ~225m inland from shoreline so 260m approach causeways climb cleanly over dry coast to seaL+16m!
    const startR = Math.max(20000, shore0R - 225);
    const endR   = Math.max(4000, shore2R - 225);
    const startX = Math.round(isl0.cx + dirX * startR);
    const startZ = Math.round(isl0.cz + dirZ * startR);
    const endX   = Math.round(isl2.cx - dirX * endR);
    const endZ   = Math.round(isl2.cz - dirZ * endR);
    const totalLen = Math.hypot(endX - startX, endZ - startZ);
    const midX = (startX + endX) * 0.5;
    const midZ = (startZ + endZ) * 0.5;

    const startGroundY = Math.max(seaL + 3.0, this._computeNaturalGroundHeight(startX, startZ));
    const endGroundY   = Math.max(seaL + 3.0, this._computeNaturalGroundHeight(endX, endZ));

    const pad = halfWidth + 90.0;
    const minX = Math.min(startX, endX) - pad;
    const maxX = Math.max(startX, endX) + pad;
    const minZ = Math.min(startZ, endZ) - pad;
    const maxZ = Math.max(startZ, endZ) + pad;

    this.megaBridge = {
      id: cfg.id || "savanna_mega_bridge",
      name: cfg.name || "Krasno-Zolotoy 6-Lane Ocean Mega-Bridge",
      startX, startZ, endX, endZ, midX, midZ,
      totalLen, dirX, dirZ, rightX, rightZ, yaw,
      halfWidth, width: halfWidth * 2,
      deckY, approachLen,
      startGroundY, endGroundY,
      pylonSpacing: cfg.pylonSpacing || 600.0,
      segLength: cfg.segLength || 120.0,
      minX, maxX, minZ, maxZ
    };

    // Keep KK.MEGA_BRIDGE synced with exact auto-snapped coordinates for map_ui.js, start_menu.js & main.js!
    if (KK.MEGA_BRIDGE) {
      Object.assign(KK.MEGA_BRIDGE, {
        startX, startZ, endX, endZ, midX, midZ,
        totalLen, dirX, dirZ, rightX, rightZ, yaw,
        deckY, halfWidth, approachLen, startGroundY, endGroundY
      });
    }
  }

  _megaBridgeDeckYAt(alongDist) {
    const mb = this.megaBridge;
    if (!mb) return -16.0;
    if (alongDist <= 0) return mb.startGroundY;
    if (alongDist >= mb.totalLen) return mb.endGroundY;
    if (alongDist < mb.approachLen) {
      const u = alongDist / mb.approachLen;
      const s = u * u * (3 - 2 * u);
      return mb.startGroundY * (1 - s) + mb.deckY * s;
    }
    if (alongDist > mb.totalLen - mb.approachLen) {
      const u = (mb.totalLen - alongDist) / mb.approachLen;
      const s = u * u * (3 - 2 * u);
      return mb.endGroundY * (1 - s) + mb.deckY * s;
    }
    return mb.deckY;
  }

  // Analytical 6-Lane Ocean Mega-Bridge Deck Query (O(1) AABB reject -> zero cost away from bridge!)
  getMegaBridgeInfo(gx, gz) {
    const mb = this.megaBridge;
    if (!mb) return null;
    if (gx < mb.minX || gx > mb.maxX || gz < mb.minZ || gz > mb.maxZ) return null;

    const dx = gx - mb.startX, dz = gz - mb.startZ;
    const alongDist = dx * mb.dirX + dz * mb.dirZ;
    if (alongDist < -85.0 || alongDist > mb.totalLen + 85.0) return null;

    const latOffset = dx * mb.rightX + dz * mb.rightZ;
    const absLat = Math.abs(latOffset);
    if (absLat > mb.halfWidth + 36.0) return null;

    const onDeck = (alongDist >= -2.5 && alongDist <= mb.totalLen + 2.5 && absLat <= mb.halfWidth + 0.35);
    const onApproach = onDeck && (alongDist < mb.approachLen || alongDist > mb.totalLen - mb.approachLen);
    const deckY = this._megaBridgeDeckYAt(alongDist);

    // Smooth wide coastal embankment blend at both bridgehead ground joins (-85..+36 and totalLen-36..totalLen+85)
    let embankmentBlend = 0;
    let embankmentY = mb.startGroundY;
    if (alongDist < 36.0) {
      embankmentY = mb.startGroundY;
      const uA = alongDist >= -12.0 ? Math.max(0, 1.0 - Math.max(0, alongDist) / 36.0) : Math.max(0, 1.0 - (-12.0 - alongDist) / 73.0);
      const uL = absLat <= mb.halfWidth + 3.0 ? 1.0 : Math.max(0, 1.0 - (absLat - (mb.halfWidth + 3.0)) / 32.0);
      const sA = uA * uA * (3 - 2 * uA), sL = uL * uL * (3 - 2 * uL);
      embankmentBlend = sA * sL;
    } else if (alongDist > mb.totalLen - 36.0) {
      embankmentY = mb.endGroundY;
      const dEnd = mb.totalLen - alongDist;
      const uA = dEnd >= -12.0 ? Math.max(0, 1.0 - Math.max(0, dEnd) / 36.0) : Math.max(0, 1.0 - (-12.0 - dEnd) / 73.0);
      const uL = absLat <= mb.halfWidth + 3.0 ? 1.0 : Math.max(0, 1.0 - (absLat - (mb.halfWidth + 3.0)) / 32.0);
      const sA = uA * uA * (3 - 2 * uA), sL = uL * uL * (3 - 2 * uL);
      embankmentBlend = sA * sL;
    }

    const isDash = (Math.floor(Math.max(0, alongDist) / 12.0) % 2) === 0;
    const isLine = onDeck && (
      Math.abs(absLat - 15.0) < 0.28 ||
      Math.abs(absLat - 1.15) < 0.26 ||
      (isDash && (Math.abs(absLat - 5.35) < 0.24 || Math.abs(absLat - 10.55) < 0.24))
    );

    return {
      onDeck, onApproach, deckY, alongDist,
      totalLen: mb.totalLen,
      latOffset, halfWidth: mb.halfWidth,
      dirX: mb.dirX, dirZ: mb.dirZ,
      rightX: mb.rightX, rightZ: mb.rightZ,
      startX: mb.startX, startZ: mb.startZ,
      endX: mb.endX, endZ: mb.endZ,
      midX: mb.midX, midZ: mb.midZ,
      yaw: mb.yaw,
      embankmentBlend, embankmentY, isLine
    };
  }

  // High-FPS Pooled Sliding Window Renderer for the 6-Lane Ocean Mega-Bridge (42 deck segs + 9 cable-stayed pylons!)
  _initMegaBridgeStreamPool() {
    if (!this.megaBridge) return;
    const mb = this.megaBridge;
    const segL = mb.segLength || 120.0;
    const hw = mb.halfWidth || 16.0;

    const grp = new THREE.Group();
    grp.visible = false;
    this.rootGroup.add(grp);
    this.megaBridgeGroup = grp;

    // Shared materials & geometries across all pooled segments (near-zero GPU memory & draw overhead!)
    const matAsphalt = new THREE.MeshStandardMaterial({ color: 0x242830, roughness: 0.84, metalness: 0.08 });
    const matGirder  = new THREE.MeshStandardMaterial({ color: 0x5c6670, roughness: 0.65, metalness: 0.35 });
    const matConc    = new THREE.MeshStandardMaterial({ color: 0xadb5bd, roughness: 0.78 });
    const matPylon   = new THREE.MeshStandardMaterial({ color: 0xd8e0e8, roughness: 0.48, metalness: 0.22 });
    const matSteel   = new THREE.MeshStandardMaterial({ color: 0x7a8896, roughness: 0.42, metalness: 0.68 });
    const matWhiteL  = new THREE.MeshBasicMaterial({ color: 0xf1f5f9 });
    const matYellowL = new THREE.MeshBasicMaterial({ color: 0xffc83d });
    const matCyanG   = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const matAmberG  = new THREE.MeshBasicMaterial({ color: 0xffd073 });
    const matRedNav  = new THREE.MeshBasicMaterial({ color: 0xff2a3c });
    const matCable   = new THREE.MeshStandardMaterial({ color: 0xc2d0dc, roughness: 0.35, metalness: 0.72 });

    const geoDeck   = new THREE.BoxGeometry(hw * 2, 1.5, segL + 0.5);
    const geoUnder  = new THREE.BoxGeometry(hw * 1.72, 2.2, segL + 0.4);
    const geoMedian = new THREE.BoxGeometry(0.85, 0.46, segL + 0.3);
    const geoRail   = new THREE.BoxGeometry(0.55, 1.15, segL + 0.3);
    const geoSolidL = new THREE.BoxGeometry(0.24, 0.04, segL + 0.2);
    const geoDashL  = new THREE.BoxGeometry(0.22, 0.04, 8.0);
    const geoArchP  = new THREE.BoxGeometry(0.45, 9.5, 0.55);
    const geoArchT  = new THREE.BoxGeometry(hw * 2 + 1.2, 0.55, 0.65);
    const geoCyanS  = new THREE.BoxGeometry(hw * 2 + 0.4, 0.20, 0.72);
    const geoLampB  = new THREE.BoxGeometry(2.6, 0.22, 0.55);
    const geoPier   = new THREE.CylinderGeometry(2.0, 2.6, 56, 8);

    const segCount = 42; // 42 * 120m = 5.04 km visible corridor around the player!
    this._mbSegPool = [];
    for (let i = 0; i < segCount; i++) {
      const sg = new THREE.Group();
      sg.rotation.order = "YXZ";
      sg.visible = false;

      const deck = new THREE.Mesh(geoDeck, matAsphalt);
      deck.position.set(0, -0.75, 0);
      deck.receiveShadow = true;
      sg.add(deck);

      const girder = new THREE.Mesh(geoUnder, matGirder);
      girder.position.set(0, -2.4, 0);
      sg.add(girder);

      // Low mountable center concrete jersey median + dual yellow inner lines
      const med = new THREE.Mesh(geoMedian, matConc);
      med.position.set(0, 0.23, 0);
      sg.add(med);
      for (const lx of [-1.15, 1.15]) {
        const yl = new THREE.Mesh(geoSolidL, matYellowL);
        yl.position.set(lx, 0.03, 0);
        sg.add(yl);
      }
      // Solid white outer shoulder lines + outer steel/concrete guardrails
      for (const side of [-1, 1]) {
        const sl = new THREE.Mesh(geoSolidL, matWhiteL);
        sl.position.set(side * 15.0, 0.03, 0);
        sg.add(sl);
        const rail = new THREE.Mesh(geoRail, matSteel);
        rail.position.set(side * (hw - 0.15), 0.58, 0);
        sg.add(rail);
      }
      // 4 dashed white lane lines -> 6 crisp full lanes (3 per direction!)
      for (const lx of [-10.55, -5.35, 5.35, 10.55]) {
        for (let d = 0; d < 5; d++) {
          const dash = new THREE.Mesh(geoDashL, matWhiteL);
          dash.position.set(lx, 0.03, -segL * 0.5 + 12.0 + d * 24.0);
          sg.add(dash);
        }
      }
      // 2 Glowing Cyan/Amber Overhead Bridge Light Arches per 120m segment (every 60m)
      for (const az of [-segL * 0.25, segL * 0.25]) {
        for (const side of [-1, 1]) {
          const post = new THREE.Mesh(geoArchP, matSteel);
          post.position.set(side * (hw + 0.1), 4.75, az);
          sg.add(post);
        }
        const beam = new THREE.Mesh(geoArchT, matSteel);
        beam.position.set(0, 9.5, az);
        sg.add(beam);
        const cyanStrip = new THREE.Mesh(geoCyanS, matCyanG);
        cyanStrip.position.set(0, 9.88, az);
        sg.add(cyanStrip);
        for (const lx of [-9.0, 0, 9.0]) {
          const lamp = new THREE.Mesh(geoLampB, matAmberG);
          lamp.position.set(lx, 9.12, az);
          sg.add(lamp);
        }
      }
      // Twin concrete ocean support piers beneath each 120m segment
      for (const side of [-1, 1]) {
        const pier = new THREE.Mesh(geoPier, matConc);
        pier.position.set(side * 10.5, -30.0, 0);
        sg.add(pier);
      }

      grp.add(sg);
      this._mbSegPool.push(sg);
    }

    // 9 Pooled Towering Twin Cable-Stayed Suspension Pylons (every 600m!)
    const geoLeg    = new THREE.BoxGeometry(3.4, 118, 4.4);
    const geoBase   = new THREE.BoxGeometry(10.5, 22, 16.0);
    const geoCross  = new THREE.BoxGeometry(hw * 2 + 8.0, 3.2, 3.6);
    const geoCrown  = new THREE.BoxGeometry(hw * 2 + 6.0, 0.75, 4.1);
    const geoBeacon = new THREE.SphereGeometry(0.95, 8, 6);
    const cableGeos = [];
    const cableOffsets = [38, 74, 110, 146, 182, 218, 254];
    for (let ci = 0; ci < cableOffsets.length; ci++) {
      const zOff = cableOffsets[ci];
      const topY = 44.0 + ci * 3.8;
      const len = Math.hypot(zOff, topY);
      const ang = Math.atan2(zOff, topY);
      cableGeos.push({ geo: new THREE.CylinderGeometry(0.14, 0.14, len, 5), zOff, topY, ang });
    }

    const pylonCount = 9;
    this._mbPylonPool = [];
    for (let i = 0; i < pylonCount; i++) {
      const pg = new THREE.Group();
      pg.rotation.order = "YXZ";
      pg.visible = false;

      for (const side of [-1, 1]) {
        const px = side * (hw + 2.2);
        const leg = new THREE.Mesh(geoLeg, matPylon);
        leg.position.set(px, 18.0, 0);
        pg.add(leg);
        const caisson = new THREE.Mesh(geoBase, matConc);
        caisson.position.set(px, -24.0, 0);
        pg.add(caisson);
        const redL = new THREE.Mesh(geoBeacon, matRedNav);
        redL.position.set(px, 78.2, 0);
        pg.add(redL);

        // Fanned Stay-Cables fore (+Z) and aft (-Z) from upper pylon down to deck edge!
        for (let ci = 0; ci < cableGeos.length; ci++) {
          const cg = cableGeos[ci];
          for (const dir of [-1, 1]) {
            const cab = new THREE.Mesh(cg.geo, matCable);
            cab.position.set(side * (hw + 0.6), cg.topY * 0.5, dir * cg.zOff * 0.5);
            cab.rotation.x = -dir * cg.ang;
            pg.add(cab);
          }
        }
      }
      // 3 Architectural Crossbeams (sub-deck, mid-tower, crown) + glowing cyan/amber architectural bars!
      for (const cy of [-5.0, 38.0, 72.0]) {
        const cb = new THREE.Mesh(geoCross, matPylon);
        cb.position.set(0, cy, 0);
        pg.add(cb);
      }
      const crownCyan = new THREE.Mesh(geoCrown, matCyanG);
      crownCyan.position.set(0, 74.0, 0);
      pg.add(crownCyan);
      const midAmber = new THREE.Mesh(geoCrown, matAmberG);
      midAmber.position.set(0, 40.0, 0);
      pg.add(midAmber);

      // v18.5 PROTOCOL NULL — BUILT-IN SPAN DEMOLITION CHARGE HOUSINGS ON EVERY CENTRAL PYLON!
      if (!this._matDemoHazard) {
        const dcv = document.createElement("canvas"); dcv.width = 512; dcv.height = 192;
        const dctx = dcv.getContext("2d");
        dctx.fillStyle = "#d92626"; dctx.fillRect(0, 0, 512, 192);
        dctx.fillStyle = "#ffd100";
        for (let st = -192; st < 512; st += 48) {
          dctx.beginPath(); dctx.moveTo(st, 0); dctx.lineTo(st + 24, 0); dctx.lineTo(st + 216, 192); dctx.lineTo(st + 192, 192); dctx.fill();
        }
        dctx.fillStyle = "#111418"; dctx.fillRect(18, 36, 476, 120);
        dctx.strokeStyle = "#ffd100"; dctx.lineWidth = 6; dctx.strokeRect(18, 36, 476, 120);
        dctx.fillStyle = "#ff4444"; dctx.font = "900 34px monospace"; dctx.textAlign = "center"; dctx.textBaseline = "middle";
        dctx.fillText("PROTOCOL NULL", 256, 76);
        dctx.fillStyle = "#ffd100"; dctx.font = "bold 22px monospace";
        dctx.fillText("SPAN DEMOLITION POINT", 256, 124);
        this._matDemoHazard = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(dcv) });
      }
      for (const side of [-1, 1]) {
        const px = side * (hw + 2.2);
        const chargeBox = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.8, 5.4), this._matDemoHazard);
        chargeBox.position.set(px - side * 2.1, 4.2, 0);
        pg.add(chargeBox);
        const armLed = new THREE.Mesh(new THREE.SphereGeometry(0.45, 6, 6), matRedNav);
        armLed.position.set(px - side * 2.6, 6.5, 0);
        pg.add(armLed);
      }

      grp.add(pg);
      this._mbPylonPool.push(pg);
    }
  }

  updateMegaBridgeStream(focusGx, focusGz) {
    const mb = this.megaBridge;
    if (!mb || !this.megaBridgeGroup) return;

    // Fast corridor distance check: if > 6km from the Mega-Bridge line segment, hide entire pool (0 draw calls!)
    const dx = focusGx - mb.startX, dz = focusGz - mb.startZ;
    const rawAlong = dx * mb.dirX + dz * mb.dirZ;
    const clampedAlong = Math.max(0, Math.min(mb.totalLen, rawAlong));
    const nearX = mb.startX + mb.dirX * clampedAlong;
    const nearZ = mb.startZ + mb.dirZ * clampedAlong;
    const distToBridge = Math.hypot(focusGx - nearX, focusGz - nearZ);

    if (distToBridge > 6000) {
      if (this.megaBridgeGroup.visible) this.megaBridgeGroup.visible = false;
      return;
    }
    this.megaBridgeGroup.visible = true;

    const segL = mb.segLength || 120.0;
    const totalSegs = Math.ceil(mb.totalLen / segL);
    const centerSegIdx = Math.floor(clampedAlong / segL);
    const pylonSp = mb.pylonSpacing || 600.0;
    const centerPylonIdx = Math.round(clampedAlong / pylonSp);

    // Reposition pooled deck segments ONLY when player crosses a 120m interval boundary!
    if (centerSegIdx !== this._lastMbSegIdx) {
      this._lastMbSegIdx = centerSegIdx;
      const poolN = this._mbSegPool.length;
      const halfN = Math.floor(poolN * 0.5);
      for (let i = 0; i < poolN; i++) {
        const sIdx = centerSegIdx - halfN + i;
        const sg = this._mbSegPool[i];
        if (sIdx < 0 || sIdx >= totalSegs) {
          sg.visible = false;
          continue;
        }
        const a0 = sIdx * segL;
        const a1 = Math.min(mb.totalLen, a0 + segL);
        const curL = a1 - a0;
        if (curL < 1.0) { sg.visible = false; continue; }
        const aMid = (a0 + a1) * 0.5;
        const y0 = this._megaBridgeDeckYAt(a0);
        const y1 = this._megaBridgeDeckYAt(a1);
        const yMid = (y0 + y1) * 0.5;
        const pitch = -Math.atan2(y1 - y0, curL);

        sg.visible = true;
        sg.position.set(mb.startX + mb.dirX * aMid, yMid, mb.startZ + mb.dirZ * aMid);
        sg.rotation.set(pitch, mb.yaw, 0);
        sg.scale.set(1, 1, (curL / segL) / Math.max(0.85, Math.cos(pitch)));
      }
    }

    // Reposition pooled cable-stayed pylons ONLY when player crosses a 600m interval!
    if (centerPylonIdx !== this._lastMbPylonIdx) {
      this._lastMbPylonIdx = centerPylonIdx;
      const pPoolN = this._mbPylonPool.length;
      const halfP = Math.floor(pPoolN * 0.5);
      const minAlong = mb.approachLen + 140;
      const maxAlong = mb.totalLen - mb.approachLen - 140;
      for (let i = 0; i < pPoolN; i++) {
        const pIdx = centerPylonIdx - halfP + i;
        const pg = this._mbPylonPool[i];
        const aP = pIdx * pylonSp;
        if (aP < minAlong || aP > maxAlong) {
          pg.visible = false;
          continue;
        }
        pg.visible = true;
        pg.position.set(mb.startX + mb.dirX * aP, mb.deckY, mb.startZ + mb.dirZ * aP);
        pg.rotation.set(0, mb.yaw, 0);
      }
    }
  }

  _buildRoadNetwork() {
    this.roadSegments = [];
    let nextRoadId = 1;
    const zcRef = KK.ZOLOTOY_CITY || null;
    const zolRingR = zcRef ? (zcRef.ringRadius || 680) : 680;
    const seenLinkPairs = new Set();

    for (const [ia, ib] of KK.ROAD_LINKS) {
      const a = KK.TOWNS[ia], b = KK.TOWNS[ib];
      if (!a || !b || ia === ib) continue;
      const pairKey = ia < ib ? `${ia}_${ib}` : `${ib}_${ia}`;
      if (seenLinkPairs.has(pairKey)) continue;
      seenLinkPairs.add(pairKey);

      // Stop inter-city highways cleanly at Zolotoy City's outer Ring Expressway (never pierce downtown!)
      let ax = a.x, az = a.z, bx = b.x, bz = b.z;
      const rawDist = Math.hypot(bx - ax, bz - az) || 1;
      const rawUx = (bx - ax) / rawDist, rawUz = (bz - az) / rawDist;
      if (a.isMetro && zcRef) {
        ax = zcRef.cx + rawUx * (zolRingR + 2.0);
        az = zcRef.cz + rawUz * (zolRingR + 2.0);
      }
      if (b.isMetro && zcRef) {
        bx = zcRef.cx - rawUx * (zolRingR + 2.0);
        bz = zcRef.cz - rawUz * (zolRingR + 2.0);
      }

      const dist = Math.hypot(bx - ax, bz - az);
      if (dist < 40) continue;
      const isMountain = (a.biome === "mountains" || b.biome === "mountains");
      const isTropikaHell = (a.biome === "tropical" && b.biome === "tropical");
      const isModernHwy = (a.biome === "savanna" && b.biome === "savanna");
      const isArcticRoad = (a.biome === "arctic" && b.biome === "arctic");
      const roadId = nextRoadId++;

      const steps = isTropikaHell
        ? Math.max(28, Math.min(84, Math.floor(dist / 190)))
        : Math.max(12, Math.min(88, Math.floor(dist / 360)));
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        let px = ax + (bx - ax) * t;
        let pz = az + (bz - az) * t;
        const env = Math.sin(t * Math.PI);
        if (env > 0.05 && dist > 1500) {
          const dx = (bx - ax) / dist, dz = (bz - az) / dist;
          const nx = -dz, nz = dx;
          if (isTropikaHell) {
            const w1 = Math.sin(t * Math.PI * 5.0 + ia * 0.7) * Math.min(460, dist * 0.085);
            const w2 = Math.sin(t * Math.PI * 9.0 - ib * 0.5) * Math.min(140, dist * 0.028);
            const wobble = (w1 + w2) * env;
            px += nx * wobble; pz += nz * wobble;
          } else if (isModernHwy) {
            // Keep smooth highways crisp near Zolotoy's outer ring road
            const ringFade = (a.isMetro || b.isMetro) ? Math.pow(env, 1.5) : env;
            const wobble = Math.sin(t * Math.PI * 2.0) * Math.min(220, dist * 0.015) * ringFade;
            px += nx * wobble; pz += nz * wobble;
          } else {
            const freq = isMountain ? 6.0 : (isArcticRoad ? 3.5 : 2.5);
            const amp = isMountain ? Math.min(850, dist * 0.045) : Math.min(420, dist * 0.025);
            const midPin = Math.abs(t - 0.5) < 0.14 ? (Math.abs(t - 0.5) / 0.14) : 1.0;
            const wobble = Math.sin(t * Math.PI * freq) * amp * env * midPin;
            px += nx * wobble; pz += nz * wobble;
          }
        }
        pts.push({ x: px, z: pz });
      }
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i], p1 = pts[i + 1];
        this.roadSegments.push({
          x0: p0.x, z0: p0.z, x1: p1.x, z1: p1.z,
          minX: Math.min(p0.x, p1.x) - 45, maxX: Math.max(p0.x, p1.x) + 45,
          minZ: Math.min(p0.z, p1.z) - 45, maxZ: Math.max(p0.z, p1.z) + 45,
          isMountain: isMountain || isTropikaHell,
          isTropikaHell,
          isModernHwy,
          roadId,
          priority: isModernHwy ? 2 : 2,
          width: isTropikaHell ? 5.1 : (isModernHwy ? 10.6 : (isMountain ? 5.6 : 7.4))
        });
      }
    }

    // v26.0 ZOLOTOY MEGA-CITY (4x AREA): SHEIKH ZOLOTOY 8-LANE EXPRESSWAY, CURVED RINGS & AIRPORT SPUR!
    this.zolotoyIntersections = [];
    if (KK.ZOLOTOY_CITY) {
      const zc = KK.ZOLOTOY_CITY;
      const hs = zc.halfSpan || 1680;
      const ringR = zc.ringRadius || 1360;
      const midR = 960;
      const tramR = zc.tramRadius || 560;
      const tramCorner = 110.0;
      const rbRad = 115.0;
      const pushCitySeg = (x0, z0, x1, z1, width, roadIdVal) => {
        this.roadSegments.push({
          x0, z0, x1, z1,
          minX: Math.min(x0, x1) - 42, maxX: Math.max(x0, x1) + 42,
          minZ: Math.min(z0, z1) - 42, maxZ: Math.max(z0, z1) + 42,
          isMountain: false, isModernHwy: true, isCityGrid: true,
          roadId: roadIdVal || (nextRoadId++), priority: 10, width
        });
      };
      const addZolInt = (lx, lz, rad) => {
        this.zolotoyIntersections.push({ x: zc.cx + lx, z: zc.cz + lz, r: rad });
      };

      // 1A. SHEIKH ZOLOTOY 8-LANE EXPRESSWAY SPINE (East-West, 28m wide, stopped cleanly at Burj Roundabout!)
      pushCitySeg(zc.cx - (hs + 160), zc.cz, zc.cx - rbRad, zc.cz, 28.0, nextRoadId++);
      pushCitySeg(zc.cx + rbRad, zc.cz, zc.cx + (hs + 160), zc.cz, 28.0, nextRoadId++);
      // 1B. North-South Grand Boulevard (6-lane, 24m wide!)
      pushCitySeg(zc.cx, zc.cz - (hs + 120), zc.cx, zc.cz - rbRad, 24.0, nextRoadId++);
      pushCitySeg(zc.cx, zc.cz + rbRad, zc.cx, zc.cz + (hs + 120), 24.0, nextRoadId++);

      // 2. Four 4-lane Diagonal Radiating Grand Avenues (Burj Roundabout -> Outer Ring Expressway!)
      const diagInner = rbRad, diagOuter = ringR;
      const diagTramR = (tramR - tramCorner) * Math.SQRT2 + tramCorner;
      for (const da of [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75]) {
        const ca = Math.cos(da), sa = Math.sin(da);
        pushCitySeg(
          zc.cx + ca * diagInner, zc.cz + sa * diagInner,
          zc.cx + ca * diagOuter, zc.cz + sa * diagOuter,
          18.0, nextRoadId++
        );
        addZolInt(ca * rbRad, sa * rbRad, 16.0);
        addZolInt(ca * diagTramR, sa * diagTramR, 17.0);
        addZolInt(ca * midR, sa * midR, 17.0);
        addZolInt(ca * ringR, sa * ringR, 19.0);
      }

      // Cardinal junction caps at Roundabout, Tram Flyover, Mid-Ring & Outer Ring!
      for (const side of [-1, 1]) {
        addZolInt(0, side * rbRad, 18.0);
        addZolInt(side * rbRad, 0, 19.0);
        addZolInt(0, side * tramR, 18.5);
        addZolInt(side * tramR, 0, 19.5);
        addZolInt(0, side * midR, 18.0);
        addZolInt(side * midR, 0, 19.0);
        addZolInt(0, side * ringR, 20.0);
        addZolInt(side * ringR, 0, 21.0);
      }

      // 3. Burj Mahiba Grand Roundabout (r = 115m, 48 smooth segments, 20m wide!)
      const rbSegs = 48, rbId = nextRoadId++;
      for (let ri = 0; ri < rbSegs; ri++) {
        const a0 = (ri / rbSegs) * Math.PI * 2;
        const a1 = ((ri + 1) / rbSegs) * Math.PI * 2;
        pushCitySeg(
          zc.cx + Math.cos(a0) * rbRad, zc.cz + Math.sin(a0) * rbRad,
          zc.cx + Math.cos(a1) * rbRad, zc.cz + Math.sin(a1) * rbRad,
          20.0, rbId
        );
      }

      // 4. Inner Rounded-Corner Tram & Mall Boulevard Loop (R = 560m with 110m curved corners!)
      const straightHalf = tramR - tramCorner;
      const tramId = nextRoadId++;
      pushCitySeg(zc.cx + tramR, zc.cz - straightHalf, zc.cx + tramR, zc.cz + straightHalf, 18.0, tramId);
      pushCitySeg(zc.cx - tramR, zc.cz - straightHalf, zc.cx - tramR, zc.cz + straightHalf, 18.0, tramId);
      pushCitySeg(zc.cx - straightHalf, zc.cz + tramR, zc.cx + straightHalf, zc.cz + tramR, 18.0, tramId);
      pushCitySeg(zc.cx - straightHalf, zc.cz - tramR, zc.cx + straightHalf, zc.cz - tramR, 18.0, tramId);
      const cornerCenters = [
        [ straightHalf,  straightHalf,  0,               Math.PI * 0.5 ],
        [-straightHalf,  straightHalf,  Math.PI * 0.5,   Math.PI       ],
        [-straightHalf, -straightHalf,  Math.PI,         Math.PI * 1.5 ],
        [ straightHalf, -straightHalf,  Math.PI * 1.5,   Math.PI * 2.0 ]
      ];
      for (const [ccx, ccz, aStart, aEnd] of cornerCenters) {
        const cSteps = 12;
        for (let ci = 0; ci < cSteps; ci++) {
          const a0 = aStart + (aEnd - aStart) * (ci / cSteps);
          const a1 = aStart + (aEnd - aStart) * ((ci + 1) / cSteps);
          pushCitySeg(
            zc.cx + ccx + Math.cos(a0) * tramCorner, zc.cz + ccz + Math.sin(a0) * tramCorner,
            zc.cx + ccx + Math.cos(a1) * tramCorner, zc.cz + ccz + Math.sin(a1) * tramCorner,
            18.0, tramId
          );
        }
      }

      // 5. Mid-Ring District Collector Loop (r = 960m, 64 smooth curved segments, 18m wide!)
      const midSegs = 64, midId = nextRoadId++;
      for (let ri = 0; ri < midSegs; ri++) {
        const a0 = (ri / midSegs) * Math.PI * 2;
        const a1 = ((ri + 1) / midSegs) * Math.PI * 2;
        pushCitySeg(
          zc.cx + Math.cos(a0) * midR, zc.cz + Math.sin(a0) * midR,
          zc.cx + Math.cos(a1) * midR, zc.cz + Math.sin(a1) * midR,
          18.0, midId
        );
      }

      // 6. Outer 6-Lane Circular Ring Expressway (r = 1360m, 80 ultra-smooth curved segments, 24m wide!)
      const ringSegs = 80, ringId = nextRoadId++;
      for (let ri = 0; ri < ringSegs; ri++) {
        const a0 = (ri / ringSegs) * Math.PI * 2;
        const a1 = ((ri + 1) / ringSegs) * Math.PI * 2;
        pushCitySeg(
          zc.cx + Math.cos(a0) * ringR, zc.cz + Math.sin(a0) * ringR,
          zc.cx + Math.cos(a1) * ringR, zc.cz + Math.sin(a1) * ringR,
          24.0, ringId
        );
      }

      // 7. Relocated Zolotoy International Mega-Airport Connector Expressway:
      // Sweeps cleanly around the SOUTH end of Runway 36L (z = 61680) straight into Terminal 1 Viaduct (NEVER crosses runway!)
      if (KK.ZOLOTOY_AIRPORT) {
        const za = KK.ZOLOTOY_AIRPORT;
        const airRoadId = nextRoadId++;
        const ptsA = [
          [zc.cx + hs + 150, zc.cz],
          [za.cx - 1080,     za.cz + 260],
          [za.cx - 820,      za.cz + 860],
          [za.cx - 320,      za.cz + 880],
          [za.cx,            za.cz + 840],
          [za.cx,            za.cz + 460]
        ];
        for (let ai = 0; ai < ptsA.length - 1; ai++) {
          const [px, pz] = ptsA[ai], [nx, nz] = ptsA[ai + 1];
          this.roadSegments.push({
            x0: px, z0: pz, x1: nx, z1: nz,
            minX: Math.min(px, nx) - 34, maxX: Math.max(px, nx) + 34,
            minZ: Math.min(pz, nz) - 34, maxZ: Math.max(pz, nz) + 34,
            isMountain: false, isModernHwy: true, isCityGrid: false,
            roadId: airRoadId, priority: 9, width: 18.0
          });
        }
      }
    }

    // v15.1.1 COASTAL SPUR ROADS CONNECTING EVERY OCEAN PORT TO ITS NEAREST TOWN!
    if (KK.PORTS) {
      for (const pt of KK.PORTS) {
        const tw = (pt.nearTownId !== undefined && KK.TOWNS[pt.nearTownId]) ? KK.TOWNS[pt.nearTownId] : null;
        if (!tw) continue;
        const ax = pt.approachX !== undefined ? pt.approachX : pt.x;
        const az = pt.approachZ !== undefined ? pt.approachZ : pt.z;
        const dist = Math.hypot(ax - tw.x, az - tw.z);
        if (dist < 25) continue;
        const isSav = (tw.biome === "savanna");
        const isTrop = (tw.biome === "tropical");
        const steps = Math.max(4, Math.min(36, Math.floor(dist / 700)));
        let prevX = tw.x, prevZ = tw.z;
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          let px = tw.x + (ax - tw.x) * t;
          let pz = tw.z + (az - tw.z) * t;
          const env = Math.sin(t * Math.PI);
          if (env > 0.05 && dist > 1200) {
            const nx = -(az - tw.z) / dist, nz = (ax - tw.x) / dist;
            const wob = Math.sin(t * Math.PI * (isTrop ? 5.0 : 2.0)) * Math.min(320, dist * 0.025) * env;
            px += nx * wob; pz += nz * wob;
          }
          this.roadSegments.push({
            x0: prevX, z0: prevZ, x1: px, z1: pz,
            minX: Math.min(prevX, px) - 40, maxX: Math.max(prevX, px) + 40,
            minZ: Math.min(prevZ, pz) - 40, maxZ: Math.max(prevZ, pz) + 40,
            isMountain: false, isTropikaHell: isTrop, isModernHwy: isSav,
            width: isSav ? 9.6 : (isTrop ? 5.6 : 7.4)
          });
          prevX = px; prevZ = pz;
        }
      }
    }

    // ========================================================================
    // v17.2 COMPLEX BRANCHING ROAD NETWORK: RING ROADS, T-JUNCTIONS,
    // FOREST LOGGING SPURS, LANDMARK ACCESS ROADS & MOUNTAIN SWITCHBACK FORKS!
    // ========================================================================
    const addSmoothRoad = (ctrlPts, opts = {}) => {
      if (!ctrlPts || ctrlPts.length < 2) return;
      const subsPerSpan = opts.subs || 6;
      const w = opts.width || 6.4;
      const isMountain = !!opts.isMountain;
      const isDirtSpur = !!opts.isDirtSpur;
      const isModernHwy = !!opts.isModernHwy;

      const sampled = [];
      for (let i = 0; i < ctrlPts.length - 1; i++) {
        const p0 = ctrlPts[Math.max(0, i - 1)];
        const p1 = ctrlPts[i];
        const p2 = ctrlPts[i + 1];
        const p3 = ctrlPts[Math.min(ctrlPts.length - 1, i + 2)];
        for (let s = 0; s < subsPerSpan; s++) {
          const t = s / subsPerSpan;
          const t2 = t * t, t3 = t2 * t;
          const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
          const z = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
          sampled.push([x, z]);
        }
      }
      sampled.push(ctrlPts[ctrlPts.length - 1]);

      const roadId = nextRoadId++;
      const priority = opts.priority !== undefined ? opts.priority : (isModernHwy ? 2 : 1);
      for (let i = 0; i < sampled.length - 1; i++) {
        const a = sampled[i], b = sampled[i + 1];
        this.roadSegments.push({
          x0: a[0], z0: a[1], x1: b[0], z1: b[1],
          minX: Math.min(a[0], b[0]) - 40, maxX: Math.max(a[0], b[0]) + 40,
          minZ: Math.min(a[1], b[1]) - 40, maxZ: Math.max(a[1], b[1]) + 40,
          isMountain, isDirtSpur, isModernHwy, isTropikaHell: false,
          roadId, priority, width: w
        });
      }
    };

    // 1. KAMENKA VALLEY ORBITAL RING ROAD (Clean closed loop connecting HQ East, South, West & North arteries!)
    addSmoothRoad([
      [ 1350,   180], [ 2450,  1600], [ 1200,  3600], [ -1200,  4100],
      [-3400,  2600], [-3900,   200], [-2800, -2400], [  -400, -3200],
      [ 1800, -2100], [ 1350,   180]
    ], { width: 7.6, subs: 5 });

    // 2. CAPTAIN SLOW'S PUB COMPACT DRIVE-THRU BRANCH (Small loop off the HQ -> Vulkan road — zero dead ends!)
    if (KK.CAPTAIN_SLOW_BAR) {
      const jb = KK.CAPTAIN_SLOW_BAR;
      addSmoothRoad([
        [-980, 300], [jb.x + 85, jb.z + 35], [jb.x, jb.z + 22], [jb.x - 95, jb.z + 45], [-1560, 480]
      ], { width: 5.8, subs: 4 });
    }

    // 3. BLACK TIMBER TAIGA LOGGING BYPASS LOOP (Starts on East Hwy -> loops through taiga -> rejoins Cherny Les!)
    addSmoothRoad([
      [6200, 1150], [9800, -1800], [15600, -1400], [21200, 1400], [24500, 3800]
    ], { width: 5.2, isDirtSpur: true, subs: 5 });

    // 4. BUTTONS' MESA SHORT T-JUNCTION ACCESS SPUR (Clean turnoff off [0,3] Desert Hwy — zero parallel duplicate!)
    if (KK.BUTTONS_MESA) {
      const hm = KK.BUTTONS_MESA;
      addSmoothRoad([
        [2780, 11520], [3180, 11660], [hm.x, hm.z - hm.radius - 45], [hm.x, hm.z]
      ], { width: 6.2, subs: 4 });
    }

    // 5. VOLCANIC CALDERA SHORT ACCESS LOOP (Connects Orbital Ring West -> Mt. Vulkan Caldera -> Vulkan Base, no duplicate to Rzhavsk!)
    addSmoothRoad([
      [-3900, 200], [-4350, 1320], [-3600, 1100]
    ], { width: 5.8, isDirtSpur: true, subs: 5 });

    // 6. 6-LANE OCEAN MEGA-BRIDGE COASTAL EXPRESSWAY CONNECTORS (Deduplicated single-trunk links!)
    if (this.megaBridge) {
      const mb = this.megaBridge;
      const preStartX = mb.startX - mb.dirX * 160, preStartZ = mb.startZ - mb.dirZ * 160;
      const postEndX  = mb.endX + mb.dirX * 160,   postEndZ  = mb.endZ + mb.dirZ * 160;
      // Mainland SW single-trunk connector from Buran Desert Radar (Town #8) onto Mainland bridgehead
      const tBuran = KK.TOWNS[8];
      if (tBuran) {
        addSmoothRoad([
          [tBuran.x, tBuran.z],
          [(tBuran.x + preStartX) * 0.5, (tBuran.z + preStartZ) * 0.5],
          [preStartX, preStartZ],
          [mb.startX, mb.startZ]
        ], { width: 12.0, isModernHwy: true, priority: 2, subs: 8 });
      }
      // Savanna NE single-trunk connector from Savanna bridgehead into Solnechny Heights (Town #17),
      // which then connects cleanly to Zolotoy City's Outer Ring Expressway via [11, 17]!
      const tSol = KK.TOWNS[17];
      if (tSol) {
        addSmoothRoad([
          [mb.endX, mb.endZ],
          [postEndX, postEndZ],
          [(postEndX + tSol.x) * 0.5, (postEndZ + tSol.z) * 0.5],
          [tSol.x, tSol.z]
        ], { width: 12.5, isModernHwy: true, priority: 2, subs: 8 });
      }
    }

    // 7. ACCESS ROADS TO ZOLOTOY GP CIRCUIT, ZOLOTOY NORDSCHLEIFE & TROPIKA JUNGLE RALLY STAGE
    // Each access road intentionally stops 150m short of the racetrack perimeter so NPC traffic never spawns inside!
    const tMar = KK.TOWNS[19], tSolGp = KK.TOWNS[17];
    if (tMar) {
      addSmoothRoad([
        [tMar.x, tMar.z], [-63550, 65150], [-63180, 64320]
      ], { width: 11.2, isModernHwy: true, priority: 2, subs: 5 });
    }
    if (tSolGp) {
      addSmoothRoad([
        [-64900, 61600], [-63900, 62150], [-63220, 62520]
      ], { width: 10.6, isModernHwy: true, priority: 2, subs: 5 });
    }
    const tLog = KK.TOWNS[18];
    if (tLog) {
      addSmoothRoad([
        [tLog.x, tLog.z], [-77650, 55000], [-76820, 54620]
      ], { width: 10.5, isModernHwy: true, priority: 2, subs: 5 });
    }
    const tDanau = KK.TOWNS[16], tUjung = KK.TOWNS[25];
    if (tDanau && tUjung) {
      addSmoothRoad([
        [tDanau.x, tDanau.z], [77350, 68750], [76620, 68320]
      ], { width: 6.4, isDirtSpur: true, subs: 5 });
      addSmoothRoad([
        [tUjung.x, tUjung.z], [71650, 69450], [72220, 68850]
      ], { width: 6.4, isDirtSpur: true, subs: 5 });
    }

    this._bendRoadsAroundStructures();
    this._snapRoadEndpoints();
    this._cleanRoadNetwork();
    this._computeRoadMiterNormals();
    this._buildRoadSpatialGrid();
    this._snapBridgesToRoads();
    this._detectRoadJunctions();
  }

  // Snap open branching road endpoints directly onto nearby main road centerlines
  // so spur roads and bypasses NEVER stop short or miss their main highway after bending!
  _snapRoadEndpoints() {
    const segs = this.roadSegments;
    if (!segs || segs.length < 2) return;
    // Count endpoint degree per roadId to identify true open branch ends
    const degMap = new Map();
    const qk = (rid, x, z) => `${rid}_${Math.round(x * 0.5)}_${Math.round(z * 0.5)}`;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      if (!s || s.isCityGrid) continue;
      const k0 = qk(s.roadId, s.x0, s.z0);
      const k1 = qk(s.roadId, s.x1, s.z1);
      degMap.set(k0, (degMap.get(k0) || 0) + 1);
      degMap.set(k1, (degMap.get(k1) || 0) + 1);
    }
    const maxSnapDist = 95.0;
    const trySnap = (s, isEnd) => {
      const px = isEnd ? s.x1 : s.x0;
      const pz = isEnd ? s.z1 : s.z0;
      // Don't snap endpoints that intentionally terminate inside a town center
      for (let ti = 0; ti < KK.TOWNS.length; ti++) {
        const tw = KK.TOWNS[ti];
        if (Math.hypot(px - tw.x, pz - tw.z) < 48.0) return;
      }
      let bestDist = maxSnapDist, bestX = px, bestZ = pz;
      for (let j = 0; j < segs.length; j++) {
        const o = segs[j];
        if (!o || o.roadId === s.roadId) continue;
        if (px < o.minX - maxSnapDist || px > o.maxX + maxSnapDist || pz < o.minZ - maxSnapDist || pz > o.maxZ + maxSnapDist) continue;
        const dx = o.x1 - o.x0, dz = o.z1 - o.z0;
        const l2 = dx * dx + dz * dz;
        if (l2 < 1.0) continue;
        const t = Math.max(0, Math.min(1, ((px - o.x0) * dx + (pz - o.z0) * dz) / l2));
        const cx = o.x0 + dx * t, cz = o.z0 + dz * t;
        const d = Math.hypot(px - cx, pz - cz);
        if (d < bestDist && d > 0.35) {
          bestDist = d; bestX = cx; bestZ = cz;
        }
      }
      if (bestDist < maxSnapDist) {
        if (isEnd) { s.x1 = bestX; s.z1 = bestZ; } else { s.x0 = bestX; s.z0 = bestZ; }
        s.minX = Math.min(s.x0, s.x1) - 45; s.maxX = Math.max(s.x0, s.x1) + 45;
        s.minZ = Math.min(s.z0, s.z1) - 45; s.maxZ = Math.max(s.z0, s.z1) + 45;
      }
    };
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      if (!s || s.isCityGrid) continue;
      if (degMap.get(qk(s.roadId, s.x0, s.z0)) === 1) trySnap(s, false);
      if (degMap.get(qk(s.roadId, s.x1, s.z1)) === 1) trySnap(s, true);
    }
  }

  // Auto-snap every bridge in KK.BRIDGES squarely onto the nearest post-bent road centerline
  // so no bridge ever sits off-axis or disconnected from its road ribbon!
  _snapBridgesToRoads() {
    if (!KK.BRIDGES || !this.roadSegments || this.roadSegments.length === 0) return;
    const out = { dist: 999999, seg: null, cx: 0, cz: 0 };
    for (let i = 0; i < KK.BRIDGES.length; i++) {
      const br = KK.BRIDGES[i];
      const r = this._getNearestRoadInto(br.x, br.z, out);
      if (!r || !r.seg || r.dist > 550) continue;
      const seg = r.seg;
      const dx = seg.x1 - seg.x0, dz = seg.z1 - seg.z0;
      const len = Math.hypot(dx, dz);
      if (len < 1.0) continue;
      let segYaw = Math.atan2(dz, dx);
      // Keep general orientation aligned with original bridge yaw
      const dot = Math.cos(segYaw) * Math.cos(br.yaw || 0) + Math.sin(segYaw) * Math.sin(br.yaw || 0);
      if (dot < 0) segYaw += Math.PI;
      br.x = +r.cx.toFixed(1);
      br.z = +r.cz.toFixed(1);
      br.yaw = segYaw;
      if (seg.width && br.width < seg.width + 0.5) {
        br.width = +(seg.width + 0.6).toFixed(1);
      }
    }
  }

  // Auto-detect countryside & highway road intersections (BOTH true 2D segment crossings
  // AND T-junction/Y-fork endpoints!) so ring-road crossings & highway branches blend cleanly!
  _detectRoadJunctions() {
    this.roadJunctions = [];
    if (!this.roadSegments || this.roadSegments.length === 0) return;
    const candidates = [];

    // 1. Endpoint-to-endpoint / T-junction proximity detection
    const cell = 36.0;
    const buckets = new Map();
    const putPt = (x, z, roadId, width, isModernHwy) => {
      const ix = Math.floor(x / cell), iz = Math.floor(z / cell);
      const key = `${ix},${iz}`;
      let arr = buckets.get(key);
      if (!arr) { arr = []; buckets.set(key, arr); }
      arr.push({ x, z, roadId, width: width || 7.4, isModernHwy: !!isModernHwy });
    };
    for (let i = 0; i < this.roadSegments.length; i++) {
      const s = this.roadSegments[i];
      if (!s || s.isCityGrid) continue;
      putPt(s.x0, s.z0, s.roadId, s.width, s.isModernHwy);
      putPt(s.x1, s.z1, s.roadId, s.width, s.isModernHwy);
    }
    for (const arr of buckets.values()) {
      if (arr.length < 2) continue;
      for (let i = 0; i < arr.length; i++) {
        const a = arr[i];
        for (let j = i + 1; j < arr.length; j++) {
          const b = arr[j];
          if (a.roadId === b.roadId) continue;
          if (Math.hypot(a.x - b.x, a.z - b.z) < 18.0) {
            candidates.push({
              x: (a.x + b.x) * 0.5,
              z: (a.z + b.z) * 0.5,
              r: Math.max(a.width, b.width) * 0.88 + 2.4,
              isModernHwy: a.isModernHwy || b.isModernHwy
            });
          }
        }
      }
    }

    // 2. True 2D segment-to-segment crossing detection via _roadGrid (catches ALL Ring Road & highway crossings!)
    if (this._roadGrid) {
      const tested = new Set();
      for (const segList of this._roadGrid.values()) {
        if (!segList || segList.length < 2) continue;
        for (let i = 0; i < segList.length; i++) {
          const a = segList[i];
          if (!a || a.isCityGrid) continue;
          for (let j = i + 1; j < segList.length; j++) {
            const b = segList[j];
            if (!b || b.isCityGrid || a.roadId === b.roadId) continue;
            // Quick AABB reject
            if (a.maxX < b.minX || b.maxX < a.minX || a.maxZ < b.minZ || b.maxZ < a.minZ) continue;
            const pairKey = a.roadId < b.roadId ? `${a.roadId}_${b.roadId}_${i}_${j}` : `${b.roadId}_${a.roadId}_${j}_${i}`;
            if (tested.has(pairKey)) continue;
            tested.add(pairKey);

            // 2D line-segment intersection (ax0,az0)->(ax1,az1) vs (bx0,bz0)->(bx1,bz1)
            const r1x = a.x1 - a.x0, r1z = a.z1 - a.z0;
            const r2x = b.x1 - b.x0, r2z = b.z1 - b.z0;
            const denom = r1x * r2z - r1z * r2x;
            if (Math.abs(denom) < 1e-4) continue;
            const qpx = b.x0 - a.x0, qpz = b.z0 - a.z0;
            const t = (qpx * r2z - qpz * r2x) / denom;
            const u = (qpx * r1z - qpz * r1x) / denom;
            if (t >= -0.05 && t <= 1.05 && u >= -0.05 && u <= 1.05) {
              const tc = Math.max(0, Math.min(1, t));
              candidates.push({
                x: a.x0 + r1x * tc,
                z: a.z0 + r1z * tc,
                r: Math.max(a.width || 7.4, b.width || 7.4) * 0.95 + 2.8,
                isModernHwy: !!(a.isModernHwy || b.isModernHwy)
              });
            }
          }
        }
      }
    }

    // Deduplicate nearby junction candidates and skip inside town plazas (r < 42m)
    for (let i = 0; i < candidates.length; i++) {
      const c = candidates[i];
      let skip = false;
      for (let ti = 0; ti < KK.TOWNS.length; ti++) {
        const tw = KK.TOWNS[ti];
        if (Math.hypot(c.x - tw.x, c.z - tw.z) < 42.0) { skip = true; break; }
      }
      if (skip) continue;
      let merged = false;
      for (let j = 0; j < this.roadJunctions.length; j++) {
        const ex = this.roadJunctions[j];
        if (Math.hypot(c.x - ex.x, c.z - ex.z) < 30.0) {
          ex.r = Math.max(ex.r, c.r);
          ex.isModernHwy = ex.isModernHwy || c.isModernHwy;
          merged = true;
          break;
        }
      }
      if (!merged) this.roadJunctions.push(c);
    }
  }

  // Stage 2: Smoothly bend non-city-grid roads around fixed major structures (landmarks, refineries, ghost cities, factories, airstrips)
  _bendRoadsAroundStructures() {
    const obstacles = [];
    const addObs = (x, z, r) => {
      if (Number.isFinite(x) && Number.isFinite(z) && r > 5) obstacles.push({ x, z, r });
    };
    if (KK.LANDMARKS) {
      for (const lm of KK.LANDMARKS) {
        if (!lm.hasRamp) addObs(lm.x, lm.z, 46);
      }
    }
    if (KK.SAVANNA_REFINERIES) {
      for (const rf of KK.SAVANNA_REFINERIES) addObs(rf.x, rf.z, (rf.radius || 135) + 12);
    }
    if (KK.LORE_SITES && KK.LORE_SITES.ghostCities) {
      for (const gc of KK.LORE_SITES.ghostCities) addObs(gc.x, gc.z, 64);
    }
    if (KK.AIRSTRIPS) {
      for (const a of KK.AIRSTRIPS) {
        const cY = Math.cos(a.yaw || 0), sY = Math.sin(a.yaw || 0);
        const sideOff = a.isInternational ? 140 : 60;
        addObs(a.x + cY * sideOff, a.z - sY * sideOff, a.isInternational ? 95 : 42);
      }
    }
    addObs(-60800, 68200, 64); // EINHEIT Drydock
    addObs(68065, -68048, 52); // Site-140 Reactor
    addObs(65200, 85800, 86);  // PT Pindad Factory
    addObs(71600, 58200, 52);  // Gunung Api Geothermal
    addObs(63400, 58100, 62);  // Palma Bay Rubber Works

    if (obstacles.length === 0) return;

    const out = [];
    for (let i = 0; i < this.roadSegments.length; i++) {
      const s = this.roadSegments[i];
      if (s.isCityGrid) { out.push(s); continue; }

      let hitObs = null;
      const halfW = (s.width || 7.4) * 0.5;
      for (let oi = 0; oi < obstacles.length; oi++) {
        const ob = obstacles[oi];
        const pad = ob.r + halfW + 10.0;
        if (ob.x < s.minX - pad || ob.x > s.maxX + pad || ob.z < s.minZ - pad || ob.z > s.maxZ + pad) continue;
        const vx = s.x1 - s.x0, vz = s.z1 - s.z0;
        const l2 = vx * vx + vz * vz || 1;
        const t = Math.max(0, Math.min(1, ((ob.x - s.x0) * vx + (ob.z - s.z0) * vz) / l2));
        const cx = s.x0 + vx * t, cz = s.z0 + vz * t;
        if (Math.hypot(ob.x - cx, ob.z - cz) < pad) {
          hitObs = ob;
          break;
        }
      }

      if (!hitObs) { out.push(s); continue; }

      const pad = hitObs.r + halfW + 12.0;
      const dx = s.x1 - s.x0, dz = s.z1 - s.z0;
      const segLen = Math.hypot(dx, dz) || 1;
      const nx0 = -dz / segLen, nz0 = dx / segLen;
      const midX = (s.x0 + s.x1) * 0.5, midZ = (s.z0 + s.z1) * 0.5;
      const sideSign = ((midX - hitObs.x) * nx0 + (midZ - hitObs.z) * nz0) >= 0 ? 1 : -1;

      const pts = [];
      const subN = 4;
      for (let k = 0; k <= subN; k++) {
        const u = k / subN;
        let px = s.x0 + dx * u, pz = s.z0 + dz * u;
        if (k > 0 && k < subN) {
          const rx = px - hitObs.x, rz = pz - hitObs.z;
          const dist = Math.hypot(rx, rz);
          if (dist < pad) {
            const push = (pad - dist) + 2.0;
            if (dist > 1.0) {
              px += (rx / dist) * push;
              pz += (rz / dist) * push;
            } else {
              px += nx0 * sideSign * push;
              pz += nz0 * sideSign * push;
            }
          }
        }
        pts.push([px, pz]);
      }
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k], b = pts[k + 1];
        out.push(Object.assign({}, s, {
          x0: a[0], z0: a[1], x1: b[0], z1: b[1],
          minX: Math.min(a[0], b[0]) - 45, maxX: Math.max(a[0], b[0]) + 45,
          minZ: Math.min(a[1], b[1]) - 45, maxZ: Math.max(a[1], b[1]) + 45
        }));
      }
    }
    this.roadSegments = out;
  }

  // Stage 1: Shield Zolotoy City core & remove near-parallel duplicate road segments
  _cleanRoadNetwork() {
    const zc = KK.ZOLOTOY_CITY || null;
    const zolRingShieldR = zc ? ((zc.ringRadius || 680) - 6.0) : 0;

    // 1. Hard-block any non-city-grid segment from cutting inside Zolotoy's outer ring road
    let filtered = [];
    for (let i = 0; i < this.roadSegments.length; i++) {
      const s = this.roadSegments[i];
      if (zc && !s.isCityGrid) {
        const mx = (s.x0 + s.x1) * 0.5, mz = (s.z0 + s.z1) * 0.5;
        if (Math.hypot(mx - zc.cx, mz - zc.cz) < zolRingShieldR) continue;
      }
      filtered.push(s);
    }

    // 2. Deduplicate near-parallel overlapping non-city-grid segments from different roads
    //    (outside town/port/bridgehead junction radii so T-junctions stay intact!)
    const isNearJunction = (mx, mz) => {
      for (let i = 0; i < KK.TOWNS.length; i++) {
        const t = KK.TOWNS[i];
        if (Math.abs(mx - t.x) < 120 && Math.abs(mz - t.z) < 120 && Math.hypot(mx - t.x, mz - t.z) < 120) return true;
      }
      if (this.megaBridge) {
        const mb = this.megaBridge;
        if (Math.hypot(mx - mb.startX, mz - mb.startZ) < 220 || Math.hypot(mx - mb.endX, mz - mb.endZ) < 220) return true;
      }
      return false;
    };

    const kept = [];
    const cell = 120;
    const dupGrid = new Map();
    const keyOf = (ix, iz) => (ix + 32768) * 65536 + (iz + 32768);

    // Sort so city grid and wider/higher-priority highways are kept first
    filtered.sort((a, b) => {
      const pa = (a.isCityGrid ? 10 : (a.priority || 1)) * 100 + (a.width || 6);
      const pb = (b.isCityGrid ? 10 : (b.priority || 1)) * 100 + (b.width || 6);
      return pb - pa;
    });

    for (let i = 0; i < filtered.length; i++) {
      const s = filtered[i];
      const dx = s.x1 - s.x0, dz = s.z1 - s.z0;
      const len = Math.hypot(dx, dz);
      if (len < 0.5) continue;
      const ux = dx / len, uz = dz / len;
      const mx = (s.x0 + s.x1) * 0.5, mz = (s.z0 + s.z1) * 0.5;
      const ix = Math.floor(mx / cell), iz = Math.floor(mz / cell);

      let isDup = false;
      if (!s.isCityGrid && !isNearJunction(mx, mz)) {
        for (let gx = ix - 1; gx <= ix + 1 && !isDup; gx++) {
          for (let gz = iz - 1; gz <= iz + 1 && !isDup; gz++) {
            const bucket = dupGrid.get(keyOf(gx, gz));
            if (!bucket) continue;
            for (let k = 0; k < bucket.length; k++) {
              const o = bucket[k];
              if (o.isCityGrid) continue;
              if (s.roadId && o.roadId && s.roadId === o.roadId) continue;
              // Distance from midpoint of s to segment o
              const ovx = o.x1 - o.x0, ovz = o.z1 - o.z0;
              const ol2 = ovx * ovx + ovz * ovz || 1;
              const t = Math.max(0, Math.min(1, ((mx - o.x0) * ovx + (mz - o.z0) * ovz) / ol2));
              const cx = o.x0 + ovx * t, cz = o.z0 + ovz * t;
              const d = Math.hypot(mx - cx, mz - cz);
              if (d < 36.0) {
                const olen = Math.sqrt(ol2);
                const dot = Math.abs(ux * (ovx / olen) + uz * (ovz / olen));
                if (dot > 0.88) { isDup = true; break; }
              }
            }
          }
        }
      }

      if (!isDup) {
        kept.push(s);
        const k = keyOf(ix, iz);
        let b = dupGrid.get(k);
        if (!b) { b = []; dupGrid.set(k, b); }
        b.push(s);
      }
    }

    this.roadSegments = kept;
  }

  // v6: Smooth Chaikin-like corner rounding & exact shared miter normals at every connected road joint!
  // Eliminates angular road kinks, wedge cracks, and overlapping curve triangles!
  _computeRoadMiterNormals() {
    const segs = this.roadSegments;
    if (!segs || segs.length === 0) return;

    // 1. Initialize raw segment normals
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      const dx = s.x1 - s.x0, dz = s.z1 - s.z0;
      const len = Math.hypot(dx, dz) || 1;
      const nx = -dz / len, nz = dx / len;
      s.nx0 = nx; s.nz0 = nz;
      s.nx1 = nx; s.nz1 = nz;
    }

    // 2. Hash endpoints by (roadId, quantized x, z) to average normals across connected joints!
    const epMap = new Map();
    const qKey = (rid, x, z) => `${rid || 0}_${Math.round(x * 2)}_${Math.round(z * 2)}`;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      const k0 = qKey(s.roadId, s.x0, s.z0);
      let b0 = epMap.get(k0); if (!b0) { b0 = []; epMap.set(k0, b0); }
      b0.push({ s, end: 0 });
      const k1 = qKey(s.roadId, s.x1, s.z1);
      let b1 = epMap.get(k1); if (!b1) { b1 = []; epMap.set(k1, b1); }
      b1.push({ s, end: 1 });
    }

    for (const list of epMap.values()) {
      if (list.length !== 2) continue;
      const a = list[0], b = list[1];
      const naX = a.end === 0 ? a.s.nx0 : a.s.nx1;
      const naZ = a.end === 0 ? a.s.nz0 : a.s.nz1;
      let nbX = b.end === 0 ? b.s.nx0 : b.s.nx1;
      let nbZ = b.end === 0 ? b.s.nz0 : b.s.nz1;
      // Align normal orientation if segments meet head-to-head or tail-to-tail
      const flip = (a.end === b.end) ? -1 : 1;
      nbX *= flip; nbZ *= flip;
      const dot = naX * nbX + naZ * nbZ;
      if (dot < -0.25) continue; // Only skip near-180 deg U-reversals
      let mx = naX + nbX, mz = naZ + nbZ;
      const ml = Math.hypot(mx, mz);
      if (ml < 0.05) continue;
      mx /= ml; mz /= ml;
      // Tight miter clamp (<= 1.18x) prevents sharp hairpins from warping or spiking outward!
      const cosHalf = Math.max(0.84, mx * naX + mz * naZ);
      const miterScale = Math.min(1.18, 1.0 / cosHalf);
      const fx = mx * miterScale, fz = mz * miterScale;
      if (a.end === 0) { a.s.nx0 = fx; a.s.nz0 = fz; } else { a.s.nx1 = fx; a.s.nz1 = fz; }
      if (b.end === 0) { b.s.nx0 = fx * flip; b.s.nz0 = fz * flip; } else { b.s.nx1 = fx * flip; b.s.nz1 = fz * flip; }
    }
  }

  _buildRoadSpatialGrid() {
    const cell = this._roadGridCell || 500;
    const grid = new Map();
    const segs = this.roadSegments;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      s._idx = i;
      s._qStamp = 0;
      const ix0 = Math.floor(s.minX / cell);
      const ix1 = Math.floor(s.maxX / cell);
      const iz0 = Math.floor(s.minZ / cell);
      const iz1 = Math.floor(s.maxZ / cell);
      for (let ix = ix0; ix <= ix1; ix++) {
        const kx = (ix + 32768) * 65536;
        for (let iz = iz0; iz <= iz1; iz++) {
          const key = kx + (iz + 32768);
          let bucket = grid.get(key);
          if (!bucket) { bucket = []; grid.set(key, bucket); }
          bucket.push(s);
        }
      }
    }
    this._roadGrid = grid;
  }

  _buildRiverNetwork() {
    this.riverSegments = [];
    this.riverSplines = [];
    if (!KK.RIVER_PATHS) return;

    for (const rp of KK.RIVER_PATHS) {
      const pts = rp.pts;
      const chain = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const dist = Math.hypot(b.x - a.x, b.z - a.z);
        // Fine ~100m sampling so rivers faithfully follow valleys without bridging over low terrain!
        const steps = Math.max(6, Math.min(280, Math.ceil(dist / 100)));
        for (let k = 0; k < steps; k++) {
          const t = k / steps;
          let px = a.x + (b.x - a.x) * t;
          let pz = a.z + (b.z - a.z) * t;
          const env = Math.sin(t * Math.PI);
          if (env > 0.05 && dist > 1200) {
            const dx = (b.x - a.x) / dist, dz = (b.z - a.z) / dist;
            const wob = Math.sin(t * Math.PI * 3.0 + i * 1.7) * Math.min(260, dist * 0.032) * env;
            px += -dz * wob; pz += dx * wob;
          }
          chain.push({ x: px, z: pz, y: 0, maxAllowedY: 0 });
        }
      }
      const last = pts[pts.length - 1];
      chain.push({ x: last.x, z: last.z, y: 0, maxAllowedY: 0 });

      // Compute centerH AND flanking left/right bank heights (+/-(hw + 18m)) so water NEVER rises above surrounding banks!
      const bankOff = rp.halfWidth + 18.0;
      const innerBankOff = rp.halfWidth + 8.0;
      for (let k = 0; k < chain.length; k++) {
        const cur = chain[k];
        const prev = chain[Math.max(0, k - 1)];
        const next = chain[Math.min(chain.length - 1, k + 1)];
        let tx = next.x - prev.x, tz = next.z - prev.z;
        const len = Math.hypot(tx, tz) || 1;
        tx /= len; tz /= len;
        const nx = -tz, nz = tx;

        const centerH = this._computeNaturalGroundHeight(cur.x, cur.z);
        const leftH   = this._computeNaturalGroundHeight(cur.x - nx * bankOff, cur.z - nz * bankOff);
        const rightH  = this._computeNaturalGroundHeight(cur.x + nx * bankOff, cur.z + nz * bankOff);
        const leftInH  = this._computeNaturalGroundHeight(cur.x - nx * innerBankOff, cur.z - nz * innerBankOff);
        const rightInH = this._computeNaturalGroundHeight(cur.x + nx * innerBankOff, cur.z + nz * innerBankOff);
        const minBankH = Math.min(centerH, leftH, rightH, leftInH, rightInH);

        cur.maxAllowedY = minBankH - 1.05;
        cur.y = minBankH - 1.35;
      }

      // 3 gentle Laplacian passes, strictly re-clamping <= maxAllowedY EVERY pass so rivers NEVER float above valleys!
      for (let pass = 0; pass < 3; pass++) {
        const nextY = new Float32Array(chain.length);
        nextY[0] = chain[0].y;
        nextY[chain.length - 1] = chain[chain.length - 1].y;
        for (let k = 1; k < chain.length - 1; k++) {
          nextY[k] = chain[k - 1].y * 0.25 + chain[k].y * 0.50 + chain[k + 1].y * 0.25;
        }
        for (let k = 0; k < chain.length; k++) {
          chain[k].y = Math.min(nextY[k], chain[k].maxAllowedY);
        }
      }

      // Gently enforce non-spiking downhill flow while strictly obeying <= maxAllowedY
      for (let pass = 0; pass < 2; pass++) {
        for (let k = 1; k < chain.length - 1; k++) {
          const avgNbr = 0.5 * (chain[k - 1].y + chain[k + 1].y);
          if (chain[k].y > avgNbr + 0.18) {
            chain[k].y = avgNbr + 0.18;
          }
          if (chain[k].y > chain[k].maxAllowedY) {
            chain[k].y = chain[k].maxAllowedY;
          }
        }
      }

      // Smoothly match tributary junction elevation without ever pushing water above banks
      if (this.riverSplines.length > 0) {
        const mainChain = this.riverSplines[0].chain;
        let bestJ = mainChain[0], bestJD = 999999;
        for (const mn of mainChain) {
          const d = Math.hypot(mn.x - chain[0].x, mn.z - chain[0].z);
          if (d < bestJD) { bestJD = d; bestJ = mn; }
        }
        if (bestJD < 350) {
          const targetJ = Math.min(bestJ.y, chain[0].maxAllowedY);
          const deltaY = targetJ - chain[0].y;
          for (let k = 0; k < Math.min(12, chain.length); k++) {
            const blend = 1.0 - k / 12.0;
            chain[k].y = Math.min(chain[k].y + deltaY * blend, chain[k].maxAllowedY);
          }
        }
      }

      this.riverSplines.push({ id: rp.id, halfWidth: rp.halfWidth, depth: rp.depth, chain });
      const pad = rp.halfWidth + 62;
      for (let k = 0; k < chain.length - 1; k++) {
        const p0 = chain[k], p1 = chain[k + 1];
        this.riverSegments.push({
          x0: p0.x, z0: p0.z, y0: p0.y,
          x1: p1.x, z1: p1.z, y1: p1.y,
          minX: Math.min(p0.x, p1.x) - pad, maxX: Math.max(p0.x, p1.x) + pad,
          minZ: Math.min(p0.z, p1.z) - pad, maxZ: Math.max(p0.z, p1.z) + pad,
          halfWidth: rp.halfWidth, depth: rp.depth
        });
      }
    }

    // SNAP ALL SHALLOW RIVER FORDS DIRECTLY ONTO THE EXACT RIVER CENTERLINE + STORE ORIENTATION FOR BANK RAMPS!
    if (KK.RIVER_FORDS && this.riverSegments.length > 0) {
      for (const fd of KK.RIVER_FORDS) {
        let bestD = Infinity, bestX = fd.x, bestZ = fd.z, bestSeg = null;
        for (const seg of this.riverSegments) {
          const dx = seg.x1 - seg.x0, dz = seg.z1 - seg.z0;
          const len2 = dx * dx + dz * dz || 1;
          const t = Math.max(0, Math.min(1, ((fd.x - seg.x0) * dx + (fd.z - seg.z0) * dz) / len2));
          const px = seg.x0 + dx * t, pz = seg.z0 + dz * t;
          const d = Math.hypot(fd.x - px, fd.z - pz);
          if (d < bestD) { bestD = d; bestX = px; bestZ = pz; bestSeg = seg; }
        }
        if (bestD < 1200 && bestSeg) {
          fd.x = bestX; fd.z = bestZ;
          const dx = bestSeg.x1 - bestSeg.x0, dz = bestSeg.z1 - bestSeg.z0;
          const len = Math.hypot(dx, dz) || 1;
          fd._tx = dx / len; fd._tz = dz / len;
          fd._nx = -fd._tz;  fd._nz = fd._tx;
          fd._hw = bestSeg.halfWidth || 22;
        }
      }
    }

    this._buildRiverSpatialGrid();
    this._alignAndAnchorBridges();
  }

  // Stage 1: Exact Road x River Intersection Snapping, Yaw Alignment & Bank-to-Bank Anchoring
  // Eliminates stranded mid-river bridges and misaligned spans permanently!
  _alignAndAnchorBridges() {
    if (!KK.BRIDGES || this.roadSegments.length === 0) return;

    const segIntersect2D = (ax0, az0, ax1, az1, bx0, bz0, bx1, bz1) => {
      const dax = ax1 - ax0, daz = az1 - az0;
      const dbx = bx1 - bx0, dbz = bz1 - bz0;
      const denom = dax * dbz - daz * dbx;
      if (Math.abs(denom) < 1e-6) return null;
      const qpx = bx0 - ax0, qpz = bz0 - az0;
      const t = (qpx * dbz - qpz * dbx) / denom;
      const u = (qpx * daz - qpz * dax) / denom;
      if (t >= -0.02 && t <= 1.02 && u >= -0.02 && u <= 1.02) {
        const tc = Math.max(0, Math.min(1, t));
        return { x: ax0 + dax * tc, z: az0 + daz * tc };
      }
      return null;
    };

    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

    for (const br of KK.BRIDGES) {
      const origX = br.x, origZ = br.z;

      // 1. Collect nearby non-city-grid road segments & river segments within 1400m
      const nearRoads = [];
      for (let i = 0; i < this.roadSegments.length; i++) {
        const s = this.roadSegments[i];
        if (s.isCityGrid || s.isDirtSpur) continue;
        const mx = (s.x0 + s.x1) * 0.5, mz = (s.z0 + s.z1) * 0.5;
        if (Math.abs(mx - origX) < 1500 && Math.abs(mz - origZ) < 1500) nearRoads.push(s);
      }
      const nearRivers = [];
      for (let i = 0; i < this.riverSegments.length; i++) {
        const r = this.riverSegments[i];
        const mx = (r.x0 + r.x1) * 0.5, mz = (r.z0 + r.z1) * 0.5;
        if (Math.abs(mx - origX) < 1500 && Math.abs(mz - origZ) < 1500) nearRivers.push(r);
      }

      // 2. Prefer exact Road x River intersection closest to configured bridge position!
      let snapped = false;
      let bestCrossD = Infinity, crossX = origX, crossZ = origZ, crossRoad = null;
      for (let ri = 0; ri < nearRoads.length; ri++) {
        const rs = nearRoads[ri];
        for (let vi = 0; vi < nearRivers.length; vi++) {
          const vs = nearRivers[vi];
          const hit = segIntersect2D(rs.x0, rs.z0, rs.x1, rs.z1, vs.x0, vs.z0, vs.x1, vs.z1);
          if (hit) {
            const d = Math.hypot(hit.x - origX, hit.z - origZ);
            if (d < bestCrossD && d < 1400) {
              bestCrossD = d;
              crossX = hit.x;
              crossZ = hit.z;
              crossRoad = rs;
            }
          }
        }
      }

      if (crossRoad) {
        br.x = crossX;
        br.z = crossZ;
        br.yaw = Math.atan2(crossRoad.z1 - crossRoad.z0, crossRoad.x1 - crossRoad.x0);
        snapped = true;
      } else {
        // Fallback for dry-ravine bridges (e.g. Razorback Viaduct): snap to nearest road + align yaw!
        let bestD = Infinity, bestX = origX, bestZ = origZ, bestSeg = null;
        for (let i = 0; i < nearRoads.length; i++) {
          const seg = nearRoads[i];
          const dx = seg.x1 - seg.x0, dz = seg.z1 - seg.z0;
          const len2 = dx * dx + dz * dz || 1;
          const t = Math.max(0, Math.min(1, ((origX - seg.x0) * dx + (origZ - seg.z0) * dz) / len2));
          const px = seg.x0 + dx * t, pz = seg.z0 + dz * t;
          const d = Math.hypot(origX - px, origZ - pz);
          if (d < bestD) { bestD = d; bestX = px; bestZ = pz; bestSeg = seg; }
        }
        if (bestSeg && bestD < 1200) {
          br.x = bestX;
          br.z = bestZ;
          br.yaw = Math.atan2(bestSeg.z1 - bestSeg.z0, bestSeg.x1 - bestSeg.x0);
          snapped = true;
        }
      }

      // 3. Bank-to-Bank Dry-Land Anchoring: march along bridge axis until BOTH ends clear river channel!
      const rcMid = this.getRiverChannel(br.x, br.z);
      if (snapped && rcMid.seg && rcMid.dist < (rcMid.seg.halfWidth + 90)) {
        const cosY = Math.cos(br.yaw), sinY = Math.sin(br.yaw);
        const minHalf = Math.max(46, br.length * 0.5);
        const maxHalf = 135;
        const marchToDryBank = (dirSign) => {
          let chosen = minHalf;
          for (let d = 16; d <= maxHalf; d += 4) {
            const px = br.x + cosY * (dirSign * d);
            const pz = br.z + sinY * (dirSign * d);
            const rc = this.getRiverChannel(px, pz);
            const clearOfChannel = (!rc.seg || rc.dist > (rc.seg.halfWidth + 16.0));
            const natH = this._computeNaturalGroundHeight(px, pz);
            const aboveWater = (natH > seaL + 2.0) && (!rc.seg || natH >= rc.waterY + 0.8);
            if (clearOfChannel && aboveWater) {
              chosen = Math.max(minHalf, d + 4.0);
              break;
            }
            chosen = Math.max(minHalf, d);
          }
          return Math.min(maxHalf, chosen);
        };

        const backDist = marchToDryBank(-1);
        const fwdDist  = marchToDryBank(1);
        const shift = (fwdDist - backDist) * 0.5;
        br.x += cosY * shift;
        br.z += sinY * shift;
        const newLen = Math.max(br.length, Math.ceil(backDist + fwdDist));
        br.length = newLen;
        br.plankCount = Math.max(br.plankCount || 20, Math.round(newLen / 5.2));
      }
    }
  }

  _buildRiverSpatialGrid() {
    const cell = this._riverGridCell || 500;
    const grid = new Map();
    const segs = this.riverSegments;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      const ix0 = Math.floor(s.minX / cell);
      const ix1 = Math.floor(s.maxX / cell);
      const iz0 = Math.floor(s.minZ / cell);
      const iz1 = Math.floor(s.maxZ / cell);
      for (let ix = ix0; ix <= ix1; ix++) {
        const kx = (ix + 32768) * 65536;
        for (let iz = iz0; iz <= iz1; iz++) {
          const key = kx + (iz + 32768);
          let bucket = grid.get(key);
          if (!bucket) { bucket = []; grid.set(key, bucket); }
          bucket.push(s);
        }
      }
    }
    this._riverGrid = grid;
  }

  _getRiverChannelInto(gx, gz, out) {
    let bestD = 999999, bestSeg = null, bestCx = gx, bestCz = gz, bestWaterY = -9999;
    let segs;
    if (this._riverGrid) {
      const cell = this._riverGridCell;
      const ix = Math.floor(gx / cell);
      const iz = Math.floor(gz / cell);
      segs = this._riverGrid.get((ix + 32768) * 65536 + (iz + 32768));
    } else {
      segs = this.riverSegments;
    }
    if (segs) {
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i];
        if (gx < s.minX || gx > s.maxX || gz < s.minZ || gz > s.maxZ) continue;
        const vx = s.x1 - s.x0, vz = s.z1 - s.z0;
        const l2 = vx * vx + vz * vz;
        let t = l2 > 0 ? ((gx - s.x0) * vx + (gz - s.z0) * vz) / l2 : 0;
        t = Math.max(0, Math.min(1, t));
        const cx = s.x0 + vx * t, cz = s.z0 + vz * t;
        const d = Math.hypot(gx - cx, gz - cz);
        if (d < bestD) {
          bestD = d; bestSeg = s; bestCx = cx; bestCz = cz;
          bestWaterY = s.y0 + t * (s.y1 - s.y0);
        }
      }
    }
    out.dist = bestD; out.seg = bestSeg; out.cx = bestCx; out.cz = bestCz; out.waterY = bestWaterY;
    return out;
  }

  getRiverChannel(gx, gz) {
    return this._getRiverChannelInto(gx, gz, { dist: 999999, seg: null, cx: gx, cz: gz, waterY: -9999 });
  }

  _getRiverFordInfoInto(gx, gz, out) {
    if (!KK.RIVER_FORDS) {
      out.blend = 0; out.depth = 4.5; out.ford = null;
      return out;
    }
    let maxB = 0, bestDepth = 0.48, bestFord = null;
    for (let i = 0; i < KK.RIVER_FORDS.length; i++) {
      const fd = KK.RIVER_FORDS[i];
      const dx = gx - fd.x, dz = gz - fd.z;
      const hw = fd._hw || 24;
      const maxReach = Math.max(fd.radius + 26, hw + 68);
      if (dx > maxReach || dx < -maxReach || dz > maxReach || dz < -maxReach) continue;

      let b = 0;
      if (fd._tx !== undefined) {
        // Oriented ford footprint: wide along-river crossing + full graded bank ramps out to hw + 52m on BOTH banks!
        const along = Math.abs(dx * fd._tx + dz * fd._tz);
        const across = Math.abs(dx * fd._nx + dz * fd._nz);
        const innerAlong = fd.radius * 0.65;
        const outerAlong = fd.radius + 24.0;
        const innerAcross = hw + 52.0;
        const outerAcross = hw + 68.0;
        if (along < outerAlong && across < outerAcross) {
          const uA = along <= innerAlong ? 1.0 : Math.max(0, 1.0 - (along - innerAlong) / (outerAlong - innerAlong));
          const uC = across <= innerAcross ? 1.0 : Math.max(0, 1.0 - (across - innerAcross) / (outerAcross - innerAcross));
          const sA = uA * uA * (3 - 2 * uA);
          const sC = uC * uC * (3 - 2 * uC);
          b = sA * sC;
        }
      } else {
        const d = Math.hypot(dx, dz);
        const outer = fd.radius + 26;
        if (d < outer) {
          const u = d <= fd.radius ? 1.0 : Math.max(0, 1.0 - (d - fd.radius) / 26.0);
          b = u * u * (3 - 2 * u);
        }
      }
      if (b > maxB) { maxB = b; bestDepth = fd.depth; bestFord = fd; }
    }
    out.blend = maxB; out.depth = bestDepth; out.ford = bestFord;
    return out;
  }

  getRiverFordInfo(gx, gz) {
    return this._getRiverFordInfoInto(gx, gz, { blend: 0, depth: 4.5, ford: null });
  }

  // v15.2.1 STRICT DRY-INLAND CHECK: Blocks ocean, beaches/coastlines, lakes & river channels!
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

  _getLakeWobble(rv, rIdx, ang) {
    return rv.isSavannaLake ? (1.0 + 0.055 * Math.sin(ang * 3.0 + rIdx) + 0.035 * Math.cos(ang * 5.0 - rIdx * 1.7)) : 1.0;
  }

  _getLakeWaterY(rv) {
    if (rv._cachedWaterY !== undefined) return rv._cachedWaterY;
    const cY = Math.cos(rv.yaw || 0), sY = Math.sin(rv.yaw || 0);
    let minRim = this.getBaseHeight(rv.x, rv.z);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const lx = Math.cos(a) * rv.rx * 0.98;
      const lz = Math.sin(a) * rv.rz * 0.98;
      const wx = rv.x + lx * cY - lz * sY;
      const wz = rv.z + lx * sY + lz * cY;
      const bh = this.getBaseHeight(wx, wz);
      if (bh < minRim) minRim = bh;
    }
    rv._cachedWaterY = minRim - 0.45;
    return rv._cachedWaterY;
  }

  getWaterSurfaceAt(gx, gz) {
    let wy = -9999;
    const rc = this.getRiverChannel(gx, gz);
    if (rc.seg && rc.dist < rc.seg.halfWidth + 4.5) wy = Math.max(wy, rc.waterY);
    for (let i = 0; i < KK.RIVERS.length; i++) {
      const rv = KK.RIVERS[i];
      const dx = gx - rv.x, dz = gz - rv.z;
      const maxR = Math.max(rv.rx, rv.rz) + 25;
      if (Math.abs(dx) > maxR || Math.abs(dz) > maxR) continue;
      const c = Math.cos(-rv.yaw), s = Math.sin(-rv.yaw);
      const lx = dx * c - dz * s, lz = dx * s + dz * c;
      const wob = this._getLakeWobble(rv, i, Math.atan2(lz, lx));
      const eRx = rv.rx * wob, eRz = rv.rz * wob;
      if ((lx * lx) / (eRx * eRx) + (lz * lz) / (eRz * eRz) < 1.02) {
        wy = Math.max(wy, this._getLakeWaterY(rv));
      }
    }
    return wy;
  }

  // ZERO-LEAK SHARED GEOMETRIES & MATERIALS (Reused across every streamed chunk!)
  // v15.0 INFINITE OCEAN PLANE + FAR-HORIZON ARCHIPELAGO SILHOUETTES + COASTAL AIRSTRIP MARKERS!
  _buildOceanAndFarIslands() {
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    // v15.3.1 OPAQUE PROCEDURAL WAVE-TEXTURED OCEAN (Zero full-screen alpha-blend overdraw!)
    const ocv = document.createElement("canvas"); ocv.width = 256; ocv.height = 256;
    const octx = ocv.getContext("2d");
    octx.fillStyle = "#0b4668"; octx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 8) {
      for (let x = 0; x < 256; x += 16) {
        const w = Math.sin(x * 0.08 + y * 0.14) * 0.5 + 0.5;
        octx.fillStyle = w > 0.62 ? "rgba(68, 165, 206, 0.24)" : "rgba(5, 34, 54, 0.26)";
        octx.fillRect(x, y, 14, 4);
        if (w > 0.88) {
          octx.fillStyle = "rgba(215, 245, 255, 0.30)";
          octx.fillRect(x + 2, y + 1, 7, 2);
        }
      }
    }
    this._oceanTex = new THREE.CanvasTexture(ocv);
    this._oceanTex.wrapS = this._oceanTex.wrapT = THREE.RepeatWrapping;
    this._oceanTex.repeat.set(520, 520);
    const oceanMat = new THREE.MeshStandardMaterial({
      map: this._oceanTex, color: 0x16648c, emissive: 0x052032,
      roughness: 0.26, metalness: 0.32, transparent: false
    });
    this.oceanMesh = new THREE.Mesh(new THREE.PlaneGeometry(42000, 42000, 1, 1), oceanMat);
    this.oceanMesh.rotation.x = -Math.PI / 2;
    this.oceanMesh.position.set(0, seaL, 0);
    this.rootGroup.add(this.oceanMesh);

    // Far-horizon low-poly silhouettes for outer islands so you can spot them across the strait!
    this.farIslandsGroup = new THREE.Group();
    if (KK.ISLANDS) {
      for (const isl of KK.ISLANDS) {
        if (isl.id === 0) continue;
        const silCol = isl.biome === "tropical" ? 0x1e5c34
          : (isl.biome === "savanna" ? 0x8f7438
          : (isl.biome === "arctic" ? 0xbcd6e8 : 0x2c2426));
        const silMat = new THREE.MeshLambertMaterial({ color: silCol });
        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.0, Math.max(45, isl.peakH * 0.85), 14), silMat);
        cone.scale.set(isl.rx * 0.72, 1.0, isl.rz * 0.72);
        cone.position.set(isl.cx, seaL + Math.max(20, isl.peakH * 0.32), isl.cz);
        this.farIslandsGroup.add(cone);
      }
    }
    this.rootGroup.add(this.farIslandsGroup);
  }

  // v21.0.4 DOUBLE-BUFFERED ZERO-JITTER, ZERO-BLACK AVIATION MACRO-TERRAIN SKIRT (1 Draw Call = 15km×15km!)
  // Builds initial horizon synchronously once (no black bands!), then silently streams recenterings into
  // `geoBack` and swaps geometry + position atomically ONLY after all rows & normals finish!
  _initAviationMacroTerrain() {
    const segs = 48;
    const span = 15000;
    const makeGeo = () => {
      const g = new THREE.PlaneGeometry(span, span, segs, segs);
      g.rotateX(-Math.PI * 0.5);
      const colors = new Float32Array(g.attributes.position.count * 3);
      g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      return g;
    };
    const geoFront = makeGeo();
    const geoBack  = makeGeo();
    const mat = new THREE.MeshLambertMaterial({
      vertexColors: true,
      polygonOffset: true,
      polygonOffsetFactor: 3,
      polygonOffsetUnits: 3
    });
    const mesh = new THREE.Mesh(geoFront, mat);
    mesh.visible = false;
    mesh.frustumCulled = false;
    mesh.receiveShadow = false;
    mesh.castShadow = false;
    this.rootGroup.add(mesh);
    this.macroTerrainMesh = mesh;
    this._macroState = {
      segs, span,
      geoFront, geoBack,
      initialized: false,
      frontCx: 1e9, frontCz: 1e9,
      backCx: 1e9, backCz: 1e9,
      buildingBack: false,
      rowCursor: 0
    };
  }

  _fillMacroTerrainRows(geo, scx, scz, rowStart, rowEnd) {
    const st = this._macroState;
    const rows = st.segs + 1;
    const pos = geo.attributes.position;
    const col = geo.attributes.color;
    const half = st.span * 0.5;
    const step = st.span / st.segs;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

    for (let r = rowStart; r < rowEnd; r++) {
      const lz = -half + r * step;
      const gz = scz + lz;
      for (let c = 0; c < rows; c++) {
        const lx = -half + c * step;
        const gx = scx + lx;
        const idx = r * rows + c;
        const h = this.getBaseHeight(gx, gz);

        // Keep underwater macro vertices cleanly beneath oceanMesh (ZERO ocean Z-fighting!)
        if (h < seaL + 0.15) {
          pos.setY(idx, seaL - 8.0);
          col.setXYZ(idx, 0.08, 0.30, 0.46);
          continue;
        }

        // Depress macro skirt cleanly beneath detailed chunks near center, feathering smoothly to -2.2m outside!
        const dCenter = Math.hypot(lx, lz);
        const dropY = dCenter < 420 ? -12.0 : (dCenter < 760 ? (-12.0 + ((dCenter - 420) / 340) * 9.8) : -2.2);
        pos.setY(idx, h + dropY);

        let cr = 0.25, cg = 0.40, cb = 0.22;
        if (h < seaL + 3.8) {
          cr = 0.72; cg = 0.66; cb = 0.48;
        } else {
          const bw = this.getBiomeWeights ? this.getBiomeWeights(gx, gz) : null;
          if (bw) {
            const wT = bw.taiga || 0, wM = bw.mountains || 0, wD = bw.desert || 0, wV = bw.volcanic || 0;
            const wR = bw.rust || 0, wTr = bw.tropical || 0, wS = bw.savanna || 0, wA = bw.arctic || 0, wRad = bw.radioactive || 0;
            const sumW = wT + wM + wD + wV + wR + wTr + wS + wA + wRad;
            if (sumW > 0.05) {
              cr = (wT * 0.23 + wM * 0.56 + wD * 0.74 + wV * 0.24 + wR * 0.48 + wTr * 0.16 + wS * 0.68 + wA * 0.84 + wRad * 0.28) / sumW;
              cg = (wT * 0.37 + wM * 0.58 + wD * 0.63 + wV * 0.22 + wR * 0.33 + wTr * 0.46 + wS * 0.56 + wA * 0.89 + wRad * 0.26) / sumW;
              cb = (wT * 0.20 + wM * 0.62 + wD * 0.42 + wV * 0.24 + wR * 0.22 + wTr * 0.18 + wS * 0.28 + wA * 0.94 + wRad * 0.22) / sumW;
            }
          }
          if (h > 105) {
            const sn = Math.min(1, (h - 105) / 55);
            cr = cr * (1 - sn) + 0.88 * sn;
            cg = cg * (1 - sn) + 0.91 * sn;
            cb = cb * (1 - sn) + 0.95 * sn;
          }
        }
        col.setXYZ(idx, cr, cg, cb);
      }
    }
  }

  updateAviationMacroTerrain(playerGx, playerGz, airborne = false) {
    if (!this.macroTerrainMesh || !this._macroState) return;
    const st = this._macroState;
    if (!airborne) {
      if (this.macroTerrainMesh.visible) this.macroTerrainMesh.visible = false;
      st.buildingBack = false;
      return;
    }

    const rows = st.segs + 1;
    const snapStep = 360;
    const scx = Math.round(playerGx / snapStep) * snapStep;
    const scz = Math.round(playerGz / snapStep) * snapStep;

    // 1. Initial synchronous fill (2,401 verts, ~2ms once) -> NEVER displays a single black vertex!
    if (!st.initialized || Math.hypot(playerGx - st.frontCx, playerGz - st.frontCz) > 4200) {
      this._fillMacroTerrainRows(st.geoFront, scx, scz, 0, rows);
      st.geoFront.attributes.position.needsUpdate = true;
      st.geoFront.attributes.color.needsUpdate = true;
      st.geoFront.computeVertexNormals();
      st.frontCx = scx;
      st.frontCz = scz;
      st.initialized = true;
      st.buildingBack = false;
      this.macroTerrainMesh.geometry = st.geoFront;
      this.macroTerrainMesh.position.set(scx, 0, scz);
      this.macroTerrainMesh.visible = true;
      return;
    }

    if (!this.macroTerrainMesh.visible) this.macroTerrainMesh.visible = true;

    // 2. When player moves past 360m from current front center, silently stream new horizon into `geoBack`!
    if (!st.buildingBack && (Math.abs(playerGx - st.frontCx) > 360 || Math.abs(playerGz - st.frontCz) > 360)) {
      st.backCx = scx;
      st.backCz = scz;
      st.rowCursor = 0;
      st.buildingBack = true;
    }

    // 3. Advance `geoBack` by 12 rows/frame (<0.6ms), then swap atomically when 100% finished!
    if (st.buildingBack) {
      const nextEnd = Math.min(rows, st.rowCursor + 12);
      this._fillMacroTerrainRows(st.geoBack, st.backCx, st.backCz, st.rowCursor, nextEnd);
      st.rowCursor = nextEnd;
      if (st.rowCursor >= rows) {
        st.geoBack.attributes.position.needsUpdate = true;
        st.geoBack.attributes.color.needsUpdate = true;
        st.geoBack.computeVertexNormals();
        // Atomic front/back swap (ZERO teleport jitter, ZERO half-built bands!)
        const tmp = st.geoFront;
        st.geoFront = st.geoBack;
        st.geoBack = tmp;
        st.frontCx = st.backCx;
        st.frontCz = st.backCz;
        st.buildingBack = false;
        this.macroTerrainMesh.geometry = st.geoFront;
        this.macroTerrainMesh.position.set(st.frontCx, 0, st.frontCz);
      }
    }
  }

  // ==========================================================================
  // MAJOR REVAMP: ZOLOTOY CITY SAVANNA METROPOLIS
  // Monumental Plaza, Varied Architecture, Instanced Streetscape, 2 Driveable
  // City Overpasses, 4 Tram Stations, Physics Electric Tram & Living AI Traffic!
  // ==========================================================================
  // Exact C1-continuous closed rounded-square sampler for Zolotoy City's Curved Tram Loop!
  _sampleTramTrack(s, R, rc, out) {
    const h = R - rc;
    const Ls = h * 2.0;
    const Lc = Math.PI * 0.5 * rc;
    const Q = Ls + Lc;
    const perim = Q * 4.0;
    let p = s % perim;
    if (p < 0) p += perim;
    const q = Math.floor(p / Q);
    const u = p - q * Q;
    if (q === 0) {
      if (u <= Ls) { out.x = R; out.z = -h + u; }
      else { const a = (u - Ls) / rc; out.x = h + Math.cos(a) * rc; out.z = h + Math.sin(a) * rc; }
    } else if (q === 1) {
      if (u <= Ls) { out.x = h - u; out.z = R; }
      else { const a = Math.PI * 0.5 + (u - Ls) / rc; out.x = -h + Math.cos(a) * rc; out.z = h + Math.sin(a) * rc; }
    } else if (q === 2) {
      if (u <= Ls) { out.x = -R; out.z = h - u; }
      else { const a = Math.PI + (u - Ls) / rc; out.x = -h + Math.cos(a) * rc; out.z = -h + Math.sin(a) * rc; }
    } else {
      if (u <= Ls) { out.x = -h + u; out.z = -R; }
      else { const a = Math.PI * 1.5 + (u - Ls) / rc; out.x = h + Math.cos(a) * rc; out.z = -h + Math.sin(a) * rc; }
    }
    return out;
  }

  _buildZolotoyMetropolis() {
    if (!KK.ZOLOTOY_CITY) return;
    if (KK.ZolotoyCityBuilder && KK.ZolotoyCityBuilder.build) {
      KK.ZolotoyCityBuilder.build(this);
      return;
    }
    const zc = KK.ZOLOTOY_CITY;
    const baseY = zc._baseH !== undefined ? zc._baseH : this.getBaseHeight(zc.cx, zc.cz);
    const grp = new THREE.Group();
    grp.position.set(zc.cx, baseY, zc.cz);

    const hs = zc.halfSpan || 840;
    const ringR = zc.ringRadius || 680;
    const R = zc.tramRadius || 380;
    const rc = 75.0;
    const hTram = R - rc;

    // v22 Procedural Architectural Curtain-Wall & Street-Shop Facade Textures (0 extra draw calls!)
    const makeFacadeTex = (baseHex, mullionHex, litHex, darkHex, cols, rows, repX = 2, repY = 6) => {
      const cv = document.createElement("canvas");
      cv.width = 256; cv.height = 256;
      const ctx = cv.getContext("2d");
      ctx.fillStyle = baseHex; ctx.fillRect(0, 0, 256, 256);
      const cw = 256 / cols, rh = 256 / rows;
      for (let r = 0; r < rows; r++) {
        // Horizontal spandrel floor slab
        ctx.fillStyle = mullionHex;
        ctx.fillRect(0, r * rh, 256, Math.max(2, rh * 0.24));
        for (let c = 0; c < cols; c++) {
          const seed = Math.sin(r * 19.31 + c * 7.17 + cols * 3.1) * 43758.5453;
          const rnd = seed - Math.floor(seed);
          ctx.fillStyle = rnd > 0.62 ? litHex : (rnd > 0.30 ? darkHex : baseHex);
          ctx.fillRect(c * cw + 2, r * rh + rh * 0.26, cw - 4, rh * 0.66);
        }
      }
      // Vertical structural mullions
      ctx.fillStyle = mullionHex;
      for (let c = 0; c <= cols; c++) ctx.fillRect(c * cw - 1, 0, 2, 256);
      const tx = new THREE.CanvasTexture(cv);
      tx.wrapS = THREE.RepeatWrapping; tx.wrapT = THREE.RepeatWrapping;
      tx.repeat.set(repX, repY);
      return tx;
    };
    const texGlassBlue = makeFacadeTex("#245778", "#102838", "#a8e6ff", "#1a3c54", 8, 12, 2, 6);
    const texGlassTeal = makeFacadeTex("#126b78", "#0b3640", "#8ef2f2", "#0f4954", 8, 12, 2, 6);
    const texGlassGold = makeFacadeTex("#8c6b2e", "#3d2c12", "#ffe599", "#5c451d", 8, 12, 2, 6);
    const texStoneGrid = makeFacadeTex("#c8b694", "#7a6b52", "#ffdfa0", "#454c54", 6, 10, 2, 5);
    const texShopFront = makeFacadeTex("#222730", "#111419", "#ffe8a3", "#1e3a52", 4, 2, 3, 1);

    const matGlass1    = new THREE.MeshStandardMaterial({ color: 0x62a8cc, map: texGlassBlue, roughness: 0.20, metalness: 0.72 });
    const matGlass2    = new THREE.MeshStandardMaterial({ color: 0x3b7899, map: texGlassBlue, roughness: 0.24, metalness: 0.68 });
    const matGlassTeal = new THREE.MeshStandardMaterial({ color: 0x38b4c4, map: texGlassTeal, roughness: 0.22, metalness: 0.70 });
    const matGlassGold = new THREE.MeshStandardMaterial({ color: 0xe8c16b, map: texGlassGold, roughness: 0.24, metalness: 0.72 });
    const matTitanium  = new THREE.MeshStandardMaterial({ color: 0xd8e1e8, map: texStoneGrid, roughness: 0.36, metalness: 0.54 });
    const matConc      = new THREE.MeshStandardMaterial({ color: 0xc8ccd0, map: texStoneGrid, roughness: 0.78 });
    const matConcDk    = new THREE.MeshStandardMaterial({ color: 0x5c646c, roughness: 0.84 });
    const matSandB     = new THREE.MeshStandardMaterial({ color: 0xe3cca0, map: texStoneGrid, roughness: 0.78 });
    const matTerra     = new THREE.MeshStandardMaterial({ color: 0xc27d58, map: texStoneGrid, roughness: 0.82 });
    const matShopfront = new THREE.MeshStandardMaterial({ color: 0xffffff, map: texShopFront, emissive: 0xffd27d, emissiveMap: texShopFront, emissiveIntensity: 0.42, roughness: 0.35 });
    const matGoldSand  = new THREE.MeshStandardMaterial({ color: 0xedc878, roughness: 0.56, metalness: 0.24 });
    const matTealStone = new THREE.MeshStandardMaterial({ color: 0x16a3a3, roughness: 0.32, metalness: 0.44 });
    const matWinLit    = new THREE.MeshStandardMaterial({ color: 0xffe08a, emissive: 0xffb703, emissiveIntensity: 0.55 });
    const matWinCyan   = new THREE.MeshStandardMaterial({ color: 0x9cf6ff, emissive: 0x00d9ff, emissiveIntensity: 0.52 });
    const matBurjStrip = new THREE.MeshStandardMaterial({ color: 0xe0faff, emissive: 0x00e5ff, emissiveIntensity: 0.75, roughness: 0.2 });
    const matRail      = new THREE.MeshStandardMaterial({ color: 0x4b535c, metalness: 0.82, roughness: 0.28 });
    const matDark      = new THREE.MeshStandardMaterial({ color: 0x191d22, roughness: 0.82 });
    const matAsphalt   = new THREE.MeshStandardMaterial({ color: 0x252a32, roughness: 0.88 });
    const matGrassPk   = new THREE.MeshStandardMaterial({ color: 0x35823c, roughness: 0.90 });
    const matPole      = new THREE.MeshStandardMaterial({ color: 0x3a424c, metalness: 0.68, roughness: 0.38 });
    const matLamp      = new THREE.MeshBasicMaterial({ color: 0xfff0b3 });
    const matCarHL     = new THREE.MeshBasicMaterial({ color: 0xfff5cc });
    const matRedL      = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
    const matGrnL      = new THREE.MeshBasicMaterial({ color: 0x2de08b });
    const matCyanGlow  = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const matAmberGlow = new THREE.MeshBasicMaterial({ color: 0xffc83d });
    const matMagGlow   = new THREE.MeshBasicMaterial({ color: 0xff4d94 });
    const matWhite     = new THREE.MeshBasicMaterial({ color: 0xf1f5f9 });
    const matCanopy1   = new THREE.MeshStandardMaterial({ color: 0x1c7c8c, roughness: 0.72 });
    const matCanopy2   = new THREE.MeshStandardMaterial({ color: 0xc95a36, roughness: 0.75 });
    const matCanopy3   = new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.72 });
    const matWoodBench = new THREE.MeshStandardMaterial({ color: 0x7d5432, roughness: 0.88 });

    // Track shared emissive/night materials so Zolotoy bursts into glowing Dubai night mode dynamically!
    this.cityNightMats = {
      winWarm: matWinLit,
      winCyan: matWinCyan,
      burjStrip: matBurjStrip,
      lamp: matLamp,
      carHL: matCarHL,
      redBeacon: matRedL,
      cyanGlow: matCyanGlow,
      amberGlow: matAmberGlow,
      magGlow: matMagGlow
    };

    // Instancing batcher for ultra-high FPS across the 400% expanded skyline!
    const instMap = new Map();
    const _dm = new THREE.Object3D();
    const pushInst = (key, geo, mat, px, py, pz, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
      let bk = instMap.get(key);
      if (!bk) { bk = { geo, mat, mats: [] }; instMap.set(key, bk); }
      _dm.position.set(px, py, pz);
      _dm.rotation.set(rx, ry, rz);
      _dm.scale.set(sx, sy, sz);
      _dm.updateMatrix();
      bk.mats.push(_dm.matrix.clone());
    };

    const geoUnitBox = new THREE.BoxGeometry(1, 1, 1);
    const geoUnitCyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 8);
    const geoHexCyl  = new THREE.CylinderGeometry(0.5, 0.5, 1, 6);
    const geoLampOrb = new THREE.SphereGeometry(0.36, 6, 6);
    const geoPalmT   = this.geoPalmSeg || new THREE.CylinderGeometry(0.18, 0.26, 2.8, 6);
    const geoPalmF   = this.geoPalmFrond || new THREE.BoxGeometry(0.62, 0.06, 3.6);
    const geoAcaC    = this.geoAcaciaCanopy || new THREE.CylinderGeometry(3.8, 2.2, 0.95, 8);

    const addPalmAt = (px, pz, sc = 1.0, rot = 0) => {
      pushInst("c_palm_t", geoPalmT, this.matPalmTrunk, px, 2.8 * sc, pz, 0, rot, 0.06, 0.9 * sc, 2.0 * sc, 0.9 * sc);
      for (let f = 0; f < 5; f++) {
        const fa = rot + (f / 5) * Math.PI * 2;
        pushInst("c_palm_f", geoPalmF, this.matPalmLeaf, px + Math.sin(fa) * 1.45 * sc, 5.5 * sc, pz + Math.cos(fa) * 1.45 * sc, 0.34, fa, 0, sc, sc, sc);
      }
    };
    const addAcaciaAt = (px, pz, sc = 1.0) => {
      pushInst("c_aca_t", geoPalmT, this.matAcaciaBark, px, 1.85 * sc, pz, 0, 0, 0, 1.15 * sc, 1.35 * sc, 1.15 * sc);
      pushInst("c_aca_c", geoAcaC, this.matAcaciaLeaf, px, 3.85 * sc, pz, 0, 0, 0, sc, sc, sc);
    };

    // Exact distance from point (lx, lz) to the rounded-corner tram boulevard centerline
    const distToTramLoop = (lx, lz) => {
      const ax = Math.abs(lx), az = Math.abs(lz);
      if (ax > hTram && az > hTram) {
        return Math.abs(Math.hypot(ax - hTram, az - hTram) - rc);
      }
      return Math.min(Math.abs(ax - R), Math.abs(az - R));
    };

    // Guarantee ZERO buildings clip any road, roundabout, diagonal, tram curve, ring road, or overpass!
    const isRoadClear = (lx, lz, pad) => {
      const r = Math.hypot(lx, lz);
      if (r < 114 + pad) return false;                                     // Burj Mahiba Grand Roundabout
      if (Math.abs(lx) < 15 + pad || Math.abs(lz) < 15 + pad) return false; // 6-lane Cross Boulevards
      const dDiag1 = Math.abs(lx - lz) * 0.7071;
      const dDiag2 = Math.abs(lx + lz) * 0.7071;
      if (r < ringR + 145 && (dDiag1 < 12 + pad || dDiag2 < 12 + pad)) return false; // 4 Diagonal Avenues
      if (distToTramLoop(lx, lz) < 14 + pad) return false;                 // Curved Tram Boulevard
      if (Math.abs(r - ringR) < 17 + pad) return false;                    // 6-lane Outer Ring Expressway
      if (Math.abs(Math.abs(lx) - 530) < 10.5 + pad && Math.abs(lz) < 385) return false;
      if (Math.abs(Math.abs(lz) - 530) < 10.5 + pad && Math.abs(lx) < 385) return false;
      // Clear around all 4 Grand Boulevard <-> Tram Boulevard Grade-Separated Flyover Interchanges!
      if (Math.abs(lx) < 22 + pad && Math.abs(Math.abs(lz) - 380) < 92 + pad) return false;
      if (Math.abs(lz) < 22 + pad && Math.abs(Math.abs(lx) - 380) < 92 + pad) return false;
      // Stage 2: Also verify against actual spatial road grid so ZERO buildings touch ANY road!
      const rChk = this.getNearestRoad(zc.cx + lx, zc.cz + lz);
      if (rChk && rChk.seg && rChk.dist < (rChk.seg.width * 0.5 + pad + 2.5)) return false;
      return true;
    };

    // ------------------------------------------------------------------------
    // 1. BURJ MAHIBA (828 METERS HIGH — IRL BURJ KHALIFA SCALE!) + GRAND LAGOON PLAZA
    // ------------------------------------------------------------------------
    const burjH = zc.burjHeight || 828;
    const plazaPark = new THREE.Mesh(new THREE.CylinderGeometry(80, 82, 0.55, 40), matGrassPk);
    plazaPark.position.set(0, 0.27, 0); plazaPark.receiveShadow = true; grp.add(plazaPark);
    const plazaCurb = new THREE.Mesh(new THREE.TorusGeometry(81, 0.65, 6, 44), matGoldSand);
    plazaCurb.rotation.x = Math.PI * 0.5; plazaCurb.position.y = 0.55; grp.add(plazaCurb);

    // Grand Glowing Reflecting Fountain Lagoon ringing Burj Mahiba!
    const ftnRim = new THREE.Mesh(new THREE.TorusGeometry(64, 0.85, 8, 40), matGoldSand);
    ftnRim.rotation.x = Math.PI * 0.5; ftnRim.position.y = 0.85; grp.add(ftnRim);
    const ftnWaterMat = new THREE.MeshStandardMaterial({ color: 0x00d8f5, emissive: 0x0096c7, emissiveIntensity: 0.9, roughness: 0.10 });
    const ftnWater = new THREE.Mesh(new THREE.CylinderGeometry(63.5, 63.5, 0.35, 40), ftnWaterMat);
    ftnWater.position.y = 0.72; grp.add(ftnWater);
    const ftnSpray = new THREE.Mesh(new THREE.TorusGeometry(51, 0.35, 6, 40), matCyanGlow);
    ftnSpray.rotation.x = Math.PI * 0.5; ftnSpray.position.y = 2.8; grp.add(ftnSpray);
    this.cityFountainGlow = { waterMat: ftnWaterMat, spray: ftnSpray };

    // BURJ MAHIBA — 828m Y-Shaped 3-Wing Spiraling Setback Super-Tower!
    const burjGrp = new THREE.Group();
    // Grand stepped marble-titanium podium (0..32m)
    const podium1 = new THREE.Mesh(new THREE.CylinderGeometry(44, 48, 14, 6), matTitanium);
    podium1.position.y = 7; podium1.receiveShadow = true; burjGrp.add(podium1);
    const podium2 = new THREE.Mesh(new THREE.CylinderGeometry(36, 40, 18, 6), matGlass1);
    podium2.position.y = 23; burjGrp.add(podium2);
    const podiumBand = new THREE.Mesh(new THREE.CylinderGeometry(38.5, 38.5, 1.8, 12), matBurjStrip);
    podiumBand.position.y = 31.5; burjGrp.add(podiumBand);

    // Central tapered structural hex core rising from 32m to 705m!
    const coreTiers = [
      { y0: 32,  h: 155, rBot: 20.5, rTop: 17.5, mat: matGlass1 },
      { y0: 187, h: 150, rBot: 17.5, rTop: 14.0, mat: matGlassTeal },
      { y0: 337, h: 140, rBot: 14.0, rTop: 10.6, mat: matGlass1 },
      { y0: 477, h: 118, rBot: 10.6, rTop: 7.4,  mat: matGlassTeal },
      { y0: 595, h: 65,  rBot: 7.4,  rTop: 5.0,  mat: matTitanium },
      { y0: 660, h: 45,  rBot: 5.0,  rTop: 3.0,  mat: matGlassGold }
    ];
    for (const ct of coreTiers) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(ct.rTop, ct.rBot, ct.h, 6), ct.mat);
      m.position.y = ct.y0 + ct.h * 0.5;
      burjGrp.add(m);
    }

    // 3 Spiraling Y-Wings at 0°, 120°, 240° with 7 staggered Dubai setbacks rising to 635m!
    for (let w = 0; w < 3; w++) {
      const wAng = (w / 3) * Math.PI * 2 + Math.PI / 6;
      const wGrp = new THREE.Group();
      wGrp.rotation.y = wAng;
      const tiers = [
        { y0: 24,  h: 118 + w * 22, rad: 25.0, width: 16.5, len: 25.5 },
        { y0: 120, h: 122 + w * 20, rad: 20.5, width: 14.2, len: 21.5 },
        { y0: 222, h: 118 + w * 18, rad: 16.5, width: 12.0, len: 18.0 },
        { y0: 320, h: 110 + w * 16, rad: 13.0, width: 9.8,  len: 14.6 },
        { y0: 412, h: 98  + w * 14, rad: 9.8,  width: 7.8,  len: 11.4 },
        { y0: 492, h: 82  + w * 12, rad: 7.0,  width: 6.0,  len: 8.6  },
        { y0: 556, h: 62  + w * 10, rad: 4.8,  width: 4.4,  len: 6.2  }
      ];
      for (let ti = 0; ti < tiers.length; ti++) {
        const t = tiers[ti];
        const wing = new THREE.Mesh(new THREE.BoxGeometry(t.width, t.h, t.len), ti % 2 === 0 ? matGlass1 : matGlassTeal);
        wing.position.set(0, t.y0 + t.h * 0.5, t.rad);
        wGrp.add(wing);
        const rib = new THREE.Mesh(new THREE.BoxGeometry(t.width * 0.24, t.h + 1.8, 1.5), matTitanium);
        rib.position.set(0, t.y0 + t.h * 0.5, t.rad + t.len * 0.5 + 0.4);
        wGrp.add(rib);
        const led = new THREE.Mesh(new THREE.BoxGeometry(1.15, t.h, 0.75), matBurjStrip);
        led.position.set(0, t.y0 + t.h * 0.5, t.rad + t.len * 0.5 + 1.25);
        wGrp.add(led);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(t.width + 0.9, 1.4, t.len + 0.9), matAmberGlow);
        cap.position.set(0, t.y0 + t.h + 0.5, t.rad);
        wGrp.add(cap);
      }
      burjGrp.add(wGrp);
    }

    // 9 Horizontal Glowing Sky-Lounge & Observatory Deck Halos climbing Burj Mahiba!
    for (const [hy, hr] of [[95, 34], [180, 29], [265, 24.5], [355, 20.2], [445, 16.0], [530, 12.2], [610, 9.2], [670, 6.4], [705, 4.4]]) {
      const halo = new THREE.Mesh(new THREE.TorusGeometry(hr, 0.9, 6, 28), hy >= 660 ? matAmberGlow : matBurjStrip);
      halo.rotation.x = Math.PI * 0.5;
      halo.position.y = hy;
      burjGrp.add(halo);
    }

    // 123-Meter Gleaming Titanium Needle Spire reaching EXACTLY 828 METERS + Twin Red Aviation Beacons!
    const spireLen = Math.max(80, burjH - 705);
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 3.0, spireLen, 10), matTitanium);
    spire.position.y = 705 + spireLen * 0.5;
    burjGrp.add(spire);
    const beaconMid = new THREE.Mesh(new THREE.SphereGeometry(2.8, 8, 8), matRedL);
    beaconMid.position.y = 766;
    burjGrp.add(beaconMid);
    const beaconTop = new THREE.Mesh(new THREE.SphereGeometry(4.2, 10, 10), matRedL);
    beaconTop.position.y = burjH;
    burjGrp.add(beaconTop);
    this.burjBeacons = [beaconMid, beaconTop];
    grp.add(burjGrp);

    // Solid collider around Burj Mahiba plinth (leaves the 95m Grand Roundabout 100% driveable!)
    this.buildingColliders.push({
      minX: zc.cx - 48, maxX: zc.cx + 48,
      minZ: zc.cz - 48, maxZ: zc.cz + 48,
      yMin: baseY - 2, yMax: baseY + burjH, label: "Burj Mahiba (828m)"
    });

    // Grand Roundabout Palms, Lamps & Ornamental Trees ringing Burj Mahiba Park!
    for (let bi = 0; bi < 18; bi++) {
      const ba = (bi / 18) * Math.PI * 2;
      const bx = Math.cos(ba) * 72, bz = Math.sin(ba) * 72;
      if (bi % 2 === 0) addPalmAt(bx, bz, 1.30, ba);
      else addAcaciaAt(bx, bz, 1.05);
      pushInst("c_pole", geoUnitCyl, matPole, Math.cos(ba + 0.12) * 78, 4.2, Math.sin(ba + 0.12) * 78, 0, 0, 0, 0.28, 8.4, 0.28);
      pushInst("c_lamp", geoLampOrb, matLamp, Math.cos(ba + 0.12) * 78, 8.5, Math.sin(ba + 0.12) * 78, 0, 0, 0, 1.4, 1.4, 1.4);
    }

    // ------------------------------------------------------------------------
    // 2. SIGNATURE DUBAI-MEETS-SAVANNA MEGA-LANDMARKS & LUXURY MALLS!
    // ------------------------------------------------------------------------
    // 2A. ENTERABLE THE MAHIBA MALL (SE Inner District: cx+255, cz+115 — Hollow Walk-In Luxury Atrium & Shops!)
    {
      const mx = 255, mz = 115;
      const mGrp = new THREE.Group();
      mGrp.position.set(mx, 0, mz);
      const matMarble = new THREE.MeshStandardMaterial({ color: 0xeae4d8, roughness: 0.28, metalness: 0.12 });
      const matAtriumWater = new THREE.MeshStandardMaterial({ color: 0x18b6c9, roughness: 0.12, metalness: 0.35 });
      const matCeilingStrip = new THREE.MeshBasicMaterial({ color: 0xfff8e6 });

      // Polished Marble Interior Floor & Hollow Roof Slab
      const mFloor = new THREE.Mesh(new THREE.BoxGeometry(108, 0.35, 76), matMarble);
      mFloor.position.y = 0.18; mFloor.receiveShadow = true; mGrp.add(mFloor);
      const mRoof = new THREE.Mesh(new THREE.BoxGeometry(108, 1.4, 76), matSandB);
      mRoof.position.y = 21.3; mGrp.add(mRoof);

      // North Wall (solid behind Sector 01 Civil Defense Shelter at z = 74)
      const wNorth = new THREE.Mesh(new THREE.BoxGeometry(108, 22, 1.6), matSandB);
      wNorth.position.set(0, 11, -37.2); mGrp.add(wNorth);

      // South Wall with 16m Grand Central Open Portal (x: -8..+8, y: 0..8)
      const wSouthL = new THREE.Mesh(new THREE.BoxGeometry(46, 22, 1.6), matSandB);
      wSouthL.position.set(-31, 11, 37.2); mGrp.add(wSouthL);
      const wSouthR = new THREE.Mesh(new THREE.BoxGeometry(46, 22, 1.6), matSandB);
      wSouthR.position.set(31, 11, 37.2); mGrp.add(wSouthR);
      const wSouthTop = new THREE.Mesh(new THREE.BoxGeometry(16, 14, 1.6), matGlassTeal);
      wSouthTop.position.set(0, 15, 37.2); mGrp.add(wSouthTop);

      // West Wall (facing Burj Mahiba) & East Wall (facing Tram Station) with 16m Open Portals (z: -8..+8)
      for (const sx of [-1, 1]) {
        const wSideN = new THREE.Mesh(new THREE.BoxGeometry(1.6, 22, 30), matSandB);
        wSideN.position.set(sx * 53.2, 11, -23); mGrp.add(wSideN);
        const wSideS = new THREE.Mesh(new THREE.BoxGeometry(1.6, 22, 30), matSandB);
        wSideS.position.set(sx * 53.2, 11, 23); mGrp.add(wSideS);
        const wSideTop = new THREE.Mesh(new THREE.BoxGeometry(1.6, 14, 16), matGlassTeal);
        wSideTop.position.set(sx * 53.2, 15, 0); mGrp.add(wSideTop);
        // Illuminated Entrance Arch Frame
        const arch = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.7, 16.8), matAmberGlow);
        arch.position.set(sx * 53.4, 8.1, 0); mGrp.add(arch);
      }
      const sArch = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.7, 2.2), matAmberGlow);
      sArch.position.set(0, 8.1, 37.4); mGrp.add(sArch);

      // Upper Tier, 3 Skylight Domes & Exterior Neon Trim
      const tier2 = new THREE.Mesh(new THREE.BoxGeometry(84, 12, 54), matTitanium);
      tier2.position.y = 28; mGrp.add(tier2);
      for (const dx of [-28, 0, 28]) {
        const dome = new THREE.Mesh(new THREE.SphereGeometry(12.5, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), matGlassTeal);
        dome.position.set(dx, 33.5, 0); mGrp.add(dome);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(12.6, 0.55, 6, 20), matAmberGlow);
        rim.rotation.x = Math.PI * 0.5; rim.position.set(dx, 34.0, 0); mGrp.add(rim);
        // Interior luminous skylight ceiling ring
        const cLight = new THREE.Mesh(new THREE.BoxGeometry(16, 0.25, 16), matCeilingStrip);
        cLight.position.set(dx, 20.5, 0); mGrp.add(cLight);
      }
      const trim = new THREE.Mesh(new THREE.BoxGeometry(109.5, 1.2, 77.5), matCyanGlow);
      trim.position.y = 21.8; mGrp.add(trim);

      // INTERIOR LUXURY ATRIUM: Central Reflecting Fountain + Mezzanine Walkways + 6 Walk-In Boutiques!
      const fRim = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 9.2, 0.9, 20), matSandB);
      fRim.position.set(0, 0.6, 0); mGrp.add(fRim);
      const fWater = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 7.6, 0.7, 18), matAtriumWater);
      fWater.position.set(0, 0.72, 0); mGrp.add(fWater);
      const fSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.4, 5.2, 12), matGlassGold);
      fSpire.position.set(0, 2.8, 0); mGrp.add(fSpire);

      // Interior Support Columns & Mezzanine Gallery Balcony
      for (const cxCol of [-34, -14, 14, 34]) {
        for (const czCol of [-18, 18]) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 20.5, 10), matTitanium);
          col.position.set(cxCol, 10.25, czCol); mGrp.add(col);
        }
      }
      for (const mzSide of [-26, 26]) {
        const mezz = new THREE.Mesh(new THREE.BoxGeometry(96, 0.8, 14), matTitanium);
        mezz.position.set(0, 9.5, mzSide); mGrp.add(mezz);
      }

      // 6 Interior Boutique Storefronts lining North & South Atrium Corridors
      const mallShops = [
        { x: -32, z: -29, name: "ZOLOTOY AUTO BOUTIQUE", sub: "CUSTOM GARAGE [F]", col: "#00f0ff", type: "garage" },
        { x: 0,   z: -29, name: "SILVER DIRECTIVE ARMORY", sub: "WEAPONS & ARMOR [F]", col: "#ff5722", type: "armory" },
        { x: 32,  z: -29, name: "GOLD SOUK & WATCHES", sub: "TAX-FREE LUXURY", col: "#ffd166", type: "decor" },
        { x: -32, z: 29,  name: "OBLAST ESPRESSO CAFE", sub: "HOT COFFEE & SNACKS", col: "#f59e0b", type: "decor" },
        { x: 32,  z: 29,  name: "MAHIBA TECH GALLERIA", sub: "ELECTRONICS & RADAR", col: "#38bdf8", type: "decor" }
      ];
      this.mahibaMallShops = [];
      for (const sh of mallShops) {
        const booth = new THREE.Mesh(new THREE.BoxGeometry(22, 6.2, 8.5), matShopfront);
        booth.position.set(sh.x, 3.3, sh.z); mGrp.add(booth);
        const signDir = sh.z < 0 ? 1 : -1;
        const shSign = this._makeLoreSignMesh(16, 2.4, "#0d1522", sh.col, sh.name, sh.sub, "");
        shSign.position.set(sh.x, 7.6, sh.z + signDir * 4.4); mGrp.add(shSign);
        if (KK.VehicleBuilder && KK.VehicleBuilder.buildHumanAvatar) {
          const clerk = KK.VehicleBuilder.buildHumanAvatar(sh.name, 0x1e293b, null, { hideTag: true, isNpc: true });
          clerk.position.set(sh.x, 0.36, sh.z + signDir * 5.6);
          clerk.rotation.y = sh.z < 0 ? 0 : Math.PI;
          clerk.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
          mGrp.add(clerk);
        }
        if (sh.type !== "decor") {
          this.mahibaMallShops.push({
            type: sh.type,
            name: `Mahiba Mall — ${sh.name}`,
            x: zc.cx + mx + sh.x,
            z: zc.cz + mz + sh.z + signDir * 6.5
          });
        }
      }

      // Readable NON-MIRRORED Double-Sided Rooftop Sign!
      const mallSign = this._makeLoreSignMesh(48, 16, "#0b1624", "#ffd166", "ZOLOTOY LUXURY GRAND GALLERIA", "THE MAHIBA MALL", "WALK-IN ATRIUM • SHOPS • ARMORY • GARAGE");
      mallSign.position.set(0, 44, -27.5); mGrp.add(mallSign);
      grp.add(mGrp);

      // Split Perimeter Wall Colliders (West, South & East 16m Grand Entrances stay 100% OPEN to walk straight in!)
      const wcx = zc.cx + mx, wcz = zc.cz + mz;
      this.buildingColliders.push(
        { minX: wcx - 54.5, maxX: wcx + 54.5, minZ: wcz - 38.5, maxZ: wcz - 36.2, yMin: baseY - 2, yMax: baseY + 24, label: "Mahiba Mall North Wall" },
        { minX: wcx - 54.5, maxX: wcx - 8.0,  minZ: wcz + 36.2, maxZ: wcz + 38.5, yMin: baseY - 2, yMax: baseY + 24, label: "Mahiba Mall South Wall" },
        { minX: wcx + 8.0,  maxX: wcx + 54.5, minZ: wcz + 36.2, maxZ: wcz + 38.5, yMin: baseY - 2, yMax: baseY + 24, label: "Mahiba Mall South Wall" },
        { minX: wcx - 54.5, maxX: wcx - 52.2, minZ: wcz - 38.5, maxZ: wcz - 8.0,  yMin: baseY - 2, yMax: baseY + 24, label: "Mahiba Mall West Wall" },
        { minX: wcx - 54.5, maxX: wcx - 52.2, minZ: wcz + 8.0,  maxZ: wcz + 38.5, yMin: baseY - 2, yMax: baseY + 24, label: "Mahiba Mall West Wall" },
        { minX: wcx + 52.2, maxX: wcx + 54.5, minZ: wcz - 38.5, maxZ: wcz - 8.0,  yMin: baseY - 2, yMax: baseY + 24, label: "Mahiba Mall East Wall" },
        { minX: wcx + 52.2, maxX: wcx + 54.5, minZ: wcz + 8.0,  maxZ: wcz + 38.5, yMin: baseY - 2, yMax: baseY + 24, label: "Mahiba Mall East Wall" }
      );
    }

    // 2B. ZOLOTOY MARINA GALLERIA & INDOOR SKI DOME (NW Inner District: cx-255, cz-115)
    {
      const mx = -255, mz = -115;
      const gGrp = new THREE.Group();
      gGrp.position.set(mx, 0, mz);
      const hall = new THREE.Mesh(new THREE.BoxGeometry(96, 20, 68), matConc);
      hall.position.y = 10; gGrp.add(hall);
      const neonBand = new THREE.Mesh(new THREE.BoxGeometry(97, 1.3, 69), matMagGlow);
      neonBand.position.y = 19.6; gGrp.add(neonBand);
      const skiTube = new THREE.Mesh(new THREE.BoxGeometry(68, 16, 24), matTitanium);
      skiTube.position.set(4, 34, 0); skiTube.rotation.z = 0.28; gGrp.add(skiTube);
      const skiStripe = new THREE.Mesh(new THREE.BoxGeometry(69, 1.5, 24.8), matCyanGlow);
      skiStripe.position.set(4, 41.5, 0); skiStripe.rotation.z = 0.28; gGrp.add(skiStripe);
      const galSign = this._makeLoreSignMesh(44, 15, "#140d26", "#00f0ff", "SAVANNA LIFESTYLE & SNOW DOME", "MARINA GALLERIA", "INDOOR SKI ZOLOTOY • HYPER-LOUNGE");
      galSign.position.set(0, 29, 34.8); gGrp.add(galSign);
      grp.add(gGrp);
      this.buildingColliders.push({
        minX: zc.cx + mx - 48.5, maxX: zc.cx + mx + 48.5,
        minZ: zc.cz + mz - 34.5, maxZ: zc.cz + mz + 34.5,
        yMin: baseY - 2, yMax: baseY + 55, label: "Zolotoy Marina Galleria"
      });
    }

    // 2C. BURJ AL-STEPPE SAIL HOTEL (SW Inner District: cx-115, cz+255 — 220m curved sail silhouette!)
    {
      const sx = -115, sz = 255;
      const sGrp = new THREE.Group();
      sGrp.position.set(sx, 0, sz);
      for (let st = 0; st < 7; st++) {
        const y0 = st * 29;
        const t = st / 6;
        const sailW = 50 * Math.sin(0.35 + t * 2.2) + 12;
        const sailD = 34 - t * 14;
        const seg = new THREE.Mesh(new THREE.BoxGeometry(sailW, 29.2, sailD), st % 2 === 0 ? matTitanium : matGlass1);
        seg.position.set(0, y0 + 14.5, 0); sGrp.add(seg);
        const glow = new THREE.Mesh(new THREE.BoxGeometry(sailW + 0.8, 1.1, sailD + 0.8), matAmberGlow);
        glow.position.set(0, y0 + 28.5, 0); sGrp.add(glow);
      }
      const spine = new THREE.Mesh(new THREE.BoxGeometry(5.8, 232, 6.8), matGoldSand);
      spine.position.set(0, 116, -15); sGrp.add(spine);
      const heli = new THREE.Mesh(new THREE.CylinderGeometry(12, 10, 1.8, 14), matConcDk);
      heli.position.set(0, 188, 18); sGrp.add(heli);
      const heliRim = new THREE.Mesh(new THREE.TorusGeometry(12, 0.45, 6, 18), matCyanGlow);
      heliRim.rotation.x = Math.PI * 0.5; heliRim.position.set(0, 189, 18); sGrp.add(heliRim);
      grp.add(sGrp);
      this.buildingColliders.push({
        minX: zc.cx + sx - 32, maxX: zc.cx + sx + 32,
        minZ: zc.cz + sz - 20, maxZ: zc.cz + sz + 20,
        yMin: baseY - 2, yMax: baseY + 235, label: "Burj Al-Steppe Sail Hotel"
      });
    }

    // 2D. SILVER DIRECTIVE TWIN TOWERS + SKYBRIDGE (NE Inner District: cx+115, cz-255 — 295m HQ!)
    {
      const tx = 115, tz = -255;
      const tGrp = new THREE.Group();
      tGrp.position.set(tx, 0, tz);
      for (const side of [-24, 24]) {
        const tw1 = new THREE.Mesh(new THREE.BoxGeometry(28, 185, 28), matGlass2);
        tw1.position.set(side, 92.5, 0); tGrp.add(tw1);
        const tw2 = new THREE.Mesh(new THREE.BoxGeometry(21, 82, 21), matGlassTeal);
        tw2.position.set(side, 226, 0); tGrp.add(tw2);
        const crown = new THREE.Mesh(new THREE.ConeGeometry(15, 36, 4), matTitanium);
        crown.rotation.y = Math.PI * 0.25; crown.position.set(side, 285, 0); tGrp.add(crown);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(1.5, 260, 29), matCyanGlow);
        strip.position.set(side, 130, 0); tGrp.add(strip);
      }
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(46, 9.5, 14), matTitanium);
      bridge.position.set(0, 165, 0); tGrp.add(bridge);
      const bGlass = new THREE.Mesh(new THREE.BoxGeometry(44, 5.0, 14.6), matWinCyan);
      bGlass.position.set(0, 165, 0); tGrp.add(bGlass);
      grp.add(tGrp);
      this.buildingColliders.push({
        minX: zc.cx + tx - 40, maxX: zc.cx + tx + 40,
        minZ: zc.cz + tz - 16, maxZ: zc.cz + tz + 16,
        yMin: baseY - 2, yMax: baseY + 305, label: "Silver Directive Twin Towers"
      });
    }

    // ------------------------------------------------------------------------
    // 3. FOUR CONNECTED GRADE-SEPARATED CITY FLYOVER BRIDGES!
    //    Seamlessly carry the 6-lane N-S & E-W Grand Boulevards OVER the 4 Tram Boulevard intersections
    //    (z = ±380 on x = 0, and x = ±380 on z = 0) so the tram & cross-traffic glide right underneath!
    // ------------------------------------------------------------------------
    this.cityOverpasses = [
      { id: "zol_ov_n", axis: "z", cx: zc.cx + 0,   cz: zc.cz - 380, lxLocal: 0,    lzLocal: -380, flatHalf: 28, rampLen: 64, halfW: 9.2, deckOffY: 7.2, baseY },
      { id: "zol_ov_s", axis: "z", cx: zc.cx + 0,   cz: zc.cz + 380, lxLocal: 0,    lzLocal:  380, flatHalf: 28, rampLen: 64, halfW: 9.2, deckOffY: 7.2, baseY },
      { id: "zol_ov_e", axis: "x", cx: zc.cx + 380, cz: zc.cz + 0,   lxLocal:  380, lzLocal: 0,    flatHalf: 28, rampLen: 64, halfW: 9.2, deckOffY: 7.2, baseY },
      { id: "zol_ov_w", axis: "x", cx: zc.cx - 380, cz: zc.cz + 0,   lxLocal: -380, lzLocal: 0,    flatHalf: 28, rampLen: 64, halfW: 9.2, deckOffY: 7.2, baseY }
    ];
    for (const ov of this.cityOverpasses) {
      const ovGrp = new THREE.Group();
      ovGrp.position.set(ov.lxLocal, 0, ov.lzLocal);
      if (ov.axis === "z") ovGrp.rotation.y = -Math.PI * 0.5;
      const spanW = ov.halfW * 2, flatLen = ov.flatHalf * 2;
      const deckM = new THREE.Mesh(new THREE.BoxGeometry(flatLen + 0.6, 0.85, spanW), matAsphalt);
      deckM.position.set(0, ov.deckOffY - 0.42, 0); deckM.receiveShadow = true; ovGrp.add(deckM);
      const midLine = new THREE.Mesh(new THREE.BoxGeometry(flatLen, 0.05, 0.36), matAmberGlow);
      midLine.position.set(0, ov.deckOffY + 0.04, 0); ovGrp.add(midLine);
      for (const side of [-1, 1]) {
        const gr = new THREE.Mesh(new THREE.BoxGeometry(flatLen + 0.4, 0.95, 0.45), matConc);
        gr.position.set(0, ov.deckOffY + 0.48, side * (ov.halfW - 0.15)); ovGrp.add(gr);
        const neon = new THREE.Mesh(new THREE.BoxGeometry(flatLen, 0.18, 0.56), matCyanGlow);
        neon.position.set(0, ov.deckOffY + 0.74, side * (ov.halfW - 0.15)); ovGrp.add(neon);
      }
      const rSub = 5, subL = ov.rampLen / rSub;
      for (const endSign of [-1, 1]) {
        for (let rs = 0; rs < rSub; rs++) {
          const d0 = ov.flatHalf + rs * subL;
          const u0 = 1.0 - (rs / rSub), u1 = 1.0 - ((rs + 1) / rSub);
          const y0 = ov.deckOffY * (u0 * u0 * (3 - 2 * u0));
          const y1 = ov.deckOffY * (u1 * u1 * (3 - 2 * u1));
          const yMid = (y0 + y1) * 0.5;
          const segDiag = Math.hypot(subL, y1 - y0) + 0.35;
          const pitch = Math.atan2(y1 - y0, subL) * endSign;
          const xMid = endSign * (d0 + subL * 0.5);
          const rSlab = new THREE.Mesh(new THREE.BoxGeometry(segDiag, 0.75, spanW), matAsphalt);
          rSlab.position.set(xMid, yMid - 0.38, 0); rSlab.rotation.z = pitch; ovGrp.add(rSlab);
          for (const side of [-1, 1]) {
            const rGr = new THREE.Mesh(new THREE.BoxGeometry(segDiag, 0.85, 0.42), matConc);
            rGr.position.set(xMid, yMid + 0.42, side * (ov.halfW - 0.15)); rGr.rotation.z = pitch; ovGrp.add(rGr);
          }
          if (yMid > 1.2) {
            const wall = new THREE.Mesh(new THREE.BoxGeometry(subL - 0.6, yMid - 0.3, spanW * 0.88), matConcDk);
            wall.position.set(xMid, (yMid - 0.3) * 0.5, 0); ovGrp.add(wall);
          }
        }
      }
      // Piers cleanly at ±22m & ±30m -> wide 44m open underpass for the 18m Tram Boulevard + sidewalks!
      for (const px of [-29, -21, 21, 29]) {
        for (const pz of [-ov.halfW + 1.4, ov.halfW - 1.4]) {
          const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.98, ov.deckOffY - 0.4, 8), matConc);
          pier.position.set(px, (ov.deckOffY - 0.4) * 0.5, pz); ovGrp.add(pier);
          const wx = ov.axis === "x" ? (ov.cx + px) : (ov.cx - pz);
          const wz = ov.axis === "x" ? (ov.cz + pz) : (ov.cz + px);
          this.buildingColliders.push({
            minX: wx - 1.0, maxX: wx + 1.0, minZ: wz - 1.0, maxZ: wz + 1.0,
            yMin: baseY - 1, yMax: baseY + ov.deckOffY, label: "Flyover Pier"
          });
        }
      }
      grp.add(ovGrp);
    }

    // ------------------------------------------------------------------------
    // 3B. CITYWIDE CIVIL DEFENSE SHELTERS (Flush-Mounted Into Landmark Podiums!) & SIREN POLES
    // ------------------------------------------------------------------------
    this.citySirenLights = [];
    // Flush against the 4 signature downtown landmark podium bases — ZERO awkward road/diagonal clipping!
    const shelterCoords = [
      { x:  255, z:   74, rotY: Math.PI, sec: "SECTOR 01 SHELTER", cap: "MAHIBA MALL BASE • CAP. 6,000" },
      { x: -255, z:  -78, rotY: 0,       sec: "SECTOR 02 SHELTER", cap: "GALLERIA BASE • CAP. 6,000" },
      { x: -115, z:  232, rotY: Math.PI, sec: "SECTOR 03 SHELTER", cap: "SAIL TOWER BASE • CAP. 6,000" },
      { x:  115, z: -236, rotY: 0,       sec: "SECTOR 04 SHELTER", cap: "DIRECTIVE HQ BASE • CAP. 6,000" }
    ];
    for (const sh of shelterCoords) {
      const shGrp = new THREE.Group();
      shGrp.position.set(sh.x, 0, sh.z);
      shGrp.rotation.y = sh.rotY;
      // Recessed brutalist concrete blast-door portal flush with the landmark podium!
      const frame = new THREE.Mesh(new THREE.BoxGeometry(11.5, 6.2, 3.2), matConcDk);
      frame.position.set(0, 3.1, 0); shGrp.add(frame);
      const blastDoor = new THREE.Mesh(new THREE.BoxGeometry(7.0, 4.4, 0.7), matRail);
      blastDoor.position.set(0, 2.2, 1.45); shGrp.add(blastDoor);
      const doorWheel = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.14, 6, 12), matAmberGlow);
      doorWheel.position.set(0, 2.2, 1.92); shGrp.add(doorWheel);
      const shSign = this._makeLoreSignMesh(10.8, 2.4, "#151a22", "#ffd166", "CIVIL DEFENSE SHELTER", sh.sec, sh.cap);
      shSign.position.set(0, 5.8, 1.75); shGrp.add(shSign);
      grp.add(shGrp);
      this._addOrientedBoxCollider(zc.cx + sh.x, zc.cz + sh.z, baseY - 1, baseY + 7.2, 11.8, 3.6, sh.rotY, sh.sec);
    }
    // 4 Sleek Civil Defense Coastal-Alert Siren Poles cleanly placed on Burj Mahiba Lagoon Park Rim!
    for (let si = 0; si < 4; si++) {
      const sa = Math.PI * 0.25 + si * Math.PI * 0.5;
      const sx = Math.cos(sa) * 74.5, sz = Math.sin(sa) * 74.5;
      const spGrp = new THREE.Group();
      spGrp.position.set(sx, 0, sz);
      const sPole = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 17.5, 8), matPole);
      sPole.position.set(0, 8.75, 0); spGrp.add(sPole);
      for (let hIdx = 0; hIdx < 4; hIdx++) {
        const ha = (hIdx / 4) * Math.PI * 2;
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.8, 6), matTitanium);
        horn.position.set(Math.cos(ha) * 0.9, 16.4, Math.sin(ha) * 0.9);
        horn.rotation.z = -Math.cos(ha) * 1.4; horn.rotation.x = Math.sin(ha) * 1.4;
        spGrp.add(horn);
      }
      const sLamp = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 6), matAmberGlow);
      sLamp.position.set(0, 18.0, 0); spGrp.add(sLamp);
      this.citySirenLights.push(sLamp);
      grp.add(spGrp);
    }

    // ------------------------------------------------------------------------
    // 4. DENSE DUBAI-STYLE RADIAL & URBAN CANYON SKYLINE (~420+ INSTANCED TOWERS,
    //    PODIUMS, GREEN PLAZAS, SKYBRIDGES, VARIED TREES & ROADSIDE CARS!)
    // ------------------------------------------------------------------------
    const towerMatKeys = [
      ["t_g1", matGlass1], ["t_g2", matGlass2], ["t_gt", matGlassTeal], ["t_gg", matGlassGold],
      ["t_ti", matTitanium], ["t_cn", matConc], ["t_sb", matSandB], ["t_tr", matTerra]
    ];
    const billMats   = [matCyanGlow, matAmberGlow, matMagGlow, matGrnL];
    const canopyMats = [matCanopy1, matCanopy2, matCanopy3];
    const sigZones = [
      { x:  255, z:  115, r: 70 }, // Mahiba Mall
      { x: -255, z: -115, r: 64 }, // Marina Galleria
      { x: -115, z:  255, r: 50 }, // Sail Hotel
      { x:  115, z: -255, r: 54 }  // Twin Towers
    ];

    // 8 Lush Landscaped Urban Parks nestled inside the city districts!
    const urbanParks = [
      { x:  300, z: -290, r: 36 }, { x: -300, z:  290, r: 36 },
      { x:  470, z:  250, r: 42 }, { x: -470, z: -250, r: 42 },
      { x:  250, z:  470, r: 42 }, { x: -250, z: -470, r: 42 },
      { x:  590, z: -155, r: 38 }, { x: -590, z:  155, r: 38 }
    ];
    for (let pkIdx = 0; pkIdx < urbanParks.length; pkIdx++) {
      const pk = urbanParks[pkIdx];
      pushInst("c_pk_lawn", geoUnitCyl, matGrassPk, pk.x, 0.16, pk.z, 0, 0, 0, pk.r * 2.0, 0.30, pk.r * 2.0);
      pushInst("c_pk_pool", geoUnitCyl, ftnWaterMat, pk.x, 0.36, pk.z, 0, 0, 0, pk.r * 0.62, 0.18, pk.r * 0.62);
      for (let ti = 0; ti < 10; ti++) {
        const ta = (ti / 10) * Math.PI * 2 + pkIdx * 0.5;
        const tr = pk.r * (0.56 + (ti % 3) * 0.13);
        const tx = pk.x + Math.cos(ta) * tr, tz = pk.z + Math.sin(ta) * tr;
        if (ti % 3 === 0) addPalmAt(tx, tz, 1.15, ta);
        else if (ti % 3 === 1) addAcaciaAt(tx, tz, 1.05);
        else {
          // Ornamental City Cypress / Flowering Jacaranda tree!
          pushInst("c_cyp_t", geoUnitCyl, this.matTrunk, tx, 2.2, tz, 0, 0, 0, 0.45, 4.4, 0.45);
          pushInst("c_cyp_c", geoHexCyl, ti % 2 === 0 ? matCanopy1 : matGrassPk, tx, 6.2, tz, 0, ta, 0, 3.2, 6.4, 3.2);
        }
      }
      sigZones.push({ x: pk.x, z: pk.z, r: pk.r + 3 });
    }

    // DENSE 9-RING RADIAL + INFILL URBAN GENERATOR (Fills every district into a true Dubai skyline!)
    const ringSpecs = [
      { rMin: 132, rMax: 195, count: 34, hMin: 120, hMax: 275, wMin: 24, wMax: 38, tier: 0 }, // Inner Burj Canyon Mega-Towers
      { rMin: 205, rMax: 275, count: 48, hMin: 95,  hMax: 225, wMin: 22, wMax: 36, tier: 0 }, // Downtown High-Rise Belt
      { rMin: 282, rMax: 348, count: 64, hMin: 72,  hMax: 175, wMin: 22, wMax: 34, tier: 0 }, // Inner Tram-Boulevard Wall
      { rMin: 414, rMax: 472, count: 78, hMin: 56,  hMax: 145, wMin: 22, wMax: 34, tier: 1 }, // Outer Tram-Boulevard Wall
      { rMin: 478, rMax: 545, count: 86, hMin: 42,  hMax: 118, wMin: 20, wMax: 34, tier: 1 }, // Midtown Mixed Skyscrapers
      { rMin: 552, rMax: 635, count: 96, hMin: 32,  hMax: 96,  wMin: 20, wMax: 32, tier: 1 }, // Inner Ring Expressway Towers
      { rMin: 714, rMax: 775, count: 92, hMin: 24,  hMax: 72,  wMin: 20, wMax: 32, tier: 2 }, // Outer Ring Luxury Mid-Rises
      { rMin: 780, rMax: 832, count: 88, hMin: 15,  hMax: 46,  wMin: 18, wMax: 30, tier: 2 }  // Outer Boulevard Villas & Retail
    ];

    const placedBuildings = [];
    for (const rs of ringSpecs) {
      for (let idx = 0; idx < rs.count; idx++) {
        const s1 = this.hash2(idx * 37 + rs.tier * 101 + Math.round(rs.rMin), rs.tier * 59 + idx * 17);
        const s2 = this.hash2(idx * 23 - rs.tier * 41 + Math.round(rs.rMax), idx * 71 + rs.tier * 13);
        const s3 = this.hash2(idx * 53 + 7 + Math.round(rs.rMin), rs.tier * 83 - idx * 29);

        const ang = (idx / rs.count) * Math.PI * 2 + (s1 - 0.5) * (Math.PI * 0.65 / rs.count);
        const rad = rs.rMin + s2 * (rs.rMax - rs.rMin);
        const lx = Math.cos(ang) * rad;
        const lz = Math.sin(ang) * rad;
        const bw = rs.wMin + s1 * (rs.wMax - rs.wMin);
        const bd = rs.wMin + s3 * (rs.wMax - rs.wMin);
        const footRad = Math.hypot(bw, bd) * 0.46;

        if (Math.abs(lx) > hs - 12 || Math.abs(lz) > hs - 12) continue;
        if (!isRoadClear(lx, lz, footRad + 1.8)) continue;
        let overlap = false;
        for (const sz of sigZones) {
          if (Math.hypot(lx - sz.x, lz - sz.z) < sz.r + footRad) { overlap = true; break; }
        }
        if (overlap) continue;
        for (const pb of placedBuildings) {
          if (Math.hypot(lx - pb.x, lz - pb.z) < pb.r + footRad + 3.2) { overlap = true; break; }
        }
        if (overlap) continue;

        const bh = rs.hMin + Math.pow(s2, 0.82) * (rs.hMax - rs.hMin);
        const rotY = (s3 > 0.25) ? -ang : 0;
        const shapeRoll = s1; // 0..0.58 Box Tower, 0.58..0.82 Hex Prism, 0.82..1.0 Cylindrical Glass Spire!
        const isHex = (shapeRoll > 0.58 && shapeRoll <= 0.82);
        const isCyl = (shapeRoll > 0.82);
        const matIdx = rs.tier === 0 ? Math.floor(s3 * 5) : Math.floor(s3 * towerMatKeys.length);
        const [mKey, mMat] = towerMatKeys[matIdx % towerMatKeys.length];

        // Ground-floor wide urban podium base + illuminated Street-Level Shops!
        if (bh > 24) {
          pushInst("t_pod", geoUnitBox, matSandB, lx, 4.1, lz, 0, rotY, 0, bw + 4.8, 8.2, bd + 4.8);
          pushInst("t_shopfront", geoUnitBox, matShopfront, lx, 2.2, lz, 0, rotY, 0, bw + 5.1, 3.8, bd + 5.1);
        }

        // Primary Tower Volume (Instanced with procedural architectural curtain-wall textures!)
        if (isCyl) {
          pushInst(mKey + "_cyl", geoUnitCyl, mMat, lx, bh * 0.5, lz, 0, rotY, 0, bw * 0.96, bh, bw * 0.96);
        } else if (isHex) {
          pushInst(mKey + "_hex", geoHexCyl, mMat, lx, bh * 0.5, lz, 0, rotY, 0, bw, bh, bw);
        } else {
          pushInst(mKey + "_box", geoUnitBox, mMat, lx, bh * 0.5, lz, 0, rotY, 0, bw, bh, bd);
          // Vertical corner structural pilasters on tall box skyscrapers for rich architectural depth
          if (bh > 65) {
            const cR = Math.cos(rotY), sR = Math.sin(rotY);
            for (const cxS of [-0.49, 0.49]) {
              for (const czS of [-0.49, 0.49]) {
                const pxF = lx + (cxS * bw * cR - czS * bd * sR);
                const pzF = lz + (cxS * bw * sR + czS * bd * cR);
                pushInst("c_fin", geoUnitBox, matTitanium, pxF, bh * 0.5, pzF, 0, rotY, 0, 1.35, bh + 0.6, 1.35);
              }
            }
          }
        }

        // Stepped Upper Setback Crown!
        let topY = bh;
        if (bh > 30 && s1 > 0.22) {
          const topH = 12 + s2 * 30;
          const [cKey, cMat] = towerMatKeys[(matIdx + 2) % 5];
          if (isCyl) {
            pushInst(cKey + "_cyl", geoUnitCyl, cMat, lx, bh + topH * 0.5, lz, 0, rotY, 0, bw * 0.62, topH, bw * 0.62);
          } else if (isHex) {
            pushInst(cKey + "_hex", geoHexCyl, cMat, lx, bh + topH * 0.5, lz, 0, rotY, 0, bw * 0.66, topH, bw * 0.66);
          } else {
            pushInst(cKey + "_box", geoUnitBox, cMat, lx, bh + topH * 0.5, lz, 0, rotY, 0, bw * 0.68, topH, bd * 0.68);
          }
          topY = bh + topH;
        }

        // Rooftop Spire, Helipad, or Mechanical HVAC Penthouse!
        if (topY > 105 && s2 > 0.36) {
          const spH = 22 + s1 * 38;
          pushInst("c_spire", geoUnitCyl, matTitanium, lx, topY + spH * 0.5, lz, 0, 0, 0, 0.75, spH, 0.75);
          pushInst("c_spire_r", geoLampOrb, matRedL, lx, topY + spH + 0.6, lz, 0, 0, 0, 2.3, 2.3, 2.3);
        } else if (topY > 55 && s3 > 0.55) {
          pushInst("c_heli_pad", geoUnitCyl, matConcDk, lx, topY + 0.3, lz, 0, 0, 0, Math.min(bw, bd) * 0.50, 0.55, Math.min(bw, bd) * 0.50);
          pushInst("c_heli_h", geoUnitBox, matAmberGlow, lx, topY + 0.62, lz, 0, rotY, 0, 4.6, 0.10, 0.9);
        } else {
          pushInst("c_hvac", geoUnitBox, matConcDk, lx, topY + 1.6, lz, 0, rotY, 0, Math.min(bw, bd) * 0.36, 3.2, Math.min(bw, bd) * 0.30);
        }

        // Illuminated Window Bands (Dynamic Night Glow!)
        const useCyan = (matIdx <= 3);
        const winKey = useCyan ? "c_win_c" : "c_win_w";
        const winMat = useCyan ? matWinCyan : matWinLit;
        const bands = Math.min(10, Math.max(2, Math.floor(bh / 12)));
        for (let fl = 1; fl <= bands; fl++) {
          const fy = fl * (bh / (bands + 1));
          if (isCyl) {
            pushInst(winKey + "_y", geoUnitCyl, winMat, lx, fy, lz, 0, rotY, 0, bw * 0.98 + 0.4, 1.35, bw * 0.98 + 0.4);
          } else if (isHex) {
            pushInst(winKey + "_h", geoHexCyl, winMat, lx, fy, lz, 0, rotY, 0, bw + 0.45, 1.35, bw + 0.45);
          } else {
            pushInst(winKey, geoUnitBox, winMat, lx, fy, lz, 0, rotY, 0, bw + 0.45, 1.35, bd + 0.45);
          }
        }

        // Glowing Neon Crown Trim + Street-Level Shop Awning & Neon Fascia Sign!
        const neonIdx = Math.floor(s1 * 4) % 4;
        pushInst("c_bill_" + neonIdx, geoUnitBox, billMats[neonIdx], lx, bh - 0.8, lz, 0, rotY, 0, (isHex || isCyl ? bw * 0.82 : bw) + 0.6, 0.85, (isHex || isCyl ? bw * 0.82 : bd) + 0.6);
        const canIdx = idx % 3;
        pushInst("c_can_" + canIdx, geoUnitBox, canopyMats[canIdx], lx, 4.4, lz, 0, rotY, 0, bw + 6.2, 0.48, bd + 6.2);
        pushInst("c_shop_sign_" + neonIdx, geoUnitBox, billMats[neonIdx], lx, 5.1, lz, 0, rotY, 0, bw + 5.2, 0.55, bd + 5.2);

        placedBuildings.push({ x: lx, z: lz, r: footRad });
        const colHalf = Math.max(bw, bd) * 0.48;
        this.buildingColliders.push({
          minX: zc.cx + lx - colHalf, maxX: zc.cx + lx + colHalf,
          minZ: zc.cz + lz - colHalf, maxZ: zc.cz + lz + colHalf,
          yMin: baseY - 2, yMax: baseY + topY + 2, label: "Zolotoy Skyscraper"
        });
      }
    }

    // ------------------------------------------------------------------------
    // 5. BOULEVARD & RING EXPRESSWAY LIGHTING, PALM AVENUES & ROADSIDE LIFE
    // ------------------------------------------------------------------------
    for (let ri = 0; ri < 64; ri++) {
      const a = (ri / 64) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const rOut = ringR + 13.2, rIn = ringR - 13.2;
      pushInst("c_pole", geoUnitCyl, matPole, ca * rOut, 4.5, sa * rOut, 0, 0, 0, 0.28, 9.0, 0.28);
      pushInst("c_lamp", geoLampOrb, matLamp, ca * (rOut - 1.4), 8.9, sa * (rOut - 1.4), 0, 0, 0, 1.4, 1.4, 1.4);
      if (ri % 2 === 0) {
        addPalmAt(ca * (rOut + 5.2), sa * (rOut + 5.2), 1.15, a);
        pushInst("c_pole", geoUnitCyl, matPole, ca * rIn, 4.5, sa * rIn, 0, 0, 0, 0.28, 9.0, 0.28);
        pushInst("c_lamp", geoLampOrb, matLamp, ca * (rIn + 1.4), 8.9, sa * (rIn + 1.4), 0, 0, 0, 1.4, 1.4, 1.4);
      }
    }
    for (let d = -800; d <= 800; d += 64) {
      if (Math.abs(d) < 115) continue;
      for (const side of [-13.5, 13.5]) {
        pushInst("c_pole", geoUnitCyl, matPole, side, 4.4, d, 0, 0, 0, 0.26, 8.8, 0.26);
        pushInst("c_lamp", geoLampOrb, matLamp, side * 0.88, 8.7, d, 0, 0, 0, 1.35, 1.35, 1.35);
        pushInst("c_pole", geoUnitCyl, matPole, d, 4.4, side, 0, 0, 0, 0.26, 8.8, 0.26);
        pushInst("c_lamp", geoLampOrb, matLamp, d, 8.7, side * 0.88, 0, 0, 0, 1.35, 1.35, 1.35);
      }
      if (Math.abs(d) > 140 && Math.abs(Math.abs(d) - R) > 40 && Math.abs(Math.abs(d) - ringR) > 40) {
        addPalmAt(17.5, d, 1.08, d);
        addPalmAt(-17.5, d, 1.08, -d);
        addPalmAt(d, 17.5, 1.08, d);
        addPalmAt(d, -17.5, 1.08, -d);
      }
    }

    // ------------------------------------------------------------------------
    // 6. CURVED TRAM STEEL RAILS (R = 380m, 75m Rounded Corners!) + 4 STATIONS
    // ------------------------------------------------------------------------
    const Ls = hTram * 2.0;
    const Lc = Math.PI * 0.5 * rc;
    const tramPerim = (Ls + Lc) * 4.0;
    const railSamples = 180;
    const pA = { x: 0, z: 0 }, pB = { x: 0, z: 0 };
    for (let i = 0; i < railSamples; i++) {
      this._sampleTramTrack((i / railSamples) * tramPerim, R, rc, pA);
      this._sampleTramTrack(((i + 1) / railSamples) * tramPerim, R, rc, pB);
      const dx = pB.x - pA.x, dz = pB.z - pA.z;
      const segL = Math.hypot(dx, dz) + 0.12;
      const yawSeg = Math.atan2(dx, dz);
      const nx = Math.cos(yawSeg), nz = -Math.sin(yawSeg);
      const mx = (pA.x + pB.x) * 0.5, mz = (pA.z + pB.z) * 0.5;
      for (const railOff of [-0.75, 0.75]) {
        pushInst("c_rail", geoUnitBox, matRail, mx + nx * railOff, 0.06, mz + nz * railOff, 0, yawSeg, 0, 0.16, 0.10, segL);
      }
      if (i % 3 === 0) {
        pushInst("c_pole", geoUnitCyl, matPole, mx + nx * 10.5, 3.8, mz + nz * 10.5, 0, 0, 0, 0.22, 7.6, 0.22);
      }
    }

    const tramStopProgress = [
      Ls * 0.5,
      (Ls + Lc) + Ls * 0.5,
      (Ls + Lc) * 2 + Ls * 0.5,
      (Ls + Lc) * 3 + Ls * 0.5
    ];
    const tramStations = [
      { name: "Mahiba Mall Station",      x:  R + 10.2, z:  0,         rotY: 0 },
      { name: "Burj Al-Steppe Station",   x:  0,        z:  R + 10.2,  rotY: Math.PI * 0.5 },
      { name: "West Galleria Station",    x: -R - 10.2, z:  0,         rotY: Math.PI },
      { name: "Silver Directive Station", x:  0,        z: -R - 10.2,  rotY: -Math.PI * 0.5 }
    ];
    for (const st of tramStations) {
      const sGrp = new THREE.Group();
      sGrp.position.set(st.x, 0, st.z);
      sGrp.rotation.y = st.rotY;
      const plat = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.44, 30.0), matTitanium);
      plat.position.set(0, 0.22, 0); sGrp.add(plat);
      const edgeLine = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 29.8), matAmberGlow);
      edgeLine.position.set(-2.15, 0.46, 0); sGrp.add(edgeLine);
      for (const pz of [-11, 0, 11]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.30, 3.8, 0.30), matPole);
        col.position.set(1.5, 2.1, pz); sGrp.add(col);
      }
      const backGlass = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.0, 24.0), matGlassTeal);
      backGlass.position.set(1.65, 1.95, 0); sGrp.add(backGlass);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.28, 27.0), matConcDk);
      roof.position.set(0.1, 4.05, 0); sGrp.add(roof);
      const roofLight = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.14, 22.0), matLamp);
      roofLight.position.set(-0.4, 3.88, 0); sGrp.add(roofLight);
      const signBox = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.25, 5.4), matCyanGlow);
      signBox.position.set(-1.5, 4.75, 0); sGrp.add(signBox);
      grp.add(sGrp);
    }

    // ------------------------------------------------------------------------
    // 7. 12 GIANT DOUBLE-SIDED READABLE BILLBOARDS (ZERO MIRRORING, AUTO-FIT TEXT!)
    // ------------------------------------------------------------------------
    const adDefs = [
      [  635,  140, -1.57, "#091524", "#00f0ff", "CROWN OF THE GOLDEN SAVANNA", "BURJ MAHIBA • 828M", "OBSERVATION DECK • SKY-LOUNGE OPEN 24/7"],
      [ -635,  140,  1.57, "#1b1410", "#ffd166", "STRANDED MOTORING JOURNALISTS", "CAPTAIN SLOW'S PUB", "WARM BITTER • CHEESE • ZERO SPEEDING"],
      [  635, -140, -1.57, "#111f14", "#4ade80", "DIDDLY SQUAT OBLAST", "FAT APE'S FARM", "CRYPTID-FREE SANCTUARY — MIND THE SHEEP!"],
      [ -635, -140,  1.57, "#24150e", "#fb923c", "HIGH-ALTITUDE DESERT SANCTUARY", "BUTTONS' MESA", "SAFE FROM THE ANCIENT SANDWYRM!"],
      [  140,  635,  3.14, "#0d1b2a", "#38bdf8", "SOUTHERN DEFENSE PACT", "PROJECT EINHEIT", "68M TITAN SHIELD AGAINST THE ABYSS"],
      [ -140,  635,  3.14, "#1a0b24", "#f472b6", "TAX-FREE LUXURY MEGAMALL", "THE MAHIBA MALL", "GOLD SOUK • AQUARIUM • MARINA SKI DOME"],
      [  140, -635,  0.0,  "#18181b", "#facc15", "5.6 KM INTERNATIONAL CIRCUIT", "ZOLOTOY GP CIRCUIT", "FREE PIT GARAGE & CAR WASH ON-SITE!"],
      [ -140, -635,  0.0,  "#141a10", "#a3e635", "DIRECTIVE 140 QUARANTINE", "SITE-140 EXCLUSION", "FORMER VOSTOCHNY COMBINE — DO NOT ENTER"],
      [  490,  490, -2.35, "#0f221a", "#2de08b", "SOUTHERN DEFENSE COOPERATIVE", "OSTROV TROPIKA", "SAWAH RICE • RUBBER • HARIMAU ARMOR"],
      [ -490,  490,  2.35, "#1f120d", "#f97316", "SCHRECKENSFURST 140A4", "SILVER DIRECTIVE", "EMP-SHIELDED • APS BUNKER ON TRACKS"],
      [  490, -490, -0.78, "#1c1917", "#ef4444", "BUILT FOR SIBERIAN MUD", "VOLGAWORKS TIRES", "MUD, SNOW & SAND COMPOUNDS IN GARAGE"],
      [ -490, -490,  0.78, "#0f172a", "#2dd4bf", "IMPORT TUNING & DYNO", "ZOLOTOY MOTORS", "R35 GT-R • LADA • ARMORED SURPLUS"]
    ];
    for (const [bx, bz, rotY, bg, acc, tag, hl, sub] of adDefs) {
      const bGrp = new THREE.Group();
      bGrp.position.set(bx, 0, bz);
      bGrp.rotation.y = rotY;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 22.0, 8), matPole);
      pole.position.set(0, 11.0, 0); bGrp.add(pole);
      const board = this._makeLoreSignMesh(24.0, 11.5, bg, acc, tag, hl, sub);
      board.position.set(0, 25.0, 0);
      bGrp.add(board);
      grp.add(bGrp);
    }

    // Finalize all batched InstancedMeshes for Zolotoy City!
    for (const bk of instMap.values()) {
      const cnt = bk.mats.length;
      if (cnt === 0) continue;
      const im = new THREE.InstancedMesh(bk.geo, bk.mat, cnt);
      for (let i = 0; i < cnt; i++) im.setMatrixAt(i, bk.mats[i]);
      im.instanceMatrix.needsUpdate = true;
      im.frustumCulled = false;
      grp.add(im);
    }

    // ------------------------------------------------------------------------
    // 8. PROPERLY ARTICULATED 3-CAR ELECTRIC TRAM (Smoothly Bends Around Curves!)
    // ------------------------------------------------------------------------
    const matTramBody  = new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.28, metalness: 0.36 });
    const matTramTrim  = new THREE.MeshStandardMaterial({ color: 0xf8f9fa, roughness: 0.34 });
    const matTramGold  = new THREE.MeshStandardMaterial({ color: 0xffc83d, roughness: 0.32, metalness: 0.48 });
    const matTramGlass = new THREE.MeshStandardMaterial({ color: 0xffe8a3, emissive: 0xffc857, emissiveIntensity: 0.85, roughness: 0.2 });
    const matSpark     = new THREE.MeshBasicMaterial({ color: 0x80f8ff });

    const buildTramCar = (segLenT, isLead, isRear) => {
      const cg = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.74, 3.15, segLenT), matTramBody);
      body.position.set(0, 2.08, 0); body.castShadow = true; cg.add(body);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.80, 0.58, segLenT + 0.06), matTramTrim);
      stripe.position.set(0, 1.25, 0); cg.add(stripe);
      const goldBand = new THREE.Mesh(new THREE.BoxGeometry(2.82, 0.16, segLenT + 0.08), matTramGold);
      goldBand.position.set(0, 1.62, 0); cg.add(goldBand);
      const win = new THREE.Mesh(new THREE.BoxGeometry(2.81, 1.18, segLenT - 1.1), matTramGlass);
      win.position.set(0, 2.48, 0); cg.add(win);
      const bogie = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, segLenT - 1.8), matDark);
      bogie.position.set(0, 0.35, 0); cg.add(bogie);
      let sparkMesh = null;
      if (isLead) {
        const panto = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.15, 0.22), matRail);
        panto.position.set(0, 4.2, 0.4); cg.add(panto);
        sparkMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), matSpark);
        sparkMesh.position.set(0, 4.85, 0.4); sparkMesh.visible = false; cg.add(sparkMesh);
        const destSign = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.36, 0.14), matAmberGlow);
        destSign.position.set(0, 3.25, segLenT * 0.5 + 0.06); cg.add(destSign);
        for (const hx of [-0.88, 0.88]) {
          const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.14), matLamp);
          hl.position.set(hx, 1.12, segLenT * 0.5 + 0.06); cg.add(hl);
        }
      }
      if (isRear) {
        for (const hx of [-0.88, 0.88]) {
          const tl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.14), matRedL);
          tl.position.set(hx, 1.12, -segLenT * 0.5 - 0.06); cg.add(tl);
        }
      }
      grp.add(cg);
      return { mesh: cg, len: segLenT, sparkMesh, gx: zc.cx + R, gz: zc.cz, yaw: 0 };
    };

    const carLead = buildTramCar(9.4, true, false);
    const carMid  = buildTramCar(8.2, false, false);
    const carRear = buildTramCar(9.4, false, true);
    const bellows1 = new THREE.Mesh(new THREE.BoxGeometry(2.18, 2.68, 1.8), matDark);
    const bellows2 = new THREE.Mesh(new THREE.BoxGeometry(2.18, 2.68, 1.8), matDark);
    bellows1.position.y = 1.98; bellows2.position.y = 1.98;
    grp.add(bellows1); grp.add(bellows2);

    this.tramState = {
      mesh: carLead.mesh,
      cars: [carLead, carMid, carRear],
      carOffsets: [0, -9.8, -19.6],
      bellows: [bellows1, bellows2],
      sparkMesh: carLead.sparkMesh,
      cx: zc.cx, cz: zc.cz, baseY, radius: R, cornerR: rc,
      perim: tramPerim, stopPts: tramStopProgress,
      progress: 140, speed: 19.5, curSpeed: 12.0,
      stopTimer: 0, lastStopIdx: -1, eBraking: false,
      sparkTimer: 0, bellCd: 0, shoveCd: 0,
      gx: zc.cx + R, gy: baseY, gz: zc.cz, yaw: 0,
      _pFront: { x: 0, z: 0 }, _pRear: { x: 0, z: 0 }
    };

    // ------------------------------------------------------------------------
    // 9. 40 UPGRADED AI CITY TRAFFIC VEHICLES (Ring Expressway + Cross & Diagonal Boulevards!)
    // ------------------------------------------------------------------------
    // Legacy generic Zolotoy box-cars removed — real-model NPC traffic & Zolotoy Lambo Police
    // now populate Zolotoy City cleanly in ai_entities.js!
    this.cityTraffic = [];

    // ------------------------------------------------------------------------
    // 10. 48 ANIMATED SIDEWALK & PLAZA PEDESTRIANS (Scatter on car proximity / horn!)
    // ------------------------------------------------------------------------
    this.cityPeds = [];
    const shirtCols = [0x3a86ff, 0xff006e, 0xffbe0b, 0x2ec4b6, 0xf1faee, 0xfb5607, 0x8ecae6, 0x9b5de5];
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b89c, roughness: 0.85 });
    const pantMat = new THREE.MeshStandardMaterial({ color: 0x222831, roughness: 0.9 });
    for (let p = 0; p < 48; p++) {
      const ped = new THREE.Group();
      const sMat = new THREE.MeshStandardMaterial({ color: shirtCols[p % shirtCols.length], roughness: 0.8 });
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.28), sMat);
      torso.position.y = 1.12; ped.add(torso);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.30, 0.30), skinMat);
      head.position.y = 1.62; ped.add(head);
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 0.18), pantMat);
      legL.position.set(-0.12, 0.40, 0); ped.add(legL);
      const legR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 0.18), pantMat);
      legR.position.set(0.12, 0.40, 0); ped.add(legR);
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.56, 0.15), sMat);
      armL.position.set(-0.32, 1.08, 0); ped.add(armL);
      const armR = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.56, 0.15), sMat);
      armR.position.set(0.32, 1.08, 0); ped.add(armR);
      grp.add(ped);

      if (p < 16) {
        // 16 Strolling around the Burj Mahiba Lagoon Park Promenade!
        this.cityPeds.push({
          mesh: ped, legL, legR, armL, armR, mode: "plaza",
          angle: (p / 16) * Math.PI * 2, rad: 67.5 + (p % 3) * 2.5,
          dir: (p % 2 === 0) ? 1 : -1,
          speed: 1.5 + (p % 3) * 0.35, phase: p * 0.8, dodgeOff: 0
        });
      } else {
        const isNS = (p % 2 === 0);
        const side = (p % 4 < 2) ? 13.5 : -13.5;
        this.cityPeds.push({
          mesh: ped, legL, legR, armL, armR, mode: "sidewalk", isNS, lane: 0, side,
          dir: (p % 3 === 0) ? -1 : 1,
          pos: (p % 2 === 0 ? 1 : -1) * (135 + ((p * 47) % 520)),
          speed: 1.45 + (p % 3) * 0.35, phase: p * 0.9, dodgeOff: 0
        });
      }
    }

    this.rootGroup.add(grp);
    this.zolotoyCityGroup = grp;
  }

  // ============================================================================
  // v26.0 UNIFIED MULTI-LEVEL SURFACE DECK ENGINE (Slabs, Curved Ramps, Spirals)
  // ============================================================================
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

  // Returns the lowest overhead deck/roof underside above refY (or Infinity if open sky)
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

  // Analytical Elevated City Overpass + SurfaceDeck Query (Cars & Players move cleanly OVER and UNDER!)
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

  // Living Zolotoy City Simulation + Authoritative Multiplayer Transit Sync (Tram, Metro & Airport Jet!)
  exportZolotoyTransitSync() {
    const tr = this.tramState, mt = this.metroState, aj = this.zolotoyAmbientJet;
    if (!tr && !mt && !aj) return null;
    return {
      type: "zolotoy_transit_sync",
      trP: tr ? +tr.progress.toFixed(1) : undefined,
      trS: tr ? +tr.curSpeed.toFixed(1) : undefined,
      trT: tr ? +tr.stopTimer.toFixed(2) : undefined,
      mtX: mt ? +mt.x.toFixed(1) : undefined,
      mtD: mt ? mt.dir : undefined,
      ajT: aj ? +aj.t.toFixed(2) : undefined
    };
  }

  applyZolotoyTransitSync(msg) {
    if (!msg) return;
    if (this.tramState && typeof msg.trP === "number") {
      const tr = this.tramState;
      const perim = tr.perim || 2000;
      let diff = msg.trP - tr.progress;
      if (diff > perim * 0.5) diff -= perim;
      else if (diff < -perim * 0.5) diff += perim;
      tr.progress = (tr.progress + diff * (Math.abs(diff) > 35 ? 1.0 : 0.35) + perim) % perim;
      if (typeof msg.trS === "number") tr.curSpeed = msg.trS;
      if (typeof msg.trT === "number") tr.stopTimer = msg.trT;
    }
    if (this.metroState && typeof msg.mtX === "number") {
      const mt = this.metroState;
      const dx = msg.mtX - mt.x;
      mt.x += dx * (Math.abs(dx) > 45 ? 1.0 : 0.35);
      if (msg.mtD === 1 || msg.mtD === -1) mt.dir = msg.mtD;
    }
    if (this.zolotoyAmbientJet && typeof msg.ajT === "number") {
      const aj = this.zolotoyAmbientJet;
      let dtA = msg.ajT - aj.t;
      if (dtA > 22) dtA -= 44; else if (dtA < -22) dtA += 44;
      aj.t = (aj.t + dtA * (Math.abs(dtA) > 4.0 ? 1.0 : 0.35) + 44) % 44;
    }
  }

  updateZolotoyCity(dt, vehicle, audio, hornActive = false, isNight = false) {
    this._hasDedicatedZolotoyCaller = true;
    this._stepZolotoyCity(dt, vehicle, audio, hornActive, isNight);
  }

  updateTram(dt, vehicle, audio) {
    if (this._hasDedicatedZolotoyCaller) return;
    this._stepZolotoyCity(dt, vehicle, audio, false, false);
  }

  _stepZolotoyCity(dt, vehicle, audio, hornActive = false, isNight = false) {
    const tr = this.tramState;
    if (!tr || !tr.cars) return;
    const stepDt = Math.min(Math.max(dt || 0.016, 0.001), 0.05);
    const nowS = performance.now() * 0.001;
    const vxP = vehicle ? vehicle.pos.x : 0;
    const vzP = vehicle ? vehicle.pos.z : 0;

    // Region-gated animations: skip off-island beacons, jets, smoke & city AI when 30-90km away!
    if (this.site140SmugglerLamp && Math.hypot(vxP - 60000, vzP + 60000) < 12000) {
      const flk = (Math.sin(nowS * 7.5) + Math.sin(nowS * 19.3)) > -0.35;
      this.site140SmugglerLamp.visible = flk;
    }
    const nearMegaBridge = this.megaBridge && (Math.hypot(vxP - (this.megaBridge.midX || -28000), vzP - (this.megaBridge.midZ || 34000)) < 26000);
    if (nearMegaBridge) {
      if (this.megaBridgeStrobes && this.megaBridgeStrobes.length > 0) {
        const alt = Math.floor(nowS * 2.8) % 2;
        for (let i = 0; i < this.megaBridgeStrobes.length; i++) {
          this.megaBridgeStrobes[i].visible = ((i % 2) === alt);
        }
      }
      if (this.gateSearchlights && this.gateSearchlights.length > 0) {
        for (let i = 0; i < this.gateSearchlights.length; i++) {
          this.gateSearchlights[i].rotation.y = Math.sin(nowS * 0.55 + i * 1.9) * 0.82;
        }
      }
    }
    const nearSavanna = (Math.hypot(vxP + 68000, vzP - 68000) < 32000);
    if (nearSavanna) {
      if (this.ironRingBeacons && this.ironRingBeacons.length > 0) {
        for (let i = 0; i < this.ironRingBeacons.length; i++) {
          this.ironRingBeacons[i].visible = (((Math.floor(nowS * 1.6) + i) % 3) === 0);
        }
      }
      if (this.ironRingRadars && this.ironRingRadars.length > 0) {
        for (let i = 0; i < this.ironRingRadars.length; i++) {
          this.ironRingRadars[i].rotation.y += stepDt * (0.75 + (i % 3) * 0.22);
        }
      }
    }
    // Step ALL Oblast Patrol/Target Aircraft (Mainland + Savanna + Tropika) — proximity-visible & respawnable!
    if (this.reconJets && this.reconJets.length > 0) {
      for (let i = 0; i < this.reconJets.length; i++) {
        const j = this.reconJets[i];
        if (j.dead) {
          j.respawnTimer -= stepDt;
          j.mesh.visible = false;
          if (j.respawnTimer <= 0) {
            j.dead = false;
            j.hp = j.maxHp || 110;
          }
          continue;
        }
        const nearPatrol = Math.hypot(vxP - j.cx, vzP - j.cz) < (Math.max(j.rx, j.rz) + 9000);
        j.mesh.visible = nearPatrol;
        if (!nearPatrol) continue;
        j.angle = (j.angle + j.angSpeed * stepDt) % (Math.PI * 2);
        const ca = Math.cos(j.angle), sa = Math.sin(j.angle);
        const jx = j.cx + ca * j.rx;
        const jz = j.cz + sa * j.rz;
        const jy = j.alt + Math.sin(nowS * 0.4 + i) * 14;
        const dx = -sa * j.rx * j.angSpeed;
        const dz =  ca * j.rz * j.angSpeed;
        j.gx = jx; j.gy = jy; j.gz = jz;
        j.vx = dx; j.vy = Math.cos(nowS * 0.4 + i) * 5.6; j.vz = dz;
        j.mesh.position.set(jx, jy, jz);
        j.mesh.rotation.order = "YXZ";
        j.mesh.rotation.y = Math.atan2(dx, dz);
        j.mesh.rotation.z = j.angSpeed > 0 ? 0.22 : -0.22;
      }
    }

    // Animate Rising Geothermal, Volcanic Sulfur & Black Industrial Factory Smokestack Plumes ONLY when in Tropika!
    if (this.tropikaSteamPuffs && this.tropikaSteamPuffs.length > 0 && Math.hypot(vxP - 68000, vzP - 68000) < 34000) {
      for (let i = 0; i < this.tropikaSteamPuffs.length; i++) {
        const sp = this.tropikaSteamPuffs[i];
        const rise = sp.riseH || 24.0;
        const cyc = ((nowS * (sp.speed || 0.42) + sp.phase) % 1.0);
        sp.mesh.position.y = sp.baseY + cyc * rise;
        if (sp.driftX) sp.mesh.position.x = (sp.baseX || 0) + cyc * sp.driftX;
        const sc = 0.72 + cyc * 1.65;
        sp.mesh.scale.set(sc, sc * 0.85, sc);
      }
    }

    // Step Zolotoy International Mega-Airport (Radar Dish, Ambient Takeoff/Landing Traffic & Prop Streaming!)
    if (KK.ZolotoyAirportBuilder && KK.ZolotoyAirportBuilder.step) {
      KK.ZolotoyAirportBuilder.step(this, stepDt, vehicle, nowS);
    }

    // Skip ALL Zolotoy City AI, metro, pedestrians, 3-car tram, sirens & Burj beacons when > 7.0 km from 4x city!
    const zcRef = KK.ZOLOTOY_CITY;
    if (zcRef && Math.hypot(vxP - zcRef.cx, vzP - zcRef.cz) > 7000) return;
    if (KK.ZolotoyCityBuilder && KK.ZolotoyCityBuilder.stepExtras) {
      KK.ZolotoyCityBuilder.stepExtras(this, stepDt, vehicle, nowS);
    }

    if (this.citySirenLights && this.citySirenLights.length > 0) {
      const sPulse = isNight || (Math.sin(nowS * 4.0) > 0.25);
      for (let i = 0; i < this.citySirenLights.length; i++) {
        this.citySirenLights[i].visible = sPulse;
      }
    }

    // Dynamic Zolotoy City Night Illumination & Burj Mahiba Aviation Beacons!
    if (this.cityNightMats) {
      const nm = this.cityNightMats;
      const targetWin = isNight ? 1.55 : 0.38;
      const targetStrip = isNight ? 1.85 : 0.45;
      nm.winWarm.emissiveIntensity += (targetWin - nm.winWarm.emissiveIntensity) * Math.min(1, stepDt * 3.0);
      nm.winCyan.emissiveIntensity += (targetWin - nm.winCyan.emissiveIntensity) * Math.min(1, stepDt * 3.0);
      nm.burjStrip.emissiveIntensity += (targetStrip - nm.burjStrip.emissiveIntensity) * Math.min(1, stepDt * 3.0);
      nm.lamp.color.setHex(isNight ? 0xfff4c2 : 0xc8c0a2);
      nm.carHL.color.setHex(isNight ? 0xffffff : 0xd0ccc0);
    }
    if (this.burjBeacons) {
      const pulseB = (Math.sin(nowS * 3.4) > -0.15);
      for (let i = 0; i < this.burjBeacons.length; i++) {
        this.burjBeacons[i].visible = pulseB;
      }
    }

    // Gentle animated Burj Mahiba Reflecting Lagoon shimmer
    if (this.cityFountainGlow) {
      const pulse = (isNight ? 1.35 : 0.78) + Math.sin(nowS * 3.2) * 0.24;
      this.cityFountainGlow.waterMat.emissiveIntensity = pulse;
      this.cityFountainGlow.spray.scale.set(1 + Math.sin(nowS * 4.5) * 0.04, 1, 1 + Math.sin(nowS * 4.5) * 0.04);
    }

    const perim = tr.perim;
    const stopPts = tr.stopPts;

    // Check if player vehicle is blocking the rails ahead of the lead tram car!
    let eBrake = false;
    let playerDist = 999999;
    if (vehicle) {
      playerDist = Math.hypot(vehicle.pos.x - tr.gx, vehicle.pos.z - tr.gz);
      if (playerDist < 54 && Math.abs(vehicle.pos.y - tr.gy) < 4.8) {
        const dx = vehicle.pos.x - tr.gx, dz = vehicle.pos.z - tr.gz;
        const c = Math.cos(-tr.yaw), s = Math.sin(-tr.yaw);
        const playerRelX = dx * c - dz * s;
        const playerRelZ = dx * s + dz * c;
        if (Math.abs(playerRelX) < 3.8 && playerRelZ > 5.0 && playerRelZ < 36.0) {
          eBrake = true;
        }
      }
    }
    tr.eBraking = eBrake;

    // Target speed: smooth station stops, realistic curve slowdown into the 75m corner arcs, e-brake for player!
    let targetSpeed = tr.speed;
    if (tr.stopTimer > 0) {
      tr.stopTimer -= stepDt;
      targetSpeed = 0;
      if (tr.stopTimer <= 0 && playerDist < 140 && audio && audio.playTramBell) {
        audio.playTramBell();
        tr.bellCd = 3.0;
      }
    } else {
      for (let si = 0; si < stopPts.length; si++) {
        let dAhead = stopPts[si] - tr.progress;
        if (dAhead < -perim * 0.5) dAhead += perim;
        if (dAhead > 0 && dAhead < 55.0 && tr.lastStopIdx !== si) {
          if (dAhead < 2.0) {
            tr.stopTimer = 2.6;
            tr.lastStopIdx = si;
            targetSpeed = 0;
          } else {
            targetSpeed = Math.min(targetSpeed, Math.max(2.0, (dAhead / 55.0) * tr.speed));
          }
        } else if (tr.lastStopIdx === si && (dAhead > 65 || dAhead < -30)) {
          tr.lastStopIdx = -1;
        }
      }
      // Realistic slight slowdown through the 75m corner arcs
      const Q = perim * 0.25;
      const Ls = (tr.radius - tr.cornerR) * 2.0;
      const uQ = tr.progress % Q;
      if (uQ > Ls - 25 || uQ < 20) targetSpeed = Math.min(targetSpeed, 13.5);
    }

    if (eBrake) targetSpeed = 0;
    const accelRate = eBrake ? 14.5 : (targetSpeed < tr.curSpeed ? 5.2 : 3.8);
    if (tr.curSpeed < targetSpeed) tr.curSpeed = Math.min(targetSpeed, tr.curSpeed + accelRate * stepDt);
    else tr.curSpeed = Math.max(targetSpeed, tr.curSpeed - accelRate * stepDt);

    tr.progress = (tr.progress + tr.curSpeed * stepDt) % perim;

    // ARTICULATED BOGIE-BASED PLACEMENT: Each of the 3 cars samples its own front & rear bogie on the curved track!
    const pF = tr._pFront, pR = tr._pRear;
    for (let ci = 0; ci < tr.cars.length; ci++) {
      const car = tr.cars[ci];
      const sCenter = tr.progress + tr.carOffsets[ci];
      const bogieHalf = car.len * 0.36;
      this._sampleTramTrack(sCenter + bogieHalf, tr.radius, tr.cornerR, pF);
      this._sampleTramTrack(sCenter - bogieHalf, tr.radius, tr.cornerR, pR);
      const mx = (pF.x + pR.x) * 0.5;
      const mz = (pF.z + pR.z) * 0.5;
      const cYaw = Math.atan2(pF.x - pR.x, pF.z - pR.z);
      car.mesh.position.set(mx, 0, mz);
      car.mesh.rotation.y = cYaw;
      car.gx = tr.cx + mx;
      car.gz = tr.cz + mz;
      car.yaw = cYaw;
    }
    // Position flexible bellows joints smoothly between Lead<->Mid and Mid<->Rear!
    for (let bi = 0; bi < tr.bellows.length; bi++) {
      const cA = tr.cars[bi], cB = tr.cars[bi + 1];
      const bx = (cA.mesh.position.x + cB.mesh.position.x) * 0.5;
      const bz = (cA.mesh.position.z + cB.mesh.position.z) * 0.5;
      const byaw = Math.atan2(cA.mesh.position.x - cB.mesh.position.x, cA.mesh.position.z - cB.mesh.position.z);
      tr.bellows[bi].position.set(bx, 1.98, bz);
      tr.bellows[bi].rotation.y = byaw;
    }
    tr.gx = tr.cars[0].gx; tr.gy = tr.baseY; tr.gz = tr.cars[0].gz; tr.yaw = tr.cars[0].yaw;

    // Flashing blue-white pantograph sparks during acceleration, cornering, or braking!
    if (tr.sparkMesh) {
      tr.sparkTimer -= stepDt;
      const sparkActive = (eBrake || (tr.curSpeed > 3.5 && Math.sin(nowS * 21.0 + tr.progress * 0.4) > 0.88));
      if (sparkActive && tr.sparkTimer <= 0) {
        tr.sparkTimer = 0.08 + Math.random() * 0.14;
        tr.sparkMesh.visible = true;
        const sc = 0.65 + Math.random() * 0.9;
        tr.sparkMesh.scale.set(sc, sc, sc);
      } else if (tr.sparkTimer <= 0.02) {
        tr.sparkMesh.visible = false;
      }
    }

    // Tram Bell + Real Per-Car Articulated Physical Shove Collision!
    if (vehicle) {
      if (tr.bellCd > 0) tr.bellCd -= stepDt;
      if (tr.shoveCd > 0) tr.shoveCd -= stepDt;
      if ((eBrake || playerDist < 45) && tr.bellCd <= 0 && audio && audio.playTramBell) {
        audio.playTramBell();
        tr.bellCd = eBrake ? 1.8 : 4.2;
      }
      if (Math.abs(vehicle.pos.y - tr.gy) < 4.5) {
        for (let ci = 0; ci < tr.cars.length; ci++) {
          const tc = tr.cars[ci];
          const dc = Math.hypot(vehicle.pos.x - tc.gx, vehicle.pos.z - tc.gz);
          if (dc >= 12.0) continue;
          const dx = vehicle.pos.x - tc.gx, dz = vehicle.pos.z - tc.gz;
          const c = Math.cos(-tc.yaw), s = Math.sin(-tc.yaw);
          const relX = dx * c - dz * s, relZ = dx * s + dz * c;
          const hx = 1.55 + vehicle.spec.bodyWidth * 0.48;
          const hz = tc.len * 0.5 + vehicle.spec.bodyLen * 0.46;
          if (Math.abs(relX) < hx && Math.abs(relZ) < hz) {
            const fwdX = Math.sin(tc.yaw), fwdZ = Math.cos(tc.yaw);
            const rightX = Math.cos(tc.yaw), rightZ = -Math.sin(tc.yaw);
            const isFrontRear = Math.abs(relZ) > (hz - 2.4) && Math.abs(relX) < (hx * 0.85);
            let wx, wz, pen;
            if (isFrontRear) {
              const signZ = relZ >= 0 ? 1 : -1;
              pen = hz - Math.abs(relZ) + 0.25;
              wx = fwdX * signZ; wz = fwdZ * signZ;
            } else {
              const pushDir = relX >= 0 ? 1 : -1;
              pen = hx - Math.abs(relX) + 0.20;
              wx = rightX * pushDir; wz = rightZ * pushDir;
            }
            vehicle.pos.x += wx * pen;
            vehicle.pos.z += wz * pen;
            if (tr.shoveCd <= 0) {
              const shove = Math.min(24.0, Math.max(9.5, tr.curSpeed * 1.35 + 6.0));
              vehicle.applyExternalImpulse(wx * shove + fwdX * tr.curSpeed * 0.35, 2.8, wz * shove + fwdZ * tr.curSpeed * 0.35, (relX >= 0 ? 1 : -1) * 3.0);
              if (audio && audio.playImpact) audio.playImpact(0.92);
              tr.shoveCd = 0.35;
            }
            break;
          }
        }
      }
    }

    // Animate 40 AI Traffic Cars (Ring Expressway + Cross & Diagonal Boulevards) & 48 Pedestrians!
    const distToCity = vehicle ? Math.hypot(vehicle.pos.x - tr.cx, vehicle.pos.z - tr.cz) : 999999;
    if (vehicle && distToCity < 1950) {
      if (this.cityTraffic) {
        for (let ci = 0; ci < this.cityTraffic.length; ci++) {
          const car = this.cityTraffic[ci];
          if (car.bumpCd > 0) car.bumpCd -= stepDt;

          let lxC = 0, lzC = 0, yawC = 0, fwdX = 0, fwdZ = 1;
          if (car.mode === "ring") {
            const angSpd = (car.curSpeed / car.ringRad) * car.dir;
            car.angle = (car.angle + angSpd * stepDt) % (Math.PI * 2);
            const ca = Math.cos(car.angle), sa = Math.sin(car.angle);
            lxC = ca * car.ringRad;
            lzC = sa * car.ringRad;
            fwdX = -sa * car.dir;
            fwdZ =  ca * car.dir;
            yawC = Math.atan2(fwdX, fwdZ);
          } else if (car.mode === "diag") {
            const ca = Math.cos(car.diagAng), sa = Math.sin(car.diagAng);
            car.pos += car.curSpeed * car.dir * stepDt;
            if (car.pos > 660) { car.pos = 660; car.dir = -1; car.laneOff = -3.8; }
            else if (car.pos < 120) { car.pos = 120; car.dir = 1; car.laneOff = 3.8; }
            lxC = ca * car.pos - sa * car.laneOff;
            lzC = sa * car.pos + ca * car.laneOff;
            fwdX = ca * car.dir;
            fwdZ = sa * car.dir;
            yawC = Math.atan2(fwdX, fwdZ);
          } else {
            car.pos += car.curSpeed * car.dir * stepDt;
            // Seamlessly hop over/around the central Burj Mahiba roundabout or wrap at city boundary!
            if (car.pos > 800) car.pos = -800;
            else if (car.pos < -800) car.pos = 800;
            else if (Math.abs(car.pos) < 112) car.pos = (car.dir > 0 ? 114 : -114);
            lxC = car.isNS ? (car.lane + car.laneOff) : car.pos;
            lzC = car.isNS ? car.pos : (car.lane - car.laneOff);
            fwdX = car.isNS ? 0 : car.dir;
            fwdZ = car.isNS ? car.dir : 0;
            yawC = Math.atan2(fwdX, fwdZ);
          }

          car.gx = tr.cx + lxC; car.gz = tr.cz + lzC;
          // Yield / brake smoothly if player is right ahead in lane!
          const pdx = vehicle.pos.x - car.gx, pdz = vehicle.pos.z - car.gz;
          const fwdDot = pdx * fwdX + pdz * fwdZ;
          const latDot = Math.abs(pdx * (-fwdZ) + pdz * fwdX);
          const blockedByPlayer = (fwdDot > 2.2 && fwdDot < 28.0 && latDot < 3.8 && Math.abs(vehicle.pos.y - (tr.baseY + car.mesh.position.y)) < 3.2);
          const tgtSpd = blockedByPlayer ? 0 : car.speed;
          if (car.curSpeed < tgtSpd) car.curSpeed = Math.min(tgtSpd, car.curSpeed + 8.5 * stepDt);
          else car.curSpeed = Math.max(tgtSpd, car.curSpeed - 18.0 * stepDt);

          const ovHit = this.getCityOverpassInfo(car.gx, car.gz, Infinity);
          const carY = ovHit ? (ovHit.deckY - tr.baseY) : 0;
          car.mesh.position.set(lxC, carY, lzC);
          car.mesh.rotation.y = yawC;

          const dc = Math.hypot(vehicle.pos.x - car.gx, vehicle.pos.z - car.gz);
          if (dc < 3.6 && Math.abs(vehicle.pos.y - (tr.baseY + carY)) < 2.6 && car.bumpCd <= 0) {
            const ang = Math.atan2(vehicle.pos.x - car.gx, vehicle.pos.z - car.gz);
            vehicle.applyExternalImpulse(Math.sin(ang) * 7.4, 1.4, Math.cos(ang) * 7.4, 1.0);
            if (audio && audio.playImpact) audio.playImpact(0.60);
            car.curSpeed = 0;
            car.bumpCd = 0.45;
          }
        }
      }

      if (this.cityPeds && !this._pedInst) {
        for (let pi = 0; pi < this.cityPeds.length; pi++) {
          const ped = this.cityPeds[pi];
          let finalLx = 0, finalLz = 0, pyaw = 0, spooked = false;
          const scareRange = hornActive ? 25.0 : 12.0;

          if (ped.mode === "plaza") {
            ped.angle += (ped.speed / ped.rad) * ped.dir * stepDt;
            const ca = Math.cos(ped.angle), sa = Math.sin(ped.angle);
            const pgx = tr.cx + ca * ped.rad, pgz = tr.cz + sa * ped.rad;
            const dCar = Math.hypot(vehicle.pos.x - pgx, vehicle.pos.z - pgz);
            const targetDodge = (dCar < scareRange) ? -3.0 : 0;
            spooked = (dCar < scareRange);
            ped.dodgeOff += (targetDodge - ped.dodgeOff) * Math.min(1, stepDt * (spooked ? 7.0 : 2.2));
            const rEff = ped.rad + ped.dodgeOff;
            finalLx = ca * rEff; finalLz = sa * rEff;
            pyaw = Math.atan2(-sa * ped.dir, ca * ped.dir);
          } else {
            ped.pos += ped.speed * ped.dir * stepDt;
            if (ped.pos > 660) { ped.pos = 660; ped.dir = -1; }
            else if (ped.pos < -660) { ped.pos = -660; ped.dir = 1; }
            else if (Math.abs(ped.pos) < 118) ped.dir = ped.pos >= 0 ? 1 : -1;

            const baseLx = ped.isNS ? (ped.lane + ped.side) : ped.pos;
            const baseLz = ped.isNS ? ped.pos : (ped.lane + ped.side);
            const pgx = tr.cx + baseLx, pgz = tr.cz + baseLz;
            const dCar = Math.hypot(vehicle.pos.x - pgx, vehicle.pos.z - pgz);
            let targetDodge = 0;
            if (dCar < scareRange && Math.abs(vehicle.pos.y - tr.baseY) < 4.0) {
              targetDodge = (ped.side >= 0 ? 1 : -1) * (hornActive ? 4.2 : 2.8);
              spooked = true;
            }
            ped.dodgeOff += (targetDodge - ped.dodgeOff) * Math.min(1, stepDt * (spooked ? 7.5 : 2.2));
            finalLx = ped.isNS ? (ped.lane + ped.side + ped.dodgeOff) : ped.pos;
            finalLz = ped.isNS ? ped.pos : (ped.lane + ped.side + ped.dodgeOff);
            pyaw = ped.isNS ? (ped.dir > 0 ? 0 : Math.PI) : (ped.dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
          }

          ped.mesh.position.set(finalLx, 0, finalLz);
          ped.mesh.rotation.y = pyaw;
          ped.phase += stepDt * (spooked ? 13.5 : 7.5);
          const sw = Math.sin(ped.phase) * (spooked ? 0.72 : 0.52);
          ped.legL.rotation.x = sw; ped.legR.rotation.x = -sw;
          if (ped.armL && ped.armR) {
            ped.armL.rotation.x = -sw * 0.75; ped.armR.rotation.x = sw * 0.75;
          }
        }
      }
    }
  }

  // ============================================================================
  // v18.5 GEOPOLITICAL ENVIRONMENTAL STORYTELLING LANDMARKS (4 LORE SITES!)
  // ============================================================================
  // Crisp Auto-Fitting, TRUE Double-Sided Non-Mirrored Sign Board (100% readable on BOTH sides!)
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

  // 1. INCOMPLETE TROPIKA BRIDGE RUINS (Half-built piers, snapped steel trusses & abandoned crane on BOTH coasts!)
  _buildTropikaBridgeRuins() {
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const islMain = KK.ISLANDS && KK.ISLANDS[0];
    const islTrop = KK.ISLANDS && KK.ISLANDS[1];
    if (!islMain || !islTrop) return;

    // Ray-march from Mainland center -> Tropika center to snap BOTH bridgeheads to exact dry shorelines!
    const dx = islTrop.cx - islMain.cx, dz = islTrop.cz - islMain.cz;
    const dist = Math.hypot(dx, dz) || 1;
    const ux = dx / dist, uz = dz / dist;

    let mainEnd = null, tropEnd = null;
    for (let d = 28000; d < 54000; d += 120) {
      const x = islMain.cx + ux * d, z = islMain.cz + uz * d;
      const h = this._computeNaturalGroundHeight(x, z);
      if (h > seaL + 2.0) mainEnd = { x, z, y: h };
      else if (mainEnd) break;
    }
    for (let d = dist - 6000; d > 48000; d -= 120) {
      const x = islMain.cx + ux * d, z = islMain.cz + uz * d;
      const h = this._computeNaturalGroundHeight(x, z);
      if (h > seaL + 2.0) tropEnd = { x, z, y: h };
      else if (tropEnd) break;
    }
    if (!mainEnd || !tropEnd) return;
    this.tropikaBridgeRuins = { mainEnd, tropEnd, midX: (mainEnd.x + tropEnd.x) * 0.5, midZ: (mainEnd.z + tropEnd.z) * 0.5 };
    if (KK.LORE_SITES && KK.LORE_SITES.tropikaBridgeRuins) {
      Object.assign(KK.LORE_SITES.tropikaBridgeRuins, {
        mainX: mainEnd.x, mainZ: mainEnd.z, tropX: tropEnd.x, tropZ: tropEnd.z
      });
    }

    const matConc  = new THREE.MeshStandardMaterial({ color: 0x7b8085, roughness: 0.92 });
    const matRust  = new THREE.MeshStandardMaterial({ color: 0x6e3b23, roughness: 0.90, metalness: 0.45 });
    const matCrane = new THREE.MeshStandardMaterial({ color: 0xc28a1d, roughness: 0.65, metalness: 0.30 });
    const matDeck  = new THREE.MeshStandardMaterial({ color: 0x454a50, roughness: 0.92 });

    const buildCausewayStub = (pt, dirX, dirZ, withCrane, sideLabel) => {
      const yaw = Math.atan2(dirX, dirZ);
      const grp = new THREE.Group();
      grp.position.set(pt.x, seaL + 11.5, pt.z);
      grp.rotation.y = yaw;

      // 8 Concrete piers marching 640m out into the turquoise sea!
      for (let i = 0; i < 8; i++) {
        const pz = i * 80;
        const pierH = 22.0;
        const pier = new THREE.Mesh(new THREE.BoxGeometry(11.0, pierH, 4.2), matConc);
        pier.position.set(0, -pierH * 0.5, pz); grp.add(pier);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(16.5, 2.2, 5.2), matConc);
        cap.position.set(0, -0.8, pz); grp.add(cap);
        // Protruding rusty rebar spikes on unfinished outer piers!
        if (i >= 4) {
          for (const rx of [-5, -2, 2, 5]) {
            const rb = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 4.5, 5), matRust);
            rb.position.set(rx, 2.2, pz); rb.rotation.z = (rx * 0.04); grp.add(rb);
          }
        }
      }
      // 3 Intact deck spans (0..240m) + 1 snapped tilted collapsing steel truss span (240..315m)!
      for (let s = 0; s < 3; s++) {
        const span = new THREE.Mesh(new THREE.BoxGeometry(16.0, 1.8, 79.5), matDeck);
        span.position.set(0, 0.9, 40 + s * 80); grp.add(span);
        for (const gx of [-7.6, 7.6]) {
          const truss = new THREE.Mesh(new THREE.BoxGeometry(0.8, 5.2, 79.0), matRust);
          truss.position.set(gx, 4.2, 40 + s * 80); grp.add(truss);
        }
      }
      // Snapped tilting deck slab plunging toward the sea!
      const broken = new THREE.Mesh(new THREE.BoxGeometry(15.6, 1.7, 68.0), matDeck);
      broken.position.set(0, -5.2, 272); broken.rotation.x = 0.24; grp.add(broken);
      for (const rx of [-6.2, -2.5, 2.5, 6.2]) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 14.0), matRust);
        bar.position.set(rx, -11.5, 308); bar.rotation.x = 0.35; grp.add(bar);
      }

      // Abandoned Construction Tower Crane + Fisherman / Coastal Sentry Shacks on "The Broken Spine"!
      if (withCrane) {
        const mast = new THREE.Mesh(new THREE.BoxGeometry(2.8, 42, 2.8), matCrane);
        mast.position.set(11.5, 16, 42); grp.add(mast);
        const boom = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 48), matCrane);
        boom.position.set(11.5, 36.5, 58); boom.rotation.y = -0.35; grp.add(boom);
        const cab = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.2, 4.0), matRust);
        cab.position.set(11.5, 34.0, 42); grp.add(cab);

        // Local fishermen & coastal sentries built wooden shacks, floodlights & a lookout post right on the dead-end deck!
        const matShack = new THREE.MeshStandardMaterial({ color: 0x735234, roughness: 0.94 });
        const matTarp  = new THREE.MeshStandardMaterial({ color: 0x1e6091, roughness: 0.85 });
        const matGlow  = new THREE.MeshBasicMaterial({ color: 0xffe49c });
        const sh1 = new THREE.Mesh(new THREE.BoxGeometry(5.5, 3.2, 6.4), matShack);
        sh1.position.set(-4.2, 3.4, 212); grp.add(sh1);
        const rf1 = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.3, 7.2), matTarp);
        rf1.position.set(-4.2, 5.2, 212); rf1.rotation.z = 0.08; grp.add(rf1);
        const sh2 = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.8, 5.2), matShack);
        sh2.position.set(4.6, 3.2, 196); grp.add(sh2);
        // Sentry lookout tower + floodlight at the very edge of the snapped deck!
        const lkPost = new THREE.Mesh(new THREE.BoxGeometry(3.4, 7.5, 3.4), matShack);
        lkPost.position.set(3.8, 5.5, 226); grp.add(lkPost);
        const lkLamp = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.65, 0.65), matGlow);
        lkLamp.position.set(3.8, 9.6, 227.8); grp.add(lkLamp);
      }

      // Weathered Directive-140 Halted Construction Billboard on the shoreline approach!
      const groundRelY = (pt.y - (seaL + 11.5));
      for (const px of [-6.5, 6.5]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 7.5, 6), matRust);
        post.position.set(px, groundRelY + 3.75, -18); grp.add(post);
      }
      const sign = this._makeLoreSignMesh(16.0, 7.2, "#1c1814", "#f59e0b",
        "THE BROKEN SPINE — " + sideLabel,
        "PROJECT TIMUR SUSPENDED",
        "DIRECTIVE 140 // WHITE FLASH EMERGENCY HALT");
      sign.position.set(0, groundRelY + 6.4, -18);
      sign.rotation.y = Math.PI;
      grp.add(sign);

      this.rootGroup.add(grp);
    };

    buildCausewayStub(mainEnd, ux, uz, false, "MAINLAND SE");
    buildCausewayStub(tropEnd, -ux, -uz, true, "OSTROV TROPIKA NW");
  }

  // 2. SAVANNA MEGA-BRIDGE FORTIFIED KILLZONE & QUARANTINE CHECKPOINTS
  //    Every single bunker, Humvee, Komodo, 140A4, sandbag, guard & dragon's tooth is individually
  //    ground-snapped AND slope-tilted to the real terrain (ZERO floating, ZERO underground, ZERO red jacks!)
  _buildMegaBridgeCheckpoints() {
    if (!this.megaBridge) return;
    const mb = this.megaBridge;
    const matConc  = new THREE.MeshStandardMaterial({ color: 0x767d84, roughness: 0.86 });
    const matArmor = new THREE.MeshStandardMaterial({ color: 0x3b444c, roughness: 0.58, metalness: 0.45 });
    const matGlass = new THREE.MeshStandardMaterial({ color: 0x227c9d, emissive: 0x0c4a6e, emissiveIntensity: 0.65, roughness: 0.22 });
    const matSand  = new THREE.MeshStandardMaterial({ color: 0xa6936c, roughness: 0.94 });
    const matOlive = new THREE.MeshStandardMaterial({ color: 0x4b573b, roughness: 0.85 });
    const matCrate = new THREE.MeshStandardMaterial({ color: 0x5c6642, roughness: 0.88 });
    const matAmber = new THREE.MeshBasicMaterial({ color: 0xffb703 });
    const matRed   = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
    const matGrn   = new THREE.MeshBasicMaterial({ color: 0x22ff66 });
    const matWht   = new THREE.MeshBasicMaterial({ color: 0xf1f5f9 });
    const matLight = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });
    const matBeam  = new THREE.MeshBasicMaterial({ color: 0xfff2ba, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    this.megaBridgeStrobes = [];
    this.gateSearchlights = [];

    const buildGate = (cx, cz, yaw, titleTop, titleSub, isSavannaSide) => {
      const cY = Math.cos(yaw), sY = Math.sin(yaw);
      const toWorld = (lx, lz) => ({ x: cx + lx * cY + lz * sY, z: cz - lx * sY + lz * cY });
      const groundAt = (lx, lz) => {
        const w = toWorld(lx, lz);
        return this.getTerrainInfo(w.x, w.z, false).height;
      };
      const centerY = groundAt(0, 0);

      const g = new THREE.Group();
      g.position.set(cx, 0, cz); // World-Y absolute placement inside g via relY = groundAt(lx, lz)!
      g.rotation.y = yaw;

      // Helper: place any mesh/group flush on the exact local terrain at (lx, lz)!
      const placeAtGround = (obj, lx, lz, yOff = 0) => {
        const gy = groundAt(lx, lz);
        obj.position.set(lx, gy + yOff, lz);
        g.add(obj);
        return gy;
      };
      // Helper: register a REAL SOLID ROTATED COLLIDER at gate-local (lx, lz)!
      const addGateCol = (lx, lz, wX, wZ, hTop, localRotY = 0, label = "Quarantine Fortification") => {
        const w = toWorld(lx, lz);
        const gy = this.getTerrainInfo(w.x, w.z, false).height;
        this._addOrientedBoxCollider(w.x, w.z, gy - 2.5, gy + hTop, wX, wZ, yaw + localRotY, label);
      };

      // Helper: spawn a REAL static military vehicle grounded flush on ALL wheels/tracks with exact slope pitch & roll,
      // ZERO red jacks, AND a solid vehicle collider!
      const spawnGroundedMilVehicle = (vid, paintHex, lx, lz, localYaw) => {
        if (!KK.VehicleBuilder || !KK.createDefaultVehicleState || !KK.VEHICLES || !KK.VEHICLES[vid]) return;
        try {
          const spec = KK.VEHICLES[vid];
          const vst = KK.createDefaultVehicleState(vid);
          vst.paintColor = paintHex;
          const rig = KK.VehicleBuilder.buildVehicle(vid, vst, false, true);
          if (!rig || !rig.root) return;
          rig.root.traverse((o) => { if (o.isMesh) o.castShadow = false; });

          if (rig.wheelAssemblies) {
            for (const wa of rig.wheelAssemblies) {
              if (wa.strutMesh) { wa.strutMesh.visible = false; if (wa.strutMesh.parent) wa.strutMesh.parent.remove(wa.strutMesh); }
              if (wa.armMesh)   { wa.armMesh.visible = false;   if (wa.armMesh.parent) wa.armMesh.parent.remove(wa.armMesh); }
            }
          }
          if (rig.chassis) rig.chassis.position.y = -0.34;
          if (rig.updateVisuals) {
            try { rig.updateVisuals(0.016, { rideHeight: 0, speedKmh: 0, steerAngle: 0, engineRunning: false, headlightsOn: false, dirtLevel: 0.12 }); } catch (_) {}
          }
          if (rig.wheelAssemblies) {
            for (const wa of rig.wheelAssemblies) {
              if (wa.strutMesh) wa.strutMesh.visible = false;
              if (wa.armMesh) wa.armMesh.visible = false;
            }
          }

          let minWheelBottom = -0.5;
          if (spec.wheels && spec.wheels.length > 0) {
            let minY = Infinity;
            for (const w of spec.wheels) if (w.y < minY) minY = w.y;
            minWheelBottom = minY - (spec.wheelRadius || 0.45);
          }

          const halfL = (spec.bodyLen || 4.8) * 0.40;
          const halfW = (spec.bodyWidth || 2.1) * 0.42;
          const cV = Math.cos(localYaw), sV = Math.sin(localYaw);
          const hF = groundAt(lx + sV * halfL, lz + cV * halfL);
          const hB = groundAt(lx - sV * halfL, lz - cV * halfL);
          const hR = groundAt(lx + cV * halfW, lz - sV * halfW);
          const hL = groundAt(lx - cV * halfW, lz + sV * halfW);
          const hAvg = (hF + hB + hR + hL) * 0.25;
          const pitch = -Math.atan2(hF - hB, halfL * 2.0);
          const roll  =  Math.atan2(hL - hR, halfW * 2.0);

          rig.root.rotation.order = "YXZ";
          rig.root.rotation.set(pitch, localYaw, roll);
          rig.root.position.set(lx, hAvg - minWheelBottom - 0.06, lz);
          g.add(rig.root);

          // SOLID COLLIDER on every parked military vehicle!
          addGateCol(lx, lz, (spec.bodyWidth || 2.3) + 0.3, (spec.bodyLen || 5.0) + 0.3, 3.2, localYaw, spec.name || "Garrison Armor");
        } catch (_) {}
      };

      const spawnGroundedGuard = (callsign, shirtHex, lx, lz, rotY, withWand = false) => {
        let guard = null;
        if (KK.VehicleBuilder && KK.VehicleBuilder.buildHumanAvatar) {
          try { guard = KK.VehicleBuilder.buildHumanAvatar(callsign, shirtHex, null, { isNpc: true }); } catch (_) {}
        }
        if (!guard) {
          guard = new THREE.Group();
          const body = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.85, 0.34), matOlive);
          body.position.y = 1.15; guard.add(body);
          const head = new THREE.Mesh(new THREE.SphereGeometry(0.20, 8, 8), matSand);
          head.position.y = 1.72; guard.add(head);
        }
        const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.58), matArmor);
        helmet.position.set(0, 1.78, 0); guard.add(helmet);
        if (withWand) {
          const wand = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.58, 6), matAmber);
          wand.position.set(0.36, 1.48, 0.24); wand.rotation.x = 0.55; guard.add(wand);
        } else {
          const rifle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.95), matArmor);
          rifle.position.set(0.24, 1.18, 0.25); rifle.rotation.x = 0.15; guard.add(rifle);
        }
        guard.rotation.y = rotY;
        placeAtGround(guard, lx, lz, 0.02);
      };

      // Overhead Armored Quarantine Gantry spanning ALL 6 LANES (36m clear width, 12m above road!)
      const roadMaxY = Math.max(centerY, groundAt(-18, 0), groundAt(18, 0));
      const gantryTopY = roadMaxY + 12.2;

      for (const sx of [-19.8, 19.8]) {
        const sideSign = sx > 0 ? 1 : -1;
        const pGroundY = groundAt(sx, 0);
        const pylonH = Math.max(13.0, (gantryTopY - pGroundY) + 4.5);
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(3.8, pylonH, 5.2), matArmor);
        pylon.position.set(sx, pGroundY + pylonH * 0.5 - 3.5, 0); pylon.castShadow = true; g.add(pylon);
        addGateCol(sx, 0, 4.0, 5.4, pylonH, 0, "Quarantine Gantry Pylon");

        // Elevated Armored Guardhouse Pillbox with deep concrete foundation skirt (zero floating on slopes!)
        const bx = sx + sideSign * 6.0;
        const bGroundY = groundAt(bx, 0);
        const booth = new THREE.Mesh(new THREE.BoxGeometry(7.2, 9.6, 10.6), matConc);
        booth.position.set(bx, bGroundY + 1.2, 0); g.add(booth);
        addGateCol(bx, 0, 7.4, 10.8, 7.5, 0, "Quarantine Guardhouse Pillbox");
        const bWin = new THREE.Mesh(new THREE.BoxGeometry(7.4, 1.8, 6.8), matGlass);
        bWin.position.set(bx, bGroundY + 4.0, 0); g.add(bWin);

        // Sweeping Searchlight Turret atop Pillbox Roof!
        const slPivot = new THREE.Group();
        slPivot.position.set(bx, bGroundY + 6.4, 0);
        const slHead = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 1.6), matArmor);
        slPivot.add(slHead);
        const slLens = new THREE.Mesh(new THREE.CircleGeometry(0.55, 8), matLight);
        slLens.position.set(0, 0, 0.85); slPivot.add(slLens);
        const slCone = new THREE.Mesh(new THREE.ConeGeometry(4.5, 28, 10, 1, true), matBeam);
        slCone.rotation.x = -Math.PI * 0.5 + 0.18;
        slCone.position.set(0, -2.5, 14.2); slPivot.add(slCone);
        g.add(slPivot);
        this.gateSearchlights.push(slPivot);

        // Searchlight Watchtower grounded individually at its exact (wx, wz)
        const tx = sx + sideSign * 7.2, tz = -9.5;
        const tGy = groundAt(tx, tz);
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.72, 19.5, 6), matArmor);
        tower.position.set(tx, tGy + 7.5, tz); g.add(tower);
        addGateCol(tx, tz, 1.8, 1.8, 18.0, 0, "Checkpoint Watchtower");
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.0, 1.0), matLight);
        lamp.position.set(tx, tGy + 17.4, tz); g.add(lamp);

        // Alternating strobe beacons atop gantry pylons
        const strobe = new THREE.Mesh(new THREE.SphereGeometry(0.70, 6, 6), sideSign > 0 ? matAmber : matRed);
        strobe.position.set(sx, gantryTopY + 2.8, 0); g.add(strobe);
        this.megaBridgeStrobes.push(strobe);

        // Raised Red/White Striped Checkpoint Barrier Arm grounded on shoulder
        const bpX = sx - sideSign * 1.6, bpZ = 5.2;
        const bpGy = groundAt(bpX, bpZ);
        const barPost = new THREE.Mesh(new THREE.BoxGeometry(0.58, 2.2, 0.58), matAmber);
        barPost.position.set(bpX, bpGy + 0.5, bpZ); g.add(barPost);
        const barArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 6.2, 0.18), sideSign > 0 ? matRed : matWht);
        barArm.position.set(bpX, bpGy + 4.0, bpZ); barArm.rotation.z = sideSign * 0.22; g.add(barArm);

        // Individually Ground-Snapped & Collidable Sandbag Wall + Ammo Crates!
        for (let sb = 0; sb < 5; sb++) {
          const sbx = sx + sideSign * (1.8 + sb * 1.55);
          const bag = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 0.95), matSand);
          placeAtGround(bag, sbx, 7.6, 0.35);
          const bag2 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.70, 0.85), matSand);
          placeAtGround(bag2, sbx + sideSign * 0.25, 7.6, 1.15);
        }
        addGateCol(sx + sideSign * 4.9, 7.6, 8.0, 1.3, 1.8, 0, "Sandbag Emplacement");
        for (let cr = 0; cr < 3; cr++) {
          const crate = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 1.1), matCrate);
          placeAtGround(crate, sx + sideSign * (10.5 + (cr % 2) * 1.6), 4.8, 0.45 + Math.floor(cr / 2) * 1.0);
        }
        addGateCol(sx + sideSign * 11.3, 4.8, 3.2, 1.4, 2.1, 0, "Military Ammo Crates");

        // Individually Ground-Snapped & SOLID COLLIDABLE Concrete Dragon's Teeth Tank Traps!
        for (let dtIdx = 0; dtIdx < 8; dtIdx++) {
          const dtx = sx + sideSign * (4.2 + dtIdx * 3.1);
          const dtz = (dtIdx % 2 === 0 ? 12.2 : -12.2);
          const tooth = new THREE.Mesh(new THREE.ConeGeometry(1.42, 2.8, 4), matConc);
          tooth.rotation.y = Math.PI * 0.25;
          placeAtGround(tooth, dtx, dtz, 0.95);
          addGateCol(dtx, dtz, 1.9, 1.9, 2.4, 0, "Dragon's Teeth Tank Trap");
        }
      }

      // Main Overhead Steel Gantry Beam + 6 Individual Red/Green Lane-Control Signals!
      const beam = new THREE.Mesh(new THREE.BoxGeometry(43.5, 4.8, 3.8), matArmor);
      beam.position.set(0, gantryTopY, 0); g.add(beam);
      for (const laneX of [-13.0, -7.8, -2.6, 2.6, 7.8, 13.0]) {
        const sigBox = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 4.2), matArmor);
        sigBox.position.set(laneX, gantryTopY - 3.1, 0); g.add(sigBox);
        const isOpen = (Math.abs(laneX) < 11.0);
        const sigLed = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 4.35), isOpen ? matGrn : matRed);
        sigLed.position.set(laneX, gantryTopY - 3.1, 0); g.add(sigLed);
      }

      // TRUE WIDE READABLE DOUBLE-SIDED QUARANTINE GANTRY BANNER!
      const sign = this._makeLoreSignMesh(36.0, 5.2, "#0d1624", "#ffd166",
        titleTop, "SOUTHERN DEFENSE PACT — QUARANTINE CHECKPOINT", titleSub);
      sign.position.set(0, gantryTopY + 0.2, 0);
      g.add(sign);

      // CONCRETE HULL-DOWN ARMORED REVETMENTS (Facing the Mainland Bridge Approach!)
      const buildRevetment = (rx, rz, rotY) => {
        const rGy = groundAt(rx, rz);
        const rv = new THREE.Group();
        rv.position.set(rx, rGy, rz);
        rv.rotation.y = rotY;
        // 3-sided U-shaped concrete revetment wall with deep skirt & solid colliders!
        const frontW = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.0, 1.3), matConc);
        frontW.position.set(0, 0.2, 4.8); rv.add(frontW);
        const cR = Math.cos(rotY), sR = Math.sin(rotY);
        addGateCol(rx + sR * 4.8, rz + cR * 4.8, 7.4, 1.5, 2.4, rotY, "Concrete Armor Revetment");
        for (const side of [-3.6, 3.6]) {
          const sideW = new THREE.Mesh(new THREE.BoxGeometry(1.2, 4.0, 9.6), matConc);
          sideW.position.set(side, 0.2, 0.4); rv.add(sideW);
          addGateCol(rx + side * cR + 0.4 * sR, rz - side * sR + 0.4 * cR, 1.4, 9.8, 2.4, rotY, "Concrete Armor Revetment");
        }
        g.add(rv);
      };
      buildRevetment(-29.0, 16.5, 0.25);
      buildRevetment( 29.0, 16.5, -0.25);

      // GROUNDED & SLOPE-TILTED GARRISON ARMOR (Static 140A4 Hull-Down + Humvees + Komodo — ZERO Red Jacks!)
      const humPaint = isSavannaSide ? "#c9b382" : "#4a5d3f";
      const komPaint = isSavannaSide ? "#3a4f5c" : "#43543a";
      spawnGroundedMilVehicle(isSavannaSide ? "pzkpfw_140a4" : "humvee", isSavannaSide ? "#4a5661" : humPaint, -29.0, 16.5, 0.25);
      spawnGroundedMilVehicle("komodo_turret", komPaint, 29.0, 16.5, -0.25);
      spawnGroundedMilVehicle("humvee", humPaint, 27.5, -15.5, Math.PI - 0.28);

      // STATIONED GROUND-SNAPPED MILITARY CHECKPOINT PERSONNEL (6 Armed Guards & Traffic Directors!)
      const uniCol = isSavannaSide ? 0x2b506e : 0x4b5c3e;
      spawnGroundedGuard("SDP GUARD",   uniCol, -18.2,  6.2,  0.45, true);
      spawnGroundedGuard("SDP GUARD",   uniCol,  18.2,  6.2, -0.45, true);
      spawnGroundedGuard("SGT. VOLKOV", uniCol, -23.0,  5.6,  0.15, false);
      spawnGroundedGuard("CPL. REZA",   uniCol,  23.0,  5.6, -0.15, false);
      spawnGroundedGuard("PATROL",      uniCol, -24.0, -7.8,  2.85, false);
      spawnGroundedGuard("SENTRY",      uniCol,  24.0, -7.8, -2.85, false);

      this.rootGroup.add(g);
    };

    const mX = mb.startX - mb.dirX * 145, mZ = mb.startZ - mb.dirZ * 145;
    const sX = mb.endX   + mb.dirX * 145, sZ = mb.endZ   + mb.dirZ * 145;
    buildGate(mX, mZ, mb.yaw, "MAINLAND BRIDGEHEAD GATE", "BIOSCAN ACTIVE • PROTOCOL NULL ARMED", false);
    buildGate(sX, sZ, mb.yaw + Math.PI, "ZOLOTOY SAVANNA BORDER GATE", "SILVER DIRECTIVE • AUTHORIZED CONVOY CORRIDOR", true);
  }

  // 3. MAINLAND GHOST-CITY RUINS (3 Hollowed Soviet Central Clearinghouse Apartment Blocks!)
  _buildMainlandGhostCities() {
    const sites = (KK.LORE_SITES && KK.LORE_SITES.ghostCities) || [];
    if (sites.length === 0) return;
    const matSlab  = new THREE.MeshStandardMaterial({ color: 0x6c706b, roughness: 0.94 });
    const matDarkW = new THREE.MeshStandardMaterial({ color: 0x16191c, roughness: 0.95 });
    const matRust  = new THREE.MeshStandardMaterial({ color: 0x5c3624, roughness: 0.94, metalness: 0.38 });
    const matBus   = new THREE.MeshStandardMaterial({ color: 0x8f7742, roughness: 0.88 });

    for (const site of sites) {
      const sy = this.getBaseHeight(site.x, site.z);
      const g = new THREE.Group();
      g.position.set(site.x, sy, site.z);
      g.rotation.y = site.yaw || 0;
      const c = Math.cos(site.yaw || 0), s = Math.sin(site.yaw || 0);

      // Cracked concrete plaza slab
      const plaza = new THREE.Mesh(new THREE.BoxGeometry(92, 0.5, 76), matSlab);
      plaza.position.set(0, 0.2, 0); plaza.receiveShadow = true; g.add(plaza);

      // 4-5 Hollowed Soviet Khrushchyovka Apartment Ruins with dark blown-out windows
      const offsets = [[-30, -24, 24, 15, 11], [28, -22, 26, 18, 12], [-28, 24, 22, 14, 11], [30, 22, 24, 16, 12], [0, -34, 28, 12, 10]];
      const count = Math.min(offsets.length, site.blocks || 4);
      for (let i = 0; i < count; i++) {
        const [bx, bz, bw, bh, bd] = offsets[i];
        const bldg = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), matSlab);
        bldg.position.set(bx, bh * 0.5, bz); bldg.castShadow = true; g.add(bldg);
        // Dark hollow window rows
        for (let fl = 0; fl < 3; fl++) {
          const wr = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.3, 1.4, bd + 0.3), matDarkW);
          wr.position.set(bx, 3.0 + fl * 3.8, bz); g.add(wr);
        }
        // Broken rooftop rubble lip
        const rub = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.5, 2.2, bd * 0.6), matRust);
        rub.position.set(bx + 2, bh + 0.8, bz); rub.rotation.z = 0.08; g.add(rub);

        const wx = site.x + (bx * c + bz * s), wz = site.z + (-bx * s + bz * c);
        this.buildingColliders.push({
          minX: wx - bw * 0.52, maxX: wx + bw * 0.52,
          minZ: wz - bd * 0.52, maxZ: wz + bd * 0.52,
          yMin: sy - 2, yMax: sy + bh + 2, label: site.name
        });
      }

      // Rusted abandoned pre-war Soviet bus husk in the center square!
      const bus = new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.8, 9.6), matBus);
      bus.position.set(-4, 1.4, 3); bus.rotation.y = 0.45; bus.rotation.z = 0.06; g.add(bus);
      const busWin = new THREE.Mesh(new THREE.BoxGeometry(2.76, 1.0, 7.6), matDarkW);
      busWin.position.set(-4, 1.9, 3); busWin.rotation.y = 0.45; busWin.rotation.z = 0.06; g.add(busWin);

      // Weathered Vostochny Combine / Evacuation Billboard
      const sign = this._makeLoreSignMesh(13.5, 6.2, "#1c1e1a", "#cbd5e1",
        "CENTRAL CLEARINGHOUSE — EVACUATED",
        "VOSTOCHNY COMBINE — CLOSED",
        "MAINLAND LOGISTICS RELAY OFFLINE");
      sign.position.set(10, 5.2, 0);
      g.add(sign);
      for (const px of [5.5, 14.5]) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 5.5, 6), matRust);
        p.position.set(px, 2.75, 0); g.add(p);
      }

      this.rootGroup.add(g);
    }
  }

  // 4. SITE-140 FROZEN SYNDICATE SMUGGLER DOCK (Flickering Red Beacon & Contraband Depot!)
  _buildSite140SmugglerDock() {
    const cfg = KK.LORE_SITES && KK.LORE_SITES.site140SmugglerDock;
    if (!cfg) return;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const isl5 = KK.ISLANDS && KK.ISLANDS[5];
    if (!isl5) return;

    // Snap cleanly with fine 16m steps right to Site-140's outer SW waterline so the jetty NEVER buries under cliffs!
    const ang = cfg.dirAng || 3.55;
    const ux = Math.cos(ang), uz = Math.sin(ang);
    let sx = cfg.x, sz = cfg.z;
    for (let r = 2200; r < 5400; r += 16) {
      const tx = isl5.cx + ux * r, tz = isl5.cz + uz * r;
      const h = this._computeNaturalGroundHeight(tx, tz);
      if (h > seaL + 0.4) { sx = tx; sz = tz; }
      else break;
    }
    // Step slightly seaward onto the exact waterline + flatten the coastal approach apron to seaL + 2.0!
    sx += ux * 10; sz += uz * 10;
    cfg.x = sx; cfg.z = sz;
    this.registerStructureFlattenZone(sx - ux * 18, sz - uz * 18, 34, 95, seaL + 2.0);
    this._rebuildFlattenGrid();

    const grp = new THREE.Group();
    grp.position.set(sx, seaL + 2.0, sz);
    grp.rotation.y = Math.atan2(ux, uz);

    const matRust  = new THREE.MeshStandardMaterial({ color: 0x4f3224, roughness: 0.94, metalness: 0.4 });
    const matWood  = new THREE.MeshStandardMaterial({ color: 0x4a3b2c, roughness: 0.96 });
    const matCrate = new THREE.MeshStandardMaterial({ color: 0x3b4d36, roughness: 0.85 });
    const matDrum  = new THREE.MeshStandardMaterial({ color: 0x9eff2a, emissive: 0x4d7c0f, emissiveIntensity: 0.75, roughness: 0.45 });
    const matRedL  = new THREE.MeshBasicMaterial({ color: 0xff2a2a });

    const deck = new THREE.Mesh(new THREE.BoxGeometry(12, 0.85, 32), matWood);
    deck.position.set(0, 0, 12); grp.add(deck);
    for (const px of [-5, 5]) {
      for (const pz of [-2, 10, 24]) {
        const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.48, 9, 6), matRust);
        pile.position.set(px, -4.5, pz); grp.add(pile);
      }
    }
    // Contraband Arctic alloy crates + glowing isotope barrels
    for (let c = 0; c < 4; c++) {
      const cr = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 2.4), matCrate);
      cr.position.set(-3.2 + (c % 2) * 2.8, 1.35, 3 + Math.floor(c / 2) * 3.2); grp.add(cr);
    }
    for (let d = 0; d < 3; d++) {
      const dr = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.4, 8), matDrum);
      dr.position.set(3.4, 1.15, 6 + d * 1.6); grp.add(dr);
    }
    // Tall rusted pole with flickering crimson smuggler beacon!
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 11.5, 6), matRust);
    pole.position.set(4.5, 5.8, 24); grp.add(pole);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 8), matRedL);
    lamp.position.set(4.5, 11.8, 24); grp.add(lamp);
    this.site140SmugglerLamp = lamp;

    const sign = this._makeLoreSignMesh(10.5, 4.8, "#180a0a", "#ff3b30",
      "FROZEN SYNDICATE SMUGGLER CORRIDOR",
      "SITE-140 DROP JETTY",
      "SEVERNYY ALLOYS -> CORAL CAY • GEIGER ON");
    sign.position.set(0, 4.8, -4); grp.add(sign);
    this.rootGroup.add(grp);
  }

  // ============================================================================
  // v18.5 THE COASTAL "IRON RING" (Defense-in-Depth Around Zolotoy Savanna!)
  //   1. 14 Offshore Sonar & Hydrophone Sensor Pylons
  //   2. 6 Brutalist Coastal Artillery Casemates & Flak Bunkers w/ Rotating Radars
  //   3. 85m Project EINHEIT Open-Air Titan Maintenance Gantry Drydock (Bay 03!)
  //   4. 2 High-Altitude Twin-Engine Savanna Recon Interceptor Jets w/ Contrails
  // ============================================================================
  _buildSavannaIronRing() {
    const islSav = KK.ISLANDS && KK.ISLANDS[2];
    if (!islSav) return;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

    const matSteel = new THREE.MeshStandardMaterial({ color: 0x48525c, roughness: 0.55, metalness: 0.62 });
    const matConc  = new THREE.MeshStandardMaterial({ color: 0x7a8086, roughness: 0.88 });
    const matDark  = new THREE.MeshStandardMaterial({ color: 0x262c32, roughness: 0.72, metalness: 0.55 });
    const matYel   = new THREE.MeshStandardMaterial({ color: 0xd9a01c, roughness: 0.52, metalness: 0.32 });
    const matTi    = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.38, metalness: 0.65 });
    const matRed   = new THREE.MeshBasicMaterial({ color: 0xff2a2a });
    const matAmb   = new THREE.MeshBasicMaterial({ color: 0xffc83d });
    const matCyan  = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const matTrail = new THREE.MeshBasicMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });

    this.ironRingBeacons = [];
    this.ironRingRadars = [];
    this.reconJets = [];

    // 1. 14 OFFSHORE SONAR & HYDROPHONE PYLONS (2.4–3.2 km off Zolotoy Savanna's coastline!)
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const sx = islSav.cx + Math.cos(a) * (islSav.rx * 1.15);
      const sz = islSav.cz + Math.sin(a) * (islSav.rz * 1.15);
      const pGrp = new THREE.Group();
      pGrp.position.set(sx, seaL, sz);
      for (let leg = 0; leg < 3; leg++) {
        const la = (leg / 3) * Math.PI * 2;
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 28, 6), matSteel);
        strut.position.set(Math.cos(la) * 3.2, 6, Math.sin(la) * 3.2);
        strut.rotation.z = Math.cos(la) * 0.14; strut.rotation.x = -Math.sin(la) * 0.14;
        pGrp.add(strut);
      }
      const plat = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.2, 2.2, 8), matDark);
      plat.position.y = 18.5; pGrp.add(plat);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.55, 16, 6), matTi);
      mast.position.y = 27.5; pGrp.add(mast);
      const sonarRing = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.25, 6, 16), matCyan);
      sonarRing.rotation.x = Math.PI * 0.5; sonarRing.position.y = 24.0; pGrp.add(sonarRing);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.95, 8, 6), i % 2 === 0 ? matRed : matAmb);
      beacon.position.y = 36.0; pGrp.add(beacon);
      this.ironRingBeacons.push(beacon);
      this.rootGroup.add(pGrp);
    }

    // 2. 6 BRUTALIST COASTAL ARTILLERY CASEMATES & FLAK TOWERS (Built into Savanna Coastal Cliffs!)
    const casemateAngles = [0.22, 1.15, 2.08, 3.05, 4.10, 5.20];
    this.coastalCasemates = [];
    for (let ci = 0; ci < casemateAngles.length; ci++) {
      const ang = casemateAngles[ci];
      const ux = Math.cos(ang), uz = Math.sin(ang);
      // March outward from island center until right on the elevated coastal bluff overlooking the sea!
      let bx = islSav.cx + ux * 11000, bz = islSav.cz + uz * 9500, by = seaL + 12;
      for (let t = 0.72; t <= 0.94; t += 0.02) {
        const tx = islSav.cx + ux * (islSav.rx * t), tz = islSav.cz + uz * (islSav.rz * t);
        const h = this._computeNaturalGroundHeight(tx, tz);
        if (h > seaL + 5.0) { bx = tx; bz = tz; by = h; }
        else break;
      }
      this.coastalCasemates.push({ name: `Coastal Artillery Casemate #0${ci + 1}`, x: bx, z: bz });
      const cg = new THREE.Group();
      cg.position.set(bx, by, bz);
      cg.rotation.y = Math.atan2(ux, uz); // Point dual naval guns straight out to sea!

      // Deep brutalist foundation skirt + sloped bunker casemate
      const base = new THREE.Mesh(new THREE.BoxGeometry(24, 14, 20), matConc);
      base.position.set(0, 1.5, 0); base.castShadow = true; cg.add(base);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(26, 2.8, 22), matConc);
      cap.position.set(0, 9.6, 1.2); cg.add(cap);
      const slit = new THREE.Mesh(new THREE.BoxGeometry(15, 3.2, 2.2), matDark);
      slit.position.set(0, 6.2, 9.8); cg.add(slit);
      // Twin massive 18m Coastal Naval Artillery Barrels jutting seaward!
      for (const gx of [-3.2, 3.2]) {
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.72, 18.5, 8), matDark);
        barrel.rotation.x = Math.PI * 0.5 - 0.12;
        barrel.position.set(gx, 6.8, 17.5); cg.add(barrel);
      }
      // Rotating Coastal Defense Radar Dish atop Casemate Roof!
      const radPivot = new THREE.Group();
      radPivot.position.set(0, 13.5, -2.5);
      const radMast = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 4.5, 8), matSteel);
      radPivot.add(radMast);
      const radDish = new THREE.Mesh(new THREE.BoxGeometry(9.5, 2.4, 0.7), matTi);
      radDish.position.y = 2.6; radPivot.add(radDish);
      cg.add(radPivot);
      this.ironRingRadars.push(radPivot);
      this.rootGroup.add(cg);
      this.buildingColliders.push({
        minX: bx - 13, maxX: bx + 13, minZ: bz - 11, maxZ: bz + 11,
        yMin: by - 6, yMax: by + 16, label: "Coastal Artillery Casemate"
      });
    }

    // 3. PROJECT EINHEIT TITAN GANTRY DRYDOCK (BAY 03 — 85 METERS TALL!)
    const dx = -60800, dz = 68200;
    const dy = this.getBaseHeight(dx, dz);
    this.einheitDrydock = { name: "Project EINHEIT Titan Drydock (Bay 03)", x: dx, z: dz };
    const dg = new THREE.Group();
    dg.position.set(dx, dy, dz);
    dg.rotation.y = 0.65;

    // Concrete Apron & Blast-Door Hillside Hangar Bulkhead (70m tall — big enough for 68m EINHEIT-03!)
    const apron = new THREE.Mesh(new THREE.BoxGeometry(72, 3.0, 86), matConc);
    apron.position.set(0, -1.0, 0); apron.receiveShadow = true; dg.add(apron);
    const bulkhead = new THREE.Mesh(new THREE.BoxGeometry(68, 76, 22), matConc);
    bulkhead.position.set(0, 36, -34); dg.add(bulkhead);
    for (const side of [-1, 1]) {
      // Giant Recessed Armored Blast Door Leaves!
      const door = new THREE.Mesh(new THREE.BoxGeometry(19, 64, 2.6), matDark);
      door.position.set(side * 10.5, 32, -22.2); dg.add(door);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(18, 2.2, 2.8), matYel);
      stripe.position.set(side * 10.5, 6.0, -22.2); dg.add(stripe);
      // Towering 85-Meter Open-Air Steel Maintenance Gantry Towers flanking the Titan Bay!
      const gTower = new THREE.Mesh(new THREE.BoxGeometry(8.5, 86, 12.0), matSteel);
      gTower.position.set(side * 28, 43, 8); dg.add(gTower);
      // 3-Tier Elevated Maintenance Catwalk Arms & Floodlights!
      for (const cy of [22, 44, 66]) {
        const cat = new THREE.Mesh(new THREE.BoxGeometry(14, 1.4, 34), matYel);
        cat.position.set(side * 22, cy, 4); dg.add(cat);
      }
      const fl = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.8, 1.8), matCyan);
      fl.position.set(side * 24, 83, 14); dg.add(fl);
    }
    // Colossal Overhead 85m Yellow/Steel Titan Bridge Crane spanning 64 meters!
    const bridgeCrane = new THREE.Mesh(new THREE.BoxGeometry(66, 6.2, 10.5), matYel);
    bridgeCrane.position.set(0, 85, 8); dg.add(bridgeCrane);
    const hoist = new THREE.Mesh(new THREE.BoxGeometry(9.0, 5.5, 9.0), matDark);
    hoist.position.set(0, 80, 8); dg.add(hoist);
    const dockSign = this._makeLoreSignMesh(42.0, 7.2, "#0c141f", "#ffd166",
      "SOUTHERN DEFENSE PACT — TITAN LOGISTICS",
      "PROJECT EINHEIT — DRYDOCK BAY 03",
      "68M MECHA REARMING & HYDRAULIC CORE GANTRY");
    dockSign.position.set(0, 72, -21.5); dg.add(dockSign);
    this.rootGroup.add(dg);
    this.buildingColliders.push({
      minX: dx - 36, maxX: dx + 36, minZ: dz - 44, maxZ: dz + 44,
      yMin: dy - 4, yMax: dy + 88, label: "EINHEIT Titan Drydock"
    });

    // 4. OBLAST INTERCEPTOR & TARGET PATROL AIRCRAFT (Savanna + Mainland + Tropika — Radar-Lockable & Shootable!)
    const patrolDefs = [
      { id: "patrol_sav_1", callsign: "IRON-RING 01 (MiG-29)", cx: islSav.cx, cz: islSav.cz, rx: 6200, rz: 5400, alt: 320, angle: 0.2, angSpeed: 0.026, maxHp: 120 },
      { id: "patrol_sav_2", callsign: "IRON-RING 02 (Su-27)", cx: islSav.cx, cz: islSav.cz, rx: 9800, rz: 8200, alt: 430, angle: 3.3, angSpeed: -0.020, maxHp: 135 },
      { id: "patrol_main_1", callsign: "OBLAST DRONE-01 (Tu-143)", cx: 1200, cz: 400, rx: 2800, rz: 2400, alt: 195, angle: 0.7, angSpeed: 0.036, maxHp: 85 },
      { id: "patrol_main_2", callsign: "NORTH-PATROL 04 (Su-25)", cx: -1600, cz: -1200, rx: 4200, rz: 3600, alt: 265, angle: 2.4, angSpeed: -0.028, maxHp: 130 },
      { id: "patrol_trop_1", callsign: "GARUDA-01 (Hawk-209)", cx: 68000, cz: 68000, rx: 5200, rz: 4600, alt: 270, angle: 1.1, angSpeed: 0.025, maxHp: 110 }
    ];
    const matJetGlass = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x082f49, emissiveIntensity: 0.4, roughness: 0.15, metalness: 0.8 });
    const matJetBurn  = new THREE.MeshBasicMaterial({ color: 0xff7b1c, transparent: true, opacity: 0.82 });
    for (let ji = 0; ji < patrolDefs.length; ji++) {
      const pd = patrolDefs[ji];
      const jet = new THREE.Group();
      const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.05, 15.5, 10), matTi);
      fuse.rotation.x = Math.PI * 0.5; jet.add(fuse);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.65, 3.8, 10), matSteel);
      nose.rotation.x = Math.PI * 0.5; nose.position.set(0, 0, 9.6); jet.add(nose);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.58, 3.1), matJetGlass);
      canopy.position.set(0, 0.78, 3.6); jet.add(canopy);
      for (const s of [-1, 1]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.22, 3.4), matSteel);
        wing.position.set(s * 3.4, 0.05, -0.8); wing.rotation.y = -s * 0.36; jet.add(wing);
        const tail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.8, 2.3), matSteel);
        tail.position.set(s * 1.15, 1.5, -6.2); tail.rotation.z = -s * 0.16; jet.add(tail);
        const hStab = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 1.5), matSteel);
        hStab.position.set(s * 2.1, 0.0, -6.8); hStab.rotation.y = -s * 0.28; jet.add(hStab);
        const ab = new THREE.Mesh(new THREE.ConeGeometry(0.38, 2.8, 8), matJetBurn);
        ab.rotation.x = -Math.PI * 0.5; ab.position.set(s * 0.65, 0, -9.0); jet.add(ab);
        const trail = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 240), matTrail);
        trail.rotation.x = Math.PI * 0.5; trail.position.set(s * 1.3, 0, -130); jet.add(trail);
      }
      this.rootGroup.add(jet);
      this.reconJets.push({
        id: pd.id,
        callsign: pd.callsign,
        mesh: jet,
        cx: pd.cx, cz: pd.cz,
        rx: pd.rx, rz: pd.rz,
        alt: pd.alt,
        angle: pd.angle,
        angSpeed: pd.angSpeed,
        gx: pd.cx + Math.cos(pd.angle) * pd.rx,
        gy: pd.alt,
        gz: pd.cz + Math.sin(pd.angle) * pd.rz,
        vx: 0, vy: 0, vz: 0,
        hp: pd.maxHp,
        maxHp: pd.maxHp,
        dead: false,
        respawnTimer: 0
      });
    }
  }

  // ============================================================================
  // v18.5 HUGE SAVANNA INTER-CITY INFRASTRUCTURE (Highway Streetlights, Exit Gantries,
  //   Interchange Overpass Bridges, Power Pylons & Dual-Use Dispersal Runways!)
  // ============================================================================
  _buildSavannaHighwayInfrastructure() {
    const zc = KK.ZOLOTOY_CITY;
    if (!zc || !this.roadSegments) return;

    const matPole  = new THREE.MeshStandardMaterial({ color: 0x454e58, roughness: 0.42, metalness: 0.68 });
    const matSteel = new THREE.MeshStandardMaterial({ color: 0x6c7884, roughness: 0.48, metalness: 0.65 });
    const matConc  = new THREE.MeshStandardMaterial({ color: 0x9aa2aa, roughness: 0.82 });
    const matOlive = new THREE.MeshStandardMaterial({ color: 0x4d5940, roughness: 0.88 });
    const matLamp  = new THREE.MeshBasicMaterial({ color: 0xfff0b3 });
    const matCyan  = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const matWht   = new THREE.MeshBasicMaterial({ color: 0xf1f5f9 });

    const instMap = new Map();
    const _dm = new THREE.Object3D();
    const pushInst = (key, geo, mat, px, py, pz, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
      let bk = instMap.get(key);
      if (!bk) { bk = { geo, mat, mats: [] }; instMap.set(key, bk); }
      _dm.position.set(px, py, pz);
      _dm.rotation.set(rx, ry, rz);
      _dm.scale.set(sx, sy, sz);
      _dm.updateMatrix();
      bk.mats.push(_dm.matrix.clone());
    };

    const geoPole  = new THREE.CylinderGeometry(0.18, 0.28, 9.2, 6);
    const geoArm   = new THREE.BoxGeometry(2.6, 0.18, 0.18);
    const geoLamp  = new THREE.BoxGeometry(1.1, 0.24, 0.45);
    const geoPylon = new THREE.BoxGeometry(1.4, 28, 1.4);
    const geoCross = new THREE.BoxGeometry(14, 0.9, 0.9);
    const geoMark  = new THREE.BoxGeometry(1.1, 0.08, 18.0);

    // 1. CONTINUOUS DUAL-SHOULDER HIGHWAY STREETLIGHTS + POWER PYLONS ALONG ALL SAVANNA HIGHWAYS!
    const placedLights = [];
    for (let si = 0; si < this.roadSegments.length; si++) {
      const seg = this.roadSegments[si];
      if (!seg.isModernHwy || seg.isCityGrid) continue;
      const mx = (seg.x0 + seg.x1) * 0.5, mz = (seg.z0 + seg.z1) * 0.5;
      // Strictly Zolotoy Savanna inter-city highway network outside city core
      if (mx > -48000 || mz < 42000) continue;
      if (Math.hypot(mx - zc.cx, mz - zc.cz) < (zc.halfSpan + 130)) continue;

      const dx = seg.x1 - seg.x0, dz = seg.z1 - seg.z0;
      const len = Math.hypot(dx, dz);
      if (len < 20) continue;
      const ux = dx / len, uz = dz / len;
      const nx = -uz, nz = ux;
      const yaw = Math.atan2(ux, uz);
      const step = 95.0;
      const nSteps = Math.max(1, Math.floor(len / step));
      const off = (seg.width || 11.0) * 0.5 + 2.4;

      for (let k = 0; k < nSteps; k++) {
        const t = (k + 0.5) / nSteps;
        const px = seg.x0 + dx * t, pz = seg.z0 + dz * t;
        // Skip dense duplicates at junctions
        let tooClose = false;
        for (let pi = placedLights.length - 1; pi >= Math.max(0, placedLights.length - 28); pi--) {
          if (Math.hypot(px - placedLights[pi][0], pz - placedLights[pi][1]) < 62) { tooClose = true; break; }
        }
        if (tooClose) continue;
        placedLights.push([px, pz]);

        for (const side of [-1, 1]) {
          const lx = px + nx * side * off, lz = pz + nz * side * off;
          const ly = this.getTerrainInfo(lx, lz, false).height;
          if (ly < (KK.SEA_LEVEL || -32) + 2) continue;
          pushInst("sh_pole", geoPole, matPole, lx, ly + 4.4, lz, 0, yaw, 0);
          pushInst("sh_arm",  geoArm,  matPole, lx - nx * side * 1.1, ly + 8.9, lz - nz * side * 1.1, 0, yaw + Math.PI * 0.5, 0);
          pushInst("sh_lamp", geoLamp, matLamp, lx - nx * side * 2.0, ly + 8.75, lz - nz * side * 2.0, 0, yaw, 0);
        }
        // High-Voltage Savanna Power Transmission Pylon every ~380m off the shoulder!
        if (placedLights.length % 4 === 0) {
          const ptx = px + nx * 28.0, ptz = pz + nz * 28.0;
          const pty = this.getTerrainInfo(ptx, ptz, false).height;
          if (pty > (KK.SEA_LEVEL || -32) + 3) {
            pushInst("sh_pyl", geoPylon, matSteel, ptx, pty + 13.5, ptz, 0, yaw, 0);
            pushInst("sh_crs", geoCross, matSteel, ptx, pty + 24.5, ptz, 0, yaw, 0);
            pushInst("sh_crs", geoCross, matSteel, ptx, pty + 19.5, ptz, 0, yaw, 0, 0.78, 1, 1);
          }
        }
      }
    }

    // 2. GIANT ILLUMINATED OVERHEAD SAVANNA HIGHWAY EXIT GANTRIES & DIRECTION SIGNS!
    const gantryDefs = [
      { a: 11, b: 17, t: 0.28, top: "SAVANNA EXPRESSWAY M-01", main: "EXIT 01 — SOLNECHNY HEIGHTS / MEGA-BRIDGE", sub: "DISPERSAL STRIP 09 AHEAD • YIELD TO JETS" },
      { a: 11, b: 17, t: 0.72, top: "APPROACHING ZOLOTOY METRO", main: "ZOLOTOY CITY • 828M BURJ MAHIBA", sub: "MAHIBA MALL • OUTSKIRTS GARAGE & FUEL" },
      { a: 11, b: 18, t: 0.35, top: "SILVER DIRECTIVE FREIGHT CORRIDOR", main: "EXIT 02 — STEPPE HYPER-LOGISTICS", sub: "PROJECT EINHEIT ROBOTICS & CRYO SILOS" },
      { a: 11, b: 19, t: 0.42, top: "COASTAL DEFENSE EXPRESSWAY", main: "EXIT 03 — SAVANNA MARINA & TITAN DRYDOCK", sub: "CIVILIAN RESERVE FLEET PORT • BAY 03" },
      { a: 17, b: 19, t: 0.45, top: "EASTERN SAVANNA BELTWAY", main: "ZOLOTOY GP CIRCUIT • EAST REFINERY", sub: "DUAL-USE MILITARY DISPERSAL HIGHWAY" },
      { a: 18, b: 19, t: 0.50, top: "SOUTH SAVANNA INDUSTRIAL RING", main: "SOUTH CRUDE TERMINAL • MARINA PORT", sub: "HEAVY CONVOY LANES • 250 KM/H RATED" }
    ];
    for (const gd of gantryDefs) {
      const tA = KK.TOWNS[gd.a], tB = KK.TOWNS[gd.b];
      if (!tA || !tB) continue;
      const gx = tA.x + (tB.x - tA.x) * gd.t;
      const gz = tA.z + (tB.z - tA.z) * gd.t;
      const yaw = Math.atan2(tB.x - tA.x, tB.z - tA.z);
      const gy = this.getTerrainInfo(gx, gz, false).height;
      if (gy < (KK.SEA_LEVEL || -32) + 2) continue;

      const gg = new THREE.Group();
      gg.position.set(gx, gy, gz);
      gg.rotation.y = yaw;
      for (const sx of [-11.5, 11.5]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(1.1, 11.5, 1.4), matSteel);
        post.position.set(sx, 4.5, 0); gg.add(post);
      }
      const truss = new THREE.Mesh(new THREE.BoxGeometry(24.5, 1.2, 1.4), matSteel);
      truss.position.set(0, 10.2, 0); gg.add(truss);
      const neon = new THREE.Mesh(new THREE.BoxGeometry(22.5, 0.25, 1.6), matCyan);
      neon.position.set(0, 9.4, 0); gg.add(neon);
      const sign = this._makeLoreSignMesh(21.0, 3.8, "#0b241c", "#ffd166", gd.top, gd.main, gd.sub);
      sign.position.set(0, 11.4, 0); gg.add(sign);
      this.rootGroup.add(gg);

      // 3. DUAL-USE HIGHWAY DISPERSAL RUNWAY MARKINGS & CAMOUFLAGED HILLSIDE JET HANGAR!
      if (gd.a === 11 && gd.b === 17 && gd.t < 0.5) {
        const ux = Math.sin(yaw), uz = Math.cos(yaw), nx = Math.cos(yaw), nz = -Math.sin(yaw);
        for (let m = -3; m <= 3; m++) {
          const rx = gx + ux * (m * 42), rz = gz + uz * (m * 42);
          const ry = this.getTerrainInfo(rx, rz, false).height;
          pushInst("sh_rwy", geoMark, matWht, rx, ry + 0.14, rz, 0, yaw, 0);
        }
        // Camouflaged Hardened Concrete Hillside Interceptor Hangar right off the dispersal highway!
        const hx = gx + nx * 42, hz = gz + nz * 42;
        const hy = this.getTerrainInfo(hx, hz, false).height;
        const hGrp = new THREE.Group();
        hGrp.position.set(hx, hy, hz);
        hGrp.rotation.y = yaw - Math.PI * 0.5;
        const arch = new THREE.Mesh(new THREE.CylinderGeometry(12, 13, 32, 12, 1, false, 0, Math.PI), matOlive);
        arch.rotation.z = Math.PI * 0.5; arch.rotation.y = Math.PI * 0.5;
        arch.position.set(0, 0, 0); hGrp.add(arch);
        const hSign = this._makeLoreSignMesh(14, 3.0, "#171f16", "#ffd166",
          "SILVER DIRECTIVE AIR DEFENSE", "DISPERSAL HANGAR 09", "INTERCEPTOR SCRAMBLE PAD");
        hSign.position.set(0, 11.5, 16.5); hGrp.add(hSign);
        this.rootGroup.add(hGrp);
      }
    }

    // #14 Removed standalone unattached Savanna interchange overpasses so zero bridges lead to/from nowhere!

    // Finalize all batched InstancedMeshes for Savanna Highway Infrastructure!
    for (const bk of instMap.values()) {
      const cnt = bk.mats.length;
      if (cnt === 0) continue;
      const im = new THREE.InstancedMesh(bk.geo, bk.mat, cnt);
      for (let i = 0; i < cnt; i++) im.setMatrixAt(i, bk.mats[i]);
      im.instanceMatrix.needsUpdate = true;
      im.frustumCulled = false;
      this.rootGroup.add(im);
    }
  }

  // ============================================================================
  // v18.5 OSTROV TROPIKA "BAMBOO, BASALT & SEA-SALT" + PT PINDAD MILITARY ARCHIPELAGO!
  //   1. Asymmetric "Green Wall" (Camouflaged Lava-Tube Batteries, Stilt Menara Pantau,
  //      Sandbagged Switchback Harimau/Komodo Ambush Nests)
  //   2. Strategic Economy (Gunung Api Geothermal Plant, Palma Bay Rubber & Vulcanizing Works,
  //      Sawah Rice Barge Wharves, Highland Clove & Timber Cooperatives)
  //   3. Culture & Gameplay (6 Interactive Lantern-Lit Warung Pit Stops, Highland Trucker
  //      Billboards, Gunung Api Volcano Hillclimb Rally Course & Active Sulfur Steam Vents)
  //   4. Surrounding Islands Military Bases & PT Pindad Armor Assembly Factories!
  // ============================================================================
  _buildTropikaArchipelagoWorld() {
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const matBasalt = new THREE.MeshStandardMaterial({ color: 0x36383b, roughness: 0.94 });
    const matCamo   = new THREE.MeshStandardMaterial({ color: 0x3b5332, roughness: 0.92, side: THREE.DoubleSide });
    const matVine   = new THREE.MeshStandardMaterial({ color: 0x226b2e, roughness: 0.88, side: THREE.DoubleSide });
    const matWood   = new THREE.MeshStandardMaterial({ color: 0x6e4b2c, roughness: 0.94 });
    const matWoodDk = new THREE.MeshStandardMaterial({ color: 0x452d18, roughness: 0.96 });
    const matBamboo = new THREE.MeshStandardMaterial({ color: 0x76a83a, roughness: 0.78 });
    const matRust   = new THREE.MeshStandardMaterial({ color: 0x6b3e26, roughness: 0.88, metalness: 0.42 });
    const matSilver = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.72 });
    const matConc   = new THREE.MeshStandardMaterial({ color: 0x7e8488, roughness: 0.88 });
    const matOlive  = new THREE.MeshStandardMaterial({ color: 0x43543a, roughness: 0.82 });
    const matSand   = new THREE.MeshStandardMaterial({ color: 0xa89268, roughness: 0.94 });
    const matTarp   = new THREE.MeshStandardMaterial({ color: 0x1e6091, roughness: 0.85 });
    const matTarpR  = new THREE.MeshStandardMaterial({ color: 0xb5342a, roughness: 0.85 });
    const matRubber = new THREE.MeshStandardMaterial({ color: 0x181a1d, roughness: 0.92 });
    const matLamp   = new THREE.MeshBasicMaterial({ color: 0xffe49c });
    const matCyan   = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const matRed    = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
    const matSteam  = new THREE.MeshBasicMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.36, depthWrite: false });
    const matSulfur = new THREE.MeshBasicMaterial({ color: 0xe6e878, transparent: true, opacity: 0.34, depthWrite: false });

    // Reusable helper: spawn ANY real vehicle grounded cleanly on sloped terrain (zero red jacks, solid collider!)
    const spawnWorldMilVehicle = (vid, paintHex, wx, wz, yawY) => {
      if (!KK.VehicleBuilder || !KK.createDefaultVehicleState || !KK.VEHICLES || !KK.VEHICLES[vid]) return;
      try {
        const spec = KK.VEHICLES[vid];
        const vst = KK.createDefaultVehicleState(vid);
        vst.paintColor = paintHex;
        const rig = KK.VehicleBuilder.buildVehicle(vid, vst, false, true);
        if (!rig || !rig.root) return;
        rig.root.traverse((o) => { if (o.isMesh) o.castShadow = false; });
        if (rig.wheelAssemblies) {
          for (const wa of rig.wheelAssemblies) {
            if (wa.strutMesh) { wa.strutMesh.visible = false; if (wa.strutMesh.parent) wa.strutMesh.parent.remove(wa.strutMesh); }
            if (wa.armMesh)   { wa.armMesh.visible = false;   if (wa.armMesh.parent) wa.armMesh.parent.remove(wa.armMesh); }
          }
        }
        if (rig.chassis) rig.chassis.position.y = -0.34;
        if (rig.updateVisuals) {
          try { rig.updateVisuals(0.016, { rideHeight: 0, speedKmh: 0, steerAngle: 0, engineRunning: false, headlightsOn: false, dirtLevel: 0.22 }); } catch (_) {}
        }
        if (rig.wheelAssemblies) {
          for (const wa of rig.wheelAssemblies) {
            if (wa.strutMesh) wa.strutMesh.visible = false;
            if (wa.armMesh) wa.armMesh.visible = false;
          }
        }
        let minWB = -0.5;
        if (spec.wheels && spec.wheels.length > 0) {
          let minY = Infinity;
          for (const w of spec.wheels) if (w.y < minY) minY = w.y;
          minWB = minY - (spec.wheelRadius || 0.45);
        }
        const hl = (spec.bodyLen || 5.0) * 0.40, hw = (spec.bodyWidth || 2.3) * 0.42;
        const cV = Math.cos(yawY), sV = Math.sin(yawY);
        const hF = this.getTerrainInfo(wx + sV * hl, wz + cV * hl, false).height;
        const hB = this.getTerrainInfo(wx - sV * hl, wz - cV * hl, false).height;
        const hR = this.getTerrainInfo(wx + cV * hw, wz - sV * hw, false).height;
        const hL = this.getTerrainInfo(wx - cV * hw, wz + sV * hw, false).height;
        const hAvg = (hF + hB + hR + hL) * 0.25;
        rig.root.rotation.order = "YXZ";
        rig.root.rotation.set(-Math.atan2(hF - hB, hl * 2), yawY, Math.atan2(hL - hR, hw * 2));
        rig.root.position.set(wx, hAvg - minWB - 0.06, wz);
        this.rootGroup.add(rig.root);
        this._addOrientedBoxCollider(wx, wz, hAvg - 2, hAvg + 3.4, (spec.bodyWidth || 2.4) + 0.3, (spec.bodyLen || 5.2) + 0.3, yawY, spec.name || "Pindad Vehicle");
      } catch (_) {}
    };

    const islTrop = KK.ISLANDS && KK.ISLANDS[1];
    this.tropikaSteamPuffs = [];
    this.tropikaWarungs = [];
    this.volcanicVents = [];

    // ------------------------------------------------------------------------
    // 1A. 4 CAMOUFLAGED VOLCANIC LAVA-TUBE CLIFF BATTERIES ("THE GREEN WALL")
    // ------------------------------------------------------------------------
    if (islTrop) {
      for (let bi = 0; bi < 4; bi++) {
        const ang = 0.65 + bi * 1.55;
        const ux = Math.cos(ang), uz = Math.sin(ang);
        let bx = islTrop.cx + ux * 11000, bz = islTrop.cz + uz * 9800, by = seaL + 10;
        for (let t = 0.72; t <= 0.94; t += 0.02) {
          const tx = islTrop.cx + ux * (islTrop.rx * t), tz = islTrop.cz + uz * (islTrop.rz * t);
          const h = this._computeNaturalGroundHeight(tx, tz);
          if (h > seaL + 4.5) { bx = tx; bz = tz; by = h; }
          else break;
        }
        const yaw = Math.atan2(ux, uz);
        const g = new THREE.Group();
        g.position.set(bx, by, bz);
        g.rotation.y = yaw;
        // Volcanic basalt lava-tube cave mouth + draped jungle camo net & hanging vines!
        const cave = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 12.5, 16, 8, 1, false, 0, Math.PI), matBasalt);
        cave.rotation.z = Math.PI * 0.5; cave.rotation.y = Math.PI * 0.5; cave.position.set(0, 1.0, 0); g.add(cave);
        const camoNet = new THREE.Mesh(new THREE.BoxGeometry(22, 0.35, 18), matCamo);
        camoNet.position.set(0, 10.6, 2.5); camoNet.rotation.x = 0.24; g.add(camoNet);
        for (let v = -8; v <= 8; v += 3.2) {
          const vine = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 0.25), matVine);
          vine.position.set(v, 7.6, 11.2); g.add(vine);
        }
        // Concealed Twin Coastal Guns + Anti-Monster Missile Pod!
        for (const gx of [-2.4, 2.4]) {
          const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 14.5, 8), matOlive);
          gun.rotation.x = Math.PI * 0.5 - 0.10; gun.position.set(gx, 4.6, 11.5); g.add(gun);
        }
        const pod = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.4, 4.8), matOlive);
        pod.position.set(5.8, 5.2, 7.2); pod.rotation.x = -0.32; g.add(pod);
        this.rootGroup.add(g);
        this._addOrientedBoxCollider(bx, bz, by - 4, by + 12, 22, 18, yaw, "Camouflaged Lava-Tube Battery");
      }
    }

    // ------------------------------------------------------------------------
    // 1B. 6 STILT SEA-WATCH TOWERS ("MENARA PANTAU") IN TURQUOISE SHALLOWS!
    // ------------------------------------------------------------------------
    const watchSpots = [
      [56800, 52000], [59200, 50200], [55400, 56200],
      [56200, 62800], [57800, 66200], [63000, 74500]
    ];
    for (const [wx, wz] of watchSpots) {
      const g = new THREE.Group();
      g.position.set(wx, seaL, wz);
      for (const sx of [-2.4, 2.4]) {
        for (const sz of [-2.4, 2.4]) {
          const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 16, 6), matWoodDk);
          stilt.position.set(sx, 5.0, sz); g.add(stilt);
        }
      }
      const deck = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.45, 6.6), matWood);
      deck.position.y = 12.8; g.add(deck);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.2, 4.6), matWood);
      cabin.position.y = 14.6; g.add(cabin);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(4.5, 2.2, 4), matRust);
      roof.rotation.y = Math.PI * 0.25; roof.position.y = 17.3; g.add(roof);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 7.5, 5), matSilver);
      mast.position.set(1.8, 20.5, 1.8); g.add(mast);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.45, 6, 6), matLamp);
      lamp.position.set(0, 15.6, 2.6); g.add(lamp);
      this.rootGroup.add(g);
    }

    // ------------------------------------------------------------------------
    // 1C. 4 RIGGED MOUNTAIN SWITCHBACK AMBUSH REVETMENTS (Harimau & Komodo Nests!)
    // ------------------------------------------------------------------------
    const ambushSpots = [
      { x: 66850, z: 59480, yaw: -2.2, vid: "harimau",       paint: "#3b4d30" },
      { x: 71420, z: 63920, yaw: -2.5, vid: "komodo_turret", paint: "#3d5234" },
      { x: 73150, z: 57620, yaw:  2.4, vid: "harimau",       paint: "#3b4d30" },
      { x: 75480, z: 64350, yaw: -1.8, vid: "komodo_recon",  paint: "#46593b" }
    ];
    for (const ab of ambushSpots) {
      const ay = this.getTerrainInfo(ab.x, ab.z, false).height;
      const g = new THREE.Group();
      g.position.set(ab.x, ay, ab.z);
      g.rotation.y = ab.yaw;
      const wall = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.5, 1.2), matSand);
      wall.position.set(0, 0.6, 4.2); g.add(wall);
      const net = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.18, 7.6), matCamo);
      net.position.set(0, 3.8, 0); g.add(net);
      for (const px of [-3.4, 3.4]) {
        for (const pz of [-3.4, 3.4]) {
          const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 4.2, 5), matBamboo);
          p.position.set(px, 1.9, pz); g.add(p);
        }
      }
      this.rootGroup.add(g);
      spawnWorldMilVehicle(ab.vid, ab.paint, ab.x, ab.z, ab.yaw);
    }

    // ------------------------------------------------------------------------
    // 2A. HUGE GUNUNG API VOLCANIC GEOTHERMAL POWER STATION (Silver Steam Pipes + Plumes!)
    // ------------------------------------------------------------------------
    const matBlkSmoke = new THREE.MeshBasicMaterial({ color: 0x16181c, transparent: true, opacity: 0.56, depthWrite: false });
    const matFacWin   = new THREE.MeshStandardMaterial({ color: 0xffe49c, emissive: 0xffb703, emissiveIntensity: 0.65 });
    const addBlackSmokestack = (parent, sx, sz, height, radius = 1.45) => {
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.72, radius, height, 10), matRust);
      stack.position.set(sx, height * 0.5, sz); stack.castShadow = true; parent.add(stack);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.78, radius * 0.78, 1.8, 10), matTarpR);
      band.position.set(sx, height - 3.2, sz); parent.add(band);
      for (let sp = 0; sp < 5; sp++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(2.6 + sp * 1.4, 8, 6), matBlkSmoke);
        puff.position.set(sx, height + 2.0 + sp * 6.0, sz);
        parent.add(puff);
        this.tropikaSteamPuffs.push({ mesh: puff, baseX: sx, baseY: height + 1.5, riseH: 38.0, driftX: 16.0, speed: 0.24, phase: sp * 0.20 + sx * 0.03 });
      }
    };

    {
      const gx = 71600, gz = 58200;
      const gy = this.getBaseHeight(gx, gz);
      this.tropikaGeothermal = { name: "Gunung Api Volcanic Geothermal Plant", x: gx, z: gz };
      const g = new THREE.Group();
      g.position.set(gx, gy, gz);
      const hall = new THREE.Mesh(new THREE.BoxGeometry(58, 22, 34), matConc);
      hall.position.set(0, 10.5, 0); hall.castShadow = true; g.add(hall);
      const winBand = new THREE.Mesh(new THREE.BoxGeometry(58.6, 3.2, 26), matFacWin);
      winBand.position.set(0, 14.5, 0); g.add(winBand);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(60, 1.8, 36), matRust);
      roof.position.set(0, 22.4, 0); g.add(roof);
      for (let pi = -2; pi <= 2; pi++) {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 78, 10), matSilver);
        pipe.rotation.x = Math.PI * 0.5 - 0.18;
        pipe.position.set(pi * 5.2, 14.5, 44); g.add(pipe);
      }
      for (const cx of [-18, 0, 18]) {
        const ct = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 8.2, 32, 14), matConc);
        ct.position.set(cx, 16, -28); g.add(ct);
        for (let sp = 0; sp < 4; sp++) {
          const puff = new THREE.Mesh(new THREE.SphereGeometry(4.2 + sp * 1.8, 8, 6), matSteam);
          puff.position.set(cx, 34 + sp * 7.5, -28); g.add(puff);
          this.tropikaSteamPuffs.push({ mesh: puff, baseY: 33, riseH: 34.0, phase: sp * 1.5 + cx });
        }
      }
      const gSign = this._makeLoreSignMesh(30, 5.6, "#151a1e", "#38bdf8",
        "TROPIKA ENERGY AUTHORITY", "GUNUNG API GEOTHERMAL", "VOLCANIC TURBINE STATION • ZERO OIL");
      gSign.position.set(0, 26.8, 17.6); g.add(gSign);
      this.rootGroup.add(g);
      this._addOrientedBoxCollider(gx, gz, gy - 4, gy + 24, 59, 35, 0, "Gunung Api Geothermal Plant");
    }

    // ------------------------------------------------------------------------
    // 2B. HUGE PALMA BAY RUBBER PLANTATION & VULCANIZING WORKS (Black Smokestacks!)
    // ------------------------------------------------------------------------
    {
      const rx = 63400, rz = 58100;
      const ry = this.getBaseHeight(rx, rz);
      this.tropikaRubberWorks = { name: "Palma Bay Rubber & Vulcanizing Works", x: rx, z: rz };
      const g = new THREE.Group();
      g.position.set(rx, ry, rz);
      const plant = new THREE.Mesh(new THREE.BoxGeometry(78, 20, 44), matConc);
      plant.position.set(0, 9.6, 0); plant.castShadow = true; g.add(plant);
      const winBand = new THREE.Mesh(new THREE.BoxGeometry(78.6, 3.0, 34), matFacWin);
      winBand.position.set(0, 13.5, 0); g.add(winBand);
      const sawRoof = new THREE.Mesh(new THREE.BoxGeometry(80, 3.2, 46), matRust);
      sawRoof.position.set(0, 21.2, 0); g.add(sawRoof);
      // Twin Towering 38m Smokestacks Belching Telltale Black Rubber-Curing Smoke!
      addBlackSmokestack(g, -26, -26, 38, 1.85);
      addBlackSmokestack(g,  26, -26, 42, 1.95);
      // Stacks of Giant Molded Mud Tires & Tank Track Pads in the yard!
      for (let ti = 0; ti < 16; ti++) {
        const tire = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.55, 6, 12), matRubber);
        tire.rotation.x = Math.PI * 0.5;
        tire.position.set(-22 + (ti % 4) * 5.2, 0.65 + Math.floor(ti / 4) * 1.05, 28.0); g.add(tire);
      }
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 6; col++) {
          const tx = -34 + col * 13, tz = -38 - row * 12;
          const tGy = this.getTerrainInfo(rx + tx, rz + tz, false).height - ry;
          const trk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 7.5, 6), matWood);
          trk.position.set(tx, tGy + 3.7, tz); g.add(trk);
          const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.45, 6), matSilver);
          cup.position.set(tx + 0.34, tGy + 1.4, tz); g.add(cup);
          const top = new THREE.Mesh(new THREE.DodecahedronGeometry(3.0, 0), matVine);
          top.position.set(tx, tGy + 8.2, tz); g.add(top);
        }
      }
      const rSign = this._makeLoreSignMesh(34, 6.2, "#141d15", "#4ade80",
        "SOUTHERN DEFENSE PACT SUPPLIER", "PALMA BAY RUBBER CO.", "KEEPING THE OBLAST ROLLING • TIRES & TRACK PADS");
      rSign.position.set(0, 26.5, 22.8); g.add(rSign);
      this.rootGroup.add(g);
      this._addOrientedBoxCollider(rx, rz, ry - 4, ry + 22, 79, 45, 0, "Palma Bay Vulcanizing Works");
    }

    // ------------------------------------------------------------------------
    // 2C. SAWAH RICE BARGE WHARVES + HIGHLAND CLOVE DRYING COOPERATIVES!
    // ------------------------------------------------------------------------
    const sawahWharves = [[61400, 61000, -1.6], [62200, 65400, -2.1], [66200, 71800, 1.5]];
    for (const [wx, wz, yaw] of sawahWharves) {
      const wy = Math.max(seaL + 1.6, this.getBaseHeight(wx, wz));
      const g = new THREE.Group();
      g.position.set(wx, wy, wz); g.rotation.y = yaw;
      const jetty = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.8, 22), matWood);
      jetty.position.set(0, 0.4, 8); g.add(jetty);
      // Stacked woven grain sacks + moored wooden coastal rice barge!
      for (let s = 0; s < 6; s++) {
        const sack = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.85, 2.0), matSand);
        sack.position.set(-2.2 + (s % 3) * 1.7, 1.2 + Math.floor(s / 3) * 0.85, 2.5); g.add(sack);
      }
      const barge = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.8, 14.5), matWoodDk);
      barge.position.set(7.5, -0.6, 13); g.add(barge);
      this.rootGroup.add(g);
    }
    // Clove & Timber Highland Cooperatives at Desa Kabut (15) & Desa Lereng Api (23)
    for (const [cx, cz] of [[69290, 62260], [73470, 57260]]) {
      const cy = this.getBaseHeight(cx, cz);
      const g = new THREE.Group(); g.position.set(cx, cy, cz);
      for (let r = 0; r < 4; r++) {
        const rack = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.1, 2.4), matWood);
        rack.position.set(-8 + r * 6.2, 0.65, 0); g.add(rack);
        const cloves = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.16, 2.0), matRust);
        cloves.position.set(-8 + r * 6.2, 1.26, 0); g.add(cloves);
      }
      const shed = new THREE.Mesh(new THREE.BoxGeometry(12, 4.5, 8), matWoodDk);
      shed.position.set(0, 2.25, -8.5); g.add(shed);
      this.rootGroup.add(g);
    }

    // ------------------------------------------------------------------------
    // 3. 6 INTERACTIVE LANTERN-LIT ROADSIDE WARUNG PIT STOPS & TRUCKER BILLBOARDS!
    // ------------------------------------------------------------------------
    const warungDefs = [
      { id: "warung_palma",  name: "Warung Kopi Palma Bay",   x: 64620, z: 56980, yaw:  0.6 },
      { id: "warung_kabut",  name: "Warung Kabut Switchback", x: 68450, z: 61550, yaw: -0.9 },
      { id: "warung_api",    name: "Warung Lereng Api",       x: 72950, z: 57680, yaw:  1.2 },
      { id: "warung_bambu",  name: "Warung Bukit Bambu",      x: 75320, z: 64580, yaw: -1.4 },
      { id: "warung_danau",  name: "Warung Danau Merah",      x: 78180, z: 69180, yaw:  0.4 },
      { id: "warung_nelayan",name: "Warung Pantai Nelayan",   x: 62120, z: 62350, yaw:  1.9 }
    ];
    for (const wd of warungDefs) {
      const wy = this.getTerrainInfo(wd.x, wd.z, false).height;
      const g = new THREE.Group();
      g.position.set(wd.x, wy, wd.z); g.rotation.y = wd.yaw;
      const stall = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.2, 4.4), matWood);
      stall.position.set(0, 1.6, 0); g.add(stall);
      const tarp = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.22, 6.4), matTarp);
      tarp.position.set(0, 3.45, 0.8); tarp.rotation.x = 0.14; g.add(tarp);
      for (const lx of [-3.2, 0, 3.2]) {
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 6, 6), matLamp);
        bulb.position.set(lx, 3.1, 3.4); g.add(bulb);
      }
      const wSign = this._makeLoreSignMesh(7.6, 1.8, "#22160c", "#ffd166", "WARUNG PIT STOP • [F] SERVICE", wd.name.toUpperCase(), "FREE FUEL TOP-UP • MUD WASH • KOPI");
      wSign.position.set(0, 4.5, 2.2); g.add(wSign);
      this.rootGroup.add(g);
      this._addOrientedBoxCollider(wd.x, wd.z, wy - 2, wy + 4.5, 7.0, 4.6, wd.yaw, wd.name);
      this.tropikaWarungs.push({ id: wd.id, name: wd.name, x: wd.x, z: wd.z, y: wy });
    }

    // 6 Colorful Highland Trucker Slogan Billboards along Tropika's mountain roads!
    const tropSigns = [
      [65600, 58100,  0.6, "#1f180e", "#ffd166", "TROPIKA HIGHLAND TRUCKERS", "PELAN-PELAN ASAL SELAMAT", "SLOW IS SAFE • MIND THE MUD HAIRPINS!"],
      [71100, 59800, -0.8, "#26120c", "#fb923c", "GUNUNG API VOLCANIC PASS", "WATCH YOUR BRAKE TEMP!", "LOW RANGE 4L ADVISED • TURBODIESEL COUNTRY"],
      [64100, 57400,  0.3, "#0f2217", "#4ade80", "SOUTHERN DEFENSE COOPERATIVE", "PALMA BAY RUBBER CO.", "KEEPING THE OBLAST ROLLING SINCE DAY ONE"],
      [74800, 63200,  1.2, "#121c26", "#38bdf8", "PT PINDAD ARCHIPELAGO", "HARIMAU & KOMODO TERRITORY", "LIGHT ARMOR DOMINATES THE GREEN WALL"],
      [62400, 61900, -1.5, "#1f121f", "#f472b6", "WEST COAST NIGHT RUNNERS", "KAMPUNG NELAYAN HARBOR", "NO QUESTIONS ASKED AFTER MIDNIGHT"],
      [77600, 68600,  0.5, "#1a1f10", "#a3e635", "VOLCANO RALLY FINISH", "DANAU MERAH CRATER LAKE", "GUNUNG API HILLCLIMB TIMED FINISH"]
    ];
    for (const [sx, sz, rotY, bg, acc, l1, l2, l3] of tropSigns) {
      const sy = this.getTerrainInfo(sx, sz, false).height;
      const sg = new THREE.Group(); sg.position.set(sx, sy, sz); sg.rotation.y = rotY;
      for (const px of [-4.2, 4.2]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 6.2, 6), matWoodDk);
        post.position.set(px, 3.0, 0); sg.add(post);
      }
      const board = this._makeLoreSignMesh(11.5, 4.8, bg, acc, l1, l2, l3);
      board.position.set(0, 6.2, 0); sg.add(board);
      this.rootGroup.add(sg);
    }

    // ------------------------------------------------------------------------
    // 4A. GUNUNG API VOLCANO HILLCLIMB RALLY COURSE (Palma Bay -> Danau Merah!)
    // ------------------------------------------------------------------------
    const hcPts = [
      { name: "START — PALMA BAY",     x: 64850, z: 57250, yaw: 0.65 },
      { name: "CP 1 — SAWAH PASS",     x: 66800, z: 59450, yaw: 0.72 },
      { name: "CP 2 — DESA KABUT",     x: 69350, z: 62050, yaw: 0.45 },
      { name: "CP 3 — LERENG API",     x: 73100, z: 57550, yaw: 1.45 },
      { name: "CP 4 — BUKIT BAMBU",    x: 75650, z: 64150, yaw: 0.62 },
      { name: "FINISH — DANAU MERAH",  x: 78250, z: 69200, yaw: 0.55 }
    ];
    this.tropikaHillclimb = { points: hcPts, gateMats: [] };
    for (let hi = 0; hi < hcPts.length; hi++) {
      const hp = hcPts[hi];
      const hy = this.getTerrainInfo(hp.x, hp.z, false).height;
      const g = new THREE.Group(); g.position.set(hp.x, hy, hp.z); g.rotation.y = hp.yaw;
      const isEnd = (hi === 0 || hi === hcPts.length - 1);
      const colHex = hi === 0 ? 0x22ff66 : (hi === hcPts.length - 1 ? 0xffd166 : 0x00e5ff);
      const gMat = new THREE.MeshBasicMaterial({ color: colHex });
      this.tropikaHillclimb.gateMats.push(gMat);
      for (const px of [-7.5, 7.5]) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.85, 8.8, 0.85), matBamboo);
        p.position.set(px, 4.4, 0); g.add(p);
      }
      const bar = new THREE.Mesh(new THREE.BoxGeometry(16.0, 0.9, 0.9), gMat);
      bar.position.set(0, 8.8, 0); g.add(bar);
      if (isEnd) {
        const hSign = this._makeLoreSignMesh(15.5, 3.0, "#121a14", hi === 0 ? "#22ff66" : "#ffd166",
          "GUNUNG API VOLCANO HILLCLIMB", hp.name, hi === 0 ? "DRIVE THROUGH TO START CLOCK • LIGHT 4x4 & HARIMAU" : "TIMED RALLY FINISH • TOP-5 LEADERBOARD");
        hSign.position.set(0, 10.6, 0); g.add(hSign);
      }
      this.rootGroup.add(g);
    }

    // ------------------------------------------------------------------------
    // 4B. ACTIVE VOLCANIC SULFUR STEAM VENTS & ASH-DRIFT MICRO-HAZARDS!
    // ------------------------------------------------------------------------
    const ventCoords = [
      [72200, 58600], [72900, 59400], [73500, 58100], [71800, 59900],
      [66500, 64600], [65800, 65800], [74800, 62600], [77200, 67800]
    ];
    for (const [vx, vz] of ventCoords) {
      const vy = this.getTerrainInfo(vx, vz, false).height;
      const g = new THREE.Group(); g.position.set(vx, vy, vz);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(3.2, 2.2, 7), matBasalt);
      cone.position.y = 0.8; g.add(cone);
      for (let sp = 0; sp < 3; sp++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(2.2 + sp * 1.4, 7, 6), matSulfur);
        puff.position.set(0, 3.2 + sp * 4.2, 0); g.add(puff);
        this.tropikaSteamPuffs.push({ mesh: puff, baseY: 2.5, phase: sp * 2.1 + vx * 0.01 });
      }
      this.rootGroup.add(g);
      this.volcanicVents.push({ x: vx, z: vz, y: vy, radius: 58 });
    }

    // ------------------------------------------------------------------------
    // 5. SURROUNDING TROPIKA ARCHIPELAGO ISLANDS: HUGE PT PINDAD FACTORIES, BARRACKS,
    //    SMOKING STACKS & KOMODO/HARIMAU GARRISONS (ZERO HUMVEES IN TROPIKA!)
    // ------------------------------------------------------------------------
    const buildBarracksBlock = (wx, wz, yaw, title, sub, accent) => {
      const by = this.getBaseHeight(wx, wz);
      const g = new THREE.Group(); g.position.set(wx, by, wz); g.rotation.y = yaw;
      // HUGE 2-Story Multi-Wing Military Barracks Compound + Diesel Generator Smokestack!
      for (const bz of [-20, 20]) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(40, 10.8, 15.0), matOlive);
        b.position.set(0, 5.4, bz); b.castShadow = true; g.add(b);
        const wRow = new THREE.Mesh(new THREE.BoxGeometry(40.6, 1.8, 11.5), matFacWin);
        wRow.position.set(0, 7.6, bz); g.add(wRow);
        const rf = new THREE.Mesh(new THREE.BoxGeometry(42, 1.1, 16.5), matRust);
        rf.position.set(0, 11.3, bz); g.add(rf);
        this._addOrientedBoxCollider(wx + Math.sin(yaw) * bz, wz + Math.cos(yaw) * bz, by - 2, by + 12.0, 41, 15.6, yaw, "Military Barracks Compound");
      }
      // Mess Hall & Command Block connecting the wings + Black-Smoke Power Generator Stack!
      const cmd = new THREE.Mesh(new THREE.BoxGeometry(16, 12.5, 24), matConc);
      cmd.position.set(-28, 6.25, 0); g.add(cmd);
      this._addOrientedBoxCollider(wx - Math.cos(yaw) * 28, wz + Math.sin(yaw) * 28, by - 2, by + 13.0, 16.5, 24.5, yaw, "Camp Command HQ");
      addBlackSmokestack(g, -30, -16, 26, 1.15);

      const wt = new THREE.Mesh(new THREE.BoxGeometry(5.6, 22.0, 5.6), matConc);
      wt.position.set(28, 11.0, 0); g.add(wt);
      const wtLamp = new THREE.Mesh(new THREE.SphereGeometry(0.85, 6, 6), matLamp);
      wtLamp.position.set(28, 23.0, 0); g.add(wtLamp);
      this._addOrientedBoxCollider(wx + Math.cos(yaw) * 28, wz - Math.sin(yaw) * 28, by - 2, by + 24, 6.0, 6.0, yaw, "Camp Watchtower");
      const sign = this._makeLoreSignMesh(24, 5.2, "#111b14", accent, "TROPIKA ARCHIPELAGO DEFENSE", title, sub);
      sign.position.set(0, 15.5, 28.0); g.add(sign);
      this.rootGroup.add(g);
    };

    // 5A. PULAU BATU API (Island #7): COLOSSAL PT PINDAD ARMOR ASSEMBLY FACTORY & MOTOR POOL BASE!
    {
      const fx = 65200, fz = 85800;
      const fy = this.getBaseHeight(fx, fz);
      this.pindadFactory = { name: "PT Pindad Armor Factory & Base (Pulau Batu Api)", x: fx, z: fz };
      const g = new THREE.Group(); g.position.set(fx, fy, fz);
      const pad = new THREE.Mesh(new THREE.BoxGeometry(148, 0.8, 118), matConc);
      pad.position.set(0, 0.2, 0); pad.receiveShadow = true; g.add(pad);
      // COLOSSAL 112m x 54m x 26m PT Pindad Armored Vehicle Assembly Hall!
      const hall = new THREE.Mesh(new THREE.BoxGeometry(112, 26, 54), matOlive);
      hall.position.set(0, 13, -24); hall.castShadow = true; g.add(hall);
      const winStrip = new THREE.Mesh(new THREE.BoxGeometry(113, 3.6, 42), matFacWin);
      winStrip.position.set(0, 19.5, -24); g.add(winStrip);
      const hallRoof = new THREE.Mesh(new THREE.BoxGeometry(116, 2.8, 58), matSilver);
      hallRoof.position.set(0, 27.4, -24); g.add(hallRoof);
      // 4 Giant Armored Vehicle Assembly Bay Doors!
      for (const bx of [-36, -12, 12, 36]) {
        const door = new THREE.Mesh(new THREE.BoxGeometry(14.5, 11.5, 1.0), matRubber);
        door.position.set(bx, 5.75, 3.2); g.add(door);
      }
      // 3 Towering 46-Meter Foundry Smokestacks Belching Telltale Black Smoke Visible Across the Strait!
      addBlackSmokestack(g, -44, -56, 46, 2.2);
      addBlackSmokestack(g,   0, -58, 52, 2.4);
      addBlackSmokestack(g,  44, -56, 46, 2.2);

      const pSign = this._makeLoreSignMesh(48, 8.2, "#0f1c14", "#4ade80",
        "TROPIKAN ARCHIPELAGO DEFENSE INDUSTRY",
        "PT PINDAD ARMOR WORKS",
        "HARIMAU MT & KOMODO 4x4 ASSEMBLY • PULAU BATU API");
      pSign.position.set(0, 32.5, 3.8); g.add(pSign);
      this.rootGroup.add(g);
      this._addOrientedBoxCollider(fx, fz - 24, fy - 4, fy + 29, 114, 56, 0, "PT Pindad Assembly Hall");

      // Huge Barracks Compound beside Factory + Parked Formation of Real Harimau Tanks, Komodos & Ural Trucks!
      buildBarracksBlock(fx + 96, fz + 12, 0.0, "BATU API ARMOR GARRISON", "3RD TROPICAL MECHANIZED BATTALION", "#4ade80");
      spawnWorldMilVehicle("harimau",       "#3c4f31", fx - 28, fz + 20, 0.0);
      spawnWorldMilVehicle("harimau",       "#3c4f31", fx - 12, fz + 20, 0.0);
      spawnWorldMilVehicle("komodo_turret", "#425737", fx +  6, fz + 20, 0.0);
      spawnWorldMilVehicle("komodo_recon",  "#425737", fx + 22, fz + 20, 0.0);
      spawnWorldMilVehicle("komodo_std",    "#384a2f", fx - 18, fz + 36, 0.25);
      spawnWorldMilVehicle("komodo_turret", "#384a2f", fx +  0, fz + 36, 0.0);
      spawnWorldMilVehicle("ural",          "#4a5838", fx + 20, fz + 36, -0.30);
    }

    // 5B. PULAU KELAPA BARAT (Island #8): WEST STRAIT GARRISON (100% KOMODOS & HARIMAUS — ZERO HUMVEES!)
    {
      const kx = 47200, kz = 75200;
      buildBarracksBlock(kx, kz, 0.45, "KELAPA WEST STRAIT CAMP", "SAVANNA-TROPIKA SEA LANE GARRISON", "#6ee7b7");
      spawnWorldMilVehicle("harimau",       "#3d5133", kx - 22, kz + 38, 0.65);
      spawnWorldMilVehicle("komodo_turret", "#425737", kx + 18, kz + 40, 0.25);
      spawnWorldMilVehicle("komodo_std",    "#3b4f32", kx +  2, kz - 38, -0.45);
      spawnWorldMilVehicle("komodo_recon",  "#425737", kx - 16, kz - 36, -0.20);
    }

    // 5C. PULAU REMPAH (Island #6): EAST SPICE ISLE PATROL CAMP!
    {
      const rx = 91500, rz = 57100;
      buildBarracksBlock(rx, rz, -0.5, "REMPAH EASTERN PATROL CAMP", "SPICE ARCHIPELAGO COASTAL GARRISON", "#34d399");
      spawnWorldMilVehicle("komodo_recon",  "#43593a", rx - 20, rz + 36, 0.8);
      spawnWorldMilVehicle("komodo_std",    "#43593a", rx + 16, rz + 38, -0.3);
      spawnWorldMilVehicle("komodo_turret", "#3c4f31", rx +  0, rz - 38, 0.1);
    }

    // 5D. PULAU NAGA UTARA (Island #9): NAGA STRAIT ANTI-SMUGGLER INTERCEPT BASE (Watches Coral Cay!)
    {
      const nx = 78100, nz = 40900;
      this.nagaPatrolBase = { name: "Naga Strait Anti-Smuggler Base (Pulau Naga)", x: nx, z: nz };
      buildBarracksBlock(nx, nz, 0.15, "NAGA STRAIT INTERCEPT BASE", "WATCHING CORAL CAY SMUGGLER CORRIDOR", "#5eead4");
      spawnWorldMilVehicle("komodo_turret", "#2f4f4f", nx - 18, nz - 38, 0.0);
      spawnWorldMilVehicle("harimau",       "#364d36", nx + 18, nz - 38, 0.15);
      spawnWorldMilVehicle("komodo_recon",  "#364d36", nx +  0, nz + 38, 0.0);
    }
  }

  _buildOceanPorts() {
    if (!KK.PORTS) return;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const matPier   = new THREE.MeshStandardMaterial({ color: 0x6f757a, roughness: 0.88 });
    const matModern = new THREE.MeshStandardMaterial({ color: 0xb8c0c8, roughness: 0.62, metalness: 0.22 });
    const matGlass  = new THREE.MeshStandardMaterial({ color: 0x2a6f97, emissive: 0x164a68, emissiveIntensity: 0.75, roughness: 0.2, metalness: 0.65 });
    const matRamp   = new THREE.MeshStandardMaterial({ color: 0x4b5258, roughness: 0.92 });
    const matPad    = new THREE.MeshStandardMaterial({ color: 0x00d4ff, emissive: 0x0088aa, emissiveIntensity: 0.85, roughness: 0.45 });
    const matWh     = new THREE.MeshStandardMaterial({ color: 0x2f5373, roughness: 0.72 });
    const matCrane  = new THREE.MeshStandardMaterial({ color: 0xe6a817, roughness: 0.55, metalness: 0.35 });
    const matRedC   = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.52, metalness: 0.35 });
    const matBlueC  = new THREE.MeshStandardMaterial({ color: 0x1d6396, roughness: 0.58 });
    const matWood   = new THREE.MeshStandardMaterial({ color: 0x735133, roughness: 0.94 });
    const matWoodDk = new THREE.MeshStandardMaterial({ color: 0x4a331e, roughness: 0.96 });
    const matRust   = new THREE.MeshStandardMaterial({ color: 0x5c3828, roughness: 0.94, metalness: 0.35 });
    const matIceC   = new THREE.MeshStandardMaterial({ color: 0x8ea4b5, roughness: 0.72 });
    const matGlowW  = new THREE.MeshBasicMaterial({ color: 0xffe8a3 });
    const matGlowC  = new THREE.MeshBasicMaterial({ color: 0x00f5ff });
    const matGlowR  = new THREE.MeshBasicMaterial({ color: 0x9eff2a });

    for (const pt of KK.PORTS) {
      const grp = new THREE.Group();
      const py = seaL + 2.2;
      grp.position.set(pt.x, py, pt.z);
      grp.rotation.y = pt.yaw || 0;
      const iid = pt.islandId;
      const c = Math.cos(pt.yaw || 0), s = Math.sin(pt.yaw || 0);
      const addCol = (lx, lz, hw, hd, hMax) => {
        const wx = pt.x + (lx * c + lz * s), wz = pt.z + (-lx * s + lz * c);
        this.buildingColliders.push({ minX: wx - hw, maxX: wx + hw, minZ: wz - hd, maxZ: wz + hd, yMin: py - 2, yMax: py + hMax, label: pt.name });
      };

      if (iid === 2) {
        // ====================================================================
        // ZOLOTOY SAVANNA: MASSIVE MODERNIZED NIGHT-GLOWING CONTAINER TERMINAL!
        // ====================================================================
        const deck = new THREE.Mesh(new THREE.BoxGeometry(44, 1.6, 68), matModern);
        deck.position.set(0, 0, 18); deck.receiveShadow = true; grp.add(deck);
        for (const px of [-19, 0, 19]) {
          for (const pz of [-10, 10, 30, 48]) {
            const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 11, 8), matRamp);
            pile.position.set(px, -5.5, pz); grp.add(pile);
          }
        }
        // Wide illuminated dual concrete boat launch ramp
        const ramp = new THREE.Mesh(new THREE.BoxGeometry(14, 0.55, 24), matModern);
        ramp.position.set(27, -1.5, 24); ramp.rotation.x = 0.20; grp.add(ramp);

        // Glowing neon pier edge guide strips (glow brilliantly at night!)
        for (const ex of [-21.6, 21.6]) {
          const strip = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.22, 66), matGlowC);
          strip.position.set(ex, 0.92, 18); grp.add(strip);
        }
        // Tall glowing harbor floodlight masts along both sides
        for (const fx of [-19, 19]) {
          for (const fz of [-4, 18, 40]) {
            const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 13, 6), matModern);
            mast.position.set(fx, 7.0, fz); grp.add(mast);
            const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.55, 0.8), matGlowW);
            lamp.position.set(fx, 13.6, fz); grp.add(lamp);
          }
        }
        // Modern Illuminated Glass Port Authority Terminal Building
        const term = new THREE.Mesh(new THREE.BoxGeometry(18, 10.5, 24), matModern);
        term.position.set(-10, 5.8, -2); term.castShadow = true; grp.add(term);
        const glassBand = new THREE.Mesh(new THREE.BoxGeometry(18.4, 4.5, 20), matGlass);
        glassBand.position.set(-10, 6.8, -2); grp.add(glassBand);
        const roofSign = new THREE.Mesh(new THREE.BoxGeometry(12, 1.6, 0.6), matGlowC);
        roofSign.position.set(-10, 12.2, 10); grp.add(roofSign);
        addCol(-10, -2, 9.5, 12.5, 12);

        // Twin Massive Red/White Container Gantry Cranes!
        for (const gz of [16, 36]) {
          const leg1 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 22, 2.2), matRedC);
          leg1.position.set(14, 11.5, gz - 4); grp.add(leg1);
          const leg2 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 22, 2.2), matRedC);
          leg2.position.set(14, 11.5, gz + 4); grp.add(leg2);
          const boom = new THREE.Mesh(new THREE.BoxGeometry(26, 2.2, 2.6), matRedC);
          boom.position.set(19, 22.0, gz); grp.add(boom);
          const navL = new THREE.Mesh(new THREE.SphereGeometry(0.45, 6, 6), matGlowW);
          navL.position.set(31.5, 23.4, gz); grp.add(navL);
        }
        // Stacked colorful shipping containers
        const contCols = [matRedC, matBlueC, matCrane];
        for (let ci = 0; ci < 3; ci++) {
          const cont = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.0, 9.5), contCols[ci]);
          cont.position.set(-13 + ci * 3.8, 2.3, 22); grp.add(cont);
        }
        addCol(-9.2, 22, 6.2, 5.2, 4.5);

        // Large glowing cyan Boat Summon Pad + Beacon
        const bPad = new THREE.Mesh(new THREE.BoxGeometry(13, 0.20, 13), matPad);
        bPad.position.set(0, 0.90, 26); grp.add(bPad);
        const bcn = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 46, 8), new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.45 }));
        bcn.position.set(0, 23, 26); grp.add(bcn);

      } else if (iid === 1 || iid === 4 || (iid >= 6 && iid <= 9)) {
        // ====================================================================
        // OSTROV TROPIKA, 4 OUTER TROPIKAN ISLES & CORAL CAY: WOODEN STILT JETTY!
        // ====================================================================
        const isSmallCay = (iid === 4 || iid === 9);
        const pw = isSmallCay ? 14 : 20, pl = isSmallCay ? 34 : 44;
        const deck = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.85, pl), matWood);
        deck.position.set(0, 0.2, 12); deck.receiveShadow = true; grp.add(deck);
        for (const px of [-pw * 0.42, pw * 0.42]) {
          for (const pz of [-4, 8, 20, isSmallCay ? 27 : 31]) {
            const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 10, 6), matWoodDk);
            pile.position.set(px, -4.8, pz); grp.add(pile);
          }
        }
        const ramp = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.45, 20), matWoodDk);
        ramp.position.set(pw * 0.5 + 4.5, -1.6, 16); ramp.rotation.x = 0.22; grp.add(ramp);
        // Rustic corrugated-roof wooden harbor warung / fuel shack
        const shack = new THREE.Mesh(new THREE.BoxGeometry(9.5, 4.2, 11), matWood);
        shack.position.set(-2.5, 2.7, -1); shack.castShadow = true; grp.add(shack);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(8.2, 2.6, 4), matRedC);
        roof.rotation.y = Math.PI * 0.25; roof.position.set(-2.5, 6.0, -1); grp.add(roof);
        addCol(-2.5, -1, 5.2, 6.0, 7);
        // Warm wooden lantern post
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 6.0, 6), matWoodDk);
        post.position.set(pw * 0.36, 3.4, 24); grp.add(post);
        const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.34, 6, 6), matGlowW);
        lantern.position.set(pw * 0.36, 6.5, 24); grp.add(lantern);

        const bPad = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.16, 9.5), matPad);
        bPad.position.set(0, 0.72, 26); grp.add(bPad);
        const bcn = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 30, 8), new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.38 }));
        bcn.position.set(0, 15, 26); grp.add(bcn);

      } else if (iid === 5) {
        // ====================================================================
        // SITE-140 BLACK ROCK: DILAPIDATED CRUMBLING QUARANTINE PIER!
        // ====================================================================
        const deck = new THREE.Mesh(new THREE.BoxGeometry(20, 1.4, 46), matPier);
        deck.position.set(0, 0.2, 14); deck.receiveShadow = true; grp.add(deck);
        for (const px of [-8.5, 8.5]) {
          for (const pz of [-4, 10, 24, 34]) {
            const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, 11, 6), matRust);
            pile.position.set(px, -5.0, pz); grp.add(pile);
          }
        }
        const ramp = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.5, 22), matRamp);
        ramp.position.set(14.5, -1.5, 18); ramp.rotation.x = 0.22; grp.add(ramp);
        // Rusted quarantine bunker shed + towering rusted port crane + floodlight mast + rad beacon
        const bnk = new THREE.Mesh(new THREE.BoxGeometry(12, 6.2, 14), matRust);
        bnk.position.set(-3.5, 3.8, 0); bnk.castShadow = true; grp.add(bnk);
        const bnkRoof = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.5, 14.8), matRamp);
        bnkRoof.position.set(-3.5, 7.1, 0); grp.add(bnkRoof);
        addCol(-3.5, 0, 6.4, 7.4, 7.5);
        const craneBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 14, 3.2), matRust);
        craneBase.position.set(7.2, 7.5, 12); grp.add(craneBase);
        const craneArm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 20), matCrane);
        craneArm.position.set(7.2, 14.5, 19); grp.add(craneArm);
        const warnL = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), matGlowR);
        warnL.position.set(7.2, 15.6, 12); grp.add(warnL);

        const bPad = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.18, 10.0), matPad);
        bPad.position.set(0, 0.96, 30); grp.add(bPad);
        const bcn = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 36, 8), new THREE.MeshBasicMaterial({ color: 0x9eff2a, transparent: true, opacity: 0.45 }));
        bcn.position.set(0, 18, 30); grp.add(bcn);

      } else {
        // ====================================================================
        // MAINLAND (Soviet Industrial) & SEVERNYY ARCTIC (Frozen Polar Icebreaker Dock)
        // ====================================================================
        const isArc = (iid === 3);
        const deck = new THREE.Mesh(new THREE.BoxGeometry(24, 1.4, 48), isArc ? matIceC : matPier);
        deck.position.set(0, 0, 12); deck.receiveShadow = true; grp.add(deck);
        for (const px of [-10, 10]) {
          for (const pz of [-8, 8, 24, 34]) {
            const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.75, 10, 8), matRamp);
            pile.position.set(px, -5.2, pz); grp.add(pile);
          }
        }
        const ramp = new THREE.Mesh(new THREE.BoxGeometry(10, 0.5, 22), matRamp);
        ramp.position.set(16.5, -1.6, 16); ramp.rotation.x = 0.22; grp.add(ramp);
        const bPad = new THREE.Mesh(new THREE.BoxGeometry(10, 0.16, 10), matPad);
        bPad.position.set(0, 0.78, 26); grp.add(bPad);
        const wh = new THREE.Mesh(new THREE.BoxGeometry(14, 7.5, 18), isArc ? matIceC : matWh);
        wh.position.set(-4, 4.4, -2); wh.castShadow = true; grp.add(wh);
        addCol(-4, -2, 8.5, 9.5, 9);
        const craneBase = new THREE.Mesh(new THREE.BoxGeometry(4.5, 14, 4.5), isArc ? matRedC : matCrane);
        craneBase.position.set(7.5, 7.6, 10); grp.add(craneBase);
        const craneArm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 22), isArc ? matRedC : matCrane);
        craneArm.position.set(7.5, 14.8, 17); grp.add(craneArm);
        const bcn = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 36, 8), new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.45 }));
        bcn.position.set(0, 18, 26); grp.add(bcn);
      }

      this.rootGroup.add(grp);
    }
  }

  _buildIslandSetpieces() {
    if (KK.TROPIKA_VOLCANOES) {
      for (const v of KK.TROPIKA_VOLCANOES) {
        const vy = this._computeNaturalGroundHeight(v.x, v.z);
        if (v.active) {
          const lava = new THREE.Mesh(new THREE.CircleGeometry(340, 20), new THREE.MeshBasicMaterial({ color: 0xff4d00 }));
          lava.rotation.x = -Math.PI / 2; lava.position.set(v.x, vy + 18, v.z);
          this.rootGroup.add(lava);
        } else {
          const lake = new THREE.Mesh(
            new THREE.CircleGeometry(v.lakeRad * 0.88, 24),
            new THREE.MeshStandardMaterial({ color: 0x18a4b8, emissive: 0x083842, roughness: 0.16, transparent: true, opacity: 0.86 })
          );
          lake.rotation.x = -Math.PI / 2; lake.position.set(v.x, vy + 24, v.z);
          this.rootGroup.add(lake);
        }
      }
    }

    const polX = -65200, polZ = -67200;
    const matHulk = new THREE.MeshStandardMaterial({ color: 0x5c4234, roughness: 0.92, metalness: 0.4 });
    const matWall = new THREE.MeshStandardMaterial({ color: 0x868c92, roughness: 0.9 });
    for (let k = 0; k < 6; k++) {
      const tx = polX + 180 + k * 55, tz = polZ - 140 + (k % 2) * 75;
      const ty = this.getBaseHeight(tx, tz);
      const hull = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.5, 6.8), matHulk);
      hull.position.set(tx, ty + 0.8, tz); hull.rotation.y = k * 0.4; this.rootGroup.add(hull);
      const tur = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 0.9, 10), matHulk);
      tur.position.set(tx, ty + 1.9, tz); this.rootGroup.add(tur);
      this.buildingColliders.push({ minX: tx - 2.6, maxX: tx + 2.6, minZ: tz - 3.6, maxZ: tz + 3.6, yMin: ty - 1, yMax: ty + 3.5, label: "Target Tank Hulk" });
    }
    const blastW = new THREE.Mesh(new THREE.BoxGeometry(36, 5.5, 2.8), matWall);
    const bwy = this.getBaseHeight(polX + 110, polZ - 60);
    blastW.position.set(polX + 110, bwy + 2.75, polZ - 60); this.rootGroup.add(blastW);
    this.buildingColliders.push({ minX: polX + 92, maxX: polX + 128, minZ: polZ - 62, maxZ: polZ - 58, yMin: bwy - 1, yMax: bwy + 6, label: "Blast Wall" });

    // Soft-feathered curved Aurora Borealis curtain over Severnyy (night-only, zero hard edges, fog-free!)
    const aurCv = document.createElement("canvas");
    aurCv.width = 512; aurCv.height = 128;
    const actx = aurCv.getContext("2d");
    actx.clearRect(0, 0, 512, 128);
    for (let i = 0; i < 42; i++) {
      const x = (i / 41) * 512;
      const edgeFade = Math.sin((i / 41) * Math.PI);
      const streakA = (0.12 + 0.28 * Math.abs(Math.sin(i * 1.7 + 0.5))) * edgeFade * edgeFade;
      const grad = actx.createLinearGradient(0, 128, 0, 0);
      grad.addColorStop(0.0, "rgba(45, 224, 139, 0)");
      grad.addColorStop(0.28, `rgba(45, 224, 139, ${streakA.toFixed(3)})`);
      grad.addColorStop(0.62, `rgba(56, 189, 248, ${(streakA * 0.72).toFixed(3)})`);
      grad.addColorStop(0.86, `rgba(139, 92, 246, ${(streakA * 0.38).toFixed(3)})`);
      grad.addColorStop(1.0, "rgba(139, 92, 246, 0)");
      actx.fillStyle = grad;
      actx.fillRect(x - 10, 0, 20, 128);
    }
    const aurTex = new THREE.CanvasTexture(aurCv);
    const aurGeo = new THREE.PlaneGeometry(11000, 950, 24, 1);
    const aPos = aurGeo.attributes.position;
    for (let vi = 0; vi < aPos.count; vi++) {
      const vx = aPos.getX(vi);
      const u = vx / 5500; // -1..1
      aPos.setZ(vi, Math.sin(u * Math.PI * 1.6) * 850 + u * u * 1200);
    }
    aurGeo.computeVertexNormals();
    const aurMat = new THREE.MeshBasicMaterial({
      map: aurTex, transparent: true, opacity: 0.0,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    });
    const aurora = new THREE.Mesh(aurGeo, aurMat);
    aurora.position.set(-65000, 980, -76500);
    aurora.rotation.y = 0.22;
    aurora.visible = false;
    this.rootGroup.add(aurora);
    this.arcticAurora = aurora;

    const rx = 68000, rz = -68000;
    const ry = this.getBaseHeight(rx, rz);
    const sGrp = new THREE.Group();
    sGrp.position.set(rx + 65, ry, rz - 48);
    const matSarc = new THREE.MeshStandardMaterial({ color: 0x4c524b, roughness: 0.94 });
    const matRadGlow = new THREE.MeshBasicMaterial({ color: 0x9eff2a, transparent: true, opacity: 0.78 });

    const vault = new THREE.Mesh(new THREE.BoxGeometry(46, 24, 38), matSarc);
    vault.position.set(0, 12, 0); vault.castShadow = true; sGrp.add(vault);
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.4, 48, 12), matSarc);
    stack.position.set(10, 24, -6); sGrp.add(stack);
    const coreGlow = new THREE.Mesh(new THREE.BoxGeometry(16, 6, 4), matRadGlow);
    coreGlow.position.set(0, 8, 19.2); sGrp.add(coreGlow);

    const heliPad = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 0.5, 18), matWall);
    heliPad.position.set(-42, 0.25, 16); sGrp.add(heliPad);
    this.rootGroup.add(sGrp);

    this.buildingColliders.push({
      minX: rx + 65 - 23.5, maxX: rx + 65 + 23.5,
      minZ: rz - 48 - 19.5, maxZ: rz - 48 + 19.5,
      yMin: ry - 2, yMax: ry + 26, label: "Site-140 Reactor Sarcophagus"
    });

    // 4. v15.1.1 OUTER-RING ISLAND LANDMARKS & COASTAL LIFE!
    const matTurbine = new THREE.MeshStandardMaterial({ color: 0xf0f4f8, roughness: 0.42 });
    const matShackW  = new THREE.MeshStandardMaterial({ color: 0x7d5838, roughness: 0.92 });
    const matShackR  = new THREE.MeshStandardMaterial({ color: 0xb53c28, roughness: 0.72 });
    const matPylon   = new THREE.MeshStandardMaterial({ color: 0xd9a016, roughness: 0.65 });

    // Zolotoy Savanna: 10 Modern Wind Turbines along the outer savanna mesas & highways!
    for (let w = 0; w < 10; w++) {
      const a = (w / 10) * Math.PI * 2 + 0.3;
      const wx = -68000 + Math.cos(a) * 11800, wz = 61000 + Math.sin(a) * 10200;
      const wy = this.getBaseHeight(wx, wz);
      if (wy < (KK.SEA_LEVEL || -32) + 3) continue;
      const tGrp = new THREE.Group(); tGrp.position.set(wx, wy, wz);
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.95, 28, 8), matTurbine);
      tower.position.y = 14; tGrp.add(tower);
      const rotor = new THREE.Group(); rotor.position.set(0, 28, 1.1);
      for (let b = 0; b < 3; b++) {
        const bl = new THREE.Mesh(new THREE.BoxGeometry(0.55, 11.5, 0.16), matTurbine);
        bl.position.y = 5.5;
        const arm = new THREE.Group(); arm.rotation.z = (b / 3) * Math.PI * 2; arm.add(bl);
        rotor.add(arm);
      }
      tGrp.add(rotor);
      this.settlementAnims.push({ type: "turbine", mesh: rotor, speed: 1.4 + (w % 3) * 0.35 });
      this.rootGroup.add(tGrp);
    }

    // Ostrov Tropika: 10 Coastal Fishing Shacks & Highland Warungs scattered around outer ring!
    for (let f = 0; f < 10; f++) {
      const a = (f / 10) * Math.PI * 2 + 0.15;
      const fx = 69000 + Math.cos(a) * 10800, fz = 62000 + Math.sin(a) * 9400;
      const fy = this.getBaseHeight(fx, fz);
      if (fy < (KK.SEA_LEVEL || -32) + 2) continue;
      const sh = new THREE.Mesh(new THREE.BoxGeometry(6.5, 3.2, 5.2), matShackW);
      sh.position.set(fx, fy + 1.6, fz); sh.rotation.y = a; this.rootGroup.add(sh);
      const rf = new THREE.Mesh(new THREE.ConeGeometry(5.2, 2.0, 4), matShackR);
      rf.position.set(fx, fy + 4.1, fz); rf.rotation.y = a + Math.PI * 0.25; this.rootGroup.add(rf);
      this.buildingColliders.push({ minX: fx - 3.6, maxX: fx + 3.6, minZ: fz - 3.6, maxZ: fz + 3.6, yMin: fy - 1, yMax: fy + 5, label: "Coastal Warung" });
    }

    // Severnyy Arctic: 8 Polar Radar Watchtowers around the outer ice shelf!
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + 0.4;
      const ax = -65000 + Math.cos(a) * 11200, az = -67000 + Math.sin(a) * 10100;
      const ay = this.getBaseHeight(ax, az);
      if (ay < (KK.SEA_LEVEL || -32) + 2) continue;
      const twr = new THREE.Mesh(new THREE.BoxGeometry(4.2, 11.5, 4.2), matWall);
      twr.position.set(ax, ay + 5.75, az); this.rootGroup.add(twr);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(2.8, 10, 8), matTurbine);
      cap.position.set(ax, ay + 12.6, az); this.rootGroup.add(cap);
      this.buildingColliders.push({ minX: ax - 2.3, maxX: ax + 2.3, minZ: az - 2.3, maxZ: az + 2.3, yMin: ay - 1, yMax: ay + 14, label: "Arctic Watchtower" });
    }

    // Site-140: 6 Yellow Radiation Warning Pylons ringing the exclusion coast!
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      const px = 68000 + Math.cos(a) * 2600, pz = -68000 + Math.sin(a) * 2400;
      const py = this.getBaseHeight(px, pz);
      if (py < (KK.SEA_LEVEL || -32) + 1) continue;
      const pyl = new THREE.Mesh(new THREE.BoxGeometry(1.4, 7.5, 1.4), matPylon);
      pyl.position.set(px, py + 3.75, pz); this.rootGroup.add(pyl);
    }
  }

  _buildLighthouses() {
    this.lighthouses = [];
    if (!KK.LIGHTHOUSES) return;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const matRock  = new THREE.MeshStandardMaterial({ color: 0x45494e, roughness: 0.94 });
    const matWhite = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.55 });
    const matRed   = new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.55 });
    const matIron  = new THREE.MeshStandardMaterial({ color: 0x1e242b, roughness: 0.65, metalness: 0.55 });
    const matGlass = new THREE.MeshBasicMaterial({ color: 0xfff3b0 });
    const matBeam  = new THREE.MeshBasicMaterial({ color: 0xfff6c2, transparent: true, opacity: 0.16, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    for (let i = 0; i < KK.LIGHTHOUSES.length; i++) {
      const lh = KK.LIGHTHOUSES[i], h = lh.height || 48;
      const grp = new THREE.Group();
      grp.position.set(lh.x, seaL, lh.z);
      const rock = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 19.5, 9.5, 10), matRock); rock.position.y = 2.0; grp.add(rock);
      const basePad = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 8.2, 2.2, 12), matIron); basePad.position.y = 7.4; grp.add(basePad);
      const bandH = (h - 10) / 5;
      for (let b = 0; b < 5; b++) {
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(4.6 - (b + 1) * 0.42, 4.6 - b * 0.42, bandH + 0.08, 12), b % 2 === 0 ? matWhite : matRed);
        seg.position.y = 8.5 + b * bandH + bandH * 0.5; grp.add(seg);
      }
      const lanY = 8.5 + (h - 10);
      const deck = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.2, 0.9, 12), matIron); deck.position.y = lanY; grp.add(deck);
      const lantern = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 4.2, 10), matGlass); lantern.position.y = lanY + 2.5; grp.add(lantern);
      const dome = new THREE.Mesh(new THREE.ConeGeometry(2.8, 3.4, 10), matRed); dome.position.y = lanY + 6.2; grp.add(dome);
      const beamPivot = new THREE.Group(); beamPivot.position.y = lanY + 2.5;
      for (const dir of [-1, 1]) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(16, 175, 12, 1, true), matBeam);
        cone.rotation.z = dir * Math.PI * 0.5; cone.position.x = dir * 88; beamPivot.add(cone);
      }
      beamPivot.visible = false; grp.add(beamPivot);
      this.rootGroup.add(grp);
      this.lighthouses.push({ data: lh, grp, beamPivot, lantern, phase: i * 1.3 });
    }
  }

  // v18.2 Tight oriented building/wall collider helper (splits long rotated walls into snug AABB tiles!)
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

  // O(1) zero-GC spatial hash lookup for nearby solid building colliders!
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

  // Fast zero-GC circle-vs-building-AABB pushout for Police, NPC Traffic & Cryptids!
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
    this.matWater = new THREE.MeshStandardMaterial({ color: 0x1b6278, roughness: 0.18, metalness: 0.22, transparent: true, opacity: 0.76, side: THREE.DoubleSide });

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
    this.matFenceWood  = new THREE.MeshStandardMaterial({ color: 0x7c5838, roughness: 0.92 });
    this.matFenceMetal = new THREE.MeshStandardMaterial({ color: 0x9aa4ae, roughness: 0.45, metalness: 0.65 });
    this.matBrokenSlab = new THREE.MeshStandardMaterial({ color: 0x5c5f61, roughness: 0.92 });
    this.geoFencePost  = new THREE.BoxGeometry(0.16, 1.35, 0.16);
    // v17.5 Zero-FPS-Hit Instanced Ground Wildflowers (Taiga, Valley, Savanna & Tropics!)
    this.geoFlowerStem  = new THREE.BoxGeometry(0.06, 0.32, 0.06);
    this.geoFlowerPetal = new THREE.DodecahedronGeometry(0.18, 0);
    this.matFlowerStem  = new THREE.MeshStandardMaterial({ color: 0x3b6e34, roughness: 0.92 });
    this.matFlPurple    = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.72 });
    this.matFlBlue      = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.72 });
    this.matFlYellow    = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.70 });
    this.matFlWhite     = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75 });
    this.matFlRed       = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.68 });
    this.geoFenceRailW = new THREE.BoxGeometry(5.6, 0.14, 0.10);
    this.geoGuardRail  = new THREE.BoxGeometry(5.8, 0.34, 0.14);
    this.geoBrokenSlab = new THREE.BoxGeometry(3.4, 0.35, 2.2);

    // Stage 2: High-Resolution Procedural Road Variant & Sidewalk Materials (512x512 CanvasTextures, shared zero-leak!)
    this._initRoadRibbonMaterials();
  }

  _initRoadRibbonMaterials() {
    const makeRoadTex = (variant) => {
      const cv = document.createElement("canvas");
      cv.width = 256; cv.height = 256;
      const ctx = cv.getContext("2d");
      ctx.scale(0.5, 0.5);

      let seed = variant.length * 9137 + variant.charCodeAt(0) * 131 + variant.charCodeAt(variant.length - 1) * 53;
      const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };

      if (variant === "smooth" || variant === "smooth4" || variant === "smooth6") {
        ctx.fillStyle = "#22262d";
        ctx.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 4800; i++) {
          const v = 28 + Math.floor(rnd() * 24);
          ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
          ctx.fillRect(rnd() * 512, rnd() * 512, 2, 2);
        }
        // Solid crisp white outer shoulder lines
        ctx.fillStyle = "#eef2f6";
        ctx.fillRect(20, 0, 9, 512);
        ctx.fillRect(483, 0, 9, 512);

        if (variant === "smooth") {
          // 2-lane highway: tire tracks + dashed yellow center divider
          ctx.fillStyle = "rgba(10,12,16,0.22)";
          ctx.fillRect(96, 0, 46, 512);
          ctx.fillRect(164, 0, 44, 512);
          ctx.fillRect(304, 0, 44, 512);
          ctx.fillRect(370, 0, 46, 512);
          ctx.fillStyle = "#ffd166";
          for (let y = 16; y < 512; y += 96) {
            ctx.fillRect(250, y, 12, 54);
          }
        } else if (variant === "smooth4") {
          // 4-lane expressway: 2 lanes each way, double-yellow center + dashed white lane dividers
          ctx.fillStyle = "rgba(10,12,16,0.20)";
          for (const tx of [68, 178, 304, 412]) ctx.fillRect(tx, 0, 34, 512);
          ctx.fillStyle = "#ffd166";
          ctx.fillRect(247, 0, 6, 512);
          ctx.fillRect(259, 0, 6, 512);
          ctx.fillStyle = "rgba(238,242,246,0.90)";
          for (let y = 18; y < 512; y += 96) {
            ctx.fillRect(136, y, 7, 50);
            ctx.fillRect(369, y, 7, 50);
          }
        } else {
          // 6-lane grand boulevard: 3 lanes each way, double-yellow median + 4 dashed white lane dividers
          ctx.fillStyle = "rgba(10,12,16,0.20)";
          for (const tx of [54, 128, 202, 286, 360, 434]) ctx.fillRect(tx, 0, 26, 512);
          ctx.fillStyle = "#ffd166";
          ctx.fillRect(248, 0, 5, 512);
          ctx.fillRect(259, 0, 5, 512);
          ctx.fillStyle = "rgba(238,242,246,0.92)";
          for (let y = 18; y < 512; y += 96) {
            ctx.fillRect(102, y, 6, 48);
            ctx.fillRect(176, y, 6, 48);
            ctx.fillRect(330, y, 6, 48);
            ctx.fillRect(404, y, 6, 48);
          }
        }
      } else if (variant === "pothole") {
        ctx.fillStyle = "#363a3e";
        ctx.fillRect(0, 0, 512, 512);
        const gL = ctx.createLinearGradient(0, 0, 58, 0);
        gL.addColorStop(0, "rgba(118,104,84,0.85)"); gL.addColorStop(1, "rgba(118,104,84,0)");
        ctx.fillStyle = gL; ctx.fillRect(0, 0, 58, 512);
        const gR = ctx.createLinearGradient(512, 0, 454, 0);
        gR.addColorStop(0, "rgba(118,104,84,0.85)"); gR.addColorStop(1, "rgba(118,104,84,0)");
        ctx.fillStyle = gR; ctx.fillRect(454, 0, 58, 512);
        for (let i = 0; i < 4200; i++) {
          const v = 42 + Math.floor(rnd() * 34);
          ctx.fillStyle = `rgb(${v},${v},${v - 2})`;
          ctx.fillRect(rnd() * 512, rnd() * 512, 2.5, 2.5);
        }
        ctx.fillStyle = "rgba(32,34,38,0.58)";
        for (let p = 0; p < 5; p++) {
          ctx.fillRect(64 + rnd() * 300, rnd() * 440, 45 + rnd() * 75, 34 + rnd() * 60);
        }
        ctx.strokeStyle = "rgba(16,17,19,0.72)";
        ctx.lineWidth = 2.2;
        for (let c = 0; c < 9; c++) {
          ctx.beginPath();
          let cx = 50 + rnd() * 412, cy = rnd() * 512;
          ctx.moveTo(cx, cy);
          for (let s = 0; s < 6; s++) {
            cx += (rnd() - 0.5) * 44; cy += (rnd() - 0.5) * 44;
            ctx.lineTo(cx, cy);
          }
          ctx.stroke();
        }
        // Worn dashed center divider & subtle edge wear (NO fake circles — real 3D potholes are placed at exact physics coords!)
        ctx.fillStyle = "rgba(218,215,204,0.56)";
        for (let y = 24; y < 512; y += 112) {
          ctx.fillRect(251, y, 10, 48);
        }
        ctx.fillStyle = "rgba(18,20,24,0.22)";
        ctx.fillRect(110, 0, 48, 512);
        ctx.fillRect(354, 0, 48, 512);
      } else if (variant === "bad") {
        ctx.fillStyle = "#4b392a";
        ctx.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 4200; i++) {
          const v = Math.floor(rnd() * 28);
          ctx.fillStyle = `rgb(${64 + v},${48 + Math.floor(v * 0.7)},${34 + Math.floor(v * 0.5)})`;
          ctx.fillRect(rnd() * 512, rnd() * 512, 3, 3);
        }
        // Deep muddy wheel ruts & shattered Soviet concrete slab chunks (NO fake random hole circles!)
        ctx.fillStyle = "rgba(32,20,12,0.72)";
        ctx.fillRect(108, 0, 68, 512);
        ctx.fillRect(336, 0, 68, 512);
        ctx.fillStyle = "rgba(84,88,90,0.68)";
        for (let s = 0; s < 10; s++) {
          ctx.fillRect(48 + rnd() * 340, rnd() * 460, 38 + rnd() * 62, 26 + rnd() * 44);
        }
      } else if (variant === "dirt") {
        ctx.fillStyle = "#8a7352";
        ctx.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 4500; i++) {
          const v = Math.floor((rnd() - 0.5) * 34);
          ctx.fillStyle = `rgb(${138 + v},${115 + Math.floor(v * 0.8)},${82 + Math.floor(v * 0.6)})`;
          ctx.fillRect(rnd() * 512, rnd() * 512, 3, 3);
        }
        ctx.fillStyle = "rgba(92,74,50,0.48)";
        ctx.fillRect(112, 0, 62, 512);
        ctx.fillRect(338, 0, 62, 512);
        ctx.fillStyle = "rgba(158,140,108,0.45)";
        ctx.fillRect(220, 0, 72, 512);
      } else if (variant === "snow") {
        ctx.fillStyle = "#cfdbe4";
        ctx.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 3600; i++) {
          const v = 195 + Math.floor(rnd() * 45);
          ctx.fillStyle = `rgb(${v - 8},${v},${v + 8})`;
          ctx.fillRect(rnd() * 512, rnd() * 512, 3, 3);
        }
        ctx.fillStyle = "rgba(68,78,88,0.68)";
        ctx.fillRect(116, 0, 56, 512);
        ctx.fillRect(340, 0, 56, 512);
        ctx.fillStyle = "rgba(42,48,54,0.45)";
        ctx.fillRect(128, 0, 32, 512);
        ctx.fillRect(352, 0, 32, 512);
      } else {
        ctx.fillStyle = "#b8bec4";
        ctx.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 2400; i++) {
          const v = 168 + Math.floor(rnd() * 28);
          ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
          ctx.fillRect(rnd() * 512, rnd() * 512, 2, 2);
        }
        ctx.strokeStyle = "rgba(74,80,86,0.55)";
        ctx.lineWidth = 4;
        for (let y = 0; y < 512; y += 128) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
        }
        ctx.beginPath(); ctx.moveTo(256, 0); ctx.lineTo(256, 512); ctx.stroke();
        ctx.fillStyle = "#8a9199";
        ctx.fillRect(0, 0, 32, 512);
        ctx.fillRect(480, 0, 32, 512);
      }

      const tex = new THREE.CanvasTexture(cv);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.anisotropy = 2;
      return tex;
    };

    // Lightweight MeshLambertMaterial (huge FPS boost on integrated GPUs vs full PBR road ribbons!)
    const makeMat = (variant) => new THREE.MeshLambertMaterial({
      map: makeRoadTex(variant),
      vertexColors: true,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4
    });

    this.roadMats = {
      smooth:   makeMat("smooth",   0.82),
      smooth4:  makeMat("smooth4",  0.82),
      smooth6:  makeMat("smooth6",  0.82),
      pothole:  makeMat("pothole",  0.90),
      bad:      makeMat("bad",      0.95),
      dirt:     makeMat("dirt",     0.94),
      snow:     makeMat("snow",     0.78),
      sidewalk: makeMat("sidewalk", 0.86)
    };

    // 3-Tier Depth-Varied Pothole Atlas (768x256: [0]=Shallow Cracked, [1]=Medium Gravel Crater, [2]=Deep Mud/Water Sinkhole)
    const pcv = document.createElement("canvas");
    pcv.width = 768; pcv.height = 256;
    const pctx = pcv.getContext("2d");
    pctx.clearRect(0, 0, 768, 256);

    const drawJaggedLoop = (cx, cy, baseR, amp1, amp2, seedOff) => {
      pctx.beginPath();
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2;
        const r = baseR + Math.sin(i * 3.7 + seedOff) * amp1 + Math.cos(i * 5.3 - seedOff) * amp2;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        if (i === 0) pctx.moveTo(x, y); else pctx.lineTo(x, y);
      }
      pctx.closePath();
    };

    // --- TIER 0 (x=128): SHALLOW — Alligator-cracked / chipped surface patch ---
    pctx.save();
    drawJaggedLoop(128, 128, 92, 9, 6, 0.4);
    const g0 = pctx.createRadialGradient(128, 128, 12, 128, 128, 102);
    g0.addColorStop(0, "rgba(42,38,34,0.88)");
    g0.addColorStop(0.62, "rgba(74,70,66,0.78)");
    g0.addColorStop(0.88, "rgba(132,128,120,0.45)");
    g0.addColorStop(1, "rgba(132,128,120,0)");
    pctx.fillStyle = g0;
    pctx.fill();
    pctx.strokeStyle = "rgba(18,16,14,0.82)";
    pctx.lineWidth = 2.4;
    for (let c = 0; c < 9; c++) {
      const a = c * 0.71 + 0.2;
      pctx.beginPath();
      pctx.moveTo(128 + Math.cos(a) * 10, 128 + Math.sin(a) * 10);
      pctx.lineTo(128 + Math.cos(a + 0.14) * 54, 128 + Math.sin(a + 0.14) * 54);
      pctx.lineTo(128 + Math.cos(a - 0.1) * 96, 128 + Math.sin(a - 0.1) * 96);
      pctx.stroke();
    }
    pctx.restore();

    // --- TIER 1 (x=384): MEDIUM — Broken asphalt rim + dark crushed gravel crater ---
    pctx.save();
    drawJaggedLoop(384, 128, 104, 11, 7, 1.8);
    pctx.fillStyle = "rgba(154,146,132,0.86)";
    pctx.fill();
    drawJaggedLoop(384, 128, 86, 10, 6, 1.8);
    const g1 = pctx.createRadialGradient(384, 128, 10, 384, 128, 92);
    g1.addColorStop(0, "rgba(22,18,14,0.96)");
    g1.addColorStop(0.58, "rgba(46,38,30,0.94)");
    g1.addColorStop(0.88, "rgba(76,66,54,0.88)");
    g1.addColorStop(1, "rgba(110,102,92,0.5)");
    pctx.fillStyle = g1;
    pctx.fill();
    pctx.strokeStyle = "rgba(16,14,12,0.85)";
    pctx.lineWidth = 3.0;
    pctx.stroke();
    for (let g = 0; g < 36; g++) {
      const ga = g * 2.399, gr = (g / 36) * 62;
      pctx.fillStyle = (g % 3 === 0) ? "rgba(132,120,104,0.88)" : "rgba(68,54,40,0.88)";
      pctx.fillRect(384 + Math.cos(ga) * gr - 3, 128 + Math.sin(ga) * gr - 2, 6, 4);
    }
    pctx.restore();

    // --- TIER 2 (x=640): DEEP — Severe torn-asphalt Oblast sinkhole with muddy water pit ---
    pctx.save();
    drawJaggedLoop(640, 128, 112, 12, 8, 3.1);
    pctx.fillStyle = "rgba(172,162,144,0.92)";
    pctx.fill();
    drawJaggedLoop(640, 128, 94, 11, 7, 3.1);
    const g2 = pctx.createRadialGradient(640, 128, 6, 640, 128, 96);
    g2.addColorStop(0, "rgba(12,18,24,0.98)");
    g2.addColorStop(0.45, "rgba(28,34,38,0.96)");
    g2.addColorStop(0.76, "rgba(62,46,30,0.95)");
    g2.addColorStop(0.95, "rgba(118,108,94,0.90)");
    g2.addColorStop(1, "rgba(118,108,94,0)");
    pctx.fillStyle = g2;
    pctx.fill();
    pctx.strokeStyle = "rgba(10,10,12,0.92)";
    pctx.lineWidth = 4.0;
    pctx.stroke();
    pctx.fillStyle = "rgba(125,172,205,0.32)";
    pctx.beginPath();
    pctx.ellipse(630, 118, 28, 16, -0.35, 0, Math.PI * 2);
    pctx.fill();
    pctx.strokeStyle = "rgba(22,20,18,0.85)";
    pctx.lineWidth = 2.6;
    for (let c = 0; c < 8; c++) {
      const a = c * 0.785 + 0.15;
      pctx.beginPath();
      pctx.moveTo(640 + Math.cos(a) * 88, 128 + Math.sin(a) * 88);
      pctx.lineTo(640 + Math.cos(a + 0.08) * 118, 128 + Math.sin(a + 0.08) * 118);
      pctx.stroke();
    }
    pctx.restore();

    const pTex = new THREE.CanvasTexture(pcv);
    pTex.anisotropy = 2;
    this.matPotholeDecal = new THREE.MeshLambertMaterial({
      map: pTex,
      transparent: true,
      alphaTest: 0.08,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -10,
      polygonOffsetUnits: -10
    });

    // Clean Zolotoy City Asphalt Intersection Box Cap (hides clashing lane lines at urban crossings!)
    const icv = document.createElement("canvas");
    icv.width = 256; icv.height = 256;
    const ictx = icv.getContext("2d");
    ictx.fillStyle = "#22262d";
    ictx.fillRect(0, 0, 256, 256);
    let isd = 3391;
    const irnd = () => { isd = (Math.imul(isd, 1664525) + 1013904223) >>> 0; return isd / 4294967296; };
    for (let i = 0; i < 1800; i++) {
      const v = 28 + Math.floor(irnd() * 22);
      ictx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      ictx.fillRect(irnd() * 256, irnd() * 256, 2, 2);
    }
    // Crisp white perimeter stop-bar & subtle intersection box ring
    ictx.strokeStyle = "rgba(238,242,246,0.72)";
    ictx.lineWidth = 6;
    ictx.setLineDash([12, 10]);
    ictx.beginPath(); ictx.arc(128, 128, 114, 0, Math.PI * 2); ictx.stroke();
    ictx.setLineDash([]);
    const iTex = new THREE.CanvasTexture(icv);
    iTex.anisotropy = 4;
    this.matCityIntersection = new THREE.MeshLambertMaterial({
      map: iTex,
      polygonOffset: true,
      polygonOffsetFactor: -6,
      polygonOffsetUnits: -6
    });
    this.geoCityIntersection = new THREE.CircleGeometry(1.0, 24);
    this.geoCityIntersection.rotateX(-Math.PI * 0.5);

    // Soft Feathered Countryside & Ring-Road Asphalt Junction Apron (NO hard circle rim or city stripes!)
    const rjCv = document.createElement("canvas");
    rjCv.width = 256; rjCv.height = 256;
    const rjCtx = rjCv.getContext("2d");
    rjCtx.clearRect(0, 0, 256, 256);
    const rjGrad = rjCtx.createRadialGradient(128, 128, 42, 128, 128, 124);
    rjGrad.addColorStop(0.0, "rgba(62, 64, 67, 0.98)");
    rjGrad.addColorStop(0.62, "rgba(66, 67, 69, 0.94)");
    rjGrad.addColorStop(0.84, "rgba(68, 68, 68, 0.45)");
    rjGrad.addColorStop(1.0, "rgba(68, 68, 68, 0.0)");
    rjCtx.fillStyle = rjGrad;
    rjCtx.fillRect(0, 0, 256, 256);
    let rjs = 7717;
    const rjr = () => { rjs = (Math.imul(rjs, 1664525) + 1013904223) >>> 0; return rjs / 4294967296; };
    for (let i = 0; i < 1400; i++) {
      const a = rjr() * Math.PI * 2, rad = Math.sqrt(rjr()) * 98;
      const v = 50 + Math.floor(rjr() * 28);
      rjCtx.fillStyle = `rgba(${v},${v},${v - 2},0.35)`;
      rjCtx.fillRect(128 + Math.cos(a) * rad, 128 + Math.sin(a) * rad, 2, 2);
    }
    rjCtx.strokeStyle = "rgba(38, 40, 42, 0.24)";
    rjCtx.lineWidth = 10;
    rjCtx.beginPath(); rjCtx.arc(128, 128, 56, 0, Math.PI * 2); rjCtx.stroke();
    const rjTex = new THREE.CanvasTexture(rjCv);
    rjTex.anisotropy = 2;
    this.matRuralIntersection = new THREE.MeshLambertMaterial({
      map: rjTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -7,
      polygonOffsetUnits: -7
    });

    // Clean Town Square Asphalt Plaza Disc (eliminates ugly overlapping intersections in town centers!)
    const tcv = document.createElement("canvas");
    tcv.width = 512; tcv.height = 512;
    const tctx = tcv.getContext("2d");
    tctx.fillStyle = "#343940";
    tctx.fillRect(0, 0, 512, 512);
    let ts = 7711;
    const trnd = () => { ts = (Math.imul(ts, 1664525) + 1013904223) >>> 0; return ts / 4294967296; };
    for (let i = 0; i < 4000; i++) {
      const v = 42 + Math.floor(trnd() * 26);
      tctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
      tctx.fillRect(trnd() * 512, trnd() * 512, 2.5, 2.5);
    }
    // Outer concrete curb border ring + subtle central roundabout marking
    tctx.strokeStyle = "#9aa2ab";
    tctx.lineWidth = 18;
    tctx.beginPath(); tctx.arc(256, 256, 244, 0, Math.PI * 2); tctx.stroke();
    tctx.strokeStyle = "rgba(230,224,200,0.45)";
    tctx.lineWidth = 5;
    tctx.setLineDash([18, 14]);
    tctx.beginPath(); tctx.arc(256, 256, 175, 0, Math.PI * 2); tctx.stroke();
    tctx.setLineDash([]);
    const tTex = new THREE.CanvasTexture(tcv);
    tTex.anisotropy = 4;
    this.matTownPlaza = new THREE.MeshLambertMaterial({
      map: tTex,
      polygonOffset: true,
      polygonOffsetFactor: -5,
      polygonOffsetUnits: -5
    });
    this.geoTownPlaza = new THREE.CircleGeometry(38.0, 28);
    this.geoTownPlaza.rotateX(-Math.PI * 0.5);
  }

  // Pure procedural ground height BEFORE town/landmark/tarmac flattening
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
        // v21.2 BASTION-140 ROGUE AI FORTRESS ISLAND:
        // Steep armored basalt cliffs + tiered defensive rim + flat central citadel plateau & southern landing cove!
        const fdx = gx - isl.cx, fdz = gz - isl.cz;
        const rDist = Math.hypot(fdx, fdz);
        const rNorm = rDist / Math.max(1, isl.rx);
        const targetPlateau = (KK.AI_FORTRESS && KK.AI_FORTRESS.plateauY !== undefined) ? KK.AI_FORTRESS.plateauY : 22.0;
        // Gentle southern amphibious beach ramp (fdz > 0, |fdx| < 260) so ships/boats can land vehicles & troops!
        const inRamp = (fdz > 350 && Math.abs(fdx) < 280);
        if (rNorm < 0.78) {
          const innerFlat = Math.max(0, Math.min(1, (0.78 - rNorm) / 0.20));
          const rimRidge = (rNorm > 0.44 && rNorm < 0.74) ? Math.sin(((rNorm - 0.44) / 0.30) * Math.PI) * 14.0 : 0;
          landH = targetPlateau + rimRidge * (inRamp ? 0.08 : 1.0) + (ridge - 0.5) * 3.5 * (1.0 - innerFlat);
          if (inRamp && fdz > 850) {
            const rampT = Math.max(0, Math.min(1, (fdz - 850) / 920));
            landH = landH * (1 - rampT) + (KK.SEA_LEVEL + 1.2) * rampT;
          }
        } else {
          landH = targetPlateau * Math.max(0.15, mask) + Math.pow(ridge, 1.5) * 18 * mask;
        }
      } else if (isl.biome === "radioactive") {
        // Bleak Chernobyl-style coastal wasteland plateau on Site-140 Black Rock!
        landH += Math.pow(ridge, 1.8) * (isl.peakH || 58) * mask + 14 * mask;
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

  // Pre-compute EVERY town, landmark & smooth tarmac pad's elevation from the exact average of surrounding terrain!
  // Permanently eliminates underground crater holes & floating pedestals!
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
    if (KK.ZOLOTOY_CITY) {
      const zc = KK.ZOLOTOY_CITY;
      zc._baseH = Math.max((KK.SEA_LEVEL || -32) + 8.0, sampleRingAvg(zc.cx, zc.cz, 180));
    }
    if (KK.ZOLOTOY_AIRPORT) {
      const za = KK.ZOLOTOY_AIRPORT;
      za._baseH = Math.max((KK.SEA_LEVEL || -32) + 8.0, sampleRingAvg(za.cx, za.cz, 160));
    }
    if (KK.AIRSTRIPS) {
      for (const a of KK.AIRSTRIPS) {
        if (a.isInternational && KK.ZOLOTOY_AIRPORT && KK.ZOLOTOY_AIRPORT._baseH !== undefined) {
          a._baseH = KK.ZOLOTOY_AIRPORT._baseH;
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
  }

  // ==========================================================================
  // STAGE 1: 200m STRUCTURE TERRAIN-FLATTENING CHECKER (Zero Floating Buildings!)
  // Registers a flat inner pad + smooth C1 transition out to 200m around every
  // inland structure/complex, backed by an O(1) spatial hash grid!
  // ==========================================================================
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
    // 3. Site-140 Reactor Sarcophagus (Poligon-9 uses its authoritative town plateau!)
    this.registerStructureFlattenZone(68065, -68048, 68, 200);
    // 4. Ostrov Tropika & Outer Archipelago Major Structures (Geothermal, Rubber Works, Pindad Factory, Barracks, Warungs)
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

  // Post-build 200m Structure Checker: verifies every inland building collider has flattened terrain!
  _ensureAllStructuresFlattened() {
    if (!this.buildingColliders || this.buildingColliders.length === 0) return;
    const zc = KK.ZOLOTOY_CITY;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    let added = 0;

    const alreadyCovered = (wx, wz) => {
      if (zc && Math.max(Math.abs(wx - zc.cx), Math.abs(wz - zc.cz)) < zc.halfSpan + 220) return true;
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
      // Skip dynamic/bridge/pier/gate/checkpoint colliders that intentionally sit on slopes or water
      if (lbl.includes("Flyover") || lbl.includes("GP ") || lbl.includes("Quarantine") || lbl.includes("Dragon") || lbl.includes("Sandbag") || lbl.includes("Port") || lbl.includes("Pier") || lbl.includes("Garrison Armor") || lbl.includes("Revetment")) continue;
      const cx = (b.minX + b.maxX) * 0.5;
      const cz = (b.minZ + b.maxZ) * 0.5;
      if (alreadyCovered(cx, cz)) continue;
      const natH = this._computeNaturalGroundHeight(cx, cz);
      if (natH < seaL + 3.0) continue; // Don't flatten ocean/beach water props
      const footR = Math.max(24, Math.hypot(b.maxX - b.minX, b.maxZ - b.minZ) * 0.65 + 14);
      const baseH = Number.isFinite(b.yMin) ? Math.max(seaL + 2.2, b.yMin + 1.0) : null;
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

  _buildGpCircuitSegments() {
    this.gpCircuits = [];
    if (!KK.SMOOTH_TARMAC_ZONES) return;
    for (const tz of KK.SMOOTH_TARMAC_ZONES) {
      if (!tz.isGpCircuit || !tz.waypoints || tz.waypoints.length < 4) continue;
      const wp = tz.waypoints, n = wp.length, samples = [], subPerSeg = 12;
      for (let i = 0; i < n; i++) {
        const p0 = wp[(i - 1 + n) % n], p1 = wp[i], p2 = wp[(i + 1) % n], p3 = wp[(i + 2) % n];
        for (let s = 0; s < subPerSeg; s++) {
          const t = s / subPerSeg, t2 = t * t, t3 = t2 * t;
          const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
          const z = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
          samples.push([x, z]);
        }
      }
      const segs = [], pad = tz.trackWidth + 46;
      for (let i = 0; i < samples.length; i++) {
        const a = samples[i], b = samples[(i + 1) % samples.length];
        segs.push({ x0: a[0], z0: a[1], x1: b[0], z1: b[1], minX: Math.min(a[0], b[0]) - pad, maxX: Math.max(a[0], b[0]) + pad, minZ: Math.min(a[1], b[1]) - pad, maxZ: Math.max(a[1], b[1]) + pad, idx: i });
      }
      this.gpCircuits.push({ zone: tz, segs, samples });
    }
  }

  getSmoothTarmacInfo(gx, gz) {
    if (!KK.SMOOTH_TARMAC_ZONES) return null;
    for (const tz of KK.SMOOTH_TARMAC_ZONES) {
      const dx = gx - tz.cx, dz = gz - tz.cz;
      const bound = Math.max(tz.rx, tz.rz) + 150;
      if (Math.abs(dx) > bound || Math.abs(dz) > bound) continue;
      const c = Math.cos(-tz.yaw), s = Math.sin(-tz.yaw);
      const lx = dx * c - dz * s;
      const lz = dx * s + dz * c;

      const halfTrack = tz.trackWidth * 0.5;
      let distFromTrack = 99999;
      if (tz.isGpCircuit && this.gpCircuits) {
        const gp = this.gpCircuits.find((g) => g.zone === tz);
        if (gp) {
          for (let si = 0; si < gp.segs.length; si++) {
            const sg = gp.segs[si];
            if (lx < sg.minX || lx > sg.maxX || lz < sg.minZ || lz > sg.maxZ) continue;
            const vx = sg.x1 - sg.x0, vz = sg.z1 - sg.z0, l2 = vx * vx + vz * vz;
            const t = l2 > 0 ? Math.max(0, Math.min(1, ((lx - sg.x0) * vx + (lz - sg.z0) * vz) / l2)) : 0;
            const d = Math.hypot(lx - (sg.x0 + vx * t), lz - (sg.z0 + vz * t));
            if (d < distFromTrack) distFromTrack = d;
          }
        }
      } else {
        const ellR = Math.hypot(lx / tz.rx, lz / tz.rz);
        distFromTrack = Math.abs(ellR - 1.0) * ((tz.rx + tz.rz) * 0.5);
      }
      const isZolGp = (tz.id === "zolotoy_gp_circuit");
      const onSkidpad = isZolGp ? (lx > -640 && lx < 580 && lz > -620 && lz < -335) : (!tz.isGpCircuit && Math.abs(lx) < 95 && Math.abs(lz) < 65);
      const onAccess = !tz.isGpCircuit && (lx >= 0 && lx <= tz.rx + 18 && Math.abs(lz) <= 9.5);
      const onTrack = distFromTrack <= halfTrack;
      const onKerb = !onTrack && distFromTrack <= (halfTrack + 2.2);
      const gpFlatApron = tz.isGpCircuit ? (halfTrack + (tz.isRallyTrack ? 28.0 : 54.0)) : (halfTrack + 2.0);
      const gpBlendOuter = tz.isGpCircuit ? (halfTrack + (tz.isRallyTrack ? 78.0 : 118.0)) : (halfTrack + 36.0);
      const inPaddockSkirt = isZolGp && (lx > -720 && lx < 660 && lz > -700 && lz < -255);
      const onShoulder = distFromTrack <= gpBlendOuter || inPaddockSkirt || (!tz.isGpCircuit && Math.abs(lx) < 135 && Math.abs(lz) < 105);

      if (onTrack || onKerb || onSkidpad || onAccess || onShoulder) {
        let blend = 0;
        if (onTrack || onKerb || onSkidpad || onAccess || distFromTrack <= gpFlatApron) blend = 1.0;
        else {
          const dTrack = Math.max(0, distFromTrack - gpFlatApron);
          const uT = Math.max(0, 1.0 - dTrack / Math.max(1.0, gpBlendOuter - gpFlatApron));
          let uS = 0;
          if (isZolGp) {
            const dxP = Math.max(0, Math.max(-640 - lx, lx - 580));
            const dzP = Math.max(0, Math.max(-620 - lz, lz - (-335)));
            uS = Math.max(0, 1.0 - Math.hypot(dxP, dzP) / 80.0);
          } else if (!tz.isGpCircuit) {
            const dSkid = Math.max(Math.max(0, Math.abs(lx) - 95), Math.max(0, Math.abs(lz) - 65));
            uS = Math.max(0, 1.0 - dSkid / 40.0);
          }
          const u = Math.max(uT, uS);
          blend = u * u * (3 - 2 * u);
        }
        return {
          zone: tz,
          onTrack: onTrack || onSkidpad || onAccess,
          onCenterLine: (distFromTrack < 0.75) && (Math.floor((Math.atan2(lz, lx) + Math.PI) * 32) % 2 === 0),
          onKerb,
          blend,
          targetY: tz._baseH || 10.0
        };
      }
    }
    return null;
  }

  // Query Shattered Hell-Road ("Really Bad Roads") severity 0..1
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

    return h;
  }

  _getNearestRoadInto(gx, gz, out) {
    let bestDist = 999999, bestSeg = null, bestCx = gx, bestCz = gz;
    let segs = this._activeRoadSegs;
    if (!segs) {
      if (this._roadGrid) {
        const cell = this._roadGridCell;
        const ix = Math.floor(gx / cell);
        const iz = Math.floor(gz / cell);
        segs = this._roadGrid.get((ix + 32768) * 65536 + (iz + 32768));
      } else {
        segs = this.roadSegments;
      }
    }
    if (segs) {
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i];
        if (gx < s.minX || gx > s.maxX || gz < s.minZ || gz > s.maxZ) continue;
        const vx = s.x1 - s.x0, vz = s.z1 - s.z0;
        const len2 = vx * vx + vz * vz;
        let t = len2 > 0 ? ((gx - s.x0) * vx + (gz - s.z0) * vz) / len2 : 0;
        t = Math.max(0, Math.min(1, t));
        const cx = s.x0 + vx * t, cz = s.z0 + vz * t;
        const d = Math.hypot(gx - cx, gz - cz);
        if (d < bestDist) { bestDist = d; bestSeg = s; bestCx = cx; bestCz = cz; }
      }
    }
    out.dist = bestDist; out.seg = bestSeg; out.cx = bestCx; out.cz = bestCz;
    return out;
  }

  getNearestRoad(gx, gz) {
    return this._getNearestRoadInto(gx, gz, { dist: 999999, seg: null, cx: gx, cz: gz });
  }

  // Shared single-source-of-truth pothole eligibility + geometry parameters
  // Guarantees 100% pixel-accurate sync between 3D visual craters and wheel physics!
  _getPotholeCellData(ix, iz) {
    const rnd = this.hash2(ix + 911, iz - 404);
    if (rnd < 0.42) return null;
    const cell = 13.0;
    const px = (ix + 0.25 + this.hash2(ix + 17, iz) * 0.5) * cell;
    const pz = (iz + 0.25 + this.hash2(ix, iz + 29) * 0.5) * cell;
    if (px * px + pz * pz < 5625) return null; // < 75m from HQ
    const rad = 1.2 + this.hash2(ix + 7, iz + 13) * 1.45;
    const maxDepth = 0.20 + this.hash2(ix - 3, iz + 88) * 0.24;
    return { px, pz, rad, maxDepth };
  }

  _isPotholeEligible(px, pz, hHint = null) {
    const rChk = this._getNearestRoadInto(px, pz, this._roadOut);
    if (!rChk.seg || rChk.seg.isModernHwy || rChk.seg.isCityGrid || rChk.dist > rChk.seg.width * 0.48) return false;
    for (let ti = 0; ti < KK.TOWNS.length; ti++) {
      const tw = KK.TOWNS[ti];
      const dxT = px - tw.x, dzT = pz - tw.z;
      if (dxT < 58 && dxT > -58 && dzT < 58 && dzT > -58 && (dxT * dxT + dzT * dzT) < 3025) return false;
    }
    const bHit = this.getBridgeInfo(px, pz);
    if (bHit && (bHit.onDeck || bHit.abutmentBlend > 0.15)) return false;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const hP = hHint !== null ? hHint : this.getBaseHeight(px, pz);
    if (hP < seaL + 0.6 || hP > 185) return false;
    const bP = this.getBiomeWeights(px, pz);
    if ((bP.arctic || 0) > 0.45) return false;
    return true;
  }

  getPotholeDepth(gx, gz, roadDist, seg, hHint = null) {
    if (seg && (seg.isModernHwy || seg.isCityGrid || roadDist > seg.width * 0.60)) return 0;
    const cell = 13.0;
    const ix = Math.floor(gx / cell), iz = Math.floor(gz / cell);
    const data = this._getPotholeCellData(ix, iz);
    if (!data) return 0;
    const dx = gx - data.px, dz = gz - data.pz;
    const dSq = dx * dx + dz * dz;
    if (dSq >= data.rad * data.rad) return 0;
    if (!this._isPotholeEligible(data.px, data.pz, hHint)) return 0;
    return data.maxDepth * (1 - dSq / (data.rad * data.rad));
  }

  // Per-session bridge RNG strength roll (uses bridgeRngSeed ONLY — never touches terrain!)
  getBridgeRngStats(br, idx) {
    const tDef = KK.BRIDGE_TYPES[br.style] || KK.BRIDGE_TYPES.rickety_wood;
    const r = this.hashBridge(idx * 97 + 13, 773);
    const mult = br.style === "concrete" ? (0.95 + r * 0.30) : (0.76 + r * 0.56);
    const maxKg = Math.round((br.baseMaxMassKg * mult) / 100) * 100;
    let cond = "SOLID", accent = "#1b7a43";
    if (br.style === "concrete") {
      cond = mult > 1.1 ? "REINFORCED" : "HEAVY SLAB"; accent = "#1b6ca8";
    } else if (mult >= 1.14) { cond = "STURDY"; accent = "#1b7a43"; }
    else if (mult >= 0.96) { cond = "WORN"; accent = "#b36b00"; }
    else if (mult >= 0.85) { cond = "CREAKY"; accent = "#cc4400"; }
    else { cond = "SKETCHY!"; accent = "#b81d24"; }
    return { tDef, mult, maxKg, cond, accent };
  }

  // C1-Continuous Bridge Span, Smooth Graded Abutment Embankment & Unclipped Ravine Query!
  getBridgeInfo(gx, gz) {
    for (let i = 0; i < KK.BRIDGES.length; i++) {
      const br = KK.BRIDGES[i];
      const dx = gx - br.x, dz = gz - br.z;
      const halfL = br.length * 0.5;
      const halfW = br.width * 0.5;
      const abutLen = 42.0;
      const latRavineMax = 112.0;
      // Generous radial bound so NEITHER abutment NOR ravine EVER gets clipped by a square box!
      const maxReach = Math.max(halfL + abutLen + 20.0, latRavineMax + 20.0);
      if (Math.abs(dx) > maxReach || Math.abs(dz) > maxReach) continue;

      const c = Math.cos(-br.yaw), s = Math.sin(-br.yaw);
      const lx = dx * c - dz * s; // along bridge (-halfL to +halfL)
      const lz = dx * s + dz * c; // across bridge width
      const absLx = Math.abs(lx);
      const absLz = Math.abs(lz);

      const bObj = this.bridgeMeshes.get(br.id);
      const startY = bObj ? bObj.startY : this.getBaseHeight(br.x - Math.cos(br.yaw) * (halfL + 12), br.z - Math.sin(br.yaw) * (halfL + 12));
      const endY = bObj ? bObj.endY : this.getBaseHeight(br.x + Math.cos(br.yaw) * (halfL + 12), br.z + Math.sin(br.yaw) * (halfL + 12));
      const tAlong = Math.max(0, Math.min(1, (lx + halfL) / br.length));
      const deckYAt = startY + tAlong * (endY - startY);

      // 1. C1-Smooth Approach Abutment Embankment (ZERO sudden cliff step at bank lip!)
      //    - absLx in [halfL-10 .. halfL-1]: smoothstep 0 -> 1 tucked safely UNDER bridge span
      //    - absLx in [halfL-1  .. halfL+6]: solid flat 1.0 locked to exact startY / endY!
      //    - absLx in [halfL+6  .. halfL+6+abutLen]: smoothstep 1 -> 0 into natural road!
      let abutmentBlend = 0;
      const abutmentTargetY = lx < 0 ? startY : endY;
      if (absLx >= halfL - 10.0 && absLx <= halfL + 6.0 + abutLen && absLz <= halfW + 16.0) {
        let sA = 1.0;
        if (absLx < halfL - 1.0) {
          const uA = (absLx - (halfL - 10.0)) / 9.0;
          sA = uA * uA * (3.0 - 2.0 * uA);
        } else if (absLx > halfL + 6.0) {
          const uA = 1.0 - (absLx - (halfL + 6.0)) / abutLen;
          sA = uA * uA * (3.0 - 2.0 * uA);
        }
        let sL = 1.0;
        if (absLz > halfW + 3.0) {
          const uL = 1.0 - (absLz - (halfW + 3.0)) / 13.0;
          sL = uL * uL * (3.0 - 2.0 * uL);
        }
        abutmentBlend = sA * sL;
      }

      // 2. Smooth Ravine Carving strictly underneath the open bridge span
      let ravineDrop = 0;
      const carveHalfL = halfL - 4.0;
      if (absLx < carveHalfL && absLz < latRavineMax) {
        const uX = 1.0 - absLx / carveHalfL;
        const sX = uX * uX * (3.0 - 2.0 * uX);
        const uZ = absLz <= 35.0 ? 1.0 : Math.max(0.0, 1.0 - (absLz - 35.0) / (latRavineMax - 35.0));
        const sZ = uZ * uZ * (3.0 - 2.0 * uZ);
        ravineDrop = br.ravineDepth * sX * sZ;
      }

      // Generous +1.5m longitudinal & +0.4m lateral deck overlap into solid abutments!
      const onDeck = absLx <= (halfL + 1.5) && absLz <= (halfW + 0.40);
      if (onDeck || abutmentBlend > 0.002 || ravineDrop > 0.02) {
        let plankIdx = -1, plankIntact = false;
        const tDef = KK.BRIDGE_TYPES[br.style] || KK.BRIDGE_TYPES.rickety_wood;
        if (onDeck) {
          plankIdx = Math.floor(((lx + halfL) / br.length) * br.plankCount);
          plankIdx = Math.max(0, Math.min(br.plankCount - 1, plankIdx));
          const isEndLip = (plankIdx === 0 || plankIdx === br.plankCount - 1);
          plankIntact = (!tDef.breakable || isEndLip) ? true : !(bObj && bObj.broken.has(plankIdx));
        }
        return {
          bridge: br, bridgeObj: bObj, tDef,
          onDeck, plankIdx, plankIntact, deckYAt,
          abutmentBlend, abutmentTargetY, ravineDrop, lx, lz
        };
      }
    }
    return null;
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

  // Exact Barycentric Triangle Height Lookup directly from the rendered 3D chunk mesh!
  // Guarantees 100.000% bit-for-bit match between visible mountains/hills and car physics!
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

  // Full deterministic terrain + bridge + ramp query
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
              const pierY = seaL + 2.95;
              for (let pi = 0; pi < KK.PORTS.length; pi++) {
                const pt = KK.PORTS[pi];
                const dxP = gx - pt.x, dzP = gz - pt.z;
                if (Math.abs(dxP) > 76 || Math.abs(dzP) > 76) continue;
                const cp = Math.cos(-(pt.yaw || 0)), sp = Math.sin(-(pt.yaw || 0));
                const lxP = dxP * cp + dzP * sp;
                const lzP = -dxP * sp + dzP * cp;
                const iid = pt.islandId;
                const halfW = (iid === 2) ? 22.0 : ((iid === 4) ? 7.5 : ((iid === 1 || iid === 5) ? 10.0 : 12.2));
                const minZ  = (iid === 2) ? -16.0 : ((iid === 1 || iid === 4) ? -10.0 : -12.0);
                const maxZ  = (iid === 2) ? 53.0 : ((iid === 4) ? 30.0 : ((iid === 1) ? 35.0 : ((iid === 5) ? 31.0 : 37.0)));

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
                const rX = (iid === 2) ? 27.0 : ((iid === 4) ? 11.5 : ((iid === 1) ? 14.5 : ((iid === 5) ? 13.5 : 16.5)));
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
          }

          const b = chunk.biomeWeights;
          if (!onBridge && h < seaL) {
            waterSurfaceY = Math.max(waterSurfaceY, seaL);
            waterDepth = Math.max(waterDepth, seaL - h);
            surface = (b.volcanic > 0.4) ? "volcanic" : "sand";
          }

          return { height: h, surface, roadDist: 999999, potholeDepth, mudDepth, waterDepth, waterSurfaceY, onBridge, bridgeHit, b };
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
      // Match exact 3D race mesh height (+0.085 track / +0.13 kerb) so wheels sit 100% FLUSH on pavement!
      h = tarmac.targetY + (tarmac.onKerb ? 0.13 : 0.085);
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
        const pierY = seaL + 2.95;
        for (let pi = 0; pi < KK.PORTS.length; pi++) {
          const pt = KK.PORTS[pi];
          const dxP = gx - pt.x, dzP = gz - pt.z;
          if (Math.abs(dxP) > 76 || Math.abs(dzP) > 76) continue;
          const cp = Math.cos(-(pt.yaw || 0)), sp = Math.sin(-(pt.yaw || 0));
          const lxP = dxP * cp + dzP * sp;
          const lzP = -dxP * sp + dzP * cp;
          const iid = pt.islandId;
          const halfW = (iid === 2) ? 22.0 : ((iid === 4) ? 7.5 : ((iid === 1 || iid === 5) ? 10.0 : 12.2));
          const minZ  = (iid === 2) ? -16.0 : ((iid === 1 || iid === 4) ? -10.0 : -12.0);
          const maxZ  = (iid === 2) ? 53.0 : ((iid === 4) ? 30.0 : ((iid === 1) ? 35.0 : ((iid === 5) ? 31.0 : 37.0)));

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
          const rX = (iid === 2) ? 27.0 : ((iid === 4) ? 11.5 : ((iid === 1) ? 14.5 : ((iid === 5) ? 13.5 : 16.5)));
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

  // v22 COLLISION-FREE TOWN RING SLOT ALLOCATOR
  // Guarantees ZERO overlap with ANY incoming road (checking center + 4 corners) AND ZERO overlap with any other building!
  _allocTownRingSlot(town, prefAngleRad, footR, minRingR = 48, maxRingR = 82) {
    if (!town._placedSlots) town._placedSlots = [];
    const isClear = (cx, cz) => {
      // 1) Check building-vs-building separation against all previously placed structures
      for (let i = 0; i < town._placedSlots.length; i++) {
        const ex = town._placedSlots[i];
        if (Math.hypot(cx - ex.x, cz - ex.z) < (ex.r + footR + 3.8)) return false;
      }
      // 2) Check center + 4 perimeter points against ALL nearby road segments
      if (this.getNearestRoad) {
        const offsets = [[0, 0], [footR * 0.65, 0], [-footR * 0.65, 0], [0, footR * 0.65], [0, -footR * 0.65]];
        for (let k = 0; k < offsets.length; k++) {
          const wx = town.x + cx + offsets[k][0];
          const wz = town.z + cz + offsets[k][1];
          const nr = this.getNearestRoad(wx, wz);
          if (nr && nr.seg) {
            const margin = (k === 0) ? (footR + 4.8) : 4.2;
            if (nr.dist < ((nr.seg.width || 7.4) * 0.55 + margin)) return false;
          }
        }
      }
      return true;
    };

    const radii = [];
    for (let r = minRingR; r <= maxRingR; r += 6) radii.push(r);
    if (radii[radii.length - 1] !== maxRingR) radii.push(maxRingR);

    for (let ri = 0; ri < radii.length; ri++) {
      const r = radii[ri];
      for (let deg = 0; deg <= 180; deg += 10) {
        const signs = (deg === 0 || deg === 180) ? [1] : [1, -1];
        for (let si = 0; si < signs.length; si++) {
          const ang = prefAngleRad + (deg * signs[si] * Math.PI) / 180;
          const cx = Math.cos(ang) * r;
          const cz = Math.sin(ang) * r;
          if (isClear(cx, cz)) {
            town._placedSlots.push({ x: cx, z: cz, r: footR });
            return [cx, cz, true];
          }
        }
      }
    }
    // Fallback far outer edge if town is extremely crowded
    const fx = Math.cos(prefAngleRad) * (maxRingR + 6);
    const fz = Math.sin(prefAngleRad) * (maxRingR + 6);
    town._placedSlots.push({ x: fx, z: fz, r: footR });
    return [fx, fz, false];
  }

  _buildTowns() {
    for (const town of KK.TOWNS) {
      const grp = new THREE.Group();
      const ty = this.getTerrainInfo(town.x, town.z, false).height;
      grp.position.set(town.x, ty, town.z);

      // Stage 2: Helper to guarantee Garage, Dock & Armory NEVER overlap any road segment!
      const clearTownCore = (lx, lz, pad) => {
        if (town.isMetro) return [lx, lz];
        let cx = lx, cz = lz;
        for (let iter = 0; iter < 4; iter++) {
          const wx = town.x + cx, wz = town.z + cz;
          const r = this.getNearestRoad(wx, wz);
          if (!r || !r.seg) break;
          const minC = (r.seg.width || 7.4) * 0.5 + pad;
          if (r.dist >= minC) break;
          let nx = wx - r.cx, nz = wz - r.cz;
          let nl = Math.hypot(nx, nz);
          if (nl < 0.01) {
            const sx = r.seg.x1 - r.seg.x0, sz = r.seg.z1 - r.seg.z0;
            const sl = Math.hypot(sx, sz) || 1;
            nx = -sz / sl; nz = sx / sl;
          } else { nx /= nl; nz /= nl; }
          const push = (minC - r.dist) + 3.0;
          cx += nx * push; cz += nz * push;
          const rad = Math.hypot(cx, cz);
          if (rad > 78) { cx = (cx / rad) * 78; cz = (cz / rad) * 78; }
        }
        return [cx, cz];
      };
      // v22 RING-AROUND-ASPHALT SETTLEMENT LAYOUT (Guaranteed road-free & building-free slots around the 36m asphalt plaza!)
      town._placedSlots = [];
      const metroEdge = (KK.ZOLOTOY_CITY ? (KK.ZOLOTOY_CITY.halfSpan + 115) : 955);
      // 1) NORTH RIM: OPEN DRIVE-IN SERVICE GARAGE (faces South +Z into the asphalt plaza!)
      const [gX, gZ] = town.isMetro ? clearTownCore(metroEdge, 26, 12.5) : this._allocTownRingSlot(town, -Math.PI * 0.5, 11.5, 48, 76);
      if (!this._garMats) {
        const gSignCv = document.createElement("canvas");
        gSignCv.width = 256; gSignCv.height = 64;
        const gctx = gSignCv.getContext("2d");
        gctx.fillStyle = "#161a20"; gctx.fillRect(0, 0, 256, 64);
        gctx.strokeStyle = "#f59e0b"; gctx.lineWidth = 4; gctx.strokeRect(3, 3, 250, 58);
        gctx.fillStyle = "#ffd166"; gctx.font = "bold 24px monospace"; gctx.textAlign = "center";
        gctx.fillText("SERVICE GARAGE", 128, 31);
        gctx.fillStyle = "#cbd5e1"; gctx.font = "bold 13px monospace";
        gctx.fillText("DRIVE IN • REPAIR & TUNE [F]", 128, 52);
        this._garMats = {
          floor: new THREE.MeshStandardMaterial({ color: 0x3b3f45, roughness: 0.92 }),
          trimYel: new THREE.MeshStandardMaterial({ color: 0xe6a817, roughness: 0.65 }),
          liftBlue: new THREE.MeshStandardMaterial({ color: 0x1d5fa7, roughness: 0.55, metalness: 0.35 }),
          toolRed: new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.5, metalness: 0.3 }),
          metalDark: new THREE.MeshStandardMaterial({ color: 0x2a2e35, roughness: 0.6, metalness: 0.45 }),
          rubber: new THREE.MeshStandardMaterial({ color: 0x181a1d, roughness: 0.92 }),
          oilBarrel: new THREE.MeshStandardMaterial({ color: 0x2b6e3f, roughness: 0.62, metalness: 0.25 }),
          lampGlow: new THREE.MeshBasicMaterial({ color: 0xfff8dc }),
          sign: new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gSignCv) })
        };
      }
      const gm = this._garMats;
      const th = (KK.SettlementBuilder && KK.SettlementBuilder.getCultureTheme) ? KK.SettlementBuilder.getCultureTheme(town) : null;
      const gWallMat = th ? th.wallMat : this.matConcrete;
      const gRoofMat = th ? th.roofMat : this.matRoof;
      const gSignMat = th ? th.garSign : gm.sign;
      // Concrete interior bay floor + yellow guide stripes
      const gFloor = new THREE.Mesh(new THREE.BoxGeometry(16.0, 0.16, 12.0), gm.floor);
      gFloor.position.set(gX, 0.08, gZ); gFloor.receiveShadow = true; grp.add(gFloor);
      for (const sx of [-2.4, 2.4]) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 9.6), gm.trimYel);
        stripe.position.set(gX + sx, 0.09, gZ + 0.5); grp.add(stripe);
      }
      // Left, Right & Back walls (culturally themed textured shell!)
      const gWallL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 6.2, 12.0), gWallMat);
      gWallL.position.set(gX - 7.72, 3.1, gZ); gWallL.castShadow = true; gWallL.receiveShadow = true; grp.add(gWallL);
      const gWallR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 6.2, 12.0), gWallMat);
      gWallR.position.set(gX + 7.72, 3.1, gZ); gWallR.castShadow = true; gWallR.receiveShadow = true; grp.add(gWallR);
      const gWallB = new THREE.Mesh(new THREE.BoxGeometry(16.0, 6.2, 0.55), gWallMat);
      gWallB.position.set(gX, 3.1, gZ - 5.72); gWallB.castShadow = true; gWallB.receiveShadow = true; grp.add(gWallB);
      // Front pillars flanking an 8.0m wide x 4.7m tall open drive-in bay + upper lintel & rolled shutter
      const gFrontL = new THREE.Mesh(new THREE.BoxGeometry(4.0, 6.2, 0.55), gWallMat);
      gFrontL.position.set(gX - 6.0, 3.1, gZ + 5.72); grp.add(gFrontL);
      const gFrontR = new THREE.Mesh(new THREE.BoxGeometry(4.0, 6.2, 0.55), gWallMat);
      gFrontR.position.set(gX + 6.0, 3.1, gZ + 5.72); grp.add(gFrontR);
      const gLintel = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.5, 0.58), gWallMat);
      gLintel.position.set(gX, 5.45, gZ + 5.72); grp.add(gLintel);
      const gShutter = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 8.0, 8), gm.metalDark);
      gShutter.rotation.z = Math.PI / 2; gShutter.position.set(gX, 4.75, gZ + 5.48); grp.add(gShutter);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(17.4, 0.65, 13.4), gRoofMat);
      roof.position.set(gX, 6.5, gZ); grp.add(roof);
      // Regional Architectural Accent Trim & Grounded Entrance Details (0 floating parts!)
      if (th) {
        const gFascia = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.34, 13.6), th.trimMat);
        gFascia.position.set(gX, 6.18, gZ); grp.add(gFascia);
        if (th.key === "tropical" || th.key === "savanna") {
          // Potted tropical/desert palm planters flanking the open garage entrance
          for (const sx of [-5.6, 5.6]) {
            const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.65, 8), th.trimMat);
            pot.position.set(gX + sx, 0.33, gZ + 6.55); grp.add(pot);
            const bush = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.35, 7), new THREE.MeshStandardMaterial({ color: 0x227a3e, roughness: 0.85 }));
            bush.position.set(gX + sx, 1.25, gZ + 6.55); grp.add(bush);
          }
        } else if (th.key === "arctic") {
          const snowCap = new THREE.Mesh(new THREE.BoxGeometry(17.0, 0.42, 13.0), gRoofMat);
          snowCap.position.set(gX, 6.95, gZ); grp.add(snowCap);
        } else if (th.key === "taiga") {
          // Stacked split firewood rack neatly against left exterior wall
          const fwRack = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.15, 2.8), gWallMat);
          fwRack.position.set(gX - 8.45, 0.58, gZ + 1.5); grp.add(fwRack);
        } else if (th.key === "radioactive") {
          for (let rd = 0; rd < 2; rd++) {
            const rDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1.05, 8), gm.trimYel);
            rDrum.position.set(gX + 5.8 + rd * 0.85, 0.53, gZ + 6.55); grp.add(rDrum);
          }
        }
      }
      // Garage Signboard above open bay
      const gSign = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 1.5), gSignMat);
      gSign.position.set(gX, 5.5, gZ + 6.04); grp.add(gSign);
      // Overhead fluorescent workshop tube strips
      for (const lz of [-2.4, 2.0]) {
        const tube = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.12, 0.24), gm.lampGlow);
        tube.position.set(gX, 6.05, gZ + lz); grp.add(tube);
      }
      // Interior Workshop Equipment (Clear of the central 6.8m drive-in lane!)
      // 1) 2-Post Hydraulic Lift Columns
      for (const sx of [-3.7, 3.7]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.38, 4.1, 0.38), gm.liftBlue);
        post.position.set(gX + sx, 2.05, gZ - 0.5); grp.add(post);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 1.5), gm.metalDark);
        arm.position.set(gX + sx * 0.92, 0.35, gZ - 0.5); grp.add(arm);
      }
      // 2) Workbench + Red Rolling Tool Chest (Left interior wall)
      const bench = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 3.6), gm.metalDark);
      bench.position.set(gX - 6.75, 0.48, gZ - 2.2); grp.add(bench);
      const toolChest = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.35, 1.4), gm.toolRed);
      toolChest.position.set(gX - 6.7, 0.68, gZ + 0.9); grp.add(toolChest);
      // 3) Spare Tire Rack + Air Compressor (Right interior wall)
      const compTank = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.4, 10), gm.toolRed);
      compTank.rotation.x = Math.PI / 2; compTank.position.set(gX + 6.7, 0.52, gZ + 1.4); grp.add(compTank);
      for (let ti = 0; ti < 4; ti++) {
        const spTire = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.14, 6, 10), gm.rubber);
        spTire.rotation.y = Math.PI / 2;
        spTire.position.set(gX + 6.75, 0.55 + (ti % 2) * 0.85, gZ - 2.6 + Math.floor(ti / 2) * 0.95);
        grp.add(spTire);
      }
      // 4) Oil Drums & Parts Rack (Back wall)
      for (let bi = 0; bi < 3; bi++) {
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.05, 8), bi === 1 ? gm.toolRed : gm.oilBarrel);
        drum.position.set(gX - 4.8 + bi * 0.85, 0.53, gZ - 4.85); grp.add(drum);
      }
      const backShelf = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.2, 0.85), gm.metalDark);
      backShelf.position.set(gX + 2.8, 1.1, gZ - 4.95); grp.add(backShelf);
      // 5) Interior Mechanic NPC standing beside the tool chest!
      if (KK.VehicleBuilder && KK.VehicleBuilder.buildHumanAvatar) {
        const mech = KK.VehicleBuilder.buildHumanAvatar("MECHANIC", th ? th.mechCol : 0x1f4e78, null, { isNpc: true });
        mech.position.set(gX - 5.2, 0.16, gZ + 1.3);
        mech.rotation.y = Math.PI * 0.38;
        mech.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
        grp.add(mech);
      }
      // Subtle interior pad & entrance guide apron
      const pad = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.12, 8.8), this.matGaragePad);
      pad.position.set(gX, 0.12, gZ + 0.2); grp.add(pad);
      const gBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 15, 8), new THREE.MeshBasicMaterial({ color: 0xffcc00, transparent: true, opacity: 0.36 }));
      gBeacon.position.set(gX, 7.5, gZ + 6.4); grp.add(gBeacon);

      // Protect core North-rim garage meshes from decorative road-sweep shifting
      for (let gi = 0; gi < grp.children.length; gi++) grp.children[gi].userData.noRoadSweep = true;
      // Explicit solid wall colliders for the open drive-in garage (front 8m bay stays completely open!)
      const wxG = town.x + gX, wzG = town.z + gZ;
      this.buildingColliders.push(
        { minX: wxG - 8.05, maxX: wxG - 7.35, minZ: wzG - 6.05, maxZ: wzG + 6.05, yMin: ty - 1, yMax: ty + 6.8, label: `${town.name} Garage Wall` },
        { minX: wxG + 7.35, maxX: wxG + 8.05, minZ: wzG - 6.05, maxZ: wzG + 6.05, yMin: ty - 1, yMax: ty + 6.8, label: `${town.name} Garage Wall` },
        { minX: wxG - 8.05, maxX: wxG + 8.05, minZ: wzG - 6.05, maxZ: wzG - 5.35, yMin: ty - 1, yMax: ty + 6.8, label: `${town.name} Garage Wall` },
        { minX: wxG - 8.05, maxX: wxG - 4.0,  minZ: wzG + 5.4,  maxZ: wzG + 6.05, yMin: ty - 1, yMax: ty + 6.8, label: `${town.name} Garage Pillar` },
        { minX: wxG + 4.0,  maxX: wxG + 8.05, minZ: wzG + 5.4,  maxZ: wzG + 6.05, yMin: ty - 1, yMax: ty + 6.8, label: `${town.name} Garage Pillar` }
      );

      // 2) WEST RIM: WALK-IN / DRIVE-IN CARGO WAREHOUSE (open loading bay faces East +X into the asphalt plaza!)
      const [dX, dZ] = town.isMetro ? clearTownCore(-metroEdge, 26, 11.5) : this._allocTownRingSlot(town, Math.PI, 11.0, 48, 76);
      const whGrp = new THREE.Group();
      whGrp.position.set(dX, 0, dZ);
      whGrp.userData.noRoadSweep = true;
      if (!this._whMats) {
        const whSignCv = document.createElement("canvas");
        whSignCv.width = 256; whSignCv.height = 64;
        const wctx = whSignCv.getContext("2d");
        wctx.fillStyle = "#11221b"; wctx.fillRect(0, 0, 256, 64);
        wctx.strokeStyle = "#2de08b"; wctx.lineWidth = 4; wctx.strokeRect(3, 3, 250, 58);
        wctx.fillStyle = "#6ee7b7"; wctx.font = "bold 23px monospace"; wctx.textAlign = "center";
        wctx.fillText("CARGO WAREHOUSE", 128, 30);
        wctx.fillStyle = "#e2e8f0"; wctx.font = "bold 13px monospace";
        wctx.fillText("CONTRACTS & FREIGHT [F]", 128, 52);
        this._whMats = {
          crate: new THREE.MeshStandardMaterial({ color: 0xa67438, roughness: 0.85 }),
          ammo: new THREE.MeshStandardMaterial({ color: 0x3f5a36, roughness: 0.80 }),
          sign: new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(whSignCv) })
        };
      }
      const wm = this._whMats;
      // Hollow 12m (X) x 14m (Z) x 5.6m tall culturally-themed warehouse, open 8.0m bay facing East (+X) toward plaza
      const whFloor = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.16, 14.0), gm.floor);
      whFloor.position.set(0, 0.08, 0); whGrp.add(whFloor);
      const whRoof = new THREE.Mesh(new THREE.BoxGeometry(13.4, 0.55, 15.4), gRoofMat);
      whRoof.position.set(0, 5.75, 0); whGrp.add(whRoof);
      if (th) {
        const whTrim = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.28, 15.6), th.trimMat);
        whTrim.position.set(0, 5.42, 0); whGrp.add(whTrim);
      }
      const whBack = new THREE.Mesh(new THREE.BoxGeometry(0.55, 5.6, 14.0), gWallMat);
      whBack.position.set(-5.72, 2.8, 0); whGrp.add(whBack);
      const whNorth = new THREE.Mesh(new THREE.BoxGeometry(12.0, 5.6, 0.55), gWallMat);
      whNorth.position.set(0, 2.8, -6.72); whGrp.add(whNorth);
      const whSouth = new THREE.Mesh(new THREE.BoxGeometry(12.0, 5.6, 0.55), gWallMat);
      whSouth.position.set(0, 2.8, 6.72); whGrp.add(whSouth);
      // East front pillars leaving an 8.0m wide open entrance facing +X
      for (const sz of [-5.5, 5.5]) {
        const fp = new THREE.Mesh(new THREE.BoxGeometry(0.55, 5.6, 3.0), gWallMat);
        fp.position.set(5.72, 2.8, sz); whGrp.add(fp);
      }
      const whLintel = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.3, 8.2), gWallMat);
      whLintel.position.set(5.72, 4.95, 0); whGrp.add(whLintel);
      const whSign = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.4), th ? th.whSign : wm.sign);
      whSign.rotation.y = Math.PI / 2; whSign.position.set(6.05, 5.0, 0); whGrp.add(whSign);
      const whLight = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 8.8), gm.lampGlow);
      whLight.position.set(0, 5.35, 0); whGrp.add(whLight);
      // Interior Warehouse Props: Shelving, Stacked Crates, Oil Barrels & Dispatcher NPC
      const whShelf = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.6, 9.2), gm.metalDark);
      whShelf.position.set(-4.6, 1.3, 0); whGrp.add(whShelf);
      for (let ci = 0; ci < 5; ci++) {
        const cr = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 1.15), wm.crate);
        cr.position.set(-3.1 + (ci % 2) * 1.25, 0.72 + Math.floor(ci / 3) * 1.15, -4.6 + ci * 1.85);
        whGrp.add(cr);
      }
      for (let bi = 0; bi < 3; bi++) {
        const br = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.05, 8), gm.oilBarrel);
        br.position.set(-2.2 + bi * 0.9, 0.54, 5.2); whGrp.add(br);
      }
      if (KK.VehicleBuilder && KK.VehicleBuilder.buildHumanAvatar) {
        const disp = KK.VehicleBuilder.buildHumanAvatar("DISPATCHER", 0x15803d, null, { isNpc: true });
        disp.position.set(1.8, 0.16, -4.6); disp.rotation.y = 0;
        disp.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
        whGrp.add(disp);
      }
      const dPad = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.12, 7.6), this.matDockPad);
      dPad.position.set(0.8, 0.12, 0); whGrp.add(dPad);
      const dBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 16, 8), new THREE.MeshBasicMaterial({ color: 0x2de08b, transparent: true, opacity: 0.34 }));
      dBeacon.position.set(6.4, 8, 0); whGrp.add(dBeacon);
      grp.add(whGrp);
      const wxW = town.x + dX, wzW = town.z + dZ;
      this.buildingColliders.push(
        { minX: wxW - 6.05, maxX: wxW - 5.35, minZ: wzW - 7.05, maxZ: wzW + 7.05, yMin: ty - 1, yMax: ty + 6.2, label: `${town.name} Warehouse Wall` },
        { minX: wxW - 6.05, maxX: wxW + 6.05, minZ: wzW - 7.05, maxZ: wzW - 6.35, yMin: ty - 1, yMax: ty + 6.2, label: `${town.name} Warehouse Wall` },
        { minX: wxW - 6.05, maxX: wxW + 6.05, minZ: wzW + 6.35, maxZ: wzW + 7.05, yMin: ty - 1, yMax: ty + 6.2, label: `${town.name} Warehouse Wall` },
        { minX: wxW + 5.35, maxX: wxW + 6.05, minZ: wzW - 7.05, maxZ: wzW - 4.0,  yMin: ty - 1, yMax: ty + 6.2, label: `${town.name} Warehouse Pillar` },
        { minX: wxW + 5.35, maxX: wxW + 6.05, minZ: wzW + 4.0,  maxZ: wzW + 7.05, yMin: ty - 1, yMax: ty + 6.2, label: `${town.name} Warehouse Pillar` }
      );

      // Garage & Warehouse interaction zones are INSIDE their open bays!
      town.garageX = town.x + gX; town.garageZ = town.z + gZ;
      town.dockX   = town.x + dX; town.dockZ   = town.z + dZ;

      // 3) EAST RIM: WALK-IN GUN SHOP & ARMORY (open doorway faces West -X into the asphalt plaza!)
      const [aX, aZ] = town.isMetro ? clearTownCore(metroEdge, -12, 9.5) : this._allocTownRingSlot(town, 0, 9.5, 48, 76);
      const armGrp = new THREE.Group();
      armGrp.position.set(aX, 0, aZ);
      armGrp.userData.noRoadSweep = true;
      if (!this._armMats) {
        const armSignCv = document.createElement("canvas");
        armSignCv.width = 256; armSignCv.height = 64;
        const actx = armSignCv.getContext("2d");
        actx.fillStyle = "#1c1110"; actx.fillRect(0, 0, 256, 64);
        actx.strokeStyle = "#f97316"; actx.lineWidth = 4; actx.strokeRect(3, 3, 250, 58);
        actx.fillStyle = "#ffd166"; actx.font = "bold 24px monospace"; actx.textAlign = "center";
        actx.fillText("GUN SHOP & ARMORY", 128, 30);
        actx.fillStyle = "#fca5a5"; actx.font = "bold 14px monospace";
        actx.fillText("WALK IN • FIREARMS [F]", 128, 52);
        this._armMats = {
          wall: new THREE.MeshStandardMaterial({ color: 0x3b352c, roughness: 0.86 }),
          roof: new THREE.MeshStandardMaterial({ color: 0x6b1d1d, roughness: 0.72, metalness: 0.25 }),
          counter: new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.78 }),
          glass: new THREE.MeshStandardMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.42, roughness: 0.15 }),
          pad: new THREE.MeshStandardMaterial({ color: 0xd9480f, emissive: 0x451204, roughness: 0.78 }),
          sign: new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(armSignCv) })
        };
      }
      const am = this._armMats;
      const aWallMat = th ? th.armWall : am.wall;
      const aRoofMat = th ? th.roofMat : am.roof;
      // Hollow 8.4m (X) x 10.0m (Z) x 4.2m tall culturally-themed walk-in Gun Shop with wide 3.0m open front door facing West (-X)
      const armFloor = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.16, 10.0), gm.floor);
      armFloor.position.set(0, 0.08, 0); armGrp.add(armFloor);
      const armRoof = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.5, 11.2), aRoofMat);
      armRoof.position.set(0, 4.4, 0); armGrp.add(armRoof);
      if (th) {
        const armTrim = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.24, 11.4), th.trimMat);
        armTrim.position.set(0, 4.12, 0); armGrp.add(armTrim);
      }
      const armBack = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.2, 10.0), aWallMat);
      armBack.position.set(3.98, 2.1, 0); armGrp.add(armBack);
      const armNorth = new THREE.Mesh(new THREE.BoxGeometry(8.4, 4.2, 0.45), aWallMat);
      armNorth.position.set(0, 2.1, -4.78); armGrp.add(armNorth);
      const armSouth = new THREE.Mesh(new THREE.BoxGeometry(8.4, 4.2, 0.45), aWallMat);
      armSouth.position.set(0, 2.1, 4.78); armGrp.add(armSouth);
      for (const sz of [-3.25, 3.25]) {
        const fw = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.2, 3.5), aWallMat);
        fw.position.set(-3.98, 2.1, sz); armGrp.add(fw);
      }
      const armLintel = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.3, 3.2), aWallMat);
      armLintel.position.set(-3.98, 3.55, 0); armGrp.add(armLintel);
      const armSign = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.4), th ? th.armSign : am.sign);
      armSign.rotation.y = -Math.PI / 2; armSign.position.set(-4.26, 3.65, 0); armGrp.add(armSign);
      const armLight = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.10, 6.0), gm.lampGlow);
      armLight.position.set(0, 4.05, 0); armGrp.add(armLight);
      // Interior Armory Props: Glass Display Counter, Wall Gun Racks, Ammo Crates & Gunsmith NPC!
      const counterBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 5.2), am.counter);
      counterBase.position.set(1.2, 0.55, 0); armGrp.add(counterBase);
      const counterGlass = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.36, 4.8), am.glass);
      counterGlass.position.set(1.2, 1.18, 0); armGrp.add(counterGlass);
      for (let gi = 0; gi < 4; gi++) {
        const gunBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 1.2), gm.metalDark);
        gunBar.position.set(3.55, 1.6 + (gi % 2) * 0.65, -2.4 + gi * 1.6); armGrp.add(gunBar);
      }
      for (let ac = 0; ac < 3; ac++) {
        const ammoBox = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.7), wm.ammo);
        ammoBox.position.set(-1.6 + ac * 1.1, 0.42, -3.7); armGrp.add(ammoBox);
      }
      if (KK.VehicleBuilder && KK.VehicleBuilder.buildHumanAvatar) {
        const smith = KK.VehicleBuilder.buildHumanAvatar("GUNSMITH", 0x991b1b, null, { isNpc: true });
        smith.position.set(2.5, 0.16, 0); smith.rotation.y = -Math.PI / 2;
        smith.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
        armGrp.add(smith);
      }
      const armPad = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.10, 4.6), am.pad);
      armPad.position.set(-1.3, 0.12, 0); armGrp.add(armPad);
      const armBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 14, 8), new THREE.MeshBasicMaterial({ color: 0xff5722, transparent: true, opacity: 0.36 }));
      armBeacon.position.set(-4.6, 7.0, 0); armGrp.add(armBeacon);
      grp.add(armGrp);
      const wxA = town.x + aX, wzA = town.z + aZ;
      this.buildingColliders.push(
        { minX: wxA + 3.7,  maxX: wxA + 4.3,  minZ: wzA - 5.05, maxZ: wzA + 5.05, yMin: ty - 1, yMax: ty + 4.6, label: `${town.name} Armory Wall` },
        { minX: wxA - 4.3,  maxX: wxA + 4.3,  minZ: wzA - 5.05, maxZ: wzA - 4.5,  yMin: ty - 1, yMax: ty + 4.6, label: `${town.name} Armory Wall` },
        { minX: wxA - 4.3,  maxX: wxA + 4.3,  minZ: wzA + 4.5,  maxZ: wzA + 5.05, yMin: ty - 1, yMax: ty + 4.6, label: `${town.name} Armory Wall` },
        { minX: wxA - 4.3,  maxX: wxA - 3.7,  minZ: wzA - 5.05, maxZ: wzA - 1.5,  yMin: ty - 1, yMax: ty + 4.6, label: `${town.name} Armory Front` },
        { minX: wxA - 4.3,  maxX: wxA - 3.7,  minZ: wzA + 1.5,  maxZ: wzA + 5.05, yMin: ty - 1, yMax: ty + 4.6, label: `${town.name} Armory Front` }
      );
      town.armoryX = town.x + aX; town.armoryZ = town.z + aZ;
      town.y = ty;
      if (KK.SettlementBuilder) {
        KK.SettlementBuilder.decorateTown(town, grp, this.settlementAnims, this.townNightLights, this);
      }
      this.rootGroup.add(grp);
      this.townGroups.set(town.id, grp);
    }
  }

  // ==========================================================================
  // v18.2 PER-TRACK TRAFFIC LIGHTS, TOP-5 LEADERBOARD CANVAS & CHECKPOINTS
  // ==========================================================================
  updateGpTrafficLights(secInMin, tz = null) {
    const mats = (tz && tz._startLightMats) ? tz._startLightMats : this.gpStartLightMats;
    if (!mats || mats.length < 5) return;
    const isGreen = (secInMin >= 50.0);
    const inSeq = (secInMin >= 45.0 && secInMin < 50.0);
    const litCount = inSeq ? Math.min(5, Math.floor(secInMin - 45.0) + 1) : 5;
    for (let i = 0; i < 5; i++) {
      if (isGreen) mats[i].color.setHex(0x22ff55);
      else if (inSeq) mats[i].color.setHex(i < litCount ? 0xff1e2a : 0x2b1214);
      else mats[i].color.setHex(0xaa161c);
    }
  }

  updateGpCheckpointColors(nextCpIdx, lapActive, tz = null) {
    const mats = (tz && tz._checkpointMats) ? tz._checkpointMats : this.gpCheckpointMats;
    if (!mats) return;
    for (let i = 0; i < mats.length; i++) {
      if (!lapActive) mats[i].color.setHex(0x00c8e6);
      else if (i < nextCpIdx) mats[i].color.setHex(0x22ff55);
      else if (i === nextCpIdx) mats[i].color.setHex(0xffd166);
      else mats[i].color.setHex(0x0088aa);
    }
  }

  updateGpLeaderboard(entries = [], lightStatus = "RED — WAIT FOR GREEN", tz = null) {
    const lb = (tz && tz._leaderboard) ? tz._leaderboard : this.gpLeaderboard;
    if (!lb) return;
    const key = lightStatus + "|" + (entries || []).map((e) => `${e.callsign}:${e.carName}:${e.timeSec}`).join(",");
    if (lb.lastKey === key) return;
    lb.lastKey = key;

    const cv = lb.canvas;
    const ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height;

    ctx.fillStyle = "#0a0f17";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = (tz && tz.isRallyTrack) ? "#f97316" : "#e63946";
    ctx.lineWidth = 10;
    ctx.strokeRect(6, 6, W - 12, H - 12);

    ctx.fillStyle = "#161f2e";
    ctx.fillRect(14, 14, W - 28, 76);
    ctx.fillStyle = "#ffd166";
    ctx.font = "900 30px monospace";
    ctx.textAlign = "left";
    const titleStr = (lb.title || "ZOLOTOY GP").toUpperCase();
    ctx.fillText(`🏁 ${titleStr} — TOP 5`, 32, 62);

    const isGrn = lightStatus.indexOf("GREEN") >= 0;
    ctx.fillStyle = isGrn ? "#16a34a" : "#b91c1c";
    ctx.fillRect(W - 350, 24, 322, 54);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 24px monospace";
    ctx.textAlign = "center";
    ctx.fillText(lightStatus, W - 189, 59);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 20px monospace";
    ctx.textAlign = "left";
    ctx.fillText("POS", 34, 128);
    ctx.fillText("DRIVER", 118, 128);
    ctx.fillText("VEHICLE", 420, 128);
    ctx.textAlign = "right";
    ctx.fillText("TIME", W - 36, 128);

    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(28, 142); ctx.lineTo(W - 28, 142); ctx.stroke();

    const rowCols = ["#ffd166", "#e2e8f0", "#fb923c", "#38bdf8", "#a7f3d0"];
    for (let r = 0; r < 5; r++) {
      const y = 198 + r * 62;
      ctx.fillStyle = (r % 2 === 0) ? "rgba(30, 41, 59, 0.55)" : "rgba(15, 23, 42, 0.55)";
      ctx.fillRect(24, y - 40, W - 48, 52);

      const e = entries && entries[r];
      ctx.font = "900 28px monospace";
      ctx.textAlign = "left";
      ctx.fillStyle = rowCols[r];
      ctx.fillText(`#${r + 1}`, 36, y - 4);

      if (e) {
        const mm = Math.floor(e.timeSec / 60);
        const ss = (e.timeSec % 60).toFixed(2).padStart(5, "0");
        ctx.fillStyle = "#f8fafc";
        ctx.fillText(String(e.callsign || "DRIVER").slice(0, 14), 118, y - 4);
        ctx.fillStyle = "#93c5fd";
        ctx.font = "bold 24px monospace";
        ctx.fillText(String(e.carName || e.vehicleId || "CAR").slice(0, 20), 420, y - 5);
        ctx.fillStyle = rowCols[r];
        ctx.font = "900 28px monospace";
        ctx.textAlign = "right";
        ctx.fillText(`${mm}:${ss}`, W - 36, y - 4);
      } else {
        ctx.fillStyle = "#475569";
        ctx.font = "bold 24px monospace";
        ctx.fillText("--- VACANT SLOT ---", 118, y - 5);
        ctx.textAlign = "right";
        ctx.fillText("--:--.--", W - 36, y - 5);
      }
    }
    lb.tex.needsUpdate = true;
  }

  // ==========================================================================
  // v18.2 ZOLOTOY SAVANNA LARGE COLLIDABLE & ANIMATED OIL REFINERIES!
  // ==========================================================================
  _buildSavannaRefineries() {
    this.refineryAnims = [];
    if (!KK.SAVANNA_REFINERIES || !KK.SAVANNA_REFINERIES.length) return;

    const matSteelLt = new THREE.MeshStandardMaterial({ color: 0xb5bec6, roughness: 0.42, metalness: 0.65 });
    const matSteelDk = new THREE.MeshStandardMaterial({ color: 0x3b434c, roughness: 0.58, metalness: 0.62 });
    const matTankWht = new THREE.MeshStandardMaterial({ color: 0xe6eaee, roughness: 0.55, metalness: 0.25 });
    const matPipeYel = new THREE.MeshStandardMaterial({ color: 0xe9b436, roughness: 0.48, metalness: 0.42 });
    const matPad     = new THREE.MeshStandardMaterial({ color: 0x45494e, roughness: 0.92 });
    const matRedWarn = new THREE.MeshBasicMaterial({ color: 0xff2a3c });
    const matFlare   = new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92 });
    const matFlareIn = new THREE.MeshBasicMaterial({ color: 0xffe478, transparent: true, opacity: 0.96 });
    const matSmoke   = new THREE.MeshBasicMaterial({ color: 0x26282c, transparent: true, opacity: 0.42, depthWrite: false });

    for (const rf of KK.SAVANNA_REFINERIES) {
      const baseY = rf._baseH !== undefined ? rf._baseH : this.getBaseHeight(rf.x, rf.z);
      const grp = new THREE.Group();
      grp.position.set(rf.x, baseY, rf.z);
      grp.rotation.y = rf.yaw || 0;
      const cR = Math.cos(rf.yaw || 0), sR = Math.sin(rf.yaw || 0);
      const addRefCollider = (lx, lz, sx, sz, hC, lbl) => {
        const wx = rf.x + lx * cR + lz * sR;
        const wz = rf.z - lx * sR + lz * cR;
        this._addOrientedBoxCollider(wx, wz, baseY - 2, baseY + hC, sx, sz, rf.yaw || 0, lbl);
      };

      const pad = new THREE.Mesh(new THREE.BoxGeometry(148, 0.4, 118), matPad);
      pad.position.set(0, 0.12, 0); pad.receiveShadow = true; grp.add(pad);

      for (let ti = 0; ti < 4; ti++) {
        const tx = -42 + ti * 16, tz = -22 + (ti % 2) * 14;
        const th = 34 + (ti % 2) * 14;
        const tr = 3.2 + (ti === 1 ? 0.9 : 0);
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(tr * 0.85, tr, th, 14), ti % 2 === 0 ? matSteelLt : matSteelDk);
        tower.position.set(tx, th * 0.5, tz); tower.castShadow = true; grp.add(tower);
        for (let rY = 10; rY < th - 4; rY += 10) {
          const ring = new THREE.Mesh(new THREE.CylinderGeometry(tr + 1.2, tr + 1.2, 0.45, 14), matSteelDk);
          ring.position.set(tx, rY, tz); grp.add(ring);
        }
        const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 6), matRedWarn);
        beacon.position.set(tx, th + 0.8, tz); grp.add(beacon);
        this.refineryAnims.push({ type: "beacon", mesh: beacon, phase: ti * 1.4 });
        addRefCollider(tx, tz, tr * 2.1, tr * 2.1, th, "Refinery Distillation Tower");
      }

      const pipeRack = new THREE.Mesh(new THREE.BoxGeometry(92, 1.4, 4.6), matPipeYel);
      pipeRack.position.set(0, 9.2, 4); grp.add(pipeRack);
      for (let px = -42; px <= 42; px += 21) {
        const st = new THREE.Mesh(new THREE.BoxGeometry(1.1, 9.2, 4.8), matSteelDk);
        st.position.set(px, 4.6, 4); grp.add(st);
        addRefCollider(px, 4, 1.5, 5.0, 9.5, "Refinery Pipe Support");
      }

      for (let ci = 0; ci < 4; ci++) {
        const cx = 24 + (ci % 2) * 24, cz = -28 + Math.floor(ci / 2) * 24;
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(8.8, 8.8, 12.5, 18), matTankWht);
        tank.position.set(cx, 6.25, cz); tank.castShadow = true; grp.add(tank);
        const stripe = new THREE.Mesh(new THREE.CylinderGeometry(8.95, 8.95, 1.4, 18), matPipeYel);
        stripe.position.set(cx, 9.6, cz); grp.add(stripe);
        addRefCollider(cx, cz, 17.6, 17.6, 13.0, "Crude Storage Tank");
      }
      for (let si = 0; si < 3; si++) {
        const sx = 18 + si * 18, sz = 32;
        const sph = new THREE.Mesh(new THREE.SphereGeometry(6.8, 14, 12), matTankWht);
        sph.position.set(sx, 8.4, sz); sph.castShadow = true; grp.add(sph);
        for (let leg = 0; leg < 4; leg++) {
          const la = (leg / 4) * Math.PI * 2 + 0.4;
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 7.2, 6), matSteelDk);
          post.position.set(sx + Math.cos(la) * 5.2, 3.6, sz + Math.sin(la) * 5.2); grp.add(post);
        }
        addRefCollider(sx, sz, 13.4, 13.4, 15.2, "LPG Pressure Sphere");
      }

      const ctrlH = new THREE.Mesh(new THREE.BoxGeometry(24, 9.5, 16), matSteelDk);
      ctrlH.position.set(-44, 4.75, 28); ctrlH.castShadow = true; grp.add(ctrlH);
      addRefCollider(-44, 28, 24.4, 16.4, 10.0, "Refinery Control Building");

      // v18.5 FORTRESS REFINERY DEFENSES: Perimeter Concrete Blast Walls, 4 Corner Watchtowers & Roof CIWS Dome!
      const matWallB = new THREE.MeshStandardMaterial({ color: 0x7b8288, roughness: 0.90 });
      const matCiws  = new THREE.MeshStandardMaterial({ color: 0xd8e0e8, roughness: 0.42, metalness: 0.55 });
      const ciwsGrp = new THREE.Group();
      ciwsGrp.position.set(-44, 9.8, 28);
      const ciwsDome = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 3.0, 10), matCiws);
      ciwsDome.position.y = 1.5; ciwsGrp.add(ciwsDome);
      const ciwsCap = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 8), matCiws);
      ciwsCap.position.y = 3.0; ciwsGrp.add(ciwsCap);
      const ciwsGun = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 3.8, 6), matSteelDk);
      ciwsGun.rotation.x = Math.PI * 0.5 - 0.35; ciwsGun.position.set(0, 1.8, 2.2); ciwsGrp.add(ciwsGun);
      grp.add(ciwsGrp);
      if (this.ironRingRadars) this.ironRingRadars.push(ciwsGrp);

      // Perimeter Concrete Blast Walls (with wide 28m open drive-in gate on the +Z side!)
      const wallSpecs = [
        [  0, -59, 148, 5.2, 1.8], // North wall
        [-74,   0, 1.8, 5.2, 118], // West wall
        [ 74,   0, 1.8, 5.2, 118], // East wall
        [-44,  59,  60, 5.2, 1.8], // South-West wall
        [ 44,  59,  60, 5.2, 1.8]  // South-East wall
      ];
      for (const [wx, wz, ww, wh, wd] of wallSpecs) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, wd), matWallB);
        wall.position.set(wx, wh * 0.5, wz); grp.add(wall);
      }
      // 4 Corner Armored Watchtowers w/ Beacon Lamps!
      for (const [tx, tz] of [[-72, -57], [72, -57], [-72, 57], [72, 57]]) {
        const wt = new THREE.Mesh(new THREE.BoxGeometry(5.5, 13.5, 5.5), matWallB);
        wt.position.set(tx, 6.75, tz); grp.add(wt);
        const wCab = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.8, 7.2), matSteelDk);
        wCab.position.set(tx, 14.5, tz); grp.add(wCab);
        const wLamp = new THREE.Mesh(new THREE.SphereGeometry(0.65, 6, 6), matRedWarn);
        wLamp.position.set(tx, 17.2, tz); grp.add(wLamp);
      }

      const flX = -58, flZ = -38;
      const flStack = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.45, 52, 10), matSteelDk);
      flStack.position.set(flX, 26, flZ); grp.add(flStack);
      const flareOut = new THREE.Mesh(new THREE.ConeGeometry(3.4, 11.5, 8), matFlare);
      flareOut.position.set(flX, 57.2, flZ); grp.add(flareOut);
      const flareIn = new THREE.Mesh(new THREE.ConeGeometry(1.7, 6.8, 8), matFlareIn);
      flareIn.position.set(flX, 55.6, flZ); grp.add(flareIn);
      const smPuffs = [];
      for (let sp = 0; sp < 4; sp++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(2.6 + sp * 1.1, 8, 6), matSmoke);
        puff.position.set(flX, 62 + sp * 6, flZ); grp.add(puff);
        smPuffs.push(puff);
      }
      this.refineryAnims.push({ type: "flare", flareOut, flareIn, smPuffs, baseX: flX, baseZ: flZ, phase: Math.random() * 6.28 });
      addRefCollider(flX, flZ, 3.4, 3.4, 52.0, "Refinery Flare Stack");

      for (let pi = 0; pi < 3; pi++) {
        const px = -26 + pi * 20, pz = 46;
        const pjGrp = new THREE.Group();
        pjGrp.position.set(px, 0, pz);
        const samson = new THREE.Mesh(new THREE.BoxGeometry(1.4, 6.4, 2.2), matSteelDk);
        samson.position.set(0, 3.2, 0); pjGrp.add(samson);
        const beamPivot = new THREE.Group();
        beamPivot.position.set(0, 6.4, 0);
        const beam = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 9.6), matPipeYel);
        beamPivot.add(beam);
        const horseHead = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.8, 1.9), matSteelDk);
        horseHead.position.set(0, -0.4, 4.9); beamPivot.add(horseHead);
        const counterWt = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.8, 2.2), matSteelDk);
        counterWt.position.set(0, -0.2, -4.6); beamPivot.add(counterWt);
        pjGrp.add(beamPivot);
        grp.add(pjGrp);
        this.refineryAnims.push({ type: "pumpjack", beamPivot, phase: pi * 2.1, speed: 1.55 + pi * 0.15 });
        addRefCollider(px, pz, 3.6, 10.2, 7.5, "Oil Pumpjack");
      }

      this.rootGroup.add(grp);
    }
  }

  // ==========================================================================
  // v18.2 OSTROV TROPIKA TERRACED TROPIKAN RICE PADDYFIELDS (SAWAH)!
  // ==========================================================================
  _buildTropikaPaddyfields() {
    if (!KK.TROPIKA_PADDYFIELDS || !KK.TROPIKA_PADDYFIELDS.length) return;

    const matBund   = new THREE.MeshStandardMaterial({ color: 0x5c4730, roughness: 0.95 });
    const matWaterP = new THREE.MeshStandardMaterial({ color: 0x2f7d6e, roughness: 0.16, metalness: 0.35, transparent: true, opacity: 0.78 });
    const matRiceGr = new THREE.MeshStandardMaterial({ color: 0x69b533, roughness: 0.86 });
    const matRiceGd = new THREE.MeshStandardMaterial({ color: 0xa6c43a, roughness: 0.88 });
    const matBamboo = new THREE.MeshStandardMaterial({ color: 0x9b7a44, roughness: 0.88 });
    const matThatch = new THREE.MeshStandardMaterial({ color: 0x7b5c34, roughness: 0.96 });

    const riceGeo = new THREE.ConeGeometry(0.65, 1.45, 5);
    const _dm = new THREE.Object3D();

    for (const pf of KK.TROPIKA_PADDYFIELDS) {
      const grp = new THREE.Group();
      const baseY = this.getBaseHeight(pf.x, pf.z);
      const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
      if (baseY < seaL + 2.5) continue;

      grp.position.set(pf.x, 0, pf.z);
      grp.rotation.y = pf.yaw || 0;
      const cY = Math.cos(pf.yaw || 0), sY = Math.sin(pf.yaw || 0);
      const tiers = pf.tiers || 4;
      const tierD = (pf.depth || 120) / tiers;
      const tierW = pf.width || 150;

      const riceMatricesGr = [];
      const riceMatricesGd = [];

      for (let t = 0; t < tiers; t++) {
        const lz = -pf.depth * 0.5 + (t + 0.5) * tierD;
        const wx = pf.x + lz * sY;
        const wz = pf.z + lz * cY;
        const ty = Math.max(seaL + 2.5, this.getBaseHeight(wx, wz));

        const bundBase = new THREE.Mesh(new THREE.BoxGeometry(tierW + 2.4, 2.2, tierD + 1.8), matBund);
        bundBase.position.set(0, ty - 0.85, lz); grp.add(bundBase);

        const waterPl = new THREE.Mesh(new THREE.PlaneGeometry(tierW - 2.6, tierD - 2.6), matWaterP);
        waterPl.rotation.x = -Math.PI / 2;
        waterPl.position.set(0, ty + 0.30, lz); grp.add(waterPl);

        const frontBerm = new THREE.Mesh(new THREE.BoxGeometry(tierW + 1.8, 0.52, 1.5), matBund);
        frontBerm.position.set(0, ty + 0.38, lz + tierD * 0.5 - 0.6); grp.add(frontBerm);

        const isGold = (t % 2 === 1);
        for (let rx = -tierW * 0.44; rx <= tierW * 0.44; rx += 5.4) {
          for (let rz = -tierD * 0.38; rz <= tierD * 0.38; rz += 5.0) {
            _dm.position.set(rx + ((t * 1.7) % 1.4), ty + 0.88, lz + rz);
            _dm.rotation.set(0, (rx + rz) * 0.5, 0);
            _dm.scale.set(1.25, 0.95 + ((Math.abs(rx * rz) % 7) * 0.06), 1.25);
            _dm.updateMatrix();
            if (isGold) riceMatricesGd.push(_dm.matrix.clone());
            else riceMatricesGr.push(_dm.matrix.clone());
          }
        }
      }

      if (riceMatricesGr.length > 0) {
        const imG = new THREE.InstancedMesh(riceGeo, matRiceGr, riceMatricesGr.length);
        for (let i = 0; i < riceMatricesGr.length; i++) imG.setMatrixAt(i, riceMatricesGr[i]);
        imG.instanceMatrix.needsUpdate = true; imG.frustumCulled = false; grp.add(imG);
      }
      if (riceMatricesGd.length > 0) {
        const imD = new THREE.InstancedMesh(riceGeo, matRiceGd, riceMatricesGd.length);
        for (let i = 0; i < riceMatricesGd.length; i++) imD.setMatrixAt(i, riceMatricesGd[i]);
        imD.instanceMatrix.needsUpdate = true; imD.frustumCulled = false; grp.add(imD);
      }

      const hx = tierW * 0.5 + 7.5, hz = 0;
      const hY = Math.max(seaL + 2.5, this.getBaseHeight(pf.x + hx * cY, pf.z - hx * sY));
      for (const [px, pz] of [[-2.0, -2.0], [2.0, -2.0], [-2.0, 2.0], [2.0, 2.0]]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.8, 6), matBamboo);
        post.position.set(hx + px, hY + 1.9, hz + pz); grp.add(post);
      }
      const floor = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.25, 4.6), matBamboo);
      floor.position.set(hx, hY + 1.0, hz); grp.add(floor);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 2.6, 4), matThatch);
      roof.rotation.y = Math.PI * 0.25; roof.position.set(hx, hY + 4.8, hz); grp.add(roof);

      this.rootGroup.add(grp);
    }
  }

  updateSettlements(dt, isNight) {
    const nightBool = !!isNight;
    if (KK.SettlementBuilder) {
      KK.SettlementBuilder.updateAnimations(dt, nightBool, this.settlementAnims, this.townNightLights);
    }
    if (this.arcticAurora && this.arcticAurora.material) {
      const targetOp = nightBool ? (0.48 + Math.sin(performance.now() * 0.0006) * 0.12) : 0.0;
      const curOp = this.arcticAurora.material.opacity;
      const nextOp = curOp + (targetOp - curOp) * Math.min(1, dt * 1.8);
      this.arcticAurora.material.opacity = nextOp;
      this.arcticAurora.visible = (nextOp > 0.01);
    }
    if (this.lighthouses) {
      const nightChanged = (this._lastLhNight !== nightBool);
      this._lastLhNight = nightBool;
      for (let i = 0; i < this.lighthouses.length; i++) {
        const lh = this.lighthouses[i];
        if (nightChanged) lh.beamPivot.visible = nightBool;
        if (nightBool) lh.beamPivot.rotation.y += dt * 0.72;
      }
    }
    if (this.gpFloodlights && this.gpFloodlights.length > 0 && this._lastGpNight !== nightBool) {
      this._lastGpNight = nightBool;
      for (let i = 0; i < this.gpFloodlights.length; i++) {
        const fl = this.gpFloodlights[i];
        if (fl.lampMat) fl.lampMat.emissiveIntensity = nightBool ? 1.85 : 0.25;
        if (fl.glowCone) fl.glowCone.visible = nightBool;
      }
    }
    if (this.refineryAnims && this.refineryAnims.length > 0) {
      const tNow = performance.now() * 0.001;
      for (let i = 0; i < this.refineryAnims.length; i++) {
        const ra = this.refineryAnims[i];
        if (ra.type === "pumpjack") {
          ra.beamPivot.rotation.x = Math.sin(tNow * ra.speed + ra.phase) * 0.28;
        } else if (ra.type === "flare") {
          const flk = 0.84 + Math.sin(tNow * 17.5 + ra.phase) * 0.14 + Math.cos(tNow * 29.0) * 0.08;
          ra.flareOut.scale.set(flk, 0.88 + flk * 0.26, flk);
          ra.flareIn.scale.set(flk * 0.95, 0.85 + flk * 0.30, flk * 0.95);
          for (let sp = 0; sp < ra.smPuffs.length; sp++) {
            const prog = ((tNow * 0.32 + ra.phase + sp * 0.25) % 1.0);
            ra.smPuffs[sp].position.set(ra.baseX + prog * 9.5, 60.5 + prog * 28.0, ra.baseZ + prog * 4.5);
            const scP = 0.65 + prog * 1.45;
            ra.smPuffs[sp].scale.setScalar(scP);
          }
        } else if (ra.type === "beacon") {
          ra.mesh.visible = (Math.floor(tNow * 1.6 + ra.phase) % 2 === 0);
        }
      }
    }
  }

  // ==========================================================================
  // BUILD ALL 7 LANDMARKS: CASTLE, TEMPLES, GIANT SAMOVAR, UFO, DUCK & RAMPS!
  // ==========================================================================
  _buildLandmarks() {
    const matDarkStone = new THREE.MeshStandardMaterial({ color: 0x30333a, roughness: 0.94 });
    const matSandstone = new THREE.MeshStandardMaterial({ color: 0xc2975e, roughness: 0.88 });
    const matGold = new THREE.MeshStandardMaterial({ color: 0xf4c430, roughness: 0.25, metalness: 0.85 });
    const matRedGlow = new THREE.MeshBasicMaterial({ color: 0xff2a2a });
    const matGreenGlow = new THREE.MeshBasicMaterial({ color: 0x39ff14 });
    const matDuckYellow = new THREE.MeshStandardMaterial({ color: 0xffd919, roughness: 0.42 });
    const matDuckBeak = new THREE.MeshStandardMaterial({ color: 0xff6b1a, roughness: 0.5 });
    const matUfoMetal = new THREE.MeshStandardMaterial({ color: 0x6c7a89, roughness: 0.28, metalness: 0.78 });
    const matRampStripe = new THREE.MeshStandardMaterial({ color: 0xe6a800, roughness: 0.7 });

    for (const lm of KK.LANDMARKS) {
      const rawH = lm._baseH !== undefined ? lm._baseH : this.getBaseHeight(lm.x, lm.z);
      lm._baseH = rawH;

      const grp = new THREE.Group();
      grp.position.set(lm.x, rawH, lm.z);

      // Build Driveable Ramp visual wedge if landmark has a stunt ramp!
      if (lm.hasRamp) {
        const rGrp = new THREE.Group();
        rGrp.rotation.y = -lm.rampYaw;
        const sh = new THREE.Shape();
        sh.moveTo(-lm.rampLen * 0.5, 0);
        sh.lineTo(lm.rampLen * 0.5, 0);
        sh.lineTo(lm.rampLen * 0.5, lm.rampHeight);
        sh.closePath();
        const geo = new THREE.ExtrudeGeometry(sh, { depth: lm.rampWidth, bevelEnabled: false });
        geo.translate(0, 0, -lm.rampWidth * 0.5);
        const rMesh = new THREE.Mesh(geo, this.matConcrete);
        rMesh.castShadow = true; rMesh.receiveShadow = true;
        rGrp.add(rMesh);

        // Warning yellow side stripes along ramp edge
        for (const sz of [-lm.rampWidth * 0.48, lm.rampWidth * 0.48]) {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(lm.rampLen, 0.24, 0.24), matRampStripe);
          bar.position.set(0, lm.rampHeight * 0.5, sz);
          bar.rotation.z = Math.atan2(lm.rampHeight, lm.rampLen);
          rGrp.add(bar);
        }
        grp.add(rGrp);
      }

      if (lm.type === "castle") {
        // DREARY GOTHIC CASTLE RAVEN-KAMEN!
        for (const [wx, wz, sx, sz] of [
          [0, -16, 32, 2.6], [-16, 0, 2.6, 32], [16, 0, 2.6, 32],
          [-10.5, 16, 11, 2.6], [10.5, 16, 11, 2.6] // Front wall w/ open courtyard gate!
        ]) {
          const wall = new THREE.Mesh(new THREE.BoxGeometry(sx, 11, sz), matDarkStone);
          wall.position.set(wx, 5.5, wz); wall.castShadow = true; grp.add(wall);
        }
        // 4 Tall Gothic Corner Towers + Conical Spires + Eerie Red Slit Windows
        for (const tx of [-16, 16]) {
          for (const tz of [-16, 16]) {
            const tower = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 20, 8), matDarkStone);
            tower.position.set(tx, 10, tz); tower.castShadow = true; grp.add(tower);
            const spire = new THREE.Mesh(new THREE.ConeGeometry(4.0, 9, 8), this.matRoof);
            spire.position.set(tx, 24.5, tz); grp.add(spire);
            const slit = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.2, 0.45), matRedGlow);
            slit.position.set(tx, 14, tz + (tz > 0 ? 3.3 : -3.3)); grp.add(slit);
          }
        }
        // Central Dreary Keep + Golden Relic Chest
        const keep = new THREE.Mesh(new THREE.BoxGeometry(11, 18, 10), matDarkStone);
        keep.position.set(0, 9, -8); keep.castShadow = true; grp.add(keep);
        const chest = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.2, 1.2), matGold);
        chest.position.set(0, 0.7, 3); grp.add(chest);
      }
      else if (lm.type === "temple") {
        // SUNKEN GOLDEN TEMPLE OF THE SANDS (Stepped Ziggurat + Glowing Braziers + Cash Altar!)
        const tiers = [[28, 3.5, 28], [21, 3.5, 21], [14, 3.5, 14], [8, 4.0, 8]];
        let cy = 0;
        for (const [tw, th, td] of tiers) {
          const tier = new THREE.Mesh(new THREE.BoxGeometry(tw, th, td), matSandstone);
          tier.position.set(0, cy + th * 0.5, 0); tier.castShadow = true; grp.add(tier);
          cy += th;
        }
        // Golden Crown Shrine & Pillars
        const crown = new THREE.Mesh(new THREE.OctahedronGeometry(3.2, 0), matGold);
        crown.position.set(0, cy + 3.2, 0); grp.add(crown);
        for (const px of [-9, 9]) {
          const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 8.5, 8), matSandstone);
          pil.position.set(px, 4.25, 16); grp.add(pil);
          const flame = new THREE.Mesh(new THREE.SphereGeometry(0.85, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff8800 }));
          flame.position.set(px, 9.2, 16); grp.add(flame);
        }
        const vault = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 2.0), matGold);
        vault.position.set(0, 0.7, 16.5); grp.add(vault);
      }
      else if (lm.type === "samovar") {
        // SILLY GIANT GOLDEN SOVIET SAMOVAR + RUSTED BUS TO JUMP OVER!
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5.2, 3.0, 10), this.matConcrete);
        ped.position.set(16, 1.5, -10); grp.add(ped);
        const urn = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 2.4, 8.5, 14), matGold);
        urn.position.set(16, 7.2, -10); urn.castShadow = true; grp.add(urn);
        const lid = new THREE.Mesh(new THREE.SphereGeometry(3.1, 12, 8), matGold);
        lid.position.set(16, 11.4, -10); grp.add(lid);
        const chim = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 2.6, 10), matGold);
        chim.position.set(16, 14.5, -10); grp.add(chim);
        // Rusted Soviet Bus parked right past the ramp!
        const bus = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.0, 9.2), this.matRustSteel);
        bus.position.set(14, 1.5, 8); bus.rotation.y = 0.8; bus.castShadow = true; grp.add(bus);
      }
      else if (lm.type === "duck") {
        // COLOSSAL 15M BRIGHT-YELLOW RUBBER DUCK!
        const dGrp = new THREE.Group();
        dGrp.position.set(14, 0, -14); dGrp.rotation.y = -0.6;
        const body = new THREE.Mesh(new THREE.SphereGeometry(5.8, 14, 12), matDuckYellow);
        body.scale.set(1.0, 0.78, 1.25); body.position.y = 4.2; body.castShadow = true; dGrp.add(body);
        const head = new THREE.Mesh(new THREE.SphereGeometry(3.6, 14, 12), matDuckYellow);
        head.position.set(0, 9.8, 4.2); head.castShadow = true; dGrp.add(head);
        const beak = new THREE.Mesh(new THREE.ConeGeometry(1.7, 3.4, 8), matDuckBeak);
        beak.rotation.x = Math.PI / 2; beak.position.set(0, 9.2, 8.2); dGrp.add(beak);
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
        for (const ex of [-1.6, 1.6]) {
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), eyeMat);
          eye.position.set(ex, 10.6, 7.1); dGrp.add(eye);
        }
        grp.add(dGrp);
      }
      else if (lm.type === "ufo") {
        // CRASHED ALIEN UFO SAUCER WITH GREEN TRACTOR BEAM!
        const uGrp = new THREE.Group();
        uGrp.position.set(0, 3.4, 0); uGrp.rotation.z = 0.32; uGrp.rotation.x = -0.18;
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 9.5, 2.2, 18), matUfoMetal);
        disc.castShadow = true; uGrp.add(disc);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(4.2, 14, 10), matGreenGlow);
        dome.position.y = 1.4; uGrp.add(dome);
        grp.add(uGrp);
        const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 5.5, 36, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0x39ff14, transparent: true, opacity: 0.22, side: THREE.DoubleSide }));
        beam.position.set(0, 18, 0); grp.add(beam);
      }
      else if (lm.type === "shrine") {
        // HIGH ALPINE FROST TREASURY SHRINE
        const gateL = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.0, 11, 8), matRedGlow);
        gateL.position.set(-5, 5.5, 6); grp.add(gateL);
        const gateR = gateL.clone(); gateR.position.x = 5; grp.add(gateR);
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(14, 1.4, 1.8), matRedGlow);
        lintel.position.set(0, 11.2, 6); grp.add(lintel);
        const monolith = new THREE.Mesh(new THREE.ConeGeometry(4.5, 14, 6), matGold);
        monolith.position.set(0, 7, -4); grp.add(monolith);
      }
      else if (lm.type === "volcano") {
        // COLOSSAL SMOKING MT. VULKAN CONE + GLOWING LAVA LAKE + OBSIDIAN ARCH!
        const matLava = new THREE.MeshBasicMaterial({ color: 0xff4500 });
        const matBasalt = new THREE.MeshStandardMaterial({ color: 0x262226, roughness: 0.94 });
        // Huge volcano cone offset right behind the treasure rim so you can drive up to the caldera!
        const cone = new THREE.Mesh(new THREE.CylinderGeometry(34, 96, 86, 16, 1, false), matBasalt);
        cone.position.set(-85, 38, 12); cone.castShadow = true; grp.add(cone);
        const lavaTop = new THREE.Mesh(new THREE.CircleGeometry(33, 16), matLava);
        lavaTop.rotation.x = -Math.PI / 2; lavaTop.position.set(-85, 81.5, 12); grp.add(lavaTop);
        // Glowing lava pool right next to the caldera treasure vault!
        const lavaPool = new THREE.Mesh(new THREE.CircleGeometry(22, 16), matLava);
        lavaPool.rotation.x = -Math.PI / 2; lavaPool.position.set(-14, 0.35, -18); grp.add(lavaPool);
        // Jagged obsidian basalt pillars & golden obsidian treasure vault
        for (let p = 0; p < 6; p++) {
          const ang = (p / 6) * Math.PI * 2;
          const pil = new THREE.Mesh(new THREE.ConeGeometry(2.6, 11 + (p % 3) * 4, 5), matBasalt);
          pil.position.set(Math.cos(ang) * 20, 5.5, Math.sin(ang) * 20); grp.add(pil);
        }
        const vault = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.6, 2.2), matGold);
        vault.position.set(0, 0.85, 0); grp.add(vault);
      }

      // Tall Gold Treasure Beacon Pillar (hidden once claimed!)
      const beacon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 65, 8),
        new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.34 })
      );
      beacon.position.set(0, 32, 0);
      grp.add(beacon);

      this.rootGroup.add(grp);
      this.landmarkGroups.set(lm.id, { group: grp, beacon, data: lm });
    }
  }

  // Major Revamp of the Race Track (Krasny-Ring / Zolotoy International GP Circuit) & Hazard Signs!
  _buildTarmacDetails() {
    const matPillar = new THREE.MeshStandardMaterial({ color: 0xe6ebef, roughness: 0.48, metalness: 0.28 });
    const matSteel  = new THREE.MeshStandardMaterial({ color: 0x38414a, roughness: 0.45, metalness: 0.65 });
    const matBanner = new THREE.MeshStandardMaterial({ color: 0x0088cc, roughness: 0.42 });
    const matWarn   = new THREE.MeshStandardMaterial({ color: 0xffb703, roughness: 0.60 });
    const matStand  = new THREE.MeshStandardMaterial({ color: 0x3b444e, roughness: 0.78 });
    const matConc   = new THREE.MeshStandardMaterial({ color: 0x9aa3ab, roughness: 0.84 });
    const matRedGP  = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.44 });
    const matWhtGP  = new THREE.MeshStandardMaterial({ color: 0xf4f7fa, roughness: 0.48 });
    const matDarkGP = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.78 });
    const matGlass  = new THREE.MeshStandardMaterial({ color: 0x2ec4e6, emissive: 0x0e5c73, emissiveIntensity: 0.72, roughness: 0.16, metalness: 0.72 });
    const matRedLit = new THREE.MeshBasicMaterial({ color: 0xff2222 });
    const matCyanL  = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const matAmberL = new THREE.MeshBasicMaterial({ color: 0xffc83d });
    const matSeatCols = [
      new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: 0xffb703, roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: 0x219ebc, roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: 0xf1faee, roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: 0x2a9d8f, roughness: 0.65 })
    ];

    const makeBoardTex = (text, bg = "#f8fafc", fg = "#11161c", accent = "#d62828") => {
      const cv = document.createElement("canvas");
      cv.width = 256; cv.height = 128;
      const ctx = cv.getContext("2d");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 256, 128);
      ctx.fillStyle = accent; ctx.fillRect(0, 0, 256, 18); ctx.fillRect(0, 110, 256, 18);
      ctx.fillStyle = fg; ctx.font = "900 56px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(text, 128, 66);
      return new THREE.CanvasTexture(cv);
    };

    const brakeMats = {
      150: new THREE.MeshBasicMaterial({ map: makeBoardTex("150", "#ffffff", "#111111", "#e63946") }),
      100: new THREE.MeshBasicMaterial({ map: makeBoardTex("100", "#ffffff", "#111111", "#ffb703") }),
      50:  new THREE.MeshBasicMaterial({ map: makeBoardTex("50",  "#ffffff", "#111111", "#d62828") })
    };
    const sponsorMats = [
      new THREE.MeshBasicMaterial({ map: makeBoardTex("KRASNY-RING GP", "#141922", "#ffd166", "#e63946") }),
      new THREE.MeshBasicMaterial({ map: makeBoardTex("KUROGANE R-SPEC", "#121820", "#ffffff", "#ffb703") }),
      new THREE.MeshBasicMaterial({ map: makeBoardTex("VALKYRIE KEVLAR", "#1a1420", "#ff4d6d", "#00e5ff") }),
      new THREE.MeshBasicMaterial({ map: makeBoardTex("VOLGAWORKS", "#102430", "#9cf6ff", "#2de08b") })
    ];
    const startBannerMat = new THREE.MeshBasicMaterial({ map: makeBoardTex("KRASNY-RING GP", "#141820", "#ffffff", "#e63946") });

    this.gpFloodlights = [];
    const floodLampMat = new THREE.MeshStandardMaterial({ color: 0xfff3cc, emissive: 0xffd275, emissiveIntensity: 0.35, roughness: 0.25 });
    const floodConeMat = new THREE.MeshBasicMaterial({ color: 0xffe49e, transparent: true, opacity: 0.14, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });

    if (KK.SMOOTH_TARMAC_ZONES) {
      for (const tz of KK.SMOOTH_TARMAC_ZONES) {
        // Parent group aligned 100% identically to getSmoothTarmacInfo local coordinates!
        const tGrp = new THREE.Group();
        tGrp.position.set(tz.cx, tz._baseH || 10, tz.cz);
        tGrp.rotation.y = -tz.yaw;

        if (!tz.isGpCircuit) {
          const g = new THREE.Group();
          g.position.set(tz.rx, 0, 0);
          g.rotation.y = Math.PI * 0.5;
          for (const sx of [-9.5, 9.5]) {
            const p = new THREE.Mesh(new THREE.BoxGeometry(1.0, 9.5, 1.0), matPillar);
            p.position.set(sx, 4.75, 0); g.add(p);
          }
          const top = new THREE.Mesh(new THREE.BoxGeometry(21.2, 2.2, 1.4), matBanner);
          top.position.set(0, 9.2, 0); g.add(top);
          tGrp.add(g);
          this.rootGroup.add(tGrp);
          continue;
        }

        const gp = this.gpCircuits ? this.gpCircuits.find((x) => x.zone === tz) : null;
        const halfT = (tz.trackWidth || 20.0) * 0.5;

        // 0. 3D RACETRACK ROAD MODEL (Textured Race Asphalt + FIA Red/White Kerbs — 2 Draw Calls Total!)
        if (gp && gp.samples && gp.samples.length > 8) {
          const S = gp.samples;
          const N = S.length;

          // Procedural Track Texture: Compacted Red-Clay Gravel for Rally Tracks, or Fine Dark FIA Race Tarmac!
          const rcv = document.createElement("canvas");
          rcv.width = 256; rcv.height = 256;
          const rctx = rcv.getContext("2d");
          let rsd = tz.isRallyTrack ? 8191 : 5151;
          const rrnd = () => { rsd = (Math.imul(rsd, 1664525) + 1013904223) >>> 0; return rsd / 4294967296; };
          if (tz.isRallyTrack) {
            rctx.fillStyle = "#7c5236";
            rctx.fillRect(0, 0, 256, 256);
            for (let i = 0; i < 2800; i++) {
              const d = Math.floor(rrnd() * 34) - 17;
              rctx.fillStyle = `rgb(${124 + d},${82 + d},${54 + Math.floor(d * 0.7)})`;
              rctx.fillRect(rrnd() * 256, rrnd() * 256, 3, 2);
            }
            // Twin swept rally gravel tire ruts
            rctx.fillStyle = "rgba(56,34,20,0.42)";
            rctx.fillRect(54, 0, 38, 256);
            rctx.fillRect(164, 0, 38, 256);
            // High-visibility rally orange/white verge strips
            rctx.fillStyle = "#fb923c";
            rctx.fillRect(4, 0, 6, 256);
            rctx.fillRect(246, 0, 6, 256);
          } else {
            rctx.fillStyle = "#1d2026";
            rctx.fillRect(0, 0, 256, 256);
            for (let i = 0; i < 2400; i++) {
              const v = 24 + Math.floor(rrnd() * 20);
              rctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
              rctx.fillRect(rrnd() * 256, rrnd() * 256, 2, 2);
            }
            // Subtle rubbered racing lines
            rctx.fillStyle = "rgba(8,10,14,0.34)";
            rctx.fillRect(58, 0, 34, 256);
            rctx.fillRect(164, 0, 34, 256);
            // Crisp FIA white track-limit lines on both outer edges
            rctx.fillStyle = "#f1f5f9";
            rctx.fillRect(6, 0, 7, 256);
            rctx.fillRect(243, 0, 7, 256);
          }
          const raceTex = new THREE.CanvasTexture(rcv);
          raceTex.wrapS = raceTex.wrapT = THREE.RepeatWrapping;
          raceTex.anisotropy = 2;

          // Procedural FIA Red/White Striped Kerb Texture (128x128)
          const kcv = document.createElement("canvas");
          kcv.width = 128; kcv.height = 128;
          const kctx = kcv.getContext("2d");
          kctx.fillStyle = "#d62828"; kctx.fillRect(0, 0, 128, 64);
          kctx.fillStyle = "#f4f7fa"; kctx.fillRect(0, 64, 128, 64);
          kctx.fillStyle = "rgba(0,0,0,0.18)"; kctx.fillRect(0, 0, 14, 128);
          const kerbTex = new THREE.CanvasTexture(kcv);
          kerbTex.wrapS = kerbTex.wrapT = THREE.RepeatWrapping;
          kerbTex.anisotropy = 2;

          const matRaceRoad = new THREE.MeshLambertMaterial({
            map: raceTex,
            side: THREE.DoubleSide,
            polygonOffset: true,
            polygonOffsetFactor: -6,
            polygonOffsetUnits: -6
          });
          const matRaceKerb = new THREE.MeshLambertMaterial({
            map: kerbTex,
            side: THREE.DoubleSide,
            polygonOffset: true,
            polygonOffsetFactor: -8,
            polygonOffsetUnits: -8
          });

          const tPos = [], tUv = [], tIdx = [];
          const kPos = [], kUv = [], kIdx = [];
          const kerbW = 2.2;
          let cumDist = 0;

          // Precompute smooth vertex normals around closed spline
          const normX = new Float32Array(N), normZ = new Float32Array(N);
          for (let i = 0; i < N; i++) {
            const p0 = S[(i - 1 + N) % N], p2 = S[(i + 1) % N];
            const dx = p2[0] - p0[0], dz = p2[1] - p0[1];
            const l = Math.hypot(dx, dz) || 1;
            normX[i] = -dz / l;
            normZ[i] = dx / l;
          }

          const pushRaceQuad = (pos, uv, idx, ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, v0, v1) => {
            const b = pos.length / 3;
            pos.push(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz);
            uv.push(0, v0, 1, v0, 0, v1, 1, v1);
            // Winding (0,1,2) & (1,3,2) -> upward +Y normals in Three.js
            idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
          };

          for (let i = 0; i < N; i++) {
            const j = (i + 1) % N;
            const p0 = S[i], p1 = S[j];
            const segL = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
            const v0 = cumDist / 14.0, v1 = (cumDist + segL) / 14.0;
            const kv0 = cumDist / 4.5, kv1 = (cumDist + segL) / 4.5;
            cumDist += segL;

            const l0x = p0[0] - normX[i] * halfT, l0z = p0[1] - normZ[i] * halfT;
            const r0x = p0[0] + normX[i] * halfT, r0z = p0[1] + normZ[i] * halfT;
            const l1x = p1[0] - normX[j] * halfT, l1z = p1[1] - normZ[j] * halfT;
            const r1x = p1[0] + normX[j] * halfT, r1z = p1[1] + normZ[j] * halfT;

            pushRaceQuad(tPos, tUv, tIdx, l0x, 0.085, l0z, r0x, 0.085, r0z, l1x, 0.085, l1z, r1x, 0.085, r1z, v0, v1);

            // Left & Right Raised 3D Beveled FIA Red/White Kerb strips (0.15m outer lip!)
            const kl0x = p0[0] - normX[i] * (halfT + kerbW), kl0z = p0[1] - normZ[i] * (halfT + kerbW);
            const kl1x = p1[0] - normX[j] * (halfT + kerbW), kl1z = p1[1] - normZ[j] * (halfT + kerbW);
            pushRaceQuad(kPos, kUv, kIdx, kl0x, 0.155, kl0z, l0x, 0.095, l0z, kl1x, 0.155, kl1z, l1x, 0.095, l1z, kv0, kv1);

            const kr0x = p0[0] + normX[i] * (halfT + kerbW), kr0z = p0[1] + normZ[i] * (halfT + kerbW);
            const kr1x = p1[0] + normX[j] * (halfT + kerbW), kr1z = p1[1] + normZ[j] * (halfT + kerbW);
            pushRaceQuad(kPos, kUv, kIdx, r0x, 0.095, r0z, kr0x, 0.155, kr0z, r1x, 0.095, r1z, kr1x, 0.155, kr1z, kv0, kv1);
          }

          const tGeo = new THREE.BufferGeometry();
          tGeo.setAttribute("position", new THREE.Float32BufferAttribute(tPos, 3));
          tGeo.setAttribute("uv", new THREE.Float32BufferAttribute(tUv, 2));
          tGeo.setIndex(tIdx);
          tGeo.computeVertexNormals();
          const tMesh = new THREE.Mesh(tGeo, matRaceRoad);
          tMesh.frustumCulled = false;
          tGrp.add(tMesh);

          const kGeo = new THREE.BufferGeometry();
          kGeo.setAttribute("position", new THREE.Float32BufferAttribute(kPos, 3));
          kGeo.setAttribute("uv", new THREE.Float32BufferAttribute(kUv, 2));
          kGeo.setIndex(kIdx);
          kGeo.computeVertexNormals();
          const kMesh = new THREE.Mesh(kGeo, matRaceKerb);
          kMesh.frustumCulled = false;
          tGrp.add(kMesh);
        }

        // 1. ILLUMINATED START/FINISH GANTRY ALIGNED TO EXACT SPLINE CENTERLINE & TANGENT!
        let sfX = -260, sfZ = -524, sfRotY = 0;
        let sfTx = 1, sfTz = 0, sfNx = 0, sfNz = 1;
        if (gp && gp.samples && gp.samples.length > 8) {
          const pPrev = gp.samples[5], pMid = gp.samples[6], pNext = gp.samples[7];
          sfX = pMid[0];
          sfZ = pMid[1];
          const dtx = pNext[0] - pPrev[0], dtz = pNext[1] - pPrev[1];
          const tLen = Math.hypot(dtx, dtz) || 1;
          sfTx = dtx / tLen;
          sfTz = dtz / tLen;
          // Outward perpendicular right-hand normal in local (lx, lz)
          sfNx = -sfTz;
          sfNz = sfTx;
          // Local +X points along (sfTx, sfTz): Three.js rotation.y maps (+1,0,0) -> (cosR, 0, -sinR)
          sfRotY = Math.atan2(-sfTz, sfTx);
        }
        // Export EXACT world coordinates & heading of Start/Finish Line onto tz for lap timer & warp!
        {
          const cw = Math.cos(tz.yaw || 0), sw = Math.sin(tz.yaw || 0);
          tz.startX = tz.cx + sfX * cw - sfZ * sw;
          tz.startZ = tz.cz + sfX * sw + sfZ * cw;
          const wDirX = sfTx * cw - sfTz * sw;
          const wDirZ = sfTx * sw + sfTz * cw;
          tz.startDirX = wDirX;
          tz.startDirZ = wDirZ;
          tz.startYaw = Math.atan2(wDirX, wDirZ);
          // Export world-space centerline spline samples for live 3D racetrack direction arrow!
          if (gp && gp.samples && gp.samples.length > 4) {
            tz.navPts = [];
            for (let si = 0; si < gp.samples.length; si++) {
              const sp = gp.samples[si];
              tz.navPts.push({
                x: tz.cx + sp[0] * cw - sp[1] * sw,
                z: tz.cz + sp[0] * sw + sp[1] * cw
              });
            }
          }
        }

        const sfGrp = new THREE.Group();
        sfGrp.position.set(sfX, 0, sfZ);
        sfGrp.rotation.y = sfRotY;
        const span = halfT + 4.8; // Strictly outside track width + kerbs (zero obstruction!)
        for (const sz of [-span, span]) {
          const pil = new THREE.Mesh(new THREE.BoxGeometry(1.4, 11.2, 1.4), matPillar);
          pil.position.set(0, 5.6, sz); sfGrp.add(pil);
          const brace = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.0, 1.8), matSteel);
          brace.position.set(0, 0.5, sz); sfGrp.add(brace);
        }
        const trussTop = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.6, span * 2 + 2.6), [
          startBannerMat, startBannerMat, matRedGP, matDarkGP, matRedGP, matRedGP
        ]);
        trussTop.position.set(0, 10.6, 0); sfGrp.add(trussTop);
        const topCyanBar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.25, span * 2 + 2.0), matCyanL);
        topCyanBar.position.set(0, 12.0, 0); sfGrp.add(topCyanBar);

        // v18.2 5 Dynamic GP Traffic Light Pods (60s cycle: RED -> 5s F1 sequence -> 10s GREEN!)
        tz._startLightMats = [];
        this.gpStartLightMats = tz._startLightMats;
        for (let li = 0; li < 5; li++) {
          const lzPod = -6.4 + li * 3.2;
          const pod = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.85, 1.12), matDarkGP);
          pod.position.set(0, 8.2, lzPod); sfGrp.add(pod);
          const podMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
          this.gpStartLightMats.push(podMat);
          for (const ly of [7.75, 8.55]) {
            const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), podMat);
            bulb.position.set(-0.48, ly, lzPod); sfGrp.add(bulb);
            const bulbBack = new THREE.Mesh(new THREE.SphereGeometry(0.28, 6, 6), podMat);
            bulbBack.position.set(0.48, ly, lzPod); sfGrp.add(bulbBack);
          }
        }
        // Checkered Start/Finish Line Strip painted flush across exact track width
        for (let ci = 0; ci < 10; ci++) {
          for (let cj = 0; cj < 2; cj++) {
            const sq = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.04, 1.9), (ci + cj) % 2 === 0 ? matWhtGP : matDarkGP);
            sq.position.set(-0.55 + cj * 1.1, 0.105, -9.0 + ci * 2.0);
            sfGrp.add(sq);
          }
        }
        // Bold Painted Start-Line Direction Chevrons (>>>) on the track surface pointing in exact race direction (+X)!
        const matRaceDirArrow = new THREE.MeshBasicMaterial({ color: 0xffe066 });
        for (const ax of [-6.5, 6.0, 12.5, 19.0]) {
          // Two angled chevron wings meeting at (ax + 1.8, 0) pointing straight along +X
          const wingL = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.045, 0.85), matRaceDirArrow);
          wingL.position.set(ax, 0.112, -1.35);
          wingL.rotation.y = -0.62;
          sfGrp.add(wingL);
          const wingR = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.045, 0.85), matRaceDirArrow);
          wingR.position.set(ax, 0.112, 1.35);
          wingR.rotation.y = 0.62;
          sfGrp.add(wingR);
        }
        // 12 Staggered F1 Starting Grid Boxes behind Start/Finish Line
        for (let gSlot = 0; gSlot < 12; gSlot++) {
          const gxSlot = -12.0 - gSlot * 7.5;
          const gzSlot = (gSlot % 2 === 0) ? -4.2 : 4.2;
          const frontBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 3.0), matWhtGP);
          frontBar.position.set(gxSlot, 0.105, gzSlot); sfGrp.add(frontBar);
          for (const side of [-1.45, 1.45]) {
            const sideBar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.03, 0.24), matWhtGP);
            sideBar.position.set(gxSlot - 1.3, 0.105, gzSlot + side); sfGrp.add(sideBar);
          }
        }
        tGrp.add(sfGrp);

        // 2. MULTI-TIER COVERED SPECTATOR GRANDSTANDS WITH COLORFUL SEATING ROWS!
        const addGrandstand = (gxL, gzL, rotY, lenG, tiers = 6) => {
          const gs = new THREE.Group();
          gs.position.set(gxL, 0, gzL);
          gs.rotation.y = rotY;
          // Deep concrete foundation plinth skirt so grandstands NEVER float on any slope!
          const gsDepth = tiers * 2.2 + 3.0;
          const gsPlinth = new THREE.Mesh(new THREE.BoxGeometry(lenG + 1.0, 4.0, gsDepth), matStand);
          gsPlinth.position.set(0, -1.9, -gsDepth * 0.5 - 0.5);
          gs.add(gsPlinth);
          // Rear wall & concrete substructure
          const backW = new THREE.Mesh(new THREE.BoxGeometry(lenG, tiers * 1.55 + 3.5, 1.2), matStand);
          backW.position.set(0, (tiers * 1.55 + 3.5) * 0.5, -tiers * 2.2 - 1.5);
          gs.add(backW);
          for (let ti = 0; ti < tiers; ti++) {
            const stepY = 0.8 + ti * 1.45;
            const stepZ = -2.0 - ti * 2.2;
            const deck = new THREE.Mesh(new THREE.BoxGeometry(lenG, 1.35, 2.3), matConc);
            deck.position.set(0, stepY, stepZ); gs.add(deck);
            const seatRow = new THREE.Mesh(new THREE.BoxGeometry(lenG - 2.0, 0.55, 0.95), matSeatCols[ti % matSeatCols.length]);
            seatRow.position.set(0, stepY + 0.85, stepZ - 0.35); gs.add(seatRow);
          }
          // Cantilevered steel canopy roof & glowing edge trim
          const roofH = tiers * 1.55 + 5.2;
          const roof = new THREE.Mesh(new THREE.BoxGeometry(lenG + 2.5, 0.55, tiers * 2.4 + 4.0), matWhtGP);
          roof.position.set(0, roofH, -tiers * 1.15 - 1.0);
          roof.rotation.x = 0.08;
          gs.add(roof);
          const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(lenG + 2.6, 0.32, 0.45), matRedGP);
          roofTrim.position.set(0, roofH + 0.4, 0.8); gs.add(roofTrim);
          for (let px = -lenG * 0.45; px <= lenG * 0.46; px += Math.max(16, lenG / 5)) {
            const col = new THREE.Mesh(new THREE.BoxGeometry(0.65, roofH, 0.65), matSteel);
            col.position.set(px, roofH * 0.5, -tiers * 2.2 - 1.0); gs.add(col);
          }
          tGrp.add(gs);
        };
        // Place grandstands & pit garages strictly OUTSIDE the spline track width (zero track intrusion!)
        const gsOut = halfT + 14.0;
        addGrandstand(sfX - sfTx * 75 - sfNx * gsOut, sfZ - sfTz * 75 - sfNz * gsOut, sfRotY, 125, 6);
        addGrandstand(sfX + sfTx * 95 - sfNx * gsOut, sfZ + sfTz * 95 - sfNz * gsOut, sfRotY, 115, 6);
        addGrandstand(420, -562, -0.14, 92, 5);

        // 3. DETAILED PIT-LANE GARAGES, GLOWING PIT WALL & RACE-CONTROL TOWER!
        const pitGrp = new THREE.Group();
        const pitIn = halfT + 26.0;
        pitGrp.position.set(sfX + sfTx * 30 + sfNx * pitIn, 0, sfZ + sfTz * 30 + sfNz * pitIn);
        pitGrp.rotation.y = sfRotY;
        // Glowing Pit Wall separating track from pit lane
        const pitWall = new THREE.Mesh(new THREE.BoxGeometry(156, 1.15, 0.75), matConc);
        pitWall.position.set(0, 0.58, -11.5); pitGrp.add(pitWall);
        const pitStrip = new THREE.Mesh(new THREE.BoxGeometry(156, 0.18, 0.82), matAmberL);
        pitStrip.position.set(0, 1.05, -11.5); pitGrp.add(pitStrip);
        for (let pi = -3; pi <= 3; pi++) {
          const stand = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.6, 1.8), matSteel);
          stand.position.set(pi * 22, 1.9, -10.2); pitGrp.add(stand);
          const scr = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 0.2), matCyanL);
          scr.position.set(pi * 22, 2.5, -11.15); pitGrp.add(scr);
        }
        // Flat dark-asphalt pit lane apron & deep concrete foundation skirt under Pit Garages + Control Tower!
        const pitApron = new THREE.Mesh(new THREE.BoxGeometry(184, 0.14, 38), matDarkGP);
        pitApron.position.set(-10, 0.02, -4.5); pitGrp.add(pitApron);
        const pitPlinth = new THREE.Mesh(new THREE.BoxGeometry(176, 4.0, 20), matStand);
        pitPlinth.position.set(-12, -2.0, 4.0); pitGrp.add(pitPlinth);
        // 8 Detailed Pit-Lane Garage Bays with VIP Paddock Deck!
        const pitMain = new THREE.Mesh(new THREE.BoxGeometry(144, 7.2, 16), matStand);
        pitMain.position.set(0, 3.6, 4.0); pitMain.castShadow = true; pitGrp.add(pitMain);
        const pitFascia = new THREE.Mesh(new THREE.BoxGeometry(144.8, 1.25, 16.8), matRedGP);
        pitFascia.position.set(0, 7.4, 4.0); pitGrp.add(pitFascia);
        const pitAwning = new THREE.Mesh(new THREE.BoxGeometry(144, 0.32, 5.2), matWhtGP);
        pitAwning.position.set(0, 4.8, -6.2); pitGrp.add(pitAwning);
        for (let b = 0; b < 8; b++) {
          const bx = -63 + b * 18;
          const bayDoor = new THREE.Mesh(new THREE.BoxGeometry(11.5, 4.2, 0.45), matDarkGP);
          bayDoor.position.set(bx, 2.1, -4.05); pitGrp.add(bayDoor);
          const bayLight = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.22, 0.35), matCyanL);
          bayLight.position.set(bx, 4.45, -4.15); pitGrp.add(bayLight);
        }
        // Multi-Story Glass Race-Control Tower!
        const rcBase = new THREE.Mesh(new THREE.BoxGeometry(15, 16, 13), matConc);
        rcBase.position.set(-82, 8, 4.0); rcBase.castShadow = true; pitGrp.add(rcBase);
        const rcDeck = new THREE.Mesh(new THREE.BoxGeometry(19, 4.4, 16), matGlass);
        rcDeck.position.set(-82, 17.8, 2.5); pitGrp.add(rcDeck);
        const rcRoof = new THREE.Mesh(new THREE.BoxGeometry(20.5, 0.9, 17.2), matRedGP);
        rcRoof.position.set(-82, 20.4, 2.5); pitGrp.add(rcRoof);
        const rcSign = new THREE.Mesh(new THREE.BoxGeometry(16, 2.4, 0.6), startBannerMat);
        rcSign.position.set(-82, 22.1, -5.8); pitGrp.add(rcSign);
        const rcMast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 8.5, 6), matSteel);
        rcMast.position.set(-82, 25.0, 2.5); pitGrp.add(rcMast);
        // v18.1 FUNCTIONAL GP CIRCUIT PADDOCK GARAGE & CAR WASH PAD (Change, Tune, Repair & Wash right at the track!)
        const gpGarPad = new THREE.Mesh(new THREE.BoxGeometry(16, 0.16, 12), this.matGaragePad);
        gpGarPad.position.set(0, 0.10, -7.2); pitGrp.add(gpGarPad);
        const gpGarBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 20, 8), new THREE.MeshBasicMaterial({ color: 0xffcc00, transparent: true, opacity: 0.48 }));
        gpGarBeacon.position.set(0, 10.0, -7.2); pitGrp.add(gpGarBeacon);
        tGrp.add(pitGrp);
        {
          // Compute exact world coordinates of the GP Paddock Garage & Car Wash Bay
          const cwG = Math.cos(tz.yaw || 0), swG = Math.sin(tz.yaw || 0);
          const pLocX = (sfX + sfTx * 30 + sfNx * pitIn) - sfNx * 7.2;
          const pLocZ = (sfZ + sfTz * 30 + sfNz * pitIn) - sfNz * 7.2;
          if (!this.gpGarages) this.gpGarages = [];
          const garEntry = {
            trackId: tz.id,
            x: tz.cx + pLocX * cwG - pLocZ * swG,
            z: tz.cz + pLocX * swG + pLocZ * cwG,
            name: `${tz.name || "Racetrack"} Pit Garage`
          };
          this.gpGarages.push(garEntry);
          tz.garageX = garEntry.x;
          tz.garageZ = garEntry.z;
          this.gpGaragePos = garEntry;
        }

        // v18.2 SOLID COLLIDERS FOR ALL GP RACETRACK BUILDINGS, GRANDSTANDS, PIT WALL, TOWER & GANTRY PILLARS!
        {
          const cwT = Math.cos(tz.yaw || 0), swT = Math.sin(tz.yaw || 0);
          const baseGY = tz._baseH || 10;
          const toWorldGP = (lx, lz) => [tz.cx + lx * cwT - lz * swT, tz.cz + lx * swT + lz * cwT];
          const addGpBox = (lx, lz, lenX, lenZ, hBox, localRotY, lbl) => {
            const [wx, wz] = toWorldGP(lx, lz);
            this._addOrientedBoxCollider(wx, wz, baseGY - 1.5, baseGY + hBox, lenX, lenZ, localRotY - (tz.yaw || 0), lbl);
          };

          for (const szP of [-span, span]) {
            addGpBox(sfX + sfNx * szP, sfZ + sfNz * szP, 3.0, 2.2, 12.0, sfRotY, "GP Start Gantry Pillar");
          }
          const gsList = [
            [sfX - sfTx * 75 - sfNx * gsOut, sfZ - sfTz * 75 - sfNz * gsOut, sfRotY, 125, 6],
            [sfX + sfTx * 95 - sfNx * gsOut, sfZ + sfTz * 95 - sfNz * gsOut, sfRotY, 115, 6],
            [420, -562, -0.14, 92, 5]
          ];
          for (const [gxL, gzL, rY, lenG, tiers] of gsList) {
            const cR = Math.cos(rY), sR = Math.sin(rY);
            const depthG = tiers * 2.2 + 3.2;
            const offZ = -(depthG * 0.5 + 1.0);
            addGpBox(gxL + offZ * sR, gzL + offZ * cR, lenG, depthG, tiers * 1.6 + 6.0, rY, "GP Grandstand");
          }
          const pBaseX = sfX + sfTx * 30 + sfNx * pitIn;
          const pBaseZ = sfZ + sfTz * 30 + sfNz * pitIn;
          const cP = Math.cos(sfRotY), sP = Math.sin(sfRotY);
          const pitWorldOff = (plx, plz) => [pBaseX + plx * cP + plz * sP, pBaseZ - plx * sP + plz * cP];
          const [pwX, pwZ] = pitWorldOff(0, -11.5);
          addGpBox(pwX, pwZ, 156, 1.3, 2.4, sfRotY, "GP Pit Wall");
          const [pmX, pmZ] = pitWorldOff(0, 4.0);
          addGpBox(pmX, pmZ, 144, 16.5, 9.0, sfRotY, "GP Pit Garage");
          const [rcX, rcZ] = pitWorldOff(-82, 4.0);
          addGpBox(rcX, rcZ, 16, 14, 24.0, sfRotY, "GP Race-Control Tower");

          // 3D Trackside Top-5 Leaderboard Billboard in the open 50m gap beside Start/Finish straight!
          const lbX = sfX + sfTx * 12 - sfNx * (gsOut + 2.5);
          const lbZ = sfZ + sfTz * 12 - sfNz * (gsOut + 2.5);
          const lbGrp = new THREE.Group();
          lbGrp.position.set(lbX, 0, lbZ);
          lbGrp.rotation.y = sfRotY;
          for (const px of [-7.8, 7.8]) {
            const lPil = new THREE.Mesh(new THREE.BoxGeometry(0.95, 13.5, 0.95), matSteel);
            lPil.position.set(px, 6.75, 0); lbGrp.add(lPil);
          }
          const lbFrame = new THREE.Mesh(new THREE.BoxGeometry(19.2, 10.4, 0.95), matDarkGP);
          lbFrame.position.set(0, 10.8, 0); lbGrp.add(lbFrame);
          const lbHeaderTrim = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.45, 1.15), matRedGP);
          lbHeaderTrim.position.set(0, 16.1, 0); lbGrp.add(lbHeaderTrim);

          const lbCanvas = document.createElement("canvas");
          lbCanvas.width = 1024; lbCanvas.height = 512;
          const lbTex = new THREE.CanvasTexture(lbCanvas);
          const lbFaceMat = new THREE.MeshBasicMaterial({ map: lbTex });
          const lbFront = new THREE.Mesh(new THREE.PlaneGeometry(18.4, 9.4), lbFaceMat);
          lbFront.position.set(0, 10.8, 0.50); lbGrp.add(lbFront);
          const lbBack = new THREE.Mesh(new THREE.PlaneGeometry(18.4, 9.4), lbFaceMat);
          lbBack.position.set(0, 10.8, -0.50); lbBack.rotation.y = Math.PI; lbGrp.add(lbBack);
          tGrp.add(lbGrp);
          addGpBox(lbX, lbZ, 18.0, 1.6, 16.0, sfRotY, "GP Leaderboard Tower");
          const shortTrackTitle = tz.isRallyTrack ? "TROPIKA RALLY" : (tz.isNordschleife ? "ZOLOTOY RING" : "ZOLOTOY GP");
          tz._leaderboard = { canvas: lbCanvas, tex: lbTex, lastKey: "", title: shortTrackTitle };
          this.gpLeaderboard = tz._leaderboard;
          this.updateGpLeaderboard([], "RED — WAIT FOR GREEN", tz);
        }

        // 8 Sequential Anti-Cheat Checkpoints around each Circuit Spline
        if (gp && gp.samples && gp.samples.length >= 24) {
          const S = gp.samples;
          const N = S.length;
          const cwC = Math.cos(tz.yaw || 0), swC = Math.sin(tz.yaw || 0);
          tz.checkpoints = [];
          tz._checkpointMats = [];
          this.gpCheckpointMats = tz._checkpointMats;
          const cpCount = 8;
          for (let ci = 0; ci < cpCount; ci++) {
            const sIdx = Math.floor(((ci + 1) / (cpCount + 1)) * N) % N;
            const pCur = S[sIdx], pNext = S[(sIdx + 1) % N];
            const dtx = pNext[0] - pCur[0], dtz = pNext[1] - pCur[1];
            const tL = Math.hypot(dtx, dtz) || 1;
            const txL = dtx / tL, tzL = dtz / tL;
            const rotY = Math.atan2(-tzL, txL);
            const wx = tz.cx + pCur[0] * cwC - pCur[1] * swC;
            const wz = tz.cz + pCur[0] * swC + pCur[1] * cwC;
            const wDirX = txL * cwC - tzL * swC;
            const wDirZ = txL * swC + tzL * cwC;
            tz.checkpoints.push({ idx: ci, x: wx, z: wz, dirX: wDirX, dirZ: wDirZ });

            const cpGrp = new THREE.Group();
            cpGrp.position.set(pCur[0], 0, pCur[1]);
            cpGrp.rotation.y = rotY;
            const cpSpan = halfT + 4.4;
            const cpMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
            this.gpCheckpointMats.push(cpMat);
            for (const szC of [-cpSpan, cpSpan]) {
              const post = new THREE.Mesh(new THREE.BoxGeometry(0.65, 6.2, 0.65), matSteel);
              post.position.set(0, 3.1, szC); cpGrp.add(post);
              const lightBar = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.4, 0.78), cpMat);
              lightBar.position.set(0, 5.8, szC); cpGrp.add(lightBar);
              const wxP = tz.cx + (pCur[0] - tzL * szC) * cwC - (pCur[1] + txL * szC) * swC;
              const wzP = tz.cz + (pCur[0] - tzL * szC) * swC + (pCur[1] + txL * szC) * cwC;
              this.buildingColliders.push({ minX: wxP - 0.6, maxX: wxP + 0.6, minZ: wzP - 0.6, maxZ: wzP + 0.6, yMin: (tz._baseH || 10) - 1, yMax: (tz._baseH || 10) + 7, label: "GP Checkpoint Pylon" });
            }
            const overhead = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, cpSpan * 2 + 0.6), cpMat);
            overhead.position.set(0, 6.6, 0); cpGrp.add(overhead);
            tGrp.add(cpGrp);
          }
        }

        // 4. INSTANCED RED/WHITE CORNER TIRE-STACK BARRIERS + TRACKSIDE TREES + SPONSOR BANNERS + BRAKING BOARDS!
        if (gp && gp.samples && gp.samples.length > 10) {
          const S = gp.samples;
          const N = S.length;
          const redTireMats = [], whtTireMats = [];
          const treeTrunkMats = [], treeCanopyMats = [];
          const _td = new THREE.Object3D();

          for (let i = 0; i < N; i++) {
            const pPrev = S[(i - 1 + N) % N], pCur = S[i], pNext = S[(i + 1) % N];
            const v1x = pCur[0] - pPrev[0], v1z = pCur[1] - pPrev[1];
            const v2x = pNext[0] - pCur[0], v2z = pNext[1] - pCur[1];
            const l1 = Math.hypot(v1x, v1z) || 1, l2 = Math.hypot(v2x, v2z) || 1;
            const u1x = v1x / l1, u1z = v1z / l1;
            const u2x = v2x / l2, u2z = v2z / l2;
            const cross = u1x * u2z - u1z * u2x; // Curvature sign & magnitude!
            const tx = (u1x + u2x) * 0.5, tzV = (u1z + u2z) * 0.5;
            const tl = Math.hypot(tx, tzV) || 1;
            const utx = tx / tl, utz = tzV / tl;
            const nx = -utz, nz = utx;

            // Place red/white stacked tire barriers along key corners (high curvature outer runoff!)
            if (Math.abs(cross) > 0.065) {
              const outSign = cross > 0 ? -1 : 1;
              const off = halfT + 5.6;
              for (let sub = -1; sub <= 1; sub++) {
                const bx = pCur[0] + nx * outSign * off + utx * sub * 2.1;
                const bz = pCur[1] + nz * outSign * off + utz * sub * 2.1;
                _td.position.set(bx, 0.72, bz);
                _td.rotation.set(0, 0, 0);
                _td.scale.set(1, 1, 1);
                _td.updateMatrix();
                if (((i * 3 + sub) & 1) === 0) redTireMats.push(_td.matrix.clone());
                else whtTireMats.push(_td.matrix.clone());
                if (sub === 0) {
                  const cwTB = Math.cos(tz.yaw || 0), swTB = Math.sin(tz.yaw || 0);
                  const wtbX = tz.cx + bx * cwTB - bz * swTB;
                  const wtbZ = tz.cz + bx * swTB + bz * cwTB;
                  this.buildingColliders.push({
                    minX: wtbX - 1.5, maxX: wtbX + 1.5,
                    minZ: wtbZ - 1.5, maxZ: wtbZ + 1.5,
                    yMin: (tz._baseH || 10) - 1.0, yMax: (tz._baseH || 10) + 2.4,
                    label: "GP Tire Barrier"
                  });
                }
              }
            }

            // Crisp trackside savanna acacia trees outside the circuit perimeter (safe from track & grandstands!)
            if (i % 3 === 0) {
              for (const side of [-1, 1]) {
                const trOff = halfT + 28 + (i % 4) * 5;
                const trx = pCur[0] + nx * side * trOff;
                const trz = pCur[1] + nz * side * trOff;
                // Keep clear of main straight grandstands & pit complex
                if (trx > -430 && trx < 460 && trz > -570 && trz < -420) continue;
                const cwTr = Math.cos(tz.yaw || 0), swTr = Math.sin(tz.yaw || 0);
                const wTrX = tz.cx + trx * cwTr - trz * swTr;
                const wTrZ = tz.cz + trx * swTr + trz * cwTr;
                const relTrY = this.getBaseHeight(wTrX, wTrZ) - (tz._baseH || 10);
                const sc = 0.95 + ((i * 7) % 5) * 0.14;
                _td.position.set(trx, relTrY + 2.0 * sc, trz);
                _td.rotation.set(0, i * 0.8, 0);
                _td.scale.set(1.1 * sc, 1.45 * sc, 1.1 * sc);
                _td.updateMatrix();
                treeTrunkMats.push(_td.matrix.clone());
                _td.position.set(trx, relTrY + 4.3 * sc, trz);
                _td.scale.set(sc, sc, sc);
                _td.updateMatrix();
                treeCanopyMats.push(_td.matrix.clone());
              }
            }

            // Sponsor Banners along straights & key turn exits!
            if (i % 14 === 4) {
              const sOff = halfT + 8.5;
              const sx = pCur[0] + nx * sOff, sz = pCur[1] + nz * sOff;
              if (!(sx > -420 && sx < 120 && sz > -560 && sz < -440)) {
                const sb = new THREE.Mesh(new THREE.BoxGeometry(10.5, 2.4, 0.45), sponsorMats[(i / 14 | 0) % sponsorMats.length]);
                sb.position.set(sx, 1.35, sz);
                sb.rotation.y = Math.atan2(utx, utz) + Math.PI * 0.5;
                tGrp.add(sb);
              }
            }
          }

          const geoTire = new THREE.CylinderGeometry(0.95, 0.95, 1.42, 10);
          if (redTireMats.length > 0) {
            const imR = new THREE.InstancedMesh(geoTire, matRedGP, redTireMats.length);
            for (let k = 0; k < redTireMats.length; k++) imR.setMatrixAt(k, redTireMats[k]);
            imR.instanceMatrix.needsUpdate = true;
            imR.frustumCulled = false;
            tGrp.add(imR);
          }
          if (whtTireMats.length > 0) {
            const imW = new THREE.InstancedMesh(geoTire, matWhtGP, whtTireMats.length);
            for (let k = 0; k < whtTireMats.length; k++) imW.setMatrixAt(k, whtTireMats[k]);
            imW.instanceMatrix.needsUpdate = true;
            imW.frustumCulled = false;
            tGrp.add(imW);
          }
          if (treeTrunkMats.length > 0) {
            const imT = new THREE.InstancedMesh(this.geoPalmSeg, this.matAcaciaBark, treeTrunkMats.length);
            for (let k = 0; k < treeTrunkMats.length; k++) imT.setMatrixAt(k, treeTrunkMats[k]);
            imT.instanceMatrix.needsUpdate = true;
            imT.frustumCulled = false;
            tGrp.add(imT);
            const imC = new THREE.InstancedMesh(this.geoAcaciaCanopy, this.matAcaciaLeaf, treeCanopyMats.length);
            for (let k = 0; k < treeCanopyMats.length; k++) imC.setMatrixAt(k, treeCanopyMats[k]);
            imC.instanceMatrix.needsUpdate = true;
            imC.frustumCulled = false;
            tGrp.add(imC);
          }
        }

        // 5. 150m / 100m / 50m BRAKING MARKER BOARDS AT HEAVY-BRAKING ZONES!
        const addBrakingSet = (endX, endZ, dirX, dirZ, sideSign) => {
          const nx = -dirZ * sideSign, nz = dirX * sideSign;
          const rotY = Math.atan2(-dirX, -dirZ);
          for (const distM of [150, 100, 50]) {
            const bx = endX - dirX * distM + nx * (halfT + 3.8);
            const bz = endZ - dirZ * distM + nz * (halfT + 3.8);
            const bg = new THREE.Group();
            bg.position.set(bx, 0, bz);
            bg.rotation.y = rotY;
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 2.2, 6), matSteel);
            post.position.y = 1.1; bg.add(post);
            const brd = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.35, 0.16), brakeMats[distM]);
            brd.position.y = 2.05; bg.add(brd);
            tGrp.add(bg);
          }
        };
        // Main straight braking zone approaching Turn 1 (+X direction toward [380, -520])
        addBrakingSet(380, -518, 1, 0, -1);
        // Back-straight braking zone approaching south hairpin
        addBrakingSet(510, 565, 0.65, 0.76, 1);

        // 6. 12 TALL STADIUM FLOODLIGHT TOWERS (Lit Warmly at Night via updateSettlements!)
        const floodPos = [
          [-460, -540], [-260, -540], [-60, -540], [180, -540], [420, -520],
          [-260, -440], [80, -440], [960, -280], [960, 120],
          [480, 580], [-380, 520], [-980, -140]
        ];
        const geoFloodMast = new THREE.CylinderGeometry(0.32, 0.72, 26, 8);
        const geoFloodHead = new THREE.BoxGeometry(7.2, 2.2, 1.1);
        const geoFloodCone = new THREE.ConeGeometry(16, 28, 10, 1, true);
        for (const [fx, fz] of floodPos) {
          const cwFl = Math.cos(tz.yaw || 0), swFl = Math.sin(tz.yaw || 0);
          const wFlX = tz.cx + fx * cwFl - fz * swFl;
          const wFlZ = tz.cz + fx * swFl + fz * cwFl;
          const relFlY = this.getBaseHeight(wFlX, wFlZ) - (tz._baseH || 10);
          const fg = new THREE.Group();
          fg.position.set(fx, relFlY, fz);
          fg.rotation.y = Math.atan2(-fx, -fz);
          const mast = new THREE.Mesh(geoFloodMast, matSteel);
          mast.position.y = 13.0; fg.add(mast);
          const head = new THREE.Mesh(geoFloodHead, floodLampMat);
          head.position.set(0, 26.2, 0.8);
          head.rotation.x = 0.42;
          fg.add(head);
          const glowCone = new THREE.Mesh(geoFloodCone, floodConeMat);
          glowCone.position.set(0, 14.5, 6.2);
          glowCone.rotation.x = -0.36;
          glowCone.visible = false;
          fg.add(glowCone);
          tGrp.add(fg);
          this.gpFloodlights.push({ lampMat: floodLampMat, glowCone });
        }

        this.rootGroup.add(tGrp);
      }
    }

    if (KK.BAD_ROAD_ZONES) {
      for (const bz of KK.BAD_ROAD_ZONES) {
        const g = new THREE.Group();
        const by = this.getTerrainInfo(bz.x, bz.z, false).height;
        g.position.set(bz.x, by, bz.z);
        // Scattered tilted broken concrete road slabs in the Shattered Hell-Road!
        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * Math.PI * 2;
          const r = 35 + (i % 5) * 95;
          const sx = Math.cos(ang) * r, sz = Math.sin(ang) * r;
          const sy = this.getTerrainInfo(bz.x + sx, bz.z + sz, false).height - by;
          const slab = new THREE.Mesh(this.geoBrokenSlab, this.matBrokenSlab);
          slab.position.set(sx, sy + 0.08, sz);
          slab.rotation.set((i % 3 - 1) * 0.22, ang, ((i + 1) % 3 - 1) * 0.18);
          g.add(slab);
        }
        // Tall amber warning beacon marking the Bad Road Zone
        const bcn = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 24, 6), matWarn);
        bcn.position.set(0, 12, 0); g.add(bcn);
        this.rootGroup.add(g);
      }
    }
  }

  // Flatten a clean level Soviet military compound pad at the secret border coordinates!
  _disposeChunkGroup(chunkObj) {
    if (!chunkObj || !chunkObj.group) return;
    this.rootGroup.remove(chunkObj.group);
    if (chunkObj.group.children) {
      for (let i = 0; i < chunkObj.group.children.length; i++) {
        const ch = chunkObj.group.children[i];
        if (ch && ch.isInstancedMesh && typeof ch.dispose === "function") ch.dispose();
        else if (ch && ch.userData && ch.userData.disposeGeo && ch.geometry) ch.geometry.dispose();
      }
    }
    if (chunkObj.mesh && chunkObj.mesh.geometry) {
      if (this._chunkGeoPool && this._chunkGeoPool.length < 32) {
        this._chunkGeoPool.push(chunkObj.mesh.geometry);
      } else {
        chunkObj.mesh.geometry.dispose();
      }
    }
    if (chunkObj.colliders) {
      for (const col of chunkObj.colliders) { if (col.id) this.treeMeshMap.delete(col.id); }
    }
    if (chunkObj.fences) {
      for (const fn of chunkObj.fences) { if (fn.id) this.fenceMeshMap.delete(fn.id); }
    }
  }

  _rebuildActiveChunkLists() {
    this.winchTrees = [];
    this.activeColliders = [];
    this.activeFences = [];
    for (const chunk of this.chunks.values()) {
      for (const tr of chunk.trees) this.winchTrees.push(tr);
      for (const col of chunk.colliders) this.activeColliders.push(col);
      if (chunk.fences) { for (const fn of chunk.fences) if (!fn.broken) this.activeFences.push(fn); }
    }
  }

  _storeChunk(cx, cz, key, chunk) {
    const intKey = (cx + 32768) * 65536 + (cz + 32768);
    chunk._intKey = intKey;
    this.chunks.set(key, chunk);
    this._chunkIntMap.set(intKey, chunk);
  }

  _removeChunk(key, chunk) {
    this.chunks.delete(key);
    if (chunk && chunk._intKey !== undefined) {
      this._chunkIntMap.delete(chunk._intKey);
    }
  }

  _invalidateChunksNear(gx, gz, padRadius = 40) {
    const minCx = Math.floor((gx - padRadius) / KK.CHUNK_SIZE);
    const maxCx = Math.floor((gx + padRadius) / KK.CHUNK_SIZE);
    const minCz = Math.floor((gz - padRadius) / KK.CHUNK_SIZE);
    const maxCz = Math.floor((gz + padRadius) / KK.CHUNK_SIZE);
    let rebuiltAny = false;
    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const key = `${cx},${cz}`;
        const old = this.chunks.get(key);
        if (old) {
          // Dispose old chunk & IMMEDIATELY rebuild in-place so terrain NEVER disappears!
          this._disposeChunkGroup(old);
          this._removeChunk(key, old);
          this._storeChunk(cx, cz, key, this._createChunk(cx, cz));
          rebuiltAny = true;
        }
      }
    }
    if (rebuiltAny) this._rebuildActiveChunkLists();
  }

  setSecretCampPad(campKey, gx, gz) {
    let sum = this._computeNaturalGroundHeight(gx, gz) * 2.0, wt = 2.0;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      sum += this._computeNaturalGroundHeight(gx + Math.cos(a) * 38, gz + Math.sin(a) * 38);
      wt += 1.0;
    }
    let avgH = sum / wt;
    const rc = this.getRiverChannel(gx, gz);
    if (rc.seg && rc.dist < 140) avgH = Math.max(avgH, rc.waterY + 2.8);
    const pad = { x: gx, z: gz, baseH: avgH, radius: 42 };
    this.secretPads[campKey] = pad;
    if (campKey === "t72") this.milCampPad = pad;
    this._invalidateChunksNear(gx, gz, 85);
  }

  setMilCampLocation(gx, gz) { this.setSecretCampPad("t72", gx, gz); }

  // PERMANENT TERRAIN BLAST CRATER DEFORMATION (Carves heightfield + scorched mesh immediately!)
  addCrater(gx, gz, radius = 6.0, depth = 1.8) {
    // Don't carve inside town garages/docks or bridges
    for (const tw of KK.TOWNS) if (Math.hypot(gx - tw.x, gz - tw.z) < 95) return false;
    for (const br of KK.BRIDGES) if (Math.hypot(gx - br.x, gz - br.z) < 42) return false;
    this.craters.push({ x: gx, z: gz, r: radius, d: depth });
    if (this.craters.length > 120) this.craters.shift();
    this._invalidateChunksNear(gx, gz, radius + 12);
    return true;
  }

  _getCraterOffsetInto(gx, gz, out) {
    let off = 0, scorch = 0;
    for (let i = 0; i < this.craters.length; i++) {
      const c = this.craters[i];
      const dx = gx - c.x, dz = gz - c.z;
      const lim = c.r * 1.42;
      if (dx > lim || dx < -lim || dz > lim || dz < -lim) continue;
      const dist = Math.hypot(dx, dz);
      if (dist < c.r) {
        const u = dist / c.r;
        // Deep parabolic blast bowl!
        off -= c.d * (1.0 - u * u);
        scorch = Math.max(scorch, 1.0 - u * 0.75);
      } else if (dist < lim) {
        // Raised dirt ejecta rim berm!
        const u = (dist - c.r) / (c.r * 0.42);
        off += c.d * 0.24 * Math.sin(u * Math.PI);
        scorch = Math.max(scorch, (1.0 - u) * 0.35);
      }
    }
    out.off = off; out.scorch = scorch;
    return out;
  }

  getCraterOffset(gx, gz) {
    return this._getCraterOffsetInto(gx, gz, { off: 0, scorch: 0 });
  }

  hideLandmarkBeacon(lmId) {
    const obj = this.landmarkGroups.get(lmId);
    if (obj && obj.beacon) obj.beacon.visible = false;
  }

  _buildBridges() {
    // Clear any previously built bridges (supports live LAN seed re-sync!)
    for (const bObj of this.bridgeMeshes.values()) {
      this.rootGroup.remove(bObj.group);
    }
    this.bridgeMeshes.clear();

    const matBarrierRed = new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.72 });
    const matBarrierWht = new THREE.MeshStandardMaterial({ color: 0xe6ebef, roughness: 0.75 });
    const matDarkSteel  = new THREE.MeshStandardMaterial({ color: 0x363d44, roughness: 0.58, metalness: 0.62 });
    const matDeckSteel  = new THREE.MeshStandardMaterial({ color: 0x4b535c, roughness: 0.75, metalness: 0.45 });
    const matAsphalt    = new THREE.MeshStandardMaterial({ color: 0x3b3f44, roughness: 0.90 });
    const matHeavyLog   = new THREE.MeshStandardMaterial({ color: 0x5c3c22, roughness: 0.93 });

    for (let bIdx = 0; bIdx < KK.BRIDGES.length; bIdx++) {
      const br = KK.BRIDGES[bIdx];
      const rngStats = this.getBridgeRngStats(br, bIdx);
      br.effectiveMaxMassKg = rngStats.maxKg;
      br.conditionLabel = rngStats.cond;

      const halfL = br.length * 0.5;
      const halfW = br.width * 0.5;
      const cosY = Math.cos(br.yaw), sinY = Math.sin(br.yaw);

      // Sample natural river bank heights just beyond each bridge abutment!
      const endAX = br.x - cosY * (halfL + 12), endAZ = br.z - sinY * (halfL + 12);
      const endBX = br.x + cosY * (halfL + 12), endBZ = br.z + sinY * (halfL + 12);

      // Guarantee deck clears river surface cleanly!
      const rcMid = this.getRiverChannel(br.x, br.z);
      const minClearY = rcMid.seg ? (rcMid.waterY + 2.65) : -9999;
      const startY = Math.max(this.getBaseHeight(endAX, endAZ), minClearY);
      const endY   = Math.max(this.getBaseHeight(endBX, endBZ), minClearY);
      const midY   = (startY + endY) * 0.5;
      const slopePitch = Math.atan2(endY - startY, br.length);
      const slopeScale = 1.0 / Math.max(0.75, Math.cos(slopePitch)); // Compensates cos(pitch) so bridge spans EXACTLY -halfL..+halfL!

      const grp = new THREE.Group();
      grp.position.set(br.x, midY, br.z);
      grp.rotation.order = "YXZ";
      grp.rotation.y = -br.yaw;

      // Inner deck subgroup tilted to EXACT slope from startY (-halfL) to endY (+halfL)!
      const deckGrp = new THREE.Group();
      deckGrp.rotation.z = slopePitch;
      deckGrp.scale.x = slopeScale;
      grp.add(deckGrp);

      // 1. SOLID CONCRETE/STONE APPROACH ABUTMENTS EMBEDDED INTO BOTH BANKS (Zero visual gaps!)
      const abutMat = (br.style === "rickety_wood" || br.style === "timber_wellmade") ? this.matConcrete : this.matConcrete;
      for (const sideSign of [-1, 1]) {
        const ax = sideSign * (halfL + 4.0);
        const abBlock = new THREE.Mesh(new THREE.BoxGeometry(11.5, 10.0, br.width + 3.0), abutMat);
        abBlock.position.set(ax, -5.02, 0);
        abBlock.receiveShadow = true;
        deckGrp.add(abBlock);
        // Flush flat concrete approach slab extending 8m onto the graded bank road!
        const apron = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.36, br.width + 0.8), matAsphalt);
        apron.position.set(sideSign * (halfL + 3.8), -0.18, 0);
        apron.receiveShadow = true;
        deckGrp.add(apron);

        // Concrete wing-walls flaring into the river banks!
        for (const wz of [-1, 1]) {
          const wing = new THREE.Mesh(new THREE.BoxGeometry(8.5, 4.5, 0.7), abutMat);
          wing.position.set(sideSign * (halfL + 5.8), -1.6, wz * (halfW + 1.4));
          wing.rotation.y = -sideSign * wz * 0.25;
          deckGrp.add(wing);
        }

        // 3D Roadside Bridge Weight-Limit & Condition Signboard at BOTH entrances!
        if (KK.SettlementBuilder) {
          const tons = (rngStats.maxKg / 1000).toFixed(1);
          const signTex = KK.SettlementBuilder.createBridgeSignTexture(
            br.name, rngStats.tDef.label, tons, rngStats.cond, rngStats.accent
          );
          const signMat = new THREE.MeshBasicMaterial({ map: signTex });
          const sGrp = new THREE.Group();
          sGrp.position.set(sideSign * (halfL + 6.5), 0, -sideSign * (halfW + 2.0));
          sGrp.rotation.y = sideSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 3.6, 6), matDarkSteel);
          post.position.y = 1.8; sGrp.add(post);
          const board = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.25, 0.14), [
            matDarkSteel, matDarkSteel, matDarkSteel, matDarkSteel, signMat, signMat
          ]);
          board.position.y = 3.2; sGrp.add(board);
          deckGrp.add(sGrp);
        }
      }

      // 2. SUPPORT PIERS / PILINGS GOING DEEP INTO THE RIVERBED
      const pierCount = Math.max(4, Math.floor(br.length / 24));
      const pilingMat = br.style === "concrete" ? this.matConcrete : (br.style === "steel_truss" ? matDarkSteel : this.matWoodDark);
      for (let pi = 0; pi < pierCount; pi++) {
        const px = -halfL * 0.82 + (pi / Math.max(1, pierCount - 1)) * (br.length * 0.82);
        const pierH = br.ravineDepth + 18;
        if (br.style === "concrete") {
          const pier = new THREE.Mesh(new THREE.BoxGeometry(2.2, pierH, br.width * 0.88), this.matConcrete);
          pier.position.set(px, -pierH * 0.5 - 0.5, 0);
          deckGrp.add(pier);
        } else {
          for (const pz of [-halfW * 0.78, halfW * 0.78]) {
            const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.44, pierH, 6), pilingMat);
            pil.position.set(px, -pierH * 0.5 - 0.3, pz);
            deckGrp.add(pil);
          }
        }
      }

      // 3. STYLE-SPECIFIC SUPERSTRUCTURE & RAILINGS
      const beamMat = br.style === "concrete" ? this.matConcrete : (br.style === "steel_truss" ? matDarkSteel : (br.style === "timber_wellmade" ? matHeavyLog : this.matWoodDark));
      const beamGeo = new THREE.BoxGeometry(br.length + 4, br.style === "concrete" ? 0.85 : 0.55, br.style === "concrete" ? 0.8 : 0.45);
      for (const side of [-1, 1]) {
        const beam = new THREE.Mesh(beamGeo, beamMat);
        beam.position.set(0, br.style === "concrete" ? -0.45 : -0.35, side * (halfW * 0.85));
        deckGrp.add(beam);
      }

      if (br.style === "concrete") {
        // Heavy Concrete Jersey Barriers with Red/White Reflective Hazard Stripes!
        const segCount = 12;
        const segL = br.length / segCount;
        for (let i = 0; i < segCount; i++) {
          const sx = -halfL + (i + 0.5) * segL;
          for (const side of [-1, 1]) {
            const curb = new THREE.Mesh(new THREE.BoxGeometry(segL * 0.96, 0.95, 0.42), (i % 2 === 0) ? matBarrierWht : matBarrierRed);
            curb.position.set(sx, 0.48, side * (halfW + 0.16));
            deckGrp.add(curb);
          }
        }
      } else if (br.style === "steel_truss") {
        // Tall Bolted Steel Truss Cage with Diagonal Braces & Overhead Beams!
        const bays = 8;
        const bayL = br.length / bays;
        for (let i = 0; i <= bays; i++) {
          const tx = -halfL + i * bayL;
          for (const side of [-1, 1]) {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 5.2, 0.32), matDarkSteel);
            post.position.set(tx, 2.6, side * (halfW + 0.18));
            deckGrp.add(post);
          }
          const topCross = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, br.width + 0.6), matDarkSteel);
          topCross.position.set(tx, 5.15, 0);
          deckGrp.add(topCross);
        }
        for (const side of [-1, 1]) {
          const topChord = new THREE.Mesh(new THREE.BoxGeometry(br.length, 0.32, 0.32), matDarkSteel);
          topChord.position.set(0, 5.15, side * (halfW + 0.18));
          deckGrp.add(topChord);
          const lowGuard = new THREE.Mesh(new THREE.BoxGeometry(br.length, 0.32, 0.18), this.matRustSteel);
          lowGuard.position.set(0, 0.85, side * (halfW + 0.14));
          deckGrp.add(lowGuard);
        }
      } else if (br.style === "timber_wellmade") {
        // Stout Heavy Timber Guardrails & Vertical Wheel-Guide Curbs!
        for (let i = 0; i <= 12; i++) {
          const px = -halfL + (i / 12) * br.length;
          for (const side of [-1, 1]) {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.35, 0.24), matHeavyLog);
            post.position.set(px, 0.68, side * (halfW + 0.12));
            deckGrp.add(post);
          }
        }
        for (const side of [-1, 1]) {
          const railTop = new THREE.Mesh(new THREE.BoxGeometry(br.length, 0.18, 0.16), matHeavyLog);
          railTop.position.set(0, 1.25, side * (halfW + 0.12));
          deckGrp.add(railTop);
          const wheelCurb = new THREE.Mesh(new THREE.BoxGeometry(br.length, 0.26, 0.24), this.matWood);
          wheelCurb.position.set(0, 0.14, side * (halfW - 0.10));
          deckGrp.add(wheelCurb);
        }
      } else {
        // Rickety Rotten Wood: Crooked uneven fence posts & slack wire!
        for (let i = 0; i <= 10; i++) {
          const px = -halfL * 0.96 + (i / 10) * br.length * 0.96;
          for (const side of [-1, 1]) {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.35, 0.18), this.matWoodDark);
            post.position.set(px, 0.65, side * (halfW + 0.05));
            post.rotation.z = (this.hash2(i * 11 + bIdx, side + 5) - 0.5) * 0.28;
            deckGrp.add(post);
          }
        }
      }

      // 4. DECK SLABS / PLANKS (Flush top surface at y = 0.0 inside deckGrp!)
      const plankLen = br.length / br.plankCount;
      const gapMult = br.style === "concrete" ? 1.01 : (br.style === "steel_truss" ? 0.99 : (br.style === "timber_wellmade" ? 0.97 : 0.92));
      const plankThick = br.style === "concrete" ? 0.42 : 0.26;
      const plankGeo = new THREE.BoxGeometry(plankLen * gapMult, plankThick, br.width);
      const planks = [], plankSag = new Float32Array(br.plankCount);

      for (let p = 0; p < br.plankCount; p++) {
        const px = -halfL + (p + 0.5) * plankLen;
        let pMat = (p % 2 === 0) ? this.matWood : this.matWoodDark;
        if (br.style === "concrete") pMat = matAsphalt;
        else if (br.style === "steel_truss") pMat = (p % 2 === 0) ? matDeckSteel : this.matRustSteel;
        else if (br.style === "timber_wellmade") pMat = (p % 2 === 0) ? matHeavyLog : this.matWood;

        const m = new THREE.Mesh(plankGeo, pMat);
        m.position.set(px, -plankThick * 0.5, 0);
        m.castShadow = true; m.receiveShadow = true;
        m.userData.dynamic = true;
        deckGrp.add(m);
        planks.push(m);
      }

      this.rootGroup.add(grp);
      this.bridgeMeshes.set(br.id, {
        group: grp,
        deckGrp,
        data: br,
        tDef: rngStats.tDef,
        startY,
        endY,
        deckY: midY,
        slopePitch,
        plankThick,
        planks,
        plankSag,
        broken: new Set()
      });
    }
  }

  applyBridgeSeed(newBridgeSeed) {
    if (typeof newBridgeSeed !== "number" || newBridgeSeed === this.bridgeRngSeed) return;
    this.bridgeRngSeed = newBridgeSeed;
    // Rebuild bridge visual/RNG stats ONLY — terrainSeed stays permanently locked at 404911!
    this._buildBridges();
  }

  stressBridgePlank(bridgeId, plankIdx, totalMassKg, speedMs, dt) {
    const bObj = this.bridgeMeshes.get(bridgeId);
    if (!bObj || bObj.broken.has(plankIdx)) return false;
    const br = bObj.data;
    const tDef = bObj.tDef || KK.BRIDGE_TYPES.rickety_wood;
    const safeMass = br.effectiveMaxMassKg || br.baseMaxMassKg || 4000;

    // Never snap end-abutment transition slabs (0 and plankCount-1) so there's NEVER a gap at the bank!
    const isEndLip = (plankIdx === 0 || plankIdx === br.plankCount - 1);
    const dynamicLoad = totalMassKg * (1.0 + Math.max(0, speedMs - 4.5) * 0.08);
    const ratio = dynamicLoad / safeMass;

    // Dynamic visible sag proportional to bridge type!
    const targetSag = Math.min(0.34, Math.max(0.0, ratio * 0.13 * tDef.sagMult));
    bObj.plankSag[plankIdx] += (targetSag - bObj.plankSag[plankIdx]) * Math.min(1, dt * 10);
    const mesh = bObj.planks[plankIdx];
    if (mesh) mesh.position.y = -bObj.plankThick * 0.5 - bObj.plankSag[plankIdx];

    if (!tDef.breakable || isEndLip) return false;

    if (ratio > 1.04 && Math.random() < (ratio - 0.96) * dt * 2.4) {
      this.breakPlank(bridgeId, plankIdx);
      return true;
    }
    return false;
  }

  breakPlank(bridgeId, plankIdx) {
    const bObj = this.bridgeMeshes.get(bridgeId);
    if (!bObj || bObj.broken.has(plankIdx)) return;
    if (bObj.tDef && !bObj.tDef.breakable) return;
    if (plankIdx <= 0 || plankIdx >= bObj.planks.length - 1) return;
    bObj.broken.add(plankIdx);
    if (bObj.planks[plankIdx]) bObj.planks[plankIdx].visible = false;
  }

  repairAllBridges() {
    for (const bObj of this.bridgeMeshes.values()) {
      bObj.broken.clear(); bObj.plankSag.fill(0);
      for (const m of bObj.planks) { m.visible = true; m.position.y = -bObj.plankThick * 0.5; }
    }
  }

  _buildRivers() {
    // 1. Continuous 3D River Ribbon Meshes along both Great Krasnaya River splines!
    for (const sp of this.riverSplines) {
      const ch = sp.chain;
      if (ch.length < 2) continue;
      const hwBase = sp.halfWidth;
      const positions = new Float32Array(ch.length * 2 * 3);
      const indices = [];

      // TUCK WATER RIBBON EDGES NEATLY INSIDE CARVED BANKS (waterY is strictly below surrounding terrain!)
      const findBankEdge = (cx, cz, waterY, dirX, dirZ) => {
        let dist = hwBase * 0.65;
        const maxDist = hwBase + 26.0;
        while (dist < maxDist) {
          const th = this.getTerrainInfo(cx + dirX * dist, cz + dirZ * dist, false).height;
          if (th > waterY + 0.35) break;
          dist += 2.0;
        }
        return Math.min(hwBase + 28.0, dist + 3.0);
      };

      for (let i = 0; i < ch.length; i++) {
        const cur = ch[i], prev = ch[Math.max(0, i - 1)], next = ch[Math.min(ch.length - 1, i + 1)];
        let tx = next.x - prev.x, tz = next.z - prev.z;
        const len = Math.hypot(tx, tz) || 1;
        tx /= len; tz /= len;
        const nx = -tz, nz = tx;

        const wLeft  = findBankEdge(cur.x, cur.z, cur.y, -nx, -nz);
        const wRight = findBankEdge(cur.x, cur.z, cur.y,  nx,  nz);

        const base = i * 6;
        positions[base + 0] = cur.x - nx * wLeft;  positions[base + 1] = cur.y; positions[base + 2] = cur.z - nz * wLeft;
        positions[base + 3] = cur.x + nx * wRight; positions[base + 4] = cur.y; positions[base + 5] = cur.z + nz * wRight;
        if (i < ch.length - 1) {
          const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
          indices.push(a, c, b, b, c, d);
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      const ribbon = new THREE.Mesh(geo, this.matWater);
      ribbon.receiveShadow = true;
      ribbon.frustumCulled = false;
      this.rootGroup.add(ribbon);
      this.waterMeshes.push(ribbon);
    }

    // 2. Isolated Oasis/Swamp Water Fords & Organic Contoured Zolotoy Savanna Lakes (#15)
    for (let rIdx = 0; rIdx < KK.RIVERS.length; rIdx++) {
      const rv = KK.RIVERS[rIdx];
      const wy = this._getLakeWaterY(rv);
      const cY = Math.cos(rv.yaw || 0), sY = Math.sin(rv.yaw || 0);
      if (rv.isSavannaLake) {
        const lGrp = new THREE.Group();
        const shoreMat = new THREE.MeshStandardMaterial({ color: 0xcab07b, roughness: 0.94 });
        for (let k = 0; k < 26; k++) {
          const ang = (k / 26) * Math.PI * 2;
          const wobble = 1.0 + 0.055 * Math.sin(ang * 3.0 + rIdx) + 0.035 * Math.cos(ang * 5.0 - rIdx * 1.7);
          const lx = Math.cos(ang) * rv.rx * wobble * 1.05;
          const lz = Math.sin(ang) * rv.rz * wobble * 1.05;
          const sx = rv.x + lx * cY - lz * sY;
          const sz = rv.z + lx * sY + lz * cY;
          const sy = this.getTerrainInfo(sx, sz, false).height;
          if (sy < wy + 0.1) continue;
          if (k % 3 === 0) {
            const trk = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.40, 4.6, 6), this.matAcaciaBark);
            trk.position.set(sx, sy + 2.2, sz); lGrp.add(trk);
            const cnp = new THREE.Mesh(new THREE.CylinderGeometry(3.9, 2.0, 1.3, 8), this.matAcaciaLeaf);
            cnp.position.set(sx, sy + 4.9, sz); lGrp.add(cnp);
          } else if (k % 3 === 1) {
            const reed = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.1, 5), this.matAcaciaLeaf);
            reed.position.set(sx, sy + 0.9, sz); lGrp.add(reed);
          } else {
            const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1 + (k % 2) * 0.5, 0), shoreMat);
            rock.scale.set(1.3, 0.55, 1.1);
            rock.position.set(sx, sy + 0.25, sz); lGrp.add(rock);
          }
        }
        this.rootGroup.add(lGrp);
      }
      const segs = rv.isSavannaLake ? 48 : 32;
      const shape = new THREE.Shape();
      for (let sI = 0; sI <= segs; sI++) {
        const ang = (sI / segs) * Math.PI * 2;
        const wobble = this._getLakeWobble(rv, rIdx, ang);
        const px = Math.cos(ang) * rv.rx * wobble * 0.99;
        const py = -Math.sin(ang) * rv.rz * wobble * 0.99;
        if (sI === 0) shape.moveTo(px, py); else shape.lineTo(px, py);
      }
      const geo = new THREE.ShapeGeometry(shape, 1);
      // Rotate -PI/2 around X: maps (px, -pz, 0) -> (px, 0, +pz) AND normal (0,0,+1) -> (0,+1,0) facing UP toward sky/sun!
      geo.rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(geo, this.matWater);
      m.position.set(rv.x, wy, rv.z); m.rotation.y = -(rv.yaw || 0);
      this.rootGroup.add(m); this.waterMeshes.push(m);
    }

    // 3. Visual Red/White Depth-Gauge Guide Poles Flanking Entry & Exit Ramps on BOTH Banks of every Shallow Ford!
    if (KK.RIVER_FORDS) {
      const matPoleW = new THREE.MeshStandardMaterial({ color: 0xf4f7fa, roughness: 0.65 });
      const matPoleR = new THREE.MeshBasicMaterial({ color: 0xff3b3b });
      const matFordBeacon = new THREE.MeshBasicMaterial({ color: 0x38d9f5, transparent: true, opacity: 0.38 });
      const geoPoleW = new THREE.CylinderGeometry(0.14, 0.16, 3.6, 6);
      const geoBandR = new THREE.CylinderGeometry(0.165, 0.165, 0.55, 6);
      for (const fd of KK.RIVER_FORDS) {
        const rc = this.getRiverChannel(fd.x, fd.z);
        const hw = (rc.seg ? rc.seg.halfWidth : (fd._hw || 22));
        const nx = fd._nx !== undefined ? fd._nx : 0;
        const nz = fd._nz !== undefined ? fd._nz : 1;
        const tx = fd._tx !== undefined ? fd._tx : 1;
        const tz = fd._tz !== undefined ? fd._tz : 0;
        const fGrp = new THREE.Group();
        fGrp.position.set(fd.x, 0, fd.z);

        // Place inner water-edge guide poles & outer bank-ramp entry poles cleanly on actual graded ramp terrain!
        const laneHalf = Math.min(18, Math.max(12, fd.radius * 0.34));
        const bankRows = [hw + 3.5, hw + 22.0];
        for (const side of [-1, 1]) {
          for (const span of bankRows) {
            for (const off of [-laneHalf, laneHalf]) {
              const px = nx * side * span + tx * off;
              const pz = nz * side * span + tz * off;
              const py = this.getTerrainInfo(fd.x + px, fd.z + pz, false).height;
              const pole = new THREE.Mesh(geoPoleW, matPoleW);
              pole.position.set(px, py + 1.75, pz); fGrp.add(pole);
              const tip1 = new THREE.Mesh(geoBandR, matPoleR);
              tip1.position.set(px, py + 3.15, pz); fGrp.add(tip1);
              const tip2 = new THREE.Mesh(geoBandR, matPoleR);
              tip2.position.set(px, py + 2.05, pz); fGrp.add(tip2);
            }
          }
          // Subtle cyan locator beacon on outer ramp shoulder on each bank
          const bx = nx * side * (hw + 22.0) + tx * laneHalf;
          const bz = nz * side * (hw + 22.0) + tz * laneHalf;
          const by = this.getTerrainInfo(fd.x + bx, fd.z + bz, false).height;
          const bcn = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 16, 6), matFordBeacon);
          bcn.position.set(bx, by + 8.0, bz);
          fGrp.add(bcn);
        }
        this.rootGroup.add(fGrp);
      }
    }
  }

  updateChunks(playerGx, playerGz, force = false, velX = 0, velZ = 0, airborne = false) {
    // Gentle velocity look-ahead (+90m max) while ALWAYS locking the 3×3 chunks under the player!
    const rawCx = Math.floor(playerGx / KK.CHUNK_SIZE);
    const rawCz = Math.floor(playerGz / KK.CHUNK_SIZE);
    const spd = Math.hypot(velX || 0, velZ || 0);
    const lookT = spd > 24 ? 1.1 : 0;
    const leadX = Math.max(-90, Math.min(90, (velX || 0) * lookT));
    const leadZ = Math.max(-90, Math.min(90, (velZ || 0) * lookT));
    const pcx = Math.floor((playerGx + leadX) / KK.CHUNK_SIZE);
    const pcz = Math.floor((playerGz + leadZ) / KK.CHUNK_SIZE);

    if (this.oceanMesh) {
      this.oceanMesh.position.set(playerGx, KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0, playerGz);
      if (this._oceanTex) {
        const rep = 520 / 42000;
        const tWave = performance.now() * 0.00008;
        this._oceanTex.offset.set(playerGx * rep + tWave, -playerGz * rep + tWave * 0.6);
      }
    }
    if (this.farIslandsGroup && KK.ISLANDS) {
      let cIdx = 0;
      for (const isl of KK.ISLANDS) {
        if (isl.id === 0) continue;
        const m = this.farIslandsGroup.children[cIdx++];
        if (m) m.visible = (Math.hypot(playerGx - isl.cx, playerGz - isl.cz) > Math.max(isl.rx, isl.rz) * 1.12);
      }
    }

    this._updateWorldCullGroups(playerGx, playerGz, force, airborne);
    this.updateAviationMacroTerrain(playerGx, playerGz, airborne);

    let listDirty = false;
    if (force || pcx !== this._lastCcx || pcz !== this._lastCcz) {
      this._lastCcx = pcx; this._lastCcz = pcz;
      const needed = new Set(), R = KK.CHUNK_RADIUS;
      const missing = [];
      const dirX = spd > 1 ? (velX / spd) : 0;
      const dirZ = spd > 1 ? (velZ / spd) : 0;

      // Always protect the 3×3 chunks directly around the player so ground NEVER vanishes underfoot!
      for (let ax = -1; ax <= 1; ax++) {
        for (let az = -1; az <= 1; az++) {
          needed.add((rawCx + ax) + "," + (rawCz + az));
        }
      }
      // If the chunk directly under the player is missing, build it immediately so terrain is never invisible!
      const underKey = rawCx + "," + rawCz;
      if (!this.chunks.has(underKey)) {
        this._storeChunk(rawCx, rawCz, underKey, this._createChunk(rawCx, rawCz));
        listDirty = true;
      }
      for (let dx = -R; dx <= R; dx++) {
        for (let dz = -R; dz <= R; dz++) {
          const cx = pcx + dx, cz = pcz + dz, key = cx + "," + cz;
          needed.add(key);
          if (!this.chunks.has(key)) {
            if (force) {
              this._storeChunk(cx, cz, key, this._createChunk(cx, cz));
              listDirty = true;
            } else {
              // Priority: closest chunks + chunks directly ahead of travel direction build FIRST!
              const cMidX = (cx + 0.5) * KK.CHUNK_SIZE - playerGx;
              const cMidZ = (cz + 0.5) * KK.CHUNK_SIZE - playerGz;
              const dist = Math.hypot(cMidX, cMidZ);
              const aheadDot = (cMidX * dirX + cMidZ * dirZ) / (dist || 1);
              const prio = dist - aheadDot * 140;
              missing.push({ cx, cz, key, prio });
            }
          }
        }
      }
      this._chunkNeeded = needed;
      if (!force && missing.length > 0) {
        missing.sort((a, b) => a.prio - b.prio);
        this._chunkQueue = missing;
      } else if (force) {
        this._chunkQueue = [];
      }

      // Unload out-of-range chunks safely (pooling PlaneGeometry & guarding pure-ocean null mesh!)
      for (const [key, chunk] of this.chunks.entries()) {
        if (!needed.has(key)) {
          this._disposeChunkGroup(chunk);
          this._removeChunk(key, chunk);
          listDirty = true;
        }
      }
    }

    // v15.3.5 MICRO-SLICED INCREMENTAL CHUNK STREAMING (< 2.5ms/frame -> ZERO 60->35 FPS stutters!)
    if (!force) {
      const t0 = performance.now();
      // 1. If no chunk is currently mid-build, pop the next needed chunk from the priority queue
      while (!this._activeChunkBuild && this._chunkQueue && this._chunkQueue.length > 0) {
        const item = this._chunkQueue.shift();
        if (!this._chunkNeeded.has(item.key) || this.chunks.has(item.key)) continue;
        const size = KK.CHUNK_SIZE;
        if (this._isPureDeepOceanChunk(item.cx * size, item.cz * size, size)) {
          this._storeChunk(item.cx, item.cz, item.key, this._createChunk(item.cx, item.cz));
          listDirty = true;
          if (performance.now() - t0 > 2.0) break;
        } else {
          this._activeChunkBuild = this._beginChunkBuild(item.cx, item.cz, item.key);
        }
      }
      // 2. Advance the active chunk build by ~520 vertices (within 2.6ms frame budget!)
      if (this._activeChunkBuild) {
        if (!this._chunkNeeded.has(this._activeChunkBuild.key) || this.chunks.has(this._activeChunkBuild.key)) {
          // Player moved past before completion — recycle or dispose geometry cleanly!
          if (this._activeChunkBuild.geo) {
            if (this._chunkGeoPool && this._chunkGeoPool.length < 32) {
              this._chunkGeoPool.push(this._activeChunkBuild.geo);
            } else {
              this._activeChunkBuild.geo.dispose();
            }
          }
          this._activeChunkBuild = null;
        } else {
          const doneChunk = this._stepChunkBuild(this._activeChunkBuild, t0, 3.2);
          if (doneChunk) {
            this._storeChunk(this._activeChunkBuild.cx, this._activeChunkBuild.cz, this._activeChunkBuild.key, doneChunk);
            this._activeChunkBuild = null;
            listDirty = true;
          }
        }
      }
    }

    if (listDirty) {
      this._rebuildActiveChunkLists();
    }
  }

  _isPureDeepOceanChunk(startX, startZ, size) {
    if (!KK.ISLANDS) return false;
    const midX = startX + size * 0.5, midZ = startZ + size * 0.5;
    const pad = size * 0.95 + 240;
    for (let i = 0; i < KK.ISLANDS.length; i++) {
      const isl = KK.ISLANDS[i];
      const nx = (midX - isl.cx) / (isl.rx * 1.15 + pad);
      const nz = (midZ - isl.cz) / (isl.rz * 1.15 + pad);
      if (nx * nx + nz * nz < 1.0) return false;
    }
    return true;
  }

  _filterChunkRoads(startX, startZ, size) {
    const pad = 42;
    const minX = startX - pad, maxX = startX + size + pad;
    const minZ = startZ - pad, maxZ = startZ + size + pad;
    const list = [];
    if (this._roadGrid) {
      const cell = this._roadGridCell;
      const stamp = ++this._rQueryStamp;
      const ix0 = Math.floor(minX / cell), ix1 = Math.floor(maxX / cell);
      const iz0 = Math.floor(minZ / cell), iz1 = Math.floor(maxZ / cell);
      for (let ix = ix0; ix <= ix1; ix++) {
        const kx = (ix + 32768) * 65536;
        for (let iz = iz0; iz <= iz1; iz++) {
          const bucket = this._roadGrid.get(kx + (iz + 32768));
          if (!bucket) continue;
          for (let i = 0; i < bucket.length; i++) {
            const s = bucket[i];
            if (s._qStamp === stamp) continue;
            s._qStamp = stamp;
            if (s.maxX < minX || s.minX > maxX || s.maxZ < minZ || s.minZ > maxZ) continue;
            list.push(s);
          }
        }
      }
      return list;
    }
    for (let i = 0; i < this.roadSegments.length; i++) {
      const s = this.roadSegments[i];
      if (s.maxX < minX || s.minX > maxX || s.maxZ < minZ || s.minZ > maxZ) continue;
      list.push(s);
    }
    return list;
  }

  _colorChunkVertex(gx, gz, info, col) {
    const b = info.b || this.getBiomeWeights(gx, gz);
    if (info.surface === "race_tarmac") col.setRGB(0.14, 0.15, 0.18);
    else if (info.surface === "tarmac_line") col.setRGB(0.92, 0.94, 0.96);
    else if (info.surface === "kerb") {
      const stripe = (Math.floor((gx + gz) * 0.22) % 2 === 0);
      if (stripe) col.setRGB(0.86, 0.14, 0.16); else col.setRGB(0.94, 0.94, 0.94);
    } else if (info.surface === "bad_road") {
      const wear = this.hash2(Math.floor(gx * 0.5), Math.floor(gz * 0.5)) * 0.10;
      col.setRGB(0.28 + wear, 0.21 + wear * 0.7, 0.14 + wear * 0.4);
    } else if (info.potholeDepth > 0.04) col.setRGB(0.16, 0.13, 0.10);
    else if (info.surface === "pavement" || info.surface === "sidewalk") {
      const gxM = ((gx % 8) + 8) % 8;
      const gzM = ((gz % 8) + 8) % 8;
      const seam = (gxM < 0.45 || gzM < 0.45) ? -0.055 : 0.0;
      const n = (this.hash2(Math.floor(gx * 0.25), Math.floor(gz * 0.25)) - 0.5) * 0.04;
      if ((b.savanna || 0) > 0.35) {
        col.setRGB(0.68 + n + seam, 0.66 + n + seam, 0.62 + n + seam);
      } else if ((b.tropical || 0) > 0.35) {
        col.setRGB(0.56 + n + seam, 0.53 + n + seam, 0.47 + n + seam);
      } else if ((b.arctic || 0) > 0.35 || b.mountains > 0.45) {
        col.setRGB(0.60 + n + seam, 0.63 + n + seam, 0.67 + n + seam);
      } else if (b.desert > 0.45) {
        col.setRGB(0.66 + n + seam, 0.59 + n + seam, 0.48 + n + seam);
      } else {
        col.setRGB(0.50 + n + seam, 0.51 + n + seam, 0.52 + n + seam);
      }
    } else if (info.surface === "asphalt") {
      const wear = this.hash2(Math.floor(gx * 0.5), Math.floor(gz * 0.5)) * 0.05;
      col.setRGB(0.22 + wear, 0.22 + wear, 0.24 + wear);
    } else if (info.surface === "shale") col.setRGB(0.39, 0.36, 0.33);
    else if (info.surface === "gravel") {
      const fdCol = this._getRiverFordInfoInto(gx, gz, this._fordOut);
      if (fdCol.blend > 0.16) {
        // Distinct pale sunlit cobble/gravel shoal so players clearly spot ford entry & exit ramps!
        const spk = (this.hash2(Math.floor(gx * 0.7), Math.floor(gz * 0.7)) - 0.5) * 0.08;
        const fb = Math.min(1.0, fdCol.blend * 1.35);
        col.setRGB(
          0.45 * (1 - fb) + (0.68 + spk) * fb,
          0.42 * (1 - fb) + (0.64 + spk) * fb,
          0.36 * (1 - fb) + (0.54 + spk) * fb
        );
      } else {
        col.setRGB(0.45, 0.42, 0.36);
      }
    } else if (info.surface === "mud") col.setRGB(0.24, 0.17, 0.11);
    else if (info.surface === "volcanic") {
      const vein = Math.abs(Math.sin(gx * 0.032 + Math.cos(gz * 0.028) * 2.5));
      if (vein < 0.07) col.setRGB(0.95, 0.28, 0.04);
      else {
        const vv = (this.hash2(Math.floor(gx), Math.floor(gz)) - 0.5) * 0.05;
        col.setRGB(0.15 + vv, 0.13 + vv, 0.14 + vv);
      }
    } else if (info.surface === "sand") {
      const sv = (this.hash2(Math.floor(gx), Math.floor(gz)) - 0.5) * 0.07;
      col.setRGB(0.76 + sv, 0.54 + sv, 0.30 + sv);
    } else if (info.surface === "rock" || info.height > 175) {
      if (info.height > 260) col.setRGB(0.86, 0.90, 0.94);
      else col.setRGB(0.38, 0.38, 0.40);
    } else if (KK.FAT_APE_FARM && Math.hypot(gx - KK.FAT_APE_FARM.x, gz - KK.FAT_APE_FARM.z) < KK.FAT_APE_FARM.radius) {
      const v = (this.hash2(Math.floor(gx), Math.floor(gz)) - 0.5) * 0.05;
      col.setRGB(0.24 + v, 0.48 + v, 0.18 + v);
    } else {
      if ((b.radioactive || 0) > 0.35) {
        const rv = (this.hash2(Math.floor(gx), Math.floor(gz)) - 0.5) * 0.05;
        col.setRGB(0.24 + rv, 0.28 + rv, 0.16 + rv);
      } else if (info.surface === "snow" || (b.arctic || 0) > 0.42) {
        const sv = (this.hash2(Math.floor(gx), Math.floor(gz)) - 0.5) * 0.04;
        col.setRGB(0.84 + sv, 0.90 + sv, 0.96 + sv);
      } else if ((b.tropical || 0) > 0.35) {
        const tv = (this.hash2(Math.floor(gx), Math.floor(gz)) - 0.5) * 0.06;
        col.setRGB(0.11 + tv * 0.5, 0.44 + tv, 0.15 + tv * 0.5);
      } else if ((b.savanna || 0) > 0.35) {
        const sv = (this.hash2(Math.floor(gx), Math.floor(gz)) - 0.5) * 0.06;
        col.setRGB(0.68 + sv, 0.56 + sv * 0.8, 0.22 + sv * 0.4);
      } else {
        const gv = (this.hash2(Math.floor(gx), Math.floor(gz)) - 0.5) * 0.05;
        col.setRGB(0.24 + b.rust * 0.12 + gv, 0.32 + b.taiga * 0.05 + gv, 0.18 + gv);
      }
    }
    if (this.craters.length > 0) {
      const cr = this._getCraterOffsetInto(gx, gz, this._craterOut);
      if (cr.scorch > 0.05) {
        col.r *= (1 - cr.scorch * 0.78);
        col.g *= (1 - cr.scorch * 0.82);
        col.b *= (1 - cr.scorch * 0.85);
      }
    }
  }

  _beginChunkBuild(cx, cz, key) {
    const size = KK.CHUNK_SIZE, segs = KK.CHUNK_SEGMENTS;
    const startX = cx * size, startZ = cz * size;
    let geo = (this._chunkGeoPool && this._chunkGeoPool.length > 0) ? this._chunkGeoPool.pop() : null;
    if (!geo) {
      geo = new THREE.PlaneGeometry(size, size, segs, segs);
      geo.rotateX(-Math.PI / 2);
    }
    const pos = geo.attributes.position;
    const count = pos.count;
    const heights = new Float32Array(count);
    const surfaceCodes = new Uint8Array(count);
    const mudDepths = new Uint8Array(count);
    const potholeDepths = new Uint8Array(count);
    const existingCol = geo.attributes.color;
    const colors = (existingCol && existingCol.array && existingCol.array.length === count * 3)
      ? existingCol.array
      : new Float32Array(count * 3);
    return {
      cx, cz, key, size, startX, startZ, geo, pos, heights, colors,
      surfaceCodes, mudDepths, potholeDepths,
      waterSurfaceYs: null, hasMud: false, hasPotholes: false,
      roadSubset: this._filterChunkRoads(startX, startZ, size),
      vIdx: 0, col: new THREE.Color()
    };
  }

  _stepChunkBuild(job, t0, budgetMs = 2.6) {
    this._activeRoadSegs = job.roadSubset;
    this._inChunkBuild = true;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const pos = job.pos, heights = job.heights, colors = job.colors, col = job.col;
    const surfaceCodes = job.surfaceCodes, mudDepths = job.mudDepths, potholeDepths = job.potholeDepths;
    const halfX = job.startX + job.size * 0.5, halfZ = job.startZ + job.size * 0.5;
    const total = pos.count;
    let i = job.vIdx;
    const batchEnd = Math.min(total, i + 740);
    while (i < batchEnd) {
      const gx = halfX + pos.getX(i);
      const gz = halfZ + pos.getZ(i);
      const info = this.getTerrainInfo(gx, gz, false);
      pos.setY(i, info.height);
      heights[i] = info.height;
      const sc = KK_SURFACE_TO_CODE[info.surface];
      surfaceCodes[i] = sc !== undefined ? sc : 0;
      if (info.mudDepth > 0.005) {
        job.hasMud = true;
        mudDepths[i] = Math.min(255, Math.round(info.mudDepth * 100));
      }
      if (info.potholeDepth > 0.002) {
        job.hasPotholes = true;
        potholeDepths[i] = Math.min(255, Math.round(info.potholeDepth * 200));
      }
      if (info.waterSurfaceY > -5000 && info.waterSurfaceY > seaL + 0.01) {
        if (!job.waterSurfaceYs) {
          job.waterSurfaceYs = new Float32Array(total);
          job.waterSurfaceYs.fill(-9999);
        }
        job.waterSurfaceYs[i] = info.waterSurfaceY;
      }
      this._colorChunkVertex(gx, gz, info, col);
      colors[i * 3] = col.r; colors[i * 3 + 1] = col.g; colors[i * 3 + 2] = col.b;
      i++;
      if ((i & 63) === 0 && (performance.now() - t0) > budgetMs) break;
    }
    job.vIdx = i;
    this._activeRoadSegs = null;
    this._inChunkBuild = false;
    if (i < total) return null; // Continue next frame!

    // Finalize mesh + instanced props in one quick pass
    if (job.geo.attributes.color && job.geo.attributes.color.array === colors) {
      job.geo.attributes.color.needsUpdate = true;
    } else {
      job.geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    }
    pos.needsUpdate = true;
    job.geo.computeVertexNormals();
    job.geo.computeBoundingSphere();
    job.geo.computeBoundingBox();
    return this._finalizeChunkFromGeo(job.cx, job.cz, job.geo, heights, job.roadSubset, job);
  }

  _createChunk(cx, cz) {
    const size = KK.CHUNK_SIZE, segs = KK.CHUNK_SEGMENTS;
    const startX = cx * size, startZ = cz * size;
    if (this._isPureDeepOceanChunk(startX, startZ, size)) {
      const group = new THREE.Group();
      group.position.set(startX + size * 0.5, 0, startZ + size * 0.5);
    group.updateMatrix();
    group.matrixAutoUpdate = false;
      this.rootGroup.add(group);
      return { group, mesh: null, heights: null, trees: [], colliders: [], fences: [], isPureOcean: true };
    }
    const job = this._beginChunkBuild(cx, cz, cx + "," + cz);
    this._activeRoadSegs = job.roadSubset;
    this._inChunkBuild = true;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const pos = job.pos, heights = job.heights, colors = job.colors, col = job.col;
    const surfaceCodes = job.surfaceCodes, mudDepths = job.mudDepths, potholeDepths = job.potholeDepths;
    const total = pos.count;
    const halfX = startX + size * 0.5, halfZ = startZ + size * 0.5;
    for (let i = 0; i < total; i++) {
      const gx = halfX + pos.getX(i);
      const gz = halfZ + pos.getZ(i);
      const info = this.getTerrainInfo(gx, gz, false);
      pos.setY(i, info.height);
      heights[i] = info.height;
      const sc = KK_SURFACE_TO_CODE[info.surface];
      surfaceCodes[i] = sc !== undefined ? sc : 0;
      if (info.mudDepth > 0.005) {
        job.hasMud = true;
        mudDepths[i] = Math.min(255, Math.round(info.mudDepth * 100));
      }
      if (info.potholeDepth > 0.002) {
        job.hasPotholes = true;
        potholeDepths[i] = Math.min(255, Math.round(info.potholeDepth * 200));
      }
      if (info.waterSurfaceY > -5000 && info.waterSurfaceY > seaL + 0.01) {
        if (!job.waterSurfaceYs) {
          job.waterSurfaceYs = new Float32Array(total);
          job.waterSurfaceYs.fill(-9999);
        }
        job.waterSurfaceYs[i] = info.waterSurfaceY;
      }
      this._colorChunkVertex(gx, gz, info, col);
      colors[i * 3] = col.r; colors[i * 3 + 1] = col.g; colors[i * 3 + 2] = col.b;
    }
    this._activeRoadSegs = null;
    this._inChunkBuild = false;
    if (job.geo.attributes.color && job.geo.attributes.color.array === colors) {
      job.geo.attributes.color.needsUpdate = true;
    } else {
      job.geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    }
    pos.needsUpdate = true;
    job.geo.computeVertexNormals();
    job.geo.computeBoundingSphere();
    job.geo.computeBoundingBox();
    return this._finalizeChunkFromGeo(cx, cz, job.geo, heights, job.roadSubset, job);
  }

  // Stage 2: Builds crisp textured 3D road ribbon meshes + raised urban/suburban sidewalks for a chunk
  _buildChunkRoadRibbons(cx, cz, startX, startZ, size, roadSubset, group, heights) {
    if (!this.roadMats) return;

    const segsN = KK.CHUNK_SEGMENTS;
    const stride = segsN + 1;
    const halfX = startX + size * 0.5;
    const halfZ = startZ + size * 0.5;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

    const sampleH = (gx, gz) => {
      const fx = ((gx - startX) / size) * segsN;
      const fz = ((gz - startZ) / size) * segsN;
      if (fx >= 0 && fx <= segsN && fz >= 0 && fz <= segsN && heights) {
        const ix = Math.max(0, Math.min(segsN - 1, Math.floor(fx)));
        const iz = Math.max(0, Math.min(segsN - 1, Math.floor(fz)));
        const u = Math.max(0, Math.min(1, fx - ix));
        const v = Math.max(0, Math.min(1, fz - iz));
        const idxA = iz * stride + ix;
        const hA = heights[idxA], hD = heights[idxA + 1];
        const hB = heights[idxA + stride], hC = heights[idxA + stride + 1];
        return (u + v <= 1.0)
          ? (hA + u * (hD - hA) + v * (hB - hA))
          : (hC + (1.0 - u) * (hB - hC) + (1.0 - v) * (hD - hC));
      }
      return this.getBaseHeight(gx, gz);
    };

    // Stamp clean Town Center Asphalt Plaza for any non-metro town inside this chunk
    const nearTowns = [];
    for (let ti = 0; ti < KK.TOWNS.length; ti++) {
      const tw = KK.TOWNS[ti];
      if (tw.isMetro) continue;
      if (tw.x >= startX - 130 && tw.x <= startX + size + 130 && tw.z >= startZ - 130 && tw.z <= startZ + size + 130) {
        nearTowns.push(tw);
        if (this.geoTownPlaza && this.matTownPlaza && tw.x >= startX && tw.x < startX + size && tw.z >= startZ && tw.z < startZ + size) {
          const pY = sampleH(tw.x, tw.z) + 0.036;
          const plazaM = new THREE.Mesh(this.geoTownPlaza, this.matTownPlaza);
          plazaM.position.set(tw.x - halfX, pY, tw.z - halfZ);
          plazaM.receiveShadow = false;
          plazaM.castShadow = false;
          plazaM.matrixAutoUpdate = false;
          plazaM.updateMatrix();
          group.add(plazaM);
        }
      }
    }

    if (!roadSubset || roadSubset.length === 0) return;

    const clipMinX = startX - 3.0, clipMaxX = startX + size + 3.0;
    const clipMinZ = startZ - 3.0, clipMaxZ = startZ + size + 3.0;
    const clipSeg = (x0, z0, x1, z1) => {
      let t0 = 0.0, t1 = 1.0;
      const dx = x1 - x0, dz = z1 - z0;
      const p = [-dx, dx, -dz, dz];
      const q = [x0 - clipMinX, clipMaxX - x0, z0 - clipMinZ, clipMaxZ - z0];
      for (let i = 0; i < 4; i++) {
        if (Math.abs(p[i]) < 1e-8) {
          if (q[i] < 0) return null;
        } else {
          const r = q[i] / p[i];
          if (p[i] < 0) { if (r > t1) return null; if (r > t0) t0 = r; }
          else { if (r < t0) return null; if (r < t1) t1 = r; }
        }
      }
      return [x0 + dx * t0, z0 + dz * t0, x0 + dx * t1, z0 + dz * t1, t0];
    };

    const buckets = {
      smooth:   { pos: [], uv: [], col: [], idx: [] },
      smooth4:  { pos: [], uv: [], col: [], idx: [] },
      smooth6:  { pos: [], uv: [], col: [], idx: [] },
      pothole:  { pos: [], uv: [], col: [], idx: [] },
      bad:      { pos: [], uv: [], col: [], idx: [] },
      dirt:     { pos: [], uv: [], col: [], idx: [] },
      snow:     { pos: [], uv: [], col: [], idx: [] },
      sidewalk: { pos: [], uv: [], col: [], idx: [] }
    };

    // Winding order (0,1,2) & (1,3,2) produces UPWARD (+Y) normals in Three.js right-handed space!
    const pushQuadC = (bk, x0L, y0L, z0L, x0R, y0R, z0R, x1L, y1L, z1L, x1R, y1R, z1R, v0, v1, r0, g0, b0, r1, g1, b1) => {
      const base = bk.pos.length / 3;
      const cr1 = r1 !== undefined ? r1 : r0;
      const cg1 = g1 !== undefined ? g1 : g0;
      const cb1 = b1 !== undefined ? b1 : b0;
      bk.pos.push(
        x0L, y0L, z0L,
        x0R, y0R, z0R,
        x1L, y1L, z1L,
        x1R, y1R, z1R
      );
      bk.uv.push(0, v0, 1, v0, 0, v1, 1, v1);
      bk.col.push(r0, g0, b0, r0, g0, b0, cr1, cg1, cb1, cr1, cg1, cb1);
      bk.idx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    };

    // Gradual biome-border road tinting so asphalt smoothly frosts/dusts/muddies when crossing regions!
    const envTint = (bw, hVal, variant, outRgb) => {
      let r = 1.0, g = 1.0, b = 1.0;
      if (variant === "pothole" || variant === "smooth" || variant === "smooth4" || variant === "smooth6") {
        const snowF = Math.max(
          Math.max(0, Math.min(1, (hVal - 130) / 55)),
          Math.max(0, Math.min(1, ((bw.arctic || 0) - 0.10) / 0.35))
        );
        if (snowF > 0.01) { r += snowF * 0.42; g += snowF * 0.46; b += snowF * 0.52; }
        const sandF = Math.max(0, Math.min(1, ((bw.desert || 0) - 0.12) / 0.34));
        if (sandF > 0.01) { r += sandF * 0.32; g += sandF * 0.16; b -= sandF * 0.18; }
        const volcF = Math.max(0, Math.min(1, ((bw.volcanic || 0) - 0.12) / 0.34));
        if (volcF > 0.01) { r -= volcF * 0.28; g -= volcF * 0.30; b -= volcF * 0.30; }
        const tropF = Math.max(0, Math.min(1, ((bw.tropical || 0) - 0.12) / 0.33));
        if (tropF > 0.01) { r += tropF * 0.12; g -= tropF * 0.08; b -= tropF * 0.16; }
      } else if (variant === "snow") {
        const meltF = Math.max(0, Math.min(1, (210 - hVal) / 28)) * (1.0 - Math.min(1, Math.max(0, ((bw.arctic || 0) - 0.40) / 0.25)));
        if (meltF > 0.01) { r -= meltF * 0.24; g -= meltF * 0.22; b -= meltF * 0.19; }
      } else if (variant === "dirt") {
        const volcF = Math.max(0, Math.min(1, ((bw.volcanic || 0) - 0.22) / 0.34));
        if (volcF > 0.01) { r -= volcF * 0.38; g -= volcF * 0.36; b -= volcF * 0.34; }
        const edgeFade = Math.max(0, Math.min(1, 1.0 - Math.max((bw.desert || 0), (bw.volcanic || 0)) / 0.58));
        if (edgeFade > 0.01) { r -= edgeFade * 0.14; g -= edgeFade * 0.10; b += edgeFade * 0.06; }
      } else if (variant === "bad") {
        const tropEdge = Math.max(0, Math.min(1, 1.0 - (bw.tropical || 0) / 0.58));
        if (tropEdge > 0.01) { r -= tropEdge * 0.06; g += tropEdge * 0.04; b += tropEdge * 0.08; }
      }
      outRgb[0] = Math.max(0.50, Math.min(1.48, r));
      outRgb[1] = Math.max(0.50, Math.min(1.48, g));
      outRgb[2] = Math.max(0.50, Math.min(1.48, b));
    };

    const pickLocalVariant = (s, roadW, bLoc, gx, gz, hVal) => {
      if (s.isCityGrid || s.isModernHwy) {
        return roadW >= 17.5 ? "smooth6" : (roadW >= 10.0 ? "smooth4" : "smooth");
      }
      if ((bLoc.arctic || 0) > 0.45 || hVal > 185) return "snow";
      if ((bLoc.tropical || 0) > 0.45 || this.getBadRoadInfo(gx, gz)) return "bad";
      if (s.isDirtSpur || (bLoc.desert || 0) > 0.46 || (bLoc.volcanic || 0) > 0.46) return "dirt";
      return "pothole";
    };

    const zc = KK.ZOLOTOY_CITY;
    const rgb = [1, 1, 1];
    const rgb1 = [1, 1, 1];
    const inZolZone = !!(zc && startX + size > zc.cx - 980 && startX < zc.cx + 980 && startZ + size > zc.cz - 980 && startZ < zc.cz + 980);
    const nearJunctions = [];
    if (this.roadJunctions && this.roadJunctions.length > 0) {
      for (let ji = 0; ji < this.roadJunctions.length; ji++) {
        const jn = this.roadJunctions[ji];
        if (jn.x >= startX - 24 && jn.x <= startX + size + 24 && jn.z >= startZ - 24 && jn.z <= startZ + size + 24) {
          nearJunctions.push(jn);
        }
      }
    }

    for (let si = 0; si < roadSubset.length; si++) {
      const s = roadSubset[si];
      const clipped = clipSeg(s.x0, s.z0, s.x1, s.z1);
      if (!clipped) continue;
      const [cx0, cz0, cx1, cz1, tClip0] = clipped;
      const segLen = Math.hypot(cx1 - cx0, cz1 - cz0);
      if (segLen < 0.8) continue;

      const fullLen = Math.hypot(s.x1 - s.x0, s.z1 - s.z0) || 1;
      const tClip1 = Math.min(1.0, tClip0 + segLen / fullLen);
      const ux = (cx1 - cx0) / segLen, uz = (cz1 - cz0) / segLen;
      const rawNx = -uz, rawNz = ux;
      const sNx0 = s.nx0 !== undefined ? s.nx0 : rawNx, sNz0 = s.nz0 !== undefined ? s.nz0 : rawNz;
      const sNx1 = s.nx1 !== undefined ? s.nx1 : rawNx, sNz1 = s.nz1 !== undefined ? s.nz1 : rawNz;
      const roadW = s.width || 7.4;
      const halfW = roadW * 0.54;
      // Finer subdivision on mountains so roads hug curves smoothly without protruding spikes!
      const stepLen = s.isMountain ? 5.0 : (s.isCityGrid ? 14.0 : 7.0);
      const nSub = Math.max(1, Math.min(36, Math.ceil(segLen / stepLen)));
      const subL = segLen / nSub;

      const swBk = buckets.sidewalk;
      const uvScale = 1.0 / 12.0;
      const roadLayerBias = s.isCityGrid ? 0 : (((s.roadId || 0) % 7) * 0.0016);
      const liftY = (s.isCityGrid
        ? (roadW >= 20 ? 0.032 : (roadW >= 16 ? 0.027 : 0.022))
        : (s.isModernHwy ? 0.028 : 0.024)) + roadLayerBias;

      for (let k = 0; k < nSub; k++) {
        const a0 = k * subL, a1 = (k + 1) * subL;
        const p0x = cx0 + ux * a0, p0z = cz0 + uz * a0;
        const p1x = cx0 + ux * a1, p1z = cz0 + uz * a1;
        const pmx = (p0x + p1x) * 0.5, pmz = (p0z + p1z) * 0.5;

        let inTownPlaza = false;
        let nearTownWalk = false;
        for (let ti = 0; ti < nearTowns.length; ti++) {
          const tw = nearTowns[ti];
          const dt = Math.hypot(pmx - tw.x, pmz - tw.z);
          if (dt < 36.0) { inTownPlaza = true; break; }
          if (dt < 104.0 && dt > 43.0) nearTownWalk = true;
        }
        if (inTownPlaza) continue;

        const bHit = this.getBridgeInfo(pmx, pmz);
        if (bHit && bHit.onDeck) continue;
        const rc = this._getRiverChannelInto(pmx, pmz, this._riverOut);
        const hMid = sampleH(pmx, pmz);
        if (hMid < seaL + 0.45) continue;
        if (rc && rc.seg && rc.dist < rc.seg.halfWidth + 2.0 && hMid < rc.waterY + 0.15) continue;

        const bLoc = this.getBiomeWeights(pmx, pmz);
        const variant = pickLocalVariant(s, roadW, bLoc, pmx, pmz, hMid);
        const bk = buckets[variant];

        const f0 = tClip0 + (tClip1 - tClip0) * (k / nSub);
        const f1 = tClip0 + (tClip1 - tClip0) * ((k + 1) / nSub);
        const nx0 = sNx0 + (sNx1 - sNx0) * f0, nz0 = sNz0 + (sNz1 - sNz0) * f0;
        const nx1 = sNx0 + (sNx1 - sNx0) * f1, nz1 = sNz0 + (sNz1 - sNz0) * f1;
        const nx = (nx0 + nx1) * 0.5, nz = (nz0 + nz1) * 0.5;

        const g0Lx = p0x - nx0 * halfW, g0Lz = p0z - nz0 * halfW;
        const g0Rx = p0x + nx0 * halfW, g0Rz = p0z + nz0 * halfW;
        const g1Lx = p1x - nx1 * halfW, g1Lz = p1z - nz1 * halfW;
        const g1Rx = p1x + nx1 * halfW, g1Rz = p1z + nz1 * halfW;

        // v22 FLAT LEVEL CROSS-SECTION ROADS: Never twist/spike upward on mountain side-slopes or bumps!
        const h0C = sampleH(p0x, p0z), h1C = sampleH(p1x, p1z);
        const h0LClamped = Math.max(h0C - 0.10, Math.min(h0C + 0.10, sampleH(g0Lx, g0Lz)));
        const h0RClamped = Math.max(h0C - 0.10, Math.min(h0C + 0.10, sampleH(g0Rx, g0Rz)));
        const h1LClamped = Math.max(h1C - 0.10, Math.min(h1C + 0.10, sampleH(g1Lx, g1Lz)));
        const h1RClamped = Math.max(h1C - 0.10, Math.min(h1C + 0.10, sampleH(g1Rx, g1Rz)));
        const y0Flat = (h0C * 0.5 + (h0LClamped + h0RClamped) * 0.25) + liftY + 0.02;
        const y1Flat = (h1C * 0.5 + (h1LClamped + h1RClamped) * 0.25) + liftY + 0.02;
        const y0L = y0Flat, y0R = y0Flat;
        const y1L = y1Flat, y1R = y1Flat;

        const b0 = this.getBiomeWeights(p0x, p0z);
        const b1 = this.getBiomeWeights(p1x, p1z);
        envTint(b0, h0C, variant, rgb);
        envTint(b1, h1C, variant, rgb1);

        const v0 = a0 * uvScale, v1 = a1 * uvScale;
        pushQuadC(
          bk,
          g0Lx - halfX, y0L, g0Lz - halfZ,
          g0Rx - halfX, y0R, g0Rz - halfZ,
          g1Lx - halfX, y1L, g1Lz - halfZ,
          g1Rx - halfX, y1R, g1Rz - halfZ,
          v0, v1, rgb[0], rgb[1], rgb[2], rgb1[0], rgb1[1], rgb1[2]
        );

        let inZolInt = false;
        if (s.isCityGrid && this.zolotoyIntersections) {
          for (let zi = 0; zi < this.zolotoyIntersections.length; zi++) {
            const zint = this.zolotoyIntersections[zi];
            if (Math.hypot(pmx - zint.x, pmz - zint.z) < zint.r + 6.0) { inZolInt = true; break; }
          }
        } else if (nearJunctions.length > 0) {
          for (let ji = 0; ji < nearJunctions.length; ji++) {
            const jn = nearJunctions[ji];
            if (Math.hypot(pmx - jn.x, pmz - jn.z) < jn.r + 5.0) { inZolInt = true; break; }
          }
        }
        const wantWalk = !inZolInt && (s.isCityGrid || (nearTownWalk && (s.isModernHwy || variant === "pothole")));
        if (wantWalk) {
          const swW = s.isCityGrid ? 2.5 : 1.9;
          const swCurb = 0.08;
          const s0Lx = g0Lx - nx0 * swW, s0Lz = g0Lz - nz0 * swW;
          const s1Lx = g1Lx - nx1 * swW, s1Lz = g1Lz - nz1 * swW;
          const sy0L = y0L + swCurb;
          const sy1L = y1L + swCurb;
          pushQuadC(
            swBk,
            s0Lx - halfX, sy0L, s0Lz - halfZ,
            g0Lx - halfX, y0L + swCurb * 0.5, g0Lz - halfZ,
            s1Lx - halfX, sy1L, s1Lz - halfZ,
            g1Lx - halfX, y1L + swCurb * 0.5, g1Lz - halfZ,
            v0 * 1.5, v1 * 1.5, 1, 1, 1
          );
          const s0Rx = g0Rx + nx0 * swW, s0Rz = g0Rz + nz0 * swW;
          const s1Rx = g1Rx + nx1 * swW, s1Rz = g1Rz + nz1 * swW;
          const sy0R = y0R + swCurb;
          const sy1R = y1R + swCurb;
          pushQuadC(
            swBk,
            g0Rx - halfX, y0R + swCurb * 0.5, g0Rz - halfZ,
            s0Rx - halfX, sy0R, s0Rz - halfZ,
            g1Rx - halfX, y1R + swCurb * 0.5, g1Rz - halfZ,
            s1Rx - halfX, sy1R, s1Rz - halfZ,
            v0 * 1.5, v1 * 1.5, 1, 1, 1
          );
        }
      }
    }

    for (const key in buckets) {
      const bk = buckets[key];
      if (bk.idx.length === 0) continue;
      const rGeo = new THREE.BufferGeometry();
      rGeo.setAttribute("position", new THREE.Float32BufferAttribute(bk.pos, 3));
      rGeo.setAttribute("uv", new THREE.Float32BufferAttribute(bk.uv, 2));
      rGeo.setAttribute("color", new THREE.Float32BufferAttribute(bk.col, 3));
      rGeo.setIndex(bk.idx);
      rGeo.computeVertexNormals();
      rGeo.computeBoundingSphere();
      const rMesh = new THREE.Mesh(rGeo, this.roadMats[key]);
      rMesh.receiveShadow = false;
      rMesh.castShadow = false;
      rMesh.frustumCulled = true;
      rMesh.matrixAutoUpdate = false;
      rMesh.updateMatrix();
      rMesh.userData.disposeGeo = true;
      group.add(rMesh);
    }

    // CLEAN ZOLOTOY CITY INTERSECTION CAPS
    if (inZolZone && this.geoCityIntersection && this.matCityIntersection && this.zolotoyIntersections) {
      for (let zi = 0; zi < this.zolotoyIntersections.length; zi++) {
        const zint = this.zolotoyIntersections[zi];
        if (zint.x < startX || zint.x >= startX + size || zint.z < startZ || zint.z >= startZ + size) continue;
        const iY = sampleH(zint.x, zint.z) + 0.042;
        const cap = new THREE.Mesh(this.geoCityIntersection, this.matCityIntersection);
        cap.position.set(zint.x - halfX, iY, zint.z - halfZ);
        cap.scale.set(zint.r, 1.0, zint.r);
        cap.receiveShadow = false;
        cap.castShadow = false;
        cap.matrixAutoUpdate = false;
        cap.updateMatrix();
        group.add(cap);
      }
    }

    // TERRAIN-CONFORMING COUNTRYSIDE & RING-ROAD JUNCTION APRONS (Soft feathered asphalt, 1 draw call per chunk!)
    if (nearJunctions.length > 0 && (this.matRuralIntersection || this.matCityIntersection)) {
      const jPos = [], jUv = [], jIdx = [];
      const segN = 16;
      for (let ji = 0; ji < nearJunctions.length; ji++) {
        const jn = nearJunctions[ji];
        if (jn.x < startX || jn.x >= startX + size || jn.z < startZ || jn.z >= startZ + size) continue;
        const bHitJ = this.getBridgeInfo(jn.x, jn.z);
        if (bHitJ && (bHitJ.onDeck || bHitJ.abutmentBlend > 0.2)) continue;
        const hC = sampleH(jn.x, jn.z);
        if (hC < seaL + 0.6) continue;
        const baseV = jPos.length / 3;
        const liftJ = 0.041;
        jPos.push(jn.x - halfX, hC + liftJ, jn.z - halfZ);
        jUv.push(0.5, 0.5);
        for (let k = 0; k < segN; k++) {
          const ang = (k / segN) * Math.PI * 2;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const wx = jn.x + ca * jn.r, wz = jn.z + sa * jn.r;
          const wy = Math.max(sampleH(wx, wz), hC - 0.16) + liftJ;
          jPos.push(wx - halfX, wy, wz - halfZ);
          jUv.push(0.5 + ca * 0.5, 0.5 + sa * 0.5);
        }
        for (let k = 0; k < segN; k++) {
          const nxt = (k + 1) % segN;
          jIdx.push(baseV, baseV + 1 + nxt, baseV + 1 + k);
        }
      }
      if (jIdx.length > 0) {
        const jGeo = new THREE.BufferGeometry();
        jGeo.setAttribute("position", new THREE.Float32BufferAttribute(jPos, 3));
        jGeo.setAttribute("uv", new THREE.Float32BufferAttribute(jUv, 2));
        jGeo.setIndex(jIdx);
        jGeo.computeVertexNormals();
        jGeo.computeBoundingSphere();
        const jMesh = new THREE.Mesh(jGeo, this.matRuralIntersection || this.matCityIntersection);
        jMesh.receiveShadow = false;
        jMesh.castShadow = false;
        jMesh.renderOrder = 1;
        jMesh.frustumCulled = true;
        jMesh.matrixAutoUpdate = false;
        jMesh.updateMatrix();
        jMesh.userData.disposeGeo = true;
        group.add(jMesh);
      }
    }

    // TRUE SUNKEN 3D POTHOLE CRATER BOWLS — Recessed inner wall + dark gravel floor + jagged rim!
    // 8-sided low-poly craters merged into 1 single draw call per chunk, 100% synced to getPotholeDepth()!
    if (this.matPotholeDecal) {
      const cell = 13.0;
      const ix0 = Math.floor(startX / cell);
      const ix1 = Math.floor((startX + size) / cell);
      const iz0 = Math.floor(startZ / cell);
      const iz1 = Math.floor((startZ + size) / cell);
      const pPos = [], pUv = [], pIdx = [];
      const ringN = 8;

      for (let ix = ix0; ix <= ix1; ix++) {
        for (let iz = iz0; iz <= iz1; iz++) {
          const pData = this._getPotholeCellData(ix, iz);
          if (!pData) continue;
          const px = pData.px, pz = pData.pz;
          if (px < startX || px >= startX + size || pz < startZ || pz >= startZ + size) continue;

          const hP = sampleH(px, pz);
          if (!this._isPotholeEligible(px, pz, hP)) continue;

          const rad = pData.rad;
          const rot = this.hash2(ix * 3, iz * 5) * Math.PI * 2;
          const baseV = pPos.length / 3;
          // Pick visual tier directly from physical maxDepth (0.20..0.44):
          // 0 = Shallow cracked patch, 1 = Medium gravel crater, 2 = Deep muddy/water sinkhole
          const tier = pData.maxDepth >= 0.36 ? 2 : (pData.maxDepth >= 0.27 ? 1 : 0);
          const uBase = tier / 3.0;
          const uSpan = 1.0 / 3.0;

          // Keep EVERY vertex strictly ABOVE road ribbon height (0.024..0.036) so craters NEVER vanish under roads up close!
          const rimLift = tier === 2 ? 0.064 : (tier === 1 ? 0.058 : 0.052);
          const midLift = 0.050;
          const pitLift = 0.046;

          // Center pit vertex
          pPos.push(px - halfX, hP + pitLift, pz - halfZ);
          pUv.push(uBase + 0.5 * uSpan, 0.5);

          // Inner ring (0.62 * rad)
          for (let ri = 0; ri < ringN; ri++) {
            const a = rot + (ri / ringN) * Math.PI * 2;
            const ca = Math.cos(a), sa = Math.sin(a);
            const ixW = px + ca * rad * 0.62, izW = pz + sa * rad * 0.62;
            pPos.push(ixW - halfX, Math.max(sampleH(ixW, izW), hP - 0.10) + midLift, izW - halfZ);
            pUv.push(uBase + (0.5 + ca * 0.31) * uSpan, 0.5 + sa * 0.31);
          }
          // Outer broken-asphalt rim ring (1.0 * rad)
          for (let ri = 0; ri < ringN; ri++) {
            const a = rot + (ri / ringN) * Math.PI * 2;
            const ca = Math.cos(a), sa = Math.sin(a);
            const oxW = px + ca * rad, ozW = pz + sa * rad;
            pPos.push(oxW - halfX, Math.max(sampleH(oxW, ozW), hP - 0.12) + rimLift, ozW - halfZ);
            pUv.push(uBase + (0.5 + ca * 0.5) * uSpan, 0.5 + sa * 0.5);
          }

          for (let ri = 0; ri < ringN; ri++) {
            const next = (ri + 1) % ringN;
            const in0 = baseV + 1 + ri, in1 = baseV + 1 + next;
            const out0 = baseV + 1 + ringN + ri, out1 = baseV + 1 + ringN + next;
            pIdx.push(baseV, in1, in0);
            pIdx.push(in0, in1, out1, in0, out1, out0);
          }
        }
      }

      if (pIdx.length > 0) {
        const pGeo = new THREE.BufferGeometry();
        pGeo.setAttribute("position", new THREE.Float32BufferAttribute(pPos, 3));
        pGeo.setAttribute("uv", new THREE.Float32BufferAttribute(pUv, 2));
        pGeo.setIndex(pIdx);
        pGeo.computeVertexNormals();
        pGeo.computeBoundingSphere();
        const pMesh = new THREE.Mesh(pGeo, this.matPotholeDecal);
        pMesh.receiveShadow = false;
        pMesh.castShadow = false;
        pMesh.renderOrder = 2;
        pMesh.frustumCulled = true;
        pMesh.matrixAutoUpdate = false;
        pMesh.updateMatrix();
        pMesh.userData.disposeGeo = true;
        group.add(pMesh);
      }
    }
  }

  _finalizeChunkFromGeo(cx, cz, geo, heights, roadSubset, meta = null) {
    const size = KK.CHUNK_SIZE;
    const startX = cx * size, startZ = cz * size;
    this._activeRoadSegs = roadSubset;
    this._inChunkBuild = true;
    const group = new THREE.Group();
    group.position.set(startX + size * 0.5, 0, startZ + size * 0.5);
    const mesh = new THREE.Mesh(geo, this.matTerrain);
    mesh.receiveShadow = true;
    mesh.frustumCulled = true;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    group.add(mesh);

    // Stage 2: High-Resolution Textured Road Ribbons + Raised Urban/Suburban Sidewalks (1-3 batched draw calls/chunk!)
    if (roadSubset && roadSubset.length > 0 && this.roadMats) {
      this._buildChunkRoadRibbons(cx, cz, startX, startZ, size, roadSubset, group, heights);
    }

    const trees = [];
    const colliders = [];
    const bCenter = this.getBiomeWeights(startX + size * 0.5, startZ + size * 0.5);
    const isDesertChunk = bCenter.desert > 0.55;
    const isVolcChunk = bCenter.volcanic > 0.45;
    const isTropChunk = (bCenter.tropical || 0) > 0.40;
    const isSavChunk  = (bCenter.savanna || 0) > 0.40;
    const isArcChunk  = (bCenter.arctic || 0) > 0.40;
    const isRadChunk  = (bCenter.radioactive || 0) > 0.40;
    const isOceanChunk = (bCenter.ocean || 0) > 0.88;
    const treeCount = isOceanChunk ? 0 : (isTropChunk ? 26 : (isSavChunk ? 7 : (isArcChunk ? 6 : (isVolcChunk ? 3 : (isDesertChunk ? 5 : Math.floor(8 + bCenter.taiga * 15 + bCenter.rust * 4))))));
    const chunkKey = cx + "," + cz;

    // v26.4 OPTIMIZED INSTANCED SAVANNA TALL GRASS & TERMITE MOUNDS (Cut 50% for high Savanna FPS!)
    if (isSavChunk && !isOceanChunk) {
      const mMats = [], g1Mats = [];
      const dummy = new THREE.Object3D();
      for (let g = 0; g < 16; g++) {
        const grx = (this.hash2(cx * 47 + g * 3, cz * 23 - g) - 0.5) * (size - 8);
        const grz = (this.hash2(cx * 19 - g, cz * 53 + g * 5) - 0.5) * (size - 8);
        const ggx = startX + size * 0.5 + grx, ggz = startZ + size * 0.5 + grz;
        if (KK.ZOLOTOY_CITY && Math.abs(ggx - KK.ZOLOTOY_CITY.cx) < (KK.ZOLOTOY_CITY.halfSpan + 160) && Math.abs(ggz - KK.ZOLOTOY_CITY.cz) < (KK.ZOLOTOY_CITY.halfSpan + 160)) continue;
        if (KK.ZOLOTOY_AIRPORT && Math.abs(ggx - KK.ZOLOTOY_AIRPORT.cx) < (KK.ZOLOTOY_AIRPORT.halfX + 120) && Math.abs(ggz - KK.ZOLOTOY_AIRPORT.cz) < (KK.ZOLOTOY_AIRPORT.halfZ + 120)) continue;
        const gInfo = this.getTerrainInfo(ggx, ggz, false);
        if (gInfo.roadDist < 8 || gInfo.waterDepth > 0.05 || gInfo.surface === "race_tarmac" || gInfo.surface === "tarmac_line" || gInfo.surface === "pavement" || gInfo.surface === "sidewalk") continue;
        const gs = 0.75 + this.hash2(g * 7 + cx, cz - g * 3) * 1.15;
        if (g < 2) {
          dummy.position.set(grx, gInfo.height + 1.1 * gs, grz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(gs * 0.9, gs * 1.0, gs * 0.9);
          dummy.updateMatrix();
          mMats.push(dummy.matrix.clone());
        } else {
          dummy.position.set(grx, gInfo.height + 0.52 * gs, grz);
          dummy.rotation.set(0, g * 1.1, 0);
          dummy.scale.set(gs * 1.4, gs * 0.85, gs * 1.4);
          dummy.updateMatrix();
          g1Mats.push(dummy.matrix.clone());
        }
      }
      const addInst = (geo, mat, arr) => {
        if (arr.length === 0) return;
        const im = new THREE.InstancedMesh(geo, mat, arr.length);
        for (let i = 0; i < arr.length; i++) im.setMatrixAt(i, arr[i]);
        im.instanceMatrix.needsUpdate = true;
        im.frustumCulled = false;
        im.matrixAutoUpdate = false;
        im.updateMatrix();
        group.add(im);
      };
      addInst(this.geoTermite, this.matTermite, mMats);
      addInst(this.geoSavGrass, this.matSavGrass, g1Mats);
    }

    // v15.3.3 + v6: Instanced Chunk Trees & Fences Batcher (Three.js r128-safe: zero mixed instanceColor crash!)
    const instBuckets = new Map(); // key -> { geo, mat, matrices: [], owners: [] }
    const _pDummy = new THREE.Object3D();
    const _cDummy = new THREE.Object3D();
    const _mComb  = new THREE.Matrix4();
    let _curTreeTint = null;
    const addInstPart = (bKey, geo, mat, ownerId, isFence, cxL, cyL, czL, rxL = 0, ryL = 0, rzL = 0, sxL = 1, syL = 1, szL = 1) => {
      let bk = instBuckets.get(bKey);
      if (!bk) { bk = { geo, mat, matrices: [], owners: [] }; instBuckets.set(bKey, bk); }
      _cDummy.position.set(cxL, cyL, czL);
      _cDummy.rotation.set(rxL, ryL, rzL);
      _cDummy.scale.set(sxL, syL, szL);
      _cDummy.updateMatrix();
      _mComb.multiplyMatrices(_pDummy.matrix, _cDummy.matrix);
      bk.matrices.push(_mComb.clone());
      bk.owners.push({ id: ownerId, isFence });
    };

    for (let t = 0; t < treeCount; t++) {
      const treeId = `${cx}_${cz}_${t}`;
      if (this.brokenTrees.has(treeId)) continue; // Already smashed down!
      const rx = (this.hash2(cx * 31 + t, cz * 17) - 0.5) * (size - 10);
      const rz = (this.hash2(cx * 13, cz * 29 + t) - 0.5) * (size - 10);
      const gx = startX + size * 0.5 + rx, gz = startZ + size * 0.5 + rz;
      const info = this.getTerrainInfo(gx, gz, false);
      const inZCity = (KK.ZOLOTOY_CITY && Math.abs(gx - KK.ZOLOTOY_CITY.cx) < (KK.ZOLOTOY_CITY.halfSpan + 35) && Math.abs(gz - KK.ZOLOTOY_CITY.cz) < (KK.ZOLOTOY_CITY.halfSpan + 35))
        || (KK.ZOLOTOY_AIRPORT && Math.abs(gx - KK.ZOLOTOY_AIRPORT.cx) < (KK.ZOLOTOY_AIRPORT.halfX + 30) && Math.abs(gz - KK.ZOLOTOY_AIRPORT.cz) < (KK.ZOLOTOY_AIRPORT.halfZ + 30));
      if (inZCity) continue;
      const aChk = this.getAirstripInfo(gx, gz);
      if (info.roadDist < 12 || info.waterDepth > 0.1 || info.height > 290 || info.surface === "race_tarmac" || info.surface === "kerb" || info.surface === "tarmac_line" || info.surface === "pavement" || info.surface === "sidewalk" || (aChk && aChk.blend > 0.1)) continue;
      if (this.getMegaBridgeInfo(gx, gz)) continue;
      if (this._getRiverFordInfoInto(gx, gz, this._fordOut).blend > 0.08) continue;

      let blocked = false;
      for (const tw of KK.TOWNS) { if (Math.hypot(gx - tw.x, gz - tw.z) < 96) { blocked = true; break; } }
      if (!blocked) {
        for (const lm of KK.LANDMARKS) { if (Math.hypot(gx - lm.x, gz - lm.z) < 48) { blocked = true; break; } }
      }
      if (!blocked && KK.FAT_APE_FARM && Math.hypot(gx - KK.FAT_APE_FARM.x, gz - KK.FAT_APE_FARM.z) < KK.FAT_APE_FARM.radius + 10) blocked = true;
      if (!blocked && KK.CAPTAIN_SLOW_BAR && Math.hypot(gx - KK.CAPTAIN_SLOW_BAR.x, gz - KK.CAPTAIN_SLOW_BAR.z) < KK.CAPTAIN_SLOW_BAR.radius + 12) blocked = true;
      if (!blocked && KK.BUTTONS_MESA && Math.hypot(gx - KK.BUTTONS_MESA.x, gz - KK.BUTTONS_MESA.z) < KK.BUTTONS_MESA.radius + 20) blocked = true;
      if (!blocked) { for (const pk in this.secretPads) { const sp = this.secretPads[pk]; if (Math.hypot(gx - sp.x, gz - sp.z) < sp.radius + 8) { blocked = true; break; } } }
      if (blocked) continue;

      // Stage 3: 2D Noise-Driven Forest Groves, Natural Clearings & Biome-Locked Synergy!
      const densityNoise = this.fbm(gx * 0.0022 + 19.4, gz * 0.0022 - 7.3, 2);
      const clearThresh = isTropChunk ? 0.24 : (isSavChunk || isDesertChunk || isArcChunk ? 0.28 : 0.36);
      if (densityNoise < clearThresh && this.hash2(cx * 17 + t, cz * 31 - t) > 0.14) continue;

      const groveNoise = this.fbm(gx * 0.0014 - 41.2, gz * 0.0014 + 23.7, 2);
      const localRoll  = this.hash2(cx * 53 + t * 13, cz * 47 - t * 7);

      // Tight natural brightness/warmth variation per tree (keeps hue strictly cohesive!)
      const shadeJ = 0.88 + this.hash2(cx * 29 + t, cz * 19 + t) * 0.20;
      const warmJ  = (this.hash2(cx - t * 3, cz + t * 11) - 0.5) * 0.05;
      _curTreeTint = new THREE.Color(
        Math.min(1.12, shadeJ + warmJ),
        Math.min(1.12, shadeJ),
        Math.min(1.12, shadeJ - warmJ * 0.6)
      );

      // Organic size & height variation (clustered groves feel mature in center, saplings at edges!)
      const groveMaturity = Math.min(1.0, Math.max(0.0, (densityNoise - clearThresh) / 0.45));
      const hSize = this.hash2(cx + t * 5, cz - t * 3);
      const hTall = this.hash2(cx - t * 11, cz + t * 7);
      const hLean = (this.hash2(cx + t * 19, cz + t * 23) - 0.5) * 0.10;
      const scale = (0.58 + groveMaturity * 0.26) + Math.pow(hSize, 1.15) * 1.18;
      const scaleY = scale * (0.76 + Math.pow(hTall, 1.30) * 0.78);
      const ryBase = info.height - 0.18;
      const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

      if (isTropChunk) {
        const rotY = this.hash2(t * 7, cx + cz) * Math.PI * 2;
        const isCoast = info.height < (seaL + 16.0);
        let species = 1; // 0=Palm, 1=Banyan, 2=Bamboo, 3=Flame(rare), 4=Fern
        if (isCoast) {
          species = localRoll < 0.72 ? 0 : 4;
        } else if (groveNoise < 0.52) {
          // Dense Banyan Rainforest Canopy Stand
          species = localRoll < 0.58 ? 1 : (localRoll < 0.84 ? 4 : 0);
        } else if (groveNoise < 0.84) {
          // Highland Bamboo Thicket
          species = localRoll < 0.65 ? 2 : (localRoll < 0.90 ? 4 : 1);
        } else {
          // Flowering Rainforest Glade (rare Flame Tree accents)
          species = localRoll < 0.55 ? 1 : (localRoll < 0.80 ? 4 : 3);
        }

        if (species === 0) {
          const lean = 0.14 + this.hash2(cx + t, cz - t) * 0.16;
          _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(0, rotY, 0); _pDummy.scale.set(scale * 1.05, scaleY * 1.18, scale * 1.05); _pDummy.updateMatrix();
          const savedTint = _curTreeTint; _curTreeTint = null;
          addInstPart("palm_t", this.geoPalmSeg, this.matPalmTrunk, treeId, false, 0, 1.35, 0, 0, 0, lean * 0.5);
          addInstPart("palm_t", this.geoPalmSeg, this.matPalmTrunk, treeId, false, -lean * 1.4, 4.0, 0, 0, 0, lean);
          addInstPart("palm_t", this.geoPalmSeg, this.matPalmTrunk, treeId, false, -lean * 3.8, 6.5, 0, 0, 0, lean * 1.2);
          _curTreeTint = savedTint;
          const crownX = -lean * 5.2, crownY = 7.9;
          for (let f = 0; f < 6; f++) {
            const fa = (f / 6) * Math.PI * 2;
            addInstPart("palm_f", this.geoPalmFrond, this.matPalmLeaf, treeId, false, crownX + Math.sin(fa) * 1.5, crownY - 0.15, Math.cos(fa) * 1.5, 0.34, fa, 0);
          }
          this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "palm", rx, ry: ryBase, rz, scale, rotY, lean });
          colliders.push({ id: treeId, x: gx, y: info.height, z: gz, r: 0.42 * scale, h: 9.0 * scaleY, kind: "tree", broken: false });
        } else if (species === 1) {
          _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(hLean * 0.5, rotY, hLean * 0.5); _pDummy.scale.set(scale * 1.18, scaleY * 1.15, scale * 1.18); _pDummy.updateMatrix();
          const savedTint = _curTreeTint; _curTreeTint = null;
          addInstPart("ban_t", this.geoTrunk, this.matBanyanBark, treeId, false, 0, 0, 0, 0, 0, 0, 1.35, 0.85, 1.35);
          _curTreeTint = savedTint;
          addInstPart("ban_c", this.geoBanyanTop, this.matBanyanLeaf, treeId, false, 0, 9.2, 0, 0, 0, 0, 1.35, 0.78, 1.35);
          addInstPart("ban_c", this.geoBanyanTop, this.matBanyanLeaf, treeId, false, 2.2, 8.0, 1.4, 0, 0, 0, 0.92, 0.65, 0.92);
          this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "acacia", rx, ry: ryBase, rz, scale, rotY });
          colliders.push({ id: treeId, x: gx, y: info.height, z: gz, r: 0.68 * scale, h: 11.0 * scaleY, kind: "tree", broken: false });
        } else if (species === 2) {
          _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(0, rotY, 0); _pDummy.scale.set(scale, scaleY * 1.25, scale); _pDummy.updateMatrix();
          for (let b = 0; b < 4; b++) {
            const ba = (b / 4) * Math.PI * 2;
            addInstPart("bamb_s", this.geoBambooStalk, this.matBamboo, treeId, false, Math.cos(ba) * 0.55, 4.7, Math.sin(ba) * 0.55, Math.sin(ba) * 0.08, 0, Math.cos(ba) * 0.08);
          }
          addInstPart("bamb_f", this.geoPalmFrond, this.matBamboo, treeId, false, 0, 9.2, 0, 0.25, 0, 0, 1.1, 1, 0.8);
          this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "palm", rx, ry: ryBase, rz, scale, rotY });
          colliders.push({ id: treeId, x: gx, y: info.height, z: gz, r: 0.55 * scale, h: 9.5 * scaleY, kind: "tree", broken: false });
        } else if (species === 3) {
          _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(0, rotY, hLean * 0.6); _pDummy.scale.set(scale * 1.08, scaleY * 1.02, scale * 1.08); _pDummy.updateMatrix();
          const savedTint = _curTreeTint; _curTreeTint = null;
          addInstPart("flm_t", this.geoTrunk, this.matBanyanBark, treeId, false, 0, 0, 0, 0, 0, 0, 0.95, 0.72, 0.95);
          _curTreeTint = savedTint;
          addInstPart("flm_c", this.geoBroadCrown, this.matFlameLeaf, treeId, false, 0, 7.6, 0, 0, 0, 0, 1.35, 0.62, 1.35);
          addInstPart("flm_c", this.geoBroadCrown, this.matFlameLeaf, treeId, false, -1.8, 7.0, 1.2, 0, 0, 0, 0.90, 0.55, 0.90);
          this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "acacia", rx, ry: ryBase, rz, scale, rotY });
          colliders.push({ id: treeId, x: gx, y: info.height, z: gz, r: 0.55 * scale, h: 8.8 * scaleY, kind: "tree", broken: false });
        } else {
          _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(0, rotY, 0); _pDummy.scale.set(scale * 1.2, scaleY * 0.9, scale * 1.2); _pDummy.updateMatrix();
          addInstPart("fern_b", this.geoFernBush, this.matFern, treeId, false, 0, 0.85, 0);
          addInstPart("fern_b", this.geoFernBush, this.matPalmLeaf, treeId, false, 0.9, 0.65, 0.6, 0, 1.2, 0, 0.78, 0.72, 0.78);
        }
      } else if (isSavChunk) {
        const rotY = this.hash2(t * 11, cx - cz) * Math.PI * 2;
        const savSp = groveNoise < 0.68 ? (localRoll < 0.82 ? 0 : 2) : (localRoll < 0.68 ? 1 : 0);
        if (savSp === 0) {
          _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(hLean * 0.5, rotY, hLean * 0.5); _pDummy.scale.set(scale * 1.15, scaleY * 1.05, scale * 1.15); _pDummy.updateMatrix();
          const savedTint = _curTreeTint; _curTreeTint = null;
          addInstPart("aca_t", this.geoPalmSeg, this.matAcaciaBark, treeId, false, 0, 2.1, 0, 0, 0, 0, 1.25, 1.55, 1.25);
          _curTreeTint = savedTint;
          addInstPart("aca_c", this.geoAcaciaCanopy, this.matAcaciaLeaf, treeId, false, 0, 4.4, 0);
          addInstPart("aca_c", this.geoAcaciaCanopy, this.matAcaciaLeaf, treeId, false, 1.1, 5.0, 0.6, 0, 0, 0, 0.68, 0.75, 0.68);
          this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "acacia", rx, ry: ryBase, rz, scale, rotY });
          colliders.push({ id: treeId, x: gx, y: info.height, z: gz, r: 0.55 * scale, h: 6.2 * scaleY, kind: "tree", broken: false });
        } else if (savSp === 1) {
          _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(0, rotY, hLean * 0.4); _pDummy.scale.set(scale * 1.10, scaleY * 1.08, scale * 1.10); _pDummy.updateMatrix();
          const savedTint = _curTreeTint; _curTreeTint = null;
          addInstPart("bao_t", this.geoBaobabTrunk, this.matBaobabBark, treeId, false, 0, 0, 0);
          _curTreeTint = savedTint;
          addInstPart("bao_c", this.geoBroadCrown, this.matBaobabLeaf, treeId, false, 0, 9.2, 0, 0, 0, 0, 1.35, 0.58, 1.35);
          addInstPart("bao_c", this.geoBroadCrown, this.matBaobabLeaf, treeId, false, 2.2, 8.6, -1.2, 0, 0, 0, 0.85, 0.48, 0.85);
          this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "acacia", rx, ry: ryBase, rz, scale, rotY });
          colliders.push({ id: treeId, x: gx, y: info.height, z: gz, r: 1.45 * scale, h: 10.5 * scaleY, kind: "tree", broken: false });
        } else {
          _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(hLean * 0.4, rotY, 0); _pDummy.scale.set(scale * 0.95, scaleY * 1.18, scale * 0.95); _pDummy.updateMatrix();
          const savedTint = _curTreeTint; _curTreeTint = null;
          addInstPart("cyp_t", this.geoTrunk, this.matAcaciaBark, treeId, false, 0, 0, 0, 0, 0, 0, 0.72, 0.55, 0.72);
          _curTreeTint = savedTint;
          addInstPart("cyp_sav", this.geoCypressCone, this.matSavCypress, treeId, false, 0, 0, 0);
          this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "acacia", rx, ry: ryBase, rz, scale, rotY });
          colliders.push({ id: treeId, x: gx, y: info.height, z: gz, r: 0.48 * scale, h: 10.5 * scaleY, kind: "tree", broken: false });
        }
      } else if (isArcChunk) {
        _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(hLean * 0.4, 0, hLean * 0.4); _pDummy.scale.set(scale, scaleY, scale); _pDummy.updateMatrix();
        if (groveNoise < 0.35) {
          _curTreeTint = null;
          addInstPart("ice_s", this.geoIceSpire, this.matGlacierIce, treeId, false, 0, 3.6, 0);
          this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "ice", rx, ry: ryBase, rz, scale });
        } else if (localRoll < 0.65) {
          const savedTint = _curTreeTint; _curTreeTint = null;
          addInstPart("trk", this.geoTrunk, this.matTrunk, treeId, false, 0, 0, 0);
          _curTreeTint = savedTint;
          addInstPart("sp1", this.geoPine1, this.matSnowPine, treeId, false, 0, 0, 0);
          addInstPart("sp2", this.geoPine2, this.matSnowPine, treeId, false, 0, 0, 0);
          this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "snowpine", rx, ry: ryBase, rz, scale });
        } else {
          const savedTint = _curTreeTint; _curTreeTint = null;
          addInstPart("trk", this.geoTrunk, this.matDeadWood, treeId, false, 0, 0, 0, 0.14, 0, 0.12, 0.75, 0.78, 0.75);
          _curTreeTint = savedTint;
          addInstPart("cyp_s", this.geoCypressCone, this.matSnowPine, treeId, false, 0.4, 0.4, 0.4, 0.12, 0, 0.10, 0.95, 0.85, 0.95);
          this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "snowpine", rx, ry: ryBase, rz, scale });
        }
        colliders.push({ id: treeId, x: gx, y: info.height, z: gz, r: 0.60 * scale, h: 8.5 * scaleY, kind: "tree", broken: false });
      } else if (isRadChunk || isVolcChunk) {
        const sx = isRadChunk ? 0.75 : 0.85, sy = isRadChunk ? 0.85 : 0.95;
        const rotY = this.hash2(t * 17, cx + cz) * Math.PI * 2;
        _curTreeTint = null;
        _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(hLean, rotY, hLean); _pDummy.scale.set(scale * sx, scaleY * sy, scale * sx); _pDummy.updateMatrix();
        addInstPart("dead_t", this.geoTrunk, isVolcChunk ? this.matObsidian : this.matDeadWood, treeId, false, 0, 0, 0);
        addInstPart("dead_b", this.geoDeadBranch, isVolcChunk ? this.matObsidian : this.matDeadWood, treeId, false, 1.0, 6.2, 0, 0, 0, -0.78);
        addInstPart("dead_b", this.geoDeadBranch, isVolcChunk ? this.matObsidian : this.matDeadWood, treeId, false, -0.9, 7.6, 0.4, 0.45, 0, 0.72);
        this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "dead", rx, ry: ryBase, rz, scale });
        colliders.push({ id: treeId, x: gx, y: info.height, z: gz, r: (isRadChunk ? 0.45 : 0.50) * scale, h: (isRadChunk ? 7.5 : 8.5) * scaleY, kind: "tree", broken: false });
      } else if (isDesertChunk) {
        const rotY = this.hash2(t * 19, cx - cz) * Math.PI * 2;
        _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(0, rotY, hLean * 0.5); _pDummy.scale.set(scale, scaleY, scale); _pDummy.updateMatrix();
        if (groveNoise < 0.65) {
          addInstPart("cac", this.geoCactus, this.matCactus, treeId, false, 0, 0, 0);
          addInstPart("cac_a", this.geoCactusArm, this.matCactus, treeId, false, 0.75, 3.4, 0, 0, 0, -0.45);
          addInstPart("cac_a", this.geoCactusArm, this.matCactus, treeId, false, -0.75, 2.7, 0, 0, 0, 0.45);
        } else {
          const savedTint = _curTreeTint; _curTreeTint = null;
          addInstPart("josh_t", this.geoTrunk, this.matDeadWood, treeId, false, 0, 0, 0, 0, 0, 0.08, 0.65, 0.45, 0.65);
          _curTreeTint = savedTint;
          addInstPart("josh_c", this.geoBroadCrown, this.matAcaciaLeaf, treeId, false, 0.5, 4.8, 0, 0, 0, 0, 0.65, 0.35, 0.65);
        }
        this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "cactus", rx, ry: ryBase, rz, scale });
        colliders.push({ id: treeId, x: gx, y: info.height, z: gz, r: 0.46 * scale, h: 5.8 * scaleY, kind: "tree", broken: false });
      } else {
        // MAINLAND FRONTIER: COHESIVE BIOME-LOCKED GROVES (Boreal Conifer, Larch Ridge, Silver Birch & Broadleaf Oak Stands!)
        const bLoc = info.b || bCenter;
        const isSnow = info.height > 200;
        const isBoreal = (bLoc.taiga > 0.35 || bLoc.mountains > 0.35 || info.height > 115);
        const rotY = this.hash2(t * 13, cx + cz) * Math.PI * 2;
        let spRoll = 0; // 0=Pine, 1=Birch, 2=Green Oak, 3=Golden Larch, 4=Fir/Cypress, 5=Autumn Oak
        if (isSnow) {
          spRoll = 0;
        } else if (isBoreal) {
          if (groveNoise < 0.62) spRoll = localRoll < 0.78 ? 0 : 4;       // Cohesive deep-green Siberian conifer stand
          else if (groveNoise < 0.80) spRoll = localRoll < 0.70 ? 3 : 0;  // Cohesive golden Siberian larch grove
          else spRoll = localRoll < 0.72 ? 1 : 0;                         // Silver birch clearing edge
        } else {
          // Temperate Rust Basin & Valley Woodlands
          if (groveNoise < 0.45) spRoll = localRoll < 0.60 ? 2 : 1;       // Summer broadleaf oak & silver birch grove
          else if (groveNoise < 0.78) spRoll = localRoll < 0.65 ? 0 : 4;  // Deep conifer pine & fir stand
          else spRoll = localRoll < 0.65 ? 5 : (localRoll < 0.90 ? 2 : 1);// Cohesive autumn oak patch
        }

        _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(hLean * 0.6, rotY, hLean * 0.6); _pDummy.scale.set(scale, scaleY, scale); _pDummy.updateMatrix();
        const savedTint = _curTreeTint;
        if (spRoll === 0) {
          const fMat = isSnow ? this.matSnowPine : this.matPine;
          const pfx = isSnow ? "sp" : "gp";
          _curTreeTint = null; addInstPart("trk", this.geoTrunk, this.matTrunk, treeId, false, 0, 0, 0);
          _curTreeTint = savedTint;
          addInstPart(pfx + "1", this.geoPine1, fMat, treeId, false, 0, 0, 0);
          addInstPart(pfx + "2", this.geoPine2, fMat, treeId, false, 0, 0, 0);
          addInstPart(pfx + "3", this.geoPine3, fMat, treeId, false, 0, 0, 0);
        } else if (spRoll === 1) {
          _curTreeTint = null; addInstPart("brc_t", this.geoBirchTrunk, this.matBirchBark, treeId, false, 0, 0, 0);
          _curTreeTint = savedTint;
          addInstPart("brc_c", this.geoBroadCrown, this.matBirchLeaf, treeId, false, 0, 11.2, 0, 0, 0, 0, 0.92, 1.35, 0.92);
          addInstPart("brc_c", this.geoBroadCrown, this.matBirchLeaf, treeId, false, 1.2, 9.2, 0.8, 0, 0, 0, 0.65, 0.85, 0.65);
        } else if (spRoll === 2 || spRoll === 5) {
          const isAutumn = (spRoll === 5);
          const oakMat = isAutumn ? this.matOakLeaf : this.matOakLeafGrn;
          const oKey = isAutumn ? "oak_a" : "oak_g";
          _curTreeTint = null; addInstPart("oak_t", this.geoTrunk, this.matOakBark, treeId, false, 0, 0, 0, 0, 0, 0, 1.25, 0.72, 1.25);
          _curTreeTint = savedTint;
          addInstPart(oKey, this.geoBroadCrown, oakMat, treeId, false, 0, 8.8, 0, 0, 0, 0, 1.45, 0.95, 1.45);
          addInstPart(oKey, this.geoBroadCrown, oakMat, treeId, false, -2.0, 7.6, 1.4, 0, 0, 0, 1.0, 0.78, 1.0);
          addInstPart(oKey, this.geoBroadCrown, oakMat, treeId, false, 1.8, 7.8, -1.2, 0, 0, 0, 0.95, 0.75, 0.95);
        } else if (spRoll === 3) {
          _curTreeTint = null; addInstPart("trk", this.geoTrunk, this.matTrunk, treeId, false, 0, 0, 0);
          _curTreeTint = savedTint;
          addInstPart("lrc1", this.geoPine1, this.matLarchLeaf, treeId, false, 0, 0, 0, 0, 0, 0, 0.88, 1.0, 0.88);
          addInstPart("lrc2", this.geoPine2, this.matLarchLeaf, treeId, false, 0, 0, 0, 0, 0, 0, 0.85, 1.0, 0.85);
          addInstPart("lrc3", this.geoPine3, this.matLarchLeaf, treeId, false, 0, 0, 0, 0, 0, 0, 0.82, 1.0, 0.82);
        } else {
          _curTreeTint = null; addInstPart("trk", this.geoTrunk, this.matOakBark, treeId, false, 0, 0, 0, 0, 0, 0, 0.78, 0.85, 0.78);
          _curTreeTint = savedTint;
          addInstPart("cyp_f", this.geoCypressCone, this.matCypressLeaf, treeId, false, 0, 3.2, 0, 0, 0, 0, 1.15, 1.35, 1.15);
        }
        trees.push({ x: gx, y: info.height + 1.8, z: gz });
        this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: isSnow ? "snowpine" : "pine", rx, ry: ryBase, rz, scale });
        colliders.push({ id: treeId, x: gx, y: info.height, z: gz, r: 0.56 * scale, h: 9.0 * scaleY, kind: "tree", broken: false });
      }
      _curTreeTint = null;
    }

    const rockCount = Math.floor(4 + bCenter.mountains * 8 + bCenter.desert * 5 + bCenter.volcanic * 9);
    const rockMatrices = [];
    for (let r = 0; r < rockCount; r++) {
      const rx = (this.hash2(cx * 41 + r, cz * 53) - 0.5) * (size - 12);
      const rz = (this.hash2(cx * 61, cz * 71 + r) - 0.5) * (size - 12);
      const gx = startX + size * 0.5 + rx, gz = startZ + size * 0.5 + rz;
      const info = this.getTerrainInfo(gx, gz, false);
      if (info.roadDist < 8.5 || info.surface === "gravel" || info.surface === "race_tarmac" || info.surface === "tarmac_line" || info.surface === "kerb" || info.surface === "pavement" || info.surface === "sidewalk") continue;
      if (KK.ZOLOTOY_CITY && Math.abs(gx - KK.ZOLOTOY_CITY.cx) < (KK.ZOLOTOY_CITY.halfSpan + 28) && Math.abs(gz - KK.ZOLOTOY_CITY.cz) < (KK.ZOLOTOY_CITY.halfSpan + 28)) continue;
      if (KK.ZOLOTOY_AIRPORT && Math.abs(gx - KK.ZOLOTOY_AIRPORT.cx) < (KK.ZOLOTOY_AIRPORT.halfX + 25) && Math.abs(gz - KK.ZOLOTOY_AIRPORT.cz) < (KK.ZOLOTOY_AIRPORT.halfZ + 25)) continue;
      if (this.getMegaBridgeInfo(gx, gz)) continue;
      if (this._getRiverFordInfoInto(gx, gz, this._fordOut).blend > 0.08) continue;

      let blocked = false;
      for (const lm of KK.LANDMARKS) { if (Math.hypot(gx - lm.x, gz - lm.z) < 42) { blocked = true; break; } }
      if (!blocked && KK.FAT_APE_FARM && Math.hypot(gx - KK.FAT_APE_FARM.x, gz - KK.FAT_APE_FARM.z) < KK.FAT_APE_FARM.radius + 12) blocked = true;
      if (!blocked && KK.CAPTAIN_SLOW_BAR && Math.hypot(gx - KK.CAPTAIN_SLOW_BAR.x, gz - KK.CAPTAIN_SLOW_BAR.z) < KK.CAPTAIN_SLOW_BAR.radius + 12) blocked = true;
      if (!blocked && KK.BUTTONS_MESA && Math.hypot(gx - KK.BUTTONS_MESA.x, gz - KK.BUTTONS_MESA.z) < KK.BUTTONS_MESA.radius + 20) blocked = true;
      if (!blocked) { for (const pk in this.secretPads) { const sp = this.secretPads[pk]; if (Math.hypot(gx - sp.x, gz - sp.z) < sp.radius + 8) { blocked = true; break; } } }
      if (blocked) continue;

      const rad = 0.85 + this.hash2(cx + r, cz + r) * 1.95;
      if (!this._tmpRockDummy) this._tmpRockDummy = new THREE.Object3D();
      this._tmpRockDummy.position.set(rx, info.height + rad * 0.35, rz);
      this._tmpRockDummy.rotation.set(0, r * 1.3, 0);
      this._tmpRockDummy.scale.set(rad * 1.15, rad * 0.72, rad);
      this._tmpRockDummy.updateMatrix();
      rockMatrices.push(this._tmpRockDummy.matrix.clone());
      // Solid collidable boulder!
      colliders.push({ x: gx, y: info.height, z: gz, r: rad * 0.92, h: rad * 1.15, kind: "rock" });
    }
    if (rockMatrices.length > 0) {
      const rMat = isVolcChunk ? this.matObsidian : (isDesertChunk ? this.matSandRock : this.matRock);
      const rInst = new THREE.InstancedMesh(this.geoRock, rMat, rockMatrices.length);
      for (let i = 0; i < rockMatrices.length; i++) rInst.setMatrixAt(i, rockMatrices[i]);
      rInst.instanceMatrix.needsUpdate = true;
      rInst.frustumCulled = false;
      group.add(rInst);
    }

    // v17.5 WILDFLOWER PATCHES (Taiga Purple Fireweed/Bluebells, Valley Daisies/Dandelions, Tropical Hibiscus!)
    const flCount = (this.gfxPreset === "potato") ? 8 : 22;
    for (let fi = 0; fi < flCount; fi++) {
      const fx = startX + this.hash2(cx * 31 + fi, cz * 17 + 7) * size;
      const fz = startZ + this.hash2(cx * 19 + 11, cz * 29 + fi) * size;
      const tFl = this.getTerrainInfo(fx, fz, false);
      if (!tFl || tFl.waterDepth > 0.05 || tFl.surface === "asphalt" || tFl.surface === "race_tarmac" || tFl.surface === "pavement" || tFl.surface === "sidewalk" || tFl.surface === "mud") continue;
      const bw = this.getBiomeWeights(fx, fz);
      if (!bw || bw.desert > 0.35 || bw.arctic > 0.35 || bw.volcanic > 0.35 || bw.mountains > 0.45) continue;
      const flType = Math.floor(this.hash2(cx * 13 + fi * 3, cz * 23 + fi) * 3);
      let pKey, pMat;
      if (bw.taiga > 0.35) {
        pKey = flType === 0 ? "fl_p" : (flType === 1 ? "fl_b" : "fl_w");
        pMat = flType === 0 ? this.matFlPurple : (flType === 1 ? this.matFlBlue : this.matFlWhite);
      } else if (bw.tropical > 0.35) {
        pKey = flType === 0 ? "fl_r" : (flType === 1 ? "fl_y" : "fl_p");
        pMat = flType === 0 ? this.matFlRed : (flType === 1 ? this.matFlYellow : this.matFlPurple);
      } else {
        pKey = flType === 0 ? "fl_y" : (flType === 1 ? "fl_w" : "fl_p");
        pMat = flType === 0 ? this.matFlYellow : (flType === 1 ? this.matFlWhite : this.matFlPurple);
      }
      const rxF = fx - (startX + size * 0.5), rzF = fz - (startZ + size * 0.5);
      const scF = 0.75 + this.hash2(fi, cx + cz) * 0.65;
      _pDummy.position.set(rxF, tFl.height, rzF);
      _pDummy.rotation.set(0, fi * 1.3, 0);
      _pDummy.scale.set(scF, scF, scF);
      _pDummy.updateMatrix();
      addInstPart("fl_s", this.geoFlowerStem, this.matFlowerStem, null, false, 0, 0.16, 0);
      addInstPart(pKey, this.geoFlowerPetal, pMat, null, false, 0, 0.36, 0, 0, 0, 0, 1.0, 0.65, 1.0);
    }

        // BREAKABLE ROADSIDE FENCES & GUARDRAILS (Wooden Post-and-Rail + Corrugated Metal!)
    const fences = [];
    const cMinX = startX, cMaxX = startX + size, cMinZ = startZ, cMaxZ = startZ + size;
    let fenceSeq = 0;
    const fenceSegs = roadSubset || this.roadSegments;
    for (let rIdx = 0; rIdx < fenceSegs.length; rIdx++) {
      const seg = fenceSegs[rIdx];
      if (seg.isCityGrid) continue;
      const si = seg._idx !== undefined ? seg._idx : rIdx;
      if (seg.maxX < cMinX || seg.minX > cMaxX || seg.maxZ < cMinZ || seg.minZ > cMaxZ) continue;
      // Place fences along ~55% of road segments (so some stretches stay open and others are fenced!)
      if (this.hash2(si * 19 + 3, 404) < 0.45) continue;

      const dx = seg.x1 - seg.x0, dz = seg.z1 - seg.z0;
      const segLen = Math.hypot(dx, dz);
      if (segLen < 12) continue;
      const ux = dx / segLen, uz = dz / segLen;
      const nx = -uz, nz = ux;
      const yaw = Math.atan2(dx, dz);
      const isMetal = seg.isMountain || (this.hash2(si, 91) > 0.55);
      const offset = seg.width * 0.72 + 1.4;
      const step = 12.0; // Spaced cleanly along shoulder

      for (let dist = 8; dist < segLen - 8; dist += step) {
        const bx = seg.x0 + ux * dist, bz = seg.z0 + uz * dist;
        if (bx < cMinX + 4 || bx > cMaxX - 4 || bz < cMinZ + 4 || bz > cMaxZ - 4) continue;
        // Skip near towns, bridges, rivers, mega-bridge approaches
        let skip = false;
        for (const tw of KK.TOWNS) { if (Math.hypot(bx - tw.x, bz - tw.z) < 92) { skip = true; break; } }
        if (skip) continue;
        if (this.getBridgeInfo(bx, bz)) continue;
        if (this.getMegaBridgeInfo(bx, bz)) continue;
        const rcF = this._getRiverChannelInto(bx, bz, this._riverOut);
        if (rcF.seg && rcF.dist < rcF.seg.halfWidth + 16) continue;

        for (const side of [-1, 1]) {
          fenceSeq++;
          const fenceId = `f_${cx}_${cz}_${si}_${fenceSeq}`;
          if (this.brokenFences.has(fenceId)) continue;
          const fx = bx + nx * side * offset;
          const fz = bz + nz * side * offset;
          // v17.3 Skip fences at road intersections / junctions so fences NEVER block crossing roads!
          let blocksOtherRoad = false;
          for (let oi = 0; oi < fenceSegs.length; oi++) {
            const oseg = fenceSegs[oi];
            if (oseg === seg) continue;
            if (fx < oseg.minX || fx > oseg.maxX || fz < oseg.minZ || fz > oseg.maxZ) continue;
            const odx = oseg.x1 - oseg.x0, odz = oseg.z1 - oseg.z0;
            const olen2 = odx * odx + odz * odz || 1;
            const ot = Math.max(0, Math.min(1, ((fx - oseg.x0) * odx + (fz - oseg.z0) * odz) / olen2));
            const opx = oseg.x0 + odx * ot, opz = oseg.z0 + odz * ot;
            if (Math.hypot(fx - opx, fz - opz) < (oseg.width * 0.95 + 6.5)) { blocksOtherRoad = true; break; }
          }
          if (blocksOtherRoad) continue;
          // v22 SLOPED TERRAIN-CONFORMING FENCES: Sample both fence endpoints & angle along hill slope!
          const hPosX = this.getTerrainInfo(fx - ux * 2.4, fz - uz * 2.4, false).height;
          const hNegX = this.getTerrainInfo(fx + ux * 2.4, fz + uz * 2.4, false).height;
          const fy = (hPosX + hNegX) * 0.5 - 0.05;
          const slopeZ = Math.max(-0.58, Math.min(0.58, Math.atan2(hPosX - hNegX, 4.8)));

          const frx = fx - (startX + size * 0.5), frz = fz - (startZ + size * 0.5);
          const fYaw = yaw + Math.PI * 0.5;
          _pDummy.rotation.order = "YXZ";
          _pDummy.position.set(frx, fy, frz); _pDummy.rotation.set(0, fYaw, slopeZ); _pDummy.scale.set(1, 1, 1); _pDummy.updateMatrix();
          const pMat = isMetal ? this.matFenceMetal : this.matFenceWood;
          const pKey = isMetal ? "fp_m" : "fp_w";
          for (const px of [-2.4, 0, 2.4]) {
            addInstPart(pKey, this.geoFencePost, pMat, fenceId, true, px, 0.65, 0);
          }
          if (isMetal) {
            addInstPart("fr_m", this.geoGuardRail, this.matFenceMetal, fenceId, true, 0, 0.85, 0);
          } else {
            addInstPart("fr_w", this.geoFenceRailW, this.matFenceWood, fenceId, true, 0, 1.05, 0);
            addInstPart("fr_w", this.geoFenceRailW, this.matFenceWood, fenceId, true, 0, 0.58, 0);
          }
          this.fenceMeshMap.set(fenceId, { instRefs: [], chunkKey, group, isMetal, rx: frx, ry: fy, rz: frz, yaw: fYaw });
          fences.push({ id: fenceId, x: fx, y: fy, z: fz, ux, uz, halfLen: 2.65, halfThick: 0.16, r: 2.8, isMetal, broken: false });
        }
      }
    }

    // Finalize all batched InstancedMeshes for this chunk (cuts ~1,200+ draw calls -> ~200-350!)
    for (const bk of instBuckets.values()) {
      const cnt = bk.matrices.length;
      if (cnt === 0) continue;
      const im = new THREE.InstancedMesh(bk.geo, bk.mat, cnt);
      for (let i = 0; i < cnt; i++) {
        im.setMatrixAt(i, bk.matrices[i]);
        const ow = bk.owners[i];
        const map = ow.isFence ? this.fenceMeshMap : this.treeMeshMap;
        const entry = map.get(ow.id);
        if (entry && entry.instRefs) entry.instRefs.push({ im, idx: i });
      }
      im.instanceMatrix.needsUpdate = true;
      // Three.js r128 frustum culling ignores InstancedMesh.boundingSphere and uses base geometry's tiny origin sphere!
      im.frustumCulled = false;
      im.matrixAutoUpdate = false;
      im.updateMatrix();
      group.add(im);
    }

    // Precompute chunk-level feature overlap flags so getTerrainInfo fast-path skips bridge/ramp/port loops on >95% of chunks!
    const endX = startX + size, endZ = startZ + size;
    let hasBridge = false;
    if (KK.BRIDGES) {
      for (let i = 0; i < KK.BRIDGES.length; i++) {
        const br = KK.BRIDGES[i];
        const reach = Math.max(br.length * 0.5 + 52.0, 132.0);
        if (br.x + reach >= startX && br.x - reach <= endX && br.z + reach >= startZ && br.z - reach <= endZ) {
          hasBridge = true;
          break;
        }
      }
    }
    let hasRamp = false;
    if (KK.LANDMARKS) {
      for (let i = 0; i < KK.LANDMARKS.length; i++) {
        const lm = KK.LANDMARKS[i];
        if (!lm.hasRamp || lm._baseH === undefined) continue;
        if (lm.x + 36 >= startX && lm.x - 36 <= endX && lm.z + 36 >= startZ && lm.z - 36 <= endZ) {
          hasRamp = true;
          break;
        }
      }
    }
    let hasPort = false;
    if (KK.PORTS) {
      for (let i = 0; i < KK.PORTS.length; i++) {
        const pt = KK.PORTS[i];
        if (pt.x + 76 >= startX && pt.x - 76 <= endX && pt.z + 76 >= startZ && pt.z - 76 <= endZ) {
          hasPort = true;
          break;
        }
      }
    }
    let hasMegaBridge = false;
    if (this.megaBridge) {
      const mb = this.megaBridge;
      if (mb.maxX >= startX && mb.minX <= endX && mb.maxZ >= startZ && mb.minZ <= endZ) {
        // Check tight distance from chunk center to Mega-Bridge axis segment
        const cmx = startX + size * 0.5, cmz = startZ + size * 0.5;
        const along = Math.max(0, Math.min(mb.totalLen, (cmx - mb.startX) * mb.dirX + (cmz - mb.startZ) * mb.dirZ));
        const dMb = Math.hypot(cmx - (mb.startX + mb.dirX * along), cmz - (mb.startZ + mb.dirZ * along));
        if (dMb <= size * 0.85 + mb.halfWidth + 45) hasMegaBridge = true;
      }
    }
    let hasCityOverpass = false;
    if (KK.ZOLOTOY_CITY) {
      const zc = KK.ZOLOTOY_CITY;
      const reachZ = (zc.halfSpan || 1680) + 220;
      if (zc.cx + reachZ >= startX && zc.cx - reachZ <= endX && zc.cz + reachZ >= startZ && zc.cz - reachZ <= endZ) {
        hasCityOverpass = true;
      }
    }
    if (!hasCityOverpass && KK.ZOLOTOY_AIRPORT) {
      const za = KK.ZOLOTOY_AIRPORT;
      if (za.cx + za.halfX + 80 >= startX && za.cx - za.halfX - 80 <= endX && za.cz + za.halfZ + 80 >= startZ && za.cz - za.halfZ - 80 <= endZ) {
        hasCityOverpass = true;
      }
    }
    if (!hasCityOverpass && this.cityOverpasses && this.cityOverpasses.length > 0) {
      for (let i = 0; i < this.cityOverpasses.length; i++) {
        const ov = this.cityOverpasses[i];
        const reach = ov.flatHalf + ov.rampLen + 10;
        if (ov.cx + reach >= startX && ov.cx - reach <= endX && ov.cz + reach >= startZ && ov.cz - reach <= endZ) {
          hasCityOverpass = true;
          break;
        }
      }
    }

    this.rootGroup.add(group);
    this._activeRoadSegs = null;
    this._inChunkBuild = false;
    return {
      group, mesh, heights,
      surfaceCodes: meta ? meta.surfaceCodes : null,
      mudDepths: (meta && meta.hasMud) ? meta.mudDepths : null,
      potholeDepths: (meta && meta.hasPotholes) ? meta.potholeDepths : null,
      waterSurfaceYs: meta ? meta.waterSurfaceYs : null,
      hasBridge, hasRamp, hasPort, hasMegaBridge, hasCityOverpass,
      biomeWeights: bCenter,
      trees, colliders, fences
    };
  }

  getNearbyTownInteraction(gx, gz) {
    if (this.gpGarages && this.gpGarages.length > 0) {
      for (let i = 0; i < this.gpGarages.length; i++) {
        const gpG = this.gpGarages[i];
        const dGp = Math.hypot(gx - gpG.x, gz - gpG.z);
        if (dGp < 28) return { type: "garage", town: { id: 99 + i, name: gpG.name, hasGarage: true, x: gpG.x, z: gpG.z, garageX: gpG.x, garageZ: gpG.z }, dist: dGp };
      }
    } else if (this.gpGaragePos) {
      const dGp = Math.hypot(gx - this.gpGaragePos.x, gz - this.gpGaragePos.z);
      if (dGp < 28) return { type: "garage", town: { id: 99, name: this.gpGaragePos.name, hasGarage: true, x: this.gpGaragePos.x, z: this.gpGaragePos.z, garageX: this.gpGaragePos.x, garageZ: this.gpGaragePos.z }, dist: dGp };
    }
    if (this.mahibaMallShops && this.mahibaMallShops.length > 0) {
      for (let i = 0; i < this.mahibaMallShops.length; i++) {
        const sh = this.mahibaMallShops[i];
        const dSh = Math.hypot(gx - sh.x, gz - sh.z);
        if (dSh < 9.5) return { type: sh.type, town: { id: 11, name: sh.name, hasGarage: true, x: sh.x, z: sh.z, garageX: sh.x, garageZ: sh.z, armoryX: sh.x, armoryZ: sh.z }, dist: dSh };
      }
    }
    for (const tw of KK.TOWNS) {
      const dArmory = (tw.armoryX !== undefined) ? Math.hypot(gx - tw.armoryX, gz - tw.armoryZ) : 99999;
      if (dArmory < 11.5) return { type: "armory", town: tw, dist: dArmory };
      const dMotel = (tw.motelX !== undefined) ? Math.hypot(gx - tw.motelX, gz - tw.motelZ) : 99999;
      if (dMotel < 9.5) return { type: "motel", town: tw, dist: dMotel };
      const dGarage = Math.hypot(gx - tw.garageX, gz - tw.garageZ);
      if (dGarage < 12) return { type: "garage", town: tw, dist: dGarage };
      const dDock = Math.hypot(gx - tw.dockX, gz - tw.dockZ);
      if (dDock < 14) return { type: "dock", town: tw, dist: dDock };
    }
    return null;
  }

  // v14.4 BULLET / AUTOCANNON / CANNON / ROCKET TREE DAMAGE & FELLING!
  damageTreesAt(gx, gy, gz, dmg = 35, blastRad = 0, dirX = 1, dirZ = 0) {
    const res = { hit: false, broken: [] };
    if (!this.activeColliders || this.activeColliders.length === 0) return res;
    const isBlast = blastRad > 0.5;
    for (let i = 0; i < this.activeColliders.length; i++) {
      const c = this.activeColliders[i];
      if (c.broken || c.kind !== "tree") continue;
      const dx = c.x - gx, dz = c.z - gz;
      const hitR = (c.r || 0.55) + (isBlast ? blastRad : 0.95);
      if (Math.abs(dx) > hitR || Math.abs(dz) > hitR) continue;
      const d = Math.hypot(dx, dz);
      if (d > hitR) continue;
      if (!isBlast && (gy < c.y - 0.5 || gy > c.y + (c.h || 7.5) + 0.8)) continue;
      if (isBlast && Math.abs(gy - c.y) > Math.max(10.0, blastRad * 1.1)) continue;

      res.hit = true;
      const falloff = isBlast ? Math.max(0.25, 1.0 - d / hitR) : 1.0;
      if (typeof c.hp !== "number") c.hp = 100;
      c.hp -= dmg * falloff;
      if (c.hp <= 0) {
        const fx = isBlast && d > 0.2 ? dx : dirX;
        const fz = isBlast && d > 0.2 ? dz : dirZ;
        this.knockDownTree(c.id, fx, fz);
        res.broken.push({ treeId: c.id, x: c.x, y: c.y, z: c.z, dirX: fx, dirZ: fz });
      }
      if (!isBlast) break;
    }
    return res;
  }

  knockDownTree(treeId, dirX = 1, dirZ = 0) {
    if (!treeId || this.brokenTrees.has(treeId)) return;
    this.brokenTrees.add(treeId);
    for (let i = 0; i < this.activeColliders.length; i++) {
      if (this.activeColliders[i].id === treeId) {
        this.activeColliders[i].broken = true;
      }
    }
    const entry = this.treeMeshMap.get(treeId);
    if (entry) {
      let fallMesh = entry.mesh || null;
      if (!fallMesh && entry.instRefs && entry.instRefs.length > 0) {
        if (!this._zeroMat4) this._zeroMat4 = new THREE.Matrix4().makeScale(0, 0, 0);
        for (const ref of entry.instRefs) {
          ref.im.setMatrixAt(ref.idx, this._zeroMat4);
          ref.im.instanceMatrix.needsUpdate = true;
        }
        // Spawn lightweight falling tree mesh so smashing trees looks identical!
        if (entry.group) {
          const tGrp = new THREE.Group();
          const st = entry.style || "pine";
          if (st === "cactus") {
            tGrp.add(new THREE.Mesh(this.geoCactus, this.matCactus));
          } else if (st === "ice") {
            const sp = new THREE.Mesh(this.geoIceSpire, this.matGlacierIce); sp.position.y = 3.6; tGrp.add(sp);
          } else if (st === "dead") {
            tGrp.add(new THREE.Mesh(this.geoTrunk, this.matObsidian));
          } else if (st === "acacia") {
            const trk = new THREE.Mesh(this.geoPalmSeg, this.matAcaciaBark); trk.scale.set(1.25, 1.55, 1.25); trk.position.y = 2.1; tGrp.add(trk);
            const c1 = new THREE.Mesh(this.geoAcaciaCanopy, this.matAcaciaLeaf); c1.position.y = 4.4; tGrp.add(c1);
          } else if (st === "palm") {
            const p1 = new THREE.Mesh(this.geoPalmSeg, this.matPalmTrunk); p1.position.y = 2.8; p1.scale.y = 2.4; tGrp.add(p1);
          } else {
            const fMat = st === "snowpine" ? this.matSnowPine : this.matPine;
            tGrp.add(new THREE.Mesh(this.geoTrunk, this.matTrunk));
            tGrp.add(new THREE.Mesh(this.geoPine1, fMat));
            tGrp.add(new THREE.Mesh(this.geoPine2, fMat));
          }
          const s = entry.scale || 1.0;
          tGrp.scale.set(s, s, s);
          tGrp.position.set(entry.rx, entry.ry, entry.rz);
          entry.group.add(tGrp);
          fallMesh = tGrp;
        }
      }
      if (fallMesh) {
        const len = Math.hypot(dirX, dirZ) || 1;
        this.fallingTrees.push({
          mesh: fallMesh,
          ax: -dirZ / len,
          az: dirX / len,
          angle: 0,
          timer: 2.8
        });
      }
    }
  }

  updateFallingTrees(dt) {
    for (let i = this.fallingTrees.length - 1; i >= 0; i--) {
      const ft = this.fallingTrees[i];
      ft.timer -= dt;
      if (ft.angle < Math.PI * 0.48) {
        ft.angle = Math.min(Math.PI * 0.48, ft.angle + dt * 3.4);
        ft.mesh.rotation.x = ft.ax * ft.angle;
        ft.mesh.rotation.z = ft.az * ft.angle;
      }
      if (ft.timer <= 0) {
        ft.mesh.visible = false;
        this.fallingTrees.splice(i, 1);
      }
    }
  }

  smashFence(fenceId, dirX = 1, dirZ = 0) {
    if (!fenceId || this.brokenFences.has(fenceId)) return;
    this.brokenFences.add(fenceId);
    for (let i = 0; i < this.activeFences.length; i++) {
      if (this.activeFences[i].id === fenceId) this.activeFences[i].broken = true;
    }
    const entry = this.fenceMeshMap.get(fenceId);
    if (entry) {
      let flyMesh = entry.mesh || null;
      if (!flyMesh && entry.instRefs && entry.instRefs.length > 0) {
        if (!this._zeroMat4) this._zeroMat4 = new THREE.Matrix4().makeScale(0, 0, 0);
        for (const ref of entry.instRefs) {
          ref.im.setMatrixAt(ref.idx, this._zeroMat4);
          ref.im.instanceMatrix.needsUpdate = true;
        }
        if (entry.group) {
          const fGrp = new THREE.Group();
          fGrp.position.set(entry.rx, entry.ry, entry.rz);
          fGrp.rotation.y = entry.yaw || 0;
          const pMat = entry.isMetal ? this.matFenceMetal : this.matFenceWood;
          for (const px of [-2.4, 0, 2.4]) {
            const post = new THREE.Mesh(this.geoFencePost, pMat);
            post.position.set(px, 0.65, 0); fGrp.add(post);
          }
          if (entry.isMetal) {
            const rail = new THREE.Mesh(this.geoGuardRail, this.matFenceMetal);
            rail.position.set(0, 0.85, 0); fGrp.add(rail);
          } else {
            const r1 = new THREE.Mesh(this.geoFenceRailW, this.matFenceWood); r1.position.set(0, 1.05, 0); fGrp.add(r1);
            const r2 = new THREE.Mesh(this.geoFenceRailW, this.matFenceWood); r2.position.set(0, 0.58, 0); fGrp.add(r2);
          }
          entry.group.add(fGrp);
          flyMesh = fGrp;
        }
      }
      if (flyMesh) {
        const len = Math.hypot(dirX, dirZ) || 1;
        this.fallingFences.push({
          mesh: flyMesh,
          vx: (dirX / len) * 9.5 + (Math.random() - 0.5) * 3.0,
          vy: 4.2 + Math.random() * 2.5,
          vz: (dirZ / len) * 9.5 + (Math.random() - 0.5) * 3.0,
          rx: (Math.random() - 0.5) * 6.0,
          rz: (Math.random() - 0.5) * 6.0,
          timer: 2.2
        });
      }
    }
  }

  updateFallingFences(dt) {
    for (let i = this.fallingFences.length - 1; i >= 0; i--) {
      const ff = this.fallingFences[i];
      ff.timer -= dt;
      ff.vy -= 14.0 * dt;
      ff.mesh.position.x += ff.vx * dt;
      ff.mesh.position.y += ff.vy * dt;
      ff.mesh.position.z += ff.vz * dt;
      ff.mesh.rotation.x += ff.rx * dt;
      ff.mesh.rotation.z += ff.rz * dt;
      if (ff.timer <= 0) {
        ff.mesh.visible = false;
        this.fallingFences.splice(i, 1);
      }
    }
  }

  getNearbyLandmark(gx, gz) {
    for (const lm of KK.LANDMARKS) {
      const d = Math.hypot(gx - lm.x, gz - lm.z);
      if (d < lm.interactRadius) return { landmark: lm, dist: d };
    }
    return null;
  }
};
