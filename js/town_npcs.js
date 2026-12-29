// ============================================================================
// js/town_npcs.js (v19.6) — Lively Player-Style Randomized Town Citizens Across
// All Towns! Uses Full Human Avatar Builder w/ Randomized Gender, Faces, Hair,
// Outfits, Hats & Proportions + Ragdoll Launch Physics & Town Panic Fleeing!
// ============================================================================
window.KK = window.KK || {};

KK.TownNPCManager = class TownNPCManager {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    this.npcs = [];
    this._townBuckets = new Map();
    this._activeBucketIds = new Set();
    this.fineCooldown = 0;
    this._thermalMats = [];

    for (const town of KK.TOWNS) {
      // Never spawn civilian NPCs inside Outpost Vostok Allied FOB (-3400, -65700) or Bastion-140!
      if (town.id === 37 || Math.hypot(town.x + 3400, town.z + 65700) < 1600 || Math.hypot(town.x - 2000, town.z + 67500) < 2600) {
        continue;
      }
      const bucket = [];
      this._townBuckets.set(town.id, bucket);
      for (let i = 0; i < 7; i++) {
        const ang = (i / 7) * Math.PI * 2 + (town.id * 0.4);
        const rad = 16 + (i % 3) * 11;
        const gx = town.x + Math.cos(ang) * rad;
        const gz = town.z + Math.sin(ang) * rad;
        const gy = this.world.getTerrainInfo(gx, gz, false).height;
        const mesh = this._buildPedestrianMesh(town.id * 17 + i * 7 + 3);
        mesh.visible = false;
        this.scene.add(mesh);
        if (mesh.userData && Array.isArray(mesh.userData.thermalMats)) {
          for (const m of mesh.userData.thermalMats) {
            if (!this._thermalMats.includes(m)) this._thermalMats.push(m);
          }
        }
        const npcObj = {
          townId: town.id,
          homeX: town.x, homeZ: town.z,
          gx, gy, gz,
          vx: 0, vy: 0, vz: 0,
          rotX: 0, rotZ: 0, spinX: 0, spinZ: 0,
          yaw: Math.random() * Math.PI * 2,
          state: i % 3 === 0 ? "idle" : "walk",
          timer: 2 + Math.random() * 6,
          phase: Math.random() * 10,
          _terrTick: i & 3,
          mesh
        };
        this.npcs.push(npcObj);
        bucket.push(npcObj);
      }
    }
  }

  _buildPedestrianMesh(seedIdx) {
    // Deterministic seeded PRNG so every citizen in every town has a distinct, player-grade randomized look!
    let s = (seedIdx * 2654435761) >>> 0;
    const rng = () => { s = (Math.imul(s ^ (s >>> 15), 2246822507) + 1013904223) >>> 0; return (s & 0xffffff) / 0x1000000; };
    const pick = (arr) => arr[Math.floor(rng() * arr.length)];

    const gender = rng() < 0.48 ? "female" : "male";
    const allFaces = (KK.CHARACTER_FACES || []).filter((f) => f.gender === gender);
    const faceId = allFaces.length ? pick(allFaces).id : (gender === "female" ? "f_smile" : "m_smirk");
    const shirts = ["#d96b27", "#2b59c3", "#2a9d8f", "#c1121f", "#5a4d41", "#7209b7", "#e9c46a", "#3a5a40", "#455a64", "#8d5524", "#6d3b47", "#3d5a80"];
    const pants  = ["#1f2937", "#2b3a4a", "#3d342c", "#1e3a5f", "#2f3e46", "#374151", "#2c2a29"];
    const hairs  = ["#1f1510", "#3b2314", "#6b3e26", "#c49a52", "#9e3b24", "#1b1d24", "#b8c0cc", "#52321e"];
    const skins  = ["#f4ceb6", "#e6b89c", "#d49b76", "#b57c56", "#8c593b"];
    const hats   = ["none", "none", "none", "ushanka", "cap", "beanie"];
    const hatCols = ["#1c1e22", "#453528", "#2a323b", "#612824", "#3b4f3a", "#5c4d3c"];

    const randProf = {
      gender,
      faceId,
      shirtColor: pick(shirts),
      pantsColor: pick(pants),
      hairColor: pick(hairs),
      skinColor: pick(skins),
      height: +(0.88 + rng() * 0.24).toFixed(2),
      width:  +(0.86 + rng() * 0.26).toFixed(2),
      hatStyle: pick(hats),
      hatColor: pick(hatCols)
    };

    if (KK.VehicleBuilder && KK.VehicleBuilder.buildHumanAvatar) {
      const av = KK.VehicleBuilder.buildHumanAvatar("", null, randProf, { hideTag: true, isNpc: true });
      // v20.0 PERF: Disable expensive per-limb shadow casting on 200+ background town NPCs (saves hundreds of shadow passes!)
      av.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
      return av;
    }
    const grp = new THREE.Group();
    grp.userData = { armL: new THREE.Group(), armR: new THREE.Group(), legL: new THREE.Group(), legR: new THREE.Group() };
    return grp;
  }

  triggerTownPanic(hitX, hitZ, radius = 65) {
    for (const n of this.npcs) {
      if (n.state === "ragdoll" || n.state === "down") continue;
      if (Math.hypot(n.gx - hitX, n.gz - hitZ) < radius) {
        n.state = "panic";
        n.timer = 10.0 + Math.random() * 5.0;
        n.yaw = Math.atan2(n.gx - hitX, n.gz - hitZ) + (Math.random() - 0.5) * 0.7;
      }
    }
  }

  // v19.8 SHOOTABLE TOWN NPCS (Handheld Firearms, Tank Coax, Autocannons & Plane Cannons!)
  applyBulletHit(ox, oy, oz, rx, ry, rz, maxDist, dmg, audio, particles, ui, game, sourceLabel = "firearm") {
    let bestT = maxDist || 280;
    let hitNpc = null;
    for (const n of this.npcs) {
      if (n.state === "ragdoll" || n.state === "down") continue;
      const cx = n.gx, cy = n.gy + 0.98, cz = n.gz;
      const vx = cx - ox, vy = cy - oy, vz = cz - oz;
      const proj = vx * rx + vy * ry + vz * rz;
      if (proj < 0.4 || proj > bestT) continue;
      const dx = vx - rx * proj, dy = vy - ry * proj, dz = vz - rz * proj;
      const lat2 = dx * dx + dz * dz;
      if (lat2 < 0.52 * 0.52 && Math.abs(dy) < 0.98) {
        bestT = proj;
        hitNpc = n;
      }
    }
    if (!hitNpc) return null;

    const hx = ox + rx * bestT, hy = oy + ry * bestT, hz = oz + rz * bestT;
    const kick = Math.min(18, 6.0 + (dmg || 35) * 0.14);
    hitNpc.state = "ragdoll";
    hitNpc.vx = rx * kick + (Math.random() - 0.5) * 2.5;
    hitNpc.vz = rz * kick + (Math.random() - 0.5) * 2.5;
    hitNpc.vy = 4.5 + Math.random() * 3.5;
    hitNpc.spinX = (Math.random() > 0.5 ? 1 : -1) * (8 + Math.random() * 7);
    hitNpc.spinZ = (Math.random() - 0.5) * 9;

    if (audio && audio.playNpcRam) audio.playNpcRam();
    if (particles) particles.emitCrashBurst(hx, hy, hz, 0.42, "dirt", (game && game.weather) ? game.weather.weather : "clear");
    this.triggerTownPanic(hitNpc.gx, hitNpc.gz, 75);

    if (game) {
      if (this.fineCooldown <= 0) {
        this.fineCooldown = 1.6;
        const fine = Math.min(game.money || 0, 500);
        game.money = Math.max(0, (game.money || 0) - fine);
        if (ui) ui.toast(`🚨 CIVILIAN SHOT (${sourceLabel})! -$${fine} Militia Fine & Wanted Level Increased!`, true);
      }
      if (game.addWantedStars) game.addWantedStars(1, `Shooting Civilian (${sourceLabel})`);
    }
    return { hit: true, t: bestT, hx, hy, hz, npc: hitNpc };
  }

  // v19.8 EXPLOSIVE / TANK / ROCKET / MISSILE / AIRSTRIKE BLAST VS TOWN NPCS!
  applyExplosionBlast(gx, gy, gz, radius = 16, power = 1.0, audio, particles, ui, game, sourceLabel = "ordnance") {
    let hitCount = 0;
    const rad = Math.max(4, radius || 16);
    for (const n of this.npcs) {
      if (n.state === "ragdoll" || n.state === "down") continue;
      const d = Math.hypot(n.gx - gx, n.gz - gz);
      if (d > rad || Math.abs(n.gy - gy) > rad * 0.9 + 5) continue;
      const falloff = Math.max(0.28, 1.0 - d / rad);
      const ang = Math.atan2(n.gx - gx, n.gz - gz) + (Math.random() - 0.5) * 0.3;
      const kick = Math.min(30, (12 + 14 * power) * falloff);
      n.state = "ragdoll";
      n.vx = Math.sin(ang) * kick;
      n.vz = Math.cos(ang) * kick;
      n.vy = Math.min(18, (7.5 + 8.5 * power) * falloff);
      n.spinX = (Math.random() > 0.5 ? 1 : -1) * (10 + Math.random() * 8);
      n.spinZ = (Math.random() - 0.5) * 12;
      hitCount++;
    }
    if (hitCount > 0) {
      if (audio && audio.playNpcRam) audio.playNpcRam();
      this.triggerTownPanic(gx, gz, Math.max(90, rad * 4.5));
      if (game) {
        const rawFine = Math.min(3000, hitCount * 750);
        const fine = Math.min(game.money || 0, rawFine);
        game.money = Math.max(0, (game.money || 0) - fine);
        if (ui) ui.toast(`🚨 MILITIA COLLATERAL FINE (${sourceLabel}): ${hitCount} townsfolk hit! -$${fine.toLocaleString()}!`, true);
        if (game.addWantedStars) game.addWantedStars(hitCount >= 2 ? 2 : 1, `Heavy Ordnance in Town (${sourceLabel})`);
      }
    } else {
      // Even a near-miss tank shell/missile inside town triggers town panic!
      this.triggerTownPanic(gx, gz, Math.max(70, rad * 3.2));
    }
    return hitCount;
  }

  setThermalMode(isFlir) {
    if (this._thermalOn === isFlir) return;
    this._thermalOn = isFlir;
    for (const m of this._thermalMats) {
      if (!m || !m.emissive) continue;
      if (isFlir) { m.emissive.setHex(0xffffff); m.emissiveIntensity = 1.35; }
      else { m.emissive.setHex(0x000000); m.emissiveIntensity = 0; }
    }
  }

  update(dt, vehicle, particles, audio, ui, game) {
    if (this.fineCooldown > 0) this.fineCooldown = Math.max(0, this.fineCooldown - dt);
    const apNpc = game && game.planes && game.planes.activePlane;
    if (apNpc && (apNpc.agl || 0) > 125) {
      if (!this._allNpcHidden) {
        this._allNpcHidden = true;
        for (let i = 0; i < this.npcs.length; i++) if (this.npcs[i].mesh) this.npcs[i].mesh.visible = false;
      }
      return;
    }
    const livePos = (game && game._getLiveListenerPos) ? game._getLiveListenerPos() : { x: vehicle.pos.x, y: vehicle.pos.y, z: vehicle.pos.z };
    const fx = livePos.x, fz = livePos.z;
    // Fast town-level spatial bucket selection (iterates ONLY the 7 NPCs of nearby town(s) instead of all 217+!)
    const nearTownIds = this._nearTownIds || (this._nearTownIds = []);
    nearTownIds.length = 0;
    for (let ti = 0; ti < KK.TOWNS.length; ti++) {
      const tw = KK.TOWNS[ti];
      const dx = tw.x - fx, dz = tw.z - fz;
      if (dx * dx + dz * dz < 62500) { // 250m
        nearTownIds.push(tw.id);
      }
    }
    // Hide NPCs belonging to towns that just went out of range
    for (const prevTid of this._activeBucketIds) {
      if (!nearTownIds.includes(prevTid)) {
        const b = this._townBuckets.get(prevTid);
        if (b) for (let bi = 0; bi < b.length; bi++) if (b[bi].mesh) b[bi].mesh.visible = false;
        this._activeBucketIds.delete(prevTid);
      }
    }
    if (nearTownIds.length === 0) {
      this._allNpcHidden = true;
      return;
    }
    this._allNpcHidden = false;
    const px = vehicle.pos.x, py = vehicle.pos.y, pz = vehicle.pos.z;
    const isDrivingCar = !(game && (game.onFoot || (game.planes && game.planes.activePlane) || (game.boats && game.boats.activeBoat)));
    const vehSpd = isDrivingCar ? vehicle.vel.length() : 0;
    const vehRad = Math.max(1.5, vehicle.spec.bodyWidth * 0.58 + 0.55);
    const cryptidThreats = (game && game.getActiveCryptidThreats) ? game.getActiveCryptidThreats() : null;
    this._cryptidToastCd = Math.max(0, (this._cryptidToastCd || 0) - dt);

    for (let ni = 0; ni < nearTownIds.length; ni++) {
      const tid = nearTownIds[ni];
      this._activeBucketIds.add(tid);
      const bucket = this._townBuckets.get(tid);
      if (!bucket) continue;
      for (let bi = 0; bi < bucket.length; bi++) {
        const n = bucket[bi];

      const limbs = n.mesh.userData;
      const dFocus = Math.hypot(n.gx - fx, n.gz - fz);
      const dP = Math.hypot(n.gx - px, n.gz - pz);

      if (n.state === "ragdoll") {
        n.vy -= 18.5 * dt;
        n.gx += n.vx * dt; n.gy += n.vy * dt; n.gz += n.vz * dt;
        n.rotX += n.spinX * dt; n.rotZ += n.spinZ * dt;
        const gh = this.world.getTerrainInfo(n.gx, n.gz, false).height;
        if (n.gy <= gh + 0.25 && n.vy < 0) {
          n.gy = gh + 0.25;
          n.vx *= 0.35; n.vz *= 0.35; n.vy = 0;
          n.state = "down"; n.timer = 7.5 + Math.random() * 3.0;
          n.rotX = Math.PI * 0.48; n.rotZ = 0;
        }
        this.world.toLocal(n.gx, n.gy, n.gz, n.mesh.position);
        n.mesh.rotation.set(n.rotX, n.yaw, n.rotZ);
        n.mesh.visible = dFocus < 160;
        continue;
      }

      if (n.state === "down") {
        n.timer -= dt;
        if (n.timer <= 0) {
          n.state = "panic"; n.timer = 7.0;
          n.rotX = 0; n.rotZ = 0;
          n.yaw = Math.atan2(n.gx - fx, n.gz - fz);
        }
        this.world.toLocal(n.gx, n.gy, n.gz, n.mesh.position);
        n.mesh.rotation.set(n.rotX, n.yaw, n.rotZ);
        n.mesh.visible = dFocus < 160;
        continue;
      }

      if (isDrivingCar && dP < vehRad && vehSpd > 2.4 && Math.abs(n.gy - py) < 2.6) {
        const launchAng = Math.atan2(n.gx - px, n.gz - pz) + (Math.random() - 0.5) * 0.35;
        const kick = Math.min(26, 7.5 + vehSpd * 1.15);
        n.state = "ragdoll";
        n.vx = Math.sin(launchAng) * kick + vehicle.vel.x * 0.45;
        n.vz = Math.cos(launchAng) * kick + vehicle.vel.z * 0.45;
        n.vy = Math.min(14.5, 5.2 + vehSpd * 0.42);
        n.spinX = (Math.random() > 0.5 ? 1 : -1) * (8 + Math.random() * 7);
        n.spinZ = (Math.random() - 0.5) * 10;

        if (audio && audio.playNpcRam) audio.playNpcRam();
        if (particles) particles.emitCrashBurst(n.gx, n.gy + 0.9, n.gz, 0.45, "dirt", "clear");
        this.triggerTownPanic(n.gx, n.gz, 65);

        if (this.fineCooldown <= 0 && game) {
          this.fineCooldown = 2.0;
          const fine = Math.min(game.money || 0, 350);
          game.money = Math.max(0, (game.money || 0) - fine);
          if (ui) ui.toast(`WHOA! You rammed a local townsfolk! -$${fine} Militia Fine — locals are fleeing!`, true);
          if (game.addWantedStars) game.addWantedStars(1, "Vehicular Assault");
        }
        continue;
      }

      n.timer -= dt;
      if (dP < 12.0 && vehSpd > 6.0 && n.state !== "panic") {
        n.state = "panic"; n.timer = 6.5;
        n.yaw = Math.atan2(n.gx - px, n.gz - pz) + (Math.random() - 0.5) * 0.6;
      }

      // Cryptid Terror Reaction: townsfolk spot nearby cryptids and sprint away in panic!
      if (cryptidThreats && cryptidThreats.length > 0) {
        for (let ti = 0; ti < cryptidThreats.length; ti++) {
          const th = cryptidThreats[ti];
          const dCr = Math.hypot(n.gx - th.x, n.gz - th.z);
          if (dCr < th.r) {
            n.state = "panic";
            n.timer = Math.max(n.timer, 8.5);
            n.yaw = Math.atan2(n.gx - th.x, n.gz - th.z) + (Math.random() - 0.5) * 0.35;
            if (dFocus < 95 && this._cryptidToastCd <= 0 && ui && ui.toast) {
              this._cryptidToastCd = 14.0;
              ui.toast(`😱 Locals are screaming and fleeing from ${th.kind.toUpperCase()}!`);
            }
            break;
          }
        }
      }

      const prevGx = n.gx, prevGz = n.gz;
      if (n.state === "panic") {
        if (n.timer <= 0) { n.state = "walk"; n.timer = 4 + Math.random() * 4; }
        n.gx += Math.sin(n.yaw) * 6.4 * dt;
        n.gz += Math.cos(n.yaw) * 6.4 * dt;
        const homeDx = n.gx - n.homeX, homeDz = n.gz - n.homeZ;
        const homeDist = Math.hypot(homeDx, homeDz);
        if (homeDist > 85) {
          const outAng = Math.atan2(homeDx, homeDz);
          n.gx = n.homeX + Math.sin(outAng) * 85;
          n.gz = n.homeZ + Math.cos(outAng) * 85;
          n.yaw = outAng + (n.townId % 2 === 0 ? 1.35 : -1.35);
        }
        n.phase += dt * 12.0;
        if (dFocus <= 95) {
          if (limbs.animate) {
            limbs.animate(n.phase, true, false, false, true, null, { dt });
            limbs.armL.rotation.set(-2.35 + Math.sin(n.phase * 1.3) * 0.35, 0, -0.35);
            limbs.armR.rotation.set(-2.35 - Math.sin(n.phase * 1.3) * 0.35, 0,  0.35);
          } else {
            const sw = Math.sin(n.phase) * 0.95;
            limbs.legL.rotation.x = sw; limbs.legR.rotation.x = -sw;
            limbs.armL.rotation.x = -2.4 + Math.sin(n.phase * 1.5) * 0.4;
            limbs.armR.rotation.x = -2.4 - Math.sin(n.phase * 1.5) * 0.4;
          }
        }
      } else {
        if (n.timer <= 0) {
          n.state = Math.random() < 0.36 ? "idle" : "walk";
          n.timer = 3 + Math.random() * 6;
          if (Math.hypot(n.gx - n.homeX, n.gz - n.homeZ) > 46) {
            n.yaw = Math.atan2(n.homeX - n.gx, n.homeZ - n.gz) + (Math.random() - 0.5) * 0.8;
          } else {
            n.yaw += (Math.random() - 0.5) * 2.2;
          }
        }
        if (n.state === "walk") {
          n.gx += Math.sin(n.yaw) * 1.65 * dt;
          n.gz += Math.cos(n.yaw) * 1.65 * dt;
          n.phase += dt * 5.0;
          if (dFocus <= 95) {
            if (limbs.animate) {
              limbs.animate(n.phase, true, false, false, false, null, { dt });
            } else {
              const sw = Math.sin(n.phase) * 0.46;
              limbs.legL.rotation.x = sw; limbs.legR.rotation.x = -sw;
              limbs.armL.rotation.x = -sw * 0.65; limbs.armR.rotation.x = sw * 0.65;
            }
          }
        } else if (dFocus <= 95) {
          if (limbs.animate) {
            limbs.animate(n.phase, false, false, false, false, null, { dt });
          } else {
            limbs.legL.rotation.x = 0; limbs.legR.rotation.x = 0;
            limbs.armL.rotation.x = Math.sin(performance.now() * 0.002 + n.homeX) * 0.12;
            limbs.armR.rotation.x = -Math.sin(performance.now() * 0.002 + n.homeX) * 0.12;
          }
        }
      }

      if (dFocus > 145) { n.mesh.visible = false; continue; }
      n._terrTick = ((n._terrTick || 0) + 1) & 3;
      const runSlowChecks = (n._terrTick === 0);

      // Staggered centerpiece, building, terrain & water checks (every 4th frame per NPC = 75% less town CPU!)
      if (runSlowChecks) {
        if (this.world && this.world.townCenterColliders && this.world.townCenterColliders.length > 0) {
          const centers = this.world.townCenterColliders;
          for (let ci = 0; ci < centers.length; ci++) {
            const cc = centers[ci];
            const dx = n.gx - cc.x, dz = n.gz - cc.z;
            const minD = cc.r + 0.65;
            const d2 = dx * dx + dz * dz;
            if (d2 < minD * minD) {
              const d = Math.sqrt(d2) || 0.001;
              const nx = dx / d, nz = dz / d;
              n.gx = cc.x + nx * minD;
              n.gz = cc.z + nz * minD;
              n.yaw = Math.atan2(nx, nz) + (n.homeX >= 0 ? 0.9 : -0.9);
            }
          }
        }
        if (this.world && this.world.resolveBuildingCollision) {
          const bHit = this.world.resolveBuildingCollision(n.gx, n.gz, n.gy, 0.45, 1.8);
          if (bHit && bHit.hit) {
            const pushDx = bHit.x - n.gx, pushDz = bHit.z - n.gz;
            n.gx = bHit.x;
            n.gz = bHit.z;
            if (pushDx * pushDx + pushDz * pushDz > 1e-6) {
              n.yaw = Math.atan2(pushDx, pushDz) + (n.townId % 2 === 0 ? 0.85 : -0.85);
            } else {
              n.yaw += Math.PI * 0.75;
            }
          }
        }
        const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
        n.gy = this.world.getTerrainInfo(n.gx, n.gz, false).height;
        const inWater = (n.gy < seaL + 0.4) || (this.world && this.world.isDryInland && !this.world.isDryInland(n.gx, n.gz, 1.2, 1.2));
        if (inWater) {
          const toHomeAng = Math.atan2(n.homeX - n.gx, n.homeZ - n.gz);
          n.gx = prevGx + Math.sin(toHomeAng) * 0.5;
          n.gz = prevGz + Math.cos(toHomeAng) * 0.5;
          n.gy = this.world.getTerrainInfo(n.gx, n.gz, false).height;
          n.yaw = toHomeAng + (Math.random() - 0.5) * 0.5;
        }
      }
      this.world.toLocal(n.gx, n.gy, n.gz, n.mesh.position);
      n.mesh.rotation.set(0, n.yaw, 0);
      n.mesh.visible = true;
      }
    }
  }
};
