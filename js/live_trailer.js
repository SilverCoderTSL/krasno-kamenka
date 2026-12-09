// ============================================================================
// js/live_trailer.js — KRASNO-KAMENKA OBLAST v30.12 LIVE IN-ENGINE TRAILER
// Standalone, easily editable 3D documentary / cinematic intro powered live
// by the Three.js game engine, AI props, weather, audio, and chunk streamer.
//
// EDITING GUIDE:
//   - Tweak global timing (like shutterCutSec: 0.8) in KK.LIVE_TRAILER_CONFIG.
//   - Reorder, trim, or customize any shot inside KK.LIVE_TRAILER_CONFIG.scenes.
//   - Trigger anytime from console:  window.__GAME__.liveTrailer.start()
//   - Trigger from Start Menu:       "▶ LIVE INTRO" button
//   - Controls while playing:        [SPACE / ESC] Skip  |  [→] Next Scene
// ============================================================================
window.KK = window.KK || {};

KK.LIVE_TRAILER_CONFIG = {
  versionLabel: "v30.12 ONLINE",
  titleTop: "WELCOME TO",
  titleMain: "KRASNO-KAMENKA OBLAST",
  titleSub: "v30.12 ONLINE  •  200 × 200 KM  •  100% PROCEDURAL WEBGL",
  shutterCutSec: 0.8,   // 0.8s black documentary shutter cut (zero-lag staged swap!)
  letterboxHeight: "9vh",

  // Ordered playlist of live in-engine scenes (edit durations, weather, time, or captions freely!)
  scenes: [
    {
      id: "gp_viper",
      duration: 6.6,
      shutterCode: "06:55 // ZOLOTOY GP COMPLEX",
      kicker: "SECTOR 01 // MOTORSPORT",
      title: "ZOLOTOY INTERNATIONAL GP CIRCUIT",
      sub: "DAGGER ADDER VX-1 GTS • 120HZ PHYSICS • LIVE 3D X-RAY",
      timeOfDay: 6.9,
      weather: "clear",
      fov: 52
    },
    {
      id: "an225_escort",
      duration: 7.0,
      shutterCode: "16:40 // STRATOSPHERE CLOUD DECK",
      kicker: "SECTOR 02 // HEAVY AVIATION",
      title: 'KRASNO-225 "MECHTA" & K-34 ESCORT',
      sub: "ALT 335M • FIXED-ALTITUDE VOLUMETRIC CLOUDS • 6-DOF FLIGHT",
      timeOfDay: 16.65,
      weather: "overcast",
      fov: 50
    },
    {
      id: "zolotoy_city",
      duration: 6.4,
      shutterCode: "19:35 // ZOLOTOY MEGA-CITY",
      kicker: "SECTOR 03 // METROPOLIS",
      title: "828M BURJ MAHIBA & SAVANNA SKYLINE",
      sub: "3.36 × 3.36 KM MEGACITY • ARTICULATED METRO • LIVE AI TRAFFIC",
      timeOfDay: 19.6,
      weather: "clear",
      fov: 58
    },
    {
      id: "kneeling_mecha_fog",
      duration: 6.2,
      shutterCode: "05:35 // NE SAVANNA OVERLOOK",
      kicker: "SECTOR 04 // RELIC COLOSSUS",
      title: 'EINHEIT-01 — DEACTIVATED SENTINEL',
      sub: "DENSE COASTAL FOG • MONUMENTAL ARCHIPELAGO LORE",
      timeOfDay: 5.58,
      weather: "fog",
      fov: 36
    },
    {
      id: "taiga_cryptid",
      duration: 6.4,
      shutterCode: "01:45 // KRASNAYA TAIGA",
      kicker: "SECTOR 05 // ANOMALY DETECTED",
      title: "DEEP SIBERIAN FRONTIER — NIGHT",
      sub: "KLAXON STALKER SIGHTING • PROCEDURAL CRYPTID HORROR",
      timeOfDay: 1.75,
      weather: "fog",
      fov: 48
    },
    {
      id: "ocean_bridge_storm",
      duration: 5.8,
      shutterCode: "18:25 // SAVANNA STRAIT",
      kicker: "SECTOR 06 // NAVAL & EXTREME WEATHER",
      title: "KRASNO-ZOLOTOY OCEAN MEGA-BRIDGE",
      sub: "DYNAMIC STORM FRONTS • NAVAL BARGES • ABYSSAL WATERS",
      timeOfDay: 18.4,
      weather: "storm",
      fov: 54
    },
    {
      id: "frontier_title",
      duration: 6.4,
      shutterCode: "06:30 // KRASNO-KAMENKA OBLAST",
      kicker: "OPEN-WORLD SANDBOX",
      title: "200 × 200 KM ARCHIPELAGO",
      sub: "ZERO EXTERNAL ASSETS • ONLINE MULTIPLAYER",
      timeOfDay: 6.5,
      weather: "clear",
      fov: 58,
      isTitleDrop: true
    },
    {
      id: "mecha_dance_stinger",
      duration: 6.6,
      shutterCode: "08:30 // RUST BASIN HQ",
      kicker: "SECTOR 00 // KRASNO-DIVISION",
      title: 'KRASNO-01 "CHASOVOY" — MORALE PROTOCOL',
      sub: "42M SOVIET MECHA • KAZACHOK EASTER EGG",
      timeOfDay: 8.5,
      weather: "clear",
      fov: 52
    }
  ]
};

