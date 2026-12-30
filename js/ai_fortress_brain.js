// ============================================================================
// js/ai_fortress_brain.js — v32.63.0 BASTION-140 ADAPTIVE OVERMIND & STRIKE SUITE
// Modular tactical AI brain layered onto KK.AiFortressSystem:
//   • Multi-Player & Multi-Domain Threat Roster (local + all remote MP peers)
//   • Dynamic Squad Tasking (splits coastal guns, S-400/SAM, drones, interceptors
//     & kamikaze swarms across naval, air, armor, infantry & staging threats!)
//   • 2nd-Order Predictive Aiming (curved-turn acceleration + evasion-habit lead)
//   • Unpredictable Rotating Tactical Doctrines (APS Saturation, Flare Double-Tap,
//     Low-Alt Flush, Cover Bracketing, EMCON Silent Ambush, Kamikaze Swarm)
//   • Preemptive Strikes on Outpost Vostok Launch Island (rolling 203mm barrage,
//     Geran-140 loitering suicide drones & interceptor AGM strike runs)
//   • Persistent Learning Across Raids (localStorage kk_bastion_doctrine_v1)
// ============================================================================
(function () {
  "use strict";
  window.KK = window.KK || {};

  const STORAGE_KEY = "kk_bastion_doctrine_v1";
  const VOSTOK_X = -3400;
  const VOSTOK_Z = -65700;

  function _defaultMemory() {
    return {
      raidsCompleted: 0,
      adaptationTier: 0, // 0..5
      sectorWeights: [0, 0, 0, 0, 0, 0, 0, 0], // 8 compass octants around Bastion
      domainWeights: { air_high: 0, air_low: 0, naval: 0, armor: 0, infantry: 0 },
      apsIntercepts: 0,
      flareSpoofs: 0,
      evasionTurnBias: 0, // -1 (breaks left) .. +1 (breaks right)
      firstKillKind: null,
      lastDoctrine: "COMBINED_ARMS"
    };
  }

  KK.BastionTacticalBrain = class BastionTacticalBrain {
    constructor(fortress) {
      this.fortress = fortress;
      this.memory = this._loadMemory();
      this.raiders = [];          // live classified threats (local + MP peers)
      this._velHistory = new Map(); // id -> { vx, vy, vz, ax, ay, az, yawPrev, coverTime, coverX, coverZ }
      this.activeDoctrine = "COMBINED_ARMS";
      this.doctrineTimer = 45.0;
      this._doctrineLockTimer = 0;
      this.emconActive = false;
      this.emconTimer = 0;
      this.kamikazes = [];        // Geran-140 / Lancet-X loitering suicide drones
      this._kamikazeCd = 16.0;
      this._vostokStrikeCd = 24.0;
      this._vostokDwell = 0;
      this._vostokBarrageLeft = 0;
      this._vostokBarrageCd = 0;
      this._vostokTarget = { x: VOSTOK_X, z: VOSTOK_Z };
      this._rippleQueue = [];     // staggered saturation shots / double-tap missiles
      this._scanAccum = 0;
      this._announcedDoctrine = false;
      this._firstKillLogged = false;
      this._kamikazeTemplate = null;
      this._tmpV = new THREE.Vector3();
    }

    _loadMemory() {
      const base = _defaultMemory();
      try {
        if (typeof localStorage !== "undefined") {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === "object") {
              Object.assign(base, parsed);
              if (!Array.isArray(base.sectorWeights) || base.sectorWeights.length !== 8) {
                base.sectorWeights = [0, 0, 0, 0, 0, 0, 0, 0];
              }
              base.domainWeights = Object.assign({ air_high: 0, air_low: 0, naval: 0, armor: 0, infantry: 0 }, parsed.domainWeights || {});
            }
          }
        }
      } catch (_) {}
      return base;
    }

    _saveMemory() {
      try {
        if (typeof localStorage !== "undefined") {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(this.memory));
        }
      } catch (_) {}
    }

    resetMemory() {
      this.memory = _defaultMemory();
      this._saveMemory();
    }

    // Called when Bastion detects player APS intercepting a fortress shell or missile
    recordApsIntercept() {
      this.memory.apsIntercepts = Math.min(50, (this.memory.apsIntercepts || 0) + 1);
      if (this.memory.apsIntercepts >= 2 && this.activeDoctrine !== "APS_SATURATION" && (this._doctrineLockTimer || 0) <= 0) {
        this.activeDoctrine = "APS_SATURATION";
        this.doctrineTimer = 75.0;
        this._doctrineLockTimer = 45.0;
      }
      this._saveMemory();
    }

    // Called when a player flares/spoofs a Bastion SAM or interceptor missile
    recordFlareSpoof() {
      this.memory.flareSpoofs = Math.min(50, (this.memory.flareSpoofs || 0) + 1);
      if (this.memory.flareSpoofs >= 2 && this.activeDoctrine !== "FLARE_BAIT_DOUBLE_TAP" && (this._doctrineLockTimer || 0) <= 0) {
        this.activeDoctrine = "FLARE_BAIT_DOUBLE_TAP";
        this.doctrineTimer = 75.0;
        this._doctrineLockTimer = 45.0;
      }
      this._saveMemory();
    }

    // Called when a Bastion installation is destroyed so Overmind learns player's first-kill habit
    recordDefenseDestroyed(kind) {
      if (!this._firstKillLogged && kind) {
        this._firstKillLogged = true;
        this.memory.firstKillKind = kind;
        this._saveMemory();
      }
    }

    // Called when Bastion falls (vault unlocks) -> level up persistent Adaptation Tier (0..5)
    recordRaidCleared() {
      this.memory.raidsCompleted = (this.memory.raidsCompleted || 0) + 1;
      this.memory.adaptationTier = Math.min(5, this.memory.raidsCompleted);
      this.memory.lastDoctrine = this.activeDoctrine;
      this._firstKillLogged = false;
      this._announcedDoctrine = false;
      this._saveMemory();
    }

    getPreferredApproachAngle() {
      const sw = this.memory.sectorWeights || [];
      let bestI = 4, bestV = 0; // default South approach
      for (let i = 0; i < sw.length; i++) {
        if (sw[i] > bestV) { bestV = sw[i]; bestI = i; }
      }
      return bestV > 0 ? (bestI * Math.PI * 0.25) : Math.PI;
    }

    // 2nd-order curved-trajectory predictive lead + learned evasion-habit bias!
    computePredictiveLead(target, muzzleX, muzzleY, muzzleZ, projSpeed, maxTof = 4.0) {
      const dx = target.gx - muzzleX;
      const dy = target.gy - muzzleY;
      const dz = target.gz - muzzleZ;
      const dist = Math.hypot(dx, dy, dz) || 1;
      const tof = Math.min(maxTof, dist / Math.max(40, projSpeed));
      const tier = this.memory.adaptationTier || 0;
      // Blend 2nd-order acceleration term (clamped so sharp unpredictable jinks can still dodge!)
      const accelGain = Math.min(0.65, 0.28 + tier * 0.07);
      const ax = Math.max(-28, Math.min(28, target.ax || 0));
      const ay = Math.max(-18, Math.min(18, target.ay || 0));
      const az = Math.max(-28, Math.min(28, target.az || 0));
      let tx = target.gx + (target.vx || 0) * tof + 0.5 * ax * tof * tof * accelGain;
      let ty = target.gy + (target.vy || 0) * tof + 0.5 * ay * tof * tof * accelGain;
      let tz = target.gz + (target.vz || 0) * tof + 0.5 * az * tof * tof * accelGain;

      // Apply subtle evasion-habit bias if player repeatedly breaks same direction
      const bias = this.memory.evasionTurnBias || 0;
      if (Math.abs(bias) > 0.25 && target.speed > 18) {
        const hSpd = Math.hypot(target.vx || 0, target.vz || 0) || 1;
        const rightX = (target.vz || 0) / hSpd;
        const rightZ = -(target.vx || 0) / hSpd;
        const habitShift = bias * Math.min(16, tof * 6.5) * (0.4 + tier * 0.12);
        tx += rightX * habitShift;
        tz += rightZ * habitShift;
      }
      return { tx, ty, tz, tof, dist };
    }

    // Classify a single player (local or remote MP peer) into a tactical domain
    _classifyRaider(id, gx, gy, gz, vx, vy, vz, meta, dt) {
      const f = this.fortress;
      const distFort = Math.hypot(gx - f.cx, gz - f.cz);
      const distVostok = Math.hypot(gx - VOSTOK_X, gz - VOSTOK_Z);
      const speed = Math.hypot(vx, vy, vz);

      let hist = this._velHistory.get(id);
      if (!hist) {
        hist = { vx, vy, vz, ax: 0, ay: 0, az: 0, yawPrev: Math.atan2(vx, vz), coverTime: 0, coverX: gx, coverZ: gz };
        this._velHistory.set(id, hist);
      }
      const invDt = 1.0 / Math.max(0.05, dt);
      const rawAx = (vx - hist.vx) * invDt;
      const rawAy = (vy - hist.vy) * invDt;
      const rawAz = (vz - hist.vz) * invDt;
      hist.ax += (Math.max(-45, Math.min(45, rawAx)) - hist.ax) * 0.35;
      hist.ay += (Math.max(-35, Math.min(35, rawAy)) - hist.ay) * 0.35;
      hist.az += (Math.max(-45, Math.min(45, rawAz)) - hist.az) * 0.35;
      hist.vx = vx; hist.vy = vy; hist.vz = vz;

      // Track evasion turn bias when moving fast near Bastion
      if (speed > 25 && distFort < 5200) {
        const yawNow = Math.atan2(vx, vz);
        let dYaw = yawNow - hist.yawPrev;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        hist.yawPrev = yawNow;
        if (Math.abs(dYaw) > 0.08 && Math.abs(dYaw) < 1.2) {
          this.memory.evasionTurnBias = Math.max(-1, Math.min(1, (this.memory.evasionTurnBias || 0) * 0.96 + Math.sign(dYaw) * 0.04));
        }
      }

      // Track cover-camping dwell time (staying within 14m radius for >4s)
      if (Math.hypot(gx - hist.coverX, gz - hist.coverZ) < 14 && distFort < 2400 && !meta.isAir) {
        hist.coverTime += dt;
      } else {
        hist.coverTime = 0;
        hist.coverX = gx;
        hist.coverZ = gz;
      }

      let domain = "INFANTRY";
      if (meta.isAir) {
        domain = (meta.agl !== undefined ? meta.agl : (gy - f.plateauY)) < 130 ? "AIR_LOW" : "AIR_HIGH";
      } else if (meta.isBoat) {
        domain = "SHIP_BOMBARD";
      } else if (meta.isArmor) {
        domain = "ARMOR_HEAVY";
      } else if (distVostok < 950 && distFort > 3200) {
        domain = "STAGING_VOSTOK";
      }

      return {
        id,
        isLocal: !!meta.isLocal,
        peerRef: meta.peerRef || null,
        planeRef: meta.planeRef || null,
        boatRef: meta.boatRef || null,
        gx, gy, gz, vx, vy, vz,
        ax: hist.ax, ay: hist.ay, az: hist.az,
        speed,
        agl: meta.agl || 0,
        hasAps: !!meta.hasAps,
        isBattleship: !!meta.isBattleship,
        domain,
        distFort,
        distVostok,
        coverTime: hist.coverTime
      };
    }

    // Scan local player + every remote multiplayer peer so Bastion can assign squads to DIFFERENT jobs!
    _scanAllRaiders(dt, game) {
      const list = [];
      const ap = game.planes && game.planes.activePlane;
      const ab = game.boats && game.boats.activeBoat;
      const veh = game.vehicle;
      const spec = veh && veh.spec;

      if (!game.playerDead && !(ap && ap.brokenUp)) {
        const px = ap ? ap.gx : (ab ? ab.gx : (game.onFoot ? game.playerFoot.x : veh.pos.x));
        const py = ap ? ap.gy : (ab ? ab.gy + 3.0 : (game.onFoot ? game.playerFoot.y + 1.2 : veh.pos.y + 1.5));
        const pz = ap ? ap.gz : (ab ? ab.gz : (game.onFoot ? game.playerFoot.z : veh.pos.z));
        const pvx = ap ? (ap.vx || 0) : (ab ? (ab.vx || 0) : (game.onFoot ? 0 : (veh.vel.x || 0)));
        const pvy = ap ? (ap.vy || 0) : 0;
        const pvz = ap ? (ap.vz || 0) : (ab ? (ab.vz || 0) : (game.onFoot ? 0 : (veh.vel.z || 0)));
        const isAir = !!(ap && (!ap.onGround || ap.agl > 6));
        const isBoat = !!ab;
        const isArmor = !!(!isAir && !isBoat && !game.onFoot && spec && (spec.isTracked || spec.isSchreckensfurst || spec.isArmored));
        const rLocal = this._classifyRaider("__LOCAL__", px, py, pz, pvx, pvy, pvz, {
          isLocal: true,
          isAir,
          isBoat,
          isArmor,
          hasAps: !!(spec && spec.isSchreckensfurst && !isAir && !isBoat && !game.onFoot),
          isBattleship: !!(ab && ab.spec && ab.spec.isBattleship),
          agl: ap ? (ap.agl || 0) : 0,
          planeRef: ap || null,
          boatRef: ab || null
        }, dt);
        if (rLocal.distFort < 11500 || rLocal.distVostok < 1200) list.push(rLocal);
      }

      // Multiplayer co-op awareness: also classify every remote peer in range!
      if (game.network && game.network.remotePlayers && game.network.remotePlayers.size > 0) {
        for (const [pid, rp] of game.network.remotePlayers.entries()) {
          if (!rp || rp.dead) continue;
          const rx = rp.gx !== undefined ? rp.gx : (rp.x || 0);
          const ry = rp.gy !== undefined ? rp.gy : (rp.y || 0);
          const rz = rp.gz !== undefined ? rp.gz : (rp.z || 0);
          if (Math.hypot(rx - this.fortress.cx, rz - this.fortress.cz) > 11500 && Math.hypot(rx - VOSTOK_X, rz - VOSTOK_Z) > 1200) continue;
          const rvx = rp.vx || 0, rvy = rp.vy || 0, rvz = rp.vz || 0;
          const isAir = !!(rp.planeId && ry > 35);
          const isBoat = !!rp.boatId;
          const vSp = (rp.vehicleId && KK.VEHICLES) ? KK.VEHICLES[rp.vehicleId] : null;
          const isArmor = !!(!isAir && !isBoat && !rp.onFoot && vSp && (vSp.isTracked || vSp.isSchreckensfurst || vSp.isArmored));
          list.push(this._classifyRaider(pid, rx, ry + 1.5, rz, rvx, rvy, rvz, {
            isLocal: false,
            peerRef: rp,
            isAir,
            isBoat,
            isArmor,
            hasAps: !!(vSp && vSp.isSchreckensfurst),
            isBattleship: !!(rp.boatId === "marat" || rp.boatId === "sovetsky_soyuz"),
            agl: isAir ? Math.max(0, ry - this.fortress.plateauY) : 0
          }, dt));
        }
      }

      this.raiders = list;
      // Record sector & domain telemetry for persistent learning
      for (let i = 0; i < list.length; i++) {
        const r = list[i];
        if (r.distFort < 5200) {
          const ang = (Math.atan2(r.gx - this.fortress.cx, r.gz - this.fortress.cz) + Math.PI * 2) % (Math.PI * 2);
          const oct = Math.floor(ang / (Math.PI * 0.25)) % 8;
          this.memory.sectorWeights[oct] = Math.min(200, (this.memory.sectorWeights[oct] || 0) + dt);
          const dKey = r.domain === "AIR_HIGH" ? "air_high" : (r.domain === "AIR_LOW" ? "air_low" : (r.domain === "SHIP_BOMBARD" ? "naval" : (r.domain === "ARMOR_HEAVY" ? "armor" : "infantry")));
          this.memory.domainWeights[dKey] = Math.min(200, (this.memory.domainWeights[dKey] || 0) + dt);
        }
      }
    }

    // Assign specialized targets for different Bastion squad roles (supports MP multi-front battles!)
    pickTargetForRole(role, fallbackX, fallbackY, fallbackZ, fallbackVx, fallbackVy, fallbackVz) {
      if (!this.raiders || this.raiders.length === 0) {
        return { isLocal: true, gx: fallbackX, gy: fallbackY, gz: fallbackZ, vx: fallbackVx, vy: fallbackVy, vz: fallbackVz, ax: 0, ay: 0, az: 0, speed: Math.hypot(fallbackVx, fallbackVy, fallbackVz), domain: "INFANTRY" };
      }
      let best = null, bestScore = -Infinity;
      for (let i = 0; i < this.raiders.length; i++) {
        const r = this.raiders[i];
        let score = 100 - r.distFort * 0.012;
        if (role === "anti_ship") {
          if (r.domain === "SHIP_BOMBARD") score += (r.isBattleship ? 140 : 95);
          else if (r.domain === "ARMOR_HEAVY") score += 45;
          else if (r.domain === "AIR_HIGH" || r.domain === "AIR_LOW") score -= 120;
        } else if (role === "anti_air") {
          if (r.domain === "AIR_HIGH") score += 120;
          else if (r.domain === "AIR_LOW") score += 105;
          else score -= 80;
        } else if (role === "anti_armor") {
          if (r.domain === "ARMOR_HEAVY") score += (r.hasAps ? 125 : 95);
          else if (r.domain === "SHIP_BOMBARD") score += 70;
          else if (r.domain === "INFANTRY") score += 35;
        } else if (role === "anti_cover") {
          if (r.coverTime > 3.0) score += 130;
          else if (r.domain === "INFANTRY" || r.domain === "ARMOR_HEAVY") score += 55;
        } else if (role === "vostok_strike") {
          if (r.distVostok < 1050) score += 180;
          else score -= 100;
        }
        if (score > bestScore) { bestScore = score; best = r; }
      }
      return best || this.raiders[0];
    }

    // Dynamic rotating tactical doctrine picker — unpredictable & reactive!
    _rollNextDoctrine(game) {
      const f = this.fortress;
      const alive = f.getAliveDefenseCount();
      if (alive <= 0 || f.vaultUnlocked) return;

      const hasShip = this.raiders.some((r) => r.domain === "SHIP_BOMBARD");
      const hasAirLow = this.raiders.some((r) => r.domain === "AIR_LOW");
      const hasAirHigh = this.raiders.some((r) => r.domain === "AIR_HIGH");
      const hasAps = this.raiders.some((r) => r.hasAps) || (this.memory.apsIntercepts || 0) >= 2;
      const hasCamper = this.raiders.some((r) => r.coverTime > 4.0);
      const hasVostok = this.raiders.some((r) => r.distVostok < 1050);

      const candidates = ["COMBINED_ARMS", "KAMIKAZE_SWARM", "SILENT_AMBUSH"];
      if (hasAps) candidates.push("APS_SATURATION", "APS_SATURATION");
      if (hasAirLow) candidates.push("LOW_ALT_FLUSH", "LOW_ALT_FLUSH");
      if (hasAirHigh || (this.memory.flareSpoofs || 0) >= 2) candidates.push("FLARE_BAIT_DOUBLE_TAP", "FLARE_BAIT_DOUBLE_TAP");
      if (hasCamper) candidates.push("COVER_BRACKET_FLUSH", "COVER_BRACKET_FLUSH");
      if (hasShip) candidates.push("ANTI_SHIP_STRIKE", "KAMIKAZE_SWARM");
      if (hasVostok) candidates.push("VOSTOK_PREEMPTIVE");

      // Avoid repeating the exact same doctrine back-to-back unless it's the only counter
      let next = candidates[Math.floor(Math.random() * candidates.length)];
      if (next === this.activeDoctrine && candidates.length > 2) {
        next = candidates[(candidates.indexOf(next) + 1 + Math.floor(Math.random() * (candidates.length - 1))) % candidates.length];
      }
      this.activeDoctrine = next;
      const tier = this.memory.adaptationTier || 0;
      this.doctrineTimer = Math.max(65, 88 - tier * 4.0) + Math.random() * 18;
      this._doctrineLockTimer = 45.0;

      // Trigger immediate signature actions for certain doctrines!
      if (next === "SILENT_AMBUSH") {
        this.emconActive = true;
        this.emconTimer = 14.0;
        if (game.ui) game.ui.toast("📡 BASTION-140 RADAR WENT DARK (EMCON) — AMBUSH VOLLEY IMMINENT!", true);
      } else if (next === "KAMIKAZE_SWARM") {
        this._launchKamikazeSwarm(3 + (tier >= 3 ? 1 : 0), null, game);
      } else if (next === "APS_SATURATION") {
        this._queueApsSaturationVolley(game);
        if (game.ui) game.ui.toast("🧠 BASTION-140 OVERMIND: APS DETECTED — STAGGERED SATURATION SALVO INBOUND!", true);
      } else if (next === "ANTI_SHIP_STRIKE") {
        const shipTgt = this.pickTargetForRole("anti_ship", 0, 0, 0, 0, 0, 0);
        this._launchKamikazeSwarm(3, shipTgt, game);
        if (game.ui) game.ui.toast("🧠 BASTION-140 OVERMIND: ANTI-SHIP STRIKE PACKAGE DISPATCHED!", true);
      } else if (next === "VOSTOK_PREEMPTIVE") {
        this._triggerVostokPreemptiveStrike(game);
      } else if (next === "LOW_ALT_FLUSH" && game.ui) {
        game.ui.toast("🧠 BASTION-140 OVERMIND: LOW-ALT FLUSH — FLAK CORRIDORS + INTERCEPTOR PUSH!", true);
      } else if (next === "FLARE_BAIT_DOUBLE_TAP" && game.ui) {
        game.ui.toast("🧠 BASTION-140 OVERMIND: ANTI-FLARE DOUBLE-TAP SAM DOCTRINE ACTIVE!", true);
      } else if (next === "COVER_BRACKET_FLUSH" && game.ui) {
        game.ui.toast("🧠 BASTION-140 OVERMIND: COVER BRACKETING — PLUNGING 203mm ON YOUR POSITION!", true);
      }
    }

    // Queue 4 staggered 203mm/37mm shells 0.24s apart to overwhelm 0.65s Auto-APS recycle!
    _queueApsSaturationVolley(game) {
      const tgt = this.pickTargetForRole("anti_armor", 0, 0, 0, 0, 0, 0);
      if (!tgt || tgt.distFort > 2900) return;
      for (let k = 0; k < 4; k++) {
        this._rippleQueue.push({
          delay: 0.15 + k * 0.24,
          kind: (k % 2 === 0) ? "coast" : "aa",
          targetId: tgt.id
        });
      }
    }

    // Queue a staggered "bait + kill" 2nd SAM missile 1.35s after the first to defeat flare spammers!
    queueDoubleTapSam(instIdx, ap, dist) {
      if (this.activeDoctrine !== "FLARE_BAIT_DOUBLE_TAP" && (this.memory.flareSpoofs || 0) < 2) return;
      if (this._rippleQueue.length > 10) return;
      this._rippleQueue.push({
        delay: 1.35,
        kind: "sam_doubletap",
        instIdx,
        ap,
        dist
      });
    }

    // Overmind Learning: tracks Vostok CIWS/SAM intercepts and adapts to SEAD saturation strikes!
    recordVostokIntercept(kind, game) {
      this._vostokIntercepts = (this._vostokIntercepts || 0) + 1;
      if (this._vostokIntercepts >= 2 && !this._vostokSeadAdapted) {
        this._vostokSeadAdapted = true;
        if (this.memory) {
          this.memory.adaptationTier = Math.min(5, Math.max(this.memory.adaptationTier || 0, 1));
        }
        // Trigger an immediate coordinated SEAD saturation strike on Vostok CIWS/SAM!
        this._vostokStrikeCd = Math.min(this._vostokStrikeCd || 10, 5.0);
        if (game && game.ui) {
          game.ui.toast("🧠 BASTION-140 OVERMIND ADAPTED: VOSTOK AIR-DEFENSE DETECTED — SWITCHING TO SEAD SATURATION STRIKES ON VOSTOK CIWS/SAM!", true);
        }
      }
    }

    _pickVostokDefenseTarget(game) {
      const fob = game && game.vostokFob;
      if (!fob || !Array.isArray(fob.facilities)) return null;
      const prio = ["ciws", "sam", "radar", "rearm"];
      for (const k of prio) {
        const fac = fob.facilities.find((x) => x && !x.dead && x.kind === k);
        if (fac) {
          return { id: "vostok_fac_" + fac.kind, gx: fac.gx, gy: fac.gy + 2.5, gz: fac.gz, vx: 0, vy: 0, vz: 0, isVostokFac: true, facRef: fac, label: fac.label };
        }
      }
      return null;
    }

    // Preemptive strike on Outpost Vostok launch island (-3400, -65700)!
    _triggerVostokPreemptiveStrike(game) {
      const f = this.fortress;
      if (f.vaultUnlocked || f.getAliveDefenseCount() <= 0) return;
      const hasHow = !f._phase1Built || !f.hasAliveKind || f.hasAliveKind("howitzer");
      const hasBay = !f._phase1Built || !f.hasAliveKind || f.hasAliveKind("drone_bay");
      if (!hasHow && !hasBay) return; // Both Howitzer Field & Drone Bays destroyed -> Vostok strikes silenced!

      const facTgt = this._vostokSeadAdapted ? this._pickVostokDefenseTarget(game) : null;
      const vTgt = facTgt || this.pickTargetForRole("vostok_strike", VOSTOK_X, 6, VOSTOK_Z, 0, 0, 0);
      this._vostokTarget = {
        x: vTgt ? vTgt.gx : VOSTOK_X,
        z: vTgt ? vTgt.gz : VOSTOK_Z,
        isPrecisionSead: !!facTgt
      };

      // Once Overmind has learned Vostok has active CIWS/SAM, launch synchronized saturation salvos directly onto the defense pad!
      if (facTgt) {
        if (hasBay) this._launchKamikazeSwarm(3, facTgt, game);
        if (hasHow) {
          this._vostokBarrageLeft = 6 + (this.memory.adaptationTier >= 2 ? 2 : 0);
          this._vostokBarrageCd = 0.25;
        }
        if (game.ui) {
          game.ui.toast(`🧠 BASTION SEAD SATURATION STRIKE TARGETING ${facTgt.label}! COMBINED HOWITZERS + SWARM INBOUND!`, true);
        }
        return;
      }

      const roll = Math.random();
      if (hasHow && (!hasBay || roll < 0.40)) {
        // 1. Long-Range Rolling 152mm Howitzer Barrage across Vostok Staging!
        this._vostokBarrageLeft = 6 + (this.memory.adaptationTier >= 2 ? 3 : 0);
        this._vostokBarrageCd = 0.2;
        if (game.ui) game.ui.toast("🚨 PREEMPTIVE STRIKE ON OUTPOST VOSTOK! MSTA-140 HOWITZER BARRAGE INBOUND — TAKE COVER!", true);
      } else if (hasBay && (!hasHow || roll < 0.78)) {
        // 2. Geran-140 Loitering Suicide Drone Swarm inbound to Vostok!
        this._launchKamikazeSwarm(3, vTgt, game);
        if (game.ui) game.ui.toast("🚨 PREEMPTIVE STRIKE ON OUTPOST VOSTOK! GERAN-140 SUICIDE DRONE SWARM INBOUND!", true);
      } else {
        // 3. Combined Howitzer Barrage + Kamikaze Escort!
        if (hasBay) this._launchKamikazeSwarm(2, vTgt, game);
        if (hasHow) {
          this._vostokBarrageLeft = 4;
          this._vostokBarrageCd = 0.5;
        }
        if (game.ui) game.ui.toast("🚨 PREEMPTIVE COMBINED STRIKE ON OUTPOST VOSTOK! HOWITZERS + KAMIKAZE DRONES INBOUND!", true);
      }
    }

    // Build lightweight 3D delta-wing Geran-140 / Lancet-X loitering suicide drone mesh
    _buildKamikazeMesh() {
      if (!this._kamikazeTemplate) {
        const g = new THREE.Group();
        const matBody = new THREE.MeshStandardMaterial({ color: 0x262b30, roughness: 0.55, metalness: 0.45 });
        const matWing = new THREE.MeshStandardMaterial({ color: 0x3b4248, roughness: 0.62, metalness: 0.35 });
        const matNose = new THREE.MeshBasicMaterial({ color: 0xff2a2a });
        const matGlow = new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.85 });

        const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 3.6, 8), matBody);
        fuse.rotation.x = Math.PI * 0.5; g.add(fuse);
        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.65, 8), matNose);
        nose.rotation.x = Math.PI * 0.5; nose.position.z = 2.1; g.add(nose);
        // Delta cropped wings + twin wingtip vertical stabilizers
        const wing = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 1.8), matWing);
        wing.position.set(0, 0, -0.35); g.add(wing);
        for (const sx of [-1.68, 1.68]) {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.58, 0.72), matBody);
          fin.position.set(sx, 0.14, -0.75); g.add(fin);
        }
        const exhaust = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.9, 6), matGlow);
        exhaust.rotation.x = -Math.PI * 0.5; exhaust.position.z = -2.25; g.add(exhaust);
        this._kamikazeTemplate = g;
      }
      return this._kamikazeTemplate.clone();
    }

    _launchKamikazeSwarm(count, forcedTarget = null, game = null, opts = null) {
      const f = this.fortress;
      if (f.vaultUnlocked || f.getAliveDefenseCount() <= 0) return;
      if (this.kamikazes.length >= 6) return;
      const fromInst = opts && opts.fromInst;
      const bays = (!fromInst && f.getAliveByKind) ? f.getAliveByKind("drone_bay") : [];
      if (!fromInst && f.hasAliveKind && !f.hasAliveKind("drone_bay") && f._phase1Built) return; // All 3 Drone Bays destroyed -> swarms silenced!
      const toSpawn = Math.min(count, 6 - this.kamikazes.length);
      for (let k = 0; k < toSpawn; k++) {
        // In MP, spread kamikazes across different raiders if no forced target!
        const tgt = forcedTarget || (this.raiders.length > 0 ? this.raiders[k % this.raiders.length] : null);
        if (!tgt) break;
        const launcher = fromInst || (bays.length > 0 ? bays[k % bays.length] : null);
        const ang = Math.atan2(tgt.gx - f.cx, tgt.gz - f.cz) + (k - (toSpawn - 1) * 0.5) * 0.24;
        const sx = launcher ? launcher.gx : (f.cx + Math.sin(ang) * 260);
        const sz = launcher ? launcher.gz : (f.cz + Math.cos(ang) * 260);
        const sy = launcher ? (launcher.gy + 18 + k * 6) : (f.plateauY + 95 + k * 24);
        let mesh = (this._kamikazePool && this._kamikazePool.length > 0) ? this._kamikazePool.pop() : null;
        if (!mesh) {
          mesh = this._buildKamikazeMesh();
          f.scene.add(mesh);
        } else {
          mesh.visible = true;
        }
        f.world.toLocal(sx, sy, sz, mesh.position);
        this.kamikazes.push({
          id: "km_" + (this._kmSeq = (this._kmSeq || 0) + 1),
          mesh,
          gx: sx, gy: sy, gz: sz,
          vx: Math.sin(ang) * 115, vy: 110, vz: Math.cos(ang) * 115,
          yaw: ang, pitch: -0.65,
          hp: tgt.isVostokFac ? 75 : 55, maxHp: tgt.isVostokFac ? 75 : 55,
          dead: false,
          phase: "cruise", // cruise -> terminal_dive
          targetId: tgt.id,
          fixedTarget: tgt.isVostokFac ? tgt : null,
          cruiseAlt: Math.max(f.plateauY + 185, (tgt.gy || 20) + 160 + k * 22),
          age: 0,
          life: 48.0,
          smokeCd: 0
        });
      }
      if (game && game.audio && game.audio.playMissileLaunch) game.audio.playMissileLaunch(true);
    }

    // Allows player bullets/AA/flak/CIWS to shoot down incoming Geran-140 kamikaze drones!
    checkKamikazeHit(ox, oy, oz, dx, dy, dz, maxDist, dmg, game) {
      let best = null, bestT = maxDist;
      for (let i = this.kamikazes.length - 1; i >= 0; i--) {
        const km = this.kamikazes[i];
        if (km.dead) continue;
        const px = km.gx - ox, py = km.gy - oy, pz = km.gz - oz;
        const proj = px * dx + py * dy + pz * dz;
        if (proj < 0 || proj > bestT) continue;
        const dSq = (px - dx * proj) ** 2 + (py - dy * proj) ** 2 + (pz - dz * proj) ** 2;
        if (dSq < 5.2 * 5.2) {
          bestT = proj;
          best = km;
        }
      }
      if (!best) return null;
      best.hp -= dmg;
      if (best.hp <= 0) {
        best.dead = true;
        if (game && game.particles) game.particles.emitCrashBurst(best.gx, best.gy, best.gz, 2.2, "rock", game.weather ? game.weather.weather : "clear");
        if (game && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(0.65);
        if (game && game.ui) game.ui.toast("💥 GERAN-140 KAMIKAZE DRONE SHOT DOWN!");
      }
      return { hit: true, t: bestT, x: best.gx, y: best.gy, z: best.gz, label: "GERAN-140 KAMIKAZE" };
    }

    _updateKamikazes(dt, game) {
      const f = this.fortress;
      const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
      const ap = game.planes && game.planes.activePlane;
      const ab = game.boats && game.boats.activeBoat;

      for (let i = this.kamikazes.length - 1; i >= 0; i--) {
        const km = this.kamikazes[i];
        km.age = (km.age || 0) + dt;
        km.life -= dt;
        if (km.dead || km.life <= 0) {
          if (km.mesh) {
            if (!this._kamikazePool) this._kamikazePool = [];
            if (this._kamikazePool.length < 6) {
              km.mesh.visible = false;
              this._kamikazePool.push(km.mesh);
            } else {
              f.scene.remove(km.mesh);
            }
          }
          this.kamikazes.splice(i, 1);
          continue;
        }

        // Resolve assigned target: fixed Vostok defense pad (SEAD saturation) OR assigned raider
        let tgt = null;
        if (km.fixedTarget && km.fixedTarget.facRef && !km.fixedTarget.facRef.dead) {
          tgt = km.fixedTarget;
        } else {
          for (let ri = 0; ri < this.raiders.length; ri++) {
            if (this.raiders[ri].id === km.targetId) { tgt = this.raiders[ri]; break; }
          }
          if (!tgt) tgt = this.raiders[0];
        }
        if (!tgt) { km.life = 0; continue; }

        const d2D = Math.hypot(tgt.gx - km.gx, tgt.gz - km.gz);
        if (km.phase === "cruise" && d2D < 560) {
          km.phase = "terminal_dive";
          if (tgt.isLocal && game.ui && !km._warnedDive) {
            km._warnedDive = true;
            game.ui.toast("⚠ GERAN-140 KAMIKAZE DRONE IN TERMINAL DIVE ON YOUR POSITION! SHOOT IT DOWN OR EVADE!", true);
          }
        }

        const spd = km.phase === "terminal_dive" ? 205 : 155;
        let goalX, goalY, goalZ;
        if (km.phase === "terminal_dive") {
          const lead = tgt.isVostokFac ? { tx: tgt.gx, ty: tgt.gy, tz: tgt.gz } : this.computePredictiveLead(tgt, km.gx, km.gy, km.gz, spd, 1.6);
          goalX = lead.tx; goalY = lead.ty; goalZ = lead.tz;
        } else {
          goalX = tgt.gx; goalY = km.cruiseAlt; goalZ = tgt.gz;
        }

        const toX = goalX - km.gx, toY = goalY - km.gy, toZ = goalZ - km.gz;
        const wantYaw = Math.atan2(toX, toZ);
        let dYaw = wantYaw - km.yaw;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        km.yaw += dYaw * Math.min(1, dt * (km.phase === "terminal_dive" ? 4.2 : 2.6));
        const wantPitch = Math.max(-0.95, Math.min(1.05, -Math.atan2(toY, Math.hypot(toX, toZ) || 1)));
        km.pitch += (wantPitch - km.pitch) * Math.min(1, dt * 3.4);

        const cp = Math.cos(km.pitch);
        km.vx = Math.sin(km.yaw) * cp * spd;
        km.vy = -Math.sin(km.pitch) * spd;
        km.vz = Math.cos(km.yaw) * cp * spd;
        km.gx += km.vx * dt;
        km.gy += km.vy * dt;
        km.gz += km.vz * dt;

        f.world.toLocal(km.gx, km.gy, km.gz, km.mesh.position);
        km.mesh.rotation.set(km.pitch, km.yaw, Math.max(-0.85, Math.min(0.85, -dYaw * 1.4)), "YXZ");

        // Contrail smoke (throttled on low-end & distant kamikazes)
        km.smokeCd -= dt;
        if (km.smokeCd <= 0 && !KK.LOW_END_LOD && d2D < 2400 && game.particles && (!game.perfOpts || game.perfOpts.fxTrails !== false)) {
          km.smokeCd = this.kamikazes.length > 3 ? 0.16 : 0.09;
          game.particles.emitRGB(km.gx, km.gy, km.gz, 0, 0.4, 0, 0.25, 0.25, 0.27, 1.3, 0.05, 0.75);
        }

        // Check Auto-APS intercept if diving on an APS-equipped tank!
        if (tgt.isLocal && !ap && !ab && !game.onFoot && game.vehicle && game.vehicle.spec && game.vehicle.spec.isSchreckensfurst) {
          const dTank = Math.hypot(km.gx - game.vehicle.pos.x, km.gy - (game.vehicle.pos.y + 1.5), km.gz - game.vehicle.pos.z);
          if (dTank < 36 && game._fireDirectionalApsIntercept && game._fireDirectionalApsIntercept(km.gx, km.gy, km.gz, "GERAN-140 KAMIKAZE", { auto: true })) {
            km.dead = true;
            this.recordApsIntercept();
            continue;
          }
        }

        // Detonation check against target or terrain (2.0s launch-climb grace prevents self-crash on Bastion ridges!)
        const dHit = Math.hypot(km.gx - tgt.gx, km.gy - tgt.gy, km.gz - tgt.gz);
        const gh = Math.max(seaL, f._groundY(km.gx, km.gz));
        if (dHit < 14.0 || ((km.age || 0) > 2.0 && km.gy <= gh + 1.2)) {
          km.dead = true;
          if (game.particles) game.particles.emitCrashBurst(km.gx, Math.max(gh + 1, km.gy), km.gz, 4.4, "rock", game.weather ? game.weather.weather : "clear");
          if (game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(1.0);
          if (game.vostokFob && game.vostokFob.applyBastionImpact) {
            game.vostokFob.applyBastionImpact(km.gx, km.gy, km.gz, tgt.isVostokFac ? 220 : 120, game);
          }

          // Apply damage if local player is within blast radius
          const lTgt = this.raiders.find((r) => r.isLocal);
          if (lTgt) {
            const dLoc = Math.hypot(km.gx - lTgt.gx, km.gy - lTgt.gy, km.gz - lTgt.gz);
            if (dLoc < 24) {
              game.cameraShake = Math.max(game.cameraShake || 0, 1.15);
              if (ap && game.planes && game.planes.damageLocalPlane) {
                game.planes.damageLocalPlane(38, "GERAN-140 KAMIKAZE DRONE", game);
              } else if (ab && game.boats && game.boats.applyBoatDamage) {
                game.boats.applyBoatDamage(ab, 260, { breachRate: 0.14, fireChance: 0.55, penetration: true, source: "GERAN-140 KAMIKAZE", game });
              } else if (game.onFoot && game.damageLocalPlayer) {
                game.damageLocalPlayer(75, "GERAN-140 KAMIKAZE DRONE", { x: 0, y: 8.5, z: 0 }, true);
              } else if (!game.onFoot && game.vehicle && game._applyIncomingOrdnanceDamage) {
                game._applyIncomingOrdnanceDamage(km.gx, km.gy, km.gz, "heat", 152, false, km.gx - km.vx * 0.4, km.gy - km.vy * 0.4, km.gz - km.vz * 0.4, null);
              }
            }
          }
        }
      }
    }

    // Main Overmind tick — called once per frame from AiFortressSystem.update()
    update(dt, distToIsland, game) {
      const f = this.fortress;
      if (!game || f.vaultUnlocked || f.getAliveDefenseCount() <= 0) {
        if (this.kamikazes.length > 0) this._updateKamikazes(dt, game);
        return;
      }

      // 1. Scan all local + remote MP raiders at 5 Hz
      this._scanAccum += dt;
      if (this._scanAccum >= 0.20) {
        const sDt = this._scanAccum;
        this._scanAccum = 0;
        this._scanAllRaiders(sDt, game);
      }

      // Announce learned Overmind tier on approach if Adaptation Tier >= 1
      if (distToIsland < 6800 && !this._announcedDoctrine && (this.memory.adaptationTier || 0) >= 1) {
        this._announcedDoctrine = true;
        if (game.ui) {
          game.ui.toast(`🧠 BASTION-140 OVERMIND [ADAPTATION TIER ${this.memory.adaptationTier}/5] ONLINE — DOCTRINE: ${this.activeDoctrine.replace(/_/g, " ")}!`, true);
        }
      } else if (distToIsland > 8600) {
        this._announcedDoctrine = false;
      }

      // 2. EMCON Silent Ambush countdown
      if (this.emconActive) {
        this.emconTimer -= dt;
        if (this.emconTimer <= 0) {
          this.emconActive = false;
          this._queueApsSaturationVolley(game);
          if (game.ui && distToIsland < 5500) game.ui.toast("🔥 BASTION-140 EMCON BROKEN — ALL BATTERIES OPENING AMBUSH FIRE!", true);
        }
      }

      // 3. Rotate tactical doctrines dynamically when raiders are in theater
      if (this._doctrineLockTimer > 0) this._doctrineLockTimer = Math.max(0, this._doctrineLockTimer - dt);
      if (this.raiders.length > 0 && distToIsland < 7500) {
        this.doctrineTimer -= dt;
        if (this.doctrineTimer <= 0) {
          this._rollNextDoctrine(game);
        }
      }

      // 4. Periodic unpredictable Geran-140 kamikaze waves during active raids
      if (this.raiders.length > 0 && distToIsland < 6200) {
        this._kamikazeCd -= dt;
        if (this._kamikazeCd <= 0) {
          const tier = this.memory.adaptationTier || 0;
          this._kamikazeCd = Math.max(18, 34 - tier * 2.8) + Math.random() * 12;
          this._launchKamikazeSwarm(2 + (tier >= 2 ? 1 : 0), null, game);
        }
      }

      // 5. Preemptive Strikes on Outpost Vostok launch island (-3400, -65700)!
      const vostokRaider = this.raiders.find((r) => r.distVostok < 950);
      if (vostokRaider) {
        this._vostokDwell += dt;
        this._vostokStrikeCd -= dt;
        const triggerDwell = (this.memory.adaptationTier || 0) >= 1 ? 8.0 : 14.0;
        if (this._vostokDwell >= triggerDwell && this._vostokStrikeCd <= 0) {
          this._vostokStrikeCd = Math.max(26, 44 - (this.memory.adaptationTier || 0) * 3) + Math.random() * 14;
          this._triggerVostokPreemptiveStrike(game);
        }
      } else {
        this._vostokDwell = Math.max(0, this._vostokDwell - dt * 0.5);
      }

      // Execute rolling long-range 152mm MSTA-140 howitzer barrage on Outpost Vostok
      if (this._vostokBarrageLeft > 0) {
        const aliveHows = (f._phase1Built && f.getAliveByKind) ? f.getAliveByKind("howitzer") : null;
        if (aliveHows && aliveHows.length === 0) {
          this._vostokBarrageLeft = 0; // All 6 Howitzers destroyed -> barrage immediately silenced!
        } else {
          this._vostokBarrageCd -= dt;
          if (this._vostokBarrageCd <= 0) {
            this._vostokBarrageLeft--;
            this._vostokBarrageCd = 0.85 + Math.random() * 0.55;
            const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
            const scBox = (this._vostokTarget && this._vostokTarget.isPrecisionSead) ? 32 : 140;
            const tx = this._vostokTarget.x + (Math.random() - 0.5) * scBox;
            const tz = this._vostokTarget.z + (Math.random() - 0.5) * scBox;
            const ty = Math.max(seaL, f._groundY(tx, tz));
            if (aliveHows && aliveHows.length > 0) {
              const hw = aliveHows[this._vostokBarrageLeft % aliveHows.length];
              hw.recoilOff = 1.8;
              hw.flashTimer = 0.14;
              if (hw.muzzleFlashes && hw.muzzleFlashes[0]) hw.muzzleFlashes[0].visible = true;
            }
            // High-arc plunging shell arriving from Bastion's Howitzer Ridge direction
            const angToFort = Math.atan2(f.cx - tx, f.cz - tz);
            const spX = tx + Math.sin(angToFort) * 620;
            const spZ = tz + Math.cos(angToFort) * 620;
            const spY = ty + 240;
            const tof = 2.6 + Math.random() * 0.4;
            const vxB = (tx - spX) / tof;
            const vzB = (tz - spZ) / tof;
            const vyB = (ty - spY + 0.5 * 18.0 * tof * tof) / tof;
            f._fireFortressShell(spX, spY, spZ, vxB, vyB, vzB, "coast", game);
            f._playWw2Sound("shell_whistle", 0.95, 110, game);
          }
        }
      }

      // 6. Process staggered ripple queue (APS saturation volleys + anti-flare double-tap SAMs!)
      for (let q = this._rippleQueue.length - 1; q >= 0; q--) {
        const item = this._rippleQueue[q];
        item.delay -= dt;
        if (item.delay <= 0) {
          this._rippleQueue.splice(q, 1);
          if (item.kind === "sam_doubletap" && item.ap && game.planes && game.planes._spawnGuidedMissile) {
            const inst = f.installations[item.instIdx];
            if (inst && !inst.dead) {
              const mz = f._getMuzzleWorldPos(inst);
              const d = Math.hypot(item.ap.gx - mz.x, item.ap.gy - mz.y, item.ap.gz - mz.z) || 1;
              const isS400 = (inst.kind === "s400");
              const mSpd = isS400 ? 310 : 235;
              const tgtObj = { id: "__LOCAL_PLANE__", source: "local_plane", ref: item.ap };
              game.planes._spawnGuidedMissile(mz.x, mz.y, mz.z, ((item.ap.gx - mz.x) / d) * mSpd, Math.max(0.35, (item.ap.gy - mz.y) / d) * mSpd, ((item.ap.gz - mz.z) / d) * mSpd, "AAM", tgtObj, false, game);
              const lastM = game.planes.activeMissiles[game.planes.activeMissiles.length - 1];
              if (lastM) {
                lastM.maxSpd = isS400 ? 710 : 485;
                lastM.turnRate = isS400 ? 4.85 : 4.25;
                lastM.life = isS400 ? 18.0 : 12.0;
                lastM._fortressSam = true;
                if (isS400) lastM._radarGuided = true;
              }
              if (game.audio && game.audio.playMissileLaunch) game.audio.playMissileLaunch(true);
            }
          } else if (item.kind === "coast" || item.kind === "aa") {
            const tgt = this.raiders.find((r) => r.id === item.targetId) || this.raiders[0];
            if (tgt && tgt.distFort < 3100) {
              const cand = f.installations.find((x) => !x.dead && x.kind === item.kind);
              if (cand) {
                const mz = f._getMuzzleWorldPos(cand);
                const spd = item.kind === "coast" ? 375 : 740;
                const lead = this.computePredictiveLead(tgt, mz.x, mz.y, mz.z, spd, 3.8);
                if (item.kind === "coast") {
                  const tof = Math.max(0.4, lead.tof);
                  f._fireFortressShell(mz.x, mz.y, mz.z, (lead.tx - mz.x) / tof, (lead.ty - mz.y + 0.5 * 18.0 * tof * tof) / tof, (lead.tz - mz.z) / tof, "coast", game);
                } else {
                  const lx = lead.tx - mz.x, ly = lead.ty - mz.y, lz = lead.tz - mz.z;
                  const ll = Math.hypot(lx, ly, lz) || 1;
                  f._fireFortressShell(mz.x, mz.y, mz.z, (lx / ll) * spd, (ly / ll) * spd, (lz / ll) * spd, "aa", game, 0);
                }
              }
            }
          }
        }
      }

      // 7. Update live Geran-140 kamikaze drones
      this._updateKamikazes(dt, game);
    }
  };
})();
