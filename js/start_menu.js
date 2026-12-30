// ============================================================================
// js/start_menu.js (v33.0 ARCADE GARAGE) — Detailed 3D Garage Showroom Stage,
// Suspension Drop-In Bounce, Idle Engine Rumble, Class-Colored Mood Lighting,
// Reactive 3D Driver, Arcade WebAudio SFX & Iris Wipe Launch Transition
// ============================================================================
window.KK = window.KK || {};

KK.StartMenu = class StartMenu {
  constructor(game) {
    this.game = game;
    this.isOpen = true;
    this.activeTab = "deploy"; // deploy | character | identity | settings
    this.deployStep = "rig";   // rig | map
    this.selectedTownId = 0;
    this.selectedPortId = null;
    this.selectedAirstripId = null;
    this.mapZoom = 1.0;
    this.mapPanX = 0;
    this.mapPanZ = 0;
    this._mapDragging = false;
    this._mapDragMoved = false;
    this._mapLastX = 0;
    this._mapLastY = 0;
    this.selectedVehicleId = game.activeVehicleId || "uaz452";
    this.garageSearch = "";
    this.garageCategory = "all";
    this.favoriteVehicles = this._loadFavoriteVehicles();
    this.animT = 0;
    this._lastTickMs = 0;
    this._raf = null;
    this._faceDataUrlCache = {};

    // Full-screen 3D Garage Showroom Stage state (single reusable WebGL context)
    this._stageRenderer = null;
    this._stageScene = null;
    this._stageCamera = null;
    this._stageTurntable = null;
    this._stageVehicle = null;
    this._stageVehicleRoot = null;
    this._stageVehicleRestY = 0.03;
    this._stageAvatar = null;
    this._stageParticles = null;
    this._stageRing = null;
    this._stageInnerRing = null;
    this._stageKeyLight = null;
    this._stageRimLight = null;
    this._stageAccentLight = null;
    this._stageOverheadLight = null;
    this._stageFog = null;
    this._stageReady = false;

    // Class-colored mood targets & dynamic emissive/neon references
    this._moodPrimaryMats = [];
    this._moodSecondaryMats = [];
    this._stageLightCones = [];
    this._exhaustPuffs = [];
    this._exhaustSpawnPos = (typeof THREE !== "undefined") ? new THREE.Vector3(0, 0.45, -2.1) : { x: 0, y: 0.45, z: -2.1 };
    this._exhaustCd = 0;
    this._moodTargetPrimary = (typeof THREE !== "undefined") ? new THREE.Color(0xff9f1c) : null;
    this._moodTargetSecondary = (typeof THREE !== "undefined") ? new THREE.Color(0x00f0ff) : null;
    this._moodTargetFog = (typeof THREE !== "undefined") ? new THREE.Color(0x0c0e14) : null;
    this._moodCurPrimary = (typeof THREE !== "undefined") ? new THREE.Color(0xff9f1c) : null;
    this._moodCurSecondary = (typeof THREE !== "undefined") ? new THREE.Color(0x00f0ff) : null;
    this._activeMood = null;

    // Arcade showroom motion: spinning turntable, suspension drop bounce, idle rumble & launch rev
    this._turntableAngle = 0.42;
    this._turntableSpinBoost = 0;
    this._dropY = 0;
    this._dropVel = 0;
    this._pitchBounce = 0;
    this._pitchVel = 0;
    this._rollBounce = 0;
    this._rollVel = 0;
    this._idleRumbleFreq = 26;
    this._idleRumbleAmp = 0.0045;
    this._vehicleMassFactor = 1.0;
    this._revLevel = 0;
    this._targetRevLevel = 0;
    this._selectRevPulse = 0;
    this._camPunch = 0;
    this._telemetryCache = new Map();
    this._tmpOutDir = (typeof THREE !== "undefined") ? new THREE.Vector3(0, 0, -1) : null;
    this._tmpUpAxis = (typeof THREE !== "undefined") ? new THREE.Vector3(0, 1, 0) : null;

    // Reactive 3D driver state
    this._driverEmote = null;
    this._driverEmoteTimer = 0;
    this._driverReactIdx = 0;
    this._avatarX = 2.65;
    this._avatarZ = 2.05;

    // Iris wipe deploy transition lock
    this._isDeploying = false;
    this._irisRaf = null;
    this._menuAudioUnlocked = false;

    // Interactive orbit & smooth camera interpolation (tight 1:1 car + driver framing)
    this._camPreset = "hero";
    this._orbitYaw = 0.58;
    this._orbitPitch = 0.15;
    this._orbitDist = 6.9;
    this._targetYaw = 0.58;
    this._targetPitch = 0.15;
    this._targetDist = 6.9;
    this._lookTarget = (typeof THREE !== "undefined") ? new THREE.Vector3(-1.35, 0.95, 0.25) : { x: -1.35, y: 0.95, z: 0.25, set(x, y, z) { this.x = x; this.y = y; this.z = z; } };
    this._curLookTarget = (typeof THREE !== "undefined") ? new THREE.Vector3(-1.35, 0.95, 0.25) : { x: -1.35, y: 0.95, z: 0.25, lerp() {} };
    this._stageDragging = false;
    this._stageLastX = 0;
    this._stageLastY = 0;
    this._mouseNX = 0;
    this._mouseNY = 0;
    this._autoOrbit = true;
    this._lastDragTime = 0;

    // Shared secondary preview renderer (used by KK.GarageBlueprint 3D X-Ray modal)
    this._previewRenderer = null;
    this._sharedPreviewCanvas = null;

    this.overlay = document.getElementById("start-menu-overlay");
    this.canvas = document.getElementById("start-menu-canvas");
    this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
    this.stageCanvas = document.getElementById("start-menu-3d-canvas");

    this._seedSceneData();
    this._bindMenuEvents();
    this.open();
  }

  _seedSceneData() {
    this._menuBgm = null;
    this._menuBgmVol = 0;
    this._menuBgmTargetVol = 0;
    try {
      this._menuMusicMuted = localStorage.getItem("kk_menu_music_muted") === "1";
    } catch (_) {
      this._menuMusicMuted = false;
    }
  }

  // =========================================================================
  // MENU-ONLY MUSIC ("Second Chance" by White Bat Audio) & ARCADE AUDIO
  // =========================================================================
  _ensureMenuMusic() {
    if (this._menuBgm) return this._menuBgm;
    try {
      const a = new Audio("js/audio/music/Second_Chance.mp3");
      a.loop = true;
      a.preload = "auto";
      a.volume = 0;
      this._menuBgm = a;
    } catch (_) {
      this._menuBgm = null;
    }
    return this._menuBgm;
  }

  _updateMusicBtnUi() {
    const btn = document.getElementById("sm-music-btn");
    if (!btn) return;
    btn.textContent = this._menuMusicMuted ? "♪ OFF" : "♪ MUSIC";
    btn.classList.toggle("muted", !!this._menuMusicMuted);
  }

  _startMenuMusic() {
    this._updateMusicBtnUi();
    if (!this.isOpen || this._isDeploying || this._menuMusicMuted) return;
    const au = this.game && this.game.audio;
    if (au && au.muted) return;
    const bgm = this._ensureMenuMusic();
    if (!bgm) return;
    this._menuBgmTargetVol = 0.42;
    if (bgm.paused) {
      try {
        const p = bgm.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      } catch (_) {}
    }
  }

  stopMenuMusic(immediate = false) {
    this._menuBgmTargetVol = 0;
    if (immediate && this._menuBgm) {
      try {
        this._menuBgm.volume = 0;
        this._menuBgm.pause();
      } catch (_) {}
      this._menuBgmVol = 0;
    }
  }

  toggleMenuMusic() {
    this._menuMusicMuted = !this._menuMusicMuted;
    try { localStorage.setItem("kk_menu_music_muted", this._menuMusicMuted ? "1" : "0"); } catch (_) {}
    this._updateMusicBtnUi();
    if (this._menuMusicMuted) {
      this.stopMenuMusic(true);
    } else {
      this._unlockMenuAudio();
      this._startMenuMusic();
    }
  }

  _unlockMenuAudio() {
    if (this._menuAudioUnlocked) {
      if (this.game && this.game.audio && this.game.audio.ctx && this.game.audio.ctx.state === "suspended") {
        try { this.game.audio.ctx.resume(); } catch (_) {}
      }
      if (this.isOpen && !this._isDeploying && !this._menuMusicMuted && this._menuBgm && this._menuBgm.paused) {
        this._startMenuMusic();
      }
      return;
    }
    this._menuAudioUnlocked = true;
    if (this.game && this.game.audio && this.game.audio.init) {
      try { this.game.audio.init(); } catch (_) {}
    }
    if (this.isOpen && !this._isDeploying) {
      this._startMenuMusic();
    }
  }

  _playMenuClick(freq = 620, dur = 0.055, vol = 0.08) {
    const au = this.game && this.game.audio;
    if (!au || au.muted || !au.ctx) return;
    try {
      const ctx = au.ctx;
      if (ctx.state === "suspended") ctx.resume();
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.42, t + dur);
      g.gain.setValueAtTime(vol * (au.volume || 0.6), t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      osc.connect(g);
      g.connect(au.master || ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.01);
    } catch (_) {}
  }

  _playVehicleSelectSfx(vid) {
    const au = this.game && this.game.audio;
    if (!au || au.muted || !au.ctx) return;
    try {
      const ctx = au.ctx;
      if (ctx.state === "suspended") ctx.resume();
      const v = KK.VEHICLES && KK.VEHICLES[vid];
      const eng = v && KK.ENGINES ? KK.ENGINES[v.stockEngineId] : null;
      const cls = this._classifyStartVehicle(v);
      const t = ctx.currentTime;
      const masterOut = au.master || ctx.destination;
      const vGain = (au.volume || 0.6) * 0.22;

      // 1. Suspension drop-in bass thump
      const sub = ctx.createOscillator();
      const subG = ctx.createGain();
      sub.type = "sine";
      const baseDrop = cls === "heavy" || cls === "military" ? 88 : 118;
      sub.frequency.setValueAtTime(baseDrop, t + 0.09);
      sub.frequency.exponentialRampToValueAtTime(36, t + 0.28);
      subG.gain.setValueAtTime(0.0001, t);
      subG.gain.setValueAtTime(vGain * 1.35, t + 0.09);
      subG.gain.exponentialRampToValueAtTime(0.0008, t + 0.30);
      sub.connect(subG);
      subG.connect(masterOut);
      sub.start(t + 0.08);
      sub.stop(t + 0.32);

      // 2. Crisp short engine bark / blip tuned to class & engine
      const isDiesel = eng && eng.fuelType === "diesel";
      const baseHz = cls === "street" ? 105 : (cls === "military" || cls === "heavy" || isDiesel ? 52 : 76);
      const revOsc = ctx.createOscillator();
      const revOsc2 = ctx.createOscillator();
      const filt = ctx.createBiquadFilter();
      const revG = ctx.createGain();
      revOsc.type = "sawtooth";
      revOsc2.type = "triangle";
      revOsc.frequency.setValueAtTime(baseHz, t + 0.10);
      revOsc.frequency.exponentialRampToValueAtTime(baseHz * 2.05, t + 0.24);
      revOsc.frequency.exponentialRampToValueAtTime(baseHz * 1.08, t + 0.48);
      revOsc2.frequency.setValueAtTime(baseHz * 0.5, t + 0.10);
      revOsc2.frequency.exponentialRampToValueAtTime(baseHz * 1.02, t + 0.24);
      revOsc2.frequency.exponentialRampToValueAtTime(baseHz * 0.54, t + 0.48);

      filt.type = "lowpass";
      filt.frequency.setValueAtTime(cls === "street" ? 950 : 520, t + 0.10);
      filt.frequency.exponentialRampToValueAtTime(cls === "street" ? 1800 : 880, t + 0.24);
      filt.frequency.exponentialRampToValueAtTime(340, t + 0.48);
      filt.Q.value = 2.4;

      revG.gain.setValueAtTime(0.0001, t);
      revG.gain.linearRampToValueAtTime(vGain * 0.85, t + 0.16);
      revG.gain.exponentialRampToValueAtTime(0.0008, t + 0.50);

      revOsc.connect(filt);
      revOsc2.connect(filt);
      filt.connect(revG);
      revG.connect(masterOut);
      revOsc.start(t + 0.09);
      revOsc2.start(t + 0.09);
      revOsc.stop(t + 0.52);
      revOsc2.stop(t + 0.52);
    } catch (_) {}
  }

  _playLaunchRevSfx() {
    this._unlockMenuAudio();
    const au = this.game && this.game.audio;
    if (!au || au.muted || !au.ctx) return;
    try {
      const ctx = au.ctx;
      if (ctx.state === "suspended") ctx.resume();
      const t = ctx.currentTime;
      const masterOut = au.master || ctx.destination;
      const vGain = (au.volume || 0.6) * 0.28;

      // Crisp arcade "START!" chord chime (real bespoke engine synth roars alongside via _tick!)
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((hz, i) => {
        const cOsc = ctx.createOscillator();
        const cG = ctx.createGain();
        cOsc.type = "triangle";
        cOsc.frequency.setValueAtTime(hz, t + i * 0.042);
        cG.gain.setValueAtTime(vGain * 0.34, t + i * 0.042);
        cG.gain.exponentialRampToValueAtTime(0.0008, t + i * 0.042 + 0.30);
        cOsc.connect(cG);
        cG.connect(masterOut);
        cOsc.start(t + i * 0.042);
        cOsc.stop(t + i * 0.042 + 0.32);
      });
    } catch (_) {}
  }

  // =========================================================================
  // CLASS-COLORED STAGE MOOD PALETTE
  // =========================================================================
  _getVehicleMood(v) {
    if (v && (v.devOnly || v.secretUnlock)) {
      return {
        key: "classified",
        badge: v.devOnly ? "DEV PROTOTYPE" : "CLASSIFIED SPEC",
        accentHex: "#c084fc",
        accent2Hex: "#fde047",
        rgb: "192, 132, 252",
        primary: 0xc084fc,
        secondary: 0xfde047,
        fog: 0x120b1c
      };
    }
    const cls = this._classifyStartVehicle(v);
    if (cls === "street") {
      return {
        key: "street",
        badge: "STREET // TUNER",
        accentHex: "#00f0ff",
        accent2Hex: "#ff2e93",
        rgb: "0, 240, 255",
        primary: 0x00f0ff,
        secondary: 0xff2e93,
        fog: 0x09111d
      };
    }
    if (cls === "military") {
      return {
        key: "military",
        badge: "MILITARY // ARMORED",
        accentHex: "#ff3b5c",
        accent2Hex: "#ff9f1c",
        rgb: "255, 59, 92",
        primary: 0xff3b5c,
        secondary: 0xff9f1c,
        fog: 0x160a0e
      };
    }
    if (cls === "heavy") {
      return {
        key: "heavy",
        badge: "HEAVY // HAULER",
        accentHex: "#facc15",
        accent2Hex: "#fb923c",
        rgb: "250, 204, 21",
        primary: 0xfacc15,
        secondary: 0xfb923c,
        fog: 0x141009
      };
    }
    return {
      key: "offroad",
      badge: "4×4 // OVERLAND",
      accentHex: "#ff9f1c",
      accent2Hex: "#38bdf8",
      rgb: "255, 159, 28",
      primary: 0xff9f1c,
      secondary: 0x38bdf8,
      fog: 0x110e0a
    };
  }

  _applyMoodTheme(v) {
    const mood = this._getVehicleMood(v);
    this._activeMood = mood;
    if (this.overlay) {
      this.overlay.style.setProperty("--sm-accent", mood.accentHex);
      this.overlay.style.setProperty("--sm-accent-2", mood.accent2Hex);
      this.overlay.style.setProperty("--sm-accent-rgb", mood.rgb);
      this.overlay.dataset.mood = mood.key;
    }
    if (this._moodTargetPrimary) this._moodTargetPrimary.setHex(mood.primary);
    if (this._moodTargetSecondary) this._moodTargetSecondary.setHex(mood.secondary);
    if (this._moodTargetFog) this._moodTargetFog.setHex(mood.fog);

    const irisRing = document.getElementById("kk-iris-ring");
    if (irisRing) irisRing.setAttribute("stroke", mood.accentHex);
  }

  _triggerDriverReaction(v, isLaunch = false) {
    if (isLaunch) {
      this._driverEmote = "wave";
      this._driverEmoteTimer = 1.6;
      return;
    }
    if (v && (v.devOnly || v.secretUnlock)) {
      this._driverEmote = "dance";
      this._driverEmoteTimer = 2.1;
      return;
    }
    const cls = this._classifyStartVehicle(v);
    if (cls === "military") {
      this._driverEmote = "salute";
      this._driverEmoteTimer = 1.8;
    } else {
      const pool = ["wave", "salute", "67"];
      this._driverEmote = pool[this._driverReactIdx % pool.length];
      this._driverReactIdx++;
      this._driverEmoteTimer = 1.5;
    }
  }

  _bindMenuEvents() {
    if (this._menuEventsBound) return;
    this._menuEventsBound = true;
    window.addEventListener("resize", () => this._resizeCanvas());
    if (this.overlay) {
      this.overlay.addEventListener("pointerdown", () => this._unlockMenuAudio(), { passive: true });
    }
    document.querySelectorAll(".sm-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this._unlockMenuAudio();
        this._playMenuClick(660, 0.055, 0.08);
        this.goToTab(btn.dataset.smtab);
      });
    });

    // Interactive 3D Stage Orbit + Zoom + Parallax
    if (this.stageCanvas) {
      this.stageCanvas.addEventListener("mousedown", (e) => {
        if (!this.isOpen) return;
        this._stageDragging = true;
        this._autoOrbit = false;
        this._stageLastX = e.clientX;
        this._stageLastY = e.clientY;
        this.stageCanvas.style.cursor = "grabbing";
      });
      this.stageCanvas.addEventListener("wheel", (e) => {
        if (!this.isOpen) return;
        e.preventDefault();
        this._targetDist = Math.max(2.4, Math.min(10.6, this._targetDist + e.deltaY * 0.0055));
      }, { passive: false });
    }
    window.addEventListener("mousemove", (e) => {
      if (!this.isOpen) return;
      this._mouseNX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      this._mouseNY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      if (!this._stageDragging) return;
      const dx = e.clientX - this._stageLastX;
      const dy = e.clientY - this._stageLastY;
      this._stageLastX = e.clientX;
      this._stageLastY = e.clientY;
      this._targetYaw -= dx * 0.0085;
      this._targetPitch = Math.max(0.04, Math.min(1.12, this._targetPitch + dy * 0.0065));
      this._lastDragTime = performance.now();
    });
    window.addEventListener("mouseup", () => {
      if (this._stageDragging) {
        this._stageDragging = false;
        if (this.stageCanvas) this.stageCanvas.style.cursor = "grab";
        this._lastDragTime = performance.now();
      }
    });
  }

  _applyStageViewOffset() {
    if (!this._stageCamera) return;
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const stageOnly = !!(this.overlay && this.overlay.classList.contains("sm-stage-only"));
    const narrow = w < 960;
    const wideShell = !!(this.activeTab === "deploy" && this.deployStep === "map");
    if (narrow || stageOnly || wideShell) {
      this._stageCamera.clearViewOffset();
    } else {
      // Shift optical center to the midpoint of the open right stage (clear of the left drawer)
      const drawerW = Math.min(448, Math.max(372, w * 0.37)) + 22;
      const offsetX = -Math.round(drawerW * 0.46);
      const offsetY = Math.round(h * 0.035);
      this._stageCamera.setViewOffset(w, h, offsetX, offsetY, w, h);
    }
    this._stageCamera.aspect = w / h;
    this._stageCamera.updateProjectionMatrix();
  }

  setStageCamera(preset) {
    this._camPreset = preset || "hero";
    // Turntable spins the car 360° continuously; keep camera steady so car + avatar stay framed by default!
    this._autoOrbit = false;
    document.querySelectorAll(".sm-cam-pill").forEach((b) => {
      b.classList.toggle("active", b.dataset.smcam === this._camPreset);
    });
    const inStudio = (this._camPreset === "driver" || this.activeTab === "character");
    const ax = inStudio ? 42.0 : (this._stageAvatar ? this._stageAvatar.position.x : (this._avatarX || 2.35));
    const az = inStudio ? 0.0  : (this._stageAvatar ? this._stageAvatar.position.z : (this._avatarZ || 1.45));
    if (this._camPreset === "driver") {
      // Dedicated 3D Avatar Studio Room framing — clean unobstructed 360° showcase!
      this._targetYaw = 0.22;
      this._targetPitch = 0.10;
      this._targetDist = 3.15;
      this._lookTarget.set(ax, 1.14, az);
    } else if (this._camPreset === "low") {
      this._targetYaw = 0.56;
      this._targetPitch = 0.06;
      this._targetDist = 6.2;
      this._lookTarget.set(0.25, 0.86, 0.10);
    } else if (this._camPreset === "top") {
      this._targetYaw = 0.46;
      this._targetPitch = 0.62;
      this._targetDist = 9.4;
      this._lookTarget.set(0.25, 0.55, 0.10);
    } else {
      // "hero" — dead-center turntable car + 3D driver both clearly visible by default!
      this._targetYaw = 0.44;
      this._targetPitch = 0.14;
      this._targetDist = 7.9;
      this._lookTarget.set(0.55, 0.98, 0.25);
    }
    this._applyStageViewOffset();
  }

  _ensureStudioRoom() {
    if (this._studioRoomBuilt || !this._stageScene || !window.THREE) return;
    this._studioRoomBuilt = true;
    const grp = new THREE.Group();
    grp.position.set(42.0, 0, 0);

    // Polished dark studio floor + glowing perimeter accent ring
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(7.2, 7.2, 0.12, 36),
      new THREE.MeshStandardMaterial({ color: 0x0b1120, roughness: 0.35, metalness: 0.45 })
    );
    floor.position.y = -0.06;
    floor.receiveShadow = true;
    grp.add(floor);

    const floorRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.024, 8, 48),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 })
    );
    floorRing.rotation.x = Math.PI * 0.5;
    floorRing.position.y = 0.015;
    grp.add(floorRing);

    // Elevated illuminated Avatar Showcase Pedestal
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 1.04, 0.14, 32),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.28, metalness: 0.65 })
    );
    ped.position.y = 0.07;
    ped.receiveShadow = true;
    grp.add(ped);

    const pedGlow = new THREE.Mesh(
      new THREE.TorusGeometry(0.96, 0.028, 8, 36),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    pedGlow.rotation.x = Math.PI * 0.5;
    pedGlow.position.y = 0.145;
    grp.add(pedGlow);
    this._studioPedGlow = pedGlow;

    // Curved cyclorama backdrop wall behind avatar
    const wall = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 5.6, 5.2, 32, 1, true, Math.PI * 0.55, Math.PI * 0.90),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85, metalness: 0.15, side: THREE.BackSide })
    );
    wall.position.y = 2.55;
    grp.add(wall);

    // 4 Sleek vertical studio neon light pillars (cyan + warm amber)
    const barGeo = new THREE.BoxGeometry(0.08, 3.4, 0.08);
    const cyanBarMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const goldBarMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const pillarAngles = [-0.62, -0.26, 0.26, 0.62];
    for (let i = 0; i < pillarAngles.length; i++) {
      const a = pillarAngles[i];
      const bar = new THREE.Mesh(barGeo, (i === 0 || i === 3) ? goldBarMat : cyanBarMat);
      bar.position.set(Math.sin(a) * 4.4, 1.85, -Math.cos(a) * 4.4);
      grp.add(bar);
    }

    // Glowing overhead studio softbox ring light
    const ringLight = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.035, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
    );
    ringLight.rotation.x = Math.PI * 0.5;
    ringLight.position.set(0, 3.25, 0.25);
    grp.add(ringLight);

    // Dedicated warm key + cool rim studio lights
    const keyLt = new THREE.PointLight(0xfff4e0, 1.85, 14, 1.4);
    keyLt.position.set(2.2, 2.8, 3.2);
    const rimLt = new THREE.PointLight(0x38bdf8, 1.35, 12, 1.5);
    rimLt.position.set(-2.4, 2.2, -2.6);
    grp.add(keyLt, rimLt);

    this._stageScene.add(grp);
    this._studioRoomGrp = grp;
  }

  _triggerStudioTransition(enteringStudio, onMidpoint) {
    let veil = document.getElementById("sm-studio-veil");
    if (!veil) {
      veil = document.createElement("div");
      veil.id = "sm-studio-veil";
      veil.style.cssText = "position:fixed;inset:0;z-index:9999;pointer-events:none;background:radial-gradient(circle at 50% 50%, rgba(15,23,42,0.92), rgba(2,6,23,0.98));opacity:0;transition:opacity 0.14s ease;display:flex;align-items:center;justify-content:center;font-weight:800;letter-spacing:2.4px;font-size:13px;color:#38bdf8;text-shadow:0 0 18px rgba(56,189,248,0.65);";
      document.body.appendChild(veil);
    }
    veil.textContent = enteringStudio ? "✨ ENTERING OBLAST AVATAR STUDIO..." : "🚗 RETURNING TO GARAGE...";
    veil.style.opacity = "1";
    clearTimeout(this._studioTransT1);
    clearTimeout(this._studioTransT2);
    this._studioTransT1 = setTimeout(() => {
      if (onMidpoint) onMidpoint();
      this._studioTransT2 = setTimeout(() => { veil.style.opacity = "0"; }, 45);
    }, 135);
  }

  goToTab(tabName) {
    const prevTab = this.activeTab;
    this.activeTab = tabName || "deploy";
    if (this.activeTab === "deploy") this.deployStep = "rig";
    document.querySelectorAll(".sm-tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.smtab === this.activeTab));
    const enteringStudio = (this.activeTab === "character" && prevTab !== "character");
    const leavingStudio  = (prevTab === "character" && this.activeTab !== "character");
    if (enteringStudio || leavingStudio) {
      this._triggerStudioTransition(enteringStudio, () => {
        if (enteringStudio) this._ensureStudioRoom();
        this._syncAvatarStagePlacement();
        if (this.activeTab === "character") this.setStageCamera("driver");
        else if (this.activeTab === "settings") this.setStageCamera("top");
        else if (this.activeTab === "identity") this.setStageCamera("low");
        else this.setStageCamera("hero");
        // Snap camera cleanly inside the new room so it never flies through walls, then gently settle zoom!
        if (this._curLookTarget && this._lookTarget) this._curLookTarget.copy(this._lookTarget);
        this._curDist = (this._targetDist || 3.15) + 0.65;
        this._curYaw = (this._targetYaw || 0.22) - 0.18;
      });
    } else {
      if (this.activeTab === "character") {
        this._ensureStudioRoom();
        this._syncAvatarStagePlacement();
        this.setStageCamera("driver");
      } else if (this.activeTab === "settings") this.setStageCamera("top");
      else if (this.activeTab === "identity") this.setStageCamera("low");
      else this.setStageCamera("hero");
    }
    if (prevTab === "servers" && this.activeTab !== "servers" && this._serverBrowser) {
      this._serverBrowser.stop();
    }
    this.renderTab();
  }

  _syncAvatarStagePlacement() {
    if (!this._stageAvatar) return;
    if (this.activeTab === "character") {
      this._stageAvatar.position.set(42.0, 0.14, 0.0);
      this._stageAvatar.rotation.y = 0.0;
    } else {
      this._stageAvatar.position.set(this._avatarX || 2.65, 0.03, this._avatarZ || 1.95);
      this._stageAvatar.rotation.y = -0.35;
    }
  }

  // =========================================================================
  // PROCEDURAL GARAGE TEXTURES (Concrete Epoxy, Hazard Stripes, Corrugated Steel, Sign)
  // =========================================================================
  _makeGarageFloorTexture() {
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 512;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#161b22";
    ctx.fillRect(0, 0, 512, 512);
    // Concrete tile joints
    ctx.strokeStyle = "rgba(0,0,0,0.45)";
    ctx.lineWidth = 4;
    for (let i = 0; i <= 512; i += 128) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }
    // Subtle speckle grit & oil patina
    for (let i = 0; i < 2400; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const s = 1 + Math.random() * 2.5;
      ctx.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.09)";
      ctx.fillRect(x, y, s, s);
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(9, 9);
    return tex;
  }

  _makeHazardStripeTexture() {
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 64;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#14181f";
    ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = "#eab308";
    for (let x = -64; x < 320; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 64);
      ctx.lineTo(x + 24, 64);
      ctx.lineTo(x + 48, 0);
      ctx.lineTo(x + 24, 0);
      ctx.closePath();
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 1);
    return tex;
  }

  _makeShutterTexture() {
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#1c2430";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 16) {
      ctx.fillStyle = "#263140";
      ctx.fillRect(0, y, 256, 9);
      ctx.fillStyle = "#0f141c";
      ctx.fillRect(0, y + 13, 256, 3);
    }
    // Subtle weathering band near bottom
    const g = ctx.createLinearGradient(0, 180, 0, 256);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,0.42)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 180, 256, 76);
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }

  _makeGarageSignTexture() {
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 96;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#0a0f17";
    ctx.fillRect(0, 0, 512, 96);
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 504, 88);
    ctx.fillStyle = "#fef3c7";
    ctx.font = "900 italic 36px Impact, 'Arial Black', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("KRASNO GARAGE // BAY 04", 256, 50);
    return new THREE.CanvasTexture(cv);
  }

  // =========================================================================
  // FULL-SCREEN 3D DETAILED GARAGE SHOWROOM STAGE (THREE.JS)
  // =========================================================================
  _ensureStage3D() {
    if (this._stageReady && this._stageRenderer) return true;
    if (typeof THREE === "undefined" || !this.stageCanvas) return false;

    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: this.stageCanvas,
        alpha: false,
        antialias: true,
        powerPreference: "high-performance"
      });
    } catch (e) {
      return false;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
    renderer.setSize(w, h, false);
    if (renderer.shadowMap) renderer.shadowMap.enabled = false;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c0e14);
    const fog = new THREE.FogExp2(0x0c0e14, 0.032);
    scene.fog = fog;
    this._stageFog = fog;

    const camera = new THREE.PerspectiveCamera(35, w / h, 0.1, 100);
    camera.position.set(3.4, 1.9, 4.8);

    // Rich Garage Lighting Rig (Overhead halide key + Class-Colored Rim & Accent lights; lightweight 2-light rig on low-end GPUs)
    const _lowStage = !!(KK.LOW_END_LOD || KK.IS_INTEGRATED_GPU);
    const hemi = new THREE.HemisphereLight(0xd4e4ff, 0x161a24, _lowStage ? 1.32 : 0.92);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, _lowStage ? 1.85 : 1.55);
    keyLight.position.set(5, 11, 7);
    scene.add(keyLight);
    this._stageKeyLight = keyLight;

    const rimLight = new THREE.DirectionalLight(0xff9f1c, _lowStage ? 0.95 : 1.25);
    rimLight.position.set(-9, 5.5, -7);
    scene.add(rimLight);
    this._stageRimLight = rimLight;

    if (!_lowStage) {
      const overheadLight = new THREE.PointLight(0xfff5e4, 1.55, 24, 1.4);
      overheadLight.position.set(0, 5.6, 0.4);
      scene.add(overheadLight);
      this._stageOverheadLight = overheadLight;

      const accentLight = new THREE.PointLight(0x00f0ff, 1.35, 22, 1.4);
      accentLight.position.set(5.2, 2.8, 4.2);
      scene.add(accentLight);
      this._stageAccentLight = accentLight;

      const backBounceLight = new THREE.PointLight(0xff9f1c, 0.95, 18, 1.5);
      backBounceLight.position.set(-5.0, 2.5, -5.5);
      scene.add(backBounceLight);
      this._stageBackBounce = backBounceLight;
    } else {
      const dummyLt = { color: new THREE.Color(), intensity: 0 };
      this._stageOverheadLight = dummyLt;
      this._stageAccentLight = dummyLt;
      this._stageBackBounce = dummyLt;
    }

    this._moodPrimaryMats = [];
    this._moodSecondaryMats = [];
    this._stageLightCones = [];

    // 1. Concrete Epoxy Garage Floor
    const floorTex = this._makeGarageFloorTexture();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 46),
      new THREE.MeshStandardMaterial({ map: floorTex, color: 0xb8c4d0, roughness: 0.44, metalness: 0.28 })
    );
    floor.rotation.x = -Math.PI * 0.5;
    floor.position.y = -0.14;
    scene.add(floor);

    // Subtle painted hazard perimeter around turntable pit
    const hazTex = this._makeHazardStripeTexture();
    const hazMat = new THREE.MeshStandardMaterial({ map: hazTex, roughness: 0.65, metalness: 0.15 });
    for (const [x, z, wBar, dBar] of [
      [0, -5.6, 11.2, 0.34],
      [0, 5.6, 11.2, 0.34],
      [-5.6, 0, 0.34, 11.2],
      [5.6, 0, 0.34, 11.2]
    ]) {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(wBar, dBar), hazMat);
      strip.rotation.x = -Math.PI * 0.5;
      strip.position.set(x, -0.132, z);
      scene.add(strip);
    }

    // 2. Illuminated Rotating 3D Turntable Platform
    const turntable = new THREE.Group();
    const pedBase = new THREE.Mesh(
      new THREE.CylinderGeometry(4.35, 4.78, 0.22, 56),
      new THREE.MeshStandardMaterial({ color: 0x151c26, roughness: 0.42, metalness: 0.72 })
    );
    pedBase.position.y = -0.11;
    turntable.add(pedBase);

    const pedTop = new THREE.Mesh(
      new THREE.CylinderGeometry(4.06, 4.06, 0.04, 56),
      new THREE.MeshStandardMaterial({ color: 0x1d2634, roughness: 0.36, metalness: 0.55 })
    );
    pedTop.position.y = 0.01;
    turntable.add(pedTop);

    // Primary Class-Colored Inner Neon Ring
    const innerRingMat = new THREE.MeshBasicMaterial({ color: 0xff9f1c, side: THREE.DoubleSide, transparent: true, opacity: 0.95 });
    this._moodPrimaryMats.push(innerRingMat);
    const innerRing = new THREE.Mesh(new THREE.RingGeometry(4.02, 4.20, 64), innerRingMat);
    innerRing.rotation.x = -Math.PI * 0.5;
    innerRing.position.y = 0.034;
    turntable.add(innerRing);
    this._stageInnerRing = innerRing;

    // Secondary Class-Colored Outer Ring
    const outerRingMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, side: THREE.DoubleSide, transparent: true, opacity: 0.62 });
    this._moodSecondaryMats.push(outerRingMat);
    const outerRing = new THREE.Mesh(new THREE.RingGeometry(4.84, 4.96, 64), outerRingMat);
    outerRing.rotation.x = -Math.PI * 0.5;
    outerRing.position.y = -0.115;
    turntable.add(outerRing);
    this._stageRing = outerRing;

    // 12 Radial Turntable Tick Markers
    const tickMat = new THREE.MeshBasicMaterial({ color: 0xff9f1c, transparent: true, opacity: 0.8 });
    this._moodPrimaryMats.push(tickMat);
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.024, 0.46), tickMat);
      tick.position.set(Math.sin(ang) * 4.54, -0.088, Math.cos(ang) * 4.54);
      tick.rotation.y = ang;
      turntable.add(tick);
    }
    scene.add(turntable);
    this._stageTurntable = turntable;

    // 3. Detailed Garage Architecture (Walls, Shutter Bay Door, Ceiling Trusses, Overhead Lights, Props)
    this._buildGarageEnvironment(scene, hazMat);

    // 4. Floating Garage Dust Motes / Embers
    const pCount = 190;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 20;
      pPos[i * 3 + 1] = 0.3 + Math.random() * 5.6;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xffe4b5,
      size: 0.065,
      transparent: true,
      opacity: 0.45,
      depthWrite: false
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);
    this._stageParticles = particles;

    // 5. Exhaust Puff Pool (for subtle idle exhaust & launch rev burst)
    const puffGeo = new THREE.SphereGeometry(0.14, 8, 6);
    for (let i = 0; i < 14; i++) {
      const pm = new THREE.MeshBasicMaterial({
        color: 0xcbd5e1,
        transparent: true,
        opacity: 0,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(puffGeo, pm);
      mesh.visible = false;
      scene.add(mesh);
      this._exhaustPuffs.push({ mesh, mat: pm, life: 0, maxLife: 1, vx: 0, vy: 0, vz: 0 });
    }

    this._stageRenderer = renderer;
    this._stageScene = scene;
    this._stageCamera = camera;
    this._stageReady = true;

    this._refreshStageVehicle(false);
    this._refreshStageAvatar();
    return true;
  }

  _buildGarageEnvironment(scene, hazMat) {
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x1a202c, roughness: 0.82, metalness: 0.22 });
    const dadoMat = new THREE.MeshStandardMaterial({ color: 0x252d3a, roughness: 0.72, metalness: 0.25 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x141a24, roughness: 0.48, metalness: 0.72 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x0f141c, roughness: 0.55, metalness: 0.65 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.92 });
    const shutterMat = new THREE.MeshStandardMaterial({ map: this._makeShutterTexture(), roughness: 0.56, metalness: 0.52 });

    const neonPrimaryMat = new THREE.MeshBasicMaterial({ color: 0xff9f1c });
    const neonSecondaryMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    this._moodPrimaryMats.push(neonPrimaryMat);
    this._moodSecondaryMats.push(neonSecondaryMat);

    // Enclosure Walls (Back, Left, Right, Front far wall, Ceiling)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(24, 7.6, 0.4), wallMat);
    backWall.position.set(0, 3.66, -10.8);
    scene.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.6, 24), wallMat);
    leftWall.position.set(-11.4, 3.66, 0);
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.6, 24), wallMat);
    rightWall.position.set(11.4, 3.66, 0);
    scene.add(rightWall);

    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(24, 7.6, 0.4), wallMat);
    frontWall.position.set(0, 3.66, 11.8);
    scene.add(frontWall);

    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), darkMetalMat);
    ceiling.rotation.x = Math.PI * 0.5;
    ceiling.position.y = 7.2;
    scene.add(ceiling);

    // Lower concrete wainscoting dado along walls + glowing horizontal accent strip
    for (const [x, z, w, d] of [
      [0, -10.52, 22.8, 0.16],
      [-11.12, 0, 0.16, 22.8],
      [11.12, 0, 0.16, 22.8]
    ]) {
      const dado = new THREE.Mesh(new THREE.BoxGeometry(w, 1.45, d), dadoMat);
      dado.position.set(x, 0.58, z);
      scene.add(dado);

      const ledLine = new THREE.Mesh(new THREE.BoxGeometry(w > 1 ? w : 0.08, 0.07, d > 1 ? d : 0.08), neonSecondaryMat);
      ledLine.position.set(x > 0 ? x - 0.09 : (x < 0 ? x + 0.09 : x), 1.34, z < -5 ? z + 0.1 : z);
      scene.add(ledLine);
    }

    // Large Roll-Up Bay Shutter Door on Back Wall
    const shutter = new THREE.Mesh(new THREE.BoxGeometry(7.8, 4.9, 0.22), shutterMat);
    shutter.position.set(0, 2.32, -10.48);
    scene.add(shutter);

    // Steel Door Frame & Guide Rails
    for (const sx of [-4.05, 4.05]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 5.2, 0.42), steelMat);
      post.position.set(sx, 2.46, -10.4);
      scene.add(post);

      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.92, 12), hazMat);
      bollard.position.set(sx * 1.07, 0.32, -9.6);
      scene.add(bollard);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.42, 0.48), steelMat);
    lintel.position.set(0, 4.95, -10.4);
    scene.add(lintel);

    // Illuminated Overhead Garage Sign above Shutter Door
    const signBox = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.92, 0.18), darkMetalMat);
    signBox.position.set(0, 5.8, -10.42);
    scene.add(signBox);
    const signFace = new THREE.Mesh(
      new THREE.PlaneGeometry(4.65, 0.82),
      new THREE.MeshBasicMaterial({ map: this._makeGarageSignTexture() })
    );
    signFace.position.set(0, 5.8, -10.31);
    scene.add(signFace);

    // Structural Steel Pillars with Vertical Class-Colored Neon Tubes
    for (const px of [-10.85, 10.85]) {
      for (const pz of [-6.5, -1.5, 3.5, 8.0]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.55, 7.3, 0.55), steelMat);
        col.position.set(px, 3.5, pz);
        scene.add(col);

        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.4, 0.10), neonPrimaryMat);
        strip.position.set(px > 0 ? px - 0.30 : px + 0.30, 3.4, pz);
        scene.add(strip);
      }
    }

    // Overhead Steel Roof Trusses / I-Beams
    for (const tz of [-6.5, -1.5, 3.5]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(22.4, 0.34, 0.28), steelMat);
      beam.position.set(0, 6.72, tz);
      scene.add(beam);
    }

    // 3 Overhead Suspended Industrial Light Banks + Soft Volumetric Light Cones!
    const lampDiffuserMat = new THREE.MeshBasicMaterial({ color: 0xfff8eb });
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0xfff0d4,
      transparent: true,
      opacity: 0.055,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    this._stageConeMat = coneMat;

    for (const [lx, lz] of [[-2.6, -0.8], [0, 0.3], [2.6, -0.8]]) {
      // Fixture housing
      const housing = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.16, 0.62), darkMetalMat);
      housing.position.set(lx, 5.95, lz);
      scene.add(housing);

      // Glowing LED panel
      const diffuser = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 0.46), lampDiffuserMat);
      diffuser.rotation.x = Math.PI * 0.5;
      diffuser.position.set(lx, 5.865, lz);
      scene.add(diffuser);

      // Hanging cables up to ceiling
      for (const cx of [-0.65, 0.65]) {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.2, 6), chromeMat);
        rod.position.set(lx + cx, 6.55, lz);
        scene.add(rod);
      }

      // Soft volumetric light cone shining onto the turntable
      const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 2.95, 5.9, 20, 1, true), coneMat);
      cone.position.set(lx, 2.92, lz);
      scene.add(cone);
      this._stageLightCones.push(cone);
    }

    // ---- GARAGE PROPS AROUND THE PERIMETER ----
    // A. Classic Red Rolling Mechanic Tool Chest (back-left)
    const toolRedMat = new THREE.MeshStandardMaterial({ color: 0xc1121f, roughness: 0.34, metalness: 0.52 });
    const chestGrp = new THREE.Group();
    const chestBody = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.18, 0.78), toolRedMat);
    chestBody.position.y = 0.66;
    chestGrp.add(chestBody);
    const chestTop = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.07, 0.84), darkMetalMat);
    chestTop.position.y = 1.28;
    chestGrp.add(chestTop);
    for (let d = 0; d < 4; d++) {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.045, 0.04), chromeMat);
      handle.position.set(0, 0.32 + d * 0.24, 0.41);
      chestGrp.add(handle);
    }
    chestGrp.position.set(-7.2, -0.14, -7.8);
    chestGrp.rotation.y = 0.38;
    scene.add(chestGrp);

    // B. Tire Stacks (Rubber Tires + Alloy Rims)
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.88, metalness: 0.08 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.30, metalness: 0.82 });
    const addTireStack = (tx, tz, count) => {
      for (let i = 0; i < count; i++) {
        const y = -0.14 + 0.17 + i * 0.33;
        const jx = (i % 2 === 0 ? 0.03 : -0.03);
        const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.31, 18), tireMat);
        tire.position.set(tx + jx, y, tz);
        scene.add(tire);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.325, 14), rimMat);
        rim.position.set(tx + jx, y, tz);
        scene.add(rim);
      }
    };
    addTireStack(-8.4, -4.4, 4);
    addTireStack(-7.4, -3.7, 2);
    addTireStack(8.2, -5.2, 3);

    // C. Industrial Oil Drums (Blue & Amber 55-Gallon Barrels)
    const addDrum = (dx, dz, col) => {
      const dm = new THREE.MeshStandardMaterial({ color: col, roughness: 0.42, metalness: 0.48 });
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.05, 16), dm);
      drum.position.set(dx, 0.38, dz);
      scene.add(drum);
      for (const ry of [0.16, 0.60]) {
        const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.05, 16), darkMetalMat);
        rib.position.set(dx, ry, dz);
        scene.add(rib);
      }
    };
    addDrum(7.9, -8.3, 0x1d4ed8);
    addDrum(8.8, -7.8, 0xd97706);

    // D. Mechanic Workbench + Glowing Telemetry Monitor (back-right)
    const benchGrp = new THREE.Group();
    const benchTop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.10, 0.95), dadoMat);
    benchTop.position.y = 0.96;
    benchGrp.add(benchTop);
    for (const [lx, lz] of [[-1.18, -0.38], [1.18, -0.38], [-1.18, 0.38], [1.18, 0.38]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.96, 0.09), steelMat);
      leg.position.set(lx, 0.48, lz);
      benchGrp.add(leg);
    }
    const pegboard = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.15, 0.06), darkMetalMat);
    pegboard.position.set(0, 1.62, -0.44);
    benchGrp.add(pegboard);
    const monFrame = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.52, 0.07), steelMat);
    monFrame.position.set(-0.55, 1.48, -0.18);
    monFrame.rotation.y = 0.22;
    benchGrp.add(monFrame);
    const monScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.42), neonSecondaryMat);
    monScreen.position.set(-0.54, 1.48, -0.14);
    monScreen.rotation.y = 0.22;
    benchGrp.add(monScreen);
    benchGrp.position.set(6.4, -0.14, -9.2);
    benchGrp.rotation.y = -0.25;
    scene.add(benchGrp);
  }

  // Preserved for KK.GarageBlueprint 3D X-Ray diagnostic viewport
  _ensureSharedPreviewRenderer() {
    if (this._previewRenderer && this._sharedPreviewCanvas) return true;
    if (typeof THREE === "undefined") return false;
    const cv = document.createElement("canvas");
    cv.width = 560;
    cv.height = 430;
    cv.style.width = "100%";
    cv.style.height = "auto";
    cv.style.display = "block";
    const renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this._sharedPreviewCanvas = cv;
    this._previewRenderer = renderer;
    return true;
  }

  _disposeStageSubject(obj) {
    if (!obj) return;
    if (obj.parent) obj.parent.remove(obj);
    else if (this._stageScene) this._stageScene.remove(obj);
    if (this.game && this.game._disposeObject3D) {
      this.game._disposeObject3D(obj);
    }
  }

  _refreshStageVehicle(withDropBounce = true) {
    if (!this._stageScene) return;
    if (this._stageVehicle) {
      this._disposeStageSubject(this._stageVehicle);
      this._stageVehicle = null;
      this._stageVehicleRoot = null;
      this._stageRig = null;
      this._stageSpec = null;
      this._stageVState = null;
      this._stageWheelOffsets = null;
    }
    const g = this.game;
    const vid = this.selectedVehicleId || g.activeVehicleId || "uaz452";
    const vDef = KK.VEHICLES && KK.VEHICLES[vid];
    const vst = (g.ownedVehicles && g.ownedVehicles[vid]) ? g.ownedVehicles[vid] : KK.createDefaultVehicleState(vid);
    const rig = KK.VehicleBuilder && KK.VehicleBuilder.buildVehicle
      ? KK.VehicleBuilder.buildVehicle(vid, vst, true, true)
      : null;
    if (!rig || !rig.root) return;

    // Compute true native static-equilibrium suspension geometry (same math as garage_blueprint.js)
    const rideHeight = (vst && vst.tuning && typeof vst.tuning.rideHeight === "number") ? vst.tuning.rideHeight : 0;
    const stiffMult = (vst && vst.tuning && typeof vst.tuning.springStiffness === "number") ? vst.tuning.springStiffness : 1.0;
    const effRest = ((vDef && vDef.restLength) || 0.44) + rideHeight;
    const maxTravel = (vDef && vDef.maxTravel) || 0.34;
    const staticSag = Math.max(0.05, Math.min(effRest * 0.72, (effRest * 0.42) / Math.max(0.6, stiffMult)));
    const eqSuspY = -(effRest - staticSag);
    const wheelCount = (vDef && Array.isArray(vDef.wheels)) ? vDef.wheels.length : (rig.wheelAssemblies ? rig.wheelAssemblies.length : 4);
    const wheelOffsets = new Array(wheelCount).fill(eqSuspY);

    this._stageRig = rig;
    this._stageSpec = vDef;
    this._stageVState = vst;
    this._stageRideHeight = rideHeight;
    this._stageEffRest = effRest;
    this._stageMaxTravel = maxTravel;
    this._stageEqSuspY = eqSuspY;
    this._stageWheelOffsets = wheelOffsets;

    // Apply native updateVisuals once at equilibrium so struts, arms & wheels sit at true ride height before measuring
    if (rig.updateVisuals) {
      try {
        rig.updateVisuals(0.016, {
          rideHeight,
          wheelOffsets,
          engineRunning: true,
          rpm: 850,
          steerAngle: (vDef && vDef.isTracked) ? 0 : 0.22,
          headlights: true,
          dirtLevel: 0,
          snowLevel: 0,
          parts: vst && vst.parts,
          health: vst && vst.health,
          tiresHP: vst && vst.tiresHP,
          blownTires: vst && vst.blownTires
        });
      } catch (_) {}
    }

    const wrap = new THREE.Group();
    wrap.add(rig.root);
    rig.root.updateMatrixWorld(true);

    // Measure ONLY visible mesh geometry (ignore distant SpotLight targets / helper anchors!)
    const box = new THREE.Box3();
    let meshCount = 0;
    rig.root.traverse((child) => {
      if (child.isMesh && child.visible && child.geometry) {
        if (!child.geometry.boundingBox) child.geometry.computeBoundingBox();
        const gb = child.geometry.boundingBox;
        if (gb) {
          const gSize = new THREE.Vector3();
          gb.getSize(gSize);
          if (Math.max(gSize.x, gSize.y, gSize.z) > 18) return;
        }
        box.expandByObject(child);
        meshCount++;
      }
    });
    if (meshCount === 0 || box.isEmpty()) box.setFromObject(rig.root);

    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    // Center horizontally by true wheelbase center so turrets/barrels/spoilers NEVER push the car off the turntable!
    let wbCenterX = 0;
    let wbCenterZ = 0;
    if (vDef && Array.isArray(vDef.wheels) && vDef.wheels.length > 0) {
      for (const w of vDef.wheels) {
        wbCenterX += (w.x || 0);
        wbCenterZ += (w.z || 0);
      }
      wbCenterX /= vDef.wheels.length;
      wbCenterZ /= vDef.wheels.length;
    } else {
      wbCenterX = center.x;
      wbCenterZ = center.z;
    }

    // Pure 1:1 natural proportions — NEVER rescale the vehicle!
    rig.root.scale.setScalar(1.0);
    const restY = -box.min.y + 0.03;
    rig.root.position.set(-wbCenterX, restY, -wbCenterZ);
    this._stageVehicleRestY = restY;
    this._stageVehicleRoot = rig.root;

    // Attach to turntable so vehicle spins dead-center on the turntable!
    wrap.position.set(0, 0, 0);
    if (this._stageTurntable) {
      this._stageTurntable.add(wrap);
    } else {
      this._stageScene.add(wrap);
    }
    this._stageVehicle = wrap;

    // Exhaust spawn anchor at rear-left of vehicle in turntable local space
    this._exhaustSpawnPos.set(-Math.min(0.9, size.x * 0.28), 0.36, -Math.max(1.4, size.z * 0.48));

    // Real vehicle suspension spring/damper natural frequency from spec!
    const eng = vDef && KK.ENGINES ? KK.ENGINES[(vst && vst.engineId) || vDef.stockEngineId] : null;
    const cls = this._classifyStartVehicle(vDef);
    const massKg = (vDef && vDef.massKg) || 2000;
    const springK = ((vDef && vDef.baseSpringK) || 46000) * stiffMult;
    const damperC = (vDef && vDef.baseDamperC) || 5800;
    this._suspOmegaSq = Math.max(45, Math.min(260, (springK * 4) / Math.max(900, massKg)));
    this._suspDamp = Math.max(5.2, Math.min(18, (damperC * 4) / Math.max(900, massKg) * 0.72));
    this._vehicleMassFactor = Math.max(0.75, Math.min(1.65, massKg / 2200));

    if (cls === "street") {
      this._idleRumbleFreq = 34;
      this._idleRumbleAmp = 0.0030;
    } else if (cls === "heavy" || cls === "military" || (eng && eng.fuelType === "diesel")) {
      this._idleRumbleFreq = 18;
      this._idleRumbleAmp = 0.0058;
    } else {
      this._idleRumbleFreq = 24;
      this._idleRumbleAmp = 0.0042;
    }

    // Trigger Native Drop-In + Active Wheel Suspension Compression!
    if (withDropBounce) {
      this._dropY = 0.46;          // Airborne drop height above turntable
      this._dropVel = -1.25;       // Downward drop velocity
      this._suspHeave = 0;         // Chassis compression relative to equilibrium
      this._suspHeaveVel = 0;
      this._pitchBounce = -0.025;  // Slight nose-down drop attitude
      this._pitchVel = 0;
      this._rollBounce = 0.020;
      this._rollVel = 0;
      this._dropImpacted = false;
      this._turntableSpinBoost = 2.0;
      this._camPunch = 1.0;
    } else {
      this._dropY = 0;
      this._dropVel = 0;
      this._suspHeave = 0;
      this._suspHeaveVel = 0;
      this._pitchBounce = 0;
      this._pitchVel = 0;
      this._rollBounce = 0;
      this._rollVel = 0;
      this._dropImpacted = true;
    }

    // Apply class-colored stage mood & UI theme!
    this._applyMoodTheme(vDef);

    // Keep driver clearly visible right beside the car in the hero frame (clear of wide tanks/trucks)
    const halfSpan = Math.min(3.2, Math.max(1.4, Math.max(vDef ? (vDef.bodyWidth || 2.0) : 2.0, vDef ? (vDef.bodyLen || 4.4) * 0.45 : 2.0) * 0.62));
    this._avatarX = Math.max(2.30, halfSpan + 0.65);
    this._avatarZ = Math.max(1.35, halfSpan * 0.55);
    if (this._stageAvatar) {
      this._stageAvatar.position.set(this._avatarX, 0.03, this._avatarZ);
    }

    this._updateStageRigCard();
  }

  _refreshStageAvatar() {
    if (!this._stageScene) return;
    if (this._stageAvatar) {
      this._disposeStageSubject(this._stageAvatar);
      this._stageAvatar = null;
    }
    if (!KK.VehicleBuilder || !KK.VehicleBuilder.buildHumanAvatar) return;
    const g = this.game;
    const prof = g.characterProfile || KK.DEFAULT_CHARACTER;
    const cs = (g.network && g.network.callsign) ? g.network.callsign : "";
    const av = KK.VehicleBuilder.buildHumanAvatar(cs, null, prof);
    av.children.forEach((c) => { if (c.isSprite) c.visible = false; });
    this._stageScene.add(av);
    this._stageAvatar = av;
    if (this._syncAvatarStagePlacement) this._syncAvatarStagePlacement();
    else {
      av.position.set(this._avatarX || 2.65, 0.03, this._avatarZ || 1.95);
      av.rotation.y = -0.35;
    }
  }

  _scheduleStageAvatarRefresh(immediate = false) {
    if (immediate) {
      clearTimeout(this._stageAvTimer);
      this._stageAvTimer = null;
      this._refreshStageAvatar();
      return;
    }
    if (this._stageAvTimer) return;
    this._stageAvTimer = setTimeout(() => {
      this._stageAvTimer = null;
      this._refreshStageAvatar();
    }, 85);
  }

  // =========================================================================
  // REAL PHYSICS-BASED TELEMETRY CALCULATOR FOR ALL VEHICLES (v32.61.0)
  // Matches physics.js boost gating, aeroCd, frontalArea, speed-proportional
  // rolling drag, gear-by-gear torque curves & 400m launch integration!
  // =========================================================================
  _computeVehicleTelemetry(vid, vstOverride = null) {
    const v = KK.VEHICLES && KK.VEHICLES[vid];
    const g = this.game;
    const vst = vstOverride || (g && g.ownedVehicles && g.ownedVehicles[vid]) || (KK.createDefaultVehicleState ? KK.createDefaultVehicleState(vid) : null);
    let cacheKey = null;
    if (!vstOverride && this._telemetryCache) {
      cacheKey = `${vid}|${(vst && vst.engineId) || ""}|${(vst && vst.tireCompound) || ""}|${(vst && vst.tireBrand) || ""}|${JSON.stringify((vst && vst.tuning) || {})}|${JSON.stringify((vst && vst.upgrades) || {})}`;
      const hit = this._telemetryCache.get(cacheKey);
      if (hit) return hit;
    }
    if (!v) {
      return {
        maxSpeedKmh: 120, speedPct: 30, accelS: 12.0, accelPct: 30,
        quarterMileS: 18.0, quarterMileKmh: 120, turnRadiusM: 6.5, handlingPct: 45,
        hp: 100, powerPct: 25, tq: 180, torquePct: 25, hpPerTon: 50, redlineRpm: 5500,
        mass: 2000, armorTier: 1, armorPct: 25, frontArmorMm: 6,
        gearCount: 5, driveLabel: "4WD", tireLabel: "ALL TERRAIN", latGripG: 0.9,
        fuelCap: 60, cargoSlots: 2, eng: null
      };
    }

    const eng = (KK.ENGINES && KK.ENGINES[(vst && vst.engineId) || v.stockEngineId]) || (KK.ENGINES && KK.ENGINES.umz_24);
    const tun = (vst && vst.tuning) || {};
    const upg = (vst && vst.upgrades) || {};
    const id = v.id || vid;

    // 1. Exact physics.js Boost Gating (NEVER applies fake turbo boost to naturally aspirated cars!)
    const icEff = (vst && KK.getPartPerf) ? Math.max(0.45, Math.min(1.25, KK.getPartPerf(vst, "intercooler"))) : 1.0;
    const exhEff = (vst && KK.getPartPerf) ? Math.max(0.45, Math.min(1.25, KK.getPartPerf(vst, "exhaustManifold"))) : 1.0;
    const hasTurbo = !!(upg.turboKit || upg.twinTurboKit);
    const tunBoost = (typeof tun.boostPsi === "number") ? tun.boostPsi : (eng && eng.stockTurbo ? (eng.stockBoostPsi || 12) : 0);
    const maxBoost = (hasTurbo
      ? Math.max(0, tunBoost)
      : (eng && eng.stockTurbo ? Math.min(eng.stockBoostPsi || 14, tunBoost) : 0)) * Math.min(1.12, (icEff + exhEff) * 0.5);

    let peakHp = (eng && eng.stockHp) || 100;
    let peakTq = (eng && eng.baseTorqueNm) || 180;
    let effRedline = (eng && eng.redlineRpm) || 5500;
    const idleRpm = (eng && eng.idleRpm) || 800;

    if (typeof KK.computeEngineOutput === "function" && vst) {
      let bestHp = 0;
      let bestTq = 0;
      const probe0 = KK.computeEngineOutput(vst, idleRpm + 200, 1.0, 0);
      effRedline = probe0.redline || effRedline;
      for (let s = 0; s <= 16; s++) {
        const rpm = idleRpm + ((effRedline * 0.99 - idleRpm) * s) / 16;
        const spool = Math.max(0, Math.min(1, (rpm - idleRpm * 1.30) / (effRedline * 0.40)));
        const out = KK.computeEngineOutput(vst, rpm, 1.0, maxBoost * spool);
        if (out.hp > bestHp) bestHp = out.hp;
        if (out.torqueNm > bestTq) bestTq = out.torqueNm;
      }
      if (bestHp > 10) peakHp = Math.round(bestHp);
      if (bestTq > 10) peakTq = Math.round(bestTq);
    }

    // 2. Exact physics.js Drivetrain, Aero Drag & Speed-Proportional Rolling Resistance
    const mass = v.massKg || 2000;
    const gears = (Array.isArray(tun.gears) && tun.gears.length) ? tun.gears : (v.defaultGears || [3.6, 2.1, 1.4, 1.0, 0.82]);
    const validGears = gears.filter((r) => r > 0.1).sort((a, b) => b - a);
    const finalDrive = (typeof tun.finalDrive === "number" && tun.finalDrive > 0) ? tun.finalDrive : (v.defaultFinalDrive || 3.9);
    const tireScale = (typeof tun.tireSizeScale === "number" && tun.tireSizeScale > 0)
      ? Math.max(0.75, Math.min(1.35, tun.tireSizeScale))
      : ((typeof tun.tireScale === "number" && tun.tireScale > 0) ? tun.tireScale : 1.0);
    const mudActive = !!(upg.mudTires && !(vst && vst.stowedUpgrades && vst.stowedUpgrades.mudTires));
    const wheelRad = Math.max(0.22, ((v.wheelRadius || 0.38) + (mudActive ? 0.06 : 0)) * tireScale);

    // Match physics.js _resolveSpecProfile aeroCd + wingDragMult + frontalArea = W * H
    let baseAeroCd = (typeof v.aeroCd === "number")
      ? v.aeroCd
      : ((typeof v.aeroDrag === "number") ? v.aeroDrag : null);
    if (baseAeroCd === null) {
      if (id === "uaz452" || id === "kamaz" || id === "humvee") baseAeroCd = 0.78;
      else if (id === "gr_gt" || id === "nsx_typer" || id === "toroferro_v10" || id === "toroferro_v12" || id === "porsche_dakar") baseAeroCd = 0.28;
      else if (id === "wrx" || id === "evo" || id === "gtr_r35" || id === "adder_vx" || id === "stallion_gt" || id === "corsair_ss") baseAeroCd = 0.34;
      else baseAeroCd = 0.55;
    }
    const aeroTrim = (typeof tun.aeroTrim === "number" && Number.isFinite(tun.aeroTrim)) ? Math.max(0.50, Math.min(1.50, tun.aeroTrim)) : 1.0;
    const baseAeroCl = (typeof v.aeroDownforceCl === "number") ? v.aeroDownforceCl : 0.06;
    const wingDragMult = (baseAeroCl >= 0.15) ? (1.0 + (aeroTrim - 1.0) * 0.24) : 1.0;
    const aeroCd = baseAeroCd * wingDragMult;
    const frontalArea = (v.bodyWidth || 1.85) * (v.bodyHeight || 1.55);
    const airDragK = 0.6125 * aeroCd * frontalArea;

    const tireCompKey = (vst && vst.tireCompound) || "all_terrain";
    const tireComp = (KK.TIRE_COMPOUNDS && KK.TIRE_COMPOUNDS[tireCompKey]) || { name: "All-Terrain", dragMult: 1.0, grip: { asphalt: 1.0 } };
    const tireBrand = (KK.TIRE_BRANDS && KK.TIRE_BRANDS[(vst && vst.tireBrand) || "volgaworks"]) || { gripMult: 1.0 };
    const tarmacGrip = ((tireComp.grip && tireComp.grip.asphalt) || 1.0) * (tireBrand.gripMult || 1.0);
    // Match physics.js asphalt rolling drag: fRoll = v * rollingDrag * (m * g * 0.055)
    const rollingDrag = (v.isTracked ? 0.030 : 0.018) * (tireComp.dragMult || 1.0);
    const rollK = rollingDrag * mass * 9.81 * 0.055;
    const trackTorqueBoost = v.isSchreckensfurst ? 1.42 : (v.isTracked ? 1.24 : 1.0);
    const effDrv = v.isTracked ? 0.84 : 0.90;

    // Helper: best available wheel drive force (N) at speed vMs across all gears
    const evalWheelDriveN = (vMs) => {
      const wheelRpm = (vMs / (2 * Math.PI * wheelRad)) * 60;
      let bestF = 0;
      for (let gi = 0; gi < validGears.length; gi++) {
        const tot = validGears[gi] * finalDrive;
        const rpm = Math.max(idleRpm + 250, wheelRpm * tot);
        if (rpm >= effRedline * 0.995) continue;
        const spool = Math.max(0, Math.min(1, (rpm - idleRpm * 1.30) / (effRedline * 0.40)));
        const tq = (typeof KK.computeEngineOutput === "function" && vst)
          ? KK.computeEngineOutput(vst, rpm, 1.0, maxBoost * spool).torqueNm
          : peakTq;
        const f = (tq * tot * effDrv * trackTorqueBoost) / wheelRad;
        if (f > bestF) bestF = f;
      }
      return bestF;
    };

    // Solve true gear-limited & drag-balanced Top Speed (m/s)
    const topGear = validGears[validGears.length - 1] || 0.75;
    const vGearMaxMs = (effRedline * 0.99 / Math.max(0.4, topGear * finalDrive)) * (2 * Math.PI * wheelRad) / 60;
    let vTopMs = 5;
    for (let vTest = 6; vTest <= vGearMaxMs + 1.5; vTest += 1.5) {
      const fDrive = evalWheelDriveN(vTest);
      const fDrag = airDragK * vTest * vTest + rollK * vTest;
      if (fDrive <= fDrag) {
        // Refine with 6-step binary search between vTest - 1.5 and vTest
        let lo = Math.max(4, vTest - 1.5), hi = vTest;
        for (let it = 0; it < 6; it++) {
          const mid = (lo + hi) * 0.5;
          if (evalWheelDriveN(mid) > airDragK * mid * mid + rollK * mid) lo = mid; else hi = mid;
        }
        vTopMs = (lo + hi) * 0.5;
        break;
      }
      vTopMs = Math.min(vTest, vGearMaxMs);
    }
    const maxSpeedKmh = Math.max(25, Math.round(Math.min(vGearMaxMs, vTopMs) * 3.6));

    // 3. True Launch Simulation: 0–100 km/h (s) AND 1/4-Mile (400m) ET & Trap Speed!
    const driveType = String(v.driveType || "4WD_FULL").toUpperCase();
    const isAwd = /4WD|AWD|6WD|8WD|6X6|8X8/.test(driveType) || !!v.isTracked;
    const isFwd = /FWD/.test(driveType);
    const drivenWeightFrac = v.isTracked ? 1.0 : (isAwd ? 0.96 : (isFwd ? 0.54 : 0.52));
    const fTractionMax = (v.isTracked ? 1.45 : 0.96) * tarmacGrip * drivenWeightFrac * mass * 9.81;

    let simV = 0, simDist = 0, simT = 0;
    let accelS = null, qmS = null, qmV = 0;
    const simDt = 0.05;
    const target100Ms = 100 / 3.6;
    for (let step = 0; step < 650; step++) {
      const fRaw = evalWheelDriveN(simV);
      const fDrive = Math.min(fTractionMax, fRaw);
      const fDrag = airDragK * simV * simV + rollK * simV;
      const a = Math.max(0.0, (fDrive - fDrag) / mass);
      simV = Math.min(vTopMs, simV + a * simDt);
      simDist += simV * simDt;
      simT += simDt;
      if (accelS === null && simV >= target100Ms) accelS = simT + 0.25;
      if (qmS === null && simDist >= 402.336) { qmS = simT + 0.25; qmV = simV; }
      if (accelS !== null && qmS !== null) break;
      if (a < 0.02 && simT > 5) break;
    }
    if (accelS === null) accelS = maxSpeedKmh < 102 ? 28.0 : Math.min(30.0, simT + 0.3);
    if (qmS === null) { qmS = Math.min(45.0, simT + (402.336 - simDist) / Math.max(4, simV)); qmV = simV; }
    accelS = Math.max(1.8, Math.min(30.0, accelS));
    const quarterMileS = Math.max(7.5, Math.min(45.0, qmS));
    const quarterMileKmh = Math.max(25, Math.round(qmV * 3.6));

    // 4. Real Handling, Turning Radius & Peak Lateral Grip (G)
    let minZ = 99, maxZ = -99;
    if (Array.isArray(v.wheels) && v.wheels.length >= 2) {
      for (const w of v.wheels) {
        if (w.z < minZ) minZ = w.z;
        if (w.z > maxZ) maxZ = w.z;
      }
    }
    const wheelbase = (maxZ > minZ) ? (maxZ - minZ) : ((v.bodyLen || 4.4) * 0.62);
    const effSteerDeg = Math.max(v.maxSteerDeg || 36, upg.driftKit ? 62 : 36);
    const turnRadiusM = v.isTracked
      ? 3.2
      : Math.max(3.4, Math.min(16.0, wheelbase / Math.sin((effSteerDeg * Math.PI) / 180)));

    const antiRollNorm = Math.min(1.0, ((v.baseAntiRoll || 10000) / Math.max(1000, mass)) / 10.5);
    const cogScore = Math.max(0, Math.min(1, 1.0 - ((v.cogOffsetY || 0.25) - 0.02) / 0.55));
    const turnScore = Math.max(0, Math.min(1, (11.5 - turnRadiusM) / 7.5));
    const clsBonus = (v.agileSteer ? 10 : 0) + (this._classifyStartVehicle(v) === "street" ? 18 : 0) + (v.isTracked ? -14 : 0);
    const handlingPct = Math.max(18, Math.min(100, Math.round(24 + turnScore * 32 + antiRollNorm * 18 + cogScore * 14 + (tarmacGrip - 1.0) * 28 + clsBonus)));
    const latGripG = +Math.max(0.55, Math.min(1.85, (v.isTracked ? 0.72 : 0.94 * tarmacGrip) * (0.94 + cogScore * 0.14))).toFixed(2);

    // 5. Armor Tier, Frontal RHAe & Power-to-Weight
    const caps = KK.getVehicleCaps ? KK.getVehicleCaps(v) : {};
    let armorTier = 1;
    if (typeof v.armorTier === "number") armorTier = v.armorTier;
    else if (caps.isTank || v.isSchreckensfurst || id === "t72" || id === "harimau") armorTier = 3;
    else if (caps.isApc || caps.isArmored || id === "maz537") armorTier = 2;
    const armProf = (g && g._getArmorProfile) ? g._getArmorProfile(v, vst) : null;
    const frontArmorMm = armProf ? Math.round(armProf.front || 6) : (armorTier >= 3 ? 460 : (armorTier === 2 ? 26 : 6));
    const hpPerTon = Math.round(peakHp / Math.max(0.5, mass / 1000));

    // Bar percentages (calibrated across full fleet from 80 HP UAZ to 1600 HP tanks & 380 km/h hypercars)
    const speedPct = Math.max(12, Math.min(100, Math.round((maxSpeedKmh / 360) * 100)));
    const accelPct = Math.max(10, Math.min(100, Math.round(100 - ((accelS - 2.2) / 18.0) * 88)));
    const powerPct = Math.max(12, Math.min(100, Math.round((Math.log10(Math.max(55, peakHp)) - 1.72) / 1.48 * 100)));
    const torquePct = Math.max(12, Math.min(100, Math.round((Math.log10(Math.max(100, peakTq)) - 2.0) / 1.72 * 100)));
    const armorPct = Math.max(15, Math.min(100, Math.round(Math.min(58, (mass / 12000) * 58) + (armorTier - 1) * 22 + (v.isTracked ? 12 : 0))));

    const driveLabel = (v.driveType || "4WD").replace(/_/g, " ") + (v.factoryRearLsd ? " • LSD" : "");
    const tireLabel = String(tireComp.short || tireComp.name || tireCompKey).toUpperCase().replace(/_/g, " ");

    const result = {
      maxSpeedKmh,
      speedPct,
      accelS,
      accelPct,
      quarterMileS,
      quarterMileKmh,
      turnRadiusM,
      handlingPct,
      latGripG,
      hp: peakHp,
      hpPerTon,
      redlineRpm: Math.round(effRedline),
      powerPct,
      tq: peakTq,
      torquePct,
      mass,
      armorTier,
      armorPct,
      frontArmorMm,
      gearCount: validGears.length,
      driveLabel,
      tireLabel,
      fuelCap: v.fuelCapacity || 60,
      cargoSlots: v.cargoSlots || 0,
      eng
    };
    if (cacheKey && this._telemetryCache) {
      if (this._telemetryCache.size > 128) this._telemetryCache.clear();
      this._telemetryCache.set(cacheKey, result);
    }
    return result;
  }

  _updateStageRigCard() {
    const card = document.getElementById("sm-stage-rig-card");
    if (!card) return;
    const g = this.game;
    const vid = this.selectedVehicleId || g.activeVehicleId || "uaz452";
    const v = KK.VEHICLES[vid];
    if (!v) return;
    const mood = this._getVehicleMood(v);
    const stats = this._computeVehicleTelemetry(vid);
    const eng = stats.eng;
    const tw = KK.TOWNS[this.selectedTownId] || KK.TOWNS[0];
    const selPort = this.selectedPortId ? (KK.PORTS || []).find((p) => p.id === this.selectedPortId) : null;
    const selAir = this.selectedAirstripId ? (KK.AIRSTRIPS || []).find((a) => a.id === this.selectedAirstripId) : null;
    const spawnLbl = selAir ? ("✈ " + selAir.name.split(" (")[0]) : (selPort ? selPort.name : (tw ? tw.name.split(" (")[0] : "HQ"));
    const accelTxt = stats.maxSpeedKmh < 102 ? "LOW GEAR" : `${stats.accelS.toFixed(1)} s`;
    const turnTxt = v.isTracked ? "PIVOT • " + stats.handlingPct + "%" : `${stats.turnRadiusM.toFixed(1)}m • ${stats.latGripG}G`;
    const armorLbl = stats.armorTier >= 3
      ? `T3 • ${stats.frontArmorMm}mm`
      : (stats.armorTier === 2 ? `T2 • ${stats.frontArmorMm}mm` : "T1");
    const redlineTxt = (stats.redlineRpm / 1000).toFixed(1) + "k";

    const barRow = (lbl, valTxt, pct, delayMs) => `
      <div class="sm-perf-row">
        <div class="sm-perf-head">
          <span class="sm-perf-lbl">${lbl}</span>
          <span class="sm-perf-val">${valTxt}</span>
        </div>
        <div class="sm-perf-track">
          <div class="sm-perf-fill" data-target="${pct}" style="width:0%;transition-delay:${delayMs}ms;"></div>
        </div>
      </div>`;

    card.innerHTML = `
      <div class="sm-rig-card-top">
        <div style="min-width:0;">
          <div class="sm-rig-class-badge">${mood.badge}</div>
          <div class="sm-rig-card-name">${v.name}</div>
          <div class="sm-rig-card-sub">${eng ? (eng.layout + " • " + (eng.fuelType || "PETROL").toUpperCase() + " • " + stats.driveLabel) : v.category}</div>
        </div>
        <span class="sm-rig-card-spawn">SPAWN // ${spawnLbl}</span>
      </div>
      <div class="sm-perf-bars sm-perf-grid-2">
        ${barRow("TOP SPEED", stats.maxSpeedKmh + " KM/H", stats.speedPct, 0)}
        ${barRow("0–100 KM/H", accelTxt, stats.accelPct, 40)}
        ${barRow("TURN / GRIP", turnTxt, stats.handlingPct, 80)}
        ${barRow("POWER / P:W", `${stats.hp} HP • ${stats.hpPerTon}/T`, stats.powerPct, 120)}
        ${barRow("TORQUE / RPM", `${stats.tq} Nm • ${redlineTxt}`, stats.torquePct, 160)}
        ${barRow("MASS / ARMOR", (stats.mass / 1000).toFixed(1) + "T • " + armorLbl, stats.armorPct, 200)}
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px 12px;margin-top:8px;padding-top:6px;border-top:1px solid rgba(148,163,184,0.18);font-size:10px;color:#94a3b8;font-family:monospace;letter-spacing:0.3px;">
        <span>🏁 1/4 MI: <b style="color:#e2e8f0;">${stats.quarterMileS.toFixed(1)}s @ ${stats.quarterMileKmh} km/h</b></span>
        <span>⚙️ <b style="color:#e2e8f0;">${stats.gearCount}-SPD</b></span>
        <span>🛞 <b style="color:#e2e8f0;">${stats.tireLabel}</b></span>
        <span>⛽ <b style="color:#e2e8f0;">${stats.fuelCap}L</b>${stats.cargoSlots > 0 ? ` • 📦 <b style="color:#e2e8f0;">${stats.cargoSlots}</b>` : ""}</span>
      </div>`;

    // Trigger CSS animation sweep from 0% -> target% on next frame!
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        card.querySelectorAll(".sm-perf-fill").forEach((el) => {
          el.style.width = (el.dataset.target || "0") + "%";
        });
      });
    });
  }

  _getFaceThumbUrl(faceId, skinHex) {
    const key = `${faceId}|${skinHex || "#e6b89c"}`;
    if (this._faceDataUrlCache[key]) return this._faceDataUrlCache[key];
    if (KK.VehicleBuilder && KK.VehicleBuilder.createCharacterFaceTexture) {
      const tex = KK.VehicleBuilder.createCharacterFaceTexture(faceId, skinHex || "#e6b89c");
      if (tex && tex.image && tex.image.toDataURL) {
        const url = tex.image.toDataURL("image/png");
        this._faceDataUrlCache[key] = url;
        tex.dispose();
        return url;
      }
    }
    return "";
  }

  updateCharField(field, value, rerenderUi = false) {
    const patch = {};
    patch[field] = (field === "height" || field === "width") ? parseFloat(value) : value;
    if (field === "gender") {
      const gKey = value === "female" ? "female" : "male";
      const tops = (KK.SHIRT_PATTERNS && KK.SHIRT_PATTERNS[gKey]) || [];
      const bots = (KK.PANTS_PATTERNS && KK.PANTS_PATTERNS[gKey]) || [];
      if (tops.length) patch.shirtPattern = tops[0].id;
      if (bots.length) patch.pantsPattern = bots[0].id;
    }
    this.game.applyCharacterProfile(patch);
    this._scheduleStageAvatarRefresh(!!rerenderUi);
    if (rerenderUi) {
      if (field === "gender" || field === "skinColor") {
        const scEl = document.getElementById("sm-char-scroll");
        const savedScroll = scEl ? scEl.scrollTop : 0;
        this.renderTab();
        const scAfter = document.getElementById("sm-char-scroll");
        if (scAfter) scAfter.scrollTop = savedScroll;
      } else {
        // Update active chip/tile highlight IN-PLACE — zero DOM rebuild, zero scroll jump, zero flicker!
        document.querySelectorAll(`[data-cfield="${field}"]`).forEach((el) => {
          const isMatch = (el.dataset.cval === String(value));
          if (el.classList.contains("sm-face-tile") || el.classList.contains("sm-gender-btn")) {
            el.classList.toggle("active", isMatch);
          } else {
            el.classList.toggle("primary", isMatch);
          }
        });
      }
    } else {
      const hLbl = document.getElementById("sm-char-height-val");
      const wLbl = document.getElementById("sm-char-width-val");
      const p = this.game.characterProfile || {};
      if (hLbl) hLbl.textContent = Math.round((p.height || 1) * 100) + "%";
      if (wLbl) wLbl.textContent = Math.round((p.width || 1) * 100) + "%";
    }
  }

  randomizeCharacter() {
    const cat = KK.AVATAR_CATALOG || {};
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const genders = ["male", "female"];
    const gender = genders[Math.floor(Math.random() * 2)];
    const faces = (KK.CHARACTER_FACES || []).filter((f) => f.gender === gender || f.gender === "any");
    const faceId = faces.length ? pick(faces).id : "m_smirk";
    const cols = ["#d96b27", "#2b59c3", "#2a9d8f", "#c1121f", "#5a4d41", "#7209b7", "#e9c46a", "#3a5a40", "#1e293b", "#ec4899", "#38bdf8", "#f8fafc"];
    const pants = ["#1f2937", "#2b3a4a", "#3d342c", "#1e3a5f", "#2f3e46", "#374151"];
    const hairs = ["#1f1510", "#3b2314", "#6b3e26", "#c49a52", "#9e3b24", "#1b1d24", "#b8c0cc", "#38bdf8", "#ec4899", "#a855f7"];
    const skins = ["#f4ceb6", "#e6b89c", "#d49b76", "#b57c56", "#8c593b"];
    const accents = ["#38bdf8", "#f43f5e", "#facc15", "#2de08b", "#c084fc", "#fb923c"];
    const tops = (KK.SHIRT_PATTERNS && KK.SHIRT_PATTERNS[gender]) || [];
    const bots = (KK.PANTS_PATTERNS && KK.PANTS_PATTERNS[gender]) || [];
    this.game.applyCharacterProfile({
      gender,
      bodyType: pick(cat.bodyTypes || [{ id: "standard" }]).id,
      faceId,
      hairStyle: pick(cat.hairStyles || [{ id: "spiky" }]).id,
      outerwear: pick(cat.outerwear || [{ id: "hoodie" }]).id,
      hatStyle: pick((cat.hats || [{ id: "none" }]).filter((it) => !it.devOnly)).id,
      eyewear: Math.random() < 0.6 ? pick(cat.eyewear || [{ id: "none" }]).id : "none",
      backItem: Math.random() < 0.75 ? pick((cat.backItems || [{ id: "none" }]).filter((it) => !it.devOnly)).id : "none",
      neckItem: Math.random() < 0.6 ? pick(cat.neckItems || [{ id: "none" }]).id : "none",
      waistItem: Math.random() < 0.6 ? pick(cat.waistItems || [{ id: "none" }]).id : "none",
      auraItem: Math.random() < 0.55 ? pick((cat.auraItems || [{ id: "none" }]).filter((it) => !it.devOnly)).id : "none",
      shirtColor: pick(cols),
      outerwearColor: pick(cols),
      pantsColor: pick(pants),
      shoeColor: pick(cols),
      hatColor: pick(cols),
      accentColor: pick(accents),
      shirtPattern: tops.length ? pick(tops).id : undefined,
      pantsPattern: bots.length ? pick(bots).id : undefined,
      hairColor: pick(hairs),
      skinColor: pick(skins),
      height: +(0.90 + Math.random() * 0.20).toFixed(2),
      width: +(0.88 + Math.random() * 0.22).toFixed(2)
    });
    this._refreshStageAvatar();
    this.renderTab();
  }

  charOutfitSlot(slotIdx, mode) {
    let slots = [];
    try { slots = JSON.parse(localStorage.getItem("kk_saved_outfits_v1") || "[]"); } catch (_) {}
    if (!Array.isArray(slots)) slots = [];
    const g = this.game;
    if (mode === "save") {
      slots[slotIdx] = Object.assign({}, KK.DEFAULT_CHARACTER || {}, g.characterProfile || {});
      try { localStorage.setItem("kk_saved_outfits_v1", JSON.stringify(slots)); } catch (_) {}
      if (g.ui && g.ui.toast) g.ui.toast(`💾 Saved current outfit to Slot #${slotIdx + 1}!`);
      this.renderTab();
    } else if (slots[slotIdx]) {
      if (g.applyCharacterProfile) g.applyCharacterProfile(slots[slotIdx]);
      this._refreshStageAvatar();
      this.renderTab();
      if (g.ui && g.ui.toast) g.ui.toast(`👔 Equipped Saved Outfit #${slotIdx + 1}!`);
    } else if (g.ui && g.ui.toast) {
      g.ui.toast(`Slot #${slotIdx + 1} is empty — click 💾 to save first!`, true);
    }
  }

  continueAsFreelancer() {
    const uEl = document.getElementById("sm-acc-user");
    const cs = (uEl && uEl.value.trim()) ? uEl.value.trim().slice(0, 18) : ((this.game.network && this.game.network.callsign) || "DRIVER");
    if (this.game.network) this.game.network.callsign = cs;
    try { localStorage.setItem("kk_callsign", cs); } catch (_) {}
    const hudCs = document.getElementById("lan-callsign-input");
    if (hudCs) hudCs.value = cs;
    this.goToTab("deploy");
  }

  _resizeCanvas() {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    if (this.canvas) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    if (this._stageRenderer && this._stageCamera && this.isOpen) {
      this._stageRenderer.setSize(w, h, false);
      this._applyStageViewOffset();
    }
  }

  open() {
    this.isOpen = true;
    this._isDeploying = false;
    this._revLevel = 0;
    this._targetRevLevel = 0;
    this.deployStep = "rig";
    if (!this._hasDeployedOnce && !this.activeTab) this.activeTab = "deploy";
    this.selectedVehicleId = this.game.activeVehicleId || "uaz452";
    document.querySelectorAll(".sm-tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.smtab === this.activeTab));
    if (document.pointerLockElement && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch (e) {}
    }
    if (this.overlay) this.overlay.classList.remove("hidden");
    const irisEl = document.getElementById("kk-iris-wipe");
    if (irisEl) irisEl.classList.add("hidden");
    document.body.classList.add("start-menu-open");
    this._ensureStage3D();
    this._resizeCanvas();
    this._refreshStageVehicle(true);
    this._refreshStageAvatar();
    this.setStageCamera(this.activeTab === "character" ? "driver" : "hero");
    this.renderTab();
    this._startMenuMusic();
    this._lastTickMs = performance.now();
    if (!this._raf) this._tick(performance.now());
  }

  _applyMenuNetworkInputs() {
    const g = this.game;
    const csInput = document.getElementById("sm-callsign-input");
    if (csInput && csInput.value.trim()) {
      const cs = csInput.value.trim().slice(0, 18);
      if (g.network) g.network.callsign = cs;
      localStorage.setItem("kk_callsign", cs);
      const hudCs = document.getElementById("lan-callsign-input");
      if (hudCs) hudCs.value = cs;
    }
    const hostInput = document.getElementById("sm-host-input");
    const code = hostInput ? hostInput.value.trim() : "";
    if (code && g.network && g.network.roomCode !== code.toUpperCase()) {
      localStorage.setItem("kk_room_code", code.toUpperCase());
      const hudH = document.getElementById("lan-host-input");
      if (hudH) hudH.value = code.toUpperCase();
      g.network.joinRoom(code, g.network.callsign);
    }
  }

  goToSpawnMap() {
    this._unlockMenuAudio();
    this._playMenuClick(740, 0.06, 0.08);
    this._applyMenuNetworkInputs();
    this.deployStep = "map";
    this.renderTab();
  }

  quickDeploy() {
    this._applyMenuNetworkInputs();
    this.closeAndDeploy();
  }

  backToRigStep() {
    this._unlockMenuAudio();
    this._playMenuClick(520, 0.055, 0.08);
    this.deployStep = "rig";
    this.renderTab();
  }

  _finalizeDeploySwap(destName, destX, destZ) {
    const g = this.game;
    this.stopMenuMusic(true);
    if (this.selectedVehicleId && g.ownedVehicles[this.selectedVehicleId] && g.activeVehicleId !== this.selectedVehicleId) {
      g.switchVehicle(this.selectedVehicleId, true);
    }

    if (!this._hasDeployedOnce || this._spawnTownChanged) {
      const sy = g.world.getTerrainInfo(destX, destZ, true).height;
      g.vehicle.pos.set(destX, sy + 1.35, destZ);
      g.vehicle.vel.set(0, 0, 0);
      g.vehicle.angVel.set(0, 0, 0);
      g.vehicle.quat.set(0, 0, 0, 1);
      g.world.updateChunks(destX, destZ, true);
      this._hasDeployedOnce = true;
      this._spawnTownChanged = false;
    }

    this.isOpen = false;
    if (this._serverBrowser) this._serverBrowser.stop();
    this._revLevel = 0;
    this._targetRevLevel = 0;
    if (this._stageRenderer) {
      if (this._stageRenderer.renderLists) this._stageRenderer.renderLists.dispose();
      // Shrink idle showroom framebuffer to 1x1 during gameplay to free GPU VRAM
      this._stageRenderer.setSize(1, 1, false);
    }
    if (this.overlay) this.overlay.classList.add("hidden");
    document.body.classList.remove("start-menu-open");
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
    g.audio.init();
    const deployedVehName = (KK.VEHICLES && KK.VEHICLES[g.activeVehicleId] && KK.VEHICLES[g.activeVehicleId].name) || g.activeVehicleId;
    g.ui.toast(`Deployed to ${destName} in ${deployedVehName}!`);
  }

  closeAndDeploy() {
    if (this._isDeploying) return;
    this._isDeploying = true;
    this.stopMenuMusic(false);

    const selPort = this.selectedPortId ? (KK.PORTS || []).find((p) => p.id === this.selectedPortId) : null;
    const selAir = this.selectedAirstripId ? (KK.AIRSTRIPS || []).find((a) => a.id === this.selectedAirstripId) : null;
    const tw = KK.TOWNS[this.selectedTownId] || KK.TOWNS[0];
    const airSideOff = selAir ? (selAir.isInternational ? 58 : 34) : 0;
    const airYaw = selAir ? (selAir.yaw || 0) : 0;
    const destName = selAir ? ("✈ " + selAir.name) : (selPort ? ("⚓ " + selPort.name) : tw.name);
    const destX = selAir
      ? (selAir.x + Math.cos(airYaw) * airSideOff)
      : (selPort
        ? (selPort.approachX !== undefined ? selPort.approachX : selPort.x)
        : (tw.isMetro && tw.garageX !== undefined ? (tw.garageX + 4.5) : tw.x));
    const destZ = selAir
      ? (selAir.z - Math.sin(airYaw) * airSideOff)
      : (selPort
        ? (selPort.approachZ !== undefined ? selPort.approachZ : selPort.z)
        : (tw.isMetro && tw.garageZ !== undefined ? (tw.garageZ + 22.0) : (tw.z + 18)));

    // Car revs higher + driver gets hyped + arcade launch rev SFX!
    const vDef = KK.VEHICLES && KK.VEHICLES[this.selectedVehicleId];
    this._targetRevLevel = 1.0;
    this._turntableSpinBoost = 2.6;
    this._camPunch = 1.35;
    this._triggerDriverReaction(vDef, true);
    this._playLaunchRevSfx();

    const irisEl = document.getElementById("kk-iris-wipe");
    const irisHole = document.getElementById("kk-iris-hole");
    const irisRing = document.getElementById("kk-iris-ring");
    if (!irisEl || !irisHole) {
      this._finalizeDeploySwap(destName, destX, destZ);
      this._isDeploying = false;
      return;
    }

    if (this._irisRaf) { cancelAnimationFrame(this._irisRaf); this._irisRaf = null; }
    irisEl.classList.remove("hidden");
    const maxR = 85;
    const closeDur = 560;
    const openDur = 620;
    const closeT0 = performance.now();
    let phase = "closing"; // closing -> holding -> opening
    let holdFrames = 0;
    let holdStartMs = 0;
    let openT0 = 0;

    const setCircleR = (r) => {
      const clamped = Math.max(0, r);
      irisHole.setAttribute("r", clamped.toFixed(2));
      if (irisRing) {
        irisRing.setAttribute("r", clamped.toFixed(2));
        irisRing.setAttribute("opacity", clamped > 0.6 && clamped < maxR - 2 ? "0.95" : "0");
      }
    };
    setCircleR(maxR);

    const stepIris = (now) => {
      if (phase === "closing") {
        const elapsed = now - closeT0;
        if (elapsed < closeDur) {
          const p = elapsed / closeDur;
          // Smooth ease-in-out shrink to black
          const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          setCircleR(maxR * (1 - eased));
          this._irisRaf = requestAnimationFrame(stepIris);
          return;
        }
        // Screen is now solid black — swap into the live 3D world!
        setCircleR(0);
        this._finalizeDeploySwap(destName, destX, destZ);
        phase = "holding";
        holdFrames = 0;
        holdStartMs = performance.now();
        this._irisRaf = requestAnimationFrame(stepIris);
        return;
      }

      if (phase === "holding") {
        // Wait at least 3 rendered frames & 120ms AFTER chunk build so the live world is drawn cleanly behind black
        holdFrames++;
        if (holdFrames < 3 || (now - holdStartMs) < 120) {
          setCircleR(0);
          this._irisRaf = requestAnimationFrame(stepIris);
          return;
        }
        phase = "opening";
        openT0 = now;
        this._irisRaf = requestAnimationFrame(stepIris);
        return;
      }

      // phase === "opening": smoothly grow circle from 0 -> maxR to reveal the live 3D world!
      const openElapsed = now - openT0;
      if (openElapsed < openDur) {
        const p = Math.min(1, openElapsed / openDur);
        const eased = 1 - Math.pow(1 - p, 3);
        setCircleR(maxR * eased);
        this._irisRaf = requestAnimationFrame(stepIris);
        return;
      }

      setCircleR(maxR);
      irisEl.classList.add("hidden");
      this._irisRaf = null;
      this._isDeploying = false;
    };

    this._irisRaf = requestAnimationFrame(stepIris);
  }

  selectStartRig(vid) {
    if (!this.game.ownedVehicles[vid] || this._isDeploying) return;
    this._unlockMenuAudio();
    this.selectedVehicleId = vid;
    document.querySelectorAll(".sm-rig-chip").forEach((el) => {
      el.classList.toggle("selected", el.dataset.vid === vid);
    });
    const vDef = KK.VEHICLES && KK.VEHICLES[vid];
    this._selectRevPulse = 0.52;
    this._refreshStageVehicle(true);
    this._triggerDriverReaction(vDef, false);
    this._playMenuClick(680, 0.055, 0.14);
  }

  selectStartTown(tid) {
    this.selectedPortId = null;
    this.selectedAirstripId = null;
    this.selectedTownId = parseInt(tid, 10) || 0;
    this._spawnTownChanged = true;
    this._drawSpawnMap();
    this._updateSpawnTownCard();
    this._updateStageRigCard();
  }

  _updateSpawnTownCard() {
    const card = document.getElementById("sm-spawn-town-card");
    if (!card) return;
    const rig = KK.VEHICLES[this.selectedVehicleId] || KK.VEHICLES.uaz452;
    const selAir = this.selectedAirstripId ? (KK.AIRSTRIPS || []).find((a) => a.id === this.selectedAirstripId) : null;
    if (selAir) {
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <b style="font-size:14px;color:#ffd166;">✈ ${selAir.name}</b>
          <span style="padding:2px 8px;border-radius:4px;font-family:monospace;font-size:10.5px;font-weight:800;color:#081016;background:#ffd166;">AIRFIELD</span>
        </div>
        <div class="small muted" style="margin-top:5px;">Deploys directly beside the glowing Aircraft Hangar Summon Pad (${selAir.len}m runway). Press [F] to open the Hangar &amp; launch planes!</div>
        <div class="small" style="margin-top:6px;color:#80faff;"><b>Selected Rig:</b> ${rig.name}</div>`;
      return;
    }
    const selPort = this.selectedPortId ? (KK.PORTS || []).find((p) => p.id === this.selectedPortId) : null;
    if (selPort) {
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <b style="font-size:14px;color:#38bdf8;">⚓ ${selPort.name}</b>
          <span style="padding:2px 8px;border-radius:4px;font-family:monospace;font-size:10.5px;font-weight:800;color:#081016;background:#38bdf8;">OCEAN PORT</span>
        </div>
        <div class="small muted" style="margin-top:5px;">Deploys directly at the coastal pier entrance. Drive onto the cyan pad &amp; press [F] to summon vessels.</div>
        <div class="small" style="margin-top:6px;color:#80faff;"><b>Selected Rig:</b> ${rig.name}</div>`;
      return;
    }
    const tw = KK.TOWNS[this.selectedTownId] || KK.TOWNS[0];
    const score = tw.survScore || 50;
    const col = tw.survColor || "#f59e0b";
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <b style="font-size:14px;color:#f0f6fc;">${tw.name}</b>
        <span style="padding:2px 8px;border-radius:4px;font-family:monospace;font-size:10.5px;font-weight:800;color:#081016;background:${col};">SURVIVABILITY: ${tw.survivability || "MODERATE"} (${score}%)</span>
      </div>
      <div class="sm-surv-track"><div class="sm-surv-fill" style="width:${score}%;background:${col};"></div></div>
      <div class="small muted" style="margin-top:5px;">${tw.survNote || tw.desc}</div>
      <div class="small" style="margin-top:6px;color:#80faff;"><b>Selected Rig:</b> ${rig.name}</div>`;
  }

  zoomSpawnMap(mult) {
    this.mapZoom = Math.max(0.85, Math.min(8.5, this.mapZoom * mult));
    this._drawSpawnMap();
  }

  resetSpawnMap() {
    this.mapZoom = 1.0;
    this.mapPanX = 0;
    this.mapPanZ = 0;
    this._drawSpawnMap();
  }

  focusSpawnIsland(islandId) {
    const isl = (KK.ISLANDS || []).find((x) => x.id === islandId);
    if (!isl) { this.resetSpawnMap(); return; }
    this.mapPanX = isl.cx;
    this.mapPanZ = isl.cz;
    this.mapZoom = islandId === 0 ? 1.85 : (isl.rx < 7000 ? 6.0 : 3.8);
    this._drawSpawnMap();
  }

  // ZOOMABLE & PANNABLE ARCHIPELAGO SPAWN MAP
  _drawSpawnMap() {
    const cv = document.getElementById("sm-spawn-map-canvas");
    if (!cv) return;
    const ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height;
    const baseSpanX = 196000 / this.mapZoom;
    const baseSpanZ = (baseSpanX * H) / W;
    const minX = this.mapPanX - baseSpanX * 0.5;
    const minZ = this.mapPanZ - baseSpanZ * 0.5;
    const toPx = (gx, gz) => [
      ((gx - minX) / baseSpanX) * W,
      ((gz - minZ) / baseSpanZ) * H
    ];

    ctx.fillStyle = "#081826"; ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "rgba(90, 140, 180, 0.10)"; ctx.lineWidth = 1;
    const gridStep = this.mapZoom > 3.5 ? 5000 : (this.mapZoom > 1.8 ? 10000 : 20000);
    const gx0 = Math.floor(minX / gridStep) * gridStep;
    const gz0 = Math.floor(minZ / gridStep) * gridStep;
    for (let x = gx0; x <= minX + baseSpanX; x += gridStep) {
      const [px] = toPx(x, 0);
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, H); ctx.stroke();
    }
    for (let z = gz0; z <= minZ + baseSpanZ; z += gridStep) {
      const [, py] = toPx(0, z);
      ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(W, py); ctx.stroke();
    }

    if (KK.ISLANDS) {
      for (const isl of KK.ISLANDS) {
        const [ix, iy] = toPx(isl.cx, isl.cz);
        const rxPx = (isl.rx / baseSpanX) * W;
        const ryPx = (isl.rz / baseSpanZ) * H;
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(ix, iy, rxPx, ryPx, 0, 0, Math.PI * 2);
        const fillCol = isl.biome === "tropical" ? "rgba(38, 138, 72, 0.44)"
          : (isl.biome === "savanna" ? "rgba(186, 148, 56, 0.42)"
          : (isl.biome === "arctic" ? "rgba(165, 208, 232, 0.40)"
          : (isl.biome === "radioactive" ? "rgba(110, 140, 42, 0.48)" : "rgba(58, 76, 62, 0.44)")));
        ctx.fillStyle = fillCol;
        ctx.fill();
        ctx.strokeStyle = "rgba(120, 205, 230, 0.48)";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = isl.labelColor || "#cfe3f2";
        ctx.font = "bold 10px monospace";
        ctx.textAlign = "center";
        ctx.fillText(isl.name.toUpperCase(), ix, iy - ryPx - 5);
        ctx.restore();
      }
    }

    if (this.game.world && this.game.world.riverSegments) {
      ctx.strokeStyle = "rgba(38, 165, 224, 0.58)"; ctx.lineWidth = Math.max(1.8, 2.2 * Math.sqrt(this.mapZoom)); ctx.lineCap = "round";
      for (const seg of this.game.world.riverSegments) {
        const [x0, y0] = toPx(seg.x0, seg.z0), [x1, y1] = toPx(seg.x1, seg.z1);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
    }

    if (this.game.world && this.game.world.roadSegments) {
      for (const seg of this.game.world.roadSegments) {
        const [x0, y0] = toPx(seg.x0, seg.z0), [x1, y1] = toPx(seg.x1, seg.z1);
        ctx.strokeStyle = seg.isModernHwy ? "rgba(255, 214, 102, 0.72)" : (seg.isTropikaHell ? "rgba(210, 140, 88, 0.65)" : "rgba(195, 210, 225, 0.55)");
        ctx.lineWidth = seg.isModernHwy ? 2.4 : 1.5;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
    }

    const mb = (this.game && this.game.world && this.game.world.megaBridge) || KK.MEGA_BRIDGE || null;
    if (mb && typeof mb.startX === "number" && typeof mb.endX === "number") {
      const midX = typeof mb.midX === "number" ? mb.midX : (mb.startX + mb.endX) * 0.5;
      const midZ = typeof mb.midZ === "number" ? mb.midZ : (mb.startZ + mb.endZ) * 0.5;
      const [sx, sy] = toPx(mb.startX, mb.startZ);
      const [ex, ey] = toPx(mb.endX, mb.endZ);
      const [mx, my] = toPx(midX, midZ);
      const segLen = Math.hypot(ex - sx, ey - sy);
      if (segLen > 1) {
        const nx = -(ey - sy) / segLen;
        const ny = (ex - sx) / segLen;
        const zScale = Math.sqrt(this.mapZoom);
        const railOff = Math.max(2.3, Math.min(5.2, 2.3 * zScale));

        ctx.save();
        ctx.lineCap = "round";
        ctx.strokeStyle = "rgba(0, 229, 255, 0.34)";
        ctx.lineWidth = Math.max(9.0, Math.min(18, 8.5 * zScale));
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();

        ctx.strokeStyle = "#081826";
        ctx.lineWidth = Math.max(5.2, Math.min(11, 5.0 * zScale));
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();

        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = Math.max(1.3, Math.min(2.4, 1.35 * zScale));
        ctx.beginPath();
        ctx.moveTo(sx + nx * railOff, sy + ny * railOff);
        ctx.lineTo(ex + nx * railOff, ey + ny * railOff);
        ctx.moveTo(sx - nx * railOff, sy - ny * railOff);
        ctx.lineTo(ex - nx * railOff, ey - ny * railOff);
        ctx.stroke();

        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = Math.max(1.7, Math.min(3.2, 1.75 * zScale));
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();

        for (const [ax, ay] of [[sx, sy], [ex, ey]]) {
          ctx.fillStyle = "#ffd166";
          ctx.beginPath(); ctx.arc(ax, ay, 3.6, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }

        let lx = mx, ly = my;
        if (lx < 40 || lx > W - 40 || ly < 20 || ly > H - 20) {
          const tC = Math.max(0.15, Math.min(0.85, ((W * 0.5 - sx) * (ex - sx) + (H * 0.5 - sy) * (ey - sy)) / (segLen * segLen)));
          lx = sx + (ex - sx) * tC;
          ly = sy + (ey - sy) * tC;
        }
        if (lx >= -60 && lx <= W + 60 && ly >= -20 && ly <= H + 20) {
          const lbl = "6-LANE SAVANNA MEGA-BRIDGE";
          ctx.font = "bold 9.5px monospace";
          ctx.textAlign = "center";
          const padW = ctx.measureText(lbl).width + 12;
          const bx = Math.max(6, Math.min(W - padW - 6, lx - padW * 0.5));
          const by = Math.max(6, Math.min(H - 22, ly - 17));
          ctx.fillStyle = "rgba(6, 18, 30, 0.90)";
          ctx.fillRect(bx, by, padW, 15);
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 1.2;
          ctx.strokeRect(bx, by, padW, 15);
          ctx.fillStyle = "#ffd166";
          ctx.fillText(lbl, bx + padW * 0.5, by + 10.5);
        }
        ctx.restore();
      }
    }

    this._spawnPts = [];
    const placedLabels = [];
    for (const tw of (KK.TOWNS || [])) {
      const [px, py] = toPx(tw.x, tw.z);
      const sel = (tw.id === this.selectedTownId && !this.selectedPortId && !this.selectedAirstripId);
      const col = tw.survColor || "#ffd166";
      this._spawnPts.push({ id: tw.id, px, py });

      if (px < -20 || px > W + 20 || py < -20 || py > H + 20) continue;

      if (sel) {
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(px, py, 12, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(px, py, sel ? 7.0 : 5.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#081016"; ctx.lineWidth = 1.5; ctx.stroke();

      const shortName = tw.name.split(" (")[0];
      const lblY = py - 10;
      let overlaps = false;
      if (!sel && this.mapZoom < 2.2) {
        for (const p of placedLabels) {
          if (Math.abs(p.x - px) < 76 && Math.abs(p.y - lblY) < 13) { overlaps = true; break; }
        }
      }
      if (!overlaps) {
        placedLabels.push({ x: px, y: lblY });
        ctx.font = sel ? "bold 11px monospace" : "bold 9.5px monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(8, 16, 24, 0.82)";
        const twW = ctx.measureText(shortName).width + 8;
        ctx.fillRect(px - twW * 0.5, lblY - 10, twW, 13);
        ctx.fillStyle = sel ? "#ffffff" : "#dce8f4";
        ctx.fillText(shortName, px, lblY);
      }
    }

    if (KK.AIRSTRIPS) {
      for (const a of KK.AIRSTRIPS) {
        if (a.isSecondaryRunway) continue;
        const [px, py] = toPx(a.x, a.z);
        const sel = (this.selectedAirstripId === a.id);
        this._spawnPts.push({ airstripId: a.id, px, py });
        if (px < -20 || px > W + 20 || py < -20 || py > H + 20) continue;
        if (sel) {
          ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.arc(px, py, 13, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.fillStyle = a.isInternational ? "#ffd166" : "#38bdf8";
        ctx.beginPath(); ctx.arc(px, py, sel ? 8.2 : (a.isInternational ? 7.2 : 5.8), 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#06101a"; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = "#06101a"; ctx.font = "900 9px monospace"; ctx.textAlign = "center";
        ctx.fillText("✈", px, py + 3);
        const lbl = "✈ " + (a.isInternational ? "Zolotoy Int'l Airport" : a.name.split(" ")[0] + " Strip");
        ctx.font = (sel || a.isInternational) ? "bold 10px monospace" : "bold 8.5px monospace";
        const twW = ctx.measureText(lbl).width + 8;
        ctx.fillStyle = "rgba(6, 16, 26, 0.88)";
        ctx.fillRect(px - twW * 0.5, py - 21, twW, 13);
        ctx.fillStyle = sel ? "#ffffff" : (a.isInternational ? "#ffd166" : "#80faff");
        ctx.fillText(lbl, px, py - 11);
      }
    }

    if (KK.PORTS) {
      for (const pt of KK.PORTS) {
        const [px, py] = toPx(pt.x, pt.z);
        const sel = (this.selectedPortId === pt.id);
        this._spawnPts.push({ portId: pt.id, px, py });
        if (px < -20 || px > W + 20 || py < -20 || py > H + 20) continue;
        if (sel) {
          ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(px, py, 12, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath(); ctx.arc(px, py, sel ? 7.0 : 5.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#041624"; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = "#041624"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
        ctx.fillText("⚓", px, py + 3);
        if (sel || this.mapZoom >= 1.5) {
          const lbl = "⚓ " + pt.name.split(" (")[0];
          ctx.font = sel ? "bold 10.5px monospace" : "bold 9px monospace";
          const twW = ctx.measureText(lbl).width + 8;
          ctx.fillStyle = "rgba(4, 22, 36, 0.85)";
          ctx.fillRect(px - twW * 0.5, py + 9, twW, 13);
          ctx.fillStyle = "#80faff";
          ctx.fillText(lbl, px, py + 19);
        }
      }
    }

    ctx.fillStyle = "rgba(8, 16, 24, 0.72)";
    ctx.fillRect(W - 210, H - 22, 204, 18);
    ctx.fillStyle = "#9ab8cf";
    ctx.font = "10px monospace";
    ctx.textAlign = "right";
    ctx.fillText(`ZOOM ${this.mapZoom.toFixed(1)}x • SCROLL / DRAG`, W - 12, H - 9);
  }

  _bindSpawnMapClick() {
    const cv = document.getElementById("sm-spawn-map-canvas");
    if (!cv || cv._kkMapBound) return;
    cv._kkMapBound = true;

    cv.addEventListener("wheel", (e) => {
      e.preventDefault();
      const rect = cv.getBoundingClientRect();
      const mx = (e.clientX - rect.left) * (cv.width / rect.width);
      const my = (e.clientY - rect.top) * (cv.height / rect.height);
      const oldSpanX = 196000 / this.mapZoom;
      const oldSpanZ = (oldSpanX * cv.height) / cv.width;
      const wx = this.mapPanX + (mx / cv.width - 0.5) * oldSpanX;
      const wz = this.mapPanZ + (my / cv.height - 0.5) * oldSpanZ;
      const factor = e.deltaY < 0 ? 1.25 : 0.8;
      this.mapZoom = Math.max(0.85, Math.min(8.5, this.mapZoom * factor));
      const newSpanX = 196000 / this.mapZoom;
      const newSpanZ = (newSpanX * cv.height) / cv.width;
      this.mapPanX = wx - (mx / cv.width - 0.5) * newSpanX;
      this.mapPanZ = wz - (my / cv.height - 0.5) * newSpanZ;
      this._drawSpawnMap();
    }, { passive: false });

    cv.addEventListener("mousedown", (e) => {
      this._mapDragging = true;
      this._mapDragMoved = false;
      this._mapLastX = e.clientX;
      this._mapLastY = e.clientY;
      cv.style.cursor = "grabbing";
    });
    if (!this._spawnMapWinBound) {
      this._spawnMapWinBound = true;
      window.addEventListener("mousemove", (e) => {
        if (!this._mapDragging) return;
        const liveCv = document.getElementById("sm-spawn-map-canvas");
        if (!liveCv) { this._mapDragging = false; return; }
        const dx = e.clientX - this._mapLastX;
        const dy = e.clientY - this._mapLastY;
        if (Math.hypot(dx, dy) > 3) this._mapDragMoved = true;
        this._mapLastX = e.clientX;
        this._mapLastY = e.clientY;
        const rect = liveCv.getBoundingClientRect();
        if (!rect.width) return;
        const spanX = 196000 / this.mapZoom;
        const spanZ = (spanX * liveCv.height) / liveCv.width;
        this.mapPanX -= (dx / rect.width) * spanX;
        this.mapPanZ -= (dy / rect.height) * spanZ;
        this._drawSpawnMap();
      });
      window.addEventListener("mouseup", () => {
        if (this._mapDragging) {
          this._mapDragging = false;
          const liveCv = document.getElementById("sm-spawn-map-canvas");
          if (liveCv) liveCv.style.cursor = "grab";
        }
      });
    }

    cv.addEventListener("click", (e) => {
      if (this._mapDragMoved) return;
      const rect = cv.getBoundingClientRect();
      const mx = (e.clientX - rect.left) * (cv.width / rect.width);
      const my = (e.clientY - rect.top) * (cv.height / rect.height);
      let bestPt = null, bestD = 30;
      for (const pt of (this._spawnPts || [])) {
        const d = Math.hypot(pt.px - mx, pt.py - my);
        if (d < bestD) { bestD = d; bestPt = pt; }
      }
      if (bestPt) {
        if (bestPt.airstripId) {
          this.selectedAirstripId = bestPt.airstripId;
          this.selectedPortId = null;
        } else if (bestPt.portId) {
          this.selectedPortId = bestPt.portId;
          this.selectedAirstripId = null;
        } else {
          this.selectedPortId = null;
          this.selectedAirstripId = null;
          this.selectedTownId = bestPt.id;
        }
        this._spawnTownChanged = true;
        this._drawSpawnMap();
        this._updateSpawnTownCard();
        this._updateStageRigCard();
      }
    });
  }

  _loadFavoriteVehicles() {
    try {
      const raw = localStorage.getItem("kk_fav_vehicles_v1");
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) {
          const map = {};
          for (const id of arr) if (typeof id === "string") map[id] = true;
          return map;
        }
      }
    } catch (_) {}
    return {};
  }

  _saveFavoriteVehicles() {
    try {
      localStorage.setItem("kk_fav_vehicles_v1", JSON.stringify(Object.keys(this.favoriteVehicles).filter((k) => this.favoriteVehicles[k])));
    } catch (_) {}
  }

  toggleFavoriteVehicle(vid, ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    if (!vid) return;
    if (this.favoriteVehicles[vid]) delete this.favoriteVehicles[vid];
    else this.favoriteVehicles[vid] = true;
    this._saveFavoriteVehicles();
    this.renderTab();
  }

  _classifyStartVehicle(v) {
    if (!v) return "offroad";
    const id = String(v.id || "").toLowerCase();
    // Explicit canonical classification for all 34 vehicles (zero regex misfires!)
    const CLASS_MAP = {
      // STREET / RALLY / SUPERCAR / MUSCLE
      dacia_sandero: "street",
      bowline_malibay: "street",
      valford_tauron: "street",
      wrx: "street",
      evo: "street",
      stallion_gt: "street",
      corsair_ss: "street",
      nsx_typer: "street",
      porsche_dakar: "street",
      gtr_r35: "street",
      adder_vx: "street",
      toroferro_v10: "street",
      toroferro_v12: "street",
      gr_gt: "street",
      // 4x4 / OVERLAND / SUV / PICKUP
      uaz452: "offroad",
      jimny: "offroad",
      delica: "offroad",
      hilux: "offroad",
      fortuner: "offroad",
      jeep_wrangler: "offroad",
      valford_v150: "offroad",
      bowline_silvano1500: "offroad",
      patrol_y61: "offroad",
      lc100: "offroad",
      rangerover: "offroad",
      mega_cruiser: "offroad",
      // HEAVY / COMMERCIAL / UTILITY (4)
      toyota_coaster: "heavy",
      lambo_tractor: "heavy",
      kamaz: "heavy",
      maz537: "heavy",
      // MILITARY / ARMORED / COMBAT (10)
      humvee: "military",
      komodo_std: "military",
      komodo_recon: "military",
      komodo_turret: "military",
      btr80: "military",
      bm21: "military",
      shilka: "military",
      harimau: "military",
      t72: "military",
      pzkpfw_140a4: "military"
    };
    if (CLASS_MAP[id]) return CLASS_MAP[id];

    // Clean fallback for any future vehicles
    const hay = `${v.category || ""} ${v.name || ""}`.toLowerCase();
    if (v.isTracked || /tank|apc|btr|military|tactical|armored|mlrs|artillery|spaa|howitzer|flak|autocannon|recon/.test(hay)) return "military";
    if ((v.massKg || 0) >= 3800 || /truck|minibus|bus|tractor|8x8|6x6|haul|semi/.test(hay)) return "heavy";
    if (/supercar|hypercar|track|rally|hatchback|coupe|sedan|drift|sport|mid-engine|v10|v12/.test(hay)) return "street";
    return "offroad";
  }

  _renderRigGrid() {
    const grid = document.getElementById("sm-rig-grid");
    const countLbl = document.getElementById("sm-fleet-count");
    if (!grid) return;
    const g = this.game;
    const ownedIds = Object.keys(g.ownedVehicles || {});
    const searchQ = (this.garageSearch || "").trim().toLowerCase();
    const cat = this.garageCategory || "all";

    const filteredIds = ownedIds.filter((vid) => {
      const v = KK.VEHICLES[vid];
      if (!v) return false;
      if (cat === "fav" && !this.favoriteVehicles[vid]) return false;
      if (cat !== "all" && cat !== "fav" && this._classifyStartVehicle(v) !== cat) return false;
      if (searchQ) {
        const hay = `${v.name} ${v.category || ""} ${v.brand || ""}`.toLowerCase();
        if (!hay.includes(searchQ)) return false;
      }
      return true;
    });

    const classRank = { street: 0, offroad: 1, heavy: 2, military: 3 };
    filteredIds.sort((a, b) => {
      const fa = this.favoriteVehicles[a] ? 1 : 0;
      const fb = this.favoriteVehicles[b] ? 1 : 0;
      if (fa !== fb) return fb - fa;
      const va = KK.VEHICLES[a], vb = KK.VEHICLES[b];
      const ca = classRank[this._classifyStartVehicle(va)] ?? 9;
      const cb = classRank[this._classifyStartVehicle(vb)] ?? 9;
      if (ca !== cb) return ca - cb;
      // Progression/tier order within each class (starter -> flagship -> secret/dev)
      const sa = (va && va.devOnly ? 2 : (va && va.secretUnlock ? 1 : 0));
      const sb = (vb && vb.devOnly ? 2 : (vb && vb.secretUnlock ? 1 : 0));
      if (sa !== sb) return sa - sb;
      const pa = (va && typeof va.price === "number") ? va.price : 0;
      const pb = (vb && typeof vb.price === "number") ? vb.price : 0;
      if (pa !== pb) return pa - pb;
      return (va ? va.name : a).localeCompare(vb ? vb.name : b);
    });

    if (countLbl) countLbl.textContent = `YOUR FLEET (${filteredIds.length}/${ownedIds.length} OWNED)`;

    grid.innerHTML = filteredIds.length > 0 ? filteredIds.map((vid) => {
      const v = KK.VEHICLES[vid];
      if (!v) return "";
      const sel = vid === this.selectedVehicleId;
      const isFav = !!this.favoriteVehicles[vid];
      const mood = this._getVehicleMood(v);
      const tel = this._computeVehicleTelemetry(vid);
      const statTag = `${tel.maxSpeedKmh} KM/H • ${tel.hp} HP`;
      const badge = v.devOnly
        ? `<span class="sm-secret-tag" style="background:#d62828;">DEV</span>`
        : (v.secretUnlock ? `<span class="sm-secret-tag">CLASSIFIED</span>` : "");
      return `<div class="sm-rig-chip ${sel ? "selected" : ""} ${isFav ? "favorited" : ""}" style="--chip-accent:${mood.accentHex};" data-vid="${vid}" onclick="window.__GAME__.startMenu.selectStartRig('${vid}')">
        <div class="sm-rig-chip-top">
          <b class="sm-rig-chip-name">${v.name}</b>
          <div style="display:flex;align-items:center;gap:4px;flex-shrink:0;">
            ${badge}
            <button class="sm-fav-btn ${isFav ? "active" : ""}" title="${isFav ? "Remove from Favorites" : "Pin to Favorites"}" onclick="window.__GAME__.startMenu.toggleFavoriteVehicle('${vid}', event)">${isFav ? "★" : "☆"}</button>
          </div>
        </div>
        <div class="sm-rig-chip-meta">
          <span class="sm-rig-chip-cat">${v.category}</span>
          <span class="sm-rig-chip-hp">${statTag}</span>
        </div>
      </div>`;
    }).join("") : `<div class="small muted" style="grid-column:1/-1;text-align:center;padding:18px 8px;">No vehicles match this filter. Try clearing search or switching category.</div>`;
  }

  renderTab() {
    const body = document.getElementById("sm-tab-body");
    const shell = document.querySelector(".start-menu-shell");
    if (!body) return;
    const g = this.game;
    const acc = g.account;
    const ownedIds = Object.keys(g.ownedVehicles || {});
    if (!g.ownedVehicles[this.selectedVehicleId]) this.selectedVehicleId = ownedIds[0] || "uaz452";

    if (shell) shell.classList.toggle("sm-shell-wide", (this.activeTab === "deploy" && this.deployStep === "map") || this.activeTab === "servers");

    const balEl = document.getElementById("sm-header-balance");
    if (balEl) balEl.textContent = "$" + Math.floor(Number(g.money) || 0).toLocaleString();
    const accEl = document.getElementById("sm-header-account");
    const hdrCs = (g.network && g.network.callsign) || localStorage.getItem("kk_callsign") || "DRIVER";
    if (accEl) accEl.textContent = `${hdrCs} (LOCAL SAVE)`;

    this._updateStageRigCard();

    // =========================================================================
    // TAB 1: GARAGE & DEPLOY (3D STAGE LIVE ON RIGHT)
    // =========================================================================
    if (this.activeTab === "deploy") {
      if (this.deployStep === "rig") {
        const cat = this.garageCategory || "all";
        const favCount = ownedIds.filter((id) => !!this.favoriteVehicles[id]).length;
        const catChip = (cid, lbl) => `<button class="sm-cat-chip ${cat === cid ? "active" : ""}" onclick="window.__GAME__.startMenu.garageCategory='${cid}'; window.__GAME__.startMenu.renderTab();">${lbl}</button>`;

        body.innerHTML = `
          <div class="sm-section-card">
            <div class="sm-grid-2">
              <div>
                <label class="sm-lbl">DRIVER CALLSIGN</label>
                <input id="sm-callsign-input" class="sm-input" type="text" maxlength="18" value="${((g.network && g.network.callsign) || localStorage.getItem("kk_callsign") || "DRIVER").replace(/"/g, "&quot;")}" placeholder="Enter callsign..." />
              </div>
              <div>
                <label class="sm-lbl">ONLINE ROOM CODE</label>
                <div style="display:flex;gap:5px;">
                  <input id="sm-host-input" class="sm-input" type="text" value="${((g.network && g.network.roomCode) || "").replace(/"/g, "&quot;")}" placeholder="Solo / KK-A1B2" />
                  <button class="btn accent small" style="white-space:nowrap;" onclick="window.__GAME__.startMenu.hostOnlineFromMenu()">HOST</button>
                </div>
              </div>
            </div>
            <div class="small muted" style="margin-top:6px;display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <span><b>SESSION:</b> ${(!g.network || g.network.mode === "offline") ? '<span style="color:#f59e0b;">SOLO SANDBOX</span>' : '<span style="color:#4ade80;">' + (g.network.isHost ? (g.network.isPublic ? "PUBLIC " : "HOSTING ") : "JOINED ") + (g.network.roomCode || "") + '</span>'}</span>
              <button class="btn small primary" style="padding:2px 8px;font-size:10px;" onclick="window.__GAME__.startMenu.goToTab('servers')">🌐 PUBLIC SERVERS</button>
            </div>
          </div>

          <div class="sm-section-card" style="margin-top:10px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
              <label id="sm-fleet-count" class="sm-lbl" style="margin:0;">YOUR FLEET (${ownedIds.length} OWNED)</label>
              <input id="sm-garage-search" class="sm-input sm-garage-search" type="text" placeholder="Search cars..." value="${(this.garageSearch || "").replace(/"/g, "&quot;")}"
                oninput="window.__GAME__.startMenu.garageSearch=this.value; window.__GAME__.startMenu._renderRigGrid();" />
            </div>
            <div class="sm-cat-bar">
              ${catChip("all", "ALL")}
              ${catChip("fav", `★ FAVS${favCount > 0 ? " (" + favCount + ")" : ""}`)}
              ${catChip("offroad", "4×4")}
              ${catChip("street", "STREET")}
              ${catChip("heavy", "HEAVY")}
              ${catChip("military", "MILITARY")}
            </div>
            <div id="sm-rig-grid" class="sm-rig-grid"></div>
          </div>

          <div class="sm-deploy-actions">
            <button class="btn accent sm-deploy-btn" style="flex:1.15;" onclick="window.__GAME__.startMenu.quickDeploy()">LAUNCH INTO OBLAST</button>
            <button class="btn primary sm-deploy-btn" style="flex:0.95;" onclick="window.__GAME__.startMenu.goToSpawnMap()">SPAWN MAP ▶</button>
          </div>`;
        this._renderRigGrid();
        return;
      }

      // 200KM SPAWN MAP SUB-STEP
      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:8px;flex-wrap:wrap;">
          <label class="sm-lbl" style="margin:0;">CLICK ANY SETTLEMENT OR PORT TO DEPLOY</label>
          <span class="small muted"><b style="color:#2de08b;">●</b> High &nbsp;<b style="color:#ffd166;">●</b> Mod &nbsp;<b style="color:#ff9f1c;">●</b> Low &nbsp;<b style="color:#ff3b5c;">●</b> Extreme</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px;align-items:center;">
          <button class="btn small" onclick="window.__GAME__.startMenu.focusSpawnIsland(0)">MAINLAND</button>
          <button class="btn small" style="color:#2de08b;" onclick="window.__GAME__.startMenu.focusSpawnIsland(1)">TROPIKA</button>
          <button class="btn small" style="color:#ffd166;" onclick="window.__GAME__.startMenu.focusSpawnIsland(2)">SAVANNA</button>
          <button class="btn small" style="color:#8ecae6;" onclick="window.__GAME__.startMenu.focusSpawnIsland(3)">ARCTIC</button>
          <button class="btn small" style="color:#48cae4;" onclick="window.__GAME__.startMenu.focusSpawnIsland(4)">CORAL CAY</button>
          <button class="btn small" style="color:#b8ff3b;" onclick="window.__GAME__.startMenu.focusSpawnIsland(5)">SITE-140</button>
          <span style="flex:1;"></span>
          <button class="btn small" onclick="window.__GAME__.startMenu.zoomSpawnMap(1.35)">+</button>
          <button class="btn small" onclick="window.__GAME__.startMenu.zoomSpawnMap(0.74)">−</button>
          <button class="btn small" onclick="window.__GAME__.startMenu.resetSpawnMap()">FIT</button>
        </div>
        <canvas id="sm-spawn-map-canvas" width="760" height="310" style="width:100%;height:auto;border:1px solid #2b4259;border-radius:8px;cursor:grab;display:block;" title="Scroll to zoom, drag to pan, click any town dot to deploy"></canvas>
        <div id="sm-spawn-town-card" class="sm-acc-box" style="margin-top:8px;"></div>
        <div style="margin-top:10px;display:flex;gap:8px;align-items:center;">
          <button class="btn" onclick="window.__GAME__.startMenu.backToRigStep()">◀ GARAGE</button>
          <button class="btn primary sm-deploy-btn" style="flex:1;" onclick="window.__GAME__.startMenu.closeAndDeploy()">DEPLOY TO SELECTED LOCATION</button>
        </div>`;
      this._drawSpawnMap();
      this._updateSpawnTownCard();
      this._bindSpawnMapClick();
      return;
    }

    // =========================================================================
    // TAB 2: PUBLIC SERVER BROWSER (WIDE DIRECTORY — LIVE PUBLIC WORLDS)
    // =========================================================================
    if (this.activeTab === "servers") {
      const net = g.network;
      const isHosting = !!(net && net.isHost && net.mode === "wss_host");
      const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
      const curName = (net && net.roomName) || this._draftPublicRoomName || `${(net && net.callsign) || "Comrade"}'s Oblast`;
      const curSearch = this._srvSearch || "";
      const openOnly = !!this._srvOpenOnly;
      const curCode = (net && net.roomCode) || "";
      const rosterCount = (net && net.roster && net.roster.length) || 1;
      const maxP = (net && net.maxPlayers) || 10;
      body.innerHTML = `
        <div class="sm-srv-topgrid">
          <div class="sm-section-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:7px;">
              <label class="sm-lbl" style="margin:0;">HOST A PUBLIC WORLD (MAX ${maxP} PLAYERS)</label>
              ${isHosting ? `<span class="sm-srv-cap">${rosterCount}/${maxP} ONLINE</span>` : `<span class="small muted">P2P RELAY</span>`}
            </div>
            <div class="sm-srv-host-row">
              <input id="sm-pub-room-name" class="sm-input" style="flex:1;min-width:170px;" type="text" maxlength="32" value="${esc(curName)}" placeholder="World name (e.g. Zolotoy Drift Convoy)"
                oninput="window.__GAME__.startMenu._draftPublicRoomName=this.value;" />
              ${isHosting ? `
                <button class="btn small ${net.isPublic ? "accent" : "primary"}" onclick="window.__GAME__.startMenu.toggleHostedPublic()">${net.isPublic ? "🌐 PUBLIC: ON" : "🔒 PRIVATE"}</button>
                <button class="btn small ${net.roomLocked ? "warn" : ""}" onclick="window.__GAME__.startMenu.toggleHostedLock()">${net.roomLocked ? "🔒 LOCKED" : "🔓 OPEN"}</button>
              ` : `
                <button class="btn accent small" style="white-space:nowrap;" onclick="window.__GAME__.startMenu.hostPublicFromServersTab()">🌐 HOST PUBLIC</button>
              `}
            </div>
            <div class="sm-srv-session-bar">
              ${isHosting ? `
                <span>Hosting <span class="sm-srv-code-chip">${esc(curCode)}</span> • ${net.isPublic ? "<b style='color:#4ade80;'>Listed Publicly</b>" : "<b style='color:#facc15;'>Invite-Only</b>"}</span>
                <button class="btn small" style="padding:2px 8px;font-size:10px;" onclick="window.__GAME__.startMenu.copyHostedRoomCode()">📋 COPY CODE</button>
              ` : `
                <span>Open your world to the public directory so anyone can join in 1 click without exchanging room codes.</span>
              `}
            </div>
          </div>

          <div class="sm-section-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:7px;">
              <label class="sm-lbl" style="margin:0;">DIRECT JOIN BY ROOM CODE</label>
              <a href="servers.html" target="_blank" rel="noopener" class="btn small" style="text-decoration:none;font-size:10px;padding:2px 8px;">↗ STANDALONE</a>
            </div>
            <div class="sm-srv-host-row">
              <input id="sm-srv-join-code" class="sm-input" style="flex:1;min-width:120px;text-transform:uppercase;font-family:var(--kk-mono);" type="text" maxlength="16" value="${esc(this._draftJoinCode || "")}" placeholder="e.g. KK-A1B2"
                oninput="window.__GAME__.startMenu._draftJoinCode=this.value.toUpperCase();"
                onkeydown="if(event.key==='Enter')window.__GAME__.startMenu.joinCodeFromServersTab();" />
              <button class="btn primary small" style="white-space:nowrap;" onclick="window.__GAME__.startMenu.joinCodeFromServersTab()">⚡ JOIN CODE</button>
            </div>
            <div class="sm-srv-session-bar">
              <span>${net && net.mode !== "offline"
                ? `Active Session: <b style="color:#4ade80;">${net.isHost ? "HOSTING" : "JOINED"} ${esc(curCode)}</b>`
                : `Current Mode: <b style="color:#f59e0b;">SOLO SANDBOX</b>`}</span>
            </div>
          </div>
        </div>

        <div class="sm-section-card" style="margin-top:10px;">
          <div class="sm-srv-toolbar">
            <div>
              <label class="sm-lbl" style="margin:0;">LIVE PUBLIC WORLDS <span id="sm-srv-status" style="color:#38bdf8;font-weight:800;"></span></label>
            </div>
            <div class="sm-srv-filter-bar">
              <input id="sm-srv-search" class="sm-input" style="max-width:220px;padding:5px 9px;font-size:11.5px;" type="text" value="${esc(curSearch)}" placeholder="Filter world, host, or code..."
                oninput="window.__GAME__.startMenu.setServerFilter(this.value)" />
              <button id="sm-srv-open-btn" class="btn small ${openOnly ? "accent" : ""}" onclick="window.__GAME__.startMenu.toggleServerOpenOnly()" title="Show only open worlds with free slots">${openOnly ? "✓ OPEN ONLY" : "OPEN ONLY"}</button>
              <button class="btn small" onclick="window.__GAME__.startMenu.refreshPublicServers()">↻ REFRESH</button>
            </div>
          </div>
          <div id="sm-srv-list" class="sm-srv-list">
            <div class="sm-srv-empty">Scanning online relays for public worlds...</div>
          </div>
        </div>

        <div class="sm-deploy-actions">
          <button class="btn accent sm-deploy-btn" style="flex:1;" onclick="window.__GAME__.startMenu.quickDeploy()">LAUNCH INTO OBLAST</button>
        </div>`;
      this._ensureServerBrowser();
      this._renderServerList();
      return;
    }

    // =========================================================================
    // TAB 3: KRASNO-BLOX 6-TAB SCALABLE AVATAR STUDIO (LIVE 3D ZOOMED AVATAR!)
    // =========================================================================
    if (this.activeTab === "character") {
      const p = Object.assign({}, KK.DEFAULT_CHARACTER || {}, g.characterProfile || {});
      const cat = KK.AVATAR_CATALOG || {};
      const gender = p.gender === "female" ? "female" : "male";
      const subTab = this._charSubTab || "hair";
      const canSeeDev = !!(g.isDevVerifiedUser && g.isDevVerifiedUser()) ||
        String((g.network && g.network.callsign) || localStorage.getItem("kk_callsign") || "").trim().toLowerCase() === "silver";

      const subTabs = [
        { id: "body",    label: "🧍 Body" },
        { id: "face",    label: "😀 Face" },
        { id: "hair",    label: "💇 Hair" },
        { id: "clothes", label: "👕 Clothes" },
        { id: "gear",    label: "🎩 Gear" },
        { id: "colors",  label: "🎨 Colors" }
      ];

      const renderChips = (field, items, fallback) => (items || [])
        .filter((it) => !it.devOnly || canSeeDev)
        .map((it) => {
          const cur = p[field] || fallback;
          const act = (cur === it.id);
          const devStyle = it.devOnly ? 'style="border-color:#facc15;color:#fde047;box-shadow:0 0 8px rgba(250,204,21,0.35);"' : "";
          return `<button class="btn small ${act ? "primary" : ""}" data-cfield="${field}" data-cval="${it.id}" ${devStyle} onclick="window.__GAME__.startMenu.updateCharField('${field}','${it.id}',true)">${it.icon ? it.icon + " " : ""}${it.name}${it.devOnly ? " [DEV]" : ""}</button>`;
        }).join("");

      let tabBody = "";
      if (subTab === "body") {
        tabBody = `
          <label class="sm-lbl">BODY PRESET</label>
          <div class="sm-chip-wrap" style="margin-bottom:8px;">${renderChips("bodyType", cat.bodyTypes, "standard")}</div>
          <label class="sm-lbl">FRAME</label>
          <div class="sm-gender-row" style="margin-bottom:10px;">
            <button class="sm-gender-btn ${gender === "male" ? "active" : ""}" data-cfield="gender" data-cval="male" onclick="window.__GAME__.startMenu.updateCharField('gender','male',true)">MASCULINE</button>
            <button class="sm-gender-btn ${gender === "female" ? "active" : ""}" data-cfield="gender" data-cval="female" onclick="window.__GAME__.startMenu.updateCharField('gender','female',true)">FEMININE</button>
          </div>
          <div class="sm-slider-row">
            <div class="sm-slider-box">
              <div style="display:flex;justify-content:space-between;"><span>HEIGHT</span><b id="sm-char-height-val" style="color:#38bdf8;">${Math.round((p.height || 1) * 100)}%</b></div>
              <input type="range" min="0.84" max="1.18" step="0.01" value="${p.height || 1.0}" oninput="window.__GAME__.startMenu.updateCharField('height',this.value,false)" />
            </div>
            <div class="sm-slider-box">
              <div style="display:flex;justify-content:space-between;"><span>BUILD</span><b id="sm-char-width-val" style="color:#f59e0b;">${Math.round((p.width || 1) * 100)}%</b></div>
              <input type="range" min="0.82" max="1.20" step="0.01" value="${p.width || 1.0}" oninput="window.__GAME__.startMenu.updateCharField('width',this.value,false)" />
            </div>
          </div>`;
      } else if (subTab === "face") {
        const genderFaces = (KK.CHARACTER_FACES || []).filter((f) => f.gender === gender || f.gender === "any");
        const faceTiles = genderFaces.map((f) => {
          const url = this._getFaceThumbUrl(f.id, p.skinColor);
          const act = (p.faceId === f.id);
          return `
            <div class="sm-face-tile ${act ? "active" : ""}" data-cfield="faceId" data-cval="${f.id}" onclick="window.__GAME__.startMenu.updateCharField('faceId','${f.id}',true)">
              <img src="${url}" alt="${f.name}" />
              <span>${f.name}</span>
            </div>`;
        }).join("");
        tabBody = `
          <label class="sm-lbl">EXPRESSION (${genderFaces.length})</label>
          <div id="sm-char-scroll" class="sm-face-grid" style="max-height:290px;overflow-y:auto;padding-right:4px;">${faceTiles}</div>`;
      } else if (subTab === "hair") {
        tabBody = `
          <label class="sm-lbl">SCULPTED 3D HAIRSTYLES (10)</label>
          <div class="sm-chip-wrap" style="margin-bottom:10px;">${renderChips("hairStyle", cat.hairStyles, "spiky")}</div>
          <label class="sm-lbl">HAIR &amp; SKIN TONE</label>
          <div class="sm-color-row">
            <label class="sm-color-pill"><span>Hair Color</span><input type="color" value="${p.hairColor || "#2a1d15"}" oninput="window.__GAME__.startMenu.updateCharField('hairColor',this.value,false)" /></label>
            <label class="sm-color-pill"><span>Skin Tone</span><input type="color" value="${p.skinColor || "#e6b89c"}" onchange="window.__GAME__.startMenu.updateCharField('skinColor',this.value,true)" /></label>
          </div>`;
      } else if (subTab === "clothes") {
        const tops = (KK.SHIRT_PATTERNS && KK.SHIRT_PATTERNS[gender]) || [];
        const bots = (KK.PANTS_PATTERNS && KK.PANTS_PATTERNS[gender]) || [];
        tabBody = `
          <div id="sm-char-scroll" style="max-height:275px;overflow-y:auto;padding-right:4px;">
            <label class="sm-lbl">3D LAYERED OUTERWEAR</label>
            <div class="sm-chip-wrap" style="margin-bottom:8px;">${renderChips("outerwear", cat.outerwear, "hoodie")}</div>
            <label class="sm-lbl">TOP PATTERNS (${tops.length})</label>
            <div class="sm-chip-wrap" style="margin-bottom:8px;">${renderChips("shirtPattern", tops, gender === "female" ? "f_top_wave" : "m_top_racer")}</div>
            <label class="sm-lbl">BOTTOM PATTERNS (${bots.length})</label>
            <div class="sm-chip-wrap">${renderChips("pantsPattern", bots, gender === "female" ? "f_bot_denim" : "m_bot_cargo")}</div>
          </div>`;
      } else if (subTab === "gear") {
        tabBody = `
          <div id="sm-char-scroll" style="max-height:275px;overflow-y:auto;padding-right:4px;">
            <label class="sm-lbl">HATS &amp; HEADWEAR</label>
            <div class="sm-chip-wrap" style="margin-bottom:8px;">${renderChips("hatStyle", cat.hats, "none")}</div>
            <label class="sm-lbl">EYEWEAR &amp; FACE GEAR</label>
            <div class="sm-chip-wrap" style="margin-bottom:8px;">${renderChips("eyewear", cat.eyewear, "none")}</div>
            <label class="sm-lbl">BACK GEAR, WINGS &amp; CAPE</label>
            <div class="sm-chip-wrap" style="margin-bottom:8px;">${renderChips("backItem", cat.backItems, "none")}</div>
            <label class="sm-lbl">NECK &amp; SHOULDER BUDDIES</label>
            <div class="sm-chip-wrap" style="margin-bottom:8px;">${renderChips("neckItem", cat.neckItems, "none")}</div>
            <label class="sm-lbl">WAIST &amp; HIP GEAR</label>
            <div class="sm-chip-wrap" style="margin-bottom:8px;">${renderChips("waistItem", cat.waistItems, "none")}</div>
            <label class="sm-lbl">AURAS &amp; TRAILS</label>
            <div class="sm-chip-wrap">${renderChips("auraItem", cat.auraItems, "none")}</div>
          </div>`;
      } else {
        tabBody = `
          <label class="sm-lbl">FULL 8-SLOT COLOR PALETTE</label>
          <div class="sm-color-row" style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;">
            <label class="sm-color-pill"><span>Hair</span><input type="color" value="${p.hairColor || "#2a1d15"}" oninput="window.__GAME__.startMenu.updateCharField('hairColor',this.value,false)" /></label>
            <label class="sm-color-pill"><span>Skin</span><input type="color" value="${p.skinColor || "#e6b89c"}" onchange="window.__GAME__.startMenu.updateCharField('skinColor',this.value,true)" /></label>
            <label class="sm-color-pill"><span>Shirt</span><input type="color" value="${p.shirtColor || "#d96b27"}" oninput="window.__GAME__.startMenu.updateCharField('shirtColor',this.value,false)" /></label>
            <label class="sm-color-pill"><span>Jacket</span><input type="color" value="${p.outerwearColor || "#1e293b"}" oninput="window.__GAME__.startMenu.updateCharField('outerwearColor',this.value,false)" /></label>
            <label class="sm-color-pill"><span>Pants</span><input type="color" value="${p.pantsColor || "#24303c"}" oninput="window.__GAME__.startMenu.updateCharField('pantsColor',this.value,false)" /></label>
            <label class="sm-color-pill"><span>Shoes</span><input type="color" value="${p.shoeColor || "#ef4444"}" oninput="window.__GAME__.startMenu.updateCharField('shoeColor',this.value,false)" /></label>
            <label class="sm-color-pill"><span>Hat</span><input type="color" value="${p.hatColor || "#ef4444"}" oninput="window.__GAME__.startMenu.updateCharField('hatColor',this.value,false)" /></label>
            <label class="sm-color-pill"><span>Neon / Accent</span><input type="color" value="${p.accentColor || "#38bdf8"}" oninput="window.__GAME__.startMenu.updateCharField('accentColor',this.value,false)" /></label>
          </div>`;
      }

      let savedSlots = [];
      try { savedSlots = JSON.parse(localStorage.getItem("kk_saved_outfits_v1") || "[]"); } catch (_) {}
      const pose = this._charPreviewPose || "idle";

      body.innerHTML = `
        <div class="sm-section-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span class="sm-lbl" style="margin:0;color:#38bdf8;">OBLAST AVATAR STUDIO</span>
            <button class="btn primary small" onclick="window.__GAME__.startMenu.randomizeCharacter()">🎲 RANDOMIZE</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-bottom:6px;">
            ${[{ id: "idle", lbl: "🧍 Idle" }, { id: "sprint", lbl: "🏃 Run" }, { id: "wave", lbl: "👋 Wave" }].map((ps) =>
              `<button class="btn small ${pose === ps.id ? "primary" : ""}" style="padding:4px 3px;font-size:10px;" onclick="window.__GAME__.startMenu._charPreviewPose='${ps.id}'; window.__GAME__.startMenu.renderTab();">${ps.lbl}</button>`
            ).join("")}
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-bottom:10px;">
            ${subTabs.map((t) => `<button class="btn small ${subTab === t.id ? "primary" : ""}" style="padding:5px 4px;font-size:11px;" onclick="window.__GAME__.startMenu._charSubTab='${t.id}'; window.__GAME__.startMenu.renderTab();">${t.label}</button>`).join("")}
          </div>
          <div style="min-height:205px;">${tabBody}</div>
          <div style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.08);">
            <div class="sm-lbl" style="margin-bottom:4px;">SAVED OUTFIT SLOTS (4)</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">
              ${[0, 1, 2, 3].map((si) => `
                <div style="display:flex;gap:3px;">
                  <button class="btn small" style="flex:1;font-size:10px;padding:4px 3px;" onclick="window.__GAME__.startMenu.charOutfitSlot(${si},'wear');">👔 Outfit #${si + 1}${savedSlots[si] ? " ✓" : ""}</button>
                  <button class="btn small" style="font-size:10px;padding:4px 6px;" title="Save current outfit to Slot #${si + 1}" onclick="window.__GAME__.startMenu.charOutfitSlot(${si},'save');">💾</button>
                </div>`).join("")}
            </div>
          </div>
        </div>
        <div class="sm-deploy-actions">
          <button class="btn primary sm-deploy-btn" style="flex:1;" onclick="window.__GAME__.startMenu.goToTab('deploy')">DONE • BACK TO GARAGE</button>
        </div>`;
      return;
    }

    // =========================================================================
    // TAB 3: COURIER PROFILE (100% LOCAL BROWSER SAVE — NO SIGN-IN REQUIRED)
    // =========================================================================
    if (this.activeTab === "identity" || this.activeTab === "account") {
      const p = g.characterProfile || KK.DEFAULT_CHARACTER;
      const thumbUrl = this._getFaceThumbUrl(p.faceId || "m_stoic", p.skinColor || "#e6b89c");
      const rawCs = String((g.network && g.network.callsign) || localStorage.getItem("kk_callsign") || "DRIVER");
      const curCs = rawCs.replace(/"/g, "&quot;");
      const isDev = !!(g.isDevVerifiedUser && g.isDevVerifiedUser());
      const showDevBox = isDev || !!(g.isDevPanelArmed && g.isDevPanelArmed());
      body.innerHTML = `
        <div class="sm-universe-banner">
          <img class="sm-universe-avatar-icon" src="${thumbUrl}" alt="Avatar" />
          <div style="flex:1;">
            <div class="sm-lbl" style="margin:0;color:#f59e0b;">COURIER PROFILE</div>
            <div class="small muted">Fleet, cash &amp; armory save automatically in your browser.</div>
          </div>
        </div>
        <div class="sm-stat-strip">
          <div><small>CASH</small><b style="color:#2de08b;">$${Math.floor(Number(g.money) || 0).toLocaleString()}</b></div>
          <div><small>RIGS</small><b>${ownedIds.length}</b></div>
          <div><small>ARMS</small><b style="color:#f59e0b;">${Object.keys(g.ownedWeapons || { mosin: 1 }).length}/7</b></div>
          <div><small>DIST</small><b>${((g.stats && g.stats.distanceKm) || 0).toFixed(1)}k</b></div>
        </div>
        <div class="sm-acc-box">
          <div style="display:flex;flex-direction:column;gap:8px;">
            <div>
              <label class="sm-lbl">RADIO CALLSIGN</label>
              <input id="sm-acc-user" class="sm-input" type="text" maxlength="18" value="${curCs}" placeholder="Choose your callsign..." />
            </div>
            <div class="small muted">No account or server needed — your progress stays right in this browser and carries into P2P rooms.</div>
          </div>
          <div class="btn-row" style="margin-top:10px;">
            <button class="btn primary small" onclick="window.__GAME__.startMenu.continueAsFreelancer()">SAVE CALLSIGN &amp; DEPLOY ▶</button>
          </div>
        </div>
        <div id="sm-dev-access-wrap" class="sm-acc-box" style="margin-top:10px;border-color:${isDev ? 'rgba(45,224,139,0.55)' : 'rgba(245,158,11,0.4)'};${showDevBox ? '' : 'display:none;'}">
          <label class="sm-lbl" style="color:${isDev ? '#2de08b' : '#f59e0b'};">🔑 DEVELOPER ACCESS CODE ${isDev ? "— VERIFIED ✓" : ""}</label>
          ${isDev ? `
            <div class="small muted" style="margin-bottom:8px;">Dev vehicles, F-205E &amp; Zolotoy MG-3 are unlocked in your fleet.</div>
            <div class="btn-row">
              <button class="btn accent small" onclick="window.__GAME__.grantDevTestFunds()">+$2M TEST FUNDS</button>
              <button class="btn warn small" onclick="window.__GAME__.revokeDevAccess()">🔒 LOCK DEV MODE</button>
            </div>` : `
            <div style="display:flex;gap:6px;margin-top:4px;">
              <input id="sm-dev-code" class="sm-input" type="password" placeholder="Enter dev access code..." onkeydown="if(event.key==='Enter') window.__GAME__.submitDevAccessCode('sm-dev-code','sm-dev-msg')" />
              <button class="btn primary small" style="white-space:nowrap;" onclick="window.__GAME__.submitDevAccessCode('sm-dev-code','sm-dev-msg')">VERIFY</button>
            </div>
            <div id="sm-dev-msg" class="small" style="margin-top:5px;min-height:14px;"></div>`}
        </div>`;
      return;
    }

    // =========================================================================
    // TAB 4: SETTINGS & KEYBINDS (Synced with In-Game Command Center [O])
    // =========================================================================
    const hudDens = (g.ui && g.ui.hudDensity) || "full";
    const quickKbs = (KK.KEYBINDS || []).filter((k) => ["interact", "force_exit", "drive", "drivemode", "winch", "map", "contracts", "options", "players", "flt_stick", "inventory"].includes(k.id));
    body.innerHTML = `
      <div class="sm-section-card" style="margin-bottom:10px;">
        <label class="sm-lbl">GRAPHICS PRESET</label>
        <div class="kk-seg" style="margin-top:4px;">
          <button class="kk-seg-btn ${g.gfxPreset === 'potato' ? 'active amber' : ''}" onclick="window.__GAME__.setGraphicsPreset('potato'); window.__GAME__.startMenu.renderTab();">POTATO</button>
          <button class="kk-seg-btn ${g.gfxPreset === 'low' ? 'active' : ''}" onclick="window.__GAME__.setGraphicsPreset('low'); window.__GAME__.startMenu.renderTab();">LOW</button>
          <button class="kk-seg-btn ${g.gfxPreset === 'med' ? 'active' : ''}" onclick="window.__GAME__.setGraphicsPreset('med'); window.__GAME__.startMenu.renderTab();">MED</button>
          <button class="kk-seg-btn ${g.gfxPreset === 'high' ? 'active' : ''}" onclick="window.__GAME__.setGraphicsPreset('high'); window.__GAME__.startMenu.renderTab();">HIGH</button>
        </div>

        <label class="sm-lbl" style="margin-top:10px;">PARTICLES &amp; EFFECTS</label>
        <div class="kk-seg" style="margin-top:4px;">
          <button class="kk-seg-btn ${g.particles.quality === 'off' ? 'active warn' : ''}" onclick="window.__GAME__.setParticleQuality('off'); window.__GAME__.startMenu.renderTab();">OFF</button>
          <button class="kk-seg-btn ${g.particles.quality === 'low' ? 'active' : ''}" onclick="window.__GAME__.setParticleQuality('low'); window.__GAME__.startMenu.renderTab();">LOW</button>
          <button class="kk-seg-btn ${g.particles.quality === 'med' ? 'active' : ''}" onclick="window.__GAME__.setParticleQuality('med'); window.__GAME__.startMenu.renderTab();">MED</button>
          <button class="kk-seg-btn ${g.particles.quality === 'high' ? 'active' : ''}" onclick="window.__GAME__.setParticleQuality('high'); window.__GAME__.startMenu.renderTab();">HIGH</button>
        </div>

        <label class="sm-lbl" style="margin-top:10px;">HUD DENSITY</label>
        <div class="kk-seg" style="margin-top:4px;">
          <button class="kk-seg-btn ${hudDens === 'full' ? 'active amber' : ''}" onclick="if(window.__GAME__.ui){window.__GAME__.ui.hudDensity='full'; window.__GAME__.ui.applyHudPrefs(); window.__GAME__.ui._saveHudPrefs();} window.__GAME__.startMenu.renderTab();">FULL</button>
          <button class="kk-seg-btn ${hudDens === 'minimal' ? 'active amber' : ''}" onclick="if(window.__GAME__.ui){window.__GAME__.ui.hudDensity='minimal'; window.__GAME__.ui.applyHudPrefs(); window.__GAME__.ui._saveHudPrefs();} window.__GAME__.startMenu.renderTab();">MINIMAL</button>
          <button class="kk-seg-btn ${hudDens === 'clean' ? 'active amber' : ''}" onclick="if(window.__GAME__.ui){window.__GAME__.ui.hudDensity='clean'; window.__GAME__.ui.applyHudPrefs(); window.__GAME__.ui._saveHudPrefs();} window.__GAME__.startMenu.renderTab();">CLEAN</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:6px;margin-top:10px;">
          <div class="kk-toggle-row" onclick="window.__GAME__.togglePerfOpt('weatherFx'); window.__GAME__.startMenu.renderTab();">
            <div class="kk-toggle-meta"><b>Weather FX</b><span>3D rain &amp; snow particles</span></div>
            <div class="kk-switch ${g.perfOpts && g.perfOpts.weatherFx ? 'on' : ''}"></div>
          </div>
          <div class="kk-toggle-row" onclick="window.__GAME__.togglePerfOpt('cityDetail'); window.__GAME__.startMenu.renderTab();">
            <div class="kk-toggle-meta"><b>City Skyline Detail</b><span>Zolotoy towers &amp; props</span></div>
            <div class="kk-switch ${g.perfOpts && g.perfOpts.cityDetail ? 'on' : ''}"></div>
          </div>
          <div class="kk-toggle-row" onclick="window.__GAME__.toggleAudioMute(); window.__GAME__.startMenu.renderTab();">
            <div class="kk-toggle-meta"><b>Master Audio</b><span>Engines, radio, weapons &amp; ambience</span></div>
            <div class="kk-switch ${!g.audio.muted ? 'on' : ''}"></div>
          </div>
        </div>
      </div>

      <div class="sm-section-card">
        <label class="sm-lbl">CORE KEYBINDS</label>
        <div style="display:flex;flex-direction:column;gap:4px;margin-top:4px;">
          ${quickKbs.map((kb) => `
            <div class="qpop-row">
              <span>${kb.label}</span>
              <span class="qpop-keys">${kb.keys.map((k) => `<kbd>${k}</kbd>`).join("")}</span>
            </div>`).join("")}
        </div>
      </div>`;
  }

  hostOnlineFromMenu() {
    const g = this.game;
    const csInput = document.getElementById("sm-callsign-input");
    const cs = (csInput && csInput.value.trim()) ? csInput.value.trim().slice(0, 18) : (g.network ? g.network.callsign : "DRIVER");
    if (g.network) g.network.hostRoom(cs);
  }

  _ensureServerBrowser() {
    if (!KK.PublicServerBrowser) return;
    if (!this._serverBrowser) {
      this._serverBrowser = new KK.PublicServerBrowser(() => {
        if (this.isOpen && this.activeTab === "servers") this._renderServerList();
      });
    }
    this._serverBrowser.start();
  }

  refreshPublicServers() {
    if (this._serverBrowser) this._serverBrowser.refresh();
    else this._ensureServerBrowser();
    this._renderServerList();
  }

  hostPublicFromServersTab() {
    const g = this.game;
    if (!g.network) return;
    const nameIn = document.getElementById("sm-pub-room-name");
    const roomName = (nameIn ? nameIn.value.trim() : (this._draftPublicRoomName || "")).slice(0, 32);
    this._draftPublicRoomName = roomName;
    g.network.hostRoom(g.network.callsign, { isPublic: true, roomName });
    const pubChk = document.getElementById("lan-public-chk");
    if (pubChk) pubChk.checked = true;
    this.renderTab();
  }

  toggleHostedPublic() {
    const g = this.game;
    if (!g.network || g.network.mode !== "wss_host") return;
    const nameIn = document.getElementById("sm-pub-room-name");
    const roomName = (nameIn ? nameIn.value.trim() : g.network.roomName || "").slice(0, 32);
    const pub = g.network.setRoomPublic(!g.network.isPublic, roomName);
    const pubChk = document.getElementById("lan-public-chk");
    if (pubChk) pubChk.checked = pub;
    if (g.network.cb && g.network.cb.onStatus) {
      g.network.cb.onStatus((pub ? "PUBLIC: " : "HOSTING: ") + g.network.roomCode + " (COPY)", true);
    }
    if (g.ui) g.ui.toast(pub ? `World ${g.network.roomCode} is now PUBLIC!` : `World ${g.network.roomCode} is now PRIVATE.`);
    this.renderTab();
  }

  toggleHostedLock() {
    const g = this.game;
    if (!g.network || g.network.mode !== "wss_host") return;
    const lk = g.network.setRoomLocked(!g.network.roomLocked);
    const lockBtn = document.getElementById("btn-lan-lock");
    if (lockBtn) lockBtn.textContent = lk ? "🔒 LOCKED" : "🔓 OPEN";
    if (g.ui) g.ui.toast(lk ? "Room LOCKED — no new joiners allowed." : "Room UNLOCKED — open for joiners.");
    this.renderTab();
  }

  copyHostedRoomCode() {
    const g = this.game;
    const code = g && g.network && g.network.roomCode;
    if (!code) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    if (g.ui) g.ui.toast(`📋 Copied room code ${code} to clipboard!`);
  }

  joinCodeFromServersTab() {
    const g = this.game;
    const inp = document.getElementById("sm-srv-join-code");
    const code = (inp ? inp.value : (this._draftJoinCode || "")).trim().toUpperCase();
    if (!code) {
      if (g && g.ui) g.ui.toast("Enter a room code (e.g. KK-A1B2) first!", true);
      return;
    }
    this._draftJoinCode = code;
    this.joinPublicServer(code);
  }

  setServerFilter(val) {
    this._srvSearch = String(val || "");
    this._renderServerList();
  }

  toggleServerOpenOnly() {
    this._srvOpenOnly = !this._srvOpenOnly;
    const btn = document.getElementById("sm-srv-open-btn");
    if (btn) {
      btn.classList.toggle("accent", this._srvOpenOnly);
      btn.textContent = this._srvOpenOnly ? "✓ OPEN ONLY" : "OPEN ONLY";
    }
    this._renderServerList();
  }

  joinPublicServer(roomCode) {
    const g = this.game;
    if (!g.network || !roomCode) return;
    g.network.joinRoom(roomCode, g.network.callsign);
    if (g.ui) g.ui.toast(`Joining public world ${roomCode}...`);
    this.closeAndDeploy();
  }

  _renderServerList() {
    const listEl = document.getElementById("sm-srv-list");
    const statusEl = document.getElementById("sm-srv-status");
    if (!listEl) return;
    const browser = this._serverBrowser;
    const allRooms = browser ? browser.getRooms() : [];
    const st = browser ? browser.getStatus() : { onlineBrokers: 0, connectingBrokers: 0, totalBrokers: 3 };
    const q = (this._srvSearch || "").trim().toLowerCase();
    const openOnly = !!this._srvOpenOnly;
    const rooms = allRooms.filter((r) => {
      if (openOnly && (r.locked || r.players >= r.max)) return false;
      if (q) {
        const hay = `${r.name || ""} ${r.host || ""} ${r.code || ""} ${r.weather || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (statusEl) {
      statusEl.textContent = st.onlineBrokers > 0
        ? `(${rooms.length}${rooms.length !== allRooms.length ? "/" + allRooms.length : ""} LIVE • ${st.onlineBrokers}/${st.totalBrokers} RELAYS)`
        : (st.connectingBrokers > 0 ? "(SCANNING...)" : "(RELAYS OFFLINE)");
    }
    if (rooms.length === 0) {
      const msg = allRooms.length > 0
        ? "No public worlds match your current filter. Clear the search or disable <b>OPEN ONLY</b>."
        : (st.connectingBrokers > 0 && st.onlineBrokers === 0
          ? "Connecting to online relays..."
          : "No public worlds online right now. Click <b>🌐 HOST PUBLIC</b> above to open one (up to 10 players)!");
      listEl.innerHTML = `<div class="sm-srv-empty">${msg}</div>`;
      return;
    }
    const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
    const fmtTime = (t) => {
      const hh = Math.floor(t || 0) % 24;
      const mm = Math.floor(((t || 0) - Math.floor(t || 0)) * 60);
      return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
    };
    const wxIcon = (w) => {
      const s = String(w || "clear").toLowerCase();
      if (s.includes("storm")) return "⛈";
      if (s.includes("rain")) return "🌧";
      if (s.includes("snow") || s.includes("blizz")) return "❄";
      if (s.includes("fog")) return "🌫";
      return "☀";
    };
    const myCode = (this.game && this.game.network && this.game.network.roomCode) || "";
    listEl.innerHTML = rooms.map((r) => {
      const maxP = Math.max(1, r.max || 10);
      const curP = Math.max(0, r.players || 0);
      const pct = Math.min(100, Math.round((curP / maxP) * 100));
      const isFull = curP >= maxP;
      const isMine = !!(myCode && myCode === r.code);
      const cardCls = isMine ? "is-mine" : (r.locked ? "is-locked" : (isFull ? "is-full" : ""));
      const dotCls = r.locked ? "locked" : (isFull ? "full" : "");
      const barCls = isFull ? "full" : (pct >= 75 ? "warn" : "");
      const statusTxt = isMine ? "YOUR WORLD" : (r.locked ? "LOCKED" : (isFull ? "FULL" : "OPEN"));
      const wx = String(r.weather || "CLEAR").toUpperCase();
      let actionHtml = `<button class="btn primary small" style="padding:5px 13px;" onclick="window.__GAME__.startMenu.joinPublicServer('${esc(r.code)}')">JOIN WORLD</button>`;
      if (isMine) actionHtml = `<span class="sm-srv-cap">✓ JOINED</span>`;
      else if (r.locked) actionHtml = `<button class="btn small" disabled>🔒 LOCKED</button>`;
      else if (isFull) actionHtml = `<button class="btn small" disabled>FULL</button>`;
      return `
        <div class="sm-srv-card ${cardCls}">
          <div class="sm-srv-card-head">
            <div class="sm-srv-title-wrap">
              <span class="sm-srv-dot ${dotCls}"></span>
              <div class="sm-srv-title" title="${esc(r.name)}">${esc(r.name)}</div>
            </div>
            <span class="sm-srv-code-chip">${esc(r.code)}</span>
          </div>
          <div class="sm-srv-meta-grid">
            <div class="sm-srv-stat">
              <span class="sm-srv-stat-k">HOST</span>
              <span class="sm-srv-stat-v">${esc(r.host || "Unknown")}</span>
            </div>
            <div class="sm-srv-stat">
              <span class="sm-srv-stat-k">OBLAST TIME</span>
              <span class="sm-srv-stat-v">${fmtTime(r.time)} ${wxIcon(wx)} ${esc(wx)}</span>
            </div>
            <div class="sm-srv-stat">
              <span class="sm-srv-stat-k">ACCESS</span>
              <span class="sm-srv-stat-v" style="color:${isMine ? "#38bdf8" : (r.locked ? "#facc15" : (isFull ? "#f87171" : "#4ade80"))};">${statusTxt}</span>
            </div>
          </div>
          <div class="sm-srv-card-foot">
            <div class="sm-srv-cap-wrap">
              <div class="sm-srv-cap-row">
                <span>PLAYERS</span>
                <span>${curP} / ${maxP}</span>
              </div>
              <div class="sm-srv-cap-bar"><div class="sm-srv-cap-fill ${barCls}" style="width:${pct}%;"></div></div>
            </div>
            ${actionHtml}
          </div>
        </div>`;
    }).join("");
  }

  _tick(nowMs) {
    if (!this.isOpen) { this._raf = null; return; }
    const dt = this._lastTickMs ? Math.min(0.05, Math.max(0.001, (nowMs - this._lastTickMs) * 0.001)) : 0.016;
    this._lastTickMs = nowMs;
    this.animT = nowMs * 0.001;

    // Live garage status caption
    const moodLbl = this._activeMood ? this._activeMood.badge : "ARCADE GARAGE";
    const captionEl = document.getElementById("sm-biome-caption");
    if (captionEl) {
      captionEl.textContent = this._isDeploying
        ? "IGNITION LOCKED // DEPLOYING TO OBLAST..."
        : `GARAGE BAY 04 // ${moodLbl} — ENGINE IDLING`;
    }

    // Smooth menu-only music fade-in / fade-out & Master Audio mute sync
    if (this._menuBgm) {
      const auRef = this.game && this.game.audio;
      const masterVol = auRef ? (auRef.muted ? 0 : (auRef.volume || 0.6)) : 0.6;
      const desiredVol = (this.isOpen && !this._menuMusicMuted && !this._isDeploying)
        ? (this._menuBgmTargetVol * masterVol)
        : 0;
      const rate = desiredVol < this._menuBgmVol ? 5.5 : 2.2;
      this._menuBgmVol += (desiredVol - this._menuBgmVol) * Math.min(1, dt * rate);
      if (this._menuBgmVol < 0.002 && desiredVol === 0) {
        this._menuBgmVol = 0;
        if (!this._menuBgm.paused) {
          try { this._menuBgm.pause(); } catch (_) {}
        }
      } else {
        try { this._menuBgm.volume = Math.max(0, Math.min(1, this._menuBgmVol)); } catch (_) {}
      }
    }

    if (this._stageReady && this._stageRenderer && this._stageScene && this._stageCamera) {
      // 1. Continuous Turntable Spin (car spins smoothly on turntable, kicks up on select & launch)
      const baseSpin = this._camPreset === "driver" ? 0.14 : 0.30;
      this._turntableSpinBoost *= Math.exp(-3.4 * dt);
      this._turntableAngle += (baseSpin + this._turntableSpinBoost) * dt;
      if (this._stageTurntable) {
        this._stageTurntable.rotation.y = this._turntableAngle;
      }

      // 2. Native Per-Wheel Suspension Drop-In & Spring-Damper Bounce Physics
      const omegaSq = this._suspOmegaSq || 110;
      const dampC = this._suspDamp || 8.8;
      const effRest = this._stageEffRest || 0.44;
      const maxTravel = this._stageMaxTravel || 0.34;
      const eqSuspY = (typeof this._stageEqSuspY === "number") ? this._stageEqSuspY : -0.26;

      if (this._dropY > 0) {
        // Airborne drop onto turntable — wheels hang at full droop!
        this._dropVel -= 15.5 * dt;
        this._dropY += this._dropVel * dt;
        if (this._dropY <= 0) {
          // Touchdown! Transfer impact momentum into real suspension springs + native thump SFX!
          this._dropY = 0;
          this._suspHeaveVel = Math.max(-2.6, this._dropVel * 0.85);
          this._pitchVel = 0.48;
          this._rollVel = -0.36;
          this._dropVel = 0;
          this._dropImpacted = true;
          const au = this.game && this.game.audio;
          if (au && au.started && !au.muted && typeof au.playSuspensionThump === "function") {
            const isHeavy = !!(this._stageSpec && (this._stageSpec.massKg > 3200 || this._stageSpec.isTracked));
            try { au.playSuspensionThump(0.72, isHeavy); } catch (_) {}
          }
        }
      } else {
        // Chassis oscillating on real vehicle spring/damper rates while tires stay planted
        const accH = -omegaSq * this._suspHeave - dampC * this._suspHeaveVel;
        this._suspHeaveVel += accH * dt;
        this._suspHeave += this._suspHeaveVel * dt;
        const maxComp = Math.max(0.08, maxTravel * 0.72);
        if (this._suspHeave < -maxComp) {
          this._suspHeave = -maxComp;
          if (this._suspHeaveVel < 0) this._suspHeaveVel *= -0.25;
        }
      }

      const kAng = omegaSq * 0.78;
      const cAng = dampC * 0.88;
      this._pitchVel += (-kAng * this._pitchBounce - cAng * this._pitchVel) * dt;
      this._pitchBounce += this._pitchVel * dt;
      this._rollVel += (-kAng * this._rollBounce - cAng * this._rollVel) * dt;
      this._rollBounce += this._rollVel * dt;

      // 3. Idle Engine Rumble + Select Blip + Launch Rev-Up Shudder, Squat & Backfire
      this._revLevel += (this._targetRevLevel - this._revLevel) * Math.min(1, dt * 6.5);
      this._selectRevPulse = (this._selectRevPulse || 0) * Math.exp(-4.6 * dt);
      if (this._selectRevPulse < 0.005) this._selectRevPulse = 0;
      const effRev = Math.min(1.0, Math.max(this._revLevel, this._selectRevPulse));

      const rumbleFreq = this._idleRumbleFreq * (1 + effRev * 2.4);
      const rumbleAmp = this._idleRumbleAmp * (1 + effRev * 3.2);
      const vibY = (Math.sin(this.animT * rumbleFreq) + 0.45 * Math.sin(this.animT * rumbleFreq * 2.13)) * rumbleAmp;
      const vibRoll = Math.sin(this.animT * (rumbleFreq * 0.52)) * (0.0042 + effRev * 0.020) + effRev * 0.036;
      const revSquatPitch = -effRev * 0.042;

      const totalHeave = this._suspHeave + vibY;
      const totalPitch = this._pitchBounce + revSquatPitch;
      const totalRoll = this._rollBounce + vibRoll;

      if (this._stageVehicle) {
        this._stageVehicle.position.y = this._dropY + totalHeave;
        this._stageVehicle.rotation.x = totalPitch;
        this._stageVehicle.rotation.z = totalRoll;
      }

      // Compute real live RPM for both native visuals & native bespoke engine audio!
      const engDef = this._stageSpec && KK.ENGINES
        ? KK.ENGINES[(this._stageVState && this._stageVState.engineId) || this._stageSpec.stockEngineId]
        : null;
      const idleRpm = (engDef && engDef.idleRpm) || 820;
      const redlineRpm = (engDef && engDef.redlineRpm) || 6000;
      const liveRpm = idleRpm + (redlineRpm * 0.90 - idleRpm) * effRev;

      // Drive the game's REAL bespoke 24+ engine synthesizer inside the garage!
      const au = this.game && this.game.audio;
      if (au && au.started && !au.muted && typeof au.updateEngine === "function" && engDef) {
        try {
          const isTwinTurbo = !!(this._stageVState && this._stageVState.upgrades && this._stageVState.upgrades.twinTurboKit);
          const isTracked = !!(this._stageSpec && this._stageSpec.isTracked);
          const maxBoost = engDef.stockTurbo ? (engDef.stockBoostPsi || 12) : (isTwinTurbo ? 18 : 0);
          const liveBoost = maxBoost * Math.max(0, effRev - 0.12);
          const liveThrottle = effRev > 0.06 ? Math.min(1.0, 0.25 + effRev * 0.75) : 0.0;
          au.updateEngine(
            liveRpm,
            liveThrottle,
            liveBoost,
            engDef,
            true,
            false,
            "clear",
            isTwinTurbo,
            isTracked,
            0,
            dt,
            {
              vehicleId: (this._stageSpec && this._stageSpec.id) || this.selectedVehicleId || "uaz452",
              inPlane: false,
              inCockpitCam: false,
              envEcho: 0.62,
              distToCar: 3.0,
              coolantTemp: 84,
              egtTemp: 340 + effRev * 260,
              brakeHeat: 0,
              braking: false,
              atLimiter: effRev > 0.92,
              misfire: false
            }
          );
        } catch (_) {}
      }

      // Update native per-wheel suspension travel, struts, control arms, headlights & launch backfire!
      if (this._stageRig && this._stageRig.updateVisuals && this._stageWheelOffsets) {
        const specW = this._stageSpec && Array.isArray(this._stageSpec.wheels) ? this._stageSpec.wheels : null;
        const wLen = this._stageWheelOffsets.length;
        const minSusp = -effRest;
        const maxSusp = Math.min(-0.04, -effRest + maxTravel);
        for (let wi = 0; wi < wLen; wi++) {
          if (this._dropY > 0.015) {
            // Full wheel droop while dropping in the air
            const droopFrac = Math.min(1, this._dropY / 0.25);
            this._stageWheelOffsets[wi] = eqSuspY + (minSusp - eqSuspY) * droopFrac;
          } else {
            // Keep tire firmly planted on turntable deck while chassis compresses, pitches & rolls!
            const wx = (specW && specW[wi]) ? specW[wi].x : 0;
            const wz = (specW && specW[wi]) ? specW[wi].z : 0;
            const cornerDisp = totalHeave - totalPitch * wz + totalRoll * wx;
            this._stageWheelOffsets[wi] = Math.max(minSusp, Math.min(maxSusp, eqSuspY - cornerDisp));
          }
        }
        try {
          this._stageRig.updateVisuals(dt, {
            rideHeight: this._stageRideHeight || 0,
            wheelOffsets: this._stageWheelOffsets,
            engineRunning: true,
            rpm: liveRpm,
            steerAngle: (this._stageSpec && this._stageSpec.isTracked) ? 0 : 0.22,
            headlights: true,
            backfire: effRev > 0.60 && (Math.sin(this.animT * 38) > 0.2),
            dirtLevel: 0,
            snowLevel: 0,
            parts: this._stageVState && this._stageVState.parts,
            health: this._stageVState && this._stageVState.health,
            tiresHP: this._stageVState && this._stageVState.tiresHP,
            blownTires: this._stageVState && this._stageVState.blownTires
          });
        } catch (_) {}
      }

      // 4. Exhaust Puffs (gentle idle wisps, energetic bursts when launching)
      this._exhaustCd -= dt;
      const spawnInterval = this._revLevel > 0.15 ? 0.055 : 0.28;
      if (this._exhaustCd <= 0 && this._stageTurntable && this._exhaustPuffs.length) {
        this._exhaustCd = spawnInterval;
        const p = this._exhaustPuffs.find((x) => x.life <= 0);
        if (p) {
          const wp = this._exhaustSpawnPos.clone().applyMatrix4(this._stageTurntable.matrixWorld);
          p.mesh.position.copy(wp);
          p.mesh.scale.setScalar(0.55 + this._revLevel * 0.55);
          p.mesh.visible = true;
          p.life = 1.0;
          p.maxLife = 0.75 + Math.random() * 0.45;
          const outDir = this._tmpOutDir || new THREE.Vector3(0, 0, -1);
          const upAxis = this._tmpUpAxis || new THREE.Vector3(0, 1, 0);
          outDir.set(0, 0, -1).applyAxisAngle(upAxis, this._turntableAngle);
          const spd = 0.65 + this._revLevel * 2.4;
          p.vx = outDir.x * spd + (Math.random() - 0.5) * 0.25;
          p.vy = 0.45 + Math.random() * 0.35 + this._revLevel * 0.65;
          p.vz = outDir.z * spd + (Math.random() - 0.5) * 0.25;
        }
      }
      for (const p of this._exhaustPuffs) {
        if (p.life <= 0) continue;
        p.life -= dt / p.maxLife;
        if (p.life <= 0) {
          p.mesh.visible = false;
          continue;
        }
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        const grow = 1 + (1 - p.life) * 2.1;
        p.mesh.scale.setScalar(grow * (0.6 + this._revLevel * 0.35));
        p.mat.opacity = Math.sin(p.life * Math.PI) * (0.16 + this._revLevel * 0.22);
      }

      // 5. Camera Framing + Mouse Parallax + Select/Launch Punch (turntable spins the car; camera stays framed on car + avatar!)
      const stageOnlyNow = !!(this.overlay && this.overlay.classList.contains("sm-stage-only"));
      if (stageOnlyNow !== this._lastStageOnly) {
        this._lastStageOnly = stageOnlyNow;
        this._applyStageViewOffset();
      }
      this._camPunch *= Math.exp(-5.5 * dt);

      const lerp = 0.095;
      this._orbitYaw += (this._targetYaw - this._orbitYaw) * lerp;
      this._orbitPitch += (this._targetPitch - this._orbitPitch) * lerp;
      this._orbitDist += (this._targetDist - this._orbitDist) * lerp;
      this._curLookTarget.lerp(this._lookTarget, lerp);

      // Subtle dynamic FOV punch on select & launch rev
      const targetFov = 36 + this._camPunch * 3.0 - this._revLevel * 3.6;
      if (Math.abs(this._stageCamera.fov - targetFov) > 0.05) {
        this._stageCamera.fov += (targetFov - this._stageCamera.fov) * 0.16;
        this._stageCamera.updateProjectionMatrix();
      }

      const parYaw = this._stageDragging ? 0 : this._mouseNX * 0.055;
      const parPitch = this._stageDragging ? 0 : this._mouseNY * 0.03;
      const yaw = this._orbitYaw + parYaw;
      const pitch = Math.max(0.04, Math.min(1.16, this._orbitPitch + parPitch));
      const dist = Math.max(2.3, this._orbitDist - this._revLevel * 0.65);

      const cx = this._curLookTarget.x + Math.sin(yaw) * Math.cos(pitch) * dist;
      const cy = this._curLookTarget.y + Math.sin(pitch) * dist;
      const cz = this._curLookTarget.z + Math.cos(yaw) * Math.cos(pitch) * dist;
      this._stageCamera.position.set(cx, cy, cz);
      this._stageCamera.lookAt(this._curLookTarget);

      // 6. Reactive 3D Driver Animation (waves/salutes/dances on car pick & launch!)
      if (this._driverEmoteTimer > 0) {
        this._driverEmoteTimer = Math.max(0, this._driverEmoteTimer - dt);
        if (this._driverEmoteTimer <= 0) this._driverEmote = null;
      }
      if (this._stageAvatar && this._stageAvatar.userData && this._stageAvatar.userData.animate) {
        try {
          const pose = (this.activeTab === "character") ? (this._charPreviewPose || "idle") : "idle";
          if (this._driverEmote) {
            this._stageAvatar.userData.animate(0, false, false, false, false, null, { dt, emote: this._driverEmote, emoteTimer: this._driverEmoteTimer });
          } else if (pose === "sprint") {
            this._charWalkP = (this._charWalkP || 0) + dt * 11.5;
            this._stageAvatar.userData.animate(this._charWalkP, true, false, false, true, null, { dt });
          } else if (pose === "wave") {
            this._stageAvatar.userData.animate(0, false, false, false, false, null, { dt, emote: "wave", emoteTimer: 1 });
          } else {
            this._stageAvatar.userData.animate(0, false, false, false, false, null, { dt });
          }
        } catch (_) {
          this._driverEmote = null;
          this._driverEmoteTimer = 0;
        }
      }

      // 7. Garage Dust Motes + Overhead Light Cones Pulse
      if (this._stageParticles) {
        this._stageParticles.rotation.y = this.animT * 0.025;
        this._stageParticles.position.y = Math.sin(this.animT * 0.5) * 0.18;
      }
      if (this._stageConeMat) {
        this._stageConeMat.opacity = 0.048 + Math.sin(this.animT * 2.2) * 0.008 + this._revLevel * 0.045;
      }
      if (this._stageOverheadLight) {
        this._stageOverheadLight.intensity = 1.55 + this._revLevel * 0.95 + this._camPunch * 0.45;
      }

      // 8. Smooth Class-Colored Stage Mood Lerping (Lights, Neon Strips, Rings & Fog)
      if (this._moodCurPrimary && this._moodTargetPrimary) {
        const mLerp = Math.min(1, dt * 4.2);
        this._moodCurPrimary.lerp(this._moodTargetPrimary, mLerp);
        this._moodCurSecondary.lerp(this._moodTargetSecondary, mLerp);

        for (const m of this._moodPrimaryMats) m.color.copy(this._moodCurPrimary);
        for (const m of this._moodSecondaryMats) m.color.copy(this._moodCurSecondary);
        if (this._stageRimLight) this._stageRimLight.color.copy(this._moodCurPrimary);
        if (this._stageAccentLight) {
          this._stageAccentLight.color.copy(this._moodCurSecondary);
          this._stageAccentLight.intensity = 1.35 + this._revLevel * 1.1;
        }
        if (this._stageBackBounce) this._stageBackBounce.color.copy(this._moodCurPrimary);
        if (this._stageFog && this._moodTargetFog) {
          this._stageFog.color.lerp(this._moodTargetFog, mLerp * 0.7);
          this._stageScene.background.copy(this._stageFog.color);
        }
      }

      this._stageRenderer.render(this._stageScene, this._stageCamera);
    } else {
      // Graceful 2D fallback if WebGL is unavailable
      this._drawBackdrop();
    }

    this._raf = requestAnimationFrame((t) => this._tick(t));
  }

  _drawBackdrop() {
    const ctx = this.ctx, cv = this.canvas;
    if (!ctx || !cv) return;
    const W = cv.width, H = cv.height;
    const grad = ctx.createRadialGradient(W * 0.65, H * 0.45, 40, W * 0.5, H * 0.5, Math.max(W, H) * 0.8);
    grad.addColorStop(0, "#102030");
    grad.addColorStop(1, "#05090e");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }
};