class LiveTrailer {
  constructor(game) {
    this.game = game;
    this.active = false;
    this._fromStartMenu = false;
    this._onFinish = null;

    this._sceneIdx = -1;
    this._phase = "idle"; // "shutter_in" | "shutter_load" | "playing"
    this._timer = 0;
    this._scenePrepared = false;
    this._actors = [];
    this._sceneState = {};
    this._snapshot = null;
    this._hiddenWorldObjs = [];
    this._dom = null;

    this._tmpCamPos = new THREE.Vector3();
    this._tmpLookAt = new THREE.Vector3();
    this._smoothCamPos = new THREE.Vector3();
    this._smoothLookAt = new THREE.Vector3();
    this._camInitialized = false;
    this._tmpFocusLocal = new THREE.Vector3();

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

    // Unlock WebAudio context on user gesture so engine/jet/cryptid audio plays immediately
    if (g.audio && g.audio.init) {
      try { g.audio.init(); } catch (_) {}
    }

    // If launched from Start Menu, temporarily hide the Start Menu overlay
    if (this._fromStartMenu && g.startMenu && g.startMenu.isOpen) {
      g.startMenu.isOpen = false;
      const smOv = document.getElementById("start-menu-overlay");
      if (smOv) smOv.classList.add("hidden");
    }

    // Release pointer lock so user can click Skip cleanly
    if (document.pointerLockElement && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch (_) {}
    }

    // Snapshot player & environment state so everything restores 100% cleanly
    this._snapshot = {
      timeOfDay: g.weather ? g.weather.timeOfDay : 8.5,
      weather: g.weather ? g.weather.weather : "clear",
      timeScale: g.weather ? g.weather.timeScale : 1.0,
      autoCycle: g.weather ? g.weather.autoCycle : true,
      camNear: g.camera.near,
      camFar: g.camera.far,
      camFov: g.camera.fov,
      rigVisible: g.rig && g.rig.root ? g.rig.root.visible : true,
      avatarVisible: g.localAvatar ? g.localAvatar.visible : false,
      hudHidden: this._hideGameHUD(true)
    };

    if (g.rig && g.rig.root) g.rig.root.visible = false;
    if (g.localAvatar) g.localAvatar.visible = false;
    if (g.weather) g.weather.autoCycle = false;

    // Hide all world-resident mechas, cryptids, boats, planes so they NEVER photobomb
    // when floating origin shifts between distant biomes!
    this._isolateWorldEntities();

    this._ensureDOM();
    this._dom.root.classList.remove("hidden");
    requestAnimationFrame(() => {
      if (this._dom && this.active) this._dom.root.classList.add("lt-open");
    });

    window.addEventListener("keydown", this._onKeyDown, true);

    this._sceneIdx = -1;
    this._advanceScene();
  }

  stop() {
    if (!this.active) return;
    this.active = false;
    window.removeEventListener("keydown", this._onKeyDown, true);

    this._silenceTrailerAudio();
    this._cleanupSceneActors();
    this._restoreWorldEntities();

    const g = this.game;
    const snap = this._snapshot;

    // Reset Krasno-01 dance egg if we nudged it
    if (g && g.savannaMechas && g.savannaMechas.getKrasnoMecha) {
      const k1 = g.savannaMechas.getKrasnoMecha("krasno_01");
      if (k1) k1.danceEgg = null;
    }

    // Restore player visuals, camera, weather, and chunks at real player position
    if (g && snap) {
      if (g.rig && g.rig.root) g.rig.root.visible = snap.rigVisible;
      if (g.localAvatar) g.localAvatar.visible = snap.avatarVisible;

      if (g.camera) {
        g.camera.near = snap.camNear;
        g.camera.far = snap.camFar;
        g.camera.fov = snap.camFov;
        g.camera.updateProjectionMatrix();
      }

      if (g.weather) {
        g.weather.autoCycle = snap.autoCycle;
        if (g.weather.setEnvironment) {
          g.weather.setEnvironment(snap.timeOfDay, snap.weather, snap.timeScale);
        }
      }

      // Snap floating origin & chunks back to the player's actual location
      const pGx = g.onFoot && g.playerFoot ? g.playerFoot.x : (g.vehicle ? g.vehicle.pos.x : 0);
      const pGz = g.onFoot && g.playerFoot ? g.playerFoot.z : (g.vehicle ? g.vehicle.pos.z : 0);
      if (g.world) {
        g.world.checkFloatingOrigin(pGx, pGz);
        g.world.updateChunks(pGx, pGz, true);
      }

      this._hideGameHUD(false, snap.hudHidden);
    }

    if (this._dom) {
      this._dom.root.classList.remove("lt-open");
      this._dom.root.classList.add("hidden");
      this._dom.titleCard.classList.remove("visible");
      this._dom.shutter.classList.remove("active");
    }

    // Return to Start Menu if launched from Start Menu
    if (this._fromStartMenu && g && g.startMenu) {
      g.startMenu.open();
    }

    const cb = this._onFinish;
    this._onFinish = null;
    if (cb) {
      try { cb(); } catch (_) {}
    }
  }

  // --------------------------------------------------------------------------
  // WORLD ENTITY ISOLATION (Prevents photobombing mechas & stacked cryptids!)
  // --------------------------------------------------------------------------
  _isolateWorldEntities() {
    this._hiddenWorldObjs = [];
    const g = this.game;
    const hideObj = (obj) => {
      if (!obj || typeof obj.visible !== "boolean") return;
      this._hiddenWorldObjs.push([obj, obj.visible]);
      obj.visible = false;
    };

    if (g.savannaMechas && Array.isArray(g.savannaMechas.mechas)) {
      for (const m of g.savannaMechas.mechas) hideObj(m && m.root);
    }
    if (g.cryptids && Array.isArray(g.cryptids.allList)) {
      for (const c of g.cryptids.allList) hideObj(c && c.mesh);
    }
    if (g.skinwalker) {
      hideObj(g.skinwalker.mesh || g.skinwalker.root);
    }
    if (g.oceanCryptids) {
      if (g.oceanCryptids.bloop && g.oceanCryptids.bloop.mesh) hideObj(g.oceanCryptids.bloop.mesh);
      if (g.oceanCryptids.maja && g.oceanCryptids.maja.mesh) hideObj(g.oceanCryptids.maja.mesh);
      if (g.oceanCryptids.dreadnought && g.oceanCryptids.dreadnought.mesh) hideObj(g.oceanCryptids.dreadnought.mesh);
    }
    if (g.boats && Array.isArray(g.boats.spawnedBoats)) {
      for (const b of g.boats.spawnedBoats) hideObj(b && b.mesh);
    }
    if (g.planes && Array.isArray(g.planes.spawnedPlanes)) {
      for (const p of g.planes.spawnedPlanes) hideObj(p && p.mesh);
    }
  }

  _hideAllResidentMechas() {
    const g = this.game;
    if (g.savannaMechas && Array.isArray(g.savannaMechas.mechas)) {
      for (const m of g.savannaMechas.mechas) {
        if (m && m.root) m.root.visible = false;
      }
    }
  }

  _restoreWorldEntities() {
    for (let i = 0; i < this._hiddenWorldObjs.length; i++) {
      const [obj, wasVis] = this._hiddenWorldObjs[i];
      if (obj) obj.visible = wasVis;
    }
    this._hiddenWorldObjs = [];
  }

  _silenceTrailerAudio() {
    const g = this.game;
    if (!g || !g.audio) return;
    try {
      if (g.audio.updateEngine) {
        g.audio.updateEngine(0, 0, 0, null, false, true, "clear", false, false, 0, 0.016, null);
      }
      if (g.audio.updatePlaneEngine) {
        g.audio.updatePlaneEngine(null, 0, 0.016);
      }
    } catch (_) {}
  }

