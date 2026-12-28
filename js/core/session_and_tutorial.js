// ============================================================================
// KRASNO-KAMENKA — TUTORIAL, SAVES, AVATAR & INFANTRY WEAPONS
// ============================================================================
window.KK = window.KK || {};

// In-memory private closure for Developer Access (never persisted to localStorage, non-writable gate)
(function () {
  let _armed = false;
  let _verified = false;
  try { localStorage.removeItem("kk_dev_verified_v1"); } catch (_) {}

  const gate = Object.freeze({
    isArmed: () => _armed || _verified,
    isVerified: () => _verified,
    unlockWithHash: (hashed, targetHash) => {
      if (!_armed || !hashed || !targetHash || hashed !== targetHash) return false;
      _verified = true;
      return true;
    },
    lock: () => {
      _verified = false;
      _armed = false;
    }
  });
  try {
    Object.defineProperty(window.KK, "_devGate", { value: gate, writable: false, configurable: false, enumerable: false });
  } catch (_) {
    window.KK._devGate = gate;
  }

  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && e.altKey && (e.code === "KeyK" || String(e.key || "").toLowerCase() === "k") && !e.repeat) {
      e.preventDefault();
      _armed = !_armed;
      const g = window.__GAME__;
      if (g) {
        if (g.startMenu && g.startMenu.isOpen) g.startMenu.renderTab();
        if (g.ui && g.ui.activeModal === "env") g.ui.renderEnvControls();
        if (g.ui && g.ui.toast) {
          g.ui.toast(_armed ? "🔑 Dev Access Console ARMED (open Identity tab or [O] Menu)." : "🔒 Dev Access Console hidden.");
        }
      }
    }
  });
})();

