// ============================================================================
// js/cryptids/wraith_ai.js — ANOMALY-09: "Plakuchiy" (Site-140 Wraith Boss)
// Dossier-Faithful 4-Phase Escalation + 6-Move Boss Attack Kit + Bastion Breach Massacre!
//   • Phase 1: Weeping Roam (Invulnerable — bullets spark static & escalate!)
//   • Phase 2: Roadside Stare (Geiger radio static rises)
//   • Phase 3: Cheshire Grin (Animated U-grin stretches + erratic twitching)
//   • Phase 4: 5-Finger Countdown (Teleports in headlights, kills vehicle.engineRunning = false,
//              pupils roll up into pure black voids, 2.0s/finger) -> Corporeal 2,500 HP Boss!
//   • 6-Move Kit: Ignition-Kill EMP, Banshee Sonic Shriek (Open Maw 2.5x Crit),
//              Predator Leap-Slam, Ash-Blink Headlight Ambush (<60% HP),
//              Corium Ash-Barrage (<50% HP), Final Frenzy (<30% HP)!
//   • Bastion Breach: Physically blocked by closed blast gates; breaches open gates
//              triggering red alarms, fleeing survivors & militia last-stand massacre!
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

    const pc = KK.PEPEL_CITY || { cx: 68000, cz: -68000, ringRadius: 1240 };
    this.cityCx = pc.cx;
    this.cityCz = pc.cz;
    this.gx = pc.cx + 260;
    this.gy = 0;
    this.gz = pc.cz - 180;
    this.yaw = 0;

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
    this.sobCd = 2.0;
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
    this.coriumGlobs = [];
    this.shriekRing = null;

    // Bastion Gate Slam / Breach State
    this.breachedBastion = null;
    this.gateProwlTimer = 0;
    this.gateSlamCd = 0;
    this._carSlamHits = 0;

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

  _cityCloseness(px, pz) {
    const d = Math.hypot(px - this.cityCx, pz - this.cityCz);
    return Math.max(0, Math.min(1, 1.0 - (d - 450) / 2750));
  }

  _updateBossHud(visible) {
    let bar = document.getElementById("kk-plakuchiy-bossbar");
    if (!visible) {
      if (bar) bar.style.display = "none";
      return;
    }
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
    bar.style.display = "block";
    const pct = Math.max(0, Math.min(100, (this.hp / this.maxHp) * 100));
    const fill = document.getElementById("kk-plk-fill");
    const hpTxt = document.getElementById("kk-plk-hp");
    const sub = document.getElementById("kk-plk-sub");
    if (fill) {
      fill.style.width = `${pct.toFixed(1)}%`;
      fill.style.background = pct < 30
        ? "linear-gradient(90deg,#991b1b,#ef4444)"
        : "linear-gradient(90deg,#dc2626,#84cc16)";
    }
    if (hpTxt) hpTxt.textContent = `${Math.ceil(this.hp)} / ${this.maxHp} HP`;
    if (sub) {
      if (!this.chasing) sub.textContent = `⚠ COUNTDOWN: ${this.fingersRemaining} FINGERS LEFT — HIT [I] OR SHOOT RAISED PALM (+2s)!`;
      else if (this.specialState === "shriek") sub.textContent = "🔊 BANSHEE SHRIEK WINDUP — SHOOT OPEN MAW FOR 2.5x CRIT INTERRUPT!";
      else if (pct < 30) sub.textContent = "☠ FINAL FRENZY — UNHINGED RAGE! AIM FOR THE OPEN MAW!";
      else sub.textContent = "SHOOT OPEN MAW (2.5x CRIT + 55% STAGGER) • CLOSE BASTION GATES [N]!";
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
    if (this.wAudio) this.wAudio.playJumpscareStinger();
    if (game && game._triggerStatusOverlay) {
      game.playerHp = 0;
      game._triggerStatusOverlay("ELIMINATED", subtitle || "Caught by ANOMALY-09 'Plakuchiy' — Recovering at nearest Garage (-$400)", 400);
    }
  }

  damage(amount, hitWorldPos = null, game = null, fromGuard = false) {
    if (!this.alive || amount <= 0) return { hit: false };

    // Dossier Rule: Phases 1–3 are spectral/invulnerable — bullets spark static & accelerate escalation into Phase 4!
    if (this.phase < 4) {
      this.agitated = true;
      this.provoked = true;
      this.phaseTimer += 2.2;
      if (this.phase === 1) { this.phase = 2; this.phaseTimer = 0; }
      else if (this.phase === 2 && this.phaseTimer >= 2.0) { this.phase = 3; this.phaseTimer = 0; }
      if (this.wAudio) this.wAudio.playWetThroatBurst(0.85, false, 0.9);
      if (game && game.particles) {
        game.particles.emitRGB(this.gx, this.gy + 1.8, this.gz, (Math.random() - 0.5) * 4, 2.5, (Math.random() - 0.5) * 4, 0.65, 1.0, 0.45, 1.6, 0, 0.5);
      }
      if (!fromGuard && game && game.ui && (!this._invulnToastAt || performance.now() - this._invulnToastAt > 2500)) {
        this._invulnToastAt = performance.now();
        game.ui.toast("⚡ BULLETS PASS INTO STATIC (PHASE " + this.phase + ") — YOU PROVOKED IT! ESCALATING TO PHASE 4!", true);
      }
      return { hit: true, killed: false, zone: "STATIC (ESCALATING)", dmg: 0 };
    }

    // PHASE 4: CORPOREAL 2,500 HP BOSS!
    let mult = 1.0;
    let zone = "TORSO";
    if (hitWorldPos) {
      const relY = (hitWorldPos.y || 0) - this.gy;
      if (relY > 2.35 && (this.chasing || this.specialState === "shriek")) {
        mult = 2.5;
        zone = "OPEN MAW CRIT";
        this.staggerTimer = Math.max(this.staggerTimer, 1.8);
        this.chaseElapsed = Math.max(0, this.chaseElapsed * 0.42); // Cuts acceleration curve by ~55%!
        if (this.specialState === "shriek") {
          this.specialState = "none";
          if (this.shriekRing) this.shriekRing.visible = false;
          if (!fromGuard && game && game.ui) game.ui.toast("🎯 OPEN MAW CRIT (2.5x)! BANSHEE SHRIEK INTERRUPTED & SPEED CUT 55%!");
        }
      } else if (!this.chasing && relY > 1.65 && relY <= 2.5) {
        mult = 1.5;
        zone = "RAISED PALM STAGGER";
        this.fingerTimer = Math.max(0, this.fingerTimer - 2.0); // +2.0s countdown stagger!
        this.staggerTimer = Math.max(this.staggerTimer, 0.9);
        if (!fromGuard && game && game.ui) game.ui.toast("✋ SHOT RAISED PALM! +2.0s COUNTDOWN STAGGER!");
      }
    }

    const finalDmg = amount * mult;
    this.hp = Math.max(0, this.hp - finalDmg);
    this.hitFlashTimer = 0.14;

    if (game && game.particles) {
      game.particles.emitRGB(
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
      this._updateBossHud(false);
      if (this.mesh) this.mesh.visible = false;
      if (this.shriekRing) this.shriekRing.visible = false;
      if (this.wAudio) this.wAudio.playJumpscareStinger();

      // Dramatic Cherenkov-ash death implosion!
      if (game && game.particles) {
        game.particles.emitCrashBurst(this.gx, this.gy + 1.8, this.gz, 6.5, "rock", "clear");
        for (let k = 0; k < 24; k++) {
          const a = (k / 24) * Math.PI * 2;
          game.particles.emitRGB(
            this.gx, this.gy + 1.6, this.gz,
            Math.cos(a) * 14, 6 + Math.random() * 12, Math.sin(a) * 14,
            0.55, 1.0, 0.35, 2.8, -2.0, 2.2
          );
        }
      }
      if (game) {
        const savedBastion = !!(this.breachedBastion && this.breachedBastion.aliveCount > 0);
        const bonus = savedBastion ? 75000 : 0;
        if (typeof game.money === "number") game.money += (250000 + bonus);
        if (this.breachedBastion) {
          this.breachedBastion.underBreach = false;
          this.breachedBastion = null;
        }
        if (game.ui && game.ui.toast) {
          game.ui.toast(
            savedBastion
              ? "☠ ANOMALY-09 BANISHED! BASTION SAVED! +$325,000 BOUNTY & SAVIOR BONUS!"
              : "☠ ANOMALY-09 'PLAKUCHIY' BANISHED! +$250,000 Exclusion Zone Bounty!"
          );
        }
      }
      return { hit: true, killed: true, zone, dmg: finalDmg };
    }
    return { hit: true, killed: false, zone, dmg: finalDmg };
  }

  _enterPhase4(focusGx, focusGz, game) {
    this.phase = 4;
    this.phaseTimer = 0;
    this.fingersRemaining = 5;
    this.fingerTimer = 0;
    this.chasing = false;
    this.chaseElapsed = 0;
    this.specialState = "none";
    this.specialCd = 5.0;
    this._carSlamHits = 0;

    // Dossier Rule: Teleport ~13m directly ahead in vehicle headlights!
    const inVeh = !!(game && game.vehicle && !game.onFoot && !(game.planes && game.planes.activePlane));
    if (inVeh && Math.hypot(this.gx - focusGx, this.gz - focusGz) > 22) {
      const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(game.vehicle.quat);
      const tx = focusGx + fwd.x * 13.5;
      const tz = focusGz + fwd.z * 13.5;
      if (!this._isBlockedByClosedBastion(tx, tz)) {
        this.gx = tx;
        this.gz = tz;
      }
    }

    // FIX: Actually kill game.vehicle.engineRunning = false (previously wrong prop engineOn!)
    if (inVeh && Math.hypot(this.gx - focusGx, this.gz - focusGz) < 220) {
      game.vehicle.engineRunning = false;
      game.vehicle.rpm = 0;
      if (this.wAudio) this.wAudio.playIgnitionKillSound();
      if (game.cameraShake !== undefined) game.cameraShake = Math.max(game.cameraShake, 0.75);
      if (game.ui && game.ui.toast) {
        game.ui.toast("⚠ PLAKUCHIY KILLED YOUR ENGINE! Mash [I] to crank starter before 5th finger closes!", true);
      }
    }
  }

  _isBlockedByClosedBastion(nx, nz) {
    const bastions = this.world && this.world.pepelBastions;
    if (!bastions || !bastions.length) return null;
    for (let i = 0; i < bastions.length; i++) {
      const b = bastions[i];
      const dx = nx - b.cx, dz = nz - b.cz;
      if (Math.abs(dx) < b.halfW + 1.8 && Math.abs(dz) < b.halfD + 1.8) {
        // Check if already inside
        const curIn = Math.abs(this.gx - b.cx) < b.halfW - 1.5 && Math.abs(this.gz - b.cz) < b.halfD - 1.5;
        if (curIn) return null;
        // If gate is OPEN and entity is entering through the gate doorway, allow BREACH!
        if (b.gateOpen) {
          const dGate = Math.hypot(nx - b.gateX, nz - b.gateZ);
          if (dGate < b.gateHalfW + 3.5) {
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

  _updateCoriumGlobs(dt, focusGx, focusGz, game) {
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
      if (g.gy <= gy + 0.5 || dPl < 3.5 || g.life <= 0) {
        if (game && game.particles) {
          game.particles.emitCrashBurst(g.gx, Math.max(gy, g.gy), g.gz, 2.2, "rock", "clear");
          game.particles.emitRGB(g.gx, Math.max(gy, g.gy) + 0.8, g.gz, 0, 4.5, 0, 0.55, 1.0, 0.25, 3.2, -1.0, 2.5);
        }
        if (dPl < 9.5 && game) {
          if (game.cameraShake !== undefined) game.cameraShake = Math.max(game.cameraShake, 0.65);
          if (game.onFoot && typeof game.damageLocalPlayer === "function") {
            game.damageLocalPlayer(22, "PLAKUCHIY CORIUM SPIT", null, true, null, false);
          } else if (game.vehicle && game.vehicle.vState && game.vehicle.vState.health) {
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
    if (this.coriumGlobs.length > 0) this._updateCoriumGlobs(dt, focusGx, focusGz, game);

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
        this.gx = this.cityCx + (Math.random() - 0.5) * 600;
        this.gz = this.cityCz + (Math.random() - 0.5) * 600;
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
      this._wasOnPepel = false;
      this._arrivalGrace = 25.0;
      this._updateBossHud(false);
      return;
    }

    // 25-second Spawn / Arrival Grace Period: never ambushes you the second you spawn in or teleport to Pepel-140!
    if (!this._wasOnPepel) {
      this._wasOnPepel = true;
      this._arrivalGrace = 25.0;
      this.agitated = false;
      this.provoked = false;
      this.chasing = false;
      this.phase = 1;
      const ang = Math.random() * Math.PI * 2;
      this.gx = focusGx + Math.cos(ang) * 320;
      this.gz = focusGz + Math.sin(ang) * 320;
    }
    if ((this._arrivalGrace || 0) > 0) this._arrivalGrace = Math.max(0, this._arrivalGrace - dt);

    let distP = Math.hypot(this.gx - focusGx, this.gz - focusGz);
    if (distP > 900 && !this.chasing && !this.breachedBastion) {
      const ang = Math.random() * Math.PI * 2;
      this.gx = focusGx + Math.cos(ang) * 300;
      this.gz = focusGz + Math.sin(ang) * 300;
      distP = 300;
    }

    const isBlinkingOut = (this.specialState === "blink_out");
    this.mesh.visible = !isBlinkingOut && distP < 780;
    const isNight = !!(game && game.weather && game.weather.isNight);
    const closeness = this._cityCloseness(focusGx, focusGz);
    const distAtten = Math.max(0, 1.0 - distP / 300);
    const hpFrac = this.hp / this.maxHp;
    const isFrenzy = (this.phase === 4 && this.chasing && hpFrac < 0.30);

    if (this.attackCd > 0) this.attackCd -= dt;
    if (this.staggerTimer > 0) this.staggerTimer -= dt;
    if (this.hitFlashTimer > 0) this.hitFlashTimer -= dt;
    if (this.gateSlamCd > 0) this.gateSlamCd -= dt;
    if (this.specialCd > 0) this.specialCd -= dt;
    if (this.empReTriggerCd > 0) this.empReTriggerCd -= dt;

    this._updateBossHud(this.phase === 4 && distP < 650);

    // STRICT DAYTIME & SPAWN GRACE RULE:
    // - Never auto-attacks during daytime (stays in eerie Phase 1 Weeping Roam unless the player shoots it!)
    // - Never auto-attacks during the 25s spawn/arrival grace period!
    if ((!isNight && !this.provoked) || (this._arrivalGrace > 0 && !this.provoked)) {
      this.agitated = false;
      this.chasing = false;
      this.phase = 1;
      this.fingersRemaining = 5;
      this.specialState = "none";
    } else if (!this.agitated && isNight && this._arrivalGrace <= 0) {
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
      this._wanderTimer -= dt;
      if (this._wanderTimer <= 0) {
        this._wanderTimer = 3.5 + Math.random() * 4.5;
        this._wanderAng += (Math.random() - 0.5) * 1.4;
      }
      this.yaw = this._wanderAng;
      moveSpd = 3.2;
      this.sobCd -= dt;
      if (this.sobCd <= 0 && distP < 240) {
        this.sobCd = 6.0 + Math.random() * 5.0; // Dossier: 6–11s sparse wet sobs
        if (this.wAudio) this.wAudio.playWetThroatBurst(0.45, true, distAtten);
      }
    } else if (this.phase === 2) {
      this.yaw = targetYaw;
      this.phaseTimer += dt;
      if (distP > 360 && !this.provoked) {
        this.agitated = false; this.phase = 1;
      } else if (this.phaseTimer >= 3.0 || distP < 48) {
        this.phase = 3;
        this.phaseTimer = 0;
        if (this.wAudio) this.wAudio.playWetThroatBurst(0.95, false, Math.max(0.55, distAtten));
      }
    } else if (this.phase === 3) {
      this.yaw = targetYaw;
      this.phaseTimer += dt;
      if (this.phaseTimer >= 3.2) {
        this._enterPhase4(focusGx, focusGz, game);
      }
    } else if (this.phase === 4) {
      this.yaw = targetYaw;
      if (!this.chasing) {
        const tickRate = (game && game.onFoot && distP < 28) ? 1.45 : 1.0;
        this.fingerTimer += dt * tickRate;
        const expectedLeft = Math.max(0, 5 - Math.floor(this.fingerTimer / 2.0));
        if (expectedLeft < this.fingersRemaining) {
          this.fingersRemaining = expectedLeft;
          if (this.wAudio) this.wAudio.playFingerSnapSound(this.fingersRemaining);
          if (this.fingersRemaining <= 0) {
            this.chasing = true;
            this.chaseElapsed = 0;
            if (this.wAudio) this.wAudio.playJumpscareStinger();
          }
        }
      } else {
        this.chaseElapsed += dt;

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
            if (this.wAudio) this.wAudio.playJumpscareStinger();
            if (distP < 42 && game) {
              if (game.cameraShake !== undefined) game.cameraShake = Math.max(game.cameraShake, 1.15);
              if (game.onFoot && typeof game.damageLocalPlayer === "function") {
                const kv = { x: Math.sin(this.yaw) * 11, y: 5.5, z: Math.cos(this.yaw) * 11 };
                game.damageLocalPlayer(18, "PLAKUCHIY BANSHEE SHRIEK", kv, true, null, false);
              } else if (game.vehicle && game.vehicle.vState && game.vehicle.vState.health) {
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
            if (this.wAudio) this.wAudio.playWetThroatBurst(1.0, false, 1.0);
          }
        } else if (this.specialState === "leaping") {
          this.specialTimer += dt;
          const u = Math.min(1.0, this.specialTimer / this.leapDur);
          const nx = this.leapStart.x + (this.leapTarget.x - this.leapStart.x) * u;
          const nz = this.leapStart.z + (this.leapTarget.z - this.leapStart.z) * u;
          const blockedB = this._isBlockedByClosedBastion(nx, nz);
          if (blockedB) {
            this.specialState = "none";
            if (game && game.audio && game.audio.playImpact) game.audio.playImpact(1.0);
          } else {
            this.gx = nx;
            this.gz = nz;
            this._leapArcY = Math.sin(u * Math.PI) * 9.5;
            if (u >= 1.0) {
              this.specialState = "none";
              this._leapArcY = 0;
              if (game && game.particles) game.particles.emitCrashBurst(this.gx, this.gy + 0.5, this.gz, 3.2, "rock", "clear");
              if (Math.hypot(this.gx - focusGx, this.gz - focusGz) < 8.5 && game) {
                this._applyHeavyBossHit(game, "PREDATOR LEAP-SLAM", 45, 34);
              }
            }
          }
        } else if (this.specialState === "blink_out") {
          this.specialTimer += dt;
          if (this.specialTimer >= 0.80) {
            this.specialState = "none";
            // Re-materialize ~22m ahead of moving vehicle in headlights or flanking on foot!
            let bx = focusGx + Math.sin(this.yaw) * 20;
            let bz = focusGz + Math.cos(this.yaw) * 20;
            if (game && !game.onFoot && game.vehicle && game.vehicle.quat) {
              const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(game.vehicle.quat);
              bx = focusGx + fwd.x * 22;
              bz = focusGz + fwd.z * 22;
            }
            if (!this._isBlockedByClosedBastion(bx, bz)) {
              this.gx = bx; this.gz = bz;
            }
            if (game && game.particles) game.particles.emitCrashBurst(this.gx, this.gy + 1.5, this.gz, 2.8, "rock", "clear");
            if (this.wAudio) this.wAudio.playWetThroatBurst(1.0, false, 1.0);
            if (game && game.ui) game.ui.toast("👁 ASH-BLINK AMBUSH! PLAKUCHIY TELEPORTED INTO YOUR HEADLIGHTS!", true);
          }
        } else if (this.specialState === "barrage") {
          this.specialTimer += dt;
          if (this.specialTimer >= 0.75) {
            this.specialState = "none";
            const baseYaw = Math.atan2(targetX - this.gx, targetZ - this.gz);
            const gGeo = new THREE.SphereGeometry(0.45, 7, 6);
            const gMat = new THREE.MeshBasicMaterial({ color: 0x84ff3b });
            for (const spread of [-0.16, 0, 0.16]) {
              const a = baseYaw + spread;
              const spd = Math.max(26, Math.min(58, distTarget * 0.95));
              const m = new THREE.Mesh(gGeo, gMat);
              this.scene.add(m);
              this.coriumGlobs.push({
                mesh: m, gx: this.gx, gy: this.gy + 2.4, gz: this.gz,
                vx: Math.sin(a) * spd, vy: 11.5, vz: Math.cos(a) * spd, life: 4.5
              });
            }
            if (this.wAudio) this.wAudio.playWetThroatBurst(0.95, false, 0.95);
          }
        } else {
          // Normal Chase Movement using exact Dossier Power Curve: 20 + 300 * (t / 28)^3.4 km/h!
          const curveKmh = 20.0 + 300.0 * Math.pow(Math.min(1.05, this.chaseElapsed / 28.0), 3.4);
          const capMs = (game && game.onFoot) ? (13.0 + closeness * 13.0) : (curveKmh / 3.6);
          moveSpd = (this.staggerTimer > 0) ? (capMs * 0.25) : capMs;

          // Trigger Boss Special Attacks!
          if (this.specialCd <= 0 && this.staggerTimer <= 0 && !targetVictim) {
            const cdMult = isFrenzy ? 0.65 : 1.0;
            const roll = Math.random();
            if (hpFrac < 0.60 && distP > 38 && distP < 160 && roll < 0.34) {
              // 4. ASH-BLINK HEADLIGHT AMBUSH
              this.specialState = "blink_out"; this.specialTimer = 0; this.specialCd = 11.5 * cdMult;
              if (game && game.particles) game.particles.emitCrashBurst(this.gx, this.gy + 1.5, this.gz, 2.5, "rock", "clear");
            } else if (hpFrac < 0.50 && distP > 36 && distP < 125 && roll < 0.62) {
              // 5. CORIUM ASH-BARRAGE
              this.specialState = "barrage"; this.specialTimer = 0; this.specialCd = 9.0 * cdMult;
            } else if (distP > 14 && distP < 36 && roll < 0.65) {
              // 3. PREDATOR LEAP-SLAM
              this.specialState = "leap_windup"; this.specialTimer = 0; this.specialCd = 8.0 * cdMult;
            } else if (distP < 38) {
              // 2. BANSHEE SONIC SHRIEK
              this.specialState = "shriek"; this.specialTimer = 0; this.specialCd = 10.5 * cdMult;
              if (this.wAudio) this.wAudio.playWetThroatBurst(1.0, false, 1.0);
            }
          }

          // Periodic Ignition-Kill EMP Re-Trigger on vehicles
          if (this.empReTriggerCd <= 0 && distP < 24 && game && !game.onFoot && game.vehicle && game.vehicle.engineRunning) {
            this.empReTriggerCd = 22.0;
            game.vehicle.engineRunning = false;
            if (this.wAudio) this.wAudio.playIgnitionKillSound();
            if (game.ui) game.ui.toast("⚡ PLAKUCHIY EMP PULSE KILLED YOUR ENGINE AGAIN! Hit [I]!", true);
          }

          // Break chase if player escapes > 680m or climbs > 60m AGL in aircraft
          const playerAirborne = !!(game && game.planes && game.planes.activePlane && (game.planes.activePlane.agl || 0) > 60);
          if (distP > 680 || playerAirborne) {
            this.agitated = false; this.provoked = false; this.chasing = false;
            this.phase = 1; this.fingersRemaining = 5; this.specialState = "none";
            if (this.breachedBastion) { this.breachedBastion.underBreach = false; this.breachedBastion = null; }
          }
        }
      }
    }

    // Apply movement with Bastion Wall/Closed-Gate Blocking + Vehicle Stand-Off (ZERO jittering inside car!)
    const standOff = (!targetVictim && game && !game.onFoot) ? 4.0 : 1.4;
    if (moveSpd > 0.01 && distTarget > standOff && this.specialState === "none") {
      const nx = this.gx + Math.sin(this.yaw) * moveSpd * dt;
      const nz = this.gz + Math.cos(this.yaw) * moveSpd * dt;
      const blockedB = this._isBlockedByClosedBastion(nx, nz);
      if (blockedB) {
        // Slams closed bastion wall/gate with sparks & metallic BOOM!
        if (this.gateSlamCd <= 0) {
          this.gateSlamCd = 3.2;
          if (game && game.audio && game.audio.playImpact) game.audio.playImpact(1.0);
          if (game && game.cameraShake !== undefined && distP < 65) game.cameraShake = Math.max(game.cameraShake, 0.72);
          if (game && game.particles) game.particles.emitCrashBurst(this.gx, this.gy + 2.0, this.gz, 2.2, "rock", "clear");
          if (game && game.ui && distP < 85) game.ui.toast(`🛡 PLAKUCHIY SLAMMED THE CLOSED ${blockedB.name.toUpperCase()} BLAST GATE!`, true);
        }
      } else {
        this.gx = nx;
        this.gz = nz;
      }
    }

    const groundY = this.world ? this.world.getBaseHeight(this.gx, this.gz) : 0;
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
    // CONTACT / ATTACK ON PLAYER (Real Car Slam Damage + Catch Jumpscare!)
    // ------------------------------------------------------------------------
    if (distP < 6.0 && game && this.specialState === "none") {
      let closingRamKmh = 0;
      let isFrontRam = false;
      if (!game.onFoot && game.vehicle && game.vehicle.vel && game.vehicle.pos) {
        const toWx = this.gx - game.vehicle.pos.x;
        const toWz = this.gz - game.vehicle.pos.z;
        const toDist = Math.hypot(toWx, toWz);
        if (toDist > 0.05) {
          const dirX = toWx / toDist;
          const dirZ = toWz / toDist;
          // Velocity component of the player's vehicle directly INTO Plakuchiy
          const closingMps = (game.vehicle.vel.x * dirX) + (game.vehicle.vel.z * dirZ);
          closingRamKmh = closingMps * 3.6;
          // Verify vehicle nose is aimed toward Plakuchiy (prevents rear-end/side passive ram cheese!)
          const vehFwd = (game.vehicle.quat)
            ? new THREE.Vector3(0, 0, 1).applyQuaternion(game.vehicle.quat)
            : null;
          const fwdDot = vehFwd ? (vehFwd.x * dirX + vehFwd.z * dirZ) : 1.0;
          const activeDrive = !!(game.keys && (game.keys.KeyW || game.keys.ArrowUp));
          isFrontRam = (fwdDot > 0.45) && (closingRamKmh > 70) && (activeDrive || closingRamKmh > 95);
        }
      }
      if (isFrontRam && this.attackCd <= 0) {
        // High-speed deliberate front ram staggers & damages Plakuchiy!
        this.damage(closingRamKmh * 2.4, { y: this.gy + 1.6 }, game);
        this.staggerTimer = 1.6;
        this.attackCd = 1.8;
        if (game.audio && game.audio.playImpact) game.audio.playImpact(0.95);
        if (game.ui) game.ui.toast(`💥 RAMMED PLAKUCHIY AT ${Math.round(closingRamKmh)} KM/H! STAGGERED!`);
      } else if (this.chasing && this.attackCd <= 0) {
        this._applyHeavyBossHit(game, "CLAW SLAM", 52, 28);
      }
    }

    this._animateRig(dt, moveSpd, distAtten, isFrenzy);
  }

  _applyHeavyBossHit(game, label, footDmg, carDmg) {
    this.attackCd = 1.55;
    if (this.wAudio) this.wAudio.playJumpscareStinger();
    if (game.cameraShake !== undefined) game.cameraShake = Math.max(game.cameraShake, 1.15);

    if (game.onFoot) {
      const kv = { x: Math.sin(this.yaw) * 11.5, y: 6.8, z: Math.cos(this.yaw) * 11.5 };
      if ((game.playerHp || 100) <= footDmg) {
        this._triggerJumpscareFlash(game, `Torn apart by ANOMALY-09 'Plakuchiy' (${label}) — Recovering at nearest Garage (-$400)`);
      } else if (typeof game.damageLocalPlayer === "function") {
        game.damageLocalPlayer(footDmg, "ANOMALY-09 PLAKUCHIY", kv, false, null, false);
        if (game.ui) game.ui.toast(`☠ PLAKUCHIY ${label}! Run or shoot its Open Maw!`, true);
      }
    } else if (game.vehicle && game.vehicle.vState && game.vehicle.vState.health) {
      const h = game.vehicle.vState.health;
      const isArmored = !!(game.vehicle.spec && (game.vehicle.spec.isTracked || game.vehicle.spec.armor));
      const mult = isArmored ? 0.50 : 1.0;
      h.body = Math.max(0, (h.body !== undefined ? h.body : 100) - carDmg * mult);
      h.engine = Math.max(0, (h.engine !== undefined ? h.engine : 100) - carDmg * 0.55 * mult);
      h.radiator = Math.max(0, (h.radiator !== undefined ? h.radiator : 100) - carDmg * 0.50 * mult);
      h.glassHp = Math.max(0, (h.glassHp !== undefined ? h.glassHp : 100) - 32 * mult);
      if (game.vehicle.vel) {
        game.vehicle.vel.x += Math.sin(this.yaw) * (isArmored ? 7.5 : 15.5);
        game.vehicle.vel.z += Math.cos(this.yaw) * (isArmored ? 7.5 : 15.5);
        game.vehicle.vel.y += isArmored ? 1.8 : 4.2;
      }
      if (game.vehicle.angVel) {
        game.vehicle.angVel.z += (Math.random() < 0.5 ? -1 : 1) * (isArmored ? 0.6 : 1.9);
      }
      if (game.audio && game.audio.playImpact) game.audio.playImpact(1.0);
      this._carSlamHits++;
      if (h.body <= 5 && !isArmored) {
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

    // Hit-flash emissive tint on face skin when taking boss damage
    if (r.matFaceSkin) {
      if (this.hitFlashTimer > 0) r.matFaceSkin.emissive.setHex(0x882222);
      else r.matFaceSkin.emissive.setHex(0x000000);
    }

    // Exposed heart pulsing (rapid blinding crimson during Leap-Slam & Final Frenzy!)
    if (r.heartOrgan) {
      const rate = (isFrenzy || this.specialState === "leap_windup") ? 18.0 : (this.chasing ? 11.0 : 4.2);
      const beat = 1.0 + Math.pow(Math.max(0, Math.sin(t * rate)), 6) * (isFrenzy ? 0.30 : 0.16);
      r.heartOrgan.scale.set(0.95 * beat, 1.34 * beat, 0.88 * beat);
    }

    // Maw glow telegraph for Banshee Shriek & Corium Barrage
    if (r.matMawGlow) {
      const glow = (this.specialState === "shriek" || this.specialState === "barrage") ? (0.55 + Math.sin(t * 24) * 0.3) : 0.0;
      r.matMawGlow.opacity = glow;
    }

    // Dossier Visual Rule: Phase 4 rolls white pinhole pupils UPWARD into pure pitch-black void eye sockets!
    const hidePupils = (this.phase === 4);
    if (r.leftPupil && r.rightPupil) {
      r.leftPupil.visible = !hidePupils;
      r.rightPupil.visible = !hidePupils;
    }

    // Dossier Visual Rule: Phase 3 stretches mouth into razor-toothed U-shaped Cheshire grin!
    if (r.upperLipGroup) {
      const grinStretch = (this.phase === 3) ? 1.48 : (this.phase === 4 ? 1.28 : 1.0);
      r.upperLipGroup.scale.set(grinStretch, this.phase === 3 ? 1.25 : 1.0, 1.0);
    }

    if (this.specialState === "leap_windup") {
      r.pelvis.position.y = 0.88;
      r.spinePivot.rotation.x = 0.72;
      r.legL.hip.rotation.x = -0.85; r.legL.knee.rotation.x = 1.45;
      r.legR.hip.rotation.x = -0.85; r.legR.knee.rotation.x = 1.45;
    } else if (moveSpd > 0.5) {
      this.stepPhase += dt * (4.5 + spdNorm * 16.0);
      const s = Math.sin(this.stepPhase);
      if (s * this._lastStepSign < 0 && this.chasing && this.wAudio) {
        this.wAudio.playFootfallThud(spdNorm, distAtten);
      }
      this._lastStepSign = s >= 0 ? 1 : -1;
      r.legL.hip.rotation.x = s * (0.48 + spdNorm * 0.72);
      r.legR.hip.rotation.x = -s * (0.48 + spdNorm * 0.72);
      r.legL.knee.rotation.x = Math.max(0, -s) * 0.92;
      r.legR.knee.rotation.x = Math.max(0, s) * 0.92;
      r.pelvis.position.y = 1.32 + Math.abs(Math.cos(this.stepPhase)) * (0.06 + spdNorm * 0.14);
    } else {
      r.legL.hip.rotation.x = 0; r.legR.hip.rotation.x = 0;
      r.legL.knee.rotation.x = 0; r.legR.knee.rotation.x = 0;
      r.pelvis.position.y = 1.32 + Math.sin(t * 2.2) * 0.025;
    }

    // DRAMATIC SCP-096 VERTICAL MANDIBLE UNHINGE (3x more visible at driving distance!)
    let jawDrop = 0.0;
    if (this.phase === 1) {
      r.spinePivot.rotation.x = 0.34 + Math.sin(t * 5.2) * 0.04;
      r.headPivot.rotation.set(0.22, 0, 0);
      r.armL.shoulder.rotation.set(-1.95, 0, -0.22); r.armL.elbow.rotation.x = -1.28;
      r.armR.shoulder.rotation.set(-1.95, 0,  0.22); r.armR.elbow.rotation.x = -1.28;
    } else if (this.phase === 2) {
      r.spinePivot.rotation.x = 0.04;
      r.headPivot.rotation.set(-0.05, 0, 0);
      r.armL.shoulder.rotation.set(0.08, 0, 0.12); r.armL.elbow.rotation.x = -0.18;
      r.armR.shoulder.rotation.set(0.08, 0, -0.12); r.armR.elbow.rotation.x = -0.18;
      jawDrop = 0.02;
    } else if (this.phase === 3) {
      // Phase 3 Cheshire Grin + erratic head twitch!
      r.spinePivot.rotation.x = -0.06;
      r.headPivot.rotation.set(-0.08, Math.sin(t * 19) * 0.08, Math.cos(t * 23) * 0.14);
      r.armL.shoulder.rotation.set(0.15, 0, 0.22); r.armL.elbow.rotation.x = -0.25;
      r.armR.shoulder.rotation.set(-0.65, 0, -0.22); r.armR.elbow.rotation.x = -0.45;
      jawDrop = 0.065 + Math.sin(t * 10) * 0.014;
    } else if (this.phase === 4 && !this.chasing) {
      // Phase 4 Countdown: Right gleaming-bone hand raised palm-forward!
      r.spinePivot.rotation.x = -0.08;
      r.headPivot.rotation.set(-0.12, Math.sin(t * 16) * 0.04, Math.sin(t * 11) * 0.06);
      r.armL.shoulder.rotation.set(0.15, 0, 0.18); r.armL.elbow.rotation.x = -0.25;
      r.armR.shoulder.rotation.set(-2.35, 0, -0.22); r.armR.elbow.rotation.x = -0.35;
      jawDrop = 0.12 + (5 - this.fingersRemaining) * 0.025;
    } else {
      // Phase 4 Pursuit / Shriek / Frenzy: MASSIVE CAVERN UNHINGED JAW!
      r.spinePivot.rotation.x = (this.specialState === "shriek") ? -0.32 : 0.44;
      r.headPivot.rotation.set((this.specialState === "shriek") ? -0.45 : -0.28, 0, Math.sin(t * 18) * 0.06);
      const sw = Math.sin(this.stepPhase);
      r.armL.shoulder.rotation.set(-1.15 - sw * 0.75, 0, 0.28); r.armL.elbow.rotation.x = -0.45;
      r.armR.shoulder.rotation.set(-1.15 + sw * 0.75, 0, -0.28); r.armR.elbow.rotation.x = -0.45;
      jawDrop = (this.specialState === "shriek" || isFrenzy) ? (0.28 + Math.sin(t * 24) * 0.025) : (0.23 + Math.sin(t * 18) * 0.020);
    }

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

    // Individually curl the 5 gleaming-bone 3-joint fingers as countdown ticks 5 -> 0!
    const cf = r.countdownFingers || [];
    for (let fi = 0; fi < cf.length; fi++) {
      const f = cf[fi];
      const isCurled = (this.phase === 4) && (fi >= this.fingersRemaining);
      const tgt = isCurled ? 1.0 : 0.0;
      f.curlProgress += (tgt - f.curlProgress) * Math.min(1, dt * 12);
      f.mcpPivot.rotation.x = -f.curlProgress * 1.15;
      f.pipPivot.rotation.x = -f.curlProgress * 1.35;
      f.dipPivot.rotation.x = -f.curlProgress * 1.05;
    }
  }
};