  // --------------------------------------------------------------------------
  // MAIN FRAME UPDATE (Staged 0.8s shutter prevents transition lag spikes!)
  // --------------------------------------------------------------------------
  update(dt) {
    if (!this.active) return;
    const scenes = KK.LIVE_TRAILER_CONFIG.scenes;
    const sc = scenes[this._sceneIdx];
    if (!sc) { this.stop(); return; }

    this._timer += dt;
    const cutSec = KK.LIVE_TRAILER_CONFIG.shutterCutSec || 0.8;

    if (this._phase === "shutter") {
      // Stage 1 (0 -> 0.16s): Let CSS smoothly paint pure black BEFORE doing heavy scene setup!
      if (!this._scenePrepared && this._timer >= 0.16) {
        this._scenePrepared = true;
        this._prepareSceneBehindCurtain(sc);
        // Render 1 warm-up frame behind black curtain so GPU uploads shaders/geometries invisibly
        this._renderSceneFrame(sc, 0, 0.016, true);
        return;
      }

      // Stage 2 (0.16s -> cutSec): Gently warm-up while holding crisp black shutter card
      if (this._scenePrepared && this._timer < cutSec) {
        this._renderSceneFrame(sc, 0, Math.min(dt, 0.016), true);
        return;
      }

      // Stage 3 (cutSec): Open shutter smoothly!
      if (this._scenePrepared && this._timer >= cutSec) {
        this._phase = "playing";
        this._timer = 0;
        if (this._dom) {
          this._dom.shutter.classList.remove("active");
          this._dom.lowerThird.classList.add("visible");
          if (sc.isTitleDrop) {
            this._dom.titleCard.classList.add("visible");
          }
        }
      }
      return;
    }

    // Playing phase
    const t = this._timer;
    this._renderSceneFrame(sc, t, dt, false);

    // Fade lower-third out slightly before the next shutter cut
    if (this._dom && t > sc.duration - 0.55) {
      this._dom.lowerThird.classList.remove("visible");
    }

    if (t >= sc.duration) {
      this._advanceScene();
    }
  }

  // --------------------------------------------------------------------------
  // SCENE TRANSITIONS & STAGED SETUP
  // --------------------------------------------------------------------------
  _advanceScene() {
    this._silenceTrailerAudio();
    this._sceneIdx++;
    const scenes = KK.LIVE_TRAILER_CONFIG.scenes;
    if (this._sceneIdx >= scenes.length) {
      this.stop();
      return;
    }

    const sc = scenes[this._sceneIdx];
    this._phase = "shutter";
    this._timer = 0;
    this._scenePrepared = false;
    this._camInitialized = false;

    // Immediately engage black shutter curtain (lightweight DOM only -> zero frame hitch!)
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
      g.camera.far = (sc.id === "an225_escort" || sc.id === "frontier_title") ? 14000 : 6500;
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
    obj.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
    this.game.scene.add(obj);
    this._actors.push(obj);
    return obj;
  }

  _cleanupSceneActors() {
    const g = this.game;
    for (let i = 0; i < this._actors.length; i++) {
      const obj = this._actors[i];
      try {
        g.scene.remove(obj);
        if (g._disposeObject3D) g._disposeObject3D(obj);
      } catch (_) {}
    }
    this._actors = [];
    this._sceneState = {};
  }