Object.assign(KK.Game.prototype, {
  // ==========================================================================
  // v18.3 UNDERTALE-STYLE DEV TUTORIAL SYSTEM (HQ <-> KAMENKA OUTPOST EAST)
  // ==========================================================================
  // _createTutorialArrow, _ensureTrackNavArrow & _updateTrackNavArrow moved to js/tracks/race_timer.js
  showTutorialDialog(lines, onDone = null) {
    this._tutQueue = Array.isArray(lines) ? lines.slice() : [String(lines)];
    this._tutOnDone = onDone;
    this._nextTutorialLine();
  },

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
        <div id="tutorial-obj" class="tut-obj" style="background:rgba(168,85,247,0.18);border-left:3px solid #ffbe0b;color:#e9d5ff;font-size:11px;font-weight:800;padding:4px 8px;margin-bottom:8px;border-radius:3px;">STEP 1/4: Drive to HQ Warehouse &amp; press [F]</div>
        <div id="tutorial-text" class="tut-text" style="font-size:13px;line-height:1.48;min-height:48px;color:#f1f5f9;white-space:pre-wrap;"></div>
        <div class="tut-footer" style="display:flex;justify-content:space-between;align-items:center;margin-top:9px;">
          <span class="tut-hint" style="font-size:10.5px;color:#94a3b8;">[ENTER] or NEXT</span>
          <button id="tut-next-btn" class="tut-next" style="background:#ffbe0b;color:#070a0f;border:none;border-radius:5px;font-family:monospace;font-weight:900;font-size:11.5px;padding:4px 11px;cursor:pointer;" onclick="window.__GAME__ && window.__GAME__.advanceTutorialDialog()">NEXT ▶</button>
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
  },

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
  },

  advanceTutorialDialog() {
    const txt = document.getElementById("tutorial-text");
    if (!txt) return;
    if (this._tutCharIdx < this._tutFullText.length) {
      this._tutCharIdx = this._tutFullText.length;
      txt.textContent = this._tutFullText;
    } else {
      this._nextTutorialLine();
    }
  },

  skipTutorial() {
    this.tutorialComplete = true;
    this.tutorialStep = 99;
    this._tutQueue = [];
    this._cancelBridgeIntro(true);
    if (this.vehicle) this.vehicle.tutorialSensitiveDmg = false;
    const box = document.getElementById("tutorial-box");
    if (box) { box.classList.add("hidden"); box.style.display = "none"; }
    if (this._tutArrow) this._tutArrow.visible = false;
    try { localStorage.setItem("kk_tutorial_skipped_v1", "1"); } catch (_) {}
    this._saveProgress(true);
    this.ui.toast("Tutorial skipped — all towns, contracts & dealerships unlocked!");
  },

  restartTutorial() {
    this.tutorialComplete = false;
    this.tutorialStep = 0;
    this._tutStarted = false;
    this._tutDmgTriggered = false;
    this._tutTipShown = false;
    this._tutBridgeDone = false;
    this._cancelBridgeIntro(true);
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
  },

  _completeTutorialStep4() {
    if (this.tutorialComplete || this.tutorialStep !== 4) return;
    this.tutorialComplete = true;
    this.tutorialStep = 99;
    if (this._tutArrow) this._tutArrow.visible = false;
    this._saveProgress(true);
    this.showTutorialDialog([
      "* HA! Survived a Klaxon Stalker on your VERY FIRST BRIDGE and still delivered on time?! Certified Krasno-Division courier right here. All 31 towns, ports, airstrips & dealerships are unlocked!",
      "* This archipelago is 200 × 200 km: Zolotoy City's neon megacity (our rich southern sponsor), Ostrov Tropika, Site-140, Ocean Ports (barges & hovercraft), Airstrips (jets & VTOLs), and Town Armories.",
      "* Pro tip: if a Klaxon Stalker or a Skinwalker ever chases you, haul tail back to the Rust Basin — our 3 Krasno mechas love target practice. Check [O] Options → Field Manual anytime.",
      "* Keep the rubber side down, watch out for Militsiya, and if Mt. Vulkan starts walking... yeah, don't stop for selfies. Good luck out there, comrade!"
    ], () => {
      if (this.liveTrailer && !this.liveTrailer.active) {
        this.liveTrailer.start({ fromStartMenu: false });
      }
    });
  },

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
  },

  resetContextualTips() {
    this.seenTutorialTips = {};
    this.tipsEnabled = true;
    this._saveProgress(false);
    if (this.ui) this.ui.toast("Contextual Field Tips reset — first-time tips will appear again!");
  },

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
    // Full tutorial protection: zero Militsiya wanted stars, no busts, full player HP until tutorial ends!
    if (this.wantedStars > 0) { this.wantedStars = 0; this.bustedTimer = 0; }
    if (this.playerHp !== undefined && this.playerHp < 100) this.playerHp = 100;
    if (this.vehicle && this.vehicle.vState && this.vehicle.vState.health) {
      if (this.vehicle.vState.health.body < 35) this.vehicle.vState.health.body = 35;
    }

    if (!this._tutStarted && (!this.startMenu || !this.startMenu.isOpen)) {
      this._tutStarted = true;
      this.tutorialStep = 1;
      if (this.vehicle) this.vehicle.tutorialSensitiveDmg = true;
      this.showTutorialDialog([
        "* Morning, courier. Welcome to Kamenka-Central HQ — built on Zolotoy coin, Soviet rebar, and three mechas that don't clock out.",
        "* Controls you'll actually need: [WASD] to drive, [SPACE] handbrake, [V] for 2H/4H/4L, [C] camera, [I] ignition, [F] to enter/exit/interact, and [Shift+F] to force-enter/exit when near other prompts.",
        "* Hit the HQ Cargo Warehouse marked by the yellow arrow and press [F] to pick up the run to Outpost East. Keep it smooth."
      ]);
    }
    if (this.tutorialStep === 2 && !this._tutTipShown && this.vehicle && Math.hypot(this.vehicle.pos.x, this.vehicle.pos.z) > 120) {
      this._tutTipShown = true;
      this.showTutorialDialog([
        "* [V] cycles 2H / 4H / 4L: 2H is 2WD for normal roads & speed, 4H locks 4WD for loose dirt/light mud, and 4L adds low gearing for heavy torque & slow control in deep mud or steep climbs — lock diffs with [2]/[3] before getting stuck.",
        "* Devil's Plank Bridge is straight ahead over the Krasnaya. Take it steady... wait. You hear that hum?"
      ]);
    }
    if (this.tutorialStep === 2 && !this._tutBridgeDone && !this._bridgeIntro && this.vehicle
      && this.vehicle.pos.x > 426 && this.vehicle.pos.x < 468 && Math.abs(this.vehicle.pos.z - 58) < 22) {
      this._startBridgeIntro();
    }
    if (this._bridgeIntro) {
      this._updateBridgeIntro(dt);
    }
    if (this.tutorialStep === 2 && this._tutBridgeDone && !this._bridgeIntro && !this._tutDmgTriggered && this.vehicle && this.vehicle.pos.x > 760) {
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
        if (objEl) {
          objEl.textContent = this._introEngineLocked
            ? "⚠ ENGINE STALLED! MASH [I] TO CRANK IGNITION!"
            : "STEP 2/4: Follow YELLOW GPS to Outpost East Warehouse";
        }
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
  },

  // ==========================================================================
  // v30.7 DEVIL'S PLANK BRIDGE CINEMATIC INTRO SET-PIECE
  //   Klaxon Stalker wades down The Great Krasnaya River -> acoustic engine
  //   stall (mash [I]!) -> KRASNO-01 rushes in from HQ -> Grad rocket salvo ->
  //   deep Soviet horn + open-palm "All Clear" wave -> retreats to HQ East Gate!
  // ==========================================================================
  _setBridgeIntroBanner(text) {
    let el = document.getElementById("bridge-intro-banner");
    if (!text) {
      if (el) el.style.display = "none";
      return;
    }
    if (!el) {
      el = document.createElement("div");
      el.id = "bridge-intro-banner";
      el.style.cssText = "position:fixed;top:18%;left:50%;transform:translateX(-50%);z-index:9998;background:rgba(120,12,18,0.92);border:2px solid #ff4d4d;border-radius:8px;padding:10px 22px;color:#fff;font-family:monospace;font-size:15px;font-weight:900;letter-spacing:0.8px;text-shadow:0 0 8px #ff2222;box-shadow:0 0 24px rgba(255,30,30,0.45);pointer-events:none;text-align:center;";
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.style.display = "block";
  },

  _startBridgeIntro() {
    this._tutBridgeDone = true;
    this._introEngineLocked = true;
    this._introCrankCount = 0;

    // Stall player's engine dramatically on Devil's Plank Bridge!
    if (this.vehicle) {
      this.vehicle.ignitionOn = false;
      this.vehicle.engineRunning = false;
      this.vehicle.rpm = 0;
      this.vehicle.vel.multiplyScalar(0.25);
    }
    if (this.audio) {
      if (this.audio.playCryptidSound) {
        this.audio.playCryptidSound("siren_sonic_blast");
        this.audio.playCryptidSound("sirenhead");
      }
    }
    this.cameraShake = Math.max(this.cameraShake || 0, 1.05);

    // Position Klaxon Stalker well out on the HIGH DRY EASTERN GROUND angled front-left — full 18.5m legs & body clearly visible!
    const sh = this.cryptids && this.cryptids.sirenhead;
    if (sh) {
      sh.introScripted = true;
      sh.gx = 556;
      sh.gz = -48;
      sh.gy = this.world.getTerrainInfo(sh.gx, sh.gz, false).height;
      sh.yaw = Math.atan2(440 - sh.gx, 58 - sh.gz);
      sh.state = "stalk";
      sh.phase = 0;
    }

    // Ensure KRASNO-01 starts back at HQ (NOT already at the bridge — it will rush in!)
    const k1 = this.savannaMechas && this.savannaMechas.getKrasnoMecha && this.savannaMechas.getKrasnoMecha("krasno_01");
    if (k1) {
      k1.gx = k1.homeX;
      k1.gz = k1.homeZ;
      k1.yaw = 1.44;
      k1.introState = null;
    }

    this._bridgeIntro = {
      phase: "stall",
      t: 0,
      salvoFired: false,
      recoilTriggered: false,
      hornPlayed: false
    };

    this._setBridgeIntroBanner("⚠ ACOUSTIC STALL! IGNITION DEAD — MASH [I] TO CRANK!");
    this.showTutorialDialog([
      "* HOLD UP — FRONT-LEFT ACROSS THE RIVER!",
      "* Klaxon Stalker on the far bank! That siren killed your spark — MASH [I] AND TURN IT OVER!"
    ]);
  },

  _updateBridgeIntro(dt) {
    const bi = this._bridgeIntro;
    if (!bi) return;
    bi.t += dt;

    const sh = this.cryptids && this.cryptids.sirenhead;
    const k1 = this.savannaMechas && this.savannaMechas.getKrasnoMecha && this.savannaMechas.getKrasnoMecha("krasno_01");
    const px = this.vehicle ? this.vehicle.pos.x : 440;
    const pz = this.vehicle ? this.vehicle.pos.z : 58;

    // Keep truck stalled & braking gently while locked so player doesn't roll off the bridge
    if (this._introEngineLocked && this.vehicle) {
      this.vehicle.ignitionOn = false;
      this.vehicle.engineRunning = false;
      this.vehicle.rpm = 0;
      this.vehicle.vel.x *= Math.exp(-dt * 2.5);
      this.vehicle.vel.z *= Math.exp(-dt * 2.5);
    }

    // Helper: Klaxon Stalker stalks SLOWLY & IMPOSINGLY on dry elevated ground well past the eastern riverbank,
    // so its full towering legs & stride are clearly visible for a true battle-between-giants!
    const advanceStalkerFarBank = () => {
      if (!sh) return;
      const tx = 538;
      const tz = 12; // Well clear of river bank on high dry ground!
      const dx = tx - sh.gx, dz = tz - sh.gz;
      const d = Math.hypot(dx, dz);
      if (d > 2.5) {
        sh.state = "stalk";
        const spd = 4.2; // Slow, heavy, dread-inducing deliberate strides!
        sh.gx += (dx / d) * Math.min(d, spd * dt);
        sh.gz += (dz / d) * Math.min(d, spd * dt);
        sh.phase += dt * 1.9;
      } else {
        sh.state = "confused";
        sh.phase += dt * 1.2;
      }
      // Keep its siren-head locked onto the helpless truck on the bridge
      const aimYaw = Math.atan2(px - sh.gx, pz - sh.gz);
      let dy = aimYaw - sh.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
      sh.yaw += dy * Math.min(1, dt * 2.5);
      sh.gy = this.world.getTerrainInfo(sh.gx, sh.gz, false).height;
    };

    if (bi.phase === "stall") {
      advanceStalkerFarBank();
      if (sh && Math.random() < dt * 1.2) this.cameraShake = Math.max(this.cameraShake || 0, 0.22);

      if (bi.t >= 4.2) {
        bi.phase = "rush";
        bi.t = 0;
        if (k1) {
          k1.introState = {
            phase: "rush",
            targetX: 376,
            targetZ: 108,
            aimX: sh ? sh.gx : 506,
            aimZ: sh ? sh.gz : -18,
            rushSpeed: 40.0,
            arrived: false
          };
        }
        this._setBridgeIntroBanner("⚠ KEEP CRANKING [I] — KRASNO-01 IS SCRAMBLING FROM HQ!");
      }
    } else if (bi.phase === "rush") {
      advanceStalkerFarBank();
      if (sh && k1 && k1.introState) {
        k1.introState.aimX = sh.gx;
        k1.introState.aimZ = sh.gz;
      }

      if ((k1 && k1.introState && k1.introState.arrived) || bi.t >= 6.2) {
        bi.phase = "analyze";
        bi.t = 0;
        if (k1) {
          k1.introState = {
            phase: "analyze",
            aimX: sh ? sh.gx : 506,
            aimZ: sh ? sh.gz : -10
          };
        }
        this._setBridgeIntroBanner("🎯 KRASNO-01 ACQUIRING TARGET LOCK ACROSS THE RAVINE!!");
      }
    } else if (bi.phase === "analyze") {
      advanceStalkerFarBank();
      if (sh && k1 && k1.introState) {
        k1.introState.aimX = sh.gx;
        k1.introState.aimZ = sh.gz;
      }
      if (bi.t >= 1.9) {
        bi.phase = "salvo";
        bi.t = 0;
        if (k1) {
          k1.introState = {
            phase: "salvo",
            aimX: sh ? sh.gx : 506,
            aimZ: sh ? sh.gz : -10
          };
        }
        this._setBridgeIntroBanner("🚀 KRASNO-01 'CHASOVOY' LOCKED ON — FIRING GRAD SALVO!");
      }
    } else if (bi.phase === "salvo") {
      if (k1 && !bi.salvoFired && bi.t >= 0.20) {
        bi.salvoFired = true;
        const ax = sh ? sh.gx : 506;
        const ay = sh ? (sh.gy + 9.2) : 16;
        const az = sh ? sh.gz : -10;
        if (this.savannaMechas && this.savannaMechas._fireKrasnoGradVolley) {
          this.savannaMechas._fireKrasnoGradVolley(k1, ax, ay, az, this.audio, this.particles, 8, sh);
        }
        this.cameraShake = Math.max(this.cameraShake || 0, 0.95);
      }
      if (sh) {
        if (bi.t >= 0.65 && !bi.recoilTriggered) {
          bi.recoilTriggered = true;
          sh.state = "recoil";
          if (this.audio && this.audio.playCryptidSound) this.audio.playCryptidSound("sirenhead");
        }
        if (bi.t >= 0.65 && bi.t < 1.75) {
          // Staggers backward into the northern treeline under the rocket barrage!
          sh.gx += 5.5 * dt;
          sh.gz -= 8.0 * dt;
        }
        if (bi.t >= 1.75) {
          sh.state = "flee";
          sh.yaw = Math.atan2(35, -100);
          sh.gx += 10.5 * dt;
          sh.gz -= 28.0 * dt;
        }
        sh.gy = this.world.getTerrainInfo(sh.gx, sh.gz, false).height;
        sh.phase += dt * 3.8;
      }
      if (bi.t >= 3.0) {
        bi.phase = "wave";
        bi.t = 0;
        this._introEngineLocked = false;
        this._setBridgeIntroBanner(null);

        // Engine stays stalled so player manually learns to press [I] to reignite (#24)!
        if (this.audio && this.audio.playMechaVictoryHorn) {
          this.audio.playMechaVictoryHorn(0.95);
        }
        if (k1) {
          k1.waveTimer = 0;
          k1.introState = { phase: "wave", playerX: px, playerZ: pz };
        }
        this.showTutorialDialog([
          "* DIRECT HIT! Grad rockets tore that thing right off the ridge.",
          "* That's KRASNO-01 'Chasovoy' covering your crossing. Two more heavy frames patrol the Rust Basin ([M] for map).",
          "* Hit [I] to fire your engine back up and push on to Outpost East."
        ]);
      }
    } else if (bi.phase === "wave") {
      // Keep Klaxon Stalker fleeing north out of sight
      if (sh) {
        sh.gz -= 38.0 * dt;
        sh.gx += 6.0 * dt;
        sh.gy = this.world.getTerrainInfo(sh.gx, sh.gz, false).height;
        sh.phase += dt * 6.5;
      }
      if (k1 && k1.introState) {
        k1.introState.playerX = px;
        k1.introState.playerZ = pz;
      }
      // Once player clears the bridge (or 8.5s after wave), KRASNO-01 marches back to HQ East Gate!
      if ((this.vehicle && this.vehicle.pos.x > 515) || bi.t >= 8.5) {
        if (k1) k1.introState = { phase: "return" };
        if (sh) {
          sh.introScripted = false;
          sh.state = "patrol";
          sh.gx = 18400;
          sh.gz = 2600;
          sh.gy = this.world.getTerrainInfo(sh.gx, sh.gz, false).height;
        }
        this._bridgeIntro = null;
      }
    }
  },

  _cancelBridgeIntro(resetMechaHome = false) {
    this._bridgeIntro = null;
    this._introEngineLocked = false;
    this._introCamLookTarget = null;
    this._setBridgeIntroBanner(null);
    const sh = this.cryptids && this.cryptids.sirenhead;
    if (sh && sh.introScripted) {
      sh.introScripted = false;
      sh.state = "patrol";
      sh.gx = 18400;
      sh.gz = 2600;
    }
    const k1 = this.savannaMechas && this.savannaMechas.getKrasnoMecha && this.savannaMechas.getKrasnoMecha("krasno_01");
    if (k1) {
      k1.introState = null;
      if (resetMechaHome) {
        k1.gx = k1.homeX;
        k1.gz = k1.homeZ;
        k1.yaw = k1.homeYaw;
        k1.mode = "sentry";
      }
    }
  },

  _triggerTutorialHoodStep() {
    if (this._tutDmgTriggered || this.tutorialComplete) return;
    this._tutDmgTriggered = true;
    this.tutorialStep = 3;
    if (this.vehicle) {
      this.vehicle.tutorialSensitiveDmg = false;
      // Bend the front tie-rod ~5 degrees (0.088 rad) so the player visibly feels & sees what needs fixing (#24)!
      const vsT = this.vehicle.vState;
      if (vsT) {
        if (vsT.parts && vsT.parts.tieRods) {
          vsT.parts.tieRods.hp = Math.min(vsT.parts.tieRods.hp, 38);
        }
        if (vsT.health) {
          vsT.health.tieRodBias = 0.088; // ~5.0 degrees steering pull
        }
      }
      if (this.audio && this.audio.playImpact) this.audio.playImpact(0.45);
    }
    this.showTutorialDialog([
      "* *CLANG!* Caught a rock edge past the bridge — front tie-rod is tweaked ~5° off true. You'll feel the pull.",
      "* Stop clear of traffic, press [F] to hop out, walk to the front/engine bay, and press [F] to check and straighten it.",
      "* Tip: hold [X] anytime for 3D X-Ray if you want to spot bent or worn parts fast."
    ]);
  },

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
      planeLoadouts: this.planeLoadouts || {},
      ownedWeapons: this.ownedWeapons || { mosin: { mag: 5, reserve: 30 } },
      characterProfile: this.characterProfile || KK.DEFAULT_CHARACTER,
      playerArmor: Math.round(this.playerArmor || 0),
      playerArmorMax: Math.round(this.playerArmorMax || 100),
      playerArmorTier: this.playerArmorTier || null,
      progression: this.progression ? this.progression.exportSave() : null,
      tutorialV17Done: !!this.tutorialComplete,
      seenTutorialTips: this.seenTutorialTips || {},
      tipsEnabled: this.tipsEnabled !== false,
      foodInventory: this.foodInventory || {},
      groceryCount: this.groceryCount || 0,
      charityDonated: this.charityDonated || 0,
      ownedHouseVariants: this.ownedHouseVariants || {},
      savedHousePlot: this.savedHousePlot || null
    };
  },

  _applySavePayload(d) {
    if (!d || typeof d !== "object") return;
    if (typeof d.money === "number") this.money = d.money;
    if (typeof d.tutorialV17Done === "boolean") this.tutorialComplete = d.tutorialV17Done;
    if (d.seenTutorialTips && typeof d.seenTutorialTips === "object") {
      this.seenTutorialTips = Object.assign({}, d.seenTutorialTips);
    }
    if (typeof d.tipsEnabled === "boolean") this.tipsEnabled = d.tipsEnabled;
    if (d.foodInventory && typeof d.foodInventory === "object") {
      this.foodInventory = Object.assign({}, d.foodInventory);
    }
    if (typeof d.groceryCount === "number") this.groceryCount = Math.max(0, Math.round(d.groceryCount));
    if (typeof d.charityDonated === "number") {
      this.charityDonated = Math.max(0, Math.round(d.charityDonated));
      if (this.housingDistrict && this.housingDistrict.applyCharityVisuals) {
        this.housingDistrict.applyCharityVisuals(this.charityDonated);
      }
    }
    if (d.ownedHouseVariants && typeof d.ownedHouseVariants === "object") {
      this.ownedHouseVariants = Object.assign({}, d.ownedHouseVariants);
    }
    if (d.savedHousePlot && typeof d.savedHousePlot === "object" && d.savedHousePlot.plotId && d.savedHousePlot.variantId) {
      this.savedHousePlot = Object.assign({}, d.savedHousePlot);
      if (this.housingDistrict) {
        this.housingDistrict.setPlotHouse(this.savedHousePlot.plotId, {
          variantId: this.savedHousePlot.variantId,
          ownerName: (this.network && this.network.callsign) || (this.account && this.account.username) || "YOU",
          ownerIsLocal: true,
          wallColor: this.savedHousePlot.wallColor,
          accentColor: this.savedHousePlot.accentColor,
          roofColor: this.savedHousePlot.roofColor
        });
      }
    }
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
    if (d.planeLoadouts && typeof d.planeLoadouts === "object") {
      this.planeLoadouts = Object.assign({}, d.planeLoadouts);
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
  },

  _saveProgress(alsoPushServer = true) {
    const payload = this._exportSavePayload();
    try {
      localStorage.setItem("kk_oblast_save_v5", JSON.stringify(payload));
      if (this.account) localStorage.setItem("kk_oblast_account_v5", JSON.stringify(this.account));
    } catch (e) {}
    if (alsoPushServer && this.account && this.account.username && this.network) {
      this.network.accountSave(this.account.username, this.account.pin, payload);
    }
  },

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
  },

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
  },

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
  },

  isDevPanelArmed() {
    return !!(KK._devGate && KK._devGate.isArmed());
  },

  isDevVerifiedUser() {
    return !!(KK._devGate && KK._devGate.isVerified());
  },

  async verifyDevCode(devKey) {
    if (!KK._devGate || !KK._devGate.isArmed()) {
      return { ok: false, error: "Developer console is locked." };
    }
    const raw = String(devKey || "").trim();
    if (!raw) return { ok: false, error: "Enter a developer access code." };
    const salt = (this.network && this.network._devKeySalt) || "kk-dev-v14:";
    const targetHash = (this.network && this.network._devKeyHash) || "40e3962198517b21a3a977f83d248e88325c116e877c8023caa12f5e9a2a26f1";
    let hashed = "";
    if (this.network && typeof this.network._sha256Hex === "function") {
      hashed = await this.network._sha256Hex(salt + raw);
    } else if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + raw));
      hashed = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
    }
    if (!KK._devGate.unlockWithHash(hashed, targetHash)) {
      return { ok: false, error: "Invalid developer access code." };
    }
    try { localStorage.removeItem("kk_dev_verified_v1"); } catch (_) {}
    this._syncDevFlagshipAccess();
    this._saveProgress(true);
    if (this.ui) {
      this.ui.toast("VERIFIED DEVELOPER: Dev vehicles, F-205E & Zolotoy MG-3 unlocked!");
      if (this.ui.activeModal === "env") this.ui.renderEnvControls();
      if (this.ui.activeModal === "garage") this.ui.renderGarage();
      if (this.ui.activeModal === "gunshop") this.ui.renderGunShop();
      if (this.ui.activeModal === "hangar") this.ui.renderHangar();
    }
    if (this.startMenu && this.startMenu.isOpen) this.startMenu.renderTab();
    return { ok: true };
  },

  revokeDevAccess() {
    if (KK._devGate) KK._devGate.lock();
    try { localStorage.removeItem("kk_dev_verified_v1"); } catch (_) {}
    this._syncDevFlagshipAccess();
    this._saveProgress(true);
    if (this.ui) {
      this.ui.toast("Developer mode locked. Dev-only items hidden from menus.");
      if (this.ui.activeModal === "env") this.ui.renderEnvControls();
    }
    if (this.startMenu && this.startMenu.isOpen) this.startMenu.renderTab();
  },

  async submitDevAccessCode(inputId = "dev-code-input", msgId = "dev-code-msg") {
    const el = document.getElementById(inputId);
    const msgEl = document.getElementById(msgId);
    const res = await this.verifyDevCode(el ? el.value : "");
    if (msgEl) {
      msgEl.style.color = res.ok ? "#2de08b" : "#ff5c77";
      msgEl.textContent = res.ok ? "VERIFIED! Dev fleet & armory unlocked." : (res.error || "Invalid code.");
    }
  },

  _syncDevFlagshipAccess() {
    const allowed = this.isDevVerifiedUser();
    if (allowed) {
      if (!this.ownedVehicles.pzkpfw_140a4 || this.ownedVehicles.pzkpfw_140a4.vehicleId !== "pzkpfw_140a4" || !KK.ENGINES[this.ownedVehicles.pzkpfw_140a4.engineId]) {
        this.ownedVehicles.pzkpfw_140a4 = KK.createDefaultVehicleState("pzkpfw_140a4");
      }
      if (!this.ownedVehicles.pzkpfw_140_2 || this.ownedVehicles.pzkpfw_140_2.vehicleId !== "pzkpfw_140_2" || !KK.ENGINES[this.ownedVehicles.pzkpfw_140_2.engineId]) {
        this.ownedVehicles.pzkpfw_140_2 = KK.createDefaultVehicleState("pzkpfw_140_2");
      }
      if (!this.ownedVehicles.pzkpfw_maus_m || this.ownedVehicles.pzkpfw_maus_m.vehicleId !== "pzkpfw_maus_m" || !KK.ENGINES[this.ownedVehicles.pzkpfw_maus_m.engineId]) {
        this.ownedVehicles.pzkpfw_maus_m = KK.createDefaultVehicleState("pzkpfw_maus_m");
      }
      for (const sdVid of ["pzkpfw_tiger_m", "pzkpfw_kingtiger_m", "pantsir_dev", "p1000_ratte"]) {
        if (!this.ownedVehicles[sdVid] || this.ownedVehicles[sdVid].vehicleId !== sdVid || !KK.ENGINES[this.ownedVehicles[sdVid].engineId]) {
          this.ownedVehicles[sdVid] = KK.createDefaultVehicleState(sdVid);
        }
      }
      if (!this.ownedVehicles.nsx_typer || this.ownedVehicles.nsx_typer.vehicleId !== "nsx_typer" || !KK.ENGINES[this.ownedVehicles.nsx_typer.engineId]) {
        this.ownedVehicles.nsx_typer = KK.createDefaultVehicleState("nsx_typer");
      }
      if (!this.ownedPlanes) this.ownedPlanes = {};
      this.ownedPlanes.f205e = true;
      this.ownedPlanes.ka52_dev = true;
      if (!this.ownedWeapons) this.ownedWeapons = { mosin: { mag: 5, reserve: 30 } };
      if (!this.ownedWeapons.zolotoy_mg3) this.ownedWeapons.zolotoy_mg3 = { mag: 250, reserve: 1000 };
      // Dev testing grant: ensure verified dev has at least $2,000,000!
      if (this.money < 2000000) {
        this.money = 2000000;
      }
    } else {
      if (this.ownedVehicles.pzkpfw_140a4) {
        delete this.ownedVehicles.pzkpfw_140a4;
        if (this.activeVehicleId === "pzkpfw_140a4") this.switchVehicle("uaz452", true);
      }
      if (this.ownedVehicles.pzkpfw_140_2) {
        delete this.ownedVehicles.pzkpfw_140_2;
        if (this.activeVehicleId === "pzkpfw_140_2") this.switchVehicle("uaz452", true);
      }
      for (const sdVid of ["pzkpfw_maus_m", "pzkpfw_tiger_m", "pzkpfw_kingtiger_m", "pantsir_dev", "p1000_ratte"]) {
        if (this.ownedVehicles[sdVid]) {
          delete this.ownedVehicles[sdVid];
          if (this.activeVehicleId === sdVid) this.switchVehicle("uaz452", true);
        }
      }
      if (this.ownedVehicles.nsx_typer) {
        delete this.ownedVehicles.nsx_typer;
        if (this.activeVehicleId === "nsx_typer") this.switchVehicle("uaz452", true);
      }
      if (this.ownedPlanes && this.ownedPlanes.f205e) delete this.ownedPlanes.f205e;
      if (this.ownedPlanes && this.ownedPlanes.ka52_dev) delete this.ownedPlanes.ka52_dev;
      if (this.ownedWeapons && this.ownedWeapons.zolotoy_mg3) {
        delete this.ownedWeapons.zolotoy_mg3;
        if (this.equippedWeaponId === "zolotoy_mg3") this.equipWeapon(null);
      }
    }
  },

  async claimDevAccount(devKey) {
    return this.verifyDevCode(devKey);
  },

  grantDevTestFunds() {
    if (!this.isDevVerifiedUser()) return;
    this.money = Math.max(this.money, 0) + 2000000;
    if (this.audio) this.audio.playCash();
    this._saveProgress(true);
    if (this.ui && this.ui.activeModal === "env") this.ui.renderEnvControls();
    if (this.startMenu && this.startMenu.isOpen) this.startMenu.renderTab();
    this.ui.toast(`DEV TEST GRANT: +$2,000,000 (Balance: $${Math.floor(this.money).toLocaleString()})`);
  },

  async submitClaimDev() {
    return this.submitDevAccessCode("acc-dev-key", "acc-dev-msg");
  },

  async changeAccountPassword(oldPin, newPin) {
    if (!this.account || !this.account.username) return { ok: false, error: "Not logged in." };
    const res = await this.network.accountChangePassword(this.account.username, oldPin, newPin);
    if (res.ok) {
      this.account.pin = newPin;
      this._saveProgress(true);
      this.ui.toast("Account password updated!");
    }
    return res;
  },

  async submitChangePassword() {
    const o = document.getElementById("acc-old-pin")?.value?.trim() || "";
    const n = document.getElementById("acc-new-pin")?.value?.trim() || "";
    const msgEl = document.getElementById("acc-pw-msg");
    const res = await this.changeAccountPassword(o, n);
    if (msgEl) { msgEl.style.color = res.ok ? "#2de08b" : "#ff5c77"; msgEl.textContent = res.ok ? "Password changed!" : (res.error || "Failed."); }
  },

  async syncAccountSave(showToast = false) {
    if (!this.account || !this.account.username) return;
    const res = await this.network.accountSave(this.account.username, this.account.pin, this._exportSavePayload());
    if (showToast) {
      this.ui.toast(res.ok ? `Saved "${this.account.username}" to server accounts.json!` : "Server offline — saved locally in browser!", !res.ok);
    }
    if (this.ui.activeModal === "account") this.ui.renderAccountModal();
  },

  logoutAccount() {
    this.account = null;
    try { localStorage.removeItem("kk_oblast_account_v5"); } catch (e) {}
    this.ui.toast("Logged out — playing as Guest (local save).");
    this.ui.renderAccountModal();
  },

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
  },

  applyCharacterProfile(partial) {
    if (!this.characterProfile) this.characterProfile = Object.assign({}, KK.DEFAULT_CHARACTER || {});
    Object.assign(this.characterProfile, partial || {});
    // Keep face expression matched to selected gender if gender toggled
    const faces = KK.CHARACTER_FACES || [];
    const curFace = faces.find((f) => f.id === this.characterProfile.faceId);
    if (!curFace || (curFace.gender !== "any" && curFace.gender !== this.characterProfile.gender)) {
      const firstMatch = faces.find((f) => f.gender === this.characterProfile.gender || f.gender === "any");
      if (firstMatch) this.characterProfile.faceId = firstMatch.id;
    }
    try { localStorage.setItem("kk_char_profile_v1", JSON.stringify(this.characterProfile)); } catch (_) {}
    this.rebuildLocalAvatar();
    this._saveProgress(false);
    this._forceCharSync = true;
  },

  buyWeapon(wid) {
    const w = KK.WEAPONS && KK.WEAPONS[wid];
    if (!w) return;
    if (w.devOnly) {
      if (!this.isDevVerifiedUser()) {
        this.ui.toast(`🔒 ${w.name} is DEV-EXCLUSIVE!`, true);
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
  },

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
  },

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
  },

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
  },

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
    const isCrouched = !!(this.footCrouching || (this.keys && this.keys.ControlLeft));
    const recoilAmt = (dmgVal >= 70 ? 0.055 : (w.pellets > 1 ? 0.065 : (w.auto ? 0.022 : 0.032))) * (isCrouched ? 0.62 : 1.0);

    this.playerFoot.yaw = this.camOrbitYaw;
    this.footAimPitch = Math.max(-1.05, Math.min(1.15, -this.camOrbitPitch));
    if (this.localAvatar && this.localAvatar.userData) {
      this.world.toLocal(this.playerFoot.x, this.playerFoot.y, this.playerFoot.z, this.localAvatar.position);
      this.localAvatar.rotation.y = this.playerFoot.yaw;
      if (this.localAvatar.userData.animate) {
        this.localAvatar.userData.animate(this.playerFoot.walkPhase || 0, false, false, false, false, this.equippedWeaponId, {
          isAiming: this.footAiming, aimPitch: this.footAimPitch, isJumping: this._footJumpY > 0.08, isCrouching: isCrouched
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
      oy = this.playerFoot.y + (isCrouched ? 0.96 : 1.38);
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
    const spread = (w.spread || 0.01) * (this.footAiming ? 0.22 : 0.85) * (isCrouched ? 0.65 : 1.0);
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

      // 0. BALLISTIC BULLET DROP + TERRAIN OCCLUSION (realistic caliber velocity & gravity arc!)
      const muzzleV = calMm >= 12 ? 860 : (calMm >= 7.5 ? 780 : (calMm >= 5.4 ? 820 : (pellets > 1 ? 390 : 370)));
      const bulletGrav = 9.81;
      const dropAt = (d) => { const t = d / muzzleV; return 0.5 * bulletGrav * t * t; };
      let bestT = range;
      let hitEntity = null;
      const tSteps = 32;
      for (let s = 1; s <= tSteps; s++) {
        const tS = (s / tSteps) * range;
        const px = ox + rx * tS, py = oy + ry * tS - dropAt(tS), pz = oz + rz * tS;
        const th = this.world.getTerrainInfo(px, pz, false).height;
        if (py <= th) {
          // Binary refine impact point cleanly
          let lo = ((s - 1) / tSteps) * range, hi = tS;
          for (let b = 0; b < 4; b++) {
            const mid = (lo + hi) * 0.5;
            if (oy + ry * mid - dropAt(mid) <= this.world.getTerrainInfo(ox + rx * mid, oz + rz * mid, false).height) hi = mid;
            else lo = mid;
          }
          bestT = hi;
          hitEntity = { kind: "terrain" };
          break;
        }
      }

      // 0B. BUILDING WALL OCCLUSION (prevents bullets passing through walls & Ostrov Solnechny houses!)
      if (this.world && this.world.raycastBuildingColliders) {
        const wallHit = this.world.raycastBuildingColliders(ox, oy, oz, rx, ry, rz, bestT);
        if (wallHit && wallHit.t < bestT) {
          bestT = wallHit.t;
          hitEntity = { kind: "wall", wallHit };
        }
      }
      if (this.housingDistrict && this.housingDistrict.raycastWalls) {
        const houseHit = this.housingDistrict.raycastWalls(ox, oy, oz, rx, ry, rz, bestT);
        if (houseHit && houseHit.t < bestT) {
          bestT = houseHit.t;
          hitEntity = { kind: "wall", wallHit: houseHit };
        }
      }
      if (this.housingDistrict && this.housingDistrict.reportGunfire) {
        this.housingDistrict.reportGunfire(this, !!(w && (w.isRpg || w.isManpads || w.explosive)));
      }

      // 1. Check Cryptids closer than terrain & walls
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
      // 1b. Check Anomaly-09 "Plakuchiy" (Site-140 Wraith) — multi-zone tight humanoid capsule (torso + head/maw + raised palm)!
      const plk = KK._activePlakuchiy;
      if (plk && plk.alive && plk.mesh && plk.mesh.visible) {
        const px = plk.gx, py = plk.gy + 1.65, pz = plk.gz;
        const vx = px - ox, vy = py - oy, vz = pz - oz;
        const proj = vx * rx + vy * ry + vz * rz;
        if (proj >= 0.8 && proj < bestT) {
          const hitX = ox + rx * proj, hitY = oy + ry * proj, hitZ = oz + rz * proj;
          const horizD = Math.hypot(hitX - px, hitZ - pz);
          if (horizD < 1.35 && hitY >= plk.gy - 0.15 && hitY <= plk.gy + 3.45) {
            bestT = proj;
            hitEntity = { kind: "plakuchiy", obj: plk };
          }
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
      if (this.entities) {
        const wLists = [this.entities.deers, this.entities.goats, this.entities.camels];
        for (const arr of wLists) {
          if (!arr) continue;
          for (const an of arr) {
            if (!an || an._tierDisabled || an.deadTimer > 0) continue;
            const vx = an.gx - ox, vy = ((an.gy || oy) + 0.9) - oy, vz = an.gz - oz;
            const proj = vx * rx + vy * ry + vz * rz;
            if (proj < 0.8 || proj > bestT) continue;
            const perp2 = (vx - rx * proj) ** 2 + (vy - ry * proj) ** 2 + (vz - rz * proj) ** 2;
            if (perp2 < 1.6 * 1.6) { bestT = proj; hitEntity = { kind: "animal", an }; }
          }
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

      // 2E2. Check Own Spawned Planes closer than terrain (Shoot engines, wings, tail on your own aircraft!)
      if (this.planes && this.planes.checkLocalSpawnedPlaneRayHit) {
        const ownPlHit = this.planes.checkLocalSpawnedPlaneRayHit(ox, oy, oz, rx, ry, rz, bestT, calMm, dmgVal * (calMm >= 12 ? 0.65 : 0.35), this, w.name, false);
        if (ownPlHit && ownPlHit.t < bestT) { bestT = ownPlHit.t; hitEntity = { kind: "own_plane", ownPlHit }; }
      }

      // 2E3. Check Naval Vessels (Spawned ships, Remote PvP ships & Enemy AI warships!)
      if (this.boats && this.boats.raycastBoatHit) {
        const boatRay = this.boats.raycastBoatHit(ox, oy, oz, rx, ry, rz, bestT, { cal: calMm, dmg: dmgVal, label: w.name, game: this, isSmallArms: true, dryRun: true });
        if (boatRay && boatRay.hit && boatRay.t < bestT) { bestT = boatRay.t; hitEntity = { kind: "boat", rx, ry, rz }; }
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

      const hx = ox + rx * bestT, hy = oy + ry * bestT - dropAt(bestT), hz = oz + rz * bestT;
      if (p === 0) netEndPt = { x: hx, y: hy, z: hz };
      if (this._spawnBallisticTracerArc) {
        this._spawnBallisticTracerArc(ox, oy, oz, rx, ry, rz, bestT, muzzleV, bulletGrav, dmgVal >= 70 ? 0xffd166 : 0xffe89e, pellets > 1 ? 0.025 : 0.036);
      } else if (this._spawnTracerBeam) {
        this._spawnTracerBeam(ox, oy, oz, hx, hy, hz, dmgVal >= 70 ? 0xffd166 : 0xffe89e, pellets > 1 ? 0.025 : 0.036);
      }

      if (!hitEntity && this._applyTreeBallistics) {
        this._applyTreeBallistics(hx, hy, hz, Math.max(7.62, calMm), Math.max(1.2, calMm * 0.14), rx * 120, rz * 120);
      }

      if (hitEntity && hitEntity.kind === "plakuchiy") {
        const resP = hitEntity.obj.damage(dmgVal, { x: hx, y: hy, z: hz }, this);
        if (this.audio && this.audio.playImpact) this.audio.playImpact(0.45);
        bestHitKind = (resP && (resP.zone === "OPEN MAW CRIT" || resP.zone === "RAISED PALM STAGGER")) ? "crit" : "pen";
        bestHitTag = (resP && resP.zone && resP.zone !== "BODY") ? `${resP.zone}! -${Math.round(resP.dealt || dmgVal)}` : `HIT -${Math.round((resP && resP.dealt) || dmgVal)}`;
      } else if (hitEntity && hitEntity.kind === "cryptid") {
        if (this.cryptids && this.cryptids.applyBulletHit) {
          this.cryptids.applyBulletHit(hx, hy, hz, this.audio, dmgVal >= 65, Math.max(calMm, dmgVal * 0.28));
        }
        bestHitKind = dmgVal >= 70 ? "crit" : "pen";
        bestHitTag = `HIT -${dmgVal}`;
      } else if (hitEntity && hitEntity.kind === "own_car") {
        const resC = this._applyGunHitToLocalVehicle(hx, hy, hz, rx, ry, rz, dmgVal, calMm, hitEntity.ownHit, w.name);
        bestHitKind = resC.ricochet ? "ricochet" : (resC.crit ? "crit" : "pen");
        bestHitTag = resC.tag;
      } else if (hitEntity && hitEntity.kind === "own_plane") {
        if (this.planes && this.planes._applyLocalSpawnedPlaneHit) {
          this.planes._applyLocalSpawnedPlaneHit(hitEntity.ownPlHit, calMm, dmgVal * (calMm >= 12 ? 0.65 : 0.35), this, w.name);
        }
        const mObj = (hitEntity.ownPlHit.plane.modules && hitEntity.ownPlHit.modKey) ? hitEntity.ownPlHit.plane.modules[hitEntity.ownPlHit.modKey] : null;
        bestHitKind = (mObj && mObj.hp <= 0) ? "crit" : "pen";
        bestHitTag = mObj ? `${mObj.label} (${Math.round(Math.max(0, mObj.hp))}%)` : "AIRFRAME HIT";
      } else if (hitEntity && hitEntity.kind === "boat") {
        const bRes = (this.boats && this.boats.raycastBoatHit)
          ? this.boats.raycastBoatHit(ox, oy, oz, hitEntity.rx, hitEntity.ry, hitEntity.rz, bestT + 2.0, { cal: calMm, dmg: dmgVal, label: w.name, game: this, isSmallArms: true })
          : null;
        if (bRes && bRes.hit) {
          bestHitKind = bRes.isKill ? "kill" : (bRes.isBounce ? "bounce" : (bRes.isNonPen ? "nonpen" : "pen"));
          bestHitTag = bRes.isKill ? "VESSEL SINKING!" : (bRes.markerText || "SHIP HIT");
        }
      } else if (hitEntity && hitEntity.kind === "animal") {
        if (this.entities && this.entities.hitAnimalAt) {
          const aRes = this.entities.hitAnimalAt(hx, hy, hz, 2.8, dmgVal, w.name);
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
  },

  getQuickEmotes() {
    if (!Array.isArray(this._quickEmotes)) {
      let saved = null;
      try { saved = JSON.parse(localStorage.getItem("kk_quick_emotes_v1") || "null"); } catch (_) {}
      const def = (KK.DEFAULT_QUICK_EMOTES || ["wave", "salute", "squat", "dance", "kick", "67"]).slice(0, 6);
      this._quickEmotes = (Array.isArray(saved) && saved.length === 6) ? saved : def;
    }
    return this._quickEmotes;
  },

  setQuickEmoteSlot(slotIdx, emoteId) {
    const idx = Math.max(0, Math.min(5, slotIdx | 0));
    const list = this.getQuickEmotes().slice(0, 6);
    list[idx] = emoteId;
    this._quickEmotes = list;
    try { localStorage.setItem("kk_quick_emotes_v1", JSON.stringify(list)); } catch (_) {}
    this._syncRadialWheelDom();
  },

  _syncRadialWheelDom() {
    const el = document.getElementById("radial-emote-wheel");
    if (!el) return;
    const slots = this.getQuickEmotes();
    const cat = KK.EMOTES_CATALOG || [];
    for (let i = 0; i < 6; i++) {
      const btn = el.querySelector(`.radial-s${i}`);
      if (!btn) continue;
      const eid = slots[i] || "wave";
      const def = cat.find((e) => e.id === eid) || { id: eid, short: eid.toUpperCase(), icon: "✨" };
      btn.innerHTML = `<small>${i + 1}</small><span>${def.icon}</span><b>${def.short}</b>`;
      btn.onclick = () => this.selectRadialEmote(def.id);
    }
  },

  openRadialEmoteWheel(screenX, screenY) {
    const el = document.getElementById("radial-emote-wheel");
    if (!el) return;
    if (document.pointerLockElement && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch (_) {}
    }
    this._syncRadialWheelDom();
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
  },

  closeRadialEmoteWheel() {
    this._radialWheelOpen = false;
    const el = document.getElementById("radial-emote-wheel");
    if (el) el.classList.add("hidden");
  },

  selectRadialEmote(action) {
    this.closeRadialEmoteWheel();
    if (!this.ui.activeModal && !(this.startMenu && this.startMenu.isOpen) && this.canvas && this.canvas.requestPointerLock) {
      try { const pl = this.canvas.requestPointerLock(); if (pl && typeof pl.catch === "function") pl.catch(() => {}); } catch (_) {}
    }
    if (!this.onFoot || action === "close") return;
    if (this.progression) this.progression.unlock("social_emote");
    if (action === "kick") {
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
      return;
    }
    const def = (KK.EMOTES_CATALOG || []).find((e) => e.id === action);
    if (!def) return;
    if (def.toggle) {
      const same = (this.onFootEmote === def.id && this.onFootEmoteTimer > 0);
      this.onFootEmote = same ? null : def.id;
      this.onFootEmoteTimer = this.onFootEmote ? (def.dur || 14.0) : 0;
      this.ui.toast(this.onFootEmote ? (def.toast || `${def.icon} ${def.name}`) : "Stood up.");
    } else {
      this.onFootEmote = def.id;
      this.onFootEmoteTimer = def.dur || 3.2;
      this.ui.toast(def.toast || `${def.icon} ${def.name}`);
    }
  }

});
