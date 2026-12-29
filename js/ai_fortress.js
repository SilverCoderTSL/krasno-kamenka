// ============================================================================
// js/ai_fortress.js — v22.2 BASTION-140 (Patched: Collisions, Ocean Beachhead, Pillbox Sync & Bugfixes) "D-DAY" ROGUE AI FORTRESS ISLAND
//   • Located between Severnyy Proving Ground & Site-140 Black Rock (~2.1 km radius)
//   • REAL TACTICAL BATTLEFIELD COVER (Blocks Bullets, Shells, Splash & Enemy LOS!):
//       - 28 Coastal Granite Boulder Clusters across beachhead & plateau
//       - 7 Walkable Zig-Zag Infantry Trenches w/ Earthwork Berms, Duckboards & Sandbags
//       - 18 Reinforced Concrete Blast Walls & Breached Seawall Slabs w/ Rebar
//       - 8 Enterable Bombed-Out Ruined Houses & Normandy Barracks (hollow interiors!)
//   • D-Day Southern Beachhead: 24 Czech Hedgehogs, Dragon's Teeth, 3 Smoldering Wrecks,
//     6 Destructible MG Pillbox Bunkers & Walking 203mm Artillery Barrage!
//   • 15 Core Targetable Installations (3 SAM + 7 AA Flak + 5 203mm Coastal Guns)
//   • 4 Patrolling Autonomous AI UCAV Combat Drones (guns + missiles)
//   • Swept Segment-to-Sphere & Segment-to-Cover Hit Detection + WWII Flak Airbursts
//   • Central Glowing $5,000,000 Gold Bullion Vault (unlocks when all 15 defenses fall!)
//   • Full Multiplayer Co-op Raid Sync (fortress_sync / fortress_hit / fortress_claim)
// ============================================================================
window.KK = window.KK || {};

