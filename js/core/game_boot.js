// ============================================================================
// js/main.js (v5) — Particles, Dirt, Backfire, CPM2 Branded Parts & Accounts!
// ============================================================================
window.KK = window.KK || {};

KK.Game = class Game {
  constructor() {
    this.money = 25000;
    this._lastReliefGrantMs = 0;
    this.ownedVehicles = { uaz452: KK.createDefaultVehicleState("uaz452") };
    this.activeVehicleId = "uaz452";
    this.stats = { deliveries: 0, distanceKm: 0.0 };
    this.claimedLandmarks = {};
    this.ownedTrailers = {};
    this.trailer = null;
    this.trailerRig = null;
    this.airTime = 0;
    this.xrayActive = false;
    this.flareCount = 6;
    this.account = null;
    this.activeContract = null;
    this.activeConvoyId = null;
    this.waypoint = { x: KK.TOWNS[1].x, z: KK.TOWNS[1].z, label: KK.TOWNS[1].name + " (Bridge Test!)" };
    this.armorViewerActive = false;
    window._kkGame = this;
    this._armorRaycaster = new THREE.Raycaster();
    this._armorMouseNdc = new THREE.Vector2();
    this._armorMousePx = { x: 0, y: 0 };
    this.fcsLaserOn = false;
    this.lwrAlertTimer = 0;
    this.lwrAlertBearing = "";
    this.tankModules = { turretRing: 100, gunBreech: 100, gunBarrel: 100, lwsSensor: 100, secBarrel: 100 };
    this.tankCrew = { driver: 100, gunner: 100, commander: 100, loader: 100, swapTimer: 0, swapRole: null, incapacitated: false };
    this.ammoRackLIntact = true;
    this.ammoRackRIntact = true;
    this.cookoffJetTimer = 0;
    this._cookoffPopCd = 0;
    this.turretPopActive = false;
    this.turretPopX = 0;
    this.turretPopY = 0;
    this.turretPopZ = 0;
    this.turretPopVx = 0;
    this.turretPopVy = 0;
    this.turretPopVz = 0;
    this.turretPopPitch = 0;
    this.turretPopRoll = 0;
    this.turretPopSpinX = 0;
    this.turretPopSpinZ = 0;
    this.turretPopBounced = false;
    this._lastTurretYawForWhine = 0;
    this._turretWhineCd = 0;
    this.tutorialComplete = false;
    this.seenTutorialTips = {};
    this.tipsEnabled = true;
    this._loadProgress();

    this.canvas = document.getElementById("game-canvas");
    // Probe GPU vendor/renderer BEFORE creating WebGLRenderer so integrated GPUs skip expensive 4x MSAA!
    let _isIntegratedGpu = false;
    try {
      const probeCv = document.createElement("canvas");
      const probeGl = probeCv.getContext("webgl2") || probeCv.getContext("webgl");
      if (probeGl) {
        const dbg = probeGl.getExtension("WEBGL_debug_renderer_info");
        const gpuStr = dbg ? String(probeGl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "") : "";
        if (/intel|uhd|iris|hd graphics|radeon\(tm\) graphics|vega|mali|adreno|swiftshader|llvmpipe|microsoft basic/i.test(gpuStr) &&
            !/rtx|gtx|rx\s*[56789]\d{2,3}|arc\s*a[57]/i.test(gpuStr)) {
          _isIntegratedGpu = true;
        }
      }
    } catch (_) {}
    KK.IS_INTEGRATED_GPU = _isIntegratedGpu;
    let _bootGfx = "high";
    try {
      const savedGfx = localStorage.getItem("kk_gfx_preset");
      if (savedGfx && ["potato", "low", "med", "high"].includes(savedGfx)) {
        _bootGfx = savedGfx;
      } else {
        _bootGfx = (_isIntegratedGpu || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)) ? "low" : "high";
      }
    } catch (_) {}
    const _useAA = (_bootGfx !== "potato" && _bootGfx !== "low" && !_isIntegratedGpu);
    if (_bootGfx === "potato" || _bootGfx === "low") {
      KK.LOW_END_LOD = true;
      if (document && document.body) document.body.classList.add("gfx-low");
    }
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: _useAA, powerPreference: "high-performance", stencil: false });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, _bootGfx === "low" ? 0.80 : (_bootGfx === "potato" ? 0.55 : 1.0)));
    this.renderer.shadowMap.enabled = (_bootGfx !== "potato" && _bootGfx !== "low");
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this._shadowFrame = 0;
    this._contextLost = false;
    this._perfHudMode = 0; // 0=hidden, 1=compact, 2=super-detailed report
    this._perfHudVisible = false;
    this._perfHudAccum = 0;
    this._fpsSamples = [];
    try {
      const _gl = this.renderer.getContext();
      const _dbg = _gl && _gl.getExtension("WEBGL_debug_renderer_info");
      this._gpuRendererStr = _dbg ? String(_gl.getParameter(_dbg.UNMASKED_RENDERER_WEBGL) || "WebGL GPU") : "WebGL GPU";
    } catch (_) { this._gpuRendererStr = "WebGL GPU"; }
    KK.IS_INTEGRATED_GPU = _isIntegratedGpu || /intel|uhd|iris|hd graphics|mesa|swiftshader|llvmpipe|vega\s*[0-9]/i.test(this._gpuRendererStr || "");
    this.canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this._contextLost = true;
      if (this.ui && this.ui.toast) this.ui.toast("WebGL context paused — recovering GPU...", true);
    }, false);
    this.canvas.addEventListener("webglcontextrestored", () => {
      this._contextLost = false;
      this.renderer.shadowMap.needsUpdate = true;
      if (this.ui && this.ui.toast) this.ui.toast("WebGL GPU context restored!");
    }, false);
    window.addEventListener("keydown", (e) => {
      if (e.code === "F2") {
        e.preventDefault();
        if (!this._perfRec && KK.PerfRecorder) this._perfRec = new KK.PerfRecorder(this);
        if (this._perfRec) this._perfRec.toggle();
      } else if (e.code === "F3") {
        e.preventDefault();
        this._perfHudMode = ((this._perfHudMode || 0) + 1) % 3;
        this._perfHudVisible = this._perfHudMode > 0;
        this._perfHudAccum = 99;
        const el = document.getElementById("kk-perf-hud");
        if (el) {
          el.classList.toggle("hidden", this._perfHudMode === 0);
          el.classList.toggle("detailed", this._perfHudMode === 2);
        }
      }
    });

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.25, KK.LOW_END_LOD ? 2200 : 4800);

    // Pre-allocate dynamic lights ONCE at boot with visible=true & intensity=0 (ZERO runtime GLSL shader recompiles!)
    this._flashlightSpot = new THREE.SpotLight(0xfff4dc, 0, 95, Math.PI * 0.23, 0.52, 1.15);
    this._flashlightSpot.visible = true;
    this._flashlightTarget = new THREE.Object3D();
    this.scene.add(this._flashlightSpot);
    this.scene.add(this._flashlightTarget);
    this._flashlightSpot.target = this._flashlightTarget;

    // 2 pooled settlement/city night lights on discrete GPUs (0 on iGPU/low-end — emissive pools light towns cleanly at 0 shader cost!)
    this._cityNightLightPool = [];
    const poolCnt = (_bootGfx === "potato" || _bootGfx === "low" || _isIntegratedGpu) ? 1 : 2;
    for (let li = 0; li < poolCnt; li++) {
      const pl = new THREE.PointLight(0xffd28a, 0, 95, 1.45);
      pl.visible = true;
      this.scene.add(pl);
      this._cityNightLightPool.push(pl);
    }

    // Zero-GC scratch math objects for hot loops
    this._tmpQ1 = new THREE.Quaternion();
    this._tmpQ2 = new THREE.Quaternion();
    this._tmpV1 = new THREE.Vector3();
    this._tmpV2 = new THREE.Vector3();
    this._tmpV3 = new THREE.Vector3();
    this._tmpV4 = new THREE.Vector3();
    this._tmpEuler = new THREE.Euler(0, 0, 0, "YXZ");
    this._tmpLeadW = new THREE.Vector3();
    this._tmpLoopV1 = new THREE.Vector3();
    this._tmpLoopV2 = new THREE.Vector3();
    this._tmpLoopQ1 = new THREE.Quaternion();
    this._ctxPromptAccum = 0;
    this._tmpRpOff = new THREE.Vector3();
    this._tmpRpRel = new THREE.Vector3();
    this._tmpRpNorm = new THREE.Vector3();
    this._tmpBoatEye = new THREE.Vector3();
    this._tmpLookLocal = new THREE.Vector3();
    this._tmpMuzzle = new THREE.Vector3();
    this._tmpBarrelDir = new THREE.Vector3();
    this._shadowStride = (_bootGfx === "potato" || _bootGfx === "low" || _bootGfx === "med") ? 2 : 1;
    this._gunRecoilKick = 0;
    this._driveSwayX = 0;
  }

  _setBootProgress(pct, msg) {
    const bar = document.getElementById("kk-boot-bar-fill");
    const stg = document.getElementById("kk-boot-stage");
    const pctEl = document.getElementById("kk-boot-pct");
    const p = Math.max(0, Math.min(100, Math.round(pct)));
    if (bar) bar.style.width = p + "%";
    if (stg && msg) stg.textContent = msg;
    if (pctEl) pctEl.textContent = p + "%";
  }

  async _initAsync() {
    const yieldFrame = () => new Promise((r) => requestAnimationFrame(r));
    this._setBootProgress(4, "Preparing WebGL renderer...");
    await yieldFrame();

    this.world = new KK.World(this.scene, 404911, true);
    await this.world.initAsync((pct, msg) => this._setBootProgress(pct, msg));

    this._setBootProgress(86, "Initializing weather, audio & vehicle physics...");
    await yieldFrame();
    this.weather = new KK.WeatherSystem(this.scene);
    this.audio = new KK.AudioEngine();
    this.particles = new KK.ParticleSystem(this.scene, this.world);

    const spawnY = this.world.getTerrainInfo(0, 0, true).height + 1.25;
    this.vehicle = new KK.VehiclePhysics(this.ownedVehicles[this.activeVehicleId], 0, spawnY, 0);
    this.vehicle.quat.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI * 0.5);

    this.vehicleRig = KK.VehicleBuilder.buildVehicle(this.activeVehicleId, this.vehicle.vState, true);
    this.scene.add(this.vehicleRig.root);

    this.onFoot = false;
    this.playerFoot = { x: 0, y: spawnY, z: 3, yaw: 0, walkPhase: 0, carryingCrate: null, repairingTimer: 0 };
    this.characterProfile = Object.assign({}, KK.DEFAULT_CHARACTER || {
      gender: "male", faceId: "m_stoic", shirtColor: "#d96b27", pantsColor: "#24303c",
      hairColor: "#2a1d15", skinColor: "#e6b89c", height: 1.0, width: 1.0
    });
    try {
      const savedChar = localStorage.getItem("kk_char_profile_v1");
      if (savedChar) Object.assign(this.characterProfile, JSON.parse(savedChar));
    } catch (_) {}
    if (!this.ownedWeapons || !this.ownedWeapons.mosin) {
      this.ownedWeapons = Object.assign({ mosin: { mag: 5, reserve: 30 } }, this.ownedWeapons || {});
    }
    this.equippedWeaponId = null;
    this.footAiming = false;
    this.footAimPitch = 0;
    this.footFireHeld = false;
    this._footJumpY = 0;
    this._footJumpVy = 0;
    this._gunFireCd = 0;
    this._gunReloadTimer = 0;
    this._gunReloadTotal = 0;
    this._gunReloadStage = 0;
    this._gunBoltTimer = 0;
    this._gunBoltTotal = 0;
    this._gunBoltStage = 0;
    this.playerParachute = null;
    this.wantedStars = 0;
    this.wantedDecayTimer = 0;
    this.bustedTimer = 0;
    this.militiaPatrols = [];
    this.remotePolicePatrols = new Map(); // peerId -> synced police rigs
    this.policeRoadblocks = [];
    this.cashDrops = [];
    this.activeHeist = null;
    this._nextPatrolId = 1;
    this._policeSyncAccum = 0;
    this._militiaSirenCd = 0;
    this.playerHp = 100;
    if (typeof this.playerArmor !== "number" || !Number.isFinite(this.playerArmor)) this.playerArmor = 0;
    if (typeof this.playerArmorMax !== "number" || !Number.isFinite(this.playerArmorMax)) this.playerArmorMax = 100;
    if (this.playerArmorTier === undefined) this.playerArmorTier = null;
    this.playerBounty = 0;
    this.playerDead = false;
    this._ragdollState = null;
    this._knockRagdoll = null;
    this._lastRmbAimToggleMs = 0;
    this._wastedTimer = 0;
    this._shellShockTimer = 0;
    this._shellShockPower = 0;
    this._bloodFlashTimer = 0;
    this._footFallStartY = null;
    this._footWasAirborne = false;
    this._monsterDmgCd = 0;
    this._heistCount = 0;
    this._policeRigPool = { jimny: [], toroferro_v12: [], gtr_r35: [], rangerover: [], komodo_turret: [], btr80: [], t72: [] };
    this._militsiyaDecalCache = {};
    this._armoryAimHold = 0;
    this.radioStation = 0;
    this._airStartPos = null;
    this._radialWheelOpen = false;
    this.localAvatar = KK.VehicleBuilder.buildHumanAvatar("YOU", null, this.characterProfile);
    this.localAvatar.visible = false;
    this.scene.add(this.localAvatar);

    this._setBootProgress(92, "Spawning fleet, aviation, cryptids & NPCs...");
    await yieldFrame();
    this.entities = new KK.EntityManager(this.scene, this.world);
    this.boats = new KK.BoatManager(this.scene, this.world);
    if (this.world) this.world.boatsRef = this.boats;
    this.ownedBoats = this.ownedBoats || { patrol: false, strela: false, serna: false, zubr: false };
    this.activeHarborPort = null;
    this.planes = KK.PlaneManager ? new KK.PlaneManager(this.scene, this.world) : null;
    if (this.world) this.world.planesRef = this.planes;
    this.ownedPlanes = this.ownedPlanes || { an2: false, pelikan: false, sokol700: false, su25: false, f15e: false, falke140: false };
    this.activeHangarStrip = null;
    this.planeCamMode = 0;
    this.planeControlMode = 1; // 1 = Full Keyboard (default), 2 = War Thunder Mouse-Aim Instructor ([N] toggles)
    this._planeCannonHeld = false;
    this._planeEjectConfirmUntil = 0;
    this._planeCardCollapsed = false;
    this._lastPlaneCardSig = "";
    this._envAudioAccum = 0;
    this._fpsSmooth = 60;
    this._lowFpsSec = 0;
    this._autoPerfApplied = false;
    this._hadSyncedPolice = false;
    this.progression = KK.ProgressionManager ? new KK.ProgressionManager(this) : null;
    this._winchPullNetCd = 0;
    this.walkingOnBoat = null;    // { boat, isRemote, ownerPeerId, lx, lz } — walkable moving deck!
    this.remoteBoatMount = null;  // { ownerPeerId, boatId, bayIdx, bx, bz, deckY } — car mounted on friend's ship!
    this._pendingCashTx = new Map();
    this.cryptids = new KK.CryptidManager(this.scene, this.world);
    this.plakuchiy = KK.PlakuchiyManager ? new KK.PlakuchiyManager(this.scene, this.world, this.audio) : null;
    this.oceanCryptids = KK.OceanCryptidManager ? new KK.OceanCryptidManager(this.scene, this.world) : null;
    this.savannaMechas = KK.SavannaMechaManager ? new KK.SavannaMechaManager(this.scene, this.world) : null;
    this.aiFortress = KK.AiFortressSystem ? new KK.AiFortressSystem(this.scene, this.world) : null;
    this.vostokFob = KK.VostokFobSystem ? new KK.VostokFobSystem(this.scene, this.world) : null;
    this.datalink = KK.DatalinkSystem ? new KK.DatalinkSystem(this.scene, this.world) : null;
    this.indirectFire = KK.IndirectFireSystem ? new KK.IndirectFireSystem() : null;
    this.artilleryDrone = KK.ArtilleryDroneSystem ? new KK.ArtilleryDroneSystem(this.scene, this.world) : null;
    this.northIslands = KK.NorthIslandsManager ? new KK.NorthIslandsManager(this.scene, this.world) : null;
    this.hazards = new KK.HazardManager(this.scene, this.world);
    this.liveTrailer = KK.LiveTrailer ? new KK.LiveTrailer(this) : null;
    this.liveTrailerV2 = KK.LiveTrailerV2 ? new KK.LiveTrailerV2(this) : null;
    this.fatApeFarm = new KK.FatApeFarm(this.scene, this.world);
    this.housingDistrict = KK.HousingDistrict ? new KK.HousingDistrict(this.scene, this.world) : null;
    this.foodInventory = this.foodInventory || {};
    this.ownedHouseVariants = this.ownedHouseVariants || {};
    this.homeBuffs = this.homeBuffs || {};
    if (this.housingDistrict && this.savedHousePlot && this.savedHousePlot.plotId && this.savedHousePlot.variantId) {
      this.housingDistrict.setPlotHouse(this.savedHousePlot.plotId, {
        variantId: this.savedHousePlot.variantId,
        ownerName: (this.network && this.network.callsign) || (this.account && this.account.username) || "YOU",
        ownerIsLocal: true,
        wallColor: this.savedHousePlot.wallColor,
        accentColor: this.savedHousePlot.accentColor,
        roofColor: this.savedHousePlot.roofColor
      });
    }
    this.captainSlowBar = new KK.CaptainSlowBar(this.scene, this.world);
    this.buttonsMesa = new KK.ButtonsMesa(this.scene, this.world);
    this.milCamp = new KK.MilitaryCamp(this.scene, this.world);
    if (this.ownedVehicles && this.ownedVehicles.t72) this.milCamp.setRelicVisible(false);
    this.bm21Camp = new KK.SecretRelicSite(this.scene, this.world, "bm21");
    if (this.ownedVehicles && this.ownedVehicles.bm21) this.bm21Camp.setRelicVisible(false);
    this.shilkaCamp = new KK.SecretRelicSite(this.scene, this.world, "shilka");
    this.townNpcs = new KK.TownNPCManager(this.scene, this.world);
    this.skinwalker = new KK.SkinwalkerManager(this.scene, this.world);
    this.gasStations = new KK.GasStationManager(this.scene, this.world);
    this._initEventBusAndCombatRegistry();
    this.guidedMissiles = [];
    this.apsFlashTimer = 0;
    this._eraCharges = { front: 2, left: 2, right: 2 };
    this._megaBridgeGhost = null;
    this._megaBridgeGhostCooldown = 0;
    this._megaBridgeGhostMsgIdx = 0;
    this._ghostEchoMessages = [
      "Hey… you really made it all the way out here. Don't forget to enjoy the drive, comrade. See you past the horizon. ✨",
      "200 km/h over the open sea — whatever you're chasing, you're already closer than you think. Keep going. ✨",
      "Same car, same road, different moment. Take a breath — you're doing great out here, comrade. ✨",
      "No cryptids, no storms — just open asphalt and salt air. Proud of how far you've come. Catch you at the city! ✨"
    ];
    if (this.ownedVehicles && this.ownedVehicles.shilka) this.shilkaCamp.setRelicVisible(false);

    this.photoMode = false;
    this._hudAccum = 0;
    this.gfxPreset = "high";
    try { const gp = localStorage.getItem("kk_gfx_preset"); if (gp && ["potato", "low", "med", "high"].includes(gp)) this.gfxPreset = gp; } catch (e) {}
    this.perfOpts = { resScale: 1.0, shadows: true, weatherFx: true, cityDetail: true, fxTrails: true, screenShake: true, ambience: true };
    try {
      const sp = localStorage.getItem("kk_perf_opts_v1");
      if (sp) Object.assign(this.perfOpts, JSON.parse(sp));
    } catch (e) {}
    this.friendsList = {};
    try { this.friendsList = JSON.parse(localStorage.getItem("kk_friends_v1") || "{}") || {}; } catch (e) { this.friendsList = {}; }
    this.pendingScreenshot = false;
    this.turretFrozen = false;
    this.remoteDustEnabled = true;
    this.gradFireCd = 0;
    this.gradFlashTimer = 0;
    this.gradSalvoLeft = 0;
    this.gradSalvoCd = 0;
    this.rockets = [];
    this.shilkaFireCd = 0;
    this.shilkaFlashTimer = 0;
    this.shilkaActiveBarrel = 0;
    this.shilkaRadarOn = true;
    this.camZoom = 1.0;
    this.carriedByPeerId = null;
    this.btrTurretYaw = 0;
    this.p140RwsYaw = 0;
    this.p140RwsPitch = 0;
    this.turretSlewErrorDeg = 0;
    this.btrAimPitch = 0.0;
    this.fcsWorldYaw = 0.0;
    this.fcsWorldPitch = 0.0;
    this.fcsPitchClamped = "";
    this._prevStabQuat = new THREE.Quaternion();
    this._prevStabVid = null;
    this._tmpStabDir = new THREE.Vector3();
    this.btrFireCd = 0;
    this.btrFlashTimer = 0;
    this.mouseFireHeld = false;
    this.mouseAimHeld = false;
    this.coaxFireHeld = false;
    this.t72ReloadTimer = 0;
    this.t72ReloadTotal = 6.5;
    this.t72BarrelRecoil = 0;
    this.t72MainFlash = 0;
    this.barrelSmokeTimer = 0;
    this.barrelSmokeCd = 0;
    this.barrelHeat = 0;
    this.autoBarrelHeat = 0;
    this.t72CoaxCd = 0;
    this.t72CoaxFlash = 0;
    this.thermalMode = 0; // 0 = Day, 1 = FLIR White-Hot Thermal, 2 = 1PN51 Green IR Night Vision
    this.carCruiseOn = false;
    this.carCruiseKmh = 60;
    this.boatCruiseOn = false;
    this.boatCruiseKmh = 60;
    this.smokeClouds = [];
    this.lastLaserDist = "---";
    this.tracers = [];
    this.ridingWithPeerId = null;
    this.ridingPlanePeerId = null;
    this.passengerPlaneCamMode = 0;
    this.timedWork = null;
    this.wipersOn = false;
    this.gpLapStartMs = 0; this.gpNextCheckpoint = 0;
    this.gpLastLapSec = 0;
    this.tutorialStep = this.tutorialComplete ? 99 : 0;
    this.radarFlashTimer = 0;
    this._tutQueue = [];
    this._tutFullText = "";
    this._tutCharIdx = 0;
    this._tutTypeAccum = 0;
    this._tutOnDone = null;
    this._tutStarted = false;
    this._tutDmgTriggered = false;
    this._tutTipShown = false;
    this._tutArrow = this._createTutorialArrow();
    this._odoSaveAccum = 0;
    this._lastSavedOdoM = 0;
    window.addEventListener("beforeunload", () => { try { this._saveProgress(false); } catch (_) {} });
    window.addEventListener("pagehide", () => { try { this._saveProgress(false); } catch (_) {} });
    document.addEventListener("visibilitychange", () => { if (document.hidden) { try { this._saveProgress(false); } catch (_) {} } });
    this.gpInGate = false;
    try { this.gpBestLaps = JSON.parse(localStorage.getItem("kk_gp_best_laps_v1") || "{}"); } catch (_) { this.gpBestLaps = {}; }
    try { this.gpTop5 = JSON.parse(localStorage.getItem("kk_gp_leaderboard_v2") || "[]"); if (!Array.isArray(this.gpTop5)) this.gpTop5 = []; } catch (_) { this.gpTop5 = []; }
    if (this.world && this.world.updateGpLeaderboard && KK.SMOOTH_TARMAC_ZONES) {
      for (const tz of KK.SMOOTH_TARMAC_ZONES) {
        if (tz && tz._leaderboard) this.world.updateGpLeaderboard(this._getTrackTop5(tz.id), "READY — STAGE ON GRID", tz);
      }
    }
    this.gpNextCheckpoint = 0;
    this.gpLastCountdownSec = -1;
    this.gpWasGreen = false;
    this.mechaSquashTimer = 0;
    this.mechaReboundAnim = 0;
    this.windshieldMud = 0;
    this.coopBoostTimer = 0;
    this.coopTargetPeerId = null;
    this.empGlitchTimer = 0;
    this.empKind = null;
    this.cameraShake = 0;
    this.pointerLocked = false;
    for (const lmId of Object.keys(this.claimedLandmarks)) this.world.hideLandmarkBeacon(lmId);
    this.wpBeacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 160, 8),
      new THREE.MeshBasicMaterial({ color: 0x00f5d4, transparent: true, opacity: 0.35 })
    );
    this.scene.add(this.wpBeacon);

    this.camMode = 0;
    this.boatCamMode = 0;
    this._boatCamSmoothY = null; this.camOrbitYaw = 0; this.camOrbitPitch = 0.24;
    this.isDraggingMouse = false; this.camPosSmooth = new THREE.Vector3(-8, 6, 0);
    this._camOffsetSmooth = new THREE.Vector3(0, 3.2, -8.2);
    this._boatCamOffsetSmooth = new THREE.Vector3(0, 10, -24);

    // Pre-allocated scratch math objects & caches (avoid per-frame GC & DOM queries in _loop!)
    this._tmpCamFwd = new THREE.Vector3();
    this._tmpCamRight = new THREE.Vector3();
    this._tmpLRight = new THREE.Vector3();
    this._tmpCamDir = new THREE.Vector3();
    this._tmpCamOrig = new THREE.Vector3();
    this._tmpFocusLocal = new THREE.Vector3();
    this._tmpLocalAim = new THREE.Vector3();
    this._tmpVehFwd = new THREE.Vector3();
    this._tmpInvQuat = new THREE.Quaternion();
    this._cachedWpKey = "";
    this._cachedWpY = 0;
    this._cachedTutKey = "";
    this._cachedTutY = 0;
    this._lrfTimer = 0;
    this._lrfText = ">450m";
    this._autoShiftHintUntil = 0;
    this._elUnderwater = document.getElementById("underwater-overlay");
    this._elEmp = document.getElementById("emp-overlay");
    this._elSight = document.getElementById("gunner-sight-overlay");
    this._elAmmo = document.getElementById("gunner-ammo-readout");
    this._elContextPrompt = document.getElementById("context-prompt");
    this._elDeckBar = document.getElementById("boat-deck-bar");

    this.keys = {};
    this._bindInputs();
    this.ui = new KK.UIManager(this);
    this.startMenu = null;
    if (this._syncDevFlagshipAccess) this._syncDevFlagshipAccess();

    this.network = new KK.LanNetwork({
      onStatus: (txt, online) => {
        const el = document.getElementById("lan-status-pill");
        if (el) { el.textContent = txt; el.className = "lan-pill " + (online ? "online" : "offline"); }
        this._syncDevFlagshipAccess();
      if (this.startMenu && this.startMenu.isOpen) this.startMenu.renderTab();
        if (this.ui && this.ui.activeModal === "players") this.ui.renderOnlinePlayers();
      },
      onWelcome: (msg) => {
        if (msg.isHost && msg.roomCode) {
          this.ui.addChatLine("ONLINE", `Hosting Room ${msg.roomCode}! Share link: ${this.network.getShareInviteUrl()}`, true);
          this.ui.toast(msg.isPublic
            ? `Hosting PUBLIC World ${msg.roomCode} (Max 10)! Listed in Server Browser.`
            : `Hosting Room ${msg.roomCode}! Click the green status pill to copy Invite Link!`);
        } else if (msg.roomCode) {
          this.ui.addChatLine("ONLINE", `Connected to Room ${msg.roomCode}!`, true);
          if (this.housingDistrict && this.housingDistrict.getNetworkSnapshot && this.network && this.network.sendHouseSnapshot) {
            setTimeout(() => {
              if (!this.network || !this.network.connected) return;
              const mySnap = this.housingDistrict.getNetworkSnapshot(true);
              if (mySnap.plots && mySnap.plots.length > 0) {
                this.network.sendHouseSnapshot(mySnap.plots, null);
              }
            }, 350);
          }
        }
        if (this.startMenu && this.startMenu.isOpen) this.startMenu.renderTab();
      },
      onRoomRejected: (reason, msg) => {
        if (reason === "full") {
          const maxP = (msg && msg.maxPlayers) || 10;
          this.ui.toast(`Room ${(msg && msg.roomCode) || ""} is FULL (${maxP}/${maxP} players)!`, true);
        } else if (reason === "locked") {
          this.ui.toast(`Room ${(msg && msg.roomCode) || ""} is LOCKED by the host.`, true);
        } else if (reason === "kicked") {
          this.ui.toast((msg && msg.reason) || "You were kicked by the room host.", true);
        } else if (reason === "host_closed") {
          this.ui.toast(`Host closed room ${(msg && msg.roomCode) || ""}. Returned to Solo Mode.`, true);
        } else if (reason === "timeout") {
          this.ui.toast(`Host of ${(msg && msg.roomCode) || "room"} did not respond. Returned to Solo Mode.`, true);
        }
        if (this.ui && this.ui.activeModal === "players") this.ui.renderOnlinePlayers();
        if (this.startMenu && this.startMenu.isOpen) this.startMenu.renderTab();
      },
      onSnapshot: (snap) => {
        if (typeof snap.bridgeSeed === "number") this.world.applyBridgeSeed(snap.bridgeSeed);
        this.weather.setEnvironment(snap.timeOfDay, snap.weather, snap.timeScale);
        if (snap.brokenPlanks) {
          for (const [bid, arr] of Object.entries(snap.brokenPlanks)) for (const pidx of arr) this.world.breakPlank(bid, pidx);
        }
        if (Array.isArray(snap.brokenTrees)) {
          for (const tid of snap.brokenTrees) this.world.knockDownTree(tid, 1, 0);
        }
        if (Array.isArray(snap.brokenFences)) {
          for (const fid of snap.brokenFences) this.world.smashFence(fid, 1, 0);
        }
        if (snap.milCamp && this.milCamp) {
          this.milCamp.setLocation(snap.milCamp.x, snap.milCamp.z);
        }
        if (snap.bm21Camp && this.bm21Camp) this.bm21Camp.setLocation(snap.bm21Camp.x, snap.bm21Camp.z);
        if (Array.isArray(snap.winches) && this.entities && this.entities.setRemoteWinch) {
          for (const w of snap.winches) {
            if (w && w.ownerPeerId && w.ownerPeerId !== this.network.peerId) {
              this.entities.setRemoteWinch(w.ownerPeerId, Object.assign({ active: true }, w));
            }
          }
        }
        if (snap.shilkaCamp && this.shilkaCamp) this.shilkaCamp.setLocation(snap.shilkaCamp.x, snap.shilkaCamp.z);
        if (Array.isArray(snap.craters)) {
          for (const cr of snap.craters) this.world.addCrater(cr.x, cr.z, cr.r, cr.d);
        }
        if (snap.gasOutages && this.gasStations) this.gasStations.applyOutageSnapshot(snap.gasOutages);
        if (snap.cryptids && !this.network.isHost) {
          this.cryptids.applySyncState(snap.cryptids);
        }
        if (snap.oceanCryptids && !this.network.isHost && this.oceanCryptids) {
          this.oceanCryptids.applySyncState(snap.oceanCryptids);
        }
        if (snap.mecha && !this.network.isHost && this.savannaMechas) {
          const px = this.vehicle ? this.vehicle.pos.x : 0;
          const pz = this.vehicle ? this.vehicle.pos.z : 0;
          this.savannaMechas.applySyncState(snap.mecha, this.audio, this.particles, this.ui, px, pz);
        }
        if (snap.fortress && !this.network.isHost && this.aiFortress) {
          this.aiFortress.applySyncState(snap.fortress, this);
        }
        if ((snap.tornado || snap.hurricane !== undefined) && !this.network.isHost && this.hazards) {
          this.hazards.applySyncState(snap.tornado || null, snap.hurricane);
        }
        if (snap.houses && !this.network.isHost && this.housingDistrict && this.housingDistrict.applyNetworkSnapshot) {
          this.housingDistrict.applyNetworkSnapshot(snap.houses, this);
        }
      },
      onTreeBreak: (msg) => {
        if (msg.treeId) this.world.knockDownTree(msg.treeId, msg.dirX || 1, msg.dirZ || 0);
      },
      onCryptidSync: (msg) => {
        if (!this.network.isHost && msg.cryptids) this.cryptids.applySyncState(msg.cryptids);
      },
      onCryptidCounter: (msg) => {
        if (this.network.isHost && msg.kind) this.cryptids.applyRemoteCounter(msg.kind, msg.amt || 0.25);
      },
      onOceanCryptidSync: (msg) => {
        if (!this.network.isHost && msg.data && this.oceanCryptids) this.oceanCryptids.applySyncState(msg.data);
      },
      onOceanCryptidHit: (msg) => {
        if (this.network.isHost && this.oceanCryptids) this.oceanCryptids.applyRemoteHit(msg, this.audio, this.ui);
      },
      onPlakuchiySync: (msg) => {
        if (!this.network.isHost && msg.data && this.plakuchiy) {
          this.plakuchiy.applyNetworkState(msg.data, 0.15);
        }
      },
      onPlakuchiyHit: (msg) => {
        if (this.network.isHost && this.plakuchiy && msg.dmg > 0) {
          this.plakuchiy.damage(Number(msg.dmg) || 25, msg.hitPos || null, this, false, true);
        }
      },
      onBastionGateToggle: (msg) => {
        if (this.world && this.world.pepelBastions && msg.bastionId) {
          for (let i = 0; i < this.world.pepelBastions.length; i++) {
            const b = this.world.pepelBastions[i];
            if (b.id === msg.bastionId) {
              b.gateOpen = !!msg.gateOpen;
              if (this.audio && this.audio.playImpact) this.audio.playImpact(0.5);
              break;
            }
          }
        }
      },
      onHouseEvent: (msg) => {
        if (this.housingDistrict && this.housingDistrict.applyRemoteHouseEvent) {
          this.housingDistrict.applyRemoteHouseEvent(msg, this);
        }
      },
      onHouseSnapshot: (msg) => {
        if (this.housingDistrict && this.housingDistrict.applyNetworkSnapshot) {
          this.housingDistrict.applyNetworkSnapshot(msg, this);
        }
      },
      onDjPartySync: (msg) => {
        if (this.housingDistrict && msg && msg.state && this.housingDistrict.setBeachPartyState) {
          this.housingDistrict.setBeachPartyState(Object.assign({}, msg.state, { _fromNet: true }), this);
        }
      },
      onMechaSync: (msg) => {
        if (!this.network.isHost && msg.data && this.savannaMechas) {
          const ab = this.boats ? this.boats.activeBoat : null;
          const px = ab ? ab.gx : (this.vehicle ? this.vehicle.pos.x : 0);
          const pz = ab ? ab.gz : (this.vehicle ? this.vehicle.pos.z : 0);
          this.savannaMechas.applySyncState(msg.data, this.audio, this.particles, this.ui, px, pz);
        }
      },
      onFortressSync: (msg) => {
        if (!this.network.isHost && msg.data && this.aiFortress) {
          this.aiFortress.applySyncState(msg.data, this);
        }
      },
      onFortressHit: (msg) => {
        if (this.network.isHost && this.aiFortress && msg.targetId) {
          this.aiFortress.damageTarget(msg.targetId, Number(msg.dmg) || 40, this, true);
        }
      },
      onFortressClaim: (msg) => {
        if (this.aiFortress) {
          this.aiFortress._applyGoldClaim(this, msg.callsign || "ALLY RAIDER", true);
        }
      },
      onArmorHitAck: (msg) => {
        this._onArmorHitAck(msg);
      },
      onFlareThrow: (msg) => {
        if (this.hazards) this.hazards.spawnFlare(msg.x, msg.y, msg.z, msg.vx, msg.vy, msg.vz, true);
      },
      onHazardSync: (msg) => {
        if (!this.network.isHost && this.hazards) this.hazards.applySyncState(msg.tornado, msg.hurricane);
      },
      onLwrPing: (msg) => {
        this._handleIncomingLwrPing(msg);
      },
      onGpRecord: (msg) => {
        if (!msg || typeof msg.timeSec !== "number" || msg.timeSec < 8) return;
        const tz = (KK.SMOOTH_TARMAC_ZONES || []).find((z) => z.id === (msg.trackId || "zolotoy_gp_circuit")) || null;
        this._recordGpLeaderboardEntry(msg.callsign || "DRIVER", msg.carName || "CAR", msg.vehicleId || "", msg.timeSec, false, tz);
      },
      onGpClear: (msg) => {
        if (!msg || !this.clearTrackLeaderboard) return;
        this.clearTrackLeaderboard(msg.trackId || "all", false, true);
        if (this.ui) this.ui.toast(`🗑 ${msg.callsign || "A player"} cleared racetrack leaderboard (${msg.trackId || "all"})!`);
      },
      onCarBump: (msg) => {
        if (!msg) return;
        if (this.onFoot && !this.ridingWithPeerId && !this.ridingPlanePeerId && !this.playerDead) {
          const kvx = Number(msg.vx) || 0, kvy = Math.max(4.5, Number(msg.vy) || 6.5), kvz = Number(msg.vz) || 0;
          const spd = Math.hypot(kvx, kvz);
          if (msg.rag || msg.rsn === "kick" || msg.rsn === "runover" || spd > 5.5) {
            this.footAiming = false;
            this.footFireHeld = false;
            this._knockRagdoll = {
              vx: kvx, vy: kvy, vz: kvz,
              rotX: 0, rotZ: 0,
              spinX: 6.5 + Math.random() * 4.5,
              spinZ: (Math.random() - 0.5) * 8.0,
              timer: msg.rsn === "runover" ? 3.2 : 2.3
            };
            this._footKnock = null;
            if (msg.rsn === "runover" && spd > 10) {
              const ramDmg = Math.min(65, Math.round(14 + spd * 1.6));
              this.damageLocalPlayer(ramDmg, `${msg.callsign || "Driver"} (Run Over)`, null, false);
            }
          } else {
            this._footKnock = { vx: kvx, vy: kvy, vz: kvz, yOff: 0.12 };
          }
          if (this.audio) this.audio.playImpact(msg.rsn === "runover" ? 0.92 : 0.72);
          if (this.ui) {
            const verb = msg.rsn === "kick" ? "kicked you flat" : (msg.rsn === "runover" ? "ran you over" : "sent you flying");
            this.ui.toast(`💥 ${msg.callsign || "A player"} ${verb}!`, true);
          }
        } else if (!this.onFoot && this.vehicle && this.vehicle.applyExternalImpulse) {
          this.vehicle.applyExternalImpulse(msg.vx || 0, msg.vy || 1.5, msg.vz || 0, msg.torque || 2.0);
          if (this.audio && this.audio.playCrash) {
            const bumpMag = Math.hypot(msg.vx || 0, msg.vz || 0);
            this.audio.playCrash(Math.min(1.0, Math.max(0.45, bumpMag / 16)), "player", {
              isHeavy: !!(this.vehicle.spec && this.vehicle.spec.massKg > 5500)
            });
          } else if (this.audio) {
            this.audio.playImpact(0.65);
          }
        }
      },
      onHazardEvent: (msg) => {
        if (this.hazards) this.hazards.handleHazardEvent(msg, this.vehicle, this.ui, this.audio);
      },
      onFenceBreak: (msg) => {
        if (msg.fenceId) this.world.smashFence(msg.fenceId, msg.dirX || 1, msg.dirZ || 0);
      },
      onCashTransfer: (msg) => {
        const amt = Math.floor(Number(msg.amount) || 0);
        if (amt < 1000) return;
        if (!this._seenCashTx) this._seenCashTx = new Set();
        const alreadyCredited = !!(msg.txId && this._seenCashTx.has(msg.txId));
        if (!alreadyCredited) {
          if (msg.txId) {
            this._seenCashTx.add(msg.txId);
            if (this._seenCashTx.size > 200) { const first = this._seenCashTx.values().next().value; this._seenCashTx.delete(first); }
          }
          this.money += amt;
          if (this.audio) this.audio.playCash();
          this._saveProgress(true);
          const from = msg.senderCallsign || "A comrade";
          this.ui.toast(`RECEIVED $${amt.toLocaleString()} from ${from}!`);
          this.ui.addChatLine("BANK", `${from} sent you $${amt.toLocaleString()}!`, true);
          if (this.ui.activeModal === "players") this.ui.renderOnlinePlayers();
        }
        if (msg.txId && msg.peerId && this.network) {
          this.network.send({
            type: "cash_ack",
            targetPeerId: msg.peerId,
            targetCallsign: msg.senderCallsign || "",
            txId: msg.txId,
            receiverCallsign: this.network.callsign,
            amount: amt
          });
        }
      },
      onCashAck: (msg) => {
        if (!msg || !msg.txId || !this._pendingCashTx) return;
        const tx = this._pendingCashTx.get(msg.txId);
        if (tx) {
          clearTimeout(tx.timer);
          if (tx.retry1) clearTimeout(tx.retry1);
          if (tx.retry2) clearTimeout(tx.retry2);
          this._pendingCashTx.delete(msg.txId);
          this.ui.toast(`✓ CONFIRMED: ${msg.receiverCallsign || tx.callsign} received $${tx.amt.toLocaleString()}!`);
        }
      },
      onFriendNotify: (msg) => {
        const from = msg.senderCallsign || "A comrade";
        this.ui.toast(`★ ${from} added you as a Friend! Press [TAB] to add them back.`);
        this.ui.addChatLine("SOCIAL", `${from} added you as a Friend!`, true);
      },
      onCaptainSlowEvent: (msg) => {
        if (this.captainSlowBar && this.captainSlowBar.applyRemoteEvent) this.captainSlowBar.applyRemoteEvent(msg, this);
      },
      onFatApeEvent: (msg) => {
        if (this.fatApeFarm && this.fatApeFarm.applyRemoteEvent) this.fatApeFarm.applyRemoteEvent(msg, this);
      },
      onSkinwalkerSync: (msg) => {
        if (this.skinwalker && this.skinwalker.syncRemote) this.skinwalker.syncRemote(msg.peerId, msg, this.audio, this.vehicle);
      },
      onNpcTrafficSync: (msg) => {
        if (msg && this.entities && this.entities.applyNpcTrafficSync) this.entities.applyNpcTrafficSync(msg.cars);
      },
      onZolotoyTransitSync: (msg) => {
        if (msg && this.world && this.world.applyZolotoyTransitSync) this.world.applyZolotoyTransitSync(msg);
      },
      onSkinwalkerRepel: () => {
        if (this.skinwalker) {
          this.skinwalker.repel(this.audio);
          this.ui.toast("A comrade shot/flared the Skinwalker off your vehicle!!", false);
        }
      },
      onRemoteWinch: (msg) => {
        if (msg && msg.peerId && msg.peerId !== this.network.peerId && this.entities && this.entities.setRemoteWinch) {
          this.entities.setRemoteWinch(msg.peerId, msg);
        }
      },
      onWinchPull: (msg) => {
        if (!this.vehicle || this.onFoot) return;
        const dx = (msg.px || 0) - this.vehicle.pos.x;
        const dy = (msg.py || this.vehicle.pos.y) - this.vehicle.pos.y;
        const dz = (msg.pz || 0) - this.vehicle.pos.z;
        const d = Math.hypot(dx, dz) || 1;
        const st = Math.min(8.5, Number(msg.strength) || 2.5);
        this.vehicle.applyExternalImpulse((dx / d) * st, Math.max(0.25, Math.min(2.2, dy * 0.25 + 0.35)), (dz / d) * st, 0);
      },
      onCoopAssist: (msg) => {
        this._handleIncomingCoopAssist(msg);
      },
      onCarrierSync: (msg) => {
        if (msg.action === "load") {
          this.carriedByPeerId = msg.carrierPeerId || msg.peerId;
          this.onFoot = false; this.localAvatar.visible = false;
          this.vehicle.vel.set(0, 0, 0);
          this.ui.toast(`Loaded onto ${msg.sender || "a friend"}'s Car-Carrier Trailer! Press [5] or [F] to unload.`);
        } else if (msg.action === "unload") {
          this.carriedByPeerId = null;
          this.vehicle.pos.y += 0.6;
          this.vehicle.vel.set(0, 0, 0);
          this.ui.toast(`Unloaded off ${msg.sender || "friend"}'s Car-Carrier Trailer!`);
        }
      },
      onWeaponFire: (msg) => {
        if (msg.peerId && this.network && msg.peerId === this.network.peerId) return;
        const cal = msg.cal || 14.5;
        this._spawnTracerBeam(msg.x0, msg.y0, msg.z0, msg.x1, msg.y1, msg.z1, cal >= 35 ? 0xff9f1c : 0xffd166, cal >= 35 ? 0.11 : 0.05);
        const lp = this._getLiveListenerPos();
        const d = Math.hypot((msg.x0 || 0) - lp.x, (msg.z0 || 0) - lp.z);
        if (d < 920) {
          if (cal >= 35 && this.audio.play40mmAutoKanone) this.audio.play40mmAutoKanone(d);
          else if (cal >= 26 && this.audio.playKPVTShot) this.audio.playKPVTShot(cal, d);
          else if (cal >= 20 && this.audio.playShilka23mm) this.audio.playShilka23mm(d);
          else if (cal >= 12 && cal < 16 && this.audio.playKPVTShot) this.audio.playKPVTShot(cal, d);
          else if (this.audio.playRealisticGunshot) this.audio.playRealisticGunshot(cal, d, msg.wid || null);
          else this.audio.playKPVTShot(cal, d);
        }
        if (msg.peerId && this.network && this.network.remotePlayers) {
          const shooterRp = this.network.remotePlayers.get(msg.peerId);
          if (shooterRp && shooterRp.onFoot && shooterRp.avatar && shooterRp.avatar.userData && shooterRp.avatar.userData.triggerWeaponFlash) {
            shooterRp.avatar.userData.triggerWeaponFlash();
          }
          // v22.0 ZERO-PHANTOM-HIT PvP: Shooter-confirmed hit registration + honest near-miss shell shock!
          if (this.onFoot && !this.playerDead && !this.ridingWithPeerId && !this.ridingPlanePeerId) {
            const sx = (msg.x1 || 0) - (msg.x0 || 0), sy = (msg.y1 || 0) - (msg.y0 || 0), sz = (msg.z1 || 0) - (msg.z0 || 0);
            const sLen = Math.hypot(sx, sy, sz) || 1;
            const rdx = sx / sLen, rdy = sy / sLen, rdz = sz / sLen;
            const sName = (shooterRp && shooterRp.callsign) ? shooterRp.callsign : "Another Player";
            const isConfirmedFootHit = !!(msg.hitPid && this.network && msg.hitPid === this.network.peerId);
            if (isConfirmedFootHit) {
              const dEnd = Math.hypot((msg.x1 || 0) - this.playerFoot.x, (msg.z1 || 0) - this.playerFoot.z);
              if (dEnd < 9.5) {
                const pvpDmg = Math.min(98, Math.max(14, Number(msg.hitDmg) || (cal * 4.2)));
                this.damageLocalPlayer(pvpDmg, sName, { x: rdx * 4.2, y: 1.6, z: rdz * 4.2 }, cal >= 30, msg.peerId || null);
              }
            } else if (!msg.hitPid) {
              // Near-miss crack & shell shock ONLY (no phantom ray hits through hills/walls!)
              const vx = this.playerFoot.x - (msg.x0 || 0), vy = (this.playerFoot.y + 1.0) - (msg.y0 || 0), vz = this.playerFoot.z - (msg.z0 || 0);
              const proj = vx * rdx + vy * rdy + vz * rdz;
              if (proj > 0.5 && proj < sLen) {
                const perp = Math.hypot(vx - rdx * proj, vy - rdy * proj, vz - rdz * proj);
                if (perp < 4.5 && this.audio && this.audio.playBulletCrack) {
                  this.audio.playBulletCrack(perp < 1.8);
                }
              }
            }
          }
        }
        const shellKind = cal >= 35 ? "auto40" : (cal >= 28 ? "auto30" : (cal >= 20 ? "auto23" : "mg"));
        const ox = msg.ox !== undefined ? msg.ox : msg.x0;
        const oy = msg.oy !== undefined ? msg.oy : msg.y0;
        const oz = msg.oz !== undefined ? msg.oz : msg.z0;
        const hitInfo = msg.hp ? { hitPeerId: msg.hp, lx: msg.hlx, ly: msg.hly, lz: msg.hlz, part: msg.hpart, nx: msg.hnx, ny: msg.hny, nz: msg.hnz } : null;
        this._applyIncomingOrdnanceDamage(msg.x1, msg.y1, msg.z1, shellKind, cal, false, ox, oy, oz, msg.peerId || null, hitInfo);
        if (this.network.isHost || this.network.mode === "offline") {
          this.cryptids.applyBulletHit(msg.x1, msg.y1, msg.z1, this.audio, cal >= 35, cal);
        }
      },
      onCannonFire: (msg) => {
        if (msg.peerId && this.network && msg.peerId === this.network.peerId) return;
        const sh = msg.shell || "he";
        const cal = msg.cal || ((sh === "ap140" || sh === "hesh140" || sh === "therm140" || sh === "rlg140") ? 140 : 125);
        const isAp = (sh === "ap" || sh === "ap140");
        const col = isAp ? 0x7df9ff : ((sh === "therm" || sh === "therm140") ? 0xff4500 : 0xff7b1c);
        this._spawnTracerBeam(msg.x0, msg.y0, msg.z0, msg.x1, msg.y1, msg.z1, col, cal >= 140 ? 0.22 : 0.14);
        const lp = this._getLiveListenerPos();
        const d = Math.hypot((msg.x0 || 0) - lp.x, (msg.z0 || 0) - lp.z);
        if (d < 1300) {
          if (cal >= 140 && this.audio.play140mmEtcBlast) this.audio.play140mmEtcBlast(d);
          else this.audio.playTank125mmBlast(cal, d);
          const dImp = Math.hypot((msg.x1 || 0) - lp.x, (msg.z1 || 0) - lp.z);
          if (dImp < 160 && this.audio.playShellWhistle) this.audio.playShellWhistle(cal);
          this.cameraShake = Math.max(this.cameraShake, Math.max(0, 1 - d / 420) * 0.65);
        }
        this.particles.emitCrashBurst(msg.x1, msg.y1 + 0.8, msg.z1, isAp ? 0.75 : 2.2, "rock", this.weather.weather);
        if (d < 380) {
          const rDir = new THREE.Vector3((msg.x1 || 0) - (msg.x0 || 0), (msg.y1 || 0) - (msg.y0 || 0), (msg.z1 || 0) - (msg.z0 || 0)).normalize();
          this.particles.emitMuzzleShockwave(new THREE.Vector3(msg.x0 || 0, msg.y0 || 0, msg.z0 || 0), rDir, this.world, this.weather.weather, cal >= 140 ? 1.85 : 1.35, false);
        }
        const ox = msg.ox !== undefined ? msg.ox : msg.x0;
        const oy = msg.oy !== undefined ? msg.oy : msg.y0;
        const oz = msg.oz !== undefined ? msg.oz : msg.z0;
        const hitInfo = msg.hp ? { hitPeerId: msg.hp, lx: msg.hlx, ly: msg.hly, lz: msg.hlz, part: msg.hpart, nx: msg.hnx, ny: msg.hny, nz: msg.hnz } : null;
        if (msg.hitPid && this.network && msg.hitPid === this.network.peerId && this.onFoot && !this.playerDead && !this.ridingWithPeerId && !this.ridingPlanePeerId) {
          const sRp = this.network.remotePlayers ? this.network.remotePlayers.get(msg.peerId) : null;
          const kAng = Math.atan2(this.playerFoot.x - (msg.x0 || 0), this.playerFoot.z - (msg.z0 || 0));
          this.damageLocalPlayer(98, `${(sRp && sRp.callsign) || "Tank"} (${cal}mm)`, { x: Math.sin(kAng) * 14, y: 7.5, z: Math.cos(kAng) * 14 }, true, msg.peerId || null);
        }
        this._applyIncomingOrdnanceDamage(msg.x1, msg.y1, msg.z1, sh, cal, false, ox, oy, oz, msg.peerId || null, hitInfo);
        if (this.network.isHost || this.network.mode === "offline") {
          this.cryptids.applyCannonHit(msg.x1, msg.y1, msg.z1, sh, this.audio, cal);
        }
      },
      onSmokePop: (msg) => {
        this._spawnSmokeScreenAt(msg.x, msg.y, msg.z, msg.yaw || 0);
        const lp = this._getLiveListenerPos();
        if (Math.hypot((msg.x || 0) - lp.x, (msg.z || 0) - lp.z) < 280) this.audio.playSmokePop();
      },
      onCraterAdd: (msg) => {
        this.world.addCrater(msg.x, msg.z, msg.r || 6.0, msg.d || 1.8);
      },
      onGasExplode: (msg) => {
        if (this.gasStations) this.gasStations.detonateStation(msg.townId, this, true);
      },
      onPlaneFlare: (msg) => {
        if (this.planes && this.planes.spawnRemoteFlare) this.planes.spawnRemoteFlare(msg, this);
      },
      onPlaneCrash: (msg) => {
        if (this.planes && this.planes.spawnRemoteCrash) this.planes.spawnRemoteCrash(msg, this);
      },
      onPoliceSync: (msg) => {
        if (this._applyRemotePoliceSync) this._applyRemotePoliceSync(msg);
      },
      onPoliceHit: (msg) => {
        if (this._applyRemotePoliceHit) this._applyRemotePoliceHit(msg);
      },
      onBoatFire: (msg) => {
        if (this.boats && this.boats.spawnRemoteNavalProjectile) this.boats.spawnRemoteNavalProjectile(msg, this);
      },
      onBoatHit: (msg) => {
        if (this.boats && this.boats.applyRemoteNavalHit) this.boats.applyRemoteNavalHit(msg, this);
      },
      onBoatDetonate: (msg) => {
        if (this.boats && this.boats.triggerNavalCatastrophicExplosion) {
          const sp = (KK.BOATS && msg.boatId && KK.BOATS[msg.boatId]) ? KK.BOATS[msg.boatId] : { len: msg.len || 120, width: 20, isBattleship: !!msg.isBB, name: msg.name || "WARSHIP" };
          this.boats.triggerNavalCatastrophicExplosion(msg.x, msg.y, msg.z, sp, { isMagDet: !!msg.isMagDet, game: this, broadcast: false, noAoE: true });
        }
      },
      onBountyEvent: (msg) => {
        if (this._applyBountyEvent) this._applyBountyEvent(msg);
      },
      onHeistAlert: (msg) => {
        const who = msg.callsign || "A driver";
        const where = msg.townName || "an Oblast Armory";
        if (this.ui) {
          this.ui.toast(`🚨 DISPATCH: ${who} is holding up ${where} Armory!`, true);
          this.ui.addChatLine("DISPATCH", `🚨 ${who} triggered an armed robbery at ${where}!`, true);
        }
      },
      onRocketFire: (msg) => {
        if (msg.peerId && this.network && msg.peerId === this.network.peerId) return;
        if ((msg.kind === "AAM" || msg.kind === "AGM") && this.planes && this.planes.spawnRemoteMissile) {
          this.planes.spawnRemoteMissile(msg, this);
          return;
        }
        this._spawnBallisticRocket(msg.x, msg.y, msg.z, msg.vx, msg.vy, msg.vz, false, msg.peerId || null);
        const lp = this._getLiveListenerPos();
        if (Math.hypot((msg.x || 0) - lp.x, (msg.z || 0) - lp.z) < 550) this.audio.playKatyushaRocket();
        if (Math.hypot((msg.x || 0) - lp.x, (msg.z || 0) - lp.z) < 280) {
          const rkDir = new THREE.Vector3(msg.vx || 0, msg.vy || 0, msg.vz || 1).normalize();
          this.particles.emitMuzzleShockwave(new THREE.Vector3(msg.x || 0, msg.y || 0, msg.z || 0), rkDir, this.world, this.weather.weather, 0.95, true);
        }
      },
      onVehicleRam: (msg) => {
        this.vehicle.applyExternalImpulse(msg.dvx || 0, msg.dvy || 0, msg.dvz || 0, msg.spin || 0);
        if (this.audio && this.audio.playCrash) {
          const ramMag = Math.hypot(msg.dvx || 0, msg.dvz || 0);
          this.audio.playCrash(Math.min(1.0, Math.max(0.68, ramMag / 15)), "player", {
            isHeavy: !!(this.vehicle && this.vehicle.spec && this.vehicle.spec.massKg > 5500)
          });
        } else if (this.audio) {
          this.audio.playImpact(0.95);
        }
        this.particles.emitCrashBurst(this.vehicle.pos.x, this.vehicle.pos.y + 0.6, this.vehicle.pos.z, 1.0, "rock", this.weather.weather);
        this.ui.toast(`SMASH!! ${msg.callsign || "A LAN driver"} RAMMED YOUR RIG!`, true);
      },
      onRoster: (peers) => this.ui.updateRoster(peers),
      onEnvSync: (msg) => {
        this.weather.setEnvironment(msg.timeOfDay, msg.weather, msg.timeScale);
        if (msg.weatherChanged) this.ui.toast("Weather shifted to " + msg.weather.toUpperCase() + "!");
      },
      onSleepSync: (msg) => this._onNetworkSleepSync(msg),
      onSleepComplete: (msg) => this._onNetworkSleepComplete(msg),
      onPlankBreak: (msg) => {
        this.world.breakPlank(msg.bridgeId, msg.plankIdx);
        this.audio.playWoodSnap();
        this.ui.toast(`BRIDGE PLANK SNAPPED on ${msg.bridgeName || msg.bridgeId}!`, true);
      },
      onBridgeRepair: () => { this.world.repairAllBridges(); this.ui.toast("All snapped bridges have been rebuilt!"); },
      onChat: (msg) => {
        this.ui.addChatLine(msg.sender || "DRIVER", msg.text || "", !!msg.system);
        if (!msg.system && msg.peerId && this.showSpeechBubble) {
          this.showSpeechBubble(msg.peerId, msg.text || "");
        }
      },
      onRemoteSpawn: (rp) => {
        this._spawnRemoteVisuals(rp);
        if (this.housingDistrict && this.housingDistrict.getNetworkSnapshot && this.network && this.network.sendHouseSnapshot) {
          const snap = this.housingDistrict.getNetworkSnapshot();
          if ((snap.plots && snap.plots.length > 0) || (snap.beachParty && snap.beachParty.on)) {
            this.network.sendHouseSnapshot(snap.plots, snap.beachParty);
          }
        }
      },
      onRemoteVehicleChange: (rp) => this._rebuildRemoteRig(rp),
      onPeerLeft: (pid, cs) => {
        const rp = this.network.remotePlayers.get(pid);
        if (rp) {
          if (rp.rig) { this.scene.remove(rp.rig.root); this._disposeObject3D(rp.rig.root); }
          if (rp.avatar) { this.scene.remove(rp.avatar); this._disposeObject3D(rp.avatar); }
          if (rp.trailerRig) { this.scene.remove(rp.trailerRig.root); this._disposeObject3D(rp.trailerRig.root); }
        }
        if (this.entities && this.entities.removeRemoteWinch) this.entities.removeRemoteWinch(pid);
        if (this.boats && this.boats.removeRemoteBoat) this.boats.removeRemoteBoat(pid);
        if (this.skinwalker && this.skinwalker.removeRemote) this.skinwalker.removeRemote(pid);
        if (this._clearRemotePoliceForPeer) this._clearRemotePoliceForPeer(pid);
        if (this.housingDistrict && this.housingDistrict.clearRemoteHousesForPeer) this.housingDistrict.clearRemoteHousesForPeer(pid);
        this.ui.addChatLine("DISPATCH", `${cs || pid} left the Oblast.`, true);
      },
      onConvoys: (convoys, evMsg) => {
        if (evMsg && evMsg.type === "convoy_create") this.ui.toast(`LAN CONVOY LAUNCHED: ${evMsg.convoy.title}! Press [J] to join!`);
        if (this.ui.activeModal === "contracts") this.ui.renderContracts();
      }
    });

    if (this.account && this.account.username) this.network.callsign = this.account.username;
    const hostInput = document.getElementById("lan-host-input"), csInput = document.getElementById("lan-callsign-input");
    if (csInput) csInput.value = this.network.callsign;

    // Auto-join if opened via shared Invite Link (?room=KK-XXXX) or auto-host public (?host=public) from servers.html
    const urlParams = new URLSearchParams(window.location.search);
    const urlRoom = urlParams.get("room");
    const urlHost = urlParams.get("host");
    if (urlRoom && urlRoom.trim()) {
      const cleanRoom = urlRoom.trim().toUpperCase();
      if (hostInput) hostInput.value = cleanRoom;
      this.network.joinRoom(cleanRoom, this.network.callsign);
    } else if (urlHost && urlHost.trim().toLowerCase() === "public") {
      const pubChk = document.getElementById("lan-public-chk");
      if (pubChk) pubChk.checked = true;
      this.network.hostRoom(this.network.callsign, { isPublic: true });
    } else {
      if (hostInput) hostInput.value = "";
      if (this.network.cb.onStatus) this.network.cb.onStatus("SOLO MODE — CLICK HOST OR JOIN", false);
    }

    // Immediately verify & hydrate any saved local browser account on boot (including Silver Dev unlock!)
    if (this.account && this.account.username) this._autoLoginSavedAccount();

    // Periodic server account cloud auto-save every 15s
    setInterval(() => {
      this._saveProgress(false);
    }, 15000);

    window.__GAME__ = this;
    this.startMenu = new KK.StartMenu(this);
    let hasCustomPerf = false;
    try { hasCustomPerf = !!localStorage.getItem("kk_perf_opts_v1"); } catch (_) {}
    let hasSavedGfx = false;
    try { hasSavedGfx = !!localStorage.getItem("kk_gfx_preset"); } catch (_) {}
    this._userChoseGfx = !!(hasSavedGfx || hasCustomPerf);
    if (!hasCustomPerf && !hasSavedGfx && (KK.IS_INTEGRATED_GPU || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4))) {
      this.gfxPreset = "low";
    }
    if (hasCustomPerf) {
      if (this.gfxPreset === "potato") { KK.CHUNK_RADIUS = 1; this._shadowStride = 1; }
      else if (this.gfxPreset === "low") { KK.CHUNK_RADIUS = 2; this._shadowStride = 1; }
      else if (this.gfxPreset === "med") {
        KK.CHUNK_RADIUS = 2;
        this._shadowStride = 1;
        if (this.weather && this.weather.sunLight && this.weather.sunLight.shadow) {
          this.weather.sunLight.shadow.mapSize.set(1024, 1024);
          if (this.weather.sunLight.shadow.map) { this.weather.sunLight.shadow.map.dispose(); this.weather.sunLight.shadow.map = null; }
        }
      }
      this._applyPerfOpts(true);
    } else if (this.gfxPreset && this.gfxPreset !== "high") {
      this.setGraphicsPreset(this.gfxPreset, true);
    } else {
      this._applyPerfOpts(true);
    }
    this._setBootProgress(100, "Ready to deploy!");
    this.lastTime = performance.now();
    this._loop = this._loop.bind(this);
    requestAnimationFrame(this._loop);

    // #94 Post-loading headphones recommendation splash (opaque backdrop underneath boot loader so garage never flashes)
    if (!document.getElementById("kk-headphones-splash")) {
      const sp = document.createElement("div");
      sp.id = "kk-headphones-splash";
      sp.style.cssText = "position:fixed;inset:0;z-index:9998;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at center,#0d1522 0%,#05080f 100%);color:#e2e8f0;font-family:Inter,system-ui,sans-serif;opacity:1;transition:opacity 0.65s ease;cursor:pointer;";
      sp.innerHTML = `
        <div class="kk-hp-inner" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;opacity:0;transition:opacity 0.55s ease;">
          <svg viewBox="0 0 24 24" width="54" height="54" fill="none" stroke="#38bdf8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>
          </svg>
          <div style="font-size:18px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:#f8fafc;">For the best experience, please wear headphones</div>
          <div style="font-size:12px;color:#94a3b8;letter-spacing:0.04em;">Spatial Engine, Storm &amp; Combat Audio Enabled • Click anywhere to continue</div>
        </div>`;
      const dismiss = () => {
        if (sp._dismissed) return;
        sp._dismissed = true;
        sp.style.opacity = "0";
        setTimeout(() => { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 680);
      };
      sp.addEventListener("click", dismiss);
      document.body.appendChild(sp);
      const inner = sp.querySelector(".kk-hp-inner");
      requestAnimationFrame(() => { if (inner) inner.style.opacity = "1"; });
      setTimeout(dismiss, 2600);
    }

    const bootLoader = document.getElementById("kk-boot-loader");
    if (bootLoader) {
      bootLoader.classList.add("hidden");
      setTimeout(() => { if (bootLoader.parentNode) bootLoader.style.display = "none"; }, 320);
    }
  }

  _initEventBusAndCombatRegistry() {
    this.events = KK.Events || null;
    this.combatRegistry = KK.CombatRegistry || null;
    this.inputRouter = KK.InputRouter ? new KK.InputRouter() : null;

    if (this.events) {
      this.events.clear();
      this.events.on("hud:toast", (p) => {
        if (this.ui && p && p.msg) this.ui.toast(p.msg, !!p.urgent);
      });
      this.events.on("fx:shake", (p) => {
        if (p && typeof p.amount === "number") this.cameraShake = Math.max(this.cameraShake || 0, p.amount);
      });
      this.events.on("player:reward", (p) => {
        if (!p) return;
        if (p.money) this.money = (this.money || 0) + p.money;
        if (this.progression && p.xp) this.progression.addXp(p.xp, p.reason || "Combat Reward");
        if (this.progression && p.unlock) this.progression.unlock(p.unlock);
      });
      this.events.on("combat:hit", (p) => {
        if (this.showCombatHitmarker && p) this.showCombatHitmarker(p.kind || "pen", p.label || "");
      });
      this.events.on("combat:kill", (p) => {
        if (!p) return;
        if (this.showCombatHitmarker) this.showCombatHitmarker("kill", p.label || "TARGET DESTROYED");
        if (p.money || p.xp || p.unlock) this.events.emit("player:reward", p);
        if (p.toast && this.ui) this.ui.toast(p.toast, !!p.urgent);
      });
    }

    if (!this.combatRegistry) return;
    this.combatRegistry.clear();
    const game = this;

    // 1. Bastion-140 AI Fortress (Coastal/AA/SAM installations, pillboxes, UCAV drones)
    if (this.aiFortress) {
      this.combatRegistry.registerProvider({
        id: "ai_fortress",
        domains: ["ground", "air", "structure"],
        raycast: (ox, oy, oz, dx, dy, dz, maxDist, opts) =>
          game.aiFortress.checkProjectileHit(ox, oy, oz, dx, dy, dz, maxDist, opts.dmg || 80, opts.calMm || 40, game),
        applyExplosion: (gx, gy, gz, radius, dmg) =>
          game.aiFortress.applyExplosionAt ? game.aiFortress.applyExplosionAt(gx, gy, gz, radius, dmg, game) : false,
        getRadarContacts: (ox, oy, oz, maxRange, domains) => {
          const out = [];
          const wantSurf = !domains || domains.includes("ground") || domains.includes("structure") || domains.includes("sea");
          const wantAir = !domains || domains.includes("air");
          if (wantSurf && Array.isArray(game.aiFortress.installations)) {
            for (const inst of game.aiFortress.installations) {
              if (!inst || inst.dead) continue;
              const d = Math.hypot(inst.gx - ox, inst.gz - oz);
              if (d > maxRange) continue;
              out.push({ id: `fort_${inst.id}`, gx: inst.gx, gy: inst.gy + 4.0, gz: inst.gz, vx: 0, vy: 0, vz: 0, label: inst.label || "BASTION BATTERY", type: "fortress", domain: "structure", dist: d, ref: inst });
            }
          }
          if (wantSurf && Array.isArray(game.aiFortress.pillboxes)) {
            for (const pb of game.aiFortress.pillboxes) {
              if (!pb || pb.dead) continue;
              const d = Math.hypot(pb.gx - ox, pb.gz - oz);
              if (d > maxRange) continue;
              out.push({ id: `fort_pb_${pb.id}`, gx: pb.gx, gy: pb.gy + 2.5, gz: pb.gz, vx: 0, vy: 0, vz: 0, label: pb.label || "PILLBOX", type: "fortress", domain: "structure", dist: d, ref: pb });
            }
          }
          if (wantAir && Array.isArray(game.aiFortress.drones)) {
            for (const dr of game.aiFortress.drones) {
              if (!dr || dr.dead) continue;
              const d = Math.hypot(dr.gx - ox, dr.gy - oy, dr.gz - oz);
              if (d > maxRange) continue;
              out.push({ id: `fort_dr_${dr.id}`, gx: dr.gx, gy: dr.gy, gz: dr.gz, vx: dr.vx || 0, vy: dr.vy || 0, vz: dr.vz || 0, label: dr.label || "FORTRESS UCAV", type: "air", domain: "air", dist: d, ref: dr });
            }
          }
          return out;
        }
      });
    }

    // 2. Savanna Mechas
    if (this.savannaMechas) {
      this.combatRegistry.registerProvider({
        id: "savanna_mechas",
        domains: ["ground"],
        raycast: (ox, oy, oz, dx, dy, dz, maxDist, opts) =>
          game.savannaMechas.checkProjectileHit(ox, oy, oz, dx, dy, dz, maxDist, opts.calMm || 40, game.particles, game.audio)
      });
    }

    // 3. Ocean Cryptids (IJN Yamato, Kraken, Megalodon)
    if (this.oceanCryptids) {
      this.combatRegistry.registerProvider({
        id: "ocean_cryptids",
        domains: ["sea"],
        getRadarContacts: (ox, oy, oz, maxRange) => {
          const out = [];
          const oc = game.oceanCryptids;
          if (oc.yamato && oc.yamato.active) {
            const d = Math.hypot(oc.yamato.gx - ox, oc.yamato.gz - oz);
            if (d <= maxRange) out.push({ id: "yamato", gx: oc.yamato.gx, gy: oc.yamato.gy + 12, gz: oc.yamato.gz, vx: oc.yamato.vx || 0, vy: 0, vz: oc.yamato.vz || 0, label: "IJN YAMATO", type: "yamato", domain: "sea", dist: d, ref: oc.yamato });
          }
          if (oc.kraken && oc.kraken.active) {
            const d = Math.hypot(oc.kraken.gx - ox, oc.kraken.gz - oz);
            if (d <= maxRange) out.push({ id: "kraken", gx: oc.kraken.gx, gy: oc.kraken.gy + 6, gz: oc.kraken.gz, vx: 0, vy: 0, vz: 0, label: "KRAKEN", type: "cryptid", domain: "sea", dist: d, ref: oc.kraken });
          }
          if (oc.megalodon && oc.megalodon.active) {
            const d = Math.hypot(oc.megalodon.gx - ox, oc.megalodon.gz - oz);
            if (d <= maxRange) out.push({ id: "megalodon", gx: oc.megalodon.gx, gy: oc.megalodon.gy + 3, gz: oc.megalodon.gz, vx: 0, vy: 0, vz: 0, label: "MEGALODON", type: "cryptid", domain: "sea", dist: d, ref: oc.megalodon });
          }
          return out;
        }
      });
    }

    // 4. Enemy Naval Fleet (Corvettes / Destroyers)
    if (this.boats) {
      this.combatRegistry.registerProvider({
        id: "naval_fleet",
        domains: ["sea"],
        getRadarContacts: (ox, oy, oz, maxRange) => {
          const out = [];
          const list = game.boats.enemyBoats || [];
          for (let i = 0; i < list.length; i++) {
            const eb = list[i];
            if (!eb || eb.sunk || eb.hp <= 0) continue;
            const d = Math.hypot(eb.gx - ox, eb.gz - oz);
            if (d > maxRange) continue;
            out.push({ id: `ship_${i}_${eb.label || "enemy"}`, gx: eb.gx, gy: eb.gy + 6, gz: eb.gz, vx: Math.sin(eb.yaw || 0) * (eb.speed || 0), vy: 0, vz: Math.cos(eb.yaw || 0) * (eb.speed || 0), label: eb.label || "HOSTILE SHIP", type: "ship", domain: "sea", dist: d, ref: eb });
          }
          return out;
        }
      });
    }

    // 5. Town NPCs, North Islands & Gas Stations (Explosion Splash)
    if (this.townNpcs) {
      this.combatRegistry.registerProvider({
        id: "town_npcs",
        domains: ["ground"],
        applyExplosion: (gx, gy, gz, radius, dmg, opts) => {
          if (!game.townNpcs.applyExplosionBlast) return false;
          game.townNpcs.applyExplosionBlast(gx, gy, gz, radius, (opts && opts.blastPwr) || 1.0, game.audio, game.particles, game.ui, game, (opts && opts.srcLbl) || "EXPLOSION");
          return true;
        }
      });
    }
    if (this.northIslands) {
      this.combatRegistry.registerProvider({
        id: "north_islands",
        domains: ["ground", "structure"],
        applyExplosion: (gx, gy, gz, radius, dmg) => {
          if (!game.northIslands.applyExplosionBlast) return false;
          game.northIslands.applyExplosionBlast(gx, gy, gz, radius, dmg, game.audio, game.particles, game.ui, game);
          return true;
        }
      });
    }
    if (this.gasStations) {
      this.combatRegistry.registerProvider({
        id: "gas_stations",
        domains: ["structure"],
        applyExplosion: (gx, gy, gz, radius) =>
          game.gasStations.checkProjectileHit ? game.gasStations.checkProjectileHit(gx, gy, gz, radius, game, false) : false
      });
    }
  }

};

KK.Game.prototype._createTutorialArrow = function() {
  const grp = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: 0xffbe0b });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 3.2, 8), mat);
  shaft.position.y = 3.2; grp.add(shaft);
  const head = new THREE.Mesh(new THREE.ConeGeometry(1.35, 2.4, 8), mat);
  head.rotation.x = Math.PI; head.position.y = 0.8; grp.add(head);
  grp.visible = false;
  this.scene.add(grp);
  return grp;
};
