// ============================================================================
// js/core/indirect_fire_system.js — v32.67.0 INDIRECT-FIRE SPG & NAVAL VLS/CIWS
//   • Reuses existing pooled game projectile assets (_spawnGuidedMissile &
//     _spawnBallisticRocket) — ZERO custom duplicate shell/missile models!
//   • 2S35 "Koalitsiya-SV" 152mm SPG:
//       - [V] Deploy/Stow hydraulic stabilizer spades (6.5 km plunging arc)
//       - [R] Cycle HE-FRAG / CLUSTER / KRASNOPOL-GUIDED shells
//       - Targets AWACS Painted Target, GPS Waypoint, or Bastion-140 complexes
//       - Shoot-and-scoot counter-battery alert after 3 shots from same spot!
//   • Project 1164 "Atlant-140" Guided-Missile Cruiser:
//       - 16× VLS Cruise Missiles (2-missile saturation ripple, 6.5 km range)
//       - Dual AK-630M Auto-CIWS (shoots down Bastion kamikazes & shells)
//       - Fort-M Naval SAMs (engages Bastion Ace Interceptors & UCAVs)
// ============================================================================
window.KK = window.KK || {};

KK.IndirectFireSystem = class IndirectFireSystem {
  constructor() {
    this.spgDeployed = false;
    this.spgShellTypes = ["HE-FRAG", "CLUSTER", "KRASNOPOL"];
    this.spgShellIdx = 0;
    this.spgFireCd = 0;
    this.spgShotsAtSpot = 0;
    this.spgLastSpotX = 0;
    this.spgLastSpotZ = 0;

    this.cruiserVlsCd = 0;
    this.cruiserCiwsCd = 0;
    this.cruiserSamCd = 0;
    this._vlsRippleQueue = []; // { delay, boat, tgtObj }
  }

  getCurrentSpgShell() {
    return this.spgShellTypes[this.spgShellIdx % this.spgShellTypes.length];
  }

  cycleSpgShell(game) {
    this.spgShellIdx = (this.spgShellIdx + 1) % this.spgShellTypes.length;
    if (game && game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
    if (game && game.ui) {
      game.ui.toast(`🎯 2S35 KOALITSIYA-SV SHELL: ${this.getCurrentSpgShell()}!`);
    }
  }

  toggleSpgSpades(game) {
    if (!game || !game.vehicle || !game.vehicle.vState || game.vehicle.vState.vehicleId !== "spg_koalitsiya") return false;
    this.spgDeployed = !this.spgDeployed;
    if (this.spgDeployed && game.vehicle.vel) {
      game.vehicle.vel.x *= 0.1;
      game.vehicle.vel.z *= 0.1;
    }
    if (game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
    if (game.ui) {
      game.ui.toast(
        this.spgDeployed
          ? "⚓ 2S35 STABILIZER SPADES DEPLOYED — 6.5km INDIRECT FIRE ONLINE! Aim via AWACS Paint [T], Map Waypoint, or Bastion-140 ([LMB] Fire • [R] Shell Type)"
          : "🚜 2S35 STABILIZER SPADES STOWED — Shoot-and-scoot mobility restored!"
      );
    }
    return true;
  }

  // Exact ballistic plunging-arc velocity solver (gravity = 26.0 m/s^2 matching game_loop_main.js rocket physics!)
  solvePlungingBallistics(ox, oy, oz, tx, ty, tz, g = 26.0) {
    const dx = tx - ox, dz = tz - oz;
    const horiz = Math.hypot(dx, dz);
    if (horiz < 25 || horiz > 6800) return null;
    // Lofted flight time proportional to distance (2.0s .. 15.5s) for accurate plunging arc
    const tof = Math.max(2.0, Math.min(15.5, 1.6 + horiz / 480));
    const vx = dx / tof;
    const vz = dz / tof;
    const vy = (ty - oy + 0.5 * g * tof * tof) / tof;
    return { vx, vy, vz, tof, dist: horiz };
  }

  // Pick best indirect-fire target: 1) AWACS Painted Target, 2) Player GPS Waypoint, 3) Nearest alive Bastion complex
  resolveIndirectTarget(ox, oz, game, maxRange = 6500) {
    if (game && game.datalink && game.datalink.getPaintedTarget) {
      const pt = game.datalink.getPaintedTarget();
      if (pt && Math.hypot(pt.gx - ox, pt.gz - oz) <= maxRange) {
        return { gx: pt.gx, gy: pt.gy || 22, gz: pt.gz, name: `${pt.name} [AWACS PAINTED]`, id: pt.id, isPainted: true };
      }
    }
    if (game && game.waypoint && typeof game.waypoint.x === "number" && typeof game.waypoint.z === "number") {
      const d = Math.hypot(game.waypoint.x - ox, game.waypoint.z - oz);
      if (d >= 120 && d <= maxRange) {
        const wy = (game.world && game.world.getTerrainInfo) ? game.world.getTerrainInfo(game.waypoint.x, game.waypoint.z, false).height : 20;
        return { gx: game.waypoint.x, gy: wy, gz: game.waypoint.z, name: game.waypoint.label || "GPS WAYPOINT", isPainted: false };
      }
    }
    if (game && game.aiFortress && Array.isArray(game.aiFortress.installations)) {
      let best = null, bestD = maxRange;
      for (let i = 0; i < game.aiFortress.installations.length; i++) {
        const inst = game.aiFortress.installations[i];
        if (!inst || inst.dead) continue;
        const d = Math.hypot(inst.gx - ox, inst.gz - oz);
        if (d < bestD) { bestD = d; best = inst; }
      }
      if (best) {
        return { gx: best.gx, gy: best.gy, gz: best.gz, name: best.label, id: "fort:" + best.id, ref: best, isPainted: false };
      }
    }
    return null;
  }

  fireSpgIndirect(game, forcedTarget = null) {
    if (!game || !game.vehicle || !game.vehicle.vState || game.vehicle.vState.vehicleId !== "spg_koalitsiya") return false;
    if (this.spgFireCd > 0) return true;
    const vs = game.vehicle.vState;
    if (typeof vs.spgShells !== "number") vs.spgShells = 32;
    if (vs.spgShells <= 0) {
      if (game.ui) game.ui.toast("💥 2S35 KOALITSIYA-SV OUT OF 152mm SHELLS! Rearm at Vostok FOB [F] or Garage!", true);
      return true;
    }

    // Always read exact 3D barrel muzzle tip & direction so every shell exits straight from the 152mm muzzle brake!
    const mt = game._getActiveMuzzleTransform ? game._getActiveMuzzleTransform() : null;
    const mx = (mt && mt.tipWorld) ? mt.tipWorld.x : game.vehicle.pos.x;
    const my = (mt && mt.tipWorld) ? mt.tipWorld.y : (game.vehicle.pos.y + 3.2);
    const mz = (mt && mt.tipWorld) ? mt.tipWorld.z : game.vehicle.pos.z;
    const bdx = (mt && mt.dirWorld) ? mt.dirWorld.x : 0;
    const bdy = (mt && mt.dirWorld) ? mt.dirWorld.y : 0.08;
    const bdz = (mt && mt.dirWorld) ? mt.dirWorld.z : 1;

    const shellType = this.getCurrentSpgShell();
    const droneMark = forcedTarget || (game.artilleryDrone && game.artilleryDrone.deployed && game.artilleryDrone.mark ? game.artilleryDrone.mark : null);
    const tgt = droneMark || (this.spgDeployed ? this.resolveIndirectTarget(mx, mz, game, 6500) : null);
    const sol = tgt ? this.solvePlungingBallistics(mx, my, mz, tgt.gx, tgt.gy, tgt.gz, 26.0) : null;

    vs.spgShells--;
    this.spgFireCd = this.spgDeployed ? 2.2 : 2.6;
    game.t72BarrelRecoil = 1.0;
    game.t72MainFlash = 0.14;
    game.barrelSmokeTimer = 3.2;

    if (mt && mt.tipWorld && mt.dirWorld) {
      if (game.particles && game.particles.emitMuzzleShockwave) {
        game.particles.emitMuzzleShockwave(mt.tipWorld, mt.dirWorld, game.world, game.weather ? game.weather.weather : "clear", 1.15, false);
      }
      if (game.vehicle && game.vehicle.applyRecoilTorque) {
        game.vehicle.applyRecoilTorque(mt.dirWorld, 0.95, 0.55, 0.85);
      }
    }
    if (game.audio && game.audio.playTankCannon) game.audio.playTankCannon();

    if (sol && tgt) {
      // Plunging Indirect-Fire Mode (Drone Mark or [V] Deployed): 6.5km arc directly from barrel muzzle onto target
      const spread = shellType === "KRASNOPOL" ? 0.0 : (shellType === "CLUSTER" ? 24.0 : 12.0);
      const subCount = shellType === "CLUSTER" ? 4 : 1;
      for (let k = 0; k < subCount; k++) {
        const tx = tgt.gx + (spread > 0 ? (Math.random() - 0.5) * spread * 2 : 0);
        const tz = tgt.gz + (spread > 0 ? (Math.random() - 0.5) * spread * 2 : 0);
        const sK = (k === 0) ? sol : (this.solvePlungingBallistics(mx, my, mz, tx, tgt.gy, tz, 26.0) || sol);
        if (game._spawnBallisticRocket) {
          game._spawnBallisticRocket(mx, my, mz, sK.vx, sK.vy, sK.vz, true, null, false);
          const lastR = game.rockets && game.rockets[game.rockets.length - 1];
          if (lastR) {
            lastR.life = sK.tof + 2.5;
            lastR.isSpg152 = true;
            lastR.shellType = shellType;
          }
        }
      }
      if (game.ui) {
        game.ui.toast(`💥 2S35 FIRED 152mm ${shellType} -> ${tgt.name} (${Math.round(sol.dist)}m • TOF ${sol.tof.toFixed(1)}s • ${vs.spgShells}/32 LEFT)`);
      }
    } else {
      // Normal Direct-Fire Mode: fire 152mm howitzer shell straight down the aimed barrel!
      const mSpd = 520;
      const subCount = shellType === "CLUSTER" ? 3 : 1;
      for (let k = 0; k < subCount; k++) {
        const sp = k === 0 ? 0.0 : 0.022;
        const vx = (bdx + (Math.random() - 0.5) * sp) * mSpd;
        const vy = (bdy + (Math.random() - 0.5) * sp) * mSpd;
        const vz = (bdz + (Math.random() - 0.5) * sp) * mSpd;
        if (game._spawnBallisticRocket) {
          game._spawnBallisticRocket(mx, my, mz, vx, vy, vz, true, null, false);
          const lastR = game.rockets && game.rockets[game.rockets.length - 1];
          if (lastR) {
            lastR.life = 14.0;
            lastR.isSpg152 = true;
            lastR.shellType = shellType;
          }
        }
      }
      if (game.ui) {
        game.ui.toast(`💥 2S35 FIRED 152mm ${shellType} (${vs.spgShells}/32 LEFT)`);
      }
    }

    if (game.audio && game.audio.playTank125mmBlast) game.audio.playTank125mmBlast(152, 0);
    game.cameraShake = Math.max(game.cameraShake || 0, 0.55);

    // Counter-battery risk: ONLY when actually within Bastion-140 howitzer range (<= 6.8 km)!
    const ox = game.vehicle.pos.x, oz = game.vehicle.pos.z;
    const fort = game.aiFortress;
    const fCx = (fort && typeof fort.cx === "number") ? fort.cx : 2000;
    const fCz = (fort && typeof fort.cz === "number") ? fort.cz : -67500;
    const distToBastion = Math.hypot(ox - fCx, oz - fCz);
    if (distToBastion <= 6800) {
      if (Math.hypot(ox - this.spgLastSpotX, oz - this.spgLastSpotZ) > 95) {
        this.spgShotsAtSpot = 1;
        this.spgLastSpotX = ox;
        this.spgLastSpotZ = oz;
      } else {
        this.spgShotsAtSpot++;
        if (this.spgShotsAtSpot >= 3 && fort && fort.brain && fort.hasAliveKind && fort.hasAliveKind("howitzer")) {
          this.spgShotsAtSpot = 0;
          const b = fort.brain;
          b._vostokTarget = { x: ox, z: oz };
          b._vostokBarrageLeft = Math.max(b._vostokBarrageLeft || 0, 4);
          b._vostokBarrageCd = 1.2;
          if (game.ui) {
            game.ui.toast("🚨 BASTION COUNTER-BATTERY RADAR DETECTED YOUR 2S35! RELOCATE — INCOMING SHELLS!", true);
          }
        }
      }
    } else {
      this.spgShotsAtSpot = 0;
    }
    return true;
  }

  // Project 1164 "Atlant-140" Cruiser: Fire 2-missile VLS Cruise Salvo using existing pooled _spawnGuidedMissile!
  fireCruiserVlsSalvo(boat, game) {
    if (!boat || !boat.spec || !boat.spec.hasVlsCruise) return false;
    if (this.cruiserVlsCd > 0) return true;
    if (typeof boat.vlsAmmo !== "number") boat.vlsAmmo = boat.spec.vlsAmmoMax || 16;
    if (boat.vlsAmmo <= 0) {
      if (game && game.ui) game.ui.toast("🚀 ATLANT-140 VLS CELLS EMPTY (0/16)! Rearm at any Harbor Dock!", true);
      return true;
    }

    const tgt = this.resolveIndirectTarget(boat.gx, boat.gz, game, 6500);
    if (!tgt) {
      if (game && game.ui) game.ui.toast("🎯 No target within 6.5km VLS range! Paint a target [T] or set a Waypoint [M]!", true);
      return true;
    }

    const count = Math.min(2, boat.vlsAmmo);
    boat.vlsAmmo -= count;
    this.cruiserVlsCd = 3.2;

    const tgtObj = tgt.ref
      ? { id: tgt.id, kind: "GND", source: "fortress_inst", name: tgt.name, gx: tgt.gx, gy: tgt.gy, gz: tgt.gz, ref: tgt.ref }
      : { id: "vls_pt", kind: "GND", source: "waypoint", name: tgt.name, gx: tgt.gx, gy: tgt.gy, gz: tgt.gz };

    for (let k = 0; k < count; k++) {
      this._vlsRippleQueue.push({ delay: k * 0.35, boat, tgtObj });
    }
    if (game && game.ui) {
      game.ui.toast(`🚀 ATLANT-140 VLS SALVO (${count}× P-1000 CRUISE) -> ${tgt.name} (${boat.vlsAmmo}/16 LEFT)!`);
    }
    return true;
  }

  update(dt, game) {
    const stepDt = Math.min(0.05, Math.max(0.001, dt || 0.016));
    if (this.spgFireCd > 0) this.spgFireCd = Math.max(0, this.spgFireCd - stepDt);
    if (this.cruiserVlsCd > 0) this.cruiserVlsCd = Math.max(0, this.cruiserVlsCd - stepDt);

    // 1. Animate 2S35 Koalitsiya-SV hydraulic stabilizer spades & brake lock when deployed
    if (game && game.vehicle && game.vehicle.vState && game.vehicle.vState.vehicleId === "spg_koalitsiya") {
      if (this.spgDeployed && game.vehicle.vel) {
        game.vehicle.vel.x *= Math.max(0, 1 - stepDt * 6);
        game.vehicle.vel.z *= Math.max(0, 1 - stepDt * 6);
      }
      const spades = game.vehicle.rig && game.vehicle.rig.spgSpades;
      if (Array.isArray(spades)) {
        const wantX = this.spgDeployed ? 0.55 : -0.65;
        for (let i = 0; i < spades.length; i++) {
          spades[i].rotation.x += (wantX - spades[i].rotation.x) * Math.min(1, stepDt * 5.0);
        }
      }
    } else if (this.spgDeployed) {
      this.spgDeployed = false;
    }

    // 2. Process queued Atlant-140 VLS cruise ripple launches via existing pooled _spawnGuidedMissile!
    for (let i = this._vlsRippleQueue.length - 1; i >= 0; i--) {
      const item = this._vlsRippleQueue[i];
      item.delay -= stepDt;
      if (item.delay <= 0) {
        this._vlsRippleQueue.splice(i, 1);
        const b = item.boat;
        if (b && !b.sunk && game && game.planes && game.planes._spawnGuidedMissile) {
          const dx = item.tgtObj.gx - b.gx, dz = item.tgtObj.gz - b.gz;
          const dl = Math.hypot(dx, dz) || 1;
          game.planes._spawnGuidedMissile(
            b.gx, b.gy + 11.5, b.gz,
            (dx / dl) * 210, 145, (dz / dl) * 210,
            "AGM", item.tgtObj, true, game
          );
          const lastM = game.planes.activeMissiles[game.planes.activeMissiles.length - 1];
          if (lastM) {
            lastM.maxSpd = 540;
            lastM.turnRate = 3.8;
            lastM.life = 24.0;
          }
          if (game.audio && game.audio.playMissileLaunch) game.audio.playMissileLaunch(false);
        }
      }
    }

    // 3. Atlant-140 Cruiser Automatic Naval Point-Defense (Dual AK-630M CIWS + Fort-M SAMs!)
    const ab = game && game.boats && game.boats.activeBoat;
    const fort = game && game.aiFortress;
    if (ab && !ab.sunk && ab.spec && ab.spec.hasNavalCiws && fort) {
      this.cruiserCiwsCd -= stepDt;
      if (this.cruiserCiwsCd <= 0) {
        let hitTgt = null, isShell = false;
        if (fort.brain && Array.isArray(fort.brain.kamikazes)) {
          for (let k = 0; k < fort.brain.kamikazes.length; k++) {
            const km = fort.brain.kamikazes[k];
            if (!km.dead && Math.hypot(km.gx - ab.gx, km.gy - ab.gy, km.gz - ab.gz) < 1150) {
              hitTgt = km; break;
            }
          }
        }
        if (!hitTgt && Array.isArray(fort.activeShells)) {
          for (let s = 0; s < fort.activeShells.length; s++) {
            const sh = fort.activeShells[s];
            if (sh && sh.kind === "coast" && Math.hypot(sh.gx - ab.gx, sh.gy - ab.gy, sh.gz - ab.gz) < 950) {
              hitTgt = sh; isShell = true; break;
            }
          }
        }
        if (hitTgt) {
          this.cruiserCiwsCd = 0.16;
          if (game._spawnTracerBeam) game._spawnTracerBeam(ab.gx, ab.gy + 12, ab.gz, hitTgt.gx, hitTgt.gy, hitTgt.gz, 0xfef08a, 0.09);
          if (!isShell) {
            hitTgt.hp -= 26;
            if (hitTgt.hp <= 0) {
              hitTgt.dead = true;
              if (game.particles) game.particles.emitCrashBurst(hitTgt.gx, hitTgt.gy, hitTgt.gz, 2.2, "rock", "clear");
              if (game.ui) game.ui.toast("🛡️ ATLANT-140 AK-630M CIWS SHOT DOWN INCOMING KAMIKAZE!");
            }
          } else if (Math.random() < 0.35) {
            const idx = fort.activeShells.indexOf(hitTgt);
            if (idx !== -1) {
              if (hitTgt.mesh) {
                hitTgt.mesh.visible = false;
                if (fort._shellPool && fort._shellPool[hitTgt.kind] && fort._shellPool[hitTgt.kind].length < 48) {
                  fort._shellPool[hitTgt.kind].push(hitTgt.mesh);
                }
              }
              fort.activeShells.splice(idx, 1);
            }
          }
        }
      }

      // Fort-M Naval SAMs engaging Bastion Ace Interceptors & UCAVs within 2.8 km!
      if (ab.spec.hasNavalSam && game.planes && game.planes._spawnGuidedMissile) {
        this.cruiserSamCd -= stepDt;
        if (this.cruiserSamCd <= 0) {
          let airTgt = null, tgtSource = "fortress_drone", bestD = 2850;
          if (fort.brain && Array.isArray(fort.brain.kamikazes)) {
            for (let k = 0; k < fort.brain.kamikazes.length; k++) {
              const km = fort.brain.kamikazes[k];
              if (!km.dead) {
                const d = Math.hypot(km.gx - ab.gx, km.gy - ab.gy, km.gz - ab.gz);
                if (d < bestD) { bestD = d; airTgt = km; tgtSource = "fortress_kamikaze"; }
              }
            }
          }
          if (!airTgt && Array.isArray(fort.interceptors)) {
            for (let j = 0; j < fort.interceptors.length; j++) {
              const jet = fort.interceptors[j];
              if (!jet.dead) {
                const d = Math.hypot(jet.gx - ab.gx, jet.gy - ab.gy, jet.gz - ab.gz);
                if (d < bestD) { bestD = d; airTgt = jet; tgtSource = "fortress_interceptor"; }
              }
            }
          }
          if (!airTgt && Array.isArray(fort.drones)) {
            for (let dr = 0; dr < fort.drones.length; dr++) {
              const dObj = fort.drones[dr];
              if (!dObj.dead && !dObj._standby) {
                const d = Math.hypot(dObj.gx - ab.gx, dObj.gy - ab.gy, dObj.gz - ab.gz);
                if (d < bestD) { bestD = d; airTgt = dObj; tgtSource = "fortress_drone"; }
              }
            }
          }
          if (airTgt) {
            this.cruiserSamCd = 4.6;
            const dx = airTgt.gx - ab.gx, dy = airTgt.gy - (ab.gy + 10), dz = airTgt.gz - ab.gz;
            const l = Math.hypot(dx, dy, dz) || 1;
            const tgtObj = { id: "fort:" + (airTgt.id || "air"), source: tgtSource, ref: airTgt };
            game.planes._spawnGuidedMissile(ab.gx, ab.gy + 10, ab.gz, (dx / l) * 280, Math.max(60, (dy / l) * 280), (dz / l) * 280, "AAM", tgtObj, true, game);
            if (game.audio && game.audio.playMissileLaunch) game.audio.playMissileLaunch(true);
            if (game.ui) game.ui.toast(`🛡️ ATLANT-140 FORT-M SAM ENGAGING ${airTgt.label || (tgtSource === "fortress_kamikaze" ? "GERAN-140 KAMIKAZE" : "HOSTILE AIRCRAFT")}!`);
          }
        }
      }
    }
  }
};
