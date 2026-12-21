// ============================================================================
// js/cryptids/wraith_ai.js — ANOMALY-09: "Plakuchiy" (Site-140 Wraith Boss)
// Upgraded AI, Obstacle-Aware Navigation, 3D Sensing/LOS, True Ignition-Kill EMP,
// Tight Directional Weak-Point Hitboxes, Smooth Pose Blending & Multiplayer Sync!
// ============================================================================
window.KK = window.KK || {};

KK.PlakuchiyManager = class PlakuchiyManager {
  constructor(scene, world, audio) {
    this.scene = scene;
    this.world = world;
    this.wAudio = KK.PlakuchiyAudio ? new KK.PlakuchiyAudio(audio) : null;
    this.rig = KK.buildPlakuchiyMesh ? KK.buildPlakuchiyMesh() : null;
    this.mesh = this.rig ? this.rig.root : null;
    KK._activePlakuchiy = this;

    const pc = KK.PEPEL_CITY || { cx: 68000, cz: -68000, ringRadius: 1120 };
    this.cityCx = pc.cx;
    this.cityCz = pc.cz;
    this.gx = pc.cx + 260;
    this.gy = 0;
    this.gz = pc.cz - 180;
    this.yaw = 0;
    this._lastMoveSpd = 0;

    // 4-Phase State Machine
    this.phase = 1;           // 1=Weeping Roam, 2=Roadside Stare, 3=Cheshire Grin, 4=Countdown/Chase
    this.phaseTimer = 0;
    this.fingersRemaining = 5;
    this.fingerTimer = 0;
    this.chasing = false;
    this.chaseElapsed = 0;
    this.agitated = false;
    this.agitateRollCd = 0;
    this.provoked = false;

    // Combat stats (2,500 HP corporeal Phase 4 boss)
    this.maxHp = 2500;
    this.hp = 2500;
    this.alive = true;
    this.respawnTimer = 0;
    this.staggerTimer = 0;
    this.hitFlashTimer = 0;
    this.attackCd = 0;
    this._ramCd = 0;
    this.sobCd = 2.0;
    this._wailCd = 3.5;
    this.stepPhase = 0;
    this._lastStepSign = 1;
    this._wanderAng = 0.8;
    this._wanderTimer = 0;

    // 6-Move Boss Attack State
    this.specialState = "none"; // "none" | "shriek" | "leap_windup" | "leaping" | "blink_out" | "barrage"
    this.specialTimer = 0;
    this.specialCd = 5.5;
    this.empReTriggerCd = 24.0;
    this.leapStart = { x: 0, y: 0, z: 0 };
    this.leapTarget = { x: 0, y: 0, z: 0 };
    this.leapDur = 0.9;
    this._leapArcY = 0;
    this.coriumGlobs = [];
    this.shriekRing = null;

    // Shared geometries/materials & scratch objects (zero per-frame GC / GPU leaks!)
    this._tmpVec3 = new THREE.Vector3();
    this._coriumGeo = new THREE.SphereGeometry(0.45, 7, 6);
    this._coriumMat = new THREE.MeshBasicMaterial({ color: 0x84ff3b });

    // Cached HUD refs & dirty-check state (zero per-frame DOM thrashing!)
    this._hudEl = null;
    this._hudFill = null;
    this._hudHp = null;
    this._hudSub = null;
    this._hudVisible = false;
    this._hudLastHpStr = "";
    this._hudLastSubStr = "";
    this._hudLastPct = -1;

    // Thermal FLIR cache
    this._thermalMode = false;
    this._origEmissive = null;

    // Bastion Gate Slam / Breach State
    this.breachedBastion = null;
    this.gateProwlTimer = 0;
    this.gateSlamCd = 0;
    this._carSlamHits = 0;
    this._pupilRoll = 0;

    // Create expanding shockwave ring mesh for Banshee Sonic Shriek
    const ringGeo = new THREE.RingGeometry(1.2, 2.6, 28);
    ringGeo.rotateX(-Math.PI * 0.5);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x9ef01a, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false
    });
    this.shriekRing = new THREE.Mesh(ringGeo, ringMat);
    this.shriekRing.visible = false;
    this.scene.add(this.shriekRing);

    if (this.mesh) {
      this.mesh.visible = false;
      this.scene.add(this.mesh);
    }
  }

  setThermalMode(on) {
    this._thermalMode = !!on;
    if (!this.rig) return;
    if (!this._origEmissive && this.rig.matFaceSkin) {
      this._origEmissive = this.rig.matFaceSkin.emissive.getHex();
    }
    const r = this.rig;
    const mats = [r.matFaceSkin, r.matBone, r.matFlesh].filter(Boolean);
    for (let i = 0; i < mats.length; i++) {
      if (mats[i].emissive) {
        mats[i].emissive.setHex(this._thermalMode ? 0xd8f8ff : 0x000000);
        mats[i].emissiveIntensity = this._thermalMode ? 0.85 : 1.0;
      }
    }
  }

  // Host-authoritative network serialization for multiplayer sync
  getNetworkState() {
    return {
      alive: this.alive,
      gx: Math.round(this.gx * 10) * 0.1,
      gy: Math.round(this.gy * 10) * 0.1,
      gz: Math.round(this.gz * 10) * 0.1,
      yaw: Math.round(this.yaw * 100) * 0.01,
      phase: this.phase,
      chasing: this.chasing,
      fingers: this.fingersRemaining,
      hp: Math.ceil(this.hp),
      special: this.specialState,
      breachId: this.breachedBastion ? this.breachedBastion.id : null
    };
  }

  applyNetworkState(st, dt = 0.05) {
    if (!st) return;
    this._netRemoteState = st;
    this.alive = !!st.alive;
    this.hp = Math.max(0, Math.min(this.maxHp, Number(st.hp) || 0));
    this.phase = st.phase || 1;
    this.chasing = !!st.chasing;
    this.fingersRemaining = st.fingers !== undefined ? st.fingers : 5;
    this.specialState = st.special || "none";
    const lerpK = Math.min(1, dt * 10);
    if (Math.hypot((st.gx || 0) - this.gx, (st.gz || 0) - this.gz) > 45) {
      this.gx = st.gx || this.gx;
      this.gy = st.gy || this.gy;
      this.gz = st.gz || this.gz;
      this.yaw = st.yaw || 0;
    } else {
      this.gx += ((st.gx || this.gx) - this.gx) * lerpK;
      this.gy += ((st.gy || this.gy) - this.gy) * lerpK;
      this.gz += ((st.gz || this.gz) - this.gz) * lerpK;
      this.yaw = this._turnTowards(this.yaw, st.yaw || 0, dt * 10);
    }
    if (this.world && this.world.pepelBastions) {
      this.breachedBastion = null;
      for (let i = 0; i < this.world.pepelBastions.length; i++) {
        const b = this.world.pepelBastions[i];
        b.underBreach = (st.breachId === b.id);
        if (b.underBreach) this.breachedBastion = b;
      }
    }
  }

  _cityCloseness(px, pz) {
    const d = Math.hypot(px - this.cityCx, pz - this.cityCz);
    return Math.max(0, Math.min(1, 1.0 - (d - 450) / 2750));
  }

  _turnTowards(cur, target, maxStep) {
    let diff = target - cur;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    if (Math.abs(diff) <= maxStep) return target;
    return cur + Math.sign(diff) * maxStep;
  }

  _hasLineOfSight(tx, ty, tz) {
    if (!this.world || !this.world.raycastBuildingColliders) return true;
    const ox = this.gx, oy = this.gy + 2.2, oz = this.gz;
    const dx = tx - ox, dy = ty - oy, dz = tz - oz;
    const dist = Math.hypot(dx, dy, dz);
    if (dist < 2.2) return true;
    const hit = this.world.raycastBuildingColliders(ox, oy, oz, dx / dist, dy / dist, dz / dist, dist - 1.2);
    return !hit;
  }

  _isPointBlocked(nx, nz, radius = 1.05) {
    // 1. Deep ocean check (never walk underwater!)
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const gh = this.world ? this.world.getBaseHeight(nx, nz) : 0;
    if (gh < seaL + 0.6) return { kind: "water" };

    // 2. Bastion containment / closed-gate check (works BOTH entering AND exiting!)
    const bast = this._isBlockedByClosedBastion(nx, nz);
    if (bast) return { kind: "bastion", bastion: bast };

    // 3. Building & structure colliders
    if (this.world && this.world.getNearbyBuildingColliders) {
      const cols = this.world.getNearbyBuildingColliders(nx, nz, radius + 3.0);
      for (let i = 0; i < cols.length; i++) {
        const b = cols[i];
        if (!b || b.disabled || b.yMin >= b.yMax) continue;
        if (nx >= b.minX - radius && nx <= b.maxX + radius && nz >= b.minZ - radius && nz <= b.maxZ + radius) {
          if (gh + 2.8 > b.yMin && gh + 0.3 < b.yMax) {
            return { kind: "building", box: b };
          }
        }
      }
    }
    return null;
  }

  _findValidSpawnNear(cx, cz, minR, maxR, preferredAng = null) {
    for (let attempt = 0; attempt < 18; attempt++) {
      const ang = (attempt === 0 && preferredAng !== null)
        ? preferredAng
        : (Math.random() * Math.PI * 2);
      const r = minR + Math.random() * Math.max(1, maxR - minR);
      const tx = cx + Math.cos(ang) * r;
      const tz = cz + Math.sin(ang) * r;
      // Never teleport inside ANY bastion (open or closed!)
      if (this.world && this.world.isInsidePepelBastion && this.world.isInsidePepelBastion(tx, tz)) continue;
      if (!this._isPointBlocked(tx, tz, 2.2)) return { x: tx, z: tz };
    }
    return null;
  }

  _updateBossHud(visible) {
    if (!visible) {
      if (this._hudVisible && this._hudEl) {
        this._hudEl.style.display = "none";
        this._hudVisible = false;
      }
      return;
    }
    if (!this._hudEl) {
      let bar = document.getElementById("kk-plakuchiy-bossbar");
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "kk-plakuchiy-bossbar";
        bar.style.cssText =
          "position:fixed;top:62px;left:50%;transform:translateX(-50%);z-index:900;" +
          "width:min(440px,84vw);background:rgba(10,12,11,0.88);border:1px solid rgba(163,230,53,0.55);" +
          "border-radius:6px;padding:7px 12px;pointer-events:none;font-family:monospace;box-shadow:0 0 22px rgba(132,204,22,0.28);";
        bar.innerHTML =
          '<div style="display:flex;justify-content:space-between;font-size:11px;font-weight:700;letter-spacing:0.8px;color:#d9f99d;margin-bottom:4px;">' +
          '<span id="kk-plk-title">☠ ANOMALY-09: PLAKUCHIY</span><span id="kk-plk-hp">2500 / 2500</span></div>' +
          '<div style="height:8px;background:#1a1e1c;border-radius:4px;overflow:hidden;border:1px solid #365314;">' +
          '<div id="kk-plk-fill" style="height:100%;width:100%;background:linear-gradient(90deg,#dc2626,#84cc16);transition:width 0.1s;"></div></div>' +
          '<div id="kk-plk-sub" style="font-size:10px;color:#fca5a5;margin-top:3px;text-align:center;">SHOOT OPEN MAW (2.5x CRIT) • RAISED PALM (+2s STAGGER)</div>';
        document.body.appendChild(bar);
      }
      this._hudEl = bar;
      this._hudFill = document.getElementById("kk-plk-fill");
      this._hudHp = document.getElementById("kk-plk-hp");
      this._hudSub = document.getElementById("kk-plk-sub");
    }
    if (!this._hudVisible) {
      this._hudEl.style.display = "block";
      this._hudVisible = true;
    }
    const pct = Math.round(Math.max(0, Math.min(100, (this.hp / this.maxHp) * 100)) * 2) * 0.5;
    if (pct !== this._hudLastPct && this._hudFill) {
      this._hudLastPct = pct;
      this._hudFill.style.width = `${pct.toFixed(1)}%`;
      this._hudFill.style.background = pct < 30
        ? "linear-gradient(90deg,#991b1b,#ef4444)"
        : "linear-gradient(90deg,#dc2626,#84cc16)";
    }
    const hpStr = `${Math.ceil(this.hp)} / ${this.maxHp} HP`;
    if (hpStr !== this._hudLastHpStr && this._hudHp) {
      this._hudLastHpStr = hpStr;
      this._hudHp.textContent = hpStr;
    }
    let subStr;
    if (!this.chasing) subStr = `⚠ COUNTDOWN: ${this.fingersRemaining} FINGERS LEFT — HIT [I] OR SHOOT RAISED PALM (+2s)!`;
    else if (this.specialState === "shriek") subStr = "🔊 BANSHEE SHRIEK WINDUP — SHOOT OPEN MAW FOR 2.5x CRIT INTERRUPT!";
    else if (pct < 30) subStr = "☠ FINAL FRENZY — UNHINGED RAGE! AIM FOR THE OPEN MAW!";
    else subStr = "SHOOT OPEN MAW (2.5x CRIT + 55% STAGGER) • CLOSE BASTION GATES [N]!";
    if (subStr !== this._hudLastSubStr && this._hudSub) {
      this._hudLastSubStr = subStr;
      this._hudSub.textContent = subStr;
    }
  }

  _triggerJumpscareFlash(game, subtitle) {
    let fl = document.getElementById("kk-plk-jumpscare");
    if (!fl) {
      fl = document.createElement("div");
      fl.id = "kk-plk-jumpscare";
      fl.style.cssText =
        "position:fixed;inset:0;z-index:9999;pointer-events:none;background:radial-gradient(circle,rgba(220,38,38,0.45),rgba(0,0,0,0.92));" +
        "display:flex;align-items:center;justify-content:center;font-family:monospace;color:#fecaca;font-size:32px;font-weight:900;letter-spacing:4px;opacity:0;transition:opacity 0.12s;";
      fl.textContent = "☠ ANOMALY-09 CAUGHT YOU ☠";
      document.body.appendChild(fl);
    }
    fl.style.opacity = "1";
    setTimeout(() => { if (fl) fl.style.opacity = "0"; }, 750);
    if (this.wAudio) this.wAudio.playJumpscareStinger(1.0);
    if (game && game._triggerStatusOverlay) {
      game.playerHp = 0;
      game._triggerStatusOverlay("ELIMINATED", subtitle || "Caught by ANOMALY-09 'Plakuchiy' — Recovering at nearest Garage (-$400)", 400);
    }
    // Reset daytime provocation on player death so you aren't spawn-camped forever!
    this.provoked = false;
    this.agitated = false;
    this.chasing = false;
    this.phase = 1;
    this.specialState = "none";
    this._leapArcY = 0;
  }

  damage(amount, hitWorldPos = null, game = null, fromGuard = false, fromNetwork = false) {
    if (!this.alive || amount <= 0) return { hit: false };
    const g = game || window._kkGame || null;

    // Non-host client forwards damage to multiplayer host for authoritative HP sync
    if (!fromNetwork && !fromGuard && g && g.network && g.network.connected && !g.network.isHost && typeof g.network.sendPlakuchiyHit === "function") {
      g.network.sendPlakuchiyHit(amount, hitWorldPos);
    }

    // Dossier Rule: Phases 1–3 are spectral/invulnerable — bullets spark static & escalate into Phase 4!
    if (this.phase < 4) {
      this.agitated = true;
      this.provoked = true;
      this.phaseTimer += 2.2;
      if (this.phase === 1) { this.phase = 2; this.phaseTimer = 0; }
      else if (this.phase === 2 && this.phaseTimer >= 2.0) { this.phase = 3; this.phaseTimer = 0; }
      if (this.wAudio) this.wAudio.playWetThroatBurst(0.85, false, 0.9);
      if (g && g.particles) {
        g.particles.emitRGB(this.gx, this.gy + 1.8, this.gz, (Math.random() - 0.5) * 4, 2.5, (Math.random() - 0.5) * 4, 0.65, 1.0, 0.45, 1.6, 0, 0.5);
      }
      if (!fromGuard && g && g.ui && (!this._invulnToastAt || performance.now() - this._invulnToastAt > 2500)) {
        this._invulnToastAt = performance.now();
        g.ui.toast("⚡ BULLETS PASS INTO STATIC (PHASE " + this.phase + ") — YOU PROVOKED IT! ESCALATING TO PHASE 4!", true);
      }
      return { hit: true, killed: false, zone: "STATIC (ESCALATING)", dmg: 0, dealt: 0 };
    }

    // PHASE 4: CORPOREAL 2,500 HP BOSS with directional weak-point hitboxes!
    let mult = 1.0;
    let zone = "TORSO";
    if (hitWorldPos) {
      const relY = (hitWorldPos.y !== undefined ? hitWorldPos.y : (this.gy + 1.6)) - this.gy;
      const hx = hitWorldPos.x !== undefined ? hitWorldPos.x : this.gx;
      const hz = hitWorldPos.z !== undefined ? hitWorldPos.z : this.gz;
      const dxH = hx - this.gx, dzH = hz - this.gz;
      const horizD = Math.hypot(dxH, dzH);
      const fwdX = Math.sin(this.yaw), fwdZ = Math.cos(this.yaw);
      const frontDot = horizD > 0.05 ? ((dxH * fwdX + dzH * fwdZ) / horizD) : 1.0;

      // Open Maw Crit: head height (2.15..3.35m), tight radius (<1.05m), front hemisphere (frontDot > 0.1)
      if (relY > 2.15 && relY <= 3.35 && horizD < 1.05 && frontDot > 0.1 && (this.chasing || this.specialState === "shriek")) {
        mult = 2.5;
        zone = "OPEN MAW CRIT";
        this.staggerTimer = Math.max(this.staggerTimer, 1.8);
        this.chaseElapsed = Math.max(0, this.chaseElapsed * 0.45);
        if (this.specialState === "shriek") {
          this.specialState = "none";
          if (this.shriekRing) this.shriekRing.visible = false;
          if (!fromGuard && g && g.ui) g.ui.toast("🎯 OPEN MAW CRIT (2.5x)! BANSHEE SHRIEK INTERRUPTED & SPEED CUT 55%!");
        }
      } else if (!this.chasing && relY > 1.75 && relY <= 2.75 && horizD < 1.25 && frontDot > 0.05) {
        // Raised Palm Stagger during 5-finger countdown!
        mult = 1.5;
        zone = "RAISED PALM STAGGER";
        this.fingerTimer = Math.max(0, this.fingerTimer - 2.0);
        this.staggerTimer = Math.max(this.staggerTimer, 0.9);
        if (!fromGuard && g && g.ui) g.ui.toast("✋ SHOT RAISED PALM! +2.0s COUNTDOWN STAGGER!");
      }
    }

    const finalDmg = amount * mult;
    this.hp = Math.max(0, this.hp - finalDmg);
    this.hitFlashTimer = 0.14;

    if (g && g.particles) {
      g.particles.emitRGB(
        this.gx, this.gy + 1.8, this.gz,
        (Math.random() - 0.5) * 6, 3.0 + Math.random() * 2, (Math.random() - 0.5) * 6,
        mult > 1.5 ? 0.95 : 0.45, mult > 1.5 ? 1.0 : 0.12, 0.12, 1.8, -5.0, 0.7
      );
    }

    if (this.hp <= 0) {
      this.alive = false;
      this.respawnTimer = 600;
      this.agitated = false;
      this.provoked = false;
      this.chasing = false;
      this.phase = 1;
      this.specialState = "none";
      this._leapArcY = 0;
      this._updateBossHud(false);
      if (this.mesh) this.mesh.visible = false;
      if (this.shriekRing) this.shriekRing.visible = false;
      if (this.wAudio) this.wAudio.playJumpscareStinger(0.85);

      if (g && g.particles) {
        g.particles.emitCrashBurst(this.gx, this.gy + 1.8, this.gz, 6.5, "rock", "clear");
        for (let k = 0; k < 24; k++) {
          const a = (k / 24) * Math.PI * 2;
          g.particles.emitRGB(
            this.gx, this.gy + 1.6, this.gz,
            Math.cos(a) * 14, 6 + Math.random() * 12, Math.sin(a) * 14,
            0.55, 1.0, 0.35, 2.8, -2.0, 2.2
          );
        }
      }
      const savedBastion = !!(this.breachedBastion && this.breachedBastion.aliveCount > 0);
      if (this.breachedBastion) {
        this.breachedBastion.underBreach = false;
        this.breachedBastion = null;
      }
      if (g) {
        const bonus = savedBastion ? 75000 : 0;
        if (typeof g.money === "number") g.money += (250000 + bonus);
        if (g.ui && g.ui.toast) {
          g.ui.toast(
            savedBastion
              ? "☠ ANOMALY-09 BANISHED! BASTION SAVED! +$325,000 BOUNTY & SAVIOR BONUS!"
              : "☠ ANOMALY-09 'PLAKUCHIY' BANISHED! +$250,000 Exclusion Zone Bounty!"
          );
        }
      }
      return { hit: true, killed: true, zone, dmg: finalDmg, dealt: finalDmg };
    }
    return { hit: true, killed: false, zone, dmg: finalDmg, dealt: finalDmg };
  }

  _enterPhase4(focusGx, focusGz, focusGy, game) {
    this.phase = 4;
    this.phaseTimer = 0;
    this.fingersRemaining = 5;
    this.fingerTimer = 0;
    this.chasing = false;
    this.chaseElapsed = 0;
    this.specialState = "none";
    this._leapArcY = 0;
    this.specialCd = 5.0;
    this._carSlamHits = 0;

    // Only teleport into vehicle headlights if player is NOT inside a sealed bastion and target point is valid!
    const playerInBastion = !!(this.world && this.world.isInsidePepelBastion && this.world.isInsidePepelBastion(focusGx, focusGz));
    const inVeh = !!(game && game.vehicle && !game.onFoot && !(game.planes && game.planes.activePlane) && !(game.boats && game.boats.activeBoat));
    if (inVeh && !playerInBastion && Math.hypot(this.gx - focusGx, this.gz - focusGz) > 22) {
      this._tmpVec3.set(0, 0, 1).applyQuaternion(game.vehicle.quat);
      const tx = focusGx + this._tmpVec3.x * 14.5;
      const tz = focusGz + this._tmpVec3.z * 14.5;
      if (!this._isPointBlocked(tx, tz, 1.4)) {
        this.gx = tx;
        this.gz = tz;
      }
    }

    // REAL IGNITION-KILL EMP: Requires LOS (blocked by sealed bastion walls!) and sets BOTH ignitionOn = false & engineRunning = false!
    const distNow = Math.hypot(this.gx - focusGx, this.gz - focusGz);
    if (inVeh && !playerInBastion && distNow < 160 && this._hasLineOfSight(focusGx, focusGy + 1.2, focusGz)) {
      game.vehicle.ignitionOn = false;
      game.vehicle.engineRunning = false;
      game.vehicle.rpm = 0;
      const distAtten = Math.max(0.25, 1.0 - distNow / 200);
      if (this.wAudio) this.wAudio.playIgnitionKillSound(distAtten);
      if (game.cameraShake !== undefined) game.cameraShake = Math.max(game.cameraShake, 0.75);
      if (game.ui && game.ui.toast) {
        game.ui.toast("⚠ PLAKUCHIY KILLED YOUR IGNITION! Hit [I] to crank starter before 5th finger closes!", true);
      }
    }
  }

  _isBlockedByClosedBastion(nx, nz) {
    const bastions = this.world && this.world.pepelBastions;
    if (!bastions || !bastions.length) return null;
    for (let i = 0; i < bastions.length; i++) {
      const b = bastions[i];
      const curIn = Math.abs(this.gx - b.cx) < b.halfW - 1.5 && Math.abs(this.gz - b.cz) < b.halfD - 1.5;
      const nextIn = Math.abs(nx - b.cx) < b.halfW + 1.8 && Math.abs(nz - b.cz) < b.halfD + 1.8;
      const nextStrictIn = Math.abs(nx - b.cx) < b.halfW - 1.8 && Math.abs(nz - b.cz) < b.halfD - 1.8;
      const gateOpenEnough = (b.gateSlide > 0.65);

      if (curIn) {
        // Already inside bastion: stay cleanly inside walls; can ONLY exit through an OPEN gate!
        if (!nextStrictIn) {
          const dGate = Math.hypot(nx - b.gateX, nz - b.gateZ);
          if (gateOpenEnough && dGate < b.gateHalfW + 3.0) {
            return null; // Exiting through open blast gate
          }
          return b; // Blocked by solid 12m concrete bastion walls when trying to escape!
        }
        return null;
      }

      if (nextIn) {
        // Outside bastion trying to enter: ONLY allowed through an OPEN blast gate (gateSlide > 0.65)!
        if (gateOpenEnough) {
          const dGate = Math.hypot(nx - b.gateX, nz - b.gateZ);
          if (dGate < b.gateHalfW + 3.2) {
            if (!b.underBreach) {
              b.underBreach = true;
              this.breachedBastion = b;
            }
            return null;
          }
        }
        return b; // Blocked by 12m concrete wall or closed steel blast gate!
      }
    }
    return null;
  }

  _updateCoriumGlobs(dt, focusGx, focusGy, focusGz, game) {
    const inPlane = !!(game && game.planes && game.planes.activePlane && !game.onFoot);
    const inBoat = !!(game && game.boats && game.boats.activeBoat && !game.onFoot);
    for (let i = this.coriumGlobs.length - 1; i >= 0; i--) {
      const g = this.coriumGlobs[i];
      g.life -= dt;
      g.vy -= 14.0 * dt;
      g.gx += g.vx * dt;
      g.gy += g.vy * dt;
      g.gz += g.vz * dt;
      if (this.world) this.world.toLocal(g.gx, g.gy, g.gz, g.mesh.position);
      const gy = this.world ? this.world.getBaseHeight(g.gx, g.gz) : 0;
      const dPl = Math.hypot(g.gx - focusGx, g.gz - focusGz);
      const dY = Math.abs(g.gy - (focusGy + 1.0));
      if (g.gy <= gy + 0.5 || (dPl < 3.5 && dY < 4.5) || g.life <= 0) {
        if (game && game.particles) {
          game.particles.emitCrashBurst(g.gx, Math.max(gy, g.gy), g.gz, 2.2, "rock", "clear");
          game.particles.emitRGB(g.gx, Math.max(gy, g.gy) + 0.8, g.gz, 0, 4.5, 0, 0.55, 1.0, 0.25, 3.2, -1.0, 2.5);
        }
        if (dPl < 9.5 && dY < 6.5 && game) {
          if (game.cameraShake !== undefined) game.cameraShake = Math.max(game.cameraShake, 0.65);
          if (game.onFoot && typeof game.damageLocalPlayer === "function") {
            game.damageLocalPlayer(22, "PLAKUCHIY CORIUM SPIT", null, true, null, false);
          } else if (!inPlane && !inBoat && game.vehicle && game.vehicle.vState && game.vehicle.vState.health) {
            game.vehicle.vState.health.body = Math.max(0, game.vehicle.vState.health.body - 14);
            game.vehicle.vState.health.tires = Math.max(0, (game.vehicle.vState.health.tires || 100) - 12);
          }
        }
        this.scene.remove(g.mesh);
        this.coriumGlobs.splice(i, 1);
      }
    }
  }

  update(dt, focusGx, focusGz, game) {
    if (!this.mesh || !this.rig) return;

    // Resolve actual 3D focus elevation & active craft
    const inPlane = !!(game && game.planes && game.planes.activePlane && !game.onFoot);
    const inBoat = !!(game && game.boats && game.boats.activeBoat && !game.onFoot);
    const focusGy = inPlane
      ? game.planes.activePlane.gy
      : (game && game.onFoot && game.playerFoot)
        ? game.playerFoot.y
        : (inBoat && game.boats.activeBoat.mesh ? game.boats.activeBoat.mesh.position.y : (game && game.vehicle && game.vehicle.pos ? game.vehicle.pos.y : (this.world ? this.world.getBaseHeight(focusGx, focusGz) : 0)));
    const playerAgl = inPlane ? (game.planes.activePlane.agl || Math.max(0, focusGy - (this.world ? this.world.getBaseHeight(focusGx, focusGz) : 0))) : 0;
    const playerAirborne = inPlane && playerAgl > 45;

    if (this.coriumGlobs.length > 0) this._updateCoriumGlobs(dt, focusGx, focusGy, focusGz, game);

    // Non-host multiplayer client: render host-synced state smoothly without running competing local AI!
    const isMpClient = !!(game && game.network && game.network.connected && !game.network.isHost && this._netRemoteState);
    if (isMpClient) {
      const distP = Math.hypot(this.gx - focusGx, this.gz - focusGz);
      const isBlinkingOut = (this.specialState === "blink_out");
      this.mesh.visible = this.alive && !isBlinkingOut && distP < 780;
      if (this.world) this.world.toLocal(this.gx, this.gy, this.gz, this.mesh.position);
      this.mesh.rotation.y = this.yaw;
      this._updateBossHud(this.alive && this.phase === 4 && distP < 650);
      const distAtten = Math.max(0, 1.0 - distP / 300);
      this._animateRig(dt, this.chasing ? 18 : (this.phase === 1 ? 3.2 : 0), distAtten, this.phase === 4 && this.chasing && (this.hp / this.maxHp) < 0.30);
      return;
    }

    // Host broadcasts authoritative Plakuchiy state at ~6.5 Hz when connected to peers
    if (game && game.network && game.network.connected && game.network.isHost && typeof game.network.sendPlakuchiySync === "function") {
      this._netSyncCd = (this._netSyncCd || 0) - dt;
      if (this._netSyncCd <= 0) {
        this._netSyncCd = 0.15;
        game.network.sendPlakuchiySync(this.getNetworkState());
      }
    }

    if (!this.alive) {
      this._updateBossHud(false);
      this.respawnTimer -= dt;
      if (this.respawnTimer <= 0) {
        this.alive = true;
        this.hp = this.maxHp;
        this.phase = 1;
        this.agitated = false;
        this.provoked = false;
        this.chasing = false;
        this._leapArcY = 0;
        const sp = this._findValidSpawnNear(this.cityCx, this.cityCz, 180, 520);
        if (sp) { this.gx = sp.x; this.gz = sp.z; }
      }
      this.mesh.visible = false;
      return;
    }

    const distPlayerCity = Math.hypot(focusGx - this.cityCx, focusGz - this.cityCz);
    if (distPlayerCity > 15500) {
      this.mesh.visible = false;
      this.agitated = false;
      this.provoked = false;
      this.chasing = false;
      this.phase = 1;
      this._leapArcY = 0;
      this._wasOnPepel = false;
      this._arrivalGrace = 25.0;
      this._updateBossHud(false);
      return;
    }

    // 25-second Spawn / Arrival Grace Period with validated spawn position (never inside a bastion or ocean!)
    if (!this._wasOnPepel) {
      this._wasOnPepel = true;
      this._arrivalGrace = 25.0;
      this.agitated = false;
      this.provoked = false;
      this.chasing = false;
      this.phase = 1;
      this._leapArcY = 0;
      const sp = this._findValidSpawnNear(focusGx, focusGz, 280, 360);
      if (sp) { this.gx = sp.x; this.gz = sp.z; }
    }
    if ((this._arrivalGrace || 0) > 0) this._arrivalGrace = Math.max(0, this._arrivalGrace - dt);

    let distP = Math.hypot(this.gx - focusGx, this.gz - focusGz);
    if (distP > 900 && !this.chasing && !this.breachedBastion) {
      const sp = this._findValidSpawnNear(focusGx, focusGz, 270, 340);
      if (sp) {
        this.gx = sp.x;
        this.gz = sp.z;
        distP = Math.hypot(this.gx - focusGx, this.gz - focusGz);
      }
    }

    const isBlinkingOut = (this.specialState === "blink_out");
    this.mesh.visible = !isBlinkingOut && distP < 780;
    const isNight = !!(game && game.weather && game.weather.isNight);
    const closeness = this._cityCloseness(focusGx, focusGz);
    const distAtten = Math.max(0, 1.0 - distP / 300);
    const hpFrac = this.hp / this.maxHp;
    const isFrenzy = (this.phase === 4 && this.chasing && hpFrac < 0.30);

    if (this.attackCd > 0) this.attackCd -= dt;
    if (this._ramCd > 0) this._ramCd -= dt;
    if (this.staggerTimer > 0) this.staggerTimer -= dt;
    if (this.hitFlashTimer > 0) this.hitFlashTimer -= dt;
    if (this.gateSlamCd > 0) this.gateSlamCd -= dt;
    if (this.specialCd > 0) this.specialCd -= dt;
    if (this.empReTriggerCd > 0) this.empReTriggerCd -= dt;

    this._updateBossHud(this.phase === 4 && distP < 650);

    const playerInBastion = !!(this.world && this.world.isInsidePepelBastion && this.world.isInsidePepelBastion(focusGx, focusGz));
    const hasPlayerLos = (distP < 280) ? this._hasLineOfSight(focusGx, focusGy + 1.4, focusGz) : false;

    // STRICT DAYTIME, AIRBORNE & SPAWN GRACE RULE:
    if ((!isNight && !this.provoked) || (this._arrivalGrace > 0 && !this.provoked) || playerAirborne) {
      this.agitated = false;
      this.chasing = false;
      this.phase = 1;
      this.fingersRemaining = 5;
      this.specialState = "none";
      this._leapArcY = 0;
    } else if (!this.agitated && isNight && this._arrivalGrace <= 0 && !playerInBastion && !playerAirborne && hasPlayerLos) {
      this.agitateRollCd -= dt;
      if (this.agitateRollCd <= 0 && distP < 240) {
        this.agitateRollCd = 4.5;
        const chance = 0.25 + closeness * 0.65;
        if (Math.random() < chance || distP < 52) {
          this.agitated = true;
          this.phase = 2;
          this.phaseTimer = 0;
          if (this.wAudio) this.wAudio.playWetThroatBurst(0.75, false, Math.max(0.35, distAtten));
        }
      }
    }

    // Target selection: During Bastion Breach, hunt armed guards & fleeing survivors inside first if closer!
    let targetX = focusGx, targetZ = focusGz;
    let targetVictim = null;
    if (this.breachedBastion && this.breachedBastion.survivors) {
      let bestD = distP * 0.85;
      for (const sv of this.breachedBastion.survivors) {
        if (!sv.alive) continue;
        const dSv = Math.hypot(sv.gx - this.gx, sv.gz - this.gz);
        const prio = sv.armed ? dSv * 0.65 : dSv;
        if (prio < bestD) { bestD = prio; targetX = sv.gx; targetZ = sv.gz; targetVictim = sv; }
      }
    } else if (playerInBastion && this.world && this.world.pepelBastions) {
      // If player is inside a bastion whose gate is OPEN, steer directly toward the open gate to breach!
      const pBast = this.world.isInsidePepelBastion(focusGx, focusGz);
      if (pBast && pBast.gateSlide > 0.65 && !this.breachedBastion) {
        targetX = pBast.gateX;
        targetZ = pBast.gateZ;
      }
    }

    const toTx = targetX - this.gx;
    const toTz = targetZ - this.gz;
    const distTarget = Math.hypot(toTx, toTz);
    const targetYaw = Math.atan2(toTx, toTz);
    let moveSpd = 0;

    // ------------------------------------------------------------------------
    // 4-PHASE STATE MACHINE + 6-MOVE BOSS ATTACK KIT
    // ------------------------------------------------------------------------
    if (this.phase === 1) {
      // Dossier: Backs away eerily if approached closely while calm; otherwise wanders weeping
      if (distP < 36 && !this.provoked) {
        const awayYaw = Math.atan2(this.gx - focusGx, this.gz - focusGz);
        this.yaw = this._turnTowards(this.yaw, awayYaw, dt * 4.5);
        moveSpd = 4.2;
      } else {
        this._wanderTimer -= dt;
        if (this._wanderTimer <= 0) {
          this._wanderTimer = 3.5 + Math.random() * 4.5;
          this._wanderAng += (Math.random() - 0.5) * 1.4;
        }
        this.yaw = this._turnTowards(this.yaw, this._wanderAng, dt * 2.5);
        moveSpd = 3.2;
      }
      this.sobCd -= dt;
      if (this.sobCd <= 0 && distP < 240) {
        this.sobCd = 6.0 + Math.random() * 5.0;
        if (this.wAudio) this.wAudio.playWetThroatBurst(0.45, true, distAtten);
      }
    } else if (this.phase === 2) {
      this.yaw = this._turnTowards(this.yaw, targetYaw, dt * 6.0);
      this.phaseTimer += dt;
      if ((distP > 360 || playerInBastion) && !this.provoked) {
        this.agitated = false; this.phase = 1;
      } else if (this.phaseTimer >= 4.5 || distP < 42) {
        this.phase = 3;
        this.phaseTimer = 0;
        if (this.wAudio) this.wAudio.playWetThroatBurst(0.95, false, Math.max(0.55, distAtten));
      }
    } else if (this.phase === 3) {
      this.yaw = this._turnTowards(this.yaw, targetYaw, dt * 7.5);
      this.phaseTimer += dt;
      if (this.phaseTimer >= 4.0) {
        this._enterPhase4(focusGx, focusGz, focusGy, game);
      }
    } else if (this.phase === 4) {
      this.yaw = this._turnTowards(this.yaw, targetYaw, dt * (this.chasing ? 6.5 : 8.0));
      if (!this.chasing) {
        const tickRate = (game && game.onFoot && distP < 28) ? 1.35 : 1.0;
        this.fingerTimer += dt * tickRate;
        const expectedLeft = Math.max(0, 5 - Math.floor(this.fingerTimer / 2.0));
        if (expectedLeft < this.fingersRemaining) {
          this.fingersRemaining = expectedLeft;
          if (this.wAudio) this.wAudio.playFingerSnapSound(this.fingersRemaining, distAtten);
          if (this.fingersRemaining <= 0) {
            this.chasing = true;
            this.chaseElapsed = 0;
            if (this.wAudio && this.wAudio.playBansheeWail) this.wAudio.playBansheeWail(distAtten);
            else if (this.wAudio) this.wAudio.playJumpscareStinger(distAtten);
          }
        }
      } else {
        this.chaseElapsed += dt;
        this._wailCd -= dt;
        if (this._wailCd <= 0 && distP < 240 && this.specialState === "none") {
          this._wailCd = 7.5 + Math.random() * 4.5;
          if (this.wAudio && this.wAudio.playBansheeWail) this.wAudio.playBansheeWail(distAtten * 0.85);
        }

        // Handle Active Special Boss Attacks!
        if (this.specialState === "shriek") {
          this.specialTimer += dt;
          if (this.shriekRing) {
            this.shriekRing.visible = true;
            const p = Math.min(1, this.specialTimer / 1.25);
            this.shriekRing.scale.setScalar(1.0 + p * 18.0);
            this.shriekRing.material.opacity = (1.0 - p) * 0.72;
            if (this.world) this.world.toLocal(this.gx, this.gy + 0.6, this.gz, this.shriekRing.position);
          }
          if (this.specialTimer >= 1.25) {
            this.specialState = "none";
            if (this.shriekRing) this.shriekRing.visible = false;
            if (this.wAudio && this.wAudio.playBansheeWail) this.wAudio.playBansheeWail(distAtten);
            const dY = Math.abs(focusGy - this.gy);
            // Requires 3D proximity + LOS (solid 12m bastion walls block sonic shriek!)
            if (distP < 42 && dY < 14 && hasPlayerLos && game) {
              if (game.cameraShake !== undefined) game.cameraShake = Math.max(game.cameraShake, 1.15);
              if (game.onFoot && typeof game.damageLocalPlayer === "function") {
                const kv = { x: Math.sin(this.yaw) * 11, y: 5.5, z: Math.cos(this.yaw) * 11 };
                game.damageLocalPlayer(18, "PLAKUCHIY BANSHEE SHRIEK", kv, true, null, false);
              } else if (!inPlane && !inBoat && game.vehicle && game.vehicle.vState && game.vehicle.vState.health) {
                game.vehicle.vState.health.glassHp = Math.max(0, (game.vehicle.vState.health.glassHp !== undefined ? game.vehicle.vState.health.glassHp : 100) - 24);
                if (game.vehicle.angVel) game.vehicle.angVel.y += (Math.random() - 0.5) * 1.4;
              }
              if (game.ui) game.ui.toast("🔊 BANSHEE SONIC SHRIEK SHATTERED YOUR GLASS!", true);
            }
          }
        } else if (this.specialState === "leap_windup") {
          this.specialTimer += dt;
          if (this.specialTimer >= 0.62) {
            this.specialState = "leaping";
            this.specialTimer = 0;
            this.leapStart = { x: this.gx, y: this.gy, z: this.gz };
            this.leapTarget = { x: targetX, y: this.world ? this.world.getBaseHeight(targetX, targetZ) : this.gy, z: targetZ };
            this.leapDur = Math.max(0.55, Math.min(1.05, distTarget / 34.0));
            if (this.wAudio) this.wAudio.playWetThroatBurst(1.0, false, Math.max(0.4, distAtten));
          }
        } else if (this.specialState === "leaping") {
          this.specialTimer += dt;
          const u = Math.min(1.0, this.specialTimer / this.leapDur);
          const nx = this.leapStart.x + (this.leapTarget.x - this.leapStart.x) * u;
          const nz = this.leapStart.z + (this.leapTarget.z - this.leapStart.z) * u;
          const blocked = this._isPointBlocked(nx, nz, 1.0);
          if (blocked) {
            // ALWAYS reset _leapArcY = 0 on interrupted leap so it never floats permanently in mid-air!
            this.specialState = "none";
            this._leapArcY = 0;
            if (game && game.audio && game.audio.playImpact) game.audio.playImpact(1.0);
          } else {
            this.gx = nx;
            this.gz = nz;
            this._leapArcY = Math.sin(u * Math.PI) * 9.5;
            if (u >= 1.0) {
              this.specialState = "none";
              this._leapArcY = 0;
              if (game && game.particles) game.particles.emitCrashBurst(this.gx, this.gy + 0.5, this.gz, 3.2, "rock", "clear");
              if (Math.hypot(this.gx - focusGx, this.gz - focusGz) < 8.5 && Math.abs(focusGy - this.gy) < 6.5 && game) {
                this._applyHeavyBossHit(game, "PREDATOR LEAP-SLAM", 45, 34, inPlane, inBoat);
              }
            }
          }
        } else if (this.specialState === "blink_out") {
          this.specialTimer += dt;
          if (this.specialTimer >= 0.80) {
            this.specialState = "none";
            let prefAng = this.yaw;
            if (game && !game.onFoot && !inPlane && !inBoat && game.vehicle && game.vehicle.quat) {
              this._tmpVec3.set(0, 0, 1).applyQuaternion(game.vehicle.quat);
              prefAng = Math.atan2(this._tmpVec3.z, this._tmpVec3.x);
            }
            const sp = this._findValidSpawnNear(focusGx, focusGz, 18, 26, prefAng);
            if (sp) {
              this.gx = sp.x; this.gz = sp.z;
            }
            if (game && game.particles) game.particles.emitCrashBurst(this.gx, this.gy + 1.5, this.gz, 2.8, "rock", "clear");
            if (this.wAudio) this.wAudio.playWetThroatBurst(1.0, false, Math.max(0.5, distAtten));
            if (game && game.ui && !playerInBastion) game.ui.toast("👁 ASH-BLINK AMBUSH! PLAKUCHIY TELEPORTED INTO YOUR HEADLIGHTS!", true);
          }
        } else if (this.specialState === "barrage") {
          this.specialTimer += dt;
          if (this.specialTimer >= 0.75) {
            this.specialState = "none";
            const baseYaw = Math.atan2(targetX - this.gx, targetZ - this.gz);
            for (const spread of [-0.16, 0, 0.16]) {
              const a = baseYaw + spread;
              const spd = Math.max(26, Math.min(58, distTarget * 0.95));
              const m = new THREE.Mesh(this._coriumGeo, this._coriumMat);
              this.scene.add(m);
              this.coriumGlobs.push({
                mesh: m, gx: this.gx, gy: this.gy + 2.4, gz: this.gz,
                vx: Math.sin(a) * spd, vy: 11.5, vz: Math.cos(a) * spd, life: 4.5
              });
            }
            if (this.wAudio) this.wAudio.playWetThroatBurst(0.95, false, Math.max(0.4, distAtten));
          }
        } else {
          // Normal Chase Movement using Dossier Power Curve: 20 + 300 * (t / 28)^3.4 km/h
          const curveKmh = 20.0 + 300.0 * Math.pow(Math.min(1.05, this.chaseElapsed / 28.0), 3.4);
          const capMs = (game && game.onFoot) ? (13.0 + closeness * 13.0) : (curveKmh / 3.6);
          moveSpd = (this.staggerTimer > 0) ? (capMs * 0.25) : capMs;

          // Trigger Boss Special Attacks (only with LOS when targeting player!)
          if (this.specialCd <= 0 && this.staggerTimer <= 0 && !targetVictim && hasPlayerLos) {
            const cdMult = isFrenzy ? 0.65 : 1.0;
            const roll = Math.random();
            if (hpFrac < 0.60 && distP > 38 && distP < 160 && !playerInBastion && roll < 0.34) {
              this.specialState = "blink_out"; this.specialTimer = 0; this.specialCd = 11.5 * cdMult;
              if (game && game.particles) game.particles.emitCrashBurst(this.gx, this.gy + 1.5, this.gz, 2.5, "rock", "clear");
            } else if (hpFrac < 0.50 && distP > 36 && distP < 125 && roll < 0.62) {
              this.specialState = "barrage"; this.specialTimer = 0; this.specialCd = 9.0 * cdMult;
            } else if (distP > 14 && distP < 36 && Math.abs(focusGy - this.gy) < 8 && roll < 0.65) {
              this.specialState = "leap_windup"; this.specialTimer = 0; this.specialCd = 8.0 * cdMult;
            } else if (distP < 38) {
              this.specialState = "shriek"; this.specialTimer = 0; this.specialCd = 10.5 * cdMult;
              if (this.wAudio) this.wAudio.playWetThroatBurst(1.0, false, Math.max(0.5, distAtten));
            }
          }

          // Periodic Ignition-Kill EMP Re-Trigger (requires LOS, sets ignitionOn = false!)
          if (this.empReTriggerCd <= 0 && distP < 24 && hasPlayerLos && !playerInBastion && game && !game.onFoot && !inPlane && !inBoat && game.vehicle && game.vehicle.engineRunning) {
            this.empReTriggerCd = 22.0;
            game.vehicle.ignitionOn = false;
            game.vehicle.engineRunning = false;
            game.vehicle.rpm = 0;
            if (this.wAudio) this.wAudio.playIgnitionKillSound(Math.max(0.4, distAtten));
            if (game.ui) game.ui.toast("⚡ PLAKUCHIY EMP PULSE KILLED YOUR IGNITION! Hit [I]!", true);
          }

          // Break chase if player escapes > 680m or climbs > 45m AGL in aircraft
          if (distP > 680 || playerAirborne) {
            this.agitated = false; this.provoked = false; this.chasing = false;
            this.phase = 1; this.fingersRemaining = 5; this.specialState = "none";
            this._leapArcY = 0;
            if (this.breachedBastion) { this.breachedBastion.underBreach = false; this.breachedBastion = null; }
          }
        }
      }
    }

    // Apply obstacle-aware movement (multi-angle feeler steering around buildings, cliffs, water & bastion walls!)
    const standOff = (!targetVictim && game && !game.onFoot) ? 4.0 : 1.4;
    let actualSpd = 0;
    if (moveSpd > 0.01 && distTarget > standOff && this.specialState === "none") {
      const stepDist = moveSpd * dt;
      const steerOffsets = [0, 0.58, -0.58, 1.15, -1.15, 1.75, -1.75];
      let moved = false;
      let hitBastion = null;
      for (let si = 0; si < steerOffsets.length; si++) {
        const tryYaw = this.yaw + steerOffsets[si];
        const nx = this.gx + Math.sin(tryYaw) * stepDist;
        const nz = this.gz + Math.cos(tryYaw) * stepDist;
        const blk = this._isPointBlocked(nx, nz, 1.05);
        if (!blk) {
          this.gx = nx;
          this.gz = nz;
          if (si > 0) this.yaw = this._turnTowards(this.yaw, tryYaw, dt * 8.0);
          moved = true;
          actualSpd = moveSpd;
          break;
        } else if (si === 0 && blk.kind === "bastion") {
          hitBastion = blk.bastion;
        }
      }
      if (!moved && hitBastion && this.gateSlamCd <= 0) {
        this.gateSlamCd = 3.2;
        if (game && game.audio && game.audio.playImpact) game.audio.playImpact(1.0);
        if (game && game.cameraShake !== undefined && distP < 65) game.cameraShake = Math.max(game.cameraShake, 0.72);
        if (game && game.particles) game.particles.emitCrashBurst(this.gx, this.gy + 2.0, this.gz, 2.2, "rock", "clear");
        if (game && game.ui && distP < 85) game.ui.toast(`🛡 PLAKUCHIY SLAMMED THE CLOSED ${hitBastion.name.toUpperCase()} BLAST GATE!`, true);
      }
    }
    this._lastMoveSpd = actualSpd;

    // Grounding with tunnel bore awareness!
    let groundY = this.world ? this.world.getBaseHeight(this.gx, this.gz) : 0;
    if (this.world && this.world.getTunnelInfoAt) {
      const tHit = this.world.getTunnelInfoAt(this.gx, this.gz);
      if (tHit && tHit.inBore && Number.isFinite(tHit.floorY)) {
        groundY = groundY * (1.0 - tHit.blend) + tHit.floorY * tHit.blend;
      }
    }
    this.gy = groundY + (this._leapArcY || 0);
    if (this.world) this.world.toLocal(this.gx, this.gy, this.gz, this.mesh.position);
    this.mesh.rotation.y = this.yaw;

    // ------------------------------------------------------------------------
    // BASTION MASSACRE: KILLING DEFENDING GUARDS & FLEEING CITIZENS INSIDE!
    // ------------------------------------------------------------------------
    if (targetVictim && targetVictim.alive && distTarget < 3.4 && this.attackCd <= 0) {
      this.attackCd = 1.15;
      targetVictim.alive = false;
      if (targetVictim.mesh) {
        targetVictim.mesh.rotation.x = Math.PI * 0.48;
        targetVictim.mesh.position.y -= 0.72;
      }
      if (this.breachedBastion) {
        this.breachedBastion.aliveCount = Math.max(0, (this.breachedBastion.aliveCount || 1) - 1);
      }
      if (this.wAudio) this.wAudio.playWetThroatBurst(1.0, false, Math.max(0.45, distAtten));
      if (game && game.particles) {
        game.particles.emitRGB(targetVictim.gx, targetVictim.gy + 1.1, targetVictim.gz, 0, 3.2, 0, 0.78, 0.08, 0.08, 2.0, -6.0, 0.85);
      }
      if (game && game.ui && distP < 120) {
        game.ui.toast(
          targetVictim.armed
            ? "☠ PLAKUCHIY TORE APART A BASTION MILITIA GUARD!"
            : "☠ PLAKUCHIY SLAUGHTERED A FLEEING SURVIVOR INSIDE THE BASTION!",
          true
        );
      }
    }

    // ------------------------------------------------------------------------
    // 3D CONTACT / ATTACK ON PLAYER (No roof hits, balanced ramming, real craft targeting!)
    // ------------------------------------------------------------------------
    const dYPlayer = Math.abs(focusGy - this.gy);
    if (distP < 5.5 && dYPlayer < 5.5 && game && this.specialState === "none") {
      let closingRamKmh = 0;
      let isFrontRam = false;
      if (!game.onFoot && !inPlane && !inBoat && game.vehicle && game.vehicle.vel && game.vehicle.pos) {
        const toWx = this.gx - game.vehicle.pos.x;
        const toWz = this.gz - game.vehicle.pos.z;
        const toDist = Math.hypot(toWx, toWz);
        if (toDist > 0.05) {
          const dirX = toWx / toDist;
          const dirZ = toWz / toDist;
          const closingMps = (game.vehicle.vel.x * dirX) + (game.vehicle.vel.z * dirZ);
          closingRamKmh = closingMps * 3.6;
          if (game.vehicle.quat) this._tmpVec3.set(0, 0, 1).applyQuaternion(game.vehicle.quat);
          else this._tmpVec3.set(0, 0, 1);
          const fwdDot = this._tmpVec3.x * dirX + this._tmpVec3.z * dirZ;
          const activeDrive = !!(game.keys && (game.keys.KeyW || game.keys.ArrowUp));
          isFrontRam = (fwdDot > 0.45) && (closingRamKmh > 70) && (activeDrive || closingRamKmh > 95);
        }
      }
      if (isFrontRam && this._ramCd <= 0) {
        // High-speed deliberate front ram deals damage + staggers (with cooldown & impact recoil on non-armored cars!)
        this._ramCd = 4.5;
        this.damage(Math.min(480, closingRamKmh * 2.2), { x: this.gx, y: this.gy + 1.6, z: this.gz }, game);
        this.staggerTimer = 1.4;
        this.attackCd = 1.6;
        const isArmored = !!(game.vehicle.spec && (game.vehicle.spec.isTracked || game.vehicle.spec.armor));
        if (!isArmored && game.vehicle.vState && game.vehicle.vState.health) {
          game.vehicle.vState.health.body = Math.max(5, (game.vehicle.vState.health.body || 100) - 12);
          game.vehicle.vState.health.radiator = Math.max(5, (game.vehicle.vState.health.radiator || 100) - 10);
          if (game.vehicle.vel) {
            game.vehicle.vel.x *= 0.62;
            game.vehicle.vel.z *= 0.62;
          }
        }
        if (game.audio && game.audio.playImpact) game.audio.playImpact(0.95);
        if (game.ui) game.ui.toast(`💥 RAMMED PLAKUCHIY AT ${Math.round(closingRamKmh)} KM/H! STAGGERED!`);
      } else if (this.chasing && this.attackCd <= 0) {
        this._applyHeavyBossHit(game, "CLAW SLAM", 52, 28, inPlane, inBoat);
      }
    }

    this._animateRig(dt, actualSpd, distAtten, isFrenzy);
  }

  _applyHeavyBossHit(game, label, footDmg, carDmg, inPlane = false, inBoat = false) {
    this.attackCd = 1.55;
    if (this.wAudio) this.wAudio.playJumpscareStinger(0.85);
    if (game.cameraShake !== undefined) game.cameraShake = Math.max(game.cameraShake, 1.15);

    if (game.onFoot) {
      const kv = { x: Math.sin(this.yaw) * 11.5, y: 6.8, z: Math.cos(this.yaw) * 11.5 };
      if (typeof game.damageLocalPlayer === "function") {
        game.damageLocalPlayer(footDmg, "ANOMALY-09 PLAKUCHIY", kv, false, null, false);
        if ((game.playerHp || 0) <= 0) {
          this._triggerJumpscareFlash(game, `Torn apart by ANOMALY-09 'Plakuchiy' (${label}) — Recovering at nearest Garage (-$400)`);
        } else if (game.ui) {
          game.ui.toast(`☠ PLAKUCHIY ${label}! Run or shoot its Open Maw!`, true);
        }
      }
    } else if (inPlane || inBoat) {
      // Never damage the player's parked car miles away when they are in a low-flying plane or boat!
      if (inPlane && game.planes && game.planes.activePlane) {
        const pl = game.planes.activePlane;
        if (typeof pl.hp === "number") pl.hp = Math.max(0, pl.hp - carDmg * 1.4);
      }
      if (game.audio && game.audio.playImpact) game.audio.playImpact(1.0);
      if (game.ui) game.ui.toast(`☠ PLAKUCHIY ${label} STRUCK YOUR CRAFT!`, true);
    } else if (game.vehicle && game.vehicle.vState && game.vehicle.vState.health) {
      const h = game.vehicle.vState.health;
      const isArmored = !!(game.vehicle.spec && (game.vehicle.spec.isTracked || game.vehicle.spec.armor));
      const mult = isArmored ? 0.45 : 1.0;
      h.body = Math.max(0, (h.body !== undefined ? h.body : 100) - carDmg * mult);
      h.engine = Math.max(0, (h.engine !== undefined ? h.engine : 100) - carDmg * 0.55 * mult);
      h.radiator = Math.max(0, (h.radiator !== undefined ? h.radiator : 100) - carDmg * 0.50 * mult);
      h.glassHp = Math.max(0, (h.glassHp !== undefined ? h.glassHp : 100) - 32 * mult);
      if (game.vehicle.vel) {
        game.vehicle.vel.x += Math.sin(this.yaw) * (isArmored ? 4.2 : 14.5);
        game.vehicle.vel.z += Math.cos(this.yaw) * (isArmored ? 4.2 : 14.5);
        game.vehicle.vel.y += isArmored ? 0.9 : 4.0;
      }
      if (game.vehicle.angVel) {
        game.vehicle.angVel.z += (Math.random() < 0.5 ? -1 : 1) * (isArmored ? 0.25 : 1.8);
      }
      if (game.audio && game.audio.playImpact) game.audio.playImpact(1.0);
      this._carSlamHits++;
      if (h.body <= 5) {
        this._triggerJumpscareFlash(game, `Plakuchiy ripped open your wrecked rig (${label}) — Recovering at nearest Garage (-$400)`);
      } else if (game.ui) {
        game.ui.toast(`☠ PLAKUCHIY ${label} SLAMMED YOUR RIG! (Body ${Math.round(h.body)}% • Engine ${Math.round(h.engine)}%)`, true);
      }
    }
  }

  _animateRig(dt, moveSpd, distAtten, isFrenzy = false) {
    const r = this.rig;
    const t = performance.now() * 0.001;
    const spdNorm = Math.min(1.0, moveSpd / 65.0);
    const blend = Math.min(1, dt * 11.0);
    const lerp = (a, b) => a + (b - a) * blend;

    // Hit-flash emissive tint on face skin when taking boss damage (respecting thermal mode!)
    if (r.matFaceSkin) {
      if (this.hitFlashTimer > 0) r.matFaceSkin.emissive.setHex(0xaa2222);
      else r.matFaceSkin.emissive.setHex(this._thermalMode ? 0xd8f8ff : 0x000000);
    }

    // Exposed heart pulsing
    if (r.heartOrgan) {
      const rate = (isFrenzy || this.specialState === "leap_windup") ? 18.0 : (this.chasing ? 11.0 : 4.2);
      const beat = 1.0 + Math.pow(Math.max(0, Math.sin(t * rate)), 6) * (isFrenzy ? 0.30 : 0.16);
      r.heartOrgan.scale.set(0.95 * beat, 1.34 * beat, 0.88 * beat);
    }

    // Maw glow telegraph
    if (r.matMawGlow) {
      const glow = (this.specialState === "shriek" || this.specialState === "barrage") ? (0.55 + Math.sin(t * 24) * 0.3) : 0.0;
      r.matMawGlow.opacity = glow;
    }

    // Smooth upward pupil roll into upper lids in Phase 4!
    const tgtRoll = (this.phase === 4) ? 1.0 : 0.0;
    this._pupilRoll += (tgtRoll - this._pupilRoll) * Math.min(1, dt * 6.0);
    if (r.leftPupil && r.rightPupil) {
      if (this._pupilBaseY === undefined) this._pupilBaseY = r.leftPupil.position.y;
      r.leftPupil.position.y = this._pupilBaseY + this._pupilRoll * 0.032;
      r.rightPupil.position.y = this._pupilBaseY + this._pupilRoll * 0.032;
      r.leftPupil.visible = this._pupilRoll < 0.85;
      r.rightPupil.visible = this._pupilRoll < 0.85;
    }

    // Phase 3 Cheshire grin stretch
    if (r.upperLipGroup) {
      const grinStretch = (this.phase === 3) ? 1.48 : (this.phase === 4 ? 1.28 : 1.0);
      r.upperLipGroup.scale.set(grinStretch, this.phase === 3 ? 1.25 : 1.0, 1.0);
    }

    // Legs + Pelvis (fixes mid-leap T-pose by tucking knees dynamically!)
    let tgtPelvisY = 1.32;
    let tgtHipL = 0, tgtHipR = 0, tgtKneeL = 0, tgtKneeR = 0;
    if (this.specialState === "leap_windup") {
      tgtPelvisY = 0.88;
      tgtHipL = -0.85; tgtKneeL = 1.45;
      tgtHipR = -0.85; tgtKneeR = 1.45;
    } else if (this.specialState === "leaping") {
      tgtPelvisY = 1.18;
      tgtHipL = -0.95; tgtKneeL = 1.55;
      tgtHipR = -0.55; tgtKneeR = 1.15;
    } else if (moveSpd > 0.5) {
      this.stepPhase += dt * (4.5 + spdNorm * 16.0);
      const s = Math.sin(this.stepPhase);
      if (s * this._lastStepSign < 0 && this.chasing && this.wAudio) {
        this.wAudio.playFootfallThud(spdNorm, distAtten);
      }
      this._lastStepSign = s >= 0 ? 1 : -1;
      tgtHipL = s * (0.48 + spdNorm * 0.72);
      tgtHipR = -s * (0.48 + spdNorm * 0.72);
      tgtKneeL = Math.max(0, -s) * 0.92;
      tgtKneeR = Math.max(0, s) * 0.92;
      tgtPelvisY = 1.32 + Math.abs(Math.cos(this.stepPhase)) * (0.06 + spdNorm * 0.14);
    } else {
      tgtPelvisY = 1.32 + Math.sin(t * 2.2) * 0.025;
    }
    r.pelvis.position.y = lerp(r.pelvis.position.y, tgtPelvisY);
    r.legL.hip.rotation.x = lerp(r.legL.hip.rotation.x, tgtHipL);
    r.legR.hip.rotation.x = lerp(r.legR.hip.rotation.x, tgtHipR);
    r.legL.knee.rotation.x = lerp(r.legL.knee.rotation.x, tgtKneeL);
    r.legR.knee.rotation.x = lerp(r.legR.knee.rotation.x, tgtKneeR);

    // Upper body, spine, head & arms with smooth pose blending (fixes leap_windup overwrite bug!)
    let tgtSpineX = 0.0, tgtHeadX = 0.0, tgtHeadY = 0.0, tgtHeadZ = 0.0;
    let tgtArmLX = 0.0, tgtArmLZ = 0.12, tgtElbL = -0.18;
    let tgtArmRX = 0.0, tgtArmRZ = -0.12, tgtElbR = -0.18;
    let jawDrop = 0.0;

    if (this.specialState === "leap_windup") {
      tgtSpineX = 0.74;
      tgtHeadX = -0.35;
      tgtArmLX = -0.65; tgtArmLZ = 0.45; tgtElbL = -0.95;
      tgtArmRX = -0.65; tgtArmRZ = -0.45; tgtElbR = -0.95;
      jawDrop = 0.24;
    } else if (this.specialState === "leaping") {
      tgtSpineX = 0.52;
      tgtHeadX = -0.25;
      tgtArmLX = -2.25; tgtArmLZ = 0.35; tgtElbL = -0.25;
      tgtArmRX = -2.25; tgtArmRZ = -0.35; tgtElbR = -0.25;
      jawDrop = 0.28;
    } else if (this.phase === 1) {
      tgtSpineX = 0.34 + Math.sin(t * 5.2) * 0.04;
      tgtHeadX = 0.22;
      tgtArmLX = -1.95; tgtArmLZ = -0.22; tgtElbL = -1.28;
      tgtArmRX = -1.95; tgtArmRZ = 0.22; tgtElbR = -1.28;
    } else if (this.phase === 2) {
      tgtSpineX = 0.04; tgtHeadX = -0.05;
      tgtArmLX = 0.08; tgtArmLZ = 0.12; tgtElbL = -0.18;
      tgtArmRX = 0.08; tgtArmRZ = -0.12; tgtElbR = -0.18;
      jawDrop = 0.02;
    } else if (this.phase === 3) {
      tgtSpineX = -0.06;
      tgtHeadX = -0.08; tgtHeadY = Math.sin(t * 19) * 0.08; tgtHeadZ = Math.cos(t * 23) * 0.14;
      tgtArmLX = 0.15; tgtArmLZ = 0.22; tgtElbL = -0.25;
      tgtArmRX = -0.65; tgtArmRZ = -0.22; tgtElbR = -0.45;
      jawDrop = 0.065 + Math.sin(t * 10) * 0.014;
    } else if (this.phase === 4 && !this.chasing) {
      tgtSpineX = -0.08;
      tgtHeadX = -0.12; tgtHeadY = Math.sin(t * 16) * 0.04; tgtHeadZ = Math.sin(t * 11) * 0.06;
      tgtArmLX = 0.15; tgtArmLZ = 0.18; tgtElbL = -0.25;
      tgtArmRX = -2.35; tgtArmRZ = -0.22; tgtElbR = -0.35;
      jawDrop = 0.12 + (5 - this.fingersRemaining) * 0.025;
    } else {
      tgtSpineX = (this.specialState === "shriek") ? -0.32 : 0.44;
      tgtHeadX = (this.specialState === "shriek") ? -0.45 : -0.28;
      tgtHeadZ = Math.sin(t * 18) * 0.06;
      const sw = Math.sin(this.stepPhase);
      tgtArmLX = -1.15 - sw * 0.75; tgtArmLZ = 0.28; tgtElbL = -0.45;
      tgtArmRX = -1.15 + sw * 0.75; tgtArmRZ = -0.28; tgtElbR = -0.45;
      jawDrop = (this.specialState === "shriek" || isFrenzy) ? (0.28 + Math.sin(t * 24) * 0.025) : (0.23 + Math.sin(t * 18) * 0.020);
    }

    r.spinePivot.rotation.x = lerp(r.spinePivot.rotation.x, tgtSpineX);
    r.headPivot.rotation.x = lerp(r.headPivot.rotation.x, tgtHeadX);
    r.headPivot.rotation.y = lerp(r.headPivot.rotation.y, tgtHeadY);
    r.headPivot.rotation.z = lerp(r.headPivot.rotation.z, tgtHeadZ);
    r.armL.shoulder.rotation.x = lerp(r.armL.shoulder.rotation.x, tgtArmLX);
    r.armL.shoulder.rotation.z = lerp(r.armL.shoulder.rotation.z, tgtArmLZ);
    r.armL.elbow.rotation.x = lerp(r.armL.elbow.rotation.x, tgtElbL);
    r.armR.shoulder.rotation.x = lerp(r.armR.shoulder.rotation.x, tgtArmRX);
    r.armR.shoulder.rotation.z = lerp(r.armR.shoulder.rotation.z, tgtArmRZ);
    r.armR.elbow.rotation.x = lerp(r.armR.elbow.rotation.x, tgtElbR);

    r.jawPivot.position.y = 0.046 - jawDrop;
    r.jawPivot.rotation.x = jawDrop * 2.5;
    if (r.mouthGullet) {
      r.mouthGullet.scale.y = 1.0 + jawDrop * 8.5;
      r.mouthGullet.position.y = 0.044 - jawDrop * 0.48;
    }
    if (r.leftTendonMesh && r.rightTendonMesh) {
      const tSc = 1.0 + jawDrop * 8.0;
      r.leftTendonMesh.scale.y = tSc; r.rightTendonMesh.scale.y = tSc;
      r.leftTendonMesh.position.y = 0.065 - jawDrop * 0.48;
      r.rightTendonMesh.position.y = 0.065 - jawDrop * 0.48;
    }

    // Individually curl the 5 gleaming-bone 3-joint fingers (thumb curls cleanly across palm around Z!)
    const cf = r.countdownFingers || [];
    for (let fi = 0; fi < cf.length; fi++) {
      const f = cf[fi];
      const isCurled = (this.phase === 4) && (fi >= this.fingersRemaining);
      const tgt = isCurled ? 1.0 : 0.0;
      f.curlProgress += (tgt - f.curlProgress) * Math.min(1, dt * 12);
      if (fi === 4) {
        // Thumb folds across the palm cleanly
        f.mcpPivot.rotation.z = f.curlProgress * 0.95;
        f.pipPivot.rotation.x = -f.curlProgress * 0.85;
        f.dipPivot.rotation.x = -f.curlProgress * 0.65;
      } else {
        f.mcpPivot.rotation.x = -f.curlProgress * 1.15;
        f.pipPivot.rotation.x = -f.curlProgress * 1.35;
        f.dipPivot.rotation.x = -f.curlProgress * 1.05;
      }
    }
  }
};
