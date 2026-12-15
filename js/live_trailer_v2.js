// ============================================================================
// js/live_trailer_v2.js — KRASNO-KAMENKA OBLAST v32.0 LIVE TRAILER V2 (PROTOTYPE)
// 20-Scene Master Cut Feature Trailer — DOES NOT override js/live_trailer.js!
//
// SECRET ACTIVATION:
//   Type "TR2" on your keyboard anywhere (Start Menu or in-game) to launch!
//   Controls while playing: [SPACE / ESC] Skip  |  [→] Next Scene
// ============================================================================
window.KK = window.KK || {};

KK.LIVE_TRAILER_V2_CONFIG = {
  versionLabel: "v32.0.11 ONLINE",
  titleTop: "WELCOME TO",
  titleMain: "KRASNO-KAMENKA OBLAST",
  titleSub: "v32.0.11 ONLINE  •  200 × 200 KM  •  100% PROCEDURAL WEBGL",
  shutterCutSec: 1.05,
  letterboxHeight: "9vh",

  scenes: [
    // ACT I — LAND, AIR & SEA SYNERGY
    {
      id: "gp_startline_flyby", duration: 6.8,
      shutterCode: "06:55 // ZOLOTOY GP STARTING GRID",
      kicker: "ACT I // MACHINE & SPEED",
      title: "STARTING GRID",
      sub: "PT-R  •  GG-T  •  DAGGER ADDER VX-1 GTS",
      timeOfDay: 6.9, weather: "clear", fov: 40
    },
    {
      id: "gp_apex_drift", duration: 7.4,
      shutterCode: "06:56 // COPSE APEX",
      kicker: "ACT I // 120HZ DRIVETRAIN PHYSICS",
      title: "GRIP VS. OVERSTEER",
      sub: "AWD PRECISION IN THE LEAD  •  RWD POWER-SLIDES BEHIND",
      timeOfDay: 6.95, weather: "clear", fov: 44
    },
    {
      id: "taiga_mud_offroad", duration: 6.2,
      shutterCode: "09:15 // KRASNAYA TAIGA TRAIL",
      kicker: "ACT I // OFF-ROAD SIMULATION",
      title: "NO ROAD REQUIRED",
      sub: "6×6 DIFF LOCKS • MUD PHYSICS • LIVE SUSPENSION",
      timeOfDay: 9.25, weather: "overcast", fov: 48
    },
    {
      id: "tropika_volcano_rally", duration: 6.4,
      shutterCode: "11:20 // OSTROV TROPIKA — GUNUNG API",
      kicker: "ACT I // TROPICAL ARCHIPELAGO",
      title: "VOLCANO RALLY",
      sub: "SAWAH RICE PADDIES • STILT VILLAGES • ACTIVE CALDERA",
      timeOfDay: 11.35, weather: "clear", fov: 52
    },
    {
      id: "an225_jet_wipe", duration: 7.4,
      shutterCode: "16:40 // STRATOSPHERE DECK",
      kicker: "ACT I // HEAVY AVIATION",
      title: "TITANS OF THE SKY",
      sub: 'KRASNO-225 "MECHTA" & K-34 ESCORT',
      timeOfDay: 16.65, weather: "overcast", fov: 50,
      customWipeOut: true
    },
    {
      id: "twin_boats_storm", duration: 7.0,
      shutterCode: "18:25 // SAVANNA STRAIT",
      kicker: "ACT I // HIGH SEAS CONVOY",
      title: "INTO THE SQUALL",
      sub: "SERNA ARMORED BARGE & PATROL INTERCEPTOR • OCEAN MEGA-BRIDGE",
      timeOfDay: 18.4, weather: "storm", fov: 52
    },

    // ACT II — WARZONE & BASTION-140 AI FORTRESS
    {
      id: "bastion_dogfight_1", duration: 6.8,
      shutterCode: "15:10 // BASTION-140 AIRSPACE",
      kicker: "ACT II // AIR SUPERIORITY",
      title: "AIRSPACE CONTESTED",
      sub: "K-34 UTKONOS VS. FALKE-140 VTOL • MISSILES & FLARES",
      timeOfDay: 15.2, weather: "overcast", fov: 50,
      fastShutterNext: true
    },
    {
      id: "bastion_dogfight_2", duration: 5.8,
      shutterCode: "15:11 // BASTION-140 SEAWALL",
      kicker: "ACT II // ANTI-AIR GAUNTLET",
      title: "FLAK DIVE",
      sub: "EVADING BASTION-140 SAM & 37MM ANTI-AIR BATTERIES",
      timeOfDay: 15.25, weather: "overcast", fov: 56,
      fastShutterNext: true
    },
    {
      id: "bastion_dday_assault", duration: 6.8,
      shutterCode: "15:12 // BASTION-140 BEACHHEAD",
      kicker: "ACT II // ROGUE AI FORTRESS",
      title: "D-DAY ASSAULT",
      sub: "ZIG-ZAG TRENCHES • BLAST WALLS • LIVE FLIR OPTICS",
      timeOfDay: 15.3, weather: "overcast", fov: 46
    },
    {
      id: "militsiya_pursuit", duration: 6.2,
      shutterCode: "19:05 // MOUNTAIN HIGHWAY",
      kicker: "ACT II // 5-STAR WANTED",
      title: "OBLAST PURSUIT",
      sub: "MILITSIYA • OMON VTR-80 • SPIKE STRIPS",
      timeOfDay: 19.1, weather: "rain", fov: 48
    },
    {
      id: "zolotoy_city", duration: 7.0,
      shutterCode: "19:35 // ZOLOTOY MEGA-CITY",
      kicker: "ACT II // METROPOLIS",
      title: "NEON MIRAGE",
      sub: "828M BURJ MAHIBA • ARTICULATED METRO • LIVE AI TRAFFIC",
      timeOfDay: 19.6, weather: "clear", fov: 58,
      powerOutageExit: true
    },

    // ACT III — COLOSSI, CRYPTIDS & ANNIHILATION
    {
      id: "kneeling_mecha_fog", duration: 8.0,
      shutterCode: "05:35 // SW SAVANNA BLUFF",
      kicker: "ACT III // SCALE & MYSTERY",
      title: "THE FORGOTTEN COLOSSUS",
      sub: "EINHEIT-02 • COASTAL FOG • MONUMENTAL ARCHIPELAGO LORE",
      timeOfDay: 5.58, weather: "fog", fov: 38,
      jCutHorn: true
    },
    {
      id: "abyssal_dreadnought", duration: 6.6,
      shutterCode: "00:40 // ABYSSAL STRAIT",
      kicker: "ACT III // SEA ANOMALIES",
      title: "ABYSSAL DREAD",
      sub: "263M PHANTOM GHOST DREADNOUGHT • OPEN OCEAN HORROR",
      timeOfDay: 0.65, weather: "fog", fov: 46
    },
    {
      id: "taiga_cryptid", duration: 7.0,
      shutterCode: "01:45 // KRASNAYA TAIGA",
      kicker: "ACT III // THE UNKNOWN",
      title: "SOMETHING IN THE PINES",
      sub: "KLAXON STALKER • DEEP SIBERIAN NIGHT • CRYPTID HORROR",
      timeOfDay: 1.75, weather: "fog", fov: 48
    },
    {
      id: "skinwalker_road", duration: 4.4,
      shutterCode: "02:30 // UNMARKED FOREST ROAD",
      kicker: "ACT III // DO NOT STOP",
      title: "DON'T HIT THE DEER",
      sub: "ZERO HUD WARNINGS • READ THE SIGNS",
      timeOfDay: 2.5, weather: "fog", fov: 44,
      snapBlackExit: true
    },
    {
      id: "arctic_kaiju_cookoff", duration: 7.8,
      shutterCode: "04:10 // SEVERNYY ARCTIC PASS",
      kicker: "ACT III // APEX THREAT",
      title: "WHITE-OUT AMBUSH",
      sub: "K-72B ARMORED CONVOY • ATOMIC BREATH • AMMO CAROUSEL DETONATION",
      timeOfDay: 4.2, weather: "snow", fov: 46,
      snapBlackExit: true,
      longContemplateNext: true
    },

    // ACT IV — HUMANITY, HUMOR & GRAND FINALE
    {
      id: "fat_ape_sanctuary", duration: 5.0,
      shutterCode: "07:40 // DIDDLY SQUAT OBLAST",
      kicker: "ACT IV // SAFE HAVEN",
      title: "THE SANCTUARY",
      sub: "FAT APE'S FARM • CRYPTID-FREE ZONE • FREE REPAIRS",
      timeOfDay: 7.65, weather: "clear", fov: 50
    },
    {
      id: "mi8_hq_pass", duration: 6.4,
      shutterCode: "08:25 // KAMENKA-CENTRAL HQ",
      kicker: "ACT IV // MORNING PATROL",
      title: "HQ AIRSPACE",
      sub: "MIL-8 TRANSPORT HELICOPTER • RUST BASIN SECTOR",
      timeOfDay: 8.4, weather: "clear", fov: 48
    },
    {
      id: "mecha_dance_stinger", duration: 7.0,
      shutterCode: "08:30 // RUST BASIN EAST GATE",
      kicker: "ACT IV // KRASNO-DIVISION",
      title: "MORALE PROTOCOL",
      sub: 'KRASNO-01 "CHASOVOY" • 42M SOVIET MECHA',
      timeOfDay: 8.5, weather: "clear", fov: 52
    },
    {
      id: "frontier_title", duration: 7.8,
      shutterCode: "06:30 // KRASNO-KAMENKA OBLAST",
      kicker: "OPEN-WORLD SANDBOX",
      title: "THE FRONTIER AWAITS",
      sub: "200 × 200 KM ARCHIPELAGO • ZERO EXTERNAL ASSETS • ONLINE",
      timeOfDay: 6.5, weather: "clear", fov: 58,
      isTitleDrop: true
    }
  ]
};

class LiveTrailerV2 {
  constructor(game) {
    this.game = game;
    this.active = false;
    this._fromStartMenu = false;
    this._onFinish = null;

    this._sceneIdx = -1;
    this._phase = "idle";
    this._timer = 0;
    this._currentCutSec = 1.05;
    this._scenePrepared = false;
    this._jCutFired = false;
    this._actors = [];
    this._sceneState = {};
    this._snapshot = null;
    this._hiddenWorldObjs = new Map();
    this._borrowedTransforms = new Map();
    this._audioEchoSnap = null;
    this._engineBusSnap = null;
    this._activeTrailerNodes = [];
    this._transitionNodes = [];
    this._dom = null;

    this._tmpCamPos = new THREE.Vector3();
    this._tmpLookAt = new THREE.Vector3();
    this._smoothCamPos = new THREE.Vector3();
    this._smoothLookAt = new THREE.Vector3();
    this._camInitialized = false;
    this._tmpFocusLocal = new THREE.Vector3();
    this._tmpUp = new THREE.Vector3(0, 1, 0);
    this._tmpDir = new THREE.Vector3();

    // Secret "TR2" keyboard trigger buffer (works on Start Menu & in-game!)
    this._cheatBuf = "";
    this._onCheatKey = (e) => {
      if (this.active) return;
      if (this.game && this.game.liveTrailer && this.game.liveTrailer.active) return;
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : "";
      if (tag === "INPUT" || tag === "TEXTAREA" || (e.target && e.target.isContentEditable)) return;
      if (!e.key || e.key.length !== 1) return;
      this._cheatBuf = (this._cheatBuf + e.key.toUpperCase()).slice(-3);
      if (this._cheatBuf === "TR2") {
        this._cheatBuf = "";
        const inMenu = !!(this.game && this.game.startMenu && this.game.startMenu.isOpen);
        this.start({ fromStartMenu: inMenu });
      }
    };
    window.addEventListener("keydown", this._onCheatKey, false);

    this._onKeyDown = (e) => {
      if (!this.active) return;
      if (e.code === "Escape" || e.code === "Space") {
        e.preventDefault();
        e.stopPropagation();
        this.stop();
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        this._advanceScene();
      }
    };
  }

  // --------------------------------------------------------------------------
  // PUBLIC API
  // --------------------------------------------------------------------------
  start(opts = {}) {
    if (this.active) return;
    const g = this.game;
    if (!g || !g.scene || !g.camera || !g.world) return;

    this.active = true;
    this._fromStartMenu = !!opts.fromStartMenu;
    this._onFinish = typeof opts.onFinish === "function" ? opts.onFinish : null;

    if (g.audio) {
      try {
        if (g.audio.init) g.audio.init();
        if (g.audio.ctx && g.audio.ctx.state === "suspended") g.audio.ctx.resume();
      } catch (_) {}
    }

    if (this._fromStartMenu && g.startMenu && g.startMenu.isOpen) {
      g.startMenu.isOpen = false;
      const smOv = document.getElementById("start-menu-overlay");
      if (smOv) smOv.classList.add("hidden");
    }

    if (g.ui && g.ui.closeModal) {
      try { g.ui.closeModal(); } catch (_) {}
    }
    if (KK.GarageBlueprint && KK.GarageBlueprint.unmount3D) {
      try { KK.GarageBlueprint.unmount3D(); } catch (_) {}
    }
    const modalOv = document.getElementById("modal-overlay");
    if (modalOv) modalOv.classList.add("hidden");
    const tutBox = document.getElementById("tutorial-box");
    if (tutBox) tutBox.classList.add("hidden");

    if (document.pointerLockElement && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch (_) {}
    }

    this._snapshot = {
      timeOfDay: g.weather ? g.weather.timeOfDay : 8.5,
      weather: g.weather ? g.weather.weather : "clear",
      timeScale: g.weather ? g.weather.timeScale : 1.0,
      autoCycle: g.weather ? g.weather.autoCycle : true,
      camNear: g.camera.near,
      camFar: g.camera.far,
      camFov: g.camera.fov,
      hudHidden: this._hideGameHUD(true)
    };

    if (g.audio && g.audio.echoReturn && g.audio.echoFbL && g.audio.echoFbR) {
      this._audioEchoSnap = {
        ret: g.audio.echoReturn.gain.value,
        fbL: g.audio.echoFbL.gain.value,
        fbR: g.audio.echoFbR.gain.value
      };
    }
    if (g.audio && g.audio.engineBus) {
      this._engineBusSnap = g.audio.engineBus.gain.value;
    }

    if (g.weather) g.weather.autoCycle = false;

    this._isolateWorldEntities();

    this._ensureDOM();
    this._dom.root.classList.remove("hidden");
    requestAnimationFrame(() => {
      if (this._dom && this.active) this._dom.root.classList.add("lt2-open");
    });

    window.addEventListener("keydown", this._onKeyDown, true);

    this._sceneIdx = -1;
    this._advanceScene();
  }

  stop() {
    if (!this.active) return;
    this.active = false;
    window.removeEventListener("keydown", this._onKeyDown, true);

    this._silenceTrailerAudio(true);
    this._restoreAudioEcho();
    this._cleanupSceneActors();
    this._restoreWorldEntities();

    const g = this.game;
    const snap = this._snapshot;

    if (g && g.savannaMechas && g.savannaMechas.getKrasnoMecha) {
      const k1 = g.savannaMechas.getKrasnoMecha("krasno_01");
      if (k1) k1.danceEgg = null;
    }

    if (g && snap) {
      if (g.camera) {
        g.camera.near = snap.camNear;
        g.camera.far = snap.camFar;
        g.camera.fov = snap.camFov;
        g.camera.rotation.z = 0;
        g.camera.updateProjectionMatrix();
      }
      if (g.weather) {
        g.weather.autoCycle = snap.autoCycle;
        if (g.weather.setEnvironment) {
          g.weather.setEnvironment(snap.timeOfDay, snap.weather, snap.timeScale);
        }
      }
      const pGx = g.onFoot && g.playerFoot ? g.playerFoot.x : (g.vehicle ? g.vehicle.pos.x : 0);
      const pGz = g.onFoot && g.playerFoot ? g.playerFoot.z : (g.vehicle ? g.vehicle.pos.z : 0);
      if (g.world) {
        g.world.checkFloatingOrigin(pGx, pGz);
        g.world.updateChunks(pGx, pGz, true);
      }
      this._hideGameHUD(false, snap.hudHidden);
    }

    if (this._dom) {
      this._dom.root.classList.remove("lt2-open");
      this._dom.root.classList.add("hidden");
      this._dom.titleCard.classList.remove("visible");
      this._dom.shutter.classList.remove("active", "snap");
      this._dom.flir.classList.remove("active");
    }

    if (this._fromStartMenu && g && g.startMenu) {
      g.startMenu.open();
    }

    const cb = this._onFinish;
    this._onFinish = null;
    if (cb) { try { cb(); } catch (_) {} }
  }

  // --------------------------------------------------------------------------
  // SCENE ISOLATION
  // --------------------------------------------------------------------------
  _recordHiddenObj(obj) {
    if (obj && !this._hiddenWorldObjs.has(obj)) {
      this._hiddenWorldObjs.set(obj, obj.visible);
    }
  }

  _snapshotTransform(obj) {
    if (!obj || this._borrowedTransforms.has(obj)) return;
    this._borrowedTransforms.set(obj, {
      pos: obj.position ? obj.position.clone() : null,
      rot: obj.rotation ? obj.rotation.clone() : null
    });
  }

  _isolateWorldEntities() {
    this._hiddenWorldObjs.clear();
    this._borrowedTransforms.clear();
    const g = this.game;
    const keepSet = new Set();
    if (g.world && g.world.rootGroup) keepSet.add(g.world.rootGroup);
    if (g.particles) {
      for (const k of Object.keys(g.particles)) {
        const v = g.particles[k];
        if (v && v.isObject3D) keepSet.add(v);
      }
    }
    if (g.weather) {
      for (const k of Object.keys(g.weather)) {
        const v = g.weather[k];
        if (v && v.isObject3D) keepSet.add(v);
      }
    }
    for (let i = 0; i < g.scene.children.length; i++) {
      const child = g.scene.children[i];
      if (!child || child.isLight || keepSet.has(child)) continue;
      if (g.weather && g.weather.sunLight && child === g.weather.sunLight.target) continue;
      this._recordHiddenObj(child);
      child.visible = false;
    }
  }

