// ============================================================================
// js/live_trailer.js — KRASNO-KAMENKA OBLAST v30.12 LIVE TRAILER
// Standalone, easily editable 3D cinematic trailer powered live by Three.js,
// AI choreography, weather, rich procedural audio, and floating-origin streaming.
//
// EDITING GUIDE:
//   - Tweak global timing (like shutterCutSec: 1.05) in KK.LIVE_TRAILER_CONFIG.
//   - Reorder, trim, or customize any shot inside KK.LIVE_TRAILER_CONFIG.scenes.
//   - Trigger anytime from console:  window.__GAME__.liveTrailer.start()
//   - Trigger from Start Menu:       Golden "▶ LIVE TRAILER" button
//   - Controls while playing:        [SPACE / ESC] Skip  |  [→] Next Scene
// ============================================================================
window.KK = window.KK || {};

KK.LIVE_TRAILER_CONFIG = {
  versionLabel: "v30.12 ONLINE",
  titleTop: "WELCOME TO",
  titleMain: "KRASNO-KAMENKA OBLAST",
  titleSub: "v30.12 ONLINE  •  200 × 200 KM  •  100% PROCEDURAL WEBGL",
  shutterCutSec: 1.05,  // Contemplative black pause between scenes so each moment breathes!
  letterboxHeight: "9vh",

  // 3-Act Cinematic Trailer Playlist (10 Scenes)
  scenes: [
    {
      id: "gp_startline_flyby",
      duration: 6.8,
      shutterCode: "06:55 // ZOLOTOY GP STARTING GRID",
      kicker: "ACT I // MACHINE & SPEED",
      title: "STARTING GRID",
      sub: "GT-R  •  GR-GT  •  DAGGER ADDER VX-1 GTS",
      timeOfDay: 6.9,
      weather: "clear",
      fov: 40
    },
    {
      id: "gp_apex_drift",
      duration: 7.4,
      shutterCode: "06:56 // COPSE APEX",
      kicker: "ACT I // 120HZ DRIVETRAIN PHYSICS",
      title: "GRIP VS. OVERSTEER",
      sub: "AWD PRECISION IN THE LEAD  •  RWD POWER-SLIDES BEHIND",
      timeOfDay: 6.95,
      weather: "clear",
      fov: 44
    },
    {
      id: "an225_jet_wipe",
      duration: 7.4,
      shutterCode: "16:40 // STRATOSPHERE DECK",
      kicker: "ACT I // HEAVY AVIATION",
      title: "TITANS OF THE SKY",
      sub: 'KRASNO-225 "MECHTA" & K-34 ESCORT',
      timeOfDay: 16.65,
      weather: "overcast",
      fov: 50,
      customWipeOut: true // Surprise 2nd K-34 whizzes past the lens for a natural wipe to black!
    },
    {
      id: "twin_boats_storm",
      duration: 7.0,
      shutterCode: "18:25 // SAVANNA STRAIT",
      kicker: "ACT I // HIGH SEAS CONVOY",
      title: "INTO THE SQUALL",
      sub: "SERNA ARMORED BARGE & PATROL INTERCEPTOR • OCEAN MEGA-BRIDGE",
      timeOfDay: 18.4,
      weather: "storm",
      fov: 52
    },
    {
      id: "kneeling_mecha_fog",
      duration: 8.0,
      shutterCode: "05:35 // SW SAVANNA BLUFF",
      kicker: "ACT II // SCALE & MYSTERY",
      title: "THE FORGOTTEN COLOSSUS",
      sub: "EINHEIT-02 • COASTAL FOG • MONUMENTAL ARCHIPELAGO LORE",
      timeOfDay: 5.58,
      weather: "fog",
      fov: 35,
      jCutHorn: true // Booming war-horn starts BEFORE the picture fades in, then gets a distant answer!
    },
    {
      id: "zolotoy_city",
      duration: 7.0,
      shutterCode: "19:35 // ZOLOTOY MEGA-CITY",
      kicker: "ACT II // METROPOLIS",
      title: "NEON MIRAGE",
      sub: "828M BURJ MAHIBA • ARTICULATED METRO • LIVE AI TRAFFIC",
      timeOfDay: 19.6,
      weather: "clear",
      fov: 58,
      powerOutageExit: true // Heavy industrial breaker-trip power-down into dark Siberian night!
    },
    {
      id: "taiga_cryptid",
      duration: 7.2,
      shutterCode: "01:45 // KRASNAYA TAIGA",
      kicker: "ACT II // THE UNKNOWN",
      title: "SOMETHING IN THE PINES",
      sub: "KLAXON STALKER • DEEP SIBERIAN NIGHT • CRYPTID HORROR",
      timeOfDay: 1.75,
      weather: "fog",
      fov: 48
    },
    {
      id: "mi8_hq_pass",
      duration: 6.4,
      shutterCode: "08:25 // KAMENKA-CENTRAL HQ",
      kicker: "ACT III // MORNING PATROL",
      title: "HQ AIRSPACE",
      sub: "MIL-8 TRANSPORT HELICOPTER • RUST BASIN SECTOR",
      timeOfDay: 8.4,
      weather: "clear",
      fov: 48
    },
    {
      id: "mecha_dance_stinger",
      duration: 7.0,
      shutterCode: "08:30 // RUST BASIN EAST GATE",
      kicker: "ACT III // KRASNO-DIVISION",
      title: "MORALE PROTOCOL",
      sub: 'KRASNO-01 "CHASOVOY" • 42M SOVIET MECHA',
      timeOfDay: 8.5,
      weather: "clear",
      fov: 52
    },
    {
      id: "frontier_title",
      duration: 7.8,
      shutterCode: "06:30 // KRASNO-KAMENKA OBLAST",
      kicker: "ACT III // OPEN-WORLD SANDBOX",
      title: "THE FRONTIER AWAITS",
      sub: "200 × 200 KM ARCHIPELAGO • ZERO EXTERNAL ASSETS • ONLINE",
      timeOfDay: 6.5,
      weather: "clear",
      fov: 58,
      isTitleDrop: true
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
    this._scenePrepared = false;
    this._jCutFired = false;
    this._actors = [];
    this._sceneState = {};
    this._snapshot = null;
    this._hiddenWorldObjs = [];
    this._audioEchoSnap = null;
    this._activeTrailerNodes = [];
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

    if (g.weather) g.weather.autoCycle = false;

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
      this._dom.root.classList.remove("lt-open");
      this._dom.root.classList.add("hidden");
      this._dom.titleCard.classList.remove("visible");
      this._dom.shutter.classList.remove("active");
    }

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
  // COMPLETE SCENE ISOLATION (Zero stray tentacles, photobombing mechas, beacons!)
  // --------------------------------------------------------------------------
  _isolateWorldEntities() {
    this._hiddenWorldObjs = [];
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
      this._hiddenWorldObjs.push([child, child.visible]);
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
    if (g.wpBeacon) g.wpBeacon.visible = false;
    if (g._tutArrow) g._tutArrow.visible = false;
  }

  _hideSpritesOn(obj) {
    if (!obj || !obj.traverse) return;
    obj.traverse((child) => {
      if (child.isSprite) {
        this._hiddenWorldObjs.push([child, child.visible]);
        child.visible = false;
      }
    });
  }

  _restoreWorldEntities() {
    for (let i = 0; i < this._hiddenWorldObjs.length; i++) {
      const [obj, wasVis] = this._hiddenWorldObjs[i];
      if (obj) obj.visible = wasVis;
    }
    this._hiddenWorldObjs = [];
  }

  // --------------------------------------------------------------------------
  // RICH PROCEDURAL AUDIO + BULLETPROOF CLEANUP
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
  }

  _stopCustomTrailerNodes() {
    for (let i = 0; i < this._activeTrailerNodes.length; i++) {
      const n = this._activeTrailerNodes[i];
      try { if (n.stop) n.stop(); } catch (_) {}
      try { if (n.disconnect) n.disconnect(); } catch (_) {}
    }
    this._activeTrailerNodes = [];
  }

  _silenceTrailerAudio(hardStop = false) {
    this._stopCustomTrailerNodes();
    const g = this.game;
    if (!g || !g.audio) return;
    const a = g.audio;
    try {
      if (a.updateEngine) {
        a.updateEngine(0, 0, 0, null, false, true, "clear", false, false, 0, 0.016, null);
      }
      if (a.updatePlaneEngine) {
        a.updatePlaneEngine(null, 0, 0.016);
      }
      if (a.updateBoatAudio) {
        a.updateBoatAudio(null, 0, false);
      }
      if (a.updateCityAmbience) {
        a.updateCityAmbience(0.016, 0.0);
      }
      if (a.updateMechaAmbience) {
        a.updateMechaAmbience(0.016, 0.0, 0.0, false, 0.0);
      }

      if (a.ctx) {
        const now = a.ctx.currentTime;
        const tc = hardStop ? 0.015 : 0.035;
        const continuousGains = [
          "engGain", "exhaustRaspGain", "clatterGain", "intakeGain", "gearWhineGain",
          "superchargerGain", "fanGain", "turboAirGain", "turboHumGain", "afterFanGain",
          "brakeSquealGain", "hornGain", "boatGain", "boatNoiseGain", "fogGain",
          "rainGain", "windGain", "riverGain", "envSubGain", "sandGain",
          "hurrWindGain", "hurrSubGain", "dreadGain", "shGain", "shStatGain",
          "cityGain", "cityAmbGain", "planeGain", "planeJetGain", "planePropGain", "planeAbGain",
          "_mechaHumGain", "_mechaServoGain", "_mechaGearGain",
          "_cityHumGain", "_cityTrafficGain", "_cityWindGain"
        ];
        for (let i = 0; i < continuousGains.length; i++) {
          const node = a[continuousGains[i]];
          if (node && node.gain) {
            if (hardStop && node.gain.cancelScheduledValues) node.gain.cancelScheduledValues(now);
            if (node.gain.setTargetAtTime) node.gain.setTargetAtTime(0.0, now, tc);
          }
        }
      }
    } catch (_) {}
  }

  // Continuous echoing racetrack ambient engine bed (eliminates dead silence between flybys!)
  _startRacetrackAmbience(duration = 7.4) {
    const g = this.game;
    if (!g || !g.audio || !g.audio.ctx || g.audio.muted) return;
    try {
      const ctx = g.audio.ctx;
      const now = ctx.currentTime;
      const dest = g.audio.master || ctx.destination;

      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 540;

      const gn = ctx.createGain();
      gn.gain.setValueAtTime(0.001, now);
      gn.gain.linearRampToValueAtTime(0.095, now + 0.55);
      gn.gain.setValueAtTime(0.090, now + Math.max(0.8, duration - 0.7));
      gn.gain.exponentialRampToValueAtTime(0.0008, now + duration);

      lp.connect(gn);
      gn.connect(dest);

      // Warm distant multi-car exhaust hum echoing across the GP circuit grandstands
      [92, 138, 184].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 1 ? "triangle" : "sawtooth";
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.linearRampToValueAtTime(f * 1.14, now + duration * 0.55);
        osc.frequency.linearRampToValueAtTime(f * 0.96, now + duration);
        osc.connect(lp);
        osc.start(now);
        osc.stop(now + duration + 0.05);
        this._activeTrailerNodes.push(osc);
      });
      this._activeTrailerNodes.push(gn);
    } catch (_) {}
  }

  // Loud, unmistakable industrial switchgear CLACK + heavy grid power-down whine!
  _playPowerOutageSfx() {
    const g = this.game;
    if (!g || !g.audio || !g.audio.ctx || g.audio.muted) return;
    try {
      const ctx = g.audio.ctx;
      const now = ctx.currentTime;
      const dest = g.audio.master || ctx.destination;

      // 1. Heavy metallic breaker SNAP / CLACK
      const snapBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.09), ctx.sampleRate);
      const sd = snapBuf.getChannelData(0);
      for (let i = 0; i < sd.length; i++) {
        sd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.014));
      }
      const snap = ctx.createBufferSource();
      snap.buffer = snapBuf;
      const snapBP = ctx.createBiquadFilter();
      snapBP.type = "bandpass"; snapBP.frequency.value = 1150; snapBP.Q.value = 1.1;
      const snapG = ctx.createGain();
      snapG.gain.value = 0.58;
      snap.connect(snapBP); snapBP.connect(snapG); snapG.connect(dest);
      snap.start(now);

      // 2. Heavy transformer / grid power-down groan sweeping 320Hz -> 24Hz
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(1850, now);
      lp.frequency.exponentialRampToValueAtTime(85, now + 0.82);

      const gn = ctx.createGain();
      gn.gain.setValueAtTime(0.42, now);
      gn.gain.exponentialRampToValueAtTime(0.18, now + 0.38);
      gn.gain.exponentialRampToValueAtTime(0.0008, now + 0.88);
      lp.connect(gn); gn.connect(dest);

      [320, 160, 80].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 2 ? "sine" : "sawtooth";
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(22, f * 0.11), now + 0.85);
        osc.connect(lp);
        osc.start(now);
        osc.stop(now + 0.90);
        this._activeTrailerNodes.push(osc);
      });
      this._activeTrailerNodes.push(snap, gn);
    } catch (_) {}
  }

  // Distinct, wide-reach, intimidating outdoor Doppler pass-by per engine architecture!
  //   "v6_tt" -> GT-R: High-rev twin-turbo V6 howl + shrill turbo compressor spool
  //   "v8_tt" -> GR-GT: Deep cross-plane V8 bark & throaty bass growl
  //   "v10"   -> Viper: Raw screaming 8.4L V10 odd-harmonic wail!
  _playCarDopplerPass(engineType, panDir = 1, { withTireScreech = false, duration = 2.85, volume = 0.36 } = {}) {
    const g = this.game;
    if (!g || !g.audio || !g.audio.ctx || g.audio.muted) return;
    try {
      const ctx = g.audio.ctx;
      const now = ctx.currentTime;
      const dest = g.audio.master || ctx.destination;

      const peakT = duration * 0.44; // Long intimidating approach build -> thunderous pass -> echoing tail!
      const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      const outGain = ctx.createGain();
      outGain.gain.setValueAtTime(0.018, now); // Audible immediately from afar!
      outGain.gain.exponentialRampToValueAtTime(volume, now + peakT);
      outGain.gain.exponentialRampToValueAtTime(volume * 0.28, now + duration * 0.78);
      outGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      if (panner) {
        panner.pan.setValueAtTime(-0.85 * panDir, now);
        panner.pan.linearRampToValueAtTime(0.85 * panDir, now + duration * 0.88);
        outGain.connect(panner);
        panner.connect(dest);
      } else {
        outGain.connect(dest);
      }

      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(780, now);
      lp.frequency.exponentialRampToValueAtTime(engineType === "v10" ? 5200 : (engineType === "v6_tt" ? 4200 : 2800), now + peakT);
      lp.frequency.exponentialRampToValueAtTime(480, now + duration);
      lp.connect(outGain);

      const addVoice = (type, fStart, fPeak, fEnd, gainVal) => {
        const osc = ctx.createOscillator();
        const vg = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(fStart, now);
        osc.frequency.linearRampToValueAtTime(fPeak, now + peakT * 0.94);
        osc.frequency.exponentialRampToValueAtTime(fEnd, now + duration);
        vg.gain.value = gainVal;
        osc.connect(vg);
        vg.connect(lp);
        osc.start(now);
        osc.stop(now + duration + 0.05);
        this._activeTrailerNodes.push(osc, vg);
      };

      if (engineType === "v6_tt") {
        addVoice("sawtooth", 255, 295, 114, 0.58);
        addVoice("triangle", 510, 590, 228, 0.38);
        addVoice("sine",    2500, 3050, 1400, 0.16);
      } else if (engineType === "v8_tt") {
        addVoice("sawtooth", 136, 158, 64, 0.74);
        addVoice("square",   204, 237, 96, 0.30);
        addVoice("sawtooth", 272, 316, 128, 0.38);
      } else {
        addVoice("sawtooth", 182, 212, 84, 0.55);
        addVoice("sawtooth", 455, 530, 210, 0.48);
        addVoice("triangle", 728, 848, 336, 0.26);
      }

      if (withTireScreech) {
        const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(1650, now);
        bp.frequency.linearRampToValueAtTime(1250, now + duration);
        bp.Q.value = 5.5;
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.001, now);
        sg.gain.linearRampToValueAtTime(0.11, now + peakT);
        sg.gain.exponentialRampToValueAtTime(0.0008, now + duration);
        src.connect(bp); bp.connect(sg); sg.connect(outGain);
        src.start(now);
        this._activeTrailerNodes.push(src, sg);
      }

      this._activeTrailerNodes.push(outGain);
    } catch (_) {}
  }

  // Loud, unmistakable lightning crack + chest-shaking rolling thunderstorm rumble!
  _playThunderRumble() {
    const g = this.game;
    if (!g || !g.audio || !g.audio.ctx || g.audio.muted) return;
    try {
      const ctx = g.audio.ctx;
      const now = ctx.currentTime;
      const dest = g.audio.master || ctx.destination;

      // 1. Sharp overhead lightning CRACK
      const crackDur = 0.32;
      const cBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * crackDur), ctx.sampleRate);
      const cd = cBuf.getChannelData(0);
      for (let i = 0; i < cd.length; i++) {
        cd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.055));
      }
      const crack = ctx.createBufferSource();
      crack.buffer = cBuf;
      const cBP = ctx.createBiquadFilter();
      cBP.type = "bandpass"; cBP.frequency.value = 1150; cBP.Q.value = 0.7;
      const cG = ctx.createGain();
      cG.gain.value = 0.85;
      crack.connect(cBP); cBP.connect(cG); cG.connect(dest);
      crack.start(now);

      // 2. Deep booming sub-bass thunder impact
      const subOsc = ctx.createOscillator();
      const subG = ctx.createGain();
      subOsc.type = "sine";
      subOsc.frequency.setValueAtTime(72, now);
      subOsc.frequency.exponentialRampToValueAtTime(28, now + 1.4);
      subG.gain.setValueAtTime(0.001, now);
      subG.gain.linearRampToValueAtTime(0.55, now + 0.05);
      subG.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
      subOsc.connect(subG); subG.connect(dest);
      subOsc.start(now); subOsc.stop(now + 1.65);

      // 3. Long rolling storm thunder surges cutting cleanly through the rain & boat motor
      const dur = 3.5;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

      const src = ctx.createBufferSource();
      src.buffer = buf;

      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(680, now);
      lp.frequency.exponentialRampToValueAtTime(125, now + dur);

      const gn = ctx.createGain();
      gn.gain.setValueAtTime(0.001, now);
      gn.gain.linearRampToValueAtTime(0.92, now + 0.06);
      gn.gain.exponentialRampToValueAtTime(0.45, now + 0.65);
      gn.gain.linearRampToValueAtTime(0.72, now + 1.15); // Secondary rolling surge!
      gn.gain.exponentialRampToValueAtTime(0.28, now + 2.1);
      gn.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      src.connect(lp); lp.connect(gn); gn.connect(dest);
      src.start(now);
      this._activeTrailerNodes.push(crack, subOsc, src, gn);
    } catch (_) {}
  }

  // Distant muffled answering mecha war-horn echoing from miles away across the fog!
  _playDistantAnswerHorn() {
    const g = this.game;
    if (!g || !g.audio || !g.audio.ctx || g.audio.muted) return;
    try {
      const ctx = g.audio.ctx;
      const now = ctx.currentTime;
      const dest = g.audio.master || ctx.destination;

      const dur = 3.6;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 340; // Heavy fog air-absorption!

      const gn = ctx.createGain();
      gn.gain.setValueAtTime(0.001, now);
      gn.gain.linearRampToValueAtTime(0.16, now + 0.65);
      gn.gain.setValueAtTime(0.15, now + 2.1);
      gn.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      lp.connect(gn);
      gn.connect(dest);

      [48.99, 73.42, 98.0].forEach((freq) => {
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq * 1.01, now);
        osc.frequency.linearRampToValueAtTime(freq * 0.96, now + dur);
        osc.connect(lp);
        osc.start(now);
        osc.stop(now + dur + 0.05);
        this._activeTrailerNodes.push(osc);
      });
      this._activeTrailerNodes.push(gn);
    } catch (_) {}
  }

  // Loud, chest-shaking fighter jet afterburner rumble + Doppler scream for the K-34 lens wipe!
  _playJetLensWipeSfx() {
    const g = this.game;
    if (!g || !g.audio || !g.audio.ctx || g.audio.muted) return;
    try {
      const ctx = g.audio.ctx;
      const now = ctx.currentTime;
      const dest = g.audio.master || ctx.destination;

      const dur = 1.65;

      // 1. Massive deep afterburner broadband roar (lowpass sweep!)
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const data = buf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < data.length; i++) {
        // Warm brown-ish rumble noise for heavy jet thrust weight
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.14 * white) / 1.14;
        data[i] = white * 0.45 + lastOut * 2.2;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(220, now);
      lp.frequency.exponentialRampToValueAtTime(1850, now + 0.62);
      lp.frequency.exponentialRampToValueAtTime(140, now + dur);

      const roarG = ctx.createGain();
      roarG.gain.setValueAtTime(0.01, now);
      roarG.gain.exponentialRampToValueAtTime(0.78, now + 0.60);
      roarG.gain.exponentialRampToValueAtTime(0.001, now + dur);

      src.connect(lp); lp.connect(roarG); roarG.connect(dest);
      src.start(now);

      // 2. Chest-filling sub-bass jet turbine rumble
      const subOsc = ctx.createOscillator();
      const subG = ctx.createGain();
      subOsc.type = "sawtooth";
      subOsc.frequency.setValueAtTime(68, now);
      subOsc.frequency.linearRampToValueAtTime(118, now + 0.58);
      subOsc.frequency.exponentialRampToValueAtTime(36, now + dur);

      const subLP = ctx.createBiquadFilter();
      subLP.type = "lowpass"; subLP.frequency.value = 180;

      subG.gain.setValueAtTime(0.005, now);
      subG.gain.linearRampToValueAtTime(0.55, now + 0.58);
      subG.gain.exponentialRampToValueAtTime(0.001, now + dur);

      subOsc.connect(subLP); subLP.connect(subG); subG.connect(dest);
      subOsc.start(now); subOsc.stop(now + dur + 0.05);

      // 3. Sharp supersonic Doppler turbine whine cutting past the lens
      const whine = ctx.createOscillator();
      const whineG = ctx.createGain();
      whine.type = "triangle";
      whine.frequency.setValueAtTime(980, now);
      whine.frequency.linearRampToValueAtTime(1120, now + 0.52);
      whine.frequency.exponentialRampToValueAtTime(240, now + dur);
      whineG.gain.setValueAtTime(0.001, now);
      whineG.gain.linearRampToValueAtTime(0.14, now + 0.55);
      whineG.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      whine.connect(whineG); whineG.connect(dest);
      whine.start(now); whine.stop(now + dur + 0.05);

      this._activeTrailerNodes.push(src, roarG, subOsc, subG, whine, whineG);
    } catch (_) {}
  }

  // Deep cinematic bass swell for the grand title drop!
  _playFinaleBassSwell() {
    const g = this.game;
    if (!g || !g.audio || !g.audio.ctx || g.audio.muted) return;
    try {
      const ctx = g.audio.ctx;
      const now = ctx.currentTime;
      const dest = g.audio.master || ctx.destination;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const gn = ctx.createGain();

      osc1.type = "sawtooth"; osc1.frequency.value = 55.0;
      osc2.type = "triangle"; osc2.frequency.value = 110.0;
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(160, now);
      lp.frequency.exponentialRampToValueAtTime(720, now + 2.4);
      lp.frequency.exponentialRampToValueAtTime(190, now + 6.8);

      gn.gain.setValueAtTime(0.001, now);
      gn.gain.linearRampToValueAtTime(0.16, now + 1.8);
      gn.gain.setValueAtTime(0.16, now + 4.8);
      gn.gain.exponentialRampToValueAtTime(0.0008, now + 7.2);

      osc1.connect(lp); osc2.connect(lp);
      lp.connect(gn); gn.connect(dest);
      osc1.start(now); osc2.start(now);
      osc1.stop(now + 7.3); osc2.stop(now + 7.3);
      this._activeTrailerNodes.push(osc1, osc2, gn);
    } catch (_) {}
  }

  _playShutterSfx() {
    const g = this.game;
    if (!g || !g.audio || !g.audio.ctx || g.audio.muted) return;
    try {
      const ctx = g.audio.ctx;
      if (ctx.state === "suspended") ctx.resume();
      const now = ctx.currentTime;
      const dest = g.audio.master || ctx.destination;

      const osc = ctx.createOscillator();
      const subG = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(60, now);
      osc.frequency.exponentialRampToValueAtTime(26, now + 0.30);
      subG.gain.setValueAtTime(0.001, now);
      subG.gain.linearRampToValueAtTime(0.22, now + 0.015);
      subG.gain.exponentialRampToValueAtTime(0.0008, now + 0.34);
      osc.connect(subG); subG.connect(dest);
      osc.start(now); osc.stop(now + 0.36);

      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.035), ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.007));
      }
      const click = ctx.createBufferSource();
      click.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass"; bp.frequency.value = 1850; bp.Q.value = 1.4;
      const clickG = ctx.createGain();
      clickG.gain.value = 0.14;
      click.connect(bp); bp.connect(clickG); clickG.connect(dest);
      click.start(now);
    } catch (_) {}
  }

  _playCityAccent(kind) {
    const g = this.game;
    if (!g || !g.audio || !g.audio.ctx || g.audio.muted) return;
    try {
      const ctx = g.audio.ctx;
      const now = ctx.currentTime;
      const dest = g.audio.master || ctx.destination;

      if (kind === "tram_bell") {
        [0, 0.22].forEach((off, idx) => {
          const osc = ctx.createOscillator();
          const gn = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.value = idx === 0 ? 880 : 1174.66;
          gn.gain.setValueAtTime(0.001, now + off);
          gn.gain.linearRampToValueAtTime(0.085, now + off + 0.015);
          gn.gain.exponentialRampToValueAtTime(0.0008, now + off + 0.75);
          osc.connect(gn); gn.connect(dest);
          osc.start(now + off); osc.stop(now + off + 0.8);
        });
      } else if (kind === "distant_horn") {
        [370, 466].forEach((freq) => {
          const osc = ctx.createOscillator();
          const lp = ctx.createBiquadFilter();
          const gn = ctx.createGain();
          osc.type = "sawtooth"; osc.frequency.value = freq;
          lp.type = "lowpass"; lp.frequency.value = 950;
          gn.gain.setValueAtTime(0.001, now);
          gn.gain.linearRampToValueAtTime(0.035, now + 0.04);
          gn.gain.setValueAtTime(0.032, now + 0.28);
          gn.gain.exponentialRampToValueAtTime(0.0008, now + 0.55);
          osc.connect(lp); lp.connect(gn); gn.connect(dest);
          osc.start(now); osc.stop(now + 0.58);
        });
      } else if (kind === "skyline_pad") {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const gn = ctx.createGain();
        osc1.type = "sawtooth"; osc1.frequency.value = 73.42;
        osc2.type = "triangle"; osc2.frequency.value = 110.0;
        lp.type = "lowpass"; lp.frequency.value = 420;
        gn.gain.setValueAtTime(0.001, now);
        gn.gain.linearRampToValueAtTime(0.070, now + 1.2);
        gn.gain.setValueAtTime(0.070, now + 5.0);
        gn.gain.exponentialRampToValueAtTime(0.0008, now + 6.7);
        osc1.connect(lp); osc2.connect(lp);
        lp.connect(gn); gn.connect(dest);
        osc1.start(now); osc2.start(now);
        osc1.stop(now + 6.8); osc2.stop(now + 6.8);
        this._activeTrailerNodes.push(osc1, osc2, gn);
      }
    } catch (_) {}
  }

  // --------------------------------------------------------------------------
  // MAIN FRAME UPDATE (Contemplative 1.05s shutter + Audio J-Cuts!)
  // --------------------------------------------------------------------------
  update(dt) {
    if (!this.active) return;
    const scenes = KK.LIVE_TRAILER_CONFIG.scenes;
    const sc = scenes[this._sceneIdx];
    if (!sc) { this.stop(); return; }

    this._timer += dt;
    const cutSec = KK.LIVE_TRAILER_CONFIG.shutterCutSec || 1.05;

    if (this._phase === "shutter") {
      if (!this._scenePrepared && this._timer >= 0.18) {
        this._scenePrepared = true;
        this._prepareSceneBehindCurtain(sc);
        this._renderSceneFrame(sc, 0, 0.016, true);
        return;
      }

      // AUDIO J-CUT: Fire EINHEIT-02's booming war-horn 0.45s BEFORE the fog scene fades in!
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
          this._dom.shutter.classList.remove("snap");
          this._dom.shutter.classList.remove("active");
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

    if (this._dom && t > sc.duration - 0.65) {
      this._dom.lowerThird.classList.remove("visible");
    }

    // Sync heavy breaker-trip CLACK & grid power-down to an INSTANT sharp blackout!
    if (sc.powerOutageExit && !this._sceneState._powerCut && t >= sc.duration - 0.06) {
      this._sceneState._powerCut = true;
      this._silenceTrailerAudio(false);
      this._playPowerOutageSfx();
      if (this._dom) {
        this._dom.shutter.classList.add("snap");
        this._dom.shutter.classList.add("active");
      }
    }

    if (t >= sc.duration) {
      this._advanceScene();
    }
  }

  // --------------------------------------------------------------------------
  // SCENE TRANSITIONS & STAGED SETUP
  // --------------------------------------------------------------------------
  _advanceScene() {
    const prevSc = KK.LIVE_TRAILER_CONFIG.scenes[this._sceneIdx];
    this._silenceTrailerAudio(false);
    this._setExhaustEchoBoost(false);
    this._sceneIdx++;
    const scenes = KK.LIVE_TRAILER_CONFIG.scenes;
    if (this._sceneIdx >= scenes.length) {
      this.stop();
      return;
    }

    if (!(prevSc && (prevSc.customWipeOut || prevSc.powerOutageExit))) {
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
      g.camera.far = (sc.id === "an225_jet_wipe" || sc.id === "frontier_title") ? 14000 : 6500;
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
      try {
        g.scene.remove(obj);
        if (g._disposeObject3D) g._disposeObject3D(obj);
      } catch (_) {}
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
    return { rig, vState, wheelRot: 0 };
  }

  _animateCarVisuals(carObj, dt, { speedKmh, rpm, steerAngle, roll, bounceY, throttle = 1, brake = 0 }) {
    if (!carObj || !carObj.rig || !carObj.rig.updateVisuals) return;
    carObj.wheelRot += dt * (speedKmh * 0.72);
    const s = carObj.wheelRot;
    const baseOff = -0.18 + bounceY;
    const rollOff = roll * 0.95;
    carObj.rig.updateVisuals(dt, {
      rideHeight: 0.34,
      hoodOpen: false,
      xrayActive: false,
      engineRunning: true,
      speedKmh,
      rpm,
      throttle,
      brake,
      steerAngle,
      headlightsOn: true,
      wheelSpins: [s, s, s, s],
      wheelOffsets: [
        baseOff - rollOff,
        baseOff + rollOff,
        baseOff - rollOff * 0.85,
        baseOff + rollOff * 0.85
      ]
    });
  }

  _setupScene(sc) {
    const g = this.game;
    const seaL = KK.SEA_LEVEL || -32;

    // ------------------------------------------------------------------------
    // SCENE 1: MAESTRO STARTING-LINE FLYBY (LOOKING DOWN-TRACK SO SPAWN IS OFF-SCREEN!)
    // ------------------------------------------------------------------------
    if (sc.id === "gp_startline_flyby") {
      const cx = -61800, cz = 63600;
      const startPt = new THREE.Vector3(cx - 701, 0, cz + 172);
      const midPt   = new THREE.Vector3(cx - 722, 0, cz - 10);
      const endPt   = new THREE.Vector3(cx - 750, 0, cz - 280);
      this._anchorWorld(midPt.x, midPt.z, false);

      const dir = new THREE.Vector3().subVectors(endPt, startPt).normalize();
      const yaw = Math.atan2(dir.x, dir.z);
      const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));

      // Cars blast from BEHIND the camera (totally invisible spawn!) forward past the starting line at 105–116 m/s!
      const cars = [
        { ...this._buildTrailerCar("gtr_r35",  "#1d4ed8"), launchT: 0.95, laneOff: -2.4, speed: 108, engType: "v6_tt", fired: false },
        { ...this._buildTrailerCar("gr_gt",    "#f8fafc"), launchT: 2.45, laneOff:  2.2, speed: 104, engType: "v8_tt", fired: false },
        { ...this._buildTrailerCar("adder_vx", "#dc2626"), launchT: 3.95, laneOff: -0.2, speed: 115, engType: "v10",   fired: false }
      ];
      // Keep all 3 cars visible=true from frame 0 (parked off-camera behind the tripod) so WebGL
      // compiles their shaders behind the black curtain — ZERO half-second stutter when they blast past!
      cars.forEach((c) => { c.rig.root.visible = true; });

      this._sceneState = { startPt, midPt, dir, right, yaw, cars };
      return;
    }

    // ------------------------------------------------------------------------
    // SCENE 2: COPSE APEX — GT-R GRIPS LEAD, GR-GT & VIPER DRIFT (TRACKSIDE DOPPLER!)
    // ------------------------------------------------------------------------
    if (sc.id === "gp_apex_drift") {
      const cx = -61800, cz = 63600;
      const ctrlPts = [
        new THREE.Vector3(cx - 743, 0, cz - 217),
        new THREE.Vector3(cx - 757, 0, cz - 333),
        new THREE.Vector3(cx - 746, 0, cz - 400),
        new THREE.Vector3(cx - 680, 0, cz - 449),
        new THREE.Vector3(cx - 572, 0, cz - 480),
        new THREE.Vector3(cx - 443, 0, cz - 489)
      ];
      const curve = new THREE.CatmullRomCurve3(ctrlPts, false, "centripetal", 0.5);
      const apexPt = curve.getPointAt(0.46);
      this._anchorWorld(apexPt.x, apexPt.z, false);

      const cars = [
        { ...this._buildTrailerCar("gtr_r35",  "#1d4ed8"), uOffset: 0.16, driftMult: 0.18, laneOff: -1.4, engType: "v6_tt", smoothYaw: null, passFired: false },
        { ...this._buildTrailerCar("gr_gt",    "#f8fafc"), uOffset: 0.08, driftMult: 1.55, laneOff:  1.2, engType: "v8_tt", smoothYaw: null, passFired: false },
        { ...this._buildTrailerCar("adder_vx", "#dc2626"), uOffset: 0.00, driftMult: 1.95, laneOff:  2.2, engType: "v10",   smoothYaw: null, passFired: false }
      ];

      this._sceneState = { curve, apexPt, cars };
      return;
    }

    // ------------------------------------------------------------------------
    // SCENE 3: AN-225 + SINGLE K-34 ESCORT -> SURPRISE 2ND K-34 LENS WIPE!
    // ------------------------------------------------------------------------
    if (sc.id === "an225_jet_wipe") {
      const gx = -22000, gz = 18000, gy = 335;
      this._anchorWorld(gx, gz, true);

      const an225 = g.planes && g.planes._buildAircraftMesh ? g.planes._buildAircraftMesh("an225") : null;
      const escL  = g.planes && g.planes._buildAircraftMesh ? g.planes._buildAircraftMesh("su34")  : null;
      const escR  = g.planes && g.planes._buildAircraftMesh ? g.planes._buildAircraftMesh("su34")  : null;

      const prepInFlight = (mesh, enableAfterburner) => {
        if (!mesh) return;
        const ud = mesh.userData || {};
        if (ud.gearGroup) ud.gearGroup.visible = false;
        if (Array.isArray(ud.gearLegs)) ud.gearLegs.forEach((lg) => { if (lg) lg.visible = false; });
        if (Array.isArray(ud.afterburners)) {
          ud.afterburners.forEach((ab) => { if (ab) ab.visible = !!enableAfterburner; });
        }
        this._addActor(mesh);
      };

      prepInFlight(an225, false);
      prepInFlight(escL, true);
      prepInFlight(escR, true);
      // 2nd K-34 starts hidden until it surprises everyone by whizzing past the lens!
      if (escR) escR.visible = false;

      const fakePlane = {
        spec: (KK.PLANES && KK.PLANES.su34) || { id: "su34", jet: true, military: true },
        throttle: 0.92,
        afterburner: true,
        speedKmh: 780,
        engineRunning: true,
        altitude: gy
      };

      this._sceneState = { gx, gz, gy, an225, escL, escR, fakePlane, firedWipeSfx: false };
      return;
    }

    // ------------------------------------------------------------------------
    // SCENE 4: TWO BOATS IN REAL THUNDERSTORM (NO WHITE FLASHBANG!)
    // ------------------------------------------------------------------------
    if (sc.id === "twin_boats_storm") {
      const mb = KK.MEGA_BRIDGE || { midX: -45000, midZ: 40350 };
      const gx = mb.midX + 105, gz = mb.midZ - 95;
      this._anchorWorld(gx, gz, false);

      // Force full thunderstorm clouds & slanted rain immediately!
      if (g.weather) {
        g.weather.stormEnergy = 1.0;
        g.weather.rainIntensity = 1.0;
        g.weather.cloudCover = 1.0;
        g.weather.cloudDarkness = 0.95;
      }

      const b1 = (g.boats && g.boats._buildBoatMesh) ? g.boats._buildBoatMesh("serna") : null;
      const b2 = (g.boats && g.boats._buildBoatMesh) ? g.boats._buildBoatMesh("patrol") : null;
      const bargeMesh = b1 ? (b1.grp || b1.root || b1) : null;
      const patrolMesh = b2 ? (b2.grp || b2.root || b2) : null;

      const deckTank = this._buildTrailerCar("t72", "#3f4f38");
      if (bargeMesh) this._addActor(bargeMesh);
      if (patrolMesh) this._addActor(patrolMesh);

      // Build a thick, unmistakable glowing 3D forked lightning bolt (real cylinders — always visible in WebGL!)
      const boltGroup = new THREE.Group();
      const matBoltCore = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const matBoltGlow = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.48 });
      const addBoltSeg = (ax, ay, az, bx, by, bz, r) => {
        const vA = new THREE.Vector3(ax, ay, az);
        const vB = new THREE.Vector3(bx, by, bz);
        const segDir = new THREE.Vector3().subVectors(vB, vA);
        const len = segDir.length();
        const mid = new THREE.Vector3().addVectors(vA, vB).multiplyScalar(0.5);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), segDir.clone().normalize());

        const core = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.7, r, len, 6), matBoltCore);
        core.position.copy(mid); core.quaternion.copy(q);
        boltGroup.add(core);

        const glow = new THREE.Mesh(new THREE.CylinderGeometry(r * 2.1, r * 2.4, len, 6), matBoltGlow);
        glow.position.copy(mid); glow.quaternion.copy(q);
        boltGroup.add(glow);
      };
      // Jagged main bolt + 3 dramatic branches dropping from the storm deck to the sea
      addBoltSeg(  0, 310,  0, -24, 240,  10, 2.2);
      addBoltSeg(-24, 240, 10,  18, 175,  -8, 2.0);
      addBoltSeg( 18, 175, -8, -16, 105,  12, 1.8);
      addBoltSeg(-16, 105, 12,  10,  42,  -4, 1.5);
      addBoltSeg( 10,  42, -4,  -6,   0,   0, 1.2);
      // Forked branches
      addBoltSeg(-24, 240, 10, -68, 185,  26, 1.1);
      addBoltSeg( 18, 175, -8,  62, 118, -22, 1.0);
      addBoltSeg(-16, 105, 12, -52,  58,  28, 0.9);
      boltGroup.visible = false;
      this._addActor(boltGroup);

      const fakeBoat = {
        id: "serna",
        spec: (KK.BOATS && KK.BOATS.serna) || { id: "serna", maxSpeed: 28 },
        speedKmh: 50,
        throttle: 0.92,
        anchored: false
      };

      this._sceneState = {
        gx, gz, seaL, bargeMesh, patrolMesh, deckTank, boltGroup,
        fakeBoat, bridgeX: mb.midX, bridgeZ: mb.midZ,
        thunder1: false, thunder2: false
      };
      return;
    }

    // ------------------------------------------------------------------------
    // SCENE 5: SECOND MECHA ("EINHEIT-02") IN FOG + DISTANT ANSWERING HORN!
    // ------------------------------------------------------------------------
    if (sc.id === "kneeling_mecha_fog") {
      const m2 = (g.savannaMechas && Array.isArray(g.savannaMechas.mechas))
        ? g.savannaMechas.mechas.find((m) => m && (m.id === "einheit_02" || m.dormantStyle === "slump"))
        : null;
      const mx = m2 ? m2.gx : -52000;
      const mz = m2 ? m2.gz : 66000;
      this._anchorWorld(mx, mz, false);

      if (m2 && m2.root) {
        m2.root.visible = true;
        this._hideSpritesOn(m2.root);
        if (g.savannaMechas.update) {
          g.savannaMechas.update(0.016, mx, mz, null, null, null, null, null, null, null, null);
        }
        for (const m of g.savannaMechas.mechas) {
          if (m && m.root) m.root.visible = (m === m2);
        }
      }

      const baseH = g.world.getTerrainInfo(mx, mz, false).height;
      this._sceneState = { m2, mx, mz, baseH, yaw: m2 ? m2.yaw : -1.15, answeredHorn: false };
      return;
    }

    // ------------------------------------------------------------------------
    // SCENE 6: ZOLOTOY MEGA-CITY & 828M BURJ MAHIBA
    // ------------------------------------------------------------------------
    if (sc.id === "zolotoy_city") {
      const zc = KK.ZOLOTOY_CITY || { cx: -68000, cz: 61000 };
      this._anchorWorld(zc.cx, zc.cz, false);
      const baseH = g.world.getTerrainInfo(zc.cx, zc.cz, false).height;
      this._sceneState = { cx: zc.cx, cz: zc.cz, baseH, startedPad: false, playedBell: false, playedHorn: false };
      return;
    }

    // ------------------------------------------------------------------------
    // SCENE 7: KLAXON STALKER IN SIBERIAN TAIGA AT NIGHT
    // ------------------------------------------------------------------------
    if (sc.id === "taiga_cryptid") {
      const gx = -540, gz = -480;
      this._anchorWorld(gx, gz, false);

      const truck = this._buildTrailerCar("uaz452", "#4d5d42");
      const truckGx = gx - 16, truckGz = gz + 20;
      const truckGy = g.world.getTerrainInfo(truckGx, truckGz, false).height;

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

      this._sceneState = { gx, gz, truck, truckGx, truckGy, truckGz, spot, spotTarget, sh, burst1: false, burst2: false };
      return;
    }

    // ------------------------------------------------------------------------
    // SCENE 8: MIL-8 HELICOPTER LOW PASS OVER HQ (WITH STOIC STANDING KRASNO-01!)
    // ------------------------------------------------------------------------
    if (sc.id === "mi8_hq_pass") {
      const hqGx = 40, hqGz = 20;
      this._anchorWorld(hqGx, hqGz, false);

      const mi8 = g.planes && g.planes._buildAircraftMesh ? g.planes._buildAircraftMesh("mi8") : null;
      if (mi8) this._addActor(mi8);

      // Show KRASNO-01 standing stoically on sentry duty at East Gate (NOT dancing yet!)
      const k1 = (g.savannaMechas && g.savannaMechas.getKrasnoMecha) ? g.savannaMechas.getKrasnoMecha("krasno_01") : null;
      if (k1) {
        if (k1.root) {
          k1.root.visible = true;
          this._hideSpritesOn(k1.root);
        }
        k1.gx = k1.homeX;
        k1.gz = k1.homeZ;
        k1.yaw = k1.homeYaw;
        k1.mode = "sentry";
        k1.danceEgg = null;
      }

      const baseH = g.world.getTerrainInfo(hqGx, hqGz, false).height;
      const fakeHeli = {
        spec: (KK.PLANES && KK.PLANES.mi8) || { id: "mi8", isHelicopter: true },
        throttle: 0.85,
        afterburner: false,
        speedKmh: 165,
        engineRunning: true,
        altitude: baseH + 34
      };

      this._sceneState = { hqGx, hqGz, baseH, mi8, k1, fakeHeli };
      return;
    }

    // ------------------------------------------------------------------------
    // SCENE 9: CHEEKY DANCING KRASNO-01 MECHA AT HQ EAST GATE!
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
        if (k1.root) {
          k1.root.visible = true;
          this._hideSpritesOn(k1.root);
        }
        k1.gx = mx;
        k1.gz = mz;
        k1.mode = "sentry";
        k1.yaw = Math.atan2(dancerGx - mx, dancerGz - mz);
        k1.danceEgg = {
          phase: "look",
          timer: 0.45,
          dancerX: dancerGx,
          dancerZ: dancerGz,
          linger: 6.0,
          lastKickHalf: -1,
          toasted: true
        };
      }

      const avatar = KK.VehicleBuilder.buildHumanAvatar("COURIER", 0x3a86ff, g.charProfile || null);
      this._addActor(avatar);

      this._sceneState = { k1, mx, mz, dancerGx, dancerGy, dancerGz, avatar, lastStompIdx: -1, playedServo: false };
      return;
    }

    // ------------------------------------------------------------------------
    // SCENE 10: GRAND FINALE — SUNLIT SIBERIAN FRONTIER PANORAMA & TITLE DROP
    // ------------------------------------------------------------------------
    if (sc.id === "frontier_title") {
      const gx = 120, gz = -180;
      this._anchorWorld(gx, gz, true);
      const baseH = g.world.getTerrainInfo(gx, gz, false).height;
      this._sceneState = { gx, gz, baseH };
    }
  }

  // --------------------------------------------------------------------------
  // PER-FRAME SCENE ANIMATION, RICH AUDIO & RENDER
  // --------------------------------------------------------------------------
  _renderSceneFrame(sc, t, dt, isWarmup = false) {
    const g = this.game;
    const s = this._sceneState;
    let focusGx = 0, focusGy = 10, focusGz = 0;
    let stormMods = { originX: g.world.originX, originZ: g.world.originZ };
    let camLerpSpeed = 5.5;
    let lockCameraDirect = false;
    let envAudioOpts = null;

    // ------------------------------------------------------------------------
    // SCENE 1: MAESTRO STARTING-LINE FLYBY (CARS BLAST FROM BEHIND CAMERA!)
    // ------------------------------------------------------------------------
    if (sc.id === "gp_startline_flyby" && s.cars) {
      if (!isWarmup && !s.startedTrackBed) {
        s.startedTrackBed = true;
        this._startRacetrackAmbience(sc.duration);
      }

      const p = t / sc.duration;
      // Subtle dynamic broadcast drift + air-buffet rumble shake when each 400 km/h beast rips past!
      let flybyShake = 0;
      for (let i = 0; i < s.cars.length; i++) {
        const c = s.cars[i];
        const age = t - c.launchT;
        const distAlong = -160 + age * c.speed;
        const cx = s.midPt.x + s.dir.x * distAlong + s.right.x * c.laneOff;
        const cz = s.midPt.z + s.dir.z * distAlong + s.right.z * c.laneOff;
        const cy = g.world.getTerrainInfo(cx, cz, false).height + 0.14;

        // Always keep visible=true (parked behind camera until launch) so GPU never stalls mid-shot!
        g.world.toLocal(cx, cy, cz, c.rig.root.position);
        const bounce = Math.sin(t * 26 + i * 2.1) * 0.018;
        c.rig.root.rotation.set(bounce * 0.4, s.yaw, 0);

        this._animateCarVisuals(c, dt, {
          speedKmh: c.speed * 3.6,
          rpm: 8200,
          steerAngle: 0,
          roll: 0,
          bounceY: bounce
        });

        // Proximity air-buffet shake as each car tears past the tripod (-20m..+15m)
        const prox = Math.max(0, 1 - Math.abs(distAlong + 12) / 36);
        flybyShake = Math.max(flybyShake, prox * prox);

        if (!isWarmup && !c.fired && distAlong > -155) {
          c.fired = true;
          this._playCarDopplerPass(c.engType, i % 2 === 0 ? 1 : -1, { duration: 2.75, volume: 0.36 });
        }
      }

      const shakeX = Math.sin(t * 58) * 0.14 * flybyShake;
      const shakeY = Math.cos(t * 67) * 0.11 * flybyShake;
      const camGx = s.midPt.x + s.right.x * (10.2 - p * 3.8) - s.dir.x * (18 - p * 8) + shakeX;
      const camGz = s.midPt.z + s.right.z * (10.2 - p * 3.8) - s.dir.z * (18 - p * 8);
      const camGy = g.world.getTerrainInfo(camGx, camGz, false).height + 4.8 - p * 1.6 + shakeY;
      const lookGx = s.midPt.x + s.dir.x * (44 + p * 24) - s.right.x * (1.2 - p * 2.4);
      const lookGz = s.midPt.z + s.dir.z * (44 + p * 24) - s.right.z * (1.2 - p * 2.4);
      const lookGy = g.world.getTerrainInfo(lookGx, lookGz, false).height + 1.1;

      g.world.toLocal(camGx, camGy, camGz, this._tmpCamPos);
      g.world.toLocal(lookGx, lookGy, lookGz, this._tmpLookAt);
      lockCameraDirect = true;

      focusGx = s.midPt.x; focusGy = camGy; focusGz = s.midPt.z;
      envAudioOpts = { weather: "clear", isNight: false, speedKmh: 25 };
    }

    // ------------------------------------------------------------------------
    // SCENE 2: COPSE APEX — AWD GT-R vs RWD GR-GT & VIPER (WIDE TRACKSIDE DOPPLER!)
    // ------------------------------------------------------------------------
    else if (sc.id === "gp_apex_drift" && s.cars && s.curve) {
      if (!isWarmup && !s.startedTrackBed) {
        s.startedTrackBed = true;
        this._startRacetrackAmbience(sc.duration);
      }

      const p = t / sc.duration;
      const baseU = Math.min(0.82, 0.08 + p * 0.72);
      let leadGx = s.apexPt.x, leadGy = 10, leadGz = s.apexPt.z;

      for (let i = 0; i < s.cars.length; i++) {
        const c = s.cars[i];
        const u = Math.max(0.01, Math.min(0.985, baseU + c.uOffset));
        const pos = s.curve.getPointAt(u);
        const tang = s.curve.getTangentAt(u);
        const tangAhead = s.curve.getTangentAt(Math.min(0.995, u + 0.04));

        const targetYaw = Math.atan2(tang.x, tang.z);
        const aheadYaw = Math.atan2(tangAhead.x, tangAhead.z);
        let dYaw = aheadYaw - targetYaw;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;

        if (c.smoothYaw === null) c.smoothYaw = targetYaw;
        let yawErr = targetYaw - c.smoothYaw;
        while (yawErr > Math.PI) yawErr -= Math.PI * 2;
        while (yawErr < -Math.PI) yawErr += Math.PI * 2;
        c.smoothYaw += yawErr * Math.min(1, dt * 8.5);

        const rightX = Math.cos(c.smoothYaw), rightZ = -Math.sin(c.smoothYaw);
        const vx = pos.x + rightX * c.laneOff;
        const vz = pos.z + rightZ * c.laneOff;
        const vy = g.world.getTerrainInfo(vx, vz, false).height + 0.14;

        const slipAngle = Math.max(-0.42, Math.min(0.42, dYaw * 2.1 * c.driftMult));
        const bodyRoll = Math.max(-0.075, Math.min(0.075, -dYaw * 0.75 * (i === 0 ? 0.6 : 1.15)));
        const counterSteer = i === 0 ? dYaw * 1.4 : -slipAngle * 0.85;
        const bounce = Math.sin(t * 18 + i * 1.7) * 0.022;

        g.world.toLocal(vx, vy, vz, c.rig.root.position);
        c.rig.root.rotation.set(0.018 + bounce * 0.3, c.smoothYaw + slipAngle, bodyRoll);

        this._animateCarVisuals(c, dt, {
          speedKmh: i === 0 ? 185 : 172,
          rpm: 7200 + (i > 0 ? 650 : 0),
          steerAngle: Math.max(-0.42, Math.min(0.42, counterSteer)),
          roll: bodyRoll,
          bounceY: bounce
        });

        // Cleanly staggered trackside Doppler + tire screech so all 3 engines (V6-TT, V8, V10) sing distinctly!
        const fireAtT = i === 0 ? 0.35 : (i === 1 ? 1.65 : 2.95);
        if (!isWarmup && !c.passFired && t >= fireAtT) {
          c.passFired = true;
          this._playCarDopplerPass(c.engType, 1, {
            withTireScreech: i > 0,
            duration: 3.15,
            volume: i === 2 ? 0.36 : 0.30
          });
        }

        if (!isWarmup && i > 0 && Math.abs(slipAngle) > 0.12 && g.particles && g.particles.emitFrostOrSand && Math.random() < 0.55) {
          g.particles.emitFrostOrSand(vx, vy + 0.25, vz, true, 1);
        }

        if (i === 1) { leadGx = vx; leadGy = vy; leadGz = vz; }
      }

      const camGx = s.apexPt.x - 18 + p * 6;
      const camGz = s.apexPt.z - 22 + p * 5;
      const camGy = g.world.getTerrainInfo(camGx, camGz, false).height + 2.35;
      g.world.toLocal(camGx, camGy, camGz, this._tmpCamPos);
      g.world.toLocal(leadGx, leadGy + 0.95, leadGz, this._tmpLookAt);
      camLerpSpeed = 6.5;

      focusGx = leadGx; focusGy = leadGy; focusGz = leadGz;
      envAudioOpts = { weather: "clear", isNight: false, speedKmh: 20 };
    }

    // ------------------------------------------------------------------------
    // SCENE 3: AN-225 + ONE K-34 ESCORT -> SURPRISE 2ND K-34 LENS WIPE!
    // ------------------------------------------------------------------------
    else if (sc.id === "an225_jet_wipe") {
      const speed = 74;
      const ax = s.gx;
      const az = s.gz - t * speed;
      const ay = s.gy + Math.sin(t * 0.55) * 1.8;
      const bank = Math.sin(t * 0.4) * 0.05;

      if (s.an225) {
        g.world.toLocal(ax, ay, az, s.an225.position);
        s.an225.rotation.set(0.02, Math.PI, bank);
      }

      // ONLY ONE K-34 escorting the An-225 on its left wingtip!
      if (s.escL) {
        g.world.toLocal(ax - 58, ay + 4 + Math.sin(t * 1.1) * 0.9, az + 14, s.escL.position);
        s.escL.rotation.set(0.01, Math.PI, bank + Math.sin(t * 1.1) * 0.05);
      }

      const p = t / sc.duration;
      const camX = ax + 48 + p * 38;
      const camY = ay + 18 - p * 6;
      const camZ = az - 88 + p * 110;
      g.world.toLocal(camX, camY, camZ, this._tmpCamPos);
      g.world.toLocal(ax + 6, ay + 2, az - 4, this._tmpLookAt);

      // Surprise 2nd K-34 rockets out of nowhere in the final 1.35s, whizzing past the formation & camera lens!
      if (s.escR) {
        const wipeStart = sc.duration - 1.35;
        if (t < wipeStart) {
          s.escR.visible = false;
        } else {
          s.escR.visible = true;
          const wp = Math.min(1.0, (t - wipeStart) / 1.15);
          if (!isWarmup && !s.firedWipeSfx && wp > 0.05) {
            s.firedWipeSfx = true;
            this._playJetLensWipeSfx();
          }
          // Streaks in fast from behind-left-high past the An-225 straight across the lens!
          const startX = ax - 140, startY = ay + 55, startZ = az + 180;
          const endX   = camX + 26, endY   = camY - 6,  endZ   = camZ - 36;
          const jx = startX + (endX - startX) * wp;
          const jy = startY + (endY - startY) * wp;
          const jz = startZ + (endZ - startZ) * wp;
          g.world.toLocal(jx, jy, jz, s.escR.position);
          s.escR.rotation.set(-0.14, Math.atan2(endX - startX, endZ - startZ), -1.15 * wp);

          if (wp > 0.86 && this._dom) {
            this._dom.shutter.classList.add("active");
          }
        }
      }

      if (!isWarmup && g.audio && g.audio.updatePlaneEngine && s.fakePlane) {
        g.audio.updatePlaneEngine(s.fakePlane, 0, dt);
      }

      camLerpSpeed = 5.0;
      focusGx = ax; focusGy = ay; focusGz = az;
      envAudioOpts = { weather: "overcast", isNight: false, altitude: ay, speedKmh: 620 };
    }

    // ------------------------------------------------------------------------
    // SCENE 4: TWO BOATS IN REAL THUNDERSTORM (VISIBLE SKY BOLTS + THUNDER!)
    // ------------------------------------------------------------------------
    else if (sc.id === "twin_boats_storm") {
      // Keep thunderstorm intensity maxed throughout the scene
      if (g.weather) {
        g.weather.stormEnergy = 1.0;
        g.weather.rainIntensity = 1.0;
      }

      const bx = s.gx - t * 10.5;
      const bz = s.gz + t * 8.5;
      const swell1 = Math.sin(t * 2.3) * 1.1;
      const by = s.seaL + 0.3 + swell1;
      const bPitch = Math.cos(t * 2.0) * 0.065;
      const bRoll = Math.sin(t * 1.7) * 0.085;

      if (s.bargeMesh) {
        g.world.toLocal(bx, by, bz, s.bargeMesh.position);
        s.bargeMesh.rotation.set(bPitch, -0.85, bRoll);
      }
      if (s.deckTank && s.deckTank.rig) {
        g.world.toLocal(bx, by + 1.85, bz, s.deckTank.rig.root.position);
        s.deckTank.rig.root.rotation.set(bPitch, -0.85, bRoll);
      }

      const px = bx - 22 - t * 3.8;
      const pz = bz + 16 + t * 2.6;
      const swell2 = Math.sin(t * 2.9 + 1.2) * 1.25;
      const py = s.seaL + 0.35 + swell2;
      if (s.patrolMesh) {
        g.world.toLocal(px, py, pz, s.patrolMesh.position);
        s.patrolMesh.rotation.set(Math.cos(t * 2.6) * 0.09, -0.82, Math.sin(t * 2.1) * 0.12);
      }

      const camX = bx + 38 - t * 2.4;
      const camZ = bz + 34 - t * 3.0;
      const camY = s.seaL + 16 + Math.sin(t * 1.3) * 1.2;
      const lookX = (bx + px + s.bridgeX) / 3;
      const lookY = s.seaL + 11;
      const lookZ = (bz + pz + s.bridgeZ) / 3;
      g.world.toLocal(camX, camY, camZ, this._tmpCamPos);
      g.world.toLocal(lookX, lookY, lookZ, this._tmpLookAt);

      // Position thick 3D forked lightning bolt squarely in the storm sky AHEAD of the camera!
      const bolt1On = (t > 1.75 && t < 1.98) || (t > 2.04 && t < 2.16);
      const bolt2On = (t > 4.55 && t < 4.78) || (t > 4.84 && t < 4.96);
      if (s.boltGroup) {
        s.boltGroup.visible = (!isWarmup && (bolt1On || bolt2On));
        if (s.boltGroup.visible) {
          const dx = lookX - camX, dz = lookZ - camZ;
          const dLen = Math.hypot(dx, dz) || 1;
          const nx = dx / dLen, nz = dz / dLen;
          const sideOff = bolt1On ? -65 : 75;
          const boltGx = camX + nx * 380 - nz * sideOff;
          const boltGz = camZ + nz * 380 + nx * sideOff;
          g.world.toLocal(boltGx, s.seaL - 5, boltGz, s.boltGroup.position);
          s.boltGroup.rotation.y = Math.atan2(camX - boltGx, camZ - boltGz);
        }
      }
      if (!isWarmup) {
        if (!s.thunder1 && t > 1.95) { s.thunder1 = true; this._playThunderRumble(); }
        if (!s.thunder2 && t > 4.75) { s.thunder2 = true; this._playThunderRumble(); }
        if (g.audio && g.audio.updateBoatAudio && s.fakeBoat) {
          g.audio.updateBoatAudio(s.fakeBoat, 0.92, false);
        }
      }

      focusGx = bx; focusGy = by + 6; focusGz = bz;
      envAudioOpts = { weather: "storm", isNight: false, speedKmh: 50, hurricaneIntensity: 0.85, seaDread: 0.35 };
    }

    // ------------------------------------------------------------------------
    // SCENE 5: EINHEIT-02 IN FOG + FARAWAY ANSWERING VICTORY HORN (1S OVERLAP!)
    // ------------------------------------------------------------------------
    else if (sc.id === "kneeling_mecha_fog") {
      const p = t / sc.duration;
      const viewAng = s.yaw + 0.42 + p * 0.16;
      const dist = 165 - p * 20;
      const camX = s.mx + Math.sin(viewAng) * dist;
      const camZ = s.mz + Math.cos(viewAng) * dist;
      const camGround = g.world.getTerrainInfo(camX, camZ, false).height;
      const camY = Math.max(camGround + 7.5, s.baseH + 14 + p * 6);

      // Distant answering horn starts right as the first war-horn finishes!
      if (!isWarmup && !s.answeredHorn && t > 3.75) {
        s.answeredHorn = true;
        this._playDistantAnswerHorn();
      }

      g.world.toLocal(camX, camY, camZ, this._tmpCamPos);
      g.world.toLocal(s.mx, s.baseH + 22, s.mz, this._tmpLookAt);
      camLerpSpeed = 3.0;

      focusGx = s.mx; focusGy = s.baseH + 18; focusGz = s.mz;
      envAudioOpts = { weather: "fog", isNight: true, speedKmh: 0, seaDread: 0.25 };
    }

    // ------------------------------------------------------------------------
    // SCENE 6: ZOLOTOY MEGA-CITY & 828M BURJ MAHIBA -> HEAVY BREAKER-TRIP CUT!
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
        g.world.updateZolotoyCity(dt, g.vehicle, (isWarmup || s._powerCut) ? null : g.audio, false, true, s.cx, s.cz, false);
      }

      if (!isWarmup && !s._powerCut) {
        if (g.audio && g.audio.updateCityAmbience) g.audio.updateCityAmbience(dt, 1.0);
        if (!s.startedPad && t > 0.05) { s.startedPad = true; this._playCityAccent("skyline_pad"); }
        if (!s.playedBell && t > 1.45) { s.playedBell = true; this._playCityAccent("tram_bell"); }
        if (!s.playedHorn && t > 3.90) { s.playedHorn = true; this._playCityAccent("distant_horn"); }
      }

      focusGx = s.cx; focusGy = s.baseH + 80; focusGz = s.cz;
      envAudioOpts = s._powerCut ? null : { weather: "clear", isNight: true, speedKmh: 45 };
    }

    // ------------------------------------------------------------------------
    // SCENE 7: KLAXON STALKER IN SIBERIAN TAIGA AT NIGHT
    // ------------------------------------------------------------------------
    else if (sc.id === "taiga_cryptid") {
      if (s.truck && s.truck.rig) {
        g.world.toLocal(s.truckGx, s.truckGy + 0.14, s.truckGz, s.truck.rig.root.position);
        s.truck.rig.root.rotation.set(0, 2.35, 0);
        this._animateCarVisuals(s.truck, dt, { speedKmh: 0, rpm: 780, steerAngle: 0, roll: 0, bounceY: 0, throttle: 0 });
      }
      if (s.spot && s.spotTarget) {
        g.world.toLocal(s.truckGx + 2, s.truckGy + 1.6, s.truckGz - 2, s.spot.position);
        g.world.toLocal(s.gx + 6, s.truckGy + 2.5, s.gz - 8, s.spotTarget.position);
      }

      const shGx = s.gx - 12 + t * 3.6;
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

      if (!isWarmup && g.audio && g.audio.playSirenHeadAnalogBurst) {
        if (!s.burst1 && t > 1.0) {
          s.burst1 = true;
          try { g.audio.playSirenHeadAnalogBurst("eas_header", 0.72, -0.2); } catch (_) {}
        }
        if (!s.burst2 && t > 3.6) {
          s.burst2 = true;
          try { g.audio.playSirenHeadAnalogBurst("ghost_voice", 0.78, 0.25); } catch (_) {}
        }
      }

      const camX = s.gx - 22 + t * 0.7;
      const camZ = s.gz + 16 - t * 0.5;
      const camY = g.world.getTerrainInfo(camX, camZ, false).height + 1.55;
      g.world.toLocal(camX, camY, camZ, this._tmpCamPos);
      g.world.toLocal(shGx, shGy + 5.8 + (t / sc.duration) * 5.2, shGz, this._tmpLookAt);

      focusGx = shGx; focusGy = shGy + 6; focusGz = shGz;
      envAudioOpts = { weather: "fog", isNight: true, threatNear: true, speedKmh: 0 };
    }

    // ------------------------------------------------------------------------
    // SCENE 8: MIL-8 HELICOPTER LOW PASS OVER HQ (STOIC STANDING KRASNO-01!)
    // ------------------------------------------------------------------------
    else if (sc.id === "mi8_hq_pass") {
      const p = t / sc.duration;
      // Mi-8 sweeps low from west over Kamenka-Central HQ directly toward standing KRASNO-01!
      const hx = -95 + p * 270;
      const hz = -30 + p * 95 + Math.sin(p * Math.PI) * 18;
      const hy = s.baseH + 34 - p * 8 + Math.sin(t * 1.4) * 1.1;
      const hYaw = Math.atan2(270, 95);

      if (s.mi8) {
        g.world.toLocal(hx, hy, hz, s.mi8.position);
        s.mi8.rotation.set(0.14, hYaw, -0.18 * Math.sin(p * Math.PI));
        const ud = s.mi8.userData || {};
        if (ud.mainRotor) ud.mainRotor.rotation.y += dt * 26.0;
        if (ud.tailRotor) ud.tailRotor.rotation.x += dt * 42.0;
      }

      // Keep KRASNO-01 standing stoically on guard (playerDancing = null -> NOT dancing!)
      if (g.savannaMechas && g.savannaMechas.update && s.k1) {
        s.k1.danceEgg = null;
        g.savannaMechas.update(dt, s.k1.homeX, s.k1.homeZ, null, null, null, null, null, null, null, null);
        for (const m of g.savannaMechas.mechas) {
          if (m && m.root) m.root.visible = (m === s.k1);
        }
      }

      if (!isWarmup && g.audio && g.audio.updatePlaneEngine && s.fakeHeli) {
        g.audio.updatePlaneEngine(s.fakeHeli, 0, dt);
      }

      const camX = s.hqGx + 18 - p * 12;
      const camZ = s.hqGz + 58 - p * 18;
      const camY = g.world.getTerrainInfo(camX, camZ, false).height + 5.5;
      g.world.toLocal(camX, camY, camZ, this._tmpCamPos);
      g.world.toLocal(hx, hy - 1.5, hz, this._tmpLookAt);
      camLerpSpeed = 6.0;

      focusGx = hx; focusGy = hy; focusGz = hz;
      envAudioOpts = { weather: "clear", isNight: false, altitude: hy, speedKmh: 165 };
    }

    // ------------------------------------------------------------------------
    // SCENE 9: CHEEKY DANCING KRASNO-01 MECHA AT HQ EAST GATE!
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
          null, g.particles, isWarmup ? null : g.audio, null, null, null, null,
          { gx: s.dancerGx, gz: s.dancerGz }
        );
        for (const m of g.savannaMechas.mechas) {
          if (m && m.root) m.root.visible = (m === s.k1);
        }
      }

      if (!isWarmup && g.audio && s.k1 && s.k1.danceEgg) {
        const de = s.k1.danceEgg;
        if (de.phase === "shrug" && !s.playedServo && g.audio.playMechaMetalThump) {
          s.playedServo = true;
          try { g.audio.playMechaMetalThump(0.75); } catch (_) {}
        }
        if (de.phase === "dance") {
          const stompIdx = Math.floor((de.timer * 4.4) / Math.PI);
          if (stompIdx !== s.lastStompIdx) {
            s.lastStompIdx = stompIdx;
            try {
              if (g.audio.playMechaFootstep) g.audio.playMechaFootstep(0.95, false);
              if (g.audio.playMechaMetalThump) g.audio.playMechaMetalThump(0.58);
            } catch (_) {}
          }
        }
      }

      const p = t / sc.duration;
      const camX = s.dancerGx + 16 + p * 8;
      const camZ = s.dancerGz + 20 - p * 12;
      const camY = s.dancerGy + 3.2 + p * 6.5;
      g.world.toLocal(camX, camY, camZ, this._tmpCamPos);
      g.world.toLocal((s.mx + s.dancerGx) * 0.5, s.dancerGy + 11.5, (s.mz + s.dancerGz) * 0.5, this._tmpLookAt);

      focusGx = s.mx; focusGy = s.dancerGy + 10; focusGz = s.mz;
      envAudioOpts = { weather: "clear", isNight: false, speedKmh: 0 };
    }

    // ------------------------------------------------------------------------
    // SCENE 10: GRAND FINALE — SUNLIT SIBERIAN FRONTIER PANORAMA & TITLE DROP
    // ------------------------------------------------------------------------
    else if (sc.id === "frontier_title") {
      const p = t / sc.duration;
      const camX = s.gx - 180 - p * 190;
      const camZ = s.gz + 240 + p * 170;
      const camY = s.baseH + 85 + p * 120;

      g.world.toLocal(camX, camY, camZ, this._tmpCamPos);
      g.world.toLocal(s.gx + 220, s.baseH + 22, s.gz - 180, this._tmpLookAt);

      focusGx = s.gx; focusGy = camY; focusGz = s.gz;
      envAudioOpts = { weather: "clear", isNight: false, altitude: camY, speedKmh: 160 };
    }

    // Camera positioning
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

    g.world.toLocal(focusGx, focusGy, focusGz, this._tmpFocusLocal);
    if (g.weather && g.weather.update) {
      g.weather.update(dt, this._tmpFocusLocal, isWarmup ? null : g.audio, stormMods);
    }
    if (!isWarmup && envAudioOpts && g.audio && g.audio.updateEnvironment) {
      try {
        g.audio.updateEnvironment(dt, Object.assign({
          underwater: false,
          altitude: focusGy,
          speedKmh: 0,
          weather: sc.weather || "clear",
          isNight: false,
          biomes: g.world.getBiomeWeights ? g.world.getBiomeWeights(focusGx, focusGz) : {},
          riverDist: 999,
          inSanctuary: false,
          threatNear: false,
          sandwormDist: 9999,
          sandwormActive: false,
          hurricaneIntensity: 0,
          inEye: false,
          seaDread: 0,
          hurricaneEffect: null
        }, envAudioOpts));
      } catch (_) {}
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
  // COMPLETE GAME HUD HIDING
  // --------------------------------------------------------------------------
  _hideGameHUD(hide, prevList = null) {
    const ids = [
      "hud-top", "mini-radar-wrap", "toast-banner", "achievement-banner",
      "context-prompt", "plane-controls-card", "boat-deck-bar", "xray-hud-panel",
      "work-progress-box", "chat-box", "hud-cargo-box", "hud-dash",
      "hud-foot-panel", "hud-helm", "hud-flight", "quick-controls-popover",
      "quick-controls-dock", "tutorial-box", "armor-viewer-banner",
      "armor-viewer-tooltip", "lwr-fcs-banner", "radar-hud-overlay",
      "shilka-radar-wrap", "aim-reticle", "combat-hitmarker"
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
        transition: opacity 0.55s ease, transform 0.55s ease;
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
        opacity: 0; transition: opacity 0.42s ease;
        will-change: opacity;
      }
      .lt-shutter.active { opacity: 1; transition: opacity 0.14s ease; }
      .lt-shutter.snap.active { opacity: 1; transition: opacity 0.03s linear; }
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
        transition: opacity 1.3s ease, transform 1.6s cubic-bezier(.22,1,.36,1);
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
        <div class="lt-live-pill"><span class="lt-live-dot"></span><span>LIVE TRAILER // 100% PROCEDURAL WEBGL</span></div>
        <div class="lt-top-right">
          <span class="lt-counter">01 / 10</span>
          <button class="lt-skip-btn" type="button">[SPACE] SKIP TRAILER</button>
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
