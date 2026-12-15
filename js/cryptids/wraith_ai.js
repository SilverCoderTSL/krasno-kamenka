// ============================================================================
// js/cryptids/wraith_ai.js — ANOMALY-09: "Plakuchiy" (The Ash-Wraith) AI Boss
// Rules:
//   - Always PASSIVE (Phase 1 Weeping Roam) during DAYTIME
//   - At NIGHT: dynamic agitation chance escalating through all 4 Phases
//     (Weeping -> Roadside Stare -> Cheshire Grin -> 5-Finger Ignition-Kill & Chase)
//   - Gets FASTER (145 -> 325 km/h) & more easily agitated the closer you get
//     to Chernograd-0's urban center!
//   - Chases straight into operational service bays & tunnels when agitated!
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
    this.agitated = false;
    this.agitateRollCd = 0;

    // Combat stats (2,500 HP boss)
    this.maxHp = 2500;
    this.hp = 2500;
    this.alive = true;
    this.respawnTimer = 0;
    this.staggerTimer = 0;
    this.attackCd = 0;
    this.sobCd = 2.0;
    this.stepPhase = 0;
    this._lastStepSign = 1;
    this._wanderAng = 0.8;
    this._wanderTimer = 0;

    if (this.mesh) {
      this.mesh.visible = false;
      this.scene.add(this.mesh);
    }
  }

  _cityCloseness(px, pz) {
    // 1.0 at Chernograd-0 center (<= 450m), smoothly dropping to 0.0 at >= 3200m
    const d = Math.hypot(px - this.cityCx, pz - this.cityCz);
    return Math.max(0, Math.min(1, 1.0 - (d - 450) / 2750));
  }

  damage(amount, hitWorldPos = null, game = null) {
    if (!this.alive || amount <= 0) return { hit: false };
    let mult = 1.0;
    let zone = "TORSO";
    if (hitWorldPos) {
      const relY = (hitWorldPos.y || 0) - this.gy;
      if (relY > 2.65 && (this.phase >= 3)) {
        mult = 2.5;
        zone = "OPEN MAW CRIT";
        this.staggerTimer = Math.max(this.staggerTimer, 1.65); // 55% stagger interruption
      } else if (this.phase === 4 && !this.chasing && relY > 1.8 && relY <= 2.65) {
        mult = 1.5;
        zone = "RAISED PALM STAGGER";
        this.fingerTimer = Math.max(0, this.fingerTimer - 2.0); // +2.0s countdown stagger!
        this.staggerTimer = Math.max(this.staggerTimer, 0.8);
      }
    }
    const finalDmg = amount * mult;
    this.hp = Math.max(0, this.hp - finalDmg);

    // Shooting Plakuchiy at night immediately agitates it (daytime stays eerily passive!)
    if (game && game.weather && game.weather.isNight && !this.agitated) {
      this.agitated = true;
      this.phase = 3;
      this.phaseTimer = 0;
      if (this.wAudio) this.wAudio.playWetThroatBurst(0.9, false, 1.0);
    }

    if (this.hp <= 0) {
      this.alive = false;
      this.respawnTimer = 600; // 10 min respawn
      this.agitated = false;
      this.chasing = false;
      this.phase = 1;
      if (this.mesh) this.mesh.visible = false;
      if (this.wAudio) this.wAudio.playJumpscareStinger();
      if (game) {
        if (typeof game.money === "number") game.money += 250000;
        if (game.ui && game.ui.toast) {
          game.ui.toast("☠ ANOMALY-09 'PLAKUCHIY' BANISHED! +$250,000 Exclusion Zone Bounty!");
        }
      }
      return { hit: true, killed: true, zone, dmg: finalDmg };
    }
    return { hit: true, killed: false, zone, dmg: finalDmg };
  }

  update(dt, focusGx, focusGz, game) {
    if (!this.mesh || !this.rig) return;
    if (!this.alive) {
      this.respawnTimer -= dt;
      if (this.respawnTimer <= 0) {
        this.alive = true;
        this.hp = this.maxHp;
        this.phase = 1;
        this.agitated = false;
        this.chasing = false;
        this.gx = this.cityCx + (Math.random() - 0.5) * 600;
        this.gz = this.cityCz + (Math.random() - 0.5) * 600;
      }
      this.mesh.visible = false;
      return;
    }

    // Only active when player is on Ostrov Pepel-140 (within 15km of Chernograd-0)
    const distPlayerCity = Math.hypot(focusGx - this.cityCx, focusGz - this.cityCz);
    if (distPlayerCity > 15000) {
      this.mesh.visible = false;
      this.agitated = false;
      this.chasing = false;
      this.phase = 1;
      return;
    }

    // Keep Plakuchiy roaming near player's zone on Pepel-140 if super far away (> 950m)
    let distP = Math.hypot(this.gx - focusGx, this.gz - focusGz);
    if (distP > 950 && !this.chasing) {
      const ang = Math.random() * Math.PI * 2;
      this.gx = focusGx + Math.cos(ang) * 260;
      this.gz = focusGz + Math.sin(ang) * 260;
      distP = 260;
    }

    this.mesh.visible = distP < 750;
    const isNight = !!(game && game.weather && game.weather.isNight);
    const closeness = this._cityCloseness(focusGx, focusGz);
    const distAtten = Math.max(0, 1.0 - distP / 280);

    if (this.attackCd > 0) this.attackCd -= dt;
    if (this.staggerTimer > 0) this.staggerTimer -= dt;

    // ------------------------------------------------------------------------
    // DAYTIME RULE: ALWAYS PASSIVE (Phase 1 Weeping Roam)
    // ------------------------------------------------------------------------
    if (!isNight) {
      this.agitated = false;
      this.chasing = false;
      this.phase = 1;
      this.fingersRemaining = 5;
    } else if (!this.agitated) {
      // NIGHTTIME AGITATION ROLL: higher chance the closer you get to Chernograd-0!
      this.agitateRollCd -= dt;
      if (this.agitateRollCd <= 0 && distP < 260) {
        this.agitateRollCd = 4.5;
        const chance = 0.22 + closeness * 0.68; // 22% outer roads -> 90% downtown Chernograd-0!
        if (Math.random() < chance || distP < 55) {
          this.agitated = true;
          this.phase = 2;
          this.phaseTimer = 0;
          if (this.wAudio) this.wAudio.playWetThroatBurst(0.75, false, Math.max(0.35, distAtten));
        }
      }
    }

    // ------------------------------------------------------------------------
    // 4-PHASE STATE MACHINE & MOVEMENT (Chases into service bays when agitated!)
    // ------------------------------------------------------------------------
    const toPx = focusGx - this.gx;
    const toPz = focusGz - this.gz;
    const targetYaw = Math.atan2(toPx, toPz);
    let moveSpd = 0;

    if (this.phase === 1) {
      // PHASE 1: WEEPING ROAM
      this._wanderTimer -= dt;
      if (this._wanderTimer <= 0) {
        this._wanderTimer = 3.5 + Math.random() * 4.5;
        this._wanderAng += (Math.random() - 0.5) * 1.4;
      }
      this.yaw = this._wanderAng;
      moveSpd = 3.2;
      this.sobCd -= dt;
      if (this.sobCd <= 0 && distP < 240) {
        this.sobCd = 4.2 + Math.random() * 3.5;
        if (this.wAudio) this.wAudio.playWetThroatBurst(0.45, true, distAtten);
      }
    } else if (this.phase === 2) {
      // PHASE 2: ROADSIDE STARE (Freezes & tracks player unblinkingly)
      this.yaw = targetYaw;
      this.phaseTimer += dt;
      if (distP > 340) {
        this.agitated = false; this.phase = 1;
      } else if (this.phaseTimer >= 3.0 || distP < 48) {
        this.phase = 3;
        this.phaseTimer = 0;
        if (this.wAudio) this.wAudio.playWetThroatBurst(0.95, false, Math.max(0.5, distAtten));
      }
    } else if (this.phase === 3) {
      // PHASE 3: CHESHIRE GRIN (3.5s Telegraph — jaw unhinges, right bone hand rises!)
      this.yaw = targetYaw;
      this.phaseTimer += dt;
      if (this.phaseTimer >= 3.5) {
        this.phase = 4;
        this.phaseTimer = 0;
        this.fingersRemaining = 5;
        this.fingerTimer = 0;
        this.chasing = false;
        // IGNITION KILL! Player must manually hit [I] before 5th finger closes!
        if (game && game.vehicle && !game.onFoot && !(game.planes && game.planes.activePlane) && distP < 220) {
          game.vehicle.engineOn = false;
          if (this.wAudio) this.wAudio.playIgnitionKillSound();
          if (game.ui && game.ui.toast) {
            game.ui.toast("⚠ PLAKUCHIY KILLED YOUR IGNITION! Press [I] to restart before the 5th finger closes!", true);
          }
        }
      }
    } else if (this.phase === 4) {
      // PHASE 4: 10s 5-FINGER COUNTDOWN -> RELENTLESS PURSUIT (Even into service bays & on foot!)
      this.yaw = targetYaw;
      if (!this.chasing) {
        // On foot close-up: fingers snap slightly faster (1.3s/finger) so it doesn't just stand around!
        const tickRate = (game && game.onFoot && distP < 30) ? 1.55 : 1.0;
        this.fingerTimer += dt * tickRate;
        const expectedLeft = Math.max(0, 5 - Math.floor(this.fingerTimer / 2.0));
        if (expectedLeft < this.fingersRemaining) {
          this.fingersRemaining = expectedLeft;
          if (this.wAudio) this.wAudio.playFingerSnapSound(this.fingersRemaining);
          if (this.fingersRemaining <= 0) {
            this.chasing = true;
            if (this.wAudio) this.wAudio.playJumpscareStinger();
          }
        }
      } else {
        // City-core proximity speed curve: 145 km/h (40 m/s) outer roads -> 325 km/h (90 m/s) downtown Chernograd-0!
        const maxChaseMs = (game && game.onFoot) ? (14.0 + closeness * 16.0) : (40.0 + closeness * 50.0);
        const ramp = Math.min(1.0, (this.fingerTimer - 10.0) * 0.25 + 0.35);
        moveSpd = (this.staggerTimer > 0) ? (maxChaseMs * 0.22) : (maxChaseMs * ramp);

        // Give up only if player escapes > 620m away or flies high overhead
        const playerAirborne = !!(game && game.planes && game.planes.activePlane && (game.planes.activePlane.agl || 0) > 60);
        if (distP > 620 || playerAirborne) {
          this.agitated = false;
          this.chasing = false;
          this.phase = 1;
          this.fingersRemaining = 5;
        }
      }
    }

    // Apply movement (no building safe-zone barrier — chases straight into bunker garages & tunnels!)
    if (moveSpd > 0.01) {
      this.gx += Math.sin(this.yaw) * moveSpd * dt;
      this.gz += Math.cos(this.yaw) * moveSpd * dt;
    }
    const groundY = this.world ? this.world.getBaseHeight(this.gx, this.gz) : 0;
    this.gy = groundY;
    if (this.world) this.world.toLocal(this.gx, this.gy, this.gz, this.mesh.position);
    this.mesh.rotation.y = this.yaw;

    // ------------------------------------------------------------------------
    // CONTACT / ATTACK (REAL ON-FOOT damageLocalPlayer + VEHICLE RAM / MAUL!)
    // ------------------------------------------------------------------------
    if (distP < 5.2 && game) {
      const vehSpdKmh = (!game.onFoot && game.vehicle && game.vehicle.vel)
        ? Math.hypot(game.vehicle.vel.x, game.vehicle.vel.z) * 3.6 : 0;
      if (vehSpdKmh > 65 && this.attackCd <= 0) {
        this.damage(vehSpdKmh * 2.2, { y: this.gy + 1.5 }, game);
        this.staggerTimer = 1.4;
        this.attackCd = 1.6;
        if (game.audio && game.audio.playImpact) game.audio.playImpact(0.85);
      } else if (this.chasing && this.attackCd <= 0) {
        this.attackCd = 1.65;
        if (this.wAudio) this.wAudio.playJumpscareStinger();
        if (game.cameraShake !== undefined) game.cameraShake = Math.max(game.cameraShake, 1.0);
        if (game.onFoot) {
          const kv = { x: Math.sin(this.yaw) * 10.5, y: 6.5, z: Math.cos(this.yaw) * 10.5 };
          if (typeof game.damageLocalPlayer === "function") {
            game.damageLocalPlayer(48, "ANOMALY-09 PLAKUCHIY", kv, false, null, false);
          } else if (typeof game.playerHp === "number") {
            game.playerHp = Math.max(0, game.playerHp - 48);
          }
          if (game.ui && game.ui.toast) game.ui.toast("☠ PLAKUCHIY TORE INTO YOU! Run or shoot its Open Maw!", true);
        } else if (game.vehicle && game.vehicle.vState && game.vehicle.vState.health) {
          game.vehicle.vState.health.body = Math.max(0, game.vehicle.vState.health.body - 26);
          if (game.vehicle.vel) {
            game.vehicle.vel.x += Math.sin(this.yaw) * 11;
            game.vehicle.vel.z += Math.cos(this.yaw) * 11;
          }
          if (game.ui && game.ui.toast) game.ui.toast("☠ PLAKUCHIY SLAMMED YOUR RIG!", true);
        }
      }
    }

    // ------------------------------------------------------------------------
    // PROCEDURAL HORROR POSE, SCP-096 JAW PLUNGE & 3-JOINT 5-FINGER CURL
    // ------------------------------------------------------------------------
    this._animateRig(dt, moveSpd, distAtten);
  }

  _animateRig(dt, moveSpd, distAtten) {
    const r = this.rig;
    const t = performance.now() * 0.001;
    const spdNorm = Math.min(1.0, moveSpd / 65.0);

    // Exposed heart pulsing continuously
    if (r.heartOrgan) {
      const beat = 1.0 + Math.pow(Math.max(0, Math.sin(t * (this.chasing ? 11.0 : 4.2))), 6) * 0.16;
      r.heartOrgan.scale.set(0.95 * beat, 1.34 * beat, 0.88 * beat);
    }

    if (moveSpd > 0.5) {
      this.stepPhase += dt * (4.2 + spdNorm * 14.0);
      const s = Math.sin(this.stepPhase);
      if (s * this._lastStepSign < 0 && this.chasing && this.wAudio) {
        this.wAudio.playFootfallThud(spdNorm, distAtten);
      }
      this._lastStepSign = s >= 0 ? 1 : -1;
      r.legL.hip.rotation.x = s * (0.45 + spdNorm * 0.65);
      r.legR.hip.rotation.x = -s * (0.45 + spdNorm * 0.65);
      r.legL.knee.rotation.x = Math.max(0, -s) * 0.85;
      r.legR.knee.rotation.x = Math.max(0, s) * 0.85;
      r.pelvis.position.y = 1.32 + Math.abs(Math.cos(this.stepPhase)) * (0.06 + spdNorm * 0.12);
    } else {
      r.legL.hip.rotation.x = 0; r.legR.hip.rotation.x = 0;
      r.legL.knee.rotation.x = 0; r.legR.knee.rotation.x = 0;
      r.pelvis.position.y = 1.32 + Math.sin(t * 2.2) * 0.025;
    }

    // SCP-096 Vertical Mandible Plunge + Oral Gullet & Tendon Stretch!
    let jawDrop = 0.0;
    if (this.phase === 1) {
      r.spinePivot.rotation.x = 0.34 + Math.sin(t * 5.2) * 0.04;
      r.headPivot.rotation.x = 0.22;
      r.armL.shoulder.rotation.set(-1.95, 0, -0.22); r.armL.elbow.rotation.x = -1.28;
      r.armR.shoulder.rotation.set(-1.95, 0,  0.22); r.armR.elbow.rotation.x = -1.28;
    } else if (this.phase === 2) {
      r.spinePivot.rotation.x = 0.04;
      r.headPivot.rotation.x = -0.05;
      r.armL.shoulder.rotation.set(0.08, 0, 0.12); r.armL.elbow.rotation.x = -0.18;
      r.armR.shoulder.rotation.set(0.08, 0, -0.12); r.armR.elbow.rotation.x = -0.18;
      jawDrop = 0.015;
    } else if (this.phase === 3 || (this.phase === 4 && !this.chasing)) {
      r.spinePivot.rotation.x = -0.06;
      r.headPivot.rotation.x = -0.10 + Math.sin(t * 14) * 0.025;
      r.armL.shoulder.rotation.set(0.15, 0, 0.18); r.armL.elbow.rotation.x = -0.25;
      r.armR.shoulder.rotation.set(-2.35, 0, -0.22); r.armR.elbow.rotation.x = -0.35;
      jawDrop = 0.075 + Math.sin(t * 9) * 0.012;
    } else {
      r.spinePivot.rotation.x = 0.42;
      r.headPivot.rotation.x = -0.28;
      const sw = Math.sin(this.stepPhase);
      r.armL.shoulder.rotation.set(-1.15 - sw * 0.65, 0, 0.25); r.armL.elbow.rotation.x = -0.45;
      r.armR.shoulder.rotation.set(-1.15 + sw * 0.65, 0, -0.25); r.armR.elbow.rotation.x = -0.45;
      jawDrop = 0.135 + Math.sin(t * 18) * 0.016; // Full SCP-096 unhinged jaw plunge!
    }

    r.jawPivot.position.y = 0.046 - jawDrop;
    r.jawPivot.rotation.x = jawDrop * 2.2;
    if (r.mouthGullet) {
      r.mouthGullet.scale.y = 1.0 + jawDrop * 6.5;
      r.mouthGullet.position.y = 0.044 - jawDrop * 0.45;
    }
    if (r.leftTendonMesh && r.rightTendonMesh) {
      const tSc = 1.0 + jawDrop * 6.0;
      r.leftTendonMesh.scale.y = tSc; r.rightTendonMesh.scale.y = tSc;
      r.leftTendonMesh.position.y = 0.065 - jawDrop * 0.45;
      r.rightTendonMesh.position.y = 0.065 - jawDrop * 0.45;
    }

    // Individually curl the 5 gleaming-bone 3-joint fingers (mcp + pip + dip) as countdown ticks 5 -> 0!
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
