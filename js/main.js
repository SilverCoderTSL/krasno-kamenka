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
    this._armorRaycaster = new THREE.Raycaster();
    this._armorMouseNdc = new THREE.Vector2();
    this._armorMousePx = { x: 0, y: 0 };
    this.fcsLaserOn = false;
    this.lwrAlertTimer = 0;
    this.lwrAlertBearing = "";
    this.tankModules = { turretRing: 100, gunBreech: 100, gunBarrel: 100, lwsSensor: 100, secBarrel: 100 };
    this.ammoRackLIntact = true;
    this.ammoRackRIntact = true;
    this.cookoffJetTimer = 0;
    this.turretPopActive = false;
    this.turretPopY = 0;
    this.turretPopVy = 0;
    this.turretPopPitch = 0;
    this.turretPopRoll = 0;
    this._lastTurretYawForWhine = 0;
    this._turretWhineCd = 0;
    this.tutorialComplete = false;
    this.seenTutorialTips = {};
    this.tipsEnabled = true;
    this._loadProgress();

    this.canvas = document.getElementById("game-canvas");
    let _bootGfx = "high";
    try { _bootGfx = localStorage.getItem("kk_gfx_preset") || ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? "low" : "high"); } catch (_) {}
    const _useAA = (_bootGfx !== "potato" && _bootGfx !== "low");
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: _useAA, powerPreference: "high-performance", stencil: false });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.0));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this._shadowFrame = 0;
    this._contextLost = false;
    this._perfHudVisible = false;
    this._perfHudAccum = 0;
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
      if (e.code === "F3") {
        e.preventDefault();
        this._perfHudVisible = !this._perfHudVisible;
        const el = document.getElementById("kk-perf-hud");
        if (el) el.classList.toggle("hidden", !this._perfHudVisible);
      }
    });

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.25, 4800);
    // Zero-GC scratch math objects for hot loops
    this._tmpQ1 = new THREE.Quaternion();
    this._tmpQ2 = new THREE.Quaternion();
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
    this._shadowStride = 2;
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
    this.playerArmor = 0;
    this.playerArmorMax = 100;
    this.playerArmorTier = null;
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
    this._policeRigPool = { jimny: [], toroferro_v12: [], btr80: [], t72: [] };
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
    this.ownedBoats = { patrol: false, strela: false, serna: false, zubr: false };
    this.activeHarborPort = null;
    this.planes = KK.PlaneManager ? new KK.PlaneManager(this.scene, this.world) : null;
    this.ownedPlanes = this.ownedPlanes || { an2: false, pelikan: false, sokol700: false, su25: false, f15e: false, falke140: false };
    this.activeHangarStrip = null;
    this.planeCamMode = 0;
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
    this.oceanCryptids = KK.OceanCryptidManager ? new KK.OceanCryptidManager(this.scene, this.world) : null;
    this.savannaMechas = KK.SavannaMechaManager ? new KK.SavannaMechaManager(this.scene, this.world) : null;
    this.aiFortress = KK.AiFortressSystem ? new KK.AiFortressSystem(this.scene, this.world) : null;
    this.northIslands = KK.NorthIslandsManager ? new KK.NorthIslandsManager(this.scene, this.world) : null;
    if (this.world && this.world.updateGpLeaderboard) this.world.updateGpLeaderboard(this.gpTop5, "RED — WAIT FOR GREEN");
    this.hazards = new KK.HazardManager(this.scene, this.world);
    this.fatApeFarm = new KK.FatApeFarm(this.scene, this.world);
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
          this.ui.toast(`Hosting Room ${msg.roomCode}! Click the green status pill to copy Invite Link!`);
        } else if (msg.roomCode) {
          this.ui.addChatLine("ONLINE", `Connected to Room ${msg.roomCode}!`, true);
        }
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
                if (perp < 4.5) {
                  this.triggerShellShock(perp < 1.8 ? 0.65 : 0.30, perp < 1.8);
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
      onChat: (msg) => this.ui.addChatLine(msg.sender || "DRIVER", msg.text || "", !!msg.system),
      onRemoteSpawn: (rp) => this._spawnRemoteVisuals(rp),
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

    // Auto-join if opened via shared Invite Link (?room=KK-XXXX), else start cleanly in Solo Mode!
    const urlRoom = new URLSearchParams(window.location.search).get("room");
    if (urlRoom && urlRoom.trim()) {
      const cleanRoom = urlRoom.trim().toUpperCase();
      if (hostInput) hostInput.value = cleanRoom;
      this.network.joinRoom(cleanRoom, this.network.callsign);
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
    if (!hasCustomPerf && !hasSavedGfx && navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) {
      this.gfxPreset = "low";
    }
    if (hasCustomPerf) {
      if (this.gfxPreset === "potato") { KK.CHUNK_RADIUS = 1; this._shadowStride = 4; }
      else if (this.gfxPreset === "low") { KK.CHUNK_RADIUS = 2; this._shadowStride = 4; }
      else if (this.gfxPreset === "med") { KK.CHUNK_RADIUS = 3; this._shadowStride = 4; }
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

    const bootLoader = document.getElementById("kk-boot-loader");
    if (bootLoader) {
      bootLoader.classList.add("hidden");
      setTimeout(() => { if (bootLoader.parentNode) bootLoader.style.display = "none"; }, 320);
    }

    setTimeout(() => {
      // #21 Clean boot without wall-of-text welcome toast
    }, 650);
  }

  // ==========================================================================
  // v18.3 UNDERTALE-STYLE DEV TUTORIAL SYSTEM (HQ <-> KAMENKA OUTPOST EAST)
  // ==========================================================================
  _createTutorialArrow() {
    const grp = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: 0xffbe0b });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 3.2, 8), mat);
    shaft.position.y = 3.2; grp.add(shaft);
    const head = new THREE.Mesh(new THREE.ConeGeometry(1.35, 2.4, 8), mat);
    head.rotation.x = Math.PI; head.position.y = 0.8; grp.add(head);
    grp.visible = false;
    this.scene.add(grp);
    return grp;
  }

  _ensureTrackNavArrow() {
    if (this._trackNavArrow) return this._trackNavArrow;
    const grp = new THREE.Group();
    // Sleek racing chevron pointing along local +Z so rotation.y = Math.atan2(dx, dz) aims directly at target!
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.92 });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.58 });

    // Pointed nose cone (+Z)
    const tipGeo = new THREE.ConeGeometry(0.56, 1.35, 4);
    tipGeo.rotateX(Math.PI * 0.5);
    tipGeo.rotateZ(Math.PI * 0.25);
    const tip = new THREE.Mesh(tipGeo, coreMat);
    tip.scale.set(1.0, 0.36, 1.0);
    tip.position.set(0, 0, 0.72);
    grp.add(tip);

    // Tapered tail shaft (-Z)
    const shaftGeo = new THREE.BoxGeometry(0.36, 0.16, 1.05);
    const shaft = new THREE.Mesh(shaftGeo, coreMat);
    shaft.position.set(0, 0, -0.32);
    grp.add(shaft);

    // Subtle dark backing plate for high contrast against bright sky/clouds
    const backTipGeo = new THREE.ConeGeometry(0.66, 1.50, 4);
    backTipGeo.rotateX(Math.PI * 0.5);
    backTipGeo.rotateZ(Math.PI * 0.25);
    const backTip = new THREE.Mesh(backTipGeo, glowMat);
    backTip.scale.set(1.0, 0.22, 1.0);
    backTip.position.set(0, -0.09, 0.72);
    grp.add(backTip);

    grp.userData.coreMat = coreMat;
    grp.visible = false;
    grp.frustumCulled = false;
    grp.renderOrder = 6;
    this.scene.add(grp);
    this._trackNavArrow = grp;
    return grp;
  }

  _updateTrackNavArrow(dt, gpZone, gateX, gateZ, cps) {
    const arrow = this._ensureTrackNavArrow();
    const shouldShow = !!(
      this.gpNearTrack && gpZone && !this.onFoot &&
      !(this.boats && this.boats.activeBoat) &&
      !(this.planes && this.planes.activePlane) &&
      this.vehicle
    );
    if (!shouldShow) {
      arrow.visible = false;
      return;
    }

    const vx = this.vehicle.pos.x, vy = this.vehicle.pos.y, vz = this.vehicle.pos.z;
    const navPts = gpZone.navPts;
    let tx = gateX, tz = gateZ;
    let colorHex = 0x00f5ff; // Cyan: heading to Start/Finish Gate

    if (navPts && navPts.length > 6) {
      // Find closest centerline sample on this racetrack
      let bestI = 0, bestD2 = Infinity;
      for (let i = 0; i < navPts.length; i++) {
        const dx = navPts[i].x - vx, dz = navPts[i].z - vz;
        const d2 = dx * dx + dz * dz;
        if (d2 < bestD2) { bestD2 = d2; bestI = i; }
      }
      const distToTrack = Math.sqrt(bestD2);
      const allCpsCleared = (this.gpLapStartMs > 0 && cps && cps.length > 0 && this.gpNextCheckpoint >= cps.length);

      if (distToTrack > 48 && this.gpLapStartMs === 0) {
        // Off-track before starting a lap -> guide straight to the Start/Finish Grid
        tx = gateX; tz = gateZ;
        colorHex = 0x00f5ff;
      } else {
        // On or near track -> look ahead along the circuit spline (scales with speed for early turn warning!)
        const spdKmh = this.vehicle.speedKmh || 0;
        const lookDistM = Math.max(70, Math.min(185, 72 + spdKmh * 0.45));
        const dirStep = this.gpReverseDir ? -1 : 1;
        const nLen = navPts.length;
        let accum = 0, curI = bestI, guard = 0;
        while (accum < lookDistM && guard < nLen) {
          const nextI = (curI + dirStep + nLen) % nLen;
          accum += Math.hypot(navPts[nextI].x - navPts[curI].x, navPts[nextI].z - navPts[curI].z);
          curI = nextI;
          guard++;
        }
        tx = navPts[curI].x;
        tz = navPts[curI].z;
        // If all checkpoints are cleared and Finish Line is close, lock directly onto Finish Line in bright green!
        if (allCpsCleared) {
          colorHex = 0x2de08b;
          if (Math.hypot(gateX - vx, gateZ - vz) < 220) {
            tx = gateX; tz = gateZ;
          }
        } else {
          colorHex = 0xffd166; // Gold: follow upcoming racetrack curve
        }
      }
    } else if (this.gpLapStartMs > 0 && cps && cps.length > 0 && this.gpNextCheckpoint < cps.length) {
      const targetIdx = this.gpReverseDir ? (cps.length - 1 - this.gpNextCheckpoint) : this.gpNextCheckpoint;
      const cp = cps[targetIdx];
      if (cp) { tx = cp.x; tz = cp.z; colorHex = 0xffd166; }
    }

    const dx = tx - vx, dz = tz - vz;
    if (dx * dx + dz * dz < 4.0) {
      arrow.visible = false;
      return;
    }

    const targetYaw = Math.atan2(dx, dz);
    if (this._trackArrowYaw === undefined || !arrow.visible) {
      this._trackArrowYaw = targetYaw;
    } else {
      let diff = targetYaw - this._trackArrowYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this._trackArrowYaw += diff * Math.min(1, dt * 11.0);
    }

    const bob = Math.sin(performance.now() * 0.0055) * 0.14;
    this.world.toLocal(vx, vy + 2.85 + bob, vz, arrow.position);
    arrow.rotation.set(0, this._trackArrowYaw, 0);
    if (arrow.userData.coreMat) arrow.userData.coreMat.color.setHex(colorHex);
    arrow.visible = true;
  }

  showTutorialDialog(lines, onDone = null) {
    this._tutQueue = Array.isArray(lines) ? lines.slice() : [String(lines)];
    this._tutOnDone = onDone;
    this._nextTutorialLine();
  }

  _ensureTutorialBox() {
    let box = document.getElementById("tutorial-box");
    if (!box) {
      box = document.createElement("div");
      box.id = "tutorial-box";
      box.innerHTML = `
        <div class="tut-header" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <span class="tut-speaker" style="color:#c084fc;font-weight:900;font-size:12.5px;">📡 [DEV // DISPATCH]</span>
          <button id="tut-skip-btn" class="tut-skip" style="background:transparent;border:1px solid #475569;color:#94a3b8;border-radius:4px;font-family:monospace;font-size:10px;padding:2px 7px;cursor:pointer;" onclick="window.__GAME__ && window.__GAME__.skipTutorial()">SKIP</button>
        </div>
        <div id="tutorial-obj" class="tut-obj" style="background:rgba(168,85,247,0.18);border-left:3px solid #a855f7;color:#e9d5ff;font-size:11px;font-weight:800;padding:4px 8px;margin-bottom:8px;border-radius:3px;">STEP 1/4: Drive to HQ Warehouse &amp; press [F]</div>
        <div id="tutorial-text" class="tut-text" style="font-size:13px;line-height:1.48;min-height:48px;color:#f1f5f9;white-space:pre-wrap;"></div>
        <div class="tut-footer" style="display:flex;justify-content:space-between;align-items:center;margin-top:9px;">
          <span class="tut-hint" style="font-size:10.5px;color:#94a3b8;">[ENTER] or NEXT</span>
          <button id="tut-next-btn" class="tut-next" style="background:#a855f7;color:#070a0f;border:none;border-radius:5px;font-family:monospace;font-weight:900;font-size:11.5px;padding:4px 11px;cursor:pointer;" onclick="window.__GAME__ && window.__GAME__.advanceTutorialDialog()">NEXT ▶</button>
        </div>`;
      document.body.appendChild(box);
    }
    // Enforce inline positioning so browser CSS cache can NEVER hide or misplace it!
    box.style.position = "fixed";
    box.style.left = "14px";
    box.style.top = "50%";
    box.style.transform = "translateY(-50%)";
    box.style.width = "min(350px, 88vw)";
    box.style.background = "rgba(7, 10, 16, 0.95)";
    box.style.border = "2px solid #c084fc";
    box.style.borderRadius = "10px";
    box.style.padding = "11px 14px";
    box.style.zIndex = "9999";
    box.style.fontFamily = "monospace";
    box.style.color = "#f8fafc";
    return box;
  }

  _nextTutorialLine() {
    const box = this._ensureTutorialBox();
    const txt = document.getElementById("tutorial-text");
    if (!box || !txt) return;
    if (!this._tutQueue.length) {
      box.classList.add("hidden");
      box.style.display = "none";
      const cb = this._tutOnDone; this._tutOnDone = null;
      if (cb) cb();
      return;
    }
    this._tutFullText = this._tutQueue.shift();
    this._tutCharIdx = 0;
    this._tutTypeAccum = 0;
    txt.textContent = "";
    box.classList.remove("hidden");
    box.style.display = "block";
  }

  advanceTutorialDialog() {
    const txt = document.getElementById("tutorial-text");
    if (!txt) return;
    if (this._tutCharIdx < this._tutFullText.length) {
      this._tutCharIdx = this._tutFullText.length;
      txt.textContent = this._tutFullText;
    } else {
      this._nextTutorialLine();
    }
  }

  skipTutorial() {
    this.tutorialComplete = true;
    this.tutorialStep = 99;
    this._tutQueue = [];
    if (this.vehicle) this.vehicle.tutorialSensitiveDmg = false;
    const box = document.getElementById("tutorial-box");
    if (box) { box.classList.add("hidden"); box.style.display = "none"; }
    if (this._tutArrow) this._tutArrow.visible = false;
    try { localStorage.setItem("kk_tutorial_skipped_v1", "1"); } catch (_) {}
    this._saveProgress(true);
    this.ui.toast("Tutorial skipped — all towns, contracts & dealerships unlocked!");
  }

  restartTutorial() {
    this.tutorialComplete = false;
    this.tutorialStep = 0;
    this._tutStarted = false;
    this._tutDmgTriggered = false;
    this._tutTipShown = false;
    this._tutQueue = [];
    this._cachedTutKey = null;
    try { localStorage.removeItem("kk_tutorial_skipped_v1"); } catch (_) {}
    // Safely return player to ground rig at Kamenka-Central HQ
    if (this.planes && this.planes.activePlane) this.planes.activePlane = null;
    if (this.boats && this.boats.activeBoat) this.boats.activeBoat = null;
    this.walkingOnBoat = null;
    this.ridingWithPeerId = null;
    this.ridingPlanePeerId = null;
    this.onFoot = false;
    if (this.localAvatar) this.localAvatar.visible = false;
    this.activeContract = null;
    this.activeConvoyId = null;
    if (this.vehicle) {
      this.vehicle.cargoCount = 0;
      if (this.vehicleRig) this.vehicleRig.setCargoVisual(0, "standard", true);
      const hq = KK.TOWNS[0];
      const sx = hq ? hq.x : 0;
      const sz = hq ? (hq.z + 18) : 18;
      const sy = this.world.getTerrainInfo(sx, sz, true).height;
      this.vehicle.pos.set(sx, sy + 1.35, sz);
      this.vehicle.vel.set(0, 0, 0);
      this.vehicle.angVel.set(0, 0, 0);
      this.vehicle.quat.set(0, 0, 0, 1);
      this.world.updateChunks(sx, sz, true);
    }
    if (this.ui) this.ui.contractFilter = "all";
    this._saveProgress(false);
    this.ui.toast("HQ Tutorial restarted at Kamenka-Central HQ!");
  }

  _completeTutorialStep4() {
    if (this.tutorialComplete || this.tutorialStep !== 4) return;
    this.tutorialComplete = true;
    this.tutorialStep = 99;
    if (this._tutArrow) this._tutArrow.visible = false;
    this._saveProgress(true);
    this.showTutorialDialog([
      "* Look at you — a certified Oblast courier. All 31 towns, contracts, ports, airstrips, and dealerships are now unlocked.",
      "* This archipelago is 200 × 200 km: Zolotoy City megacity, Ostrov Tropika, Site-140, Ocean Ports (drive-on barges & hovercraft), Airstrips (jets & VTOLs), and Town Armories (firearms & armor).",
      "* Keep an eye on the Militsiya if you cause trouble, and check [O] Options → Field Manual anytime for full driving, flight, naval, and combat guides.",
      "* Oh, and one last thing: if the trees start blaring sirens, the ocean starts glowing, or something massive moves near Mt. Vulkan — don't stop to say hi. Good luck out there, comrade."
    ]);
  }

  showContextualTip(tipId, title, lines) {
    if (!this.tipsEnabled || !this.tutorialComplete) return;
    if (!this.seenTutorialTips) this.seenTutorialTips = {};
    if (this.seenTutorialTips[tipId]) return;
    const box = document.getElementById("tutorial-box");
    if (box && !box.classList.contains("hidden")) return; // Don't clobber an active dialog
    this.seenTutorialTips[tipId] = true;
    this._saveProgress(false);
    const objEl = document.getElementById("tutorial-obj");
    if (objEl) objEl.textContent = title;
    this.showTutorialDialog(Array.isArray(lines) ? lines : [String(lines)]);
  }

  resetContextualTips() {
    this.seenTutorialTips = {};
    this.tipsEnabled = true;
    this._saveProgress(false);
    if (this.ui) this.ui.toast("Contextual Field Tips reset — first-time tips will appear again!");
  }

  _updateTutorial(dt) {
    if (this.radarFlashTimer > 0) this.radarFlashTimer = Math.max(0, this.radarFlashTimer - dt);
    const box = document.getElementById("tutorial-box");
    if (box && !box.classList.contains("hidden") && this._tutCharIdx < this._tutFullText.length) {
      this._tutTypeAccum += dt * 48;
      const nextIdx = Math.min(this._tutFullText.length, Math.floor(this._tutTypeAccum));
      if (nextIdx > this._tutCharIdx) {
        this._tutCharIdx = nextIdx;
        const txt = document.getElementById("tutorial-text");
        if (txt) txt.textContent = this._tutFullText.slice(0, this._tutCharIdx);
      }
    }
    if (this.tutorialComplete) {
      if (this._tutArrow) this._tutArrow.visible = false;
      return;
    }
    if (!this._tutStarted && (!this.startMenu || !this.startMenu.isOpen)) {
      this._tutStarted = true;
      this.tutorialStep = 1;
      if (this.vehicle) this.vehicle.tutorialSensitiveDmg = true;
      this.showTutorialDialog([
        "* Welcome to Krasno-Kamenka Oblast, rookie! I'm the guy who coded this place, so if a bridge eats your axle, legally it's a 'feature.'",
        "* Your engine's already idling: [WASD] drives, [SPACE] handbrake, [V] cycles 2H/4H/4L, [C] swaps cameras, [I] kills/cranks ignition, and [Shift+F] force-exits anytime.",
        "* See that HQ Cargo Warehouse with the bouncing arrow? Pull into the bay and hit [F] — your main interact key — to grab your first contract."
      ]);
    }
    if (this.tutorialStep === 2 && !this._tutTipShown && this.vehicle && Math.hypot(this.vehicle.pos.x, this.vehicle.pos.z) > 120) {
      this._tutTipShown = true;
      this.showTutorialDialog([
        "* Couple of road rules out here: mud will swallow stock tires (try [V] for 4L and [2]/[3] for diff locks), and old wooden bridges WILL snap if you're too heavy or too fast.",
        "* Drive smart, watch your temp gauge, and try not to kiss any boulders."
      ]);
    }
    if (this.tutorialStep === 2 && !this._tutDmgTriggered && this.vehicle && this.vehicle.pos.x > 650) {
      this._triggerTutorialHoodStep();
    }
    if (this._tutArrow) {
      let ax = null, az = null;
      const objEl = document.getElementById("tutorial-obj");
      const tHQ = KK.TOWNS[0];
      const tE = KK.TOWNS[1];
      if (this.tutorialStep === 1) {
        ax = (tHQ && tHQ.dockX !== undefined) ? tHQ.dockX : -56;
        az = (tHQ && tHQ.dockZ !== undefined) ? tHQ.dockZ : 0;
        if (objEl) objEl.textContent = "STEP 1/4: Drive to HQ Cargo Warehouse & press [F]";
      } else if (this.tutorialStep === 2) {
        ax = (tE && tE.dockX !== undefined) ? tE.dockX : 1350;
        az = (tE && tE.dockZ !== undefined) ? tE.dockZ : 180;
        if (objEl) objEl.textContent = "STEP 2/4: Follow PURPLE GPS to Outpost East Warehouse";
      } else if (this.tutorialStep === 3) {
        ax = (tE && tE.dockX !== undefined) ? tE.dockX : 1350;
        az = (tE && tE.dockZ !== undefined) ? tE.dockZ : 180;
        if (objEl) objEl.textContent = "STEP 3/4: Exit [Shift+F] → Engine Bay [F] → Deliver";
      } else if (this.tutorialStep === 4) {
        ax = (tE && tE.garageX !== undefined) ? tE.garageX : 1325;
        az = (tE && tE.garageZ !== undefined) ? tE.garageZ : 165;
        if (objEl) objEl.textContent = "STEP 4/4: Open Garage [F] → Tab 2 (3D X-Ray) → TIRES & PSI → Buy Tires!";
      }
      if (ax !== null) {
        const tutKey = `${Math.round(ax)},${Math.round(az)}`;
        if (tutKey !== this._cachedTutKey) {
          this._cachedTutKey = tutKey;
          this._cachedTutY = this.world.getTerrainInfo(ax, az, false).height;
        }
        const gy = this._cachedTutY;
        const bob = Math.sin(performance.now() * 0.006) * 1.4;
        this.world.toLocal(ax, gy + 8.5 + bob, az, this._tutArrow.position);
        this._tutArrow.rotation.y += dt * 2.2;
        this._tutArrow.visible = true;
      } else {
        this._tutArrow.visible = false;
      }
    }
  }

  _triggerTutorialHoodStep() {
    if (this._tutDmgTriggered || this.tutorialComplete) return;
    this._tutDmgTriggered = true;
    this.tutorialStep = 3;
    if (this.vehicle) {
      this.vehicle.tutorialSensitiveDmg = false;
      // Ensure there is at least minor radiator wear to repair if the player drove cleanly
      const rad = this.vehicle.vState && this.vehicle.vState.parts && this.vehicle.vState.parts.radiator;
      if (rad && rad.hp > 92 && this.vehicle._wearPart) {
        this.vehicle._wearPart("radiator", 15);
      }
    }
    this.showTutorialDialog([
      "* Ouch! Caught a rock in the grille — your engine bay simulates individual parts (radiator, shocks, pistons, the works).",
      "* Pull over, hit [F] (or [Shift+F]) to hop out, walk to your engine bay, and press [F] to pop the hood and patch it up.",
      "* (Pro tip: hold [X] anytime to see your rig's live 3D X-Ray skeleton!)"
    ]);
  }

  _exportSavePayload() {
    return {
      money: Math.round(this.money),
      ownedVehicles: this.ownedVehicles,
      activeVehicleId: this.activeVehicleId,
      stats: this.stats,
      claimedLandmarks: this.claimedLandmarks,
      ownedTrailers: this.ownedTrailers,
      ownedBoats: this.ownedBoats,
      ownedPlanes: this.ownedPlanes || {},
      ownedWeapons: this.ownedWeapons || { mosin: { mag: 5, reserve: 30 } },
      characterProfile: this.characterProfile || KK.DEFAULT_CHARACTER,
      playerArmor: Math.round(this.playerArmor || 0),
      playerArmorMax: Math.round(this.playerArmorMax || 100),
      playerArmorTier: this.playerArmorTier || null,
      progression: this.progression ? this.progression.exportSave() : null,
      tutorialV17Done: !!this.tutorialComplete,
      seenTutorialTips: this.seenTutorialTips || {},
      tipsEnabled: this.tipsEnabled !== false
    };
  }

  _applySavePayload(d) {
    if (!d || typeof d !== "object") return;
    if (typeof d.money === "number") this.money = d.money;
    if (typeof d.tutorialV17Done === "boolean") this.tutorialComplete = d.tutorialV17Done;
    if (d.seenTutorialTips && typeof d.seenTutorialTips === "object") {
      this.seenTutorialTips = Object.assign({}, d.seenTutorialTips);
    }
    if (typeof d.tipsEnabled === "boolean") this.tipsEnabled = d.tipsEnabled;
    try {
      if (localStorage.getItem("kk_tutorial_skipped_v1") === "1") this.tutorialComplete = true;
    } catch (_) {}
    if (d.stats && typeof d.stats === "object") {
      this.stats.deliveries = Number(d.stats.deliveries) || 0;
      this.stats.distanceKm = Number(d.stats.distanceKm) || 0;
    }
    if (d.claimedLandmarks && typeof d.claimedLandmarks === "object") {
      this.claimedLandmarks = Object.assign({}, d.claimedLandmarks);
      if (this.world) {
        for (const lmId of Object.keys(this.claimedLandmarks)) this.world.hideLandmarkBeacon(lmId);
      }
    }
    if (d.ownedTrailers && typeof d.ownedTrailers === "object") {
      this.ownedTrailers = Object.assign({}, d.ownedTrailers);
    }
    if (d.ownedBoats && typeof d.ownedBoats === "object") {
      this.ownedBoats = Object.assign({ patrol: false, strela: false, serna: false, zubr: false }, d.ownedBoats);
    }
    if (d.ownedPlanes && typeof d.ownedPlanes === "object") {
      this.ownedPlanes = Object.assign({ an2: false, pelikan: false, sokol700: false, su25: false, f15e: false, falke140: false }, d.ownedPlanes);
    }
    if (d.progression && this.progression) {
      this.progression.loadSave(d.progression);
    }
    if (d.ownedWeapons && typeof d.ownedWeapons === "object") {
      this.ownedWeapons = Object.assign({ mosin: { mag: 5, reserve: 30 } }, d.ownedWeapons);
    } else if (!this.ownedWeapons || !this.ownedWeapons.mosin) {
      this.ownedWeapons = Object.assign({ mosin: { mag: 5, reserve: 30 } }, this.ownedWeapons || {});
    }
    if (d.characterProfile && typeof d.characterProfile === "object") {
      this.characterProfile = Object.assign({}, KK.DEFAULT_CHARACTER || {}, this.characterProfile || {}, d.characterProfile);
      try { localStorage.setItem("kk_char_profile_v1", JSON.stringify(this.characterProfile)); } catch (_) {}
      if (this.localAvatar && this.scene) this.rebuildLocalAvatar();
    }
    if (typeof d.playerArmorTier === "string" && KK.BODY_ARMORS && KK.BODY_ARMORS[d.playerArmorTier]) {
      this.playerArmorTier = d.playerArmorTier;
      this.playerArmorMax = KK.BODY_ARMORS[d.playerArmorTier].maxAp;
      this.playerArmor = Math.max(0, Math.min(this.playerArmorMax, Number(d.playerArmor) || 0));
    } else if (typeof d.playerArmor === "number" && d.playerArmor > 0) {
      this.playerArmorMax = Math.max(100, Number(d.playerArmorMax) || 100);
      this.playerArmor = Math.max(0, Math.min(this.playerArmorMax, d.playerArmor));
    }
    if (d.ownedVehicles && typeof d.ownedVehicles === "object") {
      const nextOwned = {};
      for (const vid of Object.keys(d.ownedVehicles)) {
        if (KK.VEHICLES[vid]) {
          const def = KK.createDefaultVehicleState(vid);
          const rawEntry = d.ownedVehicles[vid];
          const merged = (rawEntry && rawEntry.vehicleId === vid && KK.ENGINES[rawEntry.engineId]) ? Object.assign(def, rawEntry) : def;
          merged.upgrades = Object.assign(def.upgrades, d.ownedVehicles[vid].upgrades || {});
          merged.tuning = Object.assign(def.tuning, d.ownedVehicles[vid].tuning || {});
          merged.health = Object.assign(def.health, d.ownedVehicles[vid].health || {});
          merged.parts = Object.assign(def.parts, d.ownedVehicles[vid].parts || {});
          KK.ensurePartsInitialized(merged);
          nextOwned[vid] = merged;
        }
      }
      if (Object.keys(nextOwned).length > 0) this.ownedVehicles = nextOwned;
    }
    if (d.activeVehicleId && this.ownedVehicles[d.activeVehicleId]) {
      this.activeVehicleId = d.activeVehicleId;
    } else {
      this.activeVehicleId = Object.keys(this.ownedVehicles)[0] || "uaz452";
    }
    if (this.vehicle && this.vehicleRig) {
      this.switchVehicle(this.activeVehicleId, true);
    }
  }

  _saveProgress(alsoPushServer = true) {
    const payload = this._exportSavePayload();
    try {
      localStorage.setItem("kk_oblast_save_v5", JSON.stringify(payload));
      if (this.account) localStorage.setItem("kk_oblast_account_v5", JSON.stringify(this.account));
    } catch (e) {}
    if (alsoPushServer && this.account && this.account.username && this.network) {
      this.network.accountSave(this.account.username, this.account.pin, payload);
    }
  }

  _loadProgress() {
    try {
      const accRaw = localStorage.getItem("kk_oblast_account_v5");
      if (accRaw) {
        const parsedAcc = JSON.parse(accRaw);
        if (parsedAcc && parsedAcc.username && parsedAcc.pin) this.account = parsedAcc;
      }
      const raw = localStorage.getItem("kk_oblast_save_v5");
      if (raw) this._applySavePayload(JSON.parse(raw));
      if (localStorage.getItem("kk_tutorial_skipped_v1") === "1") this.tutorialComplete = true;
    } catch (e) {}
  }

  async _autoLoginSavedAccount() {
    if (!this.account || !this.account.username) return;
    const res = await this.network.accountLogin(this.account.username, this.account.pin, "login");
    if (res && res.ok) {
      this.account.isDev = !!res.isDev;
      if (res.saveData) this._applySavePayload(res.saveData);
      this._syncDevFlagshipAccess();
      this._saveProgress(true);
      this.ui.toast(`Loaded server account "${res.username}" ($${Math.floor(this.money).toLocaleString()})!`);
      if (this.startMenu && this.startMenu.isOpen) this.startMenu.renderTab();
    }
  }

  async submitAccountAuth(action, userOverride = null, pinOverride = null) {
    const uEl = document.getElementById("acc-user-in");
    const pEl = document.getElementById("acc-pin-in");
    const errEl = document.getElementById("acc-err-msg");
    const smErrEl = document.getElementById("sm-acc-err");
    const username = (userOverride !== null ? String(userOverride) : (uEl ? uEl.value : "")).trim();
    const pin = (pinOverride !== null ? String(pinOverride) : (pEl ? pEl.value : "")).trim();
    if (!username || !pin) {
      const msg = "Enter both username and PIN/password!";
      if (errEl) errEl.textContent = msg;
      if (smErrEl) smErrEl.textContent = msg;
      return;
    }
    const res = await this.network.accountLogin(username, pin, action, this._exportSavePayload());
    if (!res.ok) {
      const msg = res.error || "Login failed (check LAN server connection).";
      if (errEl) errEl.textContent = msg;
      if (smErrEl) smErrEl.textContent = msg;
      this.ui.toast(msg, true);
      return;
    }
    this.account = { username: res.username, pin, isDev: !!res.isDev };
    this.network.callsign = res.username;
    const csInput = document.getElementById("lan-callsign-input");
    if (csInput) csInput.value = res.username;
    this.network.send({ type: "join_hello", callsign: res.username });

    if (res.saveData && !res.isNew) {
      this._applySavePayload(res.saveData);
      this.ui.toast(`Welcome back, ${res.username}! Loaded $${Math.floor(this.money).toLocaleString()} & garage!`);
    } else {
      this._saveProgress(true);
      this.ui.toast(`Registered account "${res.username}"! Progress is now saved on server!`);
    }
    this._syncDevFlagshipAccess();
    this.ui.renderAccountModal();
    if (this.startMenu && this.startMenu.isOpen) this.startMenu.renderTab();
  }

  _syncDevFlagshipAccess() {
    const allowed = !!(this.account && this.account.isDev && this.account.username && this.account.username.toLowerCase() === "silver");
    if (allowed) {
      if (!this.ownedVehicles.pzkpfw_140a4 || this.ownedVehicles.pzkpfw_140a4.vehicleId !== "pzkpfw_140a4" || !KK.ENGINES[this.ownedVehicles.pzkpfw_140a4.engineId]) {
        this.ownedVehicles.pzkpfw_140a4 = KK.createDefaultVehicleState("pzkpfw_140a4");
      }
      if (!this.ownedVehicles.nsx_typer || this.ownedVehicles.nsx_typer.vehicleId !== "nsx_typer" || !KK.ENGINES[this.ownedVehicles.nsx_typer.engineId]) {
        this.ownedVehicles.nsx_typer = KK.createDefaultVehicleState("nsx_typer");
      }
      if (!this.ownedPlanes) this.ownedPlanes = {};
      this.ownedPlanes.f205e = true;
      if (!this.ownedWeapons) this.ownedWeapons = { mosin: { mag: 5, reserve: 30 } };
      if (!this.ownedWeapons.zolotoy_mg3) this.ownedWeapons.zolotoy_mg3 = { mag: 250, reserve: 1000 };
      // Dev testing grant: ensure verified Silver account has at least $2,000,000!
      if (this.money < 2000000) {
        this.money = 2000000;
      }
    } else {
      if (this.ownedVehicles.pzkpfw_140a4) {
        delete this.ownedVehicles.pzkpfw_140a4;
        if (this.activeVehicleId === "pzkpfw_140a4") this.switchVehicle("uaz452", true);
      }
      if (this.ownedVehicles.nsx_typer) {
        delete this.ownedVehicles.nsx_typer;
        if (this.activeVehicleId === "nsx_typer") this.switchVehicle("uaz452", true);
      }
      if (this.ownedPlanes && this.ownedPlanes.f205e) delete this.ownedPlanes.f205e;
      if (this.ownedWeapons && this.ownedWeapons.zolotoy_mg3) {
        delete this.ownedWeapons.zolotoy_mg3;
        if (this.equippedWeaponId === "zolotoy_mg3") this.equipWeapon(null);
      }
    }
  }

  async claimDevAccount(devKey) {
    if (!this.account || !this.account.username) return { ok: false, error: "Login to Silver first." };
    const res = await this.network.accountClaimDev(this.account.username, this.account.pin, devKey);
    if (res.ok && res.isDev) {
      this.account.isDev = true;
      this._syncDevFlagshipAccess();
      this._saveProgress(true);
      this.ui.toast('VERIFIED DEV: PzKpfw 140A4 "Schreckensfürst" unlocked for Silver!');
    }
    return res;
  }

  grantDevTestFunds() {
    const allowed = !!(this.account && this.account.isDev && this.account.username && this.account.username.toLowerCase() === "silver");
    if (!allowed) return;
    this.money = Math.max(this.money, 0) + 2000000;
    if (this.audio) this.audio.playCash();
    this._saveProgress(true);
    this.ui.renderAccountModal();
    if (this.startMenu && this.startMenu.isOpen) this.startMenu.renderTab();
    this.ui.toast(`DEV TEST GRANT: +$2,000,000 (Balance: $${Math.floor(this.money).toLocaleString()})`);
  }

  async submitClaimDev() {
    const k = document.getElementById("acc-dev-key")?.value?.trim() || "";
    const msgEl = document.getElementById("acc-dev-msg");
    const res = await this.claimDevAccount(k);
    if (msgEl) { msgEl.style.color = res.ok ? "#2de08b" : "#ff5c77"; msgEl.textContent = res.ok ? 'PzKpfw 140A4 "Schreckensfürst" UNLOCKED!' : (res.error || "Denied."); }
    if (res.ok) this.ui.renderAccountModal();
  }

  async changeAccountPassword(oldPin, newPin) {
    if (!this.account || !this.account.username) return { ok: false, error: "Not logged in." };
    const res = await this.network.accountChangePassword(this.account.username, oldPin, newPin);
    if (res.ok) {
      this.account.pin = newPin;
      this._saveProgress(true);
      this.ui.toast("Account password updated!");
    }
    return res;
  }

  async submitChangePassword() {
    const o = document.getElementById("acc-old-pin")?.value?.trim() || "";
    const n = document.getElementById("acc-new-pin")?.value?.trim() || "";
    const msgEl = document.getElementById("acc-pw-msg");
    const res = await this.changeAccountPassword(o, n);
    if (msgEl) { msgEl.style.color = res.ok ? "#2de08b" : "#ff5c77"; msgEl.textContent = res.ok ? "Password changed!" : (res.error || "Failed."); }
  }

  async syncAccountSave(showToast = false) {
    if (!this.account || !this.account.username) return;
    const res = await this.network.accountSave(this.account.username, this.account.pin, this._exportSavePayload());
    if (showToast) {
      this.ui.toast(res.ok ? `Saved "${this.account.username}" to server accounts.json!` : "Server offline — saved locally in browser!", !res.ok);
    }
    if (this.ui.activeModal === "account") this.ui.renderAccountModal();
  }

  logoutAccount() {
    this.account = null;
    try { localStorage.removeItem("kk_oblast_account_v5"); } catch (e) {}
    this.ui.toast("Logged out — playing as Guest (local save).");
    this.ui.renderAccountModal();
  }

  // ==========================================================================
  // v18.5 CHARACTER CUSTOMIZATION, HANDHELD FIREARMS & RADIAL INTERACTION WHEEL
  // ==========================================================================
  rebuildLocalAvatar() {
    if (!this.scene) return;
    const prevVis = this.localAvatar ? this.localAvatar.visible : false;
    const prevPos = this.localAvatar ? this.localAvatar.position.clone() : new THREE.Vector3();
    const prevRotY = this.localAvatar ? this.localAvatar.rotation.y : 0;
    if (this.localAvatar) {
      this.scene.remove(this.localAvatar);
      if (this._disposeObject3D) this._disposeObject3D(this.localAvatar);
    }
    const cs = (this.network && this.network.callsign) ? this.network.callsign : "YOU";
    this.localAvatar = KK.VehicleBuilder.buildHumanAvatar(cs, null, this.characterProfile);
    this.localAvatar.position.copy(prevPos);
    this.localAvatar.rotation.y = prevRotY;
    this.localAvatar.visible = prevVis;
    if (this.equippedWeaponId && this.localAvatar.userData && this.localAvatar.userData.setEquippedWeapon) {
      this.localAvatar.userData.setEquippedWeapon(this.equippedWeaponId);
    }
    this.scene.add(this.localAvatar);
  }

  applyCharacterProfile(partial) {
    if (!this.characterProfile) this.characterProfile = Object.assign({}, KK.DEFAULT_CHARACTER || {});
    Object.assign(this.characterProfile, partial || {});
    // Keep face expression matched to selected gender if gender toggled
    const faces = KK.CHARACTER_FACES || [];
    const curFace = faces.find((f) => f.id === this.characterProfile.faceId);
    if (!curFace || curFace.gender !== this.characterProfile.gender) {
      const firstMatch = faces.find((f) => f.gender === this.characterProfile.gender);
      if (firstMatch) this.characterProfile.faceId = firstMatch.id;
    }
    try { localStorage.setItem("kk_char_profile_v1", JSON.stringify(this.characterProfile)); } catch (_) {}
    this.rebuildLocalAvatar();
    this._saveProgress(false);
    this._forceCharSync = true;
  }

  buyWeapon(wid) {
    const w = KK.WEAPONS && KK.WEAPONS[wid];
    if (!w) return;
    if (w.devOnly) {
      const isDev = !!(this.account && this.account.isDev && this.account.username && this.account.username.toLowerCase() === "silver");
      if (!isDev) {
        this.ui.toast(`🔒 ${w.name} is DEV-EXCLUSIVE (Silver account only)!`, true);
        return;
      }
    }
    if (!this.ownedWeapons) this.ownedWeapons = { mosin: { mag: 5, reserve: 30 } };
    if (this.ownedWeapons[wid]) {
      this.equipWeapon(wid);
      return;
    }
    if (this.money < w.price) {
      this.ui.toast(`Need $${w.price.toLocaleString()} to buy ${w.name}!`, true);
      return;
    }
    this.money -= w.price;
    const initReserve = Math.max(0, (w.starterAmmo || (w.magSize * 2)) - w.magSize);
    this.ownedWeapons[wid] = { mag: w.magSize, reserve: initReserve };
    if (this.audio) this.audio.playCash();
    this._saveProgress(true);
    this.ui.toast(`🔫 Purchased ${w.name} (+${w.magSize + initReserve} rds)! Equip anytime from [E] Inventory.`);
    if (this.ui.activeModal === "gunshop") this.ui.renderGunShop();
    if (this.ui.activeModal === "inventory") this.ui.renderInventory();
  }

  buyWeaponAmmo(wid) {
    const w = KK.WEAPONS && KK.WEAPONS[wid];
    if (!w) return;
    if (!this.ownedWeapons || !this.ownedWeapons[wid]) {
      this.ui.toast(`Buy ${w.name} first!`, true);
      return;
    }
    const packPrice = w.ammoPrice || 200;
    const packQty = w.ammoPack || 20;
    if (this.money < packPrice) {
      this.ui.toast(`Need $${packPrice.toLocaleString()} for ${w.caliber} ammo pack!`, true);
      return;
    }
    this.money -= packPrice;
    this.ownedWeapons[wid].reserve = (this.ownedWeapons[wid].reserve || 0) + packQty;
    if (this.audio) this.audio.playCash();
    this._saveProgress(true);
    this.ui.toast(`📦 Bought +${packQty} rds for ${w.name} (${this.ownedWeapons[wid].reserve} reserve)!`);
    if (this.ui.activeModal === "gunshop") this.ui.renderGunShop();
    if (this.ui.activeModal === "inventory") this.ui.renderInventory();
  }

  equipWeapon(wid) {
    if (!wid) {
      this.equippedWeaponId = null;
      this.footAiming = false;
      this.footFireHeld = false;
      this._gunReloadTimer = 0;
      this.mouseFireHeld = false;
      if (this.localAvatar && this.localAvatar.userData && this.localAvatar.userData.setEquippedWeapon) {
        this.localAvatar.userData.setEquippedWeapon(null);
      }
      this.ui.toast("✋ Weapon holstered — Right-Click opens Radial Interaction Circle!");
      if (this.ui.activeModal === "inventory") this.ui.renderInventory();
      if (this.ui.activeModal === "gunshop") this.ui.renderGunShop();
      return;
    }
    if (!this.ownedWeapons || !this.ownedWeapons[wid] || !KK.WEAPONS[wid]) {
      this.ui.toast("You do not own this firearm yet! Visit any Town Gun Shop & Armory.", true);
      return;
    }
    this.equippedWeaponId = wid;
    this.footAiming = false;
    this.footFireHeld = false;
    this._gunReloadTimer = 0;
    this.closeRadialEmoteWheel();
    this.showContextualTip("firearms", "🔫 FIELD TIP — FIREARMS & MILITSIYA", [
      "* Armed and ready! While on foot: [LMB] fires, hold [RMB] to Aim Down Sights (ADS), [R] reloads, and [E] opens your Inventory to swap weapons or holster.",
      "* Visit any Town Gun Shop & Armory for rifles, ammo packs, and Kevlar/ceramic body armor — and watch your wanted stars: causing chaos triggers 5-star Soviet Militsiya & OMON chases!"
    ]);
    if (this.localAvatar && this.localAvatar.userData && this.localAvatar.userData.setEquippedWeapon) {
      this.localAvatar.userData.setEquippedWeapon(wid);
    }
    if (this.audio && this.audio.playWrench) this.audio.playWrench();
    const w = KK.WEAPONS[wid];
    const st = this.ownedWeapons[wid];
    if (this.ui.activeModal === "inventory") this.ui.closeModal();
    else if (this.ui.activeModal === "gunshop") this.ui.renderGunShop();
    this.ui.toast(`🔫 Equipped ${w.name} (${st.mag}/${st.reserve}) — [LMB] Fire • [RMB] Aim • [R] Reload`);
  }

  reloadEquippedWeapon() {
    if (this.playerDead || !this.onFoot || !this.equippedWeaponId || (this.playerParachute && this.playerParachute.active)) return;
    const w = KK.WEAPONS && KK.WEAPONS[this.equippedWeaponId];
    const st = this.ownedWeapons && this.ownedWeapons[this.equippedWeaponId];
    if (!w || !st) return;
    if (this._gunReloadTimer > 0) return;
    if (st.mag >= w.magSize) { this.ui.toast(`${w.name} magazine is already full!`); return; }
    if ((st.reserve || 0) <= 0) { this.ui.toast(`Out of ${w.caliber} ammo! Buy ammo at any Town Gun Shop.`, true); return; }
    this._gunReloadTotal = w.reloadTime || 2.0;
    this._gunReloadTimer = this._gunReloadTotal;
    this._gunReloadStage = 0;
    this._gunBoltTimer = 0;
    if (this.audio) {
      if (this.audio.playGunMechClick) this.audio.playGunMechClick(this.equippedWeaponId === "mosin" ? "bolt_open" : "mag_out");
      else if (this.audio.playWrench) this.audio.playWrench();
    }
    this.ui.toast(`🔄 Reloading ${w.name} (${this._gunReloadTotal.toFixed(1)}s)...`);
  }

  fireEquippedWeapon() {
    if (this.playerDead || this._knockRagdoll || !this.onFoot || this.ridingWithPeerId || this.ridingPlanePeerId || !this.equippedWeaponId || (this.playerParachute && this.playerParachute.active)) return;
    const w = KK.WEAPONS && KK.WEAPONS[this.equippedWeaponId];
    const st = this.ownedWeapons && this.ownedWeapons[this.equippedWeaponId];
    if (!w || !st) return;
    if (this._gunReloadTimer > 0 || this._gunFireCd > 0) return;
    if ((st.mag || 0) <= 0) {
      if ((st.reserve || 0) > 0) this.reloadEquippedWeapon();
      else {
        this._gunFireCd = 0.35;
        this.ui.toast(`*CLICK* ${w.name} empty! Restock at any Town Gun Shop.`, true);
      }
      return;
    }

    st.mag--;
    this._gunFireCd = w.fireInterval || 0.25;
    this._gunBoltTotal = (this.equippedWeaponId === "mosin") ? 0.82 : (this.equippedWeaponId === "toz34" ? 0.12 : 0.20);
    this._gunBoltTimer = this._gunBoltTotal;
    this._gunBoltStage = 0;
    if (this.progression) this.progression.unlock("mosin_shot");
    const dmgVal = w.damage || 35;
    const calMm = (this.equippedWeaponId === "toz34") ? 18.5 : (parseFloat(String(w.caliber || "7.62")) || 7.62);
    const recoilAmt = dmgVal >= 70 ? 0.055 : (w.pellets > 1 ? 0.065 : (w.auto ? 0.022 : 0.032));

    this.playerFoot.yaw = this.camOrbitYaw;
    this.footAimPitch = Math.max(-1.05, Math.min(1.15, -this.camOrbitPitch));
    if (this.localAvatar && this.localAvatar.userData) {
      this.world.toLocal(this.playerFoot.x, this.playerFoot.y, this.playerFoot.z, this.localAvatar.position);
      this.localAvatar.rotation.y = this.playerFoot.yaw;
      if (this.localAvatar.userData.animate) {
        this.localAvatar.userData.animate(this.playerFoot.walkPhase || 0, false, false, false, false, this.equippedWeaponId, {
          isAiming: this.footAiming, aimPitch: this.footAimPitch, isJumping: this._footJumpY > 0.08
        });
      }
    }

    const muzzleLocal = this._tmpMuzzle.set(0, 0, 0);
    const barrelDir = this._tmpBarrelDir.set(0, 0, 1);
    let ox, oy, oz;
    if (this.localAvatar && this.localAvatar.userData && this.localAvatar.userData.getMuzzleWorldRay &&
        this.localAvatar.userData.getMuzzleWorldRay(muzzleLocal, barrelDir)) {
      ox = muzzleLocal.x + this.world.originX;
      oy = muzzleLocal.y;
      oz = muzzleLocal.z + this.world.originZ;
    } else {
      const sinY = Math.sin(this.playerFoot.yaw), cosY = Math.cos(this.playerFoot.yaw);
      const cp = Math.cos(this.footAimPitch || 0), sp = Math.sin(this.footAimPitch || 0);
      barrelDir.set(sinY * cp, sp, cosY * cp).normalize();
      ox = this.playerFoot.x + sinY * 0.65 - cosY * 0.24;
      oy = this.playerFoot.y + 1.38;
      oz = this.playerFoot.z + cosY * 0.65 + sinY * 0.24;
    }

    // #19/#25 CROSSHAIR-CONVERGED BALLISTICS: Aim point is traced from camera center reticle so ADS shots hit EXACTLY where aimed!
    const range = w.range || 180;
    if (this.camera && (this.footAiming || this.pointerLocked)) {
      const cDir = this._tmpCamDir;
      this.camera.getWorldDirection(cDir);
      const cOx = this.camera.position.x + this.world.originX;
      const cOy = this.camera.position.y;
      const cOz = this.camera.position.z + this.world.originZ;
      let aimDist = range;
      // March camera ray to find nearest terrain hit so parallax converges accurately at close & far range
      for (let s = 4; s <= range; s += 6) {
        const tx = cOx + cDir.x * s, ty = cOy + cDir.y * s, tz = cOz + cDir.z * s;
        if (ty <= this.world.getTerrainInfo(tx, tz, false).height) { aimDist = s; break; }
      }
      // Also check if crosshair is directly on a remote player, NPC, patrol, or cryptid closer than terrain
      if (this.network && this.network.remotePlayers) {
        for (const rp of this.network.remotePlayers.values()) {
          const rxP = rp.onFoot ? (rp.footX !== undefined ? rp.footX : rp.gx) : rp.gx;
          const ryP = (rp.onFoot ? (rp.footY !== undefined ? rp.footY : rp.gy) : rp.gy) + 1.05;
          const rzP = rp.onFoot ? (rp.footZ !== undefined ? rp.footZ : rp.gz) : rp.gz;
          const vx = rxP - cOx, vy = ryP - cOy, vz = rzP - cOz;
          const pr = vx * cDir.x + vy * cDir.y + vz * cDir.z;
          if (pr > 1.2 && pr < aimDist) {
            const p2 = (vx - cDir.x * pr) ** 2 + (vy - cDir.y * pr) ** 2 + (vz - cDir.z * pr) ** 2;
            const rRad = rp.onFoot ? 1.0 : 2.6;
            if (p2 < rRad * rRad) aimDist = pr;
          }
        }
      }
      const ax = cOx + cDir.x * aimDist, ay = cOy + cDir.y * aimDist, az = cOz + cDir.z * aimDist;
      const dxC = ax - ox, dyC = ay - oy, dzC = az - oz;
      const lenC = Math.hypot(dxC, dyC, dzC);
      if (lenC > 0.8) barrelDir.set(dxC / lenC, dyC / lenC, dzC / lenC);
    }

    if (this.localAvatar && this.localAvatar.userData && this.localAvatar.userData.triggerWeaponFlash) {
      this.localAvatar.userData.triggerWeaponFlash();
    }
    if (this.particles && (!this.perfOpts || this.perfOpts.fxTrails !== false)) {
      const rX = -Math.cos(this.playerFoot.yaw), rZ = Math.sin(this.playerFoot.yaw);
      this.particles.emitRGB(
        ox - barrelDir.x * 0.28 + rX * 0.08, oy + 0.03, oz - barrelDir.z * 0.28 + rZ * 0.08,
        rX * (1.8 + Math.random() * 1.1), 1.6 + Math.random() * 0.9, rZ * (1.8 + Math.random() * 1.1),
        0.98, 0.80, 0.24, 0.42, -9.8, 0.35
      );
    }
    if (this.audio) {
      if (this.audio.playRealisticGunshot) this.audio.playRealisticGunshot(calMm, 0, this.equippedWeaponId);
      else if (this.audio.playKPVTShot) this.audio.playKPVTShot(Math.min(18, Math.max(6.5, calMm * 1.15)));
    }
    if (!this.perfOpts || this.perfOpts.screenShake !== false) {
      this.cameraShake = Math.max(this.cameraShake || 0, recoilAmt * 2.2);
    }
    this._gunRecoilKick = Math.min(0.14, (this._gunRecoilKick || 0) + recoilAmt * 0.65);
    this.camOrbitPitch = Math.max(-0.85, this.camOrbitPitch - recoilAmt * 0.28);

    // RPG-7V: Shoulder-fired explosive HEAT rocket (destroys Bastion-140 pillboxes, bunkers, vehicles & cryptids!)
    if (w.isRpg) {
      const rSpd = 128;
      const rvx = barrelDir.x * rSpd, rvy = barrelDir.y * rSpd + 1.8, rvz = barrelDir.z * rSpd;
      this._spawnBallisticRocket(ox + barrelDir.x * 0.6, oy, oz + barrelDir.z * 0.6, rvx, rvy, rvz, true, null, true);
      if (this.audio && this.audio.playCryptidSound) this.audio.playCryptidSound("rpg_launch");
      if (this.network && this.network.send) {
        this.network.send({ type: "rocket_fire", x: +ox.toFixed(1), y: +oy.toFixed(1), z: +oz.toFixed(1), vx: +rvx.toFixed(1), vy: +rvy.toFixed(1), vz: +rvz.toFixed(1) });
      }
      if (st.mag <= 0 && (st.reserve || 0) > 0) this.reloadEquippedWeapon();
      return;
    }

    // 9K38 Igla-S MANPADS: Shoulder-fired IR-homing SAM (locks Bastion-140 drones, patrol jets & enemy aircraft!)
    if (w.isManpads && this.planes && this.planes._spawnGuidedMissile) {
      let guideTgt = this.planes.getLockedTarget ? this.planes.getLockedTarget() : null;
      if ((!guideTgt || guideTgt.kind !== "AIR") && Array.isArray(this.planes.radarTargets)) {
        // Auto-acquire nearest air target in front hemisphere if player didn't manually cycle [Shift]
        let bestDot = 0.45;
        for (const t of this.planes.radarTargets) {
          if (t.kind !== "AIR") continue;
          const dx = t.gx - ox, dy = t.gy - oy, dz = t.gz - oz;
          const dl = Math.hypot(dx, dy, dz) || 1;
          const dot = (dx * barrelDir.x + dy * barrelDir.y + dz * barrelDir.z) / dl;
          if (dot > bestDot) { bestDot = dot; guideTgt = t; }
        }
      }
      const mSpd = 195;
      const mvx = barrelDir.x * mSpd, mvy = barrelDir.y * mSpd, mvz = barrelDir.z * mSpd;
      this.planes._spawnGuidedMissile(ox + barrelDir.x * 0.6, oy, oz + barrelDir.z * 0.6, mvx, mvy, mvz, "AAM", guideTgt, true, this);
      if (this.audio && this.audio.playMissileLaunch) this.audio.playMissileLaunch(true);
      if (this.ui) {
        this.ui.toast(guideTgt
          ? `🚀 IGLA-S MANPADS LAUNCHED — IR-Homing on ${guideTgt.name}!`
          : "🚀 IGLA-S MANPADS LAUNCHED (Unguided — press [Shift] to lock an air target!)");
      }
      if (this.network && this.network.send) {
        this.network.send({
          type: "rocket_fire", x: +ox.toFixed(1), y: +oy.toFixed(1), z: +oz.toFixed(1),
          vx: +mvx.toFixed(1), vy: +mvy.toFixed(1), vz: +mvz.toFixed(1), kind: "AAM",
          tgtPeer: (guideTgt && guideTgt.peerId) ? guideTgt.peerId : null
        });
      }
      if (st.mag <= 0 && (st.reserve || 0) > 0) this.reloadEquippedWeapon();
      return;
    }

    const pellets = w.pellets || 1;
    const spread = (w.spread || 0.01) * (this.footAiming ? 0.22 : 0.85);
    let bestHitTag = null;
    let bestHitKind = null;
    let netEndPt = null;
    let netHitPid = null;
    let netHitDmg = 0;
    let netHitCarInfo = null;

    for (let p = 0; p < pellets; p++) {
      const dx = barrelDir.x + (Math.random() - 0.5) * spread * 2;
      const dy = barrelDir.y + (Math.random() - 0.5) * spread * 2;
      const dz = barrelDir.z + (Math.random() - 0.5) * spread * 2;
      const dl = Math.hypot(dx, dy, dz) || 1;
      const rx = dx / dl, ry = dy / dl, rz = dz / dl;

      // 0. TERRAIN OCCLUSION FIRST (eliminates shooting & phantom hits through hills/ridges!)
      let bestT = range;
      let hitEntity = null;
      const tSteps = 32;
      for (let s = 1; s <= tSteps; s++) {
        const tS = (s / tSteps) * range;
        const px = ox + rx * tS, py = oy + ry * tS, pz = oz + rz * tS;
        const th = this.world.getTerrainInfo(px, pz, false).height;
        if (py <= th) {
          // Binary refine impact point cleanly
          let lo = ((s - 1) / tSteps) * range, hi = tS;
          for (let b = 0; b < 4; b++) {
            const mid = (lo + hi) * 0.5;
            if (oy + ry * mid <= this.world.getTerrainInfo(ox + rx * mid, oz + rz * mid, false).height) hi = mid;
            else lo = mid;
          }
          bestT = hi;
          hitEntity = { kind: "terrain" };
          break;
        }
      }

      // 1. Check Cryptids closer than terrain
      if (this.cryptids && this.cryptids.allList) {
        for (const c of this.cryptids.allList) {
          if (c.state === "dormant") continue;
          const cx = c.gx, cy = (c.gy || 0) + (c.hitH || 2.8), cz = c.gz;
          const vx = cx - ox, vy = cy - oy, vz = cz - oz;
          const proj = vx * rx + vy * ry + vz * rz;
          if (proj < 0.8 || proj > bestT) continue;
          const perp2 = (vx - rx * proj) ** 2 + (vy - ry * proj) ** 2 + (vz - rz * proj) ** 2;
          const rad = c.kind === "godzilla" ? 12.0 : (c.kind === "sandworm" ? 6.5 : 3.2);
          if (perp2 < rad * rad) { bestT = proj; hitEntity = { kind: "cryptid", obj: c }; }
        }
      }

      // 2. Check Remote Players (EXACT standing cylinder when on foot, OBB when in vehicle!)
      if (this.network && this.network.remotePlayers) {
        const obbCar = this._raycastRemotePlayersOBB(ox, oy, oz, rx, ry, rz, bestT);
        if (obbCar && obbCar.t < bestT) {
          bestT = obbCar.t;
          hitEntity = { kind: "remote_car", obb: obbCar };
        }
        for (const [pid, rp] of this.network.remotePlayers.entries()) {
          if (!rp.onFoot || rp.ridingWithPeerId || rp.ridingPlanePeerId || rp.plane || rp.boat || rp.playerDead) continue;
          const tx = rp.footX !== undefined ? rp.footX : rp.gx;
          const ty = (rp.footY !== undefined ? rp.footY : rp.gy) + 0.96;
          const tz = rp.footZ !== undefined ? rp.footZ : rp.gz;
          const vx = tx - ox, vy = ty - oy, vz = tz - oz;
          const proj = vx * rx + vy * ry + vz * rz;
          if (proj < 0.6 || proj > bestT) continue;
          const exP = vx - rx * proj, eyP = vy - ry * proj, ezP = vz - rz * proj;
          const lat2 = exP * exP + ezP * ezP;
          if (lat2 < 0.62 * 0.62 && Math.abs(eyP) < 1.02) {
            bestT = proj;
            const isHead = (eyP > 0.42);
            hitEntity = { kind: "remote_foot", pid, rp, isHead };
          }
        }
      }

      // 2B. Check Militia Patrols (local + remote) closer than terrain
      if (this.militiaPatrols && this.militiaPatrols.length > 0) {
        for (const pat of this.militiaPatrols) {
          if (pat.dead) continue;
          const vx = pat.gx - ox, vy = (pat.gy + 1.15) - oy, vz = pat.gz - oz;
          const proj = vx * rx + vy * ry + vz * rz;
          if (proj < 0.8 || proj > bestT) continue;
          const perp2 = (vx - rx * proj) ** 2 + (vy - ry * proj) ** 2 + (vz - rz * proj) ** 2;
          const radP = pat.isTank ? 3.0 : (pat.isHeavy ? 2.6 : 2.0);
          if (perp2 < radP * radP) { bestT = proj; hitEntity = { kind: "patrol", pat }; }
        }
      }

      // 2C. Check Wildlife closer than terrain
      if (this.aiEntities && this.aiEntities.animals) {
        for (const an of this.aiEntities.animals) {
          if (an.dead) continue;
          const vx = an.gx - ox, vy = (an.gy + 0.9) - oy, vz = an.gz - oz;
          const proj = vx * rx + vy * ry + vz * rz;
          if (proj < 0.8 || proj > bestT) continue;
          const perp2 = (vx - rx * proj) ** 2 + (vy - ry * proj) ** 2 + (vz - rz * proj) ** 2;
          if (perp2 < 1.6 * 1.6) { bestT = proj; hitEntity = { kind: "animal", an }; }
        }
      }

      // 2D. Check Town NPCs & Northern Island Hostiles closer than terrain (clamped to bestT!)
      if (this.townNpcs && this.townNpcs.applyBulletHit) {
        const npcHit = this.townNpcs.applyBulletHit(ox, oy, oz, rx, ry, rz, bestT, dmgVal, this.audio, this.particles, this.ui, this, w.name);
        if (npcHit && npcHit.hit) { bestT = npcHit.t; hitEntity = { kind: "npc", npcHit }; }
      }
      if (this.northIslands && this.northIslands.applyBulletHit) {
        const niHit = this.northIslands.applyBulletHit(ox, oy, oz, rx, ry, rz, bestT, dmgVal, this.audio, this.particles, this.ui, this);
        if (niHit && niHit.hit) { bestT = niHit.dist; hitEntity = { kind: "north_hostile", niHit }; }
      }
      if (this.aiFortress && this.aiFortress.checkProjectileHit) {
        const fHitFoot = this.aiFortress.checkProjectileHit(ox, oy, oz, rx, ry, rz, bestT, dmgVal * (calMm >= 12 ? 1.15 : 0.45), calMm, this);
        if (fHitFoot && fHitFoot.t < bestT) { bestT = fHitFoot.t; hitEntity = { kind: "fortress", fHitFoot }; }
      }

      // 2E. Check Own Vehicle closer than terrain
      if (this.vehicle && this._raycastLocalVehicle) {
        const ownHit = this._raycastLocalVehicle(ox, oy, oz, rx, ry, rz, bestT);
        if (ownHit && ownHit.t < bestT) { bestT = ownHit.t; hitEntity = { kind: "own_car", ownHit }; }
      }

      // 2F. Check NPC Traffic Cars & Armed NPC Car Drivers closer than terrain!
      if (this.entities && this.entities.npcTraffic) {
        const trList = this.entities.npcTraffic;
        for (let ti = 0; ti < trList.length; ti++) {
          const tc = trList[ti];
          if (!tc || !tc.active) continue;
          // Armed driver outside car
          if (tc.driver && !tc.driver.dead) {
            const dr = tc.driver;
            const vx = dr.gx - ox, vy = (dr.gy + 1.05) - oy, vz = dr.gz - oz;
            const proj = vx * rx + vy * ry + vz * rz;
            if (proj >= 0.8 && proj < bestT) {
              const perp2 = (vx - rx * proj) ** 2 + (vy - ry * proj) ** 2 + (vz - rz * proj) ** 2;
              if (perp2 < 0.72 * 0.72) { bestT = proj; hitEntity = { kind: "npc_car_driver", car: tc }; }
            }
          }
          // NPC car body
          if (!tc.exploded) {
            const vx = tc.gx - ox, vy = (tc.gy + 1.05) - oy, vz = tc.gz - oz;
            const proj = vx * rx + vy * ry + vz * rz;
            if (proj >= 0.8 && proj < bestT) {
              const perp2 = (vx - rx * proj) ** 2 + (vy - ry * proj) ** 2 + (vz - rz * proj) ** 2;
              const radC = (tc.pers === "trucker") ? 2.75 : 2.15;
              if (perp2 < radC * radC) { bestT = proj; hitEntity = { kind: "npc_car", car: tc }; }
            }
          }
        }
      }

      const hx = ox + rx * bestT, hy = oy + ry * bestT, hz = oz + rz * bestT;
      if (p === 0) netEndPt = { x: hx, y: hy, z: hz };
      if (this._spawnTracerBeam) {
        this._spawnTracerBeam(ox, oy, oz, hx, hy, hz, dmgVal >= 70 ? 0xffd166 : 0xffe89e, pellets > 1 ? 0.025 : 0.036);
      }

      if (hitEntity && hitEntity.kind === "cryptid") {
        if (this.cryptids && this.cryptids.applyBulletHit) {
          this.cryptids.applyBulletHit(hx, hy, hz, this.audio, dmgVal >= 65, Math.max(calMm, dmgVal * 0.28));
        }
        bestHitKind = dmgVal >= 70 ? "crit" : "pen";
        bestHitTag = `HIT -${dmgVal}`;
      } else if (hitEntity && hitEntity.kind === "own_car") {
        const resC = this._applyGunHitToLocalVehicle(hx, hy, hz, rx, ry, rz, dmgVal, calMm, hitEntity.ownHit, w.name);
        bestHitKind = resC.ricochet ? "ricochet" : (resC.crit ? "crit" : "pen");
        bestHitTag = resC.tag;
      } else if (hitEntity && hitEntity.kind === "animal") {
        if (this.aiEntities && this.aiEntities.hitAnimalAt) {
          const aRes = this.aiEntities.hitAnimalAt(hx, hy, hz, 2.8, dmgVal, w.name);
          bestHitKind = (aRes && aRes.killed) ? "crit" : "pen";
          bestHitTag = (aRes && aRes.killed) ? `${aRes.label} DOWN` : `HIT -${dmgVal}`;
        }
      } else if (hitEntity && hitEntity.kind === "npc") {
        bestHitKind = "crit";
        bestHitTag = "NPC HIT";
      } else if (hitEntity && hitEntity.kind === "patrol") {
        this._damageMilitiaPatrolsAt(hx, hy, hz, 3.6, dmgVal);
        bestHitKind = "pen";
        bestHitTag = `MILITIA -${dmgVal}`;
      } else if (hitEntity && hitEntity.kind === "remote_foot") {
        const shotDmg = Math.round(dmgVal * (hitEntity.isHead ? 1.55 : 1.0));
        netHitPid = hitEntity.pid;
        netHitDmg += shotDmg;
        netEndPt = { x: hx, y: hy, z: hz };
        bestHitKind = hitEntity.isHead ? "crit" : "pen";
        bestHitTag = `${hitEntity.isHead ? "HEADSHOT" : "HIT"} ${hitEntity.rp.callsign || "PLAYER"} -${shotDmg}`;
      } else if (hitEntity && hitEntity.kind === "remote_car") {
        netHitCarInfo = hitEntity.obb;
        netEndPt = { x: hx, y: hy, z: hz };
        bestHitKind = "pen";
        bestHitTag = `HIT ${hitEntity.obb.rp.callsign || "CAR"}`;
      } else if (hitEntity && hitEntity.kind === "npc_car") {
        const resT = (this.entities && this.entities.damageNpcTraffic)
          ? this.entities.damageNpcTraffic(hitEntity.car, Math.round(dmgVal * 0.85), hx, hy, hz, this, w.name)
          : null;
        bestHitKind = (resT && resT.exploded) ? "crit" : "pen";
        bestHitTag = (resT && resT.exploded) ? `💥 ${hitEntity.car.name} DESTROYED` : `${hitEntity.car.name} -${Math.round(dmgVal * 0.85)}`;
      } else if (hitEntity && hitEntity.kind === "npc_car_driver") {
        const resD = (this.entities && this.entities.damageNpcCarDriver)
          ? this.entities.damageNpcCarDriver(hitEntity.car, dmgVal, hx, hy, hz, this)
          : null;
        bestHitKind = (resD && resD.killed) ? "crit" : "pen";
        bestHitTag = (resD && resD.killed) ? `DRIVER DOWN` : `DRIVER -${dmgVal}`;
      } else if (this.particles) {
        this.particles.emitCrashBurst(hx, hy + 0.1, hz, 0.25, "rock", this.weather ? this.weather.weather : "clear");
      }
    }

    if (bestHitTag && this.showCombatHitmarker) {
      this.showCombatHitmarker(bestHitKind || "pen", bestHitTag);
    }
    // Broadcast exact clamped shot + confirmed hit metadata (zero phantom hits!)
    if (this.network && this.network.send) {
      const ep = netEndPt || { x: ox + barrelDir.x * range, y: oy + barrelDir.y * range, z: oz + barrelDir.z * range };
      const wPkt = {
        type: "weapon_fire",
        x0: +ox.toFixed(2), y0: +oy.toFixed(2), z0: +oz.toFixed(2),
        x1: +ep.x.toFixed(2), y1: +ep.y.toFixed(2), z1: +ep.z.toFixed(2),
        cal: calMm,
        wid: this.equippedWeaponId
      };
      if (netHitPid) {
        wPkt.hitPid = netHitPid;
        wPkt.hitDmg = Math.min(120, Math.round(netHitDmg));
      }
      if (netHitCarInfo && netHitCarInfo.rp) {
        wPkt.hp = netHitCarInfo.rp.peerId;
        wPkt.hlx = +netHitCarInfo.lx.toFixed(2); wPkt.hly = +netHitCarInfo.ly.toFixed(2); wPkt.hlz = +netHitCarInfo.lz.toFixed(2);
        wPkt.hpart = netHitCarInfo.part;
        wPkt.hnx = +netHitCarInfo.nx.toFixed(2); wPkt.hny = +netHitCarInfo.ny.toFixed(2); wPkt.hnz = +netHitCarInfo.nz.toFixed(2);
      }
      this.network.send(wPkt);
    }
    if (st.mag <= 0 && (st.reserve || 0) > 0) {
      this.reloadEquippedWeapon();
    }
  }

  openRadialEmoteWheel(screenX, screenY) {
    const el = document.getElementById("radial-emote-wheel");
    if (!el) return;
    if (document.pointerLockElement && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch (_) {}
    }
    this._radialWheelOpen = true;
    const cx = Math.max(135, Math.min(window.innerWidth - 135, screenX || window.innerWidth * 0.5));
    const cy = Math.max(135, Math.min(window.innerHeight - 135, screenY || window.innerHeight * 0.5));
    el.style.left = cx + "px";
    el.style.top = cy + "px";
    const centerBtn = document.getElementById("radial-center-btn");
    if (centerBtn) {
      centerBtn.innerHTML = "<span>✕</span><small>CLOSE</small>";
    }
    el.classList.remove("hidden");
  }

  closeRadialEmoteWheel() {
    this._radialWheelOpen = false;
    const el = document.getElementById("radial-emote-wheel");
    if (el) el.classList.add("hidden");
  }

  selectRadialEmote(action) {
    this.closeRadialEmoteWheel();
    if (!this.ui.activeModal && !(this.startMenu && this.startMenu.isOpen) && this.canvas && this.canvas.requestPointerLock) {
      try { const pl = this.canvas.requestPointerLock(); if (pl && typeof pl.catch === "function") pl.catch(() => {}); } catch (_) {}
    }
    if (!this.onFoot || action === "close") return;
    if (this.progression) this.progression.unlock("social_emote");
    if (action === "wave") {
      this.onFootEmote = "wave"; this.onFootEmoteTimer = 2.4;
      this.ui.toast("👋 Waving!");
    } else if (action === "salute") {
      this.onFootEmote = "salute"; this.onFootEmoteTimer = 2.6;
      this.ui.toast("🫡 Military Salute!");
    } else if (action === "kick") {
      this.onFootEmote = "kick"; this.onFootEmoteTimer = 0.78;
      let kickedName = null;
      if (this.network && this.network.remotePlayers) {
        for (const [pid, rp] of this.network.remotePlayers.entries()) {
          if (!rp.onFoot || rp.ridingWithPeerId || rp.ridingPlanePeerId || rp.plane || rp.boat) continue;
          const rfx = (rp.footX !== undefined) ? rp.footX : (rp.gx || 0);
          const rfz = (rp.footZ !== undefined) ? rp.footZ : (rp.gz || 0);
          const dK = Math.hypot(rfx - this.playerFoot.x, rfz - this.playerFoot.z);
          if (dK < 3.4) {
            kickedName = rp.callsign || "a friend";
            const kx = (rfx - this.playerFoot.x) / Math.max(0.2, dK);
            const kz = (rfz - this.playerFoot.z) / Math.max(0.2, dK);
            if (this.network.sendCarBump) this.network.sendCarBump(pid, kx * 12.5, 6.8, kz * 12.5, 4.0, true, "kick");
            if (this.audio) this.audio.playImpact(0.65);
            break;
          }
        }
      }
      // Also allow kicking nearby town NPCs into ragdoll!
      if (!kickedName && this.townNpcs && this.townNpcs.npcs) {
        for (const n of this.townNpcs.npcs) {
          if (n.state === "ragdoll" || n.state === "down") continue;
          const dN = Math.hypot(n.gx - this.playerFoot.x, n.gz - this.playerFoot.z);
          if (dN < 2.8) {
            const kx = (n.gx - this.playerFoot.x) / Math.max(0.2, dN);
            const kz = (n.gz - this.playerFoot.z) / Math.max(0.2, dN);
            n.state = "ragdoll"; n.vx = kx * 11; n.vz = kz * 11; n.vy = 6.2; n.spinX = 11; n.spinZ = 6;
            if (this.audio) this.audio.playImpact(0.55);
            kickedName = "a townsfolk";
            break;
          }
        }
      }
      this.ui.toast(kickedName ? `🦵 Kicked ${kickedName} into ragdoll!` : "🦵 High Kick!");
    } else if (action === "dance") {
      this.onFootEmote = "dance"; this.onFootEmoteTimer = 6.0;
      this.ui.toast("🕺 Moskau! Moskau! (Kazachok Squat-Kick!)");
    } else if (action === "squat") {
      this.onFootEmote = (this.onFootEmote === "squat" && this.onFootEmoteTimer > 0) ? null : "squat";
      this.onFootEmoteTimer = this.onFootEmote ? 8.0 : 0;
      this.ui.toast(this.onFootEmote ? "🇷🇺 Slav Squat (Heels on Ground!)" : "Stood up.");
    }
  }

  _bindInputs() {
    window.addEventListener("resize", () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
    // #3 Block browser default context menu & text-selection popups globally outside text inputs so emoting/clicking never breaks mouse lock!
    const isEditableEl = (t) => !!(t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable));
    document.addEventListener("contextmenu", (e) => {
      if (!isEditableEl(e.target)) { e.preventDefault(); }
    }, { capture: true });
    document.addEventListener("selectstart", (e) => {
      if (!isEditableEl(e.target)) { e.preventDefault(); }
    });
    document.addEventListener("dragstart", (e) => {
      if (!isEditableEl(e.target)) { e.preventDefault(); }
    });
    this.canvas.addEventListener("dblclick", (e) => {
      if (this.ui.activeModal || (this.startMenu && this.startMenu.isOpen)) return;
      if (this.footAiming || this.mouseAimHeld || (this.onFoot && this.equippedWeaponId)) return;
      this.camOrbitYaw = 0;
      this.camOrbitPitch = 0;
      this.camZoom = 1.0;
    });
    this.canvas.addEventListener("mousedown", (e) => {
      this.audio.init();
      if (this.ui.activeModal || (this.startMenu && this.startMenu.isOpen) || this.playerDead) return;
      const vid = this.vehicle ? this.vehicle.vState.vehicleId : "";
      const inGroundVeh = !this.onFoot && !this.ridingWithPeerId && !(this.planes && this.planes.activePlane) && !(this.boats && this.boats.activeBoat);
      const isP140 = (inGroundVeh && vid === "pzkpfw_140a4");
      const isT72 = (inGroundVeh && (vid === "t72" || vid === "harimau" || isP140));
      const isBm21 = (inGroundVeh && vid === "bm21");
      const isShilka = (inGroundVeh && vid === "shilka");
      const isArmedBtr = (inGroundVeh && (vid === "komodo_turret" || vid === "komodo_std" || (vid === "btr80" && !!this.vehicle.vState.upgrades.btrTurret)));
      const isArmed = isT72 || isBm21 || isShilka || isArmedBtr;

      const requestLock = () => {
        if (!this.pointerLocked && this.canvas.requestPointerLock) {
          try { const pl = this.canvas.requestPointerLock(); if (pl && typeof pl.catch === "function") pl.catch(() => {}); } catch (err) {}
        }
      };

      if (e.button === 0) {
        // UNIVERSAL MOUSE LOCK IN PLANES: Clicking LMB locks pointer for effortless 360° orbit / cockpit head-look!
        if (this.planes && this.planes.activePlane) {
          requestLock();
          const apL = this.planes.activePlane;
          if (apL.spec.military) {
            if ((apL.weaponMode || "CANNON") === "CANNON") this._planeCannonHeld = true;
            this.planes.fireSelectedWeapon(apL, this);
          } else {
            this.isDraggingMouse = true;
          }
          return;
        }
        // UNIVERSAL MOUSE LOCK IN BOATS: Clicking LMB locks pointer for smooth helm / ship orbit!
        if (this.boats && this.boats.activeBoat) {
          requestLock();
          this.isDraggingMouse = true;
          return;
        }
        // UNIVERSAL MOUSE LOCK ON FOOT (OUTSIDE CAR, UNARMED, ARMED & PARACHUTING!):
        if (this.onFoot && !this.ridingWithPeerId && !this.ridingPlanePeerId) {
          if (this._radialWheelOpen) {
            this.closeRadialEmoteWheel();
            requestLock();
            return;
          }
          requestLock();
          if (this.playerParachute && this.playerParachute.active) {
            this.isDraggingMouse = true;
            return;
          }
          if (this.equippedWeaponId) {
            const wDef = KK.WEAPONS && KK.WEAPONS[this.equippedWeaponId];
            if (wDef && wDef.auto) this.footFireHeld = true;
            this.fireEquippedWeapon();
            return;
          }
          this.isDraggingMouse = true;
          return;
        }
        if (!this.pointerLocked && this.canvas.requestPointerLock) {
          requestLock();
          if (!isArmed) this.isDraggingMouse = true;
          return;
        }
        if (isT72) {
          this.fireT72MainCannon();
        } else if (isBm21) {
          this.mouseFireHeld = true;
          this.triggerBm21Fire();
        } else if (isShilka) {
          this.mouseFireHeld = true;
          this.fireShilka23mm();
        } else if (isArmedBtr) {
          this.mouseFireHeld = true;
          this.fireBtrTurret();
        } else {
          this.isDraggingMouse = true;
        }
      } else if (e.button === 1) {
        e.preventDefault();
        if (this.planes && this.planes.activePlane) {
          const apM = this.planes.activePlane;
          if (apM.spec.military) {
            if ((apM.weaponMode || "CANNON") === "CANNON") this._planeCannonHeld = true;
            this.planes.fireSelectedWeapon(apM, this);
          }
          return;
        }
        if (isArmed) this.toggleTurretFreeze();
      } else if (e.button === 2) {
        // AVIATION ORDNANCE + MOUSE LOCK: RMB fires rockets/missiles on military warplanes, or locks mouse on civil planes!
        if (this.planes && this.planes.activePlane) {
          // v21.1 RMB in planes: single-click does nothing; double-clicking RMB re-centers camera cleanly!
          const nowRmb = performance.now();
          if (this._lastPlaneRmbMs && (nowRmb - this._lastPlaneRmbMs) < 340) {
            this.camOrbitYaw = 0;
            this.camOrbitPitch = 0;
            this._lastPlaneRmbMs = 0;
            if (this.ui) this.ui.toast("🎯 Flight Camera Re-Centered");
          } else {
            this._lastPlaneRmbMs = nowRmb;
          }
          return;
        }
        // BOAT MODE RMB: Also locks pointer for helm / orbit view!
        if (this.boats && this.boats.activeBoat) {
          requestLock();
          this.isDraggingMouse = true;
          return;
        }
        // ON-FOOT RIGHT-CLICK:
        // - Armed: toggles Aim Down Sights (ADS) & locks pointer!
        // - Unarmed: opens / toggles Radial Emote Wheel (exiting pointer lock cleanly so you can click emotes)!
        if (this.onFoot && !this.ridingWithPeerId && !this.ridingPlanePeerId) {
          if (this.playerParachute && this.playerParachute.active) {
            requestLock();
            this.isDraggingMouse = true;
            return;
          }
          if (this.equippedWeaponId) {
            e.preventDefault();
            const nowAim = performance.now();
            if (nowAim - (this._lastRmbAimToggleMs || 0) < 160) return;
            this._lastRmbAimToggleMs = nowAim;
            this.footAiming = !this.footAiming;
            if (this.footAiming) requestLock();
            if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
            return;
          }
          if (this._radialWheelOpen) {
            this.closeRadialEmoteWheel();
            requestLock();
            return;
          }
          this.openRadialEmoteWheel(e.clientX, e.clientY);
          return;
        }
        if (isArmed) {
          e.preventDefault();
          const nowAimT = performance.now();
          if (nowAimT - (this._lastRmbAimToggleMs || 0) < 160) return;
          this._lastRmbAimToggleMs = nowAimT;
          this.mouseAimHeld = !this.mouseAimHeld;
          if (this.mouseAimHeld) {
            if (this.fcsLaserOn && this.camera) {
              const cd = this._tmpCamDir;
              this.camera.getWorldDirection(cd);
              this.fcsWorldYaw = Math.atan2(cd.x, cd.z);
              this.fcsWorldPitch = Math.max(-0.75, Math.min(0.95, Math.asin(Math.max(-0.98, Math.min(0.98, cd.y)))));
            }
            requestLock();
          }
        } else {
          requestLock();
          this.isDraggingMouse = true;
        }
      }
    });
    document.addEventListener("pointerlockchange", () => {
      this.pointerLocked = (document.pointerLockElement === this.canvas);
      if (!this.pointerLocked) { this.mouseFireHeld = false; this.mouseAimHeld = false; this.coaxFireHeld = false; this.footFireHeld = false; this.footAiming = false; }
      const ret = document.getElementById("aim-reticle");
      if (ret) {
        const inPlaneOrBoat = !!(this.ridingPlanePeerId || (this.planes && this.planes.activePlane) || (this.boats && this.boats.activeBoat));
        const showRet = !inPlaneOrBoat && (this.footAiming || (this.pointerLocked && (!this.onFoot || !!this.equippedWeaponId)));
        ret.classList.toggle("hidden", !showRet);
      }
    });
    window.addEventListener("mouseup", (e) => {
      if (e.button === 0 || e.button === 1) { this.mouseFireHeld = false; this._planeCannonHeld = false; this.footFireHeld = false; }
      this.isDraggingMouse = false;
    });
    window.addEventListener("blur", () => { this.mouseFireHeld = false; this._planeCannonHeld = false; this.mouseAimHeld = false; this.coaxFireHeld = false; this.footFireHeld = false; this.footAiming = false; this.isDraggingMouse = false; });
    this.canvas.addEventListener("wheel", (e) => {
      if (this.ui.activeModal || (this.startMenu && this.startMenu.isOpen)) return;
      const inPlane = !!(this.planes && this.planes.activePlane);
      if (inPlane) {
        e.preventDefault();
        this.camZoom = Math.max(0.55, Math.min(2.40, this.camZoom * (e.deltaY > 0 ? 1.12 : 0.89)));
        return;
      }
      if (this.mouseAimHeld || (this.camMode === 3 && !this.onFoot && !this.ridingWithPeerId)) return;
      e.preventDefault();
      this.camZoom = Math.max(0.55, Math.min(2.25, this.camZoom * (e.deltaY > 0 ? 1.12 : 0.89)));
    }, { passive: false });
    window.addEventListener("mousemove", (e) => {
      if (this.ui.activeModal || (this.startMenu && this.startMenu.isOpen)) return;
      const inPlane = !!(this.ridingPlanePeerId || (this.planes && this.planes.activePlane));
      const armedOnFoot = !!(this.onFoot && this.equippedWeaponId && !this._radialWheelOpen && !this.ridingWithPeerId && !this.ridingPlanePeerId && !(this.playerParachute && this.playerParachute.active));
      // In planes OR holding a firearm on foot, moving the mouse freely aims/pitches up & down even without dragging!
      if (!inPlane && !armedOnFoot && !this.pointerLocked && !this.isDraggingMouse && !this.mouseAimHeld) return;
      const sens = this.mouseAimHeld ? 0.55 : ((inPlane || armedOnFoot) && !this.pointerLocked && !this.isDraggingMouse ? 0.72 : 1.0);
      this.camOrbitYaw -= e.movementX * 0.0048 * sens;
      if (this.mouseAimHeld) {
        if (this.fcsLaserOn) {
          this.fcsWorldYaw -= e.movementX * 0.0048 * sens;
          this.fcsWorldPitch = Math.max(-0.75, Math.min(0.95, this.fcsWorldPitch - e.movementY * 0.0036 * sens));
        } else {
          const mvId = this.vehicle ? this.vehicle.vState.vehicleId : "";
          const isModTank = (mvId === "harimau" || mvId === "pzkpfw_140a4");
          const isT72Lim = (mvId === "t72");
          const minEl = isModTank ? -0.175 : (isT72Lim ? -0.12 : -0.14);
          const maxEl = (mvId === "shilka") ? 1.48 : (mvId === "bm21" ? 0.78 : (isModTank ? 0.38 : (isT72Lim ? 0.35 : 0.55)));
          this.btrAimPitch = Math.max(minEl, Math.min(maxEl, this.btrAimPitch - e.movementY * 0.0036 * sens));
        }
      } else {
        const minP = inPlane ? -1.25 : (armedOnFoot ? -1.10 : -0.85);
        const maxP = inPlane ?  1.32 : (armedOnFoot ?  1.05 :  1.05);
        this.camOrbitPitch = Math.max(minP, Math.min(maxP, this.camOrbitPitch + e.movementY * 0.0042 * sens));
      }
    });

    window.addEventListener("mousemove", (e) => {
      this._armorMousePx.x = e.clientX;
      this._armorMousePx.y = e.clientY;
      this._armorMouseNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
      this._armorMouseNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });
    window.addEventListener("keydown", (e) => {
      if (e.code === "Semicolon" && !this.ui.activeModal && !(this.startMenu && this.startMenu.isOpen)) {
        e.preventDefault();
        if (this.planes && this.planes.activePlane) {
          this.planes.toggleArmorViewer(this.planes.activePlane, this);
          return;
        }
        if (this.progression) this.progression.unlock("armor_inspector");
        this.toggleArmorViewer(); return;
      }
      if (e.code === "Comma" && !this.ui.activeModal && !(this.startMenu && this.startMenu.isOpen)) {
        if (this.planes && this.planes.activePlane) {
          e.preventDefault();
          this.planes.toggleAerobaticSmoke(this.planes.activePlane, this);
          return;
        }
      }
      if (e.code === "Backquote" && !this.ui.activeModal && !(this.startMenu && this.startMenu.isOpen)) {
        e.preventDefault(); this.toggleFcsLaser(); return;
      }
      if (e.code === "Enter") {
        const ae = document.activeElement;
        const isTyping = ae && (ae.tagName === "INPUT" || ae.tagName === "TEXTAREA");
        const tb = document.getElementById("tutorial-box");
        if (!isTyping && tb && !tb.classList.contains("hidden")) { e.preventDefault(); this.advanceTutorialDialog(); return; }
      }
      this.audio.init();
      if (this.startMenu && this.startMenu.isOpen) return;
      if (document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA")) return;
      const code = e.code; this.keys[code] = true;
      if (code === "Tab" || code === "AltLeft" || code === "AltRight") e.preventDefault();
      if (code === "Enter") {
        if (document.pointerLockElement && document.exitPointerLock) { try { document.exitPointerLock(); } catch (err) {} }
        const ci = document.getElementById("chat-input");
        if (ci) { ci.focus(); e.preventDefault(); }
        return;
      }
      if (code === "Escape") {
        if (this.timedWork) { this.timedWork = null; this.ui.toast("Repair / work cancelled.", true); return; }
        if (this.ui.activeModal) { this.ui.closeModal(); return; }
        if (this.photoMode) { this.togglePhotoMode(); return; }
        return;
      }
      if (this.ui.activeModal) { if (code === "KeyE" && this.ui.activeModal === "inventory") this.ui.closeModal(); else if (code === "Tab" && this.ui.activeModal === "players") { e.preventDefault(); this.ui.closeModal(); } return; }

      // 1. UNIVERSAL INTERACT [F] (In flight: exit / parachute eject; Shift+F always force-exits!)
      if (code === "KeyF") {
        if (!e.shiftKey && this.aiFortress && this.aiFortress.tryClaimGoldVault(this)) {
          return;
        }
        if (this.planes && this.planes.activePlane) {
          this.exitPlane(e.shiftKey);
          return;
        }
        if (e.shiftKey) { this.toggleOnFoot(); return; }
        const acted = this.handleContextInteract();
        if (!acted) this.toggleOnFoot();
      }
      // 2. DEDICATED FLIGHT KEYBINDS (Q/E BLANK | Space = Airbrake/Wheel Brake | G = Gear | B = Flares | L = Lights | V = VTOL | C = Cam | H = Controls Card | Shift = Target | 1/2/3 = Wpn!)
      else if (this.planes && this.planes.activePlane && (code === "Space" || code === "KeyG" || code === "KeyB" || code === "KeyL" || code === "KeyV" || code === "KeyC" || code === "KeyH" || code === "KeyE" || code === "KeyQ" || code === "ShiftLeft" || code === "ShiftRight" || code === "Digit1" || code === "Digit2" || code === "Digit3")) {
        const apK = this.planes.activePlane;
        if (code === "Space") { e.preventDefault(); return; }
        if (code === "KeyQ" || code === "KeyE") return; // Intentionally blank in flight!
        if (code === "KeyH" && !e.repeat) {
          this._planeCardCollapsed = !this._planeCardCollapsed;
          this._lastPlaneCardSig = "";
          this._updatePlaneControlsCard();
        }
        else if (code === "KeyG" && !e.repeat) this.planes.toggleLandingGear(apK, this.ui, this.audio);
        else if (code === "KeyB" && !e.repeat) this.planes.deployFlares(apK, this);
        else if (code === "KeyL" && !e.repeat) this.planes.toggleLights(apK, this.ui, this.audio);
        else if (code === "KeyV" && !e.repeat) this.planes.toggleVtol(apK, this);
        else if ((code === "ShiftLeft" || code === "ShiftRight") && !e.repeat && apK.spec.military) {
          this.planes.cycleRadarTarget(this, false);
        }
        else if (code === "Digit1" && !e.repeat && apK.spec.military) this.planes.cycleWeaponMode(apK, 1, this.ui, this.audio, "CANNON");
        else if (code === "Digit2" && !e.repeat && apK.spec.military) this.planes.cycleWeaponMode(apK, 1, this.ui, this.audio, "AAM");
        else if (code === "Digit3" && !e.repeat && apK.spec.military) this.planes.cycleWeaponMode(apK, 1, this.ui, this.audio, "AGM");
        else if (code === "KeyC" && !e.repeat) {
          this.planeCamMode = (this.planeCamMode + 1) % 4;
          this.camOrbitYaw = 0; this.camOrbitPitch = 0;
          this.ui.toast("Aviation Camera [C]: " + ["Wide Flight Chase (Mouse Orbit)", "Detailed Pilot Cockpit View", "Wingman Cinematic Cam", "Low Flyby / Belly Cam"][this.planeCamMode]);
        }
        return;
      }
      // 2A. PLANE PASSENGER KEYBINDS ([C] Camera | [H] Toggle Controls Card)
      else if (this.ridingPlanePeerId && (code === "KeyC" || code === "KeyH")) {
        if (code === "KeyH" && !e.repeat) {
          this._planeCardCollapsed = !this._planeCardCollapsed;
          this._lastPlaneCardSig = "";
          this._updatePlaneControlsCard();
        } else if (code === "KeyC" && !e.repeat) {
          this.passengerPlaneCamMode = ((this.passengerPlaneCamMode || 0) + 1) % 3;
          this.camOrbitYaw = 0; this.camOrbitPitch = 0;
          this.ui.toast("Passenger Camera [C]: " + ["Chase Cam", "Cabin Window View", "Wingman Cam"][this.passengerPlaneCamMode]);
        }
        return;
      }
      // 2B. ZSU-23-4 SHILKA AA RADAR TARGET CYCLING [SHIFT]
      else if ((code === "ShiftLeft" || code === "ShiftRight") && !e.repeat && !this.onFoot && !this.ridingWithPeerId && !(this.boats && this.boats.activeBoat) && this.vehicle && this.vehicle.vState.vehicleId === "shilka" && this.planes) {
        this.planes.cycleRadarTarget(this, true);
        return;
      }
      // 2. ON-FOOT INVENTORY [E] | IN-CAR MANUAL GEAR UP [E] (ONLY when in Manual mode!)
      else if (code === "KeyE") {
        if (this.boats && this.boats.activeBoat) { this.stepOntoBoatDeckOrDisembark(); return; }
        if (this.onFoot) { this.ui.openModal("inventory"); return; }
        if (this.vehicle.autoShift) {
          const nowMs = performance.now();
          if (nowMs > (this._autoShiftHintUntil || 0)) {
            this._autoShiftHintUntil = nowMs + 8000;
            this.ui.toast("In AUTOMATIC mode — press [4] to toggle Manual shifting, or [F] to interact.");
          }
          return;
        }
        this.vehicle.gear = Math.min(this.vehicle.vState.tuning.gears.length, this.vehicle.gear + 1);
      }
      // 3. ALWAYS-AVAILABLE MENUS, PHOTO MODE & WINCH ([T]/[Y] WORK ON FOOT TOO!)
      else if (code === "KeyM") this.ui.openModal("map");
      else if (code === "KeyJ") this.ui.openModal("contracts");
      else if (code === "KeyO") this.ui.openModal("env");
      else if (code === "Tab") { e.preventDefault(); this.ui.openModal("players"); }
      else if (code === "F8") { e.preventDefault(); this.togglePhotoMode(); }
      else if (code === "F9" || code === "Digit9") { e.preventDefault(); this.captureScreenshot(); }
      else if (code === "KeyT") { if (!this.vehicle.winch.active) this.attachWinch(); }
      else if (code === "Space" && this.boats && (this.boats.activeBoat || this.walkingOnBoat || (this.onFoot && this.boats.findNearbyBoat(this.playerFoot.x, this.playerFoot.z, 22, true)))) {
        e.preventDefault();
        if (!e.repeat) this.toggleShipHelm();
      }
      else if (code === "KeyU" && this.boats && (this.boats.activeBoat || (this.walkingOnBoat && this.walkingOnBoat.boat))) {
        if (!e.repeat) {
          const targetB = this.boats.activeBoat || this.walkingOnBoat.boat;
          this.boats.toggleDeckLock(targetB, this.ui, this.audio);
        }
      }
      else if (code === "KeyL" && this.boats && this.boats.activeBoat) {
        if (!e.repeat) this.boats.toggleNavLights(this.boats.activeBoat, this.ui);
      }
      else if (code === "KeyK" && this.boats && this.boats.activeBoat) {
        if (!e.repeat) this.boats.toggleSpotlight(this.boats.activeBoat, this.ui);
      }
      else if (code === "KeyV" && this.boats && this.boats.activeBoat) {
        this.boats.toggleMountVehicle(this.boats.activeBoat, this.vehicle, this.ui, this.audio, this.network.remotePlayers);
      }
      else if (code === "KeyY") {
        if (this.vehicle.winch.active) {
          this.vehicle.winch.active = false; this.vehicle.winch.targetPeerId = null;
          this.network.send({ type: "winch_update", active: false }); this.ui.toast("Winch cable released!");
        }
      }
      else if (code === "Digit7") {
        if (!e.repeat) this.toggleCruiseControl();
      }
      else if (code === "Equal" || code === "NumpadAdd") {
        this.adjustCruiseSpeed(10);
      }
      else if (code === "Minus" || code === "NumpadSubtract") {
        this.adjustCruiseSpeed(-10);
      }
      else if (code === "KeyG") {
        // v18.3 Garage is strictly [F] only — [G] is exclusively military/flare!
        const vidG = this.vehicle.vState.vehicleId;
        if (!this.onFoot && (vidG === "t72" || vidG === "harimau")) this.launchT72Smoke();
        else if (!this.onFoot && vidG === "pzkpfw_140a4") this.triggerDonnerschildAps();
        else if (!this.onFoot && vidG === "shilka") {
          this.shilkaRadarOn = !this.shilkaRadarOn;
          this.audio.playThermalClick();
        } else {
          this.throwRoadFlare();
        }
      }
      // 4. ON-FOOT PLAYER ACTIONS: Reload [R], Jump [Space], Parachute Pull [Space], Radio [.]
      else if (code === "Period" && !e.repeat) {
        this.cycleRadioStation();
        return;
      }
      else if (this.onFoot) {
        if ((code === "ShiftLeft" || code === "ShiftRight") && !e.repeat && this.equippedWeaponId === "igla" && this.planes) {
          this.planes.cycleRadarTarget(this, true);
        }
        else if (code === "KeyV" && e.shiftKey && !e.repeat) {
          e.preventDefault();
          this.boardNearbyFriendVehicle();
        }
        else if (code === "KeyR") this.reloadEquippedWeapon();
        else if (code === "KeyH" && !e.repeat) this.startArmoryHoldup();
        else if (code === "Space" && !e.repeat) {
          if (this.playerParachute && this.playerParachute.active) {
            const pa = this.playerParachute;
            if (!pa.deployed) {
              pa.deployed = true;
              pa.manualStowed = false;
              pa.deployTimer = 0;
              if (this.audio && this.audio.playParachutePop) this.audio.playParachutePop();
              this.ui.toast("🪂 Canopy OPEN! [WASD] Steer • [S] Flare • [Space] Cutaway Fast-Fall");
            } else {
              pa.deployed = false;
              pa.manualStowed = true;
              pa.inflate = 0;
              if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
              this.ui.toast("💨 Canopy STOWED — Fast-Fall Dive! Press [Space] to re-open!");
            }
          } else if (!this.ridingWithPeerId && !this.ridingPlanePeerId && this._footJumpY <= 0.02) {
            this._footJumpVy = 7.4;
          }
        }
        return;
      }
      else if (code === "KeyQ") {
        if (this.vehicle.autoShift) {
          const nowMs = performance.now();
          if (nowMs > (this._autoShiftHintUntil || 0)) {
            this._autoShiftHintUntil = nowMs + 8000;
            this.ui.toast("In AUTOMATIC mode — press [4] to toggle Manual shifting, or [F] to interact.");
          }
          return;
        }
        this.vehicle.gear = Math.max(-1, this.vehicle.gear - 1);
      }
      else if (code === "Digit4") {
        this.vehicle.autoShift = !this.vehicle.autoShift;
        this.ui.toast("Transmission [4]: " + (this.vehicle.autoShift ? "AUTOMATIC" : "MANUAL (Q=Down, E=Up)"));
      }
      else if (code === "Digit6") {
        this.toggleActiveSnorkel();
      }
      else if (code === "KeyZ") this.cycleThermalVision();
      else if (code === "KeyR") {
        const vidR = this.vehicle.vState.vehicleId;
        if (vidR === "t72" || vidR === "harimau" || vidR === "bm21" || vidR === "pzkpfw_140a4") this.toggleT72ShellType();
        else this.toggleStrapCargo();
      }
      else if (code === "KeyI") {
        if (!e.repeat) this.toggleVehicleIgnition();
      }
      else if (code === "KeyP") {
        if (this.boats && this.boats.activeBoat) {
          if (!e.repeat) this.boats.toggleAnchor(this.boats.activeBoat, this.ui, this.audio);
          return;
        }
        this.vehicle.parkingBrake = !this.vehicle.parkingBrake;
        this.audio.playWrench();
        if (this.boats && !this.boats.activeBoat && !this.onFoot) {
          if (this.vehicle.parkingBrake && !this.boats.findLocalMountedBoat() && !this.remoteBoatMount) {
            const underP = this.boats.findBoatUnderPoint(this.vehicle.pos.x, this.vehicle.pos.z, true);
            if (underP && underP.boat && this.boats.spawnedBoats.includes(underP.boat)) {
              if (this.boats.autoSnapAndStrapVehicle(underP.boat, this.vehicle, this.ui, this.audio, this.network.remotePlayers)) return;
            }
          } else if (!this.vehicle.parkingBrake) {
            const ownMP = this.boats.findLocalMountedBoat();
            if (ownMP) { this.boats.autoUnstrapVehicle(ownMP.boat, this.vehicle, this.ui, this.audio); return; }
          }
        }
        // #21 Parking brake icon on dash shows state without toast spam
      }
      else if (code === "Digit1") this.toggleTrailerHitch();
      else if (code === "Digit5") this.toggleCarCarrierLoad();
      else if (code === "KeyC") {
        if (this.boats && this.boats.activeBoat) {
          this.boatCamMode = (this.boatCamMode + 1) % 4;
          this.camOrbitYaw = 0; this.camOrbitPitch = 0;
          this.ui.toast("Naval Camera [C]: " + ["Wide Helm Chase Cam", "Bridge / First-Person Helm", "Cargo Deck / Loading Cam", "Low Waterline Cinematic Cam"][this.boatCamMode]);
          return;
        }
        this.camMode = (this.camMode + 1) % 4;
        this.camOrbitYaw = 0; this.camOrbitPitch = 0;
        this.ui.toast("Camera [C]: " + ["Chase Cam", "Hood / Bumper Cam", "Wide Convoy Cam", "First-Person Cockpit Cam"][this.camMode]);
      }
      else if (code === "KeyB") {
        this.wipersOn = !this.wipersOn;
        this.audio.playWrench();
      }
      else if (code === "KeyL") { this.vehicle.headlights = !this.vehicle.headlights; }
      else if (code === "KeyK") {
        const isTankSL = !!this.vehicle.spec.isTracked;
        if (!this.vehicle.vState.upgrades.ledLightbar) {
          this.ui.toast(isTankSL ? "Install Armored Turret Xenon Searchlight at a Town Garage!" : "Install Roof LED Lightbar at a Town Garage!", true);
        } else {
          this.vehicle.lightbar = !this.vehicle.lightbar;
        }
      }
      else if (code === "KeyV") {
        const modes = KK.getAvailableDriveModes ? KK.getAvailableDriveModes(this.vehicle.spec) : ["2H", "4H", "4L"];
        if (modes.length <= 1) {
          this.vehicle.driveMode = modes[0];
          const lbl = modes[0] === "AWD" ? "Full-Time AWD" : (modes[0] === "TRK" ? "Tracked Drive" : (modes[0] + " (Fixed)"));
          this.ui.toast("Drivetrain [V]: " + lbl);
        } else {
          const idx = modes.indexOf(this.vehicle.driveMode);
          this.vehicle.driveMode = modes[(idx + 1) % modes.length];
          this.ui.toast("Transfer Case [V]: " + this.vehicle.driveMode);
        }
      }
      else if (code === "Digit2") {
        if (KK.canLockAxle && !KK.canLockAxle(this.vehicle.spec, "front")) {
          this.ui.toast(this.vehicle.spec.driveType === "RWD" ? "RWD vehicle has no front differential!" : "Tracked drive has no axle diff locks!", true);
        } else if (!(this.vehicle.spec.hasFactoryFrontLock || this.vehicle.vState.upgrades.diffLocks)) {
          this.ui.toast("Buy Air Diff Locks at a Town Garage!", true);
        } else {
          this.vehicle.frontLock = !this.vehicle.frontLock;
          this.ui.toast("Front Diff Lock [2]: " + (this.vehicle.frontLock ? "LOCKED" : "OPEN"));
        }
      }
      else if (code === "Digit3") {
        if (KK.canLockAxle && !KK.canLockAxle(this.vehicle.spec, "rear")) {
          this.ui.toast(this.vehicle.spec.driveType === "FWD" ? "FWD vehicle has no rear differential!" : "Tracked drive has no axle diff locks!", true);
        } else if (!(this.vehicle.spec.hasFactoryRearLock || this.vehicle.vState.upgrades.diffLocks)) {
          this.ui.toast("Buy Air Diff Locks at a Town Garage!", true);
        } else {
          this.vehicle.rearLock = !this.vehicle.rearLock;
          this.ui.toast("Rear Diff Lock [3]: " + (this.vehicle.rearLock ? "LOCKED" : "OPEN"));
        }
      }
      else if (code === "KeyU") { this.vehicle.flipUpright(this.world); }
    });
    window.addEventListener("keyup", (e) => { this.keys[e.code] = false; });
  }

  findNearbyRemoteCar(gx, gz, maxDist = 6.8, requireDriverInside = false) {
    let best = null, bestD = maxDist;
    for (const rp of this.network.remotePlayers.values()) {
      if (requireDriverInside && rp.onFoot) continue;
      const d = Math.hypot(rp.gx - gx, rp.gz - gz);
      if (d < bestD) { bestD = d; best = rp; }
    }
    return best;
  }

  getLocalProfileSummary() {
    const vehIds = Object.keys(this.ownedVehicles || {});
    const planeIds = Object.keys(this.ownedPlanes || {}).filter((k) => !!this.ownedPlanes[k]);
    const boatIds = Object.keys(this.ownedBoats || {}).filter((k) => !!this.ownedBoats[k]);
    const gunIds = Object.keys(this.ownedWeapons || { mosin: 1 });
    let assetVal = 0;
    for (const v of vehIds) assetVal += (KK.VEHICLES && KK.VEHICLES[v] && KK.VEHICLES[v].price) ? KK.VEHICLES[v].price : 0;
    for (const p of planeIds) assetVal += (KK.PLANES && KK.PLANES[p] && KK.PLANES[p].price) ? KK.PLANES[p].price : 0;
    for (const b of boatIds) assetVal += (KK.BOATS && KK.BOATS[b] && KK.BOATS[b].price) ? KK.BOATS[b].price : 0;
    for (const w of gunIds) assetVal += (KK.WEAPONS && KK.WEAPONS[w] && KK.WEAPONS[w].price) ? KK.WEAPONS[w].price : 0;
    const cash = Math.floor(this.money || 0);
    const ri = this.progression ? this.progression.getRankInfo() : { level: 1, xp: 0 };
    const cp = this.characterProfile || KK.DEFAULT_CHARACTER || {};
    return {
      cash,
      nw: cash + assetVal,
      del: (this.stats && this.stats.deliveries) || 0,
      km: +(((this.stats && this.stats.distanceKm) || 0).toFixed(1)),
      lv: ri.level,
      xp: ri.xp,
      ach: this.progression ? Object.keys(this.progression.unlocked || {}) : [],
      vehs: vehIds,
      pls: planeIds,
      bts: boatIds,
      guns: gunIds,
      face: cp.faceId || "m_stoic",
      skin: cp.skinColor || "#e6b89c",
      gen: cp.gender || "male"
    };
  }

  // ==========================================================================
  // v19.0 HANGAR & AIRCRAFT BOARDING / BUY / SMOKE / PARACHUTE EJECT!
  // ==========================================================================
  buyPlane(planeId) {
    const sp = KK.PLANES && KK.PLANES[planeId];
    if (!sp) return;
    if (sp.devOnly) {
      const isDev = !!(this.account && this.account.isDev && this.account.username && this.account.username.toLowerCase() === "silver");
      if (!isDev) {
        this.ui.toast(`🔒 ${sp.name} is DEV-EXCLUSIVE (Silver account only)!`, true);
        return;
      }
    }
    if (!this.ownedPlanes) this.ownedPlanes = {};
    if (this.ownedPlanes[planeId]) { this.summonPlaneFromHangar(planeId, true); return; }
    const disc = (this.progression && this.progression.getCostDiscountMult) ? this.progression.getCostDiscountMult() : 1.0;
    const price = Math.round(sp.price * disc);
    if (this.money < price) {
      this.ui.toast(`Need $${price.toLocaleString()} to unlock ${sp.name}!`, true);
      return;
    }
    this.money -= price;
    this.ownedPlanes[planeId] = true;
    if (this.audio) this.audio.playCash();
    if (this.progression) this.progression.addXp(220, "Unlocked " + sp.name);
    this._saveProgress(true);
    this.ui.renderHangar();
    this.ui.toast(`✈ Unlocked ${sp.name}! Click SUMMON & FLY to roll onto the runway!`);
  }

  setPlaneSmokeColor(colorId) {
    if (!this.planes) return;
    this.planes.setSmokeColor(colorId);
    if (this.ui.activeModal === "hangar") this.ui.renderHangar();
  }

  summonPlaneFromHangar(planeId, boardNow = true) {
    if (!this.planes || !this.ownedPlanes || !this.ownedPlanes[planeId]) return;
    const strip = (this.activeHangarStrip && this.activeHangarStrip.strip) || (KK.AIRSTRIPS && KK.AIRSTRIPS[0]);
    const plane = this.planes.spawnPlaneAtAirstrip(planeId, strip, this.ui, this.audio);
    if (!plane) return;
    if (boardNow) {
      this.ui.closeModal();
      this.boardPlane(plane);
    } else {
      this.ui.renderHangar();
    }
  }

  boardPlane(plane) {
    if (!plane || !this.planes) return;
    if (this.boats && this.boats.activeBoat) this.boats.activeBoat = null;
    this.planes.activePlane = plane;
    this.onFoot = false;
    this.playerParachute = null;
    this.ridingWithPeerId = null;
    this.ridingPlanePeerId = null;
    this.passengerPlaneCamMode = 0;
    this.walkingOnBoat = null;
    // Completely isolate plane from ground tank turret/optics/weapon state!
    this.mouseAimHeld = false;
    this.mouseFireHeld = false;
    this.coaxFireHeld = false;
    this.turretFrozen = false;
    if (this.thermalMode !== 0) { this.thermalMode = 0; this._applyThermalVisuals(); }
    if (this.armorViewerActive) this.toggleArmorViewer();
    if (this.localAvatar) this.localAvatar.visible = false;
    this.planeCamMode = 0;
    this.camOrbitYaw = 0; this.camOrbitPitch = 0;
    this._planeEjectConfirmUntil = 0;
    this._planeCardCollapsed = false;
    this._lastPlaneCardSig = "";
    this._updatePlaneControlsCard();
    this.ui.toast(`✈ Piloting ${plane.spec.name} • [H] Hide Controls`);
    this.showContextualTip("aviation", "✈ FIELD TIP — AVIATION & EJECTION", [
      "* Cleared for takeoff! [W/S] controls throttle, [↑/↓] pitch, [←/→] roll, [A/D] rudder, [Space] airbrake/wheel brake, [G] landing gear, and [C] camera.",
      "* On military jets: [1/2/3] selects Cannon/AAM/AGM, [Shift] locks radar, [LMB] fires, and [B] pops flares. Need out mid-air? Press [F] twice (or [Shift+F]) to parachute eject! Press [H] anytime to toggle the flight card."
    ]);
  }

  _startParachuteJump(x, y, z, vx = 0, vy = 4.5, vz = 0, yaw = 0, toastMsg = null) {
    this.onFoot = true;
    this.ridingWithPeerId = null;
    this.ridingPlanePeerId = null;
    this.walkingOnBoat = null;
    this.footAiming = false;
    this.footFireHeld = false;
    this._gunReloadTimer = 0;
    this.playerFoot.x = x;
    this.playerFoot.y = y;
    this.playerFoot.z = z;
    this.playerFoot.yaw = yaw || 0;
    this.playerParachute = {
      active: true,
      deployed: false,
      deployTimer: 0.72,
      inflate: 0,
      vx: Number(vx) || 0,
      vy: Number(vy) || 0,
      vz: Number(vz) || 0,
      swayPhase: 0,
      glideFwd: 0,
      glideSide: 0
    };
    if (this.localAvatar) {
      this.localAvatar.visible = true;
      this.world.toLocal(x, y, z, this.localAvatar.position);
      this.localAvatar.rotation.y = this.playerFoot.yaw;
    }
    this.camOrbitYaw = this.playerFoot.yaw;
    this.camOrbitPitch = 0.22;
    this.ui.toast(toastMsg || "🪂 EJECTED! Freefalling — parachute auto-deploying ([Space] pull early)!");
  }

  exitPlane(isEject = false) {
    const ap = this.planes && this.planes.activePlane;
    if (!ap) return;
    const sY = Math.sin(ap.yaw), cY = Math.cos(ap.yaw);
    const ex = ap.gx + cY * 4.5;
    const ez = ap.gz - sY * 4.5;
    const groundY = Math.max(KK.SEA_LEVEL || -32, this.world.getTerrainInfo(ex, ez, false).height);
    const aglReal = ap.gy - groundY;
    const midAir = (!ap.onGround && aglReal > 8.0);
    // #11 Double-[F] mid-air eject confirmation: 1st press arms, 2nd press within 2.5s ejects!
    if (midAir) {
      const nowMs = performance.now();
      if (!this._planeEjectConfirmUntil || nowMs > this._planeEjectConfirmUntil) {
        this._planeEjectConfirmUntil = nowMs + 2500;
        if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
        this._lastPlaneCardSig = "";
        this._updatePlaneControlsCard();
        this.ui.toast("⚠ Press [F] AGAIN within 2.5s to EJECT!", true);
        return;
      }
    }
    this._planeEjectConfirmUntil = 0;
    this.planes.activePlane = null;
    this._planeCannonHeld = false;
    if (this.audio && this.audio.updatePlaneEngine) this.audio.updatePlaneEngine(null, 0, 0.016);
    if (midAir) {
      // REAL MID-AIR EJECTION & PARACHUTE DESCENT from actual aircraft altitude!
      this._startParachuteJump(
        ap.gx + cY * 2.4,
        ap.gy + 2.2,
        ap.gz - sY * 2.4,
        (ap.vx || 0) * 0.42,
        Math.max(6.8, (ap.vy || 0) * 0.35 + 7.5),
        (ap.vz || 0) * 0.42,
        ap.yaw,
        `🪂 EJECTED from ${ap.spec.name} at ${Math.round(aglReal)}m AGL! Canopy deploying — [WASD] steer!`
      );
      return;
    }
    this.onFoot = true;
    this.playerParachute = null;
    this.playerFoot.x = ex;
    this.playerFoot.z = ez;
    this.playerFoot.y = groundY;
    this.playerFoot.yaw = ap.yaw;
    if (this.localAvatar) {
      this.localAvatar.visible = true;
      this.world.toLocal(ex, groundY, ez, this.localAvatar.position);
    }
    this.ui.toast(`🚶 Stepped out of ${ap.spec.name}.`);
  }

  _getLiveListenerPos() {
    if (this.planes && this.planes.activePlane) {
      return { x: this.planes.activePlane.gx, y: this.planes.activePlane.gy, z: this.planes.activePlane.gz };
    }
    if (this.ridingPlanePeerId && this.planes && this.planes.remotePlanes.has(this.ridingPlanePeerId)) {
      const rp = this.planes.remotePlanes.get(this.ridingPlanePeerId);
      return { x: rp.gx, y: rp.gy, z: rp.gz };
    }
    if (this.boats && this.boats.activeBoat) {
      return { x: this.boats.activeBoat.gx, y: this.boats.activeBoat.gy, z: this.boats.activeBoat.gz };
    }
    if (this.onFoot) return { x: this.playerFoot.x, y: this.playerFoot.y, z: this.playerFoot.z };
    return { x: this.vehicle.pos.x, y: this.vehicle.pos.y, z: this.vehicle.pos.z };
  }

  // #8 Dedicated [Shift+V] passenger boarding for friend cars & multi-seat planes (NEVER hijacked by [F]!)
  boardNearbyFriendVehicle() {
    if (this.playerDead || !this.onFoot) return;
    if (this.ridingPlanePeerId || this.ridingWithPeerId) {
      this.toggleOnFoot();
      return;
    }
    if (this.planes && this.planes.findNearbyRemotePlane) {
      const nearRpPl = this.planes.findNearbyRemotePlane(this.playerFoot.x, this.playerFoot.y, this.playerFoot.z, 26);
      if (nearRpPl) {
        const cap = nearRpPl.spec.passengerSeats || 0;
        let occ = 0;
        for (const other of this.network.remotePlayers.values()) {
          if (other.ridingPlanePeerId === nearRpPl.peerId) occ++;
        }
        if (occ >= cap) {
          this.ui.toast(`🚫 ${nearRpPl.entry.callsign}'s ${nearRpPl.spec.name} cabin is FULL (${occ}/${cap})!`, true);
          return;
        }
        this.ridingPlanePeerId = nearRpPl.peerId;
        this.ridingWithPeerId = null;
        this.onFoot = true;
        this.localAvatar.visible = false;
        this.passengerPlaneCamMode = 0;
        this._planeEjectConfirmUntil = 0;
        this._planeCardCollapsed = false;
        this._lastPlaneCardSig = "";
        this._updatePlaneControlsCard();
        this.ui.toast(`✈ Boarded ${nearRpPl.entry.callsign}'s ${nearRpPl.spec.name} (${occ + 1}/${cap}) • [C] Cam • [F×2] Air Bail`);
        return;
      }
    }
    const nearFriend = this.findNearbyRemoteCar(this.playerFoot.x, this.playerFoot.z, 8.5);
    if (nearFriend) {
      const seatCap = (KK.CockpitBuilder && KK.CockpitBuilder.getPassengerSeats) ? KK.CockpitBuilder.getPassengerSeats(nearFriend.vehicleId).length : 1;
      let curOcc = 0;
      for (const other of this.network.remotePlayers.values()) {
        if (other.ridingWithPeerId === nearFriend.peerId) curOcc++;
      }
      if (curOcc >= seatCap) {
        this.ui.toast(`🚫 ${nearFriend.callsign}'s car is FULL (${curOcc}/${seatCap} seats occupied)!`, true);
        return;
      }
      this.ridingWithPeerId = nearFriend.peerId;
      this.localAvatar.visible = false;
      this.ui.toast(`🚗 Seated in ${nearFriend.callsign}'s rig (${curOcc + 1}/${seatCap}) • [F] or [Shift+V] Hop Out`);
      return;
    }
    this.ui.toast("Move closer to a friend's car or plane and press [Shift+V] to board as passenger!", true);
  }

  toggleOnFoot() {
    if (this.playerDead) return;
    if (this.ridingPlanePeerId) {
      const rEntry = this.planes && this.planes.remotePlanes.get(this.ridingPlanePeerId);
      const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
      const ex = rEntry ? (rEntry.gx + 4.5) : this.playerFoot.x;
      const ez = rEntry ? (rEntry.gz + 4.5) : this.playerFoot.z;
      const gy = Math.max(seaL, this.world.getTerrainInfo(ex, ez, false).height);
      const aglReal = rEntry ? (rEntry.gy - gy) : 0;
      // #11 Double-[F] mid-air bailout confirm for plane passengers too!
      if (rEntry && aglReal > 8.0) {
        const nowMs = performance.now();
        if (!this._planeEjectConfirmUntil || nowMs > this._planeEjectConfirmUntil) {
          this._planeEjectConfirmUntil = nowMs + 2500;
          if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
          this._lastPlaneCardSig = "";
          this._updatePlaneControlsCard();
          this.ui.toast("⚠ Press [F] AGAIN within 2.5s to BAIL OUT!", true);
          return;
        }
      }
      this._planeEjectConfirmUntil = 0;
      this.ridingPlanePeerId = null;
      this.passengerPlaneCamMode = 0;
      if (rEntry && aglReal > 8.0) {
        this._startParachuteJump(
          rEntry.gx + 2.5,
          rEntry.gy - 1.4,
          rEntry.gz + 2.5,
          (rEntry.vx || 0) * 0.42,
          -1.2,
          (rEntry.vz || 0) * 0.42,
          rEntry.yaw || 0,
          `🪂 Bailed out at ${Math.round(aglReal)}m AGL! [WASD] Steer • [Space] Cutaway/Open`
        );
        return;
      }
      this.onFoot = true;
      this.playerParachute = null;
      this.playerFoot.x = ex; this.playerFoot.z = ez; this.playerFoot.y = gy;
      if (this.localAvatar) { this.localAvatar.visible = true; this.world.toLocal(ex, gy, ez, this.localAvatar.position); }
      this.ui.toast("🚶 Stepped off passenger aircraft!");
      return;
    }
    if (this.carriedByPeerId) {
      this.carriedByPeerId = null;
      this.vehicle.pos.y += 0.6;
      this.vehicle.vel.set(0, 0, 0);
      this.ui.toast("Unloaded off the Car-Carrier Trailer!");
      return;
    }
    if (this.ridingWithPeerId) {
      const rp = this.network.remotePlayers.get(this.ridingWithPeerId);
      if (rp) {
        this.playerFoot.x = rp.gx + 2.6;
        this.playerFoot.z = rp.gz + 2.6;
        this.playerFoot.y = this.world.getTerrainInfo(this.playerFoot.x, this.playerFoot.z, true).height;
      }
      this.ridingWithPeerId = null;
      this.ridingPlanePeerId = null;
      this.passengerPlaneCamMode = 0;
      this.onFoot = true;
      this.localAvatar.visible = true;
      this.ui.toast("Hopped out of passenger seat!");
      return;
    }

    if (!this.onFoot) {
      if (this.vehicle.speedKmh > 12) { this.ui.toast("Slow down under 12 km/h before jumping out!", true); return; }
      this.onFoot = true;
      const side = new THREE.Vector3(-1, 0, 0).applyQuaternion(this.vehicle.quat);
      this.playerFoot.x = this.vehicle.pos.x + side.x * (this.vehicle.spec.bodyWidth * 0.65 + 1.1);
      this.playerFoot.z = this.vehicle.pos.z + side.z * (this.vehicle.spec.bodyWidth * 0.65 + 1.1);
      this.playerFoot.y = this.world.getTerrainInfo(this.playerFoot.x, this.playerFoot.z, true).height;
      this.localAvatar.visible = true;
      // #21 Clean exit without text spam
    } else {
      // #8 [F] ALWAYS prioritizes YOUR own vehicle — NEVER hijacks you into a friend's passenger seat!
      const dOwn = Math.hypot(this.playerFoot.x - this.vehicle.pos.x, this.playerFoot.z - this.vehicle.pos.z);
      if (dOwn > 7.5) {
        const nearFriend = this.findNearbyRemoteCar(this.playerFoot.x, this.playerFoot.z, 8.5);
        const nearRpPl = (this.planes && this.planes.findNearbyRemotePlane) ? this.planes.findNearbyRemotePlane(this.playerFoot.x, this.playerFoot.y, this.playerFoot.z, 26) : null;
        if (nearFriend || nearRpPl) {
          this.ui.toast("Press [Shift+V] to ride as passenger in a friend's vehicle, or walk to your own rig!", true);
        } else {
          this.ui.toast("Walk closer to your rig to climb in! (Or open a Garage to summon it here)", true);
        }
        return;
      }
      this.onFoot = false; this.vehicle.hoodOpen = false; this.localAvatar.visible = false;
      // #21 Clean re-entry without text spam
    }
  }

  _getActiveGarageBay() {
    const px = this.onFoot ? this.playerFoot.x : this.vehicle.pos.x;
    const pz = this.onFoot ? this.playerFoot.z : this.vehicle.pos.z;
    const near = this.world.getNearbyTownInteraction(px, pz);
    if (near && (near.type === "garage" || near.type === "armory")) {
      const tw = near.town;
      const bx = (tw.garageX !== undefined) ? tw.garageX : ((tw.armoryX !== undefined) ? tw.armoryX : tw.x);
      const bz = (tw.garageZ !== undefined) ? tw.garageZ : ((tw.armoryZ !== undefined) ? tw.armoryZ : tw.z);
      return { x: bx, z: bz, name: tw.name || "Town" };
    }
    let best = null, bestD = 36;
    for (const t of KK.TOWNS) {
      if (!t.hasGarage) continue;
      const gxT = (t.garageX !== undefined) ? t.garageX : t.x;
      const gzT = (t.garageZ !== undefined) ? t.garageZ : t.z;
      const d = Math.hypot(gxT - px, gzT - pz);
      if (d < bestD) { bestD = d; best = { x: gxT, z: gzT, name: t.name || "Town" }; }
    }
    if (best) return best;
    if (this.fatApeFarm && this.fatApeFarm.isNearFatApe(px, pz)) return { x: px + 4.5, z: pz + 4.5, name: "Farm Workshop" };
    if (this.buttonsMesa && this.buttonsMesa.isNearButtons(px, pz)) return { x: px + 4.5, z: pz + 4.5, name: "Mesa Outpost" };
    return null;
  }

  _recallVehicleToActiveGarage(onlyIfFar = true, showToast = true) {
    const bay = this._getActiveGarageBay();
    if (!bay || !this.vehicle) return false;
    const dist = Math.hypot(this.vehicle.pos.x - bay.x, this.vehicle.pos.z - bay.z);
    if (onlyIfFar && dist < 30) return false;
    // Safely clear any cross-island boat/trailer attachments and deliver vehicle to THIS garage!
    if (this.boats) {
      if (this.boats.activeBoat) this.boats.activeBoat = null;
      const ownM = this.boats.findLocalMountedBoat ? this.boats.findLocalMountedBoat() : null;
      if (ownM && this.boats.autoUnstrapVehicle) this.boats.autoUnstrapVehicle(ownM.boat, this.vehicle, null, null);
    }
    this.walkingOnBoat = null;
    this.remoteBoatMount = null;
    this.carriedByPeerId = null;
    this.ridingWithPeerId = null;
    this.ridingPlanePeerId = null;
    // Offset slightly from player if standing right on the bay center
    let sx = bay.x, sz = bay.z;
    if (this.onFoot && Math.hypot(this.playerFoot.x - sx, this.playerFoot.z - sz) < 3.6) {
      sx += 4.2; sz += 1.2;
    }
    const ty = this.world.getTerrainInfo(sx, sz, true).height;
    this.vehicle.pos.set(sx, ty + 1.15, sz);
    this.vehicle.vel.set(0, 0, 0);
    this.vehicle.angVel.set(0, 0, 0);
    this.vehicle.quat.identity();
    this.vehicle.inWaterDepth = 0;
    this.vehicle.hydrolocked = false;
    if (this.trailer && this.trailer.hitched) {
      this.trailer.pos.set(sx, ty + 1.1, sz - 7.5);
      this.trailer.vel.set(0, 0, 0);
    }
    if (this.vehicleRig) {
      this.world.toLocal(this.vehicle.pos.x, this.vehicle.pos.y, this.vehicle.pos.z, this.vehicleRig.root.position);
      this.vehicleRig.root.quaternion.copy(this.vehicle.quat);
    }
    if (showToast && this.ui) {
      const cName = (this.vehicle.spec && this.vehicle.spec.name) ? this.vehicle.spec.name : "Vehicle";
      this.ui.toast(`🚗 Delivered ${cName} to ${bay.name} Garage!`);
    }
    return true;
  }

  isInGarageZone() {
    return !!this._getActiveGarageBay();
  }

  buyBoat(boatId) {
    const b = KK.BOATS[boatId];
    if (!b) return;
    if (this.ownedBoats[boatId]) { this.ui.toast("You already own this boat!"); return; }
    if (this.money < b.price) { this.ui.toast(`Need $${b.price.toLocaleString()} to unlock ${b.name}!`, true); return; }
    this.money -= b.price;
    this.ownedBoats[boatId] = true;
    this._saveProgress();
    if (this.audio) this.audio.playCash();
    this._saveProgress(true);
    this.ui.renderHarbor();
    this.ui.toast(`UNLOCKED ${b.name}! Click SUMMON TO WATER to launch it into the harbor!`);
  }

  summonAndOptionallyBoardBoat(boatId, autoBoard = false) {
    if (!this.ownedBoats[boatId]) { this.ui.toast("Unlock this boat first!", true); return; }
    const portInfo = this.activeHarborPort || (this.boats && this.boats.findNearbyPort(
      this.onFoot ? this.playerFoot.x : this.vehicle.pos.x,
      this.onFoot ? this.playerFoot.z : this.vehicle.pos.z, 90
    ));
    if (!portInfo || !portInfo.port) { this.ui.toast("You must be at an Ocean Port Boat Summon Pad!", true); return; }
    const boat = this.boats.summonBoatAtPort(boatId, portInfo.port);
    if (!boat) return;
    this.ui.toast(`${boat.spec.name} launched into ${portInfo.port.name} water! Your vehicle remains parked safely.`);
    if (autoBoard) {
      this.ui.closeModal();
      this.boardBoat(boat);
    } else {
      this.ui.renderHarbor();
    }
  }

  mountCurrentCarOnBoat(boatId) {
    const boat = this.boats && this.boats.spawnedBoats.find((x) => x.id === boatId);
    if (!boat) { this.ui.toast("Summon the boat into the harbor first!", true); return; }
    if (this.boats.mountLocalVehicle(boat, this.vehicle, this.ui, this.audio, this.network.remotePlayers)) {
      this.remoteBoatMount = null;
      this.ui.closeModal();
      this.boardBoat(boat);
    }
  }

  // v18.3 ULTRA-SIMPLE SHIP HELM [SPACE]: Enter or Exit Helm (ANYONE can drive!)
  toggleShipHelm() {
    if (!this.boats) return;
    if (this.boats.activeBoat) {
      this.stepOntoBoatDeckOrDisembark();
      return;
    }
    if (this.walkingOnBoat && this.walkingOnBoat.boat) {
      let b = this.walkingOnBoat.boat;
      if (this.walkingOnBoat.isRemote) {
        b = this.boats.claimRemoteBoatForHelm(b);
      }
      if (b) this.boardBoat(b);
      return;
    }
    if (this.onFoot) {
      const nb = this.boats.findNearbyBoat(this.playerFoot.x, this.playerFoot.z, 22, true);
      if (nb && nb.boat) {
        const b = nb.isRemote ? this.boats.claimRemoteBoatForHelm(nb.boat) : nb.boat;
        if (b) this.boardBoat(b);
      }
    }
  }

  // v18.3 SATISFYING IGNITION [I] WITH REALISTIC STARTER CRANK PAUSE + AUTO-LOCK ON SHIP DECKS!
  toggleVehicleIgnition() {
    if (this.onFoot || this.ridingWithPeerId || (this.boats && this.boats.activeBoat)) return;
    if (this._engineCrankingTimer > 0) {
      this._engineCrankingTimer = 0;
      this.vehicle.ignitionOn = false;
      this.vehicle.engineRunning = false;
      this.ui.toast("Engine Ignition [I]: OFF");
      return;
    }
    const wantOn = !this.vehicle.ignitionOn;
    if (!wantOn) {
      const wasRunning = !!this.vehicle.engineRunning;
      this.vehicle.ignitionOn = false;
      if (wasRunning && this.audio && this.audio.playEngineShutdown) {
        this.audio.playEngineShutdown(KK.ENGINES && KK.ENGINES[this.vehicle.vState.engineId], this.vehicle.spec && this.vehicle.spec.id);
      }
      if (this.boats && !this.boats.findLocalMountedBoat() && !this.remoteBoatMount) {
        const under = this.boats.findBoatUnderPoint(this.vehicle.pos.x, this.vehicle.pos.z, true);
        if (under && under.boat) {
          if (this.boats.spawnedBoats.includes(under.boat)) {
            if (this.boats.autoSnapAndStrapVehicle(under.boat, this.vehicle, this.ui, this.audio, this.network.remotePlayers)) return;
          } else if (under.boat.ownerPeerId) {
            this._tryBoardRemoteBoatWithVehicle(under.boat, under.boat.ownerPeerId);
            return;
          }
        }
      }
      this.ui.toast("Engine Ignition [I]: OFF");
    } else {
      if (this.boats) {
        const ownM = this.boats.findLocalMountedBoat();
        if (ownM) {
          this.vehicle.ignitionOn = true;
          this.boats.autoUnstrapVehicle(ownM.boat, this.vehicle, this.ui, this.audio);
          return;
        }
        if (this.remoteBoatMount) {
          this.vehicle.ignitionOn = true;
          const rb = this.boats.remoteBoats.get(this.remoteBoatMount.ownerPeerId);
          this.remoteBoatMount = null;
          if (this.audio && this.audio.playWrench) this.audio.playWrench();
          this.ui.toast((rb && rb.deckLocked)
            ? "🔓 IGNITION ON — Car unlocked! (Ramp is CLOSED [U] — open ramp or you'll ram it!)"
            : "🔓 IGNITION ON — Car unlocked! Vroom off the ship!", !!(rb && rb.deckLocked));
          return;
        }
      }
      // Realistic starter-motor cranking pause tailored to engine class (exotic fast-crank / heavy diesel lug / cold)
      const engSp = KK.ENGINES && KK.ENGINES[this.vehicle.vState.engineId];
      const isDiesel = !!(engSp && engSp.fuelType === "diesel");
      const arch = (this.audio && this.audio._classifyStarterArchetype) ? this.audio._classifyStarterArchetype(engSp, isDiesel) : (isDiesel ? "diesel" : "compact");
      const crankDur = arch === "heavy_diesel" ? 1.08 : (arch === "exotic" ? 0.66 : (isDiesel ? 0.90 : 0.74));
      this._engineCrankingTimer = crankDur;
      this.vehicle.ignitionOn = false;
      this.vehicle.engineRunning = false;
      if (this.audio && this.audio.playEngineStarter) {
        this.audio.playEngineStarter(crankDur, isDiesel, engSp, this.vehicle.spec && this.vehicle.spec.id, this.vehicle.coolantTemp);
      }
      this.ui.toast("🔑 Cranking starter...");
    }
  }

  boardBoat(boat) {
    if (!boat || !this.boats) return;
    this.boats.activeBoat = boat;
    this.walkingOnBoat = null;
    this.onFoot = false;
    this.mouseAimHeld = false;
    if (this.localAvatar) this.localAvatar.visible = false;
    this.ui.toast(`⚓ AT THE HELM: ${boat.spec.name}! [WASD] Drive • [U] Open/Close Ramp • [L/K] Lights • [SPACE] Exit Helm`);
    this.showContextualTip("naval", "⚓ FIELD TIP — NAVAL HELM & OPEN OCEAN", [
      "* Welcome aboard! [WASD] steers & throttles, [U] opens/closes barge ramps (drive vehicles straight onto Serna & Zubr decks!), [P] drops anchor, and [Space] lets you walk the deck.",
      "* Open ocean hazards are real: watch your barometer for Cat 1–5 Hurricanes (calm eye in the center!) and sonar alerts for abyssal sea cryptids like El Gran Maja, The Bloop, and the Ghost Yamato."
    ]);
  }

  stepOntoBoatDeckOrDisembark() {
    if (!this.boats || !this.boats.activeBoat) return;
    const b = this.boats.activeBoat;
    if (b.spec && b.spec.walkBounds) {
      this.boats.activeBoat = null;
      const hl = b.spec.helmLocal || { x: 0, z: 0 };
      const clamped = this.boats.clampToWalkDeck(b, hl.x * 0.72, hl.z - 2.0);
      this.walkingOnBoat = { boat: b, isRemote: false, ownerPeerId: null, lx: clamped.x, lz: clamped.z };
      this.onFoot = true;
      if (this.localAvatar) this.localAvatar.visible = true;
      const wP = this.boats.boatLocalToWorld(b, clamped.x, b.spec.deckY + 0.12, clamped.z);
      this.playerFoot.x = wP.x; this.playerFoot.y = wP.y; this.playerFoot.z = wP.z;
      this.ui.toast(`Walking on ${b.spec.name} deck! [F] near Helm to retake bridge, [F] near car to board turret/cab, or [F] at ramp to step ashore.`);
      return;
    }
    this.disembarkBoat();
  }

  disembarkBoat() {
    if (!this.boats || !this.boats.activeBoat) return;
    const b = this.boats.activeBoat;
    this.boats.activeBoat = null;
    this.walkingOnBoat = null;
    if (this.boats.getLocalMountedEntry(b)) {
      if (!this.boats.unmountLocalVehicle(b, this.vehicle, this.ui, this.audio, !b.deckLocked)) {
        this.boats.activeBoat = b;
        return;
      }
    }
    this.ui.toast(`Disembarked ${b.spec.name}! Returned to ${this.vehicle.spec.name}.`);
  }

  _tryBoardRemoteBoatWithVehicle(rb, ownerPeerId) {
    if (!rb || !rb.spec || !rb.spec.maxPayloadKg) {
      this.ui.toast(`${rb ? rb.spec.name : "Boat"} cannot carry vehicles!`, true);
      return false;
    }
    if (rb.deckLocked) {
      this.ui.toast(`Shipmaster has the deck LOCKED! Ask them to press [U] to lower the ramp & unlock!`, true);
      return false;
    }
    const chk = this.boats.canMountVehicle(rb, this.vehicle, this.network.remotePlayers);
    if (!chk.ok) { this.ui.toast(chk.reason, true); return false; }
    this.remoteBoatMount = {
      ownerPeerId, boatId: rb.id, bayIdx: chk.bay.bayIdx,
      bx: chk.bay.x, bz: chk.bay.z, deckY: rb.spec.deckY, label: chk.bay.label
    };
    this.vehicle.hydrolocked = false;
    this.vehicle.inWaterDepth = 0;
    this.vehicle.vel.set(0, 0, 0);
    this.vehicle.angVel.set(0, 0, 0);
    if (this.audio && this.audio.playWrench) this.audio.playWrench();
    this.ui.toast(`BOARDED ${rb.spec.name} [${chk.bay.label}]! Stay inside to fire turrets or press [F] to walk the deck!`);
    return true;
  }

  handleContextInteract() {
    if (this.playerDead) return true;
    if (this.boats && this.boats.activeBoat) {
      this.stepOntoBoatDeckOrDisembark();
      return true;
    }

    // Walking on a moving boat deck: [F] near car boards car, [F] near shore steps ashore, [F] on own boat retakes helm!
    if (this.walkingOnBoat && this.onFoot) {
      const wb = this.walkingOnBoat;
      const b = wb.boat;
      const dCar = Math.hypot(this.playerFoot.x - this.vehicle.pos.x, this.playerFoot.z - this.vehicle.pos.z);
      if (dCar < 6.5) {
        this.walkingOnBoat = null;
        this.onFoot = false;
        if (this.localAvatar) this.localAvatar.visible = false;
        this.ui.toast(`Boarded ${this.vehicle.spec.name} on deck! Turrets live — if deck is UNLOCKED [U], drive [W] to roll off!`);
        return true;
      }
      // Step ashore if near bow ramp & land is close
      const shorePt = this.boats.boatLocalToWorld(b, 0, 0, b.spec.len * 0.56 + 3.0);
      const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
      const shoreH = this.world.getTerrainInfo(shorePt.x, shorePt.z, false).height;
      if (wb.lz > (b.spec.walkBounds.maxZ - 4.0) && shoreH >= seaL - 0.8) {
        this.walkingOnBoat = null;
        this.playerFoot.x = shorePt.x; this.playerFoot.z = shorePt.z; this.playerFoot.y = shoreH;
        this.ui.toast(`Stepped ashore off ${b.spec.name}!`);
        return true;
      }
      if (!wb.isRemote) {
        this.boardBoat(b);
        return true;
      }
      // On a remote friend's boat: jump off into water or shore
      const sidePt = this.boats.boatLocalToWorld(b, (wb.lx >= 0 ? 1 : -1) * (b.spec.width * 0.55 + 2.5), 0, wb.lz);
      this.walkingOnBoat = null;
      this.playerFoot.x = sidePt.x; this.playerFoot.z = sidePt.z;
      this.playerFoot.y = Math.max(seaL, this.world.getTerrainInfo(sidePt.x, sidePt.z, false).height);
      this.ui.toast(`Stepped off ${b.spec.name}!`);
      return true;
    }

    // Sitting inside a car on a boat deck (strapped OR just parked!): [F] hops out onto the walkable boat deck!
    if (!this.onFoot && this.boats) {
      const ownM = this.boats.findLocalMountedBoat();
      if (!ownM && !this.remoteBoatMount) {
        const underCar = this.boats.findBoatUnderPoint(this.vehicle.pos.x, this.vehicle.pos.z);
        if (underCar && underCar.boat && underCar.boat.spec && underCar.boat.spec.walkBounds) {
          const b = underCar.boat;
          const isRem = !this.boats.spawnedBoats.includes(b);
          const cl = this.boats.clampToWalkDeck(b, underCar.lx + 2.4, underCar.lz);
          this.walkingOnBoat = { boat: b, isRemote: isRem, ownerPeerId: isRem ? b.ownerPeerId : null, lx: cl.x, lz: cl.z };
          this.onFoot = true;
          if (this.localAvatar) this.localAvatar.visible = true;
          this.ui.toast(`Stepped onto ${b.spec.name} deck! Walk to the Bridge Helm & press [F] to take command (tip: strap car [R]/[V] before sailing!).`);
          return true;
        }
      }
      if (ownM) {
        const b = ownM.boat;
        if (b.spec.walkBounds) {
          const cl = this.boats.clampToWalkDeck(b, ownM.entry.x + 2.6, ownM.entry.z);
          this.walkingOnBoat = { boat: b, isRemote: false, ownerPeerId: null, lx: cl.x, lz: cl.z };
          this.onFoot = true;
          if (this.localAvatar) this.localAvatar.visible = true;
          this.ui.toast(`Stepped out onto ${b.spec.name} deck! Press [F] to take the helm or re-enter your car.`);
          return true;
        }
      }
      if (this.remoteBoatMount) {
        const rb = this.boats.remoteBoats.get(this.remoteBoatMount.ownerPeerId);
        if (rb && rb.spec && rb.spec.walkBounds) {
          const cl = this.boats.clampToWalkDeck(rb, this.remoteBoatMount.bx + 2.6, this.remoteBoatMount.bz);
          this.walkingOnBoat = { boat: rb, isRemote: true, ownerPeerId: this.remoteBoatMount.ownerPeerId, lx: cl.x, lz: cl.z };
          this.onFoot = true;
          if (this.localAvatar) this.localAvatar.visible = true;
          this.ui.toast(`Walking on ${rb.spec.name} deck! Press [F] near your car to hop back in.`);
          return true;
        }
      }
    }

    const ix = this.onFoot ? this.playerFoot.x : this.vehicle.pos.x;
    const iz = this.onFoot ? this.playerFoot.z : this.vehicle.pos.z;
    if (this.planes) {
      const nearPlane = this.planes.findNearbyPlane(ix, iz, 20);
      if (nearPlane) {
        this.boardPlane(nearPlane.plane);
        return true;
      }
      const nearStrip = this.planes.findNearbyAirstrip(ix, iz, 20, true);
      if (nearStrip) {
        this.activeHangarStrip = nearStrip;
        this.ui.openModal("hangar");
        return true;
      }
    }
    if (this.boats) {
      const nearBoat = this.boats.findNearbyBoat(ix, iz, 34, true);
      if (nearBoat) {
        if (!nearBoat.isRemote) {
          this.boardBoat(nearBoat.boat);
          return true;
        } else if (this.onFoot) {
          // Climb aboard friend's moving ship deck (also works as Man-Overboard boarding ladder!)
          if (nearBoat.boat.spec && nearBoat.boat.spec.walkBounds) {
            const loc = this.boats.worldToBoatLocal(nearBoat.boat, ix, iz);
            const cl = this.boats.clampToWalkDeck(nearBoat.boat, loc.x, loc.z);
            this.walkingOnBoat = { boat: nearBoat.boat, isRemote: true, ownerPeerId: nearBoat.ownerPeerId, lx: cl.x, lz: cl.z };
            this.ui.toast(`Climbed aboard ${nearBoat.boat.spec.name}!`);
            return true;
          }
        } else {
          // Driving a car near a friend's unlocked ship -> load into free bay!
          if (this._tryBoardRemoteBoatWithVehicle(nearBoat.boat, nearBoat.ownerPeerId)) return true;
        }
      }
      const nearPort = this.boats.findNearbyPort(ix, iz, 48);
      if (nearPort) {
        this.activeHarborPort = nearPort;
        this.ui.openModal("harbor");
        return true;
      }
    }
    if (!this.onFoot) {
      const px = this.vehicle.pos.x, pz = this.vehicle.pos.z;
      if (this.fatApeFarm && this.fatApeFarm.isNearFatApe(px, pz)) { this.fatApeFarm.repairPlayerVehicle(this); return true; }
      if (this.fatApeFarm && this.fatApeFarm.isNearLamboTractor(px, pz)) { this.fatApeFarm.borrowLamboTractor(this); return true; }
      if (this.captainSlowBar && this.captainSlowBar.isNearParkedSandero(px, pz)) { this.captainSlowBar.stealDaciaSandero(this); return true; }
      if (this.captainSlowBar && this.captainSlowBar.isNearPubDock(px, pz)) { this.captainSlowBar.interactWithCaptainSlow(this); return true; }
      if (this.buttonsMesa && this.buttonsMesa.isNearButtons(px, pz)) { this.buttonsMesa.interactWithButtons(this); return true; }

      const canHoist = !!(this.trailer && this.trailer.hitched && (this.trailer.spec.isCarCarrier || this.trailer.trailerId === "flatbed_trailer") && !this.trailer.carriedCar);
      if (canHoist && ((this.milCamp && this.milCamp.isNearRelic(this.trailer.pos.x, this.trailer.pos.z, 24)) ||
                       (this.bm21Camp && this.bm21Camp.isNearRelic(this.trailer.pos.x, this.trailer.pos.z, 24)) ||
                       (this.shilkaCamp && this.shilkaCamp.isNearRelic(this.trailer.pos.x, this.trailer.pos.z, 24)))) {
        this.toggleCarCarrierLoad(); return true;
      }
      if (this.milCamp && this.milCamp.isNearCamp(px, pz)) { this.milCamp.interact(this); return true; }
      if (this.bm21Camp && this.bm21Camp.isNearCamp(px, pz)) { this.bm21Camp.interact(this); return true; }
      if (this.shilkaCamp && this.shilkaCamp.isNearCamp(px, pz)) { this.shilkaCamp.interact(this); return true; }

      const nearSup = this.findNearbySupportTrailer(px, pz, 11.5);
      if (nearSup) { this.serviceAtSupportTrailer(nearSup.owner); return true; }
      const nearGas = this.gasStations ? this.gasStations.getNearbyStation(px, pz, 11.5) : null;
      if (nearGas) {
        this.gasStations.refuelAtStation(nearGas, this);
        this.showContextualTip("refuel", "⛽ FIELD TIP — FUEL & EXPEDITION SUPPORT", [
          "* Tank topped off! You can refuel at any roadside gas station or town garage. For deep 200 km expeditions, hitch a Fuel & Repair Support Trailer from the Contracts Board [J]!"
        ]);
        return true;
      }
      // v18.5 INTERACTIVE LANTERN-LIT TROPIKA WARUNG PIT STOPS (Fuel Top-Up + Mud/Radiator Scrub + Radio Chatter!)
      if (this.world && this.world.tropikaWarungs) {
        for (const wr of this.world.tropikaWarungs) {
          if (Math.hypot(px - wr.x, pz - wr.z) < 13.5) {
            const vs = this.vehicle.vState;
            vs.fuel = Math.min(this.vehicle.spec.fuelCapacity, (vs.fuel || 0) + this.vehicle.spec.fuelCapacity * 0.45);
            vs.dirtLevel = 0;
            if (vs.health) vs.health.mudClog = 0;
            if (vs.parts && vs.parts.radiator) vs.parts.radiator.hp = Math.min(100, Math.max(vs.parts.radiator.hp, 88));
            if (this.vehicle.engineTemp !== undefined) this.vehicle.engineTemp = Math.min(this.vehicle.engineTemp, 82);
            const chatter = [
              "☕ Kopi & Solar topped off! Local radio: 'Careful on Gunung Api hairpins—sulfur mist ahead!'",
              "☕ Radiator scrubbed clean of volcanic mud! Warung owner: 'Pelan-pelan asal selamat, boss!'",
              "☕ Diesel topped off! Harbor radio: 'Menara Pantau spotted Coral Cay runners near Pulau Naga tonight...'",
              "☕ Mud washed & tank topped up! Trucker chatter: 'PT Pindad just rolled fresh Harimaus out on Pulau Batu Api!'"
            ];
            if (this.audio && this.audio.playImpact) this.audio.playImpact(0.18);
            this.ui.toast(`${wr.name}: ${chatter[Math.floor(Math.random() * chatter.length)]}`);
            return true;
          }
        }
      }
      const nearLm = this.world.getNearbyLandmark(px, pz);
      if (nearLm && !this.claimedLandmarks[nearLm.landmark.id]) { this.claimLandmarkCash(nearLm.landmark); return true; }

      const near = this.world.getNearbyTownInteraction(px, pz);
      if (near && near.type === "armory") { this.ui.openModal("gunshop"); return true; }
      if (near && near.type === "motel") { this.rentMotelRoom(near.town); return true; }
      if (near && near.type === "garage") { this.ui.openModal("garage"); return true; }
      if (near && near.type === "dock") {
        if (this.activeContract && !this.activeContract.pickedUp && near.town.id === this.activeContract.fromTown) {
          this.pickupContractCargo(); return true;
        }
        const loaded = this.vehicle.cargoCount + (this.trailer && this.trailer.hitched ? this.trailer.cargoCount : 0);
        if (this.activeContract && this.activeContract.pickedUp && !this.activeContract.toBar && near.town.id === this.activeContract.toTown && loaded > 0) {
          this.completeDelivery(); return true;
        }
        this.ui.openModal("contracts");
        return true;
      }
      return false;
    }

    const fx = this.playerFoot.x, fz = this.playerFoot.z;
    if (this.playerFoot.carryingCrate) {
      if (Math.hypot(fx - this.vehicle.pos.x, fz - this.vehicle.pos.z) < 5.5) {
        if (this.vehicle.cargoCount < this.vehicle.spec.cargoSlots) {
          this.vehicle.cargoCount++; this.vehicle.cargoType = this.playerFoot.carryingCrate.cargoType;
          this.vehicle.cargoStrapped = false;
          this.vehicleRig.setCargoVisual(this.vehicle.cargoCount, this.vehicle.cargoType, false);
          this.playerFoot.carryingCrate = null; this.audio.playImpact(0.25);
          this.ui.toast("Loaded crate onto bed! Press [R] to STRAP IT DOWN before driving!");
        } else { this.ui.toast("Truck bed is FULL (" + this.vehicle.spec.cargoSlots + " max)!", true); }
      } else {
        this.entities.spawnLooseCrate(fx, fz, this.playerFoot.carryingCrate.cargoType);
        this.playerFoot.carryingCrate = null; this.ui.toast("Dropped crate on the ground.");
      }
      return true;
    }

    const nearCrate = this.entities.findNearestCrate(fx, fz, 3.2);
    if (nearCrate) {
      this.playerFoot.carryingCrate = { cargoType: nearCrate.cargoType };
      this.entities.removeCrate(nearCrate);
      this.ui.toast("Picked up crate! Walk to your truck bed & press [F] to load it.");
      return true;
    }

    const remFlat = this.findNearbyRemoteBlownWheel(fx, fz, 3.6);
    if (remFlat) { this.assistFriendTireSwapById(remFlat.rp.peerId, remFlat.wheelIdx); return true; }

    const blownIdx = this.findNearbyBlownWheel(fx, fz, 2.7);
    if (blownIdx >= 0) { this.swapTireAtWheel(blownIdx); return true; }

    if (this.fatApeFarm && this.fatApeFarm.isNearFatApe(fx, fz)) { this.fatApeFarm.repairPlayerVehicle(this); return true; }
    if (this.fatApeFarm && this.fatApeFarm.isNearLamboTractor(fx, fz)) { this.fatApeFarm.borrowLamboTractor(this); return true; }
    if (this.captainSlowBar && this.captainSlowBar.isNearParkedSandero(fx, fz)) { this.captainSlowBar.stealDaciaSandero(this); return true; }
    if (this.captainSlowBar && this.captainSlowBar.isNearPubDock(fx, fz)) { this.captainSlowBar.interactWithCaptainSlow(this); return true; }
    if (this.buttonsMesa && this.buttonsMesa.isNearButtons(fx, fz)) { this.buttonsMesa.interactWithButtons(this); return true; }
    if (this.milCamp && this.milCamp.isNearCamp(fx, fz)) { this.milCamp.interact(this); return true; }
    if (this.bm21Camp && this.bm21Camp.isNearCamp(fx, fz)) { this.bm21Camp.interact(this); return true; }
    if (this.shilkaCamp && this.shilkaCamp.isNearCamp(fx, fz)) { this.shilkaCamp.interact(this); return true; }

    const nearSupF = this.findNearbySupportTrailer(fx, fz, 9.5);
    if (nearSupF) { this.serviceAtSupportTrailer(nearSupF.owner); return true; }

    if (this._isAtEngineBay(fx, fz, this.vehicle)) {
      this.vehicle.hoodOpen = true; this.ui.openModal("field_repair");
        if (!this.tutorialComplete && this.tutorialStep === 3) {
          this.showTutorialDialog(["* Good as new. Patch up anything damaged, hop back in with [F], and finish that delivery to Outpost East!"]);
        }
        return true;
    }

    const nearGasF = this.gasStations ? this.gasStations.getNearbyStation(fx, fz, 11.5) : null;
    if (nearGasF) { this.gasStations.refuelAtStation(nearGasF, this); return true; }
    const nearLmFoot = this.world.getNearbyLandmark(fx, fz);
    if (nearLmFoot && !this.claimedLandmarks[nearLmFoot.landmark.id]) { this.claimLandmarkCash(nearLmFoot.landmark); return true; }

    const nearTown = this.world.getNearbyTownInteraction(fx, fz);
    if (nearTown && nearTown.type === "armory") { this.ui.openModal("gunshop"); return true; }
    if (nearTown && nearTown.type === "motel") { this.rentMotelRoom(nearTown.town); return true; }
    if (nearTown && nearTown.type === "garage") { this.ui.openModal("garage"); return true; }
    if (nearTown && nearTown.type === "dock") {
      if (this.activeContract && !this.activeContract.pickedUp && nearTown.town.id === this.activeContract.fromTown) {
        this.pickupContractCargo(); return true;
      }
      if (this.activeContract && this.activeContract.pickedUp && !this.activeContract.toBar && nearTown.town.id === this.activeContract.toTown && this.vehicle.cargoCount > 0) {
        this.completeDelivery(); return true;
      }
      this.ui.openModal("contracts"); return true;
    }

    // #8 Only open co-op pit crew on [F] if NOT standing right beside your own car door!
    const dOwnF = Math.hypot(fx - this.vehicle.pos.x, fz - this.vehicle.pos.z);
    const remCarE = this.findNearbyRemoteCar(fx, fz, 5.2);
    if (remCarE && dOwnF > 5.0 && Math.hypot(fx - remCarE.gx, fz - remCarE.gz) < dOwnF && remCarE.onFoot) {
      this.coopTargetPeerId = remCarE.peerId; this.ui.openModal("coop_pit"); return true;
    }

    return false;
  }

  toggleStrapCargo() {
    if (this.vehicle.cargoCount <= 0) { this.ui.toast("No cargo in bed to strap down!"); return; }
    this.vehicle.cargoStrapped = !this.vehicle.cargoStrapped;
    this.vehicleRig.setCargoVisual(this.vehicle.cargoCount, this.vehicle.cargoType, this.vehicle.cargoStrapped);
    this.audio.playWrench();
    this.ui.toast(this.vehicle.cargoStrapped ? "Cargo STRAPPED tight!" : "Cargo UNSTRAPPED — careful on turns!");
  }

  // Pick the optimal anchor socket on YOUR vehicle (Front / Rear / Left / Right / Roof) facing the aimed target!
  _pickOptimalVehicleAnchor(targetGlobal) {
    const spec = this.vehicle.spec;
    const hL = spec.bodyLen * 0.50, hW = spec.bodyWidth * 0.52;
    const candidates = [
      { label: "FRONT BUMPER", local: new THREE.Vector3(0, 0.58,  hL) },
      { label: "REAR HITCH",   local: new THREE.Vector3(0, 0.58, -hL) },
      { label: "LEFT SIDE",    local: new THREE.Vector3(-hW, 0.65, 0) },
      { label: "RIGHT SIDE",   local: new THREE.Vector3( hW, 0.65, 0) },
      { label: "ROOF RACK",    local: new THREE.Vector3(0, spec.bodyHeight + 0.15, 0) }
    ];
    let best = candidates[0], bestD = 999999;
    for (const c of candidates) {
      const worldPt = c.local.clone().applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
      const d = worldPt.distanceTo(targetGlobal);
      if (d < bestD) { bestD = d; best = c; }
    }
    return best;
  }

  // CURSOR-AIMED DIRECTIONAL WINCH / PULLEY ([T] fires along crosshair ray -> optimal vehicle anchor!)
  attachWinch() {
    const maxReach = this.vehicle.vState.upgrades.hdWinch ? 120 : 62;
    const camDir = new THREE.Vector3();
    this.camera.getWorldDirection(camDir);
    const camGlobal = new THREE.Vector3(
      this.camera.position.x + this.world.originX,
      this.camera.position.y,
      this.camera.position.z + this.world.originZ
    );

    // Helper: perpendicular distance of a global point from the center crosshair ray
    const scoreTarget = (gx, gy, gz, bonusCone = 1.0) => {
      const toT = new THREE.Vector3(gx - camGlobal.x, gy - camGlobal.y, gz - camGlobal.z);
      const along = toT.dot(camDir);
      if (along < 2.0 || along > maxReach + 18) return null;
      const distFromVeh = Math.hypot(gx - this.vehicle.pos.x, gz - this.vehicle.pos.z);
      if (distFromVeh < 2.5 || distFromVeh > maxReach) return null;
      const proj = camDir.clone().multiplyScalar(along);
      const perp = toT.sub(proj).length();
      const angleRad = Math.atan2(perp, along);
      if (angleRad > 0.24 * bonusCone) return null; // ~14 degree aim cone!
      return { angleRad, distFromVeh };
    };

    // Priority 1: Aimed LAN Friend Vehicle!
    let bestPeer = null, bestPeerScore = 99;
    for (const rp of this.network.remotePlayers.values()) {
      const sc = scoreTarget(rp.gx, rp.gy + 0.9, rp.gz, 1.35);
      if (sc && sc.angleRad < bestPeerScore) { bestPeerScore = sc.angleRad; bestPeer = { rp, dist: sc.distFromVeh }; }
    }
    if (bestPeer) {
      const targetVec = new THREE.Vector3(bestPeer.rp.gx, bestPeer.rp.gy + 0.9, bestPeer.rp.gz);
      const sock = this._pickOptimalVehicleAnchor(targetVec);
      this.vehicle.winch = {
        active: true, targetPeerId: bestPeer.rp.peerId, anchorPos: targetVec,
        localAttach: sock.local, attachLabel: sock.label, length: bestPeer.dist, reeling: 0
      };
      this.network.send({ type: "winch_update", active: true, targetPeerId: bestPeer.rp.peerId, length: bestPeer.dist });
      this.audio.playWrench();
      this.ui.toast(`RESCUE WINCH [${sock.label}] -> ${bestPeer.rp.callsign} (${Math.round(bestPeer.dist)}m)! Hold [T] to PULL THEM OUT (Hold [Space] to anchor brakes!) | [Y] Cut`);
      return;
    }

    // Priority 2: Aimed Tree or Boulder along crosshair!
    let bestObj = null, bestObjScore = 99;
    for (const c of this.world.activeColliders) {
      if (c.broken) continue;
      const sc = scoreTarget(c.x, c.y + 1.4, c.z, 1.15);
      if (sc && sc.angleRad < bestObjScore) { bestObjScore = sc.angleRad; bestObj = { x: c.x, y: c.y + 1.4, z: c.z, kind: c.kind, dist: sc.distFromVeh }; }
    }
    if (bestObj) {
      const targetVec = new THREE.Vector3(bestObj.x, bestObj.y, bestObj.z);
      const sock = this._pickOptimalVehicleAnchor(targetVec);
      this.vehicle.winch = {
        active: true, targetPeerId: null, anchorPos: targetVec,
        localAttach: sock.local, attachLabel: sock.label, length: bestObj.dist, reeling: 0
      };
      this.network.send({ type: "winch_update", active: true, anchorPos: { x: bestObj.x, y: bestObj.y, z: bestObj.z }, length: bestObj.dist });
      this.audio.playWrench();
      this.ui.toast(`WINCH [${sock.label}] -> ${bestObj.kind.toUpperCase()} (${Math.round(bestObj.dist)}m)! Hold [T] Reel, [Shift+T] Slack, [Y] Cut.`);
      return;
    }

    // Priority 3: Aimed Terrain Ground Anchor Stake! (Ray-march crosshair onto hillside/ground!)
    let hitGround = null;
    for (let step = 4; step <= maxReach + 12; step += 2.0) {
      const rx = camGlobal.x + camDir.x * step;
      const ry = camGlobal.y + camDir.y * step;
      const rz = camGlobal.z + camDir.z * step;
      const gh = this.world.getTerrainInfo(rx, rz, true).height;
      if (ry <= gh + 0.35) {
        const dVeh = Math.hypot(rx - this.vehicle.pos.x, rz - this.vehicle.pos.z);
        if (dVeh >= 3.5 && dVeh <= maxReach) {
          hitGround = new THREE.Vector3(rx, gh + 0.25, rz);
        }
        break;
      }
    }
    if (hitGround) {
      const dVeh = hitGround.distanceTo(this.vehicle.pos);
      const sock = this._pickOptimalVehicleAnchor(hitGround);
      this.vehicle.winch = {
        active: true, targetPeerId: null, anchorPos: hitGround,
        localAttach: sock.local, attachLabel: sock.label, length: dVeh, reeling: 0
      };
      this.network.send({ type: "winch_update", active: true, anchorPos: { x: hitGround.x, y: hitGround.y, z: hitGround.z }, length: dVeh });
      this.audio.playWrench();
      this.ui.toast(`GROUND ANCHOR WINCH [${sock.label}] (${Math.round(dVeh)}m)! Hold [T] Reel, [Shift+T] Slack, [Y] Cut.`);
      return;
    }

    this.ui.toast(`Aim crosshair at a tree, boulder, friend, or hillside within ${maxReach}m & press [T]!`, true);
  }

  // CAR-CARRIER TRAILER LOAD / UNLOAD ([5]) — Tow Broken Friends or Your Own Fleet Cars!
  toggleCarCarrierLoad() {
    if (this.carriedByPeerId) {
      this.carriedByPeerId = null;
      this.vehicle.pos.y += 0.6;
      this.vehicle.vel.set(0, 0, 0);
      this.audio.playWrench();
      this.ui.toast("Unloaded your vehicle off the Car-Carrier Trailer!");
      return;
    }
    const canHoistT72 = !!(this.trailer && (this.trailer.spec.isCarCarrier || this.trailer.trailerId === "flatbed_trailer"));
    // PRIORITY 0: Hoist the Secret Broken T-72 Relic onto your Car-Carrier or Flatbed Trailer!
    if (canHoistT72 && !this.trailer.carriedCar && this.milCamp && this.milCamp.isNearRelic(this.trailer.pos.x, this.trailer.pos.z, 24.0)) {
      if (this.ownedVehicles.t72) {
        this.ui.toast("You already restored the T-72B into your personal garage!", false);
        return;
      }
      this.startTimedWork("HOISTING 41.5T BROKEN T-72 RELIC ONTO TRAILER", [
        { label: "Rigging heavy steel tow chains to rusted T-72B hull...", dur: 2.6, sfx: "wrench" },
        { label: "Winching broken Soviet tank up hydraulic ramps...", dur: 3.2, sfx: "impact" },
        { label: "Locking heavy tie-downs — haul south to Buttons' Desert Mesa!", dur: 2.2, sfx: "wrench" }
      ], () => {
        this.trailer.carriedCar = { vid: "t72", col: "#3b4832", peerId: null, isT72Relic: true, label: "Broken T-72B Relic Hull" };
        this.trailerRig.setCarriedCarVisual(this.trailer.carriedCar);
        this.milCamp.setRelicVisible(false);
        this.audio.playCash();
        this.setWaypoint(KK.BUTTONS_MESA.x, KK.BUTTONS_MESA.z, "Buttons' Desert Mesa (T-72 Restore)");
        this.ui.toast("BROKEN T-72 RELIC LOADED!! Haul it all the way south to Buttons' Desert Mesa (Watch wooden bridges!)!");
      });
      return;
    }
    if (canHoistT72 && !this.trailer.carriedCar && this.bm21Camp && this.bm21Camp.isNearRelic(this.trailer.pos.x, this.trailer.pos.z, 24.0)) {
      if (this.ownedVehicles.bm21) { this.ui.toast("You already restored the BM-21 Grad into your garage!"); return; }
      this.startTimedWork('HOISTING BROKEN BM-21 "GRAD" RELIC ONTO TRAILER', [
        { label: "Rigging heavy chains to Ural-4320 rocket chassis...", dur: 2.4, sfx: "wrench" },
        { label: "Winching BM-21 Grad up trailer ramps...", dur: 2.8, sfx: "impact" }
      ], () => {
        this.trailer.carriedCar = { vid: "bm21", col: "#43533a", peerId: null, isBm21Relic: true, label: 'Broken BM-21 "Grad" Relic' };
        this.trailerRig.setCarriedCarVisual(this.trailer.carriedCar);
        this.bm21Camp.setRelicVisible(false);
        this.audio.playCash();
        this.setWaypoint(KK.BUTTONS_MESA.x, KK.BUTTONS_MESA.z, "Buttons' Desert Mesa (BM-21 Restore)");
        this.ui.toast('BM-21 "GRAD" RELIC LOADED!! Haul it to Buttons\'s Desert Mesa ($65,000 restore)!');
      });
      return;
    }
    if (canHoistT72 && !this.trailer.carriedCar && this.shilkaCamp && this.shilkaCamp.isNearRelic(this.trailer.pos.x, this.trailer.pos.z, 24.0)) {
      if (this.ownedVehicles.shilka) { this.ui.toast("You already restored the ZSU-23-4 Shilka into your garage!"); return; }
      this.startTimedWork('HOISTING BROKEN ZSU-23-4 "SHILKA" RELIC ONTO TRAILER', [
        { label: "Chaining GM-575 tracked hull to heavy recovery winch...", dur: 2.4, sfx: "wrench" },
        { label: "Winching ZSU-23-4 Shilka onto trailer deck...", dur: 2.8, sfx: "impact" }
      ], () => {
        this.trailer.carriedCar = { vid: "shilka", col: "#4a5942", peerId: null, isShilkaRelic: true, label: 'Broken ZSU-23-4 "Shilka" Relic' };
        this.trailerRig.setCarriedCarVisual(this.trailer.carriedCar);
        this.shilkaCamp.setRelicVisible(false);
        this.audio.playCash();
        this.setWaypoint(KK.BUTTONS_MESA.x, KK.BUTTONS_MESA.z, "Buttons' Desert Mesa (Shilka Restore)");
        this.ui.toast('ZSU-23-4 "SHILKA" RELIC LOADED!! Haul it to Buttons\'s Desert Mesa ($70,000 restore)!');
      });
      return;
    }
    if (!this.trailer || !this.trailer.spec.isCarCarrier) {
      this.ui.toast("Buy & hitch the Car-Carrier Recovery Trailer inside Contracts [J] first!", true);
      return;
    }
    if (this.trailer.carriedCar) {
      const prev = this.trailer.carriedCar;
      this.trailer.carriedCar = null;
      this.trailerRig.setCarriedCarVisual(null);
      if (prev.peerId) {
        this.network.send({ type: "carrier_sync", targetPeerId: prev.peerId, carrierPeerId: this.network.peerId, sender: this.network.callsign, action: "unload" });
      }
      if (prev.isT72Relic && this.milCamp && !this.ownedVehicles.t72) {
        this.milCamp.setRelicVisible(true);
      }
      if (prev.isBm21Relic && this.bm21Camp && !this.ownedVehicles.bm21) this.bm21Camp.setRelicVisible(true);
      if (prev.isShilkaRelic && this.shilkaCamp && !this.ownedVehicles.shilka) this.shilkaCamp.setRelicVisible(true);
      this.audio.playWrench();
      this.ui.toast(`Unloaded ${prev.label || "vehicle"} off the Car-Carrier Trailer!`);
      return;
    }
    let bestPeer = null, bestD = 15.0;
    for (const rp of this.network.remotePlayers.values()) {
      const d = Math.hypot(rp.gx - this.trailer.pos.x, rp.gz - this.trailer.pos.z);
      if (d < bestD) { bestD = d; bestPeer = rp; }
    }
    if (bestPeer) {
      this.trailer.carriedCar = { vid: bestPeer.vehicleId, col: bestPeer.paintColor, peerId: bestPeer.peerId, label: bestPeer.callsign + "'s " + KK.VEHICLES[bestPeer.vehicleId].name };
      this.trailerRig.setCarriedCarVisual(null);
      this.network.send({ type: "carrier_sync", targetPeerId: bestPeer.peerId, carrierPeerId: this.network.peerId, sender: this.network.callsign, action: "load" });
      this.audio.playWrench();
      this.ui.toast(`Locked ${this.trailer.carriedCar.label} onto Car-Carrier Deck (Zero Duplicates)! Press [5] to unload.`);
      return;
    }
    const otherOwned = Object.keys(this.ownedVehicles).find((vid) => vid !== this.activeVehicleId);
    const loadVid = otherOwned || "uaz452";
    const loadCol = otherOwned ? this.ownedVehicles[otherOwned].paintColor : "#6e4b3a";
    this.trailer.carriedCar = { vid: loadVid, col: loadCol, peerId: null, label: otherOwned ? KK.VEHICLES[loadVid].name : "Broken Salvage UAZ-452" };
    this.trailerRig.setCarriedCarVisual(this.trailer.carriedCar);
    this.audio.playWrench();
    this.ui.toast(`Loaded ${this.trailer.carriedCar.label} onto Car-Carrier Trailer! Press [5] to unload.`);
  }

  // ==========================================================================
  // CPM2 GARAGE, BRANDED PARTS, CAR WASH & FLEET ACTIONS
  // ==========================================================================
  _resetEraCharges() {
    this._eraCharges = { front: 2, left: 2, right: 2 };
  }

  _disposeObject3D(root) {
    if (!root) return;
    const sharedTex = new Set([
      KK.VehicleBuilder && KK.VehicleBuilder._glowTexWarm,
      KK.VehicleBuilder && KK.VehicleBuilder._glowTexCool,
      KK.VehicleBuilder && KK.VehicleBuilder._groundGlowTex,
      KK.VehicleBuilder && KK.VehicleBuilder._mudSplotchTex,
      KK.VehicleBuilder && KK.VehicleBuilder._paintEnvMap,
      ...(KK.VehicleBuilder && KK.VehicleBuilder._paintFinishTexCache ? Object.values(KK.VehicleBuilder._paintFinishTexCache).flatMap((p) => p ? [p.map, p.bump] : []) : []),
      KK.CockpitBuilder && KK.CockpitBuilder._crackedGlassTex,
      ...(KK.VehicleBuilder && KK.VehicleBuilder._tireTreadTexCache ? Object.values(KK.VehicleBuilder._tireTreadTexCache) : []),
      ...(KK.VehicleBuilder && KK.VehicleBuilder._clothTexCache ? Array.from(KK.VehicleBuilder._clothTexCache.values()) : []),
      ...(KK.VehicleBuilder && KK.VehicleBuilder._faceTexCache ? Object.values(KK.VehicleBuilder._faceTexCache) : []),
      ...(this._militsiyaDecalCache ? Object.values(this._militsiyaDecalCache).map((m) => m && m.map) : [])
    ].filter(Boolean));
    const sharedMats = new Set([
      KK.VehicleBuilder && KK.VehicleBuilder._matWellDark,
      KK.CockpitBuilder && KK.CockpitBuilder._matBayDark,
      ...(KK.VehicleBuilder && KK.VehicleBuilder._tireBrandMatCache ? Object.values(KK.VehicleBuilder._tireBrandMatCache) : []),
      ...(this._militsiyaSharedMats ? Object.values(this._militsiyaSharedMats) : []),
      ...(this._militsiyaDecalCache ? Object.values(this._militsiyaDecalCache) : [])
    ].filter(Boolean));
    const disposedGeos = new Set();
    const disposedMats = new Set();
    root.traverse((obj) => {
      if (obj.geometry && !disposedGeos.has(obj.geometry)) {
        disposedGeos.add(obj.geometry);
        obj.geometry.dispose();
      }
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (!m || sharedMats.has(m) || disposedMats.has(m)) continue;
          disposedMats.add(m);
          for (const k of ["map", "bumpMap", "normalMap", "roughnessMap", "metalnessMap", "emissiveMap", "alphaMap"]) {
            if (m[k] && !sharedTex.has(m[k]) && typeof m[k].dispose === "function") m[k].dispose();
          }
          m.dispose();
        }
      }
    });
  }

  switchVehicle(vid, silent = false) {
    if (!this.ownedVehicles[vid]) return;
    this.activeVehicleId = vid;
    this._resetEraCharges();
    this._resetTankCombatState(true);
    if (this._megaBridgeGhost) this._disposeMegaBridgeGhost();
    if (this.vehicleRig) { this.scene.remove(this.vehicleRig.root); this._disposeObject3D(this.vehicleRig.root); }
    this.vehicle.swapVehicleState(this.ownedVehicles[vid], true);
    this.vehicleRig = KK.VehicleBuilder.buildVehicle(vid, this.vehicle.vState, true);
    this.vehicleRig.setCargoVisual(this.vehicle.cargoCount, this.vehicle.cargoType, this.vehicle.cargoStrapped);
    this.scene.add(this.vehicleRig.root);
    if (!silent) {
      // #6 Always deliver/teleport switched vehicle to the garage the player is currently in!
      const movedToBay = this._recallVehicleToActiveGarage(true, false);
      this._saveProgress();
      this.ui.renderGarage();
      const swEng = KK.ENGINES[this.vehicle.vState.engineId];
      this.ui.toast(`Active Rig: ${KK.VEHICLES[vid].name} (${swEng.stockHp} HP ${swEng.layout})${movedToBay ? " — Delivered to Garage!" : ""}`);
      const swSpec = KK.VEHICLES[vid];
      if (swSpec && (swSpec.isTracked || vid === "btr80" || vid === "bm21" || vid === "komodo_turret")) {
        this.showContextualTip("armored", "🛡 FIELD TIP — ARMORED COMBAT SYSTEMS", [
          "* Heavy metal! Move the mouse to aim your turret, [LMB] fires primary cannon/rockets, hold [RMB] for Gunner Scope, [MMB] freezes turret, [R] swaps shells, and hold [Shift] for secondary roof MG.",
          "* Tactical suite: [Z] cycles Day/FLIR/NVD optics, [G] deploys smoke/APS/radar, [;] opens the live Armor Viewer, and [`] toggles Laser Rangefinder / FCS!"
        ]);
      }
    }
  }

  buyVehicle(vid) {
    const s = KK.VEHICLES[vid];
    if (!s || this.ownedVehicles[vid]) return;
    if (this.money < s.price) { this.ui.toast("Not enough cash! Deliver more freight!", true); return; }
    this.money -= s.price;
    this.ownedVehicles[vid] = KK.createDefaultVehicleState(vid);
    this.audio.playCash(); this.switchVehicle(vid);
  }

  getPlayerLevel() {
    return (this.progression && this.progression.getRankInfo) ? this.progression.getRankInfo().level : 1;
  }

  isRookieProtected() {
    return this.getPlayerLevel() <= 5;
  }

  getEffectiveRepairMult(spec) {
    const base = (spec && spec.repairCostMult !== undefined) ? spec.repairCostMult : 1.0;
    const rookieMult = this.isRookieProtected() ? 0.5 : 1.0;
    const rankMult = (this.progression && this.progression.getCostDiscountMult) ? this.progression.getCostDiscountMult() : 1.0;
    return base * rookieMult * rankMult;
  }

  getEffectiveFuelMult(spec) {
    const base = (spec && spec.fuelCostMult !== undefined) ? spec.fuelCostMult : 1.0;
    const rookieMult = this.isRookieProtected() ? 0.5 : 1.0;
    const rankMult = (this.progression && this.progression.getCostDiscountMult) ? this.progression.getCostDiscountMult() : 1.0;
    return base * rookieMult * rankMult;
  }

  getWashCost() {
    const spec = (this.vehicle && this.vehicle.spec) || {};
    const base = (spec.washCost !== undefined) ? spec.washCost : 50;
    return Math.max(5, Math.round(base * (this.isRookieProtected() ? 0.5 : 1.0)));
  }

  getTireRestockCost() {
    const spec = (this.vehicle && this.vehicle.spec) || {};
    const base = (spec.tireRestockCost !== undefined) ? spec.tireRestockCost : 300;
    return Math.max(25, Math.round(base * (this.isRookieProtected() ? 0.5 : 1.0)));
  }

  getFieldJerrycanCost() {
    const spec = (this.vehicle && this.vehicle.spec) || {};
    const base = (spec.fieldJerrycanCost !== undefined) ? spec.fieldJerrycanCost : 120;
    return Math.max(10, Math.round(base * (this.isRookieProtected() ? 0.5 : 1.0)));
  }

  canClaimReliefGrant() {
    if ((this.money || 0) >= 1500) return { eligible: false, cooldownSec: 0 };
    const now = Date.now();
    const remMs = Math.max(0, (this._lastReliefGrantMs || 0) + 600000 - now);
    return { eligible: remMs <= 0, cooldownSec: Math.ceil(remMs / 1000) };
  }

  claimReliefGrant() {
    const st = this.canClaimReliefGrant();
    if (!st.eligible) {
      if ((this.money || 0) >= 1500) this.ui.toast("Oblast Relief Grant is only available when cash is under $1,500!", true);
      else this.ui.toast(`Relief Grant on cooldown (${st.cooldownSec}s remaining).`, true);
      return;
    }
    this._lastReliefGrantMs = Date.now();
    this.money += 2500;
    if (this.audio) this.audio.playCash();
    this._saveProgress(true);
    if (this.ui && this.ui.activeModal === "garage") this.ui.renderGarage();
    this.ui.toast("🏛 OBLAST RELIEF STIPEND: +$2,500 deposited! Keep rolling, comrade.");
  }

  freeRookieTowToNearestTown() {
    if (!this.isRookieProtected() && (this.money || 0) >= 500) {
      this.ui.toast("Free Roadside Rescue is for Rookie Drivers (Lv 1–5) or emergencies under $500!", true);
      return;
    }
    if (!this.vehicle) return;
    let bestTown = KK.TOWNS[0], bestD = Infinity;
    for (const tw of KK.TOWNS) {
      const d = Math.hypot(tw.x - this.vehicle.pos.x, tw.z - this.vehicle.pos.z);
      if (d < bestD) { bestD = d; bestTown = tw; }
    }
    const tx = (bestTown.garageX !== undefined) ? bestTown.garageX : bestTown.x;
    const tz = (bestTown.garageZ !== undefined) ? (bestTown.garageZ + 12) : (bestTown.z + 18);
    const ty = this.world.getTerrainInfo(tx, tz, true).height;
    if (this.planes && this.planes.activePlane) this.planes.activePlane = null;
    if (this.boats && this.boats.activeBoat) this.boats.activeBoat = null;
    this.onFoot = false;
    if (this.localAvatar) this.localAvatar.visible = false;
    this.vehicle.pos.set(tx, ty + 1.35, tz);
    this.vehicle.vel.set(0, 0, 0);
    this.vehicle.angVel.set(0, 0, 0);
    this.vehicle.quat.set(0, 0, 0, 1);
    this.vehicle.hydrolocked = false;
    this.vehicle.engineRunning = true;
    this.world.updateChunks(tx, tz, true);
    if (this.ui) this.ui.closeModal();
    this.ui.toast(`🛟 FREE ROOKIE RESCUE TOW: Recovered to ${bestTown.name} ($0)!`);
  }

  washVehicle() {
    if ((this.vehicle.vState.dirtLevel || 0) < 0.02) { this.ui.toast("Your rig is already spotless!"); return; }
    const cost = this.getWashCost();
    if (this.money < cost) { this.ui.toast(`Need $${cost} for Car Wash!`, true); return; }
    this.money -= cost;
    this.vehicle.vState.dirtLevel = 0; this.vehicle.vState.snowLevel = 0;
    this.vehicle.vState.health.mudClog = 0;
    this.audio.playCash();
    this._saveProgress();
    this.ui.renderGarage();
    this.ui.toast(`Pressure-washed body, tires & radiator spotless (-$${cost})!`);
  }

  installBrandedPart(partId, brandId) {
    const def = KK.PARTS_CATALOG[partId];
    const br = KK.BRANDS[brandId];
    if (!def || !br) return;
    const price = KK.getPartPrice(partId, brandId);
    if (this.money < price) { this.ui.toast(`Need $${price.toLocaleString()} for ${br.name} ${def.name}!`, true); return; }
    this.money -= price;
    this.vehicle.vState.parts[partId] = { brand: brandId, hp: 100 };
    if (partId === "tieRods") this.vehicle.vState.health.tieRodBias = 0;
    if (partId === "headGasket" || partId === "pistons" || partId === "crankshaft") {
      this.vehicle.hydrolocked = false;
      this.vehicle.engineRunning = true;
    }
    this.audio.playWrench();
    this._saveProgress();
    this.ui.renderGarage();
    this.ui.toast(`Installed ${br.name} ${def.name} (100% HP)!`);
  }

  repairSinglePart(partId, cost) {
    if (this.money < cost) { this.ui.toast("Not enough cash to repair part!", true); return; }
    this.money -= cost;
    this.vehicle.vState.parts[partId].hp = 100;
    if (partId === "tieRods") this.vehicle.vState.health.tieRodBias = 0;
    this.audio.playWrench();
    this._saveProgress();
    this.ui.renderGarage();
    this.ui.toast(`Repaired ${KK.PARTS_CATALOG[partId].name} to 100%!`);
  }

  // v18.3 GUNFIRE DAMAGE TO TIRES, HEADLIGHTS, GLASS & TANK TRACKS!
  applyGunfireHitToLocalVehicle(hx, hy, hz, caliber = 14) {
    if (!this.vehicle || !this.vehicle.vState) return;
    const d = Math.hypot(hx - this.vehicle.pos.x, hz - this.vehicle.pos.z);
    const hitRad = (this.vehicle.spec.bodyLen || 4.6) * 0.62 + (caliber >= 35 ? 3.2 : 0.8);
    if (d > hitRad) return;
    const vs = this.vehicle.vState;
    const hlth = vs.health;
    const dmg = caliber >= 100 ? 65 : (caliber >= 30 ? 32 : 16);
    hlth.body = Math.max(5, (hlth.body || 100) - dmg * 0.35);
    hlth.glass = Math.max(0, (hlth.glass !== undefined ? hlth.glass : 100) - dmg * 1.1);
    if (Math.random() < 0.55) {
      if (Math.random() < 0.5) hlth.headlightL = 0; else hlth.headlightR = 0;
    }
    if (this.vehicle.spec.isTracked) {
      if (Math.random() < 0.5) hlth.trackL = Math.max(0, (hlth.trackL !== undefined ? hlth.trackL : 100) - dmg * 1.3);
      else hlth.trackR = Math.max(0, (hlth.trackR !== undefined ? hlth.trackR : 100) - dmg * 1.3);
      if (hlth.trackL < 15 || hlth.trackR < 15) this.ui.toast("💥 TANK TRACK SNAPPED BY GUNFIRE! Repair with [X] Field Repair!", true);
    } else if (vs.blownTires && vs.blownTires.length > 0 && Math.random() < 0.65) {
      const wi = Math.floor(Math.random() * vs.blownTires.length);
      vs.blownTires[wi] = true;
      this.ui.toast("💥 TIRE SHOT OUT! Swap spare or Field Repair [X]!", true);
    }
    if (this.audio) this.audio.playImpact(0.75);
  }

  _rebuildActiveVehicleMesh() {
    if (this.vehicleRig) { this.scene.remove(this.vehicleRig.root); this._disposeObject3D(this.vehicleRig.root); }
    this.vehicleRig = KK.VehicleBuilder.buildVehicle(this.activeVehicleId, this.vehicle.vState, true);
    this.vehicleRig.setCargoVisual(this.vehicle.cargoCount, this.vehicle.cargoType, this.vehicle.cargoStrapped);
    this.scene.add(this.vehicleRig.root);
  }

  setRimColor(hex) {
    this.vehicle.vState.rimColor = hex;
    this._rebuildActiveVehicleMesh();
    if (KK.GarageBlueprint && KK.GarageBlueprint.refreshRigVisuals) KK.GarageBlueprint.refreshRigVisuals(this.vehicle.vState, true);
    this._saveProgress();
  }

  setCaliperColor(hex) {
    this.vehicle.vState.caliperColor = hex;
    this._rebuildActiveVehicleMesh();
    if (KK.GarageBlueprint && KK.GarageBlueprint.refreshRigVisuals) KK.GarageBlueprint.refreshRigVisuals(this.vehicle.vState, true);
    this._saveProgress();
  }

  setRimStyle(rimId) {
    if (!KK.RIM_STYLES || !KK.RIM_STYLES[rimId]) return;
    this.vehicle.vState.rimStyle = rimId;
    this._rebuildActiveVehicleMesh();
    if (KK.GarageBlueprint && KK.GarageBlueprint.refreshRigVisuals) KK.GarageBlueprint.refreshRigVisuals(this.vehicle.vState, true);
    this._saveProgress();
    this.ui.toast(`Installed Rims: ${KK.RIM_STYLES[rimId].name}!`);
  }

  setPaintColor(hex, skipSave = false) {
    this.vehicle.vState.paintColor = hex;
    this.vehicleRig.applyUpgrades(this.vehicle.vState);
    if (KK.GarageBlueprint && KK.GarageBlueprint.refreshRigVisuals) KK.GarageBlueprint.refreshRigVisuals(this.vehicle.vState, false);
    if (this.wantedStars > 0) {
      if (this.progression) this.progression.unlock("pay_n_spray");
      this.clearWantedLevel("🎨 PAY 'N' SPRAY! Fresh paint fooled the Militia — Wanted Level CLEARED!");
    }
    if (!skipSave) this._saveProgress();
  }

  setPaintFinish(finishId) {
    if (!KK.PAINT_FINISHES || !KK.PAINT_FINISHES[finishId]) return;
    this.vehicle.vState.paintFinish = finishId;
    this.vehicleRig.applyUpgrades(this.vehicle.vState);
    if (KK.GarageBlueprint && KK.GarageBlueprint.refreshRigVisuals) KK.GarageBlueprint.refreshRigVisuals(this.vehicle.vState, false);
    this._saveProgress();
    if (this.ui && this.ui.toast) this.ui.toast(`Paint Material: ${KK.PAINT_FINISHES[finishId].name}!`);
  }

  // ==========================================================================
  // v19.9 SELF & ENEMY GUN DAMAGE TO LOCAL VEHICLE (Tires, Glass, Engine, Body)
  // ==========================================================================
  _raycastLocalVehicle(ox, oy, oz, rx, ry, rz, maxDist = 260) {
    if (!this.vehicle || !this.vehicle.spec) return null;
    const v = this.vehicle, sp = v.spec;
    const invQ = this._tmpQ1.copy(v.quat).invert();
    const relO = new THREE.Vector3(ox - v.pos.x, oy - v.pos.y, oz - v.pos.z).applyQuaternion(invQ);
    const relD = new THREE.Vector3(rx, ry, rz).applyQuaternion(invQ).normalize();

    // 1. Check individual tires/wheels first so players can snipe out tires!
    if (!sp.isTracked && Array.isArray(sp.wheels)) {
      let bestW = null;
      const wRad = (sp.wheelRadius || 0.42) + 0.14;
      for (let wi = 0; wi < sp.wheels.length; wi++) {
        const w = sp.wheels[wi];
        const wy = (v.wheels && v.wheels[wi] ? v.wheels[wi].visualOffsetY : w.y);
        const vx = w.x - relO.x, vy = wy - relO.y, vz = w.z - relO.z;
        const proj = vx * relD.x + vy * relD.y + vz * relD.z;
        if (proj < 0.35 || proj > maxDist) continue;
        const perp2 = (vx - relD.x * proj) ** 2 + (vy - relD.y * proj) ** 2 + (vz - relD.z * proj) ** 2;
        if (perp2 < wRad * wRad && (!bestW || proj < bestW.t)) {
          bestW = { t: proj, part: "wheel", wheelIdx: wi, lx: relO.x + relD.x * proj, ly: relO.y + relD.y * proj, lz: relO.z + relD.z * proj };
        }
      }
      if (bestW) return bestW;
    }

    // 2. OBB slab raycast against chassis hull
    const hw = (sp.bodyWidth || 2.0) * 0.52;
    const hh = (sp.bodyHeight || 1.7) * 0.58;
    const hl = (sp.bodyLen || 4.4) * 0.52;
    const minY = -0.15, maxY = hh * 2.0 + 0.15;
    let tMin = 0.35, tMax = maxDist;
    const checkAxis = (o, d, bMin, bMax) => {
      if (Math.abs(d) < 1e-6) return (o >= bMin && o <= bMax);
      let t1 = (bMin - o) / d, t2 = (bMax - o) / d;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
      tMin = Math.max(tMin, t1); tMax = Math.min(tMax, t2);
      return tMin <= tMax;
    };
    if (!checkAxis(relO.x, relD.x, -hw, hw)) return null;
    if (!checkAxis(relO.y, relD.y, minY, maxY)) return null;
    if (!checkAxis(relO.z, relD.z, -hl, hl)) return null;
    if (tMin < 0.35 || tMin > maxDist) return null;

    const lx = relO.x + relD.x * tMin;
    const ly = relO.y + relD.y * tMin;
    const lz = relO.z + relD.z * tMin;
    let part = "body";
    if (ly > hh * 1.15 && Math.abs(lz) < hl * 0.65) part = "glass";
    else if (lz > hl * 0.72 && ly < hh * 1.15 && Math.abs(lx) > hw * 0.45) part = (lx < 0 ? "headlightR" : "headlightL");
    else if (sp.rearEngine ? (lz < -hl * 0.35) : (lz > hl * 0.35)) part = "engine";
    return { t: tMin, part, wheelIdx: -1, lx, ly, lz };
  }

  _applyGunHitToLocalVehicle(hx, hy, hz, rx, ry, rz, dmg = 30, calMm = 7.62, hitMeta = null, sourceLabel = "gunfire") {
    if (!this.vehicle || !this.vehicle.vState) return { tag: "HIT", crit: false, ricochet: false };
    const v = this.vehicle, vs = v.vState, sp = v.spec;
    // v20.0 TRUE ARMOR ENGINE INTEGRATION (PzKpfw 140A4 Near-Invulnerable Fortress, MBTs Immune to Small Arms/14.5mm!)
    const is140 = !!(sp.isSchreckensfurst || sp.id === "pzkpfw_140a4");
    const isMbt = !!(sp.id === "t72" || sp.id === "harimau");
    const isApc = !!(sp.id === "btr80" || sp.id === "komodo_std" || sp.id === "komodo_turret" || sp.id === "shilka" || sp.id === "bm21");

    if (is140 && calMm < 45) {
      if (this.particles) this.particles.emitCrashBurst(hx, hy, hz, 0.30, "rock", this.weather ? this.weather.weather : "clear");
      if (this.audio && this.audio.playImpact) this.audio.playImpact(0.28);
      return { tag: "RICOCHET • 140A4 ARMOR", crit: false, ricochet: true };
    }
    if (isMbt && calMm < 20) {
      if (this.particles) this.particles.emitCrashBurst(hx, hy, hz, 0.30, "rock", this.weather ? this.weather.weather : "clear");
      if (this.audio && this.audio.playImpact) this.audio.playImpact(0.30);
      return { tag: "RICOCHET • MBT ARMOR", crit: false, ricochet: true };
    }
    if (isApc && calMm < 12.7) {
      if (this.particles) this.particles.emitCrashBurst(hx, hy, hz, 0.28, "rock", this.weather ? this.weather.weather : "clear");
      if (this.audio && this.audio.playImpact) this.audio.playImpact(0.28);
      return { tag: "RICOCHET • APC ARMOR", crit: false, ricochet: true };
    }

    const hasK5 = (sp.id === "t72" && !!(vs.upgrades && vs.upgrades.t72Kontakt5));
    const mult = is140 ? 0.08 : (isMbt ? (hasK5 ? 0.20 : 0.36) : (isApc ? (calMm < 35 ? 0.24 : 0.65) : 1.0));
    const part = (hitMeta && hitMeta.part) ? hitMeta.part : "body";
    if (this.particles) this.particles.emitCrashBurst(hx, hy, hz, 0.48, "rock", this.weather ? this.weather.weather : "clear");
    if (this.audio && this.audio.playImpact) this.audio.playImpact(Math.min(0.85, 0.30 + calMm * 0.025));

    let tag = is140 ? "140A4 COMPOSITE HELD (-3%)" : `CAR BODY -${Math.round(dmg * 0.30 * mult)}`;
    let crit = false;
    const hitLabels = [];

    // 3D LOCATIONAL BALLISTIC PENETRATION + SPALL CONE (damages ONLY the actual parts near the impact & inward spall!)
    const invQ = v.quat.clone().invert();
    const locHit = new THREE.Vector3(hx - v.pos.x, hy - v.pos.y, hz - v.pos.z).applyQuaternion(invQ);
    const locDir = new THREE.Vector3(rx || 0, (typeof ry === "number" ? ry : 0), rz || 0);
    if (locDir.lengthSq() > 0.0001) locDir.normalize().applyQuaternion(invQ);
    else locDir.set(0, 0, -Math.sign(locHit.z || 1));

    const penDepth = calMm >= 100 ? 1.35 : (calMm >= 14 ? 0.85 : 0.48);
    const spallR   = calMm >= 100 ? 1.65 : (calMm >= 14 ? 1.05 : 0.68);
    const spallCenter = locHit.clone().addScaledVector(locDir, penDepth * 0.55);
    const halfL = (sp.bodyLen || 4.2) * 0.5;
    const isRearEng = !!sp.rearEngine;
    const baseDmg = dmg * 0.34 * mult;
    vs.health.body = Math.max(is140 ? 50 : 5, (vs.health.body || 100) - baseDmg * 0.85);

    if (part === "wheel" && hitMeta && hitMeta.wheelIdx >= 0 && !sp.isTracked && !isApc) {
      if (!vs.blownTires) vs.blownTires = sp.wheels.map(() => false);
      if (!vs.blownTires[hitMeta.wheelIdx]) {
        vs.blownTires[hitMeta.wheelIdx] = true;
        if (vs.tiresHP) vs.tiresHP[hitMeta.wheelIdx] = 0;
        if (this.audio && this.audio.playTirePop) this.audio.playTirePop();
        const wLbl = (sp.wheels[hitMeta.wheelIdx] && sp.wheels[hitMeta.wheelIdx].id) || "TIRE";
        this.ui.toast(`🛞 ${wLbl} TIRE SHOT OUT (${sourceLabel})!`, true);
        if (this.onFoot && this.progression) this.progression.unlock("self_sabotage");
        hitLabels.push(`${wLbl} TIRE`); crit = true;
      }
    } else if (part === "glass" && !is140 && !isMbt) {
      vs.health.glass = Math.max(0, (vs.health.glass !== undefined ? vs.health.glass : 100) - dmg * 0.75 * mult);
      hitLabels.push("GLASS"); crit = true;
    } else if ((part === "headlightL" || part === "headlightR") && !is140 && !isMbt) {
      vs.health[part] = Math.max(0, (vs.health[part] !== undefined ? vs.health[part] : 100) - dmg * 1.4 * mult);
      hitLabels.push("HEADLIGHT"); crit = true;
    }

    // Distance from a 3D component (cx, cy, cz) to the entry-to-spall penetration segment
    const spallFalloff = (cx, cy, cz, extraR = 0) => {
      const rEff = spallR + extraR;
      const d1 = Math.hypot(cx - locHit.x, cy - locHit.y, cz - locHit.z);
      const d2 = Math.hypot(cx - spallCenter.x, cy - spallCenter.y, cz - spallCenter.z);
      const dMin = Math.min(d1, d2);
      return dMin < rEff ? (1.0 - dMin / rEff) : 0;
    };

    if (!is140 && vs.parts) {
      const frontAxleZ = (sp.wheels && sp.wheels[0]) ? sp.wheels[0].z : (halfL * 0.60);
      const engZ = isRearEng ? (-halfL * 0.54) : (halfL * 0.54);
      const radZ = halfL * 0.86;
      const gbxZ = isRearEng ? -0.45 : 0.22;
      const fuelZ = isRearEng ? (halfL * 0.52) : (-halfL * 0.62);

      // 1. Wheels, Shocks & Brakes at exact wheel coordinates
      const shockKeys = ["shockFL", "shockFR", "shockRL", "shockRR"];
      if (sp.wheels) {
        for (let wi = 0; wi < Math.min(4, sp.wheels.length); wi++) {
          const w = sp.wheels[wi];
          const fW = spallFalloff(w.x, w.y + 0.15, w.z, 0.18);
          if (fW > 0.05) {
            const sk = shockKeys[wi];
            if (vs.parts[sk]) {
              vs.parts[sk].hp = Math.max(5, vs.parts[sk].hp - baseDmg * 1.15 * fW);
              if (fW > 0.35) hitLabels.push(sk.toUpperCase());
            }
            if (vs.parts.brakeSystem) vs.parts.brakeSystem.hp = Math.max(5, vs.parts.brakeSystem.hp - baseDmg * 0.85 * fW);
            if (!sp.isTracked && !isApc && vs.tiresHP && vs.tiresHP[wi] !== undefined && fW > 0.32) {
              vs.tiresHP[wi] = Math.max(0, vs.tiresHP[wi] - baseDmg * 1.45 * fW);
              if (vs.tiresHP[wi] <= 0 && vs.blownTires && !vs.blownTires[wi]) {
                vs.blownTires[wi] = true;
                if (this.audio && this.audio.playTirePop) this.audio.playTirePop();
                hitLabels.push(`${w.id || "TIRE"} BLOWN`); crit = true;
              }
            }
          }
        }
      }

      // 2. Internal Mechanical Assemblies in true 3D local positions
      const modules = [
        { k: "radiator",        lbl: "RADIATOR",    x: 0, y: 0.62, z: radZ,   w: 1.15 },
        { k: "intercooler",     lbl: "INTERCOOLER", x: 0, y: 0.44, z: radZ,   w: 0.95 },
        { k: "waterPump",       lbl: "WATER PUMP",  x: 0, y: 0.60, z: radZ - 0.25, w: 0.85 },
        { k: "tieRods",         lbl: "STEERING",    x: 0, y: 0.34, z: frontAxleZ,   w: 1.05 },
        { k: "pistons",         lbl: "ENGINE",      x: 0, y: 0.68, z: engZ,   w: 0.95 },
        { k: "crankshaft",      lbl: "CRANK",       x: 0, y: 0.48, z: engZ,   w: 0.75 },
        { k: "sparkPlugs",      lbl: "IGNITION",    x: 0, y: 0.82, z: engZ,   w: 1.00 },
        { k: "exhaustManifold", lbl: "TURBO/EXH",   x: 0.28, y: 0.62, z: engZ - 0.15, w: 0.90 },
        { k: "clutchPlate",     lbl: "CLUTCH",      x: 0, y: 0.42, z: gbxZ + 0.18, w: 1.05 },
        { k: "gearboxGears",    lbl: "GEARBOX",     x: 0, y: 0.42, z: gbxZ,   w: 0.95 },
        { k: "transferCase",    lbl: "4WD CASE",    x: 0, y: 0.38, z: gbxZ - 0.28, w: 0.90 },
        { k: "driveshaft",      lbl: "DRIVESHAFT",  x: 0, y: 0.32, z: -0.35,  w: 0.95 }
      ];
      for (let mi = 0; mi < modules.length; mi++) {
        const mod = modules[mi];
        if (!vs.parts[mod.k]) continue;
        const fM = spallFalloff(mod.x, mod.y, mod.z, 0.12);
        if (fM > 0.05) {
          vs.parts[mod.k].hp = Math.max(0, vs.parts[mod.k].hp - baseDmg * mod.w * fM);
          if (fM > 0.28 && hitLabels.length < 3) { hitLabels.push(mod.lbl); crit = true; }
        }
      }

      // 3. Fuel Tank puncture (rear underbody on front-engine cars!)
      const fFuel = spallFalloff(0, 0.44, fuelZ, 0.18);
      if (fFuel > 0.25 && vs.fuel > 0) {
        vs.fuel = Math.max(0, vs.fuel - (3.5 + calMm * 0.22) * fFuel);
        if (hitLabels.length < 3) hitLabels.push("FUEL LEAK");
        crit = true;
      }
    }

    if (hitLabels.length > 0) {
      tag = hitLabels.slice(0, 2).join(" + ") + " SPALL!";
    }
    if (v.applyExternalImpulse) {
      const imp = Math.min(2.4, (0.35 + calMm * 0.08) * (is140 ? 0.12 : (isMbt ? 0.30 : 1.0)));
      v.applyExternalImpulse(rx * imp, 0.15 * mult, rz * imp, (Math.random() - 0.5) * 0.3 * mult);
    }
    if (this.vehicleRig && this.vehicleRig.applyUpgrades) this.vehicleRig.applyUpgrades(vs);
    return { tag, crit, ricochet: false };
  }

  // ==========================================================================
  // v20.0 OBLAST PURSUIT: HEALTH/ARMOR, WASTED/BUSTED, HOLDUPS, BOUNTIES & MP POLICE!
  // ==========================================================================
  buyBodyArmor(tierId = "militsiya_tac") {
    const def = (KK.BODY_ARMORS && KK.BODY_ARMORS[tierId]) || (KK.BODY_ARMORS && KK.BODY_ARMORS.militsiya_tac) || { id: "militsiya_tac", name: "Tactical Vest", price: 1100, maxAp: 130, ballisticMit: 0.20, blastMit: 0.12 };
    const isRefill = (this.playerArmorTier === def.id && (this.playerArmor || 0) > 0);
    if (isRefill && (this.playerArmor || 0) >= def.maxAp) {
      this.ui.toast(`🛡️ ${def.name} is already at 100% (${def.maxAp} AP)!`);
      return;
    }
    const cost = isRefill ? Math.round(def.price * 0.65) : def.price;
    if (this.money < cost) {
      this.ui.toast(`Need $${cost.toLocaleString()} for ${def.name}!`, true);
      return;
    }
    this.money -= cost;
    this.playerArmorTier = def.id;
    this.playerArmorMax = def.maxAp;
    this.playerArmor = def.maxAp;
    if (this.audio && this.audio.playCash) this.audio.playCash();
    this._saveProgress();
    if (this.ui && this.ui.activeModal === "gunshop") this.ui.renderGunShop();
    this.ui.toast(`🛡️ Equipped ${def.name} (${def.maxAp} AP • -${Math.round(def.ballisticMit * 100)}% Ballistic)!`);
  }

  buyMedkit() {
    if ((this.playerHp || 100) >= 100) { this.ui.toast("🩹 Health is already 100%!"); return; }
    if (this.money < 150) { this.ui.toast("Need $150 for Field Medkit!", true); return; }
    this.money -= 150;
    this.playerHp = 100;
    if (this.audio && this.audio.playCash) this.audio.playCash();
    this._saveProgress();
    if (this.ui && this.ui.activeModal === "gunshop") this.ui.renderGunShop();
    this.ui.toast("🩹 Used Field Medkit — Health restored to 100%!");
  }

  triggerShellShock(intensity = 0.65, veryClose = false) {
    const pwr = Math.max(0.25, Math.min(1.0, Number(intensity) || 0.6));
    this._shellShockPower = Math.max(this._shellShockPower || 0, pwr);
    this._shellShockTimer = Math.max(this._shellShockTimer || 0, veryClose ? 3.2 : 1.5);
    if (this.audio && this.audio.playBulletCrack) this.audio.playBulletCrack(veryClose);
    if (veryClose) {
      if (this.audio && this.audio.playTinnitusRing) this.audio.playTinnitusRing(pwr);
      if (this.progression) this.progression.unlock("shell_shocked");
    }
  }

  damageLocalPlayer(dmg = 15, sourceLabel = "gunfire", knockVec = null, isBlast = false, killerPeerId = null, bypassVehicle = false) {
    // STRICT RULE: If inside ANY car/truck/tank/boat/plane, player HP takes ZERO damage (unless a cryptid rips through a wrecked cab!)
    const inAnyVeh = !bypassVehicle && (!this.onFoot || !!this.ridingWithPeerId || !!this.ridingPlanePeerId || !!(this.planes && this.planes.activePlane) || !!(this.boats && this.boats.activeBoat));
    if (inAnyVeh || this.playerDead || this._wastedTimer > 0) return;

    let rem = Math.max(2, Number(dmg) || 12);
    if ((this.playerArmor || 0) > 0) {
      const armDef = (this.playerArmorTier && KK.BODY_ARMORS) ? KK.BODY_ARMORS[this.playerArmorTier] : null;
      const mit = armDef ? (isBlast ? (armDef.blastMit || 0.1) : (armDef.ballisticMit || 0.15)) : 0.12;
      rem = Math.max(1, rem * (1.0 - mit));
      const absorb = Math.min(this.playerArmor, rem);
      this.playerArmor = Math.max(0, this.playerArmor - absorb);
      rem = Math.max(0, rem - absorb);
      if (this.playerArmor <= 0) this.playerArmorTier = null;
    }
    if (rem > 0) {
      this.playerHp = Math.max(0, (this.playerHp !== undefined ? this.playerHp : 100) - rem);
    }
    this._lastPlayerDmgAt = performance.now();
    this._bloodFlashTimer = Math.min(0.85, (this._bloodFlashTimer || 0) + 0.42);
    this.cameraShake = Math.max(this.cameraShake || 0, Math.min(0.85, 0.22 + (dmg || 15) * 0.012));
    this.triggerShellShock(Math.min(1.0, 0.45 + (dmg || 15) * 0.012), (dmg || 15) >= 22);
    if (knockVec && !this._knockRagdoll) {
      this._footKnock = { vx: knockVec.x || 0, vy: knockVec.y || 2.0, vz: knockVec.z || 0, yOff: Math.max(0.05, this._footKnock ? this._footKnock.yOff : 0.05) };
    }
    if (this.playerHp <= 0) {
      this._knockRagdoll = null;
      if (killerPeerId && this.playerBounty > 0 && this.network && this.network.send) {
        const kRp = this.network.remotePlayers ? this.network.remotePlayers.get(killerPeerId) : null;
        this.network.send({ type: "bounty_event", action: "claim", targetPeerId: this.network.peerId, hunterPeerId: killerPeerId, hunterCallsign: (kRp && kRp.callsign) || sourceLabel, amount: this.playerBounty });
      }
      this._triggerStatusOverlay("ELIMINATED", `Taken down by ${sourceLabel} — Recovering at nearest Garage (-$400)`, 400, knockVec);
    }
  }

  _respawnAtNearestGarage() {
    const liveP = this._getLiveListenerPos();
    let bestTown = KK.TOWNS[0], bestD = Infinity;
    for (const tw of KK.TOWNS) {
      const gxT = tw.garageX !== undefined ? tw.garageX : tw.x;
      const gzT = tw.garageZ !== undefined ? tw.garageZ : tw.z;
      const d = Math.hypot(gxT - liveP.x, gzT - liveP.z);
      if (d < bestD) { bestD = d; bestTown = tw; }
    }
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const gPadX = bestTown.garageX !== undefined ? bestTown.garageX : bestTown.x;
    const gPadZ = bestTown.garageZ !== undefined ? bestTown.garageZ : bestTown.z;

    // v20.1 RESPAWN OUTSIDE GARAGE TRIGGER ZONE!
    // Place player & recovered vehicle in the open yard ~22–28m away from Garage/Dock/Armory pads
    // so pressing [F] boards your vehicle cleanly instead of opening the Garage Menu!
    let rx = bestTown.isMetro ? (gPadX + 4.5) : (bestTown.x + 8.0);
    let rz = bestTown.isMetro ? (gPadZ + 22.0) : (bestTown.z + 18.0);
    let cx = bestTown.isMetro ? (gPadX - 1.5) : (bestTown.x + 2.5);
    let cz = rz;
    const isSpotClear = (px, pz) => {
      const h = this.world.getTerrainInfo(px, pz, false).height;
      if (h < seaL + 0.5) return false;
      if (Math.hypot(px - gPadX, pz - gPadZ) < 16.5) return false;
      if (this.world.getNearbyTownInteraction && this.world.getNearbyTownInteraction(px, pz)) return false;
      return true;
    };
    if (!isSpotClear(rx, rz) || !isSpotClear(cx, cz)) {
      for (let k = 0; k < 12; k++) {
        const ang = (k / 12) * Math.PI * 2;
        const tx = gPadX + Math.cos(ang) * 23.0;
        const tz = gPadZ + Math.sin(ang) * 23.0;
        const vtx = tx - Math.sin(ang) * 5.2;
        const vtz = tz + Math.cos(ang) * 5.2;
        if (isSpotClear(tx, tz) && isSpotClear(vtx, vtz)) {
          rx = tx; rz = tz; cx = vtx; cz = vtz;
          break;
        }
      }
    }
    const ry = Math.max(seaL, this.world.getTerrainInfo(rx, rz, false).height);

    this.playerDead = false;
    this._ragdollState = null;
    this._knockRagdoll = null;
    this.playerHp = 100;
    this.playerArmor = 0;
    this.playerArmorMax = 100;
    this.playerArmorTier = null;
    this.playerParachute = null;
    this._footJumpY = 0; this._footJumpVy = 0;
    this._footFallStartY = null; this._footWasAirborne = false;
    this._footKnock = null;
    this.onFoot = true;
    this.ridingWithPeerId = null;
    this.ridingPlanePeerId = null;
    this.walkingOnBoat = null;
    this.playerFoot.x = rx;
    this.playerFoot.y = ry;
    this.playerFoot.z = rz;
    if (this.localAvatar) {
      this.localAvatar.visible = true;
      this.localAvatar.rotation.set(0, this.playerFoot.yaw || 0, 0);
      this.world.toLocal(rx, ry, rz, this.localAvatar.position);
    }
    // Pull parked vehicle neatly onto the open yard beside you if stranded far away OR sitting inside a Garage/Dock/Armory trigger pad!
    if (this.vehicle) {
      const vehDist = Math.hypot(this.vehicle.pos.x - rx, this.vehicle.pos.z - rz);
      const vehInPad = (Math.hypot(this.vehicle.pos.x - gPadX, this.vehicle.pos.z - gPadZ) < 15.5) ||
        !!(this.world.getNearbyTownInteraction && this.world.getNearbyTownInteraction(this.vehicle.pos.x, this.vehicle.pos.z));
      if (vehDist > 65 || vehInPad) {
        const cy = Math.max(seaL, this.world.getTerrainInfo(cx, cz, false).height) + 0.9;
        this.vehicle.pos.set(cx, cy, cz);
        this.vehicle.vel.set(0, 0, 0);
        this.vehicle.angVel.set(0, 0, 0);
        this.vehicle.quat.identity();
      }
    }
    this.ui.toast(`🏥 Discharged near ${bestTown.name} Garage! Full health restored — press [F] beside your vehicle to board.`);
  }

  _triggerStatusOverlay(kind = "ELIMINATED", subtitle = "", fee = 400, knockVec = null) {
    if (this._wastedTimer > 0) return;
    const isElim = (kind === "ELIMINATED" || kind === "WASTED");
    this._wastedTimer = 3.1;
    this._pendingGarageRespawn = isElim;
    const lv = this.getPlayerLevel ? this.getPlayerLevel() : 1;
    const rookieWaived = (lv <= 3);
    const rookieHalf = (!rookieWaived && lv <= 5);
    const effFee = rookieWaived ? 0 : (rookieHalf ? Math.round((fee || 0) * 0.5) : (fee || 0));
    const paid = Math.min(this.money || 0, effFee);
    this.money = Math.max(0, (this.money || 0) - paid);
    if (this.activeHeist) this.activeHeist = null;
    this.clearWantedLevel();
    this.footAiming = false;
    this.footFireHeld = false;
    this.mouseFireHeld = false;
    this.closeRadialEmoteWheel();
    if (document.pointerLockElement && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch (_) {}
    }
    this.playerDead = isElim;
    if (this.playerDead) {
      this._ragdollState = {
        vx: (knockVec && knockVec.x) ? knockVec.x : (Math.random() - 0.5) * 4,
        vy: (knockVec && knockVec.y) ? Math.max(2.5, knockVec.y) : 3.2,
        vz: (knockVec && knockVec.z) ? knockVec.z : (Math.random() - 0.5) * 4,
        rotX: 0, rotZ: 0,
        spinX: 4.5 + Math.random() * 3,
        spinZ: (Math.random() - 0.5) * 5
      };
      if (this.progression) this.progression.unlock("wasted_first");
    } else if (kind === "BUSTED") {
      if (!this.onFoot && this.vehicle) this.vehicle.vel.multiplyScalar(0.15);
      if (this.progression) this.progression.unlock("busted_first");
    }
    const ov = document.getElementById("status-overlay");
    const ttl = document.getElementById("status-title");
    const sub = document.getElementById("status-sub");
    if (ttl) {
      ttl.textContent = kind;
      ttl.style.color = kind === "BUSTED" ? "#38bdf8" : "#ff3b5c";
    }
    if (sub) sub.textContent = subtitle || (kind === "BUSTED" ? `Paid $${paid.toLocaleString()} bail & released` : `Hospital bill $${paid.toLocaleString()}`);
    if (ov) ov.classList.remove("hidden");
    if (this.audio && this.audio.playWastedSting) this.audio.playWastedSting();
    else if (this.audio && this.audio.playImpact) this.audio.playImpact(0.85);
    this._saveProgress();
  }

  placeBountyOnPeer(peerId, callsign, amount = 2500) {
    if (!peerId || !this.network || this.network.mode === "offline") {
      this.ui.toast("Connect to Online/LAN room to place bounties on other players!", true);
      return;
    }
    const amt = Math.max(500, Math.round(Number(amount) || 2500));
    if (this.money < amt) { this.ui.toast(`Need $${amt.toLocaleString()} to place a bounty!`, true); return; }
    this.money -= amt;
    if (this.audio && this.audio.playCash) this.audio.playCash();
    this.network.send({ type: "bounty_event", action: "set", targetPeerId: peerId, targetCallsign: callsign, setterCallsign: this.network.callsign, amount: amt });
    this.ui.toast(`🎯 Placed a $${amt.toLocaleString()} BOUNTY on ${callsign}!`);
    if (this.ui.activeModal === "players") this.ui.renderOnlinePlayers();
  }

  _applyBountyEvent(msg) {
    if (!msg) return;
    if (msg.action === "set") {
      if (msg.targetPeerId === this.network.peerId) {
        this.playerBounty = (this.playerBounty || 0) + (msg.amount || 2500);
        this.ui.toast(`🎯 ${msg.setterCallsign || "Someone"} placed a $${this.playerBounty.toLocaleString()} BOUNTY on YOUR head! Watch out!`, true);
      } else {
        const rp = this.network.remotePlayers.get(msg.targetPeerId);
        if (rp) rp.bounty = (rp.bounty || 0) + (msg.amount || 2500);
        this.ui.toast(`🎯 BOUNTY ALERT: $${(msg.amount || 2500).toLocaleString()} on ${msg.targetCallsign || "a player"}! Tag them to collect!`);
      }
    } else if (msg.action === "claim") {
      if (msg.targetPeerId === this.network.peerId && this.playerBounty > 0) {
        this.playerBounty = 0;
        this.ui.toast(`💀 ${msg.hunterCallsign || "A hunter"} claimed the bounty on your head!`, true);
      }
      if (msg.hunterPeerId === this.network.peerId) {
        const reward = Math.max(500, Number(msg.amount) || 2500);
        this.money += reward;
        if (this.audio && this.audio.playCash) this.audio.playCash();
        if (this.progression) { this.progression.addXp(180, "Bounty Hunter Claim"); this.progression.unlock("bounty_hunter"); }
        this.ui.toast(`💰 BOUNTY CLAIMED! Collected +$${reward.toLocaleString()}!`);
        this._saveProgress();
      }
      const rp = this.network.remotePlayers.get(msg.targetPeerId);
      if (rp) rp.bounty = 0;
    }
  }

  startArmoryHoldup() {
    if (!this.onFoot || this.ridingWithPeerId || this.ridingPlanePeerId) return;
    if (!this.equippedWeaponId) { this.ui.toast("🔫 Equip a firearm [E] before attempting a holdup!", true); return; }
    if (this.activeHeist && this.activeHeist.active) { this.ui.toast("Holdout already in progress — stay near the vault!", true); return; }
    const near = this.world.getNearbyTownInteraction(this.playerFoot.x, this.playerFoot.z);
    if (!near || (near.type !== "armory" && near.type !== "garage")) {
      this.ui.toast("Walk up to any village Gun Shop / Armory [F] pad to hold up the register!", true);
      return;
    }
    const nowMs = performance.now();
    this._heistCooldowns = this._heistCooldowns || {};
    if ((this._heistCooldowns[near.town.id] || 0) > nowMs) {
      this.ui.toast(`Vault at ${near.town.name} is empty — try another village!`, true);
      return;
    }
    this._heistCooldowns[near.town.id] = nowMs + 120000;
    const payout = 4500 + Math.floor(Math.random() * 4000);
    this.activeHeist = {
      active: true,
      townId: near.town.id,
      townName: near.town.name,
      gx: this.playerFoot.x,
      gz: this.playerFoot.z,
      timer: 12.0,
      payout
    };
    this.addWantedStars(3, `Armed Holdup at ${near.town.name}`);
    if (this.network && this.network.send) {
      this.network.send({ type: "heist_alert", townName: near.town.name, callsign: this.network.callsign });
    }
    this.ui.toast(`💰 HOLDUP STARTED at ${near.town.name}! Hold ground for 12s to grab $${payout.toLocaleString()} — OMON incoming!`, true);
  }

  _spawnCashDrop(gx, gy, gz, amount = 450) {
    const grp = new THREE.Group();
    const matCash = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x0f5132, emissiveIntensity: 0.65, roughness: 0.5 });
    const stack = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.24, 0.34), matCash);
    stack.position.y = 0.45; grp.add(stack);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.36), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 }));
    band.position.y = 0.45; grp.add(band);
    this.world.toLocal(gx, gy, gz, grp.position);
    this.scene.add(grp);
    this.cashDrops.push({ gx, gy, gz, amount, timer: 45, mesh: grp });
  }

  _updateCashDropsAndHeist(dt, focusGx, focusGy, focusGz) {
    // 1. Wasted/Busted Ragdoll + Cinematic Overlay Countdown -> Respawn at Nearest Garage!
    if (this._wastedTimer > 0) {
      this._wastedTimer = Math.max(0, this._wastedTimer - dt);
      if (this.playerDead && this._ragdollState && this.localAvatar) {
        const rg = this._ragdollState;
        rg.vy -= 18.5 * dt;
        this.playerFoot.x += rg.vx * dt;
        this.playerFoot.y += rg.vy * dt;
        this.playerFoot.z += rg.vz * dt;
        const ghR = Math.max(KK.SEA_LEVEL || -32, this.world.getTerrainInfo(this.playerFoot.x, this.playerFoot.z, false).height);
        if (this.playerFoot.y <= ghR + 0.15) {
          this.playerFoot.y = ghR + 0.15;
          rg.vy = 0; rg.vx *= Math.exp(-6 * dt); rg.vz *= Math.exp(-6 * dt);
          rg.spinX *= Math.exp(-6 * dt); rg.spinZ *= Math.exp(-6 * dt);
        }
        rg.rotX = Math.min(Math.PI * 0.48, rg.rotX + rg.spinX * dt);
        rg.rotZ += rg.spinZ * dt;
        this.world.toLocal(this.playerFoot.x, this.playerFoot.y, this.playerFoot.z, this.localAvatar.position);
        this.localAvatar.rotation.set(rg.rotX, this.playerFoot.yaw || 0, rg.rotZ);
        if (this.localAvatar.userData && this.localAvatar.userData.animate) {
          this.localAvatar.userData.animate(0, false, false, false, false, null, { isDead: true });
        }
      }
      if (this._wastedTimer <= 0) {
        const ov = document.getElementById("status-overlay");
        if (ov) ov.classList.add("hidden");
        if (this._pendingGarageRespawn) {
          this._pendingGarageRespawn = false;
          this._respawnAtNearestGarage();
        } else {
          this.ui.toast("🚔 Bail posted! Wanted level cleared — you are free to go.");
        }
      }
    }

    // 1B. Shell-Shock Vision Blur/Vignette & Blood Flash Decay (display:none when idle = zero compositor blur cost!)
    const ssEl = this._elShellShock || (this._elShellShock = document.getElementById("shellshock-overlay"));
    if (this._shellShockTimer > 0) {
      this._shellShockTimer = Math.max(0, this._shellShockTimer - dt);
      const op = Math.min(0.88, (this._shellShockPower || 0.5) * Math.min(1.0, this._shellShockTimer / 1.1));
      if (ssEl) {
        if (ssEl.style.display !== "block") ssEl.style.display = "block";
        ssEl.style.opacity = op.toFixed(2);
      }
      if (this._shellShockTimer <= 0) this._shellShockPower = 0;
    } else if (ssEl && ssEl.style.display !== "none") {
      ssEl.style.opacity = "0";
      ssEl.style.display = "none";
    }
    const blEl = this._elBloodVig || (this._elBloodVig = document.getElementById("blood-vignette"));
    if (this._bloodFlashTimer > 0) {
      this._bloodFlashTimer = Math.max(0, this._bloodFlashTimer - dt * 1.4);
      if (blEl) {
        if (blEl.style.display !== "block") blEl.style.display = "block";
        blEl.style.opacity = Math.min(0.85, this._bloodFlashTimer * 1.25).toFixed(2);
      }
    } else if (blEl && blEl.style.display !== "none") {
      blEl.style.opacity = "0";
      blEl.style.display = "none";
    }

    // 1C. On-Foot Monster / Cryptid & Skinwalker Lethality (STRICTLY ZERO player HP dmg inside any vehicle!)
    if (this._monsterDmgCd > 0) this._monsterDmgCd = Math.max(0, this._monsterDmgCd - dt);
    if (this.onFoot && !this.playerDead && !this.ridingWithPeerId && !this.ridingPlanePeerId && this._monsterDmgCd <= 0) {
      const fx = this.playerFoot.x, fy = this.playerFoot.y, fz = this.playerFoot.z;
      if (this.cryptids && this.cryptids.allList) {
        for (const c of this.cryptids.allList) {
          if (!c || c.state === "dormant") continue;
          const dC = Math.hypot((c.gx || 0) - fx, (c.gz || 0) - fz);
          const hitR = (c.kind === "godzilla") ? 11.5 : ((c.kind === "trex" || c.kind === "sandworm") ? 5.2 : 3.0);
          if (dC < hitR && Math.abs((c.gy || 0) - fy) < 7.0) {
            this._monsterDmgCd = 1.65;
            const lethal = (c.kind === "godzilla" || c.kind === "trex" || c.kind === "sandworm");
            const kAng = Math.atan2(fx - (c.gx || 0), fz - (c.gz || 0));
            this.damageLocalPlayer(lethal ? 120 : 42, (c.name || c.kind || "Cryptid").toUpperCase(), { x: Math.sin(kAng) * 14, y: 7.5, z: Math.cos(kAng) * 14 });
            break;
          }
        }
      }
      if (this._monsterDmgCd <= 0 && this.skinwalker && this.skinwalker.active) {
        const dSw = Math.hypot((this.skinwalker.gx || 0) - fx, (this.skinwalker.gz || 0) - fz);
        if (dSw < 2.8 && Math.abs((this.skinwalker.gy || 0) - fy) < 3.5) {
          this._monsterDmgCd = 1.65;
          const kAng = Math.atan2(fx - this.skinwalker.gx, fz - this.skinwalker.gz);
          this.damageLocalPlayer(48, "SKINWALKER", { x: Math.sin(kAng) * 9, y: 4.5, z: Math.cos(kAng) * 9 });
        }
      }
    }

    // 2. Passive out-of-combat health regeneration up to 50 HP
    if (!this.playerDead && (this.playerHp || 100) < 50 && (performance.now() - (this._lastPlayerDmgAt || 0)) > 6500) {
      this.playerHp = Math.min(50, this.playerHp + dt * 5.0);
    }
    // 3. Auto-trigger Armory Holdup if aiming gun directly at Armory pad for 1.4s!
    if (this.onFoot && !this.playerDead && this.footAiming && this.equippedWeaponId && !(this.activeHeist && this.activeHeist.active)) {
      const nearA = this.world.getNearbyTownInteraction(this.playerFoot.x, this.playerFoot.z);
      if (nearA && nearA.type === "armory") {
        this._armoryAimHold = (this._armoryAimHold || 0) + dt;
        if (this._armoryAimHold >= 1.4) { this._armoryAimHold = 0; this.startArmoryHoldup(); }
      } else { this._armoryAimHold = 0; }
    } else { this._armoryAimHold = 0; }

    // 4. Active Village Armory / Vault Holdup holdout timer
    if (this.activeHeist && this.activeHeist.active) {
      const h = this.activeHeist;
      const dH = Math.hypot(focusGx - h.gx, focusGz - h.gz);
      if (dH > 32) {
        this.activeHeist = null;
        this.ui.toast(`❌ Fled ${h.townName} before clearing the vault — Holdup aborted!`, true);
      } else {
        h.timer -= dt;
        if (h.timer <= 0) {
          this.money += h.payout;
          this._heistCount = (this._heistCount || 0) + 1;
          if (this.audio && this.audio.playAchievementChime) this.audio.playAchievementChime(true);
          if (this.progression) {
            this.progression.addXp(240, `Armory Holdup (${h.townName})`);
            this.progression.unlock("first_holdup");
            if (this._heistCount >= 3) this.progression.unlock("heist_master");
          }
          this.ui.toast(`💰 VAULT CLEARED! Bagged +$${h.payout.toLocaleString()} at ${h.townName}! ESCAPE THE MILITSIYA!`);
          this.activeHeist = null;
          this._saveProgress();
        }
      }
    }

    // 5. Spinning collectible cash drops!
    for (let i = this.cashDrops.length - 1; i >= 0; i--) {
      const cd = this.cashDrops[i];
      cd.timer -= dt;
      if (cd.mesh) {
        this.world.toLocal(cd.gx, cd.gy, cd.gz, cd.mesh.position);
        cd.mesh.rotation.y += dt * 2.8;
      }
      const dC = Math.hypot(cd.gx - focusGx, cd.gz - focusGz);
      if (dC < 3.6 && Math.abs(cd.gy - focusGy) < 3.5) {
        this.money += cd.amount;
        if (this.audio && this.audio.playCash) this.audio.playCash();
        this.ui.toast(`💵 Picked up $${cd.amount.toLocaleString()} cash stack!`);
        if (cd.mesh) { this.scene.remove(cd.mesh); if (this._disposeObject3D) this._disposeObject3D(cd.mesh); }
        this.cashDrops.splice(i, 1);
      } else if (cd.timer <= 0) {
        if (cd.mesh) { this.scene.remove(cd.mesh); if (this._disposeObject3D) this._disposeObject3D(cd.mesh); }
        this.cashDrops.splice(i, 1);
      }
    }
  }

  _clearPoliceRoadblocks() {
    for (const rb of this.policeRoadblocks) {
      if (rb.lights) {
        for (const lc of rb.lights) {
          if (lc && lc.rig && lc.rig.root) {
            if (rb.group) rb.group.remove(lc.rig.root);
            this.scene.add(lc.rig.root);
            this._releasePoliceRig("jimny", lc);
          }
        }
      }
      if (rb.group) { this.scene.remove(rb.group); if (this._disposeObject3D) this._disposeObject3D(rb.group); }
    }
    this.policeRoadblocks = [];
  }

  _spawnPoliceRoadblock(focusGx, focusGz, dirYaw) {
    if (this.policeRoadblocks.length >= 2) return;
    const dist = 280 + Math.random() * 100;
    const gx = focusGx + Math.sin(dirYaw) * dist;
    const gz = focusGz + Math.cos(dirYaw) * dist;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const gy = this.world.getTerrainInfo(gx, gz, false).height;
    if (gy < seaL + 1.0) return;

    const grp = new THREE.Group();
    const perpYaw = dirYaw + Math.PI * 0.5;
    const c1 = this._buildMilitiaPatrolRig("jimny");
    c1.rig.root.position.set(-4.8, 0.52, 0);
    c1.rig.root.rotation.y = 0.25;
    grp.add(c1.rig.root);
    const c2 = this._buildMilitiaPatrolRig("jimny");
    c2.rig.root.position.set(4.8, 0.52, 0);
    c2.rig.root.rotation.y = -0.25;
    grp.add(c2.rig.root);

    // Striped barrier + glowing red road flares + 4★+ TIRE-POPPING SPIKE STRIP across center gap!
    const hasSpikes = (this.wantedStars >= 4);
    const barMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.7 });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.9, 0.25), barMat);
    bar.position.set(0, 0.55, 0); grp.add(bar);
    let spikeMesh = null;
    if (hasSpikes) {
      spikeMesh = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.12, 0.55), new THREE.MeshStandardMaterial({ color: 0x1e2226, metalness: 0.85, roughness: 0.35 }));
      spikeMesh.position.set(0, 0.08, 1.4); grp.add(spikeMesh);
    }
    const flareMat = new THREE.MeshBasicMaterial({ color: 0xff2233 });
    for (const fx of [-3.2, 0, 3.2]) {
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 6), flareMat);
      fl.position.set(fx, 0.22, 2.2); grp.add(fl);
    }

    this.world.toLocal(gx, gy, gz, grp.position);
    grp.rotation.y = dirYaw;
    this.scene.add(grp);
    this.policeRoadblocks.push({ gx, gy, gz, yaw: dirYaw, hasSpikes, spikesUsed: false, group: grp, lights: [c1, c2] });
    // #21 Roadblock flares & flashing lights show ahead without text spam
  }

  cycleRadioStation() {
    this.radioStation = ((this.radioStation || 0) + 1) % 5;
    const names = [
      "🔇 Radio OFF",
      "📻 OBLAST SYNTH FM",
      "📻 ZOLOTOY HARDBASS 104.5",
      "📻 TAIGA NIGHT LO-FI",
      "🎻 OBLAST SYMPHONY 107.7 (ODE TO JOY & ANTHEM)"
    ];
    if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
    this.ui.toast(`Radio [.]: ${names[this.radioStation]}`);
  }

  addWantedStars(delta = 1, reason = "Crime") {
    const prev = this.wantedStars || 0;
    this.wantedStars = Math.min(5, Math.max(prev, prev + (delta || 1)));
    this.wantedDecayTimer = 38 + this.wantedStars * 8;
    this.bustedTimer = 0;
    if (this.progression) {
      if (this.wantedStars >= 1) this.progression.unlock("wanted_1");
      if (this.wantedStars >= 3) this.progression.unlock("wanted_3");
      if (this.wantedStars >= 5) this.progression.unlock("wanted_5");
    }
    if (this.wantedStars > prev && this.ui) {
      const starsStr = "★".repeat(this.wantedStars) + "☆".repeat(5 - this.wantedStars);
      this.ui.toast(`🚨 WANTED ${starsStr} (${reason}) — Evade Soviet Militsiya or Respray at a Garage!`, true);
    }
    if (this.audio && this.audio.playMilitiaSirenPulse) this.audio.playMilitiaSirenPulse(0.65, 1.0, this.wantedStars >= 3);
  }

  _releasePoliceRig(tier, builtObj) {
    if (!builtObj || !builtObj.rig || !builtObj.rig.root) return;
    builtObj.rig.root.visible = false;
    const pool = this._policeRigPool[tier];
    if (pool && pool.length < 5) {
      pool.push(builtObj);
    } else {
      this.scene.remove(builtObj.rig.root);
      if (this._disposeObject3D) this._disposeObject3D(builtObj.rig.root);
    }
  }

  clearWantedLevel(toastMsg = null) {
    this.wantedStars = 0;
    this.wantedDecayTimer = 0;
    this.bustedTimer = 0;
    for (const p of this.militiaPatrols) {
      if (p._built) this._releasePoliceRig(p.tier || "jimny", p._built);
      else if (p.rig && p.rig.root) { this.scene.remove(p.rig.root); if (this._disposeObject3D) this._disposeObject3D(p.rig.root); }
    }
    this.militiaPatrols = [];
    this._clearPoliceRoadblocks();
    if (this.network && this.network.mode !== "offline" && this.network.send) {
      this.network.send({ type: "police_sync", patrols: [] });
    }
    if (toastMsg && this.ui) this.ui.toast(toastMsg);
  }

  _buildMilitiaPatrolRig(tier = "jimny") {
    // v20.0 POOLED & GPU-OPTIMIZED REAL IN-GAME VEHICLE MODELS (0 Dynamic SpotLights, 0 EngineBay Bloat, 0 Shadow Overhead!):
    const vid = (tier === true) ? "btr80" : ((tier === false) ? "jimny" : tier);
    const pool = this._policeRigPool && this._policeRigPool[vid];
    if (pool && pool.length > 0) {
      const reused = pool.pop();
      reused.rig.root.position.set(0, 0, 0);
      reused.rig.root.rotation.set(0, 0, 0);
      reused.rig.root.visible = true;
      return reused;
    }
    const isHeavy = (vid === "btr80");
    const isTank  = (vid === "t72");
    const isLambo = (vid === "toroferro_v12");
    const fakeState = KK.createDefaultVehicleState(vid);
    fakeState.paintColor = isLambo ? "#f8fafc" : (isTank ? "#1f2822" : (isHeavy ? "#2e3d2e" : "#e8b923"));
    fakeState.upgrades.ledLightbar = false;
    if (isHeavy) fakeState.upgrades.btrTurret = true;

    // 4th arg isStaticProp = true skips heavy PointLight/SpotLight & hidden EngineBay meshes (80% faster!)
    const rig = KK.VehicleBuilder.buildVehicle(vid, fakeState, false, true);
    rig.root.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });

    const parentTarget = rig.chassis || rig.root;
    if (!this._militsiyaSharedMats) {
      this._militsiyaSharedMats = {
        blue: new THREE.MeshStandardMaterial({ color: 0x154c9e, roughness: 0.42, metalness: 0.18 }),
        bar:  new THREE.MeshStandardMaterial({ color: 0x1c2026, roughness: 0.55, metalness: 0.65 })
      };
    }
    const matBlue   = this._militsiyaSharedMats.blue;
    const matBar    = this._militsiyaSharedMats.bar;
    const matLightB = new THREE.MeshBasicMaterial({ color: 0x1ea8ff });
    const matLightR = new THREE.MeshBasicMaterial({ color: 0xff2233 });

    if (!this._militsiyaDecalCache[vid]) {
      const dCv = document.createElement("canvas");
      dCv.width = 256; dCv.height = 64;
      const dCtx = dCv.getContext("2d");
      dCtx.fillStyle = isTank ? "#7f1d1d" : "#154c9e"; dCtx.fillRect(0, 0, 256, 64);
      dCtx.fillStyle = "#ffffff"; dCtx.font = "bold 34px sans-serif"; dCtx.textAlign = "center"; dCtx.textBaseline = "middle";
      dCtx.fillText(isTank ? "СПЕЦНАЗ • Т-72Б" : (isHeavy ? "ОМОН • МИЛИЦИЯ" : "МИЛИЦИЯ  02"), 128, 34);
      this._militsiyaDecalCache[vid] = new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(dCv), roughness: 0.45 });
    }
    const decalMat = this._militsiyaDecalCache[vid];

    if (vid === "jimny") {
      for (const sx of [-0.85, 0.85]) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.24, 3.10), matBlue);
        stripe.position.set(sx, 0.72, -0.02); parentTarget.add(stripe);
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 0.30), decalMat);
        sign.position.set(sx + (sx > 0 ? 0.02 : -0.02), 0.72, 0.05);
        sign.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        parentTarget.add(sign);
      }
      const hoodStr = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.03, 0.42), matBlue);
      hoodStr.position.set(0, 1.07, 1.18); parentTarget.add(hoodStr);
      const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 0.26), matBar);
      barBase.position.set(0, 1.88, 0.08); parentTarget.add(barBase);
      const bulbL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.17, 0.24), matLightB);
      bulbL.position.set(-0.36, 1.97, 0.08); parentTarget.add(bulbL);
      const bulbR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.17, 0.24), matLightR);
      bulbR.position.set(0.36, 1.97, 0.08); parentTarget.add(bulbR);
      const speaker = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.22), matBar);
      speaker.position.set(0, 1.95, 0.10); parentTarget.add(speaker);
    } else if (isLambo) {
      const matPolGreen = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.3, metalness: 0.35 });
      for (const sx of [-0.99, 0.99]) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 2.8), matPolGreen);
        stripe.position.set(sx, 0.56, 0.0); parentTarget.add(stripe);
      }
      const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.06, 0.20), matBar);
      barBase.position.set(0, 1.18, -0.10); parentTarget.add(barBase);
      const bulbL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.11, 0.18), matLightB);
      bulbL.position.set(-0.32, 1.24, -0.10); parentTarget.add(bulbL);
      const bulbR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.11, 0.18), matLightR);
      bulbR.position.set(0.32, 1.24, -0.10); parentTarget.add(bulbR);
    } else if (isHeavy) {
      for (const sx of [-1.46, 1.46]) {
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 0.44), decalMat);
        sign.position.set(sx, 1.28, -0.2);
        sign.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        parentTarget.add(sign);
      }
      const bulbB = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.22, 8), matLightB);
      bulbB.position.set(-0.78, 2.16, 1.45); parentTarget.add(bulbB);
      const bulbR = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.22, 8), matLightR);
      bulbR.position.set(0.78, 2.16, 1.45); parentTarget.add(bulbR);
    } else if (isTank) {
      const bulbB = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.28, 8), matLightB);
      bulbB.position.set(-0.95, 2.48, -0.9); parentTarget.add(bulbB);
      const bulbR = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.28, 8), matLightR);
      bulbR.position.set(0.95, 2.48, -0.9); parentTarget.add(bulbR);
    }

    const tagLbl = isLambo ? "🚔 ZOLOTOY POLICE LAMBO" : (isTank ? "★★★★★ SPETSNAZ T-72B" : (isHeavy ? "OMON BTR-80" : "МИЛИЦИЯ 02"));
    const tag = KK.VehicleBuilder.createNameSprite(tagLbl, isLambo ? "#34d399" : (isTank ? "#ff2a48" : (isHeavy ? "#ff9f1c" : "#60a5fa")));
    tag.position.set(0, isLambo ? 2.2 : (isTank ? 3.8 : (isHeavy ? 3.45 : 2.65)), 0);
    rig.root.add(tag);
    this.scene.add(rig.root);

    return { rig, matLightB, matLightR, spec: KK.VEHICLES[vid], vid };
  }

  _spawnMilitiaPatrol(focusGx, focusGz) {
    const zc = KK.ZOLOTOY_CITY;
    const inZolotoy = !!(zc && Math.hypot(focusGx - zc.cx, focusGz - zc.cz) < 17500);
    const intel = this._pursuitIntel;
    // Adaptive Commander: if suspect fled off-road, deploy rugged 4x4 Jimnys/BTRs even in Zolotoy!
    let tier = (inZolotoy && !(intel && intel.offroadMode) && KK.VEHICLES && KK.VEHICLES.toroferro_v12) ? "toroferro_v12" : "jimny";
    if (this.wantedStars >= 5 && !this.militiaPatrols.some((p) => p.isTank && !p.dead)) tier = "t72";
    else if ((this.wantedStars >= 3 || (intel && intel.antiRam && this.wantedStars >= 2)) && Math.random() < 0.65) tier = "btr80";
    const isHeavy = (tier === "btr80");
    const isTank  = (tier === "t72");
    const ang = Math.random() * Math.PI * 2;
    const dist = 440 + Math.random() * 180; // Spawn far enough away so fast Lambos never pop up right on top of you!
    const gx = focusGx + Math.cos(ang) * dist;
    const gz = focusGz + Math.sin(ang) * dist;
    // Never spawn police inside any racetrack perimeter!
    for (const tz of (KK.SMOOTH_TARMAC_ZONES || [])) {
      if (tz && tz.isGpCircuit && Math.hypot(gx - tz.cx, gz - tz.cz) < Math.max(tz.rx || 1200, tz.rz || 1200) + 150) return;
    }
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const gy = this.world.getTerrainInfo(gx, gz, true).height;
    if (gy < seaL + 0.8) return;
    if (this.world.resolveBuildingCollision && this.world.resolveBuildingCollision(gx, gz, gy, 3.0, 3.0).hit) return;
    const built = this._buildMilitiaPatrolRig(tier);
    this.world.toLocal(gx, gy + 0.55, gz, built.rig.root.position);
    const wCnt = (built.spec && built.spec.wheels) ? built.spec.wheels.length : 4;
    this.militiaPatrols.push({
      id: this._nextPatrolId++,
      _built: built,
      tier, isHeavy, isTank,
      rig: built.rig,
      spec: built.spec,
      matLightB: built.matLightB,
      matLightR: built.matLightR,
      gx, gy, gz,
      vx: 0, vz: 0, spd: 0,
      yaw: Math.atan2(focusGx - gx, focusGz - gz),
      pitch: 0, roll: 0, desPitch: 0, desRoll: 0,
      slopeTick: 0,
      steerAngle: 0,
      wheelSpin: 0,
      wheelOffsets: new Array(wCnt).fill(-0.22),
      wheelSpins: new Array(wCnt).fill(0),
      turretYaw: 0,
      gunPitch: 0,
      fireCd: 1.4 + Math.random() * 1.1,
      burstLeft: 0,
      flankSide: Math.random() < 0.5 ? -1 : 1,
      hp: isTank ? 1200 : (isHeavy ? 680 : (tier === "toroferro_v12" ? 340 : 280)),
      maxHp: isTank ? 1200 : (isHeavy ? 680 : (tier === "toroferro_v12" ? 340 : 280)),
      maxSpd: isTank ? 22 : (isHeavy ? 29 : (tier === "toroferro_v12" ? 74 : 42)),
      spinVel: 0,
      stuckTime: 0,
      reverseTimer: 0,
      dead: false, deadTimer: 0
    });
  }

  _damageMilitiaPatrolsAt(gx, gy, gz, radius = 8, dmg = 50) {
    if (this.militiaPatrols && this.militiaPatrols.length > 0) {
      for (const pat of this.militiaPatrols) {
        if (pat.dead) continue;
        const d = Math.hypot(pat.gx - gx, pat.gz - gz);
        if (d > radius + 3.0 || Math.abs(pat.gy - gy) > radius + 5) continue;
        pat.hp -= dmg * Math.max(0.35, 1.0 - d / (radius + 3.4));
        if (pat.hp <= 0) {
          pat.dead = true;
          pat.deadTimer = 7.5;
          if (this.particles) this.particles.emitCrashBurst(pat.gx, pat.gy + 1.5, pat.gz, pat.isTank ? 3.2 : 2.4, "rock", this.weather ? this.weather.weather : "clear");
          if (this.audio && this.audio.playTank125mmBlast) {
            const lpP = this._getLiveListenerPos ? this._getLiveListenerPos() : this.vehicle.pos;
            this.audio.playTank125mmBlast(pat.isTank ? 125 : 95, Math.hypot(pat.gx - lpP.x, pat.gz - lpP.z));
          }
          this._spawnCashDrop(pat.gx, pat.gy, pat.gz, pat.isTank ? 1200 : (pat.isHeavy ? 650 : 350));
          if (this.progression) {
            if (pat.isTank) this.progression.unlock("tank_duelist");
            else if (pat.isHeavy) this.progression.unlock("btr_killer");
            else this.progression.unlock("cop_breaker");
          }
          this.addWantedStars(1, `Destroyed ${pat.isTank ? "Spetsnaz T-72B" : (pat.isHeavy ? "OMON BTR-80" : "Militsiya Jimny")}`);
          this.ui.toast(`💥 ${pat.isTank ? "SPETSNAZ T-72B" : (pat.isHeavy ? "OMON BTR-80" : "MILITSIYA JIMNY")} DISABLED! Grab the cash drop!`, true);
        }
      }
    }
    if (this.remotePolicePatrols && this.remotePolicePatrols.size > 0 && this.network && this.network.send) {
      for (const [ownerPid, arr] of this.remotePolicePatrols.entries()) {
        for (const rp of arr) {
          if (rp.dead) continue;
          const d = Math.hypot(rp.gx - gx, rp.gz - gz);
          if (d <= radius + 3.0 && Math.abs(rp.gy - gy) <= radius + 5) {
            this.network.send({ type: "police_hit", ownerPeerId: ownerPid, patrolId: rp.id, dmg: Math.round(dmg) });
          }
        }
      }
    }
  }

  _applyRemotePoliceHit(msg) {
    if (!msg || !this.militiaPatrols) return;
    const pat = this.militiaPatrols.find((p) => p.id === msg.patrolId && !p.dead);
    if (!pat) return;
    pat.hp -= (Number(msg.dmg) || 40);
    if (pat.hp <= 0) {
      pat.dead = true; pat.deadTimer = 7.5;
      if (this.particles) this.particles.emitCrashBurst(pat.gx, pat.gy + 1.5, pat.gz, 2.5, "rock", this.weather ? this.weather.weather : "clear");
      if (this.audio && this.audio.playTank125mmBlast) {
        const lpP = this._getLiveListenerPos ? this._getLiveListenerPos() : this.vehicle.pos;
        this.audio.playTank125mmBlast(95, Math.hypot(pat.gx - lpP.x, pat.gz - lpP.z));
      }
      this._spawnCashDrop(pat.gx, pat.gy, pat.gz, pat.isTank ? 1200 : (pat.isHeavy ? 650 : 350));
      this.ui.toast(`💥 Ally disabled your pursuing ${pat.isTank ? "T-72B" : (pat.isHeavy ? "OMON BTR-80" : "Militsiya Jimny")}!`);
    }
  }

  _clearRemotePoliceForPeer(peerId) {
    const arr = this.remotePolicePatrols.get(peerId);
    if (arr) {
      for (const p of arr) {
        if (p.rig && p.rig.root) { this.scene.remove(p.rig.root); if (this._disposeObject3D) this._disposeObject3D(p.rig.root); }
      }
      this.remotePolicePatrols.delete(peerId);
    }
  }

  _applyRemotePoliceSync(msg) {
    if (!msg || !msg.peerId || !Array.isArray(msg.patrols)) return;
    const pid = msg.peerId;
    if (msg.patrols.length === 0) { this._clearRemotePoliceForPeer(pid); return; }
    let arr = this.remotePolicePatrols.get(pid) || [];
    const seen = new Set();
    for (const d of msg.patrols) {
      seen.add(d.id);
      let entry = arr.find((x) => x.id === d.id);
      if (!entry || entry.tier !== d.t) {
        if (entry && entry.rig && entry.rig.root) { this.scene.remove(entry.rig.root); if (this._disposeObject3D) this._disposeObject3D(entry.rig.root); }
        const built = this._buildMilitiaPatrolRig(d.t || "jimny");
        this.scene.add(built.rig.root);
        const wCnt = (built.spec && built.spec.wheels) ? built.spec.wheels.length : 4;
        const fresh = {
          id: d.id, tier: d.t || "jimny", isHeavy: d.t === "btr80", isTank: d.t === "t72",
          rig: built.rig, spec: built.spec, matLightB: built.matLightB, matLightR: built.matLightR,
          gx: d.x, gy: d.y, gz: d.z, tx: d.x, ty: d.y, tz: d.z,
          yaw: d.yw || 0, pitch: d.pt || 0, roll: d.rl || 0, spd: d.sp || 0,
          turretYaw: d.ty || 0, gunPitch: d.gp || 0, dead: !!d.dd,
          wheelSpin: 0, wheelOffsets: new Array(wCnt).fill(-0.22), wheelSpins: new Array(wCnt).fill(0),
          lastSeen: performance.now()
        };
        if (entry) arr[arr.indexOf(entry)] = fresh; else arr.push(fresh);
      } else {
        entry.tx = d.x; entry.ty = d.y; entry.tz = d.z;
        entry.yaw = d.yw || 0; entry.pitch = d.pt || 0; entry.roll = d.rl || 0;
        entry.spd = d.sp || 0; entry.turretYaw = d.ty || 0; entry.gunPitch = d.gp || 0;
        entry.dead = !!d.dd; entry.lastSeen = performance.now();
      }
    }
    for (let i = arr.length - 1; i >= 0; i--) {
      if (!seen.has(arr[i].id)) {
        if (arr[i].rig && arr[i].rig.root) { this.scene.remove(arr[i].rig.root); if (this._disposeObject3D) this._disposeObject3D(arr[i].rig.root); }
        arr.splice(i, 1);
      }
    }
    this.remotePolicePatrols.set(pid, arr);
  }

  _updateRemotePolicePatrols(dt) {
    if (!this.remotePolicePatrols || this.remotePolicePatrols.size === 0) return;
    const nowMs = performance.now();
    const blinkPhase = Math.floor(nowMs / 155) % 2;
    const fLerp = Math.min(1, dt * 10);
    for (const [pid, arr] of Array.from(this.remotePolicePatrols.entries())) {
      for (let i = arr.length - 1; i >= 0; i--) {
        const p = arr[i];
        if (nowMs - (p.lastSeen || 0) > 6500) {
          if (p.rig && p.rig.root) { this.scene.remove(p.rig.root); if (this._disposeObject3D) this._disposeObject3D(p.rig.root); }
          arr.splice(i, 1);
          continue;
        }
        p.gx += (p.tx - p.gx) * fLerp;
        p.gy += (p.ty - p.gy) * fLerp;
        p.gz += (p.tz - p.gz) * fLerp;
        p.wheelSpin += (p.spd / 0.44) * dt;
        for (let wi = 0; wi < p.wheelSpins.length; wi++) p.wheelSpins[wi] = p.wheelSpin;
        if (p.rig) {
          this.world.toLocal(p.gx, p.gy + (p.isTank ? 0.65 : (p.isHeavy ? 0.62 : 0.56)), p.gz, p.rig.root.position);
          p.rig.root.rotation.order = "YXZ";
          p.rig.root.rotation.set(p.pitch, p.yaw, p.roll);
          if (p.rig.updateVisuals) {
            p.rig.updateVisuals(dt, {
              wheelOffsets: p.wheelOffsets, wheelSpins: p.wheelSpins, blownTires: [], steerAngle: 0,
              camberDeg: 0, toeDeg: 0, headlights: true, glassHp: 100, lightbar: false, hasLightbar: false,
              headlightL: 100, headlightR: 100, wipersOn: false, inCockpitCam: false, isEmpty: false,
              hasPassenger: true, passengerCount: 1, hasBtrTurret: p.isHeavy || p.isTank, turretYaw: p.turretYaw, gunPitch: p.gunPitch,
              braking: false, reversing: false, hazards: false, hoodOpen: false, smokeLevel: p.dead ? 1.0 : 0,
              dirtLevel: 0.2, snowLevel: 0, backfireTimer: 0, cargoTilt: 0, rideHeight: 0,
              thermalMode: this.thermalMode || 0, coolantTemp: 88, egtTemp: 380, barrelHeat: 0, speedKmh: p.spd * 3.6
            });
          }
          if (p.matLightB && p.matLightR) {
            p.matLightB.color.setHex(blinkPhase === 0 ? 0x1ea8ff : 0x091d3b);
            p.matLightR.color.setHex(blinkPhase === 1 ? 0xff1e38 : 0x3b0a12);
          }
        }
      }
      if (arr.length === 0) this.remotePolicePatrols.delete(pid);
    }
  }

  _updateWantedAndPatrols(dt, focusGx, focusGy, focusGz) {
    if (this.wantedStars <= 0) {
      this._pursuitIntel = null;
      return;
    }
    const inPlane = !!(this.planes && this.planes.activePlane);
    const inBoat  = !!(this.boats && this.boats.activeBoat);
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

    // ADAPTIVE POLICE COMMANDER INTEL: Learns suspect's live tactics (brake-checks, off-roading, ramming, high-speed, juke bias)!
    if (!this._pursuitIntel) {
      this._pursuitIntel = {
        brakeChecks: 0, antiBrakeCheck: false,
        ramCount: 0, antiRam: false,
        offroadSec: 0, offroadMode: false,
        highSpeedSec: 0, interceptAhead: false,
        jukeBias: 0, prevPlayerSpd: 0, prevPlayerYaw: 0,
        radioCd: 0
      };
    }
    const intel = this._pursuitIntel;
    // Silent adaptation — player infers police counter-tactics purely from their behavior on the road!
    const announceAdapt = () => {};
    if (!this.onFoot && !inPlane && !inBoat && this.vehicle) {
      const curSpdMs = Math.hypot(this.vehicle.vel.x || 0, this.vehicle.vel.z || 0);
      const curKmh = curSpdMs * 3.6;
      // 1. Detect heavy vehicle / aggressive rammer immediately
      if (!intel.antiRam && this.vehicle.spec && (this.vehicle.spec.massKg || 1500) > 3800) {
        intel.antiRam = true;
        announceAdapt("📻 DISPATCH: Suspect in heavy armored/freight rig — DO NOT close-ram! Standoff & target tires!");
      }
      // 2. Detect sudden brake-checking when police are close behind
      if ((intel.prevPlayerSpd - curSpdMs) > 10.5 && curSpdMs < 18 && this.militiaPatrols.some((p) => !p.dead && Math.hypot(p.gx - focusGx, p.gz - focusGz) < 34)) {
        intel.brakeChecks++;
        if (intel.brakeChecks >= 2 && !intel.antiBrakeCheck) {
          intel.antiBrakeCheck = true;
          announceAdapt("📻 DISPATCH: Suspect brake-checking pursuers! Widening flanks & holding 16m rear buffer!");
        }
      }
      intel.prevPlayerSpd += (curSpdMs - intel.prevPlayerSpd) * Math.min(1, dt * 4.0);
      // 3. Detect off-road flight
      const surf = this.vehicle.currentSurface || "asphalt";
      const isOffroad = (surf !== "asphalt" && surf !== "race_tarmac");
      intel.offroadSec = isOffroad ? (intel.offroadSec + dt) : Math.max(0, intel.offroadSec - dt * 0.5);
      if (intel.offroadSec > 8.0 && !intel.offroadMode) {
        intel.offroadMode = true;
        announceAdapt("📻 DISPATCH: Suspect fled off-road! Re-tasking 4x4 Jimny & BTR-80 interceptors!");
      }
      // 4. Detect sustained high-speed highway runner
      intel.highSpeedSec = (curKmh > 175) ? (intel.highSpeedSec + dt) : Math.max(0, intel.highSpeedSec - dt * 0.4);
      if (intel.highSpeedSec > 7.0 && !intel.interceptAhead) {
        intel.interceptAhead = true;
        announceAdapt("📻 DISPATCH: High-speed runner (>175 km/h)! Units cutting ahead to ambush & block!");
      }
      // 5. Learn player's preferred juke side (Left vs Right) when police are close
      const curYaw = Math.atan2(this.vehicle.vel.x || 0, this.vehicle.vel.z || 1);
      if (curSpdMs > 10) {
        let dPY = curYaw - intel.prevPlayerYaw;
        while (dPY > Math.PI) dPY -= Math.PI * 2;
        while (dPY < -Math.PI) dPY += Math.PI * 2;
        if (Math.abs(dPY) > 0.03) intel.jukeBias = Math.max(-1, Math.min(1, intel.jukeBias * 0.96 + Math.sign(dPY) * 0.14));
      }
      intel.prevPlayerYaw = curYaw;
    }

    // 1. Spawn up to 1–4 pursuing units (adaptive squad scales slightly harder when suspect is evasive!)
    const maxPatrols = Math.min(4, Math.ceil(this.wantedStars * 0.8));
    const alivePatrols = this.militiaPatrols.filter((p) => !p.dead);
    if (!inPlane && !inBoat && alivePatrols.length < maxPatrols && Math.random() < dt * 0.45) {
      this._spawnMilitiaPatrol(focusGx, focusGz);
    }
    // Spawn 3★+ Police Roadblocks (with 4★+ Spike Strips!) ahead of moving vehicle
    if (this.wantedStars >= 3 && !this.onFoot && !inPlane && !inBoat && this.vehicle && (this.vehicle.speedKmh || 0) > 35 && this.policeRoadblocks.length < 1 && Math.random() < dt * 0.14) {
      const fwdV = this._tmpLoopV1.set(0, 0, 1).applyQuaternion(this.vehicle.quat);
      this._spawnPoliceRoadblock(focusGx, focusGz, Math.atan2(fwdV.x, fwdV.z));
    }

    // Update roadblocks (lights, spike-strip tire pop & cleanup when far behind)
    const blinkPhase = Math.floor(performance.now() / 155) % 2;
    for (let ri = this.policeRoadblocks.length - 1; ri >= 0; ri--) {
      const rb = this.policeRoadblocks[ri];
      const dRb = Math.hypot(rb.gx - focusGx, rb.gz - focusGz);
      if (dRb > 680) {
        if (rb.lights) {
          for (const lc of rb.lights) {
            if (lc && lc.rig && lc.rig.root) {
              if (rb.group) rb.group.remove(lc.rig.root);
              this.scene.add(lc.rig.root);
              this._releasePoliceRig("jimny", lc);
            }
          }
        }
        if (rb.group) { this.scene.remove(rb.group); if (this._disposeObject3D) this._disposeObject3D(rb.group); }
        this.policeRoadblocks.splice(ri, 1);
        continue;
      }
      if (rb.group) this.world.toLocal(rb.gx, rb.gy, rb.gz, rb.group.position);
      for (const lc of rb.lights) {
        if (lc.matLightB && lc.matLightR) {
          lc.matLightB.color.setHex(blinkPhase === 0 ? 0x1ea8ff : 0x091d3b);
          lc.matLightR.color.setHex(blinkPhase === 1 ? 0xff1e38 : 0x3b0a12);
        }
      }
      if (rb.hasSpikes && !rb.spikesUsed && !this.onFoot && !inPlane && !inBoat && this.vehicle && !this.vehicle.spec.isTracked && dRb < 4.2) {
        rb.spikesUsed = true;
        if (!this.vehicle.vState.blownTires) this.vehicle.vState.blownTires = this.vehicle.spec.wheels.map(() => false);
        this.vehicle.vState.blownTires[0] = true;
        if (this.vehicle.vState.blownTires.length > 1) this.vehicle.vState.blownTires[1] = true;
        if (this.audio && this.audio.playTirePop) this.audio.playTirePop();
        this.ui.toast("🛞 HIT MILITSIYA SPIKE STRIP! Front tires shredded!", true);
      }
    }

    // 2. Realistic driving physics, terrain slope alignment, PIT flanking & live BTR-80 / T-72B combat!
    let closestDist = 9999;
    const tgtVx = (!this.onFoot && !inPlane && !inBoat && this.vehicle) ? (this.vehicle.vel.x || 0) : 0;
    const tgtVz = (!this.onFoot && !inPlane && !inBoat && this.vehicle) ? (this.vehicle.vel.z || 0) : 0;

    for (let i = this.militiaPatrols.length - 1; i >= 0; i--) {
      const p = this.militiaPatrols[i];
      const rootObj = p.rig ? p.rig.root : null;
      if (p.dead) {
        p.deadTimer -= dt;
        p.spd *= Math.exp(-3.5 * dt);
        if (this.particles && Math.random() < dt * 9) {
          this.particles.emitRGB(p.gx, p.gy + 1.4, p.gz, (Math.random() - 0.5) * 1.4, 4.2, (Math.random() - 0.5) * 1.4, 0.22, 0.22, 0.22, 0.65, 1.4, 1.3);
        }
        if (p.deadTimer <= 0) {
          if (p._built) this._releasePoliceRig(p.tier || "jimny", p._built);
          else if (rootObj) { this.scene.remove(rootObj); if (this._disposeObject3D) this._disposeObject3D(rootObj); }
          this.militiaPatrols.splice(i, 1);
        }
        continue;
      }

      const rawDx = focusGx - p.gx, rawDz = focusGz - p.gz;
      const dist = Math.hypot(rawDx, rawDz);
      if (dist > 780) {
        if (p._built) this._releasePoliceRig(p.tier || "jimny", p._built);
        else if (rootObj) { this.scene.remove(rootObj); if (this._disposeObject3D) this._disposeObject3D(rootObj); }
        this.militiaPatrols.splice(i, 1);
        continue;
      }
      if (dist < closestDist) closestDist = dist;

      // ADAPTIVE SQUAD-COMMANDER TACTICS (Dynamically adapts roles & counters brake-checks, ramming, high-speed & juke bias!)
      const isLambo = (p.tier === "toroferro_v12");
      const tgtSpdNow = Math.hypot(tgtVx, tgtVz);
      const tgtUx = tgtSpdNow > 1.5 ? (tgtVx / tgtSpdNow) : (rawDx / Math.max(1, dist));
      const tgtUz = tgtSpdNow > 1.5 ? (tgtVz / tgtSpdNow) : (rawDz / Math.max(1, dist));
      const tgtRx = -tgtUz, tgtRz = tgtUx;
      // Dynamic role based on relative position (unit ahead becomes Rolling Blocker; trailing units PIT or Flank!)
      const relAlong = (p.gx - focusGx) * tgtUx + (p.gz - focusGz) * tgtUz;
      const role = (relAlong > 8 && dist < 85) ? 2 : ((p.id || i) % 2);
      const leadScale = (intel && intel.interceptAhead) ? 2.25 : 1.35;
      const leadT = Math.min(leadScale, dist / (isLambo ? 42 : 32));
      let goalX = focusGx + tgtVx * leadT;
      let goalZ = focusGz + tgtVz * leadT;
      const biasSide = (intel && Math.abs(intel.jukeBias) > 0.25) ? Math.sign(intel.jukeBias) : p.flankSide;
      if (!p.isHeavy && !p.isTank && dist < 68) {
        if (intel && intel.antiRam) {
          // Learned suspect is a rammer/heavy rig -> hold smart standoff flanking orbit & shoot tires!
          goalX += -tgtUx * 14.0 + tgtRx * (p.flankSide * 11.5);
          goalZ += -tgtUz * 14.0 + tgtRz * (p.flankSide * 11.5);
        } else if (role === 0) {
          // PIT Interceptor (or wide staggered rear flank if suspect has been brake-checking!)
          const backOff = (intel && intel.antiBrakeCheck) ? 14.5 : 4.2;
          const sideOff = (intel && intel.antiBrakeCheck) ? (p.flankSide * 6.5) : (biasSide * 2.5);
          goalX += -tgtUx * backOff + tgtRx * sideOff;
          goalZ += -tgtUz * backOff + tgtRz * sideOff;
        } else if (role === 1) {
          // Escape-Cut Flanker: preemptively shades toward player's learned favorite juke side!
          goalX += tgtUx * 3.5 + tgtRx * (biasSide * 4.4);
          goalZ += tgtUz * 3.5 + tgtRz * (biasSide * 4.4);
        } else {
          // Front Rolling Block / Cut-Off: pulls ahead in player's lane & forces deceleration!
          goalX += tgtUx * 16.0 + tgtRx * (biasSide * 2.2);
          goalZ += tgtUz * 16.0 + tgtRz * (biasSide * 2.2);
        }
      }

      // ACTIVE FORWARD OBSTACLE-AVOIDANCE WHISKER STEERING (Weaves around trees, boulders & civilian cars!)
      const fxPre = Math.sin(p.yaw), fzPre = Math.cos(p.yaw);
      const rxPre = -fzPre, rzPre = fxPre;
      const scanDist = Math.max(10, Math.min(30, Math.abs(p.spd) * 0.65));
      let avoidSteer = 0;
      if (!p.isTank && dist < 420 && this.world && this.world.activeColliders) {
        const colsA = this.world.activeColliders;
        for (let ci = 0; ci < colsA.length; ci++) {
          const ob = colsA[ci];
          const ox = ob.x - p.gx, oz = ob.z - p.gz;
          if (Math.abs(ox) > scanDist || Math.abs(oz) > scanDist) continue;
          const fwdD = ox * fxPre + oz * fzPre;
          if (fwdD <= 1.0 || fwdD > scanDist) continue;
          const latD = ox * rxPre + oz * rzPre;
          const clearW = (ob.r || 0.9) + 2.4;
          if (Math.abs(latD) < clearW) {
            const urgency = (1.0 - fwdD / scanDist) * 1.4;
            avoidSteer += (latD >= 0 ? -1 : 1) * urgency;
          }
        }
      }
      if (!p.isTank && this.entities && this.entities.npcTraffic) {
        const trA = this.entities.npcTraffic;
        for (let ti = 0; ti < trA.length; ti++) {
          const nc = trA[ti];
          if (!nc || !nc.active) continue;
          const ox = nc.gx - p.gx, oz = nc.gz - p.gz;
          const fwdD = ox * fxPre + oz * fzPre;
          if (fwdD <= 2.0 || fwdD > scanDist) continue;
          const latD = ox * rxPre + oz * rzPre;
          if (Math.abs(latD) < 3.4) {
            avoidSteer += (latD >= 0 ? -1 : 1) * (1.0 - fwdD / scanDist) * 1.25;
          }
        }
      }
      avoidSteer = Math.max(-1.15, Math.min(1.15, avoidSteer));

      const gDx = goalX - p.gx, gDz = goalZ - p.gz;
      const desYaw = Math.atan2(gDx, gDz) + avoidSteer;
      let dy = desYaw - p.yaw;
      while (dy > Math.PI) dy -= Math.PI * 2;
      while (dy < -Math.PI) dy += Math.PI * 2;

      // Smart Unstuck Reverse Recovery if pinned against a rock/tree/building!
      if (p.reverseTimer > 0) {
        p.reverseTimer = Math.max(0, p.reverseTimer - dt);
        p.spd = -9.5;
        p.yaw += (p.flankSide || 1) * 1.9 * dt;
        p.steerAngle = (p.flankSide || 1) * -0.5;
      } else if (Math.abs(p.spinVel || 0) > 0.08) {
        p.yaw += p.spinVel * dt;
        p.spinVel *= Math.max(0, 1 - dt * 3.2);
      } else {
        p.spinVel = 0;
        const baseTurn = p.isTank ? 1.05 : (p.isHeavy ? 1.35 : (isLambo ? 2.35 : 2.10));
        const speedTurnDamp = p.isTank ? 1.0 : (1.0 / (1.0 + Math.abs(p.spd) * 0.034));
        const maxTurnRate = baseTurn * speedTurnDamp;
        const turnAmt = Math.max(-maxTurnRate * dt, Math.min(maxTurnRate * dt, dy));
        p.steerAngle = Math.max(-0.55, Math.min(0.55, dy * 0.9));
        if (p.spd > 0.6 || p.isTank) p.yaw += turnAmt * (p.isTank ? 1.0 : Math.min(1.0, p.spd / 4.0));
      }

      // High-adrenaline per-tier speed & blistering V12 supercar acceleration!
      const tierCapSpd = p.isTank ? 22.0 : (p.isHeavy ? 29.0 : (isLambo ? 74.0 : 42.0));
      const effMaxSpd = Math.min(p.maxSpd || tierCapSpd, tierCapSpd);
      const standOff = (intel && intel.antiRam && !p.isHeavy && !p.isTank) ? 20.0 : (p.isTank ? 36.0 : (p.isHeavy ? 22.0 : (role === 2 ? 3.5 : 5.5)));
      const desiredSpd = dist < standOff
        ? Math.min(effMaxSpd, Math.max(14, tgtSpdNow * (role === 0 ? 1.08 : 1.00)))
        : Math.min(effMaxSpd, 18 + (dist - standOff) * 0.68 + this.wantedStars * 2.5);
      const sharpTurnSlow = Math.max(0.42, 1.0 - Math.abs(dy) * 0.42);
      const tgtSpd = (p.reverseTimer > 0) ? -9.5 : (desiredSpd * sharpTurnSlow);
      const braking = (tgtSpd < p.spd - 2.0 && p.reverseTimer <= 0);
      const accelMs2 = braking ? 26.0 : (p.isTank ? 8.0 : (p.isHeavy ? 11.5 : (isLambo ? 24.5 : 15.0)));
      if (p.reverseTimer <= 0) {
        if (p.spd < tgtSpd) p.spd = Math.min(tgtSpd, p.spd + accelMs2 * dt);
        else p.spd = Math.max(tgtSpd, p.spd - accelMs2 * dt);
      }

      // Visual smoke when police unit is damaged (<45% HP) so takedowns feel earned!
      if (this.particles && p.maxHp && p.hp < p.maxHp * 0.45 && Math.random() < dt * 7) {
        const dark = p.hp < p.maxHp * 0.22 ? 0.18 : 0.72;
        this.particles.emitRGB(p.gx, p.gy + 1.05, p.gz, (Math.random() - 0.5) * 0.8, 2.4, (Math.random() - 0.5) * 0.8, dark, dark, dark, 0.48, 0.9, 0.9);
      }

      // Finite lateral tire grip (velocity inertia): fast Lambos launch hard AND slide wide / overshoot sharp jukes!
      const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
      const desVx = fx * p.spd, desVz = fz * p.spd;
      const gripRate = p.isTank ? 8.0 : (p.isHeavy ? 4.2 : (Math.abs(p.spinVel || 0) > 0.2 ? 1.4 : (isLambo ? 3.1 : 3.3)));
      const gripAlpha = Math.min(1, dt * gripRate);
      p.vx = (p.vx || 0) + (desVx - (p.vx || 0)) * gripAlpha;
      p.vz = (p.vz || 0) + (desVz - (p.vz || 0)) * gripAlpha;

      // Real Hard Police-vs-Police Collisions (cops slamming into each other take damage, spin out & spark!)
      let sepX = 0, sepZ = 0;
      const myRad = (p.isTank || p.isHeavy) ? 3.8 : 2.35;
      for (let j = 0; j < this.militiaPatrols.length; j++) {
        if (j === i) continue;
        const o = this.militiaPatrols[j];
        if (!o || o.dead) continue;
        const ox = p.gx - o.gx, oz = p.gz - o.gz;
        const od = Math.hypot(ox, oz);
        const minSep = myRad + ((o.isTank || o.isHeavy) ? 3.8 : 2.35);
        if (od < minSep && od > 0.01) {
          const nxP = ox / od, nzP = oz / od;
          const push = (minSep - od) * 0.60;
          sepX += nxP * push;
          sepZ += nzP * push;
          const relCopSpd = Math.hypot((p.vx || 0) - (o.vx || 0), (p.vz || 0) - (o.vz || 0));
          if (relCopSpd > 8.0 && !(p._copHitCd > 0)) {
            p._copHitCd = 0.75; o._copHitCd = 0.75;
            p.hp -= relCopSpd * 1.45;
            o.hp -= relCopSpd * 1.45;
            p.vx += nxP * Math.min(12, relCopSpd * 0.45);
            p.vz += nzP * Math.min(12, relCopSpd * 0.45);
            o.vx -= nxP * Math.min(12, relCopSpd * 0.45);
            o.vz -= nzP * Math.min(12, relCopSpd * 0.45);
            p.spinVel = (Math.random() < 0.5 ? 1 : -1) * Math.min(4.2, relCopSpd * 0.16);
            o.spinVel = -p.spinVel;
            p.spd = Math.max(8, p.spd * 0.62);
            o.spd = Math.max(8, o.spd * 0.62);
            if (this.particles) this.particles.emitCrashBurst((p.gx + o.gx) * 0.5, p.gy + 1.0, (p.gz + o.gz) * 0.5, 0.95, "rock", this.weather ? this.weather.weather : "clear");
            if (this.audio && this.audio.playCrash && dist < 90) {
              this.audio.playCrash(Math.min(0.85, relCopSpd / 28), "npc", { isPolice: true, isHeavy: !!(p.isHeavy || p.isTank), distAtten: Math.max(0.15, 1.0 - dist / 90) });
            }
          } else if ((o.gx - p.gx) * fx + (o.gz - p.gz) * fz > 0.5) {
            p.spd *= 0.90;
          }
        }
      }
      if (p._copHitCd > 0) p._copHitCd = Math.max(0, p._copHitCd - dt);

      // Police-vs-Roadside Fences & Guardrails (police smash through fences with flying debris!)
      if (dist < 420 && this.world && this.world.activeFences && this.world.activeFences.length > 0) {
        const fList = this.world.activeFences;
        for (let fi = 0; fi < fList.length; fi++) {
          const fn = fList[fi];
          if (fn.broken) continue;
          const dxF = p.gx - fn.x, dzF = p.gz - fn.z;
          const broadF = 3.6;
          if (Math.abs(dxF) > broadF || Math.abs(dzF) > broadF) continue;
          if (Math.abs(p.gy - fn.y) > 2.4) continue;
          const pSpdF = Math.hypot(p.vx, p.vz);
          if (pSpdF > 3.5) {
            fn.broken = true;
            if (this.world.smashFence) this.world.smashFence(fn.id, p.vx, p.vz);
            p.vx *= fn.isMetal ? 0.84 : 0.94;
            p.vz *= fn.isMetal ? 0.84 : 0.94;
            p.spd *= fn.isMetal ? 0.86 : 0.95;
            if (fn.isMetal && !p.isTank) p.hp -= Math.min(18, pSpdF * 0.45);
            if (this.particles) this.particles.emitCrashBurst(fn.x, fn.y + 0.7, fn.z, 0.45, "gravel", this.weather ? this.weather.weather : "clear");
            if (this.audio && dist < 80) {
              if (fn.isMetal && this.audio.playImpact) this.audio.playImpact(0.45);
              else if (this.audio.playWoodSnap) this.audio.playWoodSnap();
            }
            break;
          }
        }
      }

      // Police-vs-Civilian NPC Traffic Collisions (baiting cops into traffic damages/slows them & spins the NPC!)
      if (this.entities && this.entities.npcTraffic && !p.isTank) {
        const traffic = this.entities.npcTraffic;
        for (let ti = 0; ti < traffic.length; ti++) {
          const nc = traffic[ti];
          if (!nc || !nc.active) continue;
          const dxN = p.gx - nc.gx, dzN = p.gz - nc.gz;
          const dN = Math.hypot(dxN, dzN);
          if (dN < 3.4 && dN > 0.01) {
            const pSpdNow = Math.hypot(p.vx, p.vz);
            const nxN = dxN / dN, nzN = dzN / dN;
            sepX += nxN * (3.4 - dN) * 0.6;
            sepZ += nzN * (3.4 - dN) * 0.6;
            if (pSpdNow > 10 && !(p._obsHitCd > 0)) {
              p._obsHitCd = 0.85;
              p.hp -= Math.max(14, (pSpdNow - 8) * 1.4);
              p.spd *= 0.48; p.vx *= 0.45; p.vz *= 0.45;
              p.spinVel = (Math.random() < 0.5 ? 1 : -1) * Math.min(3.8, pSpdNow * 0.14);
              // Spin out the civilian NPC car too!
              nc.knockVx = -nxN * Math.min(20, pSpdNow * 0.72);
              nc.knockVz = -nzN * Math.min(20, pSpdNow * 0.72);
              nc.spinVel = (Math.random() < 0.5 ? 1 : -1) * Math.min(6.5, pSpdNow * 0.22);
              nc.wreckTimer = Math.max(nc.wreckTimer || 0, 5.5);
              if (this.particles) this.particles.emitCrashBurst(nc.gx, nc.gy + 1.0, nc.gz, 1.0, "rock", this.weather ? this.weather.weather : "clear");
              if (this.audio && this.audio.playCrash && dist < 85) {
                this.audio.playCrash(Math.min(0.85, pSpdNow / 28), "npc", { isPolice: true, distAtten: Math.max(0.15, 1.0 - dist / 85) });
              }
            }
          }
        }
      }

      // Police-vs-Tree & Boulder Collisions (lure speeding cops into trees/rocks to wreck them!)
      if (p._obsHitCd > 0) p._obsHitCd = Math.max(0, p._obsHitCd - dt);
      if (dist < 420 && this.world && this.world.activeColliders && !p.isTank && !(p._obsHitCd > 0)) {
        const cols = this.world.activeColliders;
        for (let ci = 0; ci < cols.length; ci++) {
          const ob = cols[ci];
          const dxO = p.gx - ob.x, dzO = p.gz - ob.z;
          const hitR = (ob.r || 0.8) + 1.45;
          if (dxO * dxO + dzO * dzO < hitR * hitR) {
            const pSpdNow = Math.hypot(p.vx, p.vz);
            const dO = Math.hypot(dxO, dzO) || 1;
            sepX += (dxO / dO) * (hitR - dO + 0.35);
            sepZ += (dzO / dO) * (hitR - dO + 0.35);
            if (pSpdNow > 10.5) {
              p._obsHitCd = 0.90;
              p.hp -= Math.max(18, (pSpdNow - 8) * 1.9);
              p.spd *= 0.35; p.vx *= 0.30; p.vz *= 0.30;
              p.spinVel = (Math.random() < 0.5 ? 1 : -1) * Math.min(4.5, pSpdNow * 0.16);
              p.reverseTimer = 0.95;
              if (this.particles) this.particles.emitCrashBurst(p.gx, p.gy + 1.0, p.gz, 1.1, "rock", this.weather ? this.weather.weather : "clear");
              if (this.audio && this.audio.playCrash && dist < 95) {
                this.audio.playCrash(Math.min(0.9, pSpdNow / 26), "npc", { isPolice: true, distAtten: Math.max(0.15, 1.0 - dist / 95) });
              }
            }
            break;
          }
        }
      }
      if (p.hp <= 0) {
        this._damageMilitiaPatrolsAt(p.gx, p.gy, p.gz, 3.0, 999);
        continue;
      }

      // Sample terrain WITH bridges enabled (`true`) so police drive cleanly OVER bridges!
      const nx = p.gx + p.vx * dt + sepX;
      const nz = p.gz + p.vz * dt + sepZ;
      const nInfo = this.world.getTerrainInfo(nx, nz, true);
      const nTerr = nInfo.height;
      if (p.isHeavy || nInfo.onBridge || nTerr > seaL + 0.35) {
        p.gx = nx; p.gz = nz;
        p.gy = p.isHeavy ? Math.max(seaL + 0.15, nTerr) : nTerr;
      } else {
        p.spd *= 0.4; p.vx *= 0.35; p.vz *= 0.35;
        p.yaw += 1.8 * dt * p.flankSide;
      }
      // Solid Building Wall Collision for Police Patrols (no driving through buildings!)
      if (this.world && this.world.resolveBuildingCollision) {
        const bRad = (p.isTank || p.isHeavy) ? 2.65 : 1.75;
        const bHit = this.world.resolveBuildingCollision(p.gx, p.gz, p.gy, bRad, 3.2);
        if (bHit.hit) {
          p.gx = bHit.x; p.gz = bHit.z;
          const into = p.vx * bHit.nx + p.vz * bHit.nz;
          if (into < 0) {
            p.vx -= bHit.nx * into * 1.15;
            p.vz -= bHit.nz * into * 1.15;
            const hitSpd = -into;
            if (hitSpd > 9.0 && !(p._obsHitCd > 0)) {
              p._obsHitCd = 0.85;
              if (!p.isTank) p.hp -= Math.max(12, (hitSpd - 7) * 1.5);
              p.spd *= 0.35;
              p.reverseTimer = 0.85;
              if (this.particles) this.particles.emitCrashBurst(p.gx, p.gy + 1.0, p.gz, 0.9, "rock", this.weather ? this.weather.weather : "clear");
              if (this.audio && this.audio.playCrash && dist < 95) {
                this.audio.playCrash(Math.min(0.85, hitSpd / 28), "npc", { isPolice: true, distAtten: Math.max(0.15, 1.0 - dist / 95) });
              }
            } else {
              p.spd *= 0.72;
            }
          }
        }
      }

      const hLen = (p.isHeavy || p.isTank) ? 2.6 : 1.35;
      const hWid = (p.isHeavy || p.isTank) ? 1.25 : 0.82;
      // v20.0 PERF: Sample 4-point terrain slope at 20Hz ONLY when within 320m (skips off-chunk analytical queries!)
      p.slopeTick = ((p.slopeTick || 0) + 1) % 3;
      if (p.slopeTick === 0 && dist < 320) {
        const rxS = Math.cos(p.yaw), rzS = -Math.sin(p.yaw);
        const hFwd  = Math.max(seaL, this.world.getTerrainInfo(p.gx + fx * hLen, p.gz + fz * hLen, true).height);
        const hRear = Math.max(seaL, this.world.getTerrainInfo(p.gx - fx * hLen, p.gz - fz * hLen, true).height);
        const hLft  = Math.max(seaL, this.world.getTerrainInfo(p.gx + rxS * hWid, p.gz + rzS * hWid, true).height);
        const hRgt  = Math.max(seaL, this.world.getTerrainInfo(p.gx - rxS * hWid, p.gz - rzS * hWid, true).height);
        p.desPitch = Math.max(-0.48, Math.min(0.48, -Math.atan2(hFwd - hRear, hLen * 2)));
        p.desRoll  = Math.max(-0.42, Math.min(0.42,  Math.atan2(hLft - hRgt, hWid * 2)));
      } else if (dist >= 320) {
        p.desPitch = 0; p.desRoll = 0;
      }
      p.pitch += ((p.desPitch || 0) - p.pitch) * Math.min(1, dt * 8);
      p.roll  += ((p.desRoll  || 0) - p.roll)  * Math.min(1, dt * 8);

      const colRad = p.isTank ? 5.8 : (p.isHeavy ? 5.0 : 3.4);
      if (p._ramCd > 0) p._ramCd = Math.max(0, p._ramCd - dt);
      if (!this.onFoot && !inPlane && !inBoat && this.vehicle && dist < colRad && Math.abs(p.gy - focusGy) < 3.2) {
        const pushX = rawDx / Math.max(0.5, dist), pushZ = rawDz / Math.max(0.5, dist);
        const relSpd = Math.hypot(tgtVx - p.vx, tgtVz - p.vz);
        if (relSpd > 6.5 && !(p._ramCd > 0)) {
          p._ramCd = 0.75;
          // Realistic glancing vs heavy T-bone damage (cops no longer die from a tiny poke!)
          const closingDot = Math.abs(((tgtVx - p.vx) * pushX + (tgtVz - p.vz) * pushZ) / Math.max(1, relSpd));
          const copDmg = relSpd < 14 ? (8 + relSpd * 0.5) : (16 + (relSpd - 14) * 2.2 * (0.45 + 0.55 * closingDot));
          this._damageMilitiaPatrolsAt(p.gx, p.gy, p.gz, 4.5, copDmg);
          if (intel && relSpd > 15.5) {
            intel.ramCount++;
            if (intel.ramCount >= 2 && !intel.antiRam) {
              intel.antiRam = true;
              announceAdapt("📻 DISPATCH: Suspect aggressively ramming units! Holding standoff & shooting tires!");
            }
          }
          const vsP = this.vehicle.vState;
          if (vsP) {
            const bullMult = (vsP.upgrades && vsP.upgrades.bullbar) ? 0.45 : 1.0;
            const dmgScale = (p.isTank ? 1.8 : (p.isHeavy ? 1.25 : 0.85)) * bullMult;
            if (vsP.health) vsP.health.chassis = Math.max(5, (vsP.health.chassis ?? 100) - relSpd * 0.48 * dmgScale);
            if (vsP.parts && vsP.parts.radiator) vsP.parts.radiator.hp = Math.max(5, vsP.parts.radiator.hp - relSpd * 0.25 * dmgScale);
            if (vsP.parts && vsP.parts.shockRL) vsP.parts.shockRL.hp = Math.max(10, vsP.parts.shockRL.hp - relSpd * 0.35 * dmgScale);
            if (vsP.parts && vsP.parts.shockRR) vsP.parts.shockRR.hp = Math.max(10, vsP.parts.shockRR.hp - relSpd * 0.35 * dmgScale);
          }
          // Authentic PIT-maneuver yaw impulse trying to spin the player out + police car fishtails (NEVER freezes!)
          const sideSign = ((p.gx - focusGx) * tgtRx + (p.gz - focusGz) * tgtRz) >= 0 ? 1 : -1;
          if (this.vehicle.angVel) {
            this.vehicle.angVel.y += sideSign * Math.min(2.4, relSpd * 0.085) * (p.isTank ? 1.5 : 1.0);
          }
          if (!p.isTank) {
            p.vx -= pushX * Math.min(16, relSpd * 0.55);
            p.vz -= pushZ * Math.min(16, relSpd * 0.55);
            p.spinVel = -sideSign * Math.min(4.8, relSpd * 0.16);
            p.spd = Math.max(10, Math.hypot(p.vx, p.vz) * 0.72);
          }
          if (this.audio && this.audio.playCrash) {
            this.audio.playCrash(Math.min(1.0, Math.max(0.32, relSpd * 0.048)), "npc", { isPolice: true, isHeavy: !!(p.isHeavy || p.isTank) });
          }
          if (this.particles) this.particles.emitCrashBurst((p.gx + focusGx) * 0.5, focusGy + 1.0, (p.gz + focusGz) * 0.5, 0.9, "rock", this.weather ? this.weather.weather : "clear");
        }
        const pushF = p.isTank ? 18.0 : (p.isHeavy ? 12.0 : 8.5);
        this.vehicle.vel.x += pushX * pushF * dt;
        this.vehicle.vel.z += pushZ * pushF * dt;
        const sep = (colRad - dist) * 0.58;
        p.gx -= pushX * sep; p.gz -= pushZ * sep;
      }

      // LIVE BTR-80 14.5mm KPVT & 5★ T-72B 125mm CANNON + OFFICER TIRE-TARGETING GUNFIRE!
      const aimWorldYaw = Math.atan2(rawDx, rawDz);
      let relTurYaw = aimWorldYaw - p.yaw;
      while (relTurYaw > Math.PI) relTurYaw -= Math.PI * 2;
      while (relTurYaw < -Math.PI) relTurYaw += Math.PI * 2;
      let tDiff = relTurYaw - p.turretYaw;
      while (tDiff > Math.PI) tDiff -= Math.PI * 2;
      while (tDiff < -Math.PI) tDiff += Math.PI * 2;
      p.turretYaw += Math.max(-(p.isTank ? 1.2 : 1.8) * dt, Math.min((p.isTank ? 1.2 : 1.8) * dt, tDiff));
      const dElev = Math.atan2((focusGy + 1.1) - (p.gy + 2.35), Math.max(4, dist));
      p.gunPitch = Math.max(-0.12, Math.min(0.45, dElev));

      p.fireCd -= dt;
      const canShoot = !this.playerDead && ((p.isTank && dist < 195 && Math.abs(tDiff) < 0.22) || (p.isHeavy && dist < 145 && Math.abs(tDiff) < 0.25) || (!p.isHeavy && !p.isTank && this.wantedStars >= 2 && dist < 56));
      if (canShoot && p.fireCd <= 0) {
        if (p.isTank) {
          p.fireCd = 4.4 + Math.random() * 1.4;
        } else if (p.isHeavy) {
          if (p.burstLeft <= 0) p.burstLeft = 3;
          p.burstLeft--;
          p.fireCd = p.burstLeft > 0 ? 0.16 : (1.50 + Math.random() * 0.8);
        } else {
          p.fireCd = 2.0 + Math.random() * 1.2;
          // At 2+ stars within 40m, officers actively aim for your rear tires to stop you!
          if (!this.onFoot && !inPlane && !inBoat && this.vehicle && dist < 40 && Math.random() < 0.26) {
            const vsT = this.vehicle.vState;
            if (vsT && Array.isArray(vsT.tiresHP) && vsT.tiresHP.length >= 4 && !this.vehicle.spec.isTracked) {
              const tIdx = Math.random() < 0.5 ? 2 : 3;
              vsT.tiresHP[tIdx] = Math.max(0, vsT.tiresHP[tIdx] - 34);
              if (vsT.tiresHP[tIdx] <= 0 && vsT.blownTires && !vsT.blownTires[tIdx]) {
                vsT.blownTires[tIdx] = true;
                if (this.audio && this.audio.playTirePop) this.audio.playTirePop();
                if (this.ui) this.ui.toast("🚔 POLICE SHOT OUT YOUR REAR TIRE!", true);
              }
            }
          }
        }
        const mOx = p.gx + Math.sin(aimWorldYaw) * (p.isTank ? 3.2 : (p.isHeavy ? 1.8 : 0.8));
        const mOy = p.gy + (p.isTank ? 2.25 : (p.isHeavy ? 2.42 : 1.55));
        const mOz = p.gz + Math.cos(aimWorldYaw) * (p.isTank ? 3.2 : (p.isHeavy ? 1.8 : 0.8));
        const spreadA = p.isTank ? 0.048 : (p.isHeavy ? 0.036 : 0.068);
        const aimTgtY = focusGy + (this.onFoot ? 1.02 : 1.15);
        const toX = focusGx - mOx, toY = aimTgtY - mOy, toZ = focusGz - mOz;
        const toL = Math.hypot(toX, toY, toZ) || 1;
        const dirX = toX / toL + (Math.random() - 0.5) * spreadA;
        const dirY = toY / toL + (Math.random() - 0.5) * spreadA * 0.5;
        const dirZ = toZ / toL + (Math.random() - 0.5) * spreadA;
        const dLen = Math.hypot(dirX, dirY, dirZ) || 1;
        const rxB = dirX / dLen, ryB = dirY / dLen, rzB = dirZ / dLen;
        const calB = p.isTank ? 125 : (p.isHeavy ? 14.5 : 9.0);
        const dmgB = p.isTank ? 72 : (p.isHeavy ? 28 : 14);

        let hitT = Math.min(220, dist + 14);
        let hitCar = null;
        let hitFootDirect = false;
        let footPerp = 999;

        if (!this.onFoot && !inPlane && !inBoat && this.vehicle && this._raycastLocalVehicle) {
          hitCar = this._raycastLocalVehicle(mOx, mOy, mOz, rxB, ryB, rzB, hitT);
          if (hitCar) hitT = hitCar.t;
        } else if (this.onFoot && !inPlane && !inBoat && !this.playerDead) {
          // EXACT RAY-TO-PLAYER-CYLINDER HIT & NEAR-MISS CHECK (Fixes HP not going down!)
          const vxF = this.playerFoot.x - mOx, vyF = (this.playerFoot.y + 1.0) - mOy, vzF = this.playerFoot.z - mOz;
          const projF = vxF * rxB + vyF * ryB + vzF * rzB;
          if (projF > 0.4 && projF < hitT) {
            const dxF = vxF - rxB * projF, dyF = vyF - ryB * projF, dzF = vzF - rzB * projF;
            footPerp = Math.hypot(dxF, dyF, dzF);
            const hitRadF = p.isTank ? 4.8 : (p.isHeavy ? 1.15 : 0.95);
            if (footPerp < hitRadF) {
              hitFootDirect = true;
              hitT = projF;
            }
          }
        }
        const hxB = mOx + rxB * hitT, hyB = mOy + ryB * hitT, hzB = mOz + rzB * hitT;
        if (this._spawnTracerBeam) this._spawnTracerBeam(mOx, mOy, mOz, hxB, hyB, hzB, p.isTank ? 0xff4500 : (p.isHeavy ? 0xff9f1c : 0xffe89e), p.isTank ? 0.14 : (p.isHeavy ? 0.055 : 0.028));
        if (p.isTank && this.audio && this.audio.playTank125mmBlast) this.audio.playTank125mmBlast(125, dist);
        else if (this.audio && this.audio.playRealisticGunshot) this.audio.playRealisticGunshot(calB, dist);
        else if (this.audio && this.audio.playKPVTShot) this.audio.playKPVTShot(calB, dist);
        if (p.isHeavy && p.rig && p.rig.triggerBtrFlash) p.rig.triggerBtrFlash();

        if (hitCar) {
          const resH = this._applyGunHitToLocalVehicle(hxB, hyB, hzB, rxB, ryB, rzB, dmgB, calB, hitCar, p.isTank ? "Spetsnaz T-72B 125mm" : (p.isHeavy ? "OMON BTR-80 14.5mm" : "Militsiya Cruiser"));
          if (p.isTank && this.particles) this.particles.emitCrashBurst(hxB, hyB + 0.5, hzB, 2.0, "rock", this.weather ? this.weather.weather : "clear");
          this.cameraShake = Math.max(this.cameraShake || 0, p.isTank ? 0.55 : (p.isHeavy ? 0.24 : 0.08));
          if (p.isTank) this.triggerShellShock(0.62, false);
          if (resH.crit && !this._btrWarnCd) {
            this._btrWarnCd = 2.5;
            this.ui.toast(`💥 ${p.isTank ? "SPETSNAZ T-72B 125mm" : (p.isHeavy ? "OMON BTR-80 14.5mm" : "MILITSIYA")} HIT YOUR RIG (${resH.tag})!`, true);
          }
        } else if (hitFootDirect) {
          if (p.isTank && this.particles) this.particles.emitCrashBurst(hxB, hyB + 0.4, hzB, 2.0, "rock", this.weather ? this.weather.weather : "clear");
          this.damageLocalPlayer(
            dmgB,
            p.isTank ? "Spetsnaz T-72B 125mm" : (p.isHeavy ? "OMON BTR-80 14.5mm" : "Militsiya Cruiser"),
            { x: rxB * (p.isTank ? 12 : 6), y: p.isTank ? 5.5 : 2.2, z: rzB * (p.isTank ? 12 : 6) }
          );
        } else {
          // Near-miss shell shock & tinnitus when bullets crack past your head!
          if (this.onFoot && footPerp < 5.5) {
            this.triggerShellShock(footPerp < 2.2 ? 0.78 : 0.38, footPerp < 2.2);
          }
          if (this.particles) {
            this.particles.emitCrashBurst(hxB, hyB + 0.15, hzB, p.isTank ? 1.8 : 0.35, "rock", this.weather ? this.weather.weather : "clear");
          }
        }
      }

      const wRad = (p.spec && p.spec.wheelRadius) ? p.spec.wheelRadius : 0.42;
      p.wheelSpin += (p.spd / Math.max(0.25, wRad)) * dt;
      for (let wi = 0; wi < p.wheelSpins.length; wi++) {
        p.wheelSpins[wi] = p.wheelSpin;
        p.wheelOffsets[wi] = -0.22 + Math.sin(p.wheelSpin * 2 + wi) * 0.03;
      }
      if (p.rig) {
        this.world.toLocal(p.gx, p.gy + (p.isTank ? 0.65 : (p.isHeavy ? 0.62 : 0.56)), p.gz, p.rig.root.position);
        p.rig.root.rotation.order = "YXZ";
        p.rig.root.rotation.set(p.pitch, p.yaw, p.roll);
        if (p.rig.updateVisuals) {
          p.rig.updateVisuals(dt, {
            wheelOffsets: p.wheelOffsets, wheelSpins: p.wheelSpins, blownTires: [], steerAngle: p.steerAngle,
            camberDeg: 0, toeDeg: 0, headlights: true, glassHp: 100, lightbar: false, hasLightbar: false,
            headlightL: 100, headlightR: 100, wipersOn: false, inCockpitCam: false, isEmpty: false,
            hasPassenger: true, passengerCount: 1, hasBtrTurret: p.isHeavy || p.isTank, turretYaw: p.turretYaw, gunPitch: p.gunPitch,
            braking, reversing: false, hazards: false, hoodOpen: false, smokeLevel: p.hp < 45 ? 0.75 : 0,
            dirtLevel: 0.18, snowLevel: 0, backfireTimer: 0, cargoTilt: 0, rideHeight: 0,
            thermalMode: this.thermalMode || 0, coolantTemp: 88, egtTemp: 380, barrelHeat: 0, speedKmh: p.spd * 3.6
          });
        }
        if (p.matLightB && p.matLightR) {
          p.matLightB.color.setHex(blinkPhase === 0 ? 0x1ea8ff : 0x091d3b);
          p.matLightR.color.setHex(blinkPhase === 1 ? 0xff1e38 : 0x3b0a12);
        }
      }
      if (this.particles && p.spd > 8 && Math.random() < dt * 10) {
        this.particles.emitCrashBurst(p.gx - fx * 1.4, p.gy + 0.25, p.gz - fz * 1.4, 0.22, "dirt", this.weather ? this.weather.weather : "clear");
      }
    }
    if (this._btrWarnCd > 0) this._btrWarnCd = Math.max(0, this._btrWarnCd - dt);

    // 2B. v20.0 SOLID POLICE-TO-POLICE CRASH COLLISIONS (Zero Phasing — Realistic Pursuit Chase Pileups!)
    for (let a = 0; a < this.militiaPatrols.length; a++) {
      const pa = this.militiaPatrols[a];
      for (let b = a + 1; b < this.militiaPatrols.length; b++) {
        const pb = this.militiaPatrols[b];
        const dxP = pb.gx - pa.gx, dzP = pb.gz - pa.gz;
        const minSep = (pa.isTank || pb.isTank) ? 6.4 : ((pa.isHeavy || pb.isHeavy) ? 5.2 : 3.9);
        const d2 = dxP * dxP + dzP * dzP;
        if (d2 < minSep * minSep && d2 > 1e-4) {
          const dP = Math.sqrt(d2);
          const nx = dxP / dP, nz = dzP / dP;
          const overlap = (minSep - dP) * 0.55;
          pa.gx -= nx * overlap; pa.gz -= nz * overlap;
          pb.gx += nx * overlap; pb.gz += nz * overlap;
          const relS = Math.hypot((pa.vx || 0) - (pb.vx || 0), (pa.vz || 0) - (pb.vz || 0));
          pa.spd *= 0.72; pb.spd *= 0.72;
          pa.yaw -= 0.18; pb.yaw += 0.18;
          if (relS > 7.5 && (!pa._colCd || performance.now() > pa._colCd)) {
            pa._colCd = performance.now() + 700;
            if (this.audio && this.audio.playImpact && closestDist < 120) this.audio.playImpact(Math.min(0.65, relS * 0.03));
            if (this.particles) this.particles.emitCrashBurst((pa.gx + pb.gx) * 0.5, pa.gy + 1.0, (pa.gz + pb.gz) * 0.5, 0.55, "rock", this.weather ? this.weather.weather : "clear");
            if (!pa.dead && !pa.isTank) pa.hp -= relS * 0.8;
            if (!pb.dead && !pb.isTank) pb.hp -= relS * 0.8;
          }
        }
      }
    }

    // Broadcast active police pursuit positions at 3.3 Hz ONLY when patrols exist (or once on clear) and peers are connected!
    const hasPatrols = this.militiaPatrols.length > 0;
    if ((hasPatrols || this._hadSyncedPolice) && this.network && this.network.mode !== "offline" && this.network.send) {
      this._policeSyncAccum = (this._policeSyncAccum || 0) + dt;
      if (!hasPatrols || this._policeSyncAccum >= 0.30) {
        this._policeSyncAccum = 0;
        this._hadSyncedPolice = hasPatrols;
        this.network.send({
          type: "police_sync",
          patrols: this.militiaPatrols.map((p) => ({
            id: p.id, t: p.tier, x: +p.gx.toFixed(1), y: +p.gy.toFixed(1), z: +p.gz.toFixed(1),
            yw: +p.yaw.toFixed(2), pt: +p.pitch.toFixed(2), rl: +p.roll.toFixed(2),
            sp: +p.spd.toFixed(1), ty: +p.turretYaw.toFixed(2), gp: +p.gunPitch.toFixed(2), dd: p.dead ? 1 : 0
          }))
        });
      }
    }

    // 3. Realistic Doppler-shifted Soviet Militsiya Dual-Tone & SGU-60 Yelp Siren!
    if (this._militiaSirenCd > 0) this._militiaSirenCd -= dt;
    if (closestDist < 175 && this._militiaSirenCd <= 0 && this.audio && this.audio.playMilitiaSirenPulse) {
      const yelpMode = (closestDist < 42 || this.wantedStars >= 3);
      this._militiaSirenCd = yelpMode ? 0.56 : 0.78;
      const dopp = 1.0 + Math.max(-0.08, Math.min(0.10, (this._prevPolDist !== undefined ? (this._prevPolDist - closestDist) / 22 : 0)));
      this._prevPolDist = closestDist;
      this.audio.playMilitiaSirenPulse(Math.max(0.12, 1.0 - closestDist / 180), dopp, yelpMode);
    }

    // 4. BUSTED arrest check (cornered at low speed within 11.5m for 3.5s) vs Evade Cooldown!
    const playerSpd = inPlane ? 200 : (inBoat ? 40 : (this.onFoot ? 6 : (this.vehicle ? this.vehicle.speedKmh : 0)));
    if (!inPlane && !inBoat && !this.playerDead && closestDist < 11.5 && playerSpd < 11.0) {
      this.bustedTimer = (this.bustedTimer || 0) + dt;
      if (this.bustedTimer >= 3.5) {
        const bail = this.wantedStars * 600;
        this._triggerStatusOverlay("BUSTED", `Arrested by Soviet Militsiya — Paid $${Math.min(this.money || 0, bail).toLocaleString()} bail`, bail);
        if (this.audio && this.audio.playCash) this.audio.playCash();
        return;
      }
    } else {
      this.bustedTimer = Math.max(0, (this.bustedTimer || 0) - dt * 1.4);
    }

    // 5. Wanted cooldown when patrols are far away (> 80m or airborne/at sea)
    if (closestDist > 80 || inPlane || inBoat) {
      this.wantedDecayTimer -= dt;
      if (this.wantedDecayTimer <= 0) {
        const xpGain = this.wantedStars * 45;
        if (this.progression) {
          this.progression.addXp(xpGain, "Evaded Soviet Militsiya");
          this.progression.unlock("escape_militia");
        }
        this.clearWantedLevel(`✅ ESCAPED MILITSIYA! Wanted Level Cleared (+${xpGain} XP)!`);
      }
    } else {
      this.wantedDecayTimer = Math.max(this.wantedDecayTimer, 28);
    }
  }

  setTune(key, val) {
    this.vehicle.vState.tuning[key] = val; this._saveProgress();
    if (key === "tireSizeScale" && this.vehicleRig && this.vehicleRig.setTireSizeScale) {
      this.vehicleRig.setTireSizeScale(val);
    }
    if (key === "wheelOffset" && this.vehicleRig && this.vehicleRig.setWheelOffset) {
      this.vehicleRig.setWheelOffset(val);
    }
    if ((key === "tireSizeScale" || key === "wheelOffset") && KK.GarageBlueprint && KK.GarageBlueprint.refreshRigVisuals) {
      KK.GarageBlueprint.refreshRigVisuals(this.vehicle.vState, false);
    }
    const bEl = document.getElementById("val-boost"); if (bEl) bEl.textContent = this.vehicle.vState.tuning.boostPsi.toFixed(1) + " PSI";
    const fdEl = document.getElementById("val-fd"); if (fdEl) fdEl.textContent = this.vehicle.vState.tuning.finalDrive.toFixed(2) + " : 1";
    if (document.getElementById("dyno-canvas")) this.ui.drawDynoChart();
  }

  installCategoryBrand(cat, brandId) {
    const br = KK.BRANDS[brandId]; if (!br) return;
    const vs = this.vehicle.vState;
    const targets = Object.values(KK.PARTS_CATALOG).filter((p) => p.cat === cat && vs.parts[p.id].brand !== brandId);
    if (targets.length === 0) { this.ui.toast(`All ${cat} parts are already ${br.name}!`); return; }
    let totalCost = 0;
    for (const p of targets) totalCost += KK.getPartPrice(p.id, brandId);
    if (this.money < totalCost) { this.ui.toast(`Need $${totalCost.toLocaleString()} to batch-upgrade ${targets.length} ${cat} parts to ${br.short}!`, true); return; }
    this.money -= totalCost;
    for (const p of targets) {
      vs.parts[p.id] = { brand: brandId, hp: 100 };
      if (p.id === "tieRods") vs.health.tieRodBias = 0;
    }
    this.audio.playCash();
    this._saveProgress();
    this.ui.renderGarage();
    this.ui.toast(`Upgraded ${targets.length} ${cat.toUpperCase()} modules to ${br.name} (-$${totalCost.toLocaleString()})!`);
  }

  applyTuningPreset(preset) {
    const vs = this.vehicle.vState;
    const def = KK.createDefaultVehicleState(vs.vehicleId).tuning;
    const maxLift = vs.upgrades.hdSuspension ? 0.28 : 0.16;
    const eng = KK.ENGINES[vs.engineId];
    const maxBoost = vs.upgrades.twinTurboKit ? 30 : (vs.upgrades.turboKit ? 24 : (eng.stockTurbo ? (eng.stockBoostPsi || 14) : 0));

    if (preset === "stock") {
      Object.assign(vs.tuning, {
        rideHeight: 0, springStiffness: 1.0, damperRebound: 1.0, antiRoll: 1.0,
        camberDeg: -0.5, toeDeg: 0.0, frontPsi: 30, rearPsi: 30,
        finalDrive: def.finalDrive, gears: def.gears.slice()
      });
      this.ui.toast("Applied Factory Stock setup!");
    } else if (preset === "tarmac") {
      Object.assign(vs.tuning, {
        rideHeight: -0.06, springStiffness: 1.65, damperRebound: 1.55, antiRoll: 1.85,
        camberDeg: -3.5, toeDeg: 0.4, frontPsi: 34, rearPsi: 36,
        finalDrive: Math.max(2.90, +(def.finalDrive * 0.86).toFixed(2)),
        boostPsi: maxBoost
      });
      this.ui.toast("Applied Krasny-Ring Tarmac / Drift setup! (Low, stiff, high PSI, max boost)");
    } else if (preset === "mud") {
      Object.assign(vs.tuning, {
        rideHeight: maxLift, springStiffness: 0.82, damperRebound: 0.85, antiRoll: 0.55,
        camberDeg: 0.0, toeDeg: 0.0, frontPsi: 12, rearPsi: 12,
        finalDrive: Math.min(7.40, +(def.finalDrive * 1.24).toFixed(2))
      });
      this.ui.toast("Applied Deep Mud Crawler setup! (Max lift, soft articulation, 12 PSI, short gears)");
    } else if (preset === "dune") {
      Object.assign(vs.tuning, {
        rideHeight: Math.min(maxLift, 0.18), springStiffness: 1.15, damperRebound: 1.35, antiRoll: 0.90,
        camberDeg: -1.0, toeDeg: 0.0, frontPsi: 16, rearPsi: 16,
        finalDrive: def.finalDrive, boostPsi: maxBoost
      });
      this.ui.toast("Applied Desert Dune Raid setup! (High travel, 16 PSI sand bite, max boost)");
    }
    this.audio.playWrench();
    this._saveProgress();
    this.ui.renderGarage();
  }

  setGearRatio(idx, val) {
    this.vehicle.vState.tuning.gears[idx] = val;
    this._saveProgress();
    const el = document.getElementById("val-gear-" + idx);
    if (el) el.textContent = val.toFixed(2);
  }

  resetSuspensionDefaults() {
    const def = KK.createDefaultVehicleState(this.vehicle.vState.vehicleId).tuning;
    Object.assign(this.vehicle.vState.tuning, { rideHeight: def.rideHeight, springStiffness: def.springStiffness, damperRebound: def.damperRebound, antiRoll: def.antiRoll, camberDeg: def.camberDeg, toeDeg: def.toeDeg, frontPsi: def.frontPsi, rearPsi: def.rearPsi });
    this._saveProgress(); this.ui.renderGarage(); this.ui.toast("Suspension reset to factory spec.");
  }

  installEngine(eid) {
    const eng = KK.ENGINES[eid];
    const spec = KK.VEHICLES[this.vehicle.vState.vehicleId];
    const cost = (spec && spec.stockEngineId === eid) ? 0 : eng.price;
    if (!eng || this.money < cost) { this.ui.toast("Insufficient funds!", true); return; }
    this.money -= cost;
    this.vehicle.vState.engineId = eid;
    if (eng.stockTurbo) {
      this.vehicle.vState.upgrades.turboKit = true;
      this.vehicle.vState.tuning.boostPsi = eng.stockBoostPsi || 12;
    } else if (!this.vehicle.vState.upgrades.turboKit) {
      this.vehicle.vState.tuning.boostPsi = 0;
    }
    this.vehicle.rpm = eng.idleRpm;
    this.audio.playCash(); this._saveProgress(); this.ui.renderGarage();
    this.ui.toast(`Swapped engine to ${eng.name} (${eng.stockHp} HP)!`);
  }

  buyUpgrade(uid) {
    const u = KK.UPGRADES[uid];
    if (!u || this.vehicle.vState.upgrades[uid]) return;
    if (this.money < u.price) { this.ui.toast("Insufficient funds!", true); return; }
    this.money -= u.price; this.vehicle.vState.upgrades[uid] = true;
    if (uid === "turboKit" && this.vehicle.vState.tuning.boostPsi < 10) this.vehicle.vState.tuning.boostPsi = 14;
    if (uid === "twinTurboKit") {
      this.vehicle.vState.upgrades.turboKit = true;
      this.vehicle.vState.tuning.boostPsi = Math.max(20, this.vehicle.vState.tuning.boostPsi);
    }
    if (uid === "t72SeismicFcs") {
      this.vehicle.vState.t72ThermAmmo = 10;
      this.vehicle.vState.t72ShellType = "therm";
    }
    if (uid === "mudTires") {
      if (this.vehicleRig) { this.scene.remove(this.vehicleRig.root); this._disposeObject3D(this.vehicleRig.root); }
      this.vehicleRig = KK.VehicleBuilder.buildVehicle(this.activeVehicleId, this.vehicle.vState, true);
      this.vehicleRig.setCargoVisual(this.vehicle.cargoCount, this.vehicle.cargoType, this.vehicle.cargoStrapped);
      this.scene.add(this.vehicleRig.root);
    } else { this.vehicleRig.applyUpgrades(this.vehicle.vState); }
    this.audio.playCash(); this._saveProgress(); this.ui.renderGarage(); this.ui.toast("Installed: " + u.name);
    if (!this.tutorialComplete && this.tutorialStep === 4) {
      this._completeTutorialStep4();
    }
  }

  garageFullRepair(cost) {
    if (this.money < cost) { this.ui.toast("Not enough cash!", true); return; }
    this.ui.closeModal();
    this.startTimedWork("GARAGE FULL MECHANICAL OVERHAUL", [
      { label: "Lifting rig on workshop hoist & draining fluids...", dur: 2.0, sfx: "wrench" },
      { label: "Rebuilding worn Engine, Gearbox & Suspension components...", dur: 2.4, sfx: "impact" },
      { label: "Laser-aligning tie-rods, headlights & fresh tires...", dur: 2.0, sfx: "impact" }
    ], () => {
      if (this.money < cost) return;
      this.money -= cost;
      const vs = this.vehicle.vState;
      for (const pid of Object.keys(KK.PARTS_CATALOG)) vs.parts[pid].hp = 100;
      vs.burnedOut = false; if ((vs.fuel || 0) < 25) vs.fuel = 100;
      vs.health.mudClog = 0; vs.health.tieRodBias = 0; vs.health.tires = 100; vs.health.body = 100;
      vs.health.headlightL = 100; vs.health.headlightR = 100; vs.health.trackL = 100; vs.health.trackR = 100; this._trkAlreadySnapped = {}; vs.health.glass = 100; vs.health.lightbar = 100; vs.health.taillightL = 100; vs.health.taillightR = 100;
      for (let i = 0; i < vs.blownTires.length; i++) { vs.blownTires[i] = false; vs.tiresHP[i] = 100; }
      vs.spareTires = this.vehicle.spec.wheels.length >= 6 ? 3 : 2;
      this.vehicle.hydrolocked = false; this.vehicle.engineRunning = this.vehicle.ignitionOn; this.vehicle.coolantTemp = 82;
      this._resetEraCharges();
      this._resetTankCombatState(true);
      this.audio.playCash(); this._saveProgress(true);
      this.ui.toast("Garage Overhaul Complete — Every part, light & ERA block restored to 100%!");
    });
  }

  // v18.3 1-CLICK VISUAL SYSTEM REPAIR (Engine / Cooling / Drivetrain / Suspension / Body+Glass / Tires+Tracks)
  garageRepairSystem(sysKey, cost = 80) {
    const c = Math.max(0, Math.round(Number(cost) || 0));
    if (this.money < c) { this.ui.toast(`Need $${c.toLocaleString()} to repair ${sysKey}!`, true); return; }
    this.money -= c;
    const vs = this.vehicle.vState, p = vs.parts || {}, h = vs.health || {};
    const fixIds = (ids) => { for (const id of ids) if (p[id]) p[id].hp = 100; };
    if (sysKey === "engine") {
      fixIds(["airFilter", "fuelRails", "fuelInjectors", "sparkPlugs", "pistons", "crankshaft", "camshaft", "headGasket", "turbocharger"]);
      vs.burnedOut = false;
      this.vehicle.hydrolocked = false;
      this.vehicle.engineRunning = this.vehicle.ignitionOn;
      this._resetTankCombatState(false);
    } else if (sysKey === "cooling") {
      fixIds(["radiator", "waterPump", "intercooler", "exhaustManifold"]);
      h.mudClog = 0;
      this.vehicle.coolantTemp = 82;
    } else if (sysKey === "drivetrain") {
      fixIds(["flywheel", "clutchPack", "gearboxGears", "transferCase", "driveshaft"]);
    } else if (sysKey === "suspension") {
      fixIds(["shockFL", "shockFR", "shockRL", "shockRR", "tieRods", "wheelHubs", "brakePads", "brakeSystem"]);
      h.tieRodBias = 0;
    } else if (sysKey === "body_lights") {
      h.body = 100; h.glass = 100; h.headlightL = 100; h.headlightR = 100;
      h.taillightL = 100; h.taillightR = 100; h.lightbar = 100;
      this._resetEraCharges();
    } else if (sysKey === "tires_tracks") {
      h.tires = 100; h.trackL = 100; h.trackR = 100; this._trkAlreadySnapped = {};
      if (vs.blownTires) { for (let i = 0; i < vs.blownTires.length; i++) { vs.blownTires[i] = false; vs.tiresHP[i] = 100; } }
      vs.spareTires = this.vehicle.spec.wheels.length >= 6 ? 3 : 2;
    }
    if (this.audio) this.audio.playCash();
    this._saveProgress(true);
    if (this.ui) {
      this.ui.renderGarage();
      this.ui.toast(`✅ ${sysKey.replace("_", " / ").toUpperCase()} restored to 100%!`);
    }
  }

  garageRefuel(cost) {
    if (this.money < cost) { this.ui.toast("Not enough cash!", true); return; }
    this.money -= cost; this.vehicle.vState.fuel = this.vehicle.spec.fuelCapacity; this.vehicle.engineRunning = true;
    this.audio.playCash(); this._saveProgress(); this.ui.renderGarage(); this.ui.toast("Fuel tank topped off!");
  }

  doFieldRepair(part) {
    const vs = this.vehicle.vState, p = vs.parts;
    if (part === "tires") {
      const flatIdx = (vs.blownTires || []).findIndex(Boolean);
      if (flatIdx < 0) { this.ui.toast("All tires are already inflated!"); return; }
      this.ui.closeModal();
      this.swapTireAtWheel(flatIdx);
      return;
    }
    this.ui.closeModal();
    const steps = (part === "fuel")
      ? [{ label: "Unstrapping emergency jerrycan & funnel...", dur: 1.5, sfx: "wrench" }, { label: "Pouring +18L fuel into tank...", dur: 2.2, sfx: "wrench" }]
      : [
          { label: "Inspecting damaged components under hood...", dur: 2.0, sfx: "wrench" },
          { label: "Wrenching & applying roadside Soviet field patch...", dur: 2.6, sfx: "impact" },
          { label: "Tightening clamps & testing system...", dur: 1.8, sfx: "wrench" }
        ];
    this.startTimedWork("ROADSIDE FIELD REPAIR (" + part.toUpperCase() + ")", steps, () => {
      this._finishFieldRepair(part);
    });
  }

  _finishFieldRepair(part) {
    const vs = this.vehicle.vState, p = vs.parts;
    this.audio.playCash();
    if (part === "engine") {
      vs.health.trackL = 100; vs.health.trackR = 100; this._trkAlreadySnapped = {}; vs.health.glass = 100;
      this._resetEraCharges();
      this._resetTankCombatState(false);
      if (vs.burnedOut) { vs.burnedOut = false; vs.fuel = Math.max(vs.fuel || 0, 28); vs.health.body = Math.max(vs.health.body || 4, 45); }
      this.vehicle.hydrolocked = false; this.vehicle.engineRunning = true;
      for (const id of ["airFilter", "fuelRails", "fuelInjectors", "sparkPlugs", "pistons", "crankshaft", "camshaft", "headGasket"]) {
        p[id].hp = Math.max(p[id].hp, 65);
      }
      this.ui.toast("Drained water & roadside-patched Engine subsystems to 65%!");
    } else if (part === "radiator") {
      vs.health.mudClog = 0; vs.health.headlightL = Math.max(vs.health.headlightL ?? 0, 85); vs.health.headlightR = Math.max(vs.health.headlightR ?? 0, 85); p.radiator.hp = Math.max(p.radiator.hp, 72); p.waterPump.hp = Math.max(p.waterPump.hp, 72);
      p.intercooler.hp = Math.max(p.intercooler.hp, 72); p.exhaustManifold.hp = Math.max(p.exhaustManifold.hp, 72);
      this.vehicle.coolantTemp = 84;
      this.ui.toast("Scraped mud off radiator & patched cooling system!");
    } else if (part === "transmission") {
      for (const id of ["flywheel", "clutchPack", "gearboxGears", "transferCase", "driveshaft"]) {
        p[id].hp = Math.max(p[id].hp, 65);
      }
      this.ui.toast("Adjusted clutch & drivetrain linkages to 65%!");
    } else if (part === "suspension") {
      vs.health.tieRodBias = 0;
      for (const id of ["coilSprings", "shockFL", "shockFR", "shockRL", "shockRR", "tieRods", "antiRollBar", "wheelHubs", "brakeSystem"]) {
        p[id].hp = Math.max(p[id].hp, 65);
      }
      this.ui.toast("Hammered tie-rod straight & patched shocks/brakes to 65%!");
    } else if (part === "tires") {
      let swapped = 0;
      for (let i = 0; i < vs.blownTires.length; i++) {
        if (vs.blownTires[i] && (vs.spareTires || 0) > 0) {
          vs.blownTires[i] = false; vs.tiresHP[i] = 100; vs.spareTires--; swapped++;
        }
      }
      if (swapped > 0) this.ui.toast(`Swapped ${swapped} blown tire(s) with Spares! (${vs.spareTires} left)`);
      else this.ui.toast(vs.blownTires.some(Boolean) ? "No spare tires left — visit a Support Trailer or Garage!" : "All tires are already inflated!", true);
    } else if (part === "fuel") {
      const fCost = this.getFieldJerrycanCost();
      if (this.money < fCost) { this.ui.toast(`Need $${fCost} for emergency jerrycan!`, true); return; }
      this.money -= fCost; vs.fuel = Math.min(this.vehicle.spec.fuelCapacity, vs.fuel + 18); this.vehicle.engineRunning = true;
      this.ui.toast(`Poured +18L emergency fuel (-$${fCost})!`);
    }
    if (this.progression && part !== "fuel") this.progression.addXp(35, "Field Repair");
    this._saveProgress(); if (this.ui.activeModal === 'field_repair') this.ui.renderFieldRepair();
  }

  buyOrSpawnTrailer(trailerId) {
    const spec = KK.TRAILERS[trailerId];
    if (!spec) return;
    if (!this.ownedTrailers[trailerId]) {
      if (this.money < spec.price) { this.ui.toast(`Need $${spec.price.toLocaleString()} for ${spec.name}!`, true); return; }
      this.money -= spec.price;
      this.ownedTrailers[trailerId] = true;
      this.audio.playCash();
    }
    if (this.trailerRig) { this.scene.remove(this.trailerRig.root); if (this._disposeObject3D) this._disposeObject3D(this.trailerRig.root); }
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(this.vehicle.quat);
    const yaw = Math.atan2(fwd.x, fwd.z);
    const backDist = this.vehicle.spec.bodyLen * 0.5 + spec.hitchDist + 0.35;
    const tx = this.vehicle.pos.x - Math.sin(yaw) * backDist;
    const tz = this.vehicle.pos.z - Math.cos(yaw) * backDist;
    const ty = this.world.getTerrainInfo(tx, tz, true).height;
    this.trailer = new KK.TrailerPhysics(trailerId, tx, ty, tz, yaw);
    this.trailer.hitched = true;
    this.trailerRig = KK.TrailerBuilder.buildTrailer(trailerId);
    this.scene.add(this.trailerRig.root);
    this._saveProgress(true);
    this.ui.toast(`Spawned & Hitched ${spec.name}! Press [1] anytime to unhitch/hitch!`);
    if (this.ui.activeModal === "contracts") this.ui.renderContracts();
  }

  despawnTrailer() {
    if (this.trailerRig) { this.scene.remove(this.trailerRig.root); if (this._disposeObject3D) this._disposeObject3D(this.trailerRig.root); }
    this.trailer = null; this.trailerRig = null;
    this.ui.toast("Trailer stored back at depot.");
    if (this.ui.activeModal === "contracts") this.ui.renderContracts();
  }

  toggleTrailerHitch() {
    if (!this.trailer) {
      this.ui.toast("No trailer spawned! Buy/spawn a Log Trailer inside Contracts [J]!", true);
      return;
    }
    if (this.trailer.hitched) {
      this.trailer.hitched = false;
      this.audio.playWrench();
      this.ui.toast("Trailer UNHITCHED! Back up near its tongue and press [1] to re-hitch.");
    } else {
      const hPos = this.trailer.getRearHitchWorldPos(this.vehicle);
      const tTongueX = this.trailer.pos.x + Math.sin(this.trailer.yaw) * this.trailer.spec.hitchDist;
      const tTongueZ = this.trailer.pos.z + Math.cos(this.trailer.yaw) * this.trailer.spec.hitchDist;
      if (Math.hypot(hPos.x - tTongueX, hPos.z - tTongueZ) > 3.8) {
        this.ui.toast("Back your rear bumper closer (<3.8m) to the trailer hitch tongue!", true);
        return;
      }
      this.trailer.hitched = true;
      this.trailer.vel.copy(this.vehicle.vel);
      this.audio.playWrench();
      this.ui.toast("Trailer HITCHED tight!");
    }
  }

  acceptContract(contractId, asLanConvoy) {
    if (!this.tutorialComplete && this.tutorialStep === 1) {
      this.tutorialStep = 2;
      this.radarFlashTimer = 4.0;
      this.showTutorialDialog([
        "* Nice! Cargo's loaded. Keep an eye on that flashing PURPLE dot on your radar — that's Kamenka Outpost East.",
        "* Quick survival cheat-sheet: [L] headlights, [V] 4WD (2H/4H/4L), [T]/[Y] winch, [R] cargo straps, [U] flip rig, and [M] for the 200 km GPS Map.",
        "* Go make your first ruble!"
      ]);
    }
    const c = this.ui.availableContracts.find((x) => x.id === contractId);
    if (!c) return;
    const cDef = KK.CARGO_TYPES[c.cargoType] || KK.CARGO_TYPES.standard;
    const hasLogTrailer = !!(this.trailer && this.trailer.hitched && this.trailer.spec.canCarryLogs);
    const canBedLogs = !!this.vehicle.spec.canCarryLogsInBed;

    if (cDef.requiresTrailerOrHeavy && !canBedLogs && !hasLogTrailer) {
      this.ui.toast("Giant Logs require a Hitched Log Trailer (buy above!) OR the Kamstroy K-4310 6x6!", true);
      return;
    }

    this.activeContract = Object.assign({}, c, { pickedUp: false });
    this.vehicle.cargoIntegrity = 100;
    this.vehicle.cargoCount = 0;
    this.vehicleRig.setCargoVisual(0, c.cargoType, true);
    if (this.trailer) { this.trailer.cargoCount = 0; this.trailerRig.setCargoVisual(0, c.cargoType, true); }

    const orig = KK.TOWNS[c.fromTown] || KK.TOWNS[0];
    this.setWaypoint(orig.x, orig.z, "PICKUP: " + orig.name);

    const distToOrig = Math.hypot(orig.x - this.vehicle.pos.x, orig.z - this.vehicle.pos.z);
    if (asLanConvoy) {
      const cid = "CONV-" + Math.floor(1000 + Math.random() * 9000);
      this.activeConvoyId = cid;
      this.network.send({ type: "convoy_create", convoyId: cid, title: c.title, fromTown: c.fromTown, toTown: c.toTown, toBar: !!c.toBar, reward: c.reward, cargoType: c.cargoType });
      this.ui.addChatLine("DISPATCH", `Created LAN Convoy "${c.title}" — Meet at ${orig.name} dock!`, true);
    }
    this.ui.closeModal();
    if (distToOrig < 58) {
      this.pickupContractCargo();
    } else {
      this.ui.toast(`Contract accepted: Drive to ${orig.name} dock (${(distToOrig / 1000).toFixed(1)} km) & press [F] to load cargo!`);
    }
  }

  pickupContractCargo() {
    if (!this.activeContract) return;
    const c = this.activeContract;
    const orig = KK.TOWNS[c.fromTown] || KK.TOWNS[0];
    if (Math.hypot(orig.x - this.vehicle.pos.x, orig.z - this.vehicle.pos.z) > 65) {
      this.ui.toast(`You must physically drive to ${orig.name} dock to load this cargo!`, true);
      return;
    }
    const cDef = KK.CARGO_TYPES[c.cargoType] || KK.CARGO_TYPES.standard;
    const hasLogTrailer = !!(this.trailer && this.trailer.hitched && this.trailer.spec.canCarryLogs);
    const canBedLogs = !!this.vehicle.spec.canCarryLogsInBed;
    if (cDef.requiresTrailerOrHeavy && !canBedLogs && !hasLogTrailer) {
      this.ui.toast("Giant Logs require a Hitched Log Trailer OR the Kamstroy K-4310 6x6!", true);
      return;
    }

    c.pickedUp = true;
    this.vehicle.cargoIntegrity = 100;
    this.vehicle.cargoType = c.cargoType;
    this.vehicle.cargoStrapped = true;

    if (hasLogTrailer && (cDef.requiresTrailerOrHeavy || c.units > this.vehicle.spec.cargoSlots)) {
      const trUnits = Math.min(c.units, this.trailer.spec.cargoSlots);
      this.trailer.cargoType = c.cargoType;
      this.trailer.cargoCount = trUnits;
      this.trailerRig.setCargoVisual(trUnits, c.cargoType, true);
      const rem = cDef.requiresTrailerOrHeavy ? 0 : Math.min(c.units - trUnits, this.vehicle.spec.cargoSlots);
      this.vehicle.cargoCount = rem;
      this.vehicleRig.setCargoVisual(rem, c.cargoType, true);
    } else {
      const units = Math.min(c.units, this.vehicle.spec.cargoSlots);
      this.vehicle.cargoCount = units;
      this.vehicleRig.setCargoVisual(units, c.cargoType, true);
      if (this.trailer) { this.trailer.cargoCount = 0; this.trailerRig.setCargoVisual(0, c.cargoType, true); }
    }

    const dest = c.toBar
      ? { name: KK.CAPTAIN_SLOW_BAR.name, x: KK.CAPTAIN_SLOW_BAR.dockX, z: KK.CAPTAIN_SLOW_BAR.dockZ }
      : (KK.TOWNS[c.toTown] || KK.TOWNS[1]);
    this.setWaypoint(dest.x, dest.z, dest.name);
    this.audio.playImpact(0.35);
    this.ui.toast(`CARGO LOADED at ${orig.name}! Haul it safely to ${dest.name} & press [F] at the dock!`);
  }

  joinLanConvoy(convoyId) {
    const cv = this.network.convoys.find((x) => x.id === convoyId);
    if (!cv) return;
    this.network.send({ type: "convoy_join", convoyId });
    this.activeConvoyId = convoyId;
    this.activeContract = { id: cv.id, title: cv.title, fromTown: cv.fromTown, toTown: cv.toTown, toBar: !!cv.toBar, cargoType: cv.cargoType, units: Math.min(4, this.vehicle.spec.cargoSlots), reward: cv.reward, pickedUp: false };
    const orig = KK.TOWNS[cv.fromTown] || KK.TOWNS[0];
    this.setWaypoint(orig.x, orig.z, "PICKUP: " + orig.name);
    this.ui.closeModal();
    if (Math.hypot(orig.x - this.vehicle.pos.x, orig.z - this.vehicle.pos.z) < 62) this.pickupContractCargo();
    else this.ui.toast(`Joined LAN Convoy "${cv.title}"! Meet at ${orig.name} dock & press [F] to load!`);
  }

  autoLoadAtDock() { this.pickupContractCargo(); }

  abandonContract() {
    this.activeContract = null; this.activeConvoyId = null; this.vehicle.cargoCount = 0;
    this.vehicleRig.setCargoVisual(0, "standard", true);
    if (this.trailer) { this.trailer.cargoCount = 0; this.trailerRig.setCargoVisual(0, "standard", true); }
    this.ui.renderContracts(); this.ui.toast("Contract abandoned.", true);
  }

  completeDelivery() {
    if (!this.activeContract) return;
    const c = this.activeContract;
    if (!c.pickedUp) {
      const orig = KK.TOWNS[c.fromTown] || KK.TOWNS[0];
      this.ui.toast(`You haven't picked up the cargo yet! Drive to ${orig.name} dock first!`, true);
      return;
    }
    const deliveredUnits = this.vehicle.cargoCount + (this.trailer && this.trailer.hitched ? this.trailer.cargoCount : 0);
    const intPct = Math.max(0, Math.min(100, this.vehicle.cargoIntegrity));
    const minFloor = this.isRookieProtected() ? 0.40 : 0.05;
    const intScale = intPct <= 0.5 ? minFloor : (minFloor + (1 - minFloor) * (intPct / 100));
    const rankMult = (this.progression && this.progression.getContractPayoutMult) ? this.progression.getContractPayoutMult() : 1.0;
    const isRookieSigning = (this.stats.deliveries || 0) < 3;
    const rookieBonusMult = isRookieSigning ? 1.5 : 1.0;
    const payout = Math.round(c.reward * intScale * Math.min(1.0, deliveredUnits / Math.max(1, c.units)) * rankMult * rookieBonusMult);
    this.money += payout;
    this.stats.deliveries += 1;
    this.audio.playCash();
    if (this.progression) {
      const baseXp = Math.max(150, Math.min(700, Math.round(payout / 85)));
      this.progression.addXp(isRookieSigning ? baseXp * 2 : baseXp, "Contract Delivery");
    }
    if (this.activeConvoyId) {
      this.network.send({ type: "convoy_complete", convoyId: this.activeConvoyId });
      this.network.send({ type: "chat_msg", sender: "DISPATCH", text: `${this.network.callsign} delivered Convoy "${c.title}" for $${payout.toLocaleString()}!`, system: true });
    }
    this.ui.toast(`DELIVERY COMPLETE! Earned $${payout.toLocaleString()}${isRookieSigning ? " (🎓 +50% ROOKIE BONUS & 2× XP!)" : ""} (Cargo ${this.vehicle.cargoIntegrity.toFixed(0)}% intact)!`);
    this.activeContract = null; this.activeConvoyId = null; this.vehicle.cargoCount = 0;
    this.vehicleRig.setCargoVisual(0, "standard", true); if (this.trailer && this.trailerRig) { this.trailer.cargoCount = 0; this.trailerRig.setCargoVisual(0, "logs", true); } this.waypoint = null;
    if (!this.tutorialComplete && this.tutorialStep >= 1 && this.tutorialStep < 4) {
      if (this.vehicle) this.vehicle.tutorialSensitiveDmg = false;
      this.tutorialStep = 4;
      this.radarFlashTimer = 4.0;
      const tEast = KK.TOWNS[1];
      const gxG = (tEast && tEast.garageX !== undefined) ? tEast.garageX : 1325;
      const gzG = (tEast && tEast.garageZ !== undefined) ? tEast.garageZ : 165;
      this.setWaypoint(gxG, gzG, "Outpost East Garage");
      this.showTutorialDialog([
        "* Boom — first paycheck! Now drive onto the GARAGE bay (follow the yellow arrow) and press [F] to open the Garage.",
        "* Stock tires slip like butter in the mud! We'll jump straight into Tab 2 (3D X-Ray Blueprint & Parts) → TIRES & PSI — grab the 37\" Oversize Lift Tires or any new Tread Compound / Brand to finish!"
      ]);
    }
    this._saveProgress(true);
  }

  setWaypoint(gx, gz, label, trackMechaId = null) { this.waypoint = { x: gx, z: gz, label, trackMechaId }; this.ui.toast(trackMechaId ? ("📡 LIVE GPS TRACKING: " + label) : ("GPS Waypoint set: " + label)); }
  setServerEnv(patch) {
    if (patch && patch.weather === "hurricane") {
      const ab = this.boats ? this.boats.activeBoat : null;
      const px = ab ? ab.gx : (this.onFoot ? this.playerFoot.x : this.vehicle.pos.x);
      const pz = ab ? ab.gz : (this.onFoot ? this.playerFoot.z : this.vehicle.pos.z);
      if (!this._isPosInOpenSea || !this._isPosInOpenSea(px, pz)) {
        if (this.ui) this.ui.toast("❌ Hurricanes only form over open ocean!", true);
        return;
      }
    } this.weather.setEnvironment(patch.timeOfDay, patch.weather, patch.timeScale); this.network.send(Object.assign({ type: "env_control" }, patch)); if (this.ui.activeModal === "env") this.ui.renderEnvControls(); }
  repairAllBridgesLAN() { this.world.repairAllBridges(); this.network.send({ type: "bridge_repair", bridgeId: "__ALL__" }); this.ui.toast("Rebuilt all broken bridges across Krasno-Kamenka!"); }

  claimLandmarkCash(lm) {
    if (!lm || this.claimedLandmarks[lm.id]) return;
    this.claimedLandmarks[lm.id] = true;
    this.money += lm.rewardCash;
    this.world.hideLandmarkBeacon(lm.id);
    this.audio.playCash();
    if (this.progression) this.progression.addXp(120, "Treasure Stash");
    this.particles.emitCrashBurst(lm.x, lm._baseH + 1.5, lm.z, 1.0, "sand", "clear");
    this._saveProgress(true);
    this.ui.toast(`TREASURE CLAIMED at ${lm.name}! +$${lm.rewardCash.toLocaleString()}!`);
    this.network.send({
      type: "chat_msg",
      sender: "DISPATCH",
      text: `${this.network.callsign} raided ${lm.name} for $${lm.rewardCash.toLocaleString()}!`,
      system: true
    });
  }

  _savePerfOpts() {
    try { localStorage.setItem("kk_perf_opts_v1", JSON.stringify(this.perfOpts)); } catch (e) {}
  }

  _applyPerfOpts(silent = false) {
    const o = this.perfOpts || (this.perfOpts = { resScale: 1.0, shadows: true, weatherFx: true, cityDetail: true, fxTrails: true, screenShake: true, ambience: true });
    const dpr = window.devicePixelRatio || 1;
    const effRatio = o.resScale <= 1.0 ? Math.max(0.5, o.resScale) : Math.min(dpr, o.resScale);
    if (this.renderer) {
      this.renderer.setPixelRatio(effRatio);
      this.renderer.shadowMap.enabled = !!o.shadows;
      this.renderer.shadowMap.needsUpdate = true;
    }
    if (this.weather) this.weather.precipEnabled = !!o.weatherFx;
    if (!o.weatherFx) {
      const wsCv = document.getElementById("windshield-canvas");
      if (wsCv) wsCv.classList.add("hidden");
    }
    if (this.world && this.world.zolotoyCityGroup) {
      this.world.zolotoyCityGroup.visible = !!o.cityDetail;
    }
    if (this.audio) this.audio.ambienceEnabled = !!o.ambience;
    const ssEl = document.getElementById("shellshock-overlay");
    if (ssEl) {
      ssEl.style.backdropFilter = o.screenShake ? "blur(3px) saturate(0.35) contrast(1.18)" : "none";
    }
    if (document.body) {
      document.body.classList.toggle("gfx-low", this.gfxPreset === "potato" || this.gfxPreset === "low");
    }
    if (!silent && this.ui && this.ui.activeModal === "env" && this.ui.renderEnvControls) {
      this.ui.renderEnvControls();
    }
  }

  togglePerfOpt(key) {
    if (!this.perfOpts || !(key in this.perfOpts)) return;
    this.perfOpts[key] = !this.perfOpts[key];
    this._savePerfOpts();
    this._applyPerfOpts(false);
    const labels = {
      shadows: "Shadows", weatherFx: "Rain/Snow & Windshield FX", cityDetail: "Zolotoy City Skyline",
      fxTrails: "Air Trails & Shell Casings", screenShake: "Screen Shake & Blur", ambience: "Biome Ambience"
    };
    if (this.ui) this.ui.toast(`${labels[key] || key}: ${this.perfOpts[key] ? "ON" : "OFF"}`);
  }

  setResolutionScale(scale) {
    const s = Math.max(0.5, Math.min(2.0, Number(scale) || 1.0));
    if (!this.perfOpts) this.perfOpts = { resScale: s, shadows: true, weatherFx: true, cityDetail: true, fxTrails: true, screenShake: true, ambience: true };
    else this.perfOpts.resScale = s;
    this._savePerfOpts();
    this._applyPerfOpts(false);
    if (this.ui) this.ui.toast(`Resolution Scale: ${s > 1.0 ? "NATIVE" : (s + "x")} (PixelRatio ${this.renderer.getPixelRatio().toFixed(2)})`);
  }

  setGraphicsPreset(preset, silent = false) {
    const p = ["potato", "low", "med", "high"].includes(preset) ? preset : "high";
    this.gfxPreset = p;
    try { localStorage.setItem("kk_gfx_preset", p); } catch (e) {}

    if (p === "potato") {
      KK.LOW_END_LOD = true;
      Object.assign(this.perfOpts, { resScale: 0.65, shadows: false, weatherFx: false, cityDetail: false, fxTrails: false, screenShake: false });
      this._shadowStride = 6;
      KK.CHUNK_RADIUS = 1;
      this.particles.setQuality("low");
    } else if (p === "low") {
      KK.LOW_END_LOD = true;
      Object.assign(this.perfOpts, { resScale: 0.85, shadows: false, weatherFx: true, cityDetail: true, fxTrails: false, screenShake: true });
      this._shadowStride = 6;
      KK.CHUNK_RADIUS = 2;
      this.particles.setQuality("low");
    } else if (p === "med") {
      KK.LOW_END_LOD = false;
      Object.assign(this.perfOpts, { resScale: 1.0, shadows: true, weatherFx: true, cityDetail: true, fxTrails: true, screenShake: true });
      this._shadowStride = 5;
      if (this.weather && this.weather.sunLight && this.weather.sunLight.shadow) {
        this.weather.sunLight.shadow.mapSize.set(1024, 1024);
        if (this.weather.sunLight.shadow.map) { this.weather.sunLight.shadow.map.dispose(); this.weather.sunLight.shadow.map = null; }
      }
      KK.CHUNK_RADIUS = 3;
      this.particles.setQuality("med");
    } else {
      KK.LOW_END_LOD = false;
      Object.assign(this.perfOpts, { resScale: 1.0, shadows: true, weatherFx: true, cityDetail: true, fxTrails: true, screenShake: true });
      this._shadowStride = 4;
      if (this.weather && this.weather.sunLight && this.weather.sunLight.shadow) {
        this.weather.sunLight.shadow.mapSize.set(1024, 1024);
        if (this.weather.sunLight.shadow.map) { this.weather.sunLight.shadow.map.dispose(); this.weather.sunLight.shadow.map = null; }
      }
      KK.CHUNK_RADIUS = 3;
      this.particles.setQuality("high");
    }
    this._savePerfOpts();
    this._applyPerfOpts(true);
    if (this.world && this.vehicle) {
      const ab = this.boats ? this.boats.activeBoat : null;
      const fx = ab ? ab.gx : this.vehicle.pos.x;
      const fz = ab ? ab.gz : this.vehicle.pos.z;
      this.world.updateChunks(fx, fz, true);
    }
    if (!silent) {
      this.ui.toast(`Graphics Preset: ${p.toUpperCase()} (PixelRatio ${this.renderer.getPixelRatio().toFixed(2)} • Shadows ${this.renderer.shadowMap.enabled ? "ON" : "OFF"} • Radius ${KK.CHUNK_RADIUS})`);
      if (this.ui.activeModal === "env" && this.ui.renderEnvControls) this.ui.renderEnvControls();
    }
  }

  setParticleQuality(mode) {
    this.particles.setQuality(mode);
    this.ui.toast("Particle Quality set to " + mode.toUpperCase() + " (Max " + this.particles.budget + " active)");
    if (this.ui.activeModal === "env") this.ui.renderEnvControls();
  }

  setAudioVolume(val) {
    this.audio.setVolume(val);
  }

  toggleAudioMute() {
    this.audio.muted = !this.audio.muted;
    this.audio.setVolume(this.audio.volume);
    this.ui.toast(this.audio.muted ? "Audio Muted" : "Audio Unmuted");
    if (this.ui.activeModal === "env") this.ui.renderEnvControls();
  }

  throwRoadFlare() {
    if (this.flareCount <= 0) {
      this.ui.toast("Out of Road Flares! Drive through any Town to restock (6 flares)!", true);
      return;
    }
    this.flareCount--;
    let sx, sy, sz, vx, vy, vz;
    if (this.ridingWithPeerId) {
      const rp = this.network.remotePlayers.get(this.ridingWithPeerId);
      sx = rp ? rp.gx : this.playerFoot.x; sy = (rp ? rp.gy : this.playerFoot.y) + 1.6; sz = rp ? rp.gz : this.playerFoot.z;
      const cd = new THREE.Vector3(); this.camera.getWorldDirection(cd);
      vx = cd.x * 16 + (rp ? (rp.vx || 0) : 0); vy = 7.0; vz = cd.z * 16 + (rp ? (rp.vz || 0) : 0);
    } else if (this.onFoot) {
      sx = this.playerFoot.x; sy = this.playerFoot.y + 1.4; sz = this.playerFoot.z;
      vx = Math.sin(this.playerFoot.yaw) * 14; vy = 6.5; vz = Math.cos(this.playerFoot.yaw) * 14;
    } else {
      const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(this.vehicle.quat);
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.vehicle.quat);
      sx = this.vehicle.pos.x + right.x * 1.1; sy = this.vehicle.pos.y + 1.3; sz = this.vehicle.pos.z + right.z * 1.1;
      vx = this.vehicle.vel.x + (fwd.x * 11 + right.x * 7);
      vy = this.vehicle.vel.y + 6.8;
      vz = this.vehicle.vel.z + (fwd.z * 11 + right.z * 7);
    }
    this.hazards.spawnFlare(sx, sy, sz, vx, vy, vz, false);
    this.network.send({ type: "flare_throw", x: +sx.toFixed(2), y: +sy.toFixed(2), z: +sz.toFixed(2), vx: +vx.toFixed(2), vy: +vy.toFixed(2), vz: +vz.toFixed(2) });
    this.audio.playWrench();
    this.ui.toast(`Threw Road Flare! (${this.flareCount} left — lures T-Rex & lights fog!)`);
  }

  spawnTornadoNow() {
    const allP = this.hazards._collectAllPlayers(this.vehicle, this.network);
    const victim = allP[Math.floor(Math.random() * allP.length)];
    const ang = Math.random() * Math.PI * 2;
    const tx = victim.x + Math.cos(ang) * 165, tz = victim.z + Math.sin(ang) * 165;
    const drift = Math.atan2(victim.z - tz, victim.x - tx);
    if (this.network.mode !== "offline") {
      this.network.send({ type: "hazard_event", kind: "tornado", x: +tx.toFixed(1), z: +tz.toFixed(1), vx: +(Math.cos(drift) * 11.5).toFixed(2), vz: +(Math.sin(drift) * 11.5).toFixed(2), life: 72, target: victim.callsign });
    } else {
      this.hazards.spawnTornadoNear(victim.x, victim.z, this.ui, this.audio);
    }
    this.ui.closeModal();
  }

  triggerAvalancheNow() {
    this.hazards.triggerAvalancheNear(this.vehicle.pos.x, this.vehicle.pos.z, this.ui, this.audio, true);
    this.ui.closeModal();
  }

  // Zero-GC active cryptid threat cache for Town NPCs & AI Traffic panic reactions
  getActiveCryptidThreats() {
    const now = performance.now();
    if (this._cryptidThreats && (now - (this._cryptidThreatsTs || 0)) < 120) {
      return this._cryptidThreats;
    }
    this._cryptidThreatsTs = now;
    const out = this._cryptidThreats || (this._cryptidThreats = []);
    out.length = 0;

    if (this.cryptids && this.cryptids.allList) {
      for (let i = 0; i < this.cryptids.allList.length; i++) {
        const cr = this.cryptids.allList[i];
        if (!cr || cr.state === "dormant" || cr.state === "submerged" || cr.state === "resting") continue;
        const rad = cr.kind === "godzilla" ? 340 : ((cr.kind === "trex" || cr.kind === "sandworm" || cr.kind === "sirenhead") ? 195 : 115);
        out.push({ kind: cr.kind, x: cr.gx, z: cr.gz, r: rad });
      }
    }
    if (this.skinwalker && this.skinwalker.state && this.skinwalker.state !== "dormant" && this.skinwalker.state !== "disguised") {
      out.push({ kind: "skinwalker", x: this.skinwalker.gx, z: this.skinwalker.gz, r: 115 });
    }
    if (this.savannaMechas && this.savannaMechas.mechas) {
      for (let i = 0; i < this.savannaMechas.mechas.length; i++) {
        const m = this.savannaMechas.mechas[i];
        if (m && m.isPatrol && m.mode && m.mode !== "dormant") {
          out.push({ kind: "mecha", x: m.gx, z: m.gz, r: 240 });
        }
      }
    }
    if (this.oceanCryptids) {
      const oc = this.oceanCryptids;
      for (const k of ["yamato", "megalodon", "kraken"]) {
        const c = oc[k];
        if (c && c.active && c.state && c.state !== "dormant" && c.state !== "submerged") {
          out.push({ kind: k, x: c.gx, z: c.gz, r: 210 });
        }
      }
    }
    return out;
  }

  // ============================================================================
  // v22 MOTEL ROOM RENTAL ($70/night, Night-Only, Dawn 06:30 + Full HP & Partial Armor + MP All-Sleeping Sync!)
  // ============================================================================
  rentMotelRoom(town) {
    if (this.isSleeping) {
      this.wakeUpFromMotel(true);
      return;
    }
    const tod = this.weather ? this.weather.timeOfDay : 12;
    const isNightWindow = (tod >= 19.0 || tod < 5.5);
    if (!isNightWindow) {
      this.ui.toast("☀️ Too bright to sleep! Motels accept overnight guests from 19:00 to 05:30.", true);
      return;
    }
    const NIGHT_RATE = 70;
    if ((this.money || 0) < NIGHT_RATE) {
      this.ui.toast(`Need $${NIGHT_RATE} to rent a motel room for the night!`, true);
      return;
    }
    this.money -= NIGHT_RATE;
    this._saveProgress();
    if (this.audio && this.audio.playCash) this.audio.playCash();

    this.isSleeping = true;
    this._sleepMotelName = (town && town.name) ? `${town.name} Motel` : "Oblast Motel";
    if (this.network && this.network.mode !== "offline") {
      this._updateSleepOverlay(1, 1 + (this.network.remotePlayers ? this.network.remotePlayers.size : 0), true);
      this.network.send({
        type: "sleep_state",
        sleeping: true,
        motelName: this._sleepMotelName,
        callsign: this.network.callsign
      });
    } else {
      // Solo mode: brief restful fade -> skip straight to 06:30 AM with Full HP & Partial Armor!
      this._updateSleepOverlay(1, 1, true);
      setTimeout(() => {
        if (!this.isSleeping) return;
        this._finishMotelSleep(6.5, this.weather ? this.weather.weather : "clear", this.weather ? this.weather.timeScale : 1.0);
      }, 1350);
    }
  }

  wakeUpFromMotel(earlyCancel = false) {
    if (!this.isSleeping) return;
    this.isSleeping = false;
    this._hideSleepOverlay();
    if (earlyCancel && this.network && this.network.mode !== "offline") {
      this.network.send({ type: "sleep_state", sleeping: false, callsign: this.network.callsign });
      this.ui.toast("🛏️ You got out of bed early.");
    }
  }

  _finishMotelSleep(targetTime = 6.5, weatherName = null, timeScale = null) {
    this.isSleeping = false;
    this._hideSleepOverlay();
    if (this.weather) {
      this.weather.setEnvironment(
        targetTime,
        weatherName || this.weather.weather,
        typeof timeScale === "number" ? timeScale : this.weather.timeScale
      );
    }
    // Full HP regen + partial Armor restoration (+35 armor, up to max!)
    this.playerHp = 100;
    const maxArm = Math.max(this.playerArmorMax || 100, 100);
    this.playerArmorMax = maxArm;
    this.playerArmor = Math.min(maxArm, (this.playerArmor || 0) + 35);
    if (this.ui) {
      this.ui.toast(`🌅 Good morning (06:30)! Rested at ${this._sleepMotelName || "Motel"} — Full HP (100) & +35 Armor restored!`, false);
    }
  }

  _onNetworkSleepSync(msg) {
    if (!msg) return;
    const sc = msg.sleepingCount || 0;
    const tot = msg.totalPlayers || 1;
    if (this.isSleeping) {
      this._updateSleepOverlay(sc, tot, true);
    } else if (sc > 0 && sc < tot && this.ui) {
      this.ui.toast(`🌙 ${sc} / ${tot} players are sleeping at a Motel — rent a room ($70) to skip to 06:30!`);
    }
  }

  _onNetworkSleepComplete(msg) {
    if (this.isSleeping) {
      this._finishMotelSleep(msg.timeOfDay || 6.5, msg.weather, msg.timeScale);
    } else {
      if (this.weather) this.weather.setEnvironment(msg.timeOfDay || 6.5, msg.weather || this.weather.weather, msg.timeScale);
      if (this.ui) this.ui.toast("🌅 Everyone slept! Time advanced to 06:30.");
    }
  }

  _updateSleepOverlay(sleepingCount, totalPlayers, visible) {
    let ov = document.getElementById("motel-sleep-overlay");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "motel-sleep-overlay";
      ov.style.cssText = "position:fixed;inset:0;z-index:9200;background:rgba(6,9,16,0.88);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#f1f5f9;font-family:monospace;backdrop-filter:blur(4px);";
      ov.innerHTML = `<div style="border:2px solid #f43f5e;border-radius:12px;padding:28px 36px;background:rgba(15,20,32,0.95);text-align:center;max-width:440px;">
        <div style="font-size:24px;font-weight:700;color:#fda4af;margin-bottom:10px;">🌙 RESTING IN MOTEL ROOM</div>
        <div id="motel-sleep-sub" style="font-size:14px;color:#cbd5e1;margin-bottom:16px;"></div>
        <div id="motel-sleep-cnt" style="font-size:16px;font-weight:700;color:#67e8f9;margin-bottom:20px;"></div>
        <button id="motel-wake-btn" style="padding:10px 22px;border-radius:6px;border:1px solid #f43f5e;background:#881337;color:#fff;font-family:monospace;font-weight:700;cursor:pointer;">GET OUT OF BED</button>
      </div>`;
      document.body.appendChild(ov);
      const btn = document.getElementById("motel-wake-btn");
      if (btn) btn.addEventListener("click", () => this.wakeUpFromMotel(true));
    }
    const sub = document.getElementById("motel-sleep-sub");
    const cnt = document.getElementById("motel-sleep-cnt");
    if (sub) sub.textContent = `${this._sleepMotelName || "Oblast Motel"} • Skipping to 06:30 (Full HP + Partial Armor)`;
    if (cnt) cnt.textContent = totalPlayers > 1
      ? `WAITING FOR PLAYERS: ${sleepingCount} / ${totalPlayers} SLEEPING`
      : "DRIFTING OFF TO SLEEP...";
    ov.style.display = visible ? "flex" : "none";
  }

  _hideSleepOverlay() {
    const ov = document.getElementById("motel-sleep-overlay");
    if (ov) ov.style.display = "none";
  }

  findNearbySupportTrailer(gx, gz, maxDist = 11.5) {
    if (this.trailer && this.trailer.spec.isSupportTrailer) {
      if (Math.hypot(this.trailer.pos.x - gx, this.trailer.pos.z - gz) < maxDist) {
        return { owner: "YOUR", trailer: this.trailer };
      }
    }
    for (const rp of this.network.remotePlayers.values()) {
      if (rp.trailer && rp.trailer.id === "support_trailer") {
        if (Math.hypot(rp.trailer.x - gx, rp.trailer.z - gz) < maxDist) {
          return { owner: rp.callsign + "'s", trailer: rp.trailer };
        }
      }
    }
    return null;
  }

  serviceAtSupportTrailer(ownerLabel) {
    const vs = this.vehicle.vState, spec = this.vehicle.spec;
    vs.fuel = spec.fuelCapacity;
    this.flareCount = 6;
    vs.spareTires = spec.wheels.length >= 6 ? 3 : 2;
    for (let i = 0; i < vs.blownTires.length; i++) { vs.blownTires[i] = false; vs.tiresHP[i] = 100; }
    for (const pid of Object.keys(KK.PARTS_CATALOG)) vs.parts[pid].hp = Math.max(vs.parts[pid].hp, 90);
    vs.health.mudClog = 0; vs.health.tieRodBias = 0; vs.health.tires = 100; vs.health.body = Math.max(vs.health.body, 90);
    this.vehicle.hydrolocked = false;
    this.vehicle.engineRunning = this.vehicle.ignitionOn;
    this.vehicle.coolantTemp = 82;
    this.audio.playWrench();
    this._saveProgress(true);
    this.vehicle.vState.burnedOut = false;
    this._resetTankCombatState(true);
        this.ui.toast(`SERVICED AT ${ownerLabel} SUPPORT TRAILER! 100% Fuel, Fresh Tires, Spares, 6 Flares & 90% Field Repair!`);
  }

  findNearbyBlownWheel(gx, gz, maxDist = 2.6) {
    const vs = this.vehicle.vState;
    if (!vs.blownTires) return -1;
    let bestIdx = -1, bestD = maxDist;
    for (let i = 0; i < this.vehicle.spec.wheels.length; i++) {
      if (!vs.blownTires[i]) continue;
      const wDef = this.vehicle.spec.wheels[i];
      const wPos = new THREE.Vector3(wDef.x, 0, wDef.z).applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
      const d = Math.hypot(gx - wPos.x, gz - wPos.z);
      if (d < bestD) { bestD = d; bestIdx = i; }
    }
    return bestIdx;
  }

  startTimedWork(title, steps, onComplete) {
    if (this.timedWork) {
      this.ui.toast("Already working on a repair — wait or press [ESC] to cancel!", true);
      return;
    }
    let totalDur = 0;
    for (const st of steps) totalDur += st.dur;
    this.timedWork = { title, steps, stepIdx: 0, stepElapsed: 0, elapsed: 0, totalDur, onComplete };
    if (steps[0] && steps[0].sfx === "impact") this.audio.playImpactWrench();
    else this.audio.playWrench();
  }

  _updateTimedWork(dt) {
    const tw = this.timedWork;
    if (!tw) return;
    const rate = this.coopBoostTimer > 0 ? 2.0 : 1.0;
    tw.elapsed += dt * rate;
    tw.stepElapsed += dt * rate;
    if (this.onFoot) this.playerFoot.repairingTimer = 0.4;

    const cur = tw.steps[tw.stepIdx];
    if (cur && tw.stepElapsed >= cur.dur) {
      tw.stepElapsed -= cur.dur;
      tw.stepIdx++;
      if (tw.stepIdx < tw.steps.length) {
        const nxt = tw.steps[tw.stepIdx];
        if (nxt.sfx === "impact") this.audio.playImpactWrench();
        else this.audio.playWrench();
      } else {
        const done = tw.onComplete;
        this.timedWork = null;
        if (done) done();
      }
    }
  }

  swapTireAtWheel(wheelIdx) {
    const vs = this.vehicle.vState;
    if (!vs.blownTires || !vs.blownTires[wheelIdx]) return;
    if ((vs.spareTires || 0) <= 0) {
      this.ui.toast("OUT OF SPARE TIRES! Pull up to a Support Trailer or Town Garage to restock!", true);
      return;
    }
    const lbl = this.vehicle.spec.wheels[wheelIdx].id;
    this.startTimedWork(`CHANGING BLOWN ${lbl} TIRE`, [
      { label: "Setting up Winch Rig & Hydraulic Jack under axle...", dur: 3.2, sfx: "wrench" },
      { label: "Impact-wrenching lug nuts & pulling shredded flat off...", dur: 3.4, sfx: "impact" },
      { label: "Mounting fresh Spare Tire, torquing lugs & lowering jack...", dur: 3.4, sfx: "impact" }
    ], () => {
      vs.spareTires = Math.max(0, (vs.spareTires || 1) - 1);
      vs.blownTires[wheelIdx] = false;
      vs.tiresHP[wheelIdx] = 100;
      this.audio.playCash();
      this._saveProgress();
      this.ui.toast(`${lbl} Spare Tire bolted on! (${vs.spareTires} spare(s) remaining)`);
    });
  }

  garageRestockTires() {
    const cost = this.getTireRestockCost();
    if (this.money < cost) { this.ui.toast(`Need $${cost} for fresh tire set & spares!`, true); return; }
    this.money -= cost;
    const vs = this.vehicle.vState;
    for (let i = 0; i < vs.blownTires.length; i++) { vs.blownTires[i] = false; vs.tiresHP[i] = 100; }
    vs.health.tires = 100;
    vs.spareTires = this.vehicle.spec.wheels.length >= 6 ? 3 : 2;
    this.audio.playWrench();
    this._saveProgress();
    this.ui.renderGarage();
    this.ui.toast(`Mounted fresh off-road tires & restocked spare tire rack (-$${cost})!`);
  }

  findNearbyRemoteBlownWheel(gx, gz, maxDist = 3.6) {
    for (const rp of this.network.remotePlayers.values()) {
      if (!rp.blownTires) continue;
      const rSpec = KK.VEHICLES[rp.vehicleId] || KK.VEHICLES.uaz452;
      const q = new THREE.Quaternion(rp.qx, rp.qy, rp.qz, rp.qw);
      for (let i = 0; i < rSpec.wheels.length; i++) {
        if (!rp.blownTires[i]) continue;
        const wDef = rSpec.wheels[i];
        const wPos = new THREE.Vector3(wDef.x, 0, wDef.z).applyQuaternion(q).add(new THREE.Vector3(rp.gx, rp.gy, rp.gz));
        if (Math.hypot(gx - wPos.x, gz - wPos.z) < maxDist) {
          return { rp, wheelIdx: i, label: wDef.id };
        }
      }
    }
    return null;
  }

  assistFriendTireSwapById(peerId, wheelIdx) {
    const rp = this.network.remotePlayers.get(peerId);
    if (!rp) return;
    const rSpec = KK.VEHICLES[rp.vehicleId] || KK.VEHICLES.uaz452;
    const lbl = (rSpec.wheels[wheelIdx] && rSpec.wheels[wheelIdx].id) || "TIRE";
    this.ui.closeModal();
    this.startTimedWork(`CO-OP TIRE SWAP (${rp.callsign} • ${lbl})`, [
      { label: `Jacking up ${rp.callsign}'s ${lbl} axle & pulling shredded flat...`, dur: 2.5, sfx: "impact" },
      { label: `Bolting fresh tire onto ${rp.callsign}'s hub...`, dur: 2.5, sfx: "impact" }
    ], () => {
      if (rp.blownTires && wheelIdx >= 0 && wheelIdx < rp.blownTires.length) rp.blownTires[wheelIdx] = 0;
      this.network.send({ type: "coop_assist", targetPeerId: peerId, sender: this.network.callsign, action: "tire_swap", wheelIdx });
      this.audio.playCash();
      this.ui.toast(`Co-op Pit Crew: Swapped ${rp.callsign}'s ${lbl} tire in 5 seconds!`);
    });
  }

  startCoopFieldRepair(peerId) {
    const rp = this.network.remotePlayers.get(peerId);
    if (!rp) return;
    this.ui.closeModal();
    this.startTimedWork(`CO-OP FIELD REPAIR (${rp.callsign})`, [
      { label: `Popping ${rp.callsign}'s hood & clearing mud/hydrolock...`, dur: 2.5, sfx: "wrench" },
      { label: `Patching engine, gearbox, shocks & headlights to 85%...`, dur: 2.5, sfx: "impact" }
    ], () => {
      this.network.send({ type: "coop_assist", targetPeerId: peerId, sender: this.network.callsign, action: "field_repair" });
      this.audio.playCash();
      this.ui.toast(`Co-op Pit Crew: Repaired ${rp.callsign}'s rig to 85%!`);
    });
  }

  sendCoopAssist(peerId, action) {
    const rp = this.network.remotePlayers.get(peerId);
    if (!rp) return;
    const vs = this.vehicle.vState;
    if (action === "fuel_share") {
      if (vs.fuel < 18) { this.ui.toast("Need at least 18L in your tank to share 15L fuel!", true); return; }
      vs.fuel -= 15;
      this.audio.playWrench();
      this.network.send({ type: "coop_assist", targetPeerId: peerId, sender: this.network.callsign, action: "fuel_share", amount: 20 });
      this.ui.toast(`Shared +20L fuel with ${rp.callsign}!`);
    } else if (action === "spare_give") {
      if ((vs.spareTires || 0) <= 0) { this.ui.toast("You have no spare tires left to give!", true); return; }
      vs.spareTires--;
      this.audio.playWrench();
      this.network.send({ type: "coop_assist", targetPeerId: peerId, sender: this.network.callsign, action: "spare_give" });
      this.ui.toast(`Handed 1 spare tire to ${rp.callsign}!`);
    } else if (action === "cash_wire") {
      if (this.money < 1000) { this.ui.toast("Need at least $1,000 to wire cash!", true); return; }
      this.money -= 1000;
      this.audio.playCash();
      this.network.send({ type: "coop_assist", targetPeerId: peerId, sender: this.network.callsign, action: "cash_wire", amount: 1000 });
      this.ui.toast(`Wired $1,000 to ${rp.callsign}!`);
    } else if (action === "repair_boost") {
      this.audio.playImpactWrench();
      this.network.send({ type: "coop_assist", targetPeerId: peerId, sender: this.network.callsign, action: "repair_boost" });
      this.ui.toast(`Helping ${rp.callsign} wrench — their repair speed is now 2x!`);
      this.ui.closeModal();
      return;
    }
    this._saveProgress();
    if (this.ui.activeModal === "coop_pit") this.ui.renderCoopPitCrew();
  }

  _handleIncomingCoopAssist(msg) {
    const who = msg.sender || "A LAN friend";
    const vs = this.vehicle.vState;
    if (msg.action === "tire_swap") {
      let idx = (typeof msg.wheelIdx === "number" && vs.blownTires && vs.blownTires[msg.wheelIdx])
        ? msg.wheelIdx
        : (vs.blownTires || []).findIndex(Boolean);
      if (idx >= 0 && vs.blownTires) {
        vs.blownTires[idx] = false; vs.tiresHP[idx] = 100;
        this.vehicle.vel.multiplyScalar(0.1);
        this.vehicle.pos.y += 0.12;
        this.audio.playImpactWrench();
        this.network.broadcastPlayerState(0, this.vehicle, this.playerFoot, this.onFoot, this.trailer, this.wipersOn, !!this.timedWork, this.btrTurretYaw, this.carriedByPeerId, true);
        this.ui.toast(`CO-OP PIT CREW: ${who} bolted a fresh tire onto your ${this.vehicle.spec.wheels[idx].id} wheel!`);
      }
    } else if (msg.action === "repair_boost") {
      this.coopBoostTimer = 14.0;
      this.audio.playImpactWrench();
      this.ui.toast(`CO-OP PIT CREW: ${who} jumped in to help — 2x repair speed!`);
    } else if (msg.action === "field_repair") {
      for (const pid of Object.keys(KK.PARTS_CATALOG)) vs.parts[pid].hp = Math.max(vs.parts[pid].hp, 85);
      vs.health.mudClog = 0; vs.health.tieRodBias = 0; vs.health.body = Math.max(vs.health.body, 85);
      vs.health.headlightL = Math.max(vs.health.headlightL ?? 0, 85);
      vs.health.headlightR = Math.max(vs.health.headlightR ?? 0, 85);
      this.vehicle.hydrolocked = false;
      this.vehicle.engineRunning = this.vehicle.ignitionOn;
      this.vehicle.coolantTemp = 82;
      this.audio.playWrench();
      this.network.broadcastPlayerState(0, this.vehicle, this.playerFoot, this.onFoot, this.trailer, this.wipersOn, !!this.timedWork, this.btrTurretYaw, this.carriedByPeerId, true);
      this.ui.toast(`CO-OP PIT CREW: ${who} wrenched your rig back to 85%!`);
    } else if (msg.action === "fuel_share") {
      vs.fuel = Math.min(this.vehicle.spec.fuelCapacity, vs.fuel + (msg.amount || 20));
      this.audio.playWrench();
      this.ui.toast(`CO-OP PIT CREW: ${who} poured +${msg.amount || 20}L fuel into your tank!`);
    } else if (msg.action === "spare_give") {
      vs.spareTires = (vs.spareTires || 0) + 1;
      this.audio.playWrench();
      this.ui.toast(`CO-OP PIT CREW: ${who} handed you a spare tire! (${vs.spareTires} total)`);
    } else if (msg.action === "cash_wire") {
      this.money += (msg.amount || 1000);
      this.audio.playCash();
      this.ui.toast(`CO-OP TRANSFER: ${who} wired you $${(msg.amount || 1000).toLocaleString()}!`);
    }
    this._saveProgress();
  }

  installTireCompound(compId) {
    const tc = KK.TIRE_COMPOUNDS[compId]; if (!tc) return;
    const vs = this.vehicle.vState;
    if (vs.tireCompound === compId) return;
    if (this.money < tc.price) { this.ui.toast(`Need $${tc.price.toLocaleString()} for ${tc.name}!`, true); return; }
    this.money -= tc.price;
    vs.tireCompound = compId;
    for (let i = 0; i < vs.tiresHP.length; i++) { vs.tiresHP[i] = 100; vs.blownTires[i] = false; }
    if (this.vehicleRig) { this.scene.remove(this.vehicleRig.root); this._disposeObject3D(this.vehicleRig.root); }
    this.vehicleRig = KK.VehicleBuilder.buildVehicle(this.activeVehicleId, vs, true);
    this.vehicleRig.setCargoVisual(this.vehicle.cargoCount, this.vehicle.cargoType, this.vehicle.cargoStrapped);
    this.scene.add(this.vehicleRig.root);
    this.audio.playCash();
    this._saveProgress();
    this.ui.renderGarage();
    this.ui.toast(`Mounted ${tc.name}!`);
    if (!this.tutorialComplete && this.tutorialStep === 4) {
      this._completeTutorialStep4();
    }
  }

  installTireBrand(brandId) {
    const tb = KK.TIRE_BRANDS[brandId]; if (!tb) return;
    const vs = this.vehicle.vState;
    if (vs.tireBrand === brandId) return;
    const price = Math.round(1150 * tb.priceMult);
    if (this.money < price) { this.ui.toast(`Need $${price.toLocaleString()} for ${tb.name}!`, true); return; }
    this.money -= price;
    vs.tireBrand = brandId;
    for (let i = 0; i < vs.tiresHP.length; i++) { vs.tiresHP[i] = 100; vs.blownTires[i] = false; }
    this.audio.playCash();
    this._saveProgress();
    this.ui.renderGarage();
    this.ui.toast(`Swapped tires to ${tb.name} (Puncture Resist ${Math.round(tb.punctureResist * 100)}%)!`);
    if (!this.tutorialComplete && this.tutorialStep === 4) {
      this._completeTutorialStep4();
    }
  }

  _spawnTracerBeam(x0, y0, z0, x1, y1, z1, colorHex = 0xffbe0b, rad = 0.055) {
    if (!this._tracerUnitGeo) this._tracerUnitGeo = new THREE.CylinderGeometry(1, 1, 1, 6);
    if (!this._tracerP0) {
      this._tracerP0 = new THREE.Vector3();
      this._tracerP1 = new THREE.Vector3();
      this._tracerDir = new THREE.Vector3();
      this._tracerUp = new THREE.Vector3(0, 1, 0);
    }
    const p0 = this.world.toLocal(x0, y0, z0, this._tracerP0);
    const p1 = this.world.toLocal(x1, y1, z1, this._tracerP1);
    const dir = this._tracerDir.subVectors(p1, p0);
    const len = Math.max(1, dir.length());
    const mesh = new THREE.Mesh(
      this._tracerUnitGeo,
      new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.94 })
    );
    mesh.scale.set(rad, len, rad);
    mesh.position.copy(p0).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(this._tracerUp, dir.normalize());
    this.scene.add(mesh);
    this.tracers.push({ mesh, life: rad > 0.1 ? 0.24 : 0.14 });
  }

  resupplyTankAmmo() {
    if (!this.ownedVehicles.t72 && !this.ownedVehicles.bm21 && !this.ownedVehicles.shilka && !this.ownedVehicles.pzkpfw_140a4 && !this.ownedVehicles.harimau && !this.ownedVehicles.komodo_std && !this.ownedVehicles.komodo_turret && !this.ownedVehicles.btr80) return;
    const cost = (this.vehicle.vState.vehicleId === "pzkpfw_140a4") ? 0 : 1800;
    if (this.money < cost) { this.ui.toast(`Need $${cost.toLocaleString()} to resupply Soviet armored ordnance!`, true); return; }
    this.money -= cost;
    if (this.ownedVehicles.t72) {
      const tSt = this.ownedVehicles.t72;
      tSt.t72HeAmmo = 18; tSt.t72ApAmmo = 14; tSt.t72CoaxAmmo = 300; tSt.t72SmokeCharges = 4;
      if (tSt.upgrades && tSt.upgrades.t72SeismicFcs) tSt.t72ThermAmmo = 10;
    }
    if (this.ownedVehicles.bm21) this.ownedVehicles.bm21.bm21Rockets = 40;
    if (this.ownedVehicles.shilka) this.ownedVehicles.shilka.shilkaAmmo = 800;
    if (this.ownedVehicles.btr80) this.ownedVehicles.btr80.btrAmmo = 300;
    if (this.ownedVehicles.komodo_std) this.ownedVehicles.komodo_std.btrAmmo = 400;
    if (this.ownedVehicles.komodo_turret) this.ownedVehicles.komodo_turret.btrAmmo = 180;
    if (this.ownedVehicles.harimau) { const h = this.ownedVehicles.harimau; h.t72HeAmmo = 22; h.t72ApAmmo = 16; h.t72CoaxAmmo = 400; h.t72SmokeCharges = 6; }
    this.ammoRackLIntact = true; this.ammoRackRIntact = true;
    if (this.ownedVehicles.pzkpfw_140a4) { const p = this.ownedVehicles.pzkpfw_140a4; p.p140ApAmmo = 14; p.p140HeshAmmo = 10; p.p140ThermAmmo = 8; p.p140RlgAmmo = 8; p.p140AutoAmmo = 240; }
    const curVs = this.vehicle.vState;
    let toastMsg = "Armored Ordnance Resupplied (-$1,800)!";
    if (curVs.vehicleId === "komodo_turret") {
      curVs.btrAmmo = 180;
      toastMsg = "RESUPPLIED KOMODO CPWS 30mm: 180 rds (-$1,800)!";
    } else if (curVs.vehicleId === "komodo_std") {
      curVs.btrAmmo = 400;
      toastMsg = "RESUPPLIED KOMODO 12.7mm SMB-2 HMG: 400 rds (-$1,800)!";
    } else if (curVs.vehicleId === "harimau") {
      curVs.t72HeAmmo = 22; curVs.t72ApAmmo = 16; curVs.t72CoaxAmmo = 400; curVs.t72SmokeCharges = 6;
      toastMsg = "HARIMAU 105mm BUSTLE RELOADED: 22x M393 HE, 16x M1060 APFSDS, 400x 7.62mm & 6x Smoke (-$1,800)!";
    } else if (curVs.vehicleId === "t72") {
      curVs.t72HeAmmo = 18; curVs.t72ApAmmo = 14; curVs.t72CoaxAmmo = 300; curVs.t72SmokeCharges = 4;
      if (curVs.upgrades.t72SeismicFcs) curVs.t72ThermAmmo = 10;
      toastMsg = "T-72B Carousel Reloaded: 18x HE-Frag, 14x APFSDS, 300x 14.5mm & 4x Smoke Salvos (-$1,800)!";
    } else if (curVs.vehicleId === "bm21") {
      curVs.bm21Rockets = 40;
      toastMsg = "BM-21 GRAD Reloaded: 40x 122mm Rockets (-$1,800)!";
    } else if (curVs.vehicleId === "shilka") {
      curVs.shilkaAmmo = 800;
      toastMsg = "ZSU-23-4 SHILKA Reloaded: 800x Quad-23mm (-$1,800)!";
    } else if (curVs.vehicleId === "pzkpfw_140a4") {
      curVs.p140ApAmmo = 14; curVs.p140HeshAmmo = 10; curVs.p140ThermAmmo = 8; curVs.p140RlgAmmo = 8; curVs.p140AutoAmmo = 240;
      toastMsg = "PzKpfw 140A4 FULL RESUPPLY: 14x APFSDS, 10x HESH, 8x Thermo, 8x RLG-140K & 240x 40mm (FREE)!";
    }
    this._resetEraCharges();
    this.audio.playCash(); this.audio.playWrench();
    this._saveProgress(true);
    if (this.ui.activeModal === "garage") this.ui.renderGarage();
    this.ui.toast(toastMsg);
  }

  toggleT72ShellType() {
    if (this.onFoot) return;
    if (this.vehicle.vState.vehicleId === "bm21") {
      const vs = this.vehicle.vState;
      vs.bm21FireMode = (vs.bm21FireMode === "salvo") ? "single" : "salvo";
      this.audio.playWrench();
      this.ui.toast(vs.bm21FireMode === "salvo"
        ? "BM-21 GRAD FIRE MODE [R]: FULL KATYUSHA RIPPLE SALVO (10-Rocket Barrage!)"
        : "BM-21 GRAD FIRE MODE [R]: PRECISION SINGLE ROCKET");
      return;
    }
    if (this.vehicle.vState.vehicleId === "pzkpfw_140a4") {
      const vs = this.vehicle.vState;
      const ord = ["ap140", "hesh140", "therm140", "rlg140"];
      vs.p140ShellType = ord[(ord.indexOf(vs.p140ShellType) + 1) % ord.length];
      this.audio.playWrench();
      const pLabels = {
        ap140: `140mm Selected: PzFz-140 APFSDS (${vs.p140ApAmmo || 0} rds — 880mm RHAe Pen!)`,
        hesh140: `140mm Selected: HESH-140 (${vs.p140HeshAmmo || 0} rds — Anti-Slope Spall!)`,
        therm140: `140mm Selected: THERMO-140 (${vs.p140ThermAmmo || 0} rds — Heavy Overpressure!)`,
        rlg140: `140mm Selected: RLG-140K GUIDED (${vs.p140RlgAmmo || 0} rds — Laser-Guided ATGM!)`
      };
      this.ui.toast(pLabels[vs.p140ShellType] || vs.p140ShellType);
      return;
    }
    if (this.vehicle.vState.vehicleId !== "t72" && this.vehicle.vState.vehicleId !== "harimau") return;
    const vs = this.vehicle.vState;
    const isHar = (vs.vehicleId === "harimau");
    const order = (!isHar && vs.upgrades.t72SeismicFcs) ? ["he", "ap", "therm"] : ["he", "ap"];
    const nextIdx = (order.indexOf(vs.t72ShellType) + 1) % order.length;
    vs.t72ShellType = order[nextIdx];
    this.audio.playWrench();
    if (isHar) {
      if (vs.t72ShellType === "ap") this.ui.toast(`105mm Bustle Selected: M1060 APFSDS-T (${vs.t72ApAmmo || 0} rds — 480mm RHAe!)`);
      else this.ui.toast(`105mm Bustle Selected: M393 HE-FRAG (${vs.t72HeAmmo || 0} rds — Wide Blast!)`);
    } else if (vs.t72ShellType === "therm") {
      this.ui.toast(`125mm Carousel Selected: 3BK-THERM THERMOBARIC (${vs.t72ThermAmmo || 0} rds — 12.5s Tetsujira Stagger / 65s Monster Panic!)`);
    } else if (vs.t72ShellType === "ap") {
      this.ui.toast(`125mm Carousel Selected: 3BM42 APFSDS-T (${vs.t72ApAmmo || 0} rds — 620mm RHAe!)`);
    } else {
      this.ui.toast(`125mm Carousel Selected: 3OF26 HE-FRAG (${vs.t72HeAmmo || 0} rds — Wide Blast / Sandwyrm Thumper!)`);
    }
  }

  cycleThermalVision() {
    if (this.onFoot || this.ridingWithPeerId) return;
    const apNow = this.planes && this.planes.activePlane;
    const vs = this.vehicle.vState;
    const hasOptic = (apNow && apNow.spec && apNow.spec.military) ||
      (vs.vehicleId === "t72" || vs.vehicleId === "harimau" || vs.vehicleId === "komodo_recon" || vs.vehicleId === "komodo_turret" || vs.vehicleId === "shilka" || vs.vehicleId === "pzkpfw_140a4") ||
      (vs.vehicleId === "btr80" && !!vs.upgrades.btrTurret);
    if (!hasOptic) {
      this.ui.toast("Thermal / IR Optics [Z] are installed on Military Jets, T-72B, Shilka, Harimau, 140A4 & rearmed BTR-80!", true);
      return;
    }
    this.thermalMode = (this.thermalMode + 1) % 3;
    this.audio.playThermalClick();
    this._applyThermalVisuals();
    const is140 = !apNow && this.vehicle.vState.vehicleId === "pzkpfw_140a4";
    this.ui.toast(is140 ? ["Optics: DAYLIGHT", "Optics: TRI-BAND FLIR THERMAL", "Optics: CRIMSON RED NVD"][this.thermalMode] : ["Optics: DAYLIGHT", "Optics: FLIR WHITE-HOT THERMAL", "Optics: GREEN NIGHT-VISION"][this.thermalMode]);
  }

  _applyThermalVisuals() {
    const mode = this.thermalMode || 0;
    const isRedNvd = (mode === 2 && this.vehicle && this.vehicle.vState.vehicleId === "pzkpfw_140a4");
    const cv = document.getElementById("game-canvas");
    const ov = document.getElementById("thermal-overlay");
    if (cv) {
      cv.classList.toggle("flir-canvas", mode === 1);
      cv.classList.toggle("nvg-canvas", mode === 2 && !isRedNvd);
      cv.classList.toggle("red-nvd-canvas", isRedNvd);
    }
    if (ov) {
      ov.classList.toggle("active", mode > 0);
      ov.classList.toggle("flir", mode === 1);
      ov.classList.toggle("nvg", mode === 2 && !isRedNvd);
      ov.classList.toggle("red-nvd", isRedNvd);
    }
    if (this.weather) {
      this.weather.opticMode = mode === 0 ? 0 : (mode === 1 ? 1 : (isRedNvd ? 3 : 2));
    }
    if (this.cryptids && this.cryptids.setThermalMode) this.cryptids.setThermalMode(mode === 1);
    if (this.oceanCryptids && this.oceanCryptids.setThermalMode) this.oceanCryptids.setThermalMode(mode === 1);
    if (this.entities && this.entities.setThermalMode) this.entities.setThermalMode(mode === 1);
    if (this.townNpcs && this.townNpcs.setThermalMode) this.townNpcs.setThermalMode(mode === 1);
    if (this.skinwalker && this.skinwalker.setThermalMode) this.skinwalker.setThermalMode(mode === 1);
    if (this.planes && this.planes.setThermalMode) this.planes.setThermalMode(mode === 1);
  }

  _spawnSmokeScreenAt(gx, gy, gz, yaw) {
    const matSmoke = new THREE.MeshStandardMaterial({ color: 0xdce4eb, transparent: true, opacity: 0.72, roughness: 1.0, depthWrite: false });
    const geo = this._smokeCloudGeo || (this._smokeCloudGeo = new THREE.SphereGeometry(2.6, 8, 7));
    for (let i = -2; i <= 2; i++) {
      const ang = yaw + i * 0.24;
      const dist = 10 + Math.abs(i) * 2.5;
      const sx = gx + Math.sin(ang) * dist, sz = gz + Math.cos(ang) * dist;
      const sy = this.world.getTerrainInfo(sx, sz, false).height + 2.4;
      const m = new THREE.Mesh(geo, matSmoke.clone());
      this.scene.add(m);
      this.smokeClouds.push({ gx: sx, gy: sy, gz: sz, scale: 0.6, life: 16.0, maxLife: 16.0, mesh: m });
    }
  }

  launchT72Smoke() {
    if (this.onFoot || (this.vehicle.vState.vehicleId !== "t72" && this.vehicle.vState.vehicleId !== "harimau")) return;
    const vs = this.vehicle.vState;
    if ((vs.t72SmokeCharges || 0) <= 0) {
      this.ui.toast("Out of 81mm Tucha Smoke Grenades! Resupply at a Town Garage!", true); return;
    }
    vs.t72SmokeCharges--;
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(this.vehicle.quat);
    const yaw = Math.atan2(fwd.x, fwd.z) + this.btrTurretYaw;
    this._spawnSmokeScreenAt(this.vehicle.pos.x, this.vehicle.pos.y, this.vehicle.pos.z, yaw);
    this.audio.playSmokePop();
    // Smoke screen masks you from Klaxon Stalker, Yeti & T-Rex!
    if (this.cryptids) {
      for (const k of ["sirenhead", "yeti", "trex"]) this.cryptids.applyRemoteCounter(k, 2.5);
      if (this.skinwalker) this.skinwalker.repel(this.audio);
    }
    this.network.send({ type: "smoke_pop", x: +this.vehicle.pos.x.toFixed(1), y: +this.vehicle.pos.y.toFixed(1), z: +this.vehicle.pos.z.toFixed(1), yaw: +yaw.toFixed(2) });
    this.ui.toast(`81mm TUCHA SMOKE DEPLOYED! (${vs.t72SmokeCharges} salvos left)`);
  }

  // PRIMARY: 125mm 2A46M SMOOTHBORE CANNON + 6.5s MECHANICAL CAROUSEL AUTOLOADER!
  // v13.995 HF: Exact Physical Gun Barrel Tip Position & World Direction!
  // Computed directly from live turret yaw (`btrTurretYaw`), gun pitch (`btrAimPitch`) & hull quat
  // so dirt shockwaves spawn DIRECTLY UNDER THE BARREL TIP and recoil matches gun angle 100%!
  // Returns the real world direction the traversed turret barrel is pointing (converges to crosshair once aligned!)
  _getBarrelAimWorldDir(yawOverride = null) {
    const yaw = (yawOverride !== null) ? yawOverride : (this.btrTurretYaw || 0);
    const vid = this.vehicle.vState.vehicleId;
    const isModTank = (vid === "harimau" || vid === "pzkpfw_140a4");
    const isT72Lim = (vid === "t72");
    const minP = isModTank ? -0.175 : (isT72Lim ? -0.12 : -0.14);
    const maxP = (vid === "shilka") ? 1.48 : (vid === "bm21" ? 0.78 : (isModTank ? 0.38 : (isT72Lim ? 0.35 : 0.55)));
    const pitch = Math.max(minP, Math.min(maxP, this.btrAimPitch || 0));
    const dirLocal = new THREE.Vector3(
      Math.sin(yaw) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(yaw) * Math.cos(pitch)
    ).normalize();
    return dirLocal.applyQuaternion(this.vehicle.quat).normalize();
  }

  _getActiveMuzzleTransform() {
    const vid = this.vehicle.vState.vehicleId;
    const yaw = this.btrTurretYaw || 0;
    const isModTank = (vid === "harimau" || vid === "pzkpfw_140a4");
    const isT72Mz = (vid === "t72");
    const minP = isModTank ? -0.175 : (isT72Mz ? -0.12 : -0.14);
    const maxP = (vid === "shilka") ? 1.48 : (vid === "bm21" ? 0.78 : (isModTank ? 0.38 : (isT72Mz ? 0.35 : 0.55)));
    const pitch = Math.max(minP, Math.min(maxP, this.btrAimPitch || 0));

    // Local barrel direction inside chassis space (+Z forward, +Y up)
    const dirLocal = new THREE.Vector3(
      Math.sin(yaw) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(yaw) * Math.cos(pitch)
    ).normalize();

    let pivotLocal, barrelLen, evacLen = 0;
    if (vid === "pzkpfw_140a4") {
      pivotLocal = new THREE.Vector3(Math.sin(yaw) * 2.08, 2.16, -0.38 + Math.cos(yaw) * 2.08);
      barrelLen = 6.35;
      evacLen = 3.08;
    } else if (vid === "harimau") {
      pivotLocal = new THREE.Vector3(Math.sin(yaw) * 1.56, 2.02, 0.14 + Math.cos(yaw) * 1.56);
      barrelLen = 5.50;
      evacLen = 2.42;
    } else if (vid === "komodo_turret") {
      pivotLocal = new THREE.Vector3(Math.sin(yaw) * 0.80, 2.53, -0.32 + Math.cos(yaw) * 0.80);
      barrelLen = 3.46;
    } else if (vid === "komodo_std") {
      pivotLocal = new THREE.Vector3(Math.sin(yaw) * 0.54, 2.69, -0.22 + Math.cos(yaw) * 0.54);
      barrelLen = 2.08;
    } else if (vid === "t72") {
      // Exact T-72B trunnion: turret(0,1.62,0.16) + gunPitch(0,0.44,1.56 rotated by yaw) -> tip +4.43m along barrel!
      pivotLocal = new THREE.Vector3(Math.sin(yaw) * 1.56, 2.06, 0.16 + Math.cos(yaw) * 1.56);
      barrelLen = 4.43;
      evacLen = 2.42;
    } else if (vid === "shilka") {
      pivotLocal = new THREE.Vector3(Math.sin(yaw) * 1.18, 1.90, -0.05 + Math.cos(yaw) * 1.18);
      barrelLen = 2.65;
    } else if (vid === "bm21") {
      pivotLocal = new THREE.Vector3(0, 2.36, -2.05);
      barrelLen = 1.95;
    } else {
      // BTR-80 KPVT 14.5mm
      pivotLocal = new THREE.Vector3(0, 2.34, 0.92);
      barrelLen = 3.25;
    }

    const tipLocal  = pivotLocal.clone().addScaledVector(dirLocal, barrelLen);
    const evacLocal = pivotLocal.clone().addScaledVector(dirLocal, evacLen);
    const dirWorld  = dirLocal.clone().applyQuaternion(this.vehicle.quat).normalize();
    const pivotWorld = pivotLocal.clone().applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
    const tipWorld  = tipLocal.applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
    const evacWorld = evacLocal.applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
    return { tipWorld, evacWorld, pivotWorld, dirWorld };
  }

  // True Gunner Optic Zeroing: converges barrel shot onto exact crosshair target (zero parallax miss!)
  _getConvergedAimDir(rayOrig, maxRange, fallbackDir) {
    if (!this.mouseAimHeld || !this.camera || (this.turretSlewErrorDeg || 0) > 6.0) return fallbackDir;
    const cDir = new THREE.Vector3();
    this.camera.getWorldDirection(cDir);
    const cOrigX = this.camera.position.x + this.world.originX;
    const cOrigY = this.camera.position.y;
    const cOrigZ = this.camera.position.z + this.world.originZ;
    let aimX = cOrigX + cDir.x * maxRange;
    let aimY = cOrigY + cDir.y * maxRange;
    let aimZ = cOrigZ + cDir.z * maxRange;
    const obbC = this._raycastRemotePlayersOBB(cOrigX, cOrigY, cOrigZ, cDir.x, cDir.y, cDir.z, maxRange);
    if (obbC) {
      aimX = obbC.x; aimY = obbC.y; aimZ = obbC.z;
    } else {
      for (let s = 12; s <= maxRange; s += 10) {
        const tx = cOrigX + cDir.x * s, ty = cOrigY + cDir.y * s, tz = cOrigZ + cDir.z * s;
        const gh = this.world.getTerrainInfo(tx, tz, false).height;
        if (ty <= gh) { aimX = tx; aimY = gh; aimZ = tz; break; }
      }
    }
    const conv = new THREE.Vector3(aimX - rayOrig.x, aimY - rayOrig.y, aimZ - rayOrig.z);
    if (conv.lengthSq() < 1.0) return fallbackDir;
    conv.normalize();
    if (conv.dot(fallbackDir) < 0.955) return fallbackDir; // Respect physical barrel traverse/depression limits
    return conv;
  }

  _showHitmarker(kind, tagText = "") {
    const el = this._elHitmarker || (this._elHitmarker = document.getElementById("combat-hitmarker"));
    const tagEl = this._elHitmarkerTag || (this._elHitmarkerTag = document.getElementById("combat-hitmarker-tag"));
    if (!el) return;
    const cssKind = (kind === "kill") ? "crit" : (kind || "pen");
    el.className = "combat-hitmarker " + cssKind;
    if (tagEl) tagEl.textContent = tagText || "";
    if (this._hitmarkerTimer) clearTimeout(this._hitmarkerTimer);
    this._hitmarkerTimer = setTimeout(() => {
      el.classList.add("hidden");
    }, (cssKind === "crit") ? 1350 : 850);
  }

  showCombatHitmarker(kind, tagText = "") {
    this._showHitmarker(kind, tagText);
  }

  // v18.4 DIRECTIONAL ARMOR ZONES, OVERMATCH, SLOPED RHA, KONTAKT-5 ERA, DONNERSCHILD APS & SHELL SPALL MODEL!
  _onArmorHitAck(msg) {
    if (!msg) return;
    const victim = msg.victimCallsign || "Target";
    const zone = msg.zone || "ARMOR";
    if (msg.outcome === "ricochet") {
      if (this.audio && this.audio.playArmorRicochet) this.audio.playArmorRicochet(0.55);
      const trackNote = msg.trackSnapped ? " (TRACK SNAPPED!)" : "";
      this._showHitmarker(msg.trackSnapped ? "pen" : "ricochet", `RICOCHET • ${msg.penMm || "?"}/${msg.effArmorMm || "?"}mm`);
      if (this.ui) this.ui.toast(`🛡 RICOCHET on ${victim}'s ${zone} (${msg.effArmorMm || "?"}mm eff vs ${msg.penMm || "?"}mm)${trackNote}`);
    } else if (msg.outcome === "aps") {
      if (this.audio && this.audio.playApsIntercept) this.audio.playApsIntercept();
      this._showHitmarker("aps", "APS INTERCEPT");
      if (this.ui) this.ui.toast(`⚡ ${victim}'s DONNERSCHILD APS intercepted your ${msg.cal || ""}mm round!`);
    } else if (msg.outcome === "era") {
      if (this.audio && this.audio.playEraDetonation) this.audio.playEraDetonation();
      this._showHitmarker("pen", `ERA HIT • ${zone}`);
      if (this.ui) this.ui.toast(`⚡ KONTAKT-5 ERA detonated on ${victim}'s ${zone} (-55% pen)!`);
    } else if (msg.outcome === "track_snap") {
      if (this.audio) this.audio.playImpact(0.75);
      this._showHitmarker("crit", `TRACK SNAPPED • ${zone}`);
      if (this.ui) this.ui.toast(`🎯 TRACK SNAPPED on ${victim} (${zone})!`);
    } else {
      if (this.audio) this.audio.playImpact(0.8);
      const isCrit = !!(msg.cookoff || msg.breechShock || msg.trackSnapped);
      const extra = msg.cookoff === "cosmonaut" ? " • 🚀 T-72 AMMO DETONATION!"
        : (msg.cookoff === "blowout" ? " • 🔥 BLOW-OUT RACK COOK-OFF!"
        : (msg.cookoff === "grad" ? " • 💥 GRAD ROCKET RACK DETONATED!"
        : (msg.breechShock ? " • BREECH SHOCK (+3.0s RELOAD!)" : (msg.trackSnapped ? " • TRACK SNAPPED!" : ""))));
      const tag = msg.cookoff ? "AMMO DETONATION!" : (msg.breechShock ? `CRIT BREECH • ${zone}` : `PEN ${zone} (${msg.penMm || "?"}/${msg.effArmorMm || "?"}mm)`);
      this._showHitmarker(isCrit ? "crit" : "pen", tag);
      if (this.ui) this.ui.toast(`🎯 PENETRATED ${victim}'s ${zone} (${msg.penMm || "?"}mm vs ${msg.effArmorMm || "?"}mm eff)${extra}!`);
    }
  }

  _sendArmorHitAck(shooterPeerId, payload) {
    if (!shooterPeerId || !this.network || this.network.mode === "offline") return;
    if (shooterPeerId === this.network.peerId) return;
    this.network.send(Object.assign({
      type: "armor_hit_ack",
      targetPeerId: shooterPeerId,
      victimCallsign: this.network.callsign || "Target"
    }, payload));
  }

  // ==========================================================================
  // v18.3 PER-ZONE ARMOR PROFILES, SEMICOLON [;] ARMOR VIEWER & [`] FCS/LWR
  // ==========================================================================
  // ==========================================================================
  // v18.3 TANK COMBAT CORE: STATE RESET, EXACT RAY-vs-OBB HITBOXES & LWR/FCS
  // ==========================================================================
  _resetTankCombatState(resetAmmoRacks = true) {
    if (this.armorViewerActive) this.toggleArmorViewer();
    this.tankModules = { turretRing: 100, gunBreech: 100, gunBarrel: 100, lwsSensor: 100, secBarrel: 100 };
    this.turretPopActive = false;
    this.turretPopY = 0;
    this.turretPopVy = 0;
    this.turretPopPitch = 0;
    this.turretPopRoll = 0;
    this.cookoffJetTimer = 0;
    this._trkAlreadySnapped = {};
    this.fcsLaserOn = false;
    this.lwrAlertTimer = 0;
    this.fcsLockedTarget = null;
    if (resetAmmoRacks) {
      this.ammoRackLIntact = true;
      this.ammoRackRIntact = true;
    }
  }

  _handleIncomingLwrPing(msg) {
    if (!this.vehicle || this.onFoot || !msg) return;
    const vid = this.vehicle.vState ? this.vehicle.vState.vehicleId : "";
    const hasLwr = (vid === "pzkpfw_140a4" || vid === "harimau" || vid === "t72" || vid === "shilka" || vid === "btr80" || vid === "komodo_turret");
    if (!hasLwr) return;
    if (this.tankModules && this.tankModules.lwsSensor < 25) return;
    const dx = (msg.sx || 0) - this.vehicle.pos.x;
    const dz = (msg.sz || 0) - this.vehicle.pos.z;
    const invQ = this._tmpInvQuat.copy(this.vehicle.quat).invert();
    const loc = new THREE.Vector3(dx, 0, dz).applyQuaternion(invQ);
    let deg = Math.atan2(loc.x, loc.z) * (180 / Math.PI);
    if (deg < 0) deg += 360;
    const clock = Math.round(deg / 30) || 12;
    this.lwrAlertBearing = `${clock} O'CLOCK (${Math.round(Math.hypot(dx, dz))}m)`;
    this.lwrAlertTimer = 2.6;
    const nowMs = performance.now();
    if (!this._lastLwrBeepMs || nowMs - this._lastLwrBeepMs > 420) {
      this._lastLwrBeepMs = nowMs;
      if (this.audio && this.audio.playLwrBeep) this.audio.playLwrBeep();
    }
  }

  _isBeamBlockedBySmoke(ox, oy, oz, dx, dy, dz, maxDist) {
    if (!this.smokeClouds || !this.smokeClouds.length) return false;
    for (let i = 0; i < this.smokeClouds.length; i++) {
      const sc = this.smokeClouds[i];
      const rad = Math.max(4.5, (sc.scale || 1.0) * 6.5);
      const sx = sc.gx - ox, sy = (sc.gy + 2.2) - oy, sz = sc.gz - oz;
      const t = sx * dx + sy * dy + sz * dz;
      if (t < 0 || t > maxDist) continue;
      const px = ox + dx * t - sc.gx, py = oy + dy * t - (sc.gy + 2.2), pz = oz + dz * t - sc.gz;
      if (px * px + py * py + pz * pz <= rad * rad) return true;
    }
    return false;
  }

  // Exact Ray-vs-OBB (Hull Box + Turret-Yaw-Rotated Turret Box in target's quaternion frame) — returns exact face normal & local hit!
  _raycastRemotePlayersOBB(ox, oy, oz, dx, dy, dz, maxDist) {
    if (!this.network || !this.network.remotePlayers || this.network.remotePlayers.size === 0) return null;
    let bestHit = null;
    let bestT = maxDist;
    const rayBoxNormal = (roX, roY, roZ, rdX, rdY, rdZ, minX, minY, minZ, maxX, maxY, maxZ) => {
      let tmin = 0.05, tmax = bestT;
      let hitNx = 0, hitNy = 0, hitNz = 1;
      const slab = (ro, rd, bmin, bmax, ax) => {
        if (Math.abs(rd) < 1e-6) return (ro >= bmin && ro <= bmax);
        let t1 = (bmin - ro) / rd, t2 = (bmax - ro) / rd;
        let sign = -1;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; sign = 1; }
        if (t1 > tmin) {
          tmin = t1;
          hitNx = ax === 0 ? sign : 0;
          hitNy = ax === 1 ? sign : 0;
          hitNz = ax === 2 ? sign : 0;
        }
        tmax = Math.min(tmax, t2);
        return tmin <= tmax;
      };
      if (!slab(roX, rdX, minX, maxX, 0)) return null;
      if (!slab(roY, rdY, minY, maxY, 1)) return null;
      if (!slab(roZ, rdZ, minZ, maxZ, 2)) return null;
      if (tmin >= 0.05 && tmin < bestT) return { t: tmin, nx: hitNx, ny: hitNy, nz: hitNz };
      return null;
    };

    const invQ = new THREE.Quaternion();
    const roL = new THREE.Vector3();
    const rdL = new THREE.Vector3();
    for (const rp of this.network.remotePlayers.values()) {
      if (!rp.rig || rp.plane || rp.boat) continue;
      const sp = (KK.VEHICLES && KK.VEHICLES[rp.vehicleId]) ? KK.VEHICLES[rp.vehicleId] : null;
      const hw = ((sp && sp.bodyWidth) || 2.8) * 0.58;
      const hl = ((sp && sp.bodyLen) || 5.8) * 0.55;
      const hullH = (sp && sp.isSchreckensfurst) ? 1.68 : ((sp && sp.isTracked) ? 1.58 : 1.95);
      invQ.set(rp.qx || 0, rp.qy || 0, rp.qz || 0, rp.qw || 1).normalize().invert();
      roL.set(ox - (rp.gx || 0), oy - (rp.gy || 0), oz - (rp.gz || 0)).applyQuaternion(invQ);
      rdL.set(dx, dy, dz).applyQuaternion(invQ).normalize();

      let chosen = null;
      const hHit = rayBoxNormal(roL.x, roL.y, roL.z, rdL.x, rdL.y, rdL.z, -hw, -0.25, -hl, hw, hullH, hl);
      if (hHit) {
        chosen = {
          t: hHit.t, part: "hull",
          lx: roL.x + rdL.x * hHit.t, ly: roL.y + rdL.y * hHit.t, lz: roL.z + rdL.z * hHit.t,
          nx: hHit.nx, ny: hHit.ny, nz: hHit.nz
        };
      }
      const isArm = !!(sp && (sp.isTracked || sp.id === "bm21" || sp.id === "btr80" || sp.id === "komodo_turret"));
      if (isArm) {
        const tw = hw * 0.72, tl = hl * 0.56;
        const tZOff = (sp.id === "pzkpfw_140a4") ? -0.40 : (sp.id === "btr80" ? 0.90 : 0.10);
        const tYaw = rp.turretYaw || 0;
        const cT = Math.cos(-tYaw), sT = Math.sin(-tYaw);
        // Transform ray into turret's rotated local frame!
        const roTx = (roL.x) * cT - (roL.z - tZOff) * sT;
        const roTz = (roL.x) * sT + (roL.z - tZOff) * cT;
        const rdTx = rdL.x * cT - rdL.z * sT;
        const rdTz = rdL.x * sT + rdL.z * cT;
        const tHit = rayBoxNormal(roTx, roL.y, roTz, rdTx, rdL.y, rdTz, -tw, hullH - 0.12, -tl, tw, hullH + 1.18, tl);
        if (tHit && (!chosen || tHit.t < chosen.t)) {
          chosen = {
            t: tHit.t, part: "turret",
            lx: roL.x + rdL.x * tHit.t, ly: roL.y + rdL.y * tHit.t, lz: roL.z + rdL.z * tHit.t,
            nx: tHit.nx, ny: tHit.ny, nz: tHit.nz // Exact turret-frame face normal (front/side/rear/roof!)
          };
        }
      }
      if (chosen && chosen.t < bestT) {
        bestT = chosen.t;
        bestHit = {
          rp, t: chosen.t,
          x: ox + dx * chosen.t, y: oy + dy * chosen.t, z: oz + dz * chosen.t,
          lx: chosen.lx, ly: chosen.ly, lz: chosen.lz,
          part: chosen.part,
          nx: chosen.nx, ny: chosen.ny, nz: chosen.nz
        };
      }
    }
    return bestHit;
  }

  // Unified LRF / FCS Target Raycast: Remote Players, Police Cars / Militia Patrols,
  // NPC Traffic, Land & Ocean Cryptids, Skinwalker, Savanna Mechas, Wildlife & Town NPCs!
  _raycastFcsTargets(ox, oy, oz, dx, dy, dz, maxT = 900) {
    let bestT = maxT;
    let best = null;

    const testSphere = (ref, label, gx, gy, gz, aimYOff, r, vx, vy, vz, hasVel, isRemotePlayer = false, rp = null) => {
      const ex = gx - ox, ey = (gy + aimYOff) - oy, ez = gz - oz;
      const proj = ex * dx + ey * dy + ez * dz;
      if (proj < 2.0 || proj - r > bestT) return;
      const rx = ex - dx * proj, ry = ey - dy * proj, rz = ez - dz * proj;
      const d2 = rx * rx + ry * ry + rz * rz;
      if (d2 <= r * r) {
        const hitT = Math.max(2.0, proj - Math.sqrt(Math.max(0, r * r - d2)));
        if (hitT < bestT) {
          bestT = hitT;
          best = { t: hitT, ref, label, gx, gy, gz, aimYOff, vx, vy, vz, hasVel, isRemotePlayer, rp };
        }
      }
    };

    // 1. Remote Player Vehicles (exact OBB) & On-Foot Remote Players
    const obb = this._raycastRemotePlayersOBB(ox, oy, oz, dx, dy, dz, bestT);
    if (obb && obb.t < bestT) {
      bestT = obb.t;
      const rp = obb.rp;
      best = {
        t: obb.t, ref: rp, label: rp.callsign || "TARGET",
        gx: rp.gx, gy: rp.gy, gz: rp.gz, aimYOff: 1.4,
        vx: rp.vx || 0, vy: 0, vz: rp.vz || 0, hasVel: true,
        isRemotePlayer: true, rp
      };
    }
    if (this.network && this.network.remotePlayers) {
      for (const [, rp] of this.network.remotePlayers.entries()) {
        if (!rp.onFoot || rp.ridingWithPeerId || rp.ridingPlanePeerId || rp.plane || rp.boat || rp.playerDead) continue;
        const fx = rp.footX !== undefined ? rp.footX : rp.gx;
        const fy = rp.footY !== undefined ? rp.footY : rp.gy;
        const fz = rp.footZ !== undefined ? rp.footZ : rp.gz;
        testSphere(rp, rp.callsign || "PLAYER", fx, fy, fz, 1.0, 1.35, rp.vx || 0, 0, rp.vz || 0, true, true, rp);
      }
    }

    // 2. Local Police Cars & Militia Patrols (Militsiya, Zolotoy Police Lambo, OMON BTR-80, Spetsnaz T-72B)
    if (this.militiaPatrols && this.militiaPatrols.length > 0) {
      for (let i = 0; i < this.militiaPatrols.length; i++) {
        const p = this.militiaPatrols[i];
        if (!p || p.dead) continue;
        const lbl = p.tier === "toroferro_v12" ? "POLICE LAMBO" : (p.isTank ? "SPETSNAZ T-72B" : (p.isHeavy ? "OMON BTR-80" : "MILITSIYA"));
        const rad = p.isTank ? 3.8 : (p.isHeavy ? 3.3 : 2.6);
        const yOff = p.isTank ? 1.5 : 1.2;
        const pvx = p.vx || (Math.sin(p.yaw || 0) * (p.spd || 0));
        const pvz = p.vz || (Math.cos(p.yaw || 0) * (p.spd || 0));
        testSphere(p, lbl, p.gx, p.gy, p.gz, yOff, rad, pvx, 0, pvz, true);
      }
    }

    // 3. Remote Synced Police Patrols (LAN Multiplayer)
    if (this.remotePolicePatrols && this.remotePolicePatrols.size > 0) {
      for (const [, arr] of this.remotePolicePatrols.entries()) {
        for (let i = 0; i < arr.length; i++) {
          const p = arr[i];
          if (!p || p.dead) continue;
          const lbl = p.tier === "toroferro_v12" ? "POLICE LAMBO" : (p.isTank ? "SPETSNAZ T-72B" : (p.isHeavy ? "OMON BTR-80" : "MILITSIYA"));
          const rad = p.isTank ? 3.8 : (p.isHeavy ? 3.3 : 2.6);
          const yOff = p.isTank ? 1.5 : 1.2;
          const pvx = Math.sin(p.yaw || 0) * (p.spd || 0);
          const pvz = Math.cos(p.yaw || 0) * (p.spd || 0);
          testSphere(p, lbl, p.gx, p.gy, p.gz, yOff, rad, pvx, 0, pvz, true);
        }
      }
    }

    // 4. NPC Traffic Cars & Wildlife (EntityManager)
    if (this.entities) {
      if (this.entities.npcTraffic) {
        const cars = this.entities.npcTraffic;
        for (let i = 0; i < cars.length; i++) {
          const c = cars[i];
          if (!c || !c.active || c.exploded) continue;
          const lbl = c.pers === "police_savanna" ? "ZOLOTOY POLICE" : (c.name ? c.name.toUpperCase() : "NPC VEHICLE");
          const rad = c.pers === "trucker" ? 3.2 : 2.6;
          const cvx = Math.sin(c.yaw || 0) * (c.curSpd || 0) + (c.knockVx || 0);
          const cvz = Math.cos(c.yaw || 0) * (c.curSpd || 0) + (c.knockVz || 0);
          testSphere(c, lbl, c.gx, c.gy, c.gz, 1.2, rad, cvx, 0, cvz, true);
        }
      }
      const wildlifeGroups = [
        [this.entities.deers, "DEER", 1.1, 1.8],
        [this.entities.goats, "GOAT", 0.9, 1.6],
        [this.entities.camels, "CAMEL", 1.5, 2.1],
        [this.entities.zebras, "ZEBRA", 1.2, 1.8],
        [this.entities.giraffes, "GIRAFFE", 2.5, 2.5],
        [this.entities.boars, "BOAR", 0.8, 1.5],
        [this.entities.polarBears, "POLAR BEAR", 1.2, 2.2],
        [this.entities.radWolves, "RAD-WOLF", 0.8, 1.6]
      ];
      for (let g = 0; g < wildlifeGroups.length; g++) {
        const [arr, lbl, yOff, rad] = wildlifeGroups[g];
        if (!arr) continue;
        for (let i = 0; i < arr.length; i++) {
          const a = arr[i];
          if (!a || a.dead || (a.mesh && !a.mesh.visible)) continue;
          testSphere(a, lbl, a.gx, a.gy, a.gz, yOff, rad, 0, 0, 0, false);
        }
      }
    }

    // 5. Land Cryptids (Yeti, Frost Giant, Sandwyrm, Klaxon Stalker, Vulkan T-Rex, Tetsujira, Brachiosaurus)
    if (this.cryptids) {
      if (this.cryptids.allList) {
        for (let i = 0; i < this.cryptids.allList.length; i++) {
          const c = this.cryptids.allList[i];
          if (!c || c.state === "dormant" || c.state === "submerged" || c.state === "resting") continue;
          if (c.mesh && !c.mesh.visible) continue;
          let lbl = "CRYPTID", yOff = 4.0, rad = 5.0;
          if (c.kind === "godzilla")       { lbl = "TETSUJIRA";      yOff = 24.0; rad = 22.0; }
          else if (c.kind === "sandworm")  { lbl = "SANDWYRM";       yOff = 8.0;  rad = 18.0; }
          else if (c.kind === "sirenhead") { lbl = "KLAXON STALKER"; yOff = 9.0;  rad = 6.5;  }
          else if (c.kind === "trex")      { lbl = "VULKAN T-REX";   yOff = 5.5;  rad = 6.5;  }
          else if (c.kind === "yeti")      { lbl = "YETI";           yOff = 2.4;  rad = 3.2;  }
          else if (c.kind === "snowman")   { lbl = "FROST GIANT";    yOff = 3.2;  rad = 3.5;  }
          else if (c.kind === "moroz")     { lbl = "MOROZ-WRAITH";   yOff = 2.6;  rad = 3.4;  }
          testSphere(c, lbl, c.gx, c.gy, c.gz, yOff, rad, 0, 0, 0, false);
        }
      }
      if (this.cryptids.brachios) {
        for (let i = 0; i < this.cryptids.brachios.length; i++) {
          const b = this.cryptids.brachios[i];
          if (!b || (b.mesh && !b.mesh.visible)) continue;
          testSphere(b, "BRACHIOSAURUS", b.gx, b.gy, b.gz, 8.0, 6.5, 0, 0, 0, false);
        }
      }
    }

    // 6. Ocean Cryptids (Ghost Yamato, El Gran Maja Megalodon, The Bloop Kraken)
    if (this.oceanCryptids) {
      const oc = this.oceanCryptids;
      if (oc.yamato && oc.yamato.state !== "dormant" && (!oc.yamato.mesh || oc.yamato.mesh.visible)) {
        testSphere(oc.yamato, "GHOST YAMATO", oc.yamato.gx, oc.yamato.gy, oc.yamato.gz, 14.0, 36.0, 0, 0, 0, false);
      }
      if (oc.megalodon && oc.megalodon.state !== "dormant" && (!oc.megalodon.mesh || oc.megalodon.mesh.visible)) {
        testSphere(oc.megalodon, "EL GRAN MAJA", oc.megalodon.gx, oc.megalodon.gy, oc.megalodon.gz, 2.5, 14.0, 0, 0, 0, false);
      }
      if (oc.kraken && oc.kraken.state !== "dormant" && (!oc.kraken.mesh || oc.kraken.mesh.visible)) {
        testSphere(oc.kraken, "THE BLOOP", oc.kraken.gx, oc.kraken.gy, oc.kraken.gz, 10.0, 26.0, 0, 0, 0, false);
      }
    }

    // 7. Skinwalker (Local & Remote)
    if (this.skinwalker) {
      const sw = this.skinwalker;
      if (sw.state && sw.state !== "dormant") {
        testSphere(sw, "SKINWALKER", sw.gx, sw.gy, sw.gz, 1.6, 2.2, 0, 0, 0, false);
      }
      if (sw.remoteSkinwalkers && sw.remoteSkinwalkers.size > 0) {
        for (const [, rsw] of sw.remoteSkinwalkers.entries()) {
          if (!rsw || rsw.state === "dormant") continue;
          testSphere(rsw, "SKINWALKER", rsw.gx, rsw.gy, rsw.gz, 1.6, 2.2, 0, 0, 0, false);
        }
      }
    }

    // 8. Savanna Mechas (EINHEIT-01/02/03)
    if (this.savannaMechas && this.savannaMechas.mechas) {
      const mechas = this.savannaMechas.mechas;
      for (let i = 0; i < mechas.length; i++) {
        const m = mechas[i];
        if (!m || (m.root && !m.root.visible)) continue;
        const gyM = m.gy !== undefined ? m.gy : this.world.getTerrainInfo(m.gx, m.gz, false).height;
        testSphere(m, (m.id || "EINHEIT").toUpperCase(), m.gx, gyM, m.gz, 32.0, 18.0, 0, 0, 0, false);
      }
    }

    // 9. Town NPCs
    if (this.townNpcs && this.townNpcs.npcs) {
      const npcs = this.townNpcs.npcs;
      for (let i = 0; i < npcs.length; i++) {
        const n = npcs[i];
        if (!n || (n.mesh && !n.mesh.visible)) continue;
        testSphere(n, "CITIZEN", n.gx, n.gy, n.gz, 1.0, 1.3, n.vx || 0, n.vy || 0, n.vz || 0, true);
      }
    }

    return best;
  }

  // #19 Unified Tank / Autocannon Raycast vs Town NPCs, Police Patrols, Wildlife & On-Foot Players
  _raycastGroundCombatTargets(ox, oy, oz, dx, dy, dz, maxT, cal, dmg, label) {
    let bestT = maxT;
    let hit = null;
    if (this.townNpcs && this.townNpcs.applyBulletHit) {
      const nH = this.townNpcs.applyBulletHit(ox, oy, oz, dx, dy, dz, bestT, dmg, this.audio, this.particles, this.ui, this, label);
      if (nH && nH.hit) { bestT = nH.t; hit = { kind: "npc", t: nH.t, x: nH.hx, y: nH.hy, z: nH.hz }; }
    }
    if (this.northIslands && this.northIslands.applyBulletHit) {
      const niH = this.northIslands.applyBulletHit(ox, oy, oz, dx, dy, dz, bestT, dmg, this.audio, this.particles, this.ui, this);
      if (niH && niH.hit) { bestT = niH.dist; hit = { kind: "npc", t: niH.dist, x: ox + dx * niH.dist, y: oy + dy * niH.dist, z: oz + dz * niH.dist }; }
    }
    if (this.militiaPatrols && this.militiaPatrols.length > 0) {
      for (const pat of this.militiaPatrols) {
        if (pat.dead) continue;
        const vx = pat.gx - ox, vy = (pat.gy + 1.2) - oy, vz = pat.gz - oz;
        const pr = vx * dx + vy * dy + vz * dz;
        if (pr < 1.5 || pr > bestT) continue;
        const p2 = (vx - dx * pr) ** 2 + (vy - dy * pr) ** 2 + (vz - dz * pr) ** 2;
        const r = pat.isTank ? 3.4 : (pat.isHeavy ? 2.9 : 2.4);
        if (p2 < r * r) { bestT = pr; hit = { kind: "patrol", t: pr, x: ox + dx * pr, y: oy + dy * pr, z: oz + dz * pr, pat }; }
      }
    }
    if (this.aiEntities && this.aiEntities.animals) {
      for (const an of this.aiEntities.animals) {
        if (an.dead) continue;
        const vx = an.gx - ox, vy = (an.gy + 0.9) - oy, vz = an.gz - oz;
        const pr = vx * dx + vy * dy + vz * dz;
        if (pr < 1.5 || pr > bestT) continue;
        const p2 = (vx - dx * pr) ** 2 + (vy - dy * pr) ** 2 + (vz - dz * pr) ** 2;
        if (p2 < 2.2 * 2.2) { bestT = pr; hit = { kind: "animal", t: pr, x: ox + dx * pr, y: oy + dy * pr, z: oz + dz * pr }; }
      }
    }
    if (this.network && this.network.remotePlayers) {
      for (const [pid, rp] of this.network.remotePlayers.entries()) {
        if (!rp.onFoot || rp.ridingWithPeerId || rp.ridingPlanePeerId || rp.plane || rp.boat || rp.playerDead) continue;
        const tx = rp.footX !== undefined ? rp.footX : rp.gx;
        const ty = (rp.footY !== undefined ? rp.footY : rp.gy) + 1.0;
        const tz = rp.footZ !== undefined ? rp.footZ : rp.gz;
        const vx = tx - ox, vy = ty - oy, vz = tz - oz;
        const pr = vx * dx + vy * dy + vz * dz;
        if (pr < 1.5 || pr > bestT) continue;
        const ex = vx - dx * pr, ey = vy - dy * pr, ez = vz - dz * pr;
        const rad = cal >= 100 ? 1.45 : 0.90;
        if (ex * ex + ez * ez < rad * rad && Math.abs(ey) < 1.35) {
          bestT = pr;
          hit = { kind: "remote_foot", t: pr, x: ox + dx * pr, y: oy + dy * pr, z: oz + dz * pr, pid, rp };
        }
      }
    }
    if (hit) {
      if (hit.kind === "patrol" && this._damageMilitiaPatrolsAt) {
        this._damageMilitiaPatrolsAt(hit.x, hit.y, hit.z, cal >= 100 ? 7.5 : 4.2, dmg);
        if (this.showCombatHitmarker) this.showCombatHitmarker("crit", `MILITIA -${dmg}`);
      } else if (hit.kind === "animal" && this.aiEntities && this.aiEntities.hitAnimalAt) {
        this.aiEntities.hitAnimalAt(hit.x, hit.y, hit.z, 3.8, dmg, label);
        if (this.showCombatHitmarker) this.showCombatHitmarker("crit", "TARGET HIT");
      } else if (hit.kind === "npc") {
        if (this.showCombatHitmarker) this.showCombatHitmarker("crit", "NPC HIT");
      } else if (hit.kind === "remote_foot") {
        if (this.showCombatHitmarker) this.showCombatHitmarker("crit", `HIT ${hit.rp.callsign || "PLAYER"}`);
      }
    }
    return hit;
  }

  _getArmorProfile(spec, vs) {
    const id = spec ? spec.id : "";
    const hasK5 = (id === "t72" && !!(vs && vs.upgrades && vs.upgrades.t72Kontakt5));
    if (spec && spec.isSchreckensfurst) {
      return { front: 900, turret: 950, turretFront: 950, turretSide: 420, turretRear: 180, sideFront: 460, sideRear: 200, rear: 180, roof: 85, belly: 65 };
    }
    if (id === "t72") {
      return { front: hasK5 ? 560 : 460, turret: hasK5 ? 640 : 540, turretFront: hasK5 ? 640 : 540, turretSide: hasK5 ? 240 : 190, turretRear: 95, sideFront: 120, sideRear: 80, rear: 50, roof: 45, belly: 35 };
    }
    if (id === "harimau") {
      return { front: 210, turret: 230, turretFront: 230, turretSide: 105, turretRear: 60, sideFront: 95, sideRear: 65, rear: 45, roof: 35, belly: 30 };
    }
    if (id === "shilka") {
      return { front: 28, turret: 24, turretFront: 24, turretSide: 18, turretRear: 15, sideFront: 18, sideRear: 16, rear: 15, roof: 12, belly: 10 };
    }
    if (id === "btr80" || id === "komodo_turret" || id === "komodo_std" || id === "komodo_recon") {
      return { front: 26, turret: 22, turretFront: 22, turretSide: 16, turretRear: 14, sideFront: 16, sideRear: 14, rear: 12, roof: 10, belly: 10 };
    }
    return { front: 6, turret: 6, turretFront: 6, turretSide: 6, turretRear: 5, sideFront: 6, sideRear: 6, rear: 6, roof: 5, belly: 5 };
  }

  toggleArmorViewer() {
    if (!this.vehicle || !this.vehicleRig || !this.vehicleRig.setArmorViewerMode) return;
    this.armorViewerActive = !this.armorViewerActive;
    const prof = this._getArmorProfile(this.vehicle.spec, this.vehicle.vState);
    this.vehicleRig.setArmorViewerMode(this.armorViewerActive, prof);
    const ban = document.getElementById("armor-viewer-banner");
    const tip = document.getElementById("armor-viewer-tooltip");
    if (ban) ban.classList.toggle("hidden", !this.armorViewerActive);
    if (tip && !this.armorViewerActive) tip.classList.add("hidden");
  }

  _updateArmorViewerTooltip() {
    const tip = document.getElementById("armor-viewer-tooltip");
    if (!tip || !this.armorViewerActive || !this.vehicleRig || !this.camera) return;
    this._armorRaycaster.setFromCamera(this._armorMouseNdc, this.camera);
    const rawHits = this._armorRaycaster.intersectObject(this.vehicleRig.root, true);
    const hit = rawHits.find((h) => {
      const o = h.object;
      if (!o || !o.visible || o.renderOrder >= 10) return false;
      const m0 = Array.isArray(o.material) ? o.material[0] : o.material;
      return !!(m0 && !m0.transparent && m0.depthWrite !== false);
    });
    if (!hit) { tip.classList.add("hidden"); return; }
    const sp = this.vehicle.spec;
    const prof = this._getArmorProfile(sp, this.vehicle.vState);
    const localPt = this.vehicleRig.root.worldToLocal(hit.point.clone());
    const halfW = (sp.bodyWidth || 3.2) * 0.42;
    const halfL = (sp.bodyLen || 6.2) * 0.34;
    const turretY = sp.isSchreckensfurst ? 1.52 : (sp.isTracked ? 1.46 : 1.65);
    const roofY   = sp.isSchreckensfurst ? 2.48 : (sp.isTracked ? 2.28 : 2.30);
    let zoneName = "FRONT GLACIS", nominal = prof.front;
    if (localPt.y > roofY) { zoneName = "ROOF ARMOR"; nominal = prof.roof; }
    else if (localPt.y > turretY) {
      const tSideW = halfW * 0.62, tRearZ = -halfL * 0.55;
      if (localPt.z < tRearZ) { zoneName = "TURRET REAR / BUSTLE"; nominal = prof.turretRear; }
      else if (Math.abs(localPt.x) > tSideW && localPt.z < halfL * 0.45) { zoneName = "TURRET SIDE"; nominal = prof.turretSide; }
      else { zoneName = "TURRET FRONT / MANTLET"; nominal = prof.turretFront; }
    }
    else if (localPt.y < 0.34) { zoneName = "BELLY PLATE"; nominal = prof.belly; }
    else if (Math.abs(localPt.x) > halfW) {
      zoneName = localPt.z >= 0 ? "FRONT-SIDE HULL" : "REAR-SIDE HULL";
      nominal = localPt.z >= 0 ? prof.sideFront : prof.sideRear;
    } else if (localPt.z < -halfL) { zoneName = "REAR HULL / ENGINE DECK"; nominal = prof.rear; }

    let angleDeg = 0;
    if (hit.face && hit.object) {
      const worldN = hit.face.normal.clone().transformDirection(hit.object.matrixWorld).normalize();
      const viewDir = this.camera.position.clone().sub(hit.point).normalize();
      const cosT = Math.max(0.15, Math.min(1.0, Math.abs(worldN.dot(viewDir))));
      angleDeg = Math.acos(cosT) * (180 / Math.PI);
    }
    const effMm = Math.round(nominal / Math.max(0.28, Math.cos(angleDeg * Math.PI / 180)));
    tip.innerHTML = `<div style="color:#38bdf8;font-weight:900;">${zoneName}</div>`
      + `<div>Nominal: <b>${nominal} mm</b> RHA</div>`
      + `<div>Impact Angle: <b>${angleDeg.toFixed(1)}°</b></div>`
      + `<div style="color:#fde047;">Effective LOS: <b>${effMm} mm</b></div>`;
    tip.style.left = Math.min(window.innerWidth - 230, this._armorMousePx.x + 16) + "px";
    tip.style.top = Math.min(window.innerHeight - 110, this._armorMousePx.y + 16) + "px";
    tip.classList.remove("hidden");
  }

  toggleFcsLaser() {
    if (!this.vehicle || this.onFoot) return;
    const vid = this.vehicle.vState.vehicleId;
    if (vid !== "pzkpfw_140a4" && vid !== "harimau" && vid !== "t72") {
      this.ui.toast("FCS & 2-Axis Gun Stabilizer is equipped on PzKpfw 140A4, Harimau & T-72B!", true);
      return;
    }
    this.fcsLaserOn = !this.fcsLaserOn;
    if (this.fcsLaserOn && this.camera) {
      const cd = this._tmpCamDir;
      this.camera.getWorldDirection(cd);
      this.fcsWorldYaw = Math.atan2(cd.x, cd.z);
      this.fcsWorldPitch = Math.max(-0.75, Math.min(0.95, Math.asin(Math.max(-0.98, Math.min(0.98, cd.y)))));
    }
    this.fcsPitchClamped = "";
    if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
    this.ui.toast(this.fcsLaserOn
      ? "🎯 FCS & 2-AXIS STABILIZER ACTIVE (Gun stays level on rough terrain!)"
      : "🔇 FCS & Stabilizer OFF (Manual Turret Mode)");
  }

  _applyIncomingOrdnanceDamage(hx, hy, hz, shell = "he", caliberMm = 125, fromSelf = false, ox = undefined, oy = undefined, oz = undefined, shooterPeerId = null, hitInfo = null) {
    // v19.8 TANK / ROCKET / MISSILE / AUTOCANNON BLASTS VS TOWN NPCS & MILITIA PATROLS (With Militia Fines!)
    if (fromSelf) {
      const blastRad = (shell === "therm" || shell === "therm140") ? 28.0 : ((shell === "rocket122" || shell === "rlg140") ? 22.0 : (caliberMm >= 100 ? 16.5 : (caliberMm >= 23 ? 8.5 : 4.5)));
      const blastPwr = caliberMm >= 100 ? 1.45 : (caliberMm >= 23 ? 0.90 : 0.65);
      const srcLbl = `${Math.round(caliberMm)}mm ${String(shell).toUpperCase()}`;
      if (this.townNpcs && this.townNpcs.applyExplosionBlast) {
        this.townNpcs.applyExplosionBlast(hx, hy, hz, blastRad, blastPwr, this.audio, this.particles, this.ui, this, srcLbl);
      }
      if (this.northIslands && this.northIslands.applyExplosionBlast) {
        this.northIslands.applyExplosionBlast(hx, hy, hz, blastRad, caliberMm >= 100 ? 180 : 65, this.audio, this.particles, this.ui, this);
      }
      if (this._damageMilitiaPatrolsAt) {
        this._damageMilitiaPatrolsAt(hx, hy, hz, blastRad, caliberMm >= 100 ? 160 : (caliberMm >= 23 ? 48 : 25));
      }
    }
    // v19.2 AIRCRAFT DAMAGE ROUTING (Shilka AA flak, tank cannons, fighter cannons & AAMs vs active local plane!)
    if (this.planes && this.planes.activePlane) {
      if (fromSelf) return;
      const ap = this.planes.activePlane;
      const isDirectAir = !!(hitInfo && hitInfo.hitPeerId && this.network && hitInfo.hitPeerId === this.network.peerId);
      const dAir = Math.hypot(hx - ap.gx, hy - ap.gy, hz - ap.gz);
      const flakRad = (caliberMm >= 100) ? 26.0 : ((caliberMm >= 20) ? 16.0 : 9.0);
      if (isDirectAir || dAir <= flakRad) {
        const dmg = (caliberMm >= 100) ? 95 : ((caliberMm >= 23) ? 26 : Math.max(10, caliberMm * 0.9));
        const srcLbl = caliberMm === 23 ? "ZSU-23-4 SHILKA FLAK" : `${Math.round(caliberMm)}mm ${String(shell).toUpperCase()}`;
        this.planes.damageLocalPlane(dmg, srcLbl, this);
      }
      return;
    }
    if (this.onFoot && !this.playerDead) {
      const dExpF = Math.hypot(hx - this.playerFoot.x, hz - this.playerFoot.z);
      const expRad = caliberMm >= 100 ? 18.0 : (caliberMm >= 23 ? 8.5 : 4.0);
      if (dExpF < expRad + 12) {
        const prox = Math.max(0, 1.0 - dExpF / (expRad + 12));
        this.triggerShellShock(Math.min(1.0, 0.45 + prox * 0.65), dExpF < expRad);
      }
      if (dExpF < expRad) {
        const splashDmg = (caliberMm >= 100 ? 95 : 42) * Math.max(0.25, 1.0 - dExpF / expRad);
        const kAng = Math.atan2(this.playerFoot.x - hx, this.playerFoot.z - hz);
        this.damageLocalPlayer(splashDmg, `${Math.round(caliberMm)}mm Blast`, { x: Math.sin(kAng) * 11, y: 5.5, z: Math.cos(kAng) * 11 }, true, shooterPeerId);
      }
      if (!hitInfo || !hitInfo.hitPeerId || !this.network || hitInfo.hitPeerId !== this.network.peerId) return;
    }
    if (!this.vehicle) return;
    const isDirectHit = !!(hitInfo && hitInfo.hitPeerId && this.network && hitInfo.hitPeerId === this.network.peerId);
    if (this.onFoot && !isDirectHit && Math.hypot(hx - this.vehicle.pos.x, hz - this.vehicle.pos.z) > 14.0) return;
    const vs = this.vehicle.vState, spec = this.vehicle.spec;
    const vx = this.vehicle.pos.x, vy = this.vehicle.pos.y + 1.0, vz = this.vehicle.pos.z;
    const dist = Math.hypot(hx - vx, hz - vz);
    const dy = Math.abs(hy - vy);

    const isAp     = (shell === "ap" || shell === "ap140");
    const isHesh   = (shell === "hesh140" || shell === "hesh");
    const isTherm  = (shell === "therm" || shell === "therm140");
    const isRocket = (shell === "rocket122" || shell === "rlg140");
    const isHe     = (shell === "he" || isHesh || isRocket);
    const isAuto   = (shell === "auto40" || shell === "auto30" || shell === "auto23" || shell === "mg" || (!isAp && !isHe && !isTherm && caliberMm <= 45));
    if (isAp && fromSelf) return;
    if (isDirectHit) {
      if (dist > 28.0 || dy > 14.0) return;
    } else {
      const hullApRad = Math.max(4.6, (spec.bodyLen || 6.5) * 0.65);
      const maxRad = isAp ? hullApRad : (isTherm ? 32.0 : (shell === "rocket122" ? 30.0 : (isHe ? 19.0 : (caliberMm >= 35 ? 6.2 : 4.2))));
      if (dist > maxRad || dy > (isAp ? 4.2 : 12.0)) return;
    }

    const is140 = !!spec.isSchreckensfurst;
    const isTank = !!spec.isTracked;
    const hasK5 = (spec.id === "t72" && !!(vs.upgrades && vs.upgrades.t72Kontakt5));
    const hasEra = is140 || hasK5;
    const isArmored = is140 || isTank || spec.id === "btr80" || spec.id === "komodo_turret" || spec.id === "komodo_std" || spec.id === "komodo_recon" || spec.id === "shilka" || spec.id === "harimau";

    const origX = (ox !== undefined && ox !== null && isFinite(ox)) ? ox : hx;
    const origY = (oy !== undefined && oy !== null && isFinite(oy)) ? oy : hy;
    const origZ = (oz !== undefined && oz !== null && isFinite(oz)) ? oz : hz;

    // 1. DONNERSCHILD APS ACTIVE INTERCEPT (PzKpfw 140A4 mid-air airburst intercept of HE/HESH/Thermobaric/122mm/RLG!)
    if (is140 && !fromSelf && this.apsFlashTimer > 0 && (isHe || isTherm || isRocket)) {
      const toSrc = new THREE.Vector3(origX - vx, origY - vy, origZ - vz);
      if (toSrc.lengthSq() < 0.25) toSrc.set(hx - vx, Math.max(1.5, hy - vy), hz - vz);
      if (toSrc.lengthSq() < 0.01) toSrc.set(0, 1, 1);
      toSrc.normalize();
      const ix = vx + toSrc.x * 6.5, iy = vy + 1.4 + Math.max(0.2, toSrc.y * 4.5), iz = vz + toSrc.z * 6.5;
      if (this.particles) {
        this.particles.emitCrashBurst(ix, iy, iz, 1.5, "rock", this.weather.weather);
        for (let k = 0; k < 14; k++) {
          this.particles.emitRGB(
            ix + (Math.random() - 0.5) * 1.4, iy + (Math.random() - 0.5) * 1.2, iz + (Math.random() - 0.5) * 1.4,
            (Math.random() - 0.5) * 14, 1.5 + Math.random() * 6, (Math.random() - 0.5) * 14,
            0.38, 0.96, 1.0, 0.42 + Math.random() * 0.22, -4.0, 1.8
          );
        }
      }
      if (this.audio && this.audio.playApsIntercept) this.audio.playApsIntercept();
      this.cameraShake = Math.max(this.cameraShake, 0.28);
      if (this.ui) this.ui.toast(`🛡️ DONNERSCHILD APS INTERCEPTED ${Math.round(caliberMm)}mm ${shell.toUpperCase()} IN MID-AIR!`);
      this._sendArmorHitAck(shooterPeerId, { outcome: "aps", zone: "APS", shell, cal: Math.round(caliberMm) });
      return;
    }

    // 2. TRANSFORM INCOMING SHOT VECTOR INTO LOCAL VEHICLE FRAME (Exact OBB Face Normals + Directional Zones!)
    const invQuat = this._tmpInvQuat.copy(this.vehicle.quat).invert();
    const toShooterW = new THREE.Vector3(origX - hx, origY - hy, origZ - hz);
    if (toShooterW.lengthSq() < 0.25) {
      toShooterW.set(hx - vx, hy - vy, hz - vz);
      if (toShooterW.lengthSq() < 0.04) toShooterW.set(0, 0.2, 1).applyQuaternion(this.vehicle.quat);
    }
    toShooterW.normalize();
    const shotDirW = toShooterW.clone().negate();
    const toShooterL = toShooterW.clone().applyQuaternion(invQuat).normalize();

    const prof = this._getArmorProfile(spec, vs);
    const hasExactObb = isDirectHit && isFinite(hitInfo.lx) && isFinite(hitInfo.ly) && isFinite(hitInfo.lz) && isFinite(hitInfo.nx);
    const hitLocalPt = hasExactObb
      ? new THREE.Vector3(hitInfo.lx, hitInfo.ly, hitInfo.lz)
      : new THREE.Vector3(hx - vx, hy - this.vehicle.pos.y, hz - vz).applyQuaternion(invQuat);
    const hitH = hitLocalPt.y;
    const hitLocalZ = hitLocalPt.z;

    let zone = "FRONT";
    let zoneLabel = "FRONT GLACIS";
    let zoneRha = prof.front;
    let eraFace = "front";
    let sideSign = hitLocalPt.x < 0 ? -1 : 1;
    let isSideHit = false;
    const zoneNormalL = new THREE.Vector3(0, 0.34, 0.94).normalize();

    if (hasExactObb) {
      const fnx = hitInfo.nx, fny = hitInfo.ny, fnz = hitInfo.nz;
      if (hitInfo.part === "turret") {
        zone = "TURRET";
        // hitInfo normal is already in turret-local space (fnx=side, fny=roof, fnz=front/rear)!
        const tYaw = this.btrTurretYaw || 0;
        const cT = Math.cos(tYaw), sT = Math.sin(tYaw);
        if (fny > 0.72) {
          zone = "ROOF"; zoneLabel = "TURRET ROOF"; zoneRha = prof.roof; eraFace = null;
          zoneNormalL.set(0, 1, 0);
        } else if (Math.abs(fnx) > 0.65) {
          isSideHit = true;
          sideSign = fnx < 0 ? -1 : 1;
          zoneLabel = (sideSign < 0 ? "LEFT " : "RIGHT ") + "TURRET SIDE";
          zoneRha = prof.turretSide;
          eraFace = sideSign < 0 ? "left" : "right";
          // Rotate turret-side normal into hull local space for exact impact angle!
          zoneNormalL.set(fnx * cT + fnz * sT, 0.14, -fnx * sT + fnz * cT).normalize();
        } else if (fnz >= 0) {
          zoneLabel = "TURRET FRONT / MANTLET";
          zoneRha = prof.turretFront;
          eraFace = "front";
          zoneNormalL.set(fnx * cT + fnz * sT, 0.24, -fnx * sT + fnz * cT).normalize();
        } else {
          zoneLabel = "TURRET REAR / BUSTLE";
          zoneRha = prof.turretRear;
          eraFace = null;
          zoneNormalL.set(fnx * cT + fnz * sT, 0.08, -fnx * sT + fnz * cT).normalize();
        }
      } else {
        // Exact HULL OBB hit!
        if (fny > 0.72) {
          zone = "ROOF"; zoneLabel = "HULL DECK / ROOF"; zoneRha = prof.roof; eraFace = null;
          zoneNormalL.set(0, 1, 0);
        } else if (fny < -0.72) {
          zone = "BELLY"; zoneLabel = "BELLY PLATE"; zoneRha = prof.belly; eraFace = null;
          zoneNormalL.set(0, -1, 0);
        } else if (Math.abs(fnx) > 0.65) {
          isSideHit = true;
          sideSign = fnx < 0 ? -1 : 1;
          zoneRha = (hitLocalZ >= 0) ? prof.sideFront : prof.sideRear;
          eraFace = sideSign < 0 ? "left" : "right";
          if (isTank && hitH < 0.90) {
            zone = "TRACKS";
            zoneLabel = (sideSign < 0 ? "LEFT TRACK / LOWER SIDE" : "RIGHT TRACK / LOWER SIDE");
            zoneNormalL.set(sideSign, 0.04, 0).normalize();
          } else {
            zone = "SIDE";
            zoneLabel = (sideSign < 0 ? "LEFT " : "RIGHT ") + (hitLocalZ >= 0 ? "FRONT-SIDE HULL" : "REAR-SIDE HULL");
            zoneNormalL.set(sideSign, 0.06, 0).normalize();
          }
        } else if (fnz >= 0) {
          zone = "FRONT"; zoneLabel = "FRONT GLACIS"; zoneRha = prof.front; eraFace = "front";
          zoneNormalL.set(0, isTank ? 0.42 : 0.24, isTank ? 0.91 : 0.97).normalize();
        } else {
          zone = "REAR"; zoneLabel = "REAR ENGINE DECK"; zoneRha = prof.rear; eraFace = null;
          zoneNormalL.set(0, 0.12, -0.99).normalize();
        }
      }
    } else {
      // Fallback for blast/splash or legacy hits without OBB face metadata
      const ax = toShooterL.x, az = toShooterL.z;
      isSideHit = Math.abs(ax) > Math.abs(az) * 0.85;
      sideSign = ax < 0 ? -1 : 1;
      const isDirectBelly = (dist < 2.8 && hitH < -0.10);
      if (hitH > 2.35 && dist < 3.6) {
        zone = "ROOF"; zoneLabel = "ROOF ARMOR"; zoneRha = prof.roof; eraFace = null;
        zoneNormalL.set(0, 1, 0);
      } else if (isDirectBelly) {
        zone = "BELLY"; zoneLabel = "BELLY PLATE"; zoneRha = prof.belly; eraFace = null;
        zoneNormalL.set(0, -1, 0);
      } else if (isTank && isSideHit && hitH < 0.95) {
        zone = "TRACKS"; zoneLabel = sideSign < 0 ? "LEFT TRACK" : "RIGHT TRACK";
        zoneRha = (hitLocalZ >= 0) ? prof.sideFront : prof.sideRear;
        eraFace = sideSign < 0 ? "left" : "right";
        zoneNormalL.set(sideSign, 0.04, 0).normalize();
      } else if (isArmored && hitH > 1.50) {
        zone = "TURRET";
        if (isSideHit) {
          zoneLabel = (sideSign < 0 ? "LEFT " : "RIGHT ") + "TURRET SIDE";
          zoneRha = prof.turretSide;
          eraFace = sideSign < 0 ? "left" : "right";
          zoneNormalL.set(sideSign, 0.14, 0).normalize();
        } else if (az >= 0) {
          zoneLabel = "TURRET FRONT / MANTLET";
          zoneRha = prof.turretFront;
          eraFace = "front";
          zoneNormalL.set(0, 0.24, 0.97).normalize();
        } else {
          zoneLabel = "TURRET REAR / BUSTLE";
          zoneRha = prof.turretRear;
          eraFace = null;
          zoneNormalL.set(0, 0.10, -0.99).normalize();
        }
      } else if (isSideHit) {
        zone = "SIDE";
        zoneLabel = (sideSign < 0 ? "LEFT " : "RIGHT ") + (hitLocalZ >= 0 ? "FRONT-SIDE HULL" : "REAR-SIDE HULL");
        zoneRha = (hitLocalZ >= 0) ? prof.sideFront : prof.sideRear;
        eraFace = sideSign < 0 ? "left" : "right";
        zoneNormalL.set(sideSign, 0.06, 0).normalize();
      } else if (az >= 0) {
        zone = "FRONT"; zoneLabel = "FRONT GLACIS"; zoneRha = prof.front; eraFace = "front";
        zoneNormalL.set(0, isTank ? 0.42 : 0.24, isTank ? 0.91 : 0.97).normalize();
      } else {
        zone = "REAR"; zoneLabel = "REAR ENGINE DECK"; zoneRha = prof.rear; eraFace = null;
        zoneNormalL.set(0, 0.12, -0.99).normalize();
      }
    }

    // 3. REALISTIC SLOPED RHA + LONG-ROD APFSDS NORMALIZATION & CALIBER OVERMATCH!
    const rawCosTheta = Math.max(0.0, Math.min(1.0, Math.abs(toShooterL.dot(zoneNormalL))));
    const rawAngleDeg = Math.acos(Math.min(1.0, rawCosTheta)) * (180 / Math.PI);
    const overmatchRatio = caliberMm / Math.max(8, zoneRha);
    // Long-rod APFSDS normalizes into thin plates (caliber overmatch!) — e.g. 140mm APFSDS slices through Harimau 65-105mm side armor!
    const normDeg = isAp
      ? (4.0 + Math.min(18.0, Math.max(0, overmatchRatio - 0.85) * 14.0))
      : (isAuto ? Math.min(8.0, Math.max(0, overmatchRatio - 1.0) * 6.0) : 0);
    const impactAngleDeg = Math.max(0, rawAngleDeg - normDeg);
    const effCosTheta = Math.cos(impactAngleDeg * (Math.PI / 180));
    const fullSlopeFactor = 1.0 / Math.max(0.32, effCosTheta);
    // HESH plastic explosive squashes onto angled steel — ignores HALF of the slope angling bonus!
    const effSlopeFactor = isHesh ? (1.0 + (fullSlopeFactor - 1.0) * 0.5) : fullSlopeFactor;
    const effArmorMm = zoneRha * effSlopeFactor;

    const weaponPenMm = (caliberMm >= 140) ? (isAp ? 880 : (isHesh ? 490 : 520))
      : (caliberMm >= 120 ? (isAp ? 620 : 380)
      : (caliberMm >= 100 ? (isAp ? 480 : 340)
      : (caliberMm >= 35 ? 115
      : (caliberMm >= 28 ? 72
      : (caliberMm >= 20 ? 46
      : (caliberMm >= 14 ? 32 : 20))))));

    // 4. KONTAKT-5 ERA PER-SIDE REACTIVE DETONATION (T-72B w/ Kontakt-5 or PzKpfw 140A4)
    let eraTriggered = false;
    let eraDmgMult = 1.0;
    if (!this._eraCharges) this._resetEraCharges();
    if (hasEra && !fromSelf && eraFace && this._eraCharges[eraFace] > 0 && (isHe || isHesh || isTherm || isRocket)) {
      this._eraCharges[eraFace]--;
      eraTriggered = true;
      eraDmgMult = 0.45; // Cuts penetration & damage by 55%!
      if (this.particles) {
        this.particles.emitCrashBurst(hx, hy + 0.4, hz, 1.35, "rock", this.weather.weather);
        for (let k = 0; k < 14; k++) {
          this.particles.emitRGB(
            hx + (Math.random() - 0.5) * 1.1, hy + 0.3 + Math.random() * 0.7, hz + (Math.random() - 0.5) * 1.1,
            toShooterW.x * (5 + Math.random() * 7) + (Math.random() - 0.5) * 7,
            2.2 + Math.random() * 5.2,
            toShooterW.z * (5 + Math.random() * 7) + (Math.random() - 0.5) * 7,
            1.0, 0.68 + Math.random() * 0.25, 0.16, 0.38 + Math.random() * 0.25, -7.5, 1.4
          );
        }
      }
      if (this.audio && this.audio.playEraDetonation) this.audio.playEraDetonation();
      if (this.ui) this.ui.toast(`⚡ KONTAKT-5 ERA DETONATED (${eraFace.toUpperCase()})! (${this._eraCharges[eraFace]} left)`);
    }

    const effPenMm = weaponPenMm * eraDmgMult;
    const hlth = vs.health;

    // 5. AUTO-RICOCHET & HEAVY MBT NON-PENETRATION (with caliber overmatch & exposed track/optic chip!)
    // Overmatch >= 1.75x (e.g. 140mm vs <80mm plate) NEVER auto-ricochets!
    const apRicochetAngle = (overmatchRatio >= 1.75) ? 89 : (overmatchRatio >= 1.15 ? 82 : 75);
    const apObliqueBounce = isAp && isArmored && (rawAngleDeg > apRicochetAngle || effPenMm < effArmorMm);
    const heNonPen = (isHe && !isTherm && isArmored) && (effPenMm < effArmorMm * 0.92);
    const autoBounce = isAuto && (effPenMm < effArmorMm * 0.92);
    if (apObliqueBounce || heNonPen || autoBounce) {
      let trackSnapped = false;
      if (isAuto && isTank && (zone === "TRACKS" || (isSideHit && hitH < 1.15))) {
        const tKey = sideSign < 0 ? "trackL" : "trackR";
        const tDmg = caliberMm >= 35 ? 36 : (caliberMm >= 28 ? 26 : (caliberMm >= 20 ? 18 : 11));
        const prevT1 = (hlth[tKey] !== undefined ? hlth[tKey] : 100);
        hlth[tKey] = Math.max(0, prevT1 - tDmg);
        if (prevT1 >= 15 && hlth[tKey] < 15) {
          trackSnapped = true;
          if (this.ui) this.ui.toast(`💥 ${zoneLabel} SNAPPED BY ${Math.round(caliberMm)}mm FIRE! Repair with [X]!`, true);
        }
      } else if (isAuto && isArmored && (zone === "TURRET" || zone === "FRONT") && Math.random() < 0.35) {
        hlth.glass = Math.max(15, (hlth.glass !== undefined ? hlth.glass : 100) - (caliberMm >= 23 ? 12 : 6));
        if (this.vehicle.damageHeadlights) this.vehicle.damageHeadlights(16, 0);
      }

      const zoneNormalW = zoneNormalL.clone().applyQuaternion(this.vehicle.quat).normalize();
      const refl = shotDirW.clone().reflect(zoneNormalW).normalize();
      refl.y = Math.max(0.22, refl.y + 0.16);
      refl.normalize();
      const bounceDist = isAp ? 68 : 38;
      this._spawnTracerBeam(
        hx, hy, hz,
        hx + refl.x * bounceDist, hy + refl.y * bounceDist, hz + refl.z * bounceDist,
        isAp ? 0x7df9ff : 0xffe066,
        isAp ? 0.11 : 0.055
      );
      if (this.particles) {
        for (let k = 0; k < (isAp ? 14 : 8); k++) {
          this.particles.emitRGB(
            hx, hy + 0.15, hz,
            refl.x * (6 + Math.random() * 10) + (Math.random() - 0.5) * 6,
            2.2 + Math.random() * 5.0,
            refl.z * (6 + Math.random() * 10) + (Math.random() - 0.5) * 6,
            1.0, 0.85, 0.32, 0.32 + Math.random() * 0.2, -9.0, 1.2
          );
        }
      }
      if (this.audio && this.audio.playArmorRicochet) this.audio.playArmorRicochet(isAp ? 0.95 : 0.65);
      else if (this.audio) this.audio.playImpact(0.32);
      if (this.audio && this.audio.playArmorClang) this.audio.playArmorClang(caliberMm, true);
      if (!trackSnapped && this.ui) {
        this.ui.toast(`🛡 ${zoneLabel} RICOCHET! ${Math.round(effArmorMm)}mm eff vs ${Math.round(effPenMm)}mm ${shell.toUpperCase()}`);
      }
      if (!fromSelf) this._sendArmorHitAck(shooterPeerId, {
        outcome: "ricochet",
        zone: zoneLabel,
        shell,
        cal: Math.round(caliberMm),
        effArmorMm: Math.round(effArmorMm),
        penMm: Math.round(effPenMm),
        angleDeg: Math.round(rawAngleDeg),
        trackSnapped
      });
      return;
    }

    // 6. PENETRATION & DISTINCT SHELL / MODULE DAMAGE!
    const falloff = (isAp || isDirectHit) ? 1.0 : Math.max(0.18, 1.0 - (dist / Math.max(6, isTherm ? 32.0 : 19.0)));
    const calMult = Math.pow(Math.max(14, caliberMm) / 125.0, 1.35);
    let armorMult = Math.max(0.18, Math.min(1.25, effPenMm / Math.max(10, effArmorMm)));
    if (is140) armorMult = Math.min(armorMult, isTherm ? 0.58 : (isHe ? 0.44 : 0.78));
    else if (isTank) armorMult = Math.min(armorMult, isTherm ? 0.78 : (isHe ? 0.64 : 1.05));
    armorMult *= eraDmgMult;

    const baseDmg = isTherm ? 78 : (isHesh ? 64 : (isHe ? 54 : (isAp ? 58 : (caliberMm >= 35 ? 22 : (caliberMm >= 28 ? 15 : (caliberMm >= 20 ? 11 : 7))))));
    const dmg = baseDmg * calMult * falloff * armorMult;

    if ((is140 || isTank || isArmored) && this.audio) {
      if (this.audio.playArmorClang) this.audio.playArmorClang(caliberMm, false);
      if (caliberMm >= 90 && this.audio.playConcussionMuffle) this.audio.playConcussionMuffle();
    }
    // LOCATION-ACCURATE DAMAGEABLE MODULES & AMMO STOWAGE COOK-OFFS (Direct hits only for carousel detonation!)
    let cookoffKind = null;
    if (isArmored && caliberMm >= 20) {
      if (zone === "TURRET" || zone === "ROOF") {
        this.tankModules.turretRing = Math.max(0, this.tankModules.turretRing - dmg * 0.90);
        this.tankModules.gunBreech  = Math.max(0, this.tankModules.gunBreech  - dmg * 0.72);
        if (Math.abs(hitLocalPt.x) < 0.75 && hitLocalPt.z > 0.2) {
          this.tankModules.gunBarrel = Math.max(0, this.tankModules.gunBarrel - dmg * 0.95);
        }
        if (Math.random() < 0.35) this.tankModules.lwsSensor = Math.max(0, this.tankModules.lwsSensor - 65);
        if (Math.random() < 0.32) this.tankModules.secBarrel = Math.max(0, this.tankModules.secBarrel - 70);
      }
      if (caliberMm >= 90 && dmg > 16 && (isDirectHit || dist < 4.5)) {
        if (spec.id === "t72" && !this.turretPopActive && Math.abs(hitLocalPt.z) < 1.65 && zone !== "REAR" && zone !== "TRACKS") {
          this.turretPopActive = true;
          this.turretPopVy = 19.5;
          vs.burnedOut = true;
          this.cookoffJetTimer = 3.6;
          cookoffKind = "cosmonaut";
          if (this.audio && this.audio.playCookoffJet) this.audio.playCookoffJet();
          if (this.ui) this.ui.toast("🚀 T-72 CAROUSEL COOK-OFF!! Turret launched — exit [F] or recover to any Garage!", true);
        } else if (is140 && zone === "TURRET" && hitLocalPt.z < -0.10) {
          const hitLeft = (hitLocalPt.x < 0);
          const throughBoth = isAp && Math.abs(toShooterL.x) > 0.75;
          const halve140 = () => {
            vs.p140ApAmmo = Math.floor((vs.p140ApAmmo || 0) * 0.5);
            vs.p140HeshAmmo = Math.floor((vs.p140HeshAmmo || 0) * 0.5);
            vs.p140ThermAmmo = Math.floor((vs.p140ThermAmmo || 0) * 0.5);
            vs.p140RlgAmmo = Math.floor((vs.p140RlgAmmo || 0) * 0.5);
          };
          if (throughBoth && (this.ammoRackLIntact || this.ammoRackRIntact)) {
            this.ammoRackLIntact = false; this.ammoRackRIntact = false;
            vs.p140ApAmmo = 0; vs.p140HeshAmmo = 0; vs.p140ThermAmmo = 0; vs.p140RlgAmmo = 0;
            this.cookoffJetTimer = 3.8; cookoffKind = "blowout";
            if (this.audio && this.audio.playCookoffJet) this.audio.playCookoffJet();
            if (this.ui) this.ui.toast("🔥 BOTH 140A4 BLOW-OUT RACKS COOKED OFF! Crew safe — 0 shells left!", true);
          } else if (hitLeft && this.ammoRackLIntact) {
            this.ammoRackLIntact = false; halve140();
            this.cookoffJetTimer = 3.5; cookoffKind = "blowout";
            if (this.audio && this.audio.playCookoffJet) this.audio.playCookoffJet();
            if (this.ui) this.ui.toast("🔥 LEFT BLOW-OUT RACK COOK-OFF! 50% ammo lost — Right rack still operational!", true);
          } else if (!hitLeft && this.ammoRackRIntact) {
            this.ammoRackRIntact = false; halve140();
            this.cookoffJetTimer = 3.5; cookoffKind = "blowout";
            if (this.audio && this.audio.playCookoffJet) this.audio.playCookoffJet();
            if (this.ui) this.ui.toast("🔥 RIGHT BLOW-OUT RACK COOK-OFF! 50% ammo lost — Left rack still operational!", true);
          }
        } else if (spec.id === "bm21" && (vs.bm21Rockets || 0) > 0 && hitLocalPt.z < 0.2 && hitLocalPt.y > 1.15) {
          vs.bm21Rockets = 0;
          vs.burnedOut = true;
          this.cookoffJetTimer = 4.5; cookoffKind = "grad";
          if (this.particles) this.particles.emitCrashBurst(vx, vy + 1.8, vz, 3.2, "rock", this.weather.weather);
          if (this.audio && this.audio.playTank125mmBlast) this.audio.playTank125mmBlast(155);
          if (this.audio && this.audio.playCookoffJet) this.audio.playCookoffJet();
          if (this.ui) this.ui.toast("💥 BM-21 GRAD ROCKET RACK DETONATED!! MASSIVE SECONDARY EXPLOSION!", true);
        } else if ((spec.id === "harimau" && zone === "TURRET" && hitLocalPt.z < -0.1) || ((spec.id === "shilka" || spec.id === "komodo_turret") && zone === "TURRET")) {
          vs.t72HeAmmo = 0; vs.t72ApAmmo = 0; vs.shilkaAmmo = 0; vs.btrAmmo = 0;
          this.cookoffJetTimer = 3.5; cookoffKind = "blowout";
          if (this.audio && this.audio.playCookoffJet) this.audio.playCookoffJet();
          if (this.ui) this.ui.toast("🔥 AMMO RACK BLOW-OUT! Crew survived — all ammo cooked off!", true);
        }
      }
    }
    hlth.body = Math.max(4, (hlth.body !== undefined ? hlth.body : 100) - dmg * 0.85);
    const p = vs.parts;
    let trackSnapped = false;
    let breechShock = false;

    if (isAp) {
      // APFSDS: Pinpoint directional internal spall (+ track-to-hull punch-through when overmatching lower side!)
      let apTargets = ["radiator", "gearboxGears", "pistons", "tieRods"];
      if (zone === "REAR") {
        apTargets = ["radiator", "pistons", "headGasket", "crankshaft"];
        this.vehicle.coolantTemp = Math.min(132, (this.vehicle.coolantTemp || 85) + 24);
      } else if (zone === "SIDE") {
        apTargets = ["gearboxGears", "transferCase", "driveshaft", "pistons"];
        vs.fuel = Math.max(0, (vs.fuel || 0) - Math.min(22, 10 + dmg * 0.26));
      } else if (zone === "TURRET") {
        apTargets = ["sparkPlugs", "radiator"];
        breechShock = true;
        this.t72ReloadTimer = Math.max(this.t72ReloadTimer || 0, 0) + 3.0;
        hlth.glass = Math.max(0, (hlth.glass !== undefined ? hlth.glass : 100) - 38);
      } else if (zone === "TRACKS") {
        const punchesThrough = (effPenMm > effArmorMm * 1.35);
        apTargets = punchesThrough
          ? ["shockFL", "shockFR", "shockRL", "shockRR", "gearboxGears", "transferCase", "driveshaft"]
          : ["shockFL", "shockFR", "shockRL", "shockRR", "wheelHubs"];
        if (punchesThrough) {
          vs.fuel = Math.max(0, (vs.fuel || 0) - Math.min(18, 8 + dmg * 0.20));
        }
      }
      if (p) {
        for (const id of apTargets) {
          if (p[id]) p[id].hp = Math.max(4, p[id].hp - dmg * 1.08);
        }
      }
      if (isTank && zone === "TRACKS") {
        const tKey = sideSign < 0 ? "trackL" : "trackR";
        hlth[tKey] = Math.max(0, (hlth[tKey] !== undefined ? hlth[tKey] : 100) - Math.max(48, dmg * 1.8));
        if ((hlth[tKey] !== undefined ? hlth[tKey] : 100) < 15 && !this._trkAlreadySnapped?.[tKey]) { trackSnapped = true; if (!this._trkAlreadySnapped) this._trkAlreadySnapped = {}; this._trkAlreadySnapped[tKey] = true; }
      }
    } else if (isHe || isTherm) {
      // HE / HESH / 122mm Rockets / Thermobaric: Overpressure shockwave, heavy track snapping & optic shatter!
      const blastTargets = isTherm
        ? ["pistons", "radiator", "intercooler", "sparkPlugs", "fuelInjectors", "shockFL", "shockFR", "shockRL", "shockRR", "tieRods", "brakeSystem"]
        : ["radiator", "intercooler", "shockFL", "shockFR", "shockRL", "shockRR", "tieRods"];
      if (p) {
        for (const id of blastTargets) {
          if (p[id]) p[id].hp = Math.max(4, p[id].hp - dmg * (isHesh ? 0.80 : 0.68));
        }
      }
      hlth.glass = Math.max(0, (hlth.glass !== undefined ? hlth.glass : 100) - Math.min(80, 28 + dmg * 1.1));
      if (this.vehicle.damageHeadlights) this.vehicle.damageHeadlights(55 * falloff, 0);
      if (isTherm) this.vehicle.coolantTemp = Math.min(132, (this.vehicle.coolantTemp || 85) + 24 * falloff);
      if (isTank) {
        const trackDmg = (zone === "TRACKS" ? 72 : (zone === "SIDE" ? 56 : 38)) * falloff * (isHesh ? 1.15 : 1.0) * eraDmgMult;
        const prevHL = hlth.trackL !== undefined ? hlth.trackL : 100;
        const prevHR = hlth.trackR !== undefined ? hlth.trackR : 100;
        if (sideSign < 0 || zone === "FRONT" || zone === "REAR") hlth.trackL = Math.max(0, prevHL - trackDmg);
        if (sideSign >= 0 || zone === "FRONT" || zone === "REAR") hlth.trackR = Math.max(0, prevHR - trackDmg);
        if (!this._trkAlreadySnapped) this._trkAlreadySnapped = {};
        if (prevHL >= 15 && hlth.trackL < 15 && !this._trkAlreadySnapped.trackL) { trackSnapped = true; this._trkAlreadySnapped.trackL = true; }
        if (prevHR >= 15 && hlth.trackR < 15 && !this._trkAlreadySnapped.trackR) { trackSnapped = true; this._trkAlreadySnapped.trackR = true; }
      } else if (this.vehicle._damageTire) {
        this.vehicle._damageTire(Math.floor(Math.random() * this.vehicle.wheels.length), 68 * falloff, "shrapnel");
      }
    } else {
      // Autocannons (23/30/40mm) & 14.5mm penetrating light armor (BTR/Komodo/Shilka/civilian)
      if (p) {
        const autoTargets = zone === "REAR"
          ? ["radiator", "pistons", "headGasket"]
          : (zone === "SIDE" ? ["gearboxGears", "transferCase", "fuelInjectors"] : ["radiator", "intercooler", "tieRods"]);
        for (const id of autoTargets) {
          if (p[id]) p[id].hp = Math.max(4, p[id].hp - dmg * 0.85);
        }
      }
      hlth.glass = Math.max(0, (hlth.glass !== undefined ? hlth.glass : 100) - Math.min(45, dmg * 1.4));
      if (Math.random() < 0.45 && this.vehicle.damageHeadlights) this.vehicle.damageHeadlights(35, 0);
      if (isTank) {
        const tKey = sideSign < 0 ? "trackL" : "trackR";
        hlth[tKey] = Math.max(0, (hlth[tKey] !== undefined ? hlth[tKey] : 100) - dmg * 1.6);
        if ((hlth[tKey] !== undefined ? hlth[tKey] : 100) < 15 && !this._trkAlreadySnapped?.[tKey]) { trackSnapped = true; if (!this._trkAlreadySnapped) this._trkAlreadySnapped = {}; this._trkAlreadySnapped[tKey] = true; }
      } else if (vs.blownTires && vs.blownTires.length > 0 && Math.random() < 0.55) {
        const wi = Math.floor(Math.random() * vs.blownTires.length);
        vs.blownTires[wi] = true;
        if (this.ui) this.ui.toast("💥 TIRE SHOT OUT! Swap spare or Field Repair [X]!", true);
      }
    }

    // Physical blast impulse (none on pinpoint APFSDS!)
    if (!isAp) {
      const ang = Math.atan2(vx - hx, vz - hz);
      const imp = (isTherm ? 28 : (isHe ? 18 : 5)) * falloff * eraDmgMult * (isTank ? 0.42 : 1.0);
      this.vehicle.applyExternalImpulse(Math.sin(ang) * imp, imp * 0.45, Math.cos(ang) * imp, (Math.random() - 0.5) * 3.2 * falloff);
    }
    this.cameraShake = Math.max(this.cameraShake, Math.min(1.1, 0.35 + falloff * 0.7));
    if (this.audio && this.audio.playImpact) this.audio.playImpact(Math.min(1.0, 0.45 + falloff * 0.55));

    if (this.ui && !fromSelf) {
      if (breechShock) {
        this.ui.toast(`💥 ${zoneLabel} PENETRATED! Breech shock (+3.0s reload delay)!`, true);
      } else if (trackSnapped) {
        this.ui.toast(`💥 ${zoneLabel} HIT — TANK TRACK SNAPPED! Repair with [X]!`, true);
      } else if (!eraTriggered) {
        this.ui.toast(`💥 ${zoneLabel} PENETRATED! ${Math.round(caliberMm)}mm ${shell.toUpperCase()} (${Math.round(effPenMm)}mm vs ${Math.round(effArmorMm)}mm eff)`, true);
      }
    }

    if (!fromSelf) {
      this._sendArmorHitAck(shooterPeerId, {
        outcome: eraTriggered ? "era" : (trackSnapped ? "track_snap" : "pen"),
        zone: zoneLabel,
        shell,
        cal: Math.round(caliberMm),
        effArmorMm: Math.round(effArmorMm),
        penMm: Math.round(effPenMm),
        breechShock,
        trackSnapped,
        cookoff: cookoffKind
      });
    }
  }

  _applyTreeBallistics(gx, gy, gz, dmg, blastRad = 0, dirX = 1, dirZ = 0) {
    if (!this.world || !this.world.damageTreesAt) return { hit: false, broken: [] };
    const tr = this.world.damageTreesAt(gx, gy, gz, dmg, blastRad, dirX, dirZ);
    if (tr.broken && tr.broken.length > 0) {
      if (this.audio && this.audio.playWoodSnap) this.audio.playWoodSnap();
      for (const b of tr.broken) {
        if (this.particles) this.particles.emitCrashBurst(b.x, b.y + 1.4, b.z, 1.2, "gravel", this.weather.weather);
        if (this.network) this.network.send({ type: "tree_break", treeId: b.treeId, x: +b.x.toFixed(1), y: +b.y.toFixed(1), z: +b.z.toFixed(1), dirX: +(b.dirX || 1).toFixed(2), dirZ: +(b.dirZ || 0).toFixed(2) });
      }
    } else if (tr.hit && blastRad <= 0.5 && this.particles) {
      this.particles.emitCrashBurst(gx, gy, gz, 0.45, "gravel", this.weather.weather);
    }
    return tr;
  }

  triggerDonnerschildAps() {
    this.apsFlashTimer = 0.65;
    if (this.audio.playApsIntercept) this.audio.playApsIntercept();
    if (this.cryptids && this.cryptids.projectiles) {
      for (let i = this.cryptids.projectiles.length - 1; i >= 0; i--) {
        const pr = this.cryptids.projectiles[i];
        if (Math.hypot(pr.gx - this.vehicle.pos.x, pr.gz - this.vehicle.pos.z) < 42) {
          this.particles.emitCrashBurst(pr.gx, pr.gy, pr.gz, 1.4, "rock", this.weather.weather);
          this.scene.remove(pr.mesh);
          this.cryptids.projectiles.splice(i, 1);
        }
      }
    }
    if (this.skinwalker) this.skinwalker.repel(this.audio);
  }

  _hitOceanCryptids(rx, ry, rz, dmg = 22) {
    if (!this.oceanCryptids) return { hit: false };
    const ab = this.boats ? this.boats.activeBoat : null;
    const ax = ab ? ab.gx : this.vehicle.pos.x;
    const az = ab ? ab.gz : this.vehicle.pos.z;
    return this.oceanCryptids.applyWeaponHit(rx, ry, rz, dmg, ax, az, this.network ? this.network.peerId : "__local__", this.audio, this.ui, this.network);
  }

  fireP140MainCannon() {
    if (this.onFoot || this.ridingWithPeerId || this.ui.activeModal) return;
    const vs = this.vehicle.vState;
    if (vs.vehicleId !== "pzkpfw_140a4" || this.t72ReloadTimer > 0) return;
    if (this.tankModules && this.tankModules.gunBarrel < 15) { this.ui.toast("🚫 140mm BARREL DESTROYED! Repair at front hood [F] or Garage!", true); return; }
    if (this.tankModules && this.tankModules.gunBreech < 18 && Math.random() < 0.35) {
      if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
      this.ui.toast("⚠ BREECH MISFIRE! Damaged breech failed to ignite — pull trigger again!", true);
      return;
    }
    const sh = vs.p140ShellType || "ap140";
    const keyMap = { ap140: "p140ApAmmo", hesh140: "p140HeshAmmo", therm140: "p140ThermAmmo", rlg140: "p140RlgAmmo" };
    const ammoKey = keyMap[sh] || "p140ApAmmo";
    if ((vs[ammoKey] || 0) <= 0) {
      this.ui.toast(`OUT OF ${sh.toUpperCase()} — Press [R] to switch shell or Resupply at any Garage!`, true);
      return;
    }
    vs[ammoKey]--;
    const brPen140 = this.tankModules ? (1.0 + Math.max(0, (100 - this.tankModules.gunBreech) / 100) * 0.85) : 1.0;
    this.t72ReloadTotal = +(4.8 * brPen140).toFixed(2);
    this.t72ReloadTimer = this.t72ReloadTotal;
    this.t72BarrelRecoil = 1.0;
    this.t72MainFlash = 0.18;

    const mz = this._getActiveMuzzleTransform();
    const aimDir = this._getBarrelAimWorldDir();
    this.vehicle.applyRecoilTorque(mz.dirWorld, 2.35, 1.15, 2.05);
    this.particles.emitMuzzleShockwave(mz.tipWorld, mz.dirWorld, this.world, this.weather.weather, 1.85, false);
    this.barrelSmokeTimer = Math.max(this.barrelSmokeTimer, 8.0);
    this.barrelHeat = Math.min(1.0, this.barrelHeat + 0.65);
    if (this.audio.play140mmEtcBlast) this.audio.play140mmEtcBlast();
    if (this.audio.playLinearAutoloader) this.audio.playLinearAutoloader();
    this.cameraShake = Math.max(this.cameraShake, 0.72);

    if (sh === "rlg140") {
      const mGrp = new THREE.Group();
      const mBody = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.10, 2.1, 8), new THREE.MeshBasicMaterial({ color: 0xe63946 }));
      mBody.rotation.x = Math.PI / 2; mGrp.add(mBody);
      const mPlume = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.8, 7), new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.92 }));
      mPlume.rotation.x = -Math.PI / 2; mPlume.position.z = -1.6; mGrp.add(mPlume);
      this.scene.add(mGrp);
      const spd = 165;
      this.guidedMissiles.push({
        gx: mz.tipWorld.x, gy: mz.tipWorld.y, gz: mz.tipWorld.z,
        vx: aimDir.x * spd, vy: aimDir.y * spd, vz: aimDir.z * spd,
        speed: spd, life: 6.5, mesh: mGrp
      });
      return;
    }

    const maxRange = sh === "ap140" ? 560 : 450;
    const rayStart140 = mz.pivotWorld || mz.tipWorld;
    const convDir140 = this._getConvergedAimDir(rayStart140, maxRange, aimDir);
    if (this.tankModules && this.tankModules.gunBarrel < 50) {
      const spr = (50 - this.tankModules.gunBarrel) * 0.0009;
      convDir140.x += (Math.random() - 0.5) * spr; convDir140.y += (Math.random() - 0.5) * spr; convDir140.z += (Math.random() - 0.5) * spr;
      convDir140.normalize();
    }
    const obbHit140 = this._raycastRemotePlayersOBB(rayStart140.x, rayStart140.y, rayStart140.z, convDir140.x, convDir140.y, convDir140.z, maxRange);
    let effMax140 = obbHit140 ? obbHit140.t : maxRange;
    let endPt = obbHit140 ? new THREE.Vector3(obbHit140.x, obbHit140.y, obbHit140.z) : rayStart140.clone().addScaledVector(convDir140, maxRange);
    let hitRemote140 = obbHit140;
    const mHit140 = this.savannaMechas ? this.savannaMechas.checkProjectileHit(rayStart140.x, rayStart140.y, rayStart140.z, convDir140.x, convDir140.y, convDir140.z, effMax140, 140, this.particles, this.audio) : null;
    if (mHit140) { effMax140 = mHit140.t; endPt.set(mHit140.x, mHit140.y, mHit140.z); hitRemote140 = null; }
    const fHit140 = this.aiFortress ? this.aiFortress.checkProjectileHit(rayStart140.x, rayStart140.y, rayStart140.z, convDir140.x, convDir140.y, convDir140.z, effMax140, 220, 140, this) : null;
    if (fHit140) { effMax140 = fHit140.t; endPt.set(fHit140.x, fHit140.y, fHit140.z); hitRemote140 = null; }
    let hitFoot140 = null;
    const gHit140 = this._raycastGroundCombatTargets(rayStart140.x, rayStart140.y, rayStart140.z, convDir140.x, convDir140.y, convDir140.z, effMax140, 140, 240, "140mm ETC Cannon");
    if (gHit140) {
      effMax140 = gHit140.t; endPt.set(gHit140.x, gHit140.y, gHit140.z); hitRemote140 = null;
      if (gHit140.kind === "remote_foot") hitFoot140 = gHit140;
    }
    const isAp140 = (sh === "ap140");
    for (let s = 3.5; s < effMax140; s += (isAp140 ? 3.5 : 5)) {
      const rx = rayStart140.x + convDir140.x * s, ry = rayStart140.y + convDir140.y * s, rz = rayStart140.z + convDir140.z * s;
      let cHit = this.cryptids.applyCannonHit(rx, ry, rz, sh, this.audio, 140); if (!cHit.hit) cHit = this._hitOceanCryptids(rx, ry, rz, 65);
      if (cHit.hit) { endPt.set(rx, ry, rz); hitRemote140 = null; break; }
      if (this.skinwalker && this.skinwalker.applyHit(rx, ry, rz, this.audio, this.network).hit) { endPt.set(rx, ry, rz); hitRemote140 = null; break; }
      if (this.gasStations && this.gasStations.checkProjectileHit(rx, ry, rz, isAp140 ? 1.5 : 6.5, this, false)) { endPt.set(rx, ry, rz); hitRemote140 = null; break; }
      if (this._applyTreeBallistics(rx, ry, rz, 160, 0, convDir140.x, convDir140.z).hit) { endPt.set(rx, ry, rz); hitRemote140 = null; break; }
      const gh = this.world.getTerrainInfo(rx, rz, false).height;
      if (ry <= gh) {
        endPt.set(rx, gh, rz); hitRemote140 = null;
        this.cryptids.applyCannonHit(rx, gh, rz, sh, this.audio, 140);
        if (this.gasStations) this.gasStations.checkProjectileHit(rx, gh, rz, isAp140 ? 1.5 : 7.5, this, false);
        if (sh === "hesh140" || sh === "therm140") {
          const cr = sh === "therm140" ? 8.2 : 5.8, cd = sh === "therm140" ? 2.4 : 1.6;
          if (this.world.addCrater(rx, rz, cr, cd)) {
            this.network.send({ type: "crater_add", x: +rx.toFixed(1), z: +rz.toFixed(1), r: cr, d: cd });
          }
        }
        break;
      }
    }
    const beamCol = sh === "ap140" ? 0x7df9ff : (sh === "therm140" ? 0xff4500 : 0xffbe0b);
    this._spawnTracerBeam(mz.tipWorld.x, mz.tipWorld.y, mz.tipWorld.z, endPt.x, endPt.y, endPt.z, beamCol, 0.22);
    this.particles.emitCrashBurst(endPt.x, endPt.y + 1.0, endPt.z, isAp140 ? 0.75 : 2.8, "rock", this.weather.weather);
    if (!isAp140) this._applyTreeBallistics(endPt.x, endPt.y, endPt.z, sh === "therm140" ? 220 : 160, sh === "therm140" ? 18.0 : 12.0, convDir140.x, convDir140.z);
    this._applyIncomingOrdnanceDamage(endPt.x, endPt.y, endPt.z, sh, 140, true, rayStart140.x, rayStart140.y, rayStart140.z, this.network ? this.network.peerId : null);
    if (this.fatApeFarm && this.fatApeFarm.isInsideSanctuary(endPt.x, endPt.z, 32)) this.fatApeFarm.triggerRage(this.ui, this.audio);
    const pkt140 = {
      type: "cannon_fire", shell: sh, cal: 140,
      x0: +mz.tipWorld.x.toFixed(1), y0: +mz.tipWorld.y.toFixed(1), z0: +mz.tipWorld.z.toFixed(1),
      ox: +rayStart140.x.toFixed(1), oy: +rayStart140.y.toFixed(1), oz: +rayStart140.z.toFixed(1),
      x1: +endPt.x.toFixed(1), y1: +endPt.y.toFixed(1), z1: +endPt.z.toFixed(1)
    };
    if (hitRemote140 && hitRemote140.rp) {
      pkt140.hp = hitRemote140.rp.peerId;
      pkt140.hlx = +hitRemote140.lx.toFixed(2); pkt140.hly = +hitRemote140.ly.toFixed(2); pkt140.hlz = +hitRemote140.lz.toFixed(2);
      pkt140.hpart = hitRemote140.part;
      pkt140.hnx = +hitRemote140.nx.toFixed(2); pkt140.hny = +hitRemote140.ny.toFixed(2); pkt140.hnz = +hitRemote140.nz.toFixed(2);
      if (this.showCombatHitmarker) this.showCombatHitmarker("pen", `HIT ${hitRemote140.rp.callsign || "VEHICLE"}`);
    }
    if (hitFoot140 && hitFoot140.pid) { pkt140.hitPid = hitFoot140.pid; }
    this.network.send(pkt140);
  }

  fireP140AutoKanone40mm() {
    if (this.onFoot || this.ridingWithPeerId || this.ui.activeModal) return;
    const vs = this.vehicle.vState;
    if (vs.vehicleId !== "pzkpfw_140a4" || this.t72CoaxCd > 0) return;
    if (this.tankModules && this.tankModules.secBarrel < 20) { this.ui.toast("🚫 40mm AUTOKANONE BARREL SILENCED! Repair [F]!", true); return; }
    if ((vs.p140AutoAmmo || 0) <= 0) return;
    this.t72CoaxCd = 0.22;
    this.t72CoaxFlash = 0.09;
    this.autoBarrelHeat = Math.min(1.0, this.autoBarrelHeat + 0.095);
    vs.p140AutoAmmo--;

    let muzzleG, aimDir;
    if (this.vehicleRig && this.vehicleRig.p140RwsMuzzleTip && this.vehicleRig.p140RwsGunPitch) {
      this.vehicleRig.root.updateMatrixWorld(true);
      const tipLocalScene = new THREE.Vector3();
      this.vehicleRig.p140RwsMuzzleTip.getWorldPosition(tipLocalScene);
      muzzleG = new THREE.Vector3(tipLocalScene.x + this.world.originX, tipLocalScene.y, tipLocalScene.z + this.world.originZ);
      const qPitchW = new THREE.Quaternion();
      this.vehicleRig.p140RwsGunPitch.getWorldQuaternion(qPitchW);
      aimDir = new THREE.Vector3(0, 0, 1).applyQuaternion(qPitchW).normalize();
    } else {
      const tYaw = this.btrTurretYaw || 0;
      const rYaw = this.p140RwsYaw || tYaw;
      const rPitch = Math.max(-0.175, Math.min(0.96, this.p140RwsPitch || 0));
      const pedX = Math.cos(tYaw) * 0.62 + Math.sin(tYaw) * 0.18;
      const pedZ = -0.38 - Math.sin(tYaw) * 0.62 + Math.cos(tYaw) * 0.18;
      muzzleG = new THREE.Vector3(pedX + Math.sin(rYaw) * 2.85, 3.06, pedZ + Math.cos(rYaw) * 2.85).applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
      aimDir = new THREE.Vector3(Math.sin(rYaw) * Math.cos(rPitch), Math.sin(rPitch), Math.cos(rYaw) * Math.cos(rPitch)).applyQuaternion(this.vehicle.quat).normalize();
    }
    const obb40 = this._raycastRemotePlayersOBB(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, 360);
    let lim40 = obb40 ? obb40.t : 360;
    let endPt = obb40 ? new THREE.Vector3(obb40.x, obb40.y, obb40.z) : muzzleG.clone().addScaledVector(aimDir, 360);
    let hitRemote40 = obb40;
    const mHit40 = this.savannaMechas ? this.savannaMechas.checkProjectileHit(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, lim40, 40, this.particles, this.audio) : null;
    if (mHit40) { lim40 = mHit40.t; endPt.set(mHit40.x, mHit40.y, mHit40.z); hitRemote40 = null; }
    const fHit40 = this.aiFortress ? this.aiFortress.checkProjectileHit(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, lim40, 68, 40, this) : null;
    if (fHit40) { lim40 = fHit40.t; endPt.set(fHit40.x, fHit40.y, fHit40.z); hitRemote40 = null; }
    let hitFoot40 = null;
    const gHit40 = this._raycastGroundCombatTargets(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, lim40, 40, 95, "40mm AutoKanone");
    if (gHit40) { lim40 = gHit40.t; endPt.set(gHit40.x, gHit40.y, gHit40.z); hitRemote40 = null; if (gHit40.kind === "remote_foot") hitFoot40 = gHit40; }
    for (let s = 2.5; s < lim40; s += 4.5) {
      const rx = muzzleG.x + aimDir.x * s, ry = muzzleG.y + aimDir.y * s, rz = muzzleG.z + aimDir.z * s;
      let cHit = this.cryptids.applyBulletHit(rx, ry, rz, this.audio, true, 40); if (!cHit.hit) cHit = this._hitOceanCryptids(rx, ry, rz, 28);
      if (cHit.hit) { endPt.set(rx, ry, rz); hitRemote40 = null; this.particles.emitCrashBurst(rx, ry, rz, 1.1, "rock", this.weather.weather); break; }
      if (this.skinwalker && this.skinwalker.applyHit(rx, ry, rz, this.audio, this.network).hit) { endPt.set(rx, ry, rz); hitRemote40 = null; break; }
      if (this.gasStations && this.gasStations.checkProjectileHit(rx, ry, rz, 4.5, this, false)) { endPt.set(rx, ry, rz); hitRemote40 = null; break; }
      if (this._applyTreeBallistics(rx, ry, rz, 42, 0, aimDir.x, aimDir.z).hit) { endPt.set(rx, ry, rz); hitRemote40 = null; break; }
      const gh = this.world.getTerrainInfo(rx, rz, false).height;
      if (ry <= gh) { endPt.set(rx, gh, rz); hitRemote40 = null; this.particles.emitCrashBurst(rx, gh + 0.3, rz, 0.9, "rock", this.weather.weather); break; }
    }
    this._spawnTracerBeam(muzzleG.x, muzzleG.y, muzzleG.z, endPt.x, endPt.y, endPt.z, 0xff9f1c, 0.11);
    if (this.audio.play40mmAutoKanone) this.audio.play40mmAutoKanone();
    this.cameraShake = Math.max(this.cameraShake, 0.12);
    if (this.fatApeFarm && this.fatApeFarm.isInsideSanctuary(endPt.x, endPt.z, 25)) this.fatApeFarm.triggerRage(this.ui, this.audio);
    const pkt40 = {
      type: "weapon_fire", cal: 40,
      x0: +muzzleG.x.toFixed(1), y0: +muzzleG.y.toFixed(1), z0: +muzzleG.z.toFixed(1),
      ox: +muzzleG.x.toFixed(1), oy: +muzzleG.y.toFixed(1), oz: +muzzleG.z.toFixed(1),
      x1: +endPt.x.toFixed(1), y1: +endPt.y.toFixed(1), z1: +endPt.z.toFixed(1)
    };
    if (hitRemote40 && hitRemote40.rp) {
      pkt40.hp = hitRemote40.rp.peerId;
      pkt40.hlx = +hitRemote40.lx.toFixed(2); pkt40.hly = +hitRemote40.ly.toFixed(2); pkt40.hlz = +hitRemote40.lz.toFixed(2);
      pkt40.hpart = hitRemote40.part;
      pkt40.hnx = +hitRemote40.nx.toFixed(2); pkt40.hny = +hitRemote40.ny.toFixed(2); pkt40.hnz = +hitRemote40.nz.toFixed(2);
    }
    if (hitFoot40 && hitFoot40.pid) { pkt40.hitPid = hitFoot40.pid; pkt40.hitDmg = 85; }
    this.network.send(pkt40);
  }

  fireT72MainCannon() {
    if (this.onFoot || this.ridingWithPeerId || this.ui.activeModal) return;
    const vs = this.vehicle.vState;
    if (vs.vehicleId === "pzkpfw_140a4") { this.fireP140MainCannon(); return; }
    if (vs.vehicleId !== "t72" && vs.vehicleId !== "harimau") return;
    if (this.tankModules && this.tankModules.gunBarrel < 15) { this.ui.toast("🚫 MAIN GUN BARREL DESTROYED! Field Repair [F] or Garage!", true); return; }
    if (this.tankModules && this.tankModules.gunBreech < 18 && Math.random() < 0.35) {
      if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
      this.ui.toast("⚠ BREECH MISFIRE! Damaged breech failed to ignite!", true);
      return;
    }
    if (this.t72ReloadTimer > 0) {
      this.ui.toast(`Carousel Autoloader cycling... (${this.t72ReloadTimer.toFixed(1)}s)`);
      return;
    }
    const shell = (vs.t72ShellType === "therm" && vs.upgrades.t72SeismicFcs) ? "therm" : (vs.t72ShellType === "ap" ? "ap" : "he");
    const ammoKey = shell === "therm" ? "t72ThermAmmo" : (shell === "ap" ? "t72ApAmmo" : "t72HeAmmo");
    if ((vs[ammoKey] || 0) <= 0) {
      this.ui.toast(`OUT OF 125mm ${shell.toUpperCase()} SHELLS! Press [R] to switch shell or Resupply at a Town Garage!`, true);
      return;
    }
    vs[ammoKey]--;
    const brPenT = this.tankModules ? (1.0 + Math.max(0, (100 - this.tankModules.gunBreech) / 100) * 0.85) : 1.0;
    this.t72ReloadTotal = +(((vs.vehicleId === "harimau") ? 5.0 : (vs.upgrades.t72SeismicFcs ? 4.8 : 6.5)) * brPenT).toFixed(2);
    this.t72ReloadTimer = this.t72ReloadTotal;
    this.t72BarrelRecoil = 1.0;
    this.t72MainFlash = 0.16;

    const mzMain = this._getActiveMuzzleTransform();
    const muzzleG = mzMain.tipWorld.clone();
    let aimDir;
    if (this.vehicleRig && this.vehicleRig.tankGunPitch) {
      this.vehicleRig.root.updateMatrixWorld(true);
      const qBarW = new THREE.Quaternion();
      this.vehicleRig.tankGunPitch.getWorldQuaternion(qBarW);
      aimDir = new THREE.Vector3(0, 0, 1).applyQuaternion(qBarW).normalize();
    } else {
      aimDir = this._getBarrelAimWorldDir();
    }

    const maxRange = shell === "ap" ? 460 : 380;
    const rayStartT = mzMain.pivotWorld || muzzleG;
    aimDir = this._getConvergedAimDir(rayStartT, maxRange, aimDir);
    if (this.tankModules && this.tankModules.gunBarrel < 50) {
      const spr = (50 - this.tankModules.gunBarrel) * 0.0009;
      aimDir.x += (Math.random() - 0.5) * spr; aimDir.y += (Math.random() - 0.5) * spr; aimDir.z += (Math.random() - 0.5) * spr;
      aimDir.normalize();
    }
    const tankCalNow = (vs.vehicleId === "harimau") ? 105 : 125;
    const obbHitT = this._raycastRemotePlayersOBB(rayStartT.x, rayStartT.y, rayStartT.z, aimDir.x, aimDir.y, aimDir.z, maxRange);
    let effMaxT = obbHitT ? obbHitT.t : maxRange;
    let endPt = obbHitT ? new THREE.Vector3(obbHitT.x, obbHitT.y, obbHitT.z) : rayStartT.clone().addScaledVector(aimDir, maxRange);
    let hitRemoteT = obbHitT;
    const airHitT = this.planes ? this.planes.checkAirTargetRayHit(rayStartT.x, rayStartT.y, rayStartT.z, aimDir.x, aimDir.y, aimDir.z, effMaxT, 5.5, tankCalNow, 150, this, false) : null;
    if (airHitT) {
      effMaxT = airHitT.t; endPt.set(airHitT.x, airHitT.y, airHitT.z);
      hitRemoteT = (airHitT.kind === "remote_plane") ? { rp: airHitT.rp, lx: 0, ly: 0, lz: 0, part: "hull", nx: 0, ny: 1, nz: 0 } : null;
    }
    const mHitT = this.savannaMechas ? this.savannaMechas.checkProjectileHit(rayStartT.x, rayStartT.y, rayStartT.z, aimDir.x, aimDir.y, aimDir.z, effMaxT, tankCalNow, this.particles, this.audio) : null;
    if (mHitT) { effMaxT = mHitT.t; endPt.set(mHitT.x, mHitT.y, mHitT.z); hitRemoteT = null; }
    const fHitT = this.aiFortress ? this.aiFortress.checkProjectileHit(rayStartT.x, rayStartT.y, rayStartT.z, aimDir.x, aimDir.y, aimDir.z, effMaxT, 185, tankCalNow, this) : null;
    if (fHitT) { effMaxT = fHitT.t; endPt.set(fHitT.x, fHitT.y, fHitT.z); hitRemoteT = null; }
    let hitFootT = null;
    const gHitT = this._raycastGroundCombatTargets(rayStartT.x, rayStartT.y, rayStartT.z, aimDir.x, aimDir.y, aimDir.z, effMaxT, tankCalNow, 180, `${tankCalNow}mm Cannon`);
    if (gHitT) {
      effMaxT = gHitT.t; endPt.set(gHitT.x, gHitT.y, gHitT.z); hitRemoteT = null;
      if (gHitT.kind === "remote_foot") hitFootT = gHitT;
    }
    let hitRes = { hit: false };

    for (let s = 3.0; s < effMaxT; s += 4.5) {
      const rx = rayStartT.x + aimDir.x * s;
      const ry = rayStartT.y + aimDir.y * s;
      const rz = rayStartT.z + aimDir.z * s;
      let cHit = this.cryptids.applyCannonHit(rx, ry, rz, shell, this.audio, tankCalNow); if (!cHit.hit) cHit = this._hitOceanCryptids(rx, ry, rz, 52);
      if (!cHit.hit && this.skinwalker) this.skinwalker.applyHit(rx, ry, rz, this.audio, this.network);
      if (this.gasStations && this.gasStations.checkProjectileHit(rx, ry, rz, 4.2, this, false)) { endPt.set(rx, ry, rz); hitRemoteT = null; break; }
      if (this._applyTreeBallistics(rx, ry, rz, 20, 0, aimDir.x, aimDir.z).hit) { endPt.set(rx, ry, rz); hitRemoteT = null; break; }
      if (cHit.hit) { endPt.set(rx, ry, rz); hitRes = cHit; hitRemoteT = null; break; }
      const gh = this.world.getTerrainInfo(rx, rz, false).height;
      if (ry <= gh) {
        endPt.set(rx, gh, rz); hitRemoteT = null;
        hitRes = this.cryptids.applyCannonHit(rx, gh, rz, shell, this.audio, tankCalNow);
        if (shell === "he" || shell === "therm") {
          const cr = shell === "therm" ? 6.8 : 4.6, cd = shell === "therm" ? 2.0 : 1.25;
          if (this.world.addCrater(rx, rz, cr, cd)) {
            this.network.send({ type: "crater_add", x: +rx.toFixed(1), z: +rz.toFixed(1), r: cr, d: cd });
          }
        }
        break;
      }
    }

    const mzBeam = this._getActiveMuzzleTransform();
    this._spawnTracerBeam(mzBeam.tipWorld.x, mzBeam.tipWorld.y, mzBeam.tipWorld.z, endPt.x, endPt.y, endPt.z, shell === "therm" ? 0xff4500 : (shell === "ap" ? 0x00f5ff : 0xffbe0b), shell === "therm" ? 0.24 : 0.15);
    this.particles.emitCrashBurst(endPt.x, endPt.y + 1.0, endPt.z, shell === "he" ? 2.4 : 1.5, "rock", this.weather.weather);

    // COLOSSAL 125mm BLAST + 6.5s MULTI-STAGE MECHANICAL CAROUSEL AUTOLOADER SOUND!
    this.audio.playTank125mmBlast(vs && vs.vehicleId === "harimau" ? 105 : 125);
    this.audio.playTankAutoloader();
    this.cameraShake = Math.max(this.cameraShake, 0.72);

    // v13.995 HF: Exact Physical Barrel-Based Suspension Recoil + Under-Barrel Terrain Shockwave!
    const mz = this._getActiveMuzzleTransform();
    this.vehicle.applyRecoilTorque(mz.dirWorld, 2.15, 1.28, 2.38);
    this.particles.emitMuzzleShockwave(mz.tipWorld, mz.dirWorld, this.world, this.weather.weather, 1.60, false);
    this.barrelSmokeTimer = Math.max(this.barrelSmokeTimer, 7.5);
    this.barrelHeat = Math.min(1.0, this.barrelHeat + 0.58);

    // Fat Ape's Farm sheep clause: even 41.5 tons of Kontakt-1 armor won't save you!
    if (this.fatApeFarm && this.fatApeFarm.isInsideSanctuary(endPt.x, endPt.z, 35)) {
      this.fatApeFarm.triggerRage(this.ui, this.audio);
    }
    const tankCal = (vs.vehicleId === "harimau") ? 105 : 125;
    this._applyIncomingOrdnanceDamage(endPt.x, endPt.y, endPt.z, shell, tankCal, true, rayStartT.x, rayStartT.y, rayStartT.z, this.network ? this.network.peerId : null);

    const pktT = {
      type: "cannon_fire", shell, cal: tankCal,
      x0: +muzzleG.x.toFixed(1), y0: +muzzleG.y.toFixed(1), z0: +muzzleG.z.toFixed(1),
      ox: +rayStartT.x.toFixed(1), oy: +rayStartT.y.toFixed(1), oz: +rayStartT.z.toFixed(1),
      x1: +endPt.x.toFixed(1), y1: +endPt.y.toFixed(1), z1: +endPt.z.toFixed(1)
    };
    if (hitRemoteT && hitRemoteT.rp) {
      pktT.hp = hitRemoteT.rp.peerId;
      pktT.hlx = +hitRemoteT.lx.toFixed(2); pktT.hly = +hitRemoteT.ly.toFixed(2); pktT.hlz = +hitRemoteT.lz.toFixed(2);
      pktT.hpart = hitRemoteT.part;
      pktT.hnx = +hitRemoteT.nx.toFixed(2); pktT.hny = +hitRemoteT.ny.toFixed(2); pktT.hnz = +hitRemoteT.nz.toFixed(2);
      if (this.showCombatHitmarker) this.showCombatHitmarker("pen", `HIT ${hitRemoteT.rp.callsign || "VEHICLE"}`);
    }
    if (hitFootT && hitFootT.pid) { pktT.hitPid = hitFootT.pid; }
    this.network.send(pktT);
  }

  // SECONDARY: T-72B ROOF-MOUNTED 14.5mm HEAVY MACHINE GUN (Middle-Click OR Hold [Shift]!)
  fireT72Coax145() {
    if (this.onFoot || this.ridingWithPeerId || this.ui.activeModal) return;
    const vs = this.vehicle.vState;
    if (vs.vehicleId === "pzkpfw_140a4") { this.fireP140AutoKanone40mm(); return; }
    if ((vs.vehicleId !== "t72" && vs.vehicleId !== "harimau") || this.t72CoaxCd > 0) return;
    if (this.tankModules && this.tankModules.secBarrel < 20) { this.ui.toast("🚫 SECONDARY 14.5mm BARREL SILENCED! Repair [F]!", true); return; }
    if ((vs.t72CoaxAmmo || 0) <= 0) {
      this.ui.toast("OUT OF 14.5mm SECONDARY AMMO! Resupply at a Town Garage!", true); return;
    }
    this.t72CoaxCd = 0.16;
    this.t72CoaxFlash = 0.08;
    this.autoBarrelHeat = Math.min(1.0, this.autoBarrelHeat + 0.068);
    vs.t72CoaxAmmo--;

    let muzzleG, aimDir;
    if (this.vehicleRig && this.vehicleRig.p140RwsMuzzleTip && this.vehicleRig.p140RwsGunPitch) {
      this.vehicleRig.root.updateMatrixWorld(true);
      const tipL = new THREE.Vector3();
      this.vehicleRig.p140RwsMuzzleTip.getWorldPosition(tipL);
      muzzleG = new THREE.Vector3(tipL.x + this.world.originX, tipL.y, tipL.z + this.world.originZ);
      const qW = new THREE.Quaternion();
      this.vehicleRig.p140RwsGunPitch.getWorldQuaternion(qW);
      aimDir = new THREE.Vector3(0, 0, 1).applyQuaternion(qW).normalize();
    } else {
      muzzleG = new THREE.Vector3(0.58, 2.96, 0.18).applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
      aimDir = this._getBarrelAimWorldDir(this.p140RwsYaw);
    }
    const obbCx = this._raycastRemotePlayersOBB(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, 240);
    let limCx = obbCx ? obbCx.t : 240;
    let endPt = obbCx ? new THREE.Vector3(obbCx.x, obbCx.y, obbCx.z) : muzzleG.clone().addScaledVector(aimDir, 240);
    let hitRemoteCx = obbCx;
    const mHitCx = this.savannaMechas ? this.savannaMechas.checkProjectileHit(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, limCx, 14.5, this.particles, this.audio) : null;
    if (mHitCx) { limCx = mHitCx.t; endPt.set(mHitCx.x, mHitCx.y, mHitCx.z); hitRemoteCx = null; }
    const fHitCx = this.aiFortress ? this.aiFortress.checkProjectileHit(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, limCx, 26, 14.5, this) : null;
    if (fHitCx) { limCx = fHitCx.t; endPt.set(fHitCx.x, fHitCx.y, fHitCx.z); hitRemoteCx = null; }
    let hitFootCx = null;
    const gHitCx = this._raycastGroundCombatTargets(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, limCx, 14.5, 42, "Tank Coax MG");
    if (gHitCx) { limCx = gHitCx.t; endPt.set(gHitCx.x, gHitCx.y, gHitCx.z); hitRemoteCx = null; if (gHitCx.kind === "remote_foot") hitFootCx = gHitCx; }
    let hitRes = { hit: false };
    for (let s = 2.5; s < limCx; s += 4.5) {
      const rx = muzzleG.x + aimDir.x * s, ry = muzzleG.y + aimDir.y * s, rz = muzzleG.z + aimDir.z * s;
      let cHit = this.cryptids.applyBulletHit(rx, ry, rz, this.audio, !!(vs.upgrades && vs.upgrades.t72AcousticJammer)); if (!cHit.hit) cHit = this._hitOceanCryptids(rx, ry, rz, 14);
      if (!cHit.hit && this.skinwalker) this.skinwalker.applyHit(rx, ry, rz, this.audio, this.network);
      if (this.gasStations && this.gasStations.checkProjectileHit(rx, ry, rz, 4.2, this, false)) { endPt.set(rx, ry, rz); hitRemoteCx = null; break; }
      if (this._applyTreeBallistics(rx, ry, rz, 20, 0, aimDir.x, aimDir.z).hit) { endPt.set(rx, ry, rz); hitRemoteCx = null; break; }
      if (cHit.hit) { endPt.set(rx, ry, rz); hitRes = cHit; hitRemoteCx = null; this.particles.emitCrashBurst(rx, ry, rz, 0.7, "rock", this.weather.weather); break; }
      const gh = this.world.getTerrainInfo(rx, rz, false).height;
      if (ry <= gh) { endPt.set(rx, gh, rz); hitRemoteCx = null; this.particles.emitCrashBurst(rx, gh + 0.3, rz, 0.5, "rock", this.weather.weather); break; }
    }
    const coaxCal = (vs.vehicleId === "harimau") ? 7.62 : 14.5;
    this._spawnTracerBeam(muzzleG.x, muzzleG.y, muzzleG.z, endPt.x, endPt.y, endPt.z, 0xffd166, 0.055);
    this.audio.playKPVTShot(coaxCal, 0);
    if (this.fatApeFarm && this.fatApeFarm.isInsideSanctuary(endPt.x, endPt.z, 25)) this.fatApeFarm.triggerRage(this.ui, this.audio);
    const pktCx = {
      type: "weapon_fire", cal: coaxCal,
      x0: +muzzleG.x.toFixed(1), y0: +muzzleG.y.toFixed(1), z0: +muzzleG.z.toFixed(1),
      ox: +muzzleG.x.toFixed(1), oy: +muzzleG.y.toFixed(1), oz: +muzzleG.z.toFixed(1),
      x1: +endPt.x.toFixed(1), y1: +endPt.y.toFixed(1), z1: +endPt.z.toFixed(1)
    };
    if (hitRemoteCx && hitRemoteCx.rp) {
      pktCx.hp = hitRemoteCx.rp.peerId;
      pktCx.hlx = +hitRemoteCx.lx.toFixed(2); pktCx.hly = +hitRemoteCx.ly.toFixed(2); pktCx.hlz = +hitRemoteCx.lz.toFixed(2);
      pktCx.hpart = hitRemoteCx.part;
      pktCx.hnx = +hitRemoteCx.nx.toFixed(2); pktCx.hny = +hitRemoteCx.ny.toFixed(2); pktCx.hnz = +hitRemoteCx.nz.toFixed(2);
    }
    if (hitFootCx && hitFootCx.pid) { pktCx.hitPid = hitFootCx.pid; pktCx.hitDmg = 38; }
    this.network.send(pktCx);
  }

  fireBtrTurret() {
    if (this.onFoot || this.ridingWithPeerId || this.ui.activeModal) return;
    const vs = this.vehicle.vState;
    const isKomodo30 = (vs.vehicleId === "komodo_turret");
    const isKomodoMg = (vs.vehicleId === "komodo_std");
    if (!isKomodo30 && !isKomodoMg && (vs.vehicleId !== "btr80" || !vs.upgrades.btrTurret)) return;
    if (this.btrFireCd > 0) return;
    if ((vs.btrAmmo || 0) <= 0) {
      this.ui.toast(isKomodo30 ? "OUT OF 30mm AMMO! Resupply at any Town Garage!" : (isKomodoMg ? "OUT OF 12.7mm HMG AMMO! Resupply at any Town Garage!" : "OUT OF 14.5mm AMMO! Visit Buttons on his Desert Mesa to reload ($600)!"), true);
      return;
    }
    this.btrFireCd = isKomodoMg ? 0.115 : (isKomodo30 ? 0.21 : 0.20);
    this.btrFlashTimer = isKomodoMg ? 0.065 : 0.095;
    vs.btrAmmo--;

    let muzzleLocal, aimDir;
    if (this.vehicleRig && this.vehicleRig.btrMuzzleTip && this.vehicleRig.btrGunGroup) {
      this.vehicleRig.root.updateMatrixWorld(true);
      const tipL = new THREE.Vector3();
      this.vehicleRig.btrMuzzleTip.getWorldPosition(tipL);
      muzzleLocal = new THREE.Vector3(tipL.x + this.world.originX, tipL.y, tipL.z + this.world.originZ);
      const qBarW = new THREE.Quaternion();
      this.vehicleRig.btrGunGroup.getWorldQuaternion(qBarW);
      aimDir = new THREE.Vector3(0, 0, 1).applyQuaternion(qBarW).normalize();
    } else {
      muzzleLocal = new THREE.Vector3(0, 2.48, (isKomodo30 || isKomodoMg) ? 0.20 : 0.92).applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
      aimDir = this._getBarrelAimWorldDir();
    }

    const maxRange = 240;
    const obbBtr = this._raycastRemotePlayersOBB(muzzleLocal.x, muzzleLocal.y, muzzleLocal.z, aimDir.x, aimDir.y, aimDir.z, maxRange);
    let limBtr = obbBtr ? obbBtr.t : maxRange;
    let endPt = obbBtr ? new THREE.Vector3(obbBtr.x, obbBtr.y, obbBtr.z) : muzzleLocal.clone().addScaledVector(aimDir, maxRange);
    let hitRemoteBtr = obbBtr;
    const mHitBtr = this.savannaMechas ? this.savannaMechas.checkProjectileHit(muzzleLocal.x, muzzleLocal.y, muzzleLocal.z, aimDir.x, aimDir.y, aimDir.z, limBtr, isKomodo30 ? 30 : 14.5, this.particles, this.audio) : null;
    if (mHitBtr) { limBtr = mHitBtr.t; endPt.set(mHitBtr.x, mHitBtr.y, mHitBtr.z); hitRemoteBtr = null; }
    const fHitBtr = this.aiFortress ? this.aiFortress.checkProjectileHit(muzzleLocal.x, muzzleLocal.y, muzzleLocal.z, aimDir.x, aimDir.y, aimDir.z, limBtr, isKomodo30 ? 55 : 26, isKomodo30 ? 30 : 14.5, this) : null;
    if (fHitBtr) { limBtr = fHitBtr.t; endPt.set(fHitBtr.x, fHitBtr.y, fHitBtr.z); hitRemoteBtr = null; }
    let hitFootBtr = null;
    const gHitBtr = this._raycastGroundCombatTargets(muzzleLocal.x, muzzleLocal.y, muzzleLocal.z, aimDir.x, aimDir.y, aimDir.z, limBtr, isKomodo30 ? 30 : 14.5, isKomodo30 ? 68 : 42, isKomodo30 ? "30mm Autocannon" : "14.5mm KPVT");
    if (gHitBtr) { limBtr = gHitBtr.t; endPt.set(gHitBtr.x, gHitBtr.y, gHitBtr.z); hitRemoteBtr = null; if (gHitBtr.kind === "remote_foot") hitFootBtr = gHitBtr; }
    let hitRes = { hit: false };

    for (let s = 2.5; s < limBtr; s += 4.5) {
      const rx = muzzleLocal.x + aimDir.x * s;
      const ry = muzzleLocal.y + aimDir.y * s;
      const rz = muzzleLocal.z + aimDir.z * s;
      if (this.aiEntities && this.aiEntities.hitAnimalAt) {
        const aHit = this.aiEntities.hitAnimalAt(rx, ry, rz, 3.6, 85, "gunfire");
        if (aHit) {
          endPt.set(rx, ry, rz); hitRemoteBtr = null;
          if (aHit.killed) this.ui.toast(`🎯 ${aHit.label} eliminated!`);
          break;
        }
      }
      let cHit = this.cryptids.applyBulletHit(rx, ry, rz, this.audio, !!(vs.upgrades && vs.upgrades.t72AcousticJammer)); if (!cHit.hit) cHit = this._hitOceanCryptids(rx, ry, rz, 14);
      if (!cHit.hit && this.skinwalker) this.skinwalker.applyHit(rx, ry, rz, this.audio, this.network);
      if (this.gasStations && this.gasStations.checkProjectileHit(rx, ry, rz, 4.2, this, false)) { endPt.set(rx, ry, rz); hitRemoteBtr = null; break; }
      if (this._applyTreeBallistics(rx, ry, rz, 20, 0, aimDir.x, aimDir.z).hit) { endPt.set(rx, ry, rz); hitRemoteBtr = null; break; }
      if (cHit.hit) {
        endPt.set(rx, ry, rz); hitRemoteBtr = null;
        hitRes = cHit;
        this.particles.emitCrashBurst(rx, ry, rz, 0.75, "rock", this.weather.weather);
        break;
      }
      const gh = this.world.getTerrainInfo(rx, rz, false).height;
      if (ry <= gh) {
        endPt.set(rx, gh, rz); hitRemoteBtr = null;
        this.particles.emitCrashBurst(rx, gh + 0.3, rz, 0.55, "rock", this.weather.weather);
        break;
      }
    }

    const btrCalAudio = isKomodo30 ? 30 : (isKomodoMg ? 12.7 : 14.5);
    this._spawnTracerBeam(muzzleLocal.x, muzzleLocal.y, muzzleLocal.z, endPt.x, endPt.y, endPt.z);
    this.audio.playKPVTShot(btrCalAudio);
    this.cameraShake = Math.max(this.cameraShake, 0.14);
    const mzBtr = this._getActiveMuzzleTransform();
    this.vehicle.applyRecoilTorque(mzBtr.dirWorld, 0.35, 0.18, 0.32);
    this.particles.emitMuzzleShockwave(mzBtr.tipWorld, mzBtr.dirWorld, this.world, this.weather.weather, 0.50, false);
    this.barrelSmokeTimer = Math.max(this.barrelSmokeTimer, 2.8);
    this.barrelHeat = Math.min(1.0, this.barrelHeat + (isKomodo30 ? 0.12 : 0.09));
    this.autoBarrelHeat = Math.min(1.0, this.autoBarrelHeat + (isKomodo30 ? 0.115 : (isKomodoMg ? 0.078 : 0.085)));

    if (this.fatApeFarm && this.fatApeFarm.isInsideSanctuary(endPt.x, endPt.z, 25)) {
      this.fatApeFarm.triggerRage(this.ui, this.audio);
    }

    const btrCal = isKomodo30 ? 30 : (isKomodoMg ? 12.7 : 14.5);
    const pktBtr = {
      type: "weapon_fire", cal: btrCal,
      x0: +muzzleLocal.x.toFixed(1), y0: +muzzleLocal.y.toFixed(1), z0: +muzzleLocal.z.toFixed(1),
      ox: +muzzleLocal.x.toFixed(1), oy: +muzzleLocal.y.toFixed(1), oz: +muzzleLocal.z.toFixed(1),
      x1: +endPt.x.toFixed(1), y1: +endPt.y.toFixed(1), z1: +endPt.z.toFixed(1)
    };
    if (hitRemoteBtr && hitRemoteBtr.rp) {
      pktBtr.hp = hitRemoteBtr.rp.peerId;
      pktBtr.hlx = +hitRemoteBtr.lx.toFixed(2); pktBtr.hly = +hitRemoteBtr.ly.toFixed(2); pktBtr.hlz = +hitRemoteBtr.lz.toFixed(2);
      pktBtr.hpart = hitRemoteBtr.part;
      pktBtr.hnx = +hitRemoteBtr.nx.toFixed(2); pktBtr.hny = +hitRemoteBtr.ny.toFixed(2); pktBtr.hnz = +hitRemoteBtr.nz.toFixed(2);
    }
    if (hitFootBtr && hitFootBtr.pid) { pktBtr.hitPid = hitFootBtr.pid; pktBtr.hitDmg = isKomodo30 ? 68 : 44; }
    this.network.send(pktBtr);
  }

  _getEngineBayWorldPos(vehicle) {
    const zSign = vehicle.spec.rearEngine ? -0.46 : 0.52;
    return new THREE.Vector3(0, 0.5, vehicle.spec.bodyLen * zSign).applyQuaternion(vehicle.quat).add(vehicle.pos);
  }

  _isAtEngineBay(fx, fz, vehicle) {
    const rel = new THREE.Vector3(fx - vehicle.pos.x, 0, fz - vehicle.pos.z);
    rel.applyQuaternion(vehicle.quat.clone().invert());
    const halfL = vehicle.spec.bodyLen * 0.5;
    const halfW = vehicle.spec.bodyWidth * 0.5;
    if (Math.abs(rel.x) > halfW + 0.55) return false;
    if (vehicle.spec.rearEngine) {
      return rel.z < -(halfL - 0.55) && rel.z > -(halfL + 2.35);
    }
    return rel.z > (halfL - 0.55) && rel.z < (halfL + 2.35);
  }

  toggleFriend(peerId, callsign) {
    const label = String(callsign || peerId || "Driver").trim();
    const key = label.toLowerCase();
    if (this.friendsList[key]) {
      delete this.friendsList[key];
      this.ui.toast(`Removed ${label} from Friends.`);
    } else {
      this.friendsList[key] = { callsign: label, addedAt: Date.now() };
      this.ui.toast(`★ Added ${label} to your Friends list!`);
      if (peerId && this.network && this.network.mode !== "offline") {
        this.network.send({ type: "friend_notify", targetPeerId: peerId, senderCallsign: this.network.callsign });
      }
    }
    try { localStorage.setItem("kk_friends_v1", JSON.stringify(this.friendsList)); } catch (e) {}
    if (this.ui.activeModal === "players") this.ui.renderOnlinePlayers();
  }

  sendCashToPeer(peerId, callsign, rawAmount) {
    const amt = Math.floor(Number(rawAmount) || 0);
    if (amt < 1000) {
      this.ui.toast("Minimum cash transfer is $1,000!", true);
      return;
    }
    if (this.money < amt) {
      this.ui.toast(`Not enough cash! You have $${Math.floor(this.money).toLocaleString()}.`, true);
      return;
    }
    if (!this.network || this.network.mode === "offline" || !this.network.mqtt || !this.network.mqtt.connected) {
      this.ui.toast("Relay offline — cannot wire cash right now!", true);
      return;
    }
    const txId = "TX-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 9999);
    this.money -= amt;
    if (this.audio) this.audio.playCash();
    this._saveProgress(true);
    const pkt = {
      type: "cash_transfer",
      txId,
      targetPeerId: peerId,
      targetCallsign: callsign || "",
      senderCallsign: this.network.callsign,
      amount: amt
    };
    const retry1 = setTimeout(() => {
      if (this._pendingCashTx && this._pendingCashTx.has(txId) && this.network) this.network.send(pkt);
    }, 1800);
    const retry2 = setTimeout(() => {
      if (this._pendingCashTx && this._pendingCashTx.has(txId) && this.network) this.network.send(pkt);
    }, 4500);
    const timer = setTimeout(() => {
      clearTimeout(retry1); clearTimeout(retry2);
      if (this._pendingCashTx && this._pendingCashTx.has(txId)) {
        this._pendingCashTx.delete(txId);
        this.money += amt;
        this._saveProgress(true);
        this.ui.toast(`Transfer to ${callsign || peerId} timed out (player offline or left room) — refunded $${amt.toLocaleString()}!`, true);
        if (this.ui.activeModal === "players") this.ui.renderOnlinePlayers();
      }
    }, 9500);
    this._pendingCashTx.set(txId, { amt, callsign: callsign || peerId, timer, retry1, retry2 });
    this.network.send(pkt);
    this.ui.toast(`Wiring $${amt.toLocaleString()} to ${callsign || peerId}...`);
    this.ui.addChatLine("BANK", `Wired $${amt.toLocaleString()} to ${callsign || peerId}.`, true);
    if (this.ui.activeModal === "players") this.ui.renderOnlinePlayers();
  }

  toggleCruiseControl() {
    if (this.boats && this.boats.activeBoat) {
      const b = this.boats.activeBoat;
      if (b.cruiseOn || this.boatCruiseOn) {
        b.cruiseOn = false;
        this.boatCruiseOn = false;
        this.ui.toast("BOAT CRUISE CONTROL [7]: OFF");
      } else {
        if (b.anchored) {
          b.anchored = false;
          if (this.audio && this.audio.playAnchorClank) this.audio.playAnchorClank();
        }
        const cur = Math.round(b.speedKmh || 0);
        const defKmh = Math.round(b.spec.topSpeedKmh * 0.85);
        const tgt = Math.max(20, Math.min(Math.round(b.spec.topSpeedKmh * 1.15), cur >= 18 ? cur : defKmh));
        b.cruiseKmh = tgt;
        b.cruiseOn = true;
        this.boatCruiseKmh = tgt;
        this.boatCruiseOn = true;
        this.ui.toast(`⛵ SHIP AUTOPILOT CRUISE [7]: ON (${Math.round(tgt / 1.852)} kts / ${tgt} km/h) — Keeps sailing even if you leave the helm!`);
      }
      return;
    }
    if (this.onFoot || this.ridingWithPeerId || this.carriedByPeerId) return;
    if (this.carCruiseOn) {
      this.carCruiseOn = false;
      this.ui.toast("CAR CRUISE CONTROL [7]: OFF");
    } else {
      const cur = Math.round(this.vehicle.speedKmh || 0);
      this.carCruiseKmh = Math.max(20, Math.min(260, cur >= 18 ? cur : 60));
      this.carCruiseOn = true;
      this.ui.toast(`CAR CRUISE CONTROL [7]: ON (${this.carCruiseKmh} km/h) • [=]/[-] Adjust • [S]/[SPC] Cancel`);
    }
  }

  adjustCruiseSpeed(deltaKmh) {
    if (this.boats && this.boats.activeBoat && (this.boats.activeBoat.cruiseOn || this.boatCruiseOn)) {
      const b = this.boats.activeBoat;
      const maxKmh = Math.round(b.spec.topSpeedKmh * 1.15);
      const nextKmh = Math.max(15, Math.min(maxKmh, (b.cruiseKmh || this.boatCruiseKmh) + deltaKmh));
      b.cruiseKmh = nextKmh; this.boatCruiseKmh = nextKmh;
      this.ui.toast(`Boat Cruise Target: ${Math.round(nextKmh / 1.852)} kts (${nextKmh} km/h)`);
    } else if (!this.onFoot && this.carCruiseOn) {
      this.carCruiseKmh = Math.max(20, Math.min(260, this.carCruiseKmh + deltaKmh));
      this.ui.toast(`Car Cruise Target: ${this.carCruiseKmh} km/h`);
    }
  }

  // v18.3.1 ON-SCREEN BOAT DECK BUTTON HANDLER (Zero Keyboard Conflicts!)
  boatDeckAction(action) {
    if (!this.boats) return;
    if (action === "toggle_ignition") {
      this.toggleVehicleIgnition();
    } else if (action === "toggle_helm") {
      this.toggleShipHelm();
    } else if (action === "toggle_lock") {
      const targetB = this.boats.activeBoat || (this.walkingOnBoat && this.walkingOnBoat.boat);
      if (targetB) this.boats.toggleDeckLock(targetB, this.ui, this.audio);
    } else if (action === "step_deck") {
      if (this.boats.activeBoat) this.stepOntoBoatDeckOrDisembark();
      else this.handleContextInteract();
    } else if (action === "board_car") {
      if (this.walkingOnBoat) {
        this.walkingOnBoat = null;
        this.onFoot = false;
        if (this.localAvatar) this.localAvatar.visible = false;
        this.ui.toast(`Boarded ${this.vehicle.spec.name} on deck! Press [I] to start engine & auto-unlock!`);
      }
    }
  }

  togglePhotoMode() {
    this.photoMode = !this.photoMode;
    document.body.classList.toggle("photo-mode", this.photoMode);
    if (!this.photoMode) this.ui.toast("Photo Mode [F8]: OFF (HUD Restored)");
  }

  captureScreenshot() {
    this.pendingScreenshot = true;
    this.audio.playCameraShutter();
  }

  toggleTurretFreeze() {
    this.turretFrozen = !this.turretFrozen;
    this.audio.playWrench();
    this.ui.toast(this.turretFrozen
      ? "TURRET FROZEN [MMB]! Orbit & zoom camera freely for screenshots — press [0] again to unlock."
      : "Turret Tracking: UNLOCKED!");
  }

  toggleRemoteDust() {
    this.remoteDustEnabled = !this.remoteDustEnabled;
    this.ui.renderEnvControls();
    this.ui.toast("Other Players' Mud/Dust Particles: " + (this.remoteDustEnabled ? "ENABLED" : "DISABLED"));
  }

  toggleStowUpgrade(uid) {
    const vs = this.vehicle.vState;
    if (!vs.upgrades || !vs.upgrades[uid]) return;
    if (!vs.stowedUpgrades) vs.stowedUpgrades = {};
    vs.stowedUpgrades[uid] = !vs.stowedUpgrades[uid];
    if (uid === "mudTires") {
      if (this.vehicleRig) { this.scene.remove(this.vehicleRig.root); this._disposeObject3D(this.vehicleRig.root); }
      this.vehicleRig = KK.VehicleBuilder.buildVehicle(this.activeVehicleId, vs, true);
      this.vehicleRig.setCargoVisual(this.vehicle.cargoCount, this.vehicle.cargoType, this.vehicle.cargoStrapped);
      this.scene.add(this.vehicleRig.root);
    } else {
      this.vehicleRig.applyUpgrades(vs);
    }
    this.audio.playWrench();
    this._saveProgress();
    if (this.ui.activeModal === "garage") this.ui.renderGarage();
    this.ui.toast(vs.stowedUpgrades[uid] ? `${KK.UPGRADES[uid].name}: REMOVED / STOWED (Free to remount anytime!)` : `${KK.UPGRADES[uid].name}: MOUNTED!`);
  }

  toggleActiveSnorkel() {
    const vs = this.vehicle.vState;
    const key = (vs.vehicleId === "t72" && vs.upgrades.t72Snorkel) ? "t72Snorkel" : (vs.upgrades.snorkel ? "snorkel" : null);
    if (!key) { this.ui.toast("You haven't bought a Snorkel for this vehicle yet!", true); return; }
    this.toggleStowUpgrade(key);
  }

  // BM-21 "GRAD" KATYUSHA 122mm BALLISTIC ROCKET SYSTEM (Permanent Terrain Deformation Craters!)
  triggerBm21Fire() {
    if (this.onFoot || this.ridingWithPeerId || this.ui.activeModal) return;
    const vs = this.vehicle.vState;
    if (vs.vehicleId !== "bm21") return;
    if ((vs.bm21Rockets || 0) <= 0) {
      this.ui.toast("BM-21 GRAD EMPTY (0/40)! Resupply at any Town Garage or Buttons' Mesa ($1,800)!", true); return;
    }
    if (vs.bm21FireMode === "salvo") {
      if (this.gradSalvoLeft <= 0) {
        this.gradSalvoLeft = Math.min(10, vs.bm21Rockets);
        this.gradSalvoCd = 0;
        this.ui.toast(`KATYUSHA SALVO AWAY!! (${this.gradSalvoLeft}x 122mm Rockets Rippling!)`);
      }
    } else {
      this.launchSingleBm21Rocket();
    }
  }

  _spawnBallisticRocket(x, y, z, vx, vy, vz, isOwner = true, shooterPeerId = null, isRpg = false) {
    const grp = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 1.85, 6),
      new THREE.MeshBasicMaterial({ color: 0xffd166 })
    );
    body.rotation.x = Math.PI / 2; grp.add(body);
    const plume = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 1.45, 6),
      new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.92 })
    );
    plume.rotation.x = -Math.PI / 2; plume.position.z = -1.45; grp.add(plume);
    this.scene.add(grp);
    this.rockets.push({ gx: x, gy: y, gz: z, ox: x, oy: y, oz: z, vx, vy, vz, life: isRpg ? 5.5 : 8.5, isOwner, shooterPeerId, isRpg: !!isRpg, mesh: grp });
  }

  launchSingleBm21Rocket() {
    const vs = this.vehicle.vState;
    if (vs.vehicleId !== "bm21" || this.gradFireCd > 0) return;
    if ((vs.bm21Rockets || 0) <= 0) { this.gradSalvoLeft = 0; return; }
    vs.bm21Rockets--;
    this.gradFireCd = 0.24;
    this.gradFlashTimer = 0.14;

    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(this.vehicle.quat);
    const baseYaw = Math.atan2(fwd.x, fwd.z) + this.btrTurretYaw;
    const pitch = Math.max(0.04, Math.min(0.76, this.btrAimPitch + (this.mouseAimHeld ? 0 : 0.18)));
    // Slight artillery dispersion for authentic Katyusha saturation barrage!
    const spreadY = (Math.random() - 0.5) * 0.055;
    const spreadP = (Math.random() - 0.5) * 0.04;
    const spd = 112;
    const vx = Math.sin(baseYaw + spreadY) * Math.cos(pitch + spreadP) * spd;
    const vy = Math.sin(pitch + spreadP) * spd;
    const vz = Math.cos(baseYaw + spreadY) * Math.cos(pitch + spreadP) * spd;

    const orig = new THREE.Vector3((Math.random() - 0.5) * 1.4, 2.55, -1.85).applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
    this._spawnBallisticRocket(orig.x, orig.y, orig.z, vx, vy, vz, true);
    this.audio.playKatyushaRocket();
    this.cameraShake = Math.max(this.cameraShake, 0.24);
    const rkAimDir = new THREE.Vector3(vx, vy, vz).normalize();
    this.vehicle.applyRecoilTorque(rkAimDir, 0.55, 0.36, 0.58);
    const backVentG = orig.clone().addScaledVector(rkAimDir, -2.4);
    this.particles.emitMuzzleShockwave(backVentG, rkAimDir, this.world, this.weather.weather, 1.10, true);
    this.barrelSmokeTimer = Math.max(this.barrelSmokeTimer, 5.5);
    this.barrelHeat = Math.min(1.0, this.barrelHeat + 0.22);

    this.network.send({
      type: "rocket_fire",
      x: +orig.x.toFixed(1), y: +orig.y.toFixed(1), z: +orig.z.toFixed(1),
      vx: +vx.toFixed(1), vy: +vy.toFixed(1), vz: +vz.toFixed(1)
    });
  }

  // ZSU-23-4 "SHILKA" QUAD-23mm CRYPTID SHREDDER!
  fireShilka23mm() {
    if (this.onFoot || this.ridingWithPeerId || this.ui.activeModal) return;
    const vs = this.vehicle.vState;
    if (vs.vehicleId !== "shilka" || this.shilkaFireCd > 0) return;
    if ((vs.shilkaAmmo || 0) <= 0) {
      this.ui.toast("ZSU-23-4 SHILKA OUT OF 23mm AMMO! Resupply at any Town Garage ($1,800)!", true); return;
    }
    this.shilkaFireCd = 0.085; // Blistering ~12 rounds/sec alternating quad autocannon!
    this.shilkaFlashTimer = 0.075;
    this.shilkaActiveBarrel = (this.shilkaActiveBarrel + 1) % 4;
    vs.shilkaAmmo--;

    let muzzleG;
    if (this.vehicleRig && this.vehicleRig.shilkaMuzzleTips && this.vehicleRig.shilkaMuzzleTips[this.shilkaActiveBarrel]) {
      this.vehicleRig.root.updateMatrixWorld(true);
      const tipW = new THREE.Vector3();
      this.vehicleRig.shilkaMuzzleTips[this.shilkaActiveBarrel].getWorldPosition(tipW);
      muzzleG = new THREE.Vector3(tipW.x + this.world.originX, tipW.y, tipW.z + this.world.originZ);
    } else {
      const bOff = [[-0.34, 0.12], [0.34, 0.12], [-0.34, -0.12], [0.34, -0.12]][this.shilkaActiveBarrel];
      muzzleG = new THREE.Vector3(bOff[0], 1.92 + bOff[1], 3.80).applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
    }
    let aimDir;
    if (this.vehicleRig && this.vehicleRig.shilkaGunPitch) {
      this.vehicleRig.root.updateMatrixWorld(true);
      const qShW = new THREE.Quaternion();
      this.vehicleRig.shilkaGunPitch.getWorldQuaternion(qShW);
      aimDir = new THREE.Vector3(0, 0, 1).applyQuaternion(qShW).normalize();
    } else {
      aimDir = this._getBarrelAimWorldDir();
    }
    aimDir.x += (Math.random() - 0.5) * 0.016;
    aimDir.y += (Math.random() - 0.5) * 0.016;
    aimDir.z += (Math.random() - 0.5) * 0.016;
    aimDir.normalize();

    const shRange = 1650;
    const obbSh = this._raycastRemotePlayersOBB(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, shRange);
    let limSh = obbSh ? obbSh.t : shRange;
    let endPt = obbSh ? new THREE.Vector3(obbSh.x, obbSh.y, obbSh.z) : muzzleG.clone().addScaledVector(aimDir, shRange);
    let hitRemoteSh = obbSh;
    // ZSU-23-4 SHILKA PROXIMITY-FLAK ANTI-AIR INTERCEPT (Shreds Jets & Drones up to 1.65km!)
    const airHitSh = this.planes ? this.planes.checkAirTargetRayHit(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, limSh, 9.5, 23, 24, this, true) : null;
    if (airHitSh) {
      limSh = airHitSh.t;
      endPt.set(airHitSh.x, airHitSh.y, airHitSh.z);
      hitRemoteSh = (airHitSh.kind === "remote_plane") ? { rp: airHitSh.rp, lx: 0, ly: 0, lz: 0, part: "hull", nx: 0, ny: 1, nz: 0 } : null;
    }
    const mHitSh = this.savannaMechas ? this.savannaMechas.checkProjectileHit(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, limSh, 23, this.particles, this.audio) : null;
    if (mHitSh) { limSh = mHitSh.t; endPt.set(mHitSh.x, mHitSh.y, mHitSh.z); hitRemoteSh = null; }
    const fHitSh = this.aiFortress ? this.aiFortress.checkProjectileHit(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, limSh, 34, 23, this) : null;
    if (fHitSh) { limSh = fHitSh.t; endPt.set(fHitSh.x, fHitSh.y, fHitSh.z); hitRemoteSh = null; }
    let hitFootSh = null;
    const gHitSh = this._raycastGroundCombatTargets(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, Math.min(limSh, 420), 23, 52, "ZSU-23-4 Shilka 23mm");
    if (gHitSh) { limSh = gHitSh.t; endPt.set(gHitSh.x, gHitSh.y, gHitSh.z); hitRemoteSh = null; if (gHitSh.kind === "remote_foot") hitFootSh = gHitSh; }
    let hitRes = { hit: false };
    const groundCheckLim = Math.min(limSh, 420);
    for (let s = 2.5; s < groundCheckLim; s += 4.5) {
      const rx = muzzleG.x + aimDir.x * s, ry = muzzleG.y + aimDir.y * s, rz = muzzleG.z + aimDir.z * s;
      let cHit = this.cryptids.applyBulletHit(rx, ry, rz, this.audio, true, 23); if (!cHit.hit) cHit = this._hitOceanCryptids(rx, ry, rz, 18);
      if (!cHit.hit && this.skinwalker) this.skinwalker.applyHit(rx, ry, rz, this.audio, this.network);
      if (this.gasStations && this.gasStations.checkProjectileHit(rx, ry, rz, 4.2, this, false)) { endPt.set(rx, ry, rz); hitRemoteSh = null; break; }
      if (this._applyTreeBallistics(rx, ry, rz, 20, 0, aimDir.x, aimDir.z).hit) { endPt.set(rx, ry, rz); hitRemoteSh = null; break; }
      if (cHit.hit) { endPt.set(rx, ry, rz); hitRes = cHit; hitRemoteSh = null; this.particles.emitCrashBurst(rx, ry, rz, 0.85, "rock", this.weather.weather); break; }
      const gh = this.world.getTerrainInfo(rx, rz, false).height;
      if (ry <= gh) { endPt.set(rx, gh, rz); hitRemoteSh = null; this.particles.emitCrashBurst(rx, gh + 0.25, rz, 0.55, "rock", this.weather.weather); break; }
    }

    this._spawnTracerBeam(muzzleG.x, muzzleG.y, muzzleG.z, endPt.x, endPt.y, endPt.z, 0xffd166, 0.068);
    this.audio.playShilka23mm();
    this.cameraShake = Math.max(this.cameraShake, 0.08);
    const mzSh = this._getActiveMuzzleTransform();
    this.vehicle.applyRecoilTorque(mzSh.dirWorld, 0.20, 0.12, 0.22);
    if (this.shilkaActiveBarrel % 2 === 0) {
      this.particles.emitMuzzleShockwave(mzSh.tipWorld, mzSh.dirWorld, this.world, this.weather.weather, 0.38, false);
    }
    this.barrelSmokeTimer = Math.max(this.barrelSmokeTimer, 3.4);
    this.barrelHeat = Math.min(1.0, this.barrelHeat + 0.055);
    this.autoBarrelHeat = Math.min(1.0, this.autoBarrelHeat + 0.048);
    if (this.fatApeFarm && this.fatApeFarm.isInsideSanctuary(endPt.x, endPt.z, 25)) this.fatApeFarm.triggerRage(this.ui, this.audio);

    const pktSh = {
      type: "weapon_fire", cal: 23,
      x0: +muzzleG.x.toFixed(1), y0: +muzzleG.y.toFixed(1), z0: +muzzleG.z.toFixed(1),
      ox: +muzzleG.x.toFixed(1), oy: +muzzleG.y.toFixed(1), oz: +muzzleG.z.toFixed(1),
      x1: +endPt.x.toFixed(1), y1: +endPt.y.toFixed(1), z1: +endPt.z.toFixed(1)
    };
    if (hitRemoteSh && hitRemoteSh.rp) {
      pktSh.hp = hitRemoteSh.rp.peerId;
      pktSh.hlx = +hitRemoteSh.lx.toFixed(2); pktSh.hly = +hitRemoteSh.ly.toFixed(2); pktSh.hlz = +hitRemoteSh.lz.toFixed(2);
      pktSh.hpart = hitRemoteSh.part;
      pktSh.hnx = +hitRemoteSh.nx.toFixed(2); pktSh.hny = +hitRemoteSh.ny.toFixed(2); pktSh.hnz = +hitRemoteSh.nz.toFixed(2);
    }
    if (hitFootSh && hitFootSh.pid) { pktSh.hitPid = hitFootSh.pid; pktSh.hitDmg = 52; }
    this.network.send(pktSh);
  }

  clearParticlesNow() {
    this.particles.clearAll();
    this.ui.toast("Purged all dirt & dust particles from memory!");
    if (this.ui.activeModal === "env") this.ui.renderEnvControls();
  }

  emergencyTowNearestTown() {
    let best = KK.TOWNS[0], bestD = 9999999;
    for (const tw of KK.TOWNS) { const d = Math.hypot(tw.x - this.vehicle.pos.x, tw.z - this.vehicle.pos.z); if (d < bestD) { bestD = d; best = tw; } }
    this.money = Math.max(0, this.money - 350);
    const ty = this.world.getTerrainInfo(best.garageX, best.garageZ, true).height;
    if (this.boats) this.boats.activeBoat = null;
    this.walkingOnBoat = null;
    this.vehicle.pos.set(best.garageX, ty + 1.5, best.garageZ); this.vehicle.vel.set(0, 0, 0); this.vehicle.angVel.set(0, 0, 0); this.vehicle.quat.identity();
    this.onFoot = false; this.localAvatar.visible = false; this.ui.closeModal(); this.ui.toast("Towed to " + best.name + " Garage (-$350)!");
  }

  teleportToFriend(targetPeerId = null) {
    const target = targetPeerId
      ? this.network.remotePlayers.get(targetPeerId)
      : this.network.remotePlayers.values().next().value;
    if (!target) { this.ui.toast("No friends currently online!", true); return; }

    // #7 Resolve the friend's LIVE PLAYER coordinates (on foot, in plane, on boat, riding passenger, or driving) — NEVER their abandoned car!
    let tx = target.gx, ty = target.gy, tz = target.gz;
    let mode = "car";
    let targetPlane = null;
    let targetBoat = null;

    if (target.plane) {
      tx = target.plane.x; ty = target.plane.y; tz = target.plane.z;
      mode = "plane";
      targetPlane = (this.planes && this.planes.remotePlanes) ? this.planes.remotePlanes.get(target.peerId) : null;
    } else if (target.ridingPlanePeerId && this.planes && this.planes.remotePlanes.has(target.ridingPlanePeerId)) {
      const rpPl = this.planes.remotePlanes.get(target.ridingPlanePeerId);
      tx = rpPl.gx; ty = rpPl.gy; tz = rpPl.gz;
      mode = "plane";
      targetPlane = rpPl;
    } else if (target.boat) {
      tx = target.boat.x; ty = target.boat.y; tz = target.boat.z;
      mode = "boat";
      targetBoat = (this.boats && this.boats.remoteBoats) ? this.boats.remoteBoats.get(target.peerId) : null;
    } else if (target.ridingWithPeerId && this.network.remotePlayers.has(target.ridingWithPeerId)) {
      const drv = this.network.remotePlayers.get(target.ridingWithPeerId);
      tx = drv.gx; ty = drv.gy; tz = drv.gz;
      mode = "car";
    } else if (target.onFoot) {
      tx = target.footX !== undefined ? target.footX : target.gx;
      ty = target.footY !== undefined ? target.footY : target.gy;
      tz = target.footZ !== undefined ? target.footZ : target.gz;
      mode = "foot";
    }

    // Clear active transit states cleanly
    if (this.planes && this.planes.activePlane) this.planes.activePlane = null;
    if (this.boats && this.boats.activeBoat) this.boats.activeBoat = null;
    this.walkingOnBoat = null;
    this.ridingWithPeerId = null;
    this.ridingPlanePeerId = null;
    this.carriedByPeerId = null;
    this.playerParachute = null;
    this.ui.closeModal();

    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

    if (mode === "plane") {
      const gH = Math.max(seaL, this.world.getTerrainInfo(tx, tz, false).height);
      const agl = ty - gH;
      if (agl > 10.0) {
        // Friend is airborne — drop right beside them in parachute skydive!
        this._startParachuteJump(tx + 4, ty + 2, tz + 4, 0, -1, 0, 0, `🪂 Dropped beside ${target.callsign}'s aircraft at ${Math.round(agl)}m AGL!`);
        return;
      }
      this.onFoot = true;
      this.playerFoot.x = tx + 6.5; this.playerFoot.z = tz + 6.5;
      this.playerFoot.y = Math.max(seaL, this.world.getTerrainInfo(this.playerFoot.x, this.playerFoot.z, true).height);
      if (this.localAvatar) { this.localAvatar.visible = true; this.world.toLocal(this.playerFoot.x, this.playerFoot.y, this.playerFoot.z, this.localAvatar.position); }
      this.ui.toast(`⚡ Teleported beside ${target.callsign} (at aircraft)!`);
      return;
    }

    if (mode === "boat" && targetBoat && targetBoat.spec && targetBoat.spec.walkBounds) {
      this.onFoot = true;
      this.walkingOnBoat = { boat: targetBoat, isRemote: true, ownerPeerId: target.peerId, lx: 0, lz: 0 };
      const wP = this.boats.boatLocalToWorld(targetBoat, 0, targetBoat.spec.deckY + 0.06, 0);
      this.playerFoot.x = wP.x; this.playerFoot.y = wP.y; this.playerFoot.z = wP.z;
      if (this.localAvatar) { this.localAvatar.visible = true; this.world.toLocal(wP.x, wP.y, wP.z, this.localAvatar.position); }
      this.ui.toast(`⚡ Teleported onto ${target.callsign}'s ${targetBoat.spec.name}!`);
      return;
    }

    // Target is on foot OR in a ground car -> teleport directly beside the PLAYER (on foot if they're on foot or we're on foot!)
    if (mode === "foot" || this.onFoot) {
      this.onFoot = true;
      const ox = tx + (mode === "foot" ? 2.4 : 4.8);
      const oz = tz + (mode === "foot" ? 2.4 : 4.8);
      const gH = Math.max(seaL, this.world.getTerrainInfo(ox, oz, true).height);
      this.playerFoot.x = ox; this.playerFoot.z = oz;
      this.playerFoot.y = (mode === "foot" && ty > gH + 0.5 && ty < gH + 25) ? ty : gH;
      if (this.localAvatar) { this.localAvatar.visible = true; this.world.toLocal(this.playerFoot.x, this.playerFoot.y, this.playerFoot.z, this.localAvatar.position); }
      this.ui.toast(`⚡ Teleported directly to ${target.callsign}!`);
    } else {
      const ox = tx + 6.0, oz = tz + 6.0;
      const gH = Math.max(seaL, this.world.getTerrainInfo(ox, oz, true).height);
      this.vehicle.pos.set(ox, gH + 1.5, oz);
      this.vehicle.vel.set(0, 0, 0);
      this.vehicle.angVel.set(0, 0, 0);
      this.onFoot = false;
      if (this.localAvatar) this.localAvatar.visible = false;
      this.ui.toast(`⚡ Teleported beside ${target.callsign}!`);
    }
  }

  _isPosInOpenSea(gx, gz) {
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    if (this.world && this.world.getBaseHeight) {
      return this.world.getBaseHeight(gx, gz) < seaL - 1.2;
    }
    if (this.oceanCryptids && this.oceanCryptids._isOpenOcean) {
      return this.oceanCryptids._isOpenOcean(gx, gz, 120);
    }
    return this.world.getTerrainInfo(gx, gz, false).height < seaL - 2.0;
  }

  triggerTestHurricane(cat = 5) {
    if (this.audio) this.audio.init();
    const catNum = Math.max(1, Math.min(5, Math.round(Number(cat) || 5)));
    const ab = this.boats ? this.boats.activeBoat : null;
    const px = ab ? ab.gx : (this.onFoot ? this.playerFoot.x : this.vehicle.pos.x);
    const pz = ab ? ab.gz : (this.onFoot ? this.playerFoot.z : this.vehicle.pos.z);

    // Strictly prohibit hurricanes on land!
    if (!this._isPosInOpenSea(px, pz)) {
      if (this.ui) this.ui.toast("❌ Failed to summon hurricane — hurricanes only form over open ocean!", true);
      return;
    }

    if (this.hazards && this.hazards.spawnHurricaneNear) {
      const h = this.hazards.spawnHurricaneNear(px, pz, catNum, this.ui, this.audio, this.network);
      if (!h) return;
    } else if (this.ui) {
      this.ui.toast(`🌀 Category ${catNum} Hurricane weather activated!`, true);
    }
    if (this.weather && this.weather.setEnvironment) {
      this.weather.setEnvironment(this.weather.timeOfDay, "hurricane", this.weather.timeScale);
      if (this.network && this.network.isHost) {
        this.network.send({ type: "env_control", timeOfDay: this.weather.timeOfDay, weather: "hurricane", timeScale: this.weather.timeScale });
      }
    }
    if (this.audio && this.audio.playSeaDreadPulse) {
      this.audio.playSeaDreadPulse(0.9, "hurricane");
    }
    if (this.ui && this.ui.activeModal === "env") this.ui.closeModal();
  }

  triggerTestOceanCryptid(kind = "kraken") {
    if (this.audio) this.audio.init();
    const k = String(kind || "kraken").toLowerCase();
    const labels = { kraken: "TRENCH LEVIATHAN (Abyssal Kraken)", megalodon: "ABYSSAL MEGALODON (34m Apex Shark)", yamato: "GHOST DREADNOUGHT KUROSHIO" };
    const label = labels[k] || k.toUpperCase();

    const ab = this.boats ? this.boats.activeBoat : null;
    const px = ab ? ab.gx : (this.onFoot ? this.playerFoot.x : this.vehicle.pos.x);
    const pz = ab ? ab.gz : (this.onFoot ? this.playerFoot.z : this.vehicle.pos.z);
    const atSea = this._isPosInOpenSea(px, pz);

    // Never teleport player to a ship — strictly require being out at open sea!
    if (!atSea) {
      if (this.ui) this.ui.toast(`❌ Failed to summon ${label} — you must be out in the open sea!`, true);
      return;
    }

    if (this.oceanCryptids && this.oceanCryptids.forceSpawnNear) {
      this.oceanCryptids.forceSpawnNear(k, px, pz, this.audio, this.ui);
    } else if (this.ui) {
      this.ui.toast(`Ocean cryptid manager unavailable for ${label}.`, true);
    }
    if (this.audio && this.audio.playSeaDreadPulse) {
      this.audio.playSeaDreadPulse(0.85, k === "kraken" ? "bloop" : k);
    }
    if (this.ui && this.ui.activeModal === "env") this.ui.closeModal();
  }

  // ==========================================================================
  // QUICK-WARP HELPERS & SURREAL WHOLESOME 200+ KM/H "GHOST SELF" MEGA-BRIDGE EASTER EGG!
  // ==========================================================================
  _prepareVehicleForWarp(gx, gy, gz, yaw, initSpeedMs = 0) {
    if (this.boats && this.boats.activeBoat) this.boats.activeBoat = null;
    this.walkingOnBoat = null;
    this.remoteBoatMount = null;
    this.ridingWithPeerId = null;
    this.ridingPlanePeerId = null;
    this.passengerPlaneCamMode = 0;
    this.carriedByPeerId = null;
    this.onFoot = false;
    if (this.localAvatar) this.localAvatar.visible = false;
    this.boatCruiseOn = false;
    this.carCruiseOn = false;
    this.timedWork = null;

    const vs = this.vehicle.vState;
    this.vehicle.hydrolocked = false;
    this.vehicle.ignitionOn = true;
    this.vehicle.engineRunning = true;
    if (vs && (vs.fuel || 0) < 20) vs.fuel = Math.max(20, (this.vehicle.spec.fuelCapacity || 80) * 0.5);

    this.world.updateChunks(gx, gz, true);
    if (this.world.updateMegaBridgeStream) this.world.updateMegaBridgeStream(gx, gz);
    this.vehicle.pos.set(gx, gy, gz);
    this.vehicle.quat.setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    this.vehicle.angVel.set(0, 0, 0);
    this.vehicle.vel.set(Math.sin(yaw) * initSpeedMs, 0, Math.cos(yaw) * initSpeedMs);
    this.vehicle.speedKmh = Math.abs(initSpeedMs) * 3.6;
    if (initSpeedMs > 20) {
      this.vehicle.gear = Math.max(4, this.vehicle.gear || 4);
      this.vehicle.rpm = Math.max(3600, this.vehicle.rpm || 4200);
    }
    this.camOrbitYaw = 0;
    this.camOrbitPitch = 0.20;
    if (this.ui && this.ui.activeModal) this.ui.closeModal();
  }

  triggerTestMegaBridgeGhost() {
    if (this.audio) this.audio.init();
    const mbDef = (this.world && this.world.megaBridge) || KK.MEGA_BRIDGE;
    if (!mbDef) {
      if (this.ui) this.ui.toast("6-Lane Savanna Mega-Bridge is not available in this build.", true);
      return;
    }
    const dx = (mbDef.endX - mbDef.startX);
    const dz = (mbDef.endZ - mbDef.startZ);
    const totalLen = mbDef.totalLen || Math.hypot(dx, dz) || 1;
    const dirX = mbDef.dirX !== undefined ? mbDef.dirX : (dx / totalLen);
    const dirZ = mbDef.dirZ !== undefined ? mbDef.dirZ : (dz / totalLen);
    const rightX = mbDef.rightX !== undefined ? mbDef.rightX : (-dirZ);
    const rightZ = mbDef.rightZ !== undefined ? mbDef.rightZ : dirX;

    const along = totalLen * 0.35;
    const laneLat = 5.5;
    const wx = mbDef.startX + dirX * along + rightX * laneLat;
    const wz = mbDef.startZ + dirZ * along + rightZ * laneLat;
    const yaw = Math.atan2(dirX, dirZ);

    this.world.updateChunks(wx, wz, true);
    if (this.world.updateMegaBridgeStream) this.world.updateMegaBridgeStream(wx, wz);
    const mbInfo = (this.world.getMegaBridgeInfo) ? this.world.getMegaBridgeInfo(wx, wz) : null;
    const deckY = (mbInfo && mbInfo.deckY !== undefined) ? mbInfo.deckY : ((mbDef.deckY !== undefined ? mbDef.deckY : ((KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32) + 16.0)));

    this._prepareVehicleForWarp(wx, deckY + 0.95, wz, yaw, 212 / 3.6);
    this.carCruiseOn = true;
    this.carCruiseKmh = 215;

    if (this._megaBridgeGhost) this._disposeMegaBridgeGhost();
    this._megaBridgeGhostCooldown = 0;

    const liveMb = (this.world.getMegaBridgeInfo && this.world.getMegaBridgeInfo(wx, wz)) || mbInfo || {
      onDeck: true, onApproach: false, deckY, alongDist: along, totalLen, latOffset: laneLat, halfWidth: 16,
      dirX, dirZ, rightX, rightZ, startX: mbDef.startX, startZ: mbDef.startZ, endX: mbDef.endX, endZ: mbDef.endZ,
      midX: mbDef.midX, midZ: mbDef.midZ, yaw
    };
    this._startMegaBridgeGhost(liveMb, true);
    if (this.ui) this.ui.toast("🌉 6-Lane Savanna Mega-Bridge @ 212 km/h — check your mirrors! ✨");
  }

  warpToZolotoyCity() {
    if (this.audio) this.audio.init();
    const zc = KK.ZOLOTOY_CITY || { cx: -68000, cz: 61000, blockPitch: 160 };
    const gx = zc.cx;
    const gz = zc.cz - 148;
    this.world.updateChunks(gx, gz, true);
    const ty = this.world.getTerrainInfo(gx, gz, true).height;
    this._prepareVehicleForWarp(gx, ty + 1.15, gz, 0, 0);
    if (this.ui) this.ui.toast("🏙 Warped to Zolotoy City (v18.5) — 828m Burj Mahiba, Mahiba Mall & Curved Articulated Tram ahead!");
  }

  _getTrackTop5(trackId = "zolotoy_gp_circuit") {
    if (!this.trackLeaderboards) this.trackLeaderboards = {};
    const id = trackId || "zolotoy_gp_circuit";
    if (!this.trackLeaderboards[id]) {
      if (id === "zolotoy_gp_circuit" && Array.isArray(this.gpTop5)) {
        this.trackLeaderboards[id] = this.gpTop5.slice();
      } else {
        let loaded = [];
        try { loaded = JSON.parse(localStorage.getItem("kk_track_lb_" + id) || "[]"); if (!Array.isArray(loaded)) loaded = []; } catch (_) { loaded = []; }
        this.trackLeaderboards[id] = loaded;
      }
    }
    return this.trackLeaderboards[id];
  }

  _recordGpLeaderboardEntry(callsign, carName, vehicleId, timeSec, broadcast = false, tz = null) {
    if (!isFinite(timeSec) || timeSec < 8) return false;
    const trackId = (tz && tz.id) ? tz.id : "zolotoy_gp_circuit";
    const entry = {
      callsign: String(callsign || "DRIVER").slice(0, 16),
      carName: String(carName || vehicleId || "CAR").slice(0, 22),
      vehicleId: String(vehicleId || ""),
      timeSec: +Number(timeSec).toFixed(2)
    };
    const board = this._getTrackTop5(trackId).slice();
    board.push(entry);
    board.sort((a, b) => a.timeSec - b.timeSec);
    const trimmed = board.slice(0, 5);
    this.trackLeaderboards[trackId] = trimmed;
    if (trackId === "zolotoy_gp_circuit") {
      this.gpTop5 = trimmed;
      try { localStorage.setItem("kk_gp_leaderboard_v2", JSON.stringify(trimmed)); } catch (_) {}
    } else {
      try { localStorage.setItem("kk_track_lb_" + trackId, JSON.stringify(trimmed)); } catch (_) {}
    }
    const madeTop5 = trimmed.some((e) => e.callsign === entry.callsign && e.timeSec === entry.timeSec && e.carName === entry.carName);
    if (this.world && this.world.updateGpLeaderboard) {
      this.world.updateGpLeaderboard(trimmed, this.gpWasGreen ? "GREEN — GO!" : "RED — WAIT FOR GREEN", tz);
    }
    if (broadcast && madeTop5 && this.network && this.network.mode !== "offline") {
      this.network.send({ type: "gp_record", trackId, callsign: entry.callsign, carName: entry.carName, vehicleId: entry.vehicleId, timeSec: entry.timeSec });
    }
    return madeTop5;
  }

  warpToRaceTrack() {
    if (this.audio) this.audio.init();
    const zones = KK.SMOOTH_TARMAC_ZONES || [];
    const tz = zones.find((z) => z.isGpCircuit) || zones[0];
    let gx = -62099, gz = 63132, yaw = Math.PI * 0.5;
    if (tz) {
      if (tz.startX !== undefined && tz.startZ !== undefined) {
        gx = tz.startX; gz = tz.startZ;
        yaw = tz.startYaw !== undefined ? tz.startYaw : (-tz.yaw + Math.PI * 0.5);
      } else {
        const c = Math.cos(tz.yaw || 0), s = Math.sin(tz.yaw || 0);
        const lxG = tz.isGpCircuit ? -240 : (tz.rx || 0);
        const lzG = tz.isGpCircuit ? -500 : 0;
        gx = tz.cx + lxG * c + lzG * s;
        gz = tz.cz - lxG * s + lzG * c;
        // Face down the main pit straight along +lx
        yaw = Math.atan2(c, -s);
      }
    }
    this.world.updateChunks(gx, gz, true);
    const ty = this.world.getTerrainInfo(gx, gz, true).height;
    this._prepareVehicleForWarp(gx, ty + 1.15, gz, yaw, 0);
    this.gpLapStartMs = 0;
    this.gpInGate = false;
    if (this.ui) this.ui.toast(`🏁 Warped to ${tz ? tz.name : "Krasny-Ring GP"} Start/Finish Grid!`);
  }

  _startMegaBridgeGhost(mb, forcedTest = false) {
    if (!mb || !this.vehicle || !KK.VehicleBuilder) return;
    if (this._megaBridgeGhost) this._disposeMegaBridgeGhost();

    // Clone the player's EXACT active vehicle!
    const cloneRig = KK.VehicleBuilder.buildVehicle(this.activeVehicleId, this.vehicle.vState, false, true);
    if (cloneRig.chassis) {
      cloneRig.chassis.position.y = ((this.vehicle.vState && this.vehicle.vState.tuning && this.vehicle.vState.tuning.rideHeight) || 0) - 0.34;
    }
    if (cloneRig.remoteHeadLight) cloneRig.remoteHeadLight.visible = false;
    const ghostMats = [];
    const ghostGeos = [];
    let meshIdx = 0;
    cloneRig.root.traverse((obj) => {
      if (obj.isLight) obj.visible = false;
      if (obj.isMesh) {
        meshIdx++;
        obj.castShadow = false;
        obj.receiveShadow = false;
        const tTint = (meshIdx % 5) / 4;
        // Iridescent cyan-to-warm-gold ethereal glass/aura shader tint
        const baseCol = new THREE.Color(0x3cf5ff).lerp(new THREE.Color(0xffd26a), tTint * 0.65);
        const emCol = new THREE.Color(0x28e8ff).lerp(new THREE.Color(0xffb84d), tTint * 0.72);
        const gMat = new THREE.MeshStandardMaterial({
          color: baseCol,
          emissive: emCol,
          emissiveIntensity: 0.92,
          roughness: 0.16,
          metalness: 0.35,
          transparent: true,
          opacity: 0.0,
          depthWrite: false
        });
        obj.material = gMat;
        ghostMats.push(gMat);
      }
    });

    // Twin golden-white headlight halos + forward soft light beams (for Stage 2 Double High-Beam Flash!)
    const spec = this.vehicle.spec || { bodyWidth: 2.0, bodyLen: 4.6, bodyHeight: 1.8 };
    const halfW = (spec.bodyWidth || 2.0) * 0.36;
    const frontZ = (spec.bodyLen || 4.6) * 0.50;
    const rearZ = -(spec.bodyLen || 4.6) * 0.50;
    const lightY = Math.min(1.25, (spec.bodyHeight || 1.8) * 0.48);

    const haloGeo = new THREE.SphereGeometry(0.36, 12, 10);
    const beamGeo = new THREE.ConeGeometry(1.65, 11.5, 12, 1, true);
    beamGeo.translate(0, -5.75, 0);
    beamGeo.rotateX(-Math.PI * 0.5);
    ghostGeos.push(haloGeo, beamGeo);

    const haloMeshes = [];
    const haloMats = [];
    const beamMeshes = [];
    const beamMats = [];
    for (const sx of [-halfW, halfW]) {
      const hMat = new THREE.MeshBasicMaterial({
        color: 0xfff5d6, transparent: true, opacity: 0.0,
        blending: THREE.AdditiveBlending, depthWrite: false
      });
      const hMesh = new THREE.Mesh(haloGeo, hMat);
      hMesh.position.set(sx, lightY, frontZ + 0.08);
      cloneRig.root.add(hMesh);
      haloMeshes.push(hMesh); haloMats.push(hMat);

      const bMat = new THREE.MeshBasicMaterial({
        color: 0xffe49e, transparent: true, opacity: 0.0,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      });
      const bMesh = new THREE.Mesh(beamGeo, bMat);
      bMesh.position.set(sx, lightY, frontZ + 0.14);
      cloneRig.root.add(bMesh);
      beamMeshes.push(bMesh); beamMats.push(bMat);
    }

    // Twin luminous starlight aurora ribbon trails behind taillights!
    const ribbonSamples = 28;
    const makeRibbon = () => {
      const posArr = new Float32Array(ribbonSamples * 2 * 3);
      const colArr = new Float32Array(ribbonSamples * 2 * 3);
      const idxArr = [];
      for (let i = 0; i < ribbonSamples - 1; i++) {
        const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
        idxArr.push(a, b, c, b, d, c);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(colArr, 3));
      geo.setIndex(idxArr);
      const mat = new THREE.MeshBasicMaterial({
        vertexColors: true, transparent: true, opacity: 0.72,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      this.scene.add(mesh);
      ghostGeos.push(geo);
      return { mesh, geo, mat, posArr, colArr, pts: [] };
    };
    const ribbonL = makeRibbon();
    const ribbonR = makeRibbon();

    this.scene.add(cloneRig.root);

    // Determine player travel direction along the Mega-Bridge (+1 toward Savanna, -1 toward Mainland)
    const vehFwd = this._tmpVehFwd.set(0, 0, 1).applyQuaternion(this.vehicle.quat);
    const dotDir = vehFwd.x * mb.dirX + vehFwd.z * mb.dirZ;
    const travelSign = dotDir >= 0 ? 1 : -1;

    // Pick adjacent open lane within the 6 lanes (±3.8m, cleanly avoiding center median |lat|<1.9 and guardrails!)
    const curLat = mb.latOffset || 0;
    const halfWBridge = (mb.halfWidth || 16) - 2.6;
    let targetLat;
    if (curLat >= 0) {
      targetLat = (curLat + 3.8 <= halfWBridge) ? (curLat + 3.8) : Math.max(2.6, curLat - 3.8);
      if (Math.abs(targetLat - curLat) < 2.4) targetLat = curLat - 3.8;
    } else {
      targetLat = (curLat - 3.8 >= -halfWBridge) ? (curLat - 3.8) : Math.min(-2.6, curLat + 3.8);
      if (Math.abs(targetLat - curLat) < 2.4) targetLat = curLat + 3.8;
    }
    if (Math.abs(targetLat) < 1.9) targetLat = (targetLat >= 0 ? 3.8 : -3.8);
    targetLat = Math.max(-halfWBridge, Math.min(halfWBridge, targetLat));

    this._megaBridgeGhost = {
      rig: cloneRig,
      ghostMats,
      ghostGeos,
      haloMeshes,
      haloMats,
      beamMeshes,
      beamMats,
      ribbonL,
      ribbonR,
      tailHalfW: halfW,
      tailY: lightY,
      tailZ: rearZ,
      travelSign,
      stage: 1,
      stageTimer: 0,
      totalTimer: 0,
      alongOffset: -65.0,
      latOffset: curLat,
      overtakeTargetLat: targetLat,
      ascendY: 0,
      opacity: 0.0,
      flash1Done: false,
      flash2Done: false,
      echoShown: false,
      overtakeSfxDone: false,
      fadingOut: false,
      forcedTest: !!forcedTest,
      wheelSpin: 0,
      stardustCd: 0
    };

    if (this.audio && this.audio.playGhostEasterEgg) {
      this.audio.playGhostEasterEgg("appear");
    }
  }

  _updateGhostRibbon(ribbon, gx, gy, gz, opacityScale) {
    const N = 28;
    ribbon.pts.unshift({ x: gx, y: gy, z: gz });
    if (ribbon.pts.length > N) ribbon.pts.pop();
    const ox = this.world.originX, oz = this.world.originZ;
    const count = ribbon.pts.length;
    const halfH = 0.24;
    for (let i = 0; i < N; i++) {
      const pt = ribbon.pts[Math.min(i, count - 1)] || { x: gx, y: gy, z: gz };
      const frac = 1.0 - (i / Math.max(1, N - 1));
      const wH = halfH * (0.35 + frac * 0.85);
      const lx = pt.x - ox, ly = pt.y, lz = pt.z - oz;
      const vi = i * 6;
      ribbon.posArr[vi]     = lx; ribbon.posArr[vi + 1] = ly + wH; ribbon.posArr[vi + 2] = lz;
      ribbon.posArr[vi + 3] = lx; ribbon.posArr[vi + 4] = ly - wH; ribbon.posArr[vi + 5] = lz;

      // Blend warm golden starlight at taillight -> shimmering cyan aurora -> transparent fade
      const fade = frac * frac * opacityScale;
      const r = (1.0 * frac + 0.22 * (1 - frac)) * fade;
      const g = (0.86 * frac + 0.96 * (1 - frac)) * fade;
      const b = (0.48 * frac + 1.0 * (1 - frac)) * fade;
      ribbon.colArr[vi]     = r; ribbon.colArr[vi + 1] = g; ribbon.colArr[vi + 2] = b;
      ribbon.colArr[vi + 3] = r; ribbon.colArr[vi + 4] = g; ribbon.colArr[vi + 5] = b;
    }
    ribbon.geo.attributes.position.needsUpdate = true;
    ribbon.geo.attributes.color.needsUpdate = true;
  }

  _disposeMegaBridgeGhost() {
    const g = this._megaBridgeGhost;
    if (!g) return;
    if (g.rig && g.rig.root) {
      this.scene.remove(g.rig.root);
      const disposedGeos = new Set();
      g.rig.root.traverse((obj) => {
        if (obj.isMesh && obj.geometry && !disposedGeos.has(obj.geometry)) {
          obj.geometry.dispose();
          disposedGeos.add(obj.geometry);
        }
      });
    }
    if (g.ribbonL && g.ribbonL.mesh) { this.scene.remove(g.ribbonL.mesh); g.ribbonL.mat.dispose(); }
    if (g.ribbonR && g.ribbonR.mesh) { this.scene.remove(g.ribbonR.mesh); g.ribbonR.mat.dispose(); }
    for (const m of g.ghostMats) { if (m && m.dispose) m.dispose(); }
    for (const m of g.haloMats) { if (m && m.dispose) m.dispose(); }
    for (const m of g.beamMats) { if (m && m.dispose) m.dispose(); }
    for (const geo of g.ghostGeos) { if (geo && geo.dispose) geo.dispose(); }
    this._megaBridgeGhost = null;
  }

  _updateMegaBridgeGhost(dt) {
    if (this._megaBridgeGhostCooldown > 0) {
      this._megaBridgeGhostCooldown = Math.max(0, this._megaBridgeGhostCooldown - dt);
    }
    if (!this.world || !this.world.getMegaBridgeInfo || !this.vehicle) return;

    const inBoat = !!(this.boats && this.boats.activeBoat);
    const driving = !this.onFoot && !this.ridingWithPeerId && !this.carriedByPeerId && !inBoat;
    const mb = this.world.getMegaBridgeInfo(this.vehicle.pos.x, this.vehicle.pos.z);

    if (!this._megaBridgeGhost) {
      if (driving && mb && mb.onDeck && (this.vehicle.speedKmh || 0) >= 200 && this._megaBridgeGhostCooldown <= 0) {
        this._startMegaBridgeGhost(mb, false);
      }
      return;
    }

    const g = this._megaBridgeGhost;
    g.totalTimer += dt;
    g.stageTimer += dt;

    // Gracefully fade out if player leaves the bridge, gets out, or crashes below 90 km/h (55 km/h during 1-click test)
    const minSpd = g.forcedTest ? 55 : 90;
    if (!driving || !mb || (!mb.onDeck && !mb.onApproach) || ((this.vehicle.speedKmh || 0) < minSpd && g.stage < 3)) {
      g.fadingOut = true;
    }

    // Safe fallback reference so leaving the bridge while fading out NEVER throws on null `mb`!
    const mbRef = mb || g.mbRef || (this.world && this.world.megaBridge);
    if (!mbRef) {
      this._disposeMegaBridgeGhost();
      return;
    }
    if (mb) {
      g.mbRef = mb;
      g.lastAlong = mb.alongDist || 0;
      g.lastLat = mb.latOffset || 0;
    }
    const curLatOffset = mb ? (mb.latOffset || 0) : (g.lastLat || 0);
    const curAlongDist = mb ? (mb.alongDist || 0) : (g.lastAlong || 0);

    let flashBoost = 0.0;
    let steerVisualYaw = 0.0;
    let nosePitch = 0.0;
    const playerAlongSpd = Math.max(0, (this.vehicle.vel.x * mbRef.dirX + this.vehicle.vel.z * mbRef.dirZ) * g.travelSign);
    let ghostSpdMs = Math.max(55, playerAlongSpd);

    if (g.fadingOut) {
      g.opacity = Math.max(0, g.opacity - dt * 0.72);
      g.ascendY += dt * 3.2;
      g.alongOffset += 18 * dt;
      if (g.opacity <= 0.01) {
        this._disposeMegaBridgeGhost();
        this._megaBridgeGhostCooldown = 90.0;
        return;
      }
    } else if (g.stage === 1) {
      // STAGE 1 — MATERIALIZE & TAILGATE (~4.5s)
      g.opacity = Math.min(0.62, g.opacity + dt * 0.55);
      const tNorm = Math.min(1, g.stageTimer / 4.5);
      const eased = 1.0 - Math.pow(1.0 - tNorm, 2.4);
      g.alongOffset = -65.0 + (65.0 - 13.0) * eased;
      const weave = Math.sin(g.totalTimer * 2.1) * 0.45 * (1.0 - tNorm * 0.5);
      const targetLat = curLatOffset + weave;
      const prevLat = g.latOffset;
      g.latOffset += (targetLat - g.latOffset) * Math.min(1, dt * 4.5);
      steerVisualYaw = Math.max(-0.12, Math.min(0.12, (g.latOffset - prevLat) / Math.max(0.01, dt * 28)));

      if (g.stageTimer >= 4.5) {
        g.stage = 2;
        g.stageTimer = 0;
      }
    } else if (g.stage === 2) {
      // STAGE 2 — DOUBLE HIGH-BEAM FLASH (~1.8s: FLASH... pause... FLASH!)
      g.opacity = 0.62;
      g.alongOffset += (-12.5 - g.alongOffset) * Math.min(1, dt * 4.0);
      const prevLat = g.latOffset;
      g.latOffset += (curLatOffset - g.latOffset) * Math.min(1, dt * 5.0);
      steerVisualYaw = Math.max(-0.10, Math.min(0.10, (g.latOffset - prevLat) / Math.max(0.01, dt * 28)));

      if (g.stageTimer >= 0.15 && g.stageTimer <= 0.50) {
        flashBoost = Math.sin(((g.stageTimer - 0.15) / 0.35) * Math.PI);
        if (!g.flash1Done) {
          g.flash1Done = true;
          if (this.audio && this.audio.playGhostEasterEgg) this.audio.playGhostEasterEgg("flash");
        }
      } else if (g.stageTimer >= 0.90 && g.stageTimer <= 1.32) {
        flashBoost = Math.sin(((g.stageTimer - 0.90) / 0.42) * Math.PI) * 1.15;
        if (!g.flash2Done) {
          g.flash2Done = true;
          if (this.audio && this.audio.playGhostEasterEgg) this.audio.playGhostEasterEgg("flash");
        }
      }

      if (g.stageTimer >= 1.8) {
        g.stage = 3;
        g.stageTimer = 0;
        // Re-lock clean adjacent open lane right before overtaking
        const curL = curLatOffset;
        const hWB = (mbRef.halfWidth || 16) - 2.6;
        let tL = curL >= 0 ? (curL + 3.8 <= hWB ? curL + 3.8 : curL - 3.8) : (curL - 3.8 >= -hWB ? curL - 3.8 : curL + 3.8);
        if (Math.abs(tL) < 1.9) tL = (curL >= 0 ? Math.min(hWB, curL + 3.8) : Math.max(-hWB, curL - 3.8));
        g.overtakeTargetLat = Math.max(-hWB, Math.min(hWB, tL));
      }
    } else if (g.stage === 3) {
      // STAGE 3 — SURREAL WHOLESOME OVERTAKE (~6.2s)
      const prevLat = g.latOffset;
      g.latOffset += (g.overtakeTargetLat - g.latOffset) * Math.min(1, dt * 3.4);
      steerVisualYaw = Math.max(-0.18, Math.min(0.18, (g.latOffset - prevLat) / Math.max(0.01, dt * 24)));

      if (g.stageTimer >= 1.25 && !g.echoShown) {
        g.echoShown = true;
        const msg = this._ghostEchoMessages[this._megaBridgeGhostMsgIdx % this._ghostEchoMessages.length];
        this._megaBridgeGhostMsgIdx++;
        if (this.ui && this.ui.showSurrealEcho) {
          this.ui.showSurrealEcho(msg, "✨ ECHO // 200+ KM/H");
        } else if (this.ui) {
          this.ui.toast(`✨ ECHO // 200+ KM/H — ${msg}`);
        }
      }

      if (g.stageTimer < 1.35) {
        // Pull smoothly alongside the player
        const tPull = g.stageTimer / 1.35;
        g.alongOffset = -12.5 + 14.5 * (tPull * tPull * (3 - 2 * tPull));
      } else if (g.stageTimer < 2.30) {
        // Brief surreal heartbeat right beside your window!
        g.alongOffset += 2.6 * dt;
      } else {
        // Rocket past at +50% your speed (1.5x current speed, min 300 km/h!)
        ghostSpdMs = Math.max(300 / 3.6, ((this.vehicle.speedKmh || 200) / 3.6) * 1.5);
        const relSpd = Math.max(28.0, ghostSpdMs - playerAlongSpd);
        g.alongOffset += relSpd * dt;

        if (!g.overtakeSfxDone) {
          g.overtakeSfxDone = true;
          if (this.audio && this.audio.playGhostEasterEgg) this.audio.playGhostEasterEgg("overtake");
          // Joyful golden-cyan slipstream particle burst!
          if (this.particles) {
            for (let k = 0; k < 22; k++) {
              const isGold = (k % 2 === 0);
              this.particles.emitRGB(
                this.vehicle.pos.x + (Math.random() - 0.5) * 4.5,
                this.vehicle.pos.y + 0.6 + Math.random() * 1.8,
                this.vehicle.pos.z + (Math.random() - 0.5) * 4.5,
                (Math.random() - 0.5) * 8 + mbRef.dirX * g.travelSign * 14,
                1.8 + Math.random() * 4.2,
                (Math.random() - 0.5) * 8 + mbRef.dirZ * g.travelSign * 14,
                isGold ? 1.0 : 0.30, isGold ? 0.86 : 0.96, isGold ? 0.42 : 1.0,
                0.85 + Math.random() * 0.55, 0.6, 1.4
              );
            }
          }
        }

        // Gently ascend & dissolve into golden stardust over the ocean during final 2.0s!
        if (g.stageTimer > 4.2) {
          const fadeT = Math.min(1, (g.stageTimer - 4.2) / 2.0);
          g.ascendY += dt * (4.5 + fadeT * 10.5);
          nosePitch = -0.14 * fadeT;
          g.opacity = 0.62 * (1.0 - fadeT);
        }
      }

      if (g.stageTimer >= 6.2) {
        this._disposeMegaBridgeGhost();
        this._megaBridgeGhostCooldown = 90.0;
        return;
      }
    }

    // Position ghost cleanly on the 6-lane Mega-Bridge deck
    const targetAlong = curAlongDist + g.alongOffset * g.travelSign;
    const gx = mbRef.startX + mbRef.dirX * targetAlong + mbRef.rightX * g.latOffset;
    const gz = mbRef.startZ + mbRef.dirZ * targetAlong + mbRef.rightZ * g.latOffset;
    const baseDeckY = mbRef.deckY !== undefined ? mbRef.deckY : (this.vehicle.pos.y - 0.8);
    const rideOffY = Math.max(0.45, Math.min(1.6, this.vehicle.pos.y - baseDeckY));
    const gy = baseDeckY + rideOffY + g.ascendY;

    const bridgeYaw = Math.atan2(mbRef.dirX * g.travelSign, mbRef.dirZ * g.travelSign);
    this.world.toLocal(gx, gy, gz, g.rig.root.position);
    g.rig.root.rotation.set(nosePitch, bridgeYaw + steerVisualYaw * g.travelSign, -steerVisualYaw * 0.35, "YXZ");

    // Pulse iridescent ghost materials & headlight halos
    const shimmer = 0.82 + 0.22 * Math.sin(g.totalTimer * 4.5);
    const opNorm = Math.max(0, Math.min(1, g.opacity / 0.62));
    for (let i = 0; i < g.ghostMats.length; i++) {
      const m = g.ghostMats[i];
      m.opacity = g.opacity;
      m.emissiveIntensity = (0.85 + flashBoost * 0.75) * shimmer;
    }
    const haloScale = 1.0 + flashBoost * 2.4;
    for (let i = 0; i < g.haloMeshes.length; i++) {
      g.haloMeshes[i].scale.setScalar(haloScale);
      g.haloMats[i].opacity = Math.min(1.0, (0.58 + flashBoost * 0.42) * opNorm);
      g.beamMeshes[i].scale.set(1.0 + flashBoost * 1.4, 1.0 + flashBoost * 1.4, 1.0 + flashBoost * 1.6);
      g.beamMats[i].opacity = Math.min(0.85, (0.16 + flashBoost * 0.65) * opNorm);
    }

    // Spin cloned wheels smoothly without invoking smoke/dirt/thermal side-effects
    g.wheelSpin += (ghostSpdMs / 0.42) * dt;
    if (g.rig.wheelAssemblies) {
      for (let wi = 0; wi < g.rig.wheelAssemblies.length; wi++) {
        const wa = g.rig.wheelAssemblies[wi];
        if (wa.spinGroup) wa.spinGroup.rotation.x = g.wheelSpin;
        if (wa.steerPivot && wa.def && wa.def.steer) wa.steerPivot.rotation.y = steerVisualYaw * 0.55;
      }
    }

    // Update twin starlight aurora ribbon trails behind taillights
    const fwdX = Math.sin(bridgeYaw), fwdZ = Math.cos(bridgeYaw);
    const rgtX = Math.cos(bridgeYaw), rgtZ = -Math.sin(bridgeYaw);
    const tlX = gx + fwdX * g.tailZ - rgtX * g.tailHalfW;
    const tlZ = gz + fwdZ * g.tailZ - rgtZ * g.tailHalfW;
    const trX = gx + fwdX * g.tailZ + rgtX * g.tailHalfW;
    const trZ = gz + fwdZ * g.tailZ + rgtZ * g.tailHalfW;
    this._updateGhostRibbon(g.ribbonL, tlX, gy + g.tailY, tlZ, opNorm);
    this._updateGhostRibbon(g.ribbonR, trX, gy + g.tailY, trZ, opNorm);

    // Emit gentle golden-cyan stardust particles behind ghost!
    g.stardustCd -= dt;
    if (g.stardustCd <= 0 && this.particles) {
      g.stardustCd = g.stage === 3 ? 0.04 : 0.075;
      const isGold = Math.random() < 0.52;
      this.particles.emitRGB(
        gx + fwdX * (g.tailZ - 0.6) + (Math.random() - 0.5) * 1.8,
        gy + 0.5 + Math.random() * 0.9,
        gz + fwdZ * (g.tailZ - 0.6) + (Math.random() - 0.5) * 1.8,
        -fwdX * 3.5 + (Math.random() - 0.5) * 2.2,
        0.9 + Math.random() * 1.8,
        -fwdZ * 3.5 + (Math.random() - 0.5) * 2.2,
        isGold ? 1.0 : 0.32, isGold ? 0.88 : 0.96, isGold ? 0.44 : 1.0,
        0.72 + Math.random() * 0.45, 0.35, 1.5
      );
    }
  }

  _spawnRemoteVisuals(rp) {
    const fakeState = KK.createDefaultVehicleState(rp.vehicleId); fakeState.paintColor = rp.paintColor; if (rp.paintFinish) fakeState.paintFinish = rp.paintFinish; if (rp.rimStyle) fakeState.rimStyle = rp.rimStyle;
    rp.rig = KK.VehicleBuilder.buildVehicle(rp.vehicleId, fakeState, false);
    rp.rig.root.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
    const tag = KK.VehicleBuilder.createNameSprite(rp.callsign, "#00f5d4"); tag.position.set(0, 3.1, 0); rp.rig.root.add(tag);
    this.scene.add(rp.rig.root);
    rp.avatar = KK.VehicleBuilder.buildHumanAvatar(rp.callsign, 0x3a86ff, rp.charProfile || null);
    rp._charSig = rp.charProfile ? JSON.stringify(rp.charProfile) : "";
    rp.avatar.visible = rp.onFoot;
    this.scene.add(rp.avatar);
  }

  _rebuildRemoteRig(rp) {
    if (rp.rig) { this.scene.remove(rp.rig.root); this._disposeObject3D(rp.rig.root); }
    const fakeState = KK.createDefaultVehicleState(rp.vehicleId); fakeState.paintColor = rp.paintColor; if (rp.paintFinish) fakeState.paintFinish = rp.paintFinish; if (rp.rimStyle) fakeState.rimStyle = rp.rimStyle;
    rp.rig = KK.VehicleBuilder.buildVehicle(rp.vehicleId, fakeState, false);
    const tag = KK.VehicleBuilder.createNameSprite(rp.callsign, "#00f5d4"); tag.position.set(0, 3.1, 0); rp.rig.root.add(tag);
    this.scene.add(rp.rig.root);
  }

  _loop(now) {
    requestAnimationFrame(this._loop);
    if (document.hidden) { this.lastTime = now; return; }
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    // v18.5 PERF: When the fullscreen Start Menu is covering 100% of the screen,
    // pause heavy 3D world simulation & main WebGL rendering so the intro & 3D turntables run at locked 60 FPS!
    if (this.startMenu && this.startMenu.isOpen) return;

    const activePlaneNow = this.planes ? this.planes.activePlane : null;
    const activeBoatNow = this.boats ? this.boats.activeBoat : null;
    const modalOpen = !!this.ui.activeModal || !!(this.startMenu && this.startMenu.isOpen);
    const inBoatHelm = !!activeBoatNow || !!activePlaneNow;
    const localOwnBoatMount = this.boats ? this.boats.findLocalMountedBoat() : null;
    const isCarOnAnyBoat = !!(localOwnBoatMount || this.remoteBoatMount);
    this.xrayActive = (!modalOpen && !inBoatHelm && !!this.keys.KeyX);
    this._updateTimedWork(dt);
    if (this.coopBoostTimer > 0) this.coopBoostTimer = Math.max(0, this.coopBoostTimer - dt);

    // Windshield mud splatter & wiper clearing logic!
    if (!this.onFoot) {
      const dirtySurf = this.vehicle.wheels.some((w) => w.grounded && (w.surface === "mud" || w.surface === "bad_road" || w.waterDepth > 0.15));
      if (dirtySurf && this.vehicle.speedKmh > 14) {
        this.windshieldMud = Math.min(1.0, this.windshieldMud + dt * 0.045 * (this.vehicle.speedKmh / 45));
      }
      if (this.wipersOn) {
        this.windshieldMud = Math.max(0, this.windshieldMud - dt * 0.34);
      }
    }
    const driveInput = {
      throttle: (!this.onFoot && !modalOpen && !inBoatHelm && (this.keys.KeyW || this.keys.ArrowUp)) ? 1 : 0,
      brake: (!this.onFoot && !modalOpen && !inBoatHelm && (this.keys.KeyS || this.keys.ArrowDown)) ? 1 : 0,
      steer: (!this.onFoot && !modalOpen && !inBoatHelm && !(this.skinwalker && this.skinwalker.isGrabbing)) ? ((this.keys.KeyA || this.keys.ArrowLeft ? 1 : 0) - (this.keys.KeyD || this.keys.ArrowRight ? 1 : 0)) : 0,
      handbrake: (!this.onFoot && !modalOpen && !inBoatHelm && !!this.keys.Space)
    };
    // v15.2.1 CAR CRUISE CONTROL [7]: Smooth proportional throttle, cancels cleanly on brake/handbrake!
    if (this.carCruiseOn) {
      if (this.onFoot || inBoatHelm || isCarOnAnyBoat || this.carriedByPeerId || driveInput.brake > 0.1 || driveInput.handbrake || !this.vehicle.engineRunning) {
        this.carCruiseOn = false;
      } else if (driveInput.throttle < 0.05) {
        const err = this.carCruiseKmh - (this.vehicle.speedKmh || 0);
        if (err > 0.5) driveInput.throttle = Math.max(0.10, Math.min(1.0, err * 0.075));
      }
    }
    if (this.vehicle.winch.active) { const shiftHeld = !!(this.keys.ShiftLeft || this.keys.ShiftRight); this.vehicle.winch.reeling = (!modalOpen && !inBoatHelm && this.keys.KeyT) ? (shiftHeld ? 1 : -1) : 0; }
    const horn = !this.onFoot && !modalOpen && !inBoatHelm && !this.ridingPlanePeerId && !!this.keys.KeyH;
    const boatHorn = !!activeBoatNow && !modalOpen && !!this.keys.KeyH;
    this.vehicle.hornActive = horn;
    const is140Horn = !!this.vehicle.spec.isSchreckensfurst;
    this.audio.setHorn(horn, this.vehicle.spec.id === "kamaz", is140Horn);
    if (this.audio.setNavalHorn) this.audio.setNavalHorn(boatHorn, activeBoatNow && (activeBoatNow.id === "zubr" || activeBoatNow.id === "serna"));
    if (horn && is140Horn && this.townNpcs && Math.random() < dt * 2.5) {
      this.townNpcs.triggerTownPanic(this.vehicle.pos.x, this.vehicle.pos.z, 75);
    }

    // If sitting inside a mounted car and the Shipmaster UNLOCKED the deck, pressing [W] rolls you cleanly off the ramp!
    if (isCarOnAnyBoat && !inBoatHelm && !this.onFoot && !modalOpen && driveInput.throttle > 0.5) {
      if (localOwnBoatMount && !localOwnBoatMount.boat.deckLocked) {
        this.boats.unmountLocalVehicle(localOwnBoatMount.boat, this.vehicle, this.ui, this.audio, true);
      } else if (this.remoteBoatMount) {
        const rb = this.boats.remoteBoats.get(this.remoteBoatMount.ownerPeerId);
        if (rb && !rb.deckLocked) {
          const fwdX = Math.sin(rb.yaw), fwdZ = Math.cos(rb.yaw);
          const dropX = rb.gx + fwdX * (rb.spec.len * 0.54 + 4.5);
          const dropZ = rb.gz + fwdZ * (rb.spec.len * 0.54 + 4.5);
          const tiD = this.world.getTerrainInfo(dropX, dropZ, false);
          this.vehicle.pos.set(dropX, Math.max(tiD.height, KK.SEA_LEVEL || -32) + 1.15, dropZ);
          this.vehicle.vel.set(fwdX * 5.0, 0, fwdZ * 5.0);
          this.remoteBoatMount = null;
          this.ui.toast(`Rolled off ${rb.spec.name} ramp!`);
        } else if (rb && rb.deckLocked && (!this._deckLockToastCd || this._deckLockToastCd <= 0)) {
          this._deckLockToastCd = 2.5;
          this.ui.toast("DECK LOCKED by Shipmaster! You can still aim/fire turrets or press [F] to walk the deck!", true);
        }
      }
    }
    if (this._deckLockToastCd > 0) this._deckLockToastCd -= dt;

    // Starter-motor cranking countdown -> engine fires up with an idle surge!
    if (this._engineCrankingTimer > 0) {
      this._engineCrankingTimer = Math.max(0, this._engineCrankingTimer - dt);
      if (this.vehicle) this.vehicle.rpm = 320 + Math.sin(now * 0.045) * 65;
      if (this._engineCrankingTimer <= 0 && this.vehicle) {
        this.vehicle.ignitionOn = true;
        this.vehicle.engineRunning = !this.vehicle.hydrolocked && (this.vehicle.vState.fuel > 0.01);
        if (this.vehicle.engineRunning) {
          const stEng = KK.ENGINES && KK.ENGINES[this.vehicle.vState.engineId];
          const flareRpm = (stEng && stEng.redlineRpm >= 7500) ? 3250 : ((stEng && stEng.fuelType === "diesel") ? 1580 : 2350);
          const flareSec = (stEng && stEng.redlineRpm >= 7500) ? 1.65 : 1.35;
          this.vehicle.startFlareTotal = flareSec;
          this.vehicle.startFlareTimer = flareSec;
          this.vehicle.startFlarePeakRpm = flareRpm;
          this.vehicle.rpm = Math.max(this.vehicle.rpm || 0, (stEng ? stEng.idleRpm : 800) * 1.15);
          if (this.ui) this.ui.toast("🔥 Engine Started!");
        } else if (this.ui) {
          this.ui.toast("⚠ Cranking failed — check fuel or hydrolock!", true);
        }
      }
    }

    // v15.2 COMPLETE PHYSICS ISOLATION: Skip car physics when mounted on a boat deck OR carried on a trailer (Zero hydrolock & zero jitter!)
    if (!isCarOnAnyBoat && !this.carriedByPeerId) {
      this.vehicle.step(
        dt,
        (this.onFoot || this.ridingWithPeerId || this.ridingPlanePeerId || inBoatHelm || !!(this.planes && this.planes.activePlane) || this.timedWork) ? { throttle: 0, brake: 0, steer: 0, handbrake: true } : driveInput,
        this.world,
        this.weather.getGripModifier(),
        this.network.remotePlayers,
        this.weather.weather,
        { ice: this.cryptids.iceAuraStrength, quicksand: this.cryptids.quicksandDrag }
      );
    } else {
      this.vehicle.inWaterDepth = 0;
      this.vehicle.hydrolocked = false;
      this.vehicle.distanceMetersFrame = 0;
      this.vehicle.speedKmh = 0;
    }
    this.stats.distanceKm += this.vehicle.distanceMetersFrame / 1000.0;

    // v19.8 OBLAST-STYLE INSANE STUNT JUMP CASH & DISTANCE BONUS!
    const anyGrounded = this.vehicle.wheels.some((w) => w.grounded);
    if (!anyGrounded && this.vehicle.vel.length() > 8) {
      if (this.airTime <= 0.001) this._airStartPos = { x: this.vehicle.pos.x, z: this.vehicle.pos.z };
      this.airTime += dt;
    } else if (anyGrounded) {
      const jumpDist = this._airStartPos ? Math.hypot(this.vehicle.pos.x - this._airStartPos.x, this.vehicle.pos.z - this._airStartPos.z) : 0;
      if (this.airTime > 1.35 || jumpDist > 22) {
        const bonus = Math.min(2500, Math.round(this.airTime * 180 + jumpDist * 14));
        this.money += bonus;
        this.audio.playCash();
        if (this.progression) {
          this.progression.addXp(Math.round(bonus * 0.08), "Insane Stunt Jump");
          if (jumpDist >= 40) this.progression.unlock("insane_stunt");
        }
        this.particles.emitCrashBurst(this.vehicle.pos.x, this.vehicle.pos.y, this.vehicle.pos.z, Math.min(1.5, this.airTime * 0.6), "gravel", this.weather.weather);
        this.ui.toast(`🔥 INSANE STUNT BONUS! ${Math.round(jumpDist)}m Jump (${this.airTime.toFixed(1)}s) — +$${bonus.toLocaleString()}!`);
      }
      this.airTime = 0;
      this._airStartPos = null;
    }

    // Throttled zero-allocation 3D wheel dust / mud / sand / snow spray!
    this.particles.emitWheelSpray(this.vehicle.wheels, this.vehicle, this.weather.weather, dt);
      // Realistic Exhaust Smoke emitted strictly from the ACTUAL 3D exhaust tips (never car center!)
      if (this.vehicle.engineRunning && this.vehicleRig && this.vehicleRig.getExhaustWorldTips && !this.vehicle.spec.isTracked) {
        this._exhSmokeAcc = (this._exhSmokeAcc || 0) + dt * (this.vehicle.throttle > 0.25 ? 16 : 6);
        if (this._exhSmokeAcc >= 1.0) {
          this._exhSmokeAcc = 0;
          const tipsW = this.vehicleRig.getExhaustWorldTips(this.world);
          const engSp = KK.ENGINES[this.vehicle.vState.engineId];
          const isDsl = !!(engSp && engSp.fuelType === "diesel");
          const thr = this.vehicle.throttle || 0;
          const isCold = (this.weather && (this.weather.weather === "snow" || this.weather.weather === "blizzard"));
          if (tipsW && tipsW.length > 0 && (isDsl || isCold || thr > 0.35)) {
            const tp = tipsW[Math.floor(Math.random() * tipsW.length)];
            const dark = isDsl ? (0.14 + (1 - thr) * 0.18) : (isCold ? 0.82 : 0.62);
            const spd = 2.0 + thr * 4.5;
            this.particles.emitRGB(
              tp.x, tp.y, tp.z,
              tp.dir.x * spd + (Math.random() - 0.5) * 0.4,
              0.35 + Math.random() * 0.45,
              tp.dir.z * spd + (Math.random() - 0.5) * 0.4,
              dark, dark, dark + 0.03,
              isDsl ? (0.48 + thr * 0.35) : 0.36, 0.35, isDsl ? 1.85 : 1.15
            );
          }
        }
      }

    const inAnyPlaneEv = !!(this.planes && this.planes.activePlane) || !!this.ridingPlanePeerId;
    for (const ev of this.vehicle.consumeEvents()) {
      if (inAnyPlaneEv && (ev.kind === "toast" || ev.kind === "impact" || ev.kind === "car_crash" || ev.kind === "backfire")) continue;
      if (ev.kind === "toast") this.ui.toast(ev.data, true);
      else if (ev.kind === "tutorial_first_dmg") this._triggerTutorialHoodStep();
      else if (ev.kind === "impact") this.audio.playImpact(ev.data);
      else if (ev.kind === "car_crash") {
        if (this.audio && this.audio.playCrash) {
          this.audio.playCrash(ev.data ? ev.data.strength : 0.75, (ev.data && ev.data.targetType) || "player", ev.data);
        } else if (this.audio) {
          this.audio.playImpact(ev.data ? ev.data.strength : 0.75);
        }
      }
      else if (ev.kind === "crash_burst") {
        this.particles.emitCrashBurst(ev.data.x, ev.data.y, ev.data.z, ev.data.strength, ev.data.surface, this.weather.weather);
      }
      else if (ev.kind === "backfire") {
        this.audio.playBackfire();
        const tipsW = (this.vehicleRig && this.vehicleRig.getExhaustWorldTips) ? this.vehicleRig.getExhaustWorldTips(this.world) : null;
        if (tipsW && tipsW.length > 0) {
          for (let ti = 0; ti < tipsW.length; ti++) {
            const tp = tipsW[ti];
            this.particles.emitBackfire(tp.x, tp.y, tp.z, tp.dir);
          }
        } else {
          this.particles.emitBackfire(ev.data.pos.x, ev.data.pos.y, ev.data.pos.z, ev.data.backDir);
        }
      }
      else if (ev.kind === "fence_break") {
        if (ev.data.isMetal) this.audio.playImpact(0.55); else this.audio.playWoodSnap();
        this.world.smashFence(ev.data.fenceId, ev.data.dirX, ev.data.dirZ);
        this.network.send({ type: "fence_break", fenceId: ev.data.fenceId, dirX: +ev.data.dirX.toFixed(2), dirZ: +ev.data.dirZ.toFixed(2) });
      }
      else if (ev.kind === "winch_pull_peer") {
        const d = ev.data;
        if (d && this._winchPullNetCd <= 0 && this.network && this.network.mode !== "offline") {
          this._winchPullNetCd = 0.08;
          this.network.send({
            type: "winch_pull",
            targetPeerId: d.targetPeerId,
            px: +d.px.toFixed(2), py: +d.py.toFixed(2), pz: +d.pz.toFixed(2),
            strength: +Math.min(6.5, (d.strength || 0.4) * 4.5).toFixed(2)
          });
        }
      } else if (ev.kind === "tree_break") {
        this.audio.playWoodSnap();
        this.world.knockDownTree(ev.data.treeId, ev.data.dirX, ev.data.dirZ);
        this.network.send({ type: "tree_break", treeId: ev.data.treeId, dirX: +ev.data.dirX.toFixed(2), dirZ: +ev.data.dirZ.toFixed(2) });
      }
      else if (ev.kind === "vehicle_ram") {
        this.network.send({
          type: "vehicle_ram",
          targetPeerId: ev.data.targetPeerId,
          callsign: this.network.callsign,
          dvx: ev.data.dvx, dvy: ev.data.dvy, dvz: ev.data.dvz, spin: ev.data.spin
        });
      }
      else if (ev.kind === "armor_ram") {
        const d = ev.data || {};
        const imp = Math.min(1.0, (d.impactMag || 8) / 14);
        if (this.audio) {
          this.audio.playImpact(Math.max(0.65, imp));
          if (this.audio.playArmorRicochet) this.audio.playArmorRicochet(0.45 + imp * 0.45);
        }
        this.cameraShake = Math.max(this.cameraShake, 0.24 + imp * 0.55);
        for (let s = 0; s < 10; s++) {
          this.particles.emitRGB(
            this.vehicle.pos.x + (Math.random() - 0.5) * 2.2,
            this.vehicle.pos.y + 0.65 + Math.random() * 0.85,
            this.vehicle.pos.z + (Math.random() - 0.5) * 2.2,
            (Math.random() - 0.5) * 9, 2.0 + Math.random() * 4.5, (Math.random() - 0.5) * 9,
            1.0, 0.78, 0.28, 0.36 + Math.random() * 0.2, -9.0, 1.3
          );
        }
        const tgt = d.targetCallsign || "Armored Rig";
        if ((d.myTier || 1) >= 3 && (d.otherTier || 1) >= 3) {
          this.ui.toast(`⚙️ HEAVY ARMOR GRIND vs ${tgt}! Steel on steel!`, true);
        } else if ((d.myTier || 1) > (d.otherTier || 1)) {
          this.ui.toast(`💥 ARMORED RAM! Shoved ${tgt} aside!`);
        } else {
          this.ui.toast(`💥 CRUNCHED BY HEAVY ARMOR (${tgt})!`, true);
        }
      }
      else if (ev.kind === "glass_shatter") {
        this.audio.playGlassShatter();
        this.ui.toast(`CRACK! ${ev.data.side === "headlightL" ? "Left" : "Right"} headlight shattered!`, true);
      }
      else if (ev.kind === "tire_blowout") {
        this.audio.playTireBlowout();
        this.particles.emitCrashBurst(this.vehicle.pos.x, this.vehicle.pos.y, this.vehicle.pos.z, 0.9, "rock", this.weather.weather);
        this.ui.toast(`BANG!! ${ev.data.label} TIRE BLEW OUT (${ev.data.reason})! ${ev.data.label} TIRE BLOWN OUT!`, true);
      }
      else if (ev.kind === "rim_spark") {
        this.particles.emitRGB(ev.data.x, ev.data.y, ev.data.z, (Math.random() - 0.5) * 4, 1.5 + Math.random() * 2.5, (Math.random() - 0.5) * 4, 1.0, 0.78, 0.22, 0.28, -9.0, 1.2);
      }
      else if (ev.kind === "hydrolock") {
        this.audio.playImpact(0.8);
        this.ui.toast("ENGINE HYDROLOCKED!", true);
      }
      else if (ev.kind === "plank_break") {
        this.audio.playWoodSnap();
        this.network.send({ type: "plank_break", bridgeId: ev.data.bridgeId, plankIdx: ev.data.plankIdx, bridgeName: ev.data.bridgeName });
        this.ui.toast(`CRACK!! Plank snapped beneath you on ${ev.data.bridgeName}!`, true);
      }
      else if (ev.kind === "cargo_spill") {
        this.entities.spawnLooseCrate(ev.data.x, ev.data.z, ev.data.cargoType);
        this.vehicleRig.setCargoVisual(this.vehicle.cargoCount, this.vehicle.cargoType, this.vehicle.cargoStrapped);
        this.ui.toast("WHOA! Unstrapped crate flew out of your flatbed!! Get out [F] to pick it up!", true);
      }
    }

    if (this.onFoot && this.playerParachute && this.playerParachute.active && !this.ridingWithPeerId && !this.ridingPlanePeerId) {
      // v19.6 REAL MID-AIR PARACHUTE SKYDIVING & CANOPY STEERING PHYSICS!
      const pa = this.playerParachute;
      const moveF = modalOpen ? 0 : ((this.keys.KeyW || this.keys.ArrowUp ? 1 : 0) - (this.keys.KeyS || this.keys.ArrowDown ? 1 : 0));
      const moveS = modalOpen ? 0 : ((this.keys.KeyD || this.keys.ArrowRight ? 1 : 0) - (this.keys.KeyA || this.keys.ArrowLeft ? 1 : 0));
      const flare = !modalOpen && (moveF < -0.1);

      if (!pa.deployed) {
        if (!pa.manualStowed) {
          pa.deployTimer -= dt;
          if (pa.deployTimer <= 0) {
            pa.deployed = true;
            if (this.audio && this.audio.playParachutePop) this.audio.playParachutePop();
            this.ui.toast("🪂 Canopy OPEN! [WASD] Steer • [Space] Cutaway Fast-Fall");
          }
        }
        pa.vy = Math.max(-52.0, pa.vy - 24.5 * dt);
        // Responsive freefall steering while diving!
        const camFwd = this._tmpCamFwd; this.camera.getWorldDirection(camFwd); camFwd.y = 0;
        if (camFwd.lengthSq() > 1e-4) {
          camFwd.normalize();
          const camRight = this._tmpCamRight.set(-camFwd.z, 0, camFwd.x);
          pa.vx += (camFwd.x * moveF + camRight.x * moveS) * 14.0 * dt;
          pa.vz += (camFwd.z * moveF + camRight.z * moveS) * 14.0 * dt;
        }
        const airDrag = Math.exp(-0.55 * dt);
        pa.vx *= airDrag; pa.vz *= airDrag;
      } else {
        pa.inflate = Math.min(1.0, (pa.inflate || 0) + dt * 2.5);
        pa.swayPhase = (pa.swayPhase || 0) + dt * 2.2;
        const targetSink = flare ? -3.4 : (moveF > 0.1 ? -8.6 : -5.8);
        pa.vy += (targetSink - pa.vy) * Math.min(1, dt * 4.8);
        const camFwd = this._tmpCamFwd; this.camera.getWorldDirection(camFwd); camFwd.y = 0;
        if (camFwd.lengthSq() < 1e-4) camFwd.set(Math.sin(this.playerFoot.yaw), 0, Math.cos(this.playerFoot.yaw));
        else camFwd.normalize();
        const camRight = this._tmpCamRight.set(-camFwd.z, 0, camFwd.x);
        const glideSpeed = flare ? 5.2 : 12.6;
        const tgtVx = (camFwd.x * (moveF * 0.85 + 0.32) + camRight.x * moveS * 0.72) * glideSpeed;
        const tgtVz = (camFwd.z * (moveF * 0.85 + 0.32) + camRight.z * moveS * 0.72) * glideSpeed;
        pa.vx += (tgtVx - pa.vx) * Math.min(1, dt * 3.2);
        pa.vz += (tgtVz - pa.vz) * Math.min(1, dt * 3.2);
        pa.glideFwd = moveF;
        pa.glideSide = moveS;
        if (Math.hypot(pa.vx, pa.vz) > 0.8) {
          const desYaw = Math.atan2(pa.vx, pa.vz);
          let dy = desYaw - this.playerFoot.yaw;
          while (dy > Math.PI) dy -= Math.PI * 2;
          while (dy < -Math.PI) dy += Math.PI * 2;
          this.playerFoot.yaw += dy * Math.min(1, dt * 4.5);
        }
      }

      this.playerFoot.x += pa.vx * dt;
      this.playerFoot.y += pa.vy * dt;
      this.playerFoot.z += pa.vz * dt;

      const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
      const terrH = this.world.getTerrainInfo(this.playerFoot.x, this.playerFoot.z, true).height;
      const groundFloor = Math.max(seaL - 0.25, terrH);
      if (this.playerFoot.y <= groundFloor) {
        const impactVy = pa.vy;
        const wasOpen = !!pa.deployed;
        this.playerFoot.y = groundFloor;
        this.playerParachute = null;
        this._footFallStartY = null;
        this._footWasAirborne = false;
        const onWat = terrH < seaL;
        if (this.particles) {
          this.particles.emitCrashBurst(this.playerFoot.x, groundFloor + 0.3, this.playerFoot.z, wasOpen ? 0.45 : 0.9, onWat ? "water" : "dirt", this.weather ? this.weather.weather : "clear");
        }
        if (this.audio && this.audio.playImpact) this.audio.playImpact(wasOpen ? 0.28 : 0.78);
        if (!wasOpen && !onWat && impactVy < -24.0) {
          const hardDmg = Math.min(95, Math.round((-impactVy - 20.0) * 3.2));
          this.damageLocalPlayer(hardDmg, "Hard Skydive Impact");
        } else {
          if (this.progression) this.progression.unlock("skydiver_ace");
          this.ui.toast(onWat ? "🌊 Splashdown!" : "🪂 Safe parachute touchdown!");
        }
      }

      if (this.localAvatar && this.localAvatar.userData && this.localAvatar.userData.animate) {
        const curPa = this.playerParachute;
        this.localAvatar.userData.animate(0, false, false, false, false, null, {
          parachuting: !!(curPa && curPa.active),
          chuteOpen: !!(curPa && curPa.deployed),
          chuteInflate: curPa ? (curPa.inflate || 0) : 0,
          paraSway: curPa ? Math.sin(curPa.swayPhase || 0) * 0.14 : 0,
          glideFwd: curPa ? (curPa.glideFwd || 0) : 0,
          glideSide: curPa ? (curPa.glideSide || 0) : 0
        });
      }
    } else if (this.onFoot && !this.playerDead && this._knockRagdoll && !this.ridingWithPeerId && !this.ridingPlanePeerId) {
      // #4/#5 NON-LETHAL TUMBLING RAGDOLL PHYSICS (Kicked or Run Over -> fly, bounce, tumble & recover!)
      const kr = this._knockRagdoll;
      kr.timer -= dt;
      kr.vy -= 19.5 * dt;
      this.playerFoot.x += kr.vx * dt;
      this.playerFoot.y += kr.vy * dt;
      this.playerFoot.z += kr.vz * dt;
      const seaLK = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
      const ghK = Math.max(seaLK - 0.1, this.world.getTerrainInfo(this.playerFoot.x, this.playerFoot.z, false).height);
      if (this.playerFoot.y <= ghK + 0.14) {
        this.playerFoot.y = ghK + 0.14;
        if (kr.vy < -3.2) {
          kr.vy = -kr.vy * 0.34;
          if (this.audio) this.audio.playImpact(0.28);
        } else {
          kr.vy = 0;
        }
        const fric = Math.exp(-5.2 * dt);
        kr.vx *= fric; kr.vz *= fric;
        kr.spinX *= fric; kr.spinZ *= fric;
      }
      kr.rotX = Math.min(Math.PI * 0.48, kr.rotX + kr.spinX * dt);
      kr.rotZ += kr.spinZ * dt;
      if (this.localAvatar) {
        this.localAvatar.visible = true;
        this.world.toLocal(this.playerFoot.x, this.playerFoot.y, this.playerFoot.z, this.localAvatar.position);
        this.localAvatar.rotation.set(kr.rotX, this.playerFoot.yaw || 0, kr.rotZ);
        if (this.localAvatar.userData && this.localAvatar.userData.animate) {
          this.localAvatar.userData.animate(0, false, false, false, false, null, { isDead: true });
        }
      }
      if (kr.timer <= 0) {
        this._knockRagdoll = null;
        this.playerFoot.y = ghK;
        if (this.localAvatar) this.localAvatar.rotation.set(0, this.playerFoot.yaw || 0, 0);
      }
    } else if (this.onFoot && !this.playerDead && !this.ridingWithPeerId && !this.ridingPlanePeerId && !this.timedWork && !modalOpen) {
      const moveF = (this.keys.KeyW || this.keys.ArrowUp ? 1 : 0) - (this.keys.KeyS || this.keys.ArrowDown ? 1 : 0);
      const moveS = (this.keys.KeyD || this.keys.ArrowRight ? 1 : 0) - (this.keys.KeyA || this.keys.ArrowLeft ? 1 : 0);
      const spd = (this.keys.ShiftLeft || this.keys.ShiftRight) ? 7.6 : 4.2;
      const isMoving = Math.abs(moveF) > 0.05 || Math.abs(moveS) > 0.05;

      if (this.walkingOnBoat && this.boats) {
        // Walk freely in boat-local coordinates on a moving ship deck!
        const wb = this.walkingOnBoat;
        const b = wb.isRemote ? this.boats.remoteBoats.get(wb.ownerPeerId) : wb.boat;
        if (!b || !b.spec || !b.spec.walkBounds) {
          this.walkingOnBoat = null;
        } else {
          if (isMoving) {
            const camFwd = this._tmpCamFwd; this.camera.getWorldDirection(camFwd); camFwd.y = 0; camFwd.normalize();
            const camRight = this._tmpCamRight.set(-camFwd.z, 0, camFwd.x);
            const dir = camFwd.multiplyScalar(moveF).add(camRight.multiplyScalar(moveS)).normalize();
            // Rotate world movement into boat-local frame
            const c = Math.cos(-(b.yaw || 0)), s = Math.sin(-(b.yaw || 0));
            const dlx = dir.x * c + dir.z * s;
            const dlz = -dir.x * s + dir.z * c;
            const cl = this.boats.clampToWalkDeck(b, wb.lx + dlx * spd * dt, wb.lz + dlz * spd * dt);
            wb.lx = cl.x; wb.lz = cl.z;
            this.playerFoot.yaw = Math.atan2(dir.x, dir.z);
            this.playerFoot.walkPhase += dt * spd * 2.2;
          }
          const wPos = this.boats.boatLocalToWorld(b, wb.lx, b.spec.deckY + 0.06, wb.lz);
          this.playerFoot.x = wPos.x; this.playerFoot.y = wPos.y; this.playerFoot.z = wPos.z;
        }
      } else {
        if (isMoving) {
          const camFwd = this._tmpCamFwd; this.camera.getWorldDirection(camFwd); camFwd.y = 0; camFwd.normalize();
          const camRight = this._tmpCamRight.set(-camFwd.z, 0, camFwd.x);
          const dir = camFwd.multiplyScalar(moveF).add(camRight.multiplyScalar(moveS)).normalize();
          this.playerFoot.x += dir.x * spd * dt; this.playerFoot.z += dir.z * spd * dt;
        // v18.3 Solid Person-to-Car OBB Collision (never phase into your own car!)
        if (this.vehicle && this.vehicle.spec) {
          const spC = this.vehicle.spec;
          const dxC = this.playerFoot.x - this.vehicle.pos.x;
          const dzC = this.playerFoot.z - this.vehicle.pos.z;
          const fwdC = this._tmpVehFwd.set(0, 0, 1).applyQuaternion(this.vehicle.quat);
          const yawC = Math.atan2(fwdC.x, fwdC.z);
          const cC = Math.cos(-yawC), sC = Math.sin(-yawC);
          let lxC = dxC * cC + dzC * sC;
          let lzC = -dxC * sC + dzC * cC;
          const hW = (spC.bodyWidth || 2.0) * 0.5 + 0.38;
          const hL = (spC.bodyLen || 4.6) * 0.5 + 0.38;
          if (Math.abs(lxC) < hW && Math.abs(lzC) < hL) {
            const penX = hW - Math.abs(lxC), penZ = hL - Math.abs(lzC);
            if (penX < penZ) lxC = (lxC >= 0 ? hW : -hW);
            else lzC = (lzC >= 0 ? hL : -hL);
            const cB = Math.cos(yawC), sB = Math.sin(yawC);
            this.playerFoot.x = this.vehicle.pos.x + lxC * cB + lzC * sB;
            this.playerFoot.z = this.vehicle.pos.z - lxC * sB + lzC * cB;
          }
        }
        // v22 Solid On-Foot Building Wall Collision (enables enterable Garages, Motels & Mahiba Mall!)
        if (this.world && this.world.getNearbyBuildingColliders) {
          const bCols = this.world.getNearbyBuildingColliders(this.playerFoot.x, this.playerFoot.z);
          const fRad = 0.42;
          for (let bi = 0; bi < bCols.length; bi++) {
            const b = bCols[bi];
            if (this.playerFoot.y > b.yMax || this.playerFoot.y + 1.75 < b.yMin) continue;
            const cx = Math.max(b.minX, Math.min(b.maxX, this.playerFoot.x));
            const cz = Math.max(b.minZ, Math.min(b.maxZ, this.playerFoot.z));
            const dx = this.playerFoot.x - cx, dz = this.playerFoot.z - cz;
            const d2 = dx * dx + dz * dz;
            if (d2 < fRad * fRad) {
              if (d2 > 0.00001) {
                const d = Math.sqrt(d2);
                this.playerFoot.x += (dx / d) * (fRad - d);
                this.playerFoot.z += (dz / d) * (fRad - d);
              } else {
                const penL = Math.abs(this.playerFoot.x - b.minX);
                const penR = Math.abs(b.maxX - this.playerFoot.x);
                const penN = Math.abs(this.playerFoot.z - b.minZ);
                const penS = Math.abs(b.maxZ - this.playerFoot.z);
                const m = Math.min(penL, penR, penN, penS);
                if (m === penL) this.playerFoot.x = b.minX - fRad;
                else if (m === penR) this.playerFoot.x = b.maxX + fRad;
                else if (m === penN) this.playerFoot.z = b.minZ - fRad;
                else this.playerFoot.z = b.maxZ + fRad;
              }
            }
          }
        }
          this.playerFoot.yaw = Math.atan2(dir.x, dir.z); this.playerFoot.walkPhase += dt * spd * 2.2;
        }
        const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
        if (this._footKnock) {
          const fk = this._footKnock;
          this.playerFoot.x += fk.vx * dt;
          this.playerFoot.z += fk.vz * dt;
          fk.yOff += fk.vy * dt;
          fk.vy -= 22.0 * dt;
          const damp = Math.exp(-3.2 * dt);
          fk.vx *= damp; fk.vz *= damp;
          if (fk.yOff <= 0) {
            fk.yOff = 0; fk.vy = 0;
            if (Math.hypot(fk.vx, fk.vz) < 0.25) this._footKnock = null;
          }
        }
        const refFootY = (this.playerFoot.y !== undefined ? this.playerFoot.y + 1.55 : Infinity);
        const groundF = Math.max(seaL - 0.35, this.world.getTerrainInfo(this.playerFoot.x, this.playerFoot.z, true, refFootY).height);
        // v20.0 REAL ON-FOOT CLIFF GRAVITY & FALL DAMAGE (No teleport-snapping down cliffs!)
        const curY = (this.playerFoot.y !== undefined ? this.playerFoot.y : groundF);
        if (this._footJumpVy > 0 || curY > groundF + 0.55) {
          if (!this._footWasAirborne) {
            this._footWasAirborne = true;
            this._footFallStartY = curY;
          }
          if (curY > (this._footFallStartY || curY)) this._footFallStartY = curY;
          this._footJumpVy -= 20.5 * dt;
          const nextY = curY + this._footJumpVy * dt;
          if (nextY <= groundF) {
            const fallDrop = (this._footFallStartY !== null) ? (this._footFallStartY - groundF) : 0;
            this.playerFoot.y = groundF;
            this._footJumpY = 0;
            this._footJumpVy = 0;
            this._footWasAirborne = false;
            this._footFallStartY = null;
            if (fallDrop > 4.6 && groundF > seaL + 0.1) {
              const fallDmg = Math.round((fallDrop - 4.0) * 14);
              this.damageLocalPlayer(fallDmg, `${Math.round(fallDrop)}m Cliff Fall`);
            }
          } else {
            this.playerFoot.y = nextY;
            this._footJumpY = Math.max(0, nextY - groundF);
          }
        } else {
          this.playerFoot.y = groundF + (this._footKnock ? this._footKnock.yOff : 0);
          this._footJumpY = 0;
          this._footJumpVy = 0;
          this._footWasAirborne = false;
          this._footFallStartY = null;
        }
      }
      if (this.playerFoot.repairingTimer > 0) this.playerFoot.repairingTimer -= dt;
      // Live vertical gun pitch tracking in BOTH aiming AND holding modes!
      const tgtPitch = this.equippedWeaponId ? Math.max(-1.05, Math.min(1.15, -this.camOrbitPitch)) : 0;
      this.footAimPitch += (tgtPitch - this.footAimPitch) * Math.min(1, dt * 18);
      if (this.equippedWeaponId && (this.footAiming || !isMoving)) this.playerFoot.yaw = this.camOrbitYaw;
      const isSprinting = !!(this.keys.ShiftLeft || this.keys.ShiftRight) && isMoving;
      const locReloadFrac = (this._gunReloadTimer > 0 && this._gunReloadTotal > 0) ? Math.max(0, Math.min(1, 1 - this._gunReloadTimer / this._gunReloadTotal)) : 0;
      const locBoltFrac = (this._gunBoltTimer > 0 && this._gunBoltTotal > 0) ? Math.max(0, Math.min(1, 1 - this._gunBoltTimer / this._gunBoltTotal)) : 0;
      this.localAvatar.userData.animate(
        this.playerFoot.walkPhase,
        isMoving,
        !!this.playerFoot.carryingCrate,
        this.playerFoot.repairingTimer > 0,
        isSprinting,
        this.equippedWeaponId,
        { reloadFrac: locReloadFrac, boltFrac: locBoltFrac, isAiming: this.footAiming, aimPitch: this.footAimPitch, isJumping: this._footJumpY > 0.08 }
      );
    }

    // Step local AND remote planes FIRST so passenger lock, focusGx/Gy/Gz, chunks & camera have ZERO 1-frame lag/rubberbanding!
    let _syncedFlyList = null;
    if (this.planes) {
      const planeIn = activePlaneNow ? (modalOpen ? {
        thrUp: false, thrDown: false, roll: 0, pitch: 0, yaw: 0, brake: false, autopilotHold: true
      } : {
        thrUp: !!this.keys.KeyW,
        thrDown: !!this.keys.KeyS,
        roll: (this.keys.ArrowRight ? 1 : 0) - (this.keys.ArrowLeft ? 1 : 0),
        pitch: (this.keys.ArrowDown ? -1 : 0) + (this.keys.ArrowUp ? 1 : 0),
        yaw: (this.keys.KeyA ? 1 : 0) - (this.keys.KeyD ? 1 : 0),
        brake: !!this.keys.Space,
        autopilotHold: false
      }) : null;
      if (activePlaneNow && this.planes.setPlaneXray) {
        this.planes.setPlaneXray(activePlaneNow, !modalOpen && !!this.keys.KeyX);
      }
      this.planes.update(dt, planeIn, this);
      _syncedFlyList = this.planes.syncRemotePlanes(this.network.remotePlayers, dt, this);
      if (activePlaneNow && this._planeCannonHeld && !modalOpen && (activePlaneNow.weaponMode || "CANNON") === "CANNON") {
        this.planes.fireCannon(activePlaneNow, this);
      }
      if (this.audio && this.audio.updatePlaneEngine) {
        this.audio.updatePlaneEngine(this.planes.activePlane, this.planeCamMode, dt);
      }
    }

    let ridingPeer = this.ridingWithPeerId ? this.network.remotePlayers.get(this.ridingWithPeerId) : null;
    if (this.ridingWithPeerId && !ridingPeer) { this.ridingWithPeerId = null; this.onFoot = true; this.localAvatar.visible = true; }
    if (ridingPeer) { this.playerFoot.x = ridingPeer.gx; this.playerFoot.y = ridingPeer.gy; this.playerFoot.z = ridingPeer.gz; }
    let ridingPlaneEntry = (this.ridingPlanePeerId && this.planes) ? this.planes.remotePlanes.get(this.ridingPlanePeerId) : null;
    if (this.ridingPlanePeerId && !ridingPlaneEntry) {
      this.ridingPlanePeerId = null;
      this.passengerPlaneCamMode = 0;
      const gyDrop = Math.max(KK.SEA_LEVEL || -32, this.world.getTerrainInfo(this.playerFoot.x, this.playerFoot.z, false).height);
      if (this.playerFoot.y - gyDrop > 8.0) {
        this._startParachuteJump(this.playerFoot.x, this.playerFoot.y, this.playerFoot.z, 0, -1.5, 0, this.playerFoot.yaw || 0, "🪂 Pilot left aircraft — parachute auto-deploying!");
      } else {
        this.onFoot = true;
        this.playerFoot.y = gyDrop;
        if (this.localAvatar) this.localAvatar.visible = true;
        this.ui.toast("🚶 Pilot disembarked — stepped safely onto the ground.");
      }
    }
    if (ridingPlaneEntry) {
      this.playerFoot.x = ridingPlaneEntry.gx;
      this.playerFoot.y = ridingPlaneEntry.gy;
      this.playerFoot.z = ridingPlaneEntry.gz;
      this.playerFoot.yaw = ridingPlaneEntry.yaw || 0;
    }
    const postPlaneNow = this.planes ? this.planes.activePlane : null;
    const focusGx = postPlaneNow ? postPlaneNow.gx : (ridingPlaneEntry ? ridingPlaneEntry.gx : (activeBoatNow ? activeBoatNow.gx : (ridingPeer ? ridingPeer.gx : (this.onFoot ? this.playerFoot.x : this.vehicle.pos.x))));
    const focusGz = postPlaneNow ? postPlaneNow.gz : (ridingPlaneEntry ? ridingPlaneEntry.gz : (activeBoatNow ? activeBoatNow.gz : (ridingPeer ? ridingPeer.gz : (this.onFoot ? this.playerFoot.z : this.vehicle.pos.z))));
    const focusGy = postPlaneNow ? postPlaneNow.gy : (ridingPlaneEntry ? ridingPlaneEntry.gy : (activeBoatNow ? (activeBoatNow.gy + (activeBoatNow.spec.deckY || 2.0)) : (ridingPeer ? ridingPeer.gy : (this.onFoot ? this.playerFoot.y : this.vehicle.pos.y))));
    const hEff = (this.hazards && this.hazards.getHurricaneEffectAt) ? this.hazards.getHurricaneEffectAt(focusGx, focusGz) : null;
    const seaDread = (this.oceanCryptids && this.oceanCryptids.seaDreadLevel) || 0;
    const shift = this.world.checkFloatingOrigin(focusGx, focusGz);
    if (shift) {
      this.camPosSmooth.x += shift.dx; this.camPosSmooth.z += shift.dz;
      if (postPlaneNow && postPlaneNow.mesh) this.world.toLocal(postPlaneNow.gx, postPlaneNow.gy, postPlaneNow.gz, postPlaneNow.mesh.position);
    }
    const focusVx = postPlaneNow ? postPlaneNow.vx : (ridingPlaneEntry ? ridingPlaneEntry.vx : (activeBoatNow ? activeBoatNow.vx : (this.onFoot ? 0 : this.vehicle.vel.x)));
    const focusVz = postPlaneNow ? postPlaneNow.vz : (ridingPlaneEntry ? ridingPlaneEntry.vz : (activeBoatNow ? activeBoatNow.vz : (this.onFoot ? 0 : this.vehicle.vel.z)));
    const inAviationNow = !!(postPlaneNow || ridingPlaneEntry);
    const desiredFar = inAviationNow ? 14500 : 4800;
    // Raise camera.near while airborne (1.5m chase / 0.45m cockpit) to increase distant Z-buffer precision ~7x!
    const desiredNear = inAviationNow ? (this.planeCamMode === 1 ? 0.45 : 1.5) : 0.25;
    if (Math.abs(this.camera.far - desiredFar) > 100 || Math.abs(this.camera.near - desiredNear) > 0.05) {
      this.camera.near = desiredNear;
      this.camera.far = desiredFar;
      this.camera.updateProjectionMatrix();
    }
    this.world.updateChunks(focusGx, focusGz, false, focusVx, focusVz, inAviationNow);
    if (this.progression) this.progression.update(dt, focusGx, focusGz);
    if (this.world && this.world.updateMegaBridgeStream) this.world.updateMegaBridgeStream(focusGx, focusGz);
    if (this.world && this.world.updateZolotoyCity) this.world.updateZolotoyCity(dt, this.vehicle, this.audio, horn, !!(this.weather && this.weather.isNight));
    this._updateMegaBridgeGhost(dt);

    if (this.vehicle._hitClosedRampFlag) {
      this.vehicle._hitClosedRampFlag = false;
      if (this.audio) this.audio.playImpact(0.85);
      this.ui.toast("💥 RAMP IS CLOSED! Press [U] at the helm to lower the ramp before driving off!", true);
    }
    this.world.updateFallingTrees(dt);
    if (this._winchPullNetCd > 0) this._winchPullNetCd = Math.max(0, this._winchPullNetCd - dt);
    if (this.entities && this.entities.updateWinchLine) {
      this.entities.updateWinchLine(this.vehicle, this.network.remotePlayers);
      if (this.entities.updateRemoteWinches) this.entities.updateRemoteWinches(this.vehicle, this.network.peerId, this.network.remotePlayers);
    }
    if (this.boats) {
      let boatIn = (this.boats.activeBoat && !this.ui.activeModal && !(this.startMenu && this.startMenu.isOpen)) ? {
        throttle: (this.keys.KeyW || this.keys.ArrowUp) ? 1 : 0,
        brake: (this.keys.KeyS || this.keys.ArrowDown) ? 1 : 0,
        steer: (this.keys.KeyA || this.keys.ArrowLeft ? 1 : 0) - (this.keys.KeyD || this.keys.ArrowRight ? 1 : 0),
        boost: !!(this.keys.ShiftLeft || this.keys.ShiftRight)
      } : null;
      // v18.3 HANDS-OFF SHIP AUTOPILOT CRUISE: Handled per-boat inside boats.update() even when unpiloted!
      if (this.boats.activeBoat) {
        this.boatCruiseOn = !!this.boats.activeBoat.cruiseOn;
        if (this.boats.activeBoat.cruiseKmh) this.boatCruiseKmh = this.boats.activeBoat.cruiseKmh;
      } else {
        this.boatCruiseOn = false;
      }
      this.boats.update(dt, boatIn, this.vehicle, this.particles, this.audio, this.ui, this.network.remotePlayers, this.network.peerId, {
        hurricaneEffect: hEff,
        seaDread,
        weather: this.weather ? this.weather.weather : "clear"
      });
      if (this.boats.updateRemoteBoats) this.boats.updateRemoteBoats(dt, this.network.remotePlayers, this.particles);
      // Weld local car onto remote friend's boat deck at 60 FPS!
      if (this.remoteBoatMount) {
        const rb = this.boats.remoteBoats.get(this.remoteBoatMount.ownerPeerId);
        if (rb) {
          const wP = this.boats.boatLocalToWorld(rb, this.remoteBoatMount.bx, this.remoteBoatMount.deckY + 0.06, this.remoteBoatMount.bz);
          this.vehicle.pos.copy(wP);
          this.vehicle.vel.set(rb.vx || 0, 0, rb.vz || 0);
          this.vehicle.angVel.set(0, 0, 0);
          this.vehicle.quat.setFromEuler(this._tmpEuler.set(rb.pitch || 0, rb.yaw || 0, rb.roll || 0, "YXZ"));
          this.vehicle.inWaterDepth = 0; this.vehicle.hydrolocked = false;
        } else {
          this.remoteBoatMount = null;
        }
      }
      // Update dedicated Marine Audio & mute parked car engine when piloting!
      if (this.audio && this.audio.updateBoatAudio) {
        this.audio.updateBoatAudio(activeBoatNow, boatIn ? (boatIn.throttle - boatIn.brake) : 0, boatIn ? boatIn.boost : false);
      }
    }
    if (this.world.updateTram) this.world.updateTram(dt, this.vehicle, this.audio);

    // v15.0.1 SITE-140 BLACK ROCK RADIOACTIVE EXCLUSION ZONE (Geiger Crackle + Slow Radiation Wear!)
    const dSite140 = Math.hypot(this.vehicle.pos.x - 68065, this.vehicle.pos.z + 68048);
    if (dSite140 < 1800) {
      const radInt = Math.max(0, 1.0 - dSite140 / 1800);
      this._geigerCd = (this._geigerCd || 0) - dt;
      if (this._geigerCd <= 0) {
        if (this.audio && this.audio.playGeigerClick) this.audio.playGeigerClick(0.35 + radInt * 0.65);
        this._geigerCd = Math.max(0.055, 0.55 - radInt * 0.48) * (0.6 + Math.random() * 0.8);
      }
      if (dSite140 < 450 && !this.onFoot) {
        const vsR = this.vehicle.vState;
        const shielded = !!this.vehicle.spec.isSchreckensfurst || !!(vsR.upgrades && vsR.upgrades.t72EmpShield);
        if (!shielded && vsR.parts && vsR.parts.sparkPlugs) {
          vsR.parts.sparkPlugs.hp = Math.max(12, vsR.parts.sparkPlugs.hp - dt * 0.65 * radInt);
        }
      }
    }
    // Kholodnyy Arctic Peak bitter cold soak when engine is OFF!
    if (this.vehicle.pos.x < -55000 && this.vehicle.pos.z < -58000 && !this.vehicle.engineRunning) {
      this.vehicle.coolantTemp = Math.max(5, this.vehicle.coolantTemp - dt * 2.2);
    }
    this.world.updateFallingFences(dt);
    this.world.updateSettlements(dt, this.weather.isNight);
    if (this.trailer && this.trailerRig) {
      this.trailer.step(dt, this.vehicle, this.world);
      this.world.toLocal(this.trailer.pos.x, this.trailer.pos.y, this.trailer.pos.z, this.trailerRig.root.position);
      this.trailerRig.root.rotation.set(this.trailer.pitch, this.trailer.yaw, this.trailer.roll, "YXZ");
      this.trailerRig.updateVisuals(this.trailer.spinAngle, !!(this.trailer.hitched && this.vehicle.braking));
    }
    this.particles.update(dt);

    this.world.toLocal(this.vehicle.pos.x, this.vehicle.pos.y, this.vehicle.pos.z, this.vehicleRig.root.position);
    this.vehicleRig.root.quaternion.copy(this.vehicle.quat);
    const engHp = KK.getEngineOverallHealth(this.vehicle.vState);
    const smokeLvl = this.vehicle.vState.burnedOut ? 1.0 : Math.max(0, (this.vehicle.coolantTemp - 112) / 18, (38 - engHp) / 38);
    // PER-TRACK RACING SYSTEM (Zolotoy GP, Zolotoy Nordschleife & Tropika Jungle Rally):
    // Independent 60s Start Lights (10s GREEN/min), 8 Anti-Cheat Checkpoints & Separate Top-5 Leaderboards!
    if (!this.onFoot && !(this.boats && this.boats.activeBoat)) {
      const gx = this.vehicle.pos.x, gz = this.vehicle.pos.z;
      let gpZone = null, bestTrackD = Infinity;
      for (const z of (KK.SMOOTH_TARMAC_ZONES || [])) {
        if (!z.isGpCircuit) continue;
        const maxR = Math.max(z.rx || 1200, z.rz || 1200) + 1200;
        const dZ = Math.hypot(gx - z.cx, gz - z.cz);
        if (dZ < maxR && dZ < bestTrackD) { bestTrackD = dZ; gpZone = z; }
      }
      const gateX = (gpZone && gpZone.startX !== undefined) ? gpZone.startX : -62099;
      const gateZ = (gpZone && gpZone.startZ !== undefined) ? gpZone.startZ : 63132;
      this.gpNearTrack = !!gpZone;
      if ((!this.gpNearTrack || (this._activeTrackId && gpZone && this._activeTrackId !== gpZone.id)) && this.gpLapStartMs > 0) {
        this.gpLapStartMs = 0;
        this.gpNextCheckpoint = 0;
        this.gpReverseDir = false;
      }
      if (gpZone) this._activeTrackId = gpZone.id;

      if (this.gpNearTrack && gpZone) {
        const trackBoard = this._getTrackTop5(gpZone.id);
        const secInMin = (Date.now() % 60000) / 1000;
        const isGreen = (secInMin >= 50.0);
        const secToGreen = Math.max(0, Math.ceil(50.0 - secInMin));
        const greenRem = Math.max(0, Math.ceil(60.0 - secInMin));
        const lightTxt = isGreen ? `GREEN — GO! (${greenRem}s)` : `RED — GREEN IN ${secToGreen}s`;
        if (this.world && this.world.updateGpTrafficLights) this.world.updateGpTrafficLights(secInMin, gpZone);
        if (this.world && this.world.updateGpLeaderboard) this.world.updateGpLeaderboard(trackBoard, lightTxt, gpZone);

        const dGate = Math.hypot(gx - gateX, gz - gateZ);
        if (dGate < 140) {
          if (isGreen && !this.gpWasGreen) {
            if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
            // CRITICAL FIX: If driver was waiting inside the start gate on RED, clear gpInGate when GREEN hits so launch starts the timer!
            if (this.gpLapStartMs === 0) {
              this.gpInGate = false;
              if (this.ui) this.ui.toast("🟢 GP LIGHTS GREEN (10s)! GO — CROSS START LINE TO BEGIN TIMED LAP!");
            }
          } else if (!isGreen && secInMin >= 45.0) {
            const cSec = Math.ceil(50.0 - secInMin);
            if (cSec !== this.gpLastCountdownSec) {
              this.gpLastCountdownSec = cSec;
              if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
            }
          }
        }
        this.gpWasGreen = isGreen;

        const cps = gpZone.checkpoints || [];
        if (this.gpLapStartMs > 0 && cps.length > 0 && this.gpNextCheckpoint < cps.length) {
          // Support BOTH clockwise & counter-clockwise circuit laps cleanly!
          if (this.gpNextCheckpoint === 0 && cps.length > 1) {
            const dFirst = Math.hypot(gx - cps[0].x, gz - cps[0].z);
            const dLast  = Math.hypot(gx - cps[cps.length - 1].x, gz - cps[cps.length - 1].z);
            if (dFirst < 44) {
              this.gpReverseDir = false;
              this.gpNextCheckpoint = 1;
              if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
              const elap = ((performance.now() - this.gpLapStartMs) / 1000).toFixed(1);
              if (this.ui) this.ui.toast(`✅ GP CHECKPOINT 1/${cps.length} — ${elap}s`);
            } else if (dLast < 44) {
              this.gpReverseDir = true;
              this.gpNextCheckpoint = 1;
              if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
              const elap = ((performance.now() - this.gpLapStartMs) / 1000).toFixed(1);
              if (this.ui) this.ui.toast(`✅ GP CHECKPOINT 1/${cps.length} (REV) — ${elap}s`);
            }
          } else {
            const targetIdx = this.gpReverseDir ? (cps.length - 1 - this.gpNextCheckpoint) : this.gpNextCheckpoint;
            const cp = cps[targetIdx];
            if (cp && Math.hypot(gx - cp.x, gz - cp.z) < 44) {
              this.gpNextCheckpoint++;
              if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
              const elap = ((performance.now() - this.gpLapStartMs) / 1000).toFixed(1);
              if (this.ui) {
                this.ui.toast(
                  this.gpNextCheckpoint >= cps.length
                    ? `✅ FINAL CHECKPOINT (${cps.length}/${cps.length}) — ${elap}s! SPRINT TO FINISH LINE!`
                    : `✅ GP CHECKPOINT ${this.gpNextCheckpoint}/${cps.length} — ${elap}s`
                );
              }
            }
          }
        }
        if (this.world && this.world.updateGpCheckpointColors) {
          const visIdx = this.gpReverseDir ? Math.max(0, cps.length - 1 - this.gpNextCheckpoint) : this.gpNextCheckpoint;
          this.world.updateGpCheckpointColors(visIdx, this.gpLapStartMs > 0, gpZone);
        }

        if (dGate < 34) {
          if (!this.gpInGate) {
            this.gpInGate = true;
            const nowMs = performance.now();
            const allCpsCleared = (cps.length === 0 || this.gpNextCheckpoint >= cps.length);
            if (this.gpLapStartMs > 0 && allCpsCleared && (nowMs - this.gpLapStartMs) >= 8000) {
              const lapSec = (nowMs - this.gpLapStartMs) / 1000;
              this.gpLastLapSec = lapSec;
              const vid = this.vehicle.vState.vehicleId;
              const carName = (this.vehicle.spec && this.vehicle.spec.name) ? this.vehicle.spec.name : vid;
              const driverName = (this.network && this.network.callsign) ? this.network.callsign : "DRIVER";
              const prevBest = this.gpBestLaps[vid];
              const isPB = (!prevBest || lapSec < prevBest);
              if (isPB) {
                this.gpBestLaps[vid] = +lapSec.toFixed(2);
                try { localStorage.setItem("kk_gp_best_laps_v1", JSON.stringify(this.gpBestLaps)); } catch (_) {}
              }
              const madeTop5 = this._recordGpLeaderboardEntry(driverName, carName, vid, lapSec, true, gpZone);
              const mm = Math.floor(lapSec / 60), ss = (lapSec % 60).toFixed(2).padStart(5, "0");
              const tShort = gpZone.isRallyTrack ? "RALLY STAGE" : (gpZone.isNordschleife ? "NORDSCHLEIFE" : "GP");
              this.ui.toast(`🏁 OFFICIAL ${tShort} LAP: ${mm}:${ss}${madeTop5 ? " — TOP 5 LEADERBOARD!" : (isPB ? " — NEW PERSONAL BEST!" : "")}`, isPB || madeTop5);
              // Automatically start next consecutive flying lap (no need to stop for red light between hot laps!)
              this.gpLapStartMs = nowMs;
              this.gpNextCheckpoint = 0;
              this.gpReverseDir = false;
            } else if (this.gpLapStartMs > 0 && !allCpsCleared && (nowMs - this.gpLapStartMs) >= 8000) {
              this.ui.toast(`⚠ LAP INVALID — Missed checkpoints (${this.gpNextCheckpoint}/${cps.length})! Restarting timer!`, true);
              this.gpLapStartMs = nowMs;
              this.gpNextCheckpoint = 0;
              this.gpReverseDir = false;
            } else if (this.gpLapStartMs === 0 && isGreen) {
              this.gpLapStartMs = nowMs;
              this.gpNextCheckpoint = 0;
              this.gpReverseDir = false;
              this.ui.toast(`🟢 TIMED GP LAP STARTED! Hit all ${cps.length} checkpoints in order!`);
            } else if (this.gpLapStartMs === 0 && !isGreen) {
              this.ui.toast(`🔴 RED LIGHT! Wait ${secToGreen}s for GREEN on the grid to start your timed lap!`, true);
            }
          }
        } else if (dGate > 46) {
          this.gpInGate = false;
        }
      }
      if (this.audio && this.audio.updateTireSlip) {
        const slipVal = Math.max(this.vehicle.driftIntensity || 0, (this.vehicle.braking && this.vehicle.speedKmh > 35) ? 0.55 : 0);
        this.audio.updateTireSlip(slipVal, this.vehicle.speedKmh || 0, this.vehicle.currentSurface || "tarmac");
      }
    } else if (this.audio && this.audio.updateTireSlip) {
      this.audio.updateTireSlip(0, 0, "tarmac");
    }

    // v18.3 Auto-save persistent vehicle odometer every 10s when driving!
    this._odoSaveAccum = (this._odoSaveAccum || 0) + dt;
    if (this._odoSaveAccum >= 10.0) {
      this._odoSaveAccum = 0;
      this._saveProgress(false);
    }

    this._updateTutorial(dt);
    // v18.3 Armor Viewer tooltip, T-72 Cosmonaut turret launch, 3.5s blow-out flame jet & subtle turret whine!
    if (this.armorViewerActive) this._updateArmorViewerTooltip();
    if (this.lwrAlertTimer > 0) {
      this.lwrAlertTimer = Math.max(0, this.lwrAlertTimer - dt);
      const lwrEl = this._elLwrBanner || (this._elLwrBanner = document.getElementById("lwr-fcs-banner"));
      if (lwrEl) {
        const lwrTxt = `🚨 LASER WARNING RECEIVER — LOCK DETECTED AT ${this.lwrAlertBearing}! POP SMOKE [G]!`;
        if (this._lastLwrTxt !== lwrTxt) { this._lastLwrTxt = lwrTxt; lwrEl.textContent = lwrTxt; }
        lwrEl.classList.toggle("hidden", this.lwrAlertTimer <= 0);
      }
    }
    if (this.turretPopActive) {
      this.turretPopY += this.turretPopVy * dt;
      this.turretPopVy -= 14.5 * dt;
      this.turretPopPitch += 2.2 * dt;
      this.turretPopRoll += 1.6 * dt;
      if (this.turretPopY < 0.2 && this.turretPopVy < 0) {
        this.turretPopY = 0.2; this.turretPopVy = 0; this.turretPopActive = false;
      }
    }
    if (this.cookoffJetTimer > 0 && this.vehicle && this.particles) {
      this.cookoffJetTimer = Math.max(0, this.cookoffJetTimer - dt);
      const vp = this.vehicle.pos;
      this.particles.emitRGB(
        vp.x + (Math.random() - 0.5) * 0.8, vp.y + 2.3, vp.z + (Math.random() - 0.5) * 0.8,
        (Math.random() - 0.5) * 2.5, 11.0 + Math.random() * 6.0, (Math.random() - 0.5) * 2.5,
        1.0, 0.72, 0.18, 0.55, 1.5, 1.4
      );
    }
    if (this.vehicle && this.vehicle.spec && this.vehicle.spec.isTracked && !this.onFoot && !activePlaneNow && !activeBoatNow) {
      const curYaw = this.btrTurretYaw || 0;
      const yawRate = Math.abs(curYaw - this._lastTurretYawForWhine) / Math.max(0.01, dt);
      this._lastTurretYawForWhine = curYaw;
      if (this._turretWhineCd > 0) this._turretWhineCd -= dt;
      if (yawRate > 0.12 && this._turretWhineCd <= 0 && this.audio && this.audio.playTurretWhineTick) {
        this.audio.playTurretWhineTick(this.tankModules.turretRing < 60);
        this._turretWhineCd = 0.095;
      }
    }
    // v19.6 Revamped On-Foot Emote & Multi-Stage Firearm Reload / Bolt-Cycling Animations + Foley!
    if (this._gunFireCd > 0) this._gunFireCd = Math.max(0, this._gunFireCd - dt);
    if (this._gunBoltTimer > 0) {
      this._gunBoltTimer = Math.max(0, this._gunBoltTimer - dt);
      if (this.equippedWeaponId === "mosin" && this._gunBoltTotal > 0 && this.audio && this.audio.playGunMechClick) {
        const bf = 1.0 - (this._gunBoltTimer / this._gunBoltTotal);
        if (this._gunBoltStage === 0 && bf >= 0.20) { this._gunBoltStage = 1; this.audio.playGunMechClick("bolt_open"); }
        else if (this._gunBoltStage === 1 && bf >= 0.44) { this._gunBoltStage = 2; this.audio.playGunMechClick("bolt_back"); }
        else if (this._gunBoltStage === 2 && bf >= 0.78) { this._gunBoltStage = 3; this.audio.playGunMechClick("bolt_lock"); }
      }
    }
    if (this._gunReloadTimer > 0) {
      this._gunReloadTimer = Math.max(0, this._gunReloadTimer - dt);
      const rf = this._gunReloadTotal > 0 ? Math.max(0, Math.min(1, 1.0 - this._gunReloadTimer / this._gunReloadTotal)) : 1;
      if (this.audio && this.audio.playGunMechClick) {
        const widR = this.equippedWeaponId || "mosin";
        if (widR === "mosin") {
          if (this._gunReloadStage === 0 && rf >= 0.16) { this._gunReloadStage = 1; this.audio.playGunMechClick("bolt_back"); }
          else if (this._gunReloadStage === 1 && rf >= 0.34) { this._gunReloadStage = 2; this.audio.playGunMechClick("clip_in"); }
          else if (this._gunReloadStage === 2 && rf >= 0.54) { this._gunReloadStage = 3; this.audio.playGunMechClick("round_push"); }
          else if (this._gunReloadStage === 3 && rf >= 0.70) { this._gunReloadStage = 4; this.audio.playGunMechClick("clip_in"); }
          else if (this._gunReloadStage === 4 && rf >= 0.86) { this._gunReloadStage = 5; this.audio.playGunMechClick("bolt_lock"); }
        } else {
          if (this._gunReloadStage === 0 && rf >= 0.52) { this._gunReloadStage = 1; this.audio.playGunMechClick("mag_in"); }
          else if (this._gunReloadStage === 1 && rf >= 0.82) { this._gunReloadStage = 2; this.audio.playGunMechClick("bolt_lock"); }
        }
      }
      if (this._gunReloadTimer <= 0 && this.equippedWeaponId && this.ownedWeapons[this.equippedWeaponId]) {
        const wR = KK.WEAPONS[this.equippedWeaponId];
        const stR = this.ownedWeapons[this.equippedWeaponId];
        if (wR && stR) {
          const need = Math.max(0, wR.magSize - (stR.mag || 0));
          const take = Math.min(need, stR.reserve || 0);
          stR.mag = (stR.mag || 0) + take;
          stR.reserve = Math.max(0, (stR.reserve || 0) - take);
          if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
          this.ui.toast(`✅ ${wR.name} reloaded (${stR.mag}/${stR.reserve})`);
        }
      }
    }
    if (this.onFoot && !this.ridingWithPeerId && !modalOpen && this.equippedWeaponId && this.footFireHeld) {
      const wA = KK.WEAPONS && KK.WEAPONS[this.equippedWeaponId];
      if (wA && wA.auto) this.fireEquippedWeapon();
    }
    if (!this.onFoot || !this.equippedWeaponId || modalOpen) {
      this.footAiming = false;
      this.footFireHeld = false;
    }
    if (!this.onFoot && this._radialWheelOpen) this.closeRadialEmoteWheel();

    if (this.onFoot && !(this.playerParachute && this.playerParachute.active) && this.localAvatar && this.onFootEmoteTimer > 0) {
      this.onFootEmoteTimer = Math.max(0, this.onFootEmoteTimer - dt);
      const tE = performance.now() * 0.012;
      const ud = this.localAvatar.userData || {};
      if (this.onFootEmote === "wave") {
        if (ud.armR) { ud.armR.rotation.x = -2.68; ud.armR.rotation.z = 0.35 + Math.sin(tE * 1.6) * 0.42; }
        if (ud.torsoPiv) ud.torsoPiv.rotation.z = -0.08 + Math.sin(tE * 0.8) * 0.05;
        if (ud.headPiv) ud.headPiv.rotation.z = 0.10;
      } else if (this.onFootEmote === "kick") {
        const kArc = Math.sin(Math.min(1, (0.78 - this.onFootEmoteTimer) / 0.36) * Math.PI);
        if (ud.legR) ud.legR.rotation.x = -kArc * 1.55;
        if (ud.torsoPiv) ud.torsoPiv.rotation.x = -kArc * 0.24;
        if (ud.armL) ud.armL.rotation.x = kArc * 0.55;
        if (ud.armR) ud.armR.rotation.x = -kArc * 0.45;
      } else if (this.onFootEmote === "squat") {
        this.localAvatar.position.y -= 0.40;
        if (ud.legL) ud.legL.rotation.x = -1.08;
        if (ud.legR) ud.legR.rotation.x = -1.08;
        if (ud.armL) ud.armL.rotation.x = -0.55;
        if (ud.armR) ud.armR.rotation.x = -0.55;
      } else if (this.onFootEmote === "dance") {
        // ICONIC MOSCOW MOSCOW (KAZACHOK COSSACK SQUAT-KICK DANCE! ~130 BPM)
        const beat = tE * 0.56;
        const kick = Math.sin(beat);
        const hop  = Math.abs(Math.sin(beat));
        this.localAvatar.position.y -= (0.30 - hop * 0.13);
        // Alternating clean forward Cossack kicks!
        if (ud.legL) ud.legL.rotation.x = kick > 0 ? (-0.65 - kick * 0.78) : -0.68;
        if (ud.legR) ud.legR.rotation.x = kick < 0 ? (-0.65 + kick * 0.78) : -0.68;
        // Clean folded Cossack arms across the chest, bobbing gently with the hop
        if (ud.armL) ud.armL.rotation.set(-1.08 + hop * 0.08, 0,  0.42);
        if (ud.armR) ud.armR.rotation.set(-1.08 + hop * 0.08, 0, -0.42);
        if (ud.elbowR) ud.elbowR.rotation.set(0, 0, -0.85);
        if (ud.torsoPiv) {
          ud.torsoPiv.rotation.x = 0.08 - hop * 0.05;
          ud.torsoPiv.rotation.y = kick * 0.22;
          ud.torsoPiv.rotation.z = -kick * 0.08;
        }
        if (ud.headPiv) {
          ud.headPiv.rotation.y = -kick * 0.14;
          ud.headPiv.rotation.x = -0.04 + hop * 0.06;
        }
      } else if (this.onFootEmote === "salute") {
        // Crisp bent-elbow military forehead salute (elbow out to right, hand snaps right to right brow!)
        if (ud.armR) ud.armR.rotation.set(-0.32, 0.0, -1.65);
        if (ud.elbowR) ud.elbowR.rotation.set(0.0, 0.0, -2.35);
        if (ud.armL) { ud.armL.rotation.x = 0.04; ud.armL.rotation.z = -0.04; }
        if (ud.torsoPiv) ud.torsoPiv.rotation.x = -0.03;
      }
      if (this.onFootEmoteTimer <= 0) {
        if (ud.armL) ud.armL.rotation.set(0, 0, 0);
        if (ud.armR) ud.armR.rotation.set(0, 0, 0);
        if (ud.elbowR) ud.elbowR.rotation.set(0, 0, 0);
        if (ud.legL) ud.legL.rotation.set(0, 0, 0);
        if (ud.legR) ud.legR.rotation.set(0, 0, 0);
        if (ud.torsoPiv) ud.torsoPiv.rotation.set(0, 0, 0);
        if (ud.headPiv) ud.headPiv.rotation.set(0, 0, 0);
      }
    }
    // v18.3 PURGE DISCONNECTED / STALE REMOTE PLAYERS (>9s) & RUN-OVER ON-FOOT FRIENDS!
    if (this.network && this.network.remotePlayers) {
      const nowMs = performance.now();
      for (const [pid, rp] of this.network.remotePlayers.entries()) {
        if (rp.lastSeen && (nowMs - rp.lastSeen) > 38000) {
          if (rp.rig && rp.rig.root) { this.scene.remove(rp.rig.root); this._disposeObject3D(rp.rig.root); }
          if (rp.avatar) { this.scene.remove(rp.avatar); this._disposeObject3D(rp.avatar); }
          if (rp.trailerRig && rp.trailerRig.root) { this.scene.remove(rp.trailerRig.root); this._disposeObject3D(rp.trailerRig.root); }
          if (this.entities && this.entities.removeRemoteWinch) this.entities.removeRemoteWinch(pid);
          if (this.boats && this.boats.removeRemoteBoat) this.boats.removeRemoteBoat(pid);
          if (this.skinwalker && this.skinwalker.removeRemote) this.skinwalker.removeRemote(pid);
          this.network.remotePlayers.delete(pid);
          continue;
        }
        // #5 Run over on-foot friends (targets their ACTUAL footX/footZ, not their parked car, and triggers full ragdoll!)
        if (!this.onFoot && !(this.planes && this.planes.activePlane) && !(this.boats && this.boats.activeBoat) &&
            rp.onFoot && !rp.ridingWithPeerId && !rp.ridingPlanePeerId && !rp.plane && !rp.boat &&
            this.vehicle && this.vehicle.speedKmh > 12) {
          const rfx = (rp.footX !== undefined) ? rp.footX : (rp.gx || 0);
          const rfz = (rp.footZ !== undefined) ? rp.footZ : (rp.gz || 0);
          const rfy = (rp.footY !== undefined) ? rp.footY : (rp.gy || 0);
          const dP = Math.hypot(rfx - this.vehicle.pos.x, rfz - this.vehicle.pos.z);
          const hitRad = Math.max(2.3, (this.vehicle.spec ? this.vehicle.spec.bodyWidth : 2.1) * 0.65 + 0.9);
          if (dP < hitRad && Math.abs(rfy - this.vehicle.pos.y) < 3.2 && (!rp._runOverCd || nowMs > rp._runOverCd)) {
            rp._runOverCd = nowMs + 2400;
            if (this.audio) this.audio.playImpact(0.85);
            if (this.ui) this.ui.toast(`💥 You ran over ${rp.callsign || "a friend"}!`);
            if (this.network.sendCarBump) {
              const spdK = Math.min(28, 10 + this.vehicle.speedKmh * 0.28);
              const fwdV = this._tmpVehFwd.set(0, 0, 1).applyQuaternion(this.vehicle.quat);
              this.network.sendCarBump(pid, fwdV.x * spdK, Math.min(11.5, 6.2 + this.vehicle.speedKmh * 0.08), fwdV.z * spdK, 5.5, true, "runover");
            }
          }
        }
      }
    }
    let localPassengerCount = 0;
    if (this.network && this.network.remotePlayers && this.network.peerId) {
      for (const r of this.network.remotePlayers.values()) {
        if (r.ridingWithPeerId === this.network.peerId) localPassengerCount++;
      }
    }
    const hasLocalPassenger = localPassengerCount > 0;
    this.vehicleRig.updateVisuals(dt, {
      ammoRackLIntact: this.ammoRackLIntact, ammoRackRIntact: this.ammoRackRIntact, tankModules: this.tankModules, bm21Rockets: this.vehicle.vState.bm21Rockets, turretPopY: this.turretPopY, turretPopPitch: this.turretPopPitch, turretPopRoll: this.turretPopRoll, brakeHeat: this.vehicle.brakeHeat || 0, windshieldMud: this.windshieldMud || 0, timeOfDay: this.weather ? this.weather.timeOfDay : 12, engineRunning: this.vehicle.engineRunning, rpm: this.vehicle.rpm, gear: this.vehicle.gear, hasPassenger: hasLocalPassenger, passengerCount: localPassengerCount, glassHp: this.vehicle.vState.health.glass !== undefined ? this.vehicle.vState.health.glass : 100, trackL: this.vehicle.vState.health.trackL !== undefined ? this.vehicle.vState.health.trackL : 100, trackR: this.vehicle.vState.health.trackR !== undefined ? this.vehicle.vState.health.trackR : 100,
      wheelOffsets: this.vehicle.wheels.map((w) => w.visualOffsetY),
      wheelSpins: this.vehicle.wheels.map((w) => w.spinAngle),
      blownTires: this.vehicle.vState.blownTires,
      steerAngle: this.vehicle.steerAngle, camberDeg: this.vehicle.vState.tuning.camberDeg, toeDeg: this.vehicle.vState.tuning.toeDeg, wheelOffset: this.vehicle.vState.tuning.wheelOffset || 0,
      headlights: this.vehicle.headlights, lightbar: this.vehicle.lightbar, hasLightbar: !!(this.vehicle.vState.upgrades.ledLightbar && !(this.vehicle.vState.stowedUpgrades && this.vehicle.vState.stowedUpgrades.ledLightbar)), headlightL: this.vehicle.vState.health.headlightL, headlightR: this.vehicle.vState.health.headlightR, lightbarHp: this.vehicle.vState.health.lightbar, taillightL: this.vehicle.vState.health.taillightL, taillightR: this.vehicle.vState.health.taillightR, apsFlashTimer: this.apsFlashTimer, isSchreckensfurst: !!this.vehicle.spec.isSchreckensfurst, braking: this.vehicle.braking,
      reversing: this.vehicle.reversing, hazards: false, hoodOpen: this.vehicle.hoodOpen,
      smokeLevel: Math.max(0, smokeLvl), dirtLevel: this.vehicle.vState.dirtLevel, snowLevel: this.vehicle.vState.snowLevel || 0,
      backfireTimer: this.vehicle.backfireTimer, cargoTilt: this.vehicle.cargoTilt, rideHeight: this.vehicle.vState.tuning.rideHeight,
      xrayActive: this.xrayActive,
      inCockpitCam: (!this.onFoot && !this.ridingWithPeerId && this.camMode === 3),
      isEmpty: this.onFoot || !!this.ridingWithPeerId,
      hasBtrTurret: (this.vehicle.vState.vehicleId === "komodo_turret" || this.vehicle.vState.vehicleId === "komodo_std" || !!this.vehicle.vState.upgrades.btrTurret),
      turretYaw: this.btrTurretYaw,
      rwsYaw: this.p140RwsYaw,
      rwsPitch: this.p140RwsPitch,
      gunPitch: this.btrAimPitch,
      barrelRecoil: this.t72BarrelRecoil,
      tankFlashTimer: this.t72MainFlash,
      coaxFlashTimer: this.t72CoaxFlash,
      t72ReloadTimer: this.t72ReloadTimer,
      t72ReloadTotal: this.t72ReloadTotal,
      t72TotalShells: this.vehicle.spec.isSchreckensfurst ? ((this.vehicle.vState.p140ApAmmo || 0) + (this.vehicle.vState.p140HeshAmmo || 0) + (this.vehicle.vState.p140ThermAmmo || 0) + (this.vehicle.vState.p140RlgAmmo || 0)) : ((this.vehicle.vState.t72HeAmmo || 0) + (this.vehicle.vState.t72ApAmmo || 0) + (this.vehicle.vState.t72ThermAmmo || 0)),
      t72ShellType: this.vehicle.vState.t72ShellType,
      p140ShellType: this.vehicle.vState.p140ShellType,
      p140AutoAmmo: this.vehicle.vState.p140AutoAmmo || 0,
      t72CoaxAmmo: this.vehicle.vState.t72CoaxAmmo || 0,
      thermalMode: this.thermalMode || 0,
      barrelHeat: this.barrelHeat || 0, autoBarrelHeat: this.autoBarrelHeat || 0,
      egtTemp: this.vehicle.egtTemp || 320,
      waterDepth: this.vehicle.inWaterDepth || 0,
      hasT72Snorkel: !!this.vehicle.vState.upgrades.t72Snorkel,
      t72Upgrades: this.vehicle.vState.upgrades,
      stowedUpgrades: this.vehicle.vState.stowedUpgrades,
      gradFlashTimer: this.gradFlashTimer,
      shilkaRadarOn: this.shilkaRadarOn,
      shilkaActiveBarrel: this.shilkaActiveBarrel,
      shilkaFlashTimer: this.shilkaFlashTimer,
      btrFlashTimer: this.btrFlashTimer,
      wipersOn: this.wipersOn,
      rpm: this.vehicle.rpm,
      redlineRpm: (KK.ENGINES[this.vehicle.vState.engineId] || KK.ENGINES.umz_24).redlineRpm,
      speedKmh: this.vehicle.speedKmh,
      gear: this.vehicle.gear,
      boostPsi: this.vehicle.boostPsi,
      coolantTemp: this.vehicle.coolantTemp,
      fuelFrac: this.vehicle.vState.fuel / Math.max(1, this.vehicle.spec.fuelCapacity),
      driveMode: this.vehicle.driveMode,
      frontLock: this.vehicle.frontLock,
      rearLock: this.vehicle.rearLock,
      hasBlown: !!(this.vehicle.vState.blownTires && this.vehicle.vState.blownTires.some(Boolean)),
      empGlitch: this.empGlitchTimer,
      empKind: this.empKind,
      xrayHealth: {
        engine: (this.vehicle.vState.parts.pistons.hp + this.vehicle.vState.parts.headGasket.hp + this.vehicle.vState.parts.crankshaft.hp) / 3,
        radiator: this.vehicle.vState.parts.radiator.hp,
        intercooler: this.vehicle.vState.parts.intercooler.hp,
        gearbox: (this.vehicle.vState.parts.gearboxGears.hp + this.vehicle.vState.parts.clutchPack.hp) / 2,
        transfer: this.vehicle.vState.parts.transferCase.hp,
        driveshaft: this.vehicle.vState.parts.driveshaft.hp,
        tieRods: this.vehicle.vState.parts.tieRods.hp,
        shockFL: this.vehicle.vState.parts.shockFL ? this.vehicle.vState.parts.shockFL.hp : 100,
        shockFR: this.vehicle.vState.parts.shockFR ? this.vehicle.vState.parts.shockFR.hp : 100,
        shockRL: this.vehicle.vState.parts.shockRL ? this.vehicle.vState.parts.shockRL.hp : 100,
        shockRR: this.vehicle.vState.parts.shockRR ? this.vehicle.vState.parts.shockRR.hp : 100,
        brakePads: this.vehicle.vState.parts.brakePads ? this.vehicle.vState.parts.brakePads.hp : 100,
        shocksAvg: (this.vehicle.vState.parts.shockFL.hp + this.vehicle.vState.parts.shockFR.hp + this.vehicle.vState.parts.shockRL.hp + this.vehicle.vState.parts.shockRR.hp) / 4
      }
    });

    if (this.onFoot) {
      this.world.toLocal(this.playerFoot.x, this.playerFoot.y, this.playerFoot.z, this.localAvatar.position);
      this.localAvatar.rotation.y = this.playerFoot.yaw;
    }

    // Host broadcasts authoritative NPC traffic (6 Hz) & Zolotoy Tram/Metro/Airport Jet (4 Hz)!
    if (this.network && this.network.mode === "wss_host" && this.network.hostPeers && this.network.hostPeers.size > 0) {
      if (this.entities && this.entities.exportNpcTrafficSync) {
        this._npcTrafficSyncAccum = (this._npcTrafficSyncAccum || 0) + dt;
        if (this._npcTrafficSyncAccum >= 0.166) {
          this._npcTrafficSyncAccum = 0;
          const cars = this.entities.exportNpcTrafficSync();
          if (cars.length > 0) this.network.send({ type: "npc_traffic_sync", cars });
        }
      }
      if (this.world && this.world.exportZolotoyTransitSync) {
        this._zolTransitSyncAccum = (this._zolTransitSyncAccum || 0) + dt;
        if (this._zolTransitSyncAccum >= 0.25) {
          this._zolTransitSyncAccum = 0;
          const pkt = this.world.exportZolotoyTransitSync();
          if (pkt) this.network.send(pkt);
        }
      }
    }

    this.entities.update(dt, this.vehicle, this.weather, (kind, hitKmh, dgx, dgz) => {
      if (kind === "deer" && this.skinwalker) this.skinwalker.recordDeerKill(dgx || this.vehicle.pos.x, dgz || this.vehicle.pos.z, this.vehicle);
      const isTank = !!this.vehicle.spec.isTracked;
      const is140  = !!this.vehicle.spec.isSchreckensfurst;
      const animalName = kind === "camel" ? "camel" : "deer";
      if (isTank) {
        // Armored tracked tanks crush wildlife with zero headlight damage & minimal radiator/hull scratch!
        const scratch = is140 ? 0.5 : Math.min(3.5, hitKmh * 0.04);
        this.vehicle.vState.parts.radiator.hp = Math.max(0, this.vehicle.vState.parts.radiator.hp - scratch);
        this.vehicle.vState.health.body = Math.max(0, this.vehicle.vState.health.body - scratch * 0.6);
        this.particles.emitCrashBurst(this.vehicle.pos.x, this.vehicle.pos.y, this.vehicle.pos.z, 0.65, "gravel", this.weather.weather);
        this.audio.playImpact(0.45);
        this.ui.toast(`THUD! Rolled over a ${animalName} at ${Math.round(hitKmh)} km/h (Armor held!)`);
      } else {
        const dmg = Math.min(38, hitKmh * 0.42 * (this.vehicle.vState.upgrades.bullbar ? 0.35 : 1.0));
        this.vehicle.vState.parts.radiator.hp = Math.max(0, this.vehicle.vState.parts.radiator.hp - dmg);
        this.vehicle.vState.parts.intercooler.hp = Math.max(0, this.vehicle.vState.parts.intercooler.hp - dmg * 0.6);
        this.vehicle.vState.health.body = Math.max(0, this.vehicle.vState.health.body - dmg * 0.7);
        this.vehicle.damageHeadlights(dmg * 1.6, 0);
        this.vehicle.peakGForce = Math.max(this.vehicle.peakGForce, 2.8);
        if (this.vehicle.cargoCount > 0) this.vehicle.cargoIntegrity = Math.max(0, this.vehicle.cargoIntegrity - dmg * 0.4);
        this.particles.emitCrashBurst(this.vehicle.pos.x, this.vehicle.pos.y, this.vehicle.pos.z, 0.85, "gravel", this.weather.weather);
        this.audio.playImpact(0.9);
        this.ui.toast(`SMASH!! You hit a ${animalName} at ${Math.round(hitKmh)} km/h! Radiator -${Math.round(dmg)}%!`, true);
      }
    }, { x: this.cryptids.sirenhead.gx, z: this.cryptids.sirenhead.gz }, activeBoatNow ? { x: activeBoatNow.gx, z: activeBoatNow.gz } : null, !!(postPlaneNow && (postPlaneNow.agl || 0) > 85));

    const focusLocal = this.world.toLocal(focusGx, focusGy, focusGz, this._tmpFocusLocal);
    const stormMods = {
      hurricaneIntensity: hEff ? (hEff.intensity || 0) : 0,
      inEye: !!(hEff && hEff.inEye),
      seaDread,
      windX: hEff ? (hEff.windX || 0) : 0,
      windZ: hEff ? (hEff.windZ || 0) : 0,
      airborne: inAviationNow,
      agl: postPlaneNow ? (postPlaneNow.agl || 0) : (ridingPlaneEntry ? Math.max(0, (ridingPlaneEntry.gy || 0) - (KK.SEA_LEVEL || -32)) : 0)
    };
    this.weather.update(dt, focusLocal, this.audio, stormMods);
    this.hazards.update(dt, this.vehicle, this.weather, this.particles, this.audio, this.ui, this.network, this.boats);
    this.cryptids.update(dt, this.vehicle, this.weather, this.particles, this.audio, this.ui, this.network, this.hazards, this.planes, this);
    if (this.cryptids.planeCrashReason && this.planes && this.planes.activePlane) {
      const crashWhy = this.cryptids.planeCrashReason;
      this.cryptids.planeCrashReason = null;
      this.planes._crashPlane(this.planes.activePlane, crashWhy, this);
    }
    if (this.oceanCryptids) this.oceanCryptids.update(dt, this.vehicle, this.boats, this.particles, this.audio, this.ui, this.network, this.hazards);
    if (this.savannaMechas) {
      this.savannaMechas.update(dt, focusGx, focusGz, this.oceanCryptids, this.particles, this.audio, this.ui, this.network);
      if (this.savannaMechas.cameraShakeOut > 0) this.cameraShake = Math.max(this.cameraShake, this.savannaMechas.cameraShakeOut);
      // v18.3 Solid Mecha Collision + Cartoonish 10-Second Foot Squash & Elastic Boing Rebound!
      if (!this.ridingWithPeerId && !(this.boats && this.boats.activeBoat)) {
        const mCol = this.savannaMechas.resolveVehicleCollision(this.vehicle, this.onFoot, this.playerFoot, this.audio, this.ui);
        if (mCol && mCol.squashed && this.mechaSquashTimer <= 0) {
          this.mechaSquashTimer = 10.0;
          this.mechaReboundAnim = 0;
          this.cameraShake = Math.max(this.cameraShake, 1.0);
          if (this.audio && this.audio.playSquashCrunch) this.audio.playSquashCrunch();
          if (this.ui) this.ui.toast("🥞 SQUASHED PANCAKE-FLAT BY EINHEIT-03!! Rebounding in 10 seconds...", true);
        }
      }
      if (this.mechaSquashTimer > 0) {
        this.mechaSquashTimer = Math.max(0, this.mechaSquashTimer - dt);
        if (!this.onFoot && this.vehicle) { this.vehicle.vel.multiplyScalar(0.15); this.vehicle.angVel.set(0, 0, 0); }
        if (this.vehicleRig && this.vehicleRig.root) this.vehicleRig.root.scale.set(1.42, 0.16, 1.42);
        if (this.onFoot && this.localAvatar) this.localAvatar.scale.set(1.42, 0.16, 1.42);
        if (this.mechaSquashTimer <= 0) {
          this.mechaReboundAnim = 0.65;
          if (this.audio && this.audio.playBoingRebound) this.audio.playBoingRebound();
          if (this.ui) this.ui.toast("🎈 BOING!! Popped right back into shape!");
        }
      } else if (this.mechaReboundAnim > 0) {
        this.mechaReboundAnim = Math.max(0, this.mechaReboundAnim - dt);
        const tB = 1.0 - (this.mechaReboundAnim / 0.65);
        const osc = Math.exp(-tB * 4.5) * Math.sin(tB * Math.PI * 3.5);
        const sy = Math.max(0.4, 1.0 + osc * 0.55);
        const sxz = Math.max(0.65, 1.0 - osc * 0.25);
        if (this.vehicleRig && this.vehicleRig.root) this.vehicleRig.root.scale.set(sxz, sy, sxz);
        if (this.localAvatar) this.localAvatar.scale.set(sxz, sy, sxz);
        if (this.mechaReboundAnim <= 0) {
          if (this.vehicleRig && this.vehicleRig.root) this.vehicleRig.root.scale.set(1, 1, 1);
          if (this.localAvatar) this.localAvatar.scale.set(1, 1, 1);
        }
      }
      if (this.waypoint && this.waypoint.trackMechaId && this.savannaMechas.mechas) {
        const tm = this.savannaMechas.mechas.find((x) => x.id === this.waypoint.trackMechaId);
        if (tm) { this.waypoint.x = tm.gx; this.waypoint.z = tm.gz; }
      }
    }
    if (this.aiFortress) this.aiFortress.update(dt, this);
    if (this.northIslands) {
      const nPy = (this.onFoot && this.playerFoot) ? this.playerFoot.y : this.vehicle.pos.y;
      this.northIslands.update(dt, focusGx, nPy, focusGz, this);
    }
    if (this.audio && this.audio.updateCityAmbience && KK.ZOLOTOY_CITY) {
      const zc = KK.ZOLOTOY_CITY;
      const dCity = Math.hypot(focusGx - zc.cx, focusGz - zc.cz);
      const cityProx = dCity < 950 ? Math.max(0, Math.min(1, 1.0 - (dCity - 380) / 570)) : 0;
      if (cityProx > 0.02) this.audio.updateCityAmbience(dt, cityProx);
    }
    // v18.5 OSTROV TROPIKA LAYERED TROPICAL SOUNDSCAPE, VOLCANIC MICRO-HAZARDS & GUNUNG API HILLCLIMB!
    if (this.world && focusGx > 40000 && focusGz > 32000) {
      const bwTrop = this.world.getBiomeWeights(focusGx, focusGz);
      const tropProx = bwTrop ? (bwTrop.tropical || 0) : 0;
      if (tropProx > 0.05 && this.audio && this.audio.updateTropicalAmbience) {
        const dVolc = Math.min(Math.hypot(focusGx - 72600, focusGz - 59000), Math.hypot(focusGx - 66200, focusGz - 65200));
        const volcanoProx = dVolc < 5200 ? Math.max(0, 1.0 - dVolc / 5200) : 0;
        const dHarbor = Math.min(Math.hypot(focusGx - 64200, focusGz - 56500), Math.hypot(focusGx - 61800, focusGz - 62600));
        const harborProx = dHarbor < 2600 ? Math.max(0, 1.0 - dHarbor / 2600) : 0;
        let minVill = 99999;
        for (const tid of [10, 15, 16, 22, 23, 24, 25, 26, 27, 28, 29, 30]) {
          const tw = KK.TOWNS[tid];
          if (tw) minVill = Math.min(minVill, Math.hypot(focusGx - tw.x, focusGz - tw.z));
        }
        const villageProx = minVill < 1100 ? Math.max(0, 1.0 - minVill / 1100) : 0;
        this.audio.updateTropicalAmbience(dt, tropProx, !!(this.weather && this.weather.isNight), volcanoProx, harborProx, villageProx);
      }

      // Active Volcanic Sulfur Steam & Ash-Drift Micro-Hazards (Rewards Snorkel/Air-Filter!)
      if (!this.onFoot && this.world.volcanicVents) {
        let inSteam = false;
        for (const vv of this.world.volcanicVents) {
          if (Math.hypot(this.vehicle.pos.x - vv.x, this.vehicle.pos.z - vv.z) < vv.radius) { inSteam = true; break; }
        }
        if (inSteam) {
          const vs = this.vehicle.vState;
          const hasSnorkel = !!(vs.upgrades && (vs.upgrades.snorkel || vs.upgrades.t72Snorkel));
          vs.dirtLevel = Math.min(1.0, (vs.dirtLevel || 0) + dt * (hasSnorkel ? 0.04 : 0.14));
          if (!hasSnorkel && vs.parts && vs.parts.airFilter) {
            vs.parts.airFilter.hp = Math.max(15, vs.parts.airFilter.hp - dt * 0.85);
          }
          this._steamToastCd = (this._steamToastCd || 0) - dt;
          if (this._steamToastCd <= 0) {
            this._steamToastCd = 14.0;
            this.ui.toast(hasSnorkel
              ? "🌋 Volcanic sulfur steam & ash drift — Safari Snorkel protecting air intake!"
              : "🌋 SULFUR STEAM & VOLCANIC ASH! Windshield coating & air filter choking (fit a Snorkel or wash at a Warung!)", true);
          }
        }
      }

      // Timed Gunung Api Volcano Hillclimb Rally Course (Palma Bay -> Danau Merah!)
      if (!this.onFoot && this.world.tropikaHillclimb && this.world.tropikaHillclimb.points) {
        const pts = this.world.tropikaHillclimb.points;
        const px = this.vehicle.pos.x, pz = this.vehicle.pos.z;
        if (!this._hcActive) {
          if (Math.hypot(px - pts[0].x, pz - pts[0].z) < 22 && this.vehicle.speedKmh > 12) {
            this._hcActive = true;
            this._hcStartMs = performance.now();
            this._hcNextCp = 1;
            this.ui.toast("🏁 GUNUNG API VOLCANO HILLCLIMB STARTED! Climb to Danau Merah Crater Lake!");
            this.setWaypoint(pts[1].x, pts[1].z, pts[1].name);
          }
        } else {
          const cp = pts[this._hcNextCp];
          if (cp && Math.hypot(px - cp.x, pz - cp.z) < 28) {
            if (this._hcNextCp === pts.length - 1) {
              const sec = ((performance.now() - this._hcStartMs) / 1000).toFixed(2);
              this._hcActive = false;
              let best = 99999;
              try { best = parseFloat(localStorage.getItem("kk_tropika_hc_best") || "99999"); } catch (_) {}
              const isPb = parseFloat(sec) < best;
              if (isPb) { try { localStorage.setItem("kk_tropika_hc_best", sec); } catch (_) {} }
              const bonus = 14000;
              this.money += bonus;
              this.ui.toast(`🏆 GUNUNG API HILLCLIMB FINISHED in ${sec}s! ${isPb ? "NEW RECORD! " : ""}+$${bonus.toLocaleString()}!`);
            } else {
              const split = ((performance.now() - this._hcStartMs) / 1000).toFixed(1);
              this._hcNextCp++;
              const nxt = pts[this._hcNextCp];
              this.ui.toast(`⏱ ${cp.name} cleared (${split}s) — Next: ${nxt.name}!`);
              this.setWaypoint(nxt.x, nxt.z, nxt.name);
            }
          }
        }
      }
    }
    // v25.5 PERF: Throttle distant POI hubs & gas stations to 15Hz when >450m away (full 60+Hz when nearby!)
    this._poiThrottleAccum = (this._poiThrottleAccum || 0) + dt;
    const runSlowPoi = this._poiThrottleAccum >= 0.066;
    const poiDt = runSlowPoi ? this._poiThrottleAccum : dt;
    if (runSlowPoi) this._poiThrottleAccum = 0;
    const nearSq450 = (ox, oz) => { const dx = ox - focusGx, dz = oz - focusGz; return (dx * dx + dz * dz) < 202500; };

    if (runSlowPoi || (KK.FAT_APE_FARM && nearSq450(KK.FAT_APE_FARM.x, KK.FAT_APE_FARM.z))) {
      this.fatApeFarm.update(runSlowPoi && !(KK.FAT_APE_FARM && nearSq450(KK.FAT_APE_FARM.x, KK.FAT_APE_FARM.z)) ? poiDt : dt, this.vehicle, this.particles, this.audio, this.ui, this, focusGx, focusGz);
    }
    if (runSlowPoi || (KK.CAPTAIN_SLOW_BAR && nearSq450(KK.CAPTAIN_SLOW_BAR.x, KK.CAPTAIN_SLOW_BAR.z))) {
      this.captainSlowBar.update(runSlowPoi && !(KK.CAPTAIN_SLOW_BAR && nearSq450(KK.CAPTAIN_SLOW_BAR.x, KK.CAPTAIN_SLOW_BAR.z)) ? poiDt : dt, this.vehicle, this, focusGx, focusGz);
    }
    if (runSlowPoi || (KK.BUTTONS_MESA && nearSq450(KK.BUTTONS_MESA.x, KK.BUTTONS_MESA.z))) {
      this.buttonsMesa.update(runSlowPoi && !(KK.BUTTONS_MESA && nearSq450(KK.BUTTONS_MESA.x, KK.BUTTONS_MESA.z)) ? poiDt : dt, this.vehicle, this.particles, focusGx, focusGz);
    }
    if (runSlowPoi || (this.milCamp && nearSq450(this.milCamp.gx, this.milCamp.gz))) {
      this.milCamp.update(runSlowPoi && !(this.milCamp && nearSq450(this.milCamp.gx, this.milCamp.gz)) ? poiDt : dt, this.vehicle, this.particles, this.ui, this.weather, focusGx, focusGz);
    }
    if (this.milCamp && !this.ownedVehicles.t72 && this.audio.updateMilitaryBuzzer) {
      const dCamp = Math.hypot(this.milCamp.gx - focusGx, this.milCamp.gz - focusGz);
      this.audio.updateMilitaryBuzzer(dt, dCamp, (this.vehicle.engineRunning && !this.onFoot) || !!(this.planes && this.planes.activePlane), this.weather.weather);
    }
    if (this.bm21Camp && (runSlowPoi || nearSq450(this.bm21Camp.gx, this.bm21Camp.gz))) {
      this.bm21Camp.update(runSlowPoi && !nearSq450(this.bm21Camp.gx, this.bm21Camp.gz) ? poiDt : dt, this.vehicle, this.particles, this.ui, this.weather, focusGx, focusGz);
    }
    if (this.shilkaCamp && (runSlowPoi || nearSq450(this.shilkaCamp.gx, this.shilkaCamp.gz))) {
      this.shilkaCamp.update(runSlowPoi && !nearSq450(this.shilkaCamp.gx, this.shilkaCamp.gz) ? poiDt : dt, this.vehicle, this.particles, this.ui, this.weather, focusGx, focusGz);
    }
    if (this.townNpcs) this.townNpcs.update(dt, this.vehicle, this.particles, this.audio, this.ui, this);
    this._updateWantedAndPatrols(dt, focusGx, focusGy, focusGz);
    this._updateRemotePolicePatrols(dt);
    this._updateCashDropsAndHeist(dt, focusGx, focusGy, focusGz);
    if (this.audio && this.audio.stepRadioBeat && this.radioStation > 0) this.audio.stepRadioBeat(dt, this.radioStation);
    if (this.skinwalker) this.skinwalker.update(dt, this.vehicle, this.particles, this.audio, this.hazards, this);
    if (this.gasStations && runSlowPoi) this.gasStations.update(poiDt, this.vehicle, this.particles, focusGx, focusGz);
    if (this.apsFlashTimer > 0) this.apsFlashTimer = Math.max(0, this.apsFlashTimer - dt);

    if (this.vehicle.vState.vehicleId === "pzkpfw_140a4" && this.cryptids && this.cryptids.projectiles) {
      for (let i = this.cryptids.projectiles.length - 1; i >= 0; i--) {
        const pr = this.cryptids.projectiles[i];
        if (Math.hypot(pr.gx - this.vehicle.pos.x, pr.gz - this.vehicle.pos.z) < 26) {
          this.apsFlashTimer = 0.45;
          if (this.audio.playApsIntercept) this.audio.playApsIntercept();
          this.particles.emitCrashBurst(pr.gx, pr.gy, pr.gz, 1.3, "rock", this.weather.weather);
          this.scene.remove(pr.mesh);
          this.cryptids.projectiles.splice(i, 1);
        }
      }
    }

    for (let i = this.guidedMissiles.length - 1; i >= 0; i--) {
      const gm = this.guidedMissiles[i];
      gm.life -= dt;
      const aimD = this._tmpCamDir; this.camera.getWorldDirection(aimD);
      const curV = this._tmpLoopV1.set(gm.vx, gm.vy, gm.vz).normalize();
      curV.lerp(aimD, Math.min(1, dt * 3.8)).normalize();
      gm.vx = curV.x * gm.speed; gm.vy = curV.y * gm.speed; gm.vz = curV.z * gm.speed;
      const stepDist = gm.speed * dt;
      const prevGx = gm.gx, prevGy = gm.gy, prevGz = gm.gz;
      const obbGm = this._raycastRemotePlayersOBB(prevGx, prevGy, prevGz, curV.x, curV.y, curV.z, stepDist + 2.2);
      if (obbGm) {
        gm.gx = obbGm.x; gm.gy = obbGm.y; gm.gz = obbGm.z;
      } else {
        gm.gx += gm.vx * dt; gm.gy += gm.vy * dt; gm.gz += gm.vz * dt;
      }
      this.world.toLocal(gm.gx, gm.gy, gm.gz, gm.mesh.position);
      gm.mesh.lookAt(gm.mesh.position.x + gm.vx, gm.mesh.position.y + gm.vy, gm.mesh.position.z + gm.vz);
      if (Math.random() < 0.7) this.particles.emitBarrelSmoke(gm.gx, gm.gy, gm.gz, -curV.x, -curV.y, -curV.z, 0.9);

      const gh = this.world.getTerrainInfo(gm.gx, gm.gz, false).height;
      let cHit = this.cryptids.applyCannonHit(gm.gx, gm.gy, gm.gz, "rlg140", this.audio, 140); if (!cHit.hit) cHit = this._hitOceanCryptids(gm.gx, gm.gy, gm.gz, 80);
      const gHit = this.gasStations ? this.gasStations.checkProjectileHit(gm.gx, gm.gy, gm.gz, 7.0, this, false) : null;
      if (obbGm || gm.gy <= gh || cHit.hit || gHit || gm.life <= 0) {
        const hitY = obbGm ? gm.gy : Math.max(gh, gm.gy);
        this.particles.emitCrashBurst(gm.gx, hitY + 1.4, gm.gz, 3.0, "rock", this.weather.weather);
        if (this.audio.playArtilleryExplosion) this.audio.playArtilleryExplosion(0.9);
        if (this.world.addCrater(gm.gx, gm.gz, 6.4, 1.9)) {
          this.network.send({ type: "crater_add", x: +gm.gx.toFixed(1), z: +gm.gz.toFixed(1), r: 6.4, d: 1.9 });
        }
        const gmPkt = {
          type: "cannon_fire", shell: "rlg140", cal: 140,
          x0: +(gm.gx - curV.x * 12).toFixed(1), y0: +(hitY - curV.y * 12).toFixed(1), z0: +(gm.gz - curV.z * 12).toFixed(1),
          ox: +(gm.gx - curV.x * 12).toFixed(1), oy: +(hitY - curV.y * 12).toFixed(1), oz: +(gm.gz - curV.z * 12).toFixed(1),
          x1: +gm.gx.toFixed(1), y1: +hitY.toFixed(1), z1: +gm.gz.toFixed(1)
        };
        if (obbGm && obbGm.rp) {
          gmPkt.hp = obbGm.rp.peerId;
          gmPkt.hlx = +obbGm.lx.toFixed(2); gmPkt.hly = +obbGm.ly.toFixed(2); gmPkt.hlz = +obbGm.lz.toFixed(2);
          gmPkt.hpart = obbGm.part;
          gmPkt.hnx = +obbGm.nx.toFixed(2); gmPkt.hny = +obbGm.ny.toFixed(2); gmPkt.hnz = +obbGm.nz.toFixed(2);
        }
        this.network.send(gmPkt);
        this.scene.remove(gm.mesh);
        gm.mesh.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
        this.guidedMissiles.splice(i, 1);
      }
    }

    if (this.carriedByPeerId) {
      const crp = this.network.remotePlayers.get(this.carriedByPeerId);
      if (crp && crp.trailer) {
        const tx = crp._trX !== undefined ? crp._trX : crp.trailer.x;
        const ty = crp._trY !== undefined ? crp._trY : crp.trailer.y;
        const tz = crp._trZ !== undefined ? crp._trZ : crp.trailer.z;
        const tyaw = crp._trYaw !== undefined ? crp._trYaw : (crp.trailer.yaw || 0);
        const tq = this._tmpLoopQ1.setFromEuler(this._tmpEuler.set(crp.trailer.p || 0, tyaw, crp.trailer.r || 0, "YXZ"));
        const deckOff = this._tmpLoopV2.set(0, 1.18, -0.15).applyQuaternion(tq);
        this.vehicle.pos.set(tx + deckOff.x, ty + deckOff.y, tz + deckOff.z);
        this.vehicle.quat.copy(tq);
        this.vehicle.vel.set(0, 0, 0);
        this.vehicle.angVel.set(0, 0, 0);
      } else {
        this.carriedByPeerId = null;
      }
    }

    if (this.btrFireCd > 0) this.btrFireCd = Math.max(0, this.btrFireCd - dt);
    if (this.btrFlashTimer > 0) this.btrFlashTimer = Math.max(0, this.btrFlashTimer - dt);
    const curVid = this.vehicle.vState.vehicleId;
    const inGroundArmedNow = !this.onFoot && !this.ridingWithPeerId && !modalOpen && !activePlaneNow && !activeBoatNow;
    const isT72 = (inGroundArmedNow && (curVid === "t72" || curVid === "harimau" || curVid === "pzkpfw_140a4"));
    const isBm21 = (inGroundArmedNow && curVid === "bm21");
    const isShilka = (inGroundArmedNow && curVid === "shilka");
    const isArmedBtr = (inGroundArmedNow && (curVid === "komodo_turret" || curVid === "komodo_std" || (curVid === "btr80" && !!this.vehicle.vState.upgrades.btrTurret)));
    const isArmed = isT72 || isBm21 || isShilka || isArmedBtr;
    if (!isArmed) {
      this.mouseAimHeld = false; this.mouseFireHeld = false; this.coaxFireHeld = false;
    }
    const hasOpticNow = !this.onFoot && !this.ridingWithPeerId && (
      (activePlaneNow && activePlaneNow.spec && activePlaneNow.spec.military) ||
      (!inBoatHelm && (
        curVid === "t72" || curVid === "harimau" || curVid === "komodo_recon" || curVid === "komodo_turret" ||
        curVid === "shilka" || curVid === "pzkpfw_140a4" ||
        (curVid === "btr80" && !!this.vehicle.vState.upgrades.btrTurret)
      ))
    );
    if (!hasOpticNow && this.thermalMode !== 0) {
      this.thermalMode = 0; this._applyThermalVisuals();
    }
    if (this.t72ReloadTimer > 0) this.t72ReloadTimer = Math.max(0, this.t72ReloadTimer - dt);
    if (this.t72BarrelRecoil > 0) this.t72BarrelRecoil = Math.max(0, this.t72BarrelRecoil - dt * 1.45);
    if (this.t72MainFlash > 0) this.t72MainFlash = Math.max(0, this.t72MainFlash - dt);
    if (this.t72CoaxCd > 0) this.t72CoaxCd = Math.max(0, this.t72CoaxCd - dt);
    if (this.t72CoaxFlash > 0) this.t72CoaxFlash = Math.max(0, this.t72CoaxFlash - dt);

    if (this.gradFireCd > 0) this.gradFireCd = Math.max(0, this.gradFireCd - dt);
    if (this.gradFlashTimer > 0) this.gradFlashTimer = Math.max(0, this.gradFlashTimer - dt);
    if (this.shilkaFireCd > 0) this.shilkaFireCd = Math.max(0, this.shilkaFireCd - dt);
    if (this.shilkaFlashTimer > 0) this.shilkaFlashTimer = Math.max(0, this.shilkaFlashTimer - dt);
    if (this.barrelHeat > 0) this.barrelHeat = Math.max(0, this.barrelHeat - dt * 0.046);
    if (this.autoBarrelHeat > 0) this.autoBarrelHeat = Math.max(0, this.autoBarrelHeat - dt * 0.095);
    if (this.barrelSmokeTimer > 0) {
      this.barrelSmokeTimer = Math.max(0, this.barrelSmokeTimer - dt);
      this.barrelSmokeCd -= dt;
      if (this.barrelSmokeCd <= 0) {
        this.barrelSmokeCd = 0.085;
        const vidS = this.vehicle.vState.vehicleId;
        const smkInt = Math.min(1.0, this.barrelSmokeTimer / 3.5);
        if (vidS === "t72" || vidS === "harimau" || vidS === "komodo_turret" || vidS === "komodo_std" || vidS === "pzkpfw_140a4" || vidS === "bm21" || vidS === "shilka" || (vidS === "btr80" && this.vehicle.vState.upgrades.btrTurret)) {
          const mzS = this._getActiveMuzzleTransform();
          const dW = mzS.dirWorld;
          this.particles.emitBarrelSmoke(mzS.tipWorld.x, mzS.tipWorld.y, mzS.tipWorld.z, dW.x, dW.y, dW.z, smkInt);
          if ((vidS === "t72" || vidS === "harimau" || vidS === "pzkpfw_140a4") && Math.random() < 0.65) {
            this.particles.emitBarrelSmoke(mzS.evacWorld.x, mzS.evacWorld.y, mzS.evacWorld.z, dW.x * 0.25, 0.65, dW.z * 0.25, smkInt * 0.85);
          }
        }
      }
    }

    if (isArmed) {
      if (!this.turretFrozen) {
        const is140T = (curVid === "pzkpfw_140a4");
        const isModTank = (curVid === "pzkpfw_140a4" || curVid === "harimau");
        const fcsActive = !!(this.fcsLaserOn && (isModTank || curVid === "t72"));
        const minP = isModTank ? -0.175 : (curVid === "t72" ? -0.12 : (isBm21 ? -0.06 : -0.14));
        const maxP = isModTank ? 0.38 : (curVid === "t72" ? 0.35 : (isShilka ? 1.48 : (isBm21 ? 0.76 : 0.55)));
        const invQuat = this._tmpInvQuat.copy(this.vehicle.quat).invert();

        // True 2-Axis Gyro Stabilizer: purely cancels hull pitch/roll/yaw motion between frames
        // while keeping manual turret traverse & elevation speeds 100% consistent!
        if (fcsActive && this._prevStabVid === curVid) {
          const cy = Math.cos(this.btrTurretYaw || 0), sy = Math.sin(this.btrTurretYaw || 0);
          const cp = Math.cos(this.btrAimPitch || 0),  sp = Math.sin(this.btrAimPitch || 0);
          const prevInCur = this._tmpStabDir.set(sy * cp, sp, cy * cp)
            .applyQuaternion(this._prevStabQuat)
            .applyQuaternion(invQuat)
            .normalize();
          this.btrTurretYaw = Math.atan2(prevInCur.x, prevInCur.z);
          this.btrAimPitch = Math.max(minP, Math.min(maxP, Math.asin(Math.max(-0.99, Math.min(0.99, prevInCur.y)))));
        }

        const camDir = this._tmpCamDir;
        if (fcsActive && this.mouseAimHeld) {
          // 2-Axis Gyro-Stabilized World Aim Direction (decoupled from hull pitch/roll/yaw bumps!)
          camDir.set(
            Math.sin(this.fcsWorldYaw) * Math.cos(this.fcsWorldPitch),
            Math.sin(this.fcsWorldPitch),
            Math.cos(this.fcsWorldYaw) * Math.cos(this.fcsWorldPitch)
          ).normalize();
        } else {
          this.camera.getWorldDirection(camDir);
          if (fcsActive) {
            this.fcsWorldYaw = Math.atan2(camDir.x, camDir.z);
            this.fcsWorldPitch = Math.max(-0.75, Math.min(0.95, Math.asin(Math.max(-0.98, Math.min(0.98, camDir.y)))));
          }
        }
        const localAim = this._tmpLocalAim.copy(camDir).applyQuaternion(invQuat);
        const targetYaw = (!fcsActive && this.mouseAimHeld) ? this.camOrbitYaw : Math.atan2(localAim.x, localAim.z);
        let dy = targetYaw - (this.btrTurretYaw || 0);
        while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
        this.turretSlewErrorDeg = Math.abs(dy * 180 / Math.PI);

        // 100% Consistent Mechanical Turret Traverse Speed (never snaps or jumps speeds!)
        const fcsMult = (curVid === "t72" && this.vehicle.vState.upgrades.t72SeismicFcs) ? 1.42 : 1.0;
        const ringHp = (this.tankModules && this.tankModules.turretRing !== undefined) ? this.tankModules.turretRing : 100;
        const ringMult = ringHp <= 5 ? 0.14 : (0.28 + 0.72 * (ringHp / 100));
        const maxYawRate = (is140T ? 0.70 : (curVid === "t72" ? (0.42 * fcsMult) : (isShilka ? 1.68 : (isBm21 ? 0.36 : 0.88)))) * ringMult;
        const maxStep = maxYawRate * dt;
        if (Math.abs(dy) <= maxStep) this.btrTurretYaw = (this.btrTurretYaw || 0) + dy;
        else this.btrTurretYaw = (this.btrTurretYaw || 0) + Math.sign(dy) * maxStep;
        while (this.btrTurretYaw > Math.PI) this.btrTurretYaw -= Math.PI * 2;
        while (this.btrTurretYaw < -Math.PI) this.btrTurretYaw += Math.PI * 2;

        // Remote 40mm AutoKanone Turret on PzKpfw 140A4: Independent 2-Axis Tracking!
        if (is140T || curVid === "t72" || curVid === "harimau") {
          let dyRws = targetYaw - (this.p140RwsYaw || 0);
          while (dyRws > Math.PI) dyRws -= Math.PI * 2; while (dyRws < -Math.PI) dyRws += Math.PI * 2;
          const maxRwsStep = 2.18 * dt;
          if (Math.abs(dyRws) <= maxRwsStep) this.p140RwsYaw = (this.p140RwsYaw || 0) + dyRws;
          else this.p140RwsYaw = (this.p140RwsYaw || 0) + Math.sign(dyRws) * maxRwsStep;

          const desiredRwsP = Math.max(-0.175, Math.min(0.96, Math.asin(Math.max(-0.98, Math.min(0.98, localAim.y)))));
          const dpRws = desiredRwsP - (this.p140RwsPitch || 0);
          const maxRwsPStep = 1.36 * dt;
          if (Math.abs(dpRws) <= maxRwsPStep) this.p140RwsPitch = desiredRwsP;
          else this.p140RwsPitch = (this.p140RwsPitch || 0) + Math.sign(dpRws) * maxRwsPStep;
        } else {
          this.p140RwsYaw = this.btrTurretYaw;
          this.p140RwsPitch = this.btrAimPitch;
        }

        // Consistent Mechanical Barrel Elevation Speed (hull bumps are already gyro-cancelled above when FCS is ON!)
        if (fcsActive || !this.mouseAimHeld) {
          const rawLocalP = Math.asin(Math.max(-0.99, Math.min(0.99, localAim.y)));
          const targetPitch = Math.max(minP, Math.min(maxP, rawLocalP));
          this.fcsPitchClamped = fcsActive
            ? (rawLocalP < minP - 0.015 ? "DEP LIMIT" : (rawLocalP > maxP + 0.015 ? "ELEV LIMIT" : ""))
            : "";
          const dp = targetPitch - this.btrAimPitch;
          const maxPitchRate = (is140T ? 0.45 : (curVid === "t72" ? 0.30 * fcsMult : (isShilka ? 1.38 : 0.65))) * ringMult;
          const maxPStep = maxPitchRate * dt;
          if (Math.abs(dp) <= maxPStep) this.btrAimPitch = targetPitch;
          else this.btrAimPitch += Math.sign(dp) * maxPStep;
        } else {
          this.fcsPitchClamped = "";
        }
        this._prevStabQuat.copy(this.vehicle.quat);
        this._prevStabVid = curVid;
      } else {
        this.turretSlewErrorDeg = 0;
        this._prevStabVid = null;
      }
      if (isArmedBtr && this.mouseFireHeld) this.fireBtrTurret();
      if (isShilka && this.mouseFireHeld) this.fireShilka23mm();
      if (isBm21 && this.mouseFireHeld && this.vehicle.vState.bm21FireMode === "single") this.launchSingleBm21Rocket();
      if (isBm21 && this.gradSalvoLeft > 0) {
        this.gradSalvoCd -= dt;
        if (this.gradSalvoCd <= 0) {
          this.gradSalvoCd = 0.28;
          this.gradSalvoLeft--;
          this.launchSingleBm21Rocket();
        }
      }
      if (isT72 && !modalOpen && !!(this.keys.ShiftLeft || this.keys.ShiftRight) && !this.keys.KeyT) this.fireT72Coax145();
    } else {
      this._prevStabVid = null;
    }

    // STEP IN-FLIGHT BM-21 122mm KATYUSHA ROCKETS -> PERMANENT TERRAIN CRATER DEFORMATION!
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const rk = this.rockets[i];
      rk.life -= dt;
      rk.vy -= (rk.isRpg ? 8.5 : 26.0) * dt; // flat RPG-7V arc vs artillery arc!
      rk.gx += rk.vx * dt; rk.gy += rk.vy * dt; rk.gz += rk.vz * dt;
      this.world.toLocal(rk.gx, rk.gy, rk.gz, rk.mesh.position);
      rk.mesh.lookAt(rk.mesh.position.x + rk.vx, rk.mesh.position.y + rk.vy, rk.mesh.position.z + rk.vz);
      if (Math.random() < 0.65) this.particles.emitCrashBurst(rk.gx, rk.gy, rk.gz, 0.25, "rock", this.weather.weather);

      const gh = this.world.getTerrainInfo(rk.gx, rk.gz, false).height;
      let cHit = rk.isOwner ? this.cryptids.applyCannonHit(rk.gx, rk.gy, rk.gz, "rocket122", this.audio, 122) : { hit: false }; if (rk.isOwner && !cHit.hit) cHit = this._hitOceanCryptids(rk.gx, rk.gy, rk.gz, 48);
      let fortDirect = false;
      if (rk.isOwner && this.aiFortress) {
        for (const inst of this.aiFortress.installations) {
          if (!inst.dead && Math.hypot(inst.gx - rk.gx, inst.gy - rk.gy, inst.gz - rk.gz) < 12.0) { fortDirect = true; break; }
        }
        if (!fortDirect && this.aiFortress.pillboxes) {
          for (const pb of this.aiFortress.pillboxes) {
            if (!pb.dead && Math.hypot(pb.gx - rk.gx, pb.gy - rk.gy, pb.gz - rk.gz) < 9.5) { fortDirect = true; break; }
          }
        }
      }
      if (rk.gy <= gh || cHit.hit || fortDirect || rk.life <= 0) {
        const hitY = Math.max(gh, rk.gy);
        const dPlayer = Math.hypot(rk.gx - this.vehicle.pos.x, rk.gz - this.vehicle.pos.z);
        this.particles.emitCrashBurst(rk.gx, hitY + 1.8, rk.gz, rk.isRpg ? 3.4 : 4.2, "rock", this.weather.weather);
        this.particles.emitCrashBurst(rk.gx, hitY + 4.5, rk.gz, rk.isRpg ? 2.2 : 3.2, "sand", this.weather.weather);
        if (rk.isOwner && this.aiFortress && this.aiFortress.applyExplosionAt) {
          this.aiFortress.applyExplosionAt(rk.gx, hitY, rk.gz, rk.isRpg ? 18.0 : 24.0, rk.isRpg ? 240 : 195, this);
        }
        if (rk.isOwner && this._damageMilitiaPatrolsAt) this._damageMilitiaPatrolsAt(rk.gx, hitY, rk.gz, 18.0, rk.isRpg ? 240 : 180);
        if (rk.isOwner && this.townNpcs && this.townNpcs.applyExplosionBlast) {
          this.townNpcs.applyExplosionBlast(rk.gx, hitY, rk.gz, 16.0, 1.3, this.audio, this.particles, this.ui, this, rk.isRpg ? "RPG-7V HEAT" : "122mm Rocket");
        }
        if (rk.isOwner && this.gasStations) this.gasStations.checkProjectileHit(rk.gx, hitY, rk.gz, 16.0, this, false);
        if (rk.isOwner) this._applyTreeBallistics(rk.gx, hitY, rk.gz, 180, 15.0, rk.vx, rk.vz);
        if (dPlayer < 950) {
          this.audio.playArtilleryExplosion(Math.max(0.16, 1.0 - dPlayer / 950));
          this.cameraShake = Math.max(this.cameraShake, Math.max(0, 1.0 - dPlayer / 360) * 1.15);
        }
        this._applyIncomingOrdnanceDamage(rk.gx, hitY, rk.gz, "rocket122", 122, rk.isOwner, rk.ox, rk.oy, rk.oz, rk.shooterPeerId || null);
        if (rk.isOwner) {
          if (!cHit.hit) {
            const splash = this.cryptids.applyCannonHit(rk.gx, hitY, rk.gz, "rocket122", this.audio, 122);
            
          } 
          // CARVE PERMANENT TERRAIN CRATER & SYNC OVER LAN!
          const cr = 5.8 + Math.random() * 1.8, cd = 1.65 + Math.random() * 0.65;
          if (this.world.addCrater(rk.gx, rk.gz, cr, cd)) {
            this.network.send({ type: "crater_add", x: +rk.gx.toFixed(1), z: +rk.gz.toFixed(1), r: +cr.toFixed(1), d: +cd.toFixed(2) });
          }
          if (this.fatApeFarm && this.fatApeFarm.isInsideSanctuary(rk.gx, rk.gz, 35)) {
            this.fatApeFarm.triggerRage(this.ui, this.audio);
          }
        }
        this.scene.remove(rk.mesh);
        rk.mesh.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
        this.rockets.splice(i, 1);
      }
    }

    // Update 81mm Tucha Smoke Screen clouds!
    for (let i = this.smokeClouds.length - 1; i >= 0; i--) {
      const sc = this.smokeClouds[i];
      sc.life -= dt;
      sc.scale = Math.min(3.4, sc.scale + dt * 1.25);
      sc.gy += dt * 0.32;
      this.world.toLocal(sc.gx, sc.gy, sc.gz, sc.mesh.position);
      sc.mesh.scale.set(sc.scale, sc.scale * 0.85, sc.scale);
      sc.mesh.material.opacity = Math.max(0, (sc.life / sc.maxLife) * 0.72);
      if (sc.life <= 0) { this.scene.remove(sc.mesh); if (sc.mesh.material) sc.mesh.material.dispose(); this.smokeClouds.splice(i, 1); }
    }

    const sightEl = this._elSight || (this._elSight = document.getElementById("gunner-sight-overlay"));
    if (sightEl) {
      const showSight = isArmed && this.mouseAimHeld;
      sightEl.classList.toggle("hidden", !showSight);
      if (showSight) {
        // Compute Live Laser Rangefinder distance (checks all players, police, NPCs, cryptids & entities first, then terrain up to 900m!)
        this._lrfTimer -= dt;
        if (this._lrfTimer <= 0) {
          this._lrfTimer = 0.1;
          const cDir = this._tmpCamDir; this.camera.getWorldDirection(cDir);
          const cOrig = this._tmpCamOrig.set(this.camera.position.x + this.world.originX, this.camera.position.y, this.camera.position.z + this.world.originZ);
          const tgtLrf = this._raycastFcsTargets(cOrig.x, cOrig.y, cOrig.z, cDir.x, cDir.y, cDir.z, 900);
          let lrfRes = tgtLrf ? (Math.round(tgtLrf.t) + "m [TGT]") : ">900m";
          const maxLrfS = tgtLrf ? Math.min(900, tgtLrf.t) : 900;
          for (let s = 14; s <= maxLrfS; s += 16) {
            const rx = cOrig.x + cDir.x * s, ry = cOrig.y + cDir.y * s, rz = cOrig.z + cDir.z * s;
            if (ry <= this.world.getTerrainInfo(rx, rz, false).height + 0.5) { lrfRes = s + "m"; break; }
          }
          this._lrfText = lrfRes;
          this.lastLaserDist = lrfRes;
        }
        const rngTxt = this._lrfText || ">450m";
        const isDigFcs = (curVid === "pzkpfw_140a4" || curVid === "harimau");
        const elAn = this._elRetAn || (this._elRetAn = document.getElementById("reticle-analog-soviet"));
        const elDg = this._elRetDg || (this._elRetDg = document.getElementById("reticle-digital-fcs"));
        if (elAn) elAn.classList.toggle("hidden", isDigFcs);
        if (elDg) elDg.classList.toggle("hidden", !isDigFcs);

        const pipEl = this._elFcsPip || (this._elFcsPip = document.getElementById("fcs-lead-pip"));
        const fcsModeTxt = this._elFcsMode || (this._elFcsMode = document.getElementById("fcs-hud-mode"));
        const fcsTgtTxt = this._elFcsTgt || (this._elFcsTgt = document.getElementById("fcs-hud-target"));
        const fcsLwrTxt = this._elFcsLwr || (this._elFcsLwr = document.getElementById("fcs-hud-lwr"));
        if (fcsModeTxt) {
          const limTag = this.fcsPitchClamped ? ` ⚠ ${this.fcsPitchClamped}` : "";
          fcsModeTxt.textContent = this.fcsLaserOn ? `FCS STAB: ON [${rngTxt}]${limTag}` : "FCS STAB: OFF [`]";
        }
        if (fcsLwrTxt) fcsLwrTxt.textContent = (this.lwrAlertTimer > 0) ? `⚠ LWR: ${this.lwrAlertBearing}` : "";

        let leadShown = false;
        if ((isDigFcs || curVid === "t72") && this.fcsLaserOn && this.camera) {
          const cDirF = this._tmpCamDir; this.camera.getWorldDirection(cDirF);
          const cOrigF = this._tmpCamOrig.set(this.camera.position.x + this.world.originX, this.camera.position.y, this.camera.position.z + this.world.originZ);
          const tgtL = this._raycastFcsTargets(cOrigF.x, cOrigF.y, cOrigF.z, cDirF.x, cDirF.y, cDirF.z, 900);
          if (tgtL && !this._isBeamBlockedBySmoke(cOrigF.x, cOrigF.y, cOrigF.z, cDirF.x, cDirF.y, cDirF.z, tgtL.t)) {
            let tvx = tgtL.vx || 0, tvy = tgtL.vy || 0, tvz = tgtL.vz || 0;
            const nowMsL = performance.now();
            if (!tgtL.hasVel) {
              const trk = this._fcsVelTrack;
              if (trk && trk.ref === tgtL.ref) {
                const dSec = (nowMsL - trk.tMs) * 0.001;
                if (dSec > 0.015 && dSec < 0.6) {
                  const instVx = Math.max(-140, Math.min(140, (tgtL.gx - trk.gx) / dSec));
                  const instVy = Math.max(-60,  Math.min(60,  (tgtL.gy - trk.gy) / dSec));
                  const instVz = Math.max(-140, Math.min(140, (tgtL.gz - trk.gz) / dSec));
                  trk.vx = trk.vx * 0.65 + instVx * 0.35;
                  trk.vy = trk.vy * 0.65 + instVy * 0.35;
                  trk.vz = trk.vz * 0.65 + instVz * 0.35;
                  trk.gx = tgtL.gx; trk.gy = tgtL.gy; trk.gz = tgtL.gz; trk.tMs = nowMsL;
                }
                tvx = trk.vx; tvy = trk.vy; tvz = trk.vz;
              } else {
                this._fcsVelTrack = { ref: tgtL.ref, gx: tgtL.gx, gy: tgtL.gy, gz: tgtL.gz, tMs: nowMsL, vx: 0, vy: 0, vz: 0 };
              }
            } else {
              this._fcsVelTrack = null;
            }
            const spdKmh = Math.hypot(tvx, tvz) * 3.6;
            const shellSpd = curVid === "pzkpfw_140a4" ? 1850 : (curVid === "harimau" ? 1450 : 1650);
            const tof = tgtL.t / shellSpd;
            const leadW = this._tmpLeadW.set(
              (tgtL.gx + tvx * tof) - this.world.originX,
              (tgtL.gy + tgtL.aimYOff + tvy * tof),
              (tgtL.gz + tvz * tof) - this.world.originZ
            );
            leadW.project(this.camera);
            if (leadW.z < 1 && pipEl) {
              pipEl.style.left = ((leadW.x * 0.5 + 0.5) * window.innerWidth) + "px";
              pipEl.style.top = ((-leadW.y * 0.5 + 0.5) * window.innerHeight) + "px";
              pipEl.classList.remove("hidden");
              leadShown = true;
            }
            if (fcsTgtTxt) fcsTgtTxt.textContent = `LOCK: ${tgtL.label} • ${Math.round(tgtL.t)}m • ${Math.round(spdKmh)} km/h`;
            if (tgtL.isRemotePlayer && tgtL.rp && this.network && this.network.mode !== "offline" && (!this._lastLwrSendMs || nowMsL - this._lastLwrSendMs > 500)) {
              this._lastLwrSendMs = nowMsL;
              this.network.send({ type: "lwr_ping", targetPeerId: tgtL.rp.peerId, sx: +this.vehicle.pos.x.toFixed(1), sz: +this.vehicle.pos.z.toFixed(1) });
            }
          } else {
            this._fcsVelTrack = null;
            if (fcsTgtTxt) fcsTgtTxt.textContent = tgtL ? "LOCK BROKEN (SMOKE)" : `RANGE: ${rngTxt}`;
          }
        } else {
          this._fcsVelTrack = null;
          if (fcsTgtTxt) fcsTgtTxt.textContent = "TGT: MANUAL AIM";
        }
        if (pipEl && !leadShown) pipEl.classList.add("hidden");

        const mStrip = this._elModStrip || (this._elModStrip = document.getElementById("gunner-mod-strip"));
        if (mStrip && this.tankModules) {
          const tm = this.tankModules;
          const sigM = `${Math.round(tm.turretRing)}|${Math.round(tm.gunBreech)}|${Math.round(tm.gunBarrel)}|${Math.round(tm.lwsSensor)}|${Math.round(tm.secBarrel)}`;
          if (this._lastModStripSig !== sigM) {
            this._lastModStripSig = sigM;
            const mCol = (v) => v >= 70 ? "#34d399" : (v >= 35 ? "#facc15" : "#f87171");
            mStrip.innerHTML = `<span style="color:${mCol(tm.turretRing)}">RING ${Math.round(tm.turretRing)}%</span>`
              + `<span style="color:${mCol(tm.gunBreech)}">BRCH ${Math.round(tm.gunBreech)}%</span>`
              + `<span style="color:${mCol(tm.gunBarrel)}">BARL ${Math.round(tm.gunBarrel)}%</span>`
              + `<span style="color:${mCol(tm.lwsSensor)}">LWS ${Math.round(tm.lwsSensor)}%</span>`
              + `<span style="color:${mCol(tm.secBarrel)}">SEC ${Math.round(tm.secBarrel)}%</span>`;
          }
        }
        const ammoEl = this._elAmmo || (this._elAmmo = document.getElementById("gunner-ammo-readout"));
        if (ammoEl) {
          if (curVid === "pzkpfw_140a4") {
            const vs = this.vehicle.vState;
            const shMap = { ap140: `PzFz-140 APFSDS (${vs.p140ApAmmo || 0})`, hesh140: `HESH-140 (${vs.p140HeshAmmo || 0})`, therm140: `THERMO-140 (${vs.p140ThermAmmo || 0})`, rlg140: `RLG-140K GUIDED (${vs.p140RlgAmmo || 0})` };
            const rld = this.t72ReloadTimer > 0 ? `LINEAR RAM ${this.t72ReloadTimer.toFixed(1)}s` : "BREECH READY";
            const thLbl = ["DAY", "TRI-FLIR", "RED NVD"][this.thermalMode || 0];
            const slewTag = (this.turretSlewErrorDeg || 0) > 2.2 ? `SLEW ${Math.round(this.turretSlewErrorDeg)}°` : "ON TARGET";
            ammoEl.textContent = `ZIELFALKEN-IV • ${slewTag} • LRF ${rngTxt}  |  ${shMap[vs.p140ShellType] || ""} [${rld}]  |  40mm: ${vs.p140AutoAmmo || 0}  |  ${thLbl}`;
          } else if (curVid === "harimau") {
            const vs = this.vehicle.vState;
            const shLbl = vs.t72ShellType === "ap" ? `105mm M1060 APFSDS (${vs.t72ApAmmo || 0})` : `105mm M393 HE-FRAG (${vs.t72HeAmmo || 0})`;
            const rld = this.t72ReloadTimer > 0 ? `BUSTLE LOAD: ${this.t72ReloadTimer.toFixed(1)}s` : "105mm READY";
            const thLbl = ["DAY", "FLIR THERMAL", "GREEN NVG"][this.thermalMode || 0];
            ammoEl.textContent = `COCKERILL 3105 • LRF: ${rngTxt}  |  ${shLbl} [${rld}]  |  7.62mm: ${vs.t72CoaxAmmo || 0}  |  ${thLbl} [Z]`;
          } else if (curVid === "komodo_turret") {
            const vs = this.vehicle.vState;
            const thLbl = ["DAY", "FLIR THERMAL", "GREEN NVG"][this.thermalMode || 0];
            ammoEl.textContent = `CPWS GEN 2 • LRF: ${rngTxt}  |  30mm AUTOCANNON: ${vs.btrAmmo || 0} rds  |  ${thLbl} [Z]`;
          } else if (curVid === "komodo_std") {
            const vs = this.vehicle.vState;
            ammoEl.textContent = `KOMODO CUPOLA • LRF: ${rngTxt}  |  12.7mm SMB-2 HMG: ${vs.btrAmmo || 0} rds`;
          } else if (isT72) {
            const vs = this.vehicle.vState;
            const shLbl = vs.t72ShellType === "therm" ? `3BK-THERM (${vs.t72ThermAmmo || 0})` : (vs.t72ShellType === "ap" ? `3BM42 APFSDS (${vs.t72ApAmmo || 0})` : `3OF26 HE-FRAG (${vs.t72HeAmmo || 0})`);
            const rld = this.t72ReloadTimer > 0 ? `AUTOLOADER: ${this.t72ReloadTimer.toFixed(1)}s` : "125mm READY";
            const thLbl = ["DAY", "FLIR THERMAL", "1PN51 NVG"][this.thermalMode || 0];
            ammoEl.textContent = `1A40 LRF: ${rngTxt}  |  ${shLbl} [${rld}]  |  14.5mm: ${vs.t72CoaxAmmo || 0}  |  ${thLbl} [Z]`;
          } else {
            if (isBm21) {
            const pitchDeg = Math.round(Math.max(0, this.btrAimPitch) * 57.3);
            const estRng = Math.round((112 * 112 * Math.sin(2 * Math.max(0.05, this.btrAimPitch))) / 26.0);
            ammoEl.textContent = `BM-21 GRAD • ELEV ${pitchDeg}° • EST RANGE ~${estRng}m  |  ${this.vehicle.vState.bm21Rockets || 0}/40 ROCKETS [${(this.vehicle.vState.bm21FireMode || "single").toUpperCase()}]`;
          } else if (isShilka) {
            const thLbl = ["DAY", "FLIR THERMAL", "1PN51 NVG"][this.thermalMode || 0];
            ammoEl.textContent = `ZSU-23-4 SHILKA • LRF ${rngTxt}  |  QUAD-23mm: ${this.vehicle.vState.shilkaAmmo || 0}/800 RDS  |  ${thLbl} [Z]`;
          } else {
            ammoEl.textContent = `BPU-1 LRF: ${rngTxt}  |  KPVT 14.5mm • ${this.vehicle.vState.btrAmmo || 0}/120 RDS`;
          }
          }
        }
      }
    }
    for (let i = this.tracers.length - 1; i >= 0; i--) {
      this.tracers[i].life -= dt;
      if (this.tracers[i].life <= 0) { const tm = this.tracers[i].mesh; this.scene.remove(tm); if (tm.geometry && tm.geometry !== this._tracerUnitGeo) tm.geometry.dispose(); if (tm.material) tm.material.dispose(); this.tracers.splice(i, 1); }
    }
    const hurrShake = (hEff && hEff.active && !hEff.inEye && hEff.intensity > 0.35) ? (hEff.intensity - 0.35) * 0.24 : 0;
    this.cameraShake = Math.max(this.cameraShake * Math.exp(-5.0 * dt), this.cryptids.cameraShakeOut || 0, (this.oceanCryptids && this.oceanCryptids.cameraShakeOut) || 0, hurrShake);
    if (this.cryptids.empTrigger) {
      this.empGlitchTimer = Math.max(this.empGlitchTimer, this.cryptids.empTrigger.dur || 6.5);
      this.empKind = this.cryptids.empTrigger.kind || "sonic";
      if (this.cryptids.empTrigger.killIgnition && this.vehicle) {
        this._engineCrankingTimer = 0;
        this.vehicle.ignitionOn = false;
        this.vehicle.engineRunning = false;
        this.vehicle.rpm = 0;
      }
    }
    if (this.empGlitchTimer > 0) {
      this.empGlitchTimer = Math.max(0, this.empGlitchTimer - dt);
      if (this.empKind === "sonic") this.cameraShake = Math.max(this.cameraShake, Math.min(0.45, this.empGlitchTimer * 0.08));
    }
    const empEl = this._elEmp || (this._elEmp = document.getElementById("emp-overlay"));
    if (empEl) {
      empEl.classList.toggle("active", this.empGlitchTimer > 0);
      empEl.classList.toggle("rad", this.empKind === "radiation");
      empEl.classList.toggle("sonic", this.empKind === "sonic");
    }
    if (this.flareCount < 6 && this.world.getNearbyTownInteraction(this.vehicle.pos.x, this.vehicle.pos.z)) this.flareCount = 6;
    {
      const curEngSpec = KK.ENGINES[this.vehicle.vState.engineId];
      const inPlaneNow = !!(this.planes && this.planes.activePlane);
      const inCarNow = (!this.onFoot && !this.ridingWithPeerId && !inBoatHelm && !inPlaneNow);
      const inCockpitNow = (inCarNow && this.camMode === 3);
      const distToCar = (inPlaneNow || inBoatHelm)
        ? 9999
        : (this.onFoot
          ? Math.hypot((this.playerFoot.x || 0) - this.vehicle.pos.x, (this.playerFoot.z || 0) - this.vehicle.pos.z)
          : 0);
      // Acoustic environment echo (city streets, towns, mountain canyons, bridges)
      let envEchoVal = 0.16;
      if (KK.ZOLOTOY_CITY) {
        const dC = Math.hypot(this.vehicle.pos.x - KK.ZOLOTOY_CITY.cx, this.vehicle.pos.z - KK.ZOLOTOY_CITY.cz);
        if (dC < 950) envEchoVal = Math.max(envEchoVal, 0.22 + Math.max(0, 1 - dC / 950) * 0.42);
      }
      if (this.world && this.world.getNearbyTownInteraction(this.vehicle.pos.x, this.vehicle.pos.z)) {
        envEchoVal = Math.max(envEchoVal, 0.36);
      }
      if (this.vehicle.pos.y > 45) {
        envEchoVal = Math.max(envEchoVal, Math.min(0.62, 0.20 + (this.vehicle.pos.y - 45) * 0.0045));
      }
      // Mechanical gear-shift clunks & sporty upshift BRAP
      if (inCarNow && this.vehicle.engineRunning && this._prevAudioGear !== undefined && this._prevAudioGear !== this.vehicle.gear) {
        if (this.audio && this.audio.playGearShift) {
          this.audio.playGearShift(this._prevAudioGear, this.vehicle.gear, driveInput.throttle, curEngSpec, this.vehicle.spec.id);
        }
      }
      this._prevAudioGear = this.vehicle.gear;
      // Mechanical handbrake ratchet zip / release clack
      const hbNow = !!(inCarNow && driveInput.handbrake);
      if (inCarNow && this._prevAudioHb !== undefined && this._prevAudioHb !== hbNow) {
        if (this.audio && this.audio.playHandbrake) this.audio.playHandbrake(hbNow);
      }
      this._prevAudioHb = hbNow;
      // Suspension compression thumps & chassis creaks over bumps / potholes / landings
      const curVy = (this.vehicle.vel && typeof this.vehicle.vel.y === "number") ? this.vehicle.vel.y : 0;
      if (inCarNow && this._prevAudioVy !== undefined && this.vehicle.lastGroundedWheels > 0) {
        const dVy = curVy - this._prevAudioVy;
        if (dVy > 1.35 && this.audio && this.audio.playSuspensionThump) {
          const isHeavyVeh = !!(this.vehicle.spec && (this.vehicle.spec.massKg > 3200 || this.vehicle.spec.isTracked));
          this.audio.playSuspensionThump(Math.min(1.0, (dVy - 0.9) / 6.2), isHeavyVeh);
        }
      }
      this._prevAudioVy = curVy;

      this.audio.updateEngine(
        this.vehicle.rpm,
        driveInput.throttle,
        this.vehicle.boostPsi,
        curEngSpec,
        this.vehicle.engineRunning && !inBoatHelm && !(this.planes && this.planes.activePlane) && !this.ridingPlanePeerId,
        this.onFoot,
        this.weather.weather,
        !!this.vehicle.vState.upgrades.twinTurboKit,
        !!this.vehicle.spec.isTracked,
        this.vehicle.speedKmh,
        dt,
        {
          vehicleId: this.vehicle.spec.id,
          inPlane: !!(this.planes && this.planes.activePlane) || !!this.ridingPlanePeerId,
          inCockpitCam: inCockpitNow,
          envEcho: envEchoVal,
          distToCar,
          coolantTemp: this.vehicle.coolantTemp,
          egtTemp: this.vehicle.egtTemp,
          brakeHeat: this.vehicle.brakeHeat || 0,
          braking: !!this.vehicle.braking,
          atLimiter: !!(this.vehicle.engineRunning && driveInput.throttle > 0.40 && curEngSpec && this.vehicle.rpm >= curEngSpec.redlineRpm * 0.965),
          misfire: (this.vehicle.misfireTimer || 0) > 0,
        }
      );
    }
    const lPos = activePlaneNow ? { x: activePlaneNow.gx, y: activePlaneNow.gy, z: activePlaneNow.gz } : (this.onFoot ? { x: this.playerFoot.x, y: this.playerFoot.y, z: this.playerFoot.z } : this.vehicle.pos);
    const lRight = this._tmpLRight.set(1, 0, 0).applyQuaternion(this.camera.quaternion);
    this.audio.updateRemoteEngines(this.network.remotePlayers, lPos, lRight);
    if (this.planes && _syncedFlyList) {
      // Re-sync remote plane local meshes if world floating-origin shifted this frame (zero passenger jump!)
      for (const entryP of this.planes.remotePlanes.values()) {
        if (entryP.mesh) this.world.toLocal(entryP.gx, entryP.gy, entryP.gz, entryP.mesh.position);
      }
      if (this.audio && this.audio.updateRemotePlaneFlyovers) {
        this.audio.updateRemotePlaneFlyovers(_syncedFlyList, lPos, lRight, dt);
      }
    }

    if (this.waypoint) {
      const wpKey = `${Math.round(this.waypoint.x)},${Math.round(this.waypoint.z)}`;
      if (wpKey !== this._cachedWpKey) {
        this._cachedWpKey = wpKey;
        this._cachedWpY = this.world.getTerrainInfo(this.waypoint.x, this.waypoint.z, false).height;
      }
      this.world.toLocal(this.waypoint.x, this._cachedWpY + 75, this.waypoint.z, this.wpBeacon.position);
      this.wpBeacon.visible = true;
    } else { this.wpBeacon.visible = false; }

    const myBoatMount = this.remoteBoatMount
      ? { ownerPeerId: this.remoteBoatMount.ownerPeerId, boatId: this.remoteBoatMount.boatId, bayIdx: this.remoteBoatMount.bayIdx, bx: this.remoteBoatMount.bx, bz: this.remoteBoatMount.bz, deckY: this.remoteBoatMount.deckY }
      : (localOwnBoatMount ? { ownerPeerId: this.network.peerId, boatId: localOwnBoatMount.boat.id, bayIdx: localOwnBoatMount.entry.bayIdx, bx: localOwnBoatMount.entry.x, bz: localOwnBoatMount.entry.z, deckY: localOwnBoatMount.boat.spec.deckY } : null);
    const rFracNet = (this.t72ReloadTimer > 0 && this.t72ReloadTotal > 0) ? Math.max(0, Math.min(1, 1.0 - this.t72ReloadTimer / this.t72ReloadTotal)) : 0;
    const footReloadNet = (this._gunReloadTimer > 0 && this._gunReloadTotal > 0) ? Math.max(0, Math.min(1, 1.0 - this._gunReloadTimer / this._gunReloadTotal)) : 0;
    const footBoltNet = (this._gunBoltTimer > 0 && this._gunBoltTotal > 0) ? Math.max(0, Math.min(1, 1.0 - this._gunBoltTimer / this._gunBoltTotal)) : 0;
    const forceCharNow = !!this._forceCharSync;
    if (this._forceCharSync) this._forceCharSync = false;
    this.network.broadcastPlayerState(dt, this.vehicle, this.playerFoot, this.onFoot, this.trailer, this.wipersOn, !!this.timedWork, this.btrTurretYaw, this.carriedByPeerId, forceCharNow, this.barrelHeat, this.p140RwsYaw, this.p140RwsPitch, this.btrAimPitch, this.autoBarrelHeat, this.boats ? this.boats.activeBoat : null, myBoatMount, {
      turretPopY: this.turretPopY, turretPopPitch: this.turretPopPitch, turretPopRoll: this.turretPopRoll,
      cookoff: this.cookoffJetTimer > 0, reloadFrac: rFracNet, ridingWithPeerId: this.ridingWithPeerId || null, ridingPlanePeerId: this.ridingPlanePeerId || null,
      charProfile: this.characterProfile || KK.DEFAULT_CHARACTER,
      eqWeapon: this.equippedWeaponId || null,
      footReloadFrac: footReloadNet,
      footBoltFrac: footBoltNet,
      footAiming: !!this.footAiming,
      footAimPitch: this.footAimPitch || 0,
      footEmote: (this.onFootEmoteTimer > 0 ? this.onFootEmote : null),
      parachuting: !!(this.playerParachute && this.playerParachute.active),
      chuteOpen: !!(this.playerParachute && this.playerParachute.deployed),
      wantedStars: this.wantedStars || 0,
      playerHp: this.playerHp !== undefined ? this.playerHp : 100,
      bounty: this.playerBounty || 0,
      playerDead: !!this.playerDead,
      knockRagdoll: !!this._knockRagdoll
    }, postPlaneNow, this.getLocalProfileSummary());
    const lerpF = 1.0 - Math.exp(-11.0 * dt);
    const nowLoopMs = performance.now();
    for (const rp of this.network.remotePlayers.values()) {
      // 1. True forward dead-reckoning (advances predicted target along vx/vz so remote cars NEVER rubberband!)
      if (rp._predX === undefined) { rp._predX = rp.tx; rp._predY = rp.ty; rp._predZ = rp.tz; }
      const rxAge = (nowLoopMs - (rp._rxTime || nowLoopMs)) * 0.001;
      if (rxAge < 0.35) {
        rp._predX += (rp.vx || 0) * dt;
        rp._predZ += (rp.vz || 0) * dt;
      }
      const dErrSq = (rp._predX - rp.gx) ** 2 + (rp._predZ - rp.gz) ** 2;
      if (dErrSq > 16000) {
        rp.gx = rp._predX; rp.gy = rp._predY; rp.gz = rp._predZ;
      } else {
        rp.gx += (rp.vx || 0) * dt + (rp._predX - rp.gx) * lerpF;
        rp.gy += (rp._predY - rp.gy) * lerpF;
        rp.gz += (rp.vz || 0) * dt + (rp._predZ - rp.gz) * lerpF;
      }
      let weldedQuat = null;

      // 2. ZERO-LAG 60 FPS LOCAL PARENT-LOCK: If this comrade's car is loaded on OUR trailer, glue it directly to our 60 FPS trailer deck!
      if (rp.carriedByPeerId === this.network.peerId && this.trailer) {
        const tq = this._tmpQ1.setFromEuler(this._tmpEuler.set(this.trailer.pitch || 0, this.trailer.yaw || 0, this.trailer.roll || 0, "YXZ"));
        const dOff = this._tmpRpOff.set(0, 1.18, -0.15).applyQuaternion(tq);
        rp.gx = this.trailer.pos.x + dOff.x;
        rp.gy = this.trailer.pos.y + dOff.y;
        rp.gz = this.trailer.pos.z + dOff.z;
        weldedQuat = tq;
      } else if (rp.boatMount && this.boats) {
        // ZERO-LAG 60 FPS DECK WELD: If this comrade's car is mounted on our boat OR another remote boat, weld it directly to its bay!
        const hostBoat = (rp.boatMount.ownerPeerId === this.network.peerId)
          ? this.boats.spawnedBoats.find((b) => b.id === rp.boatMount.boatId)
          : this.boats.remoteBoats.get(rp.boatMount.ownerPeerId);
        if (hostBoat) {
          const wP = this.boats.boatLocalToWorld(hostBoat, rp.boatMount.bx || 0, (rp.boatMount.deckY || hostBoat.spec.deckY) + 0.06, rp.boatMount.bz || 0);
          rp.gx = wP.x; rp.gy = wP.y; rp.gz = wP.z;
          weldedQuat = this._tmpQ1.setFromEuler(this._tmpEuler.set(hostBoat.pitch || 0, hostBoat.yaw || 0, hostBoat.roll || 0, "YXZ"));
        }
      }

      // v18.3 Count ALL seated passengers inside this remote car (including US if we are riding with them!)
      let rpPasCnt = (this.ridingWithPeerId === rp.peerId) ? 1 : 0;
      for (const otherP of this.network.remotePlayers.values()) {
        if (otherP.peerId !== rp.peerId && otherP.ridingWithPeerId === rp.peerId) rpPasCnt++;
      }
      const rpDistSq = (rp.gx - focusGx) ** 2 + (rp.gz - focusGz) ** 2;
      const rpVisibleNow = rpDistSq < 1440000; // Cull remote car mesh >1.2 km away for smooth MP FPS!
      if (rp.rig) {
        rp.rig.root.visible = rpVisibleNow;
        if (rpVisibleNow) {
          this.world.toLocal(rp.gx, rp.gy, rp.gz, rp.rig.root.position);
          const qCur = this._tmpQ2.set(rp.qx, rp.qy, rp.qz, rp.qw);
          if (weldedQuat) {
            qCur.copy(weldedQuat);
          } else {
            qCur.slerp(this._tmpQ1.set(rp.tqx, rp.tqy, rp.tqz, rp.tqw), lerpF);
          }
          rp.qx = qCur.x; rp.qy = qCur.y; rp.qz = qCur.z; rp.qw = qCur.w;
          rp.rig.root.quaternion.copy(qCur);
          rp.rig.baseColor.set(rp.paintColor || "#5b6d5b");
          if (rp.paintFinish && rp.rig.paintFinish !== rp.paintFinish && rp.rig.applyPaintFinish) {
            rp.rig.applyPaintFinish(rp.paintFinish);
          }
          rp.rig.updateVisuals(dt, {
          wheelOffsets: rp.wheelOffsets, wheelSpins: rp.wheelSpins, blownTires: rp.blownTires, steerAngle: rp.steerAngle,
          camberDeg: rp.camberDeg, toeDeg: 0, headlights: rp.headlights, glassHp: rp.glassHp !== undefined ? rp.glassHp : 100, lightbar: rp.lightbar, hasLightbar: rp.hasLightbar, headlightL: rp.headlightL, headlightR: rp.headlightR, wipersOn: rp.wipersOn, inCockpitCam: false, isEmpty: !!(rp.onFoot || rp.plane || rp.boat || rp.ridingWithPeerId || rp.ridingPlanePeerId), hasPassenger: rpPasCnt > 0, passengerCount: rpPasCnt, hasBtrTurret: !!rp.hasBtrTurret, turretYaw: rp.turretYaw || 0, gunPitch: rp.gunPitch || 0, rwsYaw: rp.rwsYaw !== undefined ? rp.rwsYaw : (rp.turretYaw || 0), rwsPitch: rp.rwsPitch || 0, autoBarrelHeat: rp.autoBarrelHeat || 0, t72Upgrades: { sturmKit: false }, isSchreckensfurst: rp.vehicleId === "pzkpfw_140a4",
          braking: rp.braking, reversing: false, hazards: false, hoodOpen: false,
          trackL: rp.trackL !== undefined ? rp.trackL : 100, trackR: rp.trackR !== undefined ? rp.trackR : 100, turretPopY: rp.turretPopY || 0, turretPopPitch: rp.turretPopPitch || 0, turretPopRoll: rp.turretPopRoll || 0, reloadFrac: rp.reloadFrac || 0, smokeLevel: (rp.smokeLevel && rp.smokeLevel > 0.15) ? rp.smokeLevel : 0, dirtLevel: rp.dirtLevel, snowLevel: rp.snowLevel || 0, backfireTimer: rp.backfireTimer,
          cargoTilt: 0, rideHeight: rp.rideHeight, thermalMode: this.thermalMode || 0, coolantTemp: rp.coolantTemp !== undefined ? rp.coolantTemp : 82, egtTemp: rp.egtTemp !== undefined ? rp.egtTemp : 320, barrelHeat: rp.barrelHeat || 0, speedKmh: Math.hypot(rp.vx || 0, rp.vz || 0) * 3.6
          });
        }
      }
      if (rp.cookoff && this.particles && Math.hypot(rp.gx - this.vehicle.pos.x, rp.gz - this.vehicle.pos.z) < 420) {
        this.particles.emitRGB(
          rp.gx + (Math.random() - 0.5) * 0.8, (rp.gy || 0) + 2.3, rp.gz + (Math.random() - 0.5) * 0.8,
          (Math.random() - 0.5) * 2.4, 11.0 + Math.random() * 6.0, (Math.random() - 0.5) * 2.4,
          1.0, 0.72, 0.18, 0.55, 1.5, 1.4
        );
      }
      if (this.remoteDustEnabled && !rp.onFoot && Math.hypot(rp.gx - this.vehicle.pos.x, rp.gz - this.vehicle.pos.z) < 260) {
        this.particles.emitRemoteWheelSpray(rp, this.world, this.weather.weather, dt);
      }
      if (rp.charProfile) {
        const sig = `${rp.charProfile.gender}|${rp.charProfile.faceId}|${rp.charProfile.shirtColor}|${rp.charProfile.pantsColor}|${rp.charProfile.shirtPattern || ""}|${rp.charProfile.pantsPattern || ""}|${rp.charProfile.hairColor}|${rp.charProfile.skinColor}|${rp.charProfile.height}|${rp.charProfile.width}`;
        if (rp._charSig !== sig) {
          rp._charSig = sig;
          if (rp.avatar) { this.scene.remove(rp.avatar); if (this._disposeObject3D) this._disposeObject3D(rp.avatar); }
          rp.avatar = KK.VehicleBuilder.buildHumanAvatar(rp.callsign, 0x3a86ff, rp.charProfile);
          this.scene.add(rp.avatar);
        }
      }
      if (rp.avatar) {
        const showStanding = !!(rp.onFoot && !rp.ridingWithPeerId && !rp.ridingPlanePeerId && !rp.plane && !rp.boat);
        rp.avatar.visible = showStanding;
        if (showStanding) {
          if (rp._visFootX === undefined) { rp._visFootX = rp.footX; rp._visFootY = rp.footY; rp._visFootZ = rp.footZ; rp._walkPhase = 0; }
          const prevFX = rp._visFootX, prevFZ = rp._visFootZ;
          const fLerp = Math.min(1, dt * 14);
          rp._visFootX += (rp.footX - rp._visFootX) * fLerp;
          rp._visFootY += (rp.footY - rp._visFootY) * fLerp;
          rp._visFootZ += (rp.footZ - rp._visFootZ) * fLerp;
          const moveSpd = Math.hypot(rp._visFootX - prevFX, rp._visFootZ - prevFZ) / Math.max(0.008, dt);
          const isRemMoving = moveSpd > 0.35 && !rp.parachuting;
          if (isRemMoving) rp._walkPhase = (rp._walkPhase || 0) + dt * Math.min(9.5, moveSpd) * 2.2;
          this.world.toLocal(rp._visFootX, rp._visFootY, rp._visFootZ, rp.avatar.position);
          const showRagPose = !!(rp.playerDead || rp.isRagdoll);
          if (showRagPose) {
            rp.avatar.rotation.set(Math.PI * 0.46, rp.footYaw, 0.22);
          } else {
            rp.avatar.rotation.set(0, rp.footYaw, 0);
          }
          if (rp.avatar.userData && rp.avatar.userData.animate) {
            rp.avatar.userData.animate(
              rp._walkPhase || 0,
              isRemMoving,
              false,
              !!rp.repairing,
              moveSpd > 5.4,
              rp.eqWeapon || null,
              {
                reloadFrac: rp.footReloadFrac || 0,
                boltFrac: rp.footBoltFrac || 0,
                isAiming: !!rp.footAiming,
                aimPitch: rp.footAimPitch || 0,
                parachuting: !!rp.parachuting,
                chuteOpen: !!rp.chuteOpen,
                emote: rp.footEmote || null,
                isDead: showRagPose
              }
            );
          }
        }
      }
      // v18.3 SOLID FRIEND CAR-TO-CAR COLLISION (Only when BOTH players are actually driving their cars!)
      if (!this.onFoot && !this.ridingWithPeerId && !this.ridingPlanePeerId && !postPlaneNow && !activeBoatNow && !this.carriedByPeerId && !rp.onFoot && !rp.plane && !rp.boat && !rp.carriedByPeerId && !this.remoteBoatMount && !rp.boatMount && this.vehicle) {
        const dxC = this.vehicle.pos.x - rp.gx;
        const dzC = this.vehicle.pos.z - rp.gz;
        const dyC = Math.abs(this.vehicle.pos.y - rp.gy);
        if (dyC < 3.2 && Math.abs(dxC) < 11 && Math.abs(dzC) < 11) {
          const rSpec = (KK.VEHICLES && KK.VEHICLES[rp.vehicleId]) ? KK.VEHICLES[rp.vehicleId] : { bodyWidth: 2.1, bodyLen: 4.6, massKg: 2000 };
          const mySp = this.vehicle.spec;
          const invQ = this._tmpQ1.set(rp.qx || 0, rp.qy || 0, rp.qz || 0, rp.qw || 1).normalize().invert();
          const relL = this._tmpRpRel.set(dxC, 0, dzC).applyQuaternion(invQ);
          const myR = Math.max(mySp.bodyWidth || 2.0, (mySp.bodyLen || 4.4) * 0.44) * 0.50;
          const rHW = (rSpec.bodyWidth || 2.1) * 0.50;
          const rHL = (rSpec.bodyLen || 4.6) * 0.48;
          const clampX = Math.max(-rHW, Math.min(rHW, relL.x));
          const clampZ = Math.max(-rHL, Math.min(rHL, relL.z));
          let ox = relL.x - clampX, oz = relL.z - clampZ;
          let d2 = ox * ox + oz * oz;
          if (d2 < myR * myR) {
            let nlx = 0, nlz = 1, pen = 0;
            if (d2 > 1e-4) {
              const d = Math.sqrt(d2);
              nlx = ox / d; nlz = oz / d; pen = myR - d;
            } else {
              const pxPen = rHW - Math.abs(relL.x), pzPen = rHL - Math.abs(relL.z);
              if (pxPen < pzPen) { nlx = relL.x >= 0 ? 1 : -1; nlz = 0; pen = pxPen + myR; }
              else { nlx = 0; nlz = relL.z >= 0 ? 1 : -1; pen = pzPen + myR; }
            }
            const qRem = this._tmpQ2.set(rp.qx || 0, rp.qy || 0, rp.qz || 0, rp.qw || 1).normalize();
            const nW = this._tmpRpNorm.set(nlx, 0, nlz).applyQuaternion(qRem).normalize();
            const myM = mySp.massKg || 2000, rM = rSpec.massKg || 2000;
            const myShare = Math.max(0.18, Math.min(0.88, rM / (myM + rM)));
            this.vehicle.pos.x += nW.x * pen * Math.max(0.65, myShare);
            this.vehicle.pos.z += nW.z * pen * Math.max(0.65, myShare);

            const rvx = this.vehicle.vel.x - (rp.vx || 0);
            const rvz = this.vehicle.vel.z - (rp.vz || 0);
            const vn = rvx * nW.x + rvz * nW.z;
            if (vn < 0) {
              const relSpd = -vn;
              const bounce = 1.32;
              this.vehicle.vel.x -= nW.x * vn * bounce * myShare;
              this.vehicle.vel.z -= nW.z * vn * bounce * myShare;
              const nowB = performance.now();
              if (relSpd > 2.2 && (!rp._carBumpCd || nowB > rp._carBumpCd)) {
                rp._carBumpCd = nowB + 180;
                if (this.audio && this.audio.playCrash) {
                  this.audio.playCrash(Math.min(1.0, 0.30 + relSpd * 0.065), "player", { isHeavy: (myM > 5500 || rM > 5500) });
                } else if (this.audio) {
                  this.audio.playImpact(Math.min(1.0, 0.25 + relSpd * 0.065));
                }
                if (this.network && this.network.sendCarBump) {
                  const pushMag = Math.min(28, relSpd * (1.0 - myShare) * 1.45);
                  this.network.sendCarBump(rp.peerId, -nW.x * pushMag, Math.min(2.2, pushMag * 0.08), -nW.z * pushMag, (Math.random() - 0.5) * 2.4);
                }
              }
            }
          }
        }
      }
      if (rp.trailer) {
        if (!rp.trailerRig || rp.trailerRig.spec.id !== rp.trailer.id) {
          if (rp.trailerRig) this.scene.remove(rp.trailerRig.root);
          rp.trailerRig = KK.TrailerBuilder.buildTrailer(rp.trailer.id);
          rp.trailerRig._lastCc = -1;
          this.scene.add(rp.trailerRig.root);
        }
        if (rp._trX === undefined) { rp._trX = rp.trailer.x; rp._trY = rp.trailer.y; rp._trZ = rp.trailer.z; rp._trYaw = rp.trailer.yaw || 0; }
        rp._trX += (rp.vx || 0) * dt * 0.65 + (rp.trailer.x - rp._trX) * lerpF;
        rp._trY += (rp.trailer.y - rp._trY) * lerpF;
        rp._trZ += (rp.vz || 0) * dt * 0.65 + (rp.trailer.z - rp._trZ) * lerpF;
        let dTrY = (rp.trailer.yaw || 0) - rp._trYaw;
        while (dTrY > Math.PI) dTrY -= Math.PI * 2; while (dTrY < -Math.PI) dTrY += Math.PI * 2;
        rp._trYaw += dTrY * lerpF;
        this.world.toLocal(rp._trX, rp._trY, rp._trZ, rp.trailerRig.root.position);
        rp.trailerRig.root.rotation.set(rp.trailer.p || 0, rp._trYaw, rp.trailer.r || 0, "YXZ");
        if (rp.trailerRig._lastCc !== rp.trailer.cc) {
          rp.trailerRig._lastCc = rp.trailer.cc;
          rp.trailerRig.setCargoVisual(rp.trailer.cc || 0, rp.trailer.ct || "logs", true);
        }
        const carSig = rp.trailer.car ? (rp.trailer.car.vid + "_" + rp.trailer.car.col) : "";
        if (rp.trailerRig._lastCarSig !== carSig) {
          rp.trailerRig._lastCarSig = carSig;
          rp.trailerRig.setCarriedCarVisual(rp.trailer.car || null);
        }
      } else if (rp.trailerRig) {
        this.scene.remove(rp.trailerRig.root);
        rp.trailerRig = null;
      }
    }

    this._ctxPromptAccum = (this._ctxPromptAccum || 0) + dt;
    if (this._ctxPromptAccum >= 0.10) { this._ctxPromptAccum = 0; this._updateContextPrompt(); }
    this._updateCamera(dt, focusLocal);

    // v19.2 3D-to-2D Tracking Radar HUD Box + Dynamic Ballistic Lead Pipper (Warplanes & ZSU-23-4 Shilka!)
    if (this.planes) {
      if (activePlaneNow && activePlaneNow.spec.military && !modalOpen) {
        this.planes.updateRadarHUD(this.camera, this, dt, "plane");
      } else if (isShilka && !modalOpen) {
        this.planes.updateRadarHUD(this.camera, this, dt, "shilka");
      } else if (this.onFoot && this.equippedWeaponId === "igla" && !modalOpen) {
        this.planes.updateRadarHUD(this.camera, this, dt, "manpads");
      } else {
        this.planes.hideRadarHUD();
      }
    }

    // Underwater Blue Screen Tint + Muffled Aquatic Audio + Dynamic Wind/Biome Ambience!
    const camGx = this.camera.position.x + this.world.originX;
    const camGz = this.camera.position.z + this.world.originZ;
    const waterSurfCam = this.world.getWaterSurfaceAt(camGx, camGz);
    const camUnderwater = (waterSurfCam > -5000 && this.camera.position.y < waterSurfCam + 0.08);
    const vehUnderwater = (!this.onFoot && !inBoatHelm && !isCarOnAnyBoat && !this.vehicle.spec.amphibious && this.vehicle.inWaterDepth > 1.35);
    const isUnderwater = camUnderwater || vehUnderwater;
    if (this.vehicle.spec.isTracked && this.vehicle.vState.upgrades.t72Snorkel && this.vehicle.inWaterDepth > 1.2 && Math.random() < 0.45) {
      this.particles.emitFrostOrSand(this.vehicle.pos.x, this.vehicle.pos.y + 1.8, this.vehicle.pos.z, true, 2);
    }

    const uwEl = this._elUnderwater || (this._elUnderwater = document.getElementById("underwater-overlay"));
    if (uwEl) {
      uwEl.classList.toggle("active", isUnderwater);
    }

    // Throttle heavy biome/river/environment audio evaluation to 15Hz (saves CPU on low-end PCs!)
    this._envAudioAccum = (this._envAudioAccum || 0) + dt;
    if (this._envAudioAccum >= 0.066) {
      const envDt = this._envAudioAccum;
      this._envAudioAccum = 0;
      const rcAud = this.world.getRiverChannel(focusGx, focusGz);
      this.audio.updateEnvironment(envDt, {
        underwater: isUnderwater,
        altitude: focusGy,
        speedKmh: this.vehicle.speedKmh,
        weather: this.weather.weather,
        isNight: this.weather.isNight,
        biomes: this.world.getBiomeWeights(focusGx, focusGz),
        riverDist: rcAud.seg ? rcAud.dist : 999,
        inSanctuary: this.fatApeFarm.isInsideSanctuary(focusGx, focusGz) || this.buttonsMesa.isInsideSanctuary(focusGx, focusGz),
        threatNear: this.cryptids.anyThreatNear,
        sandwormDist: this.cryptids.sandwormDist,
        sandwormActive: this.cryptids.sandwormActive,
        hurricaneIntensity: hEff ? (hEff.intensity || 0) : 0,
        inEye: !!(hEff && hEff.inEye),
        seaDread,
        hurricaneEffect: hEff
      });
    }
    // Rolling FPS monitor for weaker PCs: relax shadow stride automatically if sustained <25 FPS
    if (dt > 0.002) {
      this._fpsSmooth = this._fpsSmooth * 0.94 + (1.0 / dt) * 0.06;
      if (!this._autoPerfApplied && this._fpsSmooth < 25) {
        this._lowFpsSec = (this._lowFpsSec || 0) + dt;
        if (this._lowFpsSec > 5.0) {
          this._autoPerfApplied = true;
          this._shadowStride = Math.max(this._shadowStride || 3, 6);
          if (this.renderer && this.renderer.getPixelRatio() > 0.85) {
            this.renderer.setPixelRatio(0.85);
          }
        }
      } else {
        this._lowFpsSec = Math.max(0, (this._lowFpsSec || 0) - dt * 0.5);
      }
    }

    if (!this.perfOpts || this.perfOpts.weatherFx !== false) {
      this.ui.updateWindshieldOverlay(dt, this);
    }
    this._hudAccum += dt;
    if (this._hudAccum >= 0.05) { this._hudAccum = 0; this.ui.updateHUD(this); }
    // Honor _shadowStride so low/med/auto-perf presets genuinely save GPU shadow-pass cost!
    const skipHighAltShadow = !!(postPlaneNow && (postPlaneNow.agl || 0) > 95);
    if (this.renderer.shadowMap.enabled && !skipHighAltShadow) {
      const stride = Math.max(1, this._shadowStride || 1);
      this._shadowFrame = (this._shadowFrame + 1) % stride;
      if (stride <= 1 || this._shadowFrame === 0) {
        this.renderer.shadowMap.needsUpdate = true;
      }
    }
    if (!this._contextLost) {
      this.renderer.render(this.scene, this.camera);
    }
    if (this._perfHudVisible) {
      this._perfHudAccum = (this._perfHudAccum || 0) + dt;
      if (this._perfHudAccum >= 0.25) {
        this._perfHudAccum = 0;
        const el = document.getElementById("kk-perf-hud");
        if (el && this.renderer && this.renderer.info) {
          const ri = this.renderer.info;
          const fps = Math.round(this._fpsSmooth || 60);
          const ms = (dt * 1000).toFixed(1);
          el.textContent =
            `FPS: ${fps} (${ms}ms) | Preset: ${(this.gfxPreset || "high").toUpperCase()}\n` +
            `Draws: ${ri.render.calls} | Tris: ${(ri.render.triangles / 1000).toFixed(1)}k\n` +
            `Geos: ${ri.memory.geometries} | Tex: ${ri.memory.textures} | DPR: ${this.renderer.getPixelRatio().toFixed(2)}`;
        }
      }
    }
    if (this.pendingScreenshot) {
      this.pendingScreenshot = false;
      try {
        const outCv = document.createElement("canvas");
        outCv.width = this.canvas.width;
        outCv.height = this.canvas.height;
        const ctx2 = outCv.getContext("2d");
        ctx2.drawImage(this.canvas, 0, 0);

        // Stamp clean version watermark in bottom-right corner of every screenshot!
        const verStr = `KRASNO-KAMENKA OBLAST • ${KK.VERSION || "v28.0"}`;
        const fontSize = Math.max(14, Math.round(outCv.height * 0.020));
        ctx2.font = `bold ${fontSize}px monospace`;
        const padX = Math.round(fontSize * 0.72);
        const padY = Math.round(fontSize * 0.42);
        const tw = ctx2.measureText(verStr).width;
        const boxW = tw + padX * 2;
        const boxH = fontSize + padY * 2;
        const margin = Math.max(14, Math.round(outCv.height * 0.022));
        const bx = outCv.width - boxW - margin;
        const by = outCv.height - boxH - margin;

        ctx2.fillStyle = "rgba(8, 13, 20, 0.72)";
        ctx2.fillRect(bx, by, boxW, boxH);
        ctx2.strokeStyle = "rgba(255, 190, 60, 0.65)";
        ctx2.lineWidth = Math.max(1.5, fontSize * 0.09);
        ctx2.strokeRect(bx, by, boxW, boxH);
        ctx2.fillStyle = "#eef6ff";
        ctx2.textAlign = "right";
        ctx2.textBaseline = "middle";
        ctx2.fillText(verStr, bx + boxW - padX, by + boxH * 0.52);

        const dataUrl = outCv.toDataURL("image/png");
        const a = document.createElement("a");
        const ts = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
        a.href = dataUrl;
        a.download = `krasno_kamenka_${KK.VERSION || "v28.0"}_${ts}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        if (!this.photoMode) this.ui.toast(`Screenshot saved (${KK.VERSION || "v28.0"})!`);
      } catch (err) {
        this.ui.toast("Screenshot failed: " + err.message, true);
      }
    }
  }

  _updateContextPrompt() {
    const el = this._elContextPrompt || (this._elContextPrompt = document.getElementById("context-prompt"));
    if (!el) return;
    const deckBar = this._elDeckBar || (this._elDeckBar = document.getElementById("boat-deck-bar"));
    const setDeckBar = (sig, html) => {
      if (!deckBar) return;
      if (!sig) {
        if (this._lastDeckBarSig !== "") { this._lastDeckBarSig = ""; deckBar.classList.add("hidden"); deckBar.innerHTML = ""; }
        return;
      }
      if (sig !== this._lastDeckBarSig) {
        this._lastDeckBarSig = sig;
        deckBar.innerHTML = html;
        deckBar.classList.remove("hidden");
      }
    };
    this._updatePlaneControlsCard();
    let prompt = "";
    const ejectArmedNow = !!(this._planeEjectConfirmUntil && performance.now() < this._planeEjectConfirmUntil);
    if (this.planes && this.planes.activePlane) {
      if (ejectArmedNow) {
        const warnTxt = "⚠ EJECT ARMED — PRESS [F] AGAIN TO BAIL OUT!";
        if (this._lastCtxPromptTxt !== warnTxt) { this._lastCtxPromptTxt = warnTxt; el.textContent = warnTxt; }
        el.classList.remove("hidden");
      } else {
        this._lastCtxPromptTxt = "";
        el.classList.add("hidden");
      }
      return;
    }
    if (this.ridingPlanePeerId && this.planes && this.planes.remotePlanes.has(this.ridingPlanePeerId)) {
      if (ejectArmedNow) {
        const warnTxt = "⚠ BAILOUT ARMED — PRESS [F] AGAIN TO SKYDIVE!";
        if (this._lastCtxPromptTxt !== warnTxt) { this._lastCtxPromptTxt = warnTxt; el.textContent = warnTxt; }
        el.classList.remove("hidden");
      } else {
        this._lastCtxPromptTxt = "";
        el.classList.add("hidden");
      }
      return;
    }
    if (this.onFoot && this.playerParachute && this.playerParachute.active) {
      const pTxt = this.playerParachute.deployed
        ? "🪂 Canopy OPEN • [WASD] Steer • [S] Flare • [SPACE] Cutaway / Fast-Fall"
        : "💨 FREEFALL DIVE • [WASD] Steer • [SPACE] Open Parachute";
      if (this._lastCtxPromptTxt !== pTxt) { this._lastCtxPromptTxt = pTxt; el.textContent = pTxt; }
      el.classList.remove("hidden");
      return;
    }
    if (this.planes) {
      const pxA = this.onFoot ? this.playerFoot.x : this.vehicle.pos.x;
      const pyA = this.onFoot ? this.playerFoot.y : this.vehicle.pos.y;
      const pzA = this.onFoot ? this.playerFoot.z : this.vehicle.pos.z;
      const npPl = this.planes.findNearbyPlane(pxA, pzA, 20);
      if (npPl) {
        el.textContent = `[F] Board & Fly ${npPl.plane.spec.name}`;
        el.classList.remove("hidden");
        return;
      }
      if (this.onFoot && this.planes.findNearbyRemotePlane) {
        const nRpPl = this.planes.findNearbyRemotePlane(pxA, pyA, pzA, 26);
        if (nRpPl) {
          el.textContent = `[Shift+V] Board ${nRpPl.entry.callsign}'s ${nRpPl.spec.name} as Passenger (${nRpPl.spec.passengerSeats} Seats)`;
          el.classList.remove("hidden");
          return;
        }
      }
      // #10 Strictly inside the glowing square hangar pad!
      const nStrip = this.planes.findNearbyAirstrip(pxA, pzA, 20, true);
      if (nStrip) {
        el.textContent = `[F] Open ${nStrip.strip.name} Hangar`;
        el.classList.remove("hidden");
        return;
      }
    }
    if (this.boats && this.boats.activeBoat) {
      const b = this.boats.activeBoat;
      const hasDeck = (b.spec.maxPayloadKg || 0) > 0;
      const mounted = !!this.boats.getLocalMountedEntry(b);
      const ancTxt = b.anchored ? "[SPACE] Lift/Weigh" : "[SPACE] Anchor/Dump";
      const deckTxt = hasDeck ? ` • [U] ${b.deckLocked ? "Unlock Deck" : "Lock Deck"} • [V] ${mounted ? "Unload Car" : "Load Car"}` : "";
      const walkTxt = b.spec.walkBounds ? " • [E] Walk Deck" : " • [E] Disembark";
      const lkBtn = hasDeck ? `<button class="btn ${b.deckLocked ? 'warn' : 'primary'}" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('toggle_lock')">${b.deckLocked ? '⬇ OPEN RAMP [U]' : '⬆ CLOSE RAMP [U]'}</button>` : '';
      const exBtn = `<button class="btn" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('toggle_helm')">🚶 EXIT HELM [SPACE]</button>`;
      setDeckBar(`helm_${b.id}_${b.deckLocked}`, lkBtn + exBtn);
      el.textContent = `⚓ ${b.spec.name} • [WASD] Drive • [P] Anchor • [U] Ramp • [L/K] Lights • [C] Cam • [SPACE] Exit Helm`;
      el.classList.remove("hidden");
      return;
    }
    if (this.walkingOnBoat && this.onFoot) {
      const wb = this.walkingOnBoat;
      const dCar = Math.hypot(this.playerFoot.x - this.vehicle.pos.x, this.playerFoot.z - this.vehicle.pos.z);
      const helmBtn = `<button class="btn primary" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('toggle_helm')">⚓ DRIVE SHIP [SPACE]</button>`;
      const carBtn = (dCar < 36) ? `<button class="btn accent" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('board_car')">🚗 GET IN CAR [F]</button>` : '';
      const rBtn = (wb.boat.spec && wb.boat.spec.maxPayloadKg > 0) ? `<button class="btn" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('toggle_lock')">${wb.boat.deckLocked ? '⬇ OPEN RAMP [U]' : '⬆ CLOSE RAMP [U]'}</button>` : '';
      setDeckBar(`walk_${wb.boat.id}_${wb.boat.deckLocked}_${dCar < 36}`, helmBtn + carBtn + rBtn);
      el.textContent = `🚶 On ${wb.boat.spec.name} Deck • [SPACE] Drive Ship • [F] Get in Car • [U] Ramp`;
      el.classList.remove("hidden");
      return;
    }
    if (this.boats) {
      const ownM = !this.onFoot ? this.boats.findLocalMountedBoat() : null;
      if (ownM) {
        const startBtn = `<button class="btn accent" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('toggle_ignition')">🔑 START ENGINE [I] (Unlock &amp; Go)</button>`;
        const outBtn   = `<button class="btn primary" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('step_deck')">🚶 STEP OUT [F]</button>`;
        setDeckBar(`ownm_${ownM.boat.id}_${ownM.boat.deckLocked}`, startBtn + outBtn);
        el.textContent = `🔒 CAR LOCKED in [${ownM.entry.label}] • [F] Step Out • [I] Start Engine to Unlock`;
        el.classList.remove("hidden");
        return;
      }
      if (!this.onFoot && !this.remoteBoatMount) {
        const underNow = this.boats.findBoatUnderPoint(this.vehicle.pos.x, this.vehicle.pos.z, true);
        if (underNow && underNow.boat) {
          const lockBtn = `<button class="btn accent" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('toggle_ignition')">🔑 ENGINE OFF [I] (Auto-Lock to Bay)</button>`;
          const outBtn  = `<button class="btn" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('step_deck')">🚶 STEP OUT [F]</button>`;
          setDeckBar(`park_${underNow.boat.id}`, lockBtn + outBtn);
          el.textContent = `⚓ ON ${underNow.boat.spec.name} DECK • Turn OFF Ignition [I] to Auto-Lock Car!`;
          el.classList.remove("hidden");
          return;
        }
      }
      if (!this.onFoot && this.remoteBoatMount) {
        const startBtn = `<button class="btn accent" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('toggle_ignition')">🔑 START ENGINE [I] (Unlock &amp; Go)</button>`;
        const outBtn   = `<button class="btn primary" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('step_deck')">🚶 STEP OUT [F]</button>`;
        setDeckBar(`remm_locked`, startBtn + outBtn);
        el.textContent = `🔒 CAR LOCKED on Ship • [F] Step Out • [I] Start Engine to Unlock`;
        el.classList.remove("hidden");
        return;
      }
      setDeckBar("", "");
      const pxC = this.onFoot ? this.playerFoot.x : this.vehicle.pos.x;
      const pzC = this.onFoot ? this.playerFoot.z : this.vehicle.pos.z;
      const nb = this.boats.findNearbyBoat(pxC, pzC, 34, true);
      if (nb) {
        el.textContent = nb.isRemote
          ? (this.onFoot ? `[F] Climb Aboard ${nb.boat.spec.name}` : `[F] Load ${this.vehicle.spec.name} onto ${nb.boat.spec.name}`)
          : `[F] Board Helm of ${nb.boat.spec.name}`;
        el.classList.remove("hidden");
        return;
      }
      const np = this.boats.findNearbyPort(pxC, pzC, 48);
      if (np) {
        el.textContent = `[F] Open ${np.port.name} — Unlock & Summon Boats`;
        el.classList.remove("hidden");
        return;
      }
    }
    if (this.onFoot) {
      if (this.playerFoot.carryingCrate) {
        prompt = Math.hypot(this.playerFoot.x - this.vehicle.pos.x, this.playerFoot.z - this.vehicle.pos.z) < 5.5
          ? "[F] Load Crate into Flatbed" : "[E] Drop Crate on Ground";
      } else {
        const nearC = this.entities.findNearestCrate(this.playerFoot.x, this.playerFoot.z, 3.2);
        const atEngineBay = this._isAtEngineBay(this.playerFoot.x, this.playerFoot.z, this.vehicle);
        const dTruck = Math.hypot(this.playerFoot.x - this.vehicle.pos.x, this.playerFoot.z - this.vehicle.pos.z);
        const bIdxP = this.findNearbyBlownWheel(this.playerFoot.x, this.playerFoot.z, 2.7);
        const supFP = this.findNearbySupportTrailer(this.playerFoot.x, this.playerFoot.z, 9.5);
        const nearFrCar = this.findNearbyRemoteCar(this.playerFoot.x, this.playerFoot.z, 6.8);
        if (this.ridingWithPeerId) prompt = "[F] Hop Out of Friend's Car  |  [4] Throw Road Flare";
        else if (this.fatApeFarm && this.fatApeFarm.isNearFatApe(this.playerFoot.x, this.playerFoot.z)) prompt = "[E] Ask Fat Ape to Fix Your Car (FREE!)";
        else if (this.fatApeFarm && this.fatApeFarm.isNearLamboTractor(this.playerFoot.x, this.playerFoot.z)) prompt = "[F] Hop Into Fat Ape's Lamborghini Tractor!";
        else if (this.captainSlowBar && this.captainSlowBar.isNearParkedSandero(this.playerFoot.x, this.playerFoot.z)) prompt = "[F] Steal Captain Slow's Dacia Sandero!";
        else if (this.captainSlowBar && this.captainSlowBar.isNearPubDock(this.playerFoot.x, this.playerFoot.z)) prompt = "[F] Talk to Captain Slow / Deliver Beer Kegs!";
        else if (this.buttonsMesa && this.buttonsMesa.isNearButtons(this.playerFoot.x, this.playerFoot.z)) prompt = "[F] Talk to Buttons (BTR-80 KPVT Rearm!)";
        else if (this.milCamp && this.milCamp.isNearCamp(this.playerFoot.x, this.playerFoot.z)) prompt = "[F] Inspect Broken T-72B Relic & Claim Stash!";
        else if (this.bm21Camp && this.bm21Camp.isNearCamp(this.playerFoot.x, this.playerFoot.z)) prompt = "[F] Inspect Broken BM-21 Grad Relic & Claim Stash!";
        else if (this.shilkaCamp && this.shilkaCamp.isNearCamp(this.playerFoot.x, this.playerFoot.z)) prompt = "[F] Inspect Broken ZSU-23-4 Shilka Relic & Claim Stash!";
        else if (this.findNearbyRemoteBlownWheel(this.playerFoot.x, this.playerFoot.z, 3.1)) {
          const rf = this.findNearbyRemoteBlownWheel(this.playerFoot.x, this.playerFoot.z, 3.1);
          prompt = `[F] Co-op Swap ${rf.rp.callsign}'s Blown ${rf.label} Tire (5s)!`;
        } else if (bIdxP >= 0) prompt = `[F] Swap Blown ${this.vehicle.spec.wheels[bIdxP].id} Tire with Spare (${this.vehicle.vState.spareTires || 0} left)`;
        else if (supFP) prompt = `[F] FULL REFUEL, TIRE SWAP & REPAIR AT ${supFP.owner} SUPPORT TRAILER!`;
        else if (nearC) prompt = "[F] Pick Up Loose Cargo Crate";
        else if (atEngineBay) prompt = this.vehicle.spec.rearEngine ? "[F] Rear Engine Repair" : "[F] Hood Field Repair";
        else if (dTruck < 6.5 && nearFrCar) prompt = `[F] Enter Your Rig  •  [Shift+V] Ride Shotgun with ${nearFrCar.callsign}`;
        else if (dTruck < 6.5) prompt = "[F] Enter Your Rig  •  [T] Hook Winch";
        else if (nearFrCar) prompt = `[Shift+V] Ride Shotgun with ${nearFrCar.callsign}${nearFrCar.onFoot ? "  •  [F] Co-op Pit Crew" : ""}`;
      }
      const nearLmF = this.world.getNearbyLandmark(this.playerFoot.x, this.playerFoot.z);
      if (!prompt && nearLmF && !this.claimedLandmarks[nearLmF.landmark.id]) {
        prompt = `[E] CLAIM $${nearLmF.landmark.rewardCash.toLocaleString()} STASH AT ${nearLmF.landmark.name.toUpperCase()}!`;
      }
      if (!prompt) {
        const nearTownF = this.world.getNearbyTownInteraction(this.playerFoot.x, this.playerFoot.z);
        if (nearTownF) {
          if (nearTownF.type === "armory") prompt = this.equippedWeaponId
            ? `🔫 [F] Gun Shop (${nearTownF.town.name}) • [H] Hold Up Vault (3★)`
            : `🔫 [F] Open Gun Shop & Armory (${nearTownF.town.name})`;
          else if (nearTownF.type === "motel") {
            const tod = this.weather ? this.weather.timeOfDay : 12;
            const canSleep = (tod >= 19.0 || tod < 5.5);
            prompt = canSleep
              ? `🛏️ [F] Rent Room & Sleep at ${nearTownF.town.name} Motel ($70 — Full HP + Partial Armor)`
              : `☀️ ${nearTownF.town.name} Motel — Too bright to sleep (Open 19:00–05:30)`;
          }
          else if (nearTownF.type === "garage") prompt = `[F] Open Garage (${nearTownF.town.name})`;
          else if (nearTownF.type === "dock") prompt = `[F] or [J] Open Delivery Contracts (${nearTownF.town.name})`;
        }
      }
    } else {
      const nearGasP = this.gasStations ? this.gasStations.getNearbyStation(this.vehicle.pos.x, this.vehicle.pos.z, 11.5) : null;
      if (nearGasP) prompt = nearGasP.outageTimer > 0 ? `AZS GAS STATION DESTROYED (OFFLINE ${Math.ceil(nearGasP.outageTimer)}s)` : `[F] Refuel at ${nearGasP.townName} AZS Gas Station`;
      if (!prompt && this.world && this.world.tropikaWarungs) {
        for (const wr of this.world.tropikaWarungs) {
          if (Math.hypot(this.vehicle.pos.x - wr.x, this.vehicle.pos.z - wr.z) < 13.5) {
            prompt = `[F] Pit Stop at ${wr.name} (Fuel Top-Up + Volcanic Mud Wash + Local Radio)`;
            break;
          }
        }
      }
      const nearLm = this.world.getNearbyLandmark(this.vehicle.pos.x, this.vehicle.pos.z);
      if (nearLm && !this.claimedLandmarks[nearLm.landmark.id]) {
        prompt = `[E] CLAIM $${nearLm.landmark.rewardCash.toLocaleString()} STASH AT ${nearLm.landmark.name.toUpperCase()}!`;
      }
      const near = this.world.getNearbyTownInteraction(this.vehicle.pos.x, this.vehicle.pos.z);
      if (near) {
        if (near.type === "armory") prompt = `🔫 [F] Open Gun Shop & Armory (${near.town.name})`;
        else if (near.type === "motel") {
          const tod = this.weather ? this.weather.timeOfDay : 12;
          const canSleep = (tod >= 19.0 || tod < 5.5);
          prompt = canSleep
            ? `🛏️ [F] Rent Room & Sleep at ${near.town.name} Motel ($70 — Full HP + Partial Armor)`
            : `☀️ ${near.town.name} Motel — Too bright to sleep (Open 19:00–05:30)`;
        }
        else if (near.type === "garage") prompt = `[F] Open Garage (${near.town.name})`;
        else if (near.type === "dock") {
          const loadedCntP = this.vehicle.cargoCount + (this.trailer && this.trailer.hitched ? this.trailer.cargoCount : 0);
          if (this.activeContract && !this.activeContract.pickedUp && near.town.id === this.activeContract.fromTown) {
            prompt = `[F] LOAD CONTRACT CARGO AT ${near.town.name.toUpperCase()} DOCK!`;
          } else if (this.activeContract && this.activeContract.pickedUp && !this.activeContract.toBar && near.town.id === this.activeContract.toTown && loadedCntP > 0) {
            prompt = `[F] COMPLETE DELIVERY AT ${near.town.name.toUpperCase()} DOCK!`;
          } else {
            prompt = `[F] or [J] Open Delivery Contracts (${near.town.name})`;
          }
        }
      }
    }
    if (prompt) { el.textContent = prompt; el.classList.remove("hidden"); } else { el.classList.add("hidden"); }
  }

  _updatePlaneControlsCard() {
    const card = this._elPlaneCard || (this._elPlaneCard = document.getElementById("plane-controls-card"));
    if (!card) return;
    const ap = this.planes ? this.planes.activePlane : null;
    const rp = (!ap && this.ridingPlanePeerId && this.planes && this.planes.remotePlanes.has(this.ridingPlanePeerId))
      ? this.planes.remotePlanes.get(this.ridingPlanePeerId) : null;
    if ((!ap && !rp) || this.ui.activeModal || this.photoMode) {
      if (this._lastPlaneCardSig !== "hidden") {
        this._lastPlaneCardSig = "hidden";
        card.classList.add("hidden");
      }
      return;
    }
    const armed = !!(this._planeEjectConfirmUntil && performance.now() < this._planeEjectConfirmUntil);
    const col = !!this._planeCardCollapsed;
    const sig = ap
      ? `P|${ap.id}|${ap.spec.military ? 1 : 0}|${ap.spec.vtol ? 1 : 0}|${col ? 1 : 0}|${armed ? 1 : 0}`
      : `R|${rp.id}|${rp.callsign}|${col ? 1 : 0}|${armed ? 1 : 0}`;
    if (sig === this._lastPlaneCardSig) return;
    this._lastPlaneCardSig = sig;
    card.classList.remove("hidden");
    card.classList.toggle("collapsed", col);
    card.classList.toggle("eject-armed", armed);

    if (ap) {
      if (col) {
        card.innerHTML = `<div class="pcc-hdr"><span class="pcc-title">✈ ${ap.spec.name}</span><span class="pcc-hint">[H] Controls • [F×2] Air Eject</span></div>${armed ? '<div class="pcc-eject-banner">⚠ PRESS [F] AGAIN TO EJECT!</div>' : ''}`;
        return;
      }
      const combatSec = ap.spec.military ? `
        <div class="pcc-sec">
          <div class="pcc-sec-lbl">WEAPONS &amp; COUNTERMEASURES</div>
          <div class="pcc-grid">
            <div class="pcc-row"><span class="pcc-k">LMB</span> Fire Wpn</div>
            <div class="pcc-row"><span class="pcc-k">1/2/3</span> Gun/AAM/AGM</div>
            <div class="pcc-row"><span class="pcc-k">SHIFT</span> Radar Lock</div>
            <div class="pcc-row"><span class="pcc-k">B</span> 10x Flares</div>
          </div>
        </div>` : "";
      const vtolRow = ap.spec.vtol ? `<div class="pcc-row"><span class="pcc-k">V</span> VTOL Hover</div>` : `<div class="pcc-row"><span class="pcc-k">2×RMB</span> Center Cam</div>`;
      card.innerHTML = `
        <div class="pcc-hdr"><span class="pcc-title">✈ ${ap.spec.name}</span><span class="pcc-hint">[H] Hide</span></div>
        <div class="pcc-sec">
          <div class="pcc-sec-lbl">FLIGHT CONTROLS</div>
          <div class="pcc-grid">
            <div class="pcc-row"><span class="pcc-k">W/S</span> Throttle</div>
            <div class="pcc-row"><span class="pcc-k">↑/↓</span> Pitch</div>
            <div class="pcc-row"><span class="pcc-k">←/→</span> Roll</div>
            <div class="pcc-row"><span class="pcc-k">A/D</span> Rudder</div>
            <div class="pcc-row"><span class="pcc-k">SPC</span> Airbrake</div>
            <div class="pcc-row"><span class="pcc-k">C</span> Camera</div>
          </div>
        </div>
        <div class="pcc-sec">
          <div class="pcc-sec-lbl">AIRCRAFT SYSTEMS</div>
          <div class="pcc-grid">
            <div class="pcc-row"><span class="pcc-k">G</span> Gear</div>
            <div class="pcc-row"><span class="pcc-k">L</span> Lights</div>
            <div class="pcc-row"><span class="pcc-k">,</span> Smoke</div>
            <div class="pcc-row"><span class="pcc-k">X</span> X-Ray</div>
            ${vtolRow}
            <div class="pcc-row"><span class="pcc-k warn">F×2</span> Air Eject</div>
          </div>
        </div>
        ${combatSec}
        ${armed ? '<div class="pcc-eject-banner">⚠ PRESS [F] AGAIN TO EJECT!</div>' : ""}`;
    } else {
      const spR = KK.PLANES && KK.PLANES[rp.id];
      const pName = spR ? spR.name : "Aircraft";
      if (col) {
        card.innerHTML = `<div class="pcc-hdr"><span class="pcc-title">✈ PASSENGER (${rp.callsign})</span><span class="pcc-hint">[H] Controls</span></div>${armed ? '<div class="pcc-eject-banner">⚠ PRESS [F] AGAIN TO BAIL OUT!</div>' : ''}`;
        return;
      }
      card.innerHTML = `
        <div class="pcc-hdr"><span class="pcc-title">✈ ${pName} (${rp.callsign})</span><span class="pcc-hint">[H] Hide</span></div>
        <div class="pcc-sec">
          <div class="pcc-grid">
            <div class="pcc-row"><span class="pcc-k">MOUSE</span> Orbit View</div>
            <div class="pcc-row"><span class="pcc-k">C</span> Cabin / Chase</div>
            <div class="pcc-row"><span class="pcc-k">F</span> Exit (Ground)</div>
            <div class="pcc-row"><span class="pcc-k warn">F×2</span> Air Skydive</div>
          </div>
        </div>
        ${armed ? '<div class="pcc-eject-banner">⚠ PRESS [F] AGAIN TO BAIL OUT!</div>' : ""}`;
    }
  }

  _updateCamera(dt, focusLocal) {
    // 0. v19.4 ZERO-JITTER AVIATION CAMERA MODES (Pilot OR Multiplayer Passenger aboard a friend's plane!)
    const camPlaneObj = (this.planes && this.planes.activePlane)
      ? this.planes.activePlane
      : ((this.ridingPlanePeerId && this.planes && this.planes.remotePlanes.has(this.ridingPlanePeerId)) ? this.planes.remotePlanes.get(this.ridingPlanePeerId) : null);
    if (camPlaneObj) {
      const retP = this._elAimReticle || (this._elAimReticle = document.getElementById("aim-reticle"));
      if (retP && !retP.classList.contains("hidden")) retP.classList.add("hidden");
      const ap = camPlaneObj;
      const isPassOnly = !(this.planes && this.planes.activePlane === ap);
      // Anchor directly to exact rendered mesh position THIS frame (eliminates 1-frame high-speed Mach 1 jitter!)
      const px = ap.mesh ? ap.mesh.position.x : focusLocal.x;
      const py = ap.mesh ? ap.mesh.position.y : focusLocal.y;
      const pz = ap.mesh ? ap.mesh.position.z : focusLocal.z;
      const qP = ap.quat ? this._tmpQ1.copy(ap.quat) : this._tmpQ1.setFromEuler(this._tmpEuler.set(ap.pitch || 0, ap.yaw || 0, ap.roll || 0, "YXZ"));
      const fwdP = this._tmpCamFwd.set(0, 0, 1).applyQuaternion(qP).normalize();
      const upP  = this._tmpCamRight.set(0, 1, 0).applyQuaternion(qP).normalize();
      const spdKmhNow = ap.speedKmh || (Math.hypot(ap.vx || 0, ap.vy || 0, ap.vz || 0) * 3.6);
      const spdBoost = Math.min(20, Math.max(0, (spdKmhNow - 240) / 42));
      const targetFov = (!isPassOnly && this.planeCamMode === 1 ? 72 : 62) + spdBoost;
      if (Math.abs(this.camera.fov - targetFov) > 0.15) {
        this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 10);
        this.camera.updateProjectionMatrix();
      }
      const activeModeP = isPassOnly ? (this.passengerPlaneCamMode || 0) : this.planeCamMode;
      if (activeModeP === 1) {
        // v21.2 Detailed Pilot Cockpit View w/ FIXED Natural Mouse Head-Look inside recessed canopy!
        const eyeDef = (ap.mesh && ap.mesh.userData && ap.mesh.userData.cockpitEye) || null;
        const cX = eyeDef ? eyeDef.x : ((ap.id === "su34" || ap.id === "sokol700") ? 0.44 : 0);
        const cY = eyeDef ? eyeDef.y : 1.48;
        const cZ = eyeDef ? eyeDef.z : 4.25;
        // Clamp head-look comfortably inside cockpit (up to ±135° shoulder-check & pitch down to see joystick/throttle/radar!)
        this.camOrbitYaw = Math.max(-2.35, Math.min(2.35, this.camOrbitYaw));
        this.camOrbitPitch = Math.max(-0.82, Math.min(0.95, this.camOrbitPitch));
        const eyeOff = this._tmpLocalAim.set(cX, cY, cZ).applyQuaternion(qP);
        this.camera.position.set(px + eyeOff.x, py + eyeOff.y, pz + eyeOff.z);
        this.camera.up.copy(upP);
        // Plane local +X is LEFT, -X is RIGHT, +Z is FORWARD: mouse left (camOrbitYaw > 0) -> +Math.sin -> looks LEFT!
        const lookLocal = this._tmpLookLocal.set(
          Math.sin(this.camOrbitYaw) * Math.cos(this.camOrbitPitch),
          -Math.sin(this.camOrbitPitch),
          Math.cos(this.camOrbitYaw) * Math.cos(this.camOrbitPitch)
        ).applyQuaternion(qP);
        this.camera.lookAt(
          this.camera.position.x + lookLocal.x * 80,
          this.camera.position.y + lookLocal.y * 80,
          this.camera.position.z + lookLocal.z * 80
        );
      } else {
        // Smooth quaternion-derived chase direction (ZERO jitter at 1,400 km/h & ZERO yaw-flip during 360° loops!)
        if (!this._planeChaseFwd) this._planeChaseFwd = fwdP.clone();
        const followAlpha = 1.0 - Math.exp(-8.0 * dt);
        this._planeChaseFwd.lerp(fwdP, followAlpha).normalize();
        const horizLen = Math.hypot(this._planeChaseFwd.x, this._planeChaseFwd.z);
        const baseYaw = horizLen > 0.08 ? Math.atan2(this._planeChaseFwd.x, this._planeChaseFwd.z) : (this._lastSmoothPlaneYaw || 0);
        this._lastSmoothPlaneYaw = baseYaw;
        const basePitch = -Math.asin(Math.max(-0.82, Math.min(0.82, this._planeChaseFwd.y))) * 0.45;

        this.camera.up.set(0, 1, 0);
        const dist = (activeModeP === 2 ? 22 : (activeModeP === 3 ? 34 : 26)) * this.camZoom;
        const yawC = baseYaw + this.camOrbitYaw + (activeModeP === 2 ? 0.55 : 0);
        const elevC = Math.max(-1.25, Math.min(1.32, (activeModeP === 3 ? -0.18 : 0.16) + basePitch + this.camOrbitPitch));
        const horiz = Math.cos(elevC) * dist;
        let cx = px - Math.sin(yawC) * horiz;
        let cy = py + (activeModeP === 3 ? -1.8 : 3.2) + Math.sin(elevC) * dist;
        let cz = pz - Math.cos(yawC) * horiz;
        const gY = this.world.getTerrainInfo(cx + this.world.originX, cz + this.world.originZ, false).height + 1.2;
        if (cy < gY) cy = gY;
        this.camera.position.set(cx, cy, cz);
        this.camera.lookAt(px, py + 1.1, pz);
      }
      return;
    }

    if (this.boats && this.boats.activeBoat) {
      const retB = this._elAimReticle || (this._elAimReticle = document.getElementById("aim-reticle"));
      if (retB && !retB.classList.contains("hidden")) retB.classList.add("hidden");
      const b = this.boats.activeBoat;
      // Smooth vertical target independently of wave bob so sailing feels buttery-smooth!
      const rawY = focusLocal.y;
      if (this._boatCamSmoothY === null || Math.abs(rawY - this._boatCamSmoothY) > 12) this._boatCamSmoothY = rawY;
      this._boatCamSmoothY += (rawY - this._boatCamSmoothY) * (1.0 - Math.exp(-5.0 * dt));
      const baseY = this._boatCamSmoothY;
      const sy = Math.sin(b.yaw), cy = Math.cos(b.yaw);

      const bAlpha = 1.0 - Math.exp(-10.5 * dt);
      if (this.boatCamMode === 1) {
        // MODE 1: BRIDGE / FIRST-PERSON HELM VIEW (Locked directly to bridge — ZERO lag!)
        const hl = (b.id === "zubr") ? { x: 7.8, y: 9.85, z: 8.6 }
          : (b.id === "serna" ? { x: 0, y: 4.90, z: -10.4 }
          : (b.id === "patrol" ? { x: 0, y: 3.22, z: 2.8 }
          : { x: 0, y: 1.55, z: -0.5 }));
        const eyeW = this.boats.boatLocalToWorld(b, hl.x, hl.y, hl.z);
        const eyeL = this.world.toLocal(eyeW.x, eyeW.y, eyeW.z, this._tmpBoatEye);
        const lookYaw = b.yaw + this.camOrbitYaw;
        const lookP = Math.max(-0.45, Math.min(0.45, -0.08 - this.camOrbitPitch * 0.6));
        this.camera.position.copy(eyeL);
        this.camera.lookAt(
          eyeL.x + Math.sin(lookYaw) * 45 * Math.cos(lookP),
          eyeL.y + Math.sin(lookP) * 45,
          eyeL.z + Math.cos(lookYaw) * 45 * Math.cos(lookP)
        );
        return;
      }

      let offX, offY, offZ, lookX = focusLocal.x, lookY = baseY + 2.0, lookZ = focusLocal.z;
      if (this.boatCamMode === 2) {
        // MODE 2: CARGO DECK / LOADING CAM
        const dOff = Math.max(14, b.spec.len * 0.42) * this.camZoom;
        offX = cy * (b.spec.width * 0.55 + 6.0) - sy * dOff * 0.35;
        offY = Math.max(12, b.spec.len * 0.36) * this.camZoom;
        offZ = -sy * (b.spec.width * 0.55 + 6.0) - cy * dOff * 0.35;
        lookX = focusLocal.x + sy * (b.spec.len * 0.14);
        lookY = baseY + 1.2;
        lookZ = focusLocal.z + cy * (b.spec.len * 0.14);
      } else if (this.boatCamMode === 3) {
        // MODE 3: LOW WATERLINE CINEMATIC CAM
        const sideD = (b.spec.width * 0.95 + 10.0) * this.camZoom;
        const backD = (b.spec.len * 0.52 + 6.0) * this.camZoom;
        offX = cy * sideD - sy * backD;
        offY = 2.2;
        offZ = -sy * sideD - cy * backD;
        lookX = focusLocal.x + sy * (b.spec.len * 0.15);
        lookY = baseY + 2.6;
        lookZ = focusLocal.z + cy * (b.spec.len * 0.15);
      } else {
        // MODE 0: WIDE HELM CHASE CAM
        const dist = (Math.min(46, b.spec.len * 0.90) + 9.0) * this.camZoom;
        const yaw = b.yaw + this.camOrbitYaw;
        offX = -Math.sin(yaw) * dist;
        offY = (Math.min(17, b.spec.len * 0.28) + 5.2) * this.camZoom + Math.sin(this.camOrbitPitch) * dist * 0.50;
        offZ = -Math.cos(yaw) * dist;
      }

      this._boatCamOffsetSmooth.x += (offX - this._boatCamOffsetSmooth.x) * bAlpha;
      this._boatCamOffsetSmooth.y += (offY - this._boatCamOffsetSmooth.y) * bAlpha;
      this._boatCamOffsetSmooth.z += (offZ - this._boatCamOffsetSmooth.z) * bAlpha;
      this.camera.position.set(
        focusLocal.x + this._boatCamOffsetSmooth.x,
        baseY + this._boatCamOffsetSmooth.y,
        focusLocal.z + this._boatCamOffsetSmooth.z
      );
      this.camera.lookAt(lookX, lookY, lookZ);
      return;
    }
    if (this.camMode !== 3 || this.onFoot || this.ridingWithPeerId) this.camera.up.set(0, 1, 0);

    if (this.ridingWithPeerId && Math.abs(this.camera.fov - 62) > 0.15) {
      this.camera.fov += (62 - this.camera.fov) * Math.min(1, dt * 14);
      this.camera.updateProjectionMatrix();
    }

    // 1. Passenger Seat View (with zoom + look-up!)
    if (this.ridingWithPeerId) {
      const rp = this.network.remotePlayers.get(this.ridingWithPeerId);
      if (rp) {
        const r = 8.4 * this.camZoom;
        const elev = this.camOrbitPitch;
        const horiz = Math.cos(elev) * r;
        const pAlpha = 1.0 - Math.exp(-10.5 * dt);
        this._camOffsetSmooth.x += (-Math.sin(this.camOrbitYaw) * horiz - this._camOffsetSmooth.x) * pAlpha;
        this._camOffsetSmooth.y += ((1.6 + Math.sin(elev) * r) - this._camOffsetSmooth.y) * pAlpha;
        this._camOffsetSmooth.z += (-Math.cos(this.camOrbitYaw) * horiz - this._camOffsetSmooth.z) * pAlpha;
        let pX = focusLocal.x + this._camOffsetSmooth.x, pY = focusLocal.y + this._camOffsetSmooth.y, pZ = focusLocal.z + this._camOffsetSmooth.z;
        const gY = this.world.getTerrainInfo(pX + this.world.originX, pZ + this.world.originZ, false).height + 0.65;
        if (pY < gY) pY = gY;
        this.camPosSmooth.set(pX, pY, pZ);
        this.camera.position.copy(this.camPosSmooth);
        const lookUpBias = elev < -0.05 ? ((-elev - 0.05) * 14.0) : 0;
        this.camera.lookAt(focusLocal.x, focusLocal.y + 1.5 + lookUpBias, focusLocal.z);
        return;
      }
    }

    // 2. On-Foot & Parachute View (with zoom, full upward look & Right-Click Over-The-Shoulder ADS Aim!)
    if (this.onFoot) {
      const isParachuting = !!(this.playerParachute && this.playerParachute.active);
      const isAimingGun = !!(this.footAiming && this.equippedWeaponId && !isParachuting && !this.ui.activeModal);
      const aimFov = isAimingGun ? ((this.equippedWeaponId === "mosin" || this.equippedWeaponId === "svd") ? 34 : 44) : (isParachuting ? 70 : 62);
      if (Math.abs(this.camera.fov - aimFov) > 0.15) {
        this.camera.fov += (aimFov - this.camera.fov) * Math.min(1, dt * 14);
        this.camera.updateProjectionMatrix();
      }
      const retEl = this._elAimReticle || (this._elAimReticle = document.getElementById("aim-reticle"));
      if (retEl) retEl.classList.toggle("hidden", !(isAimingGun || (this.pointerLocked && !!this.equippedWeaponId)));

      const elev = this.camOrbitPitch;
      const r = isAimingGun ? 2.05 : ((isParachuting ? 8.6 : 5.4) * this.camZoom);
      const horiz = Math.cos(elev) * r;
      const fAlpha = 1.0 - Math.exp(-(isAimingGun ? 20.0 : 10.5) * dt);
      // Align ADS camera directly behind right-shoulder rifle line (-0.32m) for true 1:1 human scale!
      const shoulderR = isAimingGun ? 0.32 : 0;
      const rightX = -Math.cos(this.camOrbitYaw) * shoulderR;
      const rightZ =  Math.sin(this.camOrbitYaw) * shoulderR;
      const desX = -Math.sin(this.camOrbitYaw) * horiz + rightX;
      const desY = (isAimingGun ? 1.42 : (isParachuting ? 2.40 : 1.43)) + Math.sin(elev) * r;
      const desZ = -Math.cos(this.camOrbitYaw) * horiz + rightZ;
      this._camOffsetSmooth.x += (desX - this._camOffsetSmooth.x) * fAlpha;
      this._camOffsetSmooth.y += (desY - this._camOffsetSmooth.y) * fAlpha;
      this._camOffsetSmooth.z += (desZ - this._camOffsetSmooth.z) * fAlpha;
      let fX = focusLocal.x + this._camOffsetSmooth.x, fY = focusLocal.y + this._camOffsetSmooth.y, fZ = focusLocal.z + this._camOffsetSmooth.z;
      const footRefY = (this.playerFoot && this.playerFoot.y !== undefined) ? (this.playerFoot.y + 1.65) : Infinity;
      const gY = this.world.getTerrainInfo(fX + this.world.originX, fZ + this.world.originZ, false, footRefY).height + 0.45;
      if (fY < gY) fY = gY;
      if (this.world.getOverheadCeilingAt && this.playerFoot && this.playerFoot.y !== undefined) {
        const ceilPlayer = this.world.getOverheadCeilingAt(this.playerFoot.x, this.playerFoot.z, this.playerFoot.y + 0.5);
        const ceilCam = this.world.getOverheadCeilingAt(fX + this.world.originX, fZ + this.world.originZ, this.playerFoot.y + 0.5);
        const ceilY = Math.min(ceilPlayer, ceilCam);
        if (ceilY < Infinity && fY > ceilY - 0.45) fY = Math.max(gY, ceilY - 0.45);
      }
      this.camPosSmooth.set(fX, fY, fZ);
      this.camera.position.copy(this.camPosSmooth);
      if (isAimingGun) {
        // Face character toward camera aim yaw & look forward downrange along exact rifle barrel line!
        this.playerFoot.yaw = this.camOrbitYaw;
        this._gunRecoilKick = (this._gunRecoilKick || 0) * Math.exp(-14.0 * dt);
        const effElev = elev - (this._gunRecoilKick || 0);
        const aimDirX = Math.sin(this.camOrbitYaw) * Math.cos(effElev);
        const aimDirY = -Math.sin(effElev);
        const aimDirZ = Math.cos(this.camOrbitYaw) * Math.cos(effElev);
        this.camera.lookAt(
          focusLocal.x + rightX + aimDirX * 80,
          focusLocal.y + 1.40 + aimDirY * 80,
          focusLocal.z + rightZ + aimDirZ * 80
        );
      } else {
        this._gunRecoilKick = (this._gunRecoilKick || 0) * Math.exp(-14.0 * dt);
        const lookUpBias = elev < -0.05 ? ((-elev - 0.05) * 11.0) : 0;
        this.camera.lookAt(focusLocal.x, focusLocal.y + (isParachuting ? 2.02 : 1.34) + lookUpBias, focusLocal.z);
      }
      return;
    }

    // Smooth FOV zoom when holding Right-Click Gunner Aim in rearmed BTR-80!
    const aVid = this.vehicle.vState.vehicleId;
    const isTankAim = (aVid === "t72" || aVid === "harimau" || aVid === "pzkpfw_140a4");
    const isBm21Aim = (aVid === "bm21");
    const isShilkaAim = (aVid === "shilka");
    const aimingGunner = (!this.onFoot && !this.ridingWithPeerId && !this.ui.activeModal && this.mouseAimHeld &&
                          (isTankAim || isBm21Aim || isShilkaAim || aVid === "komodo_turret" || aVid === "komodo_std" || (aVid === "btr80" && !!this.vehicle.vState.upgrades.btrTurret)));
    const speedFovBoost = Math.min(14, Math.max(0, ((this.vehicle.speedKmh || 0) - 85) / 11));
    const targetFov = aimingGunner ? (isTankAim ? 28 : (isBm21Aim ? 46 : 32)) : (62 + speedFovBoost);
    if (Math.abs(this.camera.fov - targetFov) > 0.15) {
      this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 14);
      this.camera.updateProjectionMatrix();
    }

    const fwd = this._tmpCamFwd.set(0, 0, 1).applyQuaternion(this.vehicle.quat);
    const up = this._tmpCamRight.set(0, 1, 0).applyQuaternion(this.vehicle.quat);

    // 2B. TURRET-MOUNTED UNOBSTRUCTED GUNNER OPTIC AIM VIEW (Moves WITH rotating turret 360° — ZERO self-blocking!)
    if (aimingGunner) {
      const chassisLiftY = (this.vehicle.vState.tuning.rideHeight || 0) - 0.34;
      const tYaw = this.btrTurretYaw || 0;
      const sinY = Math.sin(tYaw), cosY = Math.cos(tYaw);
      const rotTur = (cx, cy, cz, ox, oy, oz) => this._tmpLocalAim.set(
        cx + ox * cosY + oz * sinY,
        cy + oy + chassisLiftY,
        cz - ox * sinY + oz * cosY
      );
      let opticLocal;
      if (aVid === "pzkpfw_140a4") opticLocal = rotTur(0, 1.80, -0.45, -0.58, 1.06, 2.25);
      else if (isTankAim)          opticLocal = rotTur(0, 1.62,  0.16, -0.46, 0.96, 1.82); // Clears T-72B & Harimau turret front cheek 360°!
      else if (isShilkaAim) opticLocal = rotTur(0, 1.50, -0.05,  0.00, 0.96, 1.52); // Clears Shilka turret & radar 360°!
      else if (isBm21Aim)   opticLocal = rotTur(0, 2.36, -2.05,  0.00, 1.24, 1.70); // Clears BM-21 cab & 40-tube rack!
      else if (aVid === "komodo_turret") opticLocal = rotTur(0, 2.15, -0.32,  0.42, 0.92, 0.85);
      else if (aVid === "komodo_std")    opticLocal = rotTur(0, 2.15, -0.22,  0.00, 0.82, 0.62);
      else                  opticLocal = rotTur(0, 2.02,  0.92,  0.30, 0.76, 1.22); // Clears BTR-80 turret 360°!
      const opticPos = opticLocal.applyQuaternion(this.vehicle.quat).add(focusLocal);

      const fcsSightOn = !!(this.fcsLaserOn && isTankAim);
      let aimDir;
      if (fcsSightOn) {
        // 2-Axis Gyro-Stabilized Gunner Optic: stays dead-level on world target regardless of mountain slope or rough terrain!
        aimDir = this._tmpCamDir.set(
          Math.sin(this.fcsWorldYaw) * Math.cos(this.fcsWorldPitch),
          Math.sin(this.fcsWorldPitch),
          Math.cos(this.fcsWorldYaw) * Math.cos(this.fcsWorldPitch)
        ).normalize();
      } else {
        // Hull-relative Gunner Optic transformed by vehicle.quat: matches physical barrel 100% on steep mountain slopes!
        const viewYaw = this.turretFrozen ? tYaw : this.camOrbitYaw;
        const viewPitch = this.btrAimPitch || 0;
        aimDir = this._tmpCamDir.set(
          Math.sin(viewYaw) * Math.cos(viewPitch),
          Math.sin(viewPitch),
          Math.cos(viewYaw) * Math.cos(viewPitch)
        ).applyQuaternion(this.vehicle.quat).normalize();
      }
      this.camera.position.copy(opticPos);
      if ((!this.perfOpts || this.perfOpts.screenShake !== false) && this.cameraShake > 0.008) {
        const sh = this.cameraShake * 0.18;
        this.camera.position.x += (Math.random() - 0.5) * sh;
        this.camera.position.y += (Math.random() - 0.5) * sh;
        this.camera.position.z += (Math.random() - 0.5) * sh;
      }
      if (Math.abs(aimDir.y) > 0.98) this.camera.up.copy(up);
      else this.camera.up.set(0, 1, 0);
      this.camera.lookAt(opticPos.x + aimDir.x * 40, opticPos.y + aimDir.y * 40, opticPos.z + aimDir.z * 40);
      return;
    }

    // 3. Hood / Bumper Cam
    if (this.camMode === 1) {
      const hoodCam = this._tmpLocalAim.set(0, this.vehicle.spec.bodyHeight * 0.72, this.vehicle.spec.bodyLen * 0.16).applyQuaternion(this.vehicle.quat).add(focusLocal);
      this.camera.position.copy(hoodCam);
      this.camera.lookAt(hoodCam.x + fwd.x * 25, hoodCam.y + fwd.y * 25, hoodCam.z + fwd.z * 25);
      return;
    }

    // 4. First-Person Cockpit Cam (Zero per-frame allocations!)
    if (this.camMode === 3) {
      const chassisLiftY = (this.vehicle.vState.tuning.rideHeight || 0) - 0.34;
      const eyeBase = this._tmpLocalAim;
      if (this.vehicleRig && this.vehicleRig.cockpit && this.vehicleRig.cockpit.eyeLocal) {
        eyeBase.copy(this.vehicleRig.cockpit.eyeLocal);
      } else {
        eyeBase.set(0, this.vehicle.spec.bodyHeight * 0.72, 0.1);
      }
      // Dynamic roof ceiling guard: driver camera ALWAYS stays safely under the actual 3D roof mesh (zero clipping!)
      if (this.vehicleRig && typeof this.vehicleRig.detectedRoofY === "number") {
        const maxEyeY = this.vehicleRig.detectedRoofY - 0.145;
        if (eyeBase.y > maxEyeY) eyeBase.y = maxEyeY;
      }
      eyeBase.y += chassisLiftY;
      const eyePos = eyeBase.applyQuaternion(this.vehicle.quat).add(focusLocal);

      this.camOrbitYaw = Math.max(-1.40, Math.min(1.40, this.camOrbitYaw));
      this.camOrbitPitch = Math.max(-0.52, Math.min(0.58, this.camOrbitPitch));
      const lookLocal = this._tmpCamDir.set(
        Math.sin(this.camOrbitYaw) * Math.cos(this.camOrbitPitch),
        -Math.sin(this.camOrbitPitch) * 0.85,
        Math.cos(this.camOrbitYaw) * Math.cos(this.camOrbitPitch)
      ).applyQuaternion(this.vehicle.quat);

      this.camera.position.copy(eyePos);
      if ((!this.perfOpts || this.perfOpts.screenShake !== false) && this.cameraShake > 0.008) {
        const sh = this.cameraShake * 0.24;
        this.camera.position.x += (Math.random() - 0.5) * sh;
        this.camera.position.y += (Math.random() - 0.5) * sh;
        this.camera.position.z += (Math.random() - 0.5) * sh;
      }
      this.camera.up.copy(up);
      this.camera.lookAt(eyePos.x + lookLocal.x * 24, eyePos.y + lookLocal.y * 24, eyePos.z + lookLocal.z * 24);
      return;
    }

    // 5. Outside Chase / Wide Convoy Cam (360° Orbit + Mouse-Wheel Zoom + Full Upward Look!)
    this.camera.up.set(0, 1, 0);
    const isGiant = (this.vehicle.spec.id === "kamaz" || this.vehicle.spec.id === "btr80" || this.vehicle.spec.id === "maz537" || this.vehicle.spec.id === "lambo_tractor" || this.vehicle.spec.id === "t72" || this.vehicle.spec.id === "bm21" || this.vehicle.spec.id === "shilka");
    const baseRadius = (this.camMode === 2 ? 15.5 : (this.vehicle.spec.id === "pzkpfw_140a4" ? 12.6 : (this.vehicle.spec.id === "toyota_coaster" ? 10.8 : (this.vehicle.spec.id === "t72" ? 10.6 : (isGiant ? 12.2 : 8.2))))) * this.camZoom;
    const baseYaw = Math.atan2(fwd.x, fwd.z) + this.camOrbitYaw;
    const elev = this.camOrbitPitch;
    const horizDist = Math.cos(elev) * baseRadius;
    const desiredOffX = -Math.sin(baseYaw) * horizDist;
    const desiredOffY = 1.75 + Math.sin(elev) * baseRadius;
    const desiredOffZ = -Math.cos(baseYaw) * horizDist;
    const smoothAlpha = 1.0 - Math.exp(-10.5 * dt);
    this._camOffsetSmooth.x += (desiredOffX - this._camOffsetSmooth.x) * smoothAlpha;
    this._camOffsetSmooth.y += (desiredOffY - this._camOffsetSmooth.y) * smoothAlpha;
    this._camOffsetSmooth.z += (desiredOffZ - this._camOffsetSmooth.z) * smoothAlpha;

    // Subtle weight-transfer lateral sway in Chase Cam (adds weighty cornering feel; off when Shake disabled!)
    const shakeOk = (!this.perfOpts || this.perfOpts.screenShake !== false);
    const targetSway = (shakeOk && this.camMode === 0)
      ? Math.max(-0.55, Math.min(0.55, -(this.vehicle.angVel ? this.vehicle.angVel.y : 0) * Math.min(1.0, (this.vehicle.speedKmh || 0) / 55) * 0.42))
      : 0;
    this._driveSwayX += (targetSway - this._driveSwayX) * (1.0 - Math.exp(-6.5 * dt));
    const swayOffX = Math.cos(baseYaw) * this._driveSwayX;
    const swayOffZ = -Math.sin(baseYaw) * this._driveSwayX;

    let camX = focusLocal.x + this._camOffsetSmooth.x + swayOffX;
    let camY = focusLocal.y + this._camOffsetSmooth.y;
    let camZ = focusLocal.z + this._camOffsetSmooth.z + swayOffZ;
    const vehRefY = (this.vehicle && this.vehicle.pos) ? (this.vehicle.pos.y + 2.2) : Infinity;
    const groundY = this.world.getTerrainInfo(camX + this.world.originX, camZ + this.world.originZ, false, vehRefY).height + 0.65;
    if (camY < groundY) camY = groundY;
    if (this.world.getOverheadCeilingAt && this.vehicle && this.vehicle.pos) {
      const ceilVeh = this.world.getOverheadCeilingAt(this.vehicle.pos.x, this.vehicle.pos.z, this.vehicle.pos.y + 0.8);
      const ceilCam = this.world.getOverheadCeilingAt(camX + this.world.originX, camZ + this.world.originZ, this.vehicle.pos.y + 0.8);
      const ceilY = Math.min(ceilVeh, ceilCam);
      if (ceilY < Infinity && camY > ceilY - 0.55) camY = Math.max(groundY, ceilY - 0.55);
    }
    this.camPosSmooth.set(camX, camY, camZ);
    this.camera.position.copy(this.camPosSmooth);
    if (shakeOk && this.cameraShake > 0.008) {
      const sh = this.cameraShake * 0.42;
      this.camera.position.x += (Math.random() - 0.5) * sh;
      this.camera.position.y += (Math.random() - 0.5) * sh;
      this.camera.position.z += (Math.random() - 0.5) * sh;
    }
    const skyTiltY = elev < -0.05 ? ((-elev - 0.05) * 16.5) : 0;
    this.camera.lookAt(focusLocal.x, focusLocal.y + 1.35 + up.y * 0.2 + skyTiltY, focusLocal.z);
  }
};

window.addEventListener("DOMContentLoaded", () => {
  const game = new KK.Game();
  game._initAsync().catch((err) => {
    console.error("[KK Boot Error]", err);
    const stg = document.getElementById("kk-boot-stage");
    if (stg) stg.textContent = "Boot error: " + (err && err.message ? err.message : String(err));
  });
});