KK.AiFortressSystem = class AiFortressSystem {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    const cfg = KK.AI_FORTRESS || { cx: 2000, cz: -67500, radius: 2100, plateauY: 22.0, wallRadius: 1520, rewardCash: 7000000 };
    this.cx = cfg.cx;
    this.cz = cfg.cz;
    this.radius = cfg.radius;
    this.plateauY = cfg.plateauY;
    this.wallRadius = cfg.wallRadius;
    this.rewardCash = cfg.rewardCash || 7000000;

    this.root = new THREE.Group();
    this.root.visible = false;
    this.scene.add(this.root);

    this.installations = []; // 22 core defenses: 2 S-400 + 3 CIWS + 1 EW + 1 Radar + 3 SAM + 7 AA + 5 Coastal
    this.pillboxes = [];     // 6 D-Day Beachhead MG Pillbox Bunkers (anti-infantry & light veh!)
    this.drones = [];        // 6 Tiered Autonomous UCAV Combat Drones (T1 Orlan-X, T2 Okhotnik-S, T3 Reaper-X)
    this.interceptors = [];  // Scrambled Ace Interceptor Wing (full module damage + flares!)
    this.spotlights = [];    // 8 volumetric tracking searchlights
    this.activeShells = [];  // Coastal 203mm, AA 37mm flak, MG tracers & barrage mortars
    this.beachFires = [];    // Smoldering D-Day beachhead smoke points
    this.coverBoxes = [];    // World-space AABBs for boulders, walls, trenches & ruined house walls!

    this.vaultUnlocked = false;
    this.goldClaimed = false;
    this.resetTimer = 0;
    this._extractActive = false;
    this._extractTimer = 0;
    this._defcon3Triggered = false;
    this._defcon2Triggered = false;
    this._defcon1Triggered = false;
    this._syncAccum = 0;
    this._smokeAccum = 0;
    this._barrageCd = 2.2;
    this._warnedApproach = false;
    this._warnedBeach = false;
    this._vaultNotified = false;
    this._lastSeenPos = null;
    this._lastSeenAge = 999;
    this._walkStepIdx = 0;
    this._walkLaneSign = 1;
    this._ambienceCd = 0;
    this._delayedEchoes = [];
    this._samSalvoTimer = 0;
    this._lastSamIdx = -1;
    this._tmpV1 = new THREE.Vector3();
    this._tmpV2 = new THREE.Vector3();
    this._lastStepDt = 0.016;

    this._buildFortress();
    if (this._buildPhase1Complexes) this._buildPhase1Complexes();
    this.brain = KK.BastionTacticalBrain ? new KK.BastionTacticalBrain(this) : null;
  }

  _groundY(gx, gz) {
    return this.world.getTerrainInfo(gx, gz, false).height;
  }

  // Register a solid world-space cover AABB (blocks projectiles, enemy LOS, blast splash & player/veh clipping!)
  _registerCoverBox(gx, gyBottom, gz, halfW, height, halfD, label = "Fortress Cover", registerWorld = true) {
    const box = {
      minX: gx - halfW, maxX: gx + halfW,
      minZ: gz - halfD, maxZ: gz + halfD,
      yMin: gyBottom - 1.5, yMax: gyBottom + height,
      label
    };
    this.coverBoxes.push(box);
    if (registerWorld && this.world && Array.isArray(this.world.buildingColliders)) {
      this.world.buildingColliders.push(box);
    }
    return box;
  }

  // Exact squared distance from point P to 3D line segment AB (prevents high-speed shell tunneling!)
  _segDistSqToPoint(ax, ay, az, bx, by, bz, px, py, pz) {
    const abx = bx - ax, aby = by - ay, abz = bz - az;
    const apx = px - ax, apy = py - ay, apz = pz - az;
    const abLenSq = abx * abx + aby * aby + abz * abz;
    let t = abLenSq > 1e-6 ? ((apx * abx + apy * aby + apz * abz) / abLenSq) : 0;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    const cx = ax + abx * t - px;
    const cy = ay + aby * t - py;
    const cz = az + abz * t - pz;
    return cx * cx + cy * cy + cz * cz;
  }

  // Fast 3D Slab Ray/Segment-vs-AABB intersection (returns t in [0,1] or -1)
  _segHitsAABB(ax, ay, az, bx, by, bz, b) {
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    let tmin = 0.0, tmax = 1.0;

    if (Math.abs(dx) < 1e-6) {
      if (ax < b.minX || ax > b.maxX) return -1;
    } else {
      let t1 = (b.minX - ax) / dx, t2 = (b.maxX - ax) / dx;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
      if (t1 > tmin) tmin = t1;
      if (t2 < tmax) tmax = t2;
      if (tmin > tmax) return -1;
    }

    if (Math.abs(dy) < 1e-6) {
      if (ay < b.yMin || ay > b.yMax) return -1;
    } else {
      let t1 = (b.yMin - ay) / dy, t2 = (b.yMax - ay) / dy;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
      if (t1 > tmin) tmin = t1;
      if (t2 < tmax) tmax = t2;
      if (tmin > tmax) return -1;
    }

    if (Math.abs(dz) < 1e-6) {
      if (az < b.minZ || az > b.maxZ) return -1;
    } else {
      let t1 = (b.minZ - az) / dz, t2 = (b.maxZ - az) / dz;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
      if (t1 > tmin) tmin = t1;
      if (t2 < tmax) tmax = t2;
      if (tmin > tmax) return -1;
    }

    return tmin;
  }

  // Check if a 3D segment hits any cover wall/boulder/ruined house; returns hit point or null
  _checkCoverSegmentHit(ax, ay, az, bx, by, bz) {
    const boxes = this.coverBoxes;
    let bestT = 2.0, hitBox = null;
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      // Quick bounding reject
      if ((ax < b.minX && bx < b.minX) || (ax > b.maxX && bx > b.maxX)) continue;
      if ((az < b.minZ && bz < b.minZ) || (az > b.maxZ && bz > b.maxZ)) continue;
      if ((ay < b.yMin && by < b.yMin) || (ay > b.yMax && by > b.yMax)) continue;
      const t = this._segHitsAABB(ax, ay, az, bx, by, bz, b);
      if (t >= 0 && t < bestT) {
        bestT = t;
        hitBox = b;
      }
    }
    if (!hitBox) return null;
    return {
      t: bestT,
      x: ax + (bx - ax) * bestT,
      y: ay + (by - ay) * bestT,
      z: az + (bz - az) * bestT,
      box: hitBox
    };
  }

  // Terrain + Cover Line-of-Sight check (hiding behind boulders, trenches, walls, or ruined houses breaks pillbox lock!)
  _hasLOS(x0, y0, z0, x1, y1, z1) {
    for (let s = 1; s <= 3; s++) {
      const t = s * 0.25;
      const sx = x0 + (x1 - x0) * t;
      const sy = y0 + (y1 - y0) * t;
      const sz = z0 + (z1 - z0) * t;
      if (this._groundY(sx, sz) > sy + 0.6) return false;
    }
    if (this._checkCoverSegmentHit(x0, y0, z0, x1, y1, z1)) return false;
    const gRef = (typeof window !== "undefined") ? window.__GAME__ : null;
    if (gRef && gRef.isConcealedBySmoke && gRef.isConcealedBySmoke(x1, y1, z1, x0, y0, z0)) return false;
    return true;
  }

  getAliveDefenseCount() {
    let c = 0;
    for (let i = 0; i < this.installations.length; i++) {
      if (!this.installations[i].dead) c++;
    }
    return c;
  }

  appendRadarTargets(out, originX, originY, originZ, maxRange, airOnly = false, passSector = null, game = null) {
    const jammed = this.isRadarJammed ? this.isRadarJammed(originX, originZ) : false;
    if (!airOnly) {
      for (let i = 0; i < this.installations.length; i++) {
        const inst = this.installations[i];
        if (inst.dead) continue;
        const d = Math.hypot(inst.gx - originX, inst.gy - originY, inst.gz - originZ);
        // EW Jammer suppresses distant radar locks (>2.4 km) EXCEPT the EW Jammer itself (Home-on-Jam!)
        const effLim = (jammed && inst.kind !== "ew") ? 2400 : Math.max(maxRange, 6400);
        if (d <= effLim && (!passSector || passSector(inst.gx, inst.gz))) {
          out.push({
            id: "fort:" + inst.id,
            kind: "GND",
            source: "fortress_inst",
            name: (jammed && inst.kind === "ew") ? `${inst.label} [HOME-ON-JAM]` : inst.label,
            gx: inst.gx, gy: inst.gy + 3.0, gz: inst.gz,
            vx: 0, vy: 0, vz: 0,
            dist: d, hp: inst.hp, maxHp: inst.maxHp, ref: inst
          });
        }
      }
      for (let i = 0; i < this.pillboxes.length; i++) {
        const pb = this.pillboxes[i];
        if (pb.dead) continue;
        const rDt = this._lastStepDt || 0.016;
        if (pb.recoilOff > 0) {
          pb.recoilOff = Math.max(0, pb.recoilOff - rDt * 6.5);
          if (pb.barrelMeshes) {
            for (let bm = 0; bm < pb.barrelMeshes.length; bm++) {
              pb.barrelMeshes[bm].position.z = 10.2 - pb.recoilOff;
            }
          }
        }
        if (pb.flashTimer > 0) {
          pb.flashTimer -= rDt;
          if (pb.flashTimer <= 0 && pb.muzzleFlashes) {
            for (let mf = 0; mf < pb.muzzleFlashes.length; mf++) pb.muzzleFlashes[mf].visible = false;
          }
        }
        const d = Math.hypot(pb.gx - originX, pb.gy - originY, pb.gz - originZ);
        if (d <= Math.min(maxRange, 2200) && (!passSector || passSector(pb.gx, pb.gz))) {
          out.push({
            id: "fort:" + pb.id,
            kind: "GND",
            source: "fortress_inst",
            name: pb.label,
            gx: pb.gx, gy: pb.gy + 1.5, gz: pb.gz,
            vx: 0, vy: 0, vz: 0,
            dist: d, hp: pb.hp, maxHp: pb.maxHp, ref: pb
          });
        }
      }
    }
    for (let i = 0; i < this.drones.length; i++) {
      const dr = this.drones[i];
      if (dr.dead || dr._standby) continue;
      const d = Math.hypot(dr.gx - originX, dr.gy - originY, dr.gz - originZ);
      const dLim = jammed ? 3400 : Math.max(maxRange, 5600);
      if (d <= dLim && (!passSector || passSector(dr.gx, dr.gz))) {
        out.push({
          id: "fort:" + dr.id,
          kind: "AIR",
          source: "fortress_drone",
          name: dr.label,
          gx: dr.gx, gy: dr.gy, gz: dr.gz,
          vx: dr.vx || 0, vy: dr.vy || 0, vz: dr.vz || 0,
          dist: d, hp: dr.hp, maxHp: dr.maxHp, ref: dr
        });
      }
    }
    if (this.interceptors) {
      for (let i = 0; i < this.interceptors.length; i++) {
        const jet = this.interceptors[i];
        if (jet.dead) continue;
        const d = Math.hypot(jet.gx - originX, jet.gy - originY, jet.gz - originZ);
        if (d <= Math.max(maxRange, 11500) && (!passSector || passSector(jet.gx, jet.gz))) {
          out.push({
            id: "fort:" + jet.id,
            kind: "AIR",
            source: "fortress_interceptor",
            name: jet.label,
            gx: jet.gx, gy: jet.gy, gz: jet.gz,
            vx: jet.vx || 0, vy: jet.vy || 0, vz: jet.vz || 0,
            dist: d, hp: jet.hp, maxHp: jet.maxHp, ref: jet
          });
        }
      }
    }
    if (this.brain && Array.isArray(this.brain.kamikazes)) {
      for (let i = 0; i < this.brain.kamikazes.length; i++) {
        const km = this.brain.kamikazes[i];
        if (km.dead) continue;
        const d = Math.hypot(km.gx - originX, km.gy - originY, km.gz - originZ);
        if (d <= Math.max(maxRange, 7200) && (!passSector || passSector(km.gx, km.gz))) {
          out.push({
            id: "fort:" + (km.id || ("km_" + i)),
            kind: "AIR",
            source: "fortress_kamikaze",
            name: "GERAN-140 KAMIKAZE",
            gx: km.gx, gy: km.gy, gz: km.gz,
            vx: km.vx || 0, vy: km.vy || 0, vz: km.vz || 0,
            dist: d, hp: km.hp, maxHp: km.maxHp || 55, ref: km
          });
        }
      }
    }
    if (Array.isArray(this.repairDrones) && this.repairDrones.length > 0) {
      for (let i = 0; i < this.repairDrones.length; i++) {
        const rd = this.repairDrones[i];
        if (!rd || rd.dead) continue;
        const d = Math.hypot(rd.gx - originX, rd.gy - originY, rd.gz - originZ);
        if (d <= Math.max(maxRange, 5600) && (!passSector || passSector(rd.gx, rd.gz))) {
          out.push({
            id: "fort:" + (rd.id || ("rd_" + i)),
            kind: "AIR",
            source: "fortress_repair_drone",
            name: "BASTION REPAIR DRONE",
            gx: rd.gx, gy: rd.gy, gz: rd.gz,
            vx: 0, vy: 0, vz: 0,
            dist: d, hp: rd.hp, maxHp: rd.maxHp || 40, ref: rd
          });
        }
      }
    }
    if (this.appendEwRadarGhosts) {
      this.appendEwRadarGhosts(out, originX, originY, originZ, maxRange, game);
    }
  }

  checkProjectileHit(ox, oy, oz, dx, dy, dz, maxDist, dmg, calMm, game) {
    if (this.brain && this.brain.checkKamikazeHit) {
      const kmHit = this.brain.checkKamikazeHit(ox, oy, oz, dx, dy, dz, maxDist, dmg, game);
      if (kmHit) return kmHit;
    }
    if (Array.isArray(this.repairDrones) && this.repairDrones.length > 0) {
      for (let i = this.repairDrones.length - 1; i >= 0; i--) {
        const rd = this.repairDrones[i];
        if (rd.dead) continue;
        const vx = rd.gx - ox, vy = rd.gy - oy, vz = rd.gz - oz;
        const proj = vx * dx + vy * dy + vz * dz;
        if (proj < 1 || proj > maxDist) continue;
        const px = vx - dx * proj, py = vy - dy * proj, pz = vz - dz * proj;
        if (px * px + py * py + pz * pz <= 4.5 * 4.5) {
          rd.hp -= dmg;
          if (rd.hp <= 0) {
            rd.dead = true;
            if (game && game.particles) game.particles.emitCrashBurst(rd.gx, rd.gy, rd.gz, 2.0, "rock", game.weather ? game.weather.weather : "clear");
            if (game && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(0.6);
            if (game && game.ui) game.ui.toast("💥 BASTION REPAIR DRONE DESTROYED!");
          }
          return { kind: "repair_drone", obj: rd, t: proj, x: rd.gx, y: rd.gy, z: rd.gz };
        }
      }
    }
    let bestT = maxDist + 14.0, best = null;
    for (let i = 0; i < this.installations.length; i++) {
      const inst = this.installations[i];
      if (inst.dead) continue;
      const vx = inst.gx - ox, vy = (inst.gy + 2.0) - oy, vz = inst.gz - oz;
      const proj = vx * dx + vy * dy + vz * dz;
      if (proj < 2 || proj > bestT) continue;
      const px = vx - dx * proj, py = vy - dy * proj, pz = vz - dz * proj;
      const rad = inst.kind === "coast" ? 14.0 : (inst.kind === "radar" || inst.kind === "s400" ? 13.0 : 11.0);
      if (px * px + py * py + pz * pz <= rad * rad) {
        bestT = proj;
        const clampedT = Math.min(proj, maxDist);
        best = { kind: "inst", obj: inst, t: clampedT, x: ox + dx * clampedT, y: oy + dy * clampedT, z: oz + dz * clampedT };
      }
    }
    for (let i = 0; i < this.pillboxes.length; i++) {
      const pb = this.pillboxes[i];
      if (pb.dead) continue;
      const vx = pb.gx - ox, vy = (pb.gy + 1.0) - oy, vz = pb.gz - oz;
      const proj = vx * dx + vy * dy + vz * dz;
      if (proj < 2 || proj > bestT) continue;
      const px = vx - dx * proj, py = vy - dy * proj, pz = vz - dz * proj;
      if (px * px + py * py + pz * pz <= 9.5 * 9.5) {
        bestT = proj;
        const clampedT = Math.min(proj, maxDist);
        best = { kind: "pillbox", obj: pb, t: clampedT, x: ox + dx * clampedT, y: oy + dy * clampedT, z: oz + dz * clampedT };
      }
    }
    for (let i = 0; i < this.drones.length; i++) {
      const dr = this.drones[i];
      if (dr.dead || dr._standby) continue;
      const vx = dr.gx - ox, vy = dr.gy - oy, vz = dr.gz - oz;
      const proj = vx * dx + vy * dy + vz * dz;
      if (proj < 2 || proj > bestT) continue;
      const px = vx - dx * proj, py = vy - dy * proj, pz = vz - dz * proj;
      if (px * px + py * py + pz * pz <= 11.5 * 11.5) {
        bestT = proj;
        const clampedT = Math.min(proj, maxDist);
        best = { kind: "drone", obj: dr, t: clampedT, x: ox + dx * clampedT, y: oy + dy * clampedT, z: oz + dz * clampedT };
      }
    }
    if (this.interceptors) {
      for (let i = 0; i < this.interceptors.length; i++) {
        const jet = this.interceptors[i];
        if (jet.dead) continue;
        const vx = jet.gx - ox, vy = jet.gy - oy, vz = jet.gz - oz;
        const proj = vx * dx + vy * dy + vz * dz;
        if (proj < 2 || proj > bestT) continue;
        const px = vx - dx * proj, py = vy - dy * proj, pz = vz - dz * proj;
        if (px * px + py * py + pz * pz <= 13.5 * 13.5) {
          bestT = proj;
          const clampedT = Math.min(proj, maxDist);
          best = { kind: "interceptor", obj: jet, t: clampedT, x: ox + dx * clampedT, y: oy + dy * clampedT, z: oz + dz * clampedT };
        }
      }
    }
    if (!best) return null;
    if (best.kind === "interceptor" && this.damageInterceptor) {
      this.damageInterceptor(best.obj, dmg, game);
    } else {
      this.damageTarget(best.obj.id, dmg, game, false);
    }
    if (game && game.particles) {
      game.particles.emitCrashBurst(best.x, best.y, best.z, calMm >= 100 ? 2.8 : 1.3, "rock", game.weather ? game.weather.weather : "clear");
    }
    return best;
  }

  applyExplosionAt(gx, gy, gz, radius, dmg, game) {
    let anyHit = false;
    for (let i = 0; i < this.installations.length; i++) {
      const inst = this.installations[i];
      if (inst.dead) continue;
      const d = Math.hypot(inst.gx - gx, inst.gy - gy, inst.gz - gz);
      if (d <= radius + 11.0) {
        this.damageTarget(inst.id, dmg * Math.max(0.45, 1.0 - d / (radius + 14.0)), game, false);
        anyHit = true;
      }
    }
    for (let i = 0; i < this.pillboxes.length; i++) {
      const pb = this.pillboxes[i];
      if (pb.dead) continue;
      const d = Math.hypot(pb.gx - gx, pb.gy - gy, pb.gz - gz);
      if (d <= radius + 9.0) {
        this.damageTarget(pb.id, dmg * Math.max(0.5, 1.0 - d / (radius + 11.0)), game, false);
        anyHit = true;
      }
    }
    for (let i = 0; i < this.drones.length; i++) {
      const dr = this.drones[i];
      if (dr.dead || dr._standby) continue;
      const d = Math.hypot(dr.gx - gx, dr.gy - gy, dr.gz - gz);
      if (d <= radius + 13.0) {
        this.damageTarget(dr.id, dmg, game, false);
        anyHit = true;
      }
    }
    if (this.interceptors && this.damageInterceptor) {
      for (let i = 0; i < this.interceptors.length; i++) {
        const jet = this.interceptors[i];
        if (jet.dead) continue;
        const d = Math.hypot(jet.gx - gx, jet.gy - gy, jet.gz - gz);
        if (d <= radius + 15.0) {
          this.damageInterceptor(jet, dmg * 0.72, game);
          anyHit = true;
        }
      }
    }
    if (this.brain && Array.isArray(this.brain.kamikazes)) {
      for (let i = 0; i < this.brain.kamikazes.length; i++) {
        const km = this.brain.kamikazes[i];
        if (!km || km.dead) continue;
        const d = Math.hypot(km.gx - gx, km.gy - gy, km.gz - gz);
        if (d <= radius + 11.0) {
          km.hp -= dmg;
          if (km.hp <= 0) {
            km.dead = true;
            if (game && game.particles) game.particles.emitCrashBurst(km.gx, km.gy, km.gz, 2.2, "rock", game.weather ? game.weather.weather : "clear");
            if (game && game.showCombatHitmarker) game.showCombatHitmarker("kill", "KAMIKAZE DRONE SPLASHED!");
            if (game && game.ui) game.ui.toast("💥 GERAN-140 KAMIKAZE DRONE SHOT DOWN!");
          }
          anyHit = true;
        }
      }
    }
    if (Array.isArray(this.repairDrones)) {
      for (let i = 0; i < this.repairDrones.length; i++) {
        const rd = this.repairDrones[i];
        if (!rd || rd.dead) continue;
        const d = Math.hypot(rd.gx - gx, rd.gy - gy, rd.gz - gz);
        if (d <= radius + 9.0) {
          rd.hp -= dmg;
          if (rd.hp <= 0) {
            rd.dead = true;
            if (game && game.particles) game.particles.emitCrashBurst(rd.gx, rd.gy, rd.gz, 2.0, "rock", game.weather ? game.weather.weather : "clear");
            if (game && game.showCombatHitmarker) game.showCombatHitmarker("kill", "REPAIR DRONE DESTROYED!");
            if (game && game.ui) game.ui.toast("💥 BASTION REPAIR DRONE DESTROYED!");
          }
          anyHit = true;
        }
      }
    }
    return anyHit;
  }

  damageTarget(targetId, dmg, game, fromRemote = false) {
    let target = this.installations.find((x) => x.id === targetId);
    let isDrone = false;
    let isPillbox = false;
    if (!target) {
      target = this.pillboxes.find((x) => x.id === targetId);
      isPillbox = !!target;
    }
    if (!target) {
      target = this.drones.find((x) => x.id === targetId);
      isDrone = !!target;
    }
    if (!target || target.dead) return false;

    const isAuth = !game || !game.network || game.network.mode === "offline" || game.network.isHost;
    if (!fromRemote && game && game.network && game.network.mode !== "offline" && !isAuth) {
      game.network.send({ type: "fortress_hit", targetId, dmg: Math.round(dmg) });
    }

    this._lastDamageAt = (typeof performance !== "undefined" ? performance.now() : Date.now()) * 0.001;
    let effDmg = dmg;
    if (target.kind === "tel_silo" && (target.doorOpen || 0) > 0.35) {
      effDmg = dmg * 1.6;
    }
    target.hp = Math.max(0, target.hp - effDmg);
    const killed = (target.hp <= 0);

    if (!fromRemote && game && game.showCombatHitmarker) {
      const siloCrit = (target.kind === "tel_silo" && (target.doorOpen || 0) > 0.35 && !killed) ? " [OPEN SILO CRIT!]" : "";
      game.showCombatHitmarker(killed ? "kill" : "pen", killed ? `DESTROYED ${target.label}!` : `${target.label} (${Math.round(target.hp)} HP)${siloCrit}`);
    }

    if (killed) {
      this._markDestroyed(target, isDrone, game, !fromRemote, isPillbox);
    }
    return true;
  }

  _markDestroyed(target, isDrone, game, grantReward = true, isPillbox = false) {
    if (target.dead) return;
    target.dead = true;
    target.hp = 0;
    if (isDrone) {
      target.mesh.visible = false;
      target.respawnTimer = 42.0;
      if (game && game.planes && game.planes._spawnPlaneExplosionDebris) {
        game.planes._spawnPlaneExplosionDebris(target.gx, target.gy, target.gz, target.vx, target.vy, target.vz, "#181c22", "#ff2b44", game);
      }
      if (game && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(0.8);
      if (grantReward && game) {
        const dCash = target.bounty || 12000;
        const dXp = target.xp || 320;
        game.money = (game.money || 0) + dCash;
        if (game.progression) {
          game.progression.addXp(dXp, `Shot down ${target.label}`);
          game.progression.unlock("fortress_drone");
        }
        if (game.planes && game.planes.showCritBanner) {
          game.planes.showCritBanner("💥 TARGET DESTROYED", "kill", `${target.label}  •  +$${dCash.toLocaleString()}  •  +${dXp} XP`);
        }
      }
    } else if (isPillbox) {
      if (target.turret) {
        target.turret.rotation.x = 0.35;
        target.turret.traverse((o) => {
          if (o.isMesh) {
            if (!o.userData._origMat) o.userData._origMat = o.material;
            o.material = this._matChar;
          }
        });
      }
      if (target.statusLed) target.statusLed.visible = false;
      if (game && game.particles) {
        game.particles.emitCrashBurst(target.gx, target.gy + 2, target.gz, 4.6, "rock", game.weather ? game.weather.weather : "clear");
      }
      if (game && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(0.88);
      if (grantReward && game) {
        game.money = (game.money || 0) + (target.bounty || 5500);
        if (game.progression) game.progression.addXp(180, `Cleared ${target.label}`);
        if (game.planes && game.planes.showCritBanner) {
          game.planes.showCritBanner("💥 TARGET DESTROYED", "kill", `${target.label} CLEARED  •  +$${(target.bounty || 5500).toLocaleString()}  •  +180 XP`);
        }
      }
    } else {
      if (target.turret) {
        target.turret.rotation.z = 0.38;
        target.turret.rotation.x = 0.25;
        target.turret.traverse((o) => {
          if (o.isMesh) {
            if (!o.userData._origMat) o.userData._origMat = o.material;
            o.material = this._matChar;
          }
        });
      }
      if (target.statusLed) target.statusLed.visible = false;
      if (target.emitterRing) target.emitterRing.visible = false;
      if (game && game.particles) {
        game.particles.emitCrashBurst(target.gx, target.gy + 4, target.gz, 6.2, "rock", game.weather ? game.weather.weather : "clear");
      }
      if (game && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(1.1);
      const rem = this.getAliveDefenseCount();
      const tot = this.getTotalDefenseCount ? this.getTotalDefenseCount() : this.installations.length;
      if (grantReward && game) {
        game.money = (game.money || 0) + (target.bounty || 10000);
        if (game.progression) {
          game.progression.addXp(450, `Destroyed ${target.label}`);
          if (target.kind === "sam" || target.kind === "s400") game.progression.unlock("fortress_sam");
          else if (target.kind === "aa" || target.kind === "ciws") game.progression.unlock("fortress_aa");
          else if (target.kind === "coast") game.progression.unlock("fortress_coast");
        }
      }
      if (this.brain && this.brain.recordDefenseDestroyed) this.brain.recordDefenseDestroyed(target.kind);
      if (rem === 0 && !this.vaultUnlocked) {
        this._unlockGoldVault(game);
      } else if (grantReward && game && game.planes && game.planes.showCritBanner) {
        let extra = `${rem}/${tot} DEFENSES LEFT`;
        if (target.kind === "radar") extra = "S-400 RANGE HALVED!";
        else if (target.kind === "ew") extra = "EW JAMMING & EMP CLEARED!";
        else if (target.kind === "repair_foundry") extra = "AUTO-REPAIR FOUNDRY DESTROYED!";
        else if (target.kind === "laser_ciws") extra = "ANTI-MUNITION LASER OFFLINE!";
        else if (target.kind === "railgun") extra = "CITADEL RAILGUN SILENCED!";
        else if (target.kind === "howitzer" && this.hasAliveKind && !this.hasAliveKind("howitzer")) extra = "ALL HOWITZERS SILENCED!";
        else if (target.kind === "drone_bay" && this.hasAliveKind && !this.hasAliveKind("drone_bay")) extra = "ALL DRONE LAUNCH BAYS DESTROYED!";
        game.planes.showCritBanner("💥 TARGET DESTROYED", "kill", `${target.label}  •  +$${(target.bounty || 10000).toLocaleString()}  •  ${extra}`);
      }
    }
  }

  _unlockGoldVault(game) {
    this.vaultUnlocked = true;
    this.goldClaimed = false;
    this.resetTimer = 900.0;
    if (this.brain && this.brain.recordRaidCleared) this.brain.recordRaidCleared();
    if (this.vaultShield) this.vaultShield.visible = false;
    if (this.goldBeacon) this.goldBeacon.visible = true;
    for (let i = 0; i < this.drones.length; i++) {
      if (!this.drones[i].dead) this._markDestroyed(this.drones[i], true, game, false);
    }
    if (game && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(1.3);
    if (game && game.progression) game.progression.unlock("fortress_clear");
    if (game && game.ui && !this._vaultNotified) {
      this._vaultNotified = true;
      const tot = this.getTotalDefenseCount ? this.getTotalDefenseCount() : this.installations.length;
      game.ui.toast(`🏆 BASTION-140 NEUTRALIZED! ALL ${tot} DEFENSES DESTROYED! Hold at the Central Vault for 10s to extract $7,000,000 before rebuild in 15:00!`, false);
    }
  }

  getRebuildTimeString() {
    const s = Math.max(0, Math.ceil(this.resetTimer || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  getVaultPrompt(px, py, pz) {
    const d = Math.hypot(px - this.cx, pz - this.cz);
    if (d > 52) return null;
    if (this.goldClaimed) {
      return { canClaim: false, label: `🏆 BASTION-140 VAULT EXTRACTED! AI Fortress rebuilds in ${this.getRebuildTimeString()}` };
    }
    if (!this.vaultUnlocked) {
      const rem = this.getAliveDefenseCount();
      const tot = this.getTotalDefenseCount ? this.getTotalDefenseCount() : this.installations.length;
      return { canClaim: false, label: `🔒 VAULT SHIELD LOCKED — Destroy all ${rem}/${tot} Fortress Defenses to unlock $7,000,000 Gold!` };
    }
    if (this._extractActive) {
      return { canClaim: false, label: `⏳ EXTRACTING $7,000,000 GOLD BULLION... ${Math.max(0, this._extractTimer).toFixed(1)}s — HOLD POSITION!` };
    }
    return { canClaim: true, label: `🏆 PRESS [F] TO BEGIN 10s EXTRACTION OF $7,000,000 GOLD! (AI Rebuild: ${this.getRebuildTimeString()})` };
  }

  tryClaimGoldVault(game) {
    if (!game) return false;
    const ap = game.planes && game.planes.activePlane;
    const ab = game.boats && game.boats.activeBoat;
    const px = ap ? ap.gx : (ab ? ab.gx : (game.onFoot ? game.playerFoot.x : game.vehicle.pos.x));
    const pz = ap ? ap.gz : (ab ? ab.gz : (game.onFoot ? game.playerFoot.z : game.vehicle.pos.z));
    if (Math.hypot(px - this.cx, pz - this.cz) > 52) return false;
    if (this.goldClaimed) {
      if (game.ui) game.ui.toast("Vault already extracted! Wait for Bastion-140 AI reboot to raid again.");
      return true;
    }
    if (!this.vaultUnlocked) {
      const rem = this.getAliveDefenseCount();
      const tot = this.getTotalDefenseCount ? this.getTotalDefenseCount() : this.installations.length;
      if (game.ui) game.ui.toast(`🔒 AI SHIELD ACTIVE! Destroy remaining ${rem}/${tot} defenses first!`, true);
      return true;
    }
    if (ap && !ap.onGround && ap.agl > 18) {
      if (game.ui) game.ui.toast("🛬 Land or hover low (<18m) over the Gold Vault to extract the $7,000,000 bullion!", true);
      return true;
    }
    if (!this._extractActive) {
      this._extractActive = true;
      this._extractTimer = 10.0;
      if (game.ui) game.ui.toast("⏳ VAULT EXTRACTION STARTED! Hold the pad for 10 seconds to secure $7,000,000!", true);
    }
    return true;
  }

  _applyGoldClaim(game, claimerName, fromRemote = false) {
    if (this.goldClaimed) return;
    this.goldClaimed = true;
    this._extractActive = false;
    this._extractTimer = 0;
    if (this.resetTimer <= 0) this.resetTimer = 900.0;
    if (this.goldPileGroup) this.goldPileGroup.visible = false;
    if (this._goldCollider) this._goldCollider.yMax = this._goldCollider.yMin - 10;
    if (game) {
      const ap = game.planes && game.planes.activePlane;
      const ab = game.boats && game.boats.activeBoat;
      const px = ap ? ap.gx : (ab ? ab.gx : (game.onFoot ? game.playerFoot.x : game.vehicle.pos.x));
      const pz = ap ? ap.gz : (ab ? ab.gz : (game.onFoot ? game.playerFoot.z : game.vehicle.pos.z));
      const inRaidZone = !fromRemote || (Math.hypot(px - this.cx, pz - this.cz) < 3400);
      if (inRaidZone) {
        game.money = (game.money || 0) + this.rewardCash;
        if (game.progression) {
          game.progression.addXp(4000, "Extracted Bastion-140 $7M Gold Vault");
          game.progression.unlock("fortress_gold");
        }
        if (game.audio && game.audio.playCash) game.audio.playCash();
        if (game.ui) {
          game.ui.toast(`💰🏆 ${claimerName} EXTRACTED BASTION-140 GOLD VAULT! +$${this.rewardCash.toLocaleString()} CASH & +4,000 XP!`);
        }
      } else if (game.ui) {
        game.ui.toast(`🏆 ${claimerName} raided Bastion-140 and extracted the $${this.rewardCash.toLocaleString()} Gold Vault!`);
      }
    }
  }

  _resetFortress(game = null) {
    this.vaultUnlocked = false;
    this.goldClaimed = false;
    this._vaultNotified = false;
    this._extractActive = false;
    this._extractTimer = 0;
    this._defcon3Triggered = false;
    this._defcon2Triggered = false;
    this._defcon1Triggered = false;
    this.resetTimer = 0;
    if (this.vaultShield) this.vaultShield.visible = true;
    if (this.goldPileGroup) this.goldPileGroup.visible = true;
    if (this._goldCollider && this._goldCollider._origYMax !== undefined) this._goldCollider.yMax = this._goldCollider._origYMax;
    if (this.goldBeacon) this.goldBeacon.visible = false;
    for (const inst of this.installations) {
      inst.dead = false;
      inst.hp = inst.maxHp;
      inst.doorOpen = 0;
      inst._launchPrep = 0;
      inst._railCharge = 0;
      inst._laserTarget = null;
      inst._laserDwell = 0;
      if (inst.turret) {
        inst.turret.rotation.set(0, inst.yaw, 0);
        inst.turret.traverse((o) => {
          if (o.isMesh && o.userData._origMat) o.material = o.userData._origMat;
        });
      }
      if (inst.statusLed) inst.statusLed.visible = true;
      if (inst.emitterRing) inst.emitterRing.visible = true;
    }
    if (Array.isArray(this.repairDrones)) {
      for (const rd of this.repairDrones) {
        if (rd.mesh && rd.mesh.parent) rd.mesh.parent.remove(rd.mesh);
      }
      this.repairDrones.length = 0;
    }
    for (const pb of this.pillboxes) {
      pb.dead = false;
      pb.hp = pb.maxHp;
      if (pb.turret) {
        pb.turret.rotation.set(0, pb.baseYaw, 0);
        pb.turret.traverse((o) => {
          if (o.isMesh && o.userData._origMat) o.material = o.userData._origMat;
        });
      }
      if (pb.statusLed) pb.statusLed.visible = true;
    }
    for (const dr of this.drones) {
      const standby = (dr.tier === 3);
      dr._standby = standby;
      dr.dead = standby;
      dr.hp = dr.maxHp;
      dr.flaresLeft = dr.maxFlares || 0;
      dr.respawnTimer = 0;
      if (dr.mesh) dr.mesh.visible = !standby;
    }
    if (this.interceptors) {
      for (const jet of this.interceptors) {
        if (jet.mesh) {
          if (jet.mesh.parent) jet.mesh.parent.remove(jet.mesh);
          jet.mesh.traverse((ch) => {
            if (ch.isMesh && ch.geometry) ch.geometry.dispose();
          });
        }
      }
      this.interceptors.length = 0;
    }
    if (game && game.ui) {
      const tot = this.getTotalDefenseCount ? this.getTotalDefenseCount() : this.installations.length;
      game.ui.toast(`☠ BASTION-140 IRON CITADEL REBUILT ALL ${tot} DEFENSES, INTERCEPTOR WING & RESTOCKED THE $7,000,000 GOLD VAULT!`, true);
    }
  }

  exportSyncState() {
    return {
      u: this.vaultUnlocked ? 1 : 0,
      c: this.goldClaimed ? 1 : 0,
      rt: Math.max(0, Math.round(this.resetTimer || 0)),
      inst: this.installations.map((x) => (x.dead ? 0 : Math.round(x.hp))),
      pb: this.pillboxes.map((p) => (p.dead ? 0 : Math.round(p.hp))),
      dr: this.drones.map((d) => (d.dead ? null : [
        Math.round(d.gx), Math.round(d.gy), Math.round(d.gz),
        +d.yaw.toFixed(2), Math.round(d.hp)
      ]))
    };
  }

  applySyncState(data, game) {
    if (!data) return;
    if (typeof data.rt === "number") this.resetTimer = data.rt;
    if (Array.isArray(data.inst)) {
      for (let i = 0; i < Math.min(data.inst.length, this.installations.length); i++) {
        const hpVal = data.inst[i];
        const inst = this.installations[i];
        if (hpVal <= 0 && !inst.dead) this._markDestroyed(inst, false, game, false);
        else if (hpVal > 0 && inst.dead) {
          inst.dead = false; inst.hp = hpVal;
          if (inst.turret) {
            inst.turret.rotation.set(0, inst.yaw, 0);
            inst.turret.traverse((o) => { if (o.isMesh && o.userData._origMat) o.material = o.userData._origMat; });
          }
          if (inst.statusLed) inst.statusLed.visible = true;
        } else {
          inst.hp = hpVal;
        }
      }
    }
    if (Array.isArray(data.pb)) {
      for (let i = 0; i < Math.min(data.pb.length, this.pillboxes.length); i++) {
        const hpVal = data.pb[i];
        const pb = this.pillboxes[i];
        if (hpVal <= 0 && !pb.dead) this._markDestroyed(pb, false, game, false, true);
        else if (hpVal > 0 && pb.dead) {
          pb.dead = false; pb.hp = hpVal;
          if (pb.turret) {
            pb.turret.rotation.set(0, pb.baseYaw, 0);
            pb.turret.traverse((o) => { if (o.isMesh && o.userData._origMat) o.material = o.userData._origMat; });
          }
          if (pb.statusLed) pb.statusLed.visible = true;
        } else {
          pb.hp = hpVal;
        }
      }
    }
    if (Array.isArray(data.dr)) {
      for (let i = 0; i < Math.min(data.dr.length, this.drones.length); i++) {
        const row = data.dr[i];
        const dr = this.drones[i];
        if (!row) {
          if (!dr.dead) this._markDestroyed(dr, true, game, false);
        } else {
          dr.dead = false;
          dr.gx += (row[0] - dr.gx) * 0.35;
          dr.gy += (row[1] - dr.gy) * 0.35;
          dr.gz += (row[2] - dr.gz) * 0.35;
          dr.yaw = row[3];
          dr.hp = row[4];
        }
      }
    }
    if (data.u && !this.vaultUnlocked) this._unlockGoldVault(game);
    if (data.c && !this.goldClaimed) {
      this.goldClaimed = true;
      if (this.goldPileGroup) this.goldPileGroup.visible = false;
    } else if (!data.u && !data.c && (this.vaultUnlocked || this.goldClaimed)) {
      this._resetFortress(game);
    }
  }

  _ensureAudioCtx(game) {
    if (typeof window === "undefined") return null;
    if (game && game.audio && game.audio.ctx) return game.audio.ctx;
    if (this._fallbackAudioCtx) {
      if (this._fallbackAudioCtx.state === "suspended") {
        this._fallbackAudioCtx.resume().catch(() => {});
      }
      return this._fallbackAudioCtx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      this._fallbackAudioCtx = new AC();
      return this._fallbackAudioCtx;
    } catch (_) {
      return null;
    }
  }

  _getNoiseBuffer(ctx) {
    if (!ctx) return null;
    if (this._noiseBuf && this._noiseBuf.sampleRate === ctx.sampleRate) return this._noiseBuf;
    const len = ctx.sampleRate * 1.5;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this._noiseBuf = buf;
    return buf;
  }

  _scheduleDelayedEcho(delaySec, kind, gainScale, dist) {
    if (delaySec <= 0.02 || delaySec > 3.5) return;
    this._delayedEchoes.push({ t: delaySec, kind, gainScale, dist });
  }

  _playWw2Sound(kind, intensity = 1.0, dist = 120, game = null) {
    if (game && game.audio && game.audio.muted) return;
    const atten = Math.max(0.05, Math.min(1.0, 1.0 - dist / 2600));
    const vol = Math.max(0.02, Math.min(1.0, intensity * atten));
    if (vol <= 0.025) return;
    const nowMs = performance.now();
    if (!this._sfxLastMs) this._sfxLastMs = {};
    const minGap = (kind === "mg_rip" || kind === "flak_fire" || kind === "flak_burst") ? 95 : 65;
    if (nowMs - (this._sfxLastMs[kind] || 0) < minGap) return;
    this._sfxLastMs[kind] = nowMs;

    // Route through dedicated KK.AudioEngine (compressed, distance-filtered, voice-budgeted) and RETURN so we don't double-spawn raw ctx.destination synths!
    if (game && game.audio && game.audio.started) {
      if (kind === "coast_fire" && game.audio.playTank125mmBlast) {
        game.audio.playTank125mmBlast(155, dist); return;
      } else if (kind === "flak_fire" && game.audio.playFlakBurst) {
        game.audio.playFlakBurst(Math.max(0.25, vol * 0.85)); return;
      } else if (kind === "flak_burst" && game.audio.playFlakBurst) {
        game.audio.playFlakBurst(Math.max(0.32, vol)); return;
      } else if (kind === "mg_rip" && game.audio.playKPVTShot) {
        game.audio.playKPVTShot(12.7, dist); return;
      } else if (kind === "shell_whistle" && game.audio.playShellWhistle) {
        game.audio.playShellWhistle(203); return;
      } else if (kind === "bullet_crack" && game.audio.playBulletCrack) {
        game.audio.playBulletCrack(intensity > 0.7); return;
      } else if (kind === "heavy_thud" && game.audio.playArtilleryExplosion) {
        game.audio.playArtilleryExplosion(Math.max(0.35, vol)); return;
      } else if (kind === "echo_rumble") {
        // KK.AudioEngine weaponReverb already provides outdoor valley echo
        return;
      }
    }

    const ctx = this._ensureAudioCtx(game);
    if (!ctx || ctx.state !== "running") return;
    const now = ctx.currentTime;
    const noise = this._getNoiseBuffer(ctx);

    try {
      if (kind === "coast_fire" || kind === "heavy_thud") {
        // Deep low-end concussion boom + filtered blast roar
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(kind === "coast_fire" ? 92 : 76, now);
        osc.frequency.exponentialRampToValueAtTime(24, now + 0.52);
        gain.gain.setValueAtTime(0.32 * vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.58);

        if (noise) {
          const src = ctx.createBufferSource();
          src.buffer = noise;
          const filter = ctx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(kind === "coast_fire" ? 480 : 340, now);
          filter.frequency.exponentialRampToValueAtTime(75, now + 0.65);
          const nGain = ctx.createGain();
          nGain.gain.setValueAtTime(0.28 * vol, now);
          nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
          src.connect(filter); filter.connect(nGain); nGain.connect(ctx.destination);
          src.start(now); src.stop(now + 0.70);
        }
        // Distant cliff/valley echo
        if (dist > 140) {
          this._scheduleDelayedEcho(Math.min(1.6, dist / 650), "echo_rumble", vol * 0.45, dist);
        }
      } else if (kind === "echo_rumble" && noise) {
        const src = ctx.createBufferSource();
        src.buffer = noise;
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(220, now);
        filter.frequency.exponentialRampToValueAtTime(65, now + 0.85);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.18 * vol, now + 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.90);
        src.connect(filter); filter.connect(g); g.connect(ctx.destination);
        src.start(now); src.stop(now + 0.92);
      } else if (kind === "mg_rip") {
        // Punchy WW2 bunker MG snap + metallic bark
        if (noise) {
          const src = ctx.createBufferSource();
          src.buffer = noise;
          const bp = ctx.createBiquadFilter();
          bp.type = "bandpass";
          bp.frequency.setValueAtTime(1150 + Math.random() * 350, now);
          bp.Q.value = 1.6;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.16 * vol, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
          src.connect(bp); bp.connect(g); g.connect(ctx.destination);
          src.start(now); src.stop(now + 0.09);
        }
        const punch = ctx.createOscillator();
        const pg = ctx.createGain();
        punch.type = "sawtooth";
        punch.frequency.setValueAtTime(175, now);
        punch.frequency.exponentialRampToValueAtTime(48, now + 0.07);
        pg.gain.setValueAtTime(0.11 * vol, now);
        pg.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
        punch.connect(pg); pg.connect(ctx.destination);
        punch.start(now); punch.stop(now + 0.08);
      } else if (kind === "flak_fire" || kind === "flak_burst") {
        // Sharp flak crack + hollow sky crump
        if (noise) {
          const src = ctx.createBufferSource();
          src.buffer = noise;
          const filter = ctx.createBiquadFilter();
          filter.type = kind === "flak_burst" ? "bandpass" : "highpass";
          filter.frequency.setValueAtTime(kind === "flak_burst" ? 360 : 620, now);
          const g = ctx.createGain();
          g.gain.setValueAtTime((kind === "flak_burst" ? 0.26 : 0.17) * vol, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + (kind === "flak_burst" ? 0.42 : 0.16));
          src.connect(filter); filter.connect(g); g.connect(ctx.destination);
          src.start(now); src.stop(now + 0.45);
        }
      } else if (kind === "shell_whistle") {
        // Descending/shrieking incoming artillery whistle
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(1480, now);
        osc.frequency.exponentialRampToValueAtTime(410, now + 0.65);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.11 * vol, now + 0.14);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.70);
      } else if (kind === "bullet_crack" && noise) {
        const src = ctx.createBufferSource();
        src.buffer = noise;
        const hp = ctx.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.setValueAtTime(1850, now);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.19 * vol, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
        src.connect(hp); hp.connect(g); g.connect(ctx.destination);
        src.start(now); src.stop(now + 0.06);
      } else if (kind === "wreck_crackle" && noise) {
        const src = ctx.createBufferSource();
        src.buffer = noise;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(2400 + Math.random() * 1400, now);
        bp.Q.value = 3.2;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.045 * vol, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        src.connect(bp); bp.connect(g); g.connect(ctx.destination);
        src.start(now); src.stop(now + 0.065);
      }
    } catch (_) {}
  }

  _getMuzzleWorldPos(inst) {
    if (inst && inst.muzzleTips && inst.muzzleTips.length > 0) {
      const tip = inst.muzzleTips[(inst._muzzleIdx || 0) % inst.muzzleTips.length];
      inst._muzzleIdx = ((inst._muzzleIdx || 0) + 1) % inst.muzzleTips.length;
      tip.updateWorldMatrix(true, false);
      tip.getWorldPosition(this._tmpV1);
      return {
        x: this._tmpV1.x + (this.world ? this.world.originX : 0),
        y: this._tmpV1.y,
        z: this._tmpV1.z + (this.world ? this.world.originZ : 0)
      };
    }
    return { x: inst.gx, y: inst.gy + 4.5, z: inst.gz };
  }

  _buildShellMesh(kind) {
    if (!this._shellTemplates) {
      const matSteel  = new THREE.MeshStandardMaterial({ color: 0x202326, roughness: 0.38, metalness: 0.85 });
      const matCopper = new THREE.MeshStandardMaterial({ color: 0x9e532b, roughness: 0.42, metalness: 0.82 });
      const matBrass  = new THREE.MeshStandardMaterial({ color: 0x8f7438, roughness: 0.45, metalness: 0.78 });
      const matGlow203 = new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false });
      const matGlowAA  = new THREE.MeshBasicMaterial({ color: 0xff3b1f, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false });
      const matGlowMG  = new THREE.MeshBasicMaterial({ color: 0xffc83d, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false });

      // 1. Heavy 203mm AP/HE Naval/Coastal Shell: Ogive steel warhead + copper driving band + hot base tracer
      const gCoast = new THREE.Group();
      const nose203 = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.35, 10), matSteel);
      nose203.rotation.x = Math.PI * 0.5; nose203.position.z = 1.45; gCoast.add(nose203);
      const body203 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 1.85, 10), matSteel);
      body203.rotation.x = Math.PI * 0.5; body203.position.z = -0.15; gCoast.add(body203);
      const band203 = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.28, 10), matCopper);
      band203.rotation.x = Math.PI * 0.5; band203.position.z = -0.75; gCoast.add(band203);
      const tracer203 = new THREE.Mesh(new THREE.ConeGeometry(0.28, 3.6, 8), matGlow203);
      tracer203.rotation.x = -Math.PI * 0.5; tracer203.position.z = -2.85; gCoast.add(tracer203);

      // 2. 37mm/88mm Flak Shell: Dark steel projectile + brass collar + crimson-orange phosphorus tail
      const gAA = new THREE.Group();
      const noseAA = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.65, 8), matSteel);
      noseAA.rotation.x = Math.PI * 0.5; noseAA.position.z = 0.72; gAA.add(noseAA);
      const bodyAA = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.85, 8), matBrass);
      bodyAA.rotation.x = Math.PI * 0.5; bodyAA.position.z = -0.02; gAA.add(bodyAA);
      const tracerAA = new THREE.Mesh(new THREE.ConeGeometry(0.14, 2.8, 7), matGlowAA);
      tracerAA.rotation.x = -Math.PI * 0.5; tracerAA.position.z = -1.85; gAA.add(tracerAA);

      // 3. 12.7mm/7.92mm MG Armor-Piercing Tracer: Copper jacket tip + burning magnesium tail streak
      const gMG = new THREE.Group();
      const tipMG = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.38, 6), matCopper);
      tipMG.rotation.x = Math.PI * 0.5; tipMG.position.z = 0.36; gMG.add(tipMG);
      const tracerMG = new THREE.Mesh(new THREE.ConeGeometry(0.06, 2.4, 6), matGlowMG);
      tracerMG.rotation.x = -Math.PI * 0.5; tracerMG.position.z = -1.02; gMG.add(tracerMG);

      this._shellTemplates = { coast: gCoast, aa: gAA, mg: gMG };
    }
    return this._shellTemplates[kind].clone();
  }

  _fireFortressShell(ox, oy, oz, vx, vy, vz, kind, game, fuseDist = 0) {
    if (this.activeShells.length >= 72) return;
    const col = kind === "coast" ? 0xff7b1c : (kind === "mg" ? 0xffb833 : 0xff331a);
    if (!this._shellPool) this._shellPool = { coast: [], aa: [], mg: [] };
    const pool = this._shellPool[kind] || (this._shellPool[kind] = []);
    let mesh = pool.length > 0 ? pool.pop() : null;
    if (!mesh) {
      mesh = this._buildShellMesh(kind);
      this.scene.add(mesh);
    } else {
      mesh.visible = true;
    }
    this.world.toLocal(ox, oy, oz, mesh.position);
    mesh.lookAt(mesh.position.x + vx, mesh.position.y + vy, mesh.position.z + vz);
    this.activeShells.push({
      mesh, kind,
      gx: ox, gy: oy, gz: oz,
      vx, vy, vz,
      traveled: 0,
      smokeAccum: 0,
      fuseDist: fuseDist || 0,
      life: kind === "coast" ? 8.5 : (kind === "mg" ? 2.2 : 3.4),
      nearMissDone: false,
      whistleDone: false
    });
    // Lean muzzle blast puff (avoid particle flooding during intense AA/MG fire!)
    if (game && game.particles && (!game.perfOpts || game.perfOpts.fxTrails !== false)) {
      const spd = Math.hypot(vx, vy, vz) || 1;
      const nx = vx / spd, ny = vy / spd, nz = vz / spd;
      if (kind === "coast") {
        game.particles.emitRGB(ox, oy, oz, nx * 14, ny * 14 + 2.5, nz * 14, 1.0, 0.55, 0.14, 7.2, 0.2, 0.28);
        game.particles.emitRGB(ox, oy, oz, nx * 6, ny * 6 + 2.0, nz * 6, 0.22, 0.21, 0.20, 6.0, -0.35, 1.8);
      } else if (kind === "aa" && Math.random() < 0.40) {
        game.particles.emitRGB(ox, oy, oz, nx * 8, ny * 8 + 1.2, nz * 8, 1.0, 0.48, 0.12, 3.2, 0.1, 0.18);
      }
    }
    if (kind === "coast" && game && game._spawnTracerBeam) {
      const spd = Math.hypot(vx, vy, vz) || 1;
      game._spawnTracerBeam(ox, oy, oz, ox + (vx / spd) * 28, oy + (vy / spd) * 28, oz + (vz / spd) * 28, col, 0.12);
    }
  }

  _spawnFlakCloud(gx, gy, gz, game) {
    if (!game || !game.particles) return;
    const nowMs = performance.now();
    if (nowMs - (this._lastFlakCloudMs || 0) < 85) return;
    this._lastFlakCloudMs = nowMs;
    // Crisp incandescent flak flash core + 3 punchy dark smoke puffs (prevents GPU overdraw tanking FPS!)
    game.particles.emitRGB(gx, gy, gz, 0, 0.3, 0, 1.0, 0.68, 0.22, 6.2, 0.0, 0.20);
    for (let k = 0; k < 3; k++) {
      const spread = (k === 0) ? 2.8 : 6.2;
      const shade = 0.06 + Math.random() * 0.05;
      game.particles.emitRGB(
        gx + (Math.random() - 0.5) * spread,
        gy + (Math.random() - 0.5) * spread,
        gz + (Math.random() - 0.5) * spread,
        (Math.random() - 0.5) * 1.8, 0.5 + Math.random() * 1.0, (Math.random() - 0.5) * 1.8,
        shade, shade, shade + 0.01, 6.2 + Math.random() * 2.4, 0.04, 2.4 + Math.random() * 0.8
      );
    }
  }

  update(dt, game) {
    if (!game) return;
    const stepDt = Math.min(0.05, Math.max(0.001, dt));
    this._lastStepDt = stepDt;
    const ap = game.planes && game.planes.activePlane;
    const ab = game.boats && game.boats.activeBoat;
    const px = ap ? ap.gx : (ab ? ab.gx : (game.onFoot ? game.playerFoot.x : game.vehicle.pos.x));
    const py = ap ? ap.gy : (ab ? ab.gy + 3.0 : (game.onFoot ? game.playerFoot.y + 1.2 : game.vehicle.pos.y + 1.5));
    const pz = ap ? ap.gz : (ab ? ab.gz : (game.onFoot ? game.playerFoot.z : game.vehicle.pos.z));
    const pvx = ap ? (ap.vx || 0) : (ab ? (ab.vx || 0) : (game.onFoot ? 0 : (game.vehicle.vel.x || 0)));
    const pvy = ap ? (ap.vy || 0) : 0;
    const pvz = ap ? (ap.vz || 0) : (ab ? (ab.vz || 0) : (game.onFoot ? 0 : (game.vehicle.vel.z || 0)));

    const distToIsland = Math.hypot(px - this.cx, pz - this.cz);
    const showFort = distToIsland < 8400;
    if (this.root.visible !== showFort) this.root.visible = showFort;
    if (showFort) {
      this.world.toLocal(this.cx, 0, this.cz, this.root.position);
    }

    if (distToIsland < 6800 && !this._warnedApproach && !this.vaultUnlocked) {
      this._warnedApproach = true;
      const alive = this.getAliveDefenseCount();
      const tot = this.getTotalDefenseCount ? this.getTotalDefenseCount() : this.installations.length;
      const ewWarn = (this.isEwJammerAlive && this.isEwJammerAlive()) ? " • EW RADAR JAMMING!" : "";
      if (game.ui) {
        game.ui.toast(`☠ ENTERING BASTION-140 IRON CITADEL! (${alive}/${tot} Defenses • S-400 + CIWS + Ace Interceptors${ewWarn} • $7M Vault!)`, true);
      }
    } else if (distToIsland > 8200) {
      this._warnedApproach = false;
      this._warnedBeach = false;
    }

    // 10-Second Hold-to-Extract Vault Countdown
    if (this._extractActive && this.vaultUnlocked && !this.goldClaimed) {
      const distVault = Math.hypot(px - this.cx, pz - this.cz);
      const lowEnough = !ap || ap.onGround || ap.agl <= 20;
      if (distVault <= 54 && lowEnough && !game.playerDead) {
        this._extractTimer -= stepDt;
        if (this._extractTimer <= 0) {
          this._applyGoldClaim(game, (game.network && game.network.callsign) || "RAIDER", false);
          if (game.network && game.network.mode !== "offline") {
            game.network.send({ type: "fortress_claim", callsign: game.network.callsign || "RAIDER" });
          }
        }
      } else {
        this._extractActive = false;
        this._extractTimer = 0;
        if (game.ui) game.ui.toast("⚠ Vault extraction interrupted — stay within 50m & <20m AGL to extract $7,000,000!", true);
      }
    }

    if (this._updateDefconEscalation) this._updateDefconEscalation(distToIsland, game);
    if (showFort && this._updateCiwsInterception) this._updateCiwsInterception(stepDt, game);
    if (this.brain && this.brain.update) this.brain.update(stepDt, distToIsland, game);

    const onSouthernApproach = (!ap && (pz - this.cz) > 850 && Math.abs(px - this.cx) < 520 && distToIsland < 2300);
    if (onSouthernApproach && !this._warnedBeach && !this.vaultUnlocked) {
      this._warnedBeach = true;
      if (game.ui) {
        game.ui.toast("🔥 OMAHA BEACHHEAD UNDER FIRE! Move boulder-to-boulder, dive into trenches & ruined houses for real cover!", true);
      }
    }

    const isAuth = !game.network || game.network.mode === "offline" || game.network.isHost;
    if (isAuth && this.vaultUnlocked) {
      this.resetTimer = Math.max(0, this.resetTimer - stepDt);
      if (this.resetTimer <= 0) this._resetFortress(game);
    }

    if (showFort && this.goldHalo && this.goldPileGroup && this.goldPileGroup.visible) {
      const pulse = 1.0 + Math.sin(performance.now() * 0.004) * 0.08;
      this.goldHalo.scale.setScalar(pulse);
      if (this.goldBeacon && this.goldBeacon.visible) {
        this.goldBeacon.material.opacity = 0.18 + 0.10 * Math.sin(performance.now() * 0.0035);
      }
    }

    const isNight = !!(game.weather && (game.weather.isNight || game.weather.timeOfDay < 6.4 || game.weather.timeOfDay > 19.2));
    const aliveCnt = this.getAliveDefenseCount();
    const emconDark = !!(this.brain && this.brain.emconActive);
    const lightsActive = showFort && aliveCnt > 0 && !emconDark && (isNight || distToIsland < 2450);
    const nowSec = performance.now() * 0.001;
    for (let i = 0; i < this.spotlights.length; i++) {
      const sl = this.spotlights[i];
      sl.piv.visible = lightsActive;
      if (!lightsActive) continue;
      const dSl = Math.hypot(px - sl.gx, pz - sl.gz);
      if (dSl < 2450) {
        this.world.toLocal(px, py, pz, this._tmpV1);
        sl.piv.lookAt(this._tmpV1);
      } else {
        const swYaw = sl.baseAng + Math.sin(nowSec * 0.45 + sl.phase) * 0.85;
        const swPitch = -0.35 - Math.abs(Math.cos(nowSec * 0.32 + sl.phase)) * 0.42;
        sl.piv.rotation.set(swPitch, swYaw, 0, "YXZ");
      }
    }

    if (distToIsland > 4200 && this._delayedEchoes.length > 0) {
      this._delayedEchoes.length = 0;
    }

    // Process scheduled distant echoes & burning beachhead crackle ambience
    for (let e = this._delayedEchoes.length - 1; e >= 0; e--) {
      this._delayedEchoes[e].t -= stepDt;
      if (this._delayedEchoes[e].t <= 0) {
        const ev = this._delayedEchoes[e];
        this._delayedEchoes.splice(e, 1);
        this._playWw2Sound(ev.kind, ev.gainScale, ev.dist, game);
      }
    }

    // Fortress desperation/escalation: 0.0 when all 15 defenses stand -> 1.0 when down to last few defenses
    const escalation = Math.max(0, Math.min(1, 1.0 - aliveCnt / 15.0));

    // Track last-known player position for suppressive fire when diving into cover (only within 2200m, throttled to 5Hz)
    if (distToIsland < 2200) {
      this._losCheckAccum = (this._losCheckAccum || 0) + stepDt;
      if (this._losCheckAccum >= 0.20) {
        this._losCheckAccum = 0;
        this._lastPlayerExposed = this._hasLOS(px, py + 22, pz, px, py, pz) || (px - this.cx > 0 ? this._hasLOS(px + 28, py + 12, pz, px, py, pz) : this._hasLOS(px - 28, py + 12, pz, px, py, pz));
      }
      if (this._lastPlayerExposed) {
        this._lastSeenPos = { x: px, y: py, z: pz };
        this._lastSeenAge = 0;
      } else {
        this._lastSeenAge += stepDt;
      }
    }

    // Burning landing-craft & wreck crackle/rumble ambience when near beachhead
    if (showFort && distToIsland < 950) {
      this._ambienceCd -= stepDt;
      if (this._ambienceCd <= 0) {
        this._ambienceCd = 0.28 + Math.random() * 0.35;
        let nearestWreckDist = 9999;
        for (let w = 0; w < this.beachFires.length; w++) {
          const bf = this.beachFires[w];
          const dw = Math.hypot(px - bf.gx, pz - bf.gz);
          if (dw < nearestWreckDist) nearestWreckDist = dw;
        }
        if (nearestWreckDist < 220) {
          this._playWw2Sound("wreck_crackle", 0.75, nearestWreckDist, game);
        }
      }
    }

    // Phase 1 Strike Complexes & Overmind Tech (Peresvet Lasers, Enhanced EW/EMP, Railgun, Missile Silos, Repair Foundry)
    if (this._updatePhase1Complexes) {
      this._updatePhase1Complexes(stepDt, distToIsland, showFort, game);
    }

    // D-DAY ARTILLERY BARRAGE — PHYSICALLY FIRED BY ALIVE MSTA-140 HOWITZERS!
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const aliveHows = (this._phase1Built && this.getAliveByKind) ? this.getAliveByKind("howitzer") : null;
    if (showFort && aliveCnt > 0 && !emconDark && distToIsland < 2450 && !ap && (!aliveHows || aliveHows.length > 0)) {
      this._barrageCd -= stepDt;
      if (this._barrageCd <= 0) {
        const coverBracket = !!(this.brain && this.brain.activeDoctrine === "COVER_BRACKET_FLUSH");
        const paceScale = 1.0 - escalation * 0.32 - (coverBracket ? 0.18 : 0);
        this._barrageCd = (onSouthernApproach ? (1.15 + Math.random() * 1.25) : (2.7 + Math.random() * 2.0)) * Math.max(0.45, paceScale);

        let tx, tz;
        if (coverBracket && this.brain) {
          // Drop converging high-angle plunging shells directly on the cover-camping raider!
          const campTgt = this.brain.pickTargetForRole("anti_cover", px, py, pz, pvx, pvy, pvz);
          tx = campTgt.gx + (Math.random() - 0.5) * 26;
          tz = campTgt.gz + (Math.random() - 0.5) * 26;
        } else {
          // Advance walking barrage step forward toward player's beach/bluff line
          this._walkStepIdx = (this._walkStepIdx + 1) % 7;
          if (this._walkStepIdx === 0) this._walkLaneSign *= -1;
          const walkAdvanceZ = -110 + this._walkStepIdx * 28;
          const lateralSweep = this._walkLaneSign * ((this._walkStepIdx - 3) * 22 + (Math.random() - 0.5) * 26);
          tx = px + lateralSweep;
          tz = pz + walkAdvanceZ;
        }
        let spawnX = this.cx + (Math.random() - 0.5) * 260;
        let spawnZ = this.cz + 650;
        let spawnY = this.plateauY + (coverBracket ? 155 : 95);
        if (aliveHows && aliveHows.length > 0) {
          const hw = aliveHows[this._walkStepIdx % aliveHows.length];
          const mzH = this._getMuzzleWorldPos(hw);
          spawnX = mzH.x; spawnY = mzH.y; spawnZ = mzH.z;
          hw.recoilOff = 1.9;
          hw.flashTimer = 0.13;
          if (hw.muzzleFlashes && hw.muzzleFlashes[0]) hw.muzzleFlashes[0].visible = true;
          if (hw.turret) hw.turret.rotation.y = Math.atan2(tx - hw.gx, tz - hw.gz);
        }
        const tof = (coverBracket ? 2.15 : 2.45) + Math.random() * 0.55;
        const ty = Math.max(seaL, this._groundY(tx, tz));
        const vxB = (tx - spawnX) / tof;
        const vzB = (tz - spawnZ) / tof;
        const vyB = (ty - spawnY + 0.5 * 18.0 * tof * tof) / tof;
        this._fireFortressShell(spawnX, spawnY, spawnZ, vxB, vyB, vzB, "coast", game);
        const dSpawn = Math.hypot(px - spawnX, pz - spawnZ);
        this._playWw2Sound("coast_fire", 0.85 + escalation * 0.25, dSpawn, game);
      }
    }

    // Update Core Defense Installations (S-400 High-Alt Umbrella + CIWS + Radar/EW + AA Curtains + Coastal + SAMs)
    const ignoreFallingWreck = !!(ap && ap.brokenUp);
    if (showFort && distToIsland < 7600 && !ignoreFallingWreck) {
      const playerAirborne = !!(ap && (!ap.onGround || ap.agl > 6));
      const playerOnSeaOrLand = !playerAirborne;
      const pSpeed = Math.hypot(pvx, pvy, pvz);
      const lowAltStrafer = !!(playerAirborne && ap && ap.agl < 130 && pSpeed > 55);
      const radarOnline = this.isRadarDomeAlive ? this.isRadarDomeAlive() : true;
      this._samSalvoTimer = Math.max(0, this._samSalvoTimer - stepDt);

      // Count active AA, CIWS, SAM & S-400 units for air-raid desperation boost
      let aliveAirDef = 0;
      for (let k = 0; k < this.installations.length; k++) {
        const kd = this.installations[k].kind;
        if (!this.installations[k].dead && (kd === "aa" || kd === "sam" || kd === "s400" || kd === "ciws")) aliveAirDef++;
      }
      const airDesperation = playerAirborne ? Math.max(0, Math.min(1, 1.0 - aliveAirDef / 15.0)) : 0;
      const localRaiderObj = (this.brain && this.brain.raiders) ? (this.brain.raiders.find((r) => r.isLocal) || null) : null;

      for (let i = 0; i < this.installations.length; i++) {
        const inst = this.installations[i];
        if (inst.dead) continue;
        if (inst.radarDish) inst.radarDish.rotation.y += stepDt * (inst.kind === "radar" ? 1.65 : (playerAirborne ? 4.4 : 2.4));
        if (inst.emitterRing) {
          inst.emitterRing.rotation.y -= stepDt * 3.2;
          const sc = 1.0 + Math.sin(performance.now() * 0.008) * 0.14;
          inst.emitterRing.scale.set(sc, 1.0, sc);
        }
        if (inst.kind === "radar" || inst.kind === "ew") continue;
        if (inst.recoilOff > 0) {
          inst.recoilOff = Math.max(0, inst.recoilOff - stepDt * (inst.kind === "coast" || inst.kind === "howitzer" ? 3.2 : 7.5));
          if (inst.barrelMeshes) {
            for (let bm = 0; bm < inst.barrelMeshes.length; bm++) {
              inst.barrelMeshes[bm].position.z = -inst.recoilOff;
            }
          }
        }
        if (inst.flashTimer > 0) {
          inst.flashTimer -= stepDt;
          if (inst.flashTimer <= 0 && inst.muzzleFlashes) {
            for (let mf = 0; mf < inst.muzzleFlashes.length; mf++) inst.muzzleFlashes[mf].visible = false;
          }
        }
        // Phase-1 complex installations are driven by _updatePhase1Complexes & Howitzer Barrage
        if (inst.kind === "howitzer" || inst.kind === "tel_silo" || inst.kind === "drone_bay" || inst.kind === "repair_foundry" || inst.kind === "laser_ciws" || inst.kind === "railgun") {
          continue;
        }

        // Multi-domain squad tasking: coastal batteries prioritize naval/armor; AA/SAM prioritize air
        const instTgt = (this.brain && this.brain.pickTargetForRole && this.brain.raiders.length > 1)
          ? this.brain.pickTargetForRole(inst.kind === "coast" ? (i % 2 === 0 ? "anti_ship" : "anti_armor") : "anti_air", px, py, pz, pvx, pvy, pvz)
          : localRaiderObj;
        const tPx = instTgt ? instTgt.gx : px, tPy = instTgt ? instTgt.gy : py, tPz = instTgt ? instTgt.gz : pz;
        const tVx = instTgt ? instTgt.vx : pvx, tVy = instTgt ? instTgt.vy : pvy, tVz = instTgt ? instTgt.vz : pvz;

        const dx = tPx - inst.gx, dy = tPy - inst.gy, dz = tPz - inst.gz;
        const dist = Math.hypot(dx, dy, dz);
        let effRange = inst.range;
        if (inst.kind === "aa" && playerAirborne) effRange = 2950;
        else if (inst.kind === "s400") effRange = radarOnline ? 6800 : 3400;
        if (dist > effRange) continue;

        // During EMCON Silent Ambush, hold fire to lure raiders closer!
        if (emconDark) continue;

        // S-400 requires player to be airborne above radar horizon (115m AGL) unless close (<2.2 km)!
        if (inst.kind === "s400" && (!playerAirborne || (ap && ap.agl < 115 && dist > 2200))) continue;

        const validTarget = (inst.kind === "coast") ? playerOnSeaOrLand : (playerAirborne || dist < 1350);
        if (!validTarget) continue;

        // Low-altitude strafers get faster slew response; high-altitude aircraft get steady curtain tracking
        const isRapidAA = (inst.kind === "aa" || inst.kind === "ciws");
        const slewBoost = (isRapidAA && playerAirborne) ? (lowAltStrafer ? 7.8 : 6.0) * (1.0 + airDesperation * 0.35) : (isRapidAA ? 5.6 : 2.8);
        const tgtYaw = Math.atan2(dx, dz);
        let dY = tgtYaw - inst.yaw;
        while (dY > Math.PI) dY -= Math.PI * 2;
        while (dY < -Math.PI) dY += Math.PI * 2;
        inst.yaw += dY * Math.min(1, stepDt * slewBoost);
        inst.turret.rotation.y = inst.yaw;
        if (inst.kind !== "s400") {
          const horiz = Math.hypot(dx, dz) || 1;
          const tgtPitch = -Math.max(-0.18, Math.min(1.26, Math.atan2(dy, horiz)));
          inst.pitch += (tgtPitch - inst.pitch) * Math.min(1, stepDt * (playerAirborne ? 5.2 : 4.0));
          inst.barrelPiv.rotation.x = inst.pitch;
        }

        if (inst.burstLeft > 0) {
          inst.burstCd -= stepDt;
          if (inst.burstCd <= 0) {
            inst.burstLeft--;
            const mz = this._getMuzzleWorldPos(inst);
            if (inst.kind === "coast") {
              inst.burstCd = (this.brain && this.brain.activeDoctrine === "APS_SATURATION") ? 0.24 : 0.34;
              const shSpd = 360;
              const leadC = (this.brain && instTgt) ? this.brain.computePredictiveLead(instTgt, mz.x, mz.y, mz.z, shSpd, 4.2) : null;
              const tof = leadC ? leadC.tof : (dist / shSpd);
              const errX = (Math.random() - 0.5) * 14;
              const errZ = (Math.random() - 0.5) * 14;
              const tx = (leadC ? leadC.tx : (tPx + tVx * tof * 0.94)) + errX;
              const tz = (leadC ? leadC.tz : (tPz + tVz * tof * 0.94)) + errZ;
              const ty = Math.max(seaL, tPy);
              const vxS = (tx - mz.x) / Math.max(0.35, tof);
              const vzS = (tz - mz.z) / Math.max(0.35, tof);
              const vyS = (ty - mz.y + 0.5 * 18.0 * tof * tof) / Math.max(0.35, tof);
              this._fireFortressShell(mz.x, mz.y, mz.z, vxS, vyS, vzS, "coast", game);
              inst.recoilOff = 2.4;
              inst.flashTimer = 0.11;
              if (inst.muzzleFlashes) {
                const fIdx = ((inst._muzzleIdx || 1) - 1 + inst.muzzleFlashes.length) % inst.muzzleFlashes.length;
                inst.muzzleFlashes[fIdx].visible = true;
                inst.muzzleFlashes[fIdx].rotation.z = Math.random() * Math.PI * 2;
              }
              if (dist < 2500) this._playWw2Sound("coast_fire", 1.0 + escalation * 0.2, dist, game);
            } else {
              const isCiws = (inst.kind === "ciws");
              const lowFlush = !!(this.brain && this.brain.activeDoctrine === "LOW_ALT_FLUSH");
              inst.burstCd = isCiws ? 0.055 : Math.max(0.055, (0.09 - escalation * 0.02 - (lowFlush ? 0.015 : 0)) * (1.0 - airDesperation * 0.18));
              const projSpd = isCiws ? 920 : (playerAirborne ? 740 : 680);
              const leadA = (this.brain && instTgt) ? this.brain.computePredictiveLead(instTgt, mz.x, mz.y, mz.z, projSpd, 2.8) : null;
              const tof = leadA ? leadA.tof : (dist / projSpd);
              const spread = (isCiws ? 0.011 : (playerAirborne ? (lowAltStrafer || lowFlush ? 0.012 : 0.020) : 0.020)) * (1.0 - escalation * 0.22) * (1.0 - airDesperation * 0.18);
              const lx = (leadA ? leadA.tx : (tPx + tVx * tof * 0.98)) - mz.x;
              const ly = (leadA ? leadA.ty : (tPy + tVy * tof * 0.98)) - mz.y;
              const lz = (leadA ? leadA.tz : (tPz + tVz * tof * 0.98)) - mz.z;
              const ll = Math.hypot(lx, ly, lz) || 1;
              const rx = lx / ll + (Math.random() - 0.5) * spread * 2;
              const ry = ly / ll + (Math.random() - 0.5) * spread * 2;
              const rz = lz / ll + (Math.random() - 0.5) * spread * 2;
              const rl = Math.hypot(rx, ry, rz) || 1;
              const fuseD = (!isCiws && playerAirborne) ? Math.max(70, dist * (0.93 + Math.random() * 0.15)) : 0;
              this._fireFortressShell(mz.x, mz.y, mz.z, (rx / rl) * projSpd, (ry / rl) * projSpd, (rz / rl) * projSpd, isCiws ? "mg" : "aa", game, fuseD);
              inst.recoilOff = 0.85;
              inst.flashTimer = 0.055;
              if (inst.muzzleFlashes) {
                const fIdx = ((inst._muzzleIdx || 1) - 1 + inst.muzzleFlashes.length) % inst.muzzleFlashes.length;
                inst.muzzleFlashes[fIdx].visible = true;
                inst.muzzleFlashes[fIdx].rotation.z = Math.random() * Math.PI * 2;
              }
              if (dist < 1850) this._playWw2Sound(isCiws ? "mg_rip" : "flak_fire", 0.92 + escalation * 0.2 + airDesperation * 0.15, dist, game);
            }
          }
          continue;
        }

        inst.fireCd -= stepDt;
        if (inst.fireCd <= 0) {
          const radarSlow = (!radarOnline && (inst.kind === "s400" || inst.kind === "sam")) ? 1.40 : 1.0;
          const cdMult = (1.0 - escalation * 0.25) * (playerAirborne ? (1.0 - airDesperation * 0.25) : 1.0) * radarSlow;
          inst.fireCd = (inst.fireCdMin + Math.random() * (inst.fireCdMax - inst.fireCdMin)) * cdMult;
          if ((inst.kind === "sam" || inst.kind === "s400") && ap && game.planes && game.planes._spawnGuidedMissile) {
            if (this._samSalvoTimer > 0 && i !== this._lastSamIdx) {
              inst.fireCd = 0.65 + Math.random() * 0.55;
              continue;
            }
            const isS400 = (inst.kind === "s400");
            this._samSalvoTimer = Math.max(1.0, (isS400 ? 2.4 : 2.1) - airDesperation * 0.85);
            this._lastSamIdx = i;
            const mz = this._getMuzzleWorldPos(inst);
            const mSpd = isS400 ? 295 : (215 + airDesperation * 25);
            const leadT = Math.min(2.6, dist / (isS400 ? 520 : 340));
            const txS = px + pvx * leadT;
            const tyS = py + pvy * leadT;
            const tzS = pz + pvz * leadT;
            const sdx = txS - mz.x, sdy = tyS - mz.y, sdz = tzS - mz.z;
            const dl = Math.hypot(sdx, sdy, sdz) || 1;
            const tgtObj = { id: "__LOCAL_PLANE__", source: "local_plane", ref: ap };
            game.planes._spawnGuidedMissile(mz.x, mz.y, mz.z, (sdx / dl) * mSpd, Math.max(isS400 ? 0.52 : 0.22, sdy / dl) * mSpd, (sdz / dl) * mSpd, "AAM", tgtObj, false, game);
            const lastM = game.planes.activeMissiles[game.planes.activeMissiles.length - 1];
            if (lastM) {
              lastM.maxSpd = isS400 ? 680 : (435 + airDesperation * 35);
              lastM.turnRate = isS400 ? 4.55 : (3.85 + airDesperation * 0.45);
              lastM.life = isS400 ? 17.5 : 11.5;
              lastM._fortressSam = true;
              if (isS400) lastM._radarGuided = true;
            }
            if (this.brain && this.brain.queueDoubleTapSam) this.brain.queueDoubleTapSam(i, ap, dist);
            if (game.audio && game.audio.playMissileLaunch) game.audio.playMissileLaunch(true);
            if (isS400 && game.planes.showCritBanner) {
              game.planes.showCritBanner("🚨 S-400 RADAR MISSILE LAUNCH!", "warn", "DIVE <115m AGL OR NOTCH 90° + CHAFF!");
            }
          } else if (inst.kind === "aa" || inst.kind === "ciws") {
            if (playerAirborne || this._hasLOS(inst.gx, inst.gy + 2, inst.gz, tPx, tPy, tPz)) {
              inst.burstLeft = (inst.kind === "ciws" ? 10 : (playerAirborne ? (lowAltStrafer ? 8 : 7) : 6)) + Math.floor(Math.random() * 3);
              inst.burstCd = 0.03;
            }
          } else if (inst.kind === "coast") {
            inst.burstLeft = (this.brain && this.brain.activeDoctrine === "APS_SATURATION") ? 3 : 2;
            inst.burstCd = 0.04;
          }
        }
      }

      // Update 6 D-DAY BEACHHEAD MG PILLBOXES (Respects Terrain + Cover LOS!)
      for (let i = 0; i < this.pillboxes.length; i++) {
        const pb = this.pillboxes[i];
        if (pb.dead) continue;
        const dx = px - pb.gx, dy = py - pb.gy, dz = pz - pb.gz;
        const dist = Math.hypot(dx, dy, dz);
        if (dist > pb.range || ap) continue;

        const tgtYaw = Math.atan2(dx, dz);
        let dY = tgtYaw - pb.yaw;
        while (dY > Math.PI) dY -= Math.PI * 2;
        while (dY < -Math.PI) dY += Math.PI * 2;
        pb.yaw += dY * Math.min(1, stepDt * 4.8);
        pb.turret.rotation.y = pb.yaw;

        if (pb.burstLeft > 0) {
          pb.burstCd -= stepDt;
          if (pb.burstCd <= 0) {
            pb.burstLeft--;
            pb.burstCd = 0.075;
            if (this._hasLOS(pb.gx, pb.gy + 0.5, pb.gz, px, py, pz)) {
              const mz = this._getMuzzleWorldPos(pb);
              const mgSpd = 520;
              const tof = dist / mgSpd;
              const spread = game.onFoot ? 0.026 : 0.018;
              const lx = (px + pvx * tof * 0.85) - mz.x;
              const ly = (py + pvy * tof * 0.85) - mz.y;
              const lz = (pz + pvz * tof * 0.85) - mz.z;
              const ll = Math.hypot(lx, ly, lz) || 1;
              const rx = lx / ll + (Math.random() - 0.5) * spread * 2;
              const ry = ly / ll + (Math.random() - 0.5) * spread * 1.4;
              const rz = lz / ll + (Math.random() - 0.5) * spread * 2;
              const rl = Math.hypot(rx, ry, rz) || 1;
              this._fireFortressShell(mz.x, mz.y, mz.z, (rx / rl) * mgSpd, (ry / rl) * mgSpd, (rz / rl) * mgSpd, "mg", game);
              pb.recoilOff = 0.36;
              pb.flashTimer = 0.045;
              if (pb.muzzleFlashes) {
                const fIdx = ((pb._muzzleIdx || 1) - 1 + pb.muzzleFlashes.length) % pb.muzzleFlashes.length;
                pb.muzzleFlashes[fIdx].visible = true;
                pb.muzzleFlashes[fIdx].rotation.z = Math.random() * Math.PI * 2;
              }
              if (dist < 1150) {
                this._playWw2Sound("mg_rip", pb.burstLeft % 2 === 0 ? 1.0 : 0.55, dist, game);
              }
            }
          }
          continue;
        }

        pb.fireCd -= stepDt;
        if (pb.fireCd <= 0 && Math.abs(dY) < 0.92) {
          pb.fireCd = (1.35 + Math.random() * 1.15) * (1.0 - escalation * 0.28);
          const hasDirectLOS = this._hasLOS(pb.gx, pb.gy + 0.5, pb.gz, px, py, pz);
          const canSuppressLastPos = !hasDirectLOS && this._lastSeenPos && this._lastSeenAge < 4.5 && dist < 680;
          if (hasDirectLOS || canSuppressLastPos) {
            pb.burstLeft = (hasDirectLOS ? 8 : 5) + Math.floor(Math.random() * 5);
            pb.burstCd = 0.025;
          }
        }
      }
    }

    // Smoke columns from destroyed installations, cleared bunkers, and smoldering D-Day beach wrecks
    this._smokeAccum += stepDt;
    if (showFort && distToIsland < 1800 && this._smokeAccum >= 0.28 && game.particles && (!game.perfOpts || game.perfOpts.fxTrails !== false)) {
      this._smokeAccum = 0;
      for (let i = 0; i < this.installations.length; i++) {
        const inst = this.installations[i];
        if (!inst.dead) continue;
        game.particles.emitRGB(inst.gx + (Math.random() - 0.5) * 3, inst.gy + 4, inst.gz + (Math.random() - 0.5) * 3, 0.8, 5.5, 0.4, 0.14, 0.14, 0.16, 4.2, 0.6, 3.2);
      }
      for (let i = 0; i < this.pillboxes.length; i++) {
        const pb = this.pillboxes[i];
        if (!pb.dead) continue;
        game.particles.emitRGB(pb.gx + (Math.random() - 0.5) * 2, pb.gy + 2, pb.gz + (Math.random() - 0.5) * 2, 0.6, 4.2, 0.3, 0.15, 0.15, 0.17, 3.0, 0.5, 2.5);
      }
      for (let i = 0; i < this.beachFires.length; i++) {
        const bf = this.beachFires[i];
        game.particles.emitRGB(bf.gx + (Math.random() - 0.5) * 2, bf.gy, bf.gz + (Math.random() - 0.5) * 2, 1.2, 4.8, -0.6, 0.13, 0.13, 0.15, 3.8, 0.4, 3.4);
      }
    }

    // Update 6 Upgraded 3-Tier Autonomous UCAV Combat Drones
    for (let i = 0; i < this.drones.length; i++) {
      const dr = this.drones[i];
      if (dr._standby) {
        if (dr.mesh) dr.mesh.visible = false;
        continue;
      }
      if (dr.dead) {
        dr.mesh.visible = false;
        const canRespawnDrone = !this._phase1Built || !this.hasAliveKind || this.hasAliveKind("drone_bay");
        if (isAuth && !this.vaultUnlocked && aliveCnt > 0 && canRespawnDrone) {
          dr.respawnTimer -= stepDt;
          if (dr.respawnTimer <= 0) {
            dr.dead = false; dr.hp = dr.maxHp;
            dr.flaresLeft = dr.maxFlares || 0;
            dr.gx = this.cx + Math.sin(dr.orbitAng) * dr.orbitR;
            dr.gy = dr.orbitAlt;
            dr.gz = this.cz + Math.cos(dr.orbitAng) * dr.orbitR;
          }
        }
        continue;
      }

      if (isAuth) {
        // Tier 2 & Tier 3 UCAVs deploy defensive countermeasure flares against incoming player AAMs!
        if ((dr.flaresLeft || 0) > 0) {
          dr.flareCd = Math.max(0, (dr.flareCd || 0) - stepDt);
          if (dr.flareCd <= 0 && game.planes && Array.isArray(game.planes.activeMissiles)) {
            for (let mi = 0; mi < game.planes.activeMissiles.length; mi++) {
              const m = game.planes.activeMissiles[mi];
              if (!m || !m.fromPlayer || m.kind !== "AAM" || m.spoofedByFlare) continue;
              if (m.targetRef && m.targetRef.ref === dr) {
                if (Math.hypot(m.gx - dr.gx, m.gy - dr.gy, m.gz - dr.gz) < 760) {
                  dr.flaresLeft--;
                  dr.flareCd = (dr.tier >= 3) ? 3.2 : 4.8;
                  if (Math.random() < (dr.tier >= 3 ? 0.72 : 0.58)) {
                    m.spoofedByFlare = true;
                    m.targetRef = null;
                  }
                  if (game.particles) {
                    for (let f = 0; f < 3; f++) {
                      game.particles.emitRGB(
                        dr.gx + (Math.random() - 0.5) * 3, dr.gy - 1.2, dr.gz + (Math.random() - 0.5) * 3,
                        (Math.random() - 0.5) * 14, -7 - Math.random() * 5, (Math.random() - 0.5) * 14,
                        1.0, 0.90, 0.52, 1.9, -3.5, 1.9
                      );
                    }
                  }
                  break;
                }
              }
            }
          }
        }

        const dPlayer = Math.hypot(px - dr.gx, pz - dr.gz);
        const dP3Now = Math.hypot(px - dr.gx, py - dr.gy, pz - dr.gz);
        const engageLim = (dr.tier >= 3) ? 4800 : ((dr.tier === 2) ? 3900 : 3200);
        const engaging = (!ignoreFallingWreck && distToIsland < engageLim + 600 && dPlayer < engageLim && !this.vaultUnlocked);

        // Tactical state machine: patrol -> dive_attack -> break_off
        dr.tacticTimer -= stepDt;
        if (!engaging) {
          dr.tacticState = "patrol";
        } else if (dr.tacticState === "patrol" && dP3Now < 1750 && dr.tacticTimer <= 0) {
          dr.tacticState = "dive_attack";
          dr.tacticTimer = 2.6 + Math.random() * 1.4;
        } else if (dr.tacticState === "dive_attack" && (dP3Now < 220 || dr.tacticTimer <= 0)) {
          dr.tacticState = "break_off";
          dr.tacticTimer = 2.0 + Math.random() * 1.1;
          dr.orbitDir *= -1;
        } else if (dr.tacticState === "break_off" && dr.tacticTimer <= 0) {
          dr.tacticState = "patrol";
          dr.tacticTimer = 1.2 + Math.random() * 1.0;
        }

        const tierSpd = dr.baseSpd || 158;
        const spd = !engaging ? 92 : (dr.tacticState === "dive_attack" ? (tierSpd + escalation * 20) : (dr.tacticState === "break_off" ? tierSpd * 0.94 : tierSpd * 0.84));
        let goalX, goalY, goalZ;
        if (engaging && dr.tacticState === "dive_attack") {
          const leadT = Math.min(1.4, dP3Now / 420);
          goalX = px + pvx * leadT;
          goalY = py + pvy * leadT + (dr.roleMode === "flank" ? 28 : -10);
          goalZ = pz + pvz * leadT;
        } else if (engaging && dr.tacticState === "break_off") {
          const breakAng = Math.atan2(dr.gx - px, dr.gz - pz) + dr.orbitDir * 1.25;
          goalX = px + Math.sin(breakAng) * 520;
          goalZ = pz + Math.cos(breakAng) * 520;
          goalY = Math.max(this.plateauY + 130, py + 85);
        } else if (engaging) {
          // Flanking split: flankers cut ahead/wide of flight vector; interceptors orbit offset ring
          const pHeading = Math.atan2(pvx, pvz);
          const flankSign = (i % 2 === 0) ? 1 : -1;
          const offsetAng = (dr.roleMode === "flank" && Math.hypot(pvx, pvz) > 25)
            ? (pHeading + flankSign * 0.78)
            : (Math.atan2(dr.gx - px, dr.gz - pz) + dr.orbitDir * 0.55);
          const ringR = dr.roleMode === "flank" ? 310 : 410;
          goalX = px + Math.sin(offsetAng) * ringR;
          goalZ = pz + Math.cos(offsetAng) * ringR;
          goalY = Math.max(this.plateauY + 95, Math.min(1200, py + (flankSign > 0 ? 55 : 15)));
        } else {
          dr.orbitAng += dr.orbitDir * (spd / dr.orbitR) * stepDt;
          goalX = this.cx + Math.sin(dr.orbitAng) * dr.orbitR;
          goalZ = this.cz + Math.cos(dr.orbitAng) * dr.orbitR;
          goalY = dr.orbitAlt;
        }

        const toX = goalX - dr.gx, toY = goalY - dr.gy, toZ = goalZ - dr.gz;
        const wantYaw = Math.atan2(toX, toZ);
        let dYaw = wantYaw - dr.yaw;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        const turnRate = (dr.tacticState === "break_off" ? 2.35 : 1.85) * (1.0 + escalation * 0.25 + ((dr.tier || 1) - 1) * 0.14);
        dr.yaw += dYaw * Math.min(1, stepDt * turnRate);
        dr.roll = Math.max(-0.96, Math.min(0.96, -dYaw * 1.38));
        const wantPitch = Math.max(-0.56, Math.min(0.52, -Math.atan2(toY, Math.hypot(toX, toZ) || 1)));
        dr.pitch += (wantPitch - dr.pitch) * Math.min(1, stepDt * 2.2);

        const cp = Math.cos(dr.pitch);
        dr.vx = Math.sin(dr.yaw) * cp * spd;
        dr.vy = -Math.sin(dr.pitch) * spd;
        dr.vz = Math.cos(dr.yaw) * cp * spd;
        dr.gx += dr.vx * stepDt;
        const nextDrY = dr.gy + dr.vy * stepDt;
        dr.gy = (nextDrY > this.plateauY + 55) ? nextDrY : Math.max(this._groundY(dr.gx, dr.gz) + 28, nextDrY);
        dr.gz += dr.vz * stepDt;

        if (engaging && dP3Now < 1850 && dr.tacticState !== "break_off") {
          const toPx = px - dr.gx, toPy = py - dr.gy, toPz = pz - dr.gz;
          const dP3 = Math.hypot(toPx, toPy, toPz) || 1;
          const fwdDot = (dr.vx * toPx + dr.vy * toPy + dr.vz * toPz) / (spd * dP3);
          dr.gunCd -= stepDt;
          dr.mslCd -= stepDt;
          const fireCone = (dr.tacticState === "dive_attack") ? 0.58 : 0.70;
          if (fwdDot > fireCone && dr.gunCd <= 0) {
            // Fast realistic aircraft machine-gun / 20mm autocannon tracers (NO flak clouds!)
            dr.gunCd = ((dr.tacticState === "dive_attack" ? 0.16 : 0.26) + Math.random() * 0.10) * (1.0 - escalation * 0.20);
            const sSpd = 840;
            const tofD = dP3 / sSpd;
            const spr = (dr.tacticState === "dive_attack" ? 0.009 : 0.014) * (1.0 - escalation * 0.2);
            const lxD = (px + pvx * tofD * 0.98) - dr.gx;
            const lyD = (py + pvy * tofD * 0.98) - dr.gy;
            const lzD = (pz + pvz * tofD * 0.98) - dr.gz;
            const llD = Math.hypot(lxD, lyD, lzD) || 1;
            const rx = lxD / llD + (Math.random() - 0.5) * spr * 2;
            const ry = lyD / llD + (Math.random() - 0.5) * spr * 2;
            const rz = lzD / llD + (Math.random() - 0.5) * spr * 2;
            const rl = Math.hypot(rx, ry, rz) || 1;
            this._fireFortressShell(dr.gx + (dr.vx / spd) * 4.8, dr.gy - 0.5, dr.gz + (dr.vz / spd) * 4.8, (rx / rl) * sSpd, (ry / rl) * sSpd, (rz / rl) * sSpd, "mg", game, 0);
            if (dP3 < 1500) this._playWw2Sound("mg_rip", 0.72, dP3, game);
          }
          // Tier 2 fires single AAM; Tier 3 REAPER-X fires twin AAM salvos!
          if ((dr.tier || 1) >= 2 && ap && fwdDot > 0.70 && dr.mslCd <= 0 && dP3 > 280 && dP3 < 2200) {
            dr.mslCd = ((dr.tier >= 3 ? 7.8 : 9.2) + Math.random() * 3.0) * (1.0 - escalation * 0.2);
            if (game.planes && game.planes._spawnGuidedMissile) {
              const tgtObj = { id: "__LOCAL_PLANE__", source: "local_plane", ref: ap };
              const salvo = (dr.tier >= 3) ? 2 : 1;
              for (let s = 0; s < salvo; s++) {
                const off = (s === 0 ? -1 : 1) * 2.4;
                game.planes._spawnGuidedMissile(dr.gx + off, dr.gy - 1.5, dr.gz, (toPx / dP3) * 225, (toPy / dP3) * 225, (toPz / dP3) * 225, "AAM", tgtObj, false, game);
                const lastM = game.planes.activeMissiles[game.planes.activeMissiles.length - 1];
                if (lastM) { lastM.maxSpd = dr.tier >= 3 ? 470 : 430; lastM.turnRate = dr.tier >= 3 ? 4.1 : 3.85; lastM.life = 11.5; lastM._fortressSam = true; }
              }
              if (game.audio && game.audio.playMissileLaunch) game.audio.playMissileLaunch(true);
            }
          }
        }
      }

      dr.mesh.visible = showFort;
      if (showFort) {
        this.world.toLocal(dr.gx, dr.gy, dr.gz, dr.mesh.position);
        dr.mesh.rotation.set(dr.pitch, dr.yaw, dr.roll, "YXZ");
      }
    }

    // Update Scrambled Ace Interceptor Wing (Full Module Damage + 12 km Pursuit)
    if (this._updateInterceptors) {
      this._updateInterceptors(stepDt, px, py, pz, pvx, pvy, pvz, distToIsland, showFort, game);
    }

    // ========================================================================
    // UPDATE ACTIVE FORTRESS SHELLS — POOLED + ALTITUDE-CULLED COVER & TERRAIN!
    // ========================================================================
    const coverCeilY = this.plateauY + 60.0;
    const terrainCheckY = this.plateauY + 42.0;
    for (let i = this.activeShells.length - 1; i >= 0; i--) {
      const sh = this.activeShells[i];
      sh.life -= stepDt;
      const prevGx = sh.gx, prevGy = sh.gy, prevGz = sh.gz;
      if (sh.kind === "coast") sh.vy -= 18.0 * stepDt;
      else if (sh.kind === "mg") sh.vy -= 2.2 * stepDt;
      const stepX = sh.vx * stepDt, stepY = sh.vy * stepDt, stepZ = sh.vz * stepDt;
      sh.gx += stepX; sh.gy += stepY; sh.gz += stepZ;
      sh.traveled += Math.hypot(stepX, stepY, stepZ);
      this.world.toLocal(sh.gx, sh.gy, sh.gz, sh.mesh.position);
      if (sh.kind === "coast") {
        sh.mesh.lookAt(sh.mesh.position.x + sh.vx, sh.mesh.position.y + sh.vy, sh.mesh.position.z + sh.vz);
      }

      // Throttled in-flight shell smoke wake (skip for fast MG tracers to save GPU fill-rate)
      if (sh.kind !== "mg" && game.particles && (!game.perfOpts || game.perfOpts.fxTrails !== false)) {
        sh.smokeAccum += stepDt;
        if (sh.kind === "coast" && sh.smokeAccum >= 0.09) {
          sh.smokeAccum = 0;
          game.particles.emitRGB(
            sh.gx + (Math.random() - 0.5) * 0.6, sh.gy + (Math.random() - 0.5) * 0.6, sh.gz + (Math.random() - 0.5) * 0.6,
            (Math.random() - 0.5) * 1.4, 0.9 + Math.random() * 0.8, (Math.random() - 0.5) * 1.4,
            0.16, 0.15, 0.14, 2.2 + Math.random() * 0.9, 0.05, 1.15
          );
        } else if (sh.kind === "aa" && sh.smokeAccum >= 0.18 && sh.traveled > 40) {
          sh.smokeAccum = 0;
          game.particles.emitRGB(
            sh.gx, sh.gy, sh.gz,
            (Math.random() - 0.5) * 0.8, 0.4, (Math.random() - 0.5) * 0.8,
            0.34, 0.34, 0.36, 1.05, 0.02, 0.48
          );
        }
      }

      const segDistSqToPlayer = this._segDistSqToPoint(prevGx, prevGy, prevGz, sh.gx, sh.gy, sh.gz, px, py, pz);
      const segDistToPlayer = (segDistSqToPlayer < 265 * 265) ? Math.sqrt(segDistSqToPlayer) : 9999;

      if (!sh.whistleDone && sh.kind === "coast" && sh.vy < -4 && segDistToPlayer < 175.0) {
        sh.whistleDone = true;
        this._playWw2Sound("shell_whistle", Math.min(1.0, 1.35 - segDistToPlayer / 190), segDistToPlayer, game);
      }

      if (!sh.nearMissDone && (sh.kind === "aa" || sh.kind === "mg") && segDistToPlayer < 22.0) {
        sh.nearMissDone = true;
        if (sh.kind === "mg") {
          this._playWw2Sound("bullet_crack", segDistToPlayer < 8.0 ? 0.95 : 0.55, segDistToPlayer, game);
        }
      }

      let hit = false;

      // 0. PHYSICAL COVER INTERCEPTION — SKIP COMPLETELY FOR HIGH-ALTITUDE AIRBORNE SHELLS (massive CPU win!)
      const nearCoverAlt = (prevGy <= coverCeilY || sh.gy <= coverCeilY);
      let coverHit = (nearCoverAlt && sh.traveled > 14.0) ? this._checkCoverSegmentHit(prevGx, prevGy, prevGz, sh.gx, sh.gy, sh.gz) : null;
      if (coverHit && sh.kind === "coast" && sh.traveled < 95.0 && coverHit.box && coverHit.box.label &&
          (coverHit.box.label.indexOf("Bastion Curtain Wall") === 0 || coverHit.box.label.indexOf("Bastion Watchtower") === 0 || coverHit.box.label.indexOf("COASTAL GUN") === 0)) {
        coverHit = null;
      }
      if (coverHit) {
        hit = true;
        if (game.particles && segDistToPlayer < 240) {
          if (sh.kind === "coast") {
            game.particles.emitCrashBurst(coverHit.x, coverHit.y, coverHit.z, 3.8, "rock", game.weather ? game.weather.weather : "clear");
            if (segDistToPlayer < 140) this._playWw2Sound("heavy_thud", Math.max(0.35, 1.0 - segDistToPlayer / 140), segDistToPlayer, game);
            if (segDistToPlayer < 35) game.cameraShake = Math.max(game.cameraShake || 0, 0.55);
          } else {
            game.particles.emitRGB(coverHit.x, coverHit.y, coverHit.z, (Math.random() - 0.5) * 4, 2.5 + Math.random() * 2.5, (Math.random() - 0.5) * 4, 0.85, 0.82, 0.76, sh.kind === "aa" ? 1.6 : 1.0, -6.0, 0.55);
          }
        }
      }

      // 1. Swept Proximity Hit against Active Plane (WWII Flak Airburst OR Drone/Interceptor/CIWS Machine Gun!)
      if (!hit && ap && (sh.kind === "aa" || sh.kind === "mg")) {
        const dApSq = segDistSqToPlayer;
        if (sh.kind === "mg") {
          if (dApSq < 11.5 * 11.5) {
            hit = true;
            game.planes.damageLocalPlane(11, "ENEMY AIRCRAFT / CIWS CANNON", game);
            this._playWw2Sound("bullet_crack", 0.95, 6, game);
            if (game.particles) {
              game.particles.emitRGB(sh.gx, sh.gy, sh.gz, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, 1.0, 0.78, 0.28, 1.8, -6.0, 0.35);
            }
          }
        } else if (dApSq < 15.5 * 15.5) {
          hit = true;
          this._spawnFlakCloud(sh.gx, sh.gy, sh.gz, game);
          game.planes.damageLocalPlane(22, "BASTION-140 37mm FLAK", game);
        } else if (sh.fuseDist > 0 && sh.traveled >= sh.fuseDist) {
          hit = true;
          this._spawnFlakCloud(sh.gx, sh.gy, sh.gz, game);
          if (dApSq < 36.0 * 36.0) {
            game.planes.damageLocalPlane(11, "BASTION-140 FLAK SHRAPNEL", game);
          }
          if (segDistToPlayer < 1200) this._playWw2Sound("flak_burst", 0.85, segDistToPlayer, game);
        }
      }

      // 2. Swept Hit against Active Boat / Landing Craft!
      if (!hit && ab) {
        const dAbSq = this._segDistSqToPoint(prevGx, prevGy, prevGz, sh.gx, sh.gy, sh.gz, ab.gx, ab.gy + 2.5, ab.gz);
        const radAb = sh.kind === "coast" ? 17.5 : (sh.kind === "mg" ? 6.5 : 12.0);
        if (dAbSq < radAb * radAb) {
          hit = true;
          game.cameraShake = Math.max(game.cameraShake || 0, sh.kind === "coast" ? 1.05 : 0.45);
          if (sh.kind === "coast" && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(1.0);
          if (game.particles) game.particles.emitCrashBurst(sh.gx, sh.gy, sh.gz, sh.kind === "coast" ? 4.6 : 1.6, "rock", game.weather ? game.weather.weather : "clear");
          const bDmg = sh.kind === "coast" ? 210 : (sh.kind === "mg" ? 14 : 42);
          if (game.boats && game.boats.applyBoatDamage) {
            game.boats.applyBoatDamage(ab, bDmg, {
              breachRate: sh.kind === "coast" ? 0.11 : (sh.kind === "aa" ? 0.035 : 0.01),
              fireChance: sh.kind === "coast" ? 0.45 : (sh.kind === "aa" ? 0.18 : 0.05),
              penetration: sh.kind === "coast",
              source: sh.kind === "coast" ? "BASTION-140 203mm" : (sh.kind === "aa" ? "BASTION-140 37mm AA" : "BASTION-140 MG"),
              game
            });
          } else if (ab.hp !== undefined) {
            ab.hp = Math.max(0, ab.hp - bDmg);
          }
        }
      }

      // 3. Swept Direct Hit against On-Foot Avatar
      if (!hit && game.onFoot && game.playerFoot) {
        const dFootSq = this._segDistSqToPoint(prevGx, prevGy, prevGz, sh.gx, sh.gy, sh.gz, game.playerFoot.x, game.playerFoot.y + 1.0, game.playerFoot.z);
        const footRad = sh.kind === "coast" ? 14.0 : (sh.kind === "mg" ? 2.4 : 4.2);
        if (dFootSq < footRad * footRad) {
          hit = true;
          if (game.damageLocalPlayer) {
            const outA = Math.atan2(game.playerFoot.x - sh.gx, game.playerFoot.z - sh.gz);
            const dmgVal = sh.kind === "coast" ? 72 : (sh.kind === "mg" ? 14 : 28);
            const srcLbl = sh.kind === "coast" ? "BASTION-140 203mm SHELL" : (sh.kind === "mg" ? "PILLBOX MG BUNKER" : "BASTION-140 37mm FLAK");
            const kHoriz = sh.kind === "coast" ? 11.0 : (sh.kind === "mg" ? 2.8 : 6.0);
            const kUp = sh.kind === "coast" ? 9.5 : (sh.kind === "mg" ? 1.8 : 4.5);
            game.damageLocalPlayer(dmgVal, srcLbl, { x: Math.sin(outA) * kHoriz, y: kUp, z: Math.cos(outA) * kHoriz }, sh.kind === "coast");
          }
          if (sh.kind !== "mg" && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(1.0);
          if (game.particles) game.particles.emitCrashBurst(sh.gx, sh.gy, sh.gz, sh.kind === "mg" ? 0.8 : 3.6, "rock", game.weather ? game.weather.weather : "clear");
        }
      }

      // 4. Swept Hit against Ground Vehicle
      if (!hit && !ap && !ab && !game.onFoot && game.vehicle) {
        const dVehSq = this._segDistSqToPoint(prevGx, prevGy, prevGz, sh.gx, sh.gy, sh.gz, game.vehicle.pos.x, game.vehicle.pos.y + 1.5, game.vehicle.pos.z);
        const vehRad = sh.kind === "coast" ? 15.0 : (sh.kind === "mg" ? 3.8 : 8.0);
        if (dVehSq < vehRad * vehRad) {
          hit = true;
          if (game._applyIncomingOrdnanceDamage) {
            const cal = sh.kind === "coast" ? 203 : (sh.kind === "mg" ? 14.5 : 37);
            const shType = sh.kind === "coast" ? "he" : (sh.kind === "mg" ? "mg" : "auto37");
            game._applyIncomingOrdnanceDamage(sh.gx, sh.gy, sh.gz, shType, cal, false, sh.gx - sh.vx * 0.5, sh.gy - sh.vy * 0.5, sh.gz - sh.vz * 0.5, null);
          }
        }
      }

      // 5. Terrain / Ocean Impact — SKIP expensive getTerrainInfo() for high-altitude shells!
      let gh = seaL;
      if (!hit && (sh.gy <= terrainCheckY || sh.life <= 0)) {
        if (sh.gy <= terrainCheckY) gh = Math.max(seaL, this.world.getTerrainInfo(sh.gx, sh.gz, false).height);
        if (sh.gy <= gh || sh.life <= 0) {
          hit = true;
          if (sh.kind === "coast") {
            const dImpact = Math.hypot(sh.gx - px, sh.gz - pz);
            if (game.onFoot && game.playerFoot && dImpact < 26.0 && game.damageLocalPlayer) {
              const shielded = !!this._checkCoverSegmentHit(sh.gx, gh + 1.2, sh.gz, game.playerFoot.x, game.playerFoot.y + 1.0, game.playerFoot.z);
              const coverMult = shielded ? 0.25 : 1.0;
              const splashFrac = Math.max(0.25, 1.0 - dImpact / 26.0) * coverMult;
              const outA = Math.atan2(game.playerFoot.x - sh.gx, game.playerFoot.z - sh.gz);
              game.damageLocalPlayer(
                Math.round(68 * splashFrac),
                shielded ? "203mm BLAST (SHIELDED BY COVER)" : "BASTION-140 203mm ARTILLERY BLAST",
                { x: Math.sin(outA) * (11 * splashFrac), y: 8.5 * splashFrac, z: Math.cos(outA) * (11 * splashFrac) },
                true
              );
            } else if (!ap && !ab && !game.onFoot && game.vehicle && dImpact < 26.0 && game._applyIncomingOrdnanceDamage) {
              game._applyIncomingOrdnanceDamage(sh.gx, gh + 0.5, sh.gz, "he", 203, false, sh.gx - sh.vx * 0.5, sh.gy - sh.vy * 0.5, sh.gz - sh.vz * 0.5, null);
            }

            if (dImpact < 160.0) {
              const prox = Math.max(0.2, 1.0 - dImpact / 160.0);
              if (dImpact < 54.0) {
                game.cameraShake = Math.max(game.cameraShake || 0, prox * 1.25);
              }
              this._playWw2Sound("heavy_thud", Math.min(1.0, 0.45 + prox * 0.65), dImpact, game);
            }
            if (game.particles) {
              const isWater = (sh.gy <= seaL + 1.2);
              if (isWater) {
                for (let k = 0; k < 6; k++) {
                  game.particles.emitRGB(sh.gx + (Math.random() - 0.5) * 4.5, seaL + 1.2, sh.gz + (Math.random() - 0.5) * 4.5, (Math.random() - 0.5) * 9, 18 + Math.random() * 24, (Math.random() - 0.5) * 9, 0.86, 0.96, 1.0, 3.8, -9.5, 2.0);
                }
              } else {
                game.particles.emitCrashBurst(sh.gx, gh + 0.6, sh.gz, 4.2, "rock", game.weather ? game.weather.weather : "clear");
              }
            }
            if (game.vostokFob && game.vostokFob.applyBastionImpact) {
              game.vostokFob.applyBastionImpact(sh.gx, gh, sh.gz, 95, game);
            }
          } else if (sh.kind === "mg" && game.particles && segDistToPlayer < 140) {
            game.particles.emitRGB(sh.gx, gh + 0.4, sh.gz, (Math.random() - 0.5) * 2, 2.6 + Math.random() * 2, (Math.random() - 0.5) * 2, 0.72, 0.64, 0.48, 1.1, -6.5, 0.65);
          }
        }
      }

      if (hit) {
        sh.mesh.visible = false;
        if (!this._shellPool) this._shellPool = { coast: [], aa: [], mg: [] };
        const pool = this._shellPool[sh.kind] || (this._shellPool[sh.kind] = []);
        if (pool.length < 48) pool.push(sh.mesh);
        else this.scene.remove(sh.mesh);
        this.activeShells.splice(i, 1);
      }
    }

    if (isAuth && game.network && game.network.mode !== "offline" && (showFort || this.vaultUnlocked)) {
      this._syncAccum += stepDt;
      if (this._syncAccum >= 0.45) {
        this._syncAccum = 0;
        game.network.send({ type: "fortress_sync", data: this.exportSyncState() });
      }
    }
  }
};