  _hideAllResidentMechas() {
    const g = this.game;
    if (g.savannaMechas && Array.isArray(g.savannaMechas.mechas)) {
      for (const m of g.savannaMechas.mechas) {
        if (m && m.root) m.root.visible = false;
      }
    }
    if (g.aiFortress && g.aiFortress.group) g.aiFortress.group.visible = false;
    if (g.oceanCryptids && g.oceanCryptids.yamato && g.oceanCryptids.yamato.mesh) {
      g.oceanCryptids.yamato.mesh.visible = false;
    }
    if (g.skinwalker && g.skinwalker.mesh) g.skinwalker.mesh.visible = false;
    if (g.fatApeFarm && g.fatApeFarm.group) g.fatApeFarm.group.visible = false;
    if (g.wpBeacon) g.wpBeacon.visible = false;
    if (g._tutArrow) g._tutArrow.visible = false;
  }

  _hideSpritesOn(obj) {
    if (!obj || !obj.traverse) return;
    obj.traverse((child) => {
      if (child.isSprite) {
        this._recordHiddenObj(child);
        child.visible = false;
      }
    });
  }

  _restoreWorldEntities() {
    for (const [obj, saved] of this._borrowedTransforms.entries()) {
      if (!obj) continue;
      if (saved.pos && obj.position) obj.position.copy(saved.pos);
      if (saved.rot && obj.rotation) obj.rotation.copy(saved.rot);
    }
    this._borrowedTransforms.clear();
    for (const [obj, wasVis] of this._hiddenWorldObjs.entries()) {
      if (obj) obj.visible = wasVis;
    }
    this._hiddenWorldObjs.clear();
  }

  // --------------------------------------------------------------------------
  // RICH AUDIO ENGINE (REAL KK.ENGINES + UNINTERRUPTED TRANSITION SFX)
  // --------------------------------------------------------------------------
  _setExhaustEchoBoost(boosted) {
    const g = this.game;
    if (!g || !g.audio || !this._audioEchoSnap) return;
    try {
      const a = g.audio;
      const now = a.ctx ? a.ctx.currentTime : 0;
      if (boosted) {
        a.echoReturn.gain.setTargetAtTime(1.55, now, 0.05);
        a.echoFbL.gain.setTargetAtTime(0.54, now, 0.05);
        a.echoFbR.gain.setTargetAtTime(0.56, now, 0.05);
      } else {
        a.echoReturn.gain.setTargetAtTime(this._audioEchoSnap.ret, now, 0.06);
        a.echoFbL.gain.setTargetAtTime(this._audioEchoSnap.fbL, now, 0.06);
        a.echoFbR.gain.setTargetAtTime(this._audioEchoSnap.fbR, now, 0.06);
      }
    } catch (_) {}
  }

  _restoreAudioEcho() {
    this._setExhaustEchoBoost(false);
    const g = this.game;
    if (g && g.audio && g.audio.engineBus && typeof this._engineBusSnap === "number") {
      try {
        const now = g.audio.ctx ? g.audio.ctx.currentTime : 0;
        g.audio.engineBus.gain.setTargetAtTime(this._engineBusSnap, now, 0.05);
      } catch (_) {}
    }
  }

  _trackTransitionNode(node) {
    if (!node) return;
    this._transitionNodes.push(node);
    if ("onended" in node) {
      node.onended = () => {
        const idx = this._transitionNodes.indexOf(node);
        if (idx >= 0) this._transitionNodes.splice(idx, 1);
      };
    }
  }

  _stopCustomTrailerNodes(includeTransitions = false) {
    for (let i = 0; i < this._activeTrailerNodes.length; i++) {
      const n = this._activeTrailerNodes[i];
      try { if (n.stop) n.stop(); } catch (_) {}
      try { if (n.disconnect) n.disconnect(); } catch (_) {}
    }
    this._activeTrailerNodes = [];
    if (includeTransitions) {
      for (let i = 0; i < this._transitionNodes.length; i++) {
        const n = this._transitionNodes[i];
        try { if (n.stop) n.stop(); } catch (_) {}
        try { if (n.disconnect) n.disconnect(); } catch (_) {}
      }
      this._transitionNodes = [];
    }
  }

  _silenceTrailerAudio(hardStop = false) {
    this._stopCustomTrailerNodes(hardStop);
    const g = this.game;
    if (!g || !g.audio) return;
    const a = g.audio;
    try {
      if (a.updateEngine) a.updateEngine(0, 0, 0, null, false, true, "clear", false, false, 0, 0.016, null);
      if (a.updatePlaneEngine) a.updatePlaneEngine(null, 0, 0.016);
      if (a.updateBoatAudio) a.updateBoatAudio(null, 0, false);
      if (a.updateCityAmbience) a.updateCityAmbience(0.016, 0.0);
      if (a.updateMechaAmbience) a.updateMechaAmbience(0.016, 0.0, 0.0, false, 0.0);
      if (a.ctx) {
        const now = a.ctx.currentTime;
        const tc = hardStop ? 0.015 : 0.035;
        const gains = [
          "engGain", "exhaustRaspGain", "clatterGain", "intakeGain", "gearWhineGain",
          "superchargerGain", "fanGain", "turboAirGain", "turboHumGain", "afterFanGain",
          "brakeSquealGain", "hornGain", "boatGain", "boatNoiseGain", "fogGain",
          "rainGain", "windGain", "riverGain", "envSubGain", "sandGain",
          "hurrWindGain", "hurrSubGain", "dreadGain", "shGain", "shStatGain",
          "cityGain", "cityAmbGain", "planeGain", "planeJetGain", "planePropGain", "planeAbGain",
          "_mechaHumGain", "_mechaServoGain", "_mechaGearGain",
          "_cityHumGain", "_cityTrafficGain", "_cityWindGain"
        ];
        for (let i = 0; i < gains.length; i++) {
          const node = a[gains[i]];
          if (node && node.gain) {
            if (hardStop && node.gain.cancelScheduledValues) node.gain.cancelScheduledValues(now);
            if (node.gain.setTargetAtTime) node.gain.setTargetAtTime(0.0, now, tc);
          }
        }
      }
    } catch (_) {}
  }

  _driveRealCarDopplerAudio(dt, camGx, camGz, carSamples) {
    const g = this.game;
    if (!g || !g.audio || !g.audio.updateEngine || !carSamples || !carSamples.length) return;
    let best = null, bestDist = Infinity;
    for (let i = 0; i < carSamples.length; i++) {
      const cs = carSamples[i];
      const d = Math.hypot(cs.x - camGx, cs.z - camGz);
      if (d < bestDist) { bestDist = d; best = cs; }
    }
    if (!best) return;

    const rx = best.x - camGx, rz = best.z - camGz;
    const rLen = Math.hypot(rx, rz) || 1;
    const vToward = -((best.vx * rx + best.vz * rz) / rLen);
    const doppler = Math.max(0.70, Math.min(1.32, 343 / Math.max(180, 343 - vToward)));
    const dopplerRpm = Math.max(1200, Math.min(9600, (best.baseRpm || 6800) * doppler));

    const baseBus = (typeof this._engineBusSnap === "number" && this._engineBusSnap > 0.05) ? this._engineBusSnap : 0.55;
    const distAtten = Math.max(0.18, Math.min(1.25, 1.35 / (1.0 + Math.pow(bestDist / 38, 1.45))));
    try {
      const now = g.audio.ctx ? g.audio.ctx.currentTime : 0;
      if (g.audio.engineBus) g.audio.engineBus.gain.setTargetAtTime(baseBus * distAtten, now, 0.045);
      this._setExhaustEchoBoost(true);
      g.audio.updateEngine(
        dopplerRpm, best.throttle !== undefined ? best.throttle : 1.0,
        best.boostPsi || 0, best.engSpec, true, false, "clear",
        !!best.twinTurbo, !!best.isTracked, best.speedKmh || 200, dt, null
      );
    } catch (_) {}
  }

  // Deep waveshaped K-34 afterburner roar + stereo ping-pong echo across transition
  _playJetLensWipeSfx() {
    const g = this.game;
    if (!g || !g.audio || !g.audio.ctx || g.audio.muted) return;
    try {
      const ctx = g.audio.ctx, now = ctx.currentTime, dest = g.audio.master || ctx.destination;
      const dur = 3.2;
      const dryBus = ctx.createGain(); dryBus.gain.value = 1.0; dryBus.connect(dest);
      const echoIn = ctx.createGain(); echoIn.gain.value = 0.72;
      const dL = ctx.createDelay(1.0); dL.delayTime.value = 0.19;
      const dR = ctx.createDelay(1.0); dR.delayTime.value = 0.31;
      const fbL = ctx.createGain(); fbL.gain.value = 0.48;
      const fbR = ctx.createGain(); fbR.gain.value = 0.48;
      const echoLP = ctx.createBiquadFilter(); echoLP.type = "lowpass"; echoLP.frequency.value = 520;
      const echoOut = ctx.createGain();
      echoOut.gain.setValueAtTime(0.85, now);
      echoOut.gain.setValueAtTime(0.85, now + 2.4);
      echoOut.gain.exponentialRampToValueAtTime(0.001, now + 3.6);
      echoIn.connect(echoLP); echoLP.connect(dL); echoLP.connect(dR);
      dL.connect(fbL); fbL.connect(dR); dR.connect(fbR); fbR.connect(dL);
      if (ctx.createStereoPanner) {
        const pL = ctx.createStereoPanner(); pL.pan.value = -0.65;
        const pR = ctx.createStereoPanner(); pR.pan.value =  0.65;
        dL.connect(pL); pL.connect(echoOut); dR.connect(pR); pR.connect(echoOut);
      } else { dL.connect(echoOut); dR.connect(echoOut); }
      echoOut.connect(dest);

      const shaper = ctx.createWaveShaper();
      const curve = new Float32Array(256);
      for (let i = 0; i < 256; i++) curve[i] = Math.tanh(((i * 2) / 256 - 1) * 3.2);
      shaper.curve = curve;

      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const data = buf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < data.length; i++) {
        const w = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.065 * w) / 1.065;
        data[i] = lastOut * 4.2 + w * 0.12;
      }
      const src = ctx.createBufferSource(); src.buffer = buf;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass";
      lp.frequency.setValueAtTime(140, now);
      lp.frequency.exponentialRampToValueAtTime(680, now + 0.88);
      lp.frequency.exponentialRampToValueAtTime(95, now + dur);
      const roarG = ctx.createGain();
      roarG.gain.setValueAtTime(0.03, now);
      roarG.gain.exponentialRampToValueAtTime(1.15, now + 0.85);
      roarG.gain.exponentialRampToValueAtTime(0.32, now + 1.75);
      roarG.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(shaper); shaper.connect(lp); lp.connect(roarG);
      roarG.connect(dryBus); roarG.connect(echoIn); src.start(now);

