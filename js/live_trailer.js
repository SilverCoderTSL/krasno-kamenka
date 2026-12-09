// ============================================================================
// js/live_trailer.js — KRASNO-KAMENKA OBLAST v30.12 LIVE IN-ENGINE TRAILER
// Standalone, easily editable 3D documentary / cinematic intro powered live
// by the Three.js game engine, AI props, weather, and floating-origin streamer.
//
// EDITING GUIDE:
//   - Tweak global timing (like shutterCutSec: 0.8) in KK.LIVE_TRAILER_CONFIG.
//   - Reorder, trim, or customize any shot inside KK.LIVE_TRAILER_CONFIG.scenes.
//   - Trigger anytime from console:  window.__GAME__.liveTrailer.start()
//   - Trigger from Start Menu:       "▶ LIVE INTRO" button
//   - Auto-triggers once right after completing Tutorial Step 4!
// ============================================================================
window.KK = window.KK || {};

KK.LIVE_TRAILER_CONFIG = {
  versionLabel: "v30.12 ONLINE",
  titleTop: "WELCOME TO",
  titleMain: "KRASNO-KAMENKA OBLAST",
  titleSub: "v30.12 ONLINE  •  200 × 200 KM  •  100% PROCEDURAL WEBGL",
  shutterCutSec: 0.8,   // 0.8s black documentary shutter cut (lets chunks & weather settle cleanly!)
  letterboxHeight: "9vh",

  // Ordered playlist of live in-engine scenes (edit durations, weather, time, or captions freely!)
  scenes: [
    {
      id: "gp_viper",
      duration: 6.2,
      shutterCode: "06:55 // ZOLOTOY GP COMPLEX",
      kicker: "SECTOR 01 // MOTORSPORT",
      title: "ZOLOTOY INTERNATIONAL GP CIRCUIT",
      sub: "DAGGER ADDER VX-1 GTS • 120HZ PHYSICS • LIVE 3D X-RAY",
      timeOfDay: 6.9,
      weather: "clear",
      fov: 54
    },
    {
      id: "an225_escort",
      duration: 6.8,
      shutterCode: "16:40 // STRATOSPHERE CLOUD DECK",
      kicker: "SECTOR 02 // HEAVY AVIATION",
      title: 'KRASNO-225 "MECHTA" & K-34 ESCORT',
      sub: "ALT 335M • FIXED-ALTITUDE VOLUMETRIC CLOUDS • 6-DOF FLIGHT",
      timeOfDay: 16.65,
      weather: "overcast",
      fov: 52
    },
    {
      id: "zolotoy_city",
      duration: 6.6,
      shutterCode: "19:35 // ZOLOTOY MEGA-CITY",
      kicker: "SECTOR 03 // METROPOLIS",
      title: "828M BURJ MAHIBA & SAVANNA SKYLINE",
      sub: "3.36 × 3.36 KM MEGACITY • ARTICULATED METRO • LIVE AI TRAFFIC",
      timeOfDay: 19.6,
      weather: "clear",
      fov: 58
    },
    {
      id: "taiga_cryptid",
      duration: 6.2,
      shutterCode: "01:45 // KRASNAYA TAIGA",
      kicker: "SECTOR 04 // ANOMALY DETECTED",
      title: "DEEP SIBERIAN FRONTIER — NIGHT",
      sub: "KLAXON STALKER SIGHTING • PROCEDURAL CRYPTID HORROR",
      timeOfDay: 1.75,
      weather: "fog",
      fov: 50
    },
    {
      id: "ocean_bridge_storm",
      duration: 5.8,
      shutterCode: "18:25 // SAVANNA STRAIT",
      kicker: "SECTOR 05 // NAVAL & EXTREME WEATHER",
      title: "KRASNO-ZOLOTOY OCEAN MEGA-BRIDGE",
      sub: "DYNAMIC STORM FRONTS • NAVAL BARGES • ABYSSAL WATERS",
      timeOfDay: 18.4,
      weather: "storm",
      fov: 56
    },
    {
      id: "frontier_title",
      duration: 6.5,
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
      duration: 6.4,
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
    this._phase = "idle"; // "shutter" | "playing"
    this._timer = 0;
    this._actors = [];
    this._sceneState = {};
    this._snapshot = null;
    this._dom = null;

    this._tmpCamPos = new THREE.Vector3();
    this._tmpLookAt = new THREE.Vector3();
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

    this._cleanupSceneActors();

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
  // MAIN FRAME UPDATE (called from game_loop_main.js while active)
  // --------------------------------------------------------------------------
  update(dt) {
    if (!this.active) return;
    const scenes = KK.LIVE_TRAILER_CONFIG.scenes;
    const sc = scenes[this._sceneIdx];
    if (!sc) { this.stop(); return; }

    this._timer += dt;

    if (this._phase === "shutter") {
      const cutSec = KK.LIVE_TRAILER_CONFIG.shutterCutSec || 0.8;
      // Keep rendering a frame behind the black curtain so GPU textures/shaders warm up cleanly
      this._renderSceneFrame(sc, 0, Math.min(dt, 0.033));
      if (this._timer >= cutSec) {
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
    this._renderSceneFrame(sc, t, dt);

    // Fade lower-third out slightly before the shutter cut
    if (this._dom && t > sc.duration - 0.55) {
      this._dom.lowerThird.classList.remove("visible");
    }

    if (t >= sc.duration) {
      this._advanceScene();
    }
  }

  // --------------------------------------------------------------------------
  // SCENE TRANSITIONS & CHOREOGAPHY
  // --------------------------------------------------------------------------
  _advanceScene() {
    this._cleanupSceneActors();
    this._sceneIdx++;
    const scenes = KK.LIVE_TRAILER_CONFIG.scenes;
    if (this._sceneIdx >= scenes.length) {
      this.stop();
      return;
    }

    const sc = scenes[this._sceneIdx];
    this._phase = "shutter";
    this._timer = 0;
    this._sceneState = {};

    // Engage 0.8s black shutter curtain immediately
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

    // Apply camera FOV & far plane
    const g = this.game;
    if (g.camera) {
      g.camera.fov = sc.fov || 54;
      g.camera.near = 0.45;
      g.camera.far = sc.id === "an225_escort" || sc.id === "frontier_title" ? 14000 : 6500;
      g.camera.updateProjectionMatrix();
    }

    // Snap weather & time of day underneath the black curtain
    if (g.weather && g.weather.setEnvironment) {
      g.weather.setEnvironment(sc.timeOfDay, sc.weather, 0.0);
    }

    // Setup scene-specific world anchor, chunks, and actors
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
    // SCENE 1: DAGGER ADDER VX-1 GTS (VIPER) ZOOMING THROUGH ZOLOTOY GP
    // ------------------------------------------------------------------------
    if (sc.id === "gp_viper") {
      // Western National Pit Straight -> Copse corner at Zolotoy GP (1:1 Silverstone)
      const cx = -61800, cz = 63600;
      const pts = [
        [cx - 701, cz + 172],
        [cx - 715, cz + 60],
        [cx - 729, cz - 78],
        [cx - 743, cz - 217],
        [cx - 757, cz - 333],
        [cx - 746, cz - 400],
        [cx - 680, cz - 449],
        [cx - 572, cz - 480]
      ];
      this._anchorWorld(pts[2][0], pts[2][1], false);

      const vState = KK.createDefaultVehicleState ? KK.createDefaultVehicleState("adder_vx") : { paintColor: "#dc2626" };
      vState.paintColor = "#dc2626"; // Racing crimson Viper!
      vState.paintFinish = "metallic";
      const rig = KK.VehicleBuilder.buildVehicle("adder_vx", vState, false);
      this._addActor(rig.root);

      this._sceneState = { pts, rig, wheelRot: 0 };
      return;
    }

    // ------------------------------------------------------------------------
    // SCENE 2: AN-225 "MECHTA" ESCORTED BY TWO K-34 "UTKONOS" ABOVE CLOUDS
    // ------------------------------------------------------------------------
    if (sc.id === "an225_escort") {
      const gx = -22000, gz = 18000, gy = 335;
      this._anchorWorld(gx, gz, true);

      const an225 = g.planes && g.planes._buildAircraftMesh ? g.planes._buildAircraftMesh("an225") : null;
      const escL = g.planes && g.planes._buildAircraftMesh ? g.planes._buildAircraftMesh("su34") : null;
      const escR = g.planes && g.planes._buildAircraftMesh ? g.planes._buildAircraftMesh("su34") : null;

      if (an225 && an225.root) this._addActor(an225.root);
      if (escL && escL.root) this._addActor(escL.root);
      if (escR && escR.root) this._addActor(escR.root);

      this._sceneState = { gx, gz, gy, an225, escL, escR };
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
    // SCENE 4: KLAXON STALKER WALKING IN SIBERIAN TAIGA TREES AT NIGHT
    // ------------------------------------------------------------------------
    if (sc.id === "taiga_cryptid") {
      // Dense pine forest just north-west of Kamenka HQ
      const gx = -540, gz = -480;
      this._anchorWorld(gx, gz, false);

      // Idling Soviet van/truck casting dramatic headlight beams into the foggy trees
      const tState = KK.createDefaultVehicleState ? KK.createDefaultVehicleState("uaz452") : { paintColor: "#4d5d42" };
      tState.paintColor = "#4d5d42";
      const truck = KK.VehicleBuilder.buildVehicle("uaz452", tState, false);
      const truckGx = gx - 16, truckGz = gz + 20;
      const truckGy = g.world.getTerrainInfo(truckGx, truckGz, false).height;
      this._addActor(truck.root);

      // Add a volumetric headlight spotlight shining right across the Klaxon Stalker's path
      const spot = new THREE.SpotLight(0xfff2cc, 5.2, 95, Math.PI * 0.24, 0.55, 1.1);
      const spotTarget = new THREE.Object3D();
      this._addActor(spot);
      this._addActor(spotTarget);
      spot.target = spotTarget;

      // Build standalone Klaxon Stalker mesh via CryptidManager
      const sh = (g.cryptids && g.cryptids._createSirenHead) ? g.cryptids._createSirenHead() : null;
      if (sh && sh.mesh) {
        sh.mesh.visible = true;
        this._addActor(sh.mesh);
      }

      this._sceneState = { gx, gz, truck, truckGx, truckGy, truckGz, spot, spotTarget, sh };
      return;
    }

    // ------------------------------------------------------------------------
    // SCENE 5: SAVANNA OCEAN MEGA-BRIDGE & NAVAL VESSEL IN STORM
    // ------------------------------------------------------------------------
    if (sc.id === "ocean_bridge_storm") {
      const mb = KK.MEGA_BRIDGE || { midX: -45000, midZ: 40350 };
      const gx = mb.midX + 95, gz = mb.midZ - 85;
      this._anchorWorld(gx, gz, false);

      const boat = (g.boats && g.boats._buildBoatMesh) ? g.boats._buildBoatMesh("serna") : null;
      if (boat && boat.root) this._addActor(boat.root);

      this._sceneState = { gx, gz, seaL, boat, bridgeX: mb.midX, bridgeZ: mb.midZ };
      return;
    }

    // ------------------------------------------------------------------------
    // SCENE 6: SUNLIT SIBERIAN FRONTIER PANORAMA & TITLE DROP
    // ------------------------------------------------------------------------
    if (sc.id === "frontier_title") {
      const gx = 120, gz = -180;
      this._anchorWorld(gx, gz, true);
      const baseH = g.world.getTerrainInfo(gx, gz, false).height;
      this._sceneState = { gx, gz, baseH };
      return;
    }

    // ------------------------------------------------------------------------
    // SCENE 7: CHEEKY DANCING KRASNO-01 MECHA STINGER
    // ------------------------------------------------------------------------
    if (sc.id === "mecha_dance_stinger") {
      const k1 = (g.savannaMechas && g.savannaMechas.getKrasnoMecha) ? g.savannaMechas.getKrasnoMecha("krasno_01") : null;
      const mx = k1 ? k1.homeX : 185;
      const mz = k1 ? k1.homeZ : 82;
      this._anchorWorld(mx, mz, false);

      // Position Krasno-01 cleanly at home and pre-stage its dance egg (look -> shrug -> dance!)
      const dancerGx = mx + 34;
      const dancerGz = mz + 6;
      const dancerGy = g.world.getTerrainInfo(dancerGx, dancerGz, false).height;

      if (k1) {
        k1.gx = mx;
        k1.gz = mz;
        k1.mode = "sentry";
        k1.yaw = Math.atan2(dancerGx - mx, dancerGz - mz);
        // Start slightly into the "look" phase so within 6.4s we see: look -> shrug -> full 42m Kazachok!
        k1.danceEgg = {
          phase: "look",
          timer: 0.45,
          dancerX: dancerGx,
          dancerZ: dancerGz,
          linger: 5.0,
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
  // PER-FRAME SCENE ANIMATION & RENDER
  // --------------------------------------------------------------------------
  _renderSceneFrame(sc, t, dt) {
    const g = this.game;
    const s = this._sceneState;
    let focusGx = 0, focusGy = 10, focusGz = 0;
    let inAviation = false;
    let stormMods = { originX: g.world.originX, originZ: g.world.originZ };

    // ------------------------------------------------------------------------
    // SCENE 1: VIPER ON ZOLOTOY GP CIRCUIT
    // ------------------------------------------------------------------------
    if (sc.id === "gp_viper" && s.rig && s.pts) {
      const prog = Math.min(0.999, (t / sc.duration) * 0.92 + 0.04);
      const segF = prog * (s.pts.length - 1);
      const i0 = Math.min(s.pts.length - 2, Math.floor(segF));
      const f = segF - i0;
      const p0 = s.pts[i0], p1 = s.pts[i0 + 1];
      const vx = p0[0] + (p1[0] - p0[0]) * f;
      const vz = p0[1] + (p1[1] - p0[1]) * f;
      const vy = g.world.getTerrainInfo(vx, vz, false).height + 0.12;
      const yaw = Math.atan2(p1[0] - p0[0], p1[1] - p0[1]);

      g.world.toLocal(vx, vy, vz, s.rig.root.position);
      s.rig.root.rotation.set(0, yaw, 0);

      // Pulse live 3D X-Ray for 1.8 seconds mid-corner!
      const xrayOn = (t >= 2.2 && t <= 4.1);
      s.wheelRot += dt * 42;
      if (s.rig.updateVisuals) {
        s.rig.updateVisuals({
          speedKmh: 248,
          rpm: 7400,
          throttle: 1,
          brake: 0,
          steerAngle: i0 >= 4 ? -0.22 : 0.04,
          wheelSpin: s.wheelRot,
          headlightsOn: true,
          xrayActive: xrayOn,
          wheels: [
            { compression: 0.12, grounded: true, spin: s.wheelRot },
            { compression: 0.12, grounded: true, spin: s.wheelRot },
            { compression: 0.14, grounded: true, spin: s.wheelRot },
            { compression: 0.14, grounded: true, spin: s.wheelRot }
          ]
        }, dt);
      }

      // Low dynamic sweeping chase/trackside camera
      const fwdX = Math.sin(yaw), fwdZ = Math.cos(yaw);
      const rightX = Math.cos(yaw), rightZ = -Math.sin(yaw);
      const camSide = 4.6 - (t / sc.duration) * 7.8;
      const camBack = 7.4 - Math.sin((t / sc.duration) * Math.PI) * 2.2;
      const camH = 1.65 + (t / sc.duration) * 1.1;

      g.world.toLocal(vx - fwdX * camBack + rightX * camSide, vy + camH, vz - fwdZ * camBack + rightZ * camSide, this._tmpCamPos);
      g.world.toLocal(vx + fwdX * 6.0, vy + 0.95, vz + fwdZ * 6.0, this._tmpLookAt);

      focusGx = vx; focusGy = vy; focusGz = vz;
    }

    // ------------------------------------------------------------------------
    // SCENE 2: AN-225 "MECHTA" + DUAL K-34 "UTKONOS" ESCORT
    // ------------------------------------------------------------------------
    else if (sc.id === "an225_escort") {
      inAviation = true;
      const speed = 78;
      const ax = s.gx;
      const az = s.gz - t * speed;
      const ay = s.gy + Math.sin(t * 0.6) * 2.2;
      const bank = Math.sin(t * 0.45) * 0.06;

      if (s.an225 && s.an225.root) {
        g.world.toLocal(ax, ay, az, s.an225.root.position);
        s.an225.root.rotation.set(0.02, Math.PI, bank);
      }

      // Left escort stays tight on wingtip
      if (s.escL && s.escL.root) {
        g.world.toLocal(ax - 54, ay + 4 + Math.sin(t * 1.1) * 1.1, az + 18, s.escL.root.position);
        s.escL.root.rotation.set(0.01, Math.PI, bank + Math.sin(t * 1.1) * 0.05);
      }

      // Right escort peels off in a dramatic barrel roll after t = 3.2s!
      if (s.escR && s.escR.root) {
        const peel = Math.max(0, t - 3.2);
        const peelX = ax + 54 + peel * peel * 14;
        const peelY = ay + 3 - peel * peel * 6.5;
        const peelZ = az + 18 - peel * 12;
        const roll = bank - peel * 1.65;
        const pitch = -Math.min(0.45, peel * 0.18);
        g.world.toLocal(peelX, peelY, peelZ, s.escR.root.position);
        s.escR.root.rotation.set(pitch, Math.PI - peel * 0.14, roll);
      }

      // Camera drifts from An-225 nose past right wing & escort
      const camX = ax + 32 + (t / sc.duration) * 58;
      const camY = ay + 18 - (t / sc.duration) * 10;
      const camZ = az - 74 + (t / sc.duration) * 110;
      g.world.toLocal(camX, camY, camZ, this._tmpCamPos);
      g.world.toLocal(ax + 8, ay + 2, az - 5, this._tmpLookAt);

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
    // SCENE 4: KLAXON STALKER IN SIBERIAN TAIGA AT NIGHT
    // ------------------------------------------------------------------------
    else if (sc.id === "taiga_cryptid") {
      // Position idling UAZ-452 with headlights beaming across the path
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

      // Stalk Klaxon Stalker slowly across the dark forest trees!
      const shGx = s.gx - 12 + t * 3.8;
      const shGz = s.gz - 4 + Math.sin(t * 0.4) * 1.5;
      const shGy = g.world.getTerrainInfo(shGx, shGz, false).height;
      if (s.sh && s.sh.mesh) {
        g.world.toLocal(shGx, shGy, shGz, s.sh.mesh.position);
        s.sh.mesh.rotation.set(0, Math.PI * 0.46, 0);

        // Slow imposing bipedal stride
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

      // Low-angle eerie push-in camera looking up through the pine trunks at the towering legs & sirens
      const camX = s.gx - 22 + t * 0.8;
      const camZ = s.gz + 16 - t * 0.6;
      const camY = g.world.getTerrainInfo(camX, camZ, false).height + 1.55;
      g.world.toLocal(camX, camY, camZ, this._tmpCamPos);
      g.world.toLocal(shGx, shGy + 5.8 + (t / sc.duration) * 5.2, shGz, this._tmpLookAt);

      focusGx = shGx; focusGy = shGy + 6; focusGz = shGz;
    }

    // ------------------------------------------------------------------------
    // SCENE 5: SAVANNA OCEAN MEGA-BRIDGE & NAVAL BARGE IN STORM
    // ------------------------------------------------------------------------
    else if (sc.id === "ocean_bridge_storm") {
      const bx = s.gx - t * 11;
      const bz = s.gz + t * 9;
      const swell = Math.sin(t * 2.4) * 1.15;
      const by = s.seaL + 0.3 + swell;

      if (s.boat && s.boat.root) {
        g.world.toLocal(bx, by, bz, s.boat.root.position);
        s.boat.root.rotation.set(Math.cos(t * 2.1) * 0.07, -0.85, Math.sin(t * 1.7) * 0.09);
      }

      // News-chopper sweeping angle framing both the pitching barge and the Mega-Bridge pylons
      const camX = bx + 34 - t * 2.5;
      const camZ = bz + 26 - t * 3.0;
      const camY = s.seaL + 15 + Math.sin(t * 1.3) * 1.4;
      g.world.toLocal(camX, camY, camZ, this._tmpCamPos);
      g.world.toLocal((bx + s.bridgeX) * 0.5, s.seaL + 14, (bz + s.bridgeZ) * 0.5, this._tmpLookAt);

      focusGx = bx; focusGy = by + 6; focusGz = bz;
    }

    // ------------------------------------------------------------------------
    // SCENE 6: SUNLIT SIBERIAN FRONTIER PANORAMA & TITLE DROP
    // ------------------------------------------------------------------------
    else if (sc.id === "frontier_title") {
      inAviation = true;
      const p = t / sc.duration;
      const camX = s.gx - 180 - p * 180;
      const camZ = s.gz + 240 + p * 160;
      const camY = s.baseH + 85 + p * 115;

      g.world.toLocal(camX, camY, camZ, this._tmpCamPos);
      g.world.toLocal(s.gx + 220, s.baseH + 22, s.gz - 180, this._tmpLookAt);

      focusGx = s.gx; focusGy = camY; focusGz = s.gz;
    }

    // ------------------------------------------------------------------------
    // SCENE 7: CHEEKY DANCING KRASNO-01 MECHA STINGER
    // ------------------------------------------------------------------------
    else if (sc.id === "mecha_dance_stinger") {
      // Animate human courier doing Kazachok squat-kick dance!
      if (s.avatar) {
        const beat = t * 8.2;
        const hop = Math.abs(Math.sin(beat));
        const kick = Math.sin(beat);
        g.world.toLocal(s.dancerGx, s.dancerGy + hop * 0.14, s.dancerGz, s.avatar.position);
        s.avatar.rotation.set(0, Math.atan2(s.mx - s.dancerGx, s.mz - s.dancerGz), 0);

        // Cross arms & alternate squat-kicks on avatar limbs if present
        const ud = s.avatar.userData || {};
        if (ud.armL) { ud.armL.rotation.x = -0.85; ud.armL.rotation.z = -0.55; }
        if (ud.armR) { ud.armR.rotation.x = -0.85; ud.armR.rotation.z =  0.55; }
        if (ud.legL) { ud.legL.rotation.x = -Math.max(0, kick) * 1.15 - 0.35; }
        if (ud.legR) { ud.legR.rotation.x = -Math.max(0, -kick) * 1.15 - 0.35; }
      }

      // Drive the real Krasno-Division mecha update with our dancer's coordinates!
      if (g.savannaMechas && g.savannaMechas.update) {
        g.savannaMechas.update(
          dt, s.dancerGx, s.dancerGz,
          null, g.particles, null, null, null, null, null,
          { gx: s.dancerGx, gz: s.dancerGz }
        );
      }

      // Framing: courier dancing in foreground right, towering 42m Krasno-01 filling the frame!
      const p = t / sc.duration;
      const camX = s.dancerGx + 16 + p * 8;
      const camZ = s.dancerGz + 20 - p * 12;
      const camY = s.dancerGy + 3.2 + p * 6.5;
      g.world.toLocal(camX, camY, camZ, this._tmpCamPos);
      g.world.toLocal((s.mx + s.dancerGx) * 0.5, s.dancerGy + 11.5, (s.mz + s.dancerGz) * 0.5, this._tmpLookAt);

      focusGx = s.mx; focusGy = s.dancerGy + 10; focusGz = s.mz;
    }

    // Apply camera & update weather/particles/renderer
    g.camera.position.copy(this._tmpCamPos);
    g.camera.lookAt(this._tmpLookAt);

    g.world.toLocal(focusGx, focusGy, focusGz, this._tmpFocusLocal);
    if (g.weather && g.weather.update) {
      g.weather.update(dt, this._tmpFocusLocal, null, stormMods);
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
        opacity: 0; transition: opacity 0.14s ease;
      }
      .lt-shutter.active { opacity: 1; }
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
          <span class="lt-counter">01 / 07</span>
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