  _setupScene(sc) {
    const g = this.game;
    const seaL = KK.SEA_LEVEL || -32;

    // ------------------------------------------------------------------------
    // SCENE 1: DAGGER ADDER VX-1 GTS (VIPER) CARVING ZOLOTOY GP ON SMOOTH SPLINE
    // ------------------------------------------------------------------------
    if (sc.id === "gp_viper") {
      const cx = -61800, cz = 63600;
      // Smooth Catmull-Rom curve along Western Straight -> Copse -> Maggotts approach
      const ctrlPts = [
        new THREE.Vector3(cx - 701, 0, cz + 172),
        new THREE.Vector3(cx - 715, 0, cz + 60),
        new THREE.Vector3(cx - 729, 0, cz - 78),
        new THREE.Vector3(cx - 743, 0, cz - 217),
        new THREE.Vector3(cx - 757, 0, cz - 333),
        new THREE.Vector3(cx - 746, 0, cz - 400),
        new THREE.Vector3(cx - 680, 0, cz - 449),
        new THREE.Vector3(cx - 572, 0, cz - 480)
      ];
      const curve = new THREE.CatmullRomCurve3(ctrlPts, false, "centripetal", 0.5);
      const midPt = curve.getPoint(0.45);
      this._anchorWorld(midPt.x, midPt.z, false);

      const vState = KK.createDefaultVehicleState ? KK.createDefaultVehicleState("adder_vx") : { paintColor: "#dc2626" };
      vState.paintColor = "#dc2626";
      vState.paintFinish = "metallic";
      const rig = KK.VehicleBuilder.buildVehicle("adder_vx", vState, false);
      this._addActor(rig.root);

      const engSpec = (KK.ENGINES && vState.engineId && KK.ENGINES[vState.engineId]) || (KK.ENGINES && Object.values(KK.ENGINES)[0]) || null;

      this._sceneState = { curve, rig, engSpec, wheelRot: 0, smoothYaw: null, smoothRoll: 0, smoothSlip: 0 };
      return;
    }

    // ------------------------------------------------------------------------
    // SCENE 2: AN-225 "MECHTA" ESCORTED BY TWO K-34 "UTKONOS" ABOVE CLOUDS
    // ------------------------------------------------------------------------
    if (sc.id === "an225_escort") {
      const gx = -22000, gz = 18000, gy = 335;
      this._anchorWorld(gx, gz, true);

      // NOTE: _buildAircraftMesh returns the THREE.Group directly!
      const an225 = g.planes && g.planes._buildAircraftMesh ? g.planes._buildAircraftMesh("an225") : null;
      const escL  = g.planes && g.planes._buildAircraftMesh ? g.planes._buildAircraftMesh("su34")  : null;
      const escR  = g.planes && g.planes._buildAircraftMesh ? g.planes._buildAircraftMesh("su34")  : null;

      const prepInFlight = (mesh, enableAfterburner) => {
        if (!mesh) return;
        const ud = mesh.userData || {};
        if (ud.gearGroup) ud.gearGroup.visible = false;
        if (Array.isArray(ud.gearLegs)) ud.gearLegs.forEach((lg) => { if (lg) lg.visible = false; });
        if (Array.isArray(ud.afterburners)) {
          ud.afterburners.forEach((ab) => {
            if (ab) ab.visible = !!enableAfterburner;
          });
        }
        this._addActor(mesh);
      };

      prepInFlight(an225, false);
      prepInFlight(escL, true);
      prepInFlight(escR, true);

      const fakePlane = {
        spec: (KK.PLANES && KK.PLANES.su34) || { id: "su34", jet: true, military: true },
        throttle: 0.90,
        afterburner: true,
        speedKmh: 760,
        engineRunning: true,
        altitude: gy
      };

      this._sceneState = { gx, gz, gy, an225, escL, escR, fakePlane };
      return;
    }

    // ------------------------------------------------------------------------
    // SCENE 3: ZOLOTOY MEGA-CITY & 828M BURJ MAHIBA AT DUSK
    // ------------------------------------------------------------------------
    if (sc.id === "zolotoy_city") {
      const zc = KK.ZOLOTOY_CITY || { cx: -68000, cz: 61000 };
      this._anchorWorld(zc.cx, zc.cz, false);
      const baseH = g.world.getTerrainInfo(zc.cx, zc.cz, false).height;
      this._sceneState = { cx: zc.cx, cz: zc.cz, baseH };
      return;
    }

    // ------------------------------------------------------------------------
    // SCENE 4 (NEW): KNEELING MECHA ("EINHEIT-01") IN DENSE FOG FROM AFAR
    // ------------------------------------------------------------------------
    if (sc.id === "kneeling_mecha_fog") {
      const m1 = (g.savannaMechas && Array.isArray(g.savannaMechas.mechas))
        ? g.savannaMechas.mechas.find((m) => m && (m.id === "einheit_01" || m.dormantStyle === "kneel"))
        : null;
      const mx = m1 ? m1.gx : -47200;
      const mz = m1 ? m1.gz : 52600;
      this._anchorWorld(mx, mz, false);

      if (m1 && m1.root) {
        m1.root.visible = true;
        // Run one savannaMechas update at m1's location so its kneeling pose & local transform snap cleanly
        if (g.savannaMechas.update) {
          g.savannaMechas.update(0.016, mx, mz, null, null, null, null, null, null, null, null);
        }
        // Keep ONLY einheit_01 visible
        for (const m of g.savannaMechas.mechas) {
          if (m && m.root) m.root.visible = (m === m1);
        }
      }

      const baseH = g.world.getTerrainInfo(mx, mz, false).height;
      this._sceneState = { m1, mx, mz, baseH, yaw: m1 ? m1.yaw : 0.52 };
      return;
    }

    // ------------------------------------------------------------------------
    // SCENE 5: KLAXON STALKER WALKING IN SIBERIAN TAIGA TREES AT NIGHT
    // ------------------------------------------------------------------------
    if (sc.id === "taiga_cryptid") {
      const gx = -540, gz = -480;
      this._anchorWorld(gx, gz, false);

      const tState = KK.createDefaultVehicleState ? KK.createDefaultVehicleState("uaz452") : { paintColor: "#4d5d42" };
      tState.paintColor = "#4d5d42";
      const truck = KK.VehicleBuilder.buildVehicle("uaz452", tState, false);
      const truckGx = gx - 16, truckGz = gz + 20;
      const truckGy = g.world.getTerrainInfo(truckGx, truckGz, false).height;
      this._addActor(truck.root);

      const spot = new THREE.SpotLight(0xfff2cc, 5.5, 105, Math.PI * 0.24, 0.55, 1.1);
      const spotTarget = new THREE.Object3D();
      this._addActor(spot);
      this._addActor(spotTarget);
      spot.target = spotTarget;

      const sh = (g.cryptids && g.cryptids._createSirenHead) ? g.cryptids._createSirenHead() : null;
      if (sh && sh.mesh) {
        sh.mesh.visible = true;
        this._addActor(sh.mesh);
      }

      this._sceneState = { gx, gz, truck, truckGx, truckGy, truckGz, spot, spotTarget, sh, playedBurst: false };
      return;
    }

    // ------------------------------------------------------------------------
    // SCENE 6: SAVANNA OCEAN MEGA-BRIDGE & NAVAL VESSEL IN STORM
    // ------------------------------------------------------------------------
    if (sc.id === "ocean_bridge_storm") {
      const mb = KK.MEGA_BRIDGE || { midX: -45000, midZ: 40350 };
      const gx = mb.midX + 95, gz = mb.midZ - 85;
      this._anchorWorld(gx, gz, false);

      // NOTE: _buildBoatMesh returns { grp, ... }!
      const boat = (g.boats && g.boats._buildBoatMesh) ? g.boats._buildBoatMesh("serna") : null;
      const boatMesh = boat ? (boat.grp || boat.root || boat) : null;
      if (boatMesh) this._addActor(boatMesh);

      this._sceneState = { gx, gz, seaL, boatMesh, bridgeX: mb.midX, bridgeZ: mb.midZ };
      return;
    }

    // ------------------------------------------------------------------------
    // SCENE 7: SUNLIT SIBERIAN FRONTIER PANORAMA & TITLE DROP
    // ------------------------------------------------------------------------
    if (sc.id === "frontier_title") {
      const gx = 120, gz = -180;
      this._anchorWorld(gx, gz, true);
      const baseH = g.world.getTerrainInfo(gx, gz, false).height;
      this._sceneState = { gx, gz, baseH };
      return;
    }

    // ------------------------------------------------------------------------
    // SCENE 8: CHEEKY DANCING KRASNO-01 MECHA STINGER
    // ------------------------------------------------------------------------
    if (sc.id === "mecha_dance_stinger") {
      const k1 = (g.savannaMechas && g.savannaMechas.getKrasnoMecha) ? g.savannaMechas.getKrasnoMecha("krasno_01") : null;
      const mx = k1 ? k1.homeX : 185;
      const mz = k1 ? k1.homeZ : 82;
      this._anchorWorld(mx, mz, false);

      const dancerGx = mx + 34;
      const dancerGz = mz + 6;
      const dancerGy = g.world.getTerrainInfo(dancerGx, dancerGz, false).height;

      if (k1) {
        if (k1.root) k1.root.visible = true;
        k1.gx = mx;
        k1.gz = mz;
        k1.mode = "sentry";
        k1.yaw = Math.atan2(dancerGx - mx, dancerGz - mz);
        k1.danceEgg = {
          phase: "look",
          timer: 0.45,
          dancerX: dancerGx,
          dancerZ: dancerGz,
          linger: 5.5,
          lastKickHalf: -1,
          toasted: true
        };
      }

      const avatar = KK.VehicleBuilder.buildHumanAvatar("COURIER", 0x3a86ff, g.charProfile || null);
      this._addActor(avatar);

      this._sceneState = { k1, mx, mz, dancerGx, dancerGy, dancerGz, avatar };
    }
  }

