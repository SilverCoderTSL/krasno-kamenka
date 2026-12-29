// ============================================================================
// js/vehicles/planes/plane_combat.js — Aircraft Weapons, Radar Lock-On, Guided Missiles, Cannons, Flares & Damage Model
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.PlaneManager.prototype, {
  cycleMissileMode(plane, ui, audio, forceMode = null) {
    if (!plane || !plane.spec.military) return;
    const modes = ["AUTO", "AAM", "AGM"];
    plane.missileMode = (forceMode && modes.includes(forceMode))
      ? forceMode
      : modes[(modes.indexOf(plane.missileMode || "AUTO") + 1) % modes.length];
    if (audio && audio.playThermalClick) audio.playThermalClick();
    if (ui) ui.toast(`🎯 Missile Mode: ${plane.missileMode} (AAM: ${plane.ammoAAM} • AGM: ${plane.ammoAGM})`);
  },

  // v32.7.2 WAR THUNDER CRIT / TARGET DESTROYED BANNER (+$CASH & +XP SUBLINE)
  showCritBanner(text, kind = "crit", subText = "") {
    const el = this._wtCritEl || (this._wtCritEl = document.getElementById("wt-crit-banner"));
    if (!el) return;
    el.innerHTML = subText
      ? `${text}<span class="wt-crit-sub">${subText}</span>`
      : text;
    el.classList.remove("hidden", "kill", "warn");
    if (kind === "kill") el.classList.add("kill");
    else if (kind === "warn") el.classList.add("warn");
    if (this._wtCritTimer) clearTimeout(this._wtCritTimer);
    this._wtCritTimer = setTimeout(() => { el.classList.add("hidden"); }, kind === "kill" ? 3100 : 1800);
  },

  // v32.7.2 MOUSE-WHEEL / KEY WEAPON CYCLER (GUNS <-> AAM <-> AGM <-> BOMB <-> ROCKET) — ZERO TOAST SPAM!
  cycleWeaponMode(plane, dir = 1, ui = null, audio = null, forceMode = null) {
    if (!plane || !plane.spec.military) return;
    const modes = ["CANNON"];
    const hasHp = Array.isArray(plane.hardpoints) && plane.hardpoints.length > 0;
    const hpHas = (k) => hasHp && plane.hardpoints.some((h) => h.kind === k);
    if (hpHas("AAM") || (plane.ammoAAM || 0) > 0 || (!hasHp && (plane.spec.ammoAAM || 0) > 0)) modes.push("AAM");
    if (hpHas("AGM") || (plane.ammoAGM || 0) > 0 || (!hasHp && (plane.spec.ammoAGM || 0) > 0)) modes.push("AGM");
    if ((plane.ammoSead || 0) > 0 || (plane.spec.hasSead && plane.ammoSead === undefined)) modes.push("SEAD");
    if (hpHas("BOMB") || (plane.ammoBombs || 0) > 0 || (!hasHp && (plane.spec.ammoBombs || 0) > 0)) modes.push("BOMB");
    if (hpHas("ROCKET") || (plane.ammoRockets || 0) > 0 || (!hasHp && (plane.spec.ammoRockets || 0) > 0)) modes.push("ROCKET");
    if (forceMode && modes.includes(forceMode)) {
      plane.weaponMode = forceMode;
    } else if (forceMode) {
      return;
    } else {
      const curIdx = Math.max(0, modes.indexOf(plane.weaponMode || "CANNON"));
      plane.weaponMode = modes[(curIdx + (dir >= 0 ? 1 : -1) + modes.length) % modes.length];
    }
    if (plane.weaponMode === "AAM" || plane.weaponMode === "AGM" || plane.weaponMode === "SEAD") {
      plane.missileMode = plane.weaponMode;
    }
    if (audio && audio.playThermalClick) audio.playThermalClick();
  },

  fireSelectedWeapon(plane, game) {
    if (!plane || !plane.spec.military) return;
    const wm = plane.weaponMode || "CANNON";
    if (wm === "CANNON") {
      this.fireCannon(plane, game);
    } else if (wm === "BOMB") {
      this.dropBomb(plane, game);
    } else if (wm === "ROCKET") {
      this.fireRocket(plane, game);
    } else {
      plane.missileMode = wm;
      this.fireOrdnance(plane, game);
    }
  },

  _buildBombMesh() {
    if (!this._bombSharedMats) {
      this._bombSharedMats = {
        olive: new THREE.MeshStandardMaterial({ color: 0x3b4836, roughness: 0.58, metalness: 0.45 }),
        band:  new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42, metalness: 0.25 }),
        steel: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.78 }),
        fin:   new THREE.MeshStandardMaterial({ color: 0x2a3327, roughness: 0.65, metalness: 0.45 })
      };
    }
    if (!this._bombSharedGeos) {
      this._bombSharedGeos = {
        body: new THREE.CylinderGeometry(0.24, 0.26, 1.45, 12),
        nose: new THREE.ConeGeometry(0.24, 0.72, 12),
        fuze: new THREE.CylinderGeometry(0.045, 0.075, 0.18, 8),
        band: new THREE.CylinderGeometry(0.248, 0.248, 0.16, 12),
        tail: new THREE.CylinderGeometry(0.11, 0.26, 0.75, 12),
        fin:  new THREE.BoxGeometry(0.035, 0.62, 0.52),
        shroud: new THREE.CylinderGeometry(0.30, 0.30, 0.24, 14, 1, true)
      };
    }
    const m = this._bombSharedMats;
    const g = this._bombSharedGeos;
    const grp = new THREE.Group();
    // Nose along +Z so lookAt(vel) points nose forward along trajectory!
    const body = new THREE.Mesh(g.body, m.olive);
    body.rotation.x = Math.PI * 0.5;
    grp.add(body);
    const nose = new THREE.Mesh(g.nose, m.olive);
    nose.rotation.x = Math.PI * 0.5;
    nose.position.z = 1.08;
    grp.add(nose);
    const fuze = new THREE.Mesh(g.fuze, m.steel);
    fuze.rotation.x = Math.PI * 0.5;
    fuze.position.z = 1.46;
    grp.add(fuze);
    const heBand = new THREE.Mesh(g.band, m.band);
    heBand.rotation.x = Math.PI * 0.5;
    heBand.position.z = 0.55;
    grp.add(heBand);
    const tailCone = new THREE.Mesh(g.tail, m.olive);
    tailCone.rotation.x = Math.PI * 0.5;
    tailCone.position.z = -1.08;
    grp.add(tailCone);
    // 4 cruciform tail stabilizer fins + circular box-fin shroud
    const finV = new THREE.Mesh(g.fin, m.fin);
    finV.position.z = -1.32;
    grp.add(finV);
    const finH = new THREE.Mesh(g.fin, m.fin);
    finH.rotation.z = Math.PI * 0.5;
    finH.position.z = -1.32;
    grp.add(finH);
    const shroud = new THREE.Mesh(g.shroud, m.fin);
    shroud.rotation.x = Math.PI * 0.5;
    shroud.position.z = -1.44;
    grp.add(shroud);
    return grp;
  },

  _acquireBombMesh() {
    if (!this._bombPool) this._bombPool = [];
    if (this._bombPool.length > 0) {
      const m = this._bombPool.pop();
      m.visible = true;
      return m;
    }
    const m = this._buildBombMesh();
    this.scene.add(m);
    return m;
  },

  _releaseProjectileMesh(m) {
    if (!m || !m.mesh) return;
    if (m.kind === "BOMB") {
      if (!this._bombPool) this._bombPool = [];
      if (this._bombPool.length < 24) {
        m.mesh.visible = false;
        this._bombPool.push(m.mesh);
        return;
      }
    } else if (m.kind === "AAM" || m.kind === "AGM" || m.kind === "SEAD") {
      if (!this._missilePool) this._missilePool = { AAM: [], AGM: [] };
      const pool = (m.kind === "AAM") ? this._missilePool.AAM : this._missilePool.AGM;
      if (pool && pool.length < 24) {
        m.mesh.visible = false;
        pool.push(m.mesh);
        return;
      }
    }
    this.scene.remove(m.mesh);
  },

  dropBomb(plane, game) {
    if (!plane || plane.ordnanceCd > 0) return;
    if ((plane.ammoBombs || 0) <= 0) {
      if (game && game.ui) game.ui.toast("💣 Bomb bays EMPTY — rearm at any Airstrip!", true);
      return;
    }
    let firedSt = null;
    if (KK.PlaneHardpoints && Array.isArray(plane.hardpoints)) {
      firedSt = KK.PlaneHardpoints.consumeOrdnance(plane, "BOMB");
    } else {
      plane.ammoBombs--;
    }
    plane.ordnanceCd = 0.25;
    const mesh = this._acquireBombMesh();
    this._tmpFwd.set(0, 0, 1).applyQuaternion(plane.quat).normalize();
    this._tmpRight.set(1, 0, 0).applyQuaternion(plane.quat).normalize();
    const lx = firedSt ? firedSt.pos[0] : ((Math.random() - 0.5) * 1.4);
    const ly = firedSt ? (firedSt.pos[1] - 0.55) : -1.6;
    const lz = firedSt ? firedSt.pos[2] : ((Math.random() - 0.5) * 1.2);
    const gx = plane.gx + this._tmpRight.x * lx + this._tmpFwd.x * lz;
    const gy = plane.gy + ly;
    const gz = plane.gz + this._tmpRight.z * lx + this._tmpFwd.z * lz;
    this.world.toLocal(gx, gy, gz, mesh.position);
    // Natural ejector-rack spread (lateral + longitudinal + drop variance) + aerodynamic fin sway
    const latSpread = (Math.random() - 0.5) * 8.4;
    const fwdSpread = (Math.random() - 0.5) * 4.6;
    const bvx = (plane.vx || 0) + this._tmpRight.x * latSpread + this._tmpFwd.x * fwdSpread;
    const bvy = (plane.vy || 0) - (2.2 + Math.random() * 2.2);
    const bvz = (plane.vz || 0) + this._tmpRight.z * latSpread + this._tmpFwd.z * fwdSpread;
    this.activeMissiles.push({
      mesh, kind: "BOMB", fromLocal: true, fromPlayer: true, targetRef: null,
      gx, gy, gz,
      vx: bvx, vy: bvy, vz: bvz,
      spd: Math.hypot(bvx, bvy, bvz),
      swayPhase: Math.random() * Math.PI * 2,
      swayFreq: 2.2 + Math.random() * 1.8,
      swayAmp: 3.2 + Math.random() * 2.8,
      swayRx: this._tmpRight.x,
      swayRz: this._tmpRight.z,
      age: 0,
      maxSpd: 460, accel: 0, turnRate: 0, life: 24.0, smokeCd: 0.08
    });
    if (game && game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
  },

  fireRocket(plane, game) {
    if (!plane || plane.ordnanceCd > 0) return;
    if ((plane.ammoRockets || 0) <= 0) {
      if (game && game.ui) game.ui.toast("🔥 Rocket pods EMPTY — rearm at any Airstrip!", true);
      return;
    }
    let firedSt = null;
    if (KK.PlaneHardpoints && Array.isArray(plane.hardpoints)) {
      firedSt = KK.PlaneHardpoints.consumeOrdnance(plane, "ROCKET");
    } else {
      plane.ammoRockets--;
    }
    plane.ordnanceCd = 0.14;
    this._tmpFwd.set(0, 0, 1).applyQuaternion(plane.quat).normalize();
    this._tmpRight.set(1, 0, 0).applyQuaternion(plane.quat).normalize();
    const side = firedSt ? firedSt.pos[0] : ((plane.ammoRockets % 2 === 0 ? 1 : -1) * 2.6);
    const fwdOff = firedSt ? (firedSt.pos[2] + 1.4) : 2.5;
    const yOff = firedSt ? (firedSt.pos[1] - 0.15) : -0.5;
    const gx = plane.gx + this._tmpRight.x * side + this._tmpFwd.x * fwdOff;
    const gy = plane.gy + this._tmpRight.y * side + this._tmpFwd.y * fwdOff + yOff;
    const gz = plane.gz + this._tmpRight.z * side + this._tmpFwd.z * fwdOff;
    const pa = this._getSharedProjectileAssets();
    if (!pa.rocketGeo) {
      pa.rocketGeo = new THREE.CylinderGeometry(0.08, 0.09, 1.6, 6);
      pa.rocketMat = new THREE.MeshBasicMaterial({ color: 0xffb703 });
    }
    const mesh = new THREE.Mesh(pa.rocketGeo, pa.rocketMat);
    mesh.rotation.x = Math.PI * 0.5;
    this.world.toLocal(gx, gy, gz, mesh.position);
    this.scene.add(mesh);
    const rSpd = (plane.speedMs || 120) + 340;
    this.activeMissiles.push({
      mesh, kind: "ROCKET", fromLocal: true, fromPlayer: true, targetRef: null,
      gx, gy, gz,
      vx: this._tmpFwd.x * rSpd, vy: this._tmpFwd.y * rSpd, vz: this._tmpFwd.z * rSpd,
      spd: rSpd, maxSpd: rSpd + 120, accel: 90, turnRate: 0, life: 6.5, smokeCd: 0.02
    });
    if (game && game.audio && game.audio.playMissileLaunch) game.audio.playMissileLaunch();
  },

  // EPIC 5-FLARE CASCADING SALVO WITH THICK SMOKE TRAILS!
  deployFlares(plane, game) {
    if (!plane) return;
    if (!plane.spec.military || plane.spec.flaresMax <= 0) {
      if (game && game.ui) game.ui.toast("Civilian aircraft have no countermeasure flares — use [,] for Aerobatic Smoke!", true);
      return;
    }
    if (plane.flareCd > 0) return;
    if (plane.flares <= 0) {
      if (game && game.ui) game.ui.toast("Countermeasure flares empty! Rearm at any Airstrip Hangar.", true);
      return;
    }
    const count = Math.min(10, plane.flares);
    plane.flareSalvoLeft = count;
    plane.flareSalvoTimer = 0;
    plane.flareCd = 1.05;
    if (game && game.progression) game.progression.unlock("flare_show");
    if (game && game.ui) game.ui.toast(`🎇 ${count}-FLARE SALVO [B] DEPLOYED! (${Math.max(0, plane.flares - count)} left)`);
  },

  _ejectSingleFlare(plane, sideSign, game) {
    plane.flares = Math.max(0, plane.flares - 1);
    if (game && game.audio && game.audio.playFlarePop) game.audio.playFlarePop();
    this._tmpFwd.set(0, 0, 1).applyQuaternion(plane.quat);
    this._tmpRight.set(1, 0, 0).applyQuaternion(plane.quat);
    this._tmpUp.set(0, 1, 0).applyQuaternion(plane.quat);

    const pa = this._getSharedProjectileAssets();
    const grp = new THREE.Group();
    const core = new THREE.Mesh(pa.flareCoreGeo, pa.flareCoreMat);
    const halo = new THREE.Mesh(pa.flareHaloGeo, pa.flareHaloMat);
    grp.add(core); grp.add(halo);

    const gx = plane.gx - this._tmpFwd.x * 4.5 + this._tmpRight.x * sideSign * 1.6 - this._tmpUp.x * 0.9;
    const gy = plane.gy - this._tmpFwd.y * 4.5 + this._tmpRight.y * sideSign * 1.6 - this._tmpUp.y * 0.9;
    const gz = plane.gz - this._tmpFwd.z * 4.5 + this._tmpRight.z * sideSign * 1.6 - this._tmpUp.z * 0.9;
    this.world.toLocal(gx, gy, gz, grp.position);
    this.scene.add(grp);

    const kickOut = 18 + Math.random() * 9;
    const kickDn  = 11 + Math.random() * 5;
    const vx = plane.vx * 0.52 + this._tmpRight.x * sideSign * kickOut - this._tmpUp.x * kickDn;
    const vy = plane.vy * 0.42 + this._tmpRight.y * sideSign * kickOut - this._tmpUp.y * kickDn;
    const vz = plane.vz * 0.52 + this._tmpRight.z * sideSign * kickOut - this._tmpUp.z * kickDn;
    this.activeFlares.push({ mesh: grp, gx, gy, gz, vx, vy, vz, life: 4.4, smokeCd: 0 });
    if (game && game.network && game.network.send) {
      game.network.send({ type: "plane_flare", x: +gx.toFixed(1), y: +gy.toFixed(1), z: +gz.toFixed(1), vx: +vx.toFixed(1), vy: +vy.toFixed(1), vz: +vz.toFixed(1) });
    }
  },

  spawnRemoteFlare(msg, game) {
    const pa = this._getSharedProjectileAssets();
    const grp = new THREE.Group();
    const core = new THREE.Mesh(pa.flareCoreGeo, pa.flareCoreMat);
    const halo = new THREE.Mesh(pa.flareHaloGeo, pa.flareHaloMat);
    grp.add(core); grp.add(halo);
    const gx = msg.x || 0, gy = msg.y || 20, gz = msg.z || 0;
    this.world.toLocal(gx, gy, gz, grp.position);
    this.scene.add(grp);
    this.activeFlares.push({ mesh: grp, gx, gy, gz, vx: msg.vx || 0, vy: msg.vy || -8, vz: msg.vz || 0, life: 4.4, smokeCd: 0 });
    if (game && game.audio && game.audio.playFlarePop) {
      const lp = this.activePlane ? this.activePlane : (game.vehicle ? { gx: game.vehicle.pos.x, gz: game.vehicle.pos.z } : null);
      if (lp && Math.hypot(gx - lp.gx, gz - lp.gz) < 900) game.audio.playFlarePop();
    }
  },

  spawnRemoteCrash(msg, game) {
    const cx = msg.x || 0, cy = msg.y || 0, cz = msg.z || 0;
    this._spawnPlaneExplosionDebris(cx, cy, cz, 0, 0, 0, "#47515c", "#262d36", game);
        if (game && game.particles) {
      game.particles.emitCrashBurst(cx, cy + 1.5, cz, 7.5, "rock", game.weather ? game.weather.weather : "clear");
      for (let k = 0; k < 22; k++) {
        const ang = Math.random() * Math.PI * 2, spd = 8 + Math.random() * 32, isFire = k < 14;
        game.particles.emitRGB(cx, cy + 2, cz, Math.cos(ang) * spd, 8 + Math.random() * 24, Math.sin(ang) * spd, isFire ? 1.0 : 0.14, isFire ? 0.45 : 0.14, isFire ? 0.08 : 0.16, 4.0, isFire ? -5.0 : 1.8, 3.0);
      }
    }
    if (game && game.audio && game.audio.playArtilleryExplosion) {
      const lp = this.activePlane ? this.activePlane : (game.vehicle ? { gx: game.vehicle.pos.x, gz: game.vehicle.pos.z } : null);
      const d = lp ? Math.hypot(cx - lp.gx, cz - lp.gz) : 500;
      if (d < 2400) game.audio.playArtilleryExplosion(Math.max(0.2, 1.2 - d / 2400));
    }
    if (game && game.ui) game.ui.toast(`💥 ${msg.callsign || "A pilot"} crashed their aircraft in a fireball!`);
  },

  // ==========================================================================
  // DESTRUCTIVE CRASH EXPLOSION -> MASSIVE FIREBALL + STRANDED ON FOOT!
  // ==========================================================================
  // v21.0 HUGE MULTI-LAYER FIREBALL + PHYSICAL 3D FLYING WING, ENGINE, TAIL & FUSELAGE DEBRIS!
  _spawnPlaneExplosionDebris(cx, cy, cz, baseVx = 0, baseVy = 0, baseVz = 0, bodyHex = "#47515c", accHex = "#262d36", game = null) {
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

    const fbGrp = new THREE.Group();
    const coreM = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 14, 12),
      new THREE.MeshBasicMaterial({ color: 0xfff8d6, transparent: true, opacity: 0.96, depthWrite: false })
    );
    const midM = new THREE.Mesh(
      new THREE.SphereGeometry(4.4, 14, 12),
      new THREE.MeshBasicMaterial({ color: 0xff6a00, transparent: true, opacity: 0.84, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    const outM = new THREE.Mesh(
      new THREE.SphereGeometry(6.2, 14, 12),
      new THREE.MeshBasicMaterial({ color: 0xd62828, transparent: true, opacity: 0.52, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    const ringM = new THREE.Mesh(
      new THREE.RingGeometry(2.2, 4.6, 28),
      new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.78, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    ringM.rotation.x = -Math.PI * 0.5;
    fbGrp.add(coreM, midM, outM, ringM);
    this.world.toLocal(cx, cy + 1.2, cz, fbGrp.position);
    this.scene.add(fbGrp);
    this.activeFireballs.push({ grp: fbGrp, coreM, midM, outM, ringM, gx: cx, gy: cy + 1.2, gz: cz, age: 0, maxAge: 2.1 });

    const pa = this._getSharedProjectileAssets();
    const dg = pa.debrisGeos;
    const matBodyD = pa.debrisMatBody, matAccD = pa.debrisMatAcc, matChar = pa.debrisMatChar, matEngD = pa.debrisMatEng;
    const pieceDefs = [
      { geo: dg[0], mat: matBodyD, speed: 34, up: 22, flaming: true },
      { geo: dg[1], mat: matBodyD, speed: 32, up: 25, flaming: true },
      { geo: dg[2], mat: matEngD,  speed: 40, up: 28, flaming: true },
      { geo: dg[2], mat: matEngD,  speed: 38, up: 24, flaming: true },
      { geo: dg[3], mat: matAccD,  speed: 30, up: 27, flaming: true },
      { geo: dg[4], mat: matBodyD, speed: 36, up: 19, flaming: true },
      { geo: dg[5], mat: matChar,  speed: 24, up: 20, flaming: true },
      { geo: dg[6], mat: matChar,  speed: 28, up: 23, flaming: false },
      { geo: dg[7], mat: matAccD,  speed: 42, up: 30, flaming: false },
      { geo: dg[7], mat: matBodyD, speed: 39, up: 26, flaming: false },
      { geo: dg[8], mat: matChar,  speed: 45, up: 32, flaming: true },
      { geo: dg[9], mat: matChar,  speed: 31, up: 18, flaming: false }
    ];

    for (let i = 0; i < pieceDefs.length; i++) {
      const pd = pieceDefs[i];
      const m = new THREE.Mesh(pd.geo, pd.mat);
      const ang = (i / pieceDefs.length) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const spd = pd.speed * (0.75 + Math.random() * 0.55);
      const gx = cx + Math.cos(ang) * 2.2;
      const gy = Math.max(seaL + 0.8, cy + 1.5 + Math.random() * 2.0);
      const gz = cz + Math.sin(ang) * 2.2;
      this.world.toLocal(gx, gy, gz, m.position);
      this.scene.add(m);
      this.activeDebris.push({
        mesh: m, gx, gy, gz,
        vx: baseVx * 0.28 + Math.cos(ang) * spd,
        vy: Math.max(10, baseVy * 0.2 + pd.up * (0.75 + Math.random() * 0.55)),
        vz: baseVz * 0.28 + Math.sin(ang) * spd,
        rx: (Math.random() - 0.5) * 11,
        ry: (Math.random() - 0.5) * 11,
        rz: (Math.random() - 0.5) * 11,
        flaming: pd.flaming,
        trailCd: 0,
        life: 6.5 + Math.random() * 3.0
      });
    }

    if (game && game.particles) {
      game.particles.emitCrashBurst(cx, cy + 1.8, cz, 9.5, "rock", game.weather ? game.weather.weather : "clear");
      for (let k = 0; k < 44; k++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 6 + Math.random() * 44;
        const isFire = k < 26;
        game.particles.emitRGB(
          cx + (Math.random() - 0.5) * 7, cy + 1.8 + Math.random() * 5, cz + (Math.random() - 0.5) * 7,
          Math.cos(ang) * spd, 10 + Math.random() * 34, Math.sin(ang) * spd,
          isFire ? 1.0 : 0.12, isFire ? (0.30 + Math.random() * 0.50) : 0.12, isFire ? 0.05 : 0.14,
          isFire ? (4.0 + Math.random() * 3.5) : (5.5 + Math.random() * 4.0),
          isFire ? -5.5 : 2.2, isFire ? 3.0 : 4.8
        );
      }
    }
  },

  // v32.2 MID-AIR CATASTROPHIC BREAKUP: SPLITS AIRCRAFT IN TWO!
  // Rear fuselage & tail detach as a flaming tumbling wreck; player stays inside falling cockpit half
  // (no auto-bail — press [F] to parachute out, or ride it down and die on impact!).
  _triggerPlaneBreakup(plane, reason, game) {
    if (!plane || plane.brokenUp) return;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const groundY = this.world ? Math.max(seaL, this.world.getTerrainInfo(plane.gx, plane.gz, false).height) : seaL;
    const agl = plane.gy - groundY;
    // If already on or skimming the ground, go straight to ground fireball crash!
    if (plane.onGround || agl < 8.0) {
      this._crashPlane(plane, reason, game);
      return;
    }

    plane.brokenUp = true;
    plane.breakupReason = reason || "AIRFRAME BREAKUP";
    plane.throttle = 0;
    plane.vtolMode = false;
    plane.gearDown = false;
    plane._breakupSmokeCd = 0;
    const lenScale = Math.max(0.32, Math.min(1.0, 14.0 / Math.max(10.0, (plane.spec && plane.spec.length) || 14.0)));
    plane._tumbleRx = (0.28 + Math.random() * 0.28) * lenScale;
    plane._tumbleRy = (Math.random() < 0.5 ? -1 : 1) * (0.20 + Math.random() * 0.26) * lenScale;
    plane._tumbleRz = (Math.random() < 0.5 ? -1 : 1) * (0.55 + Math.random() * 0.55) * lenScale;

    // 1. Cleanly detach the aft empennage / tail section aft of the wingbox (never slicing through cockpit/wings!)
    if (plane.mesh) {
      plane.mesh.updateMatrixWorld(true);
      const invRoot = new THREE.Matrix4().copy(plane.mesh.matrixWorld).invert();
      const rearHalfGrp = new THREE.Group();
      const tmpBox = new THREE.Box3();
      const tmpCenter = new THREE.Vector3();
      const pLen = (plane.spec && plane.spec.length) || 14.0;
      const splitZ = (plane.spec && plane.spec.isHelicopter) ? -Math.max(2.2, pLen * 0.20) : -Math.max(2.6, pLen * 0.24);
      let movedCount = 0;

      // Partition aft tail/stabilizer meshes cleanly into the detached tumbling tail wreck
      const toDetach = [];
      plane.mesh.traverse((o) => {
        if (!o.isMesh || !o.visible || o.userData._isCockpitInt || o.userData._isXray || o.userData.isExtrudedWing) return;
        if (o.parent && o.parent.userData && (o.parent.userData._isCockpitInt || o.parent.userData._isXray)) return;
        if (!o.geometry) return;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        if (!o.geometry.boundingBox) return;
        tmpBox.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).applyMatrix4(invRoot);
        tmpBox.getCenter(tmpCenter);
        if (tmpCenter.z < splitZ && tmpBox.max.z < splitZ + 2.4) {
          toDetach.push(o);
        }
      });

      const localMat = new THREE.Matrix4();
      for (let i = 0; i < toDetach.length; i++) {
        const orig = toDetach[i];
        localMat.multiplyMatrices(invRoot, orig.matrixWorld);
        const cloneM = new THREE.Mesh(orig.geometry, orig.material);
        cloneM.matrixAutoUpdate = true;
        localMat.decompose(cloneM.position, cloneM.quaternion, cloneM.scale);
        rearHalfGrp.add(cloneM);
        orig.visible = false;
        movedCount++;
      }

      // Compact charred torn bulkhead cap at the severed tail joint (shared assets = zero GPU leak!)
      const pa = this._getSharedProjectileAssets();
      if (!pa.breakupCharMat) {
        pa.breakupCharMat = new THREE.MeshStandardMaterial({ color: 0x1b1512, emissive: 0x7c2200, emissiveIntensity: 0.75, roughness: 0.95 });
        pa.breakupSeamGeo = new THREE.CylinderGeometry(0.58, 0.64, 0.35, 8);
      }
      const seamCap = new THREE.Mesh(pa.breakupSeamGeo, pa.breakupCharMat);
      seamCap.rotation.x = Math.PI * 0.5;
      seamCap.position.set(0, 0.12, splitZ + 0.15);
      plane.mesh.add(seamCap);

      if (movedCount === 0) {
        // Fallback tail-section hull block if mesh hierarchy was merged
        const fallbackTail = new THREE.Mesh(pa.debrisGeos[3], pa.debrisMatBody);
        fallbackTail.scale.set(1.6, 1.4, 2.2);
        fallbackTail.position.set(0, 0, splitZ - 2.4);
        rearHalfGrp.add(fallbackTail);
      }
      const rearSeam = new THREE.Mesh(pa.breakupSeamGeo, pa.breakupCharMat);
      rearSeam.rotation.x = Math.PI * 0.5;
      rearSeam.position.set(0, 0.12, splitZ - 0.15);
      rearHalfGrp.add(rearSeam);

      rearHalfGrp.quaternion.copy(plane.quat);
      this.world.toLocal(plane.gx, plane.gy, plane.gz, rearHalfGrp.position);
      this.scene.add(rearHalfGrp);

      // Push detached rear half backward & spinning away from the falling cockpit half
      this._tmpFwd.set(0, 0, 1).applyQuaternion(plane.quat);
      this.activeDebris.push({
        mesh: rearHalfGrp,
        gx: plane.gx - this._tmpFwd.x * 2.5,
        gy: plane.gy - this._tmpFwd.y * 2.5,
        gz: plane.gz - this._tmpFwd.z * 2.5,
        vx: (plane.vx || 0) * 0.72 - this._tmpFwd.x * 14 + (Math.random() - 0.5) * 10,
        vy: (plane.vy || 0) * 0.75 + 4.5,
        vz: (plane.vz || 0) * 0.72 - this._tmpFwd.z * 14 + (Math.random() - 0.5) * 10,
        rx: (Math.random() - 0.5) * 3.8,
        ry: (Math.random() - 0.5) * 3.2,
        rz: (Math.random() - 0.5) * 4.5,
        flaming: true,
        trailCd: 0,
        life: 16.0
      });
    }

    // 2. Mid-air breakup explosion flash, smoke burst & audio shock
    if (game && game.particles) {
      game.particles.emitCrashBurst(plane.gx, plane.gy, plane.gz, 4.8, "rock", game.weather ? game.weather.weather : "clear");
      for (let k = 0; k < 22; k++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 4 + Math.random() * 24;
        const isFire = k < 14;
        game.particles.emitRGB(
          plane.gx + (Math.random() - 0.5) * 3.5, plane.gy + (Math.random() - 0.5) * 2.5, plane.gz + (Math.random() - 0.5) * 3.5,
          (plane.vx || 0) * 0.3 + Math.cos(ang) * spd, (plane.vy || 0) * 0.3 + (Math.random() - 0.3) * 14, (plane.vz || 0) * 0.3 + Math.sin(ang) * spd,
          isFire ? 1.0 : 0.14, isFire ? (0.35 + Math.random() * 0.45) : 0.14, isFire ? 0.05 : 0.16,
          isFire ? (2.8 + Math.random() * 2.2) : (4.2 + Math.random() * 3.0),
          isFire ? -3.0 : 1.5, isFire ? 2.0 : 3.5
        );
      }
    }
    if (game && game.audio && game.audio.playArtilleryExplosion) {
      game.audio.playArtilleryExplosion(1.15);
    }
    if (game) {
      game.cameraShake = Math.max(game.cameraShake || 0, 1.35);
      game._planeCannonHeld = false;
      if (this.activePlane === plane && game.ui) {
        const name = plane.spec ? plane.spec.name : "AIRCRAFT";
        game.ui.toast(`💥 ${name.toUpperCase()} SPLIT IN TWO (${reason})! GOING DOWN — PRESS [F] TO BAIL OUT!`, true);
      }
    }
  },

  _crashPlane(plane, reason, game) {
    if (!plane) return;
    const cx = plane.gx, cy = plane.gy, cz = plane.gz;
    const name = plane.spec ? plane.spec.name : "Aircraft";

    this._spawnPlaneExplosionDebris(
      cx, cy, cz, plane.vx || 0, plane.vy || 0, plane.vz || 0,
      (plane.spec && plane.spec.bodyColor) || "#47515c",
      (plane.spec && plane.spec.accentColor) || "#262d36",
      game
    );
    if (game && game.audio && game.audio.playArtilleryExplosion) {
      game.audio.playArtilleryExplosion(1.35);
    }
    if (game) game.cameraShake = Math.max(game.cameraShake || 0, 1.5);
    if (this.world && this.world.addCrater) this.world.addCrater(cx, cz, 8.5, 2.2);
    if (game && game.network && game.network.send) {
      game.network.send({ type: "plane_crash", x: +cx.toFixed(1), y: +cy.toFixed(1), z: +cz.toFixed(1), callsign: game.network.callsign || "PILOT" });
    }

    // Release any carried/slung local vehicle safely near crash site so it never stays frozen in midair
    if (plane.loadedLocalVehicle) {
      plane.loadedLocalVehicle = false;
      plane.slungMassKg = 0;
      if (game && game.vehicle && this.world) {
        const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
        const dropX = cx + 8.0, dropZ = cz - 8.0;
        const dropY = Math.max(seaL, this.world.getTerrainInfo(dropX, dropZ, false).height) + 1.2;
        game.vehicle.pos.set(dropX, dropY, dropZ);
        game.vehicle.vel.set(0, 0, 0);
      }
    }

    // Destroy the aircraft mesh & contrail ribbons & remove from world (must re-summon at an Airstrip Hangar!)
    if (this._disposePlaneContrails) this._disposePlaneContrails(plane);
    this.scene.remove(plane.mesh);
    this._disposePlaneMesh(plane.mesh);
    const idx = this.spawnedPlanes.indexOf(plane);
    if (idx >= 0) this.spawnedPlanes.splice(idx, 1);
    if (this.lastPlane === plane) {
      this.lastPlane = this.spawnedPlanes.length > 0 ? this.spawnedPlanes[this.spawnedPlanes.length - 1] : null;
    }

    if (this.activePlane === plane) {
      this.activePlane = null;
      if (this.waterWake) this.waterWake.grp.visible = false;
      if (this.groundDust) this.groundDust.grp.visible = false;
      if (game) {
        game._planeCannonHeld = false;
        if (game.audio && game.audio.updatePlaneEngine) game.audio.updatePlaneEngine(null, 0, 0.016);
        const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
        const ex = cx + 10.0, ez = cz + 10.0;
        const gy = Math.max(seaL, this.world.getTerrainInfo(ex, ez, false).height);
        game.onFoot = true;
        game.playerParachute = null;
        game.playerFoot.x = ex;
        game.playerFoot.z = ez;
        game.playerFoot.y = gy;
        if (game.localAvatar) {
          game.localAvatar.visible = true;
          this.world.toLocal(ex, gy, ez, game.localAvatar.position);
        }
        // If player rode the plane into the ground without bailing out, they die with the plane!
        if (game._triggerStatusOverlay) {
          game.playerHp = 0;
          game._triggerStatusOverlay(
            "ELIMINATED",
            `Killed in ${name} crash (${reason}) — Recovering at nearest Garage (-$400)`,
            400
          );
        } else if (game.ui) {
          game.ui.toast(`💥 ${name.toUpperCase()} CRASHED (${reason})!`, true);
        }
      }
    }
  },

  // ==========================================================================
  // TRACKING RADAR, [SHIFT] TARGET CYCLING & 3D-TO-2D HUD LOCK BOX + LEAD PIPPER
  // Includes Remote Planes, Oblast Patrol Jets, Ground Vehicles, Cryptids & SAVANNA MECHAS!
  // ==========================================================================
  isBearingInBlindspot(relDeg, blindspots) {
    if (!blindspots || !blindspots.length) return false;
    const d = ((relDeg % 360) + 360) % 360;
    for (let i = 0; i < blindspots.length; i++) {
      const a = blindspots[i][0], b = blindspots[i][1];
      if (a <= b) { if (d >= a && d <= b) return true; }
      else { if (d >= a || d <= b) return true; }
    }
    return false;
  },

  _collectRadarTargets(game, originX, originY, originZ, maxRange, airOnly = false, headRad = null, blindspots = null) {
    const out = this.radarTargets;
    out.length = 0;

    const passSector = (tx, tz) => {
      if (headRad === null || !blindspots || !blindspots.length) return true;
      const worldAng = Math.atan2(tx - originX, tz - originZ);
      const relDeg = (((headRad - worldAng) * 180 / Math.PI) % 360 + 360) % 360;
      return !this.isBearingInBlindspot(relDeg, blindspots);
    };

    if (game && game.network && game.network.remotePlayers) {
      for (const [pid, rp] of game.network.remotePlayers.entries()) {
        if (rp.plane && rp.plane.id && KK.PLANES[rp.plane.id]) {
          const d = Math.hypot(rp.plane.x - originX, rp.plane.y - originY, rp.plane.z - originZ);
          if (d <= maxRange && passSector(rp.plane.x, rp.plane.z)) {
            out.push({
              id: "rplane:" + pid, kind: "AIR", source: "remote_plane", peerId: pid,
              name: `${rp.callsign || "PILOT"} (${KK.PLANES[rp.plane.id].id.toUpperCase()})`,
              gx: rp.plane.x, gy: rp.plane.y, gz: rp.plane.z,
              vx: rp.plane.vx || 0, vy: rp.plane.vy || 0, vz: rp.plane.vz || 0,
              dist: d, hp: 100, maxHp: 100, ref: rp
            });
          }
        } else if (!airOnly && !rp.onFoot) {
          const d = Math.hypot((rp.gx || 0) - originX, (rp.gy || 0) - originY, (rp.gz || 0) - originZ);
          if (d <= maxRange && passSector(rp.gx || 0, rp.gz || 0)) {
            const vSpec = KK.VEHICLES && KK.VEHICLES[rp.vehicleId];
            out.push({
              id: "rveh:" + pid, kind: "GND", source: "remote_veh", peerId: pid,
              name: `${rp.callsign || "DRIVER"} (${vSpec ? vSpec.name : (rp.vehicleId || "RIG")})`,
              gx: rp.gx || 0, gy: (rp.gy || 0) + 1.4, gz: rp.gz || 0,
              vx: rp.vx || 0, vy: 0, vz: rp.vz || 0,
              dist: d, hp: 100, maxHp: 100, ref: rp
            });
          }
        } else if (!airOnly && rp.onFoot && !rp.playerDead) {
          const fx = rp.footX !== undefined ? rp.footX : (rp.gx || 0);
          const fy = (rp.footY !== undefined ? rp.footY : (rp.gy || 0)) + 1.0;
          const fz = rp.footZ !== undefined ? rp.footZ : (rp.gz || 0);
          const d = Math.hypot(fx - originX, fy - originY, fz - originZ);
          if (d <= Math.min(maxRange, 1800) && passSector(fx, fz)) {
            out.push({
              id: "rfoot:" + pid, kind: "GND", source: "remote_foot", peerId: pid,
              name: `${rp.callsign || "SOLDIER"} (ON FOOT)`,
              gx: fx, gy: fy, gz: fz,
              vx: rp.vx || 0, vy: 0, vz: rp.vz || 0,
              dist: d, hp: rp.playerHp || 100, maxHp: 100, ref: rp
            });
          }
        }
      }
    }

    // Include local spawned helicopters & aircraft (so MANPADS / Shilka can lock & test against them!)
    if (Array.isArray(this.spawnedPlanes)) {
      for (let i = 0; i < this.spawnedPlanes.length; i++) {
        const sp = this.spawnedPlanes[i];
        if (!sp || sp === this.activePlane || sp.crashed) continue;
        const d = Math.hypot(sp.gx - originX, sp.gy - originY, sp.gz - originZ);
        if (d <= maxRange && d > 18 && passSector(sp.gx, sp.gz)) {
          out.push({
            id: "lplane:" + (sp.uid || i), kind: "AIR", source: "local_spawned_plane",
            name: (sp.spec && sp.spec.name) ? sp.spec.name : (sp.id || "AIRCRAFT").toUpperCase(),
            gx: sp.gx, gy: sp.gy, gz: sp.gz,
            vx: sp.vx || 0, vy: sp.vy || 0, vz: sp.vz || 0,
            dist: d, hp: 100, maxHp: 100, ref: sp
          });
        }
      }
    }

    if (this.world && this.world.reconJets) {
      for (let i = 0; i < this.world.reconJets.length; i++) {
        const j = this.world.reconJets[i];
        if (!j || j.dead || !j.mesh || !j.mesh.visible) continue;
        const d = Math.hypot(j.gx - originX, j.gy - originY, j.gz - originZ);
        if (d <= maxRange && passSector(j.gx, j.gz)) {
          out.push({
            id: "patrol:" + (j.id || i), kind: "AIR", source: "patrol_jet",
            name: j.callsign || `PATROL-0${i + 1}`,
            gx: j.gx, gy: j.gy, gz: j.gz,
            vx: j.vx || 0, vy: j.vy || 0, vz: j.vz || 0,
            dist: d, hp: j.hp || 100, maxHp: j.maxHp || 100, ref: j
          });
        }
      }
    }

    if (game && game.cryptids && Array.isArray(game.cryptids.allList)) {
      for (let i = 0; i < game.cryptids.allList.length; i++) {
        const c = game.cryptids.allList[i];
        if (!c || c.state === "dormant" || !c.mesh || !c.mesh.visible) continue;
        const isKaiju = (c.kind === "godzilla");
        if (!isKaiju && c.state === "resting") continue;
        if (airOnly && !isKaiju) continue;
        const cx = c.gx || 0;
        const cz = c.gz || 0;
        const cy = (c.gy !== undefined ? c.gy : this.world.getTerrainInfo(cx, cz, false).height) + (isKaiju ? 34.0 : (c.kind === "sandworm" ? 8.0 : 5.0));
        const d = Math.hypot(cx - originX, cy - originY, cz - originZ);
        const effRange = isKaiju ? Math.max(maxRange, 7200) : maxRange;
        if (d <= effRange && passSector(cx, cz)) {
          out.push({
            id: "cryptid:" + (c.kind || i), kind: isKaiju ? "KAIJU" : "GND", source: "cryptid",
            name: isKaiju ? "KAIJU: TETSUJIRA" : (c.kind || "CRYPTID").toUpperCase(),
            gx: cx, gy: cy, gz: cz,
            vx: 0, vy: 0, vz: 0,
            dist: d, hp: c.hp || 100, maxHp: c.maxHp || 100, ref: c
          });
        }
      }
    }

    if (!airOnly && game && game.oceanCryptids) {
      const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
      const seaList = [
        { key: "yamato", obj: game.oceanCryptids.yamato, lbl: "IJN YAMATO", yOff: 16 },
        { key: "megalodon", obj: game.oceanCryptids.megalodon, lbl: "MEGALODON", yOff: 3 },
        { key: "kraken", obj: game.oceanCryptids.kraken, lbl: "THE BLOOP", yOff: 6 }
      ];
      for (const s of seaList) {
        if (!s.obj || s.obj.state === "dormant" || !s.obj.mesh || !s.obj.mesh.visible) continue;
        const d = Math.hypot(s.obj.gx - originX, (seaL + s.yOff) - originY, s.obj.gz - originZ);
        if (d <= maxRange && passSector(s.obj.gx, s.obj.gz)) {
          out.push({
            id: "sea:" + s.key, kind: "KAIJU", source: "ocean_cryptid",
            name: s.lbl, gx: s.obj.gx, gy: seaL + s.yOff, gz: s.obj.gz,
            vx: 0, vy: 0, vz: 0, dist: d, hp: s.obj.hp || 150, maxHp: 150, ref: s.obj
          });
        }
      }
    }

    if (!airOnly && game && game.savannaMechas && Array.isArray(game.savannaMechas.mechas)) {
      for (const m of game.savannaMechas.mechas) {
        if (!m || !m.isPatrol || !m.root || !m.root.visible) continue;
        const my = (m._rootY !== undefined ? m._rootY : 0) + 34.0;
        const d = Math.hypot(m.gx - originX, my - originY, m.gz - originZ);
        if (d <= maxRange && passSector(m.gx, m.gz)) {
          out.push({
            id: "mecha:" + m.id, kind: "GND", source: "mecha",
            name: "MECHA " + (m.id || "EINHEIT").toUpperCase(),
            gx: m.gx, gy: my, gz: m.gz, vx: 0, vy: 0, vz: 0, dist: d, hp: 100, maxHp: 100, ref: m
          });
        }
      }
    }
    if (!airOnly && game && Array.isArray(game.militiaPatrols)) {
      for (let i = 0; i < game.militiaPatrols.length; i++) {
        const p = game.militiaPatrols[i];
        if (!p || p.dead) continue;
        const d = Math.hypot(p.gx - originX, (p.gy || 0) - originY, p.gz - originZ);
        if (d <= Math.min(maxRange, 3600) && passSector(p.gx, p.gz)) {
          out.push({
            id: "pol:" + (p.id || i), kind: "GND", source: "police",
            name: p.isTank ? "MILITSIYA TANK" : (p.isHeavy ? "OMON BTR" : "MILITSIYA PATROL"),
            gx: p.gx, gy: (p.gy || 0) + 1.5, gz: p.gz, vx: p.vx || 0, vy: 0, vz: p.vz || 0,
            dist: d, hp: p.hp || 100, maxHp: p.maxHp || 100, ref: p
          });
        }
      }
    }

    // v21.2 Bastion-140 Rogue AI Fortress Installations (15) & Patrol Drones (4) — Individually Targetable!
    if (game && game.aiFortress && game.aiFortress.appendRadarTargets) {
      game.aiFortress.appendRadarTargets(out, originX, originY, originZ, maxRange, airOnly, passSector, game);
    }

    // v32.24.0 Naval Fleet Surface Contacts (Enemy Warships, Spawned Boats, Remote Player Ships)
    if (!airOnly && game && game.boats) {
      const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
      const shipRange = Math.max(maxRange, 6200);
      const pushShip = (b, src, idPrefix) => {
        if (!b || b.sunk || b.dead || (b.hp !== undefined && b.hp <= 0)) return;
        const bx = b.gx !== undefined ? b.gx : (b.x || 0);
        const bz = b.gz !== undefined ? b.gz : (b.z || 0);
        const by = seaL + ((b.spec && b.spec.length > 60) ? 10.5 : 4.5);
        const d = Math.hypot(bx - originX, by - originY, bz - originZ);
        if (d <= shipRange && passSector(bx, bz)) {
          const hdg = b.heading || b.yaw || 0;
          const spd = b.spd !== undefined ? b.spd : (b.speedMs || 0);
          out.push({
            id: idPrefix + (b.id || b.peerId || Math.round(bx)),
            kind: "SURF",
            source: src,
            name: (b.name || (b.spec && b.spec.name) || "WARSHIP").toUpperCase(),
            gx: bx, gy: by, gz: bz,
            vx: b.vx !== undefined ? b.vx : Math.sin(hdg) * spd,
            vy: 0,
            vz: b.vz !== undefined ? b.vz : Math.cos(hdg) * spd,
            dist: d,
            hp: b.hp || 100,
            maxHp: b.maxHp || (b.spec && b.spec.maxHp) || 100,
            ref: b,
            peerId: b.peerId || null
          });
        }
      };
      if (Array.isArray(game.boats.enemyBoats)) {
        for (let i = 0; i < game.boats.enemyBoats.length; i++) pushShip(game.boats.enemyBoats[i], "enemy_boat", "eship:");
      }
      if (Array.isArray(game.boats.spawnedBoats)) {
        for (let i = 0; i < game.boats.spawnedBoats.length; i++) {
          const sb = game.boats.spawnedBoats[i];
          if (sb && sb !== game.boats.activeBoat) pushShip(sb, "spawned_boat", "sship:");
        }
      }
      if (game.boats.remoteBoats && typeof game.boats.remoteBoats.forEach === "function") {
        game.boats.remoteBoats.forEach((rb) => pushShip(rb, "remote_boat", "rship:"));
      }
    }

    out.sort((a, b) => a.dist - b.dist);
    return out;
  },

  getLockedTarget() {
    if (!this.lockedTargetId) return null;
    for (let i = 0; i < this.radarTargets.length; i++) {
      if (this.radarTargets[i].id === this.lockedTargetId) return this.radarTargets[i];
    }
    return null;
  },

  computeRadarLeadDir(ox, oy, oz, projSpd = 920, grav = 9.81, maxDist = 1650) {
    const tgt = this.getLockedTarget();
    if (!tgt || tgt.dist > maxDist) return null;
    const vx = tgt.vx || 0, vy = tgt.vy || 0, vz = tgt.vz || 0;
    let lx = tgt.gx, ly = tgt.gy, lz = tgt.gz;
    let tof = 0;
    for (let it = 0; it < 2; it++) {
      const d = Math.hypot(lx - ox, ly - oy, lz - oz);
      tof = d / Math.max(120, projSpd);
      lx = tgt.gx + vx * tof;
      ly = tgt.gy + vy * tof + 0.5 * grav * tof * tof;
      lz = tgt.gz + vz * tof;
    }
    const dx = lx - ox, dy = ly - oy, dz = lz - oz;
    const dist = Math.hypot(dx, dy, dz) || 1;
    return { dx: dx / dist, dy: dy / dist, dz: dz / dist, leadX: lx, leadY: ly, leadZ: lz, tof, dist, target: tgt };
  },

  cycleRadarTarget(game, airOnly = false) {
    const ap = this.activePlane;
    const onFoot = !!(game && game.onFoot && game.playerFoot);
    const ox = ap ? ap.gx : (onFoot ? game.playerFoot.x : (game && game.vehicle ? game.vehicle.pos.x : 0));
    const oy = ap ? ap.gy : (onFoot ? (game.playerFoot.y + 1.65) : (game && game.vehicle ? game.vehicle.pos.y + 2.2 : 0));
    const oz = ap ? ap.gz : (onFoot ? game.playerFoot.z : (game && game.vehicle ? game.vehicle.pos.z : 0));
    const _vCapsC = (!ap && !onFoot && game && game.vehicle && game.vehicle.vState && KK.getVehicleCapabilities) ? KK.getVehicleCapabilities(game.vehicle.vState.vehicleId) : null;
    const _cycleRange = airOnly ? Math.max(2800, (_vCapsC && _vCapsC.samRange) ? _vCapsC.samRange : 3600) : 5400;
    const list = this._collectRadarTargets(game, ox, oy, oz, _cycleRange, airOnly);
    if (list.length === 0) {
      this.lockedTargetId = null;
      this.lockProgress = 0;
      return null;
    }
    // Boresight Acquisition Circle Lock: prioritize targets inside the screen-center acquisition circle!
    const cam = game && game.camera;
    if (cam && this.world) {
      const camFwd = this._tmpV2;
      const toTgt = this._tmpV3;
      cam.getWorldDirection(camFwd);
      const inCircle = [];
      const wm = ap ? (ap.weaponMode || "CANNON") : "AAM";
      const wantKind = wm === "AAM" ? "AIR" : (wm === "AGM" ? "SURFACE" : null);
      for (let i = 0; i < list.length; i++) {
        const t = list[i];
        this.world.toLocal(t.gx, t.gy, t.gz, this._tmpV1);
        if (toTgt.copy(this._tmpV1).sub(cam.position).dot(camFwd) <= 0.5) continue;
        this._tmpV1.project(cam);
        if (this._tmpV1.z >= 1.0) continue;
        const ndcR = Math.hypot(this._tmpV1.x, this._tmpV1.y);
        if (ndcR <= 0.28) {
          const kindMatch = !wantKind || (wantKind === "AIR" ? t.kind === "AIR" : (t.kind === "GND" || t.kind === "SURF" || t.kind === "KAIJU"));
          inCircle.push({ t, score: ndcR + (kindMatch ? 0 : 0.18) });
        }
      }
      if (inCircle.length > 0) {
        inCircle.sort((a, b) => a.score - b.score);
        const curInIdx = inCircle.findIndex((x) => x.t.id === this.lockedTargetId);
        const pick = (curInIdx >= 0 && inCircle.length > 1)
          ? inCircle[(curInIdx + 1) % inCircle.length].t
          : inCircle[0].t;
        this.lockedTargetId = pick.id;
        this.lockProgress = 0.85;
        if (game && game.audio && game.audio.playRadarCycle) game.audio.playRadarCycle();
        return pick;
      }
    }
    const curIdx = list.findIndex((t) => t.id === this.lockedTargetId);
    const next = list[(curIdx + 1) % list.length];
    this.lockedTargetId = next.id;
    this.lockProgress = 0.35;
    if (game && game.audio && game.audio.playRadarCycle) game.audio.playRadarCycle();
    return next;
  },

  _ensureRadarDom() {
    if (this._radarDomReady) return true;
    const ov = document.getElementById("radar-hud-overlay");
    if (!ov) return false;
    this._radarOverlayEl = ov;
    this._radarBoxEl = document.getElementById("radar-lock-box");
    this._radarLeadEl = document.getElementById("radar-lead-pip");
    this._radarOffEl = document.getElementById("radar-offscreen-arrow");
    this._radarWarnEl = document.getElementById("radar-rwr-banner");
    this._radarContactEls = [];
    for (let i = 0; i < 12; i++) {
      const d = document.createElement("div");
      d.className = "radar-contact-diamond hidden";
      ov.appendChild(d);
      this._radarContactEls.push(d);
    }
    this._radarDomReady = true;
    return true;
  },

  hidePlaneOnlyReticles(game) {
    const aimCircle = this._wtAimEl || (this._wtAimEl = document.getElementById("wt-aim-circle"));
    const noseCross = this._wtNoseEl || (this._wtNoseEl = document.getElementById("wt-nose-crosshair"));
    const seekerOut = this._wtSeekerOutEl || (this._wtSeekerOutEl = document.getElementById("wt-seeker-outer"));
    const ccipEl    = this._wtCcipEl || (this._wtCcipEl = document.getElementById("wt-ccip-pip"));
    const glocEl    = this._wtGlocEl || (this._wtGlocEl = document.getElementById("wt-gloc-vignette"));
    const leadLine  = this._wtLeadLineEl || (this._wtLeadLineEl = document.getElementById("wt-lead-line"));
    const rwrEl     = this._radarRwrEl || (this._radarRwrEl = document.getElementById("radar-rwr-banner"));
    if (aimCircle) aimCircle.classList.add("hidden");
    if (noseCross) noseCross.classList.add("hidden");
    if (seekerOut) { seekerOut.classList.add("hidden"); seekerOut.classList.remove("locked"); }
    if (ccipEl) ccipEl.classList.add("hidden");
    if (glocEl) glocEl.style.opacity = "0";
    if (leadLine) leadLine.setAttribute("opacity", "0");
    if (rwrEl) rwrEl.classList.add("hidden");
    const aud = (game && game.audio) || (window.__GAME__ && window.__GAME__.audio) || (window.game && window.game.audio);
    if (aud && aud.updateSeekerGrowl) aud.updateSeekerGrowl(false, false, 0);
  },

  hideRadarHUD(game) {
    if (!this._ensureRadarDom()) return;
    if (this._radarOverlayEl) this._radarOverlayEl.classList.add("hidden");
    if (this._radarBoxEl) this._radarBoxEl.classList.add("hidden");
    if (this._radarLeadEl) this._radarLeadEl.classList.add("hidden");
    if (this._radarOffEl) this._radarOffEl.classList.add("hidden");
    if (this._radarContactEls) {
      for (let i = 0; i < this._radarContactEls.length; i++) this._radarContactEls[i].classList.add("hidden");
    }
    this.hidePlaneOnlyReticles(game);
    this.lockedTargetId = null;
    this.lockProgress = 0;
  },

  updateRadarHUD(camera, game, dt, mode = "plane") {
    if (!this._ensureRadarDom() || !camera) return;
    const ap = this.activePlane;
    const isShilka = (mode === "shilka");
    const isManpads = (mode === "manpads");
    if (!isShilka && !isManpads && (!ap || !ap.spec.military)) {
      this.hideRadarHUD(game);
      return;
    }
    this._radarOverlayEl.classList.remove("hidden");

    const onFoot = !!(game && game.onFoot && game.playerFoot);
    const ox = ap ? ap.gx : (onFoot ? game.playerFoot.x : game.vehicle.pos.x);
    const oy = ap ? ap.gy : (onFoot ? (game.playerFoot.y + 1.65) : (game.vehicle.pos.y + 2.4));
    const oz = ap ? ap.gz : (onFoot ? game.playerFoot.z : game.vehicle.pos.z);
    const cftRdrHp = (ap && ap.modules && ap.modules.cftRadar) ? ap.modules.cftRadar.hp : 100;
    const rdrRangeScale = cftRdrHp <= 0 ? 0.25 : (cftRdrHp < 40 ? 0.50 : 1.0);
    const _vCapsR = (isShilka && game && game.vehicle && game.vehicle.vState && KK.getVehicleCapabilities) ? KK.getVehicleCapabilities(game.vehicle.vState.vehicleId) : null;
    const maxR = isShilka
      ? Math.max(2800, (_vCapsR && _vCapsR.samRange) ? _vCapsR.samRange : 4200)
      : (isManpads ? 3800 : (((ap && ap.spec && ap.spec.radarRange) || 4800) * rdrRangeScale));
    let headRad = null, blindspots = null;
    if (!isShilka && !isManpads && ap && ap.quat) {
      this._tmpFwd.set(0, 0, 1).applyQuaternion(ap.quat);
      headRad = Math.atan2(this._tmpFwd.x, this._tmpFwd.z);
      blindspots = (ap.spec && ap.spec.radarBlindspots) || null;
    }
    // Throttle full entity radar sweep + sort to 10 Hz (6x less CPU!) while projecting 3D lock boxes smoothly at 60 FPS!
    this._radarScanAccum = (this._radarScanAccum || 0) + dt;
    if (this._radarScanAccum >= 0.10 || this._lastRadarMode !== mode || !this.radarTargets.length) {
      this._radarScanAccum = 0;
      this._lastRadarMode = mode;
      this._collectRadarTargets(game, ox, oy, oz, maxR, isShilka || isManpads, headRad, blindspots);
    }
    const list = this.radarTargets;

    let locked = this.getLockedTarget();
    if (!locked && list.length > 0) {
      this.lockedTargetId = list[0].id;
      this.lockProgress = 0;
      locked = list[0];
    } else if (!locked) {
      this.lockedTargetId = null;
      this.lockProgress = 0;
    }

    const W = window.innerWidth, H = window.innerHeight;
    const camFwdR = this._tmpV2;
    const toTgtR = this._tmpV3;
    camera.getWorldDirection(camFwdR);
    let cIdx = 0;
    for (let i = 0; i < list.length; i++) {
      const t = list[i];
      if (locked && t.id === locked.id) continue;
      if (cIdx >= this._radarContactEls.length) break;
      const el = this._radarContactEls[cIdx];
      this.world.toLocal(t.gx, t.gy, t.gz, this._tmpV1);
      const inFrontC = toTgtR.copy(this._tmpV1).sub(camera.position).dot(camFwdR) > 0.5;
      this._tmpV1.project(camera);
      if (inFrontC && Math.abs(this._tmpV1.x) <= 0.98 && Math.abs(this._tmpV1.y) <= 0.98) {
        const sx = (this._tmpV1.x * 0.5 + 0.5) * W;
        const sy = (-this._tmpV1.y * 0.5 + 0.5) * H;
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
        const cSig = `${t.kind}|${(t.dist / 1000).toFixed(1)}`;
        if (el._lastSig !== cSig) {
          el._lastSig = cSig;
          el.dataset.kind = t.kind;
          el.innerHTML = `<span>${t.kind === "AIR" ? "◇" : "▢"}</span><small>${(t.dist / 1000).toFixed(1)}k</small>`;
        }
        el.classList.remove("hidden");
        cIdx++;
      }
    }
    for (let i = cIdx; i < this._radarContactEls.length; i++) this._radarContactEls[i].classList.add("hidden");

    if (this._lockBeepCd > 0) this._lockBeepCd -= dt;
    if (locked) {
      this.world.toLocal(locked.gx, locked.gy, locked.gz, this._tmpV1);
      const inFront = toTgtR.copy(this._tmpV1).sub(camera.position).dot(camFwdR) > 0.5;
      this._tmpV1.project(camera);
      const onScreen = inFront && Math.abs(this._tmpV1.x) <= 0.95 && Math.abs(this._tmpV1.y) <= 0.95;

      if (onScreen) {
        const prevL = this.lockProgress;
        this.lockProgress = Math.min(1.0, this.lockProgress + dt * 1.65);
        if (this.lockProgress >= 1.0 && prevL < 1.0 && game.audio && game.audio.playRadarLockTone) {
          game.audio.playRadarLockTone(true);
        } else if (this.lockProgress >= 1.0 && this._lockBeepCd <= 0 && game.audio && game.audio.playRadarLockTone) {
          this._lockBeepCd = 1.4;
          game.audio.playRadarLockTone(true);
        }
      } else {
        this.lockProgress = Math.max(0.25, this.lockProgress - dt * 0.6);
      }

      if (onScreen) {
        const sx = (this._tmpV1.x * 0.5 + 0.5) * W;
        const sy = (-this._tmpV1.y * 0.5 + 0.5) * H;
        const isLocked = this.lockProgress >= 0.98;
        this._radarBoxEl.classList.remove("hidden");
        this._radarBoxEl.classList.toggle("locked", isLocked);
        this._radarBoxEl.classList.toggle("air-tgt", locked.kind === "AIR");
        this._radarBoxEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
        const altM = Math.max(0, Math.round(locked.gy - (KK.SEA_LEVEL || -32)));
        const hpPct = Math.max(0, Math.round(((locked.hp || 100) / Math.max(1, locked.maxHp || 100)) * 100));
        const distTxt = locked.dist >= 1000 ? `${(locked.dist / 1000).toFixed(2)} km` : `${Math.round(locked.dist)} m`;
        const wpnTag = isShilka ? "RPK-2 AA LOCK" : (locked.kind === "AIR" ? "AAM READY" : "AGM READY");
        const lbSig = `${locked.id}|${distTxt}|${altM}|${isLocked ? 1 : 0}|${hpPct}|${wpnTag}`;
        if (this._lastLockBoxSig !== lbSig) {
          this._lastLockBoxSig = lbSig;
          this._radarBoxEl.innerHTML = `
            <div class="rlb-top">[${locked.kind}] ${locked.name}</div>
            <div class="rlb-bot">${distTxt} • ALT ${altM}m • ${isLocked ? `● ${wpnTag}` : "LOCKING..."}</div>
            <div class="rlb-hp"><i style="width:${hpPct}%"></i></div>`;
        }
        if (this._radarOffEl) this._radarOffEl.classList.add("hidden");

        if (this._radarLeadEl && locked.dist < 1650) {
          const projSpd = isShilka ? 980 : ((ap && ap.spec && ap.spec.cannonMuzzleVel) || 920);
          const grav = (ap && ap.spec && ap.spec.cannonRail) ? 4.2 : 9.81;
          const tof = locked.dist / projSpd;
          const relVx = (locked.vx || 0) - (ap ? (ap.vx || 0) : 0);
          const relVy = (locked.vy || 0) - (ap ? (ap.vy || 0) : 0);
          const relVz = (locked.vz || 0) - (ap ? (ap.vz || 0) : 0);
          const lx = locked.gx + relVx * tof;
          const ly = locked.gy + relVy * tof + 0.5 * grav * tof * tof;
          const lz = locked.gz + relVz * tof;
          this.world.toLocal(lx, ly, lz, this._tmpV2);
          this._tmpV2.project(camera);
          if (this._tmpV2.z < 1.0 && Math.abs(this._tmpV2.x) <= 0.96 && Math.abs(this._tmpV2.y) <= 0.96) {
            const px = (this._tmpV2.x * 0.5 + 0.5) * W;
            const py = (-this._tmpV2.y * 0.5 + 0.5) * H;
            this._radarLeadEl.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
            this._radarLeadEl.classList.remove("hidden");
            const leadLine = this._wtLeadLineEl || (this._wtLeadLineEl = document.getElementById("wt-lead-line"));
            if (leadLine) {
              leadLine.setAttribute("x1", sx.toFixed(1)); leadLine.setAttribute("y1", sy.toFixed(1));
              leadLine.setAttribute("x2", px.toFixed(1)); leadLine.setAttribute("y2", py.toFixed(1));
              leadLine.setAttribute("opacity", "0.75");
            }
          } else {
            this._radarLeadEl.classList.add("hidden");
            if (this._wtLeadLineEl) this._wtLeadLineEl.setAttribute("opacity", "0");
          }
        } else if (this._radarLeadEl) {
          this._radarLeadEl.classList.add("hidden");
          if (this._wtLeadLineEl) this._wtLeadLineEl.setAttribute("opacity", "0");
        }
      } else {
        this._radarBoxEl.classList.add("hidden");
        if (this._radarLeadEl) this._radarLeadEl.classList.add("hidden");
        if (this._wtLeadLineEl) this._wtLeadLineEl.setAttribute("opacity", "0");
        if (this._radarOffEl) {
          let nx = this._tmpV1.x, ny = -this._tmpV1.y;
          if (!inFront) { nx = -nx; ny = -ny; }
          const ang = Math.atan2(ny, nx);
          const rx = W * 0.5 + Math.cos(ang) * (W * 0.42);
          const ry = H * 0.5 + Math.sin(ang) * (H * 0.40);
          this._radarOffEl.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) rotate(${(ang * 180 / Math.PI + 90).toFixed(1)}deg)`;
          this._radarOffEl.classList.remove("hidden");
        }
      }
    } else {
      if (this._radarBoxEl) this._radarBoxEl.classList.add("hidden");
      if (this._radarLeadEl) this._radarLeadEl.classList.add("hidden");
      if (this._radarOffEl) this._radarOffEl.classList.add("hidden");
      if (this._wtLeadLineEl) this._wtLeadLineEl.setAttribute("opacity", "0");
    }

    // v32.7.0 WAR THUNDER RETICLE (Mouse-Aim Circle + Projected Nose Crosshair), IR Seeker Rings, CCIP & G-LOC Vignette!
    const aimCircle = this._wtAimEl || (this._wtAimEl = document.getElementById("wt-aim-circle"));
    const noseCross = this._wtNoseEl || (this._wtNoseEl = document.getElementById("wt-nose-crosshair"));
    const seekerOut = this._wtSeekerOutEl || (this._wtSeekerOutEl = document.getElementById("wt-seeker-outer"));
    const ccipEl    = this._wtCcipEl || (this._wtCcipEl = document.getElementById("wt-ccip-pip"));
    const glocEl    = this._wtGlocEl || (this._wtGlocEl = document.getElementById("wt-gloc-vignette"));
    const showPlaneHud = !!(ap && !isShilka && !(game.ui && game.ui.activeModal));

    if (aimCircle) {
      if (showPlaneHud && game.planeControlMode === 2) {
        aimCircle.classList.remove("hidden");
        aimCircle.classList.toggle("freelook", !!game._planeFreeLook);
        if (!game.pointerLocked && !game.isDraggingMouse) {
          const ax = ((game._mouseNdcX || 0) * 0.5 + 0.5) * W;
          const ay = ((game._mouseNdcY || 0) * 0.5 + 0.5) * H;
          aimCircle.style.left = `${ax.toFixed(1)}px`; aimCircle.style.top = `${ay.toFixed(1)}px`;
        } else {
          aimCircle.style.left = "50%"; aimCircle.style.top = "50%";
        }
      } else {
        aimCircle.classList.add("hidden");
      }
    }
    if (noseCross) {
      const isBombAiming = !!(showPlaneHud && !ap.onGround && (ap.weaponMode || "CANNON") === "BOMB");
      if (showPlaneHud && !isBombAiming) {
        this._tmpFwd.set(0, 0, 1).applyQuaternion(ap.quat).normalize();
        const fx = ap.gx + this._tmpFwd.x * 420, fy = ap.gy + this._tmpFwd.y * 420, fz = ap.gz + this._tmpFwd.z * 420;
        this.world.toLocal(fx, fy, fz, this._tmpV1);
        this._tmpV1.project(camera);
        if (this._tmpV1.z < 1.0 && Math.abs(this._tmpV1.x) <= 0.98 && Math.abs(this._tmpV1.y) <= 0.98) {
          noseCross.style.left = `${((this._tmpV1.x * 0.5 + 0.5) * W).toFixed(1)}px`;
          noseCross.style.top  = `${((-this._tmpV1.y * 0.5 + 0.5) * H).toFixed(1)}px`;
          noseCross.classList.remove("hidden");
        } else {
          noseCross.classList.add("hidden");
        }
      } else {
        noseCross.classList.add("hidden");
      }
    }
    const wmNow = ap ? (ap.weaponMode || "CANNON") : "CANNON";
    const isRadarWpn = !!(showPlaneHud && ap.spec.military && ((wmNow === "AAM" && (ap.ammoAAM || 0) > 0) || (wmNow === "AGM" && (ap.ammoAGM || 0) > 0)));
    const isAamMode = !!(showPlaneHud && ap.spec.military && wmNow === "AAM" && (ap.ammoAAM || 0) > 0);
    const seekerLocked = !!(isRadarWpn && locked && this.lockProgress >= 0.95);
    if (seekerOut) {
      if (isRadarWpn) {
        seekerOut.classList.remove("hidden");
        seekerOut.classList.toggle("locked", seekerLocked);
      } else {
        seekerOut.classList.add("hidden");
      }
    }
    if (game.audio && game.audio.updateSeekerGrowl) {
      game.audio.updateSeekerGrowl(isRadarWpn, seekerLocked, this.lockProgress || 0);
    }
    {
      const wm = ap ? (ap.weaponMode || "CANNON") : "CANNON";
      const showCcip = !!(showPlaneHud && !ap.onGround && (wm === "BOMB" || wm === "ROCKET"));
      if (showCcip) {
        // Exact-match Verlet ballistic CCIP ground/water impact point (matches bomb g=19.62 / rocket g=4.5, up to 24s / 5500m alt!)
        const seaLvl = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
        let bx = ap.gx, by = ap.gy - 1.6, bz = ap.gz;
        let bvx = ap.vx || 0, bvy = (ap.vy || 0) - 2.5, bvz = ap.vz || 0;
        if (wm === "ROCKET") {
          this._tmpFwd.set(0, 0, 1).applyQuaternion(ap.quat).normalize();
          const rs = (ap.speedMs || 120) + 340;
          bvx = this._tmpFwd.x * rs; bvy = this._tmpFwd.y * rs; bvz = this._tmpFwd.z * rs;
        }
        let hitGround = false;
        let hitTof = 0;
        const stepT = wm === "BOMB" ? 0.12 : 0.08;
        const maxSteps = wm === "BOMB" ? 200 : 85;
        const grav  = wm === "BOMB" ? 19.62 : 4.5;
        let prevX = bx, prevY = by, prevZ = bz;
        let prevTh = Math.max(seaLvl, this.world.getTerrainInfo(bx, bz, false).height);
        for (let s = 1; s <= maxSteps; s++) {
          prevX = bx; prevY = by; prevZ = bz;
          bx += bvx * stepT;
          by += (bvy - 0.5 * grav * stepT) * stepT;
          bz += bvz * stepT;
          bvy -= grav * stepT;
          const th = Math.max(seaLvl, this.world.getTerrainInfo(bx, bz, false).height);
          if (by <= th + 0.4) {
            const dPrev = prevY - (prevTh + 0.4);
            const dCur  = by - (th + 0.4);
            const frac  = (dPrev > 0 && dPrev !== dCur) ? Math.max(0, Math.min(1, dPrev / (dPrev - dCur))) : 1.0;
            bx = prevX + (bx - prevX) * frac;
            bz = prevZ + (bz - prevZ) * frac;
            by = Math.max(seaLvl, this.world.getTerrainInfo(bx, bz, false).height) + 0.4;
            hitTof = (s - 1 + frac) * stepT;
            hitGround = true;
            break;
          }
          prevTh = th;
        }
        if (hitGround) {
          // 3D World Ground Bomb Sight Cursor (depthTest:false so it NEVER clips under hills/slopes, 40m blast-radius outer ring!)
          if (wm === "BOMB") {
            if (!this._bombGroundReticle) {
              const rg = new THREE.Group();
              const rMat = new THREE.MeshBasicMaterial({ color: 0x38f29e, side: THREE.DoubleSide, transparent: true, opacity: 0.92, depthTest: false, depthWrite: false });
              const oMat = new THREE.MeshBasicMaterial({ color: 0x38f29e, side: THREE.DoubleSide, transparent: true, opacity: 0.45, depthTest: false, depthWrite: false });
              const dMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide, transparent: true, opacity: 0.95, depthTest: false, depthWrite: false });
              // Outer 40m blast-radius ring + mid target ring + inner bullseye
              const blast = new THREE.Mesh(new THREE.RingGeometry(38.0, 40.5, 48), oMat);
              blast.rotation.x = -Math.PI * 0.5; blast.renderOrder = 950; rg.add(blast);
              const mid = new THREE.Mesh(new THREE.RingGeometry(13.5, 15.8, 36), rMat);
              mid.rotation.x = -Math.PI * 0.5; mid.renderOrder = 951; rg.add(mid);
              const dot = new THREE.Mesh(new THREE.CircleGeometry(2.6, 16), dMat);
              dot.rotation.x = -Math.PI * 0.5; dot.renderOrder = 952; rg.add(dot);
              // 4 bold crosshair ticks pointing inward to bullseye
              for (const [tx, tz, bw, bh] of [[24, 0, 18, 1.8], [-24, 0, 18, 1.8], [0, 24, 1.8, 18], [0, -24, 1.8, 18]]) {
                const tk = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), rMat);
                tk.rotation.x = -Math.PI * 0.5; tk.position.set(tx, 0.1, tz); tk.renderOrder = 951; rg.add(tk);
              }
              // Subtle vertical drop-point beacon stem so cursor is readable at shallow dive angles
              const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.9, 18.0, 8), oMat);
              stem.position.y = 9.0; stem.renderOrder = 949; rg.add(stem);
              rg.renderOrder = 950;
              this.scene.add(rg);
              this._bombGroundReticle = rg;
            }
            this._bombGroundReticle.visible = true;
            this.world.toLocal(bx, by + 0.35, bz, this._bombGroundReticle.position);
            const distCam = Math.hypot(bx - ap.gx, by - ap.gy, bz - ap.gz);
            const altSc = Math.max(0.65, Math.min(2.2, distCam / 750));
            const pulse = 1.0 + Math.sin(performance.now() * 0.008) * 0.04;
            this._bombGroundReticle.scale.set(altSc * pulse, altSc, altSc * pulse);
          } else if (this._bombGroundReticle) {
            this._bombGroundReticle.visible = false;
          }
          if (ccipEl) {
            if (wm === "BOMB") {
              ccipEl.classList.add("hidden");
            } else {
              this.world.toLocal(bx, by, bz, this._tmpV2);
              this._tmpV2.project(camera);
              if (this._tmpV2.z < 1.0 && Math.abs(this._tmpV2.x) <= 0.96 && Math.abs(this._tmpV2.y) <= 0.96) {
                ccipEl.style.transform = `translate3d(${((this._tmpV2.x * 0.5 + 0.5) * W).toFixed(1)}px, ${((-this._tmpV2.y * 0.5 + 0.5) * H).toFixed(1)}px, 0)`;
                if (ccipEl.textContent !== "⊕") ccipEl.textContent = "⊕";
                ccipEl.classList.remove("hidden");
              } else { ccipEl.classList.add("hidden"); }
            }
          }
        } else {
          if (ccipEl) ccipEl.classList.add("hidden");
          if (this._bombGroundReticle) this._bombGroundReticle.visible = false;
        }
      } else {
        if (ccipEl) ccipEl.classList.add("hidden");
        if (this._bombGroundReticle) this._bombGroundReticle.visible = false;
      }
    }
    if (glocEl) {
      if (showPlaneHud) {
        const blk = ap.blackoutLevel || 0;
        const red = ap.redoutLevel || 0;
        if (red > blk && red > 0.015) {
          glocEl.classList.add("redout");
          glocEl.style.opacity = Math.min(0.68, red * 0.68).toFixed(3);
        } else if (blk > 0.015) {
          glocEl.classList.remove("redout");
          glocEl.style.opacity = Math.min(0.92, blk * 0.92).toFixed(3);
        } else if (glocEl.style.opacity !== "0") {
          glocEl.style.opacity = "0";
        }
      } else if (glocEl.style.opacity !== "0") {
        glocEl.style.opacity = "0";
      }
    }

    const incomingList = this._incomingTmp || (this._incomingTmp = []);
    incomingList.length = 0;
    let nearestIncDist = Infinity;
    if (ap) {
      for (let i = 0; i < this.activeMissiles.length; i++) {
        const m = this.activeMissiles[i];
        if (!m.fromLocal && m.targetId === "__LOCAL_PLANE__") {
          const dm = Math.hypot(m.gx - ap.gx, m.gy - ap.gy, m.gz - ap.gz);
          if (dm < nearestIncDist) nearestIncDist = dm;
          if (incomingList.length < 12) incomingList.push({ m, dm });
        }
      }
    }
    const incomingCount = incomingList.length;
    const incomingThreat = incomingCount > 0;
    if (!this._rwrTriPool && this._radarOverlayEl) {
      this._rwrTriPool = [];
      for (let k = 0; k < 12; k++) {
        const tri = document.createElement("div");
        tri.className = "hidden";
        tri.style.cssText = "position:fixed;left:0;top:0;width:22px;height:22px;margin:-11px 0 0 -11px;pointer-events:none;z-index:26;";
        tri.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#ff2a48" stroke-width="2.2"><polygon points="12,3 22,20 2,20"/></svg>`;
        this._radarOverlayEl.appendChild(tri);
        this._rwrTriPool.push(tri);
      }
    }
    if (this._rwrTriPool) {
      for (let k = 0; k < this._rwrTriPool.length; k++) {
        const el = this._rwrTriPool[k];
        if (k < incomingCount) {
          const m = incomingList[k].m;
          this._tmpV1.set(m.gx - this.world.originX, m.gy, m.gz - this.world.originZ);
          this._tmpV1.project(camera);
          const inFrontM = (this._tmpV1.z >= -1 && this._tmpV1.z <= 1);
          const onScreenM = inFrontM && Math.abs(this._tmpV1.x) <= 0.96 && Math.abs(this._tmpV1.y) <= 0.94;
          if (onScreenM) {
            const mx = (this._tmpV1.x * 0.5 + 0.5) * W;
            const my = (-this._tmpV1.y * 0.5 + 0.5) * H;
            el.style.transform = `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0)`;
          } else {
            let nxM = this._tmpV1.x, nyM = -this._tmpV1.y;
            if (!inFrontM) { nxM = -nxM; nyM = -nyM; }
            const angM = Math.atan2(nyM, nxM);
            const rxM = W * 0.5 + Math.cos(angM) * (W * 0.45);
            const ryM = H * 0.5 + Math.sin(angM) * (H * 0.43);
            el.style.transform = `translate3d(${rxM.toFixed(1)}px, ${ryM.toFixed(1)}px, 0) rotate(${(angM * 180 / Math.PI + 90).toFixed(1)}deg)`;
          }
          el.classList.remove("hidden");
        } else {
          el.classList.add("hidden");
        }
      }
    }
    if (this._radarWarnEl) {
      this._radarWarnEl.classList.toggle("hidden", !incomingThreat);
      if (incomingThreat) {
        this._radarWarnEl.textContent = incomingCount > 1
          ? `⚠ MISSILE ×${incomingCount} (${Math.round(nearestIncDist)}m) — FLARES [B]`
          : `⚠ MISSILE (${Math.round(nearestIncDist)}m) — FLARES [B]`;
        const urgency = Math.max(0, Math.min(1, 1.0 - nearestIncDist / 1600));
        if (this._rwrBeepCd > 0) this._rwrBeepCd -= dt;
        if (this._rwrBeepCd <= 0) {
          this._rwrBeepCd = Math.max(0.14, 0.56 - urgency * 0.40);
          if (game && game.audio && game.audio.playRwrWarning) game.audio.playRwrWarning(urgency);
        }
      }
    }
  },

  // ==========================================================================
  // AIR-TO-AIR & GROUND-TO-AIR HIT DETECTION
  // ==========================================================================
  checkAirTargetRayHit(ox, oy, oz, dx, dy, dz, maxDist, proxRadius, cal, dmg, game, isShilka = false) {
    let bestHit = null, bestT = maxDist;
    if (this.world && this.world.reconJets) {
      for (let i = 0; i < this.world.reconJets.length; i++) {
        const j = this.world.reconJets[i];
        if (!j || j.dead || !j.mesh || !j.mesh.visible) continue;
        const rx = j.gx - ox, ry = j.gy - oy, rz = j.gz - oz;
        const proj = rx * dx + ry * dy + rz * dz;
        if (proj < 5 || proj > bestT) continue;
        const cx = ox + dx * proj, cy = oy + dy * proj, cz = oz + dz * proj;
        const distSq = (j.gx - cx) ** 2 + (j.gy - cy) ** 2 + (j.gz - cz) ** 2;
        const hitR = 9.5 + proxRadius;
        if (distSq <= hitR * hitR) {
          bestT = proj;
          bestHit = { kind: "patrol", jet: j, t: proj, x: cx, y: cy, z: cz };
        }
      }
    }
    if (game && game.network && game.network.remotePlayers) {
      for (const [pid, rp] of game.network.remotePlayers.entries()) {
        if (!rp.plane || !rp.plane.id) continue;
        const rx = rp.plane.x - ox, ry = rp.plane.y - oy, rz = rp.plane.z - oz;
        const proj = rx * dx + ry * dy + rz * dz;
        if (proj < 5 || proj > bestT) continue;
        const cx = ox + dx * proj, cy = oy + dy * proj, cz = oz + dz * proj;
        const distSq = (rp.plane.x - cx) ** 2 + (rp.plane.y - cy) ** 2 + (rp.plane.z - cz) ** 2;
        const hitR = 8.5 + proxRadius;
        if (distSq <= hitR * hitR) {
          bestT = proj;
          bestHit = { kind: "remote_plane", rp, peerId: pid, t: proj, x: cx, y: cy, z: cz };
        }
      }
    }
    const lpHit = this.checkLocalSpawnedPlaneRayHit(ox, oy, oz, dx, dy, dz, bestT, cal, dmg, game, isShilka ? "ZSU-23-4 SHILKA" : "AIRCRAFT CANNON", false);
    if (lpHit && lpHit.t < bestT) {
      this._applyLocalSpawnedPlaneHit(lpHit, cal, dmg, game, isShilka ? "ZSU-23-4 SHILKA" : "AIRCRAFT CANNON");
      return lpHit;
    }
    if (!bestHit) return null;

    if (game && game.particles) {
      game.particles.emitCrashBurst(bestHit.x, bestHit.y, bestHit.z, isShilka ? 1.85 : 2.2, "rock", game.weather ? game.weather.weather : "clear");
    }
    if (game && game.audio && game.audio.playFlakBurst) game.audio.playFlakBurst(isShilka ? 0.85 : 0.65);

    if (bestHit.kind === "patrol") {
      const j = bestHit.jet;
      j.hp -= dmg * (isShilka ? 1.75 : 1.0);
      if (game && game.showCombatHitmarker) {
        game.showCombatHitmarker(j.hp <= 0 ? "kill" : "pen", j.hp <= 0 ? `AIR KILL: ${j.callsign}` : `AIR HIT (${Math.max(0, Math.round(j.hp))} HP)`);
      }
      if (j.hp <= 0) this._destroyPatrolJet(j, game, isShilka ? "ZSU-23-4 SHILKA" : "AIR-TO-AIR");
    } else if (bestHit.kind === "remote_plane") {
      if (game && game.showCombatHitmarker) game.showCombatHitmarker("pen", `AIR HIT: ${bestHit.rp.callsign || "PILOT"}`);
    }
    return bestHit;
  },

  _destroyPatrolJet(j, game, weaponLabel = "MISSILE") {
    if (!j || j.dead) return;
    j.dead = true; j.hp = 0; j.respawnTimer = 35.0;
    if (j.mesh) j.mesh.visible = false;
    this._spawnPlaneExplosionDebris(j.gx, j.gy, j.gz, j.vx || 0, j.vy || 0, j.vz || 0, "#47515c", "#1e293b", game);
        if (game && game.particles) {
      game.particles.emitCrashBurst(j.gx, j.gy, j.gz, 5.2, "rock", game.weather ? game.weather.weather : "clear");
    }
    if (game && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(0.75);
    if (game) {
      game.money = (game.money || 0) + 4500;
      if (game.progression) {
        if (game.progression.addXp) game.progression.addXp(250, `Shot down ${j.callsign}`);
        game.progression.unlock("splash_patrol");
      }
      this.showCritBanner("💥 TARGET DESTROYED", "kill", `${j.callsign} (${weaponLabel})  •  +$4,500  •  +250 XP`);
    }
  },

  recomputePlaneIntegrity(plane) {
    if (!plane || !plane.modules) return 1.0;
    let sum = 0, cnt = 0;
    for (const mk in plane.modules) {
      const m = plane.modules[mk];
      sum += Math.max(0, Math.min(1, m.hp / Math.max(1, m.max || 100)));
      cnt++;
    }
    const frac = cnt > 0 ? (sum / cnt) : 1.0;
    plane.hp = Math.round(frac * (plane.maxHp || 120));
    return frac;
  },

  _spawnDetachedWingDebris(plane, sideSign, game) {
    if (!plane) return;
    const pa = this._getSharedProjectileAssets();
    const isTail = (sideSign === 0);
    const m = new THREE.Mesh(isTail ? pa.debrisGeos[3] : pa.debrisGeos[0], pa.debrisMatBody);
    this._tmpRight.set(1, 0, 0).applyQuaternion(plane.quat);
    this._tmpFwd.set(0, 0, 1).applyQuaternion(plane.quat);
    const gx = plane.gx + (isTail ? -this._tmpFwd.x * 6.2 : this._tmpRight.x * sideSign * 4.5);
    const gy = plane.gy + (isTail ? -this._tmpFwd.y * 6.2 + 1.4 : this._tmpRight.y * sideSign * 4.5);
    const gz = plane.gz + (isTail ? -this._tmpFwd.z * 6.2 : this._tmpRight.z * sideSign * 4.5);
    this.world.toLocal(gx, gy, gz, m.position);
    m.quaternion.copy(plane.quat);
    this.scene.add(m);
    this.activeDebris.push({
      mesh: m, gx, gy, gz,
      vx: (plane.vx || 0) * 0.55 + (isTail ? -this._tmpFwd.x * 8 : this._tmpRight.x * sideSign * 14),
      vy: (plane.vy || 0) * 0.55 + 7.5,
      vz: (plane.vz || 0) * 0.55 + (isTail ? -this._tmpFwd.z * 8 : this._tmpRight.z * sideSign * 14),
      rx: 4.5, ry: 3.2 * (sideSign || 1), rz: 6.5 * (sideSign || 1),
      flaming: true, trailCd: 0, life: 7.5
    });
    if (game && game.particles) {
      game.particles.emitCrashBurst(gx, gy, gz, 2.8, "rock", game.weather ? game.weather.weather : "clear");
    }
  },

  // Raycast bullets / tank cannons / MGs against ALL spawned local aircraft (for testing/shooting your own parked planes!)
  checkLocalSpawnedPlaneRayHit(ox, oy, oz, dx, dy, dz, maxDist, cal, dmg, game, sourceLabel = "GUNFIRE", applyDamage = true) {
    if (!this.spawnedPlanes || this.spawnedPlanes.length === 0) return null;
    let bestHit = null, bestT = maxDist;
    const invQ = this._tmpQ;
    const rayO = this._tmpV1;
    const rayD = this._tmpV2;
    if (!this._planeRaycaster) this._planeRaycaster = new THREE.Raycaster();
    if (!this._planeRayOrigL) this._planeRayOrigL = new THREE.Vector3();
    if (!this._planeRayDirL) this._planeRayDirL = new THREE.Vector3();
    if (!this._planeLocalPt) this._planeLocalPt = new THREE.Vector3();

    const isObjHierarchyVisible = (obj, stopAt) => {
      let cur = obj;
      while (cur) {
        if (!cur.visible) return false;
        if (cur === stopAt) return true;
        cur = cur.parent;
      }
      return true;
    };

    const rayBox = (ro, rd, minX, maxX, minY, maxY, minZ, maxZ) => {
      let tmin = 0.6, tmax = bestT;
      // X slab
      if (Math.abs(rd.x) < 1e-6) { if (ro.x < minX || ro.x > maxX) return -1; }
      else {
        let t1 = (minX - ro.x) / rd.x, t2 = (maxX - ro.x) / rd.x;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        if (t1 > tmin) tmin = t1;
        if (t2 < tmax) tmax = t2;
        if (tmin > tmax) return -1;
      }
      // Y slab
      if (Math.abs(rd.y) < 1e-6) { if (ro.y < minY || ro.y > maxY) return -1; }
      else {
        let t1 = (minY - ro.y) / rd.y, t2 = (maxY - ro.y) / rd.y;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        if (t1 > tmin) tmin = t1;
        if (t2 < tmax) tmax = t2;
        if (tmin > tmax) return -1;
      }
      // Z slab
      if (Math.abs(rd.z) < 1e-6) { if (ro.z < minZ || ro.z > maxZ) return -1; }
      else {
        let t1 = (minZ - ro.z) / rd.z, t2 = (maxZ - ro.z) / rd.z;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        if (t1 > tmin) tmin = t1;
        if (t2 < tmax) tmax = t2;
        if (tmin > tmax) return -1;
      }
      return tmin;
    };

    for (let i = 0; i < this.spawnedPlanes.length; i++) {
      const p = this.spawnedPlanes[i];
      if (!p || !p.spec || p === this.activePlane) continue;
      const sp = p.spec;
      const len = sp.length || 16;
      const span = sp.wingspan || 14;
      const isHeavy = !!sp.cargoTransport && !sp.isHelicopter;
      const fHalfW = isHeavy ? (p.id === "an225" ? 3.9 : 2.5) : (sp.isHelicopter ? 1.55 : 1.35);
      const fHalfH = isHeavy ? (p.id === "an225" ? 4.4 : 2.8) : (sp.isHelicopter ? 2.1 : 1.55);

      // Quick sphere pre-check
      const rx = p.gx - ox, ry = p.gy - oy, rz = p.gz - oz;
      const proj = rx * dx + ry * dy + rz * dz;
      const boundR = Math.max(len, span) * 0.62 + 3.0;
      if (proj < -boundR || proj > bestT + boundR) continue;
      const cx = rx - dx * Math.max(0, proj), cy = ry - dy * Math.max(0, proj), cz = rz - dz * Math.max(0, proj);
      if (cx * cx + cy * cy + cz * cz > boundR * boundR) continue;

      let tHit = -1;
      let hitObj = null;
      let lx = 0, ly = 0, lz = 0;

      // 1. Exact 3D mesh raycast (hits real wings, engines, tail, fuselage — ZERO empty-air OBB hits!)
      if (p.mesh && p.mesh.visible && this.world && this.world.toLocal) {
        p.mesh.updateMatrixWorld(true);
        this.world.toLocal(ox, oy, oz, this._planeRayOrigL);
        this._planeRayDirL.set(dx, dy, dz).normalize();
        this._planeRaycaster.near = 0.6;
        this._planeRaycaster.far = bestT;
        this._planeRaycaster.set(this._planeRayOrigL, this._planeRayDirL);
        const hits = this._planeRaycaster.intersectObject(p.mesh, true);
        const ud = p.mesh.userData || {};
        const xrayGrp = ud.xrayGroup || null;
        for (let hi = 0; hi < hits.length; hi++) {
          const h = hits[hi];
          const o = h.object;
          if (!o || !o.isMesh || !isObjHierarchyVisible(o, p.mesh)) continue;
          if (o.renderOrder >= 10) continue;
          // Skip internal X-ray meshes, transparent FX cones, rotor blur disks
          let skipFx = false;
          let anc = o;
          while (anc && anc !== p.mesh) {
            if (anc === xrayGrp || (anc.userData && (anc.userData.isXray || anc.userData.isAfterburner))) { skipFx = true; break; }
            anc = anc.parent;
          }
          if (skipFx) continue;
          const m0 = Array.isArray(o.material) ? o.material[0] : o.material;
          if (!m0 || m0.blending === THREE.AdditiveBlending || (m0.transparent && m0.opacity < 0.25)) continue;
          tHit = h.distance;
          hitObj = o;
          this._planeLocalPt.copy(h.point);
          p.mesh.worldToLocal(this._planeLocalPt);
          lx = this._planeLocalPt.x;
          ly = this._planeLocalPt.y;
          lz = this._planeLocalPt.z;
          break;
        }
      } else {
        // Fallback OBB when plane mesh is unavailable
        invQ.copy(p.quat).invert();
        rayO.set(ox - p.gx, oy - p.gy, oz - p.gz).applyQuaternion(invQ);
        rayD.set(dx, dy, dz).applyQuaternion(invQ);
        const tFuse = rayBox(rayO, rayD, -fHalfW, fHalfW, -fHalfH, fHalfH, -len * 0.50, len * 0.50);
        if (tFuse > 0) tHit = tFuse;
        const tWing = rayBox(rayO, rayD, -span * 0.50, span * 0.50, -1.6, 2.2, -len * 0.22, len * 0.22);
        if (tWing > 0 && (tHit < 0 || tWing < tHit)) tHit = tWing;
        const tTail = rayBox(rayO, rayD, -Math.max(2.6, span * 0.18), Math.max(2.6, span * 0.18), -1.0, Math.max(3.6, len * 0.22), -len * 0.52, -len * 0.26);
        if (tTail > 0 && (tHit < 0 || tTail < tHit)) tHit = tTail;
        if (tHit > 0) {
          lx = rayO.x + rayD.x * tHit;
          ly = rayO.y + rayD.y * tHit;
          lz = rayO.z + rayD.z * tHit;
        }
      }

      if (tHit > 0 && tHit < bestT) {
        if (!p.modules) {
          const initM = this._createPlaneModules(p.id, sp);
          p.modules = initM.mods; p.specialModKey = initM.specialKey; p.specialModLabel = initM.specialLabel; p.isTwinEng = initM.isTwin;
        }
        const mods = p.modules;
        const ud = (p.mesh && p.mesh.userData) ? p.mesh.userData : null;
        let modKey = null;

        // 1. Direct mesh/ancestor tag lookup (100% exact when hitting tagged wings, engines, gear, or tail!)
        let isGearHit = false;
        if (hitObj && ud) {
          let anc = hitObj;
          while (anc && anc !== p.mesh) {
            if (anc.userData && anc.userData.hitModule && mods[anc.userData.hitModule]) {
              modKey = anc.userData.hitModule;
              break;
            }
            if (anc.userData && anc.userData.engineKey && mods[anc.userData.engineKey]) {
              modKey = anc.userData.engineKey;
              break;
            }
            if (anc === ud.gearGroup || (anc.userData && anc.userData.isGear)) {
              isGearHit = true;
            }
            anc = anc.parent;
          }
          const isAn225 = (p.id === "an225" || p.id === "an225_mil");
          if (!modKey && !isGearHit) {
            if (ud.tailMeshes && ud.tailMeshes.includes(hitObj) && mods.tail) {
              modKey = "tail";
            } else if (ud.wingMeshesL && ud.wingMeshesL.includes(hitObj)) {
              modKey = (isAn225 && Math.abs(lx) > span * 0.27 && mods.wingLOut) ? "wingLOut" : "wingL";
            } else if (ud.wingMeshesR && ud.wingMeshesR.includes(hitObj)) {
              modKey = (isAn225 && Math.abs(lx) > span * 0.27 && mods.wingROut) ? "wingROut" : "wingR";
            }
          }
        }

        // 2. Accurate plane-local spatial classification for fuselage, cockpit, engines, gear, wings & tail
        if (!modKey) {
          const absX = Math.abs(lx);
          const isLeft = lx > 0;
          const isAn225 = (p.id === "an225" || p.id === "an225_mil");
          // Low underbelly / landing gear hits should NEVER damage wings or pilot!
          const isLowGear = isGearHit || (ly < (isHeavy ? -1.4 : -0.75) && Math.abs(lz) < len * 0.42);
          if (isLowGear) {
            modKey = mods.gear ? "gear" : "fuelTank";
          } else if (sp.isHelicopter) {
            if (lz < -len * 0.18 && mods.tail) {
              modKey = "tail";
            } else if (lz > len * 0.14) {
              if (mods.guns && ly < 0.05) modKey = "guns";
              else if (ly > 0.15 && lz < len * 0.38) modKey = "pilot";
              else modKey = "fuelTank";
            } else if (ly > 0.75 && (mods.engineL || mods.engine)) {
              modKey = (mods.engine && absX < 0.55) ? "engine" : (mods.engineL ? (isLeft ? "engineL" : "engineR") : "engine");
            } else {
              modKey = "fuelTank";
            }
          } else if (absX > fHalfW * 1.02) {
            // Wings & under-wing engine pods
            if (isAn225) {
              if (ly < 1.3 && absX > 9.5 && absX < 16.5 && lz > -4) modKey = isLeft ? "engine1" : "engine4";
              else if (ly < 1.3 && absX >= 16.5 && absX < 23.5 && lz > -7) modKey = isLeft ? "engine2" : "engine5";
              else if (ly < 1.3 && absX >= 23.5 && absX < 30.5 && lz > -10) modKey = isLeft ? "engine3" : "engine6";
              else modKey = absX > span * 0.27 ? (isLeft ? "wingLOut" : "wingROut") : (isLeft ? "wingL" : "wingR");
            } else if (p.id === "il76" && ly < 1.4 && lz > -2) {
              if (absX > 4.0 && absX < 8.5) modKey = isLeft ? "engine1" : "engine3";
              else if (absX >= 8.5 && absX < 13.5) modKey = isLeft ? "engine2" : "engine4";
              else modKey = isLeft ? "wingL" : "wingR";
            } else {
              modKey = isLeft ? "wingL" : "wingR";
            }
          } else if (lz > len * 0.16) {
            // Nose / Cockpit / Nose Engine (prop) / Nose Guns — only hit pilot if aiming at cockpit glass height!
            if (sp.engineType === "prop" && lz > len * 0.34 && mods.engine) modKey = "engine";
            else if (mods.guns && ly < 0.05 && lz > len * 0.28) modKey = "guns";
            else if (ly > (isHeavy ? 1.45 : 0.14) && lz < len * 0.38 && absX < fHalfW * 0.72) modKey = "pilot";
            else modKey = "fuelTank";
          } else if (lz < -len * 0.14) {
            // Distinguish vertical tail fin / aft empennage from rear jet engines!
            const isVerticalTail = ly > (isHeavy ? 3.2 : 1.15);
            const isFarTail = lz < -len * (isHeavy ? 0.34 : 0.42);
            if ((isVerticalTail || isFarTail) && mods.tail) {
              modKey = "tail";
            } else if (mods.engine && absX < Math.max(0.55, fHalfW * 0.45)) {
              modKey = "engine";
            } else if (mods.engineL && mods.engineR) {
              modKey = isLeft ? "engineL" : "engineR";
            } else if (mods.engine || mods.engineL) {
              modKey = mods.engine ? "engine" : "engineL";
            } else {
              modKey = mods.tail ? "tail" : "fuelTank";
            }
          } else {
            modKey = "fuelTank";
          }
        }
        if (!mods[modKey]) modKey = Object.keys(mods)[0] || null;
        bestT = tHit;
        bestHit = {
          kind: "local_plane", plane: p, modKey, t: tHit,
          x: ox + dx * tHit, y: oy + dy * tHit, z: oz + dz * tHit
        };
      }
    }
    if (!bestHit) return null;
    if (applyDamage) this._applyLocalSpawnedPlaneHit(bestHit, cal, dmg, game, sourceLabel);
    return bestHit;
  },

  _applyLocalSpawnedPlaneHit(hit, cal, dmg, game, sourceLabel = "GUNFIRE") {
    if (!hit || !hit.plane) return;
    const p = hit.plane;
    if (game && game.particles) {
      game.particles.emitCrashBurst(hit.x, hit.y, hit.z, cal >= 25 ? 1.4 : 0.75, "rock", game.weather ? game.weather.weather : "clear");
    }
    if (game && game.audio) {
      if (cal >= 20 && game.audio.playArmorClang) game.audio.playArmorClang(cal, false);
      else if (game.audio.playImpact) game.audio.playImpact(0.55);
    }
    const scaledDmg = Math.max(6, dmg * (cal >= 100 ? 1.35 : (cal >= 20 ? 0.95 : 0.65)));
    this.damageLocalPlane(scaledDmg, sourceLabel, game, hit.modKey, p);
    const mObj = (p.modules && hit.modKey) ? p.modules[hit.modKey] : null;
    if (game && game.showCombatHitmarker) {
      const mLbl = mObj ? `${mObj.label} (${Math.round(Math.max(0, mObj.hp))}%)` : "AIRFRAME";
      game.showCombatHitmarker((mObj && mObj.hp <= 0) ? "crit" : "pen", `${p.spec.name.split(" ")[0]} • ${mLbl}`);
    }
  },

  damageLocalPlane(dmg, sourceName, game, targetModKey = null, targetPlane = null) {
    const ap = targetPlane || this.activePlane;
    if (!ap || ap.brokenUp || ap.crashed) return;
    if (!ap.modules) {
      const initM = this._createPlaneModules(ap.id, ap.spec);
      ap.modules = initM.mods;
      ap.specialModKey = initM.specialKey;
      ap.specialModLabel = initM.specialLabel;
      ap.isTwinEng = initM.isTwin;
    }

    const mods = ap.modules;
    const arm = (ap.spec.armor && ap.spec.armor.front) || 10;
    const modDmg = Math.max(10, dmg * (1.22 - Math.min(0.45, arm / 95)));

    // Pick hit module (explicit target OR weighted random hit across intact modules!)
    let hitKey = (targetModKey && mods[targetModKey]) ? targetModKey : null;
    if (!hitKey) {
      const weights = {
        wingL: 16, wingR: 16, wingLOut: 18, wingROut: 18,
        engineL: 16, engineR: 16,
        engine1: 11, engine2: 11, engine3: 11, engine4: 11, engine5: 11, engine6: 11,
        fuelTank: 14, tail: 13, guns: 10, pilot: 5
      };
      if (ap.specialModKey) weights[ap.specialModKey] = 14;
      const pool = [];
      let totalW = 0;
      for (const mk in mods) {
        if (mods[mk].hp <= 0) continue;
        const w = weights[mk] || 10;
        pool.push({ k: mk, w });
        totalW += w;
      }
      if (pool.length === 0) {
        this._triggerPlaneBreakup(ap, `AIRFRAME DESTROYED BY ${sourceName}`, game);
        return;
      }
      let r = Math.random() * totalW;
      hitKey = pool[0].k;
      for (let i = 0; i < pool.length; i++) {
        r -= pool[i].w;
        if (r <= 0) { hitKey = pool[i].k; break; }
      }
    }

    // Special Module: Su-25 / Mi-24 Ti-6Al-4V Armored Pilot Tub absorbs 80% of Pilot hits!
    let extraNote = "";
    if (hitKey === "pilot" && mods.titaniumTub && mods.titaniumTub.hp > 0) {
      const absorbed = modDmg * 0.80;
      mods.titaniumTub.hp = Math.max(0, mods.titaniumTub.hp - absorbed);
      mods.pilot.hp = Math.max(0, mods.pilot.hp - modDmg * 0.20);
      extraNote = ` (🛡 Armored Tub absorbed 80%! Tub: ${Math.round(mods.titaniumTub.hp)}%)`;
    } else {
      const prevHp = mods[hitKey].hp;
      mods[hitKey].hp = Math.max(0, prevHp - modDmg);
      // Outboard or Inboard Wing sheared off visually + cascade to attached outer engines!
      if ((hitKey === "wingLOut" || hitKey === "wingROut") && prevHp > 0 && mods[hitKey].hp <= 0) {
        this._spawnDetachedWingDebris(ap, hitKey === "wingLOut" ? 1 : -1, game);
        for (const ek in mods) { if (mods[ek].wing === hitKey) mods[ek].hp = 0; }
        extraNote = " — OUTER WING SECTION TORN OFF! Inboard wing intact — counter-roll & fly home!";
      } else if ((hitKey === "wingL" || hitKey === "wingR") && prevHp > 0 && mods[hitKey].hp <= 0) {
        this._spawnDetachedWingDebris(ap, hitKey === "wingL" ? 1 : -1, game);
        const outKey = hitKey === "wingL" ? "wingLOut" : "wingROut";
        if (mods[outKey]) mods[outKey].hp = 0;
        for (const ek in mods) { if (mods[ek].wing === hitKey || mods[ek].wing === outKey) mods[ek].hp = 0; }
        extraNote = " — WING TORN OFF! Counter-roll & keep speed up to limp home!";
      } else if (hitKey === "tail" && prevHp > 0 && mods.tail.hp <= 0) {
        this._spawnDetachedWingDebris(ap, 0, game);
        extraNote = " — RUDDER & TAIL FIN SHEARED OFF! Severely degraded yaw/pitch!";
      } else if (hitKey === "fuelTank" && mods[hitKey].hp < 65) {
        extraNote = " — ⛽ FUEL TANK PUNCTURED & LEAKING!";
      } else if (mods[hitKey].isEngine && mods[hitKey].hp <= 0) {
        let aliveEng = 0, totalEng = 0;
        for (const ek in mods) { if (mods[ek].isEngine) { totalEng++; if (mods[ek].hp > 0) aliveEng++; } }
        extraNote = aliveEng > 0
          ? ` — 🔥 ENGINE DEAD! ${aliveEng}/${totalEng} engines online — fly home!`
          : " — 🔥 ALL ENGINES DEAD! Dead-stick glide!";
      } else if (hitKey === "guns" && mods[hitKey].hp <= 0) {
        extraNote = " — 🚫 WEAPONS OFFLINE!";
      }
    }

    const avgIntegrity = this.recomputePlaneIntegrity(ap);
    const modObj = mods[hitKey];
    if (game) {
      game.cameraShake = Math.max(game.cameraShake || 0, modObj.hp <= 0 ? 0.72 : 0.42);
      if (ap === this.activePlane && hitKey === "pilot" && game.triggerShellShock) {
        game.triggerShellShock(Math.min(1.0, 0.55 + modDmg * 0.01), modObj.hp <= 40);
      }
      if (game.audio && game.audio.playFlakBurst) game.audio.playFlakBurst(0.92);
      if (game.progression) game.progression.unlock("plane_hit_first");
      // Damage is shown on the aircraft HUD/X-ray without spamming toasts on every hit
      // Realistic catastrophic failure triggers -> Mid-air split-in-two breakup (no instant ground teleport!)
      if (mods.pilot && mods.pilot.hp <= 0) {
        this._triggerPlaneBreakup(ap, `PILOT KNOCKED OUT BY ${sourceName}`, game);
      } else if (mods.wingL && mods.wingR && mods.wingL.hp <= 0 && mods.wingR.hp <= 0) {
        this._triggerPlaneBreakup(ap, `BOTH WINGS SHEARED OFF BY ${sourceName}`, game);
      } else if (avgIntegrity < 0.12) {
        this._triggerPlaneBreakup(ap, `CATASTROPHIC AIRFRAME BREAKUP (${sourceName})`, game);
      }
    }
  },

  // ==========================================================================
  // MILITARY AIRCRAFT WEAPONS: LMB CANNON (HITS MECHAS TOO!) + RMB AAM / AGM!
  // ==========================================================================
  fireCannon(plane, game) {
    if (!plane) return;
    const isMil = !!(plane.spec.military || plane.id === "an225_mil" || plane.fortressSpec);
    const cal = (plane.spec && plane.spec.cannonCal) || (plane.id === "an225_mil" ? 30 : 0);
    if (!isMil || !cal) return;
    if (plane.cannonCd > 0) return;
    if (plane.modules && plane.modules.guns) {
      if (plane.modules.guns.hp <= 0) {
        plane.cannonCd = 0.55;
        if (game && game.ui) game.ui.toast("🚫 WEAPONS / GUNS DESTROYED! Repair at an Airstrip Hangar!", true);
        return;
      }
      if (plane.modules.guns.hp < 35 && Math.random() < 0.32) {
        plane.cannonCd = 0.25;
        if (game && game.ui) game.ui.toast("⚠ CANNON JAMMED (Weapons damaged!)", true);
        return;
      }
    }
    if (plane.ammoCannon <= 0) {
      plane.cannonCd = 0.4;
      if (game && game.ui) game.ui.toast("Cannon ammo depleted! Rearm at any Airstrip Hangar.", true);
      return;
    }
    plane.ammoCannon--;
    plane.cannonCd = 60 / Math.max(240, plane.spec.cannonRpm || 720);
    if (game && game.progression) game.progression.unlock("air_strike");

    this._tmpFwd.set(0, 0, 1).applyQuaternion(plane.quat).normalize();
    let ox, oy, oz;
    let aimX = this._tmpFwd.x, aimY = this._tmpFwd.y, aimZ = this._tmpFwd.z;
    const ud = plane.mesh && plane.mesh.userData;
    let firedFromTurret = false;
    if (ud && ud.gunTurrets && ud.gunTurrets.length > 0 && plane.mesh) {
      let allMuzzles = ud._allTurretMuzzles;
      if (!allMuzzles) {
        allMuzzles = [];
        for (let ti = 0; ti < ud.gunTurrets.length; ti++) {
          const ms = ud.gunTurrets[ti].muzzles;
          if (ms) for (let mi = 0; mi < ms.length; mi++) allMuzzles.push(ms[mi]);
        }
        ud._allTurretMuzzles = allMuzzles;
      }
      if (allMuzzles.length > 0) {
        plane._gunMuzzleIdx = ((plane._gunMuzzleIdx || 0) + 1) % allMuzzles.length;
        const mzNode = allMuzzles[plane._gunMuzzleIdx];
        mzNode.updateWorldMatrix(true, false);
        mzNode.getWorldPosition(this._tmpV1);
        ox = this._tmpV1.x + (this.world.originX || 0);
        oy = this._tmpV1.y;
        oz = this._tmpV1.z + (this.world.originZ || 0);
        mzNode.getWorldDirection(this._tmpV3).normalize();
        aimX = this._tmpV3.x; aimY = this._tmpV3.y; aimZ = this._tmpV3.z;
        firedFromTurret = true;
      }
    }
    let secondOx = null, secondOy = null, secondOz = null;
    const isTwinSim = !!(plane.spec && plane.spec.cannonSimultaneous && ud && ud.gunMuzzles && ud.gunMuzzles.length >= 2);
    if (!firedFromTurret) {
      if (ud && ud.gunMuzzles && ud.gunMuzzles.length > 0) {
        const idx0 = isTwinSim ? 0 : (((plane._gunMuzzleIdx || 0) + 1) % ud.gunMuzzles.length);
        plane._gunMuzzleIdx = idx0;
        const mz = ud.gunMuzzles[idx0];
        if (plane.mesh) {
          plane.mesh.updateWorldMatrix(true, false);
          plane.mesh.localToWorld(this._tmpV1.set(mz.x, mz.y, mz.z));
          ox = this._tmpV1.x + (this.world.originX || 0);
          oy = this._tmpV1.y;
          oz = this._tmpV1.z + (this.world.originZ || 0);
          if (isTwinSim) {
            const mz2 = ud.gunMuzzles[1];
            plane.mesh.localToWorld(this._tmpV1.set(mz2.x, mz2.y, mz2.z));
            secondOx = this._tmpV1.x + (this.world.originX || 0);
            secondOy = this._tmpV1.y;
            secondOz = this._tmpV1.z + (this.world.originZ || 0);
          }
        } else {
          this._tmpV1.set(mz.x, mz.y, mz.z).applyQuaternion(plane.quat);
          ox = plane.gx + this._tmpV1.x;
          oy = plane.gy + this._tmpV1.y;
          oz = plane.gz + this._tmpV1.z;
        }
        // Trigger visual barrel recoil & 3D muzzle flash cones!
        if (ud.cannonRecoilMeshes && ud.cannonRecoilMeshes.length > 0) {
          if (isTwinSim) {
            for (let ri = 0; ri < ud.cannonRecoilMeshes.length; ri++) {
              const rm = ud.cannonRecoilMeshes[ri];
              rm.userData._recoil = 0.24;
              rm.position.z = rm.userData._baseZ - 0.24;
            }
          } else {
            const rm = ud.cannonRecoilMeshes[idx0 % ud.cannonRecoilMeshes.length];
            rm.userData._recoil = 0.22;
            rm.position.z = rm.userData._baseZ - 0.22;
          }
        }
        if (ud.cannonMuzzleFlashes && ud.cannonMuzzleFlashes.length > 0) {
          if (isTwinSim) {
            for (let fi = 0; fi < ud.cannonMuzzleFlashes.length; fi++) {
              ud.cannonMuzzleFlashes[fi].userData._flashT = 0.055;
              ud.cannonMuzzleFlashes[fi].visible = true;
            }
          } else {
            const fm = ud.cannonMuzzleFlashes[idx0 % ud.cannonMuzzleFlashes.length];
            fm.userData._flashT = 0.055;
            fm.visible = true;
          }
        }
        if (isTwinSim && plane.ammoCannon > 1) plane.ammoCannon--;
      } else {
        ox = plane.gx + this._tmpFwd.x * 8.6;
        oy = plane.gy + this._tmpFwd.y * 8.6 - 0.4;
        oz = plane.gz + this._tmpFwd.z * 8.6;
      }
    }
    // RADAR-TRACKED AUTO-LEAD AIMING (makes aircraft MGs & 360° turrets actually deadly against tracked players, jets & drones!)
    const cannonSpd = (plane.spec && plane.spec.cannonMuzzleVel) || 920;
    const cannonGrav = (plane.spec && plane.spec.cannonRail) ? 4.2 : 9.81;
    const radarLead = this.computeRadarLeadDir ? this.computeRadarLeadDir(ox, oy, oz, cannonSpd, cannonGrav, 1650) : null;
    if (radarLead) {
      const alignDot = aimX * radarLead.dx + aimY * radarLead.dy + aimZ * radarLead.dz;
      const isFull360Turret = !!(firedFromTurret && (plane.id === "an225_mil" || plane.fortressSpec));
      // Full 360° turrets lock onto radar lead; forward fixed guns use subtle ~4.4° convergence so deflection shooting feels earned!
      if (isFull360Turret || alignDot > 0.997) {
        aimX = radarLead.dx; aimY = radarLead.dy; aimZ = radarLead.dz;
      }
    }
    const spread = radarLead ? 0.005 : 0.011;
    const dx = aimX + (Math.random() - 0.5) * spread;
    const dy = aimY + (Math.random() - 0.5) * spread;
    const dz = aimZ + (Math.random() - 0.5) * spread;
    const dl = Math.hypot(dx, dy, dz) || 1;
    const rx = dx / dl, ry = dy / dl, rz = dz / dl;

    let bestT = 1550;
    const airHit = this.checkAirTargetRayHit(ox, oy, oz, rx, ry, rz, bestT, 5.5, cal, cal * (isTwinSim ? 1.15 : 0.78), game, false);
    let hitRemote = null;
    if (airHit) {
      bestT = airHit.t;
      if (airHit.kind === "remote_plane") hitRemote = { rp: airHit.rp, lx: 0, ly: 0, lz: 0, part: "hull", nx: 0, ny: 1, nz: 0 };
    } else if (game && game._raycastRemotePlayersOBB) {
      const obb = game._raycastRemotePlayersOBB(ox, oy, oz, rx, ry, rz, bestT);
      if (obb) { bestT = obb.t; hitRemote = obb; }
    }
    // Check direct Savanna Mecha hit (Deals real Titan damage!)
    const mHit = (game && game.savannaMechas) ? game.savannaMechas.checkProjectileHit(ox, oy, oz, rx, ry, rz, bestT, cal, game.particles, game.audio, game) : null;
    if (mHit) { bestT = mHit.t; hitRemote = null; }
    // Check direct Bastion-140 Fortress Installation / Patrol Drone hit!
    const fHit = (game && game.aiFortress) ? game.aiFortress.checkProjectileHit(ox, oy, oz, rx, ry, rz, bestT, cal * (isTwinSim ? 2.0 : 1.45), cal, game) : null;
    if (fHit) { bestT = fHit.t; hitRemote = null; }
    // Check ground targets & on-foot remote players
    if (game && game._raycastGroundCombatTargets) {
      const gHitPl = game._raycastGroundCombatTargets(ox, oy, oz, rx, ry, rz, Math.min(bestT, 1200), cal, cal * (isTwinSim ? 1.9 : 1.4), "Aircraft Cannon");
      if (gHitPl && gHitPl.t < bestT) { bestT = gHitPl.t; hitRemote = null; }
    }

    if (this.world && this.world.raycastBuildingColliders) {
      const wHitPl = this.world.raycastBuildingColliders(ox, oy, oz, rx, ry, rz, bestT);
      if (wHitPl && wHitPl.t < bestT) { bestT = wHitPl.t; hitRemote = null; }
    }
    if (!airHit && !hitRemote && !mHit) {
      const steps = oy > 140 ? 10 : 14;
      for (let s = 1; s <= steps; s++) {
        const tS = (s / steps) * bestT;
        const tofS = tS / cannonSpd;
        const dropY = 0.5 * cannonGrav * tofS * tofS;
        const px = ox + rx * tS, py = oy + ry * tS - dropY, pz = oz + rz * tS;
        if (py <= this.world.getTerrainInfo(px, pz, false).height) { bestT = tS; break; }
      }
    }
    const finalTof = bestT / cannonSpd;
    const finalDrop = 0.5 * cannonGrav * finalTof * finalTof;
    const hx = ox + rx * bestT, hy = oy + ry * bestT - finalDrop, hz = oz + rz * bestT;

    const tracerCol = (plane.spec && plane.spec.cannonTracerColor) || 0xffc83d;
    const isRail = !!(plane.spec && plane.spec.cannonRail);
    if (game) {
      if (game._spawnTracerBeam) {
        game._spawnTracerBeam(ox, oy, oz, hx, hy, hz, tracerCol, isRail ? 0.16 : 0.13);
        if (secondOx !== null) {
          game._spawnTracerBeam(secondOx, secondOy, secondOz, hx + (secondOx - ox) * 0.12, hy, hz + (secondOz - oz) * 0.12, tracerCol, isRail ? 0.16 : 0.13);
        }
      }
      if (game.particles) {
        game.particles.emitRGB(ox, oy, oz, (plane.vx || 0) + rx * 14, (plane.vy || 0) + ry * 14, (plane.vz || 0) + rz * 14, 1.0, isRail ? 0.55 : 0.85, isRail ? 0.18 : 0.35, 0.14, 0.0, 0.95);
        if (secondOx !== null) {
          game.particles.emitRGB(secondOx, secondOy, secondOz, (plane.vx || 0) + rx * 14, (plane.vy || 0) + ry * 14, (plane.vz || 0) + rz * 14, 1.0, isRail ? 0.55 : 0.85, isRail ? 0.18 : 0.35, 0.14, 0.0, 0.95);
        }
      }
      if (game.audio) {
        if (game.audio.playPlaneCannon) {
          game.audio.playPlaneCannon(cal, game.planeCamMode === 1, 0, 1.0, isRail);
        } else if (cal >= 25 && game.audio.playShilka23mm) game.audio.playShilka23mm();
        else if (game.audio.playKPVTShot) game.audio.playKPVTShot(cal);
      }
      const hitGround = !airHit && !mHit && bestT < 1500;
      const nowBurstMs = performance.now();
      const doHeavyImpact = hitGround && (nowBurstMs - (this._lastCannonBurstMs || 0) > 95);
      // Direct mid-air ray check against Anomaly-09 Plakuchiy so strafing runs hit reliably even without ground impact!
      const plk = KK._activePlakuchiy;
      let hitPlkDirect = false;
      if (!airHit && plk && plk.alive && plk.mesh && plk.mesh.visible) {
        const vx = plk.gx - ox, vy = (plk.gy + 1.65) - oy, vz = plk.gz - oz;
        const proj = vx * rx + vy * ry + vz * rz;
        if (proj > 4 && proj < bestT + 5) {
          const pxH = ox + rx * proj, pyH = oy + ry * proj, pzH = oz + rz * proj;
          if (Math.hypot(pxH - plk.gx, pzH - plk.gz) < 2.2 && pyH >= plk.gy - 0.3 && pyH <= plk.gy + 3.8) {
            const resP = plk.damage(Math.max(24, cal * 2.5), { x: pxH, y: pyH, z: pzH }, game);
            hitPlkDirect = true;
            if (game.showCombatHitmarker) {
              game.showCombatHitmarker((resP && resP.zone !== "BODY") ? "crit" : "pen", `PLAKUCHIY (${(resP && resP.zone) || "HIT"})!`);
            }
          }
        }
      }
      if (!hitPlkDirect && hitGround && game.cryptids && game.cryptids.applyBulletHit) {
        const cRes = game.cryptids.applyBulletHit(hx, hy, hz, game.audio, true, cal);
        if (cRes && cRes.hit && game.showCombatHitmarker) {
          game.showCombatHitmarker(cRes.staggered ? "crit" : "pen", cRes.kind === "godzilla" ? (cRes.staggered ? "KAIJU STAGGERED!" : "GODZILLA HIT!") : "CRYPTID HIT!");
        }
      }
      if (doHeavyImpact) {
        this._lastCannonBurstMs = nowBurstMs;
        if (game.townNpcs && game.townNpcs.applyExplosionBlast) {
          game.townNpcs.applyExplosionBlast(hx, hy, hz, cal >= 25 ? 10.5 : 6.5, 0.85, game.audio, game.particles, game.ui, game, `${plane.spec.name} Cannon`);
        }
        if (game._damageMilitiaPatrolsAt) {
          game._damageMilitiaPatrolsAt(hx, hy, hz, 8.5, 55);
        }
        if (game._applyTreeBallistics) {
          game._applyTreeBallistics(hx, hy, hz, cal, cal >= 25 ? 4.5 : 2.8, rx * 200, rz * 200);
        }
        if (game.particles) {
          game.particles.emitCrashBurst(hx, hy + 0.5, hz, 0.72, "rock", game.weather ? game.weather.weather : "clear");
        }
      }
      if (game.network && game.network.send) {
        const pkt = { type: "weapon_fire", x0: ox, y0: oy, z0: oz, x1: hx, y1: hy, z1: hz, cal: cal };
        if (hitRemote && hitRemote.rp) {
          pkt.hp = hitRemote.rp.peerId;
          pkt.hlx = hitRemote.lx; pkt.hly = hitRemote.ly; pkt.hlz = hitRemote.lz;
          pkt.hpart = hitRemote.part; pkt.hnx = hitRemote.nx; pkt.hny = hitRemote.ny; pkt.hnz = hitRemote.nz;
        }
        game.network.send(pkt);
      }
    }
  },

  fireOrdnance(plane, game) {
    if (!plane) return;
    const isMil = !!(plane.spec.military || plane.id === "an225_mil" || plane.fortressSpec);
    if (!isMil) return;
    if (plane.ordnanceCd > 0) return;
    if (plane.modules && plane.modules.guns && plane.modules.guns.hp <= 0) {
      plane.ordnanceCd = 0.65;
      if (game && game.ui) game.ui.toast("🚫 WEAPONS PYLONS DESTROYED! Repair at an Airstrip Hangar!", true);
      return;
    }

    const locked = this.getLockedTarget();
    let kind = "AGM";
    let isSead = false;
    if (plane.missileMode === "SEAD" || plane.weaponMode === "SEAD") { kind = "AGM"; isSead = true; }
    else if (plane.missileMode === "AAM") kind = "AAM";
    else if (plane.missileMode === "AGM") kind = "AGM";
    else {
      if (locked && locked.kind === "AIR" && plane.ammoAAM > 0) kind = "AAM";
      else if (locked && (locked.kind === "GND" || locked.kind === "SURF" || locked.kind === "KAIJU") && plane.ammoAGM > 0) kind = "AGM";
      else if (plane.ammoAGM > 0) kind = "AGM";
      else kind = "AAM";
    }

    let firedSt = null;
    if (isSead) {
      if ((plane.ammoSead || 0) <= 0) {
        plane.ordnanceCd = 0.4;
        if (game && game.ui) game.ui.toast(`${plane.spec.seadName || "SEAD ARM"} empty! Rearm at Hangar.`, true);
        return;
      }
      plane.ammoSead--;
    } else if (kind === "AAM") {
      if (plane.ammoAAM <= 0) {
        plane.ordnanceCd = 0.4;
        if (game && game.ui) game.ui.toast(`${plane.spec.aamName || "AAM"} empty! Switch mode [1/2/3] or rearm at Hangar.`, true);
        return;
      }
      if (KK.PlaneHardpoints && Array.isArray(plane.hardpoints)) {
        firedSt = KK.PlaneHardpoints.consumeOrdnance(plane, "AAM");
      } else {
        plane.ammoAAM--;
      }
    } else {
      if (plane.ammoAGM <= 0) {
        plane.ordnanceCd = 0.4;
        if (game && game.ui) game.ui.toast(`${plane.spec.agmName || "AGM"} empty! Switch mode [1/2/3] or rearm at Hangar.`, true);
        return;
      }
      if (KK.PlaneHardpoints && Array.isArray(plane.hardpoints)) {
        firedSt = KK.PlaneHardpoints.consumeOrdnance(plane, "AGM");
      } else {
        plane.ammoAGM--;
      }
    }
    plane.ammoOrdnance = plane.ammoAAM + plane.ammoAGM;
    plane.ordnanceCd = isSead ? 0.65 : 0.85;
    if (game && game.progression) game.progression.unlock("air_strike");

    this._tmpFwd.set(0, 0, 1).applyQuaternion(plane.quat).normalize();
    this._tmpRight.set(1, 0, 0).applyQuaternion(plane.quat).normalize();
    const lx = firedSt ? firedSt.pos[0] : ((plane.ammoOrdnance % 2 === 0 ? 1 : -1) * 3.4);
    const ly = firedSt ? (firedSt.pos[1] - 0.35) : -0.85;
    const lz = firedSt ? (firedSt.pos[2] + 1.2) : 2.5;
    const ox = plane.gx + this._tmpRight.x * lx + this._tmpFwd.x * lz;
    const oy = plane.gy + this._tmpRight.y * lx + this._tmpFwd.y * lz + ly;
    const oz = plane.gz + this._tmpRight.z * lx + this._tmpFwd.z * lz;
    const initSpd = Math.max(isSead ? 260 : 195, plane.speedMs + (isSead ? 140 : 95));
    const vx = this._tmpFwd.x * initSpd, vy = this._tmpFwd.y * initSpd, vz = this._tmpFwd.z * initSpd;

    let guideTarget = (locked && (locked.kind === "KAIJU" || (kind === "AAM" && locked.kind === "AIR") || (kind === "AGM" && (locked.kind === "GND" || locked.kind === "SURF")))) ? locked : null;
    if (!guideTarget && kind === "AAM" && Array.isArray(this.radarTargets)) {
      let bestDot = 0.70;
      for (let i = 0; i < this.radarTargets.length; i++) {
        const t = this.radarTargets[i];
        if (!t || t.kind !== "AIR" || t.isGhost) continue;
        const dx = t.gx - ox, dy = t.gy - oy, dz = t.gz - oz;
        const dl = Math.hypot(dx, dy, dz) || 1;
        const dot = (dx * this._tmpFwd.x + dy * this._tmpFwd.y + dz * this._tmpFwd.z) / dl;
        if (dot > bestDot) { bestDot = dot; guideTarget = t; }
      }
    }
    if (isSead && game && game.datalink && game.datalink.findBestSeadEmitter) {
      const em = game.datalink.findBestSeadEmitter(plane.gx, plane.gy, plane.gz, game);
      if (em) guideTarget = em;
    }
    this._spawnGuidedMissile(ox, oy, oz, vx, vy, vz, kind, guideTarget, true, game);
    const lastM = this.activeMissiles[this.activeMissiles.length - 1];
    if (isSead && lastM) {
      lastM.isSeadArm = true;
      lastM.maxSpd = 780;
      lastM.turnRate = 4.9;
      lastM.life = 20.0;
      if (game && game.ui && guideTarget) {
        game.ui.toast(`⚡ MAGNUM! ${plane.spec.seadName || "SEAD ARM"} HOMING ON ${guideTarget.name || "RADAR EMITTER"}!`, false);
      }
    }

    if (game && game.audio && game.audio.playMissileLaunch) game.audio.playMissileLaunch(kind === "AAM");
    if (game && game.network && game.network.send) {
      game.network.send({
        type: "rocket_fire", x: +ox.toFixed(1), y: +oy.toFixed(1), z: +oz.toFixed(1),
        vx: +vx.toFixed(1), vy: +vy.toFixed(1), vz: +vz.toFixed(1), kind,
        tgtPeer: (guideTarget && guideTarget.peerId) ? guideTarget.peerId : null
      });
    }
  },

  spawnRemoteMissile(msg, game) {
    const kind = msg.kind === "AAM" ? "AAM" : "AGM";
    const isTargetingMe = !!(msg.tgtPeer && game && game.network && msg.tgtPeer === game.network.peerId && this.activePlane);
    const tgtObj = isTargetingMe ? { id: "__LOCAL_PLANE__", source: "local_plane", ref: this.activePlane } : null;
    this._spawnGuidedMissile(msg.x || 0, msg.y || 20, msg.z || 0, msg.vx || 0, msg.vy || 0, msg.vz || 0, kind, tgtObj, false, game);
    if (game && game.audio && game.audio.playMissileLaunch) {
      const lp = this.activePlane ? this.activePlane : (game.vehicle ? { gx: game.vehicle.pos.x, gz: game.vehicle.pos.z } : null);
      if (lp && Math.hypot((msg.x || 0) - lp.gx, (msg.z || 0) - lp.gz) < 1200) game.audio.playMissileLaunch(kind === "AAM");
    }
  },

  _spawnGuidedMissile(x, y, z, vx, vy, vz, kind, targetObj, fromLocal, game) {
    const isAam = (kind === "AAM");
    if (!this._missilePool) this._missilePool = { AAM: [], AGM: [] };
    const pool = isAam ? this._missilePool.AAM : this._missilePool.AGM;
    let grp = pool.length > 0 ? pool.pop() : null;
    if (!grp) {
      const pa = this._getSharedProjectileAssets();
      grp = new THREE.Group();
      const body = new THREE.Mesh(isAam ? pa.aamBodyGeo : pa.agmBodyGeo, isAam ? pa.aamBodyMat : pa.agmBodyMat);
      body.rotation.x = Math.PI * 0.5; grp.add(body);
      const flame = new THREE.Mesh(isAam ? pa.aamFlameGeo : pa.agmFlameGeo, isAam ? pa.aamFlameMat : pa.agmFlameMat);
      flame.rotation.x = -Math.PI * 0.5; flame.position.z = -2.3; grp.add(flame);
      this.scene.add(grp);
    } else {
      grp.visible = true;
    }
    this.world.toLocal(x, y, z, grp.position);

    const initSpdMag = Math.hypot(vx, vy, vz);
    const maxSpd = Math.max(isAam ? 540 : 420, initSpdMag + (isAam ? 360 : 220));
    this.activeMissiles.push({
      mesh: grp, kind,
      gx: x, gy: y, gz: z,
      ox: x, oy: y, oz: z,
      vx, vy, vz,
      maxSpd,
      turnRate: isAam ? 5.2 : 3.6,
      targetId: targetObj ? targetObj.id : null,
      targetRef: targetObj || null,
      fromLocal,
      fromPlayer: !!fromLocal,
      life: isAam ? 15.5 : 14.0,
      smokeCd: 0,
      spoofedByFlare: false
    });
  },

  _updateGuidedMissiles(dt, game) {
    for (let i = this.activeMissiles.length - 1; i >= 0; i--) {
      const m = this.activeMissiles[i];
      m.age = (m.age || 0) + dt;
      m.life -= dt;
      const curSpd = Math.hypot(m.vx, m.vy, m.vz) || 1;
      const newSpd = Math.min(m.maxSpd, curSpd + 190 * dt);
      let dirX = m.vx / curSpd, dirY = m.vy / curSpd, dirZ = m.vz / curSpd;

      let tx = null, ty = null, tz = null, tgtValid = false;
      if (m.targetRef && !m.spoofedByFlare) {
        const ref = m.targetRef.ref;
        if (m.targetRef.source === "patrol_jet" && ref && !ref.dead) {
          tx = ref.gx; ty = ref.gy; tz = ref.gz; tgtValid = true;
        } else if (m.targetRef.source === "local_plane" && this.activePlane && !this.activePlane.brokenUp) {
          const _engBack = -(this.activePlane.spec ? (this.activePlane.spec.length || 14) * 0.34 : 4.5); this._tmpFwd.set(0, 0, 1).applyQuaternion(this.activePlane.quat); tx = this.activePlane.gx + this._tmpFwd.x * _engBack; ty = this.activePlane.gy + this._tmpFwd.y * _engBack; tz = this.activePlane.gz + this._tmpFwd.z * _engBack; tgtValid = true;
        } else if (m.targetRef.source === "remote_plane" && ref && ref.plane) {
          tx = ref.plane.x; ty = ref.plane.y; tz = ref.plane.z; tgtValid = true;
        } else if (m.targetRef.source === "remote_veh" && ref && !ref.onFoot) {
          tx = ref.gx; ty = (ref.gy || 0) + 1.5; tz = ref.gz; tgtValid = true;
        } else if (m.targetRef.source === "mecha" && ref && ref.root && ref.root.visible) {
          tx = ref.gx; ty = (ref._rootY || 0) + 36.0; tz = ref.gz; tgtValid = true;
        } else if (m.targetRef.source === "cryptid" && ref && !ref.dead && (ref.hp === undefined || ref.hp > 0)) {
          tx = ref.x !== undefined ? ref.x : (ref.gx || 0);
          tz = ref.z !== undefined ? ref.z : (ref.gz || 0);
          const yAimOff = (ref.kind === "godzilla") ? 32.0 : (ref.kind === "sandworm" ? 8.0 : 4.5);
          ty = (ref.gy !== undefined ? ref.gy : (ref.y !== undefined ? ref.y : this.world.getTerrainInfo(tx, tz, false).height)) + yAimOff;
          tgtValid = true;
        } else if (m.targetRef.source === "ocean_cryptid" && ref && ref.state !== "dormant" && ref.mesh && ref.mesh.visible) {
          const seaL0 = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
          tx = ref.gx || 0;
          tz = ref.gz || 0;
          ty = seaL0 + (m.targetRef.id === "sea:yamato" ? 16.0 : 5.0);
          tgtValid = true;
        } else if (m.targetRef.source === "police" && ref && !ref.dead) {
          tx = ref.gx || 0;
          tz = ref.gz || 0;
          ty = (ref.gy !== undefined ? ref.gy : this.world.getTerrainInfo(tx, tz, false).height) + 1.5;
          tgtValid = true;
        } else if ((m.targetRef.source === "fortress_inst" || m.targetRef.source === "fortress_drone" || m.targetRef.source === "fortress_interceptor" || m.targetRef.source === "fortress_kamikaze" || m.targetRef.source === "fortress_repair_drone") && ref && !ref.dead) {
          tx = ref.gx || 0;
          ty = (ref.gy || 0) + (m.targetRef.source === "fortress_inst" ? 3.0 : 0);
          tz = ref.gz || 0;
          tgtValid = true;
        } else if ((m.targetRef.source === "enemy_boat" || m.targetRef.source === "spawned_boat" || m.targetRef.source === "remote_boat") && ref && !ref.sunk && !ref.dead && (ref.hp === undefined || ref.hp > 0)) {
          const seaL0 = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
          tx = ref.gx !== undefined ? ref.gx : (ref.x || 0);
          tz = ref.gz !== undefined ? ref.gz : (ref.z || 0);
          ty = seaL0 + ((ref.spec && ref.spec.length > 60) ? 9.5 : 4.0);
          tgtValid = true;
        }
      }

      // S-400 Radar-Guided SAMs lose lock if player dives below 115m AGL radar horizon!
      if (m._radarGuided && !m.spoofedByFlare && m.targetRef && m.targetRef.source === "local_plane" && this.activePlane && this.activePlane.agl < 115) {
        m.spoofedByFlare = true;
        m.targetRef = null;
        tgtValid = false;
      }

      if (m.kind === "AAM" && this.activeFlares.length > 0 && !m.spoofedByFlare && m.life < 16.8) {
        const ecmMod = (this.activePlane && this.activePlane.modules && this.activePlane.modules.ecmPod) ? this.activePlane.modules.ecmPod : null;
        const flareSpoofR = (ecmMod && ecmMod.hp < 40) ? 45 : (ecmMod && ecmMod.hp > 70 ? 125 : 95);
        // S-400 radar-guided missiles ignore straight-line IR flares — player must NOTCH (fly ~90 deg perpendicular) while popping chaff/flares!
        let canDecoy = true;
        if (m._radarGuided && this.activePlane) {
          this._tmpFwd.set(0, 0, 1).applyQuaternion(this.activePlane.quat);
          const mdx = m.gx - this.activePlane.gx, mdy = m.gy - this.activePlane.gy, mdz = m.gz - this.activePlane.gz;
          const mdl = Math.hypot(mdx, mdy, mdz) || 1;
          const aspect = Math.abs((this._tmpFwd.x * mdx + this._tmpFwd.y * mdy + this._tmpFwd.z * mdz) / mdl);
          canDecoy = (aspect < 0.42);
        }
        if (canDecoy) {
          for (let f = 0; f < this.activeFlares.length; f++) {
            const fl = this.activeFlares[f];
            if (Math.hypot(fl.gx - m.gx, fl.gy - m.gy, fl.gz - m.gz) < flareSpoofR) {
              m.spoofedByFlare = true;
              m.targetRef = null;
              tx = fl.gx; ty = fl.gy; tz = fl.gz; tgtValid = true;
              break;
            }
          }
        }
      }

      if (m.kind === "BOMB") {
        m.age = (m.age || 0) + dt;
        const swayVel = (m.swayAmp || 0) * Math.sin(m.age * (m.swayFreq || 2.8) + (m.swayPhase || 0));
        const svx = m.vx + (m.swayRx || 0) * swayVel;
        const svz = m.vz + (m.swayRz || 0) * swayVel;
        m.gx += svx * dt; m.gy += (m.vy - 0.5 * 19.62 * dt) * dt; m.gz += svz * dt;
        m.vy -= 19.62 * dt;
        // Subtle aerodynamic drag + fin wobble during descent
        const dragB = Math.max(0.85, 1.0 - 0.018 * dt);
        m.vx *= dragB; m.vz *= dragB;
        this.world.toLocal(m.gx, m.gy, m.gz, m.mesh.position);
        m.mesh.lookAt(m.mesh.position.x + svx, m.mesh.position.y + m.vy, m.mesh.position.z + svz);
      } else if (m.kind === "ROCKET") {
        m.gx += m.vx * dt; m.gy += (m.vy - 0.5 * 4.5 * dt) * dt; m.gz += m.vz * dt;
        m.vy -= 4.5 * dt;
        this.world.toLocal(m.gx, m.gy, m.gz, m.mesh.position);
        m.mesh.lookAt(m.mesh.position.x + m.vx, m.mesh.position.y + m.vy, m.mesh.position.z + m.vz);
      } else {
        if (tgtValid && tx !== null) {
          // Proportional Navigation (PN) lead-intercept so AAMs lead crossing targets instead of tail-chasing!
          const distNow = Math.hypot(tx - m.gx, ty - m.gy, tz - m.gz) || 1;
          const tLead = Math.min(2.2, distNow / Math.max(120, newSpd));
          const refObj = m.targetRef && m.targetRef.ref;
          const tvx = (refObj && refObj.vx) || 0, tvy = (refObj && refObj.vy) || 0, tvz = (refObj && refObj.vz) || 0;
          const toX = (tx + tvx * tLead * 0.72) - m.gx;
          const toY = (ty + tvy * tLead * 0.72) - m.gy;
          const toZ = (tz + tvz * tLead * 0.72) - m.gz;
          const dist = Math.hypot(toX, toY, toZ) || 1;
          const steer = Math.min(1, m.turnRate * dt);
          dirX += (toX / dist - dirX) * steer;
          dirY += (toY / dist - dirY) * steer;
          dirZ += (toZ / dist - dirZ) * steer;
          const nl = Math.hypot(dirX, dirY, dirZ) || 1;
          dirX /= nl; dirY /= nl; dirZ /= nl;
        } else if (m.kind === "AGM") {
          dirY -= 0.045 * dt;
        }
        const prevGx = m.gx, prevGy = m.gy, prevGz = m.gz;
        m.vx = dirX * newSpd; m.vy = dirY * newSpd; m.vz = dirZ * newSpd;
        m.gx += m.vx * dt; m.gy += m.vy * dt; m.gz += m.vz * dt;
        m._prevGx = prevGx; m._prevGy = prevGy; m._prevGz = prevGz;
        this.world.toLocal(m.gx, m.gy, m.gz, m.mesh.position);
        m.mesh.lookAt(m.mesh.position.x + m.vx, m.mesh.position.y + m.vy, m.mesh.position.z + m.vz);
      }

      m.smokeCd -= dt;
      if (m.smokeCd <= 0 && m.kind !== "BOMB" && game && game.particles) {
        m.smokeCd = 0.024;
        game.particles.emitRGB(m.gx, m.gy, m.gz, 0, 0.4, 0, 0.94, 0.96, 1.0, 1.35, 0.0, 1.8);
      }

      const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
      const thM = this.world.getTerrainInfo(m.gx, m.gz, false).height;
      const gh = Math.max(seaL, thM);
      let detonated = (m.gy <= gh + 0.4 || m.life <= 0);
      let directTarget = null;
      if (!detonated && tgtValid && tx !== null) {
        const prox = (m.targetRef && (m.targetRef.kind === "KAIJU" || m.targetRef.source === "ocean_cryptid"))
          ? 32.0
          : ((m.targetRef && m.targetRef.kind === "SURF")
            ? 22.0
            : ((m.targetRef && m.targetRef.source === "mecha") ? 22.0 : (m.kind === "AAM" ? 18.0 : 12.5)));
        let minDist = Math.hypot(tx - m.gx, ty - m.gy, tz - m.gz);
        if (minDist >= prox && m._prevGx !== undefined) {
          const sx = m.gx - m._prevGx, sy = m.gy - m._prevGy, sz = m.gz - m._prevGz;
          const sLenSq = sx * sx + sy * sy + sz * sz;
          if (sLenSq > 0.01) {
            const tSeg = Math.max(0, Math.min(1, ((tx - m._prevGx) * sx + (ty - m._prevGy) * sy + (tz - m._prevGz) * sz) / sLenSq));
            const cx = m._prevGx + sx * tSeg, cy = m._prevGy + sy * tSeg, cz = m._prevGz + sz * tSeg;
            minDist = Math.hypot(tx - cx, ty - cy, tz - cz);
          }
        }
        if (minDist < prox) {
          detonated = true;
          directTarget = m.targetRef;
        }
      }
      if (!detonated && m.fromLocal && game && game.boats && game.boats.raycastBoatHit && (m.kind === "BOMB" || m.kind === "AGM" || m.kind === "ROCKET")) {
        const stepLen = Math.hypot(m.vx * dt, m.vy * dt, m.vz * dt);
        if (stepLen > 0.1) {
          const oxB = m.gx - m.vx * dt, oyB = m.gy - m.vy * dt, ozB = m.gz - m.vz * dt;
          const bHit = game.boats.raycastBoatHit(oxB, oyB, ozB, (m.vx * dt) / stepLen, (m.vy * dt) / stepLen, (m.vz * dt) / stepLen, stepLen + 2.0, {
            caliberMm: m.kind === "BOMB" ? 406 : (m.kind === "AGM" ? 203 : 80),
            shellType: "HE",
            dmg: m.kind === "BOMB" ? 780 : (m.kind === "AGM" ? 460 : 140),
            source: m.kind === "BOMB" ? "AIR-DROPPED BOMB" : (m.kind === "AGM" ? "ANTI-SHIP AGM" : "AIR ROCKET"),
            game
          });
          if (bHit && bHit.hit) {
            m.gx = bHit.x; m.gy = bHit.y; m.gz = bHit.z;
            detonated = true;
            if (game.showCombatHitmarker) game.showCombatHitmarker(bHit.isKill ? "kill" : "crit", bHit.isKill ? "WARSHIP SUNK!" : `${m.kind} DIRECT HIT!`);
          }
        }
      }

      const wallGrace = m._fortressSam ? 0.45 : 0.10;
      if (!detonated && m._prevGx !== undefined && (m.age || 0) > wallGrace && this.world && this.world.raycastBuildingColliders) {
        const mdx = m.gx - m._prevGx, mdy = m.gy - m._prevGy, mdz = m.gz - m._prevGz;
        const mStep = Math.hypot(mdx, mdy, mdz);
        if (mStep > 0.05) {
          const wHitM = this.world.raycastBuildingColliders(m._prevGx, m._prevGy, m._prevGz, mdx / mStep, mdy / mStep, mdz / mStep, mStep + 0.6);
          if (wHitM) {
            m.gx = wHitM.x; m.gy = wHitM.y; m.gz = wHitM.z;
            detonated = true;
          }
        }
      }

      if (detonated) {
        const hitY = Math.max(gh + 0.5, m.gy);
        const hitWaterM = (thM <= seaL + 0.3 && m.gy <= seaL + 2.5);
        const heavySalvo = (this.activeMissiles.length > 6 || !!KK.LOW_END_LOD);
        const blastScale = m.kind === "BOMB" ? (heavySalvo ? 5.2 : 7.8) : (m.kind === "AGM" ? 4.8 : (m.kind === "ROCKET" ? 2.6 : 3.6));
        if (game && game.particles) {
          if (hitWaterM) {
            game.particles.emitWaterSplash(m.gx, seaL + 1.0, m.gz, m.kind === "BOMB" ? (heavySalvo ? 8.5 : 13.0) : (m.kind === "AGM" ? 7.5 : 4.0));
          } else {
            game.particles.emitCrashBurst(m.gx, hitY, m.gz, blastScale, "rock", game.weather ? game.weather.weather : "clear");
          }
        }
        if (game && game.audio && game.audio.playArtilleryExplosion) {
          game.audio.playArtilleryExplosion(m.kind === "BOMB" ? 1.15 : (m.kind === "AGM" ? 0.85 : 0.65));
        }
        if (!hitWaterM && m.gy <= thM + 4.0 && this.world && this.world.addCrater && (m.kind === "BOMB" || m.kind === "AGM" || m.kind === "ROCKET")) {
          const nowCrMs = (typeof performance !== "undefined" ? performance.now() : Date.now());
          const allowCrater = (m.kind !== "BOMB") || ((nowCrMs - (this._lastBombCraterMs || 0)) >= (KK.LOW_END_LOD ? 280 : 160));
          if (allowCrater) {
            if (m.kind === "BOMB") this._lastBombCraterMs = nowCrMs;
            const crR = m.kind === "BOMB" ? 13.5 : (m.kind === "AGM" ? 7.5 : 4.0);
            const crD = m.kind === "BOMB" ? 3.4  : (m.kind === "AGM" ? 2.0 : 1.1);
            if (this.world.addCrater(m.gx, m.gz, crR, crD) && m.fromLocal && game && game.network && game.network.send) {
              game.network.send({ type: "crater_add", x: m.gx, z: m.gz, r: crR, d: crD });
            }
          }
        }
        if (m.fromLocal && game) {
          if (game.boats && game.boats.applyNavalExplosionAt && (m.kind === "BOMB" || m.kind === "AGM" || m.kind === "ROCKET")) {
            const nRad = m.kind === "BOMB" ? 48.0 : (m.kind === "AGM" ? 34.0 : 16.0);
            const nDmg = m.kind === "BOMB" ? 680  : (m.kind === "AGM" ? 440  : 140);
            game.boats.applyNavalExplosionAt(m.gx, hitY, m.gz, nRad, nDmg, {
              source: m.kind === "BOMB" ? "AIR-DROPPED BOMB" : (m.kind === "AGM" ? "ANTI-SHIP AGM" : "AIR ROCKET"),
              game
            });
          }
          if (m.kind === "BOMB" || m.kind === "ROCKET") {
            const rad = m.kind === "BOMB" ? 40.0 : 14.0;
            const dmg = m.kind === "BOMB" ? 700 : 140;
            if (game.aiFortress && game.aiFortress.applyExplosionAt) game.aiFortress.applyExplosionAt(m.gx, hitY, m.gz, rad, dmg, game);
            if (game.oceanCryptids && game.oceanCryptids.applyWeaponHit) {
              const ocH = game.oceanCryptids.applyWeaponHit(m.gx, hitY, m.gz, dmg * 0.45, m.gx, m.gz, null, game.audio, game.ui, game.network);
              if (ocH && ocH.hit) this.showCritBanner(`💥 ${m.kind} DIRECT HIT`, "crit", `${ocH.name || "TARGET"} STRUCK`);
            }
          }
          if (directTarget && directTarget.source === "patrol_jet") {
            this._destroyPatrolJet(directTarget.ref, game, m.kind === "AAM" ? "AAM SEEKER" : "AGM");
          } else if (directTarget && directTarget.source === "fortress_interceptor" && directTarget.ref) {
            if (game.aiFortress && game.aiFortress.damageInterceptor) {
              game.aiFortress.damageInterceptor(directTarget.ref, m.kind === "AAM" ? 155 : 210, game);
            }
          } else if (directTarget && directTarget.source === "fortress_drone" && directTarget.ref) {
            if (game.aiFortress && game.aiFortress.damageTarget && directTarget.ref.id) {
              game.aiFortress.damageTarget(directTarget.ref.id, 9999, game, false);
            } else if (game.aiFortress && game.aiFortress.applyExplosionAt) {
              game.aiFortress.applyExplosionAt(m.gx, hitY, m.gz, 20.0, 9999, game);
            } else {
              directTarget.ref.hp = 0;
              game.money = (game.money || 0) + 12000;
              if (game.progression && game.progression.addXp) game.progression.addXp(320, "Destroyed UCAV Drone");
              if (game.showCombatHitmarker) game.showCombatHitmarker("kill", "DRONE SPLASHED!");
              this.showCritBanner("💥 TARGET DESTROYED", "kill", "UCAV DRONE  •  +$12,000  •  +320 XP");
            }
          } else if (directTarget && directTarget.source === "fortress_kamikaze" && directTarget.ref) {
            const km = directTarget.ref;
            if (!km.dead) {
              km.hp = 0;
              km.dead = true;
              game.money = (game.money || 0) + 4500;
              if (game.progression && game.progression.addXp) game.progression.addXp(160, "Intercepted Geran-140 Kamikaze Drone");
              if (game.showCombatHitmarker) game.showCombatHitmarker("kill", "KAMIKAZE DRONE SPLASHED!");
              this.showCritBanner("💥 INTERCEPTED", "kill", "GERAN-140 KAMIKAZE  •  +$4,500  •  +160 XP");
            }
          } else if (directTarget && directTarget.source === "fortress_repair_drone" && directTarget.ref) {
            const rd = directTarget.ref;
            if (!rd.dead) {
              rd.hp = 0;
              rd.dead = true;
              game.money = (game.money || 0) + 3500;
              if (game.progression && game.progression.addXp) game.progression.addXp(140, "Destroyed Bastion Repair Drone");
              if (game.showCombatHitmarker) game.showCombatHitmarker("kill", "REPAIR DRONE DESTROYED!");
              this.showCritBanner("💥 TARGET DESTROYED", "kill", "BASTION REPAIR DRONE  •  +$3,500  •  +140 XP");
            }
          } else if (directTarget && directTarget.source === "local_spawned_plane" && directTarget.ref) {
            this.damageLocalPlane(directTarget.ref, 85, m.kind === "AAM" ? "MANPADS / AAM" : "AGM", game);
            if (game.showCombatHitmarker) game.showCombatHitmarker("kill", "AIRCRAFT HIT!");
            this.showCritBanner("💥 CRITICAL HIT", "crit", "AIRCRAFT STRUCK");
          } else if (directTarget && directTarget.source === "mecha" && game.savannaMechas && game.savannaMechas.checkProjectileHit) {
            game.savannaMechas.checkProjectileHit(m.gx - dirX * 14, hitY - dirY * 14, m.gz - dirZ * 14, dirX, dirY, dirZ, 75, 152, game.particles, game.audio, game);
            if (game.showCombatHitmarker) game.showCombatHitmarker("crit", "ATGM HIT MECHA!");
          } else if (directTarget && (directTarget.source === "remote_plane" || directTarget.source === "remote_veh")) {
            if (game.showCombatHitmarker) game.showCombatHitmarker("kill", `${m.kind} DIRECT HIT!`);
            if (game.network && game.network.send) {
              game.network.send({
                type: "cannon_fire", shell: m.kind === "AGM" ? "he" : "ap", cal: m.kind === "AGM" ? 155 : 120,
                x0: m.ox, y0: m.oy, z0: m.oz, x1: m.gx, y1: hitY, z1: m.gz,
                hp: directTarget.peerId, hlx: 0, hly: 1.8, hlz: 0, hpart: "turret", hnx: 0, hny: 1, hnz: 0
              });
            }
          }
          if (game.cryptids && game.cryptids.applyCannonHit) {
            const cRes = game.cryptids.applyCannonHit(m.gx, hitY, m.gz, "he", game.audio, m.kind === "AGM" ? 155 : 120);
            if (cRes && cRes.hit) {
              if (game.showCombatHitmarker) game.showCombatHitmarker("crit", cRes.kind === "godzilla" ? (cRes.staggered ? "KAIJU STAGGERED!" : "GODZILLA DIRECT HIT!") : "CRYPTID HIT!");
              if (cRes.kind === "godzilla" && game.ui && cRes.staggered) {
                game.ui.toast("☢ AIRSTRIKE DIRECT HIT! Tetsujira staggered by missile salvo!");
              }
            }
          }
          if (game._hitOceanCryptids) game._hitOceanCryptids(m.gx, hitY, m.gz, m.kind === "AGM" ? 72 : 45);
          if (m.kind === "AGM" && game.gasStations) game.gasStations.checkProjectileHit(m.gx, hitY, m.gz, 18.0, game, false);
          if (game.townNpcs && game.townNpcs.applyExplosionBlast) {
            game.townNpcs.applyExplosionBlast(m.gx, hitY, m.gz, m.kind === "AGM" ? 26.0 : 14.0, 1.45, game.audio, game.particles, game.ui, game, m.kind === "AGM" ? "Air-to-Ground Missile" : "Air-to-Air Missile");
          }
          if (game._damageMilitiaPatrolsAt) game._damageMilitiaPatrolsAt(m.gx, hitY, m.gz, m.kind === "AGM" ? 24.0 : 14.0, 140);
          if (game.aiFortress && game.aiFortress.applyExplosionAt) {
            game.aiFortress.applyExplosionAt(m.gx, hitY, m.gz, m.kind === "AGM" ? 26.0 : 18.0, m.kind === "AGM" ? 265 : 145, game);
          }
          if (m.kind === "AGM" && game._applyIncomingOrdnanceDamage) {
            game._applyIncomingOrdnanceDamage(m.gx, hitY, m.gz, "rocket122", 155, true, m.ox, m.oy, m.oz, null);
          }
        } else if (!m.fromLocal && game && directTarget && directTarget.source === "local_plane" && this.activePlane) {
          const _engKey = (this.activePlane.modules && (this.activePlane.modules.engineL ? (Math.random() < 0.5 ? "engineL" : "engineR") : (this.activePlane.modules.engine1 ? "engine1" : "engine"))) || null; this.damageLocalPlane(m._fortressSam ? 32 : 54, m._fortressSam ? "BASTION-140 SAM MISSILE" : "INCOMING AAM", game, _engKey);
        }
        this._releaseProjectileMesh(m);
        this.activeMissiles.splice(i, 1);
      }
    }
  }
});
