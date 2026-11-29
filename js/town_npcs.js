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
    this.fineCooldown = 0;
    this._thermalMats = [];
    this._syncAccum = 0;

    let npcIdSeq = 0;
    for (const town of KK.TOWNS) {
      for (let i = 0; i < 7; i++) {
        const id = npcIdSeq++;
        let s = ((id + 1) * 2654435761) >>> 0;
        const rng = () => { s = (Math.imul(s ^ (s >>> 15), 2246822507) + 1013904223) >>> 0; return (s & 0xffffff) / 0x1000000; };
        const ang = (i / 7) * Math.PI * 2 + (town.id * 0.4);
        const rad = 16 + (i % 3) * 11;
        const gx = town.x + Math.cos(ang) * rad;
        const gz = town.z + Math.sin(ang) * rad;
        const gy = this.world.getTerrainInfo(gx, gz, false).height;
        const mesh = this._buildPedestrianMesh(town.id * 17 + i * 7 + 3);
        mesh.visible = false;
        this.scene.add(mesh);
        if (mesh.userData && Array.isArray(mesh.userData.thermalMats)) {
          for (const m of mesh.userData.thermalMats) this._thermalMats.push(m);
        }
        this.npcs.push({
          id,
          townId: town.id,
          homeX: town.x, homeZ: town.z,
          gx, gy, gz,
          tx: gx, ty: gy, tz: gz, tyaw: rng() * Math.PI * 2,
          hasSyncTarget: false,
          vx: 0, vy: 0, vz: 0,
          rotX: 0, rotZ: 0, spinX: 0, spinZ: 0,
          yaw: rng() * Math.PI * 2,
          state: i % 3 === 0 ? "idle" : "walk",
          timer: 2 + rng() * 6,
          phase: rng() * 10,
          mesh
        });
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

    // v21.2 Sync NPC shot across all multiplayer peers!
    if (game && game.network && game.network.mode !== "offline" && game.network.send) {
      game.network.send({
        type: "npc_hit",
        hits: [{
          id: hitNpc.id,
          x: +hitNpc.gx.toFixed(1), y: +hitNpc.gy.toFixed(1), z: +hitNpc.gz.toFixed(1),
          vx: +hitNpc.vx.toFixed(1), vy: +hitNpc.vy.toFixed(1), vz: +hitNpc.vz.toFixed(1),
          sx: +hitNpc.spinX.toFixed(1), sz: +hitNpc.spinZ.toFixed(1)
        }],
        px: +hitNpc.gx.toFixed(1), pz: +hitNpc.gz.toFixed(1), pr: 75
      });
    }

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
    const netHits = [];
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
      netHits.push({
        id: n.id,
        x: +n.gx.toFixed(1), y: +n.gy.toFixed(1), z: +n.gz.toFixed(1),
        vx: +n.vx.toFixed(1), vy: +n.vy.toFixed(1), vz: +n.vz.toFixed(1),
        sx: +n.spinX.toFixed(1), sz: +n.spinZ.toFixed(1)
      });
    }
    if (hitCount > 0) {
      if (audio && audio.playNpcRam) audio.playNpcRam();
      this.triggerTownPanic(gx, gz, Math.max(90, rad * 4.5));
      if (game && game.network && game.network.mode !== "offline" && game.network.send) {
        game.network.send({ type: "npc_hit", hits: netHits, px: +gx.toFixed(1), pz: +gz.toFixed(1), pr: Math.round(Math.max(90, rad * 4.5)) });
      }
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

  // v21.2 MULTIPLAYER NPC SYNC: Apply remote shots/explosions/rams on town NPCs!
  applyRemoteNpcHit(msg, audio, particles, game) {
    if (!msg) return;
    if (Array.isArray(msg.hits)) {
      const lp = (game && game._getLiveListenerPos) ? game._getLiveListenerPos() : null;
      let playedSfx = false;
      for (let i = 0; i < msg.hits.length; i++) {
        const h = msg.hits[i];
        const n = this.npcs[h.id];
        if (!n) continue;
        if (typeof h.x === "number") n.gx = h.x;
        if (typeof h.y === "number") n.gy = h.y;
        if (typeof h.z === "number") n.gz = h.z;
        n.state = "ragdoll";
        n.vx = Number(h.vx) || 0;
        n.vy = Number(h.vy) || 5.0;
        n.vz = Number(h.vz) || 0;
        n.spinX = Number(h.sx) || 9;
        n.spinZ = Number(h.sz) || 3;
        n.hasSyncTarget = false;
        if (particles) particles.emitCrashBurst(n.gx, n.gy + 0.9, n.gz, 0.42, "dirt", (game && game.weather) ? game.weather.weather : "clear");
        if (!playedSfx && audio && audio.playNpcRam && (!lp || Math.hypot(n.gx - lp.x, n.gz - lp.z) < 160)) {
          audio.playNpcRam();
          playedSfx = true;
        }
      }
    }
    if (typeof msg.px === "number" && typeof msg.pz === "number") {
      this.triggerTownPanic(msg.px, msg.pz, Number(msg.pr) || 75);
    }
  }

  // v21.2 MULTIPLAYER NPC SYNC: Apply Host's authoritative town NPC positions/states!
  applyRemoteNpcSync(msg) {
    if (!msg || !Array.isArray(msg.npcs)) return;
    const states = ["idle", "walk", "panic", "ragdoll", "down"];
    for (let i = 0; i < msg.npcs.length; i++) {
      const row = msg.npcs[i];
      if (!Array.isArray(row) || row.length < 6) continue;
      const n = this.npcs[row[0]];
      if (!n) continue;
      const st = states[row[5]] || "walk";
      // Don't interrupt a freshly local-shot ragdoll unless Host says ragdoll/down too
      if ((n.state === "ragdoll" || n.state === "down") && st !== "ragdoll" && st !== "down") continue;
      n.tx = row[1]; n.ty = row[2]; n.tz = row[3]; n.tyaw = row[4];
      if (st !== "ragdoll" && st !== "down") {
        n.state = st;
        n.rotX = 0; n.rotZ = 0;
      }
      if (!n.hasSyncTarget || Math.hypot(n.gx - n.tx, n.gz - n.tz) > 18) {
        n.gx = n.tx; n.gy = n.ty; n.gz = n.tz; n.yaw = n.tyaw;
      }
      n.hasSyncTarget = true;
    }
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
    this._allNpcHidden = false;
    const livePos = (game && game._getLiveListenerPos) ? game._getLiveListenerPos() : { x: vehicle.pos.x, y: vehicle.pos.y, z: vehicle.pos.z };
    const fx = livePos.x, fz = livePos.z;
    const px = vehicle.pos.x, py = vehicle.pos.y, pz = vehicle.pos.z;
    const isDrivingCar = !(game && (game.onFoot || (game.planes && game.planes.activePlane) || (game.boats && game.boats.activeBoat)));
    const vehSpd = isDrivingCar ? vehicle.vel.length() : 0;
    const vehRad = Math.max(1.5, vehicle.spec.bodyWidth * 0.58 + 0.55);
    const isMpClient = !!(game && game.network && game.network.mode === "wss_client");
    const isMpHost = !!(game && game.network && game.network.mode === "wss_host" && game.network.hostPeers && game.network.hostPeers.size > 0);
    // Collect active peer positions on Host so NPCs near remote clients are also simulated & synced!
    let peerCoords = null;
    if (isMpHost && game.network.remotePlayers && game.network.remotePlayers.size > 0) {
      peerCoords = [{ x: fx, z: fz }];
      for (const rp of game.network.remotePlayers.values()) {
        const rxp = rp.onFoot ? (rp.footX || rp.gx) : rp.gx;
        const rzp = rp.onFoot ? (rp.footZ || rp.gz) : rp.gz;
        peerCoords.push({ x: rxp, z: rzp });
      }
    }
    const syncList = isMpHost ? ((this._syncAccum += dt) >= 0.45 ? [] : null) : null;
    if (syncList) this._syncAccum = 0;
    const stateToCode = { idle: 0, walk: 1, panic: 2, ragdoll: 3, down: 4 };

    for (const n of this.npcs) {
      let dTown = Math.hypot(n.homeX - fx, n.homeZ - fz);
      let nearAnyPeer = (dTown <= 340);
      if (!nearAnyPeer && peerCoords) {
        for (let pi = 1; pi < peerCoords.length; pi++) {
          if (Math.hypot(n.homeX - peerCoords[pi].x, n.homeZ - peerCoords[pi].z) <= 280) { nearAnyPeer = true; break; }
        }
      }
      if (!nearAnyPeer) { n.mesh.visible = false; continue; }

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
        n.mesh.visible = dFocus < 310;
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
        n.mesh.visible = dFocus < 310;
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
        if (game && game.network && game.network.mode !== "offline" && game.network.send) {
          game.network.send({
            type: "npc_hit",
            hits: [{
              id: n.id,
              x: +n.gx.toFixed(1), y: +n.gy.toFixed(1), z: +n.gz.toFixed(1),
              vx: +n.vx.toFixed(1), vy: +n.vy.toFixed(1), vz: +n.vz.toFixed(1),
              sx: +n.spinX.toFixed(1), sz: +n.spinZ.toFixed(1)
            }],
            px: +n.gx.toFixed(1), pz: +n.gz.toFixed(1), pr: 65
          });
        }

        if (this.fineCooldown <= 0 && game) {
          this.fineCooldown = 2.0;
          const fine = Math.min(game.money, 350);
          game.money = Math.max(0, game.money - fine);
          if (ui) ui.toast(`WHOA! You rammed a local townsfolk! -$${fine} Militia Fine — locals are fleeing!`, true);
          if (game.addWantedStars) game.addWantedStars(1, "Vehicular Assault");
        }
        continue;
      }

      if (isMpClient && n.hasSyncTarget) {
        // Smoothly follow Host's authoritative town NPC position & heading so all players see identical NPCs!
        const lNpc = Math.min(1, dt * 6.5);
        const prevX = n.gx, prevZ = n.gz;
        n.gx += (n.tx - n.gx) * lNpc;
        n.gz += (n.tz - n.gz) * lNpc;
        let dYaw = (n.tyaw || 0) - n.yaw;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        n.yaw += dYaw * lNpc;
        const mSpd = Math.hypot(n.gx - prevX, n.gz - prevZ) / Math.max(0.01, dt);
        if (n.state === "panic") {
          n.phase += dt * 13.5;
          const sw = Math.sin(n.phase) * 0.95;
          limbs.legL.rotation.x = sw; limbs.legR.rotation.x = -sw;
          limbs.armL.rotation.x = -2.4 + Math.sin(n.phase * 1.5) * 0.4;
          limbs.armR.rotation.x = -2.4 - Math.sin(n.phase * 1.5) * 0.4;
        } else if (mSpd > 0.35 || n.state === "walk") {
          n.phase += dt * 5.2;
          const sw = Math.sin(n.phase) * 0.46;
          limbs.legL.rotation.x = sw; limbs.legR.rotation.x = -sw;
          limbs.armL.rotation.x = -sw * 0.65; limbs.armR.rotation.x = sw * 0.65;
        } else {
          limbs.legL.rotation.x = 0; limbs.legR.rotation.x = 0;
          limbs.armL.rotation.x = Math.sin(performance.now() * 0.002 + n.homeX) * 0.12;
          limbs.armR.rotation.x = -Math.sin(performance.now() * 0.002 + n.homeX) * 0.12;
        }
      } else {
        n.timer -= dt;
        if (dP < 12.0 && vehSpd > 6.0 && n.state !== "panic") {
          n.state = "panic"; n.timer = 6.5;
          n.yaw = Math.atan2(n.gx - px, n.gz - pz) + (Math.random() - 0.5) * 0.6;
        }

        if (n.state === "panic") {
          if (n.timer <= 0) { n.state = "walk"; n.timer = 4 + Math.random() * 4; }
          n.gx += Math.sin(n.yaw) * 6.4 * dt;
          n.gz += Math.cos(n.yaw) * 6.4 * dt;
          n.phase += dt * 13.5;
          const sw = Math.sin(n.phase) * 0.95;
          limbs.legL.rotation.x = sw; limbs.legR.rotation.x = -sw;
          limbs.armL.rotation.x = -2.4 + Math.sin(n.phase * 1.5) * 0.4;
          limbs.armR.rotation.x = -2.4 - Math.sin(n.phase * 1.5) * 0.4;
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
            n.phase += dt * 5.2;
            const sw = Math.sin(n.phase) * 0.46;
            limbs.legL.rotation.x = sw; limbs.legR.rotation.x = -sw;
            limbs.armL.rotation.x = -sw * 0.65; limbs.armR.rotation.x = sw * 0.65;
          } else {
            limbs.legL.rotation.x = 0; limbs.legR.rotation.x = 0;
            limbs.armL.rotation.x = Math.sin(performance.now() * 0.002 + n.homeX) * 0.12;
            limbs.armR.rotation.x = -Math.sin(performance.now() * 0.002 + n.homeX) * 0.12;
          }
        }
      }

      if (syncList && syncList.length < 48) {
        syncList.push([n.id, +n.gx.toFixed(1), +n.gy.toFixed(1), +n.gz.toFixed(1), +n.yaw.toFixed(2), stateToCode[n.state] ?? 1]);
      }

      if (dFocus > 220) { n.mesh.visible = false; continue; }
      n._terrTick = ((n._terrTick || 0) + 1) & 3;
      if (n._terrTick === 0 || dFocus < 55) {
        n.gy = this.world.getTerrainInfo(n.gx, n.gz, false).height;
      }
      this.world.toLocal(n.gx, n.gy, n.gz, n.mesh.position);
      n.mesh.rotation.set(0, n.yaw, 0);
      n.mesh.visible = true;
    }

    if (syncList && syncList.length > 0 && game && game.network && game.network.send) {
      game.network.send({ type: "npc_sync", npcs: syncList });
    }
  }
};