  // --------------------------------------------------------------------------
  // PER-FRAME SCENE ANIMATION, AUDIO & RENDER
  // --------------------------------------------------------------------------
  _renderSceneFrame(sc, t, dt, isWarmup = false) {
    const g = this.game;
    const s = this._sceneState;
    let focusGx = 0, focusGy = 10, focusGz = 0;
    let stormMods = { originX: g.world.originX, originZ: g.world.originZ };
    let camLerpSpeed = 5.5; // Smooth camera damping (0 = instant snap)

    // ------------------------------------------------------------------------
    // SCENE 1: VIPER ON ZOLOTOY GP CIRCUIT (SMOOTH SPLINE + DRIFT + V10 AUDIO)
    // ------------------------------------------------------------------------
    if (sc.id === "gp_viper" && s.rig && s.curve) {
      // Smooth eased progress along the Catmull-Rom track spline
      const u = Math.min(0.985, 0.04 + (t / sc.duration) * 0.88);
      const pos = s.curve.getPointAt(u);
      const tang = s.curve.getTangentAt(u);
      const tangAhead = s.curve.getTangentAt(Math.min(0.995, u + 0.035));

      const vx = pos.x;
      const vz = pos.z;
      const vy = g.world.getTerrainInfo(vx, vz, false).height + 0.12;

      const targetYaw = Math.atan2(tang.x, tang.z);
      const aheadYaw = Math.atan2(tangAhead.x, tangAhead.z);

      // Compute signed curvature into Copse for lively steering, slip angle & body roll!
      let dYaw = aheadYaw - targetYaw;
      while (dYaw > Math.PI) dYaw -= Math.PI * 2;
      while (dYaw < -Math.PI) dYaw += Math.PI * 2;

      if (s.smoothYaw === null) s.smoothYaw = targetYaw;
      let yawErr = targetYaw - s.smoothYaw;
      while (yawErr > Math.PI) yawErr -= Math.PI * 2;
      while (yawErr < -Math.PI) yawErr += Math.PI * 2;
      s.smoothYaw += yawErr * Math.min(1, dt * 8.0);

      const targetSlip = Math.max(-0.18, Math.min(0.18, dYaw * 1.45));
      const targetRoll = Math.max(-0.065, Math.min(0.065, -dYaw * 0.55));
      s.smoothSlip += (targetSlip - s.smoothSlip) * Math.min(1, dt * 6.0);
      s.smoothRoll += (targetRoll - s.smoothRoll) * Math.min(1, dt * 6.0);

      const cornerLoad = Math.min(1, Math.abs(dYaw) * 6.5);
      const speedKmh = 258 - cornerLoad * 68;
      const rpm = 7600 - cornerLoad * 1850 + Math.sin(t * 9.0) * 120;
      const throttle = cornerLoad > 0.45 ? 0.55 : 1.0;

      g.world.toLocal(vx, vy, vz, s.rig.root.position);
      s.rig.root.rotation.set(cornerLoad * 0.025, s.smoothYaw + s.smoothSlip, s.smoothRoll);

      // Pulse live 3D X-Ray for 1.8 seconds mid-corner!
      const xrayOn = (t >= 2.2 && t <= 4.1);
      s.wheelRot += dt * (speedKmh * 0.19);
      if (s.rig.updateVisuals) {
        s.rig.updateVisuals({
          speedKmh,
          rpm,
          throttle,
          brake: cornerLoad > 0.55 ? 0.35 : 0,
          steerAngle: Math.max(-0.32, Math.min(0.32, dYaw * 1.8 - s.smoothSlip * 0.6)),
          wheelSpin: s.wheelRot,
          headlightsOn: true,
          xrayActive: xrayOn,
          wheels: [
            { compression: 0.12 + s.smoothRoll * 0.6, grounded: true, spin: s.wheelRot },
            { compression: 0.12 - s.smoothRoll * 0.6, grounded: true, spin: s.wheelRot },
            { compression: 0.14 + s.smoothRoll * 0.6, grounded: true, spin: s.wheelRot },
            { compression: 0.14 - s.smoothRoll * 0.6, grounded: true, spin: s.wheelRot }
          ]
        }, dt);
      }

      // Live roaring V10 engine sound!
      if (!isWarmup && g.audio && g.audio.updateEngine) {
        g.audio.updateEngine(rpm, throttle, 8.5, s.engSpec, true, false, "clear", false, false, speedKmh, dt, null);
      }

      // Silky broadcast tracking camera sweeping smoothly from front-left to rear-right
      const fwdX = Math.sin(s.smoothYaw), fwdZ = Math.cos(s.smoothYaw);
      const rightX = Math.cos(s.smoothYaw), rightZ = -Math.sin(s.smoothYaw);
      const p = t / sc.duration;
      const camSide = -5.0 + p * 9.8;
      const camBack = 7.6 - Math.sin(p * Math.PI) * 1.8;
      const camH = 1.55 + p * 1.05;

      g.world.toLocal(vx - fwdX * camBack + rightX * camSide, vy + camH, vz - fwdZ * camBack + rightZ * camSide, this._tmpCamPos);
      g.world.toLocal(vx + fwdX * 7.5, vy + 0.88, vz + fwdZ * 7.5, this._tmpLookAt);
      camLerpSpeed = 4.2;

      focusGx = vx; focusGy = vy; focusGz = vz;
    }

    // ------------------------------------------------------------------------
    // SCENE 2: AN-225 "MECHTA" + DUAL K-34 "UTKONOS" ESCORT
    // ------------------------------------------------------------------------
    else if (sc.id === "an225_escort") {
      const speed = 74;
      const ax = s.gx;
      const az = s.gz - t * speed;
      const ay = s.gy + Math.sin(t * 0.55) * 1.8;
      const bank = Math.sin(t * 0.4) * 0.05;

      if (s.an225) {
        g.world.toLocal(ax, ay, az, s.an225.position);
        s.an225.rotation.set(0.02, Math.PI, bank);
      }

      // Left escort K-34 holds tight off An-225's left wingtip (An-225 wingspan is ~88m -> ±44m!)
      if (s.escL) {
        g.world.toLocal(ax - 58, ay + 4 + Math.sin(t * 1.1) * 0.9, az + 14, s.escL.position);
        s.escL.rotation.set(0.01, Math.PI, bank + Math.sin(t * 1.1) * 0.05);
      }

      // Right escort K-34 peels off in a dramatic barrel roll after t = 3.2s!
      if (s.escR) {
        const peel = Math.max(0, t - 3.2);
        const peelX = ax + 58 + peel * peel * 15;
        const peelY = ay + 3 - peel * peel * 6.0;
        const peelZ = az + 14 - peel * 14;
        const roll = bank - peel * 1.7;
        const pitch = -Math.min(0.45, peel * 0.18);
        g.world.toLocal(peelX, peelY, peelZ, s.escR.position);
        s.escR.rotation.set(pitch, Math.PI - peel * 0.14, roll);
      }

      // Live jet rumble & afterburner audio!
      if (!isWarmup && g.audio && g.audio.updatePlaneEngine && s.fakePlane) {
        g.audio.updatePlaneEngine(s.fakePlane, 0, dt);
      }

      // Hero formation shot: starts ahead-right looking back at the An-225 nose & both K-34s,
      // then glides smoothly along the massive wing!
      const p = t / sc.duration;
      const camX = ax + 48 + p * 44;
      const camY = ay + 20 - p * 8;
      const camZ = az - 92 + p * 128;
      g.world.toLocal(camX, camY, camZ, this._tmpCamPos);
      g.world.toLocal(ax + 6, ay + 2, az - 4, this._tmpLookAt);
      camLerpSpeed = 5.0;

      focusGx = ax; focusGy = ay; focusGz = az;
    }

    // ------------------------------------------------------------------------
    // SCENE 3: ZOLOTOY MEGA-CITY & 828M BURJ MAHIBA
    // ------------------------------------------------------------------------
    else if (sc.id === "zolotoy_city") {
      const p = t / sc.duration;
      const ang = -0.65 + p * 0.72;
      const rad = 340 - p * 45;
      const camX = s.cx + Math.sin(ang) * rad;
      const camZ = s.cz + Math.cos(ang) * rad;
      const camY = s.baseH + 38 + p * 230;

      g.world.toLocal(camX, camY, camZ, this._tmpCamPos);
      g.world.toLocal(s.cx, s.baseH + 140 + p * 260, s.cz, this._tmpLookAt);

      if (g.world.updateZolotoyCity) {
        g.world.updateZolotoyCity(dt, g.vehicle, null, false, true, s.cx, s.cz, false);
      }

      focusGx = s.cx; focusGy = s.baseH + 80; focusGz = s.cz;
    }

    // ------------------------------------------------------------------------
    // SCENE 4 (NEW): KNEELING MECHA ("EINHEIT-01") IN FOG FROM AFAR
    // ------------------------------------------------------------------------
    else if (sc.id === "kneeling_mecha_fog") {
      const p = t / sc.duration;
      // Distant dramatic telephoto drift (~165m away) through thick misty fog
      const viewAng = s.yaw + 0.35 + p * 0.16;
      const dist = 168 - p * 18;
      const camX = s.mx + Math.sin(viewAng) * dist;
      const camZ = s.mz + Math.cos(viewAng) * dist;
      const camGround = g.world.getTerrainInfo(camX, camZ, false).height;
      const camY = Math.max(camGround + 7.5, s.baseH + 14 + p * 6);

      g.world.toLocal(camX, camY, camZ, this._tmpCamPos);
      g.world.toLocal(s.mx, s.baseH + 22, s.mz, this._tmpLookAt);
      camLerpSpeed = 3.2;

      focusGx = s.mx; focusGy = s.baseH + 18; focusGz = s.mz;
    }

    // ------------------------------------------------------------------------
    // SCENE 5: KLAXON STALKER IN SIBERIAN TAIGA AT NIGHT (SOLO — NO STACKED CRYPTIDS!)
    // ------------------------------------------------------------------------
    else if (sc.id === "taiga_cryptid") {
      if (s.truck && s.truck.root) {
        g.world.toLocal(s.truckGx, s.truckGy + 0.1, s.truckGz, s.truck.root.position);
        s.truck.root.rotation.set(0, 2.35, 0);
        if (s.truck.updateVisuals) {
          s.truck.updateVisuals({ speedKmh: 0, rpm: 780, headlightsOn: true, xrayActive: false }, dt);
        }
      }
      if (s.spot && s.spotTarget) {
        g.world.toLocal(s.truckGx + 2, s.truckGy + 1.6, s.truckGz - 2, s.spot.position);
        g.world.toLocal(s.gx + 6, s.truckGy + 2.5, s.gz - 8, s.spotTarget.position);
      }

      const shGx = s.gx - 12 + t * 3.8;
      const shGz = s.gz - 4 + Math.sin(t * 0.4) * 1.5;
      const shGy = g.world.getTerrainInfo(shGx, shGz, false).height;
      if (s.sh && s.sh.mesh) {
        g.world.toLocal(shGx, shGy, shGz, s.sh.mesh.position);
        s.sh.mesh.rotation.set(0, Math.PI * 0.46, 0);

        const phase = t * 2.15;
        const sL = Math.sin(phase), sR = Math.sin(phase + Math.PI);
        if (s.sh.legL && s.sh.legL.hip) {
          s.sh.legL.hip.rotation.x = -sL * 0.42;
          s.sh.legL.knee.rotation.x = 0.1 + Math.max(0, sL) * 0.45;
          if (s.sh.legL.ankle) s.sh.legL.ankle.rotation.x = -s.sh.legL.hip.rotation.x * 0.5;
        }
        if (s.sh.legR && s.sh.legR.hip) {
          s.sh.legR.hip.rotation.x = -sR * 0.42;
          s.sh.legR.knee.rotation.x = 0.1 + Math.max(0, sR) * 0.45;
          if (s.sh.legR.ankle) s.sh.legR.ankle.rotation.x = -s.sh.legR.hip.rotation.x * 0.5;
        }
        if (s.sh.torsoPivot) s.sh.torsoPivot.rotation.z = Math.sin(phase) * 0.05;
        if (s.sh.headPivot) s.sh.headPivot.rotation.y = Math.sin(t * 0.9) * 0.35;
      }

      // Eerie Klaxon broadcast chime once mid-shot
      if (!isWarmup && !s.playedBurst && t > 1.2 && g.audio && g.audio.playSirenHeadAnalogBurst) {
        s.playedBurst = true;
        try { g.audio.playSirenHeadAnalogBurst("ghost_voice", 0.55, 0); } catch (_) {}
      }

      const camX = s.gx - 22 + t * 0.7;
      const camZ = s.gz + 16 - t * 0.5;
      const camY = g.world.getTerrainInfo(camX, camZ, false).height + 1.55;
      g.world.toLocal(camX, camY, camZ, this._tmpCamPos);
      g.world.toLocal(shGx, shGy + 5.8 + (t / sc.duration) * 5.2, shGz, this._tmpLookAt);

      focusGx = shGx; focusGy = shGy + 6; focusGz = shGz;
    }

    // ------------------------------------------------------------------------
    // SCENE 6: SAVANNA OCEAN MEGA-BRIDGE & NAVAL BARGE IN STORM (NO MECHA!)
    // ------------------------------------------------------------------------
    else if (sc.id === "ocean_bridge_storm") {
      const bx = s.gx - t * 11;
      const bz = s.gz + t * 9;
      const swell = Math.sin(t * 2.4) * 1.15;
      const by = s.seaL + 0.3 + swell;

      if (s.boatMesh) {
        g.world.toLocal(bx, by, bz, s.boatMesh.position);
        s.boatMesh.rotation.set(Math.cos(t * 2.1) * 0.07, -0.85, Math.sin(t * 1.7) * 0.09);
      }

      const camX = bx + 36 - t * 2.2;
      const camZ = bz + 28 - t * 2.8;
      const camY = s.seaL + 15 + Math.sin(t * 1.3) * 1.3;
      g.world.toLocal(camX, camY, camZ, this._tmpCamPos);
      g.world.toLocal((bx + s.bridgeX) * 0.5, s.seaL + 14, (bz + s.bridgeZ) * 0.5, this._tmpLookAt);

      focusGx = bx; focusGy = by + 6; focusGz = bz;
    }

    // ------------------------------------------------------------------------
    // SCENE 7: SUNLIT SIBERIAN FRONTIER PANORAMA & TITLE DROP
    // ------------------------------------------------------------------------
    else if (sc.id === "frontier_title") {
      const p = t / sc.duration;
      const camX = s.gx - 180 - p * 180;
      const camZ = s.gz + 240 + p * 160;
      const camY = s.baseH + 85 + p * 115;

      g.world.toLocal(camX, camY, camZ, this._tmpCamPos);
      g.world.toLocal(s.gx + 220, s.baseH + 22, s.gz - 180, this._tmpLookAt);

      focusGx = s.gx; focusGy = camY; focusGz = s.gz;
    }

    // ------------------------------------------------------------------------
    // SCENE 8: CHEEKY DANCING KRASNO-01 MECHA STINGER
    // ------------------------------------------------------------------------
    else if (sc.id === "mecha_dance_stinger") {
      if (s.avatar) {
        const beat = t * 8.2;
        const hop = Math.abs(Math.sin(beat));
        const kick = Math.sin(beat);
        g.world.toLocal(s.dancerGx, s.dancerGy + hop * 0.14, s.dancerGz, s.avatar.position);
        s.avatar.rotation.set(0, Math.atan2(s.mx - s.dancerGx, s.mz - s.dancerGz), 0);

        const ud = s.avatar.userData || {};
        if (ud.armL) { ud.armL.rotation.x = -0.85; ud.armL.rotation.z = -0.55; }
        if (ud.armR) { ud.armR.rotation.x = -0.85; ud.armR.rotation.z =  0.55; }
        if (ud.legL) { ud.legL.rotation.x = -Math.max(0, kick) * 1.15 - 0.35; }
        if (ud.legR) { ud.legR.rotation.x = -Math.max(0, -kick) * 1.15 - 0.35; }
      }

      if (g.savannaMechas && g.savannaMechas.update) {
        g.savannaMechas.update(
          dt, s.dancerGx, s.dancerGz,
          null, g.particles, null, null, null, null, null,
          { gx: s.dancerGx, gz: s.dancerGz }
        );
        // Ensure ONLY Krasno-01 stays visible during the stinger
        for (const m of g.savannaMechas.mechas) {
          if (m && m.root) m.root.visible = (m === s.k1);
        }
      }

      const p = t / sc.duration;
      const camX = s.dancerGx + 16 + p * 8;
      const camZ = s.dancerGz + 20 - p * 12;
      const camY = s.dancerGy + 3.2 + p * 6.5;
      g.world.toLocal(camX, camY, camZ, this._tmpCamPos);
      g.world.toLocal((s.mx + s.dancerGx) * 0.5, s.dancerGy + 11.5, (s.mz + s.dancerGz) * 0.5, this._tmpLookAt);

      focusGx = s.mx; focusGy = s.dancerGy + 10; focusGz = s.mz;
    }

    // Smooth camera interpolation (eliminates abrupt angle snaps!)
    if (!this._camInitialized || isWarmup) {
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

    g.world.toLocal(focusGx, focusGy, focusGz, this._tmpFocusLocal);
    if (g.weather && g.weather.update) {
      g.weather.update(dt, this._tmpFocusLocal, isWarmup ? null : g.audio, stormMods);
    }
    if (g.particles && g.particles.update) {
      g.particles.update(dt);
    }
    if (g.renderer && !g._contextLost) {
      if (g.renderer.shadowMap && g.renderer.shadowMap.enabled) {
        g.renderer.shadowMap.needsUpdate = true;
      }
      g.renderer.render(g.scene, g.camera);
    }
  }

  // --------------------------------------------------------------------------
  // HUD HIDING & SELF-CONTAINED CINEMATIC DOM OVERLAY
  // --------------------------------------------------------------------------
  _hideGameHUD(hide, prevList = null) {
    const ids = [
      "hud-top-bar", "hud-bottom-dock", "minimap-wrap", "tutorial-box",
      "hud-left-stack", "hud-right-stack", "speedometer-wrap", "context-prompt",
      "radio-widget", "online-panel", "weather-banner", "wanted-stars"
    ];
    if (hide) {
      const saved = [];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el) {
          saved.push([el, el.style.visibility]);
          el.style.visibility = "hidden";
        }
      }
      return saved;
    }
    if (Array.isArray(prevList)) {
      for (const [el, prevVis] of prevList) {
        if (el) el.style.visibility = prevVis;
      }
    }
    return null;
  }

  _ensureDOM() {
    if (this._dom) return;

    const style = document.createElement("style");
    style.id = "kk-live-trailer-style";
    style.textContent = `
      .lt-root {
        position: fixed; inset: 0; z-index: 9500;
        pointer-events: none; overflow: hidden;
        font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
        color: #f8fafc;
      }
      .lt-root.hidden { display: none !important; }

      .lt-bar {
        position: absolute; left: 0; right: 0; height: ${KK.LIVE_TRAILER_CONFIG.letterboxHeight};
        background: #040609; z-index: 4;
        transition: transform 0.55s cubic-bezier(.22,1,.36,1);
      }
      .lt-bar-top { top: 0; transform: translateY(-100%); border-bottom: 1px solid rgba(255,255,255,0.08); }
      .lt-bar-bot { bottom: 0; transform: translateY(100%); border-top: 1px solid rgba(255,255,255,0.08); }
      .lt-root.lt-open .lt-bar-top,
      .lt-root.lt-open .lt-bar-bot { transform: translateY(0); }

      .lt-topbar {
        position: absolute; top: 0; left: 0; right: 0; height: ${KK.LIVE_TRAILER_CONFIG.letterboxHeight};
        z-index: 6; display: flex; align-items: center; justify-content: space-between;
        padding: 0 28px; pointer-events: auto;
      }
      .lt-live-pill {
        display: inline-flex; align-items: center; gap: 9px;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 11px; letter-spacing: 0.16em; color: rgba(248,250,252,0.88);
        padding: 5px 12px; border-radius: 999px;
        background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12);
      }
      .lt-live-dot {
        width: 8px; height: 8px; border-radius: 50%; background: #ef4444;
        box-shadow: 0 0 10px #ef4444; animation: ltPulse 1.2s ease-in-out infinite;
      }
      @keyframes ltPulse { 0%,100% { opacity: 1; } 50% { opacity: 0.35; } }

      .lt-top-right { display: flex; align-items: center; gap: 14px; }
      .lt-counter {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 11px; letter-spacing: 0.18em; color: rgba(248,250,252,0.58);
      }
      .lt-skip-btn {
        cursor: pointer; pointer-events: auto;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 11px; letter-spacing: 0.14em; font-weight: 700;
        color: #f8fafc; background: rgba(255,255,255,0.08);
        border: 1px solid rgba(255,255,255,0.22); border-radius: 6px;
        padding: 6px 14px; transition: background 0.15s, border-color 0.15s;
      }
      .lt-skip-btn:hover { background: rgba(239,68,68,0.28); border-color: rgba(239,68,68,0.75); }

      .lt-lower-third {
        position: absolute; left: 36px; bottom: calc(${KK.LIVE_TRAILER_CONFIG.letterboxHeight} + 26px);
        z-index: 5; max-width: 560px;
        padding: 12px 18px; border-left: 3px solid #f59e0b;
        background: linear-gradient(90deg, rgba(6,10,16,0.78) 0%, rgba(6,10,16,0.32) 85%, rgba(6,10,16,0) 100%);
        backdrop-filter: blur(4px);
        opacity: 0; transform: translateX(-18px);
        transition: opacity 0.45s ease, transform 0.45s ease;
      }
      .lt-lower-third.visible { opacity: 1; transform: translateX(0); }
      .lt-kicker {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 10px; letter-spacing: 0.22em; color: #fbbf24; margin-bottom: 4px;
      }
      .lt-scene-title {
        font-size: 20px; font-weight: 800; letter-spacing: 0.06em; color: #ffffff;
        text-shadow: 0 2px 12px rgba(0,0,0,0.75);
      }
      .lt-scene-sub {
        margin-top: 4px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 11px; letter-spacing: 0.12em; color: rgba(226,232,240,0.82);
      }

      .lt-shutter {
        position: absolute; inset: 0; z-index: 3;
        background: #000000;
        display: flex; align-items: center; justify-content: center;
        opacity: 0; transition: opacity 0.34s ease;
        will-change: opacity;
      }
      .lt-shutter.active { opacity: 1; transition: opacity 0.14s ease; }
      .lt-shutter-code {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 13px; letter-spacing: 0.28em; color: rgba(248,250,252,0.82);
        text-transform: uppercase;
      }

      .lt-title-card {
        position: absolute; inset: 0; z-index: 5;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        text-align: center; padding: 24px;
        opacity: 0; transform: scale(0.96);
        transition: opacity 1.1s ease, transform 1.4s cubic-bezier(.22,1,.36,1);
      }
      .lt-title-card.visible { opacity: 1; transform: scale(1); }
      .lt-title-top {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 14px; letter-spacing: 0.42em; color: #fbbf24;
        margin-bottom: 10px; text-shadow: 0 2px 14px rgba(0,0,0,0.85);
      }
      .lt-title-main {
        font-size: clamp(32px, 5.4vw, 68px); font-weight: 900;
        letter-spacing: 0.12em; color: #ffffff; line-height: 1.05;
        text-shadow: 0 6px 32px rgba(0,0,0,0.85), 0 0 40px rgba(251,191,36,0.22);
      }
      .lt-title-sub {
        margin-top: 14px;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 12px; letter-spacing: 0.22em; color: rgba(226,232,240,0.92);
        background: rgba(4,8,14,0.52); padding: 6px 16px; border-radius: 999px;
        border: 1px solid rgba(255,255,255,0.16);
      }
    `;
    document.head.appendChild(style);

    const root = document.createElement("div");
    root.id = "kk-live-trailer-overlay";
    root.className = "lt-root hidden";
    root.innerHTML = `
      <div class="lt-shutter">
        <div class="lt-shutter-code"></div>
      </div>
      <div class="lt-bar lt-bar-top"></div>
      <div class="lt-bar lt-bar-bot"></div>
      <div class="lt-topbar">
        <div class="lt-live-pill"><span class="lt-live-dot"></span><span>LIVE IN-ENGINE // THREE.JS WEBGL</span></div>
        <div class="lt-top-right">
          <span class="lt-counter">01 / 08</span>
          <button class="lt-skip-btn" type="button">[SPACE] SKIP INTRO</button>
        </div>
      </div>
      <div class="lt-lower-third">
        <div class="lt-kicker"></div>
        <div class="lt-scene-title"></div>
        <div class="lt-scene-sub"></div>
      </div>
      <div class="lt-title-card">
        <div class="lt-title-top">${KK.LIVE_TRAILER_CONFIG.titleTop}</div>
        <div class="lt-title-main">${KK.LIVE_TRAILER_CONFIG.titleMain}</div>
        <div class="lt-title-sub">${KK.LIVE_TRAILER_CONFIG.titleSub}</div>
      </div>
    `;
    document.body.appendChild(root);

    const skipBtn = root.querySelector(".lt-skip-btn");
    skipBtn.addEventListener("click", () => this.stop());

    this._dom = {
      root,
      shutter: root.querySelector(".lt-shutter"),
      shutterCode: root.querySelector(".lt-shutter-code"),
      counter: root.querySelector(".lt-counter"),
      lowerThird: root.querySelector(".lt-lower-third"),
      kicker: root.querySelector(".lt-kicker"),
      sceneTitle: root.querySelector(".lt-scene-title"),
      sceneSub: root.querySelector(".lt-scene-sub"),
      titleCard: root.querySelector(".lt-title-card")
    };
  }
}

KK.LiveTrailer = LiveTrailer;