      const subLP = ctx.createBiquadFilter(); subLP.type = "lowpass"; subLP.frequency.value = 145;
      const subG = ctx.createGain();
      subG.gain.setValueAtTime(0.02, now);
      subG.gain.linearRampToValueAtTime(0.88, now + 0.82);
      subG.gain.exponentialRampToValueAtTime(0.28, now + 1.65);
      subG.gain.exponentialRampToValueAtTime(0.001, now + dur);
      subLP.connect(subG); subG.connect(dryBus); subG.connect(echoIn);
      [56, 84, 38].forEach((baseF, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 2 ? "sine" : "sawtooth";
        osc.frequency.setValueAtTime(baseF * 1.15, now);
        osc.frequency.linearRampToValueAtTime(baseF * 1.32, now + 0.82);
        osc.frequency.exponentialRampToValueAtTime(Math.max(22, baseF * 0.48), now + dur);
        osc.connect(subLP); osc.start(now); osc.stop(now + dur + 0.05);
        this._trackTransitionNode(osc);
      });
      this._trackTransitionNode(src);
      this._transitionNodes.push(roarG, subG, dryBus, echoOut);
    } catch (_) {}
  }

  _playPowerOutageSfx() {
    const g = this.game;
    if (!g || !g.audio || !g.audio.ctx || g.audio.muted) return;
    try {
      const ctx = g.audio.ctx, now = ctx.currentTime, dest = g.audio.master || ctx.destination;
      const snapBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.11), ctx.sampleRate);
      const sd = snapBuf.getChannelData(0);
      for (let i = 0; i < sd.length; i++) sd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.016));
      const snap = ctx.createBufferSource(); snap.buffer = snapBuf;
      const snapBP = ctx.createBiquadFilter(); snapBP.type = "bandpass"; snapBP.frequency.value = 1050; snapBP.Q.value = 1.0;
      const snapG = ctx.createGain(); snapG.gain.value = 0.72;
      snap.connect(snapBP); snapBP.connect(snapG); snapG.connect(dest); snap.start(now);

      const lp = ctx.createBiquadFilter(); lp.type = "lowpass";
      lp.frequency.setValueAtTime(1950, now); lp.frequency.exponentialRampToValueAtTime(75, now + 1.22);
      const gn = ctx.createGain();
      gn.gain.setValueAtTime(0.48, now); gn.gain.exponentialRampToValueAtTime(0.24, now + 0.55); gn.gain.exponentialRampToValueAtTime(0.0008, now + 1.28);
      lp.connect(gn); gn.connect(dest);
      [340, 170, 85].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 2 ? "sine" : "sawtooth";
        osc.frequency.setValueAtTime(f, now); osc.frequency.exponentialRampToValueAtTime(Math.max(20, f * 0.09), now + 1.25);
        osc.connect(lp); osc.start(now); osc.stop(now + 1.32);
        this._trackTransitionNode(osc);
      });
      this._trackTransitionNode(snap);
      this._transitionNodes.push(gn);
    } catch (_) {}
  }

  _playThunderRumble() {
    const g = this.game;
    if (!g || !g.audio || !g.audio.ctx || g.audio.muted) return;
    try {
      const ctx = g.audio.ctx, now = ctx.currentTime, dest = g.audio.master || ctx.destination;
      const dur = 4.2;
      const subOsc = ctx.createOscillator(), subG = ctx.createGain();
      subOsc.type = "sine"; subOsc.frequency.setValueAtTime(48, now); subOsc.frequency.exponentialRampToValueAtTime(24, now + 2.8);
      subG.gain.setValueAtTime(0.001, now); subG.gain.linearRampToValueAtTime(0.52, now + 0.28); subG.gain.exponentialRampToValueAtTime(0.0008, now + 3.4);
      subOsc.connect(subG); subG.connect(dest); subOsc.start(now); subOsc.stop(now + 3.5);

      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const d = buf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; lastOut = (lastOut + 0.075 * w) / 1.075; d[i] = lastOut * 3.8; }
      const src = ctx.createBufferSource(); src.buffer = buf;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass";
      lp.frequency.setValueAtTime(210, now); lp.frequency.linearRampToValueAtTime(340, now + 0.35);
      lp.frequency.exponentialRampToValueAtTime(95, now + 1.8); lp.frequency.linearRampToValueAtTime(240, now + 2.25); lp.frequency.exponentialRampToValueAtTime(58, now + dur);
      const gn = ctx.createGain();
      gn.gain.setValueAtTime(0.001, now); gn.gain.linearRampToValueAtTime(0.95, now + 0.25);
      gn.gain.exponentialRampToValueAtTime(0.42, now + 1.35); gn.gain.linearRampToValueAtTime(0.78, now + 1.95); gn.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      src.connect(lp); lp.connect(gn); gn.connect(dest); src.start(now);
      this._trackTransitionNode(subOsc);
      this._trackTransitionNode(src);
      this._transitionNodes.push(subG, gn);
    } catch (_) {}
  }

  _playDistantAnswerHorn() {
    const g = this.game;
    if (!g || !g.audio || !g.audio.ctx || g.audio.muted) return;
    try {
      const ctx = g.audio.ctx, now = ctx.currentTime, dest = g.audio.master || ctx.destination;
      const dur = 3.6;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 340;
      const gn = ctx.createGain();
      gn.gain.setValueAtTime(0.001, now); gn.gain.linearRampToValueAtTime(0.18, now + 0.65);
      gn.gain.setValueAtTime(0.17, now + 2.1); gn.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      lp.connect(gn); gn.connect(dest);
      [48.99, 73.42, 98.0].forEach((freq) => {
        const osc = ctx.createOscillator(); osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq * 1.01, now); osc.frequency.linearRampToValueAtTime(freq * 0.96, now + dur);
        osc.connect(lp); osc.start(now); osc.stop(now + dur + 0.05);
        this._activeTrailerNodes.push(osc);
      });
      this._activeTrailerNodes.push(gn);
    } catch (_) {}
  }

  // RWR lock-on chirp, AA flak burst, sirens, Kaiju screech, atomic beam & carousel detonation!
  _playCombatSfx(kind) {
    const g = this.game;
    if (!g || !g.audio || !g.audio.ctx || g.audio.muted) return;
    try {
      const ctx = g.audio.ctx, now = ctx.currentTime, dest = g.audio.master || ctx.destination;

      if (kind === "rwr_chirp") {
        for (let i = 0; i < 4; i++) {
          const osc = ctx.createOscillator(), gn = ctx.createGain();
          osc.type = "square"; osc.frequency.value = 1480;
          gn.gain.setValueAtTime(0.001, now + i * 0.13);
          gn.gain.linearRampToValueAtTime(0.10, now + i * 0.13 + 0.01);
          gn.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.13 + 0.08);
          osc.connect(gn); gn.connect(dest);
          osc.start(now + i * 0.13); osc.stop(now + i * 0.13 + 0.09);
        }
      } else if (kind === "flak_boom") {
        const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.55), ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.11));
        const src = ctx.createBufferSource(); src.buffer = buf;
        const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 340;
        const gn = ctx.createGain(); gn.gain.value = 0.65;
        src.connect(lp); lp.connect(gn); gn.connect(dest); src.start(now);
      } else if (kind === "siren_wail") {
        const osc = ctx.createOscillator(), gn = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.linearRampToValueAtTime(980, now + 0.9);
        osc.frequency.linearRampToValueAtTime(520, now + 1.8);
        osc.frequency.linearRampToValueAtTime(980, now + 2.7);
        osc.frequency.linearRampToValueAtTime(480, now + 3.6);
        const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1600;
        gn.gain.setValueAtTime(0.001, now); gn.gain.linearRampToValueAtTime(0.11, now + 0.3);
        gn.gain.setValueAtTime(0.10, now + 3.0); gn.gain.exponentialRampToValueAtTime(0.0008, now + 3.8);
        osc.connect(lp); lp.connect(gn); gn.connect(dest);
        osc.start(now); osc.stop(now + 3.9);
        this._activeTrailerNodes.push(osc, gn);
      } else if (kind === "dreadnought_horn") {
        const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 420;
        const gn = ctx.createGain();
        gn.gain.setValueAtTime(0.001, now); gn.gain.linearRampToValueAtTime(0.32, now + 0.4);
        gn.gain.setValueAtTime(0.28, now + 2.4); gn.gain.exponentialRampToValueAtTime(0.0008, now + 4.0);
        lp.connect(gn); gn.connect(dest);
        [55, 82.4, 110.5].forEach((f) => {
          const osc = ctx.createOscillator(); osc.type = "sawtooth"; osc.frequency.value = f;
          osc.connect(lp); osc.start(now); osc.stop(now + 4.1);
          this._activeTrailerNodes.push(osc);
        });
        this._activeTrailerNodes.push(gn);
      } else if (kind === "skinwalker_screech") {
        const osc = ctx.createOscillator(), gn = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.exponentialRampToValueAtTime(2400, now + 0.25);
        gn.gain.setValueAtTime(0.01, now); gn.gain.linearRampToValueAtTime(0.34, now + 0.08);
        gn.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        osc.connect(gn); gn.connect(dest); osc.start(now); osc.stop(now + 0.42);
        this._trackTransitionNode(osc);
        this._transitionNodes.push(gn);
      } else if (kind === "kaiju_screech") {
        // Iconic metallic-organic Kaiju roar echoing across the Arctic blizzard!
        const shaper = ctx.createWaveShaper();
        const c = new Float32Array(256);
        for (let i = 0; i < 256; i++) c[i] = Math.tanh(((i * 2) / 256 - 1) * 4.5);
        shaper.curve = c;
        const lp = ctx.createBiquadFilter(); lp.type = "bandpass"; lp.frequency.value = 680; lp.Q.value = 1.6;
        const gn = ctx.createGain();
        gn.gain.setValueAtTime(0.01, now); gn.gain.linearRampToValueAtTime(0.48, now + 0.28);
        gn.gain.exponentialRampToValueAtTime(0.22, now + 1.5); gn.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
        shaper.connect(lp); lp.connect(gn); gn.connect(dest);
        [920, 465, 138].forEach((f, idx) => {
          const osc = ctx.createOscillator(); osc.type = "sawtooth";
          osc.frequency.setValueAtTime(f * 1.15, now);
          osc.frequency.exponentialRampToValueAtTime(f * (idx === 2 ? 0.55 : 0.42), now + 2.3);
          osc.connect(shaper); osc.start(now); osc.stop(now + 2.45);
          this._activeTrailerNodes.push(osc);
        });
        this._activeTrailerNodes.push(gn);
      } else if (kind === "atomic_beam") {
        // Cherenkov plasma beam tearing through the snowstorm
        const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 1.6), ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const src = ctx.createBufferSource(); src.buffer = buf;
        const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 950; bp.Q.value = 0.9;
        const gn = ctx.createGain();
        gn.gain.setValueAtTime(0.01, now); gn.gain.linearRampToValueAtTime(0.55, now + 0.14);
        gn.gain.exponentialRampToValueAtTime(0.001, now + 1.55);
        src.connect(bp); bp.connect(gn); gn.connect(dest); src.start(now);
        const sub = ctx.createOscillator(), sg = ctx.createGain();
        sub.type = "sawtooth"; sub.frequency.value = 78;
        sg.gain.setValueAtTime(0.01, now); sg.gain.linearRampToValueAtTime(0.45, now + 0.12);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
        sub.connect(sg); sg.connect(dest); sub.start(now); sub.stop(now + 1.55);
        this._trackTransitionNode(src);
        this._trackTransitionNode(sub);
        this._transitionNodes.push(gn, sg);
      } else if (kind === "carousel_detonation") {
        // Catastrophic T-72 ammo carousel cook-off explosion ringing into the black cut!
        const dur = 2.6;
        const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
        const d = buf.getChannelData(0);
        let lo = 0;
        for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; lo = (lo + 0.08 * w) / 1.08; d[i] = lo * 4.5 + w * 0.25; }
        const src = ctx.createBufferSource(); src.buffer = buf;
        const lp = ctx.createBiquadFilter(); lp.type = "lowpass";
        lp.frequency.setValueAtTime(1400, now); lp.frequency.exponentialRampToValueAtTime(75, now + dur);
        const gn = ctx.createGain();
        gn.gain.setValueAtTime(0.95, now); gn.gain.exponentialRampToValueAtTime(0.32, now + 0.7);
        gn.gain.exponentialRampToValueAtTime(0.0008, now + dur);
        src.connect(lp); lp.connect(gn); gn.connect(dest); src.start(now);
        const boom = ctx.createOscillator(), bg = ctx.createGain();
        boom.type = "sine"; boom.frequency.setValueAtTime(68, now); boom.frequency.exponentialRampToValueAtTime(20, now + 1.6);
        bg.gain.setValueAtTime(0.85, now); bg.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
        boom.connect(bg); bg.connect(dest); boom.start(now); boom.stop(now + 1.85);
        this._trackTransitionNode(src);
        this._trackTransitionNode(boom);
        this._transitionNodes.push(gn, bg);
      }
    } catch (_) {}
  }

  _playFinaleBassSwell() {
    const g = this.game;
    if (!g || !g.audio || !g.audio.ctx || g.audio.muted) return;
    try {
      const ctx = g.audio.ctx, now = ctx.currentTime, dest = g.audio.master || ctx.destination;
      const osc1 = ctx.createOscillator(), osc2 = ctx.createOscillator();
      const lp = ctx.createBiquadFilter(), gn = ctx.createGain();
      osc1.type = "sawtooth"; osc1.frequency.value = 55.0;
      osc2.type = "triangle"; osc2.frequency.value = 110.0;
      lp.type = "lowpass"; lp.frequency.setValueAtTime(160, now);
      lp.frequency.exponentialRampToValueAtTime(720, now + 2.4); lp.frequency.exponentialRampToValueAtTime(190, now + 6.8);
      gn.gain.setValueAtTime(0.001, now); gn.gain.linearRampToValueAtTime(0.16, now + 1.8);
      gn.gain.setValueAtTime(0.16, now + 4.8); gn.gain.exponentialRampToValueAtTime(0.0008, now + 7.2);
      osc1.connect(lp); osc2.connect(lp); lp.connect(gn); gn.connect(dest);
      osc1.start(now); osc2.start(now); osc1.stop(now + 7.3); osc2.stop(now + 7.3);
      this._activeTrailerNodes.push(osc1, osc2, gn);
    } catch (_) {}
  }

  _playShutterSfx() {
    const g = this.game;
    if (!g || !g.audio || !g.audio.ctx || g.audio.muted) return;
    try {
      const ctx = g.audio.ctx; if (ctx.state === "suspended") ctx.resume();
      const now = ctx.currentTime, dest = g.audio.master || ctx.destination;
      const osc = ctx.createOscillator(), subG = ctx.createGain();
      osc.type = "sine"; osc.frequency.setValueAtTime(60, now); osc.frequency.exponentialRampToValueAtTime(26, now + 0.30);
      subG.gain.setValueAtTime(0.001, now); subG.gain.linearRampToValueAtTime(0.22, now + 0.015); subG.gain.exponentialRampToValueAtTime(0.0008, now + 0.34);
      osc.connect(subG); subG.connect(dest); osc.start(now); osc.stop(now + 0.36);
    } catch (_) {}
  }

  _playCityAccent(kind) {
    const g = this.game;
    if (!g || !g.audio || !g.audio.ctx || g.audio.muted) return;
    try {
      const ctx = g.audio.ctx, now = ctx.currentTime, dest = g.audio.master || ctx.destination;
      if (kind === "tram_bell") {
        [0, 0.22].forEach((off, idx) => {
          const osc = ctx.createOscillator(), gn = ctx.createGain();
          osc.type = "triangle"; osc.frequency.value = idx === 0 ? 880 : 1174.66;
          gn.gain.setValueAtTime(0.001, now + off); gn.gain.linearRampToValueAtTime(0.085, now + off + 0.015);
          gn.gain.exponentialRampToValueAtTime(0.0008, now + off + 0.75);
          osc.connect(gn); gn.connect(dest); osc.start(now + off); osc.stop(now + off + 0.8);
        });
      } else if (kind === "distant_horn") {
        [370, 466].forEach((freq) => {
          const osc = ctx.createOscillator(), lp = ctx.createBiquadFilter(), gn = ctx.createGain();
          osc.type = "sawtooth"; osc.frequency.value = freq; lp.type = "lowpass"; lp.frequency.value = 950;
          gn.gain.setValueAtTime(0.001, now); gn.gain.linearRampToValueAtTime(0.035, now + 0.04);
          gn.gain.exponentialRampToValueAtTime(0.0008, now + 0.55);
          osc.connect(lp); lp.connect(gn); gn.connect(dest); osc.start(now); osc.stop(now + 0.58);
        });
      } else if (kind === "skyline_pad") {
        const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), lp = ctx.createBiquadFilter(), gn = ctx.createGain();
        o1.type = "sawtooth"; o1.frequency.value = 73.42; o2.type = "triangle"; o2.frequency.value = 110.0;
        lp.type = "lowpass"; lp.frequency.value = 420;
        gn.gain.setValueAtTime(0.001, now); gn.gain.linearRampToValueAtTime(0.07, now + 1.2);
        gn.gain.setValueAtTime(0.07, now + 5.0); gn.gain.exponentialRampToValueAtTime(0.0008, now + 6.7);
        o1.connect(lp); o2.connect(lp); lp.connect(gn); gn.connect(dest);
        o1.start(now); o2.start(now); o1.stop(now + 6.8); o2.stop(now + 6.8);
        this._activeTrailerNodes.push(o1, o2, gn);
      }
    } catch (_) {}
  }

  // --------------------------------------------------------------------------
  // MAIN FRAME UPDATE
  // --------------------------------------------------------------------------
  update(dt) {
    if (!this.active) return;
    const scenes = KK.LIVE_TRAILER_V2_CONFIG.scenes;
    const sc = scenes[this._sceneIdx];
    if (!sc) { this.stop(); return; }

    this._timer += dt;
    const cutSec = this._currentCutSec;

    if (this._phase === "shutter") {
      if (!this._scenePrepared && this._timer >= Math.min(0.28, cutSec * 0.45)) {
        this._scenePrepared = true;
        this._prepareSceneBehindCurtain(sc);
        this._renderSceneFrame(sc, 0, 0.016, true);
        return;
      }

      if (sc.jCutHorn && !this._jCutFired && this._timer >= Math.max(0.25, cutSec - 0.45)) {
        this._jCutFired = true;
        if (this.game.audio && this.game.audio.playMechaVictoryHorn) {
          try { this.game.audio.playMechaVictoryHorn(0.88); } catch (_) {}
        }
      }

      if (this._scenePrepared && this._timer < cutSec) {
        this._renderSceneFrame(sc, 0, Math.min(dt, 0.016), true);
        return;
      }

      if (this._scenePrepared && this._timer >= cutSec) {
        this._phase = "playing";
        this._timer = 0;
        if (this._dom) {
          this._dom.shutter.classList.remove("snap", "active");
          this._dom.lowerThird.classList.add("visible");
          if (sc.isTitleDrop) {
            this._dom.titleCard.classList.add("visible");
            this._playFinaleBassSwell();
          }
        }
      }
      return;
    }

    const t = this._timer;
    this._renderSceneFrame(sc, t, dt, false);

    if (this._dom && t > sc.duration - 0.60) {
      this._dom.lowerThird.classList.remove("visible");
    }

    if (sc.powerOutageExit && !this._sceneState._powerCut && t >= sc.duration - 0.06) {
      this._sceneState._powerCut = true;
      this._silenceTrailerAudio(false);
      this._playPowerOutageSfx();
      if (this._dom) this._dom.shutter.classList.add("snap", "active");
    }
    if (sc.snapBlackExit && !this._sceneState._snapCut && t >= sc.duration - 0.05) {
      this._sceneState._snapCut = true;
      if (this._dom) this._dom.shutter.classList.add("snap", "active");
    }

    if (t >= sc.duration) {
      this._advanceScene();
    }
  }

  _advanceScene() {
    const prevSc = KK.LIVE_TRAILER_V2_CONFIG.scenes[this._sceneIdx];
    this._silenceTrailerAudio(false);
    this._setExhaustEchoBoost(false);
    if (this._dom) this._dom.flir.classList.remove("active");

    this._sceneIdx++;
    const scenes = KK.LIVE_TRAILER_V2_CONFIG.scenes;
    if (this._sceneIdx >= scenes.length) {
      this.stop();
      return;
    }

    // Dynamic shutter rhythm: fast 0.50s combat whip-cut, long 1.35s jaw-drop pause after Kaiju cook-off, 1.05s default!
    this._currentCutSec = (prevSc && prevSc.fastShutterNext) ? 0.50
      : ((prevSc && prevSc.longContemplateNext) ? 1.35 : (KK.LIVE_TRAILER_V2_CONFIG.shutterCutSec || 1.05));

    if (!(prevSc && (prevSc.customWipeOut || prevSc.powerOutageExit || prevSc.snapBlackExit))) {
      this._playShutterSfx();
    }

    const sc = scenes[this._sceneIdx];
    this._phase = "shutter";
    this._timer = 0;
    this._scenePrepared = false;
    this._jCutFired = false;
    this._camInitialized = false;

    if (this._dom) {
      this._dom.shutterCode.textContent = sc.shutterCode || "";
      this._dom.shutter.classList.add("active");
      this._dom.lowerThird.classList.remove("visible");
      this._dom.titleCard.classList.remove("visible");
      this._dom.kicker.textContent = sc.kicker || "";
      this._dom.sceneTitle.textContent = sc.title || "";
      this._dom.sceneSub.textContent = sc.sub || "";
      this._dom.counter.textContent = `${String(this._sceneIdx + 1).padStart(2, "0")} / ${String(scenes.length).padStart(2, "0")}`;
    }
  }

  _prepareSceneBehindCurtain(sc) {
    this._cleanupSceneActors();
    this._hideAllResidentMechas();

    const g = this.game;
    if (g.camera) {
      g.camera.fov = sc.fov || 52;
      g.camera.near = 0.45;
      g.camera.far = (sc.id === "an225_jet_wipe" || sc.id === "bastion_dogfight_1" || sc.id === "frontier_title") ? 14000 : 6500;
      g.camera.rotation.z = 0;
      g.camera.updateProjectionMatrix();
    }
    if (g.weather && g.weather.setEnvironment) {
      g.weather.setEnvironment(sc.timeOfDay, sc.weather, 0.0);
    }
    this._setupScene(sc);
  }

  _anchorWorld(gx, gz, inAviation = false) {
    const g = this.game;
    g.world.checkFloatingOrigin(gx, gz);
    g.world.updateChunks(gx, gz, true, 0, 0, inAviation);
    if (g.world.updateMegaBridgeStream) g.world.updateMegaBridgeStream(gx, gz);
  }

  _addActor(obj) {
    if (!obj) return null;
    obj.traverse((o) => {
      if (o.isMesh) o.frustumCulled = false;
      if (o.isSprite) o.visible = false;
    });
    this.game.scene.add(obj);
    this._actors.push(obj);
    return obj;
  }

  _cleanupSceneActors() {
    const g = this.game;
    for (let i = 0; i < this._actors.length; i++) {
      const obj = this._actors[i];
      try { g.scene.remove(obj); if (g._disposeObject3D) g._disposeObject3D(obj); } catch (_) {}
    }
    this._actors = [];
    this._sceneState = {};
  }

  _buildTrailerCar(vehicleId, paintColor) {
    const vState = KK.createDefaultVehicleState ? KK.createDefaultVehicleState(vehicleId) : { paintColor };
    vState.paintColor = paintColor;
    vState.paintFinish = "metallic";
    const rig = KK.VehicleBuilder.buildVehicle(vehicleId, vState, false);
    this._addActor(rig.root);
    const engSpec = (KK.ENGINES && vState.engineId && KK.ENGINES[vState.engineId]) || (KK.ENGINES && Object.values(KK.ENGINES)[0]) || null;
    const twinTurbo = (vehicleId === "gtr_r35" || vehicleId === "gr_gt" || vehicleId === "wrx");
    const boostPsi = vehicleId === "gtr_r35" ? 19.5 : (vehicleId === "gr_gt" ? 16.0 : (vehicleId === "wrx" ? 18.0 : 0.0));
    const isTracked = (vehicleId === "t72" || vehicleId === "shilka" || vehicleId === "bm21" || vehicleId === "pzkpfw_140a4");
    return { rig, vState, engSpec, twinTurbo, boostPsi, isTracked, wheelRot: 0 };
  }

  _animateCarVisuals(carObj, dt, { speedKmh, rpm, steerAngle, roll, bounceY, throttle = 1, brake = 0 }) {
    if (!carObj || !carObj.rig || !carObj.rig.updateVisuals) return;
    carObj.wheelRot += dt * (speedKmh * 0.72);
    const s = carObj.wheelRot;
    const baseOff = -0.18 + bounceY;
    const rollOff = roll * 0.95;
    carObj.rig.updateVisuals(dt, {
      rideHeight: 0.34, hoodOpen: false, xrayActive: false, engineRunning: true,
      speedKmh, rpm, throttle, brake, steerAngle, headlights: true, headlightsOn: true,
      wheelSpins: [s, s, s, s],
      wheelOffsets: [baseOff - rollOff, baseOff + rollOff, baseOff - rollOff * 0.85, baseOff + rollOff * 0.85]
    });
  }

  _prepJet(planeId, afterburner = true) {
    const g = this.game;
    const mesh = g.planes && g.planes._buildAircraftMesh ? g.planes._buildAircraftMesh(planeId) : null;
    if (!mesh) return null;
    const ud = mesh.userData || {};
    if (ud.gearGroup) ud.gearGroup.visible = false;
    if (Array.isArray(ud.gearLegs)) ud.gearLegs.forEach((lg) => { if (lg) lg.visible = false; });
    if (Array.isArray(ud.afterburners)) ud.afterburners.forEach((ab) => { if (ab) ab.visible = !!afterburner; });
    this._addActor(mesh);
    return mesh;
  }

  // --------------------------------------------------------------------------
  // 20-SCENE SETUP
  // --------------------------------------------------------------------------
  _setupScene(sc) {
    const g = this.game;
    const seaL = KK.SEA_LEVEL || -32;

    if (sc.id === "gp_startline_flyby") {
      const cx = -61800, cz = 63600;
      const startPt = new THREE.Vector3(cx - 701, 0, cz + 172);
      const midPt   = new THREE.Vector3(cx - 722, 0, cz - 10);
      const endPt   = new THREE.Vector3(cx - 750, 0, cz - 280);
      this._anchorWorld(midPt.x, midPt.z, false);
      const dir = new THREE.Vector3().subVectors(endPt, startPt).normalize();
      const yaw = Math.atan2(dir.x, dir.z);
      const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
      const cars = [
        { ...this._buildTrailerCar("gtr_r35",  "#1d4ed8"), launchT: 0.95, laneOff: -2.4, speed: 108 },
        { ...this._buildTrailerCar("gr_gt",    "#f8fafc"), launchT: 2.45, laneOff:  2.2, speed: 104 },
        { ...this._buildTrailerCar("adder_vx", "#dc2626"), launchT: 3.95, laneOff: -0.2, speed: 115 }
      ];
      this._sceneState = { midPt, dir, right, yaw, cars };
      return;
    }

    if (sc.id === "gp_apex_drift") {
      const cx = -61800, cz = 63600;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(cx - 743, 0, cz - 217),
        new THREE.Vector3(cx - 757, 0, cz - 333),
        new THREE.Vector3(cx - 746, 0, cz - 400),
        new THREE.Vector3(cx - 680, 0, cz - 449),
        new THREE.Vector3(cx - 572, 0, cz - 480),
        new THREE.Vector3(cx - 443, 0, cz - 489)
      ], false, "centripetal", 0.5);
      const apexPt = curve.getPointAt(0.46);
      this._anchorWorld(apexPt.x, apexPt.z, false);
      const cars = [
        { ...this._buildTrailerCar("gtr_r35",  "#1d4ed8"), uOffset: 0.16, driftMult: 0.18, laneOff: -1.4, smoothYaw: null },
        { ...this._buildTrailerCar("gr_gt",    "#f8fafc"), uOffset: 0.08, driftMult: 1.55, laneOff:  1.2, smoothYaw: null },
        { ...this._buildTrailerCar("adder_vx", "#dc2626"), uOffset: 0.00, driftMult: 1.95, laneOff:  2.2, smoothYaw: null }
      ];
      this._sceneState = { curve, apexPt, cars };
      return;
    }

    if (sc.id === "taiga_mud_offroad") {
      // Muddy Siberian trail: KamAZ 6x6 leading a Toyota Hilux with real terrain-conforming suspension!
      const gx = -1150, gz = 620;
      this._anchorWorld(gx, gz, false);
      const kamaz = this._buildTrailerCar("kamaz", "#4d5d42");
      const hilux = this._buildTrailerCar("hilux", "#b91c1c");
      this._sceneState = { gx, gz, kamaz, hilux };
      return;
    }

    if (sc.id === "tropika_volcano_rally") {
      const pf = (KK.TROPIKA_PADDYFIELDS && KK.TROPIKA_PADDYFIELDS[0]) || { x: 69200, z: 61600 };
      const gx = pf.x - 120, gz = pf.z + 80;
      this._anchorWorld(gx, gz, false);
      const car = this._buildTrailerCar("wrx", "#2563eb");
      this._sceneState = { gx, gz, car };
      return;
    }

    if (sc.id === "an225_jet_wipe") {
      const gx = -22000, gz = 18000, gy = 335;
      this._anchorWorld(gx, gz, true);
      const an225 = this._prepJet("an225", false);
      const escL  = this._prepJet("su34", true);
      const escR  = this._prepJet("su34", true);
      if (escR) escR.visible = false;
      const fakePlane = { spec: (KK.PLANES && KK.PLANES.su34) || { id: "su34", jet: true }, throttle: 0.92, afterburner: true, speedKmh: 780, engineRunning: true, altitude: gy };
      this._sceneState = { gx, gz, gy, an225, escL, escR, fakePlane, firedWipeSfx: false };
      return;
    }

    if (sc.id === "twin_boats_storm") {
      const mb = KK.MEGA_BRIDGE || { midX: -45000, midZ: 40350 };
      const gx = mb.midX + 105, gz = mb.midZ - 95;
      this._anchorWorld(gx, gz, false);
      if (g.weather) { g.weather.stormEnergy = 1.0; g.weather.rainIntensity = 1.0; g.weather.cloudCover = 1.0; g.weather.cloudDarkness = 0.95; }
      const b1 = g.boats && g.boats._buildBoatMesh ? g.boats._buildBoatMesh("serna") : null;
      const b2 = g.boats && g.boats._buildBoatMesh ? g.boats._buildBoatMesh("patrol") : null;
      const bargeMesh = b1 ? (b1.grp || b1.root || b1) : null;
      const patrolMesh = b2 ? (b2.grp || b2.root || b2) : null;
      const deckTank = this._buildTrailerCar("t72", "#3f4f38");
      if (bargeMesh) this._addActor(bargeMesh);
      if (patrolMesh) this._addActor(patrolMesh);

      const boltGroup = new THREE.Group();
      const matCore = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const matGlow = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.48 });
      const addSeg = (ax, ay, az, bx, by, bz, r) => {
        const vA = new THREE.Vector3(ax, ay, az), vB = new THREE.Vector3(bx, by, bz);
        const dir = new THREE.Vector3().subVectors(vB, vA), len = dir.length();
        const mid = new THREE.Vector3().addVectors(vA, vB).multiplyScalar(0.5);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        const c = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.7, r, len, 6), matCore); c.position.copy(mid); c.quaternion.copy(q); boltGroup.add(c);
        const gl = new THREE.Mesh(new THREE.CylinderGeometry(r * 2.1, r * 2.4, len, 6), matGlow); gl.position.copy(mid); gl.quaternion.copy(q); boltGroup.add(gl);
      };
      addSeg(0, 310, 0, -24, 240, 10, 2.2); addSeg(-24, 240, 10, 18, 175, -8, 2.0);
      addSeg(18, 175, -8, -16, 105, 12, 1.8); addSeg(-16, 105, 12, 10, 42, -4, 1.5); addSeg(10, 42, -4, -6, 0, 0, 1.2);
      addSeg(-24, 240, 10, -68, 185, 26, 1.1); addSeg(18, 175, -8, 62, 118, -22, 1.0);
      boltGroup.visible = false;
      this._addActor(boltGroup);
      const fakeBoat = { id: "serna", spec: (KK.BOATS && KK.BOATS.serna) || { id: "serna", maxSpeed: 28 }, speedKmh: 50, throttle: 0.92, anchored: false };
      this._sceneState = { gx, gz, seaL, bargeMesh, patrolMesh, deckTank, boltGroup, fakeBoat, bridgeX: mb.midX, bridgeZ: mb.midZ, thunder1: false, thunder2: false };
      return;
    }

    if (sc.id === "bastion_dogfight_1") {
      // Pure close-quarters aerial dogfight (NO AA tracers — just K-34 vs Falke-140, missiles & flares!)
      const bf = KK.AI_FORTRESS || { cx: 2000, cz: -67500 };
      const gx = bf.cx, gz = bf.cz;
      this._anchorWorld(gx, gz, true);
      if (g.aiFortress && g.aiFortress.group) g.aiFortress.group.visible = true;

      const k34 = this._prepJet("su34", true);
      const falke = this._prepJet("falke140", true);
      const flares = [];
      const matFlare = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
      const geoFlare = new THREE.SphereGeometry(1.15, 6, 6);
      for (let i = 0; i < 6; i++) {
        const fl = new THREE.Mesh(geoFlare, matFlare);
        fl.visible = false;
        this._addActor(fl);
        flares.push(fl);
      }
      const missile = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 7.0, 6), new THREE.MeshBasicMaterial({ color: 0xffedd5 }));
      this._addActor(missile);

      const fakePlane = { spec: (KK.PLANES && KK.PLANES.su34) || { id: "su34", jet: true }, throttle: 1.0, afterburner: true, speedKmh: 920, engineRunning: true, altitude: 250 };
      this._sceneState = { gx, gz, k34, falke, flares, missile, fakePlane, rwrFired: false };
      return;
    }

    if (sc.id === "bastion_dogfight_2") {
      // Flak Dive over Bastion-140 seawall with laser-straight velocity-aligned AA tracer streams!
      const bf = KK.AI_FORTRESS || { cx: 2000, cz: -67500 };
      const gx = bf.cx, gz = bf.cz;
      this._anchorWorld(gx, gz, true);
      if (g.aiFortress && g.aiFortress.group) g.aiFortress.group.visible = true;

      const k34 = this._prepJet("su34", true);
      const falke = this._prepJet("falke140", true);
      const tracers = [];
      const matTracer = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      const geoTracer = new THREE.CylinderGeometry(0.40, 0.40, 22, 5);
      for (let i = 0; i < 12; i++) {
        const m = new THREE.Mesh(geoTracer, matTracer);
        this._addActor(m);
        // Each AA battery fires along a fixed straight vector from ground -> sky!
        const originX = gx + ((i % 4) - 1.5) * 140;
        const originZ = gz + 1250 + Math.floor(i / 4) * 120;
        const dir = new THREE.Vector3(((i % 3) - 1) * 0.22, 1.0, 0.18).normalize();
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        m.quaternion.copy(q);
        tracers.push({ mesh: m, originX, originZ, dir, seed: i * 0.37 });
      }
      const missile = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 7.0, 6), new THREE.MeshBasicMaterial({ color: 0xffedd5 }));
      this._addActor(missile);

      const fakePlane = { spec: (KK.PLANES && KK.PLANES.su34) || { id: "su34", jet: true }, throttle: 1.0, afterburner: true, speedKmh: 940, engineRunning: true, altitude: 110 };
      this._sceneState = { gx, gz, k34, falke, tracers, missile, fakePlane, flak1: false, flak2: false };
      return;
    }

    if (sc.id === "bastion_dday_assault") {
      // Pindad Harimau Medium Tank advancing on Bastion-140 beachhead with animated tracks, turret & main cannon fire!
      const bf = KK.AI_FORTRESS || { cx: 2000, cz: -67500 };
      const gx = bf.cx, gz = bf.cz + 1460;
      this._anchorWorld(gx, gz, false);
      if (g.aiFortress && g.aiFortress.group) g.aiFortress.group.visible = true;

      const harimau = this._buildTrailerCar("harimau", "#3f4f38");
      harimau.isTracked = true;

      // Straight horizontal tracer streams & a bright cannon shell flash!
      const tracers = [];
      const matT = new THREE.MeshBasicMaterial({ color: 0xf97316 });
      const geoT = new THREE.CylinderGeometry(0.18, 0.18, 14, 5);
      for (let i = 0; i < 6; i++) {
        const m = new THREE.Mesh(geoT, matT);
        const dir = new THREE.Vector3(((i % 3) - 1) * 0.08, 0.06, 1.0).normalize();
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        this._addActor(m);
        tracers.push({ mesh: m, dir, seed: i * 0.43, offX: ((i % 3) - 1) * 18 });
      }
      const shellOrb = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      shellOrb.visible = false;
      this._addActor(shellOrb);
      const muzzleLight = new THREE.PointLight(0xffb703, 0, 55);
      this._addActor(muzzleLight);

      this._sceneState = { gx, gz, harimau, tracers, shellOrb, muzzleLight, shot1: false, shot2: false };
      return;
    }

    if (sc.id === "militsiya_pursuit") {
      // Find a REAL dry mainland road segment (ZERO rivers!) from g.world.roadSegments
      let pA = { x: -420, z: -260 }, pB = { x: -120, z: -260 };
      if (g.world && Array.isArray(g.world.roadSegments) && g.world.roadSegments.length > 0) {
        let bestSeg = null;
        for (let i = 0; i < g.world.roadSegments.length; i++) {
          const seg = g.world.roadSegments[i];
          if (!seg || (seg.a === undefined && seg.ax === undefined)) continue;
          const ax = seg.ax !== undefined ? seg.ax : (seg.a && seg.a.x);
          const az = seg.az !== undefined ? seg.az : (seg.a && seg.a.z);
          const bx = seg.bx !== undefined ? seg.bx : (seg.b && seg.b.x);
          const bz = seg.bz !== undefined ? seg.bz : (seg.b && seg.b.z);
          if (typeof ax !== "number" || typeof bx !== "number") continue;
          const len = Math.hypot(bx - ax, bz - az);
          const mx = (ax + bx) * 0.5, mz = (az + bz) * 0.5;
          if (len > 220 && Math.hypot(mx, mz) < 4000) {
            const rc = g.world.getRiverChannel ? g.world.getRiverChannel(mx, mz) : { dist: 999 };
            if (!rc.seg || rc.dist > 140) {
              bestSeg = { ax, az, bx, bz };
              break;
            }
          }
        }
        if (bestSeg) { pA = { x: bestSeg.ax, z: bestSeg.az }; pB = { x: bestSeg.bx, z: bestSeg.bz }; }
      }
      const midX = (pA.x + pB.x) * 0.5, midZ = (pA.z + pB.z) * 0.5;
      this._anchorWorld(midX, midZ, false);

      const dir = new THREE.Vector3(pB.x - pA.x, 0, pB.z - pA.z).normalize();
      const yaw = Math.atan2(dir.x, dir.z);
      const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));

      const runner = this._buildTrailerCar("evo", "#eab308");
      // Armed OMON VTR-80 (with mounted KPVT turret!) + twin Militsiya Jimnys!
      const btrState = KK.createDefaultVehicleState ? KK.createDefaultVehicleState("btr80") : { paintColor: "#1e3a8a" };
      btrState.paintColor = "#1e3a8a";
      btrState.upgrades = Object.assign({}, btrState.upgrades || {}, { btrTurret: true });
      const btrRig = KK.VehicleBuilder.buildVehicle("btr80", btrState, false);
      this._addActor(btrRig.root);
      const armedBtr = { rig: btrRig, vState: btrState, engSpec: (KK.ENGINES && btrState.engineId && KK.ENGINES[btrState.engineId]) || null, wheelRot: 0 };

      const jimny1 = this._buildTrailerCar("jimny", "#1e293b");
      const jimny2 = this._buildTrailerCar("jimny", "#1d4ed8");
      const sirenL = new THREE.PointLight(0xef4444, 6, 45);
      const sirenR = new THREE.PointLight(0x3b82f6, 6, 45);
      this._addActor(sirenL); this._addActor(sirenR);
      this._sceneState = { pA, dir, right, yaw, runner, armedBtr, jimny1, jimny2, sirenL, sirenR, sirenStarted: false };
      return;
    }

    if (sc.id === "zolotoy_city") {
      const zc = KK.ZOLOTOY_CITY || { cx: -68000, cz: 61000 };
      this._anchorWorld(zc.cx, zc.cz, false);
      const baseH = g.world.getTerrainInfo(zc.cx, zc.cz, false).height;
      this._sceneState = { cx: zc.cx, cz: zc.cz, baseH, startedPad: false, playedBell: false, playedHorn: false };
      return;
    }

    if (sc.id === "kneeling_mecha_fog") {
      const m2 = (g.savannaMechas && Array.isArray(g.savannaMechas.mechas))
        ? g.savannaMechas.mechas.find((m) => m && (m.id === "einheit_02" || m.dormantStyle === "slump")) : null;
      const mx = m2 ? m2.gx : -52000, mz = m2 ? m2.gz : 66000;
      this._anchorWorld(mx, mz, false);
      if (m2 && m2.root) {
        m2.root.visible = true;
        this._hideSpritesOn(m2.root);
        if (g.savannaMechas.update) g.savannaMechas.update(0.016, mx, mz, null, null, null, null, null, null, null, null);
        for (const m of g.savannaMechas.mechas) if (m && m.root) m.root.visible = (m === m2);
      }
      const baseH = g.world.getTerrainInfo(mx, mz, false).height;
      this._sceneState = { m2, mx, mz, baseH, yaw: m2 ? m2.yaw : -1.15, answeredHorn: false };
      return;
    }

    if (sc.id === "abyssal_dreadnought") {
      // Use the REAL 263m Ghost Yamato mesh from g.oceanCryptids.yamato!
      const gx = -24000, gz = 34000;
      this._anchorWorld(gx, gz, false);
      const ym = (g.oceanCryptids && g.oceanCryptids.yamato) ? g.oceanCryptids.yamato : null;
      const shipMesh = ym ? ym.mesh : null;
      if (shipMesh) {
        this._recordHiddenObj(shipMesh);
        this._snapshotTransform(shipMesh);
        shipMesh.visible = true;
        this._hideSpritesOn(shipMesh);
      }
      const searchSpot = new THREE.SpotLight(0xbae6fd, 9.0, 320, Math.PI * 0.16, 0.45, 1.0);
      const searchTarget = new THREE.Object3D();
      this._addActor(searchSpot); this._addActor(searchTarget);
      searchSpot.target = searchTarget;
      this._sceneState = { gx, gz, seaL, shipMesh, searchSpot, searchTarget, hornFired: false };
      return;
    }

    if (sc.id === "taiga_cryptid") {
      const gx = -540, gz = -480;
      this._anchorWorld(gx, gz, false);
      const truck = this._buildTrailerCar("uaz452", "#4d5d42");
      const truckGx = gx - 16, truckGz = gz + 20;
      const truckGy = g.world.getTerrainInfo(truckGx, truckGz, false).height;
      const spot = new THREE.SpotLight(0xfff2cc, 5.5, 105, Math.PI * 0.24, 0.55, 1.1);
      const spotTarget = new THREE.Object3D();
      this._addActor(spot); this._addActor(spotTarget); spot.target = spotTarget;
      const sh = (g.cryptids && g.cryptids._createSirenHead) ? g.cryptids._createSirenHead() : null;
      if (sh && sh.mesh) { sh.mesh.visible = true; this._addActor(sh.mesh); }
      this._sceneState = { gx, gz, truck, truckGx, truckGy, truckGz, spot, spotTarget, sh, burst1: false, burst2: false };
      return;
    }

    if (sc.id === "skinwalker_road") {
      // Use the REAL Skinwalker mesh from g.skinwalker.mesh!
      const gx = -920, gz = -920;
      this._anchorWorld(gx, gz, false);
      const gy = g.world.getTerrainInfo(gx, gz, false).height;
      const swMesh = (g.skinwalker && g.skinwalker.mesh) ? g.skinwalker.mesh : null;
      if (swMesh) {
        this._recordHiddenObj(swMesh);
        this._snapshotTransform(swMesh);
        if (g.skinwalker && g.skinwalker.headGroup) this._snapshotTransform(g.skinwalker.headGroup);
        swMesh.visible = true;
        this._hideSpritesOn(swMesh);
      }
      const spot = new THREE.SpotLight(0xfff7ed, 7.5, 70, Math.PI * 0.22, 0.5, 1.0);
      const spotTarget = new THREE.Object3D();
      this._addActor(spot); this._addActor(spotTarget); spot.target = spotTarget;
      this._sceneState = { gx, gy, gz, swMesh, spot, spotTarget, screechFired: false };
      return;
    }

    if (sc.id === "arctic_kaiju_cookoff") {
      const gx = -64500, gz = -66400;
      this._anchorWorld(gx, gz, false);
      const tanks = [
        { ...this._buildTrailerCar("t72", "#94a3b8"), offZ: 0,   offX: 0,    evadeDir: 0 },
        { ...this._buildTrailerCar("t72", "#94a3b8"), offZ: -16, offX: 2.2,  evadeDir: 1 },
        { ...this._buildTrailerCar("t72", "#94a3b8"), offZ: -32, offX: -2.2, evadeDir: -1 }
      ];
      // Atomic Breath beam angled STEEPLY DOWN FROM THE SKY (42° elevation from high off-screen!)
      const beamGrp = new THREE.Group();
      const beamDir = new THREE.Vector3(0.74, -0.67, 0.0).normalize(); // Coming down from high sky left!
      const beamQ = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), beamDir);
      const beamCore = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.7, 220, 10), new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));
      beamCore.quaternion.copy(beamQ);
      const beamOuter = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 4.0, 220, 10), new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.45 }));
      beamOuter.quaternion.copy(beamQ);
      beamGrp.add(beamCore, beamOuter);
      beamGrp.visible = false;
      this._addActor(beamGrp);

      const fireball = new THREE.Mesh(new THREE.SphereGeometry(1.0, 14, 12), new THREE.MeshBasicMaterial({ color: 0xffedd5, transparent: true, opacity: 0.95 }));
      fireball.add(new THREE.Mesh(new THREE.SphereGeometry(1.45, 14, 12), new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.65 })));
      fireball.visible = false;
      this._addActor(fireball);

      const flyingTurret = new THREE.Group();
      const matT = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6 });
      flyingTurret.add(new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.5, 0.85, 10), matT));
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 5.2, 8), matT);
      barrel.rotation.x = Math.PI * 0.5; barrel.position.z = 2.6;
      flyingTurret.add(barrel);
      flyingTurret.visible = false;
      this._addActor(flyingTurret);

      const cyanSkyLight = new THREE.PointLight(0x00f0ff, 0, 280);
      const blastLight = new THREE.PointLight(0xff7b00, 0, 180);
      this._addActor(cyanSkyLight); this._addActor(blastLight);

      this._sceneState = {
        gx, gz, tanks, beamGrp, fireball, flyingTurret, cyanSkyLight, blastLight,
        roarFired: false, beamFired: false, boomFired: false
      };
      return;
    }

    if (sc.id === "fat_ape_sanctuary") {
      const f = KK.FAT_APE_FARM || { x: -2400, z: 1850 };
      const gx = f.x || f.cx || -2400, gz = f.z || f.cz || 1850;
      this._anchorWorld(gx, gz, false);
      if (g.fatApeFarm && g.fatApeFarm.group) g.fatApeFarm.group.visible = true;
      // Add a peaceful turboprop (An-2 / Pelikan) flying lazily over Fat Ape's Farm!
      const propPlane = this._prepJet("pelikan", false) || this._prepJet("an2", false);
      const baseH = g.world.getTerrainInfo(gx, gz, false).height;
      const fakeProp = { spec: (KK.PLANES && (KK.PLANES.pelikan || KK.PLANES.an2)) || { id: "pelikan" }, throttle: 0.65, speedKmh: 210, engineRunning: true, altitude: baseH + 45 };
      this._sceneState = { gx, gz, baseH, propPlane, fakeProp };
      return;
    }

    if (sc.id === "mi8_hq_pass") {
      const hqGx = 40, hqGz = 20;
      this._anchorWorld(hqGx, hqGz, false);
      const mi8 = g.planes && g.planes._buildAircraftMesh ? g.planes._buildAircraftMesh("mi8") : null;
      if (mi8) this._addActor(mi8);
      const k1 = (g.savannaMechas && g.savannaMechas.getKrasnoMecha) ? g.savannaMechas.getKrasnoMecha("krasno_01") : null;
      if (k1) {
        if (k1.root) { k1.root.visible = true; this._hideSpritesOn(k1.root); }
        k1.gx = k1.homeX; k1.gz = k1.homeZ; k1.yaw = k1.homeYaw; k1.mode = "sentry"; k1.danceEgg = null;
      }
      const baseH = g.world.getTerrainInfo(hqGx, hqGz, false).height;
      const fakeHeli = { spec: (KK.PLANES && KK.PLANES.mi8) || { id: "mi8", isHelicopter: true }, throttle: 0.85, speedKmh: 165, engineRunning: true, altitude: baseH + 56 };
      this._sceneState = { hqGx, hqGz, baseH, mi8, k1, fakeHeli };
      return;
    }

    if (sc.id === "mecha_dance_stinger") {
      const k1 = (g.savannaMechas && g.savannaMechas.getKrasnoMecha) ? g.savannaMechas.getKrasnoMecha("krasno_01") : null;
      const mx = k1 ? k1.homeX : 185, mz = k1 ? k1.homeZ : 82;
      this._anchorWorld(mx, mz, false);
      const dancerGx = mx + 34, dancerGz = mz + 6;
      const dancerGy = g.world.getTerrainInfo(dancerGx, dancerGz, false).height;
      if (k1) {
        if (k1.root) { k1.root.visible = true; this._hideSpritesOn(k1.root); }
        k1.gx = mx; k1.gz = mz; k1.mode = "sentry";
        k1.yaw = Math.atan2(dancerGx - mx, dancerGz - mz);
        k1.danceEgg = { phase: "look", timer: 0.45, dancerX: dancerGx, dancerZ: dancerGz, linger: 6.0, lastKickHalf: -1, toasted: true };
      }
      const avatar = KK.VehicleBuilder.buildHumanAvatar("COURIER", 0x3a86ff, g.charProfile || null);
      this._addActor(avatar);
      this._sceneState = { k1, mx, mz, dancerGx, dancerGy, dancerGz, avatar, lastStompIdx: -1, playedServo: false };
      return;
    }

    if (sc.id === "frontier_title") {
      const gx = 120, gz = -180;
      this._anchorWorld(gx, gz, true);
      const baseH = g.world.getTerrainInfo(gx, gz, false).height;
      this._sceneState = { gx, gz, baseH };
    }
  }

  // --------------------------------------------------------------------------
  // 20-SCENE PER-FRAME ANIMATION, CAMERA EFFECTS & RENDER
  // --------------------------------------------------------------------------
  _renderSceneFrame(sc, t, dt, isWarmup = false) {
    const g = this.game;
    const s = this._sceneState;
    let focusGx = 0, focusGy = 10, focusGz = 0;
    let stormMods = { originX: g.world.originX, originZ: g.world.originZ };
    let camLerpSpeed = 5.5;
    let lockCameraDirect = false;
    let camRollRad = 0;
    let envAudioOpts = null;

    // 1. STARTING GRID FLYBY
    if (sc.id === "gp_startline_flyby" && s.cars) {
      const p = t / sc.duration;
      let flybyShake = 0;
      const carSamples = [];
      for (let i = 0; i < s.cars.length; i++) {
        const c = s.cars[i];
        const distAlong = -160 + (t - c.launchT) * c.speed;
        const cx = s.midPt.x + s.dir.x * distAlong + s.right.x * c.laneOff;
        const cz = s.midPt.z + s.dir.z * distAlong + s.right.z * c.laneOff;
        const cy = g.world.getTerrainInfo(cx, cz, false).height + 0.14;
        g.world.toLocal(cx, cy, cz, c.rig.root.position);
        const bounce = Math.sin(t * 26 + i * 2.1) * 0.018;
        c.rig.root.rotation.set(bounce * 0.4, s.yaw, 0);
        this._animateCarVisuals(c, dt, { speedKmh: c.speed * 3.6, rpm: 7600, steerAngle: 0, roll: 0, bounceY: bounce });
        const prox = Math.max(0, 1 - Math.abs(distAlong + 12) / 36);
        flybyShake = Math.max(flybyShake, prox * prox);
        carSamples.push({ x: cx, z: cz, vx: s.dir.x * c.speed, vz: s.dir.z * c.speed, baseRpm: i === 2 ? 6600 : (i === 1 ? 6900 : 7200), speedKmh: c.speed * 3.6, engSpec: c.engSpec, twinTurbo: c.twinTurbo, boostPsi: c.boostPsi, throttle: 1.0 });
      }
      const camGx = s.midPt.x + s.right.x * (10.2 - p * 3.8) - s.dir.x * (18 - p * 8) + Math.sin(t * 58) * 0.14 * flybyShake;
      const camGz = s.midPt.z + s.right.z * (10.2 - p * 3.8) - s.dir.z * (18 - p * 8);
      const camGy = g.world.getTerrainInfo(camGx, camGz, false).height + 4.8 - p * 1.6 + Math.cos(t * 67) * 0.11 * flybyShake;
      if (!isWarmup) this._driveRealCarDopplerAudio(dt, camGx, camGz, carSamples);
      g.world.toLocal(camGx, camGy, camGz, this._tmpCamPos);
      g.world.toLocal(s.midPt.x + s.dir.x * (44 + p * 24), g.world.getTerrainInfo(s.midPt.x, s.midPt.z, false).height + 1.1, s.midPt.z + s.dir.z * (44 + p * 24), this._tmpLookAt);
      lockCameraDirect = true;
      focusGx = s.midPt.x; focusGy = camGy; focusGz = s.midPt.z;
      envAudioOpts = { weather: "clear", isNight: false, speedKmh: 25 };
    }

    // 2. COPSE APEX DRIFT
    else if (sc.id === "gp_apex_drift" && s.cars && s.curve) {
      const p = t / sc.duration;
      const baseU = Math.min(0.82, 0.08 + p * 0.72);
      let leadGx = s.apexPt.x, leadGy = 10, leadGz = s.apexPt.z;
      const carSamples = [];
      for (let i = 0; i < s.cars.length; i++) {
        const c = s.cars[i];
        const u = Math.max(0.01, Math.min(0.985, baseU + c.uOffset));
        const pos = s.curve.getPointAt(u), tang = s.curve.getTangentAt(u), tangAhead = s.curve.getTangentAt(Math.min(0.995, u + 0.04));
        const targetYaw = Math.atan2(tang.x, tang.z), aheadYaw = Math.atan2(tangAhead.x, tangAhead.z);
        let dYaw = aheadYaw - targetYaw; while (dYaw > Math.PI) dYaw -= Math.PI * 2; while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        if (c.smoothYaw === null) c.smoothYaw = targetYaw;
        let yawErr = targetYaw - c.smoothYaw; while (yawErr > Math.PI) yawErr -= Math.PI * 2; while (yawErr < -Math.PI) yawErr += Math.PI * 2;
        c.smoothYaw += yawErr * Math.min(1, dt * 8.5);
        const rightX = Math.cos(c.smoothYaw), rightZ = -Math.sin(c.smoothYaw);
        const vx = pos.x + rightX * c.laneOff, vz = pos.z + rightZ * c.laneOff;
        const vy = g.world.getTerrainInfo(vx, vz, false).height + 0.14;
        const slipAngle = Math.max(-0.42, Math.min(0.42, dYaw * 2.1 * c.driftMult));
        const bodyRoll = Math.max(-0.075, Math.min(0.075, -dYaw * 0.75 * (i === 0 ? 0.6 : 1.15)));
        const bounce = Math.sin(t * 18 + i * 1.7) * 0.022;
        const carSpd = i === 0 ? 52 : 49;
        g.world.toLocal(vx, vy, vz, c.rig.root.position);
        c.rig.root.rotation.set(0.018 + bounce * 0.3, c.smoothYaw + slipAngle, bodyRoll);
        this._animateCarVisuals(c, dt, { speedKmh: carSpd * 3.6, rpm: 6800 + (i > 0 ? 600 : 0), steerAngle: Math.max(-0.42, Math.min(0.42, i === 0 ? dYaw * 1.4 : -slipAngle * 0.85)), roll: bodyRoll, bounceY: bounce });
        carSamples.push({ x: vx, z: vz, vx: tang.x * carSpd, vz: tang.z * carSpd, baseRpm: i === 2 ? 6400 : (i === 1 ? 6700 : 7000), speedKmh: carSpd * 3.6, engSpec: c.engSpec, twinTurbo: c.twinTurbo, boostPsi: c.boostPsi, throttle: 0.92 });
        if (!isWarmup && i > 0 && Math.abs(slipAngle) > 0.12 && g.particles && g.particles.emitFrostOrSand && Math.random() < 0.55) g.particles.emitFrostOrSand(vx, vy + 0.25, vz, true, 1);
        if (i === 1) { leadGx = vx; leadGy = vy; leadGz = vz; }
      }
      const camGx = s.apexPt.x - 18 + p * 6, camGz = s.apexPt.z - 22 + p * 5;
      const camGy = g.world.getTerrainInfo(camGx, camGz, false).height + 2.35;
      if (!isWarmup) this._driveRealCarDopplerAudio(dt, camGx, camGz, carSamples);
      g.world.toLocal(camGx, camGy, camGz, this._tmpCamPos);
      g.world.toLocal(leadGx, leadGy + 0.95, leadGz, this._tmpLookAt);
      focusGx = leadGx; focusGy = leadGy; focusGz = leadGz;
      envAudioOpts = { weather: "clear", isNight: false, speedKmh: 20 };
    }

    // 3. OFF-ROAD MUD — KAMAZ FOLLOWED BY HILUX WITH REAL TERRAIN-DRIVEN SUSPENSION (NO ARTIFICIAL BOUNCE!)
    else if (sc.id === "taiga_mud_offroad" && s.kamaz && s.hilux) {
      const p = t / sc.duration;
      const yaw = Math.PI * 0.45;
      const fwdX = Math.sin(yaw), fwdZ = Math.cos(yaw);
      const rX = Math.cos(yaw), rZ = -Math.sin(yaw);

      const sampleTerrainPose = (cx, cz, halfL, halfW) => {
        const hC = g.world.getTerrainInfo(cx, cz, false).height;
        const hF = g.world.getTerrainInfo(cx + fwdX * halfL, cz + fwdZ * halfL, false).height;
        const hB = g.world.getTerrainInfo(cx - fwdX * halfL, cz - fwdZ * halfL, false).height;
        const hL = g.world.getTerrainInfo(cx - rX * halfW,   cz - rZ * halfW,   false).height;
        const hR = g.world.getTerrainInfo(cx + rX * halfW,   cz + rZ * halfW,   false).height;
        const pitch = Math.atan2(hB - hF, halfL * 2);
        const roll  = Math.atan2(hL - hR, halfW * 2);
        return { hC, pitch, roll };
      };

      const kx = s.gx + fwdX * (t * 8.2), kz = s.gz + fwdZ * (t * 8.2);
      const kPose = sampleTerrainPose(kx, kz, 3.1, 1.3);
      g.world.toLocal(kx, kPose.hC + 0.16, kz, s.kamaz.rig.root.position);
      s.kamaz.rig.root.rotation.set(kPose.pitch, yaw, kPose.roll);
      this._animateCarVisuals(s.kamaz, dt, { speedKmh: 34, rpm: 2350, steerAngle: 0, roll: kPose.roll * 0.5, bounceY: 0 });

      const hx = kx - fwdX * 12.5 + rX * 1.4, hz = kz - fwdZ * 12.5 + rZ * 1.4;
      const hPose = sampleTerrainPose(hx, hz, 2.2, 1.0);
      g.world.toLocal(hx, hPose.hC + 0.14, hz, s.hilux.rig.root.position);
      s.hilux.rig.root.rotation.set(hPose.pitch, yaw, hPose.roll);
      this._animateCarVisuals(s.hilux, dt, { speedKmh: 34, rpm: 2800, steerAngle: 0, roll: hPose.roll * 0.5, bounceY: 0 });

      const camGx = kx - fwdX * 5.0 + rX * (9.5 - p * 3.0);
      const camGz = kz - fwdZ * 5.0 + rZ * (9.5 - p * 3.0);
      const camGy = g.world.getTerrainInfo(camGx, camGz, false).height + 2.1;
      if (!isWarmup) {
        this._driveRealCarDopplerAudio(dt, camGx, camGz, [{ x: kx, z: kz, vx: fwdX * 8.2, vz: fwdZ * 8.2, baseRpm: 2350, speedKmh: 34, engSpec: s.kamaz.engSpec, throttle: 1.0 }]);
        if (g.particles && g.particles.emitFrostOrSand && Math.random() < 0.65) g.particles.emitFrostOrSand(kx - fwdX * 3, kPose.hC + 0.3, kz - fwdZ * 3, false, 1);
      }
      g.world.toLocal(camGx, camGy, camGz, this._tmpCamPos);
      g.world.toLocal((kx + hx) * 0.5, (kPose.hC + hPose.hC) * 0.5 + 1.4, (kz + hz) * 0.5, this._tmpLookAt);
      lockCameraDirect = true;
      focusGx = kx; focusGy = kPose.hC; focusGz = kz;
      envAudioOpts = { weather: "overcast", isNight: false, speedKmh: 34 };
    }

    // 4. OSTROV TROPIKA VOLCANO RALLY
    else if (sc.id === "tropika_volcano_rally" && s.car) {
      const p = t / sc.duration;
      const vx = s.gx + t * 28, vz = s.gz - t * 14 + Math.sin(t * 1.2) * 14;
      const vy = g.world.getTerrainInfo(vx, vz, false).height + 0.15;
      const yaw = Math.atan2(28, -14 + Math.cos(t * 1.2) * 16.8);
      const roll = Math.sin(t * 1.2) * 0.07;
      g.world.toLocal(vx, vy, vz, s.car.rig.root.position);
      s.car.rig.root.rotation.set(0.02, yaw + Math.sin(t * 1.2) * 0.22, roll);
      this._animateCarVisuals(s.car, dt, { speedKmh: 128, rpm: 6400, steerAngle: -Math.sin(t * 1.2) * 0.25, roll, bounceY: Math.sin(t * 16) * 0.03 });
      const camGx = vx - 14 + p * 8, camGz = vz + 18;
      const camGy = vy + 6.5 + p * 5.0;
      if (!isWarmup) this._driveRealCarDopplerAudio(dt, camGx, camGz, [{ x: vx, z: vz, vx: 28, vz: -14, baseRpm: 6400, speedKmh: 128, engSpec: s.car.engSpec, twinTurbo: true, boostPsi: 18, throttle: 1.0 }]);
      g.world.toLocal(camGx, camGy, camGz, this._tmpCamPos);
      g.world.toLocal(vx + 6, vy + 1.2, vz - 3, this._tmpLookAt);
      camRollRad = -0.08 * Math.sin(p * Math.PI);
      focusGx = vx; focusGy = vy; focusGz = vz;
      envAudioOpts = { weather: "clear", isNight: false, speedKmh: 128 };
    }

    // 5. AN-225 + K-34 LENS WIPE
    else if (sc.id === "an225_jet_wipe") {
      const ax = s.gx, az = s.gz - t * 74, ay = s.gy + Math.sin(t * 0.55) * 1.8, bank = Math.sin(t * 0.4) * 0.05;
      if (s.an225) { g.world.toLocal(ax, ay, az, s.an225.position); s.an225.rotation.set(0.02, Math.PI, bank); }
      if (s.escL) { g.world.toLocal(ax - 58, ay + 4 + Math.sin(t * 1.1) * 0.9, az + 14, s.escL.position); s.escL.rotation.set(0.01, Math.PI, bank + Math.sin(t * 1.1) * 0.05); }
      const p = t / sc.duration;
      const camX = ax + 48 + p * 38, camY = ay + 18 - p * 6, camZ = az - 88 + p * 110;
      g.world.toLocal(camX, camY, camZ, this._tmpCamPos);
      g.world.toLocal(ax + 6, ay + 2, az - 4, this._tmpLookAt);
      if (s.escR) {
        const wipeStart = sc.duration - 1.35;
        if (t < wipeStart) { s.escR.visible = false; } else {
          s.escR.visible = true;
          const wp = Math.min(1.0, (t - wipeStart) / 1.15);
          if (!isWarmup && !s.firedWipeSfx && wp > 0.05) { s.firedWipeSfx = true; this._playJetLensWipeSfx(); }
          const jx = (ax - 140) + (camX + 26 - (ax - 140)) * wp;
          const jy = (ay + 55) + (camY - 6 - (ay + 55)) * wp;
          const jz = (az + 180) + (camZ - 36 - (az + 180)) * wp;
          g.world.toLocal(jx, jy, jz, s.escR.position);
          s.escR.rotation.set(-0.14, Math.atan2(camX + 26 - (ax - 140), camZ - 36 - (az + 180)), -1.15 * wp);
          if (wp > 0.86 && this._dom) this._dom.shutter.classList.add("active");
        }
      }
      if (!isWarmup && g.audio && g.audio.updatePlaneEngine && s.fakePlane) g.audio.updatePlaneEngine(s.fakePlane, 0, dt);
      focusGx = ax; focusGy = ay; focusGz = az;
      envAudioOpts = { weather: "overcast", isNight: false, altitude: ay, speedKmh: 620 };
    }

    // 6. TWIN BOATS IN STORM (1.7S THUNDER DELAY)
    else if (sc.id === "twin_boats_storm") {
      if (g.weather) { g.weather.stormEnergy = 1.0; g.weather.rainIntensity = 1.0; }
      const bx = s.gx - t * 10.5, bz = s.gz + t * 8.5, by = s.seaL + 0.3 + Math.sin(t * 2.3) * 1.1;
      const bPitch = Math.cos(t * 2.0) * 0.065, bRoll = Math.sin(t * 1.7) * 0.085;
      if (s.bargeMesh) { g.world.toLocal(bx, by, bz, s.bargeMesh.position); s.bargeMesh.rotation.set(bPitch, -0.85, bRoll); }
      if (s.deckTank && s.deckTank.rig) { g.world.toLocal(bx, by + 1.85, bz, s.deckTank.rig.root.position); s.deckTank.rig.root.rotation.set(bPitch, -0.85, bRoll); }
      const px = bx - 22 - t * 3.8, pz = bz + 16 + t * 2.6, py = s.seaL + 0.35 + Math.sin(t * 2.9 + 1.2) * 1.25;
      if (s.patrolMesh) { g.world.toLocal(px, py, pz, s.patrolMesh.position); s.patrolMesh.rotation.set(Math.cos(t * 2.6) * 0.09, -0.82, Math.sin(t * 2.1) * 0.12); }
      const camX = bx + 38 - t * 2.4, camZ = bz + 34 - t * 3.0, camY = s.seaL + 16 + Math.sin(t * 1.3) * 1.2;
      const lookX = (bx + px + s.bridgeX) / 3, lookY = s.seaL + 11, lookZ = (bz + pz + s.bridgeZ) / 3;
      g.world.toLocal(camX, camY, camZ, this._tmpCamPos); g.world.toLocal(lookX, lookY, lookZ, this._tmpLookAt);
      const bolt1On = (t > 1.15 && t < 1.36) || (t > 1.42 && t < 1.54);
      const bolt2On = (t > 3.85 && t < 4.06) || (t > 4.12 && t < 4.24);
      if (s.boltGroup) {
        s.boltGroup.visible = (!isWarmup && (bolt1On || bolt2On));
        if (s.boltGroup.visible) {
          const dx = lookX - camX, dz = lookZ - camZ, dLen = Math.hypot(dx, dz) || 1;
          const sideOff = bolt1On ? -65 : 75;
          const bgx = camX + (dx / dLen) * 380 - (dz / dLen) * sideOff;
          const bgz = camZ + (dz / dLen) * 380 + (dx / dLen) * sideOff;
          g.world.toLocal(bgx, s.seaL - 5, bgz, s.boltGroup.position);
          s.boltGroup.rotation.y = Math.atan2(camX - bgx, camZ - bgz);
        }
      }
      if (!isWarmup) {
        if (!s.thunder1 && t > 2.85) { s.thunder1 = true; this._playThunderRumble(); }
        if (!s.thunder2 && t > 5.55) { s.thunder2 = true; this._playThunderRumble(); }
        if (g.audio && g.audio.updateBoatAudio && s.fakeBoat) g.audio.updateBoatAudio(s.fakeBoat, 0.92, false);
      }
      focusGx = bx; focusGy = by + 6; focusGz = bz;
      envAudioOpts = { weather: "storm", isNight: false, speedKmh: 50, hurricaneIntensity: 0.85, seaDread: 0.35 };
    }

    // 7. DOGFIGHT PART 1 — TIGHT CLOSE-QUARTERS SCISSOR FIGHT (NO AA TRACERS, ACCURATE CAMERA!)
    else if (sc.id === "bastion_dogfight_1") {
      const p = t / sc.duration;
      // Tight sweeping combat arc so BOTH jets fill the frame clearly and dynamically!
      const ang = p * 1.85;
      const rad = 165;
      const jx = s.gx + Math.sin(ang) * rad;
      const jz = s.gz + Math.cos(ang) * rad;
      const jy = 250 + Math.sin(p * Math.PI * 2) * 28;
      const jYaw = ang + Math.PI * 0.5;
      const jRoll = -0.95 * Math.cos(p * Math.PI);
      if (s.k34) { g.world.toLocal(jx, jy, jz, s.k34.position); s.k34.rotation.set(Math.cos(p * Math.PI * 2) * 0.22, jYaw, jRoll); }

      // Falke-140 VTOL right on K-34's six, weaving aggressively in a tight ~32m rolling scissors!
      const fAng = ang - 0.19;
      const weave = Math.sin(t * 2.2) * 14;
      const fx = s.gx + Math.sin(fAng) * (rad + weave);
      const fz = s.gz + Math.cos(fAng) * (rad + weave);
      const fy = jy + 7 + Math.cos(t * 2.2) * 8;
      const fYaw = fAng + Math.PI * 0.5;
      if (s.falke) { g.world.toLocal(fx, fy, fz, s.falke.position); s.falke.rotation.set(Math.cos(p * Math.PI * 2) * 0.18, fYaw, -0.85 + Math.sin(t * 2.2) * 0.45); }

      // Incoming missile aligned strictly along its velocity vector between Falke and K-34!
      const mT = (t * 0.65) % 1.0;
      const mx = fx + (jx - fx) * mT, my = fy + (jy - fy) * mT, mz = fz + (jz - fz) * mT;
      if (s.missile) {
        g.world.toLocal(mx, my, mz, s.missile.position);
        this._tmpDir.set(jx - fx, jy - fy, jz - fz).normalize();
        s.missile.quaternion.setFromUnitVectors(this._tmpUp, this._tmpDir);
      }
      if (s.flares) {
        s.flares.forEach((fl, idx) => {
          const flAge = t - (1.8 + idx * 0.16);
          fl.visible = (flAge > 0 && flAge < 2.2);
          if (fl.visible) {
            g.world.toLocal(jx - Math.sin(jYaw) * flAge * 22 + (idx - 2.5) * 3.5, jy - flAge * flAge * 5.5, jz - Math.cos(jYaw) * flAge * 22, fl.position);
          }
        });
      }

      if (!isWarmup) {
        if (!s.rwrFired && t > 1.2) { s.rwrFired = true; this._playCombatSfx("rwr_chirp"); }
        if (g.audio && g.audio.updatePlaneEngine && s.fakePlane) g.audio.updatePlaneEngine(s.fakePlane, 0, dt);
      }

      // Direct zero-lag chase camera tucked close (~28m) behind & slightly outside Falke looking right through BOTH jets!
      const midX = (jx + fx) * 0.5, midY = (jy + fy) * 0.5, midZ = (jz + fz) * 0.5;
      const camX = fx - Math.sin(fYaw) * 26 + Math.cos(fYaw) * (16 - p * 10);
      const camZ = fz - Math.cos(fYaw) * 26 - Math.sin(fYaw) * (16 - p * 10);
      const camY = fy + 8 - p * 4;
      g.world.toLocal(camX, camY, camZ, this._tmpCamPos);
      g.world.toLocal(midX, midY, midZ, this._tmpLookAt);
      lockCameraDirect = true;
      camRollRad = -0.18 * Math.sin(p * Math.PI);
      focusGx = midX; focusGy = midY; focusGz = midZ;
      envAudioOpts = { weather: "overcast", isNight: false, altitude: midY, speedKmh: 920 };
    }

    // 8. DOGFIGHT PART 2 — FLAK DIVE (LASER-STRAIGHT VELOCITY-ALIGNED AA TRACERS!)
    else if (sc.id === "bastion_dogfight_2") {
      const p = t / sc.duration;
      const jx = s.gx - 80 + p * 180;
      const jz = s.gz + 1650 - p * 480;
      const jy = 115 - Math.sin(p * Math.PI * 0.85) * 62;
      const jYaw = Math.atan2(180, -480);
      if (s.k34) { g.world.toLocal(jx, jy, jz, s.k34.position); s.k34.rotation.set(p > 0.6 ? 0.25 : -0.18, jYaw, Math.sin(p * Math.PI * 2) * 0.65); }
      if (s.falke) { g.world.toLocal(jx + 42, jy + 20, jz + 65, s.falke.position); s.falke.rotation.set(-0.15, jYaw, 0.35); }
      if (s.missile) {
        g.world.toLocal(jx - 8 + p * 35, jy - 4, jz + 90 - p * 160, s.missile.position);
        this._tmpDir.set(35, 0, -160).normalize();
        s.missile.quaternion.setFromUnitVectors(this._tmpUp, this._tmpDir);
      }
      // Advance each tracer STRICTLY along its own straight flight direction vector (origin + dir * dist)!
      if (s.tracers) {
        s.tracers.forEach((tr) => {
          const dist = ((t * 280 + tr.seed * 260) % 340);
          const tx = tr.originX + tr.dir.x * dist;
          const ty = 12 + tr.dir.y * dist;
          const tz = tr.originZ + tr.dir.z * dist;
          g.world.toLocal(tx, ty, tz, tr.mesh.position);
        });
      }
      const shake = Math.sin(t * 48) * 0.32;
      if (!isWarmup) {
        if (!s.flak1 && t > 1.2) { s.flak1 = true; this._playCombatSfx("flak_boom"); }
        if (!s.flak2 && t > 3.1) { s.flak2 = true; this._playCombatSfx("flak_boom"); }
        if (g.audio && g.audio.updatePlaneEngine && s.fakePlane) g.audio.updatePlaneEngine(s.fakePlane, 0, dt);
      }
      g.world.toLocal(jx - Math.sin(jYaw) * 28 + 12 + shake, jy + 7 + shake * 0.5, jz - Math.cos(jYaw) * 28 + 8, this._tmpCamPos);
      g.world.toLocal(jx + Math.sin(jYaw) * 35, jy - 5, jz + Math.cos(jYaw) * 35, this._tmpLookAt);
      lockCameraDirect = true;
      camRollRad = 0.14 * Math.sin(p * Math.PI * 1.5);
      focusGx = jx; focusGy = jy; focusGz = jz;
      envAudioOpts = { weather: "overcast", isNight: false, altitude: jy, speedKmh: 940 };
    }

    // 9. BASTION-140 D-DAY ASSAULT — PINDAD HARIMAU (ANIMATED TRACKS, TURRET & 105MM CANNON FIRE!)
    else if (sc.id === "bastion_dday_assault" && s.harimau) {
      const p = t / sc.duration;
      const vx = s.gx + Math.sin(t * 0.5) * 3.5, vz = s.gz - t * 10.5;
      const vy = g.world.getTerrainInfo(vx, vz, false).height + 0.18;
      g.world.toLocal(vx, vy, vz, s.harimau.rig.root.position);
      s.harimau.rig.root.rotation.set(0, Math.PI, 0);

      // Smoothly sweep turret onto Bastion-140 bunkers and fire 105mm main gun at t=1.9s & t=4.5s!
      const turYaw = Math.sin(t * 0.75) * 0.38;
      const shot1Age = t - 1.9, shot2Age = t - 4.5;
      const flashOn = (shot1Age >= 0 && shot1Age < 0.18) || (shot2Age >= 0 && shot2Age < 0.18);
      s.harimau.wheelRot += dt * 18.0;
      const sp = s.harimau.wheelRot;
      if (s.harimau.rig.updateVisuals) {
        s.harimau.rig.updateVisuals(dt, {
          rideHeight: 0.34, hoodOpen: false, xrayActive: false, engineRunning: true,
          speedKmh: 38, rpm: 2300, throttle: 0.9, brake: 0, steerAngle: 0, headlights: true, headlightsOn: true,
          turretYaw: turYaw, gunPitch: 0.08,
          btrFlashTimer: flashOn ? 0.15 : 0,
          t72FlashTimer: flashOn ? 0.15 : 0,
          wheelSpins: [sp, sp, sp, sp, sp, sp, sp, sp, sp, sp, sp, sp]
        });
      }

      // Glowing outgoing 105mm shell streaking out of the barrel + muzzle flash light!
      const activeShotAge = (shot2Age >= 0 && shot2Age < 0.85) ? shot2Age : ((shot1Age >= 0 && shot1Age < 0.85) ? shot1Age : -1);
      if (s.shellOrb && s.muzzleLight) {
        s.shellOrb.visible = (!isWarmup && activeShotAge >= 0);
        const fireYaw = Math.PI + turYaw;
        if (s.shellOrb.visible) {
          const dS = 5.5 + activeShotAge * 165;
          g.world.toLocal(vx + Math.sin(fireYaw) * dS, vy + 2.25 + activeShotAge * 4, vz + Math.cos(fireYaw) * dS, s.shellOrb.position);
        }
        g.world.toLocal(vx + Math.sin(fireYaw) * 5.2, vy + 2.3, vz + Math.cos(fireYaw) * 5.2, s.muzzleLight.position);
        s.muzzleLight.intensity = (!isWarmup && flashOn) ? 28 : 0;
      }

      if (s.tracers) {
        s.tracers.forEach((tr) => {
          const dist = ((t * 160 + tr.seed * 120) % 150);
          g.world.toLocal(vx + tr.offX + tr.dir.x * dist, vy + 3.0 + tr.dir.y * dist, vz - 110 + tr.dir.z * dist, tr.mesh.position);
        });
      }

      if (this._dom) this._dom.flir.classList.toggle("active", !isWarmup && t >= 3.1 && t <= 4.3);
      if (!isWarmup) {
        if (!s.shot1 && t >= 1.9) { s.shot1 = true; this._playCombatSfx("flak_boom"); }
        if (!s.shot2 && t >= 4.5) { s.shot2 = true; this._playCombatSfx("flak_boom"); }
        this._driveRealCarDopplerAudio(dt, vx + 12, vz + 14, [{ x: vx, z: vz, vx: 0, vz: -10.5, baseRpm: 2300, speedKmh: 38, engSpec: s.harimau.engSpec, isTracked: true, throttle: 0.9 }]);
      }
      const camGx = vx + 11 - p * 4, camGz = vz + 13;
      const camGy = g.world.getTerrainInfo(camGx, camGz, false).height + 2.4 + (flashOn ? 0.25 : 0);
      g.world.toLocal(camGx, camGy, camGz, this._tmpCamPos);
      g.world.toLocal(vx, vy + 1.8, vz - 10, this._tmpLookAt);
      camRollRad = 0.065;
      focusGx = vx; focusGy = vy; focusGz = vz;
      envAudioOpts = { weather: "overcast", isNight: false, speedKmh: 38 };
    }

    // 10. 5-STAR MILITSIYA PURSUIT — REAL DRY ROAD ONLY + ARMED BTR-80 + TWIN JIMNYS!
    else if (sc.id === "militsiya_pursuit" && s.runner) {
      const p = t / sc.duration;
      const dist = 35 + t * 30;
      const rx = s.pA.x + s.dir.x * dist, rz = s.pA.z + s.dir.z * dist;
      const ry = g.world.getTerrainInfo(rx, rz, false).height + 0.14;
      g.world.toLocal(rx, ry, rz, s.runner.rig.root.position);
      s.runner.rig.root.rotation.set(0, s.yaw, 0);
      this._animateCarVisuals(s.runner, dt, { speedKmh: 155, rpm: 7100, steerAngle: 0, roll: 0, bounceY: 0 });

      const bDist = dist - 14;
      const bx = s.pA.x + s.dir.x * bDist - s.right.x * 2.2, bz = s.pA.z + s.dir.z * bDist - s.right.z * 2.2;
      const by = g.world.getTerrainInfo(bx, bz, false).height + 0.16;
      g.world.toLocal(bx, by, bz, s.armedBtr.rig.root.position); s.armedBtr.rig.root.rotation.set(0, s.yaw, 0);
      s.armedBtr.wheelRot += dt * 36;
      if (s.armedBtr.rig.updateVisuals) {
        const sp = s.armedBtr.wheelRot;
        s.armedBtr.rig.updateVisuals(dt, {
          rideHeight: 0.34, hoodOpen: false, xrayActive: false, engineRunning: true,
          speedKmh: 150, rpm: 3200, throttle: 1, brake: 0, steerAngle: 0, headlights: true, headlightsOn: true,
          hasBtrTurret: true, turretYaw: Math.sin(t * 1.5) * 0.25, gunPitch: 0.04,
          wheelSpins: [sp, sp, sp, sp, sp, sp, sp, sp]
        });
      }

      const j1Dist = dist - 22, j2Dist = dist - 30;
      const j1x = s.pA.x + s.dir.x * j1Dist + s.right.x * 2.3, j1z = s.pA.z + s.dir.z * j1Dist + s.right.z * 2.3;
      const j2x = s.pA.x + s.dir.x * j2Dist - s.right.x * 2.1, j2z = s.pA.z + s.dir.z * j2Dist - s.right.z * 2.1;
      const j1y = g.world.getTerrainInfo(j1x, j1z, false).height + 0.14;
      const j2y = g.world.getTerrainInfo(j2x, j2z, false).height + 0.14;
      g.world.toLocal(j1x, j1y, j1z, s.jimny1.rig.root.position); s.jimny1.rig.root.rotation.set(0, s.yaw, 0);
      g.world.toLocal(j2x, j2y, j2z, s.jimny2.rig.root.position); s.jimny2.rig.root.rotation.set(0, s.yaw, 0);
      this._animateCarVisuals(s.jimny1, dt, { speedKmh: 152, rpm: 5900, steerAngle: 0, roll: 0, bounceY: 0 });
      this._animateCarVisuals(s.jimny2, dt, { speedKmh: 150, rpm: 5800, steerAngle: 0, roll: 0, bounceY: 0 });

      const flash = Math.floor(t * 10) % 2 === 0;
      g.world.toLocal(j1x, j1y + 2.8, j1z, s.sirenL.position); s.sirenL.intensity = flash ? 10 : 0;
      g.world.toLocal(bx,  by  + 3.4, bz,  s.sirenR.position); s.sirenR.intensity = flash ? 0 : 10;

      const camDist = dist + 14 - p * 26;
      const camGx = s.pA.x + s.dir.x * camDist + s.right.x * 8.5;
      const camGz = s.pA.z + s.dir.z * camDist + s.right.z * 8.5;
      const camGy = g.world.getTerrainInfo(camGx, camGz, false).height + 1.95;
      if (!isWarmup) {
        if (!s.sirenStarted && t > 0.2) { s.sirenStarted = true; this._playCombatSfx("siren_wail"); }
        this._driveRealCarDopplerAudio(dt, camGx, camGz, [{ x: rx, z: rz, vx: s.dir.x * 30, vz: s.dir.z * 30, baseRpm: 7100, speedKmh: 155, engSpec: s.runner.engSpec, twinTurbo: true, boostPsi: 18, throttle: 1.0 }]);
      }
      g.world.toLocal(camGx, camGy, camGz, this._tmpCamPos);
      g.world.toLocal(bx, by + 1.3, bz, this._tmpLookAt);
      lockCameraDirect = true;
      focusGx = bx; focusGy = by; focusGz = bz;
      envAudioOpts = { weather: "rain", isNight: true, speedKmh: 155 };
    }

    // 11. ZOLOTOY MEGA-CITY -> BREAKER-TRIP BLACKOUT
    else if (sc.id === "zolotoy_city") {
      const p = t / sc.duration, ang = -0.65 + p * 0.72, rad = 340 - p * 45;
      g.world.toLocal(s.cx + Math.sin(ang) * rad, s.baseH + 38 + p * 230, s.cz + Math.cos(ang) * rad, this._tmpCamPos);
      g.world.toLocal(s.cx, s.baseH + 140 + p * 260, s.cz, this._tmpLookAt);
      if (g.world.updateZolotoyCity) g.world.updateZolotoyCity(dt, g.vehicle, (isWarmup || s._powerCut) ? null : g.audio, false, true, s.cx, s.cz, false);
      if (!isWarmup && !s._powerCut) {
        if (g.audio && g.audio.updateCityAmbience) g.audio.updateCityAmbience(dt, 1.0);
        if (!s.startedPad && t > 0.05) { s.startedPad = true; this._playCityAccent("skyline_pad"); }
        if (!s.playedBell && t > 1.45) { s.playedBell = true; this._playCityAccent("tram_bell"); }
        if (!s.playedHorn && t > 3.90) { s.playedHorn = true; this._playCityAccent("distant_horn"); }
      }
      focusGx = s.cx; focusGy = s.baseH + 80; focusGz = s.cz;
      envAudioOpts = s._powerCut ? null : { weather: "clear", isNight: true, speedKmh: 45 };
    }

    // 12. FORGOTTEN COLOSSUS (DOLLY-ZOOM FOV CREEP + ANSWERING HORN!)
    else if (sc.id === "kneeling_mecha_fog") {
      const p = t / sc.duration;
      if (g.camera && !isWarmup) { g.camera.fov = 38 - p * 6.0; g.camera.updateProjectionMatrix(); }
      const viewAng = s.yaw + 0.42 + p * 0.16, dist = 152 + p * 24;
      const camX = s.mx + Math.sin(viewAng) * dist, camZ = s.mz + Math.cos(viewAng) * dist;
      const camY = Math.max(g.world.getTerrainInfo(camX, camZ, false).height + 7.5, s.baseH + 14 + p * 6);
      if (!isWarmup && !s.answeredHorn && t > 3.75) { s.answeredHorn = true; this._playDistantAnswerHorn(); }
      g.world.toLocal(camX, camY, camZ, this._tmpCamPos);
      g.world.toLocal(s.mx, s.baseH + 22, s.mz, this._tmpLookAt);
      camLerpSpeed = 3.0;
      focusGx = s.mx; focusGy = s.baseH + 18; focusGz = s.mz;
      envAudioOpts = { weather: "fog", isNight: true, speedKmh: 0, seaDread: 0.25 };
    }

    // 13. ABYSSAL DREADNOUGHT — REAL 263M GHOST YAMATO MESH!
    else if (sc.id === "abyssal_dreadnought") {
      const p = t / sc.duration;
      const sx = s.gx, sz = s.gz - t * 6.5, sy = s.seaL + 0.2 + Math.sin(t * 1.1) * 0.7;
      if (s.shipMesh) {
        s.shipMesh.visible = true;
        g.world.toLocal(sx, sy, sz, s.shipMesh.position);
        s.shipMesh.rotation.set(0, 0.28, Math.sin(t * 0.9) * 0.03);
      }
      const camX = sx + 135 - p * 24, camZ = sz + 125 - p * 30, camY = s.seaL + 9.0 + Math.sin(t * 1.8) * 1.1;
      if (s.searchSpot && s.searchTarget) {
        g.world.toLocal(sx, sy + 42, sz, s.searchSpot.position);
        g.world.toLocal(camX + Math.sin(t * 0.9) * 55, camY - 2, camZ, s.searchTarget.position);
      }
      if (!isWarmup && !s.hornFired && t > 0.6) { s.hornFired = true; this._playCombatSfx("dreadnought_horn"); }
      g.world.toLocal(camX, camY, camZ, this._tmpCamPos);
      g.world.toLocal(sx, sy + 20, sz, this._tmpLookAt);
      camRollRad = Math.sin(t * 1.4) * 0.055;
      focusGx = sx; focusGy = sy + 18; focusGz = sz;
      envAudioOpts = { weather: "fog", isNight: true, speedKmh: 0, seaDread: 0.75 };
    }

    // 14. KLAXON STALKER IN PINES
    else if (sc.id === "taiga_cryptid") {
      if (s.truck && s.truck.rig) {
        g.world.toLocal(s.truckGx, s.truckGy + 0.14, s.truckGz, s.truck.rig.root.position);
        s.truck.rig.root.rotation.set(0, 2.35, 0);
        this._animateCarVisuals(s.truck, dt, { speedKmh: 0, rpm: 780, steerAngle: 0, roll: 0, bounceY: 0, throttle: 0 });
      }
      if (s.spot && s.spotTarget) { g.world.toLocal(s.truckGx + 2, s.truckGy + 1.6, s.truckGz - 2, s.spot.position); g.world.toLocal(s.gx + 6, s.truckGy + 2.5, s.gz - 8, s.spotTarget.position); }
      const shGx = s.gx - 12 + t * 3.6, shGz = s.gz - 4 + Math.sin(t * 0.4) * 1.5;
      const shGy = g.world.getTerrainInfo(shGx, shGz, false).height;
      if (s.sh && s.sh.mesh) {
        g.world.toLocal(shGx, shGy, shGz, s.sh.mesh.position); s.sh.mesh.rotation.set(0, Math.PI * 0.46, 0);
        const ph = t * 2.15, sL = Math.sin(ph), sR = Math.sin(ph + Math.PI);
        if (s.sh.legL && s.sh.legL.hip) { s.sh.legL.hip.rotation.x = -sL * 0.42; s.sh.legL.knee.rotation.x = 0.1 + Math.max(0, sL) * 0.45; }
        if (s.sh.legR && s.sh.legR.hip) { s.sh.legR.hip.rotation.x = -sR * 0.42; s.sh.legR.knee.rotation.x = 0.1 + Math.max(0, sR) * 0.45; }
        if (s.sh.headPivot) s.sh.headPivot.rotation.y = Math.sin(t * 0.9) * 0.35;
      }
      if (!isWarmup && g.audio && g.audio.playSirenHeadAnalogBurst) {
        if (!s.burst1 && t > 1.0) { s.burst1 = true; try { g.audio.playSirenHeadAnalogBurst("eas_header", 0.72, -0.2); } catch (_) {} }
        if (!s.burst2 && t > 3.6) { s.burst2 = true; try { g.audio.playSirenHeadAnalogBurst("ghost_voice", 0.78, 0.25); } catch (_) {} }
      }
      const camX = s.gx - 22 + t * 0.7, camZ = s.gz + 16 - t * 0.5;
      g.world.toLocal(camX, g.world.getTerrainInfo(camX, camZ, false).height + 1.55, camZ, this._tmpCamPos);
      g.world.toLocal(shGx, shGy + 5.8 + (t / sc.duration) * 5.2, shGz, this._tmpLookAt);
      focusGx = shGx; focusGy = shGy + 6; focusGz = shGz;
      envAudioOpts = { weather: "fog", isNight: true, threatNear: true, speedKmh: 0 };
    }

    // 15. SKINWALKER — REAL g.skinwalker.mesh!
    else if (sc.id === "skinwalker_road") {
      if (s.swMesh) {
        s.swMesh.visible = true;
        g.world.toLocal(s.gx, s.gy, s.gz, s.swMesh.position);
        // Starts sideways in headlights, then slowly turns straight into the camera!
        const turn = Math.min(1, Math.max(0, (t - 1.3) / 1.5));
        s.swMesh.rotation.set(0, Math.PI * 0.48 * (1 - turn), 0);
        if (g.skinwalker && g.skinwalker.headGroup) {
          g.skinwalker.headGroup.rotation.y = -Math.PI * 0.45 * turn;
        }
      }
      const camGx = s.gx, camGz = s.gz + 14.5 - t * 0.9, camGy = s.gy + 1.45;
      if (s.spot && s.spotTarget) { g.world.toLocal(camGx, camGy + 0.3, camGz, s.spot.position); g.world.toLocal(s.gx, s.gy + 2.0, s.gz, s.spotTarget.position); }
      if (!isWarmup && !s.screechFired && t > sc.duration - 0.35) { s.screechFired = true; this._playCombatSfx("skinwalker_screech"); }
      g.world.toLocal(camGx, camGy, camGz, this._tmpCamPos);
      g.world.toLocal(s.gx, s.gy + 2.1, s.gz, this._tmpLookAt);
      lockCameraDirect = true;
      focusGx = s.gx; focusGy = s.gy + 2; focusGz = s.gz;
      envAudioOpts = { weather: "fog", isNight: true, threatNear: true, speedKmh: 0 };
    }

    // 16. ARCTIC T-72 CONVOY -> SKY-ANGLED ATOMIC BREATH -> CAROUSEL COOK-OFF + SURVIVING TANKS EVADING!
    else if (sc.id === "arctic_kaiju_cookoff" && s.tanks) {
      const p = t / sc.duration;
      const boomT = 5.15;
      const beamStart = 4.05;
      const roarStart = 2.40;
      const moveT = Math.min(t, boomT);
      const leadZ = s.gz + moveT * 9.5;
      const leadX = s.gx;
      const leadY = g.world.getTerrainInfo(leadX, leadZ, false).height + 0.16;

      for (let i = 0; i < s.tanks.length; i++) {
        const tk = s.tanks[i];
        let tx = s.gx + tk.offX;
        let tz = (i === 0 ? leadZ : s.gz + t * 9.5) + tk.offZ;
        let tYaw = 0;
        let tSpd = 34;

        // Surviving T-72 #2 & #3 react smoothly to the carousel detonation — swerving hard away & accelerating!
        if (i > 0 && t > boomT + 0.15) {
          const evT = t - (boomT + 0.15);
          const turnEase = Math.min(1, evT / 1.1);
          tYaw = tk.evadeDir * 1.15 * turnEase;
          tx += tk.evadeDir * (evT * evT * 5.8);
          tz -= evT * 4.5 * turnEase; // Peel back and away from the blast!
          tSpd = 46;
        }
        const ty = g.world.getTerrainInfo(tx, tz, false).height + 0.16;
        g.world.toLocal(tx, ty, tz, tk.rig.root.position);
        tk.rig.root.rotation.set(0, tYaw, 0);
        this._animateCarVisuals(tk, dt, { speedKmh: (i === 0 && t >= boomT) ? 0 : tSpd, rpm: 2300, steerAngle: 0, roll: 0, bounceY: 0 });
      }

      if (!isWarmup && !s.roarFired && t >= roarStart) { s.roarFired = true; this._playCombatSfx("kaiju_screech"); }
      if (!isWarmup && !s.beamFired && t >= beamStart) { s.beamFired = true; this._playCombatSfx("atomic_beam"); }
      if (!isWarmup && !s.boomFired && t >= boomT)     { s.boomFired = true; this._playCombatSfx("carousel_detonation"); }

      const glowBuild = Math.max(0, Math.min(1, (t - roarStart) / 1.5));
      if (s.cyanSkyLight) {
        g.world.toLocal(leadX - 75, leadY + 65, leadZ + 12, s.cyanSkyLight.position);
        s.cyanSkyLight.intensity = (!isWarmup && t >= roarStart && t < boomT + 0.5) ? glowBuild * 24 : 0;
      }

      // Sky-angled Atomic Breath ripping steeply DOWN from high sky-left onto lead T-72!
      if (s.beamGrp) {
        s.beamGrp.visible = (!isWarmup && t >= beamStart && t < boomT + 0.35);
        if (s.beamGrp.visible) {
          g.world.toLocal(leadX - 78, leadY + 72, leadZ, s.beamGrp.position);
          s.beamGrp.scale.set(0.85 + Math.sin(t * 45) * 0.25, 1, 0.85 + Math.cos(t * 45) * 0.25);
        }
      }

      const postBoom = t - boomT;
      if (s.fireball && s.flyingTurret && s.blastLight) {
        const exploded = (!isWarmup && postBoom >= 0);
        s.fireball.visible = exploded;
        s.flyingTurret.visible = exploded;
        if (exploded) {
          const fScale = 2.0 + Math.min(22, postBoom * 18);
          g.world.toLocal(leadX, leadY + 1.8 + postBoom * 4.5, leadZ, s.fireball.position);
          s.fireball.scale.set(fScale, fScale * 1.25, fScale);
          const turY = leadY + 2.2 + postBoom * 28 - postBoom * postBoom * 4.9;
          g.world.toLocal(leadX + postBoom * 3.5, turY, leadZ - postBoom * 2.0, s.flyingTurret.position);
          s.flyingTurret.rotation.set(postBoom * 6.5, postBoom * 4.2, postBoom * 5.0);
          g.world.toLocal(leadX, leadY + 6, leadZ, s.blastLight.position);
          s.blastLight.intensity = Math.max(0, 35 * (1 - postBoom * 0.35));
        } else {
          s.blastLight.intensity = 0;
        }
      }

      const camGx = leadX + 30 - p * 6, camGz = leadZ + 18 - p * 12;
      const shakeAmt = (t >= boomT) ? 1.3 : ((t >= roarStart) ? 0.35 : 0.03);
      const camGy = g.world.getTerrainInfo(camGx, camGz, false).height + 5.2 + Math.sin(t * 52) * shakeAmt;
      if (!isWarmup && t < boomT) {
        this._driveRealCarDopplerAudio(dt, camGx, camGz, [{ x: leadX, z: leadZ, vx: 0, vz: 9.5, baseRpm: 2100, speedKmh: 34, engSpec: s.tanks[0].engSpec, isTracked: true, throttle: 0.85 }]);
      }
      g.world.toLocal(camGx + Math.cos(t * 47) * shakeAmt, camGy, camGz, this._tmpCamPos);
      g.world.toLocal(leadX, leadY + 4.0 + (postBoom > 0 ? postBoom * 2.5 : 0), leadZ - 10, this._tmpLookAt);
      lockCameraDirect = true;
      focusGx = leadX; focusGy = leadY + 4; focusGz = leadZ;
      envAudioOpts = { weather: "snow", isNight: true, speedKmh: 34 };
    }

    // 17. FAT APE'S FARM SANCTUARY + PEACEFUL TURBOPROP FLYOVER!
    else if (sc.id === "fat_ape_sanctuary") {
      const p = t / sc.duration;
      if (s.propPlane) {
        const px = s.gx - 130 + p * 270;
        const pz = s.gz - 45 + Math.sin(p * Math.PI) * 28;
        const py = s.baseH + 46 + Math.sin(t * 0.9) * 1.5;
        g.world.toLocal(px, py, pz, s.propPlane.position);
        s.propPlane.rotation.set(0.02, Math.PI * 0.48, -0.14 * Math.sin(p * Math.PI));
        const ud = s.propPlane.userData || {};
        if (Array.isArray(ud.props)) ud.props.forEach((pr) => { if (pr) pr.rotation.z += dt * 38; });
      }
      if (!isWarmup && g.audio && g.audio.updatePlaneEngine && s.fakeProp) {
        g.audio.updatePlaneEngine(s.fakeProp, 0, dt);
      }
      const camX = s.gx + 46 - p * 24, camZ = s.gz + 44 - p * 14, camY = s.baseH + 14 - p * 2.5;
      g.world.toLocal(camX, camY, camZ, this._tmpCamPos);
      g.world.toLocal(s.gx, s.baseH + 12, s.gz, this._tmpLookAt);
      focusGx = s.gx; focusGy = s.baseH + 12; focusGz = s.gz;
      envAudioOpts = { weather: "clear", isNight: false, inSanctuary: true, speedKmh: 0 };
    }

    // 18. MIL-8 HQ PASS — SAFE HIGH TRAJECTORY WELL CLEAR OF STOIC KRASNO-01!
    else if (sc.id === "mi8_hq_pass") {
      const p = t / sc.duration;
      // Sweeps high (baseH + 58m) and well north of KRASNO-01 (185, 82) so it NEVER looks like crashing into it!
      const hx = -110 + p * 340;
      const hz = -55 + p * 40 - Math.sin(p * Math.PI) * 28;
      const hy = s.baseH + 58 + Math.sin(t * 1.2) * 1.2;
      if (s.mi8) {
        g.world.toLocal(hx, hy, hz, s.mi8.position);
        s.mi8.rotation.set(0.12, Math.atan2(340, 40), -0.16 * Math.sin(p * Math.PI));
        const ud = s.mi8.userData || {};
        if (ud.mainRotor) ud.mainRotor.rotation.y += dt * 26.0;
        if (ud.tailRotor) ud.tailRotor.rotation.x += dt * 42.0;
      }
      if (g.savannaMechas && g.savannaMechas.update && s.k1) {
        s.k1.danceEgg = null;
        g.savannaMechas.update(dt, s.k1.homeX, s.k1.homeZ, null, null, null, null, null, null, null, null);
        for (const m of g.savannaMechas.mechas) if (m && m.root) m.root.visible = (m === s.k1);
      }
      if (!isWarmup && g.audio && g.audio.updatePlaneEngine && s.fakeHeli) g.audio.updatePlaneEngine(s.fakeHeli, 0, dt);
      const camX = s.hqGx + 14 - p * 10, camZ = s.hqGz + 62 - p * 16;
      g.world.toLocal(camX, g.world.getTerrainInfo(camX, camZ, false).height + 5.5, camZ, this._tmpCamPos);
      g.world.toLocal(hx * 0.65 + 185 * 0.35, hy * 0.65 + (s.baseH + 22) * 0.35, hz * 0.65 + 82 * 0.35, this._tmpLookAt);
      focusGx = hx; focusGy = hy; focusGz = hz;
      envAudioOpts = { weather: "clear", isNight: false, altitude: hy, speedKmh: 165 };
    }

    // 19. MORALE PROTOCOL — DANCING KRASNO-01
    else if (sc.id === "mecha_dance_stinger") {
      if (s.avatar) {
        const beat = t * 8.2, hop = Math.abs(Math.sin(beat)), kick = Math.sin(beat);
        g.world.toLocal(s.dancerGx, s.dancerGy + hop * 0.14, s.dancerGz, s.avatar.position);
        s.avatar.rotation.set(0, Math.atan2(s.mx - s.dancerGx, s.mz - s.dancerGz), 0);
        const ud = s.avatar.userData || {};
        if (ud.armL) { ud.armL.rotation.x = -0.85; ud.armL.rotation.z = -0.55; }
        if (ud.armR) { ud.armR.rotation.x = -0.85; ud.armR.rotation.z =  0.55; }
        if (ud.legL) { ud.legL.rotation.x = -Math.max(0, kick) * 1.15 - 0.35; }
        if (ud.legR) { ud.legR.rotation.x = -Math.max(0, -kick) * 1.15 - 0.35; }
      }
      if (g.savannaMechas && g.savannaMechas.update) {
        g.savannaMechas.update(dt, s.dancerGx, s.dancerGz, null, g.particles, isWarmup ? null : g.audio, null, null, null, null, { gx: s.dancerGx, gz: s.dancerGz });
        for (const m of g.savannaMechas.mechas) if (m && m.root) m.root.visible = (m === s.k1);
      }
      if (!isWarmup && g.audio && s.k1 && s.k1.danceEgg) {
        const de = s.k1.danceEgg;
        if (de.phase === "shrug" && !s.playedServo && g.audio.playMechaMetalThump) { s.playedServo = true; try { g.audio.playMechaMetalThump(0.75); } catch (_) {} }
        if (de.phase === "dance") {
          const stompIdx = Math.floor((de.timer * 4.4) / Math.PI);
          if (stompIdx !== s.lastStompIdx) {
            s.lastStompIdx = stompIdx;
            try { if (g.audio.playMechaFootstep) g.audio.playMechaFootstep(0.95, false); if (g.audio.playMechaMetalThump) g.audio.playMechaMetalThump(0.58); } catch (_) {}
          }
        }
      }
      const p = t / sc.duration;
      g.world.toLocal(s.dancerGx + 16 + p * 8, s.dancerGy + 3.2 + p * 6.5, s.dancerGz + 20 - p * 12, this._tmpCamPos);
      g.world.toLocal((s.mx + s.dancerGx) * 0.5, s.dancerGy + 11.5, (s.mz + s.dancerGz) * 0.5, this._tmpLookAt);
      focusGx = s.mx; focusGy = s.dancerGy + 10; focusGz = s.mz;
      envAudioOpts = { weather: "clear", isNight: false, speedKmh: 0 };
    }

    // 20. GRAND FINALE — FRONTIER TITLE DROP
    else if (sc.id === "frontier_title") {
      const p = t / sc.duration;
      g.world.toLocal(s.gx - 180 - p * 190, s.baseH + 85 + p * 120, s.gz + 240 + p * 170, this._tmpCamPos);
      g.world.toLocal(s.gx + 220, s.baseH + 22, s.gz - 180, this._tmpLookAt);
      focusGx = s.gx; focusGy = s.baseH + 120; focusGz = s.gz;
      envAudioOpts = { weather: "clear", isNight: false, altitude: focusGy, speedKmh: 160 };
    }

    // Camera positioning + Dutch tilt / G-load roll
    if (!this._camInitialized || isWarmup || lockCameraDirect) {
      this._smoothCamPos.copy(this._tmpCamPos);
      this._smoothLookAt.copy(this._tmpLookAt);
      this._camInitialized = true;
    } else {
      const alpha = 1 - Math.exp(-camLerpSpeed * Math.min(dt, 0.05));
      this._smoothCamPos.lerp(this._tmpCamPos, alpha);
      this._smoothLookAt.lerp(this._tmpLookAt, alpha);
    }

    g.camera.position.copy(this._smoothCamPos);
    g.camera.lookAt(this._smoothLookAt);
    if (camRollRad !== 0) g.camera.rotateZ(camRollRad);

    g.world.toLocal(focusGx, focusGy, focusGz, this._tmpFocusLocal);
    if (g.weather && g.weather.update) g.weather.update(dt, this._tmpFocusLocal, isWarmup ? null : g.audio, stormMods);
    if (!isWarmup && envAudioOpts && g.audio && g.audio.updateEnvironment) {
      try {
        g.audio.updateEnvironment(dt, Object.assign({
          underwater: false, altitude: focusGy, speedKmh: 0, weather: sc.weather || "clear",
          isNight: false, biomes: g.world.getBiomeWeights ? g.world.getBiomeWeights(focusGx, focusGz) : {},
          riverDist: 999, inSanctuary: false, threatNear: false, sandwormDist: 9999,
          sandwormActive: false, hurricaneIntensity: 0, inEye: false, seaDread: 0, hurricaneEffect: null
        }, envAudioOpts));
      } catch (_) {}
    }
    if (g.particles && g.particles.update) g.particles.update(dt);
    if (g.renderer && !g._contextLost) {
      if (g.renderer.shadowMap && g.renderer.shadowMap.enabled) g.renderer.shadowMap.needsUpdate = true;
      g.renderer.render(g.scene, g.camera);
    }
  }

  // --------------------------------------------------------------------------
  // HUD HIDING & OVERLAY DOM (Includes FLIR thermal-snap layer!)
  // --------------------------------------------------------------------------
  _hideGameHUD(hide, prevList = null) {
    const ids = [
      "hud-top", "mini-radar-wrap", "toast-banner", "achievement-banner",
      "context-prompt", "plane-controls-card", "boat-deck-bar", "xray-hud-panel",
      "work-progress-box", "chat-box", "hud-cargo-box", "hud-dash",
      "hud-foot-panel", "hud-helm", "hud-flight", "quick-controls-popover",
      "quick-controls-dock", "tutorial-box", "armor-viewer-banner",
      "armor-viewer-tooltip", "lwr-fcs-banner", "radar-hud-overlay",
      "shilka-radar-wrap", "aim-reticle", "combat-hitmarker",
      "modal-overlay", "radial-emote-wheel", "status-overlay",
      "gunner-sight-overlay", "underwater-overlay", "windshield-canvas"
    ];
    if (hide) {
      const saved = [];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el) { saved.push([el, el.style.visibility]); el.style.visibility = "hidden"; }
      }
      return saved;
    }
    if (Array.isArray(prevList)) {
      for (const [el, prevVis] of prevList) if (el) el.style.visibility = prevVis;
    }
    return null;
  }

  _ensureDOM() {
    if (this._dom) return;
    const style = document.createElement("style");
    style.id = "kk-live-trailer-v2-style";
    style.textContent = `
      .lt2-root { position: fixed; inset: 0; z-index: 99999; pointer-events: none; overflow: hidden; font-family: ui-sans-serif, system-ui, sans-serif; color: #f8fafc; }
      .lt2-root.hidden { display: none !important; }
      .lt2-bar { position: absolute; left: 0; right: 0; height: ${KK.LIVE_TRAILER_V2_CONFIG.letterboxHeight}; background: #040609; z-index: 4; transition: transform 0.55s cubic-bezier(.22,1,.36,1); }
      .lt2-bar-top { top: 0; transform: translateY(-100%); border-bottom: 1px solid rgba(255,255,255,0.08); }
      .lt2-bar-bot { bottom: 0; transform: translateY(100%); border-top: 1px solid rgba(255,255,255,0.08); }
      .lt2-root.lt2-open .lt2-bar-top, .lt2-root.lt2-open .lt2-bar-bot { transform: translateY(0); }
      .lt2-topbar { position: absolute; top: 0; left: 0; right: 0; height: ${KK.LIVE_TRAILER_V2_CONFIG.letterboxHeight}; z-index: 6; display: flex; align-items: center; justify-content: space-between; padding: 0 28px; pointer-events: auto; }
      .lt2-live-pill { display: inline-flex; align-items: center; gap: 9px; font-family: ui-monospace, monospace; font-size: 11px; letter-spacing: 0.16em; color: rgba(248,250,252,0.88); padding: 5px 12px; border-radius: 999px; background: rgba(255,255,255,0.06); border: 1px solid rgba(251,191,36,0.35); }
      .lt2-live-dot { width: 8px; height: 8px; border-radius: 50%; background: #f59e0b; box-shadow: 0 0 10px #f59e0b; }
      .lt2-top-right { display: flex; align-items: center; gap: 14px; }
      .lt2-counter { font-family: ui-monospace, monospace; font-size: 11px; letter-spacing: 0.18em; color: rgba(248,250,252,0.58); }
      .lt2-skip-btn { cursor: pointer; pointer-events: auto; font-family: ui-monospace, monospace; font-size: 11px; letter-spacing: 0.14em; font-weight: 700; color: #f8fafc; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.22); border-radius: 6px; padding: 6px 14px; }
      .lt2-skip-btn:hover { background: rgba(239,68,68,0.28); border-color: rgba(239,68,68,0.75); }
      .lt2-lower-third { position: absolute; left: 36px; bottom: calc(${KK.LIVE_TRAILER_V2_CONFIG.letterboxHeight} + 26px); z-index: 5; max-width: 580px; padding: 12px 18px; border-left: 3px solid #f59e0b; background: linear-gradient(90deg, rgba(6,10,16,0.80) 0%, rgba(6,10,16,0.32) 85%, rgba(6,10,16,0) 100%); backdrop-filter: blur(4px); opacity: 0; transform: translateX(-18px); transition: opacity 0.5s ease, transform 0.5s ease; }
      .lt2-lower-third.visible { opacity: 1; transform: translateX(0); }
      .lt2-kicker { font-family: ui-monospace, monospace; font-size: 10px; letter-spacing: 0.22em; color: #fbbf24; margin-bottom: 4px; }
      .lt2-scene-title { font-size: 20px; font-weight: 800; letter-spacing: 0.06em; color: #ffffff; text-shadow: 0 2px 12px rgba(0,0,0,0.75); }
      .lt2-scene-sub { margin-top: 4px; font-family: ui-monospace, monospace; font-size: 11px; letter-spacing: 0.12em; color: rgba(226,232,240,0.82); }
      .lt2-shutter { position: absolute; inset: 0; z-index: 3; background: #000000; display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.42s ease; will-change: opacity; }
      .lt2-shutter.active { opacity: 1; transition: opacity 0.14s ease; }
      .lt2-shutter.snap.active { opacity: 1; transition: opacity 0.03s linear; }
      .lt2-shutter-code { font-family: ui-monospace, monospace; font-size: 13px; letter-spacing: 0.28em; color: rgba(248,250,252,0.82); text-transform: uppercase; }
      .lt2-flir { position: absolute; inset: 0; z-index: 2; pointer-events: none; opacity: 0; background: radial-gradient(circle, rgba(16,185,129,0.16) 0%, rgba(4,47,46,0.58) 100%); backdrop-filter: grayscale(1) contrast(1.45) brightness(1.1); transition: opacity 0.12s ease; }
      .lt2-flir.active { opacity: 1; }
      .lt2-title-card { position: absolute; inset: 0; z-index: 5; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 24px; opacity: 0; transform: scale(0.96); transition: opacity 1.3s ease, transform 1.6s cubic-bezier(.22,1,.36,1); }
      .lt2-title-card.visible { opacity: 1; transform: scale(1); }
      .lt2-title-top { font-family: ui-monospace, monospace; font-size: 14px; letter-spacing: 0.42em; color: #fbbf24; margin-bottom: 10px; text-shadow: 0 2px 14px rgba(0,0,0,0.85); }
      .lt2-title-main { font-size: clamp(32px, 5.4vw, 68px); font-weight: 900; letter-spacing: 0.12em; color: #ffffff; line-height: 1.05; text-shadow: 0 6px 32px rgba(0,0,0,0.85), 0 0 40px rgba(251,191,36,0.22); }
      .lt2-title-sub { margin-top: 14px; font-family: ui-monospace, monospace; font-size: 12px; letter-spacing: 0.22em; color: rgba(226,232,240,0.92); background: rgba(4,8,14,0.52); padding: 6px 16px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.16); }
    `;
    document.head.appendChild(style);

    const root = document.createElement("div");
    root.id = "kk-live-trailer-v2-overlay";
    root.className = "lt2-root hidden";
    root.innerHTML = `
      <div class="lt2-flir"></div>
      <div class="lt2-shutter"><div class="lt2-shutter-code"></div></div>
      <div class="lt2-bar lt2-bar-top"></div>
      <div class="lt2-bar lt2-bar-bot"></div>
      <div class="lt2-topbar">
        <div class="lt2-live-pill"><span class="lt2-live-dot"></span><span>LIVE TRAILER V2 [TR2] // 20-SCENE MASTER CUT</span></div>
        <div class="lt2-top-right">
          <span class="lt2-counter">01 / 20</span>
          <button class="lt2-skip-btn" type="button">[SPACE] SKIP TRAILER</button>
        </div>
      </div>
      <div class="lt2-lower-third">
        <div class="lt2-kicker"></div>
        <div class="lt2-scene-title"></div>
        <div class="lt2-scene-sub"></div>
      </div>
      <div class="lt2-title-card">
        <div class="lt2-title-top">${KK.LIVE_TRAILER_V2_CONFIG.titleTop}</div>
        <div class="lt2-title-main">${KK.LIVE_TRAILER_V2_CONFIG.titleMain}</div>
        <div class="lt2-title-sub">${KK.LIVE_TRAILER_V2_CONFIG.titleSub}</div>
      </div>
    `;
    document.body.appendChild(root);
    root.querySelector(".lt2-skip-btn").addEventListener("click", () => this.stop());

    this._dom = {
      root,
      flir: root.querySelector(".lt2-flir"),
      shutter: root.querySelector(".lt2-shutter"),
      shutterCode: root.querySelector(".lt2-shutter-code"),
      counter: root.querySelector(".lt2-counter"),
      lowerThird: root.querySelector(".lt2-lower-third"),
      kicker: root.querySelector(".lt2-kicker"),
      sceneTitle: root.querySelector(".lt2-scene-title"),
      sceneSub: root.querySelector(".lt2-scene-sub"),
      titleCard: root.querySelector(".lt2-title-card")
    };
  }
}

KK.LiveTrailerV2 = LiveTrailerV2;
