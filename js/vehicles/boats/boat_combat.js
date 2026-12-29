// ============================================================================
// KRASNO-KAMENKA — NAVAL GUNNERY, FLAK AIRBURSTS & ENEMY FLEET
// Modular BoatManager prototype extension (split from legacy boats.js)
// ============================================================================
Object.assign(KK.BoatManager.prototype, {
  _spawnNavalMuzzleBlast(gx, gy, gz, dx, dy, dz, cal, particles = null) {
    if (!this._navalMuzzleFlashes) this._navalMuzzleFlashes = [];
    if (!this._muzzleGeoSphere) {
      this._muzzleGeoSphere = new THREE.SphereGeometry(1.0, 10, 8);
      this._muzzleGeoRing   = new THREE.TorusGeometry(1.0, 0.24, 6, 18);
    }
    const is406 = cal >= 380;
    const isBB  = cal >= 200;
    const baseR = is406 ? 3.8 : (isBB ? 2.8 : (cal >= 100 ? 1.4 : 0.65));

    const coreMat = new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.96, depthWrite: false });
    const core = new THREE.Mesh(this._muzzleGeoSphere, coreMat);
    core.scale.set(baseR * 1.1, baseR * 1.1, baseR * 2.2);
    this.world.toLocal(gx + dx * baseR * 0.7, gy + dy * baseR * 0.7, gz + dz * baseR * 0.7, core.position);
    core.lookAt(core.position.x + dx * 10, core.position.y + dy * 10, core.position.z + dz * 10);
    this.scene.add(core);

    const ringMat = new THREE.MeshBasicMaterial({ color: 0xff8811, transparent: true, opacity: 0.88, depthWrite: false });
    const ring = new THREE.Mesh(this._muzzleGeoRing, ringMat);
    ring.scale.set(baseR * 0.8, baseR * 0.8, baseR * 0.8);
    this.world.toLocal(gx + dx * baseR * 0.4, gy + dy * baseR * 0.4, gz + dz * baseR * 0.4, ring.position);
    ring.lookAt(ring.position.x + dx * 10, ring.position.y + dy * 10, ring.position.z + dz * 10);
    this.scene.add(ring);

    this._navalMuzzleFlashes.push({
      core, ring, coreMat, ringMat,
      age: 0, maxAge: is406 ? 0.36 : (isBB ? 0.28 : 0.16), baseR
    });

    if (particles) {
      const smokeCnt = is406 ? 7 : (isBB ? 5 : 2);
      for (let k = 0; k < smokeCnt; k++) {
        const sp = is406 ? 8.5 : 5.5;
        particles.emitRGB(
          gx + dx * (2.5 + k * 2.2) + (Math.random() - 0.5) * 2.5,
          gy + 0.6 + (Math.random() - 0.5) * 1.8,
          gz + dz * (2.5 + k * 2.2) + (Math.random() - 0.5) * 2.5,
          dx * (14 + Math.random() * 12) + (Math.random() - 0.5) * sp,
          3.2 + Math.random() * 4.5,
          dz * (14 + Math.random() * 12) + (Math.random() - 0.5) * sp,
          k < 2 ? 0.95 : 0.72, k < 2 ? 0.52 : 0.68, k < 2 ? 0.18 : 0.62,
          is406 ? (4.8 + k * 0.9) : (isBB ? (3.5 + k * 0.6) : 1.6),
          0, is406 ? 3.4 : 2.2
        );
      }
    }
  },

  _fireSingleTurretSalvo(boat, gun, aimDir, shellType, game) {
    if (!boat || !gun || boat.sinking || boat.sunk) return { fired: 0, cal: 0 };
    const sp = boat.spec;
    const cal = gun.cal || (gun.isMain ? (sp.gunCal || 127) : (sp.id === "liberty" ? 76 : (sp.gunCal || 30)));
    const isAAFire = (shellType === "VT" || gun.group === "aa" || cal <= 105);
    const isFreeFlak = (gun.group === "aa" || shellType === "VT");
    if (!isFreeFlak && (boat.gunAmmo || 0) <= 0) return { fired: 0, cal: 0 };
    const numBarrels = Math.max(1, gun.barrels || 1);
    const bSpread = gun.barrelSpread || 0;
    const bLen = gun.barrelLen || 3.0;
    const tracerColors = { HE: 0xffb703, AP: 0x38bdf8, VT: 0xfef08a };

    gun.recoil = 1.0;
    const maxElevF = isAAFire ? 1.48 : 0.78;
    this.boatLocalToWorld(boat, gun.localPos.x, gun.localPos.y, gun.localPos.z, this._tmpV);
    const baseOx = this._tmpV.x, baseOy = this._tmpV.y + 0.5, baseOz = this._tmpV.z;

    const lockedTgt = (boat === this.activeBoat && game) ? this.getLockedNavalTarget(boat, game) : null;
    const fcsSol = lockedTgt ? this.computeNavalFcsSolution(boat, lockedTgt, cal, isAAFire, { x: baseOx, y: baseOy, z: baseOz }, bLen * 0.92) : null;
    let fireYaw = gun.yawPiv ? ((boat.yaw || 0) + gun.yawPiv.rotation.y) : (fcsSol ? fcsSol.worldYaw : Math.atan2(aimDir.x, aimDir.z));
    let elevPitch = fcsSol
      ? (gun.pitchPiv ? Math.max(-0.22, Math.min(maxElevF, -gun.pitchPiv.rotation.x)) : fcsSol.elevPitch)
      : (gun.pitchPiv
        ? Math.max(-0.22, Math.min(maxElevF, -gun.pitchPiv.rotation.x + (cal >= 200 ? 0.055 : (cal >= 75 ? 0.030 : 0.012))))
        : Math.max(-0.25, Math.min(maxElevF, Math.asin(Math.max(-1, Math.min(1, aimDir.y))) + (isAAFire ? 0.015 : 0.040))));
    // When radar FCS is locked and this turret has slewed within ~9° of target, fire on the exact per-turret parallax-compensated FCS solution!
    if (fcsSol) {
      let yErr = fcsSol.worldYaw - fireYaw;
      while (yErr > Math.PI) yErr -= Math.PI * 2;
      while (yErr < -Math.PI) yErr += Math.PI * 2;
      if (Math.abs(yErr) < 0.16) {
        fireYaw = fcsSol.worldYaw;
        elevPitch = fcsSol.elevPitch;
      }
    }
    const cosP = Math.cos(elevPitch);
    const fDirX = Math.sin(fireYaw) * cosP;
    const fDirY = Math.sin(elevPitch);
    const fDirZ = Math.cos(fireYaw) * cosP;

    const rightX = Math.cos(fireYaw), rightZ = -Math.sin(fireYaw);

    let fired = 0;
    for (let bi = 0; bi < numBarrels; bi++) {
      if (!isFreeFlak) {
        if ((boat.gunAmmo || 0) <= 0) break;
        boat.gunAmmo--;
      }
      fired++;

      const latOff = numBarrels === 3 ? (bi - 1) * bSpread : (numBarrels === 2 ? (bi === 0 ? -bSpread * 0.5 : bSpread * 0.5) : 0);
      const spread = fcsSol
        ? (cal >= 200 ? 0.0018 : (cal >= 75 ? 0.0028 : 0.0052))
        : (cal >= 200 ? 0.012 : (cal >= 75 ? 0.010 : 0.018));
      const rx = fDirX + (Math.random() - 0.5) * spread;
      const ry = fDirY + (Math.random() - 0.5) * spread * 0.5;
      const rz = fDirZ + (Math.random() - 0.5) * spread;
      const rl = Math.hypot(rx, ry, rz) || 1;
      const dx = rx / rl, dy = ry / rl, dz = rz / rl;

      const ox = baseOx + rightX * latOff + dx * (bLen * 0.92);
      const oy = baseOy + dy * (bLen * 0.92);
      const oz = baseOz + rightZ * latOff + dz * (bLen * 0.92);

      const v0 = isAAFire ? 720 : (cal >= 380 ? 560 : (cal >= 200 ? 480 : 420));
      const shScale = cal >= 380 ? 2.25 : (cal >= 300 ? 1.75 : (cal >= 150 ? 1.05 : (cal >= 120 ? 0.90 : (cal >= 90 ? 0.72 : (cal >= 70 ? 0.58 : 0.40)))));
      const mesh = (KK.OrdnanceMeshFactory && KK.OrdnanceMeshFactory.createShellMesh)
        ? KK.OrdnanceMeshFactory.createShellMesh(cal, { scale: shScale, bodyColor: 0x262d36, tracerColor: tracerColors[shellType] || 0xffb703 })
        : new THREE.Mesh(this._navalShellGeo, this._navalShellMats[shellType] || this._navalShellMats.HE);
      this.world.toLocal(ox, oy, oz, mesh.position);
      mesh.lookAt(mesh.position.x + dx * 10, mesh.position.y + dy * 10, mesh.position.z + dz * 10);
      this.scene.add(mesh);

      this.activeNavalShells.push({
        mesh, fromPlayer: true, shellType, cal,
        gx: ox, gy: oy, gz: oz,
        vx: dx * v0 + (boat.vx || 0), vy: dy * v0, vz: dz * v0 + (boat.vz || 0),
        life: cal >= 380 ? 24.0 : (cal >= 200 ? 20.0 : (cal >= 75 ? 12.0 : 6.0)), smokeCd: 0
      });

      if (numBarrels === 1 || bi === 1) {
        this._spawnNavalMuzzleBlast(ox, oy, oz, dx, dy, dz, cal, game ? game.particles : null);
        if (game && game.network && game.network.mode !== "offline" && game.network.send) {
          game.network.send({
            type: "boat_fire",
            x: +ox.toFixed(1), y: +oy.toFixed(1), z: +oz.toFixed(1),
            vx: +(dx * v0 + (boat.vx || 0)).toFixed(1), vy: +(dy * v0).toFixed(1), vz: +(dz * v0 + (boat.vz || 0)).toFixed(1),
            cal, st: shellType, isMoskit: 0
          });
        }
      }
    }
    return { fired, cal };
  },

  fireBoatWeapon(boat, aimDir, game) {
    if (!boat || !boat.spec || !boat.spec.armed || boat.sinking || boat.sunk) return false;
    if (boat.gunCd > 0) return false;
    const sp = boat.spec;
    const allGuns = boat.deckGuns || [];
    if (!allGuns.length) return false;
    const activeGroup = boat.weaponGroup || this.getAvailableWeaponGroups(boat)[0] || "main";
    const guns = allGuns.filter((g) => (g.group || (g.isMain ? "main" : "secondary")) === activeGroup);
    if (!guns.length) return false;

    const shellType = activeGroup === "aa" ? "VT" : (boat.shellType || "HE");
    const isFreeFlak = (activeGroup === "aa" || shellType === "VT");
    if (!isFreeFlak && (boat.gunAmmo || 0) <= 0) {
      if (game && game.ui && (!boat._emptyAmmoAt || performance.now() - boat._emptyAmmoAt > 3000)) {
        boat._emptyAmmoAt = performance.now();
        game.ui.toast("⚓ Deck gun magazines EMPTY — rearm at any Harbor!", true);
      }
      return false;
    }
    const grpRpm = guns[0].rpm || sp.gunRpm || 26;
    boat.gunCd = Math.max(0.08, 60.0 / Math.max(10, grpRpm));
    if (!this.activeNavalShells) this.activeNavalShells = [];
    if (!this._pendingSalvos) this._pendingSalvos = [];
    if (!this._navalShellGeo) {
      this._navalShellGeo = new THREE.SphereGeometry(0.42, 7, 6);
      this._navalShellMats = {
        HE: new THREE.MeshBasicMaterial({ color: 0xffaa22 }),
        AP: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
        VT: new THREE.MeshBasicMaterial({ color: 0xfef08a }),
        ENEMY: new THREE.MeshBasicMaterial({ color: 0xff4d5a })
      };
    }

    const isMissileGroup = !!(guns[0] && guns[0].isMissileTube);
    if (isMissileGroup) {
      boat.gunCd = 0.65;
      const tIdx = (boat._moskitTubeIdx || 0) % guns.length;
      boat._moskitTubeIdx = (tIdx + 1) % guns.length;
      const tube = guns[tIdx];
      boat.gunAmmo = Math.max(0, (boat.gunAmmo || 1) - 1);

      this.boatLocalToWorld(boat, tube.localPos.x, tube.localPos.y, tube.localPos.z, this._tmpV);
      const ox = this._tmpV.x, oy = this._tmpV.y, oz = this._tmpV.z;
      const rawLocked = (boat === this.activeBoat && game) ? this.getLockedNavalTarget(boat, game) : null;
      // P-270 Moskit is a sea-skimming anti-ship / coastal-strike missile — never tracks airborne jets/drones!
      let lockedTgt = rawLocked;
      if (rawLocked && rawLocked.kind === "AIR") {
        lockedTgt = null;
        if (game && game.ui && (!boat._moskitAirWarnAt || performance.now() - boat._moskitAirWarnAt > 3500)) {
          boat._moskitAirWarnAt = performance.now();
          game.ui.toast("⚠ P-270 Moskit is ANTI-SHIP only — press [N] for Twin 23mm AA turrets vs air targets!", true);
        }
      }
      const launchYaw = boat.yaw || 0;
      const launchPitch = 0.28; // +16° dorsal tube launch angle
      const cP = Math.cos(launchPitch);
      const dx = Math.sin(launchYaw) * cP, dy = Math.sin(launchPitch), dz = Math.cos(launchYaw) * cP;
      const initSpd = Math.max(135, Math.hypot(boat.vx || 0, boat.vz || 0) + 105);

      // Build massive 1:1 9.4m P-270 "Moskit" (SS-N-22 Sunburn) Supersonic Ramjet Anti-Ship Missile!
      const mGrp = new THREE.Group();
      const bodyM   = new THREE.MeshStandardMaterial({ color: 0xd8e0e8, roughness: 0.34, metalness: 0.42 });
      const oliveM  = new THREE.MeshStandardMaterial({ color: 0x3b493f, roughness: 0.45, metalness: 0.40 });
      const noseM   = new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.30, metalness: 0.35 });
      const intakeM = new THREE.MeshStandardMaterial({ color: 0x1e252c, roughness: 0.55, metalness: 0.65 });
      const plmOutM = new THREE.MeshBasicMaterial({ color: 0xff7b1c, transparent: true, opacity: 0.90, blending: THREE.AdditiveBlending, depthWrite: false });
      const plmInM  = new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.96, blending: THREE.AdditiveBlending, depthWrite: false });
      // 9.4m main cylindrical airframe + red warhead band + pointed ogive seeker radome
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.50, 7.2, 12), bodyM);
      cyl.rotation.x = Math.PI * 0.5; mGrp.add(cyl);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.475, 0.475, 0.75, 12), noseM);
      band.rotation.x = Math.PI * 0.5; band.position.z = 2.65; mGrp.add(band);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.46, 2.25, 12), noseM);
      nose.rotation.x = Math.PI * 0.5; nose.position.z = 4.72; mGrp.add(nose);
      // Iconic 4× wrap-around side ramjet air-intake ducts (90° apart) + cruciform swept delta wings & tail fins!
      for (let fi = 0; fi < 4; fi++) {
        const ang = (fi * Math.PI) * 0.5 + Math.PI * 0.25;
        const duct = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 4.4), oliveM);
        duct.position.set(Math.cos(ang) * 0.56, Math.sin(ang) * 0.56, -0.35);
        duct.rotation.z = ang;
        mGrp.add(duct);
        const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.30, 0.45), intakeM);
        scoop.position.set(Math.cos(ang) * 0.58, Math.sin(ang) * 0.58, 1.95);
        scoop.rotation.z = ang;
        mGrp.add(scoop);
        // Mid-body cruciform delta wings
        const wing = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.08, 1.55), oliveM);
        wing.rotation.z = ang;
        wing.position.z = -0.85;
        mGrp.add(wing);
        // Rear tail control fins
        const fin = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.07, 0.85), intakeM);
        fin.rotation.z = ang;
        fin.position.z = -3.15;
        mGrp.add(fin);
      }
      // Blazing twin-cone supersonic ramjet exhaust plume
      const plumeOut = new THREE.Mesh(new THREE.ConeGeometry(0.75, 6.4, 10), plmOutM);
      plumeOut.rotation.x = -Math.PI * 0.5; plumeOut.position.z = -6.8; mGrp.add(plumeOut);
      const plumeIn = new THREE.Mesh(new THREE.ConeGeometry(0.38, 3.6, 8), plmInM);
      plumeIn.rotation.x = -Math.PI * 0.5; plumeIn.position.z = -5.4; mGrp.add(plumeIn);

      this.world.toLocal(ox, oy, oz, mGrp.position);
      mGrp.lookAt(mGrp.position.x + dx * 10, mGrp.position.y + dy * 10, mGrp.position.z + dz * 10);
      this.scene.add(mGrp);

      const aimYaw = Math.atan2(aimDir.x, aimDir.z);
      this.activeNavalShells.push({
        mesh: mGrp, fromPlayer: true, shellType: "AP", cal: 420,
        isMoskit: true, age: 0, targetId: lockedTgt ? lockedTgt.id : null,
        aimYaw, spd: initSpd, maxSpd: 340,
        gx: ox, gy: oy, gz: oz,
        vx: dx * initSpd, vy: dy * initSpd, vz: dz * initSpd,
        life: 24.0, smokeCd: 0
      });

      this._spawnNavalMuzzleBlast(ox, oy, oz, dx, dy, dz, 320, game ? game.particles : null);
      if (game && game.network && game.network.mode !== "offline" && game.network.send) {
        game.network.send({
          type: "boat_fire",
          x: +ox.toFixed(1), y: +oy.toFixed(1), z: +oz.toFixed(1),
          vx: +(dx * initSpd).toFixed(1), vy: +(dy * initSpd).toFixed(1), vz: +(dz * initSpd).toFixed(1),
          cal: 420, st: "AP", isMoskit: 1, aimYaw: +aimYaw.toFixed(3)
        });
      }
      if (game) {
        game.camShake = Math.max(game.camShake || 0, 0.42);
        if (game.audio) {
          if (game.audio.playMissileLaunch) game.audio.playMissileLaunch(1.0);
          else if (game.audio.playTank125mmBlast) game.audio.playTank125mmBlast(155);
        }
      }
      return true;
    }

    const isRippleBB = (activeGroup === "main" && (guns[0].cal || 0) >= 200 && guns.length > 1);
    let firedAny = false;
    let totalBarrelsFired = 0;
    let maxCalFired = 0;
    const aimCopy = { x: aimDir.x, y: aimDir.y, z: aimDir.z };

    for (let gi = 0; gi < guns.length; gi++) {
      const gun = guns[gi];
      if (isRippleBB && gi > 0) {
        // Staggered Ripple Broadside down the 269m hull (Turret A -> +110ms Turret B -> +220ms Turret X!)
        this._pendingSalvos.push({ boat, gun, aimDir: aimCopy, shellType, delay: gi * 0.115 });
        totalBarrelsFired += (gun.barrels || 3);
        if ((gun.cal || 0) > maxCalFired) maxCalFired = gun.cal;
        firedAny = true;
      } else {
        const res = this._fireSingleTurretSalvo(boat, gun, aimCopy, shellType, game);
        if (res.fired > 0) {
          firedAny = true;
          totalBarrelsFired += res.fired;
          if (res.cal > maxCalFired) maxCalFired = res.cal;
        }
      }
    }

    if (firedAny && game) {
      if (maxCalFired >= 200) {
        const relAim = Math.atan2(aimDir.x, aimDir.z) - (boat.yaw || 0);
        const sideKick = Math.sin(relAim) * (maxCalFired >= 380 ? 0.095 : 0.065);
        this.applyWaveShock(boat, -aimDir.x * 1.6, -aimDir.z * 1.6, -sideKick, 0.015, false);
        game.camShake = Math.max(game.camShake || 0, maxCalFired >= 380 ? 0.78 : 0.52);
      }
      if (game.audio) {
        if (maxCalFired >= 200 && game.audio.playBattleshipBroadside) game.audio.playBattleshipBroadside(maxCalFired, totalBarrelsFired);
        else if (maxCalFired >= 75 && game.audio.playTank125mmBlast) game.audio.playTank125mmBlast(maxCalFired);
        else if (maxCalFired >= 75 && game.audio.playTankCannon) game.audio.playTankCannon(maxCalFired, false);
        else if (game.audio.playPlaneCannon) game.audio.playPlaneCannon(maxCalFired, false, 0, 0.9, false);
        else if (game.audio.playShilka23mm) game.audio.playShilka23mm();
      }
    }
    return firedAny;
  },

  _buildEnemyCorvetteMesh(isHeavy = false) {
    const grp = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({ color: isHeavy ? 0x3b444e : 0x4b5563, roughness: 0.65, metalness: 0.35 });
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x2a3138, roughness: 0.78, metalness: 0.25 });
    const redMat  = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.72, metalness: 0.2 });
    const len = isHeavy ? 46 : 32;
    const wid = isHeavy ? 8.2 : 6.0;
    const hull = new THREE.Mesh(new THREE.BoxGeometry(wid, 3.6, len), hullMat);
    hull.position.y = 1.1; grp.add(hull);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(wid + 0.12, 1.3, len + 0.1), redMat);
    boot.position.y = -0.35; grp.add(boot);
    const bow = new THREE.Mesh(new THREE.ConeGeometry(wid * 0.56, len * 0.28, 4), hullMat);
    bow.rotation.x = Math.PI * 0.5; bow.rotation.y = Math.PI * 0.25;
    bow.position.set(0, 1.25, len * 0.5 + len * 0.11); grp.add(bow);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.5, 0.22, len - 2), deckMat);
    deck.position.y = 2.95; grp.add(deck);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.68, isHeavy ? 5.2 : 3.8, len * 0.24), hullMat);
    bridge.position.set(0, 2.95 + (isHeavy ? 2.6 : 1.9), -len * 0.05); grp.add(bridge);
    const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.2, 4.2, 10), deckMat);
    funnel.position.set(0, 2.95 + (isHeavy ? 5.5 : 4.2), -len * 0.16); grp.add(funnel);
    // Rotating Bow Deck Turret
    const turPiv = new THREE.Group();
    turPiv.position.set(0, 3.3, len * 0.30);
    const turBox = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.6, 3.2), hullMat);
    turBox.position.y = 0.7; turPiv.add(turBox);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, isHeavy ? 6.2 : 4.6, 8), deckMat);
    barrel.rotation.x = Math.PI * 0.5;
    barrel.position.set(0, 0.8, isHeavy ? 3.2 : 2.4); turPiv.add(barrel);
    grp.add(turPiv);
    return { grp, turPiv, len, wid };
  },

  summonEnemyFleet(refBoat, game) {
    if (!this.enemyBoats) this.enemyBoats = [];
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const bx = refBoat ? refBoat.gx : (game && game.vehicle ? game.vehicle.pos.x : 0);
    const bz = refBoat ? refBoat.gz : (game && game.vehicle ? game.vehicle.pos.z : 0);
    const byaw = refBoat ? (refBoat.yaw || 0) : 0;
    const specs = [
      { name: "HOSTILE CORVETTE-01", heavy: false, hp: 520, angOff: -0.45, dist: 440 },
      { name: "HOSTILE CORVETTE-02", heavy: false, hp: 520, angOff:  0.45, dist: 490 },
      { name: "HEAVY GUNBOAT KRAKEN-CLASS", heavy: true, hp: 920, angOff: 0.0, dist: 560 }
    ];
    let spawned = 0;
    for (const s of specs) {
      const ang = byaw + s.angOff;
      const gx = bx + Math.sin(ang) * s.dist;
      const gz = bz + Math.cos(ang) * s.dist;
      const built = this._buildEnemyCorvetteMesh(s.heavy);
      this.world.toLocal(gx, seaL + 0.2, gz, built.grp.position);
      this.scene.add(built.grp);
      this.enemyBoats.push({
        name: s.name, heavy: s.heavy, hp: s.hp, maxHp: s.hp,
        gx, gy: seaL + 0.2, gz, yaw: ang + Math.PI * 0.5,
        spd: s.heavy ? 9.5 : 13.5, fireCd: 2.8 + spawned * 1.4,
        mesh: built.grp, turPiv: built.turPiv, len: built.len, wid: built.wid,
        sinking: false, sinkT: 0
      });
      spawned++;
    }
    return spawned;
  },

  _updateNavalShellsAndEnemies(dt, game) {
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const ap = this.activeBoat;

    // 0a. Step staggered ripple battleship broadside salvos (Turret A -> +115ms Turret B -> +230ms Turret X!)
    if (this._pendingSalvos && this._pendingSalvos.length > 0) {
      for (let i = this._pendingSalvos.length - 1; i >= 0; i--) {
        const ps = this._pendingSalvos[i];
        ps.delay -= dt;
        if (ps.delay <= 0) {
          this._fireSingleTurretSalvo(ps.boat, ps.gun, ps.aimDir, ps.shellType, game);
          this._pendingSalvos.splice(i, 1);
        }
      }
    }

    // 0a2. Autonomous AI Auto-Flak / CIWS Turrets (like military An-225 — infinite ammo, automatic tracking & rapid fire vs UCAV drones & bandit jets!)
    if (ap && !ap.sinking && !ap.sunk && ap.spec && ap.spec.armed && ap.deckGuns && ap.deckGuns.length > 0 && game) {
      const aaGuns = ap.deckGuns.filter((g) => g.group === "aa");
      if (aaGuns.length > 0) {
        const maxAaCal = aaGuns.reduce((mx, g) => Math.max(mx, g.cal || 23), 23);
        let bestAir = null, bestD = maxAaCal >= 75 ? 2600 : 1850;
        if (game.aiFortress && game.aiFortress.drones) {
          for (let di = 0; di < game.aiFortress.drones.length; di++) {
            const dr = game.aiFortress.drones[di];
            if (!dr || dr.dead || dr._standby) continue;
            const d = Math.hypot(dr.gx - ap.gx, dr.gy - ap.gy, dr.gz - ap.gz);
            if (d < bestD) { bestD = d; bestAir = { gx: dr.gx, gy: dr.gy, gz: dr.gz, vx: dr.vx || 0, vy: dr.vy || 0, vz: dr.vz || 0 }; }
          }
        }
        if (game.aiFortress && game.aiFortress.interceptors) {
          for (let ji = 0; ji < game.aiFortress.interceptors.length; ji++) {
            const jt = game.aiFortress.interceptors[ji];
            if (!jt || jt.dead) continue;
            const d = Math.hypot(jt.gx - ap.gx, jt.gy - ap.gy, jt.gz - ap.gz);
            if (d < bestD) { bestD = d; bestAir = { gx: jt.gx, gy: jt.gy, gz: jt.gz, vx: jt.vx || 0, vy: jt.vy || 0, vz: jt.vz || 0 }; }
          }
        }
        if (this.world && this.world.reconJets) {
          for (let ji = 0; ji < this.world.reconJets.length; ji++) {
            const j = this.world.reconJets[ji];
            if (!j || j.dead || !j.mesh || !j.mesh.visible) continue;
            const d = Math.hypot(j.gx - ap.gx, j.gy - ap.gy, j.gz - ap.gz);
            if (d < bestD) { bestD = d; bestAir = { gx: j.gx, gy: j.gy, gz: j.gz, vx: j.vx || 0, vy: j.vy || 0, vz: j.vz || 0 }; }
          }
        }
        if (bestAir) {
          ap._autoAaCd = (ap._autoAaCd || 0) - dt;
          if (!this.activeNavalShells) this.activeNavalShells = [];
          const manualAA = (ap.weaponGroup === "aa");
          for (let gi = 0; gi < aaGuns.length; gi++) {
            const g = aaGuns[gi];
            this.boatLocalToWorld(ap, g.localPos.x, g.localPos.y, g.localPos.z, this._tmpV);
            const ox = this._tmpV.x, oy = this._tmpV.y + 0.4, oz = this._tmpV.z;
            const sol = this.computeNavalFcsSolution ? this.computeNavalFcsSolution(ap, bestAir, g.cal || 23, true, { x: ox, y: oy, z: oz }, (g.barrelLen || 2.8) * 0.9) : null;
            if (!sol) continue;
            // Slew AA turret autonomously when player isn't manually aiming AA group
            if (!manualAA && g.yawPiv) {
              let diff = (sol.worldYaw - (ap.yaw || 0)) - g.yawPiv.rotation.y;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              const stepY = (g.traverseRate || 1.2) * dt;
              g.yawPiv.rotation.y += Math.max(-stepY, Math.min(stepY, diff));
              if (g.pitchPiv) {
                const pDiff = (-sol.elevPitch) - g.pitchPiv.rotation.x;
                const stepP = (g.elevRate || 1.2) * dt;
                g.pitchPiv.rotation.x += Math.max(-stepP, Math.min(stepP, pDiff));
              }
            }
          }
          if (ap._autoAaCd <= 0) {
            ap._autoAaCd = 0.14;
            const g = aaGuns[(ap._autoAaIdx = ((ap._autoAaIdx || 0) + 1) % aaGuns.length)];
            this.boatLocalToWorld(ap, g.localPos.x, g.localPos.y, g.localPos.z, this._tmpV);
            const ox = this._tmpV.x, oy = this._tmpV.y + 0.4, oz = this._tmpV.z;
            const sol = this.computeNavalFcsSolution ? this.computeNavalFcsSolution(ap, bestAir, g.cal || 23, true, { x: ox, y: oy, z: oz }, (g.barrelLen || 2.8) * 0.9) : null;
            if (sol) {
              g.recoil = 0.85;
              const cP = Math.cos(sol.elevPitch);
              const rx = Math.sin(sol.worldYaw) * cP + (Math.random() - 0.5) * 0.014;
              const ry = Math.sin(sol.elevPitch) + (Math.random() - 0.5) * 0.010;
              const rz = Math.cos(sol.worldYaw) * cP + (Math.random() - 0.5) * 0.014;
              const rl = Math.hypot(rx, ry, rz) || 1;
              const dx = rx / rl, dy = ry / rl, dz = rz / rl;
              const bLen = g.barrelLen || 2.8;
              const mx = ox + dx * bLen, my = oy + dy * bLen, mz = oz + dz * bLen;
              const cal = g.cal || 23;
              const mesh = (KK.OrdnanceMeshFactory && KK.OrdnanceMeshFactory.createShellMesh)
                ? KK.OrdnanceMeshFactory.createShellMesh(cal, { scale: 0.48, bodyColor: 0x262d36, tracerColor: 0xfef08a })
                : new THREE.Mesh(this._navalShellGeo || (this._navalShellGeo = new THREE.SphereGeometry(0.42, 7, 6)), (this._navalShellMats && this._navalShellMats.VT) || new THREE.MeshBasicMaterial({ color: 0xfef08a }));
              this.world.toLocal(mx, my, mz, mesh.position);
              mesh.lookAt(mesh.position.x + dx * 10, mesh.position.y + dy * 10, mesh.position.z + dz * 10);
              this.scene.add(mesh);
              this.activeNavalShells.push({
                mesh, fromPlayer: true, shellType: "VT", cal,
                gx: mx, gy: my, gz: mz,
                vx: dx * 720 + (ap.vx || 0), vy: dy * 720, vz: dz * 720 + (ap.vz || 0),
                life: 4.5, smokeCd: 0
              });
              if (game.audio && game.audio.playPlaneCannon) game.audio.playPlaneCannon(cal, false, 0, 0.48, false);
            }
          }
        }
      }
    }

    // 0b. Animate 3D volumetric muzzle blast fireballs, expanding shockwave rings & deck PointLight flash!
    if (this._navalMuzzleFlashes && this._navalMuzzleFlashes.length > 0) {
      for (let i = this._navalMuzzleFlashes.length - 1; i >= 0; i--) {
        const mf = this._navalMuzzleFlashes[i];
        mf.age += dt;
        const p = Math.min(1, mf.age / mf.maxAge);
        const coreSc = mf.baseR * (1.0 + p * 2.2);
        mf.core.scale.set(coreSc, coreSc, coreSc * (2.0 - p * 0.9));
        mf.coreMat.opacity = Math.max(0, (1 - p) * (1 - p) * 0.95);
        mf.coreMat.color.setHex(p < 0.35 ? 0xfff3b0 : (p < 0.7 ? 0xff922b : 0xd9480f));
        const ringSc = mf.baseR * (0.9 + p * 3.8);
        mf.ring.scale.set(ringSc, ringSc, ringSc);
        mf.ringMat.opacity = Math.max(0, (1 - p) * 0.85);
        if (mf.flashLight) mf.flashLight.intensity = Math.max(0, (1 - p) * (1 - p) * 16.0);
        if (mf.age >= mf.maxAge) {
          this.scene.remove(mf.core);
          this.scene.remove(mf.ring);
          mf.coreMat.dispose();
          mf.ringMat.dispose();
          if (mf.flashLight) mf.flashLight.intensity = 0;
          this._navalMuzzleFlashes.splice(i, 1);
        }
      }
    }
    if (this._navalCatFx && this._navalCatFx.length > 0) {
      this._updateNavalCatastrophicExplosions(dt, game);
    }

    // 1. Step AI Hostile Naval Corvettes / Gunboats
    if (this.enemyBoats && this.enemyBoats.length > 0) {
      for (let i = this.enemyBoats.length - 1; i >= 0; i--) {
        const eb = this.enemyBoats[i];
        if (eb.sinking) {
          eb.sinkT += dt;
          eb.gy -= dt * 1.8;
          eb.mesh.rotation.z += dt * 0.22;
          eb.mesh.rotation.x += dt * 0.08;
          this.world.toLocal(eb.gx, eb.gy, eb.gz, eb.mesh.position);
          if (game && game.particles && Math.random() < dt * 12) {
            game.particles.emitRGB(eb.gx, seaL + 1.5, eb.gz, (Math.random() - 0.5) * 2, 5.5, (Math.random() - 0.5) * 2, 0.18, 0.18, 0.18, 1.4, 1.2, 1.8);
          }
          if (eb.sinkT > 8.0) {
            this.scene.remove(eb.mesh);
            this.enemyBoats.splice(i, 1);
          }
          continue;
        }
        const tx = ap ? ap.gx : (game && game.vehicle ? game.vehicle.pos.x : 0);
        const tz = ap ? ap.gz : (game && game.vehicle ? game.vehicle.pos.z : 0);
        const dx = tx - eb.gx, dz = tz - eb.gz;
        const dist = Math.hypot(dx, dz) || 1;
        // Broadside orbit at ~380m
        const toPlayerYaw = Math.atan2(dx, dz);
        const desiredYaw = dist > 460 ? toPlayerYaw : (toPlayerYaw + Math.PI * 0.48);
        let dY = desiredYaw - eb.yaw;
        while (dY > Math.PI) dY -= Math.PI * 2;
        while (dY < -Math.PI) dY += Math.PI * 2;
        eb.yaw += Math.max(-0.35 * dt, Math.min(0.35 * dt, dY));
        eb.gx += Math.sin(eb.yaw) * eb.spd * dt;
        eb.gz += Math.cos(eb.yaw) * eb.spd * dt;
        const wY = this.world.getWaterSurfaceY ? this.world.getWaterSurfaceY(eb.gx, eb.gz, this.wavePhase) : seaL;
        eb.gy = wY + 0.15;
        this.world.toLocal(eb.gx, eb.gy, eb.gz, eb.mesh.position);
        eb.mesh.rotation.set(0, eb.yaw, Math.sin(this.wavePhase + i) * 0.04);
        if (eb.turPiv) eb.turPiv.rotation.y = toPlayerYaw - eb.yaw;

        if (eb.hp < eb.maxHp * 0.65 && game && game.particles && Math.random() < dt * 8) {
          game.particles.emitRGB(eb.gx, eb.gy + 3.5, eb.gz, 0, 4.2, 0, 0.2, 0.2, 0.2, 1.2, 0.8, 1.5);
        }

        // Fire physical parabolic naval salvos at player vessel within 900m!
        if (ap && !ap.sinking && dist < 900) {
          eb.fireCd -= dt;
          if (eb.fireCd <= 0) {
            eb.fireCd = eb.heavy ? 4.6 : 5.8;
            if (!this.activeNavalShells) this.activeNavalShells = [];
            if (!this._navalShellGeo) {
              this._navalShellGeo = new THREE.SphereGeometry(0.42, 7, 6);
              this._navalShellMats = {
                HE: new THREE.MeshBasicMaterial({ color: 0xffaa22 }),
                AP: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
                VT: new THREE.MeshBasicMaterial({ color: 0xfef08a }),
                ENEMY: new THREE.MeshBasicMaterial({ color: 0xff4d5a })
              };
            }
            const v0E = 260;
            const tofE = dist / v0E;
            const aimX = tx + (ap.vx || 0) * tofE * 0.55 + (Math.random() - 0.5) * 32;
            const aimZ = tz + (ap.vz || 0) * tofE * 0.55 + (Math.random() - 0.5) * 32;
            const adx = aimX - eb.gx, adz = aimZ - eb.gz;
            const dH = Math.hypot(adx, adz) || 1;
            const vyE = (0.5 * 12.5 * tofE * tofE) / Math.max(0.25, tofE);
            const msh = new THREE.Mesh(this._navalShellGeo, this._navalShellMats.ENEMY);
            this.world.toLocal(eb.gx, eb.gy + 4.5, eb.gz, msh.position);
            this.scene.add(msh);
            this.activeNavalShells.push({
              mesh: msh, fromPlayer: false, shellType: "HE", cal: eb.heavy ? 120 : 76,
              gx: eb.gx, gy: eb.gy + 4.5, gz: eb.gz,
              vx: (adx / dH) * v0E, vy: vyE, vz: (adz / dH) * v0E,
              life: 8.5, smokeCd: 0
            });
            if (game && game.particles) game.particles.emitCrashBurst(eb.gx, eb.gy + 4.8, eb.gz, 1.3, "rock", "clear");
            if (game && game.audio && game.audio.playTank125mmBlast) game.audio.playTank125mmBlast(eb.heavy ? 120 : 76, dist);
          }
        }
      }
    }

    // 2. Step Physical Parabolic Naval Shells
    if (!this.activeNavalShells || this.activeNavalShells.length === 0) return;
    for (let i = this.activeNavalShells.length - 1; i >= 0; i--) {
      const sh = this.activeNavalShells[i];
      const prevGx = sh.gx, prevGy = sh.gy, prevGz = sh.gz;
      sh.life -= dt;
      if (sh.isMoskit) {
        sh.age = (sh.age || 0) + dt;
        sh.spd = Math.min(sh.maxSpd || 340, (sh.spd || 160) + 185 * dt);
        let curLen = Math.hypot(sh.vx, sh.vy, sh.vz) || 1;
        let dX = sh.vx / curLen, dY = sh.vy / curLen, dZ = sh.vz / curLen;
        if (sh.age > 0.45) {
          // Active radar homing toward locked naval/fortress/Yamato target, or sea-skimming along aimed bearing!
          let tgt = null;
          if (sh.targetId && this.navalRadarTargets) {
            tgt = this.navalRadarTargets.find((t) => t.id === sh.targetId) || null;
          }
          let desX = Math.sin(sh.aimYaw || 0), desY = 0, desZ = Math.cos(sh.aimYaw || 0);
          if (tgt) {
            const tdx = tgt.gx - sh.gx, tdz = tgt.gz - sh.gz;
            const dH = Math.hypot(tdx, tdz) || 1;
            const skimY = dH > 420 ? Math.max(seaL + 9.5, tgt.gy + 2.0) : tgt.gy;
            const tdy = skimY - sh.gy;
            const d3 = Math.hypot(tdx, tdy, tdz) || 1;
            desX = tdx / d3; desY = tdy / d3; desZ = tdz / d3;
          } else {
            const skimY = seaL + 10.5;
            desY = Math.max(-0.35, Math.min(0.35, (skimY - sh.gy) * 0.04));
            const dl = Math.hypot(desX, desY, desZ) || 1;
            desX /= dl; desY /= dl; desZ /= dl;
          }
          const steer = Math.min(1, dt * 4.8);
          dX += (desX - dX) * steer;
          dY += (desY - dY) * steer;
          dZ += (desZ - dZ) * steer;
          const nl = Math.hypot(dX, dY, dZ) || 1;
          dX /= nl; dY /= nl; dZ /= nl;
        }
        sh.vx = dX * sh.spd; sh.vy = dY * sh.spd; sh.vz = dZ * sh.spd;
        sh.gx += sh.vx * dt; sh.gy += sh.vy * dt; sh.gz += sh.vz * dt;
      } else {
        sh.gx += sh.vx * dt;
        sh.gy += (sh.vy - 0.5 * 12.5 * dt) * dt;
        sh.gz += sh.vz * dt;
        sh.vy -= 12.5 * dt;
      }
      this.world.toLocal(sh.gx, sh.gy, sh.gz, sh.mesh.position);
      sh.mesh.lookAt(sh.mesh.position.x + sh.vx, sh.mesh.position.y + sh.vy, sh.mesh.position.z + sh.vz);
      sh.smokeCd -= dt;
      if (sh.smokeCd <= 0 && game && game.particles) {
        sh.smokeCd = sh.isMoskit ? 0.018 : 0.04;
        game.particles.emitRGB(sh.gx, sh.gy, sh.gz, 0, 0.3, 0, sh.isMoskit ? 0.96 : 0.9, sh.isMoskit ? 0.94 : 0.85, sh.isMoskit ? 0.90 : 0.78, sh.isMoskit ? 1.85 : 0.55, 0, sh.isMoskit ? 1.9 : 0.85);
      }

      const prevShX = sh.gx - (sh.vx || 0) * dt;
      const prevShY = sh.gy - (sh.vy || 0) * dt;
      const prevShZ = sh.gz - (sh.vz || 0) * dt;
      let exploded = (sh.life <= 0);
      let hitWater = false;

      // Swept-segment hit detection vs Enemy AI Patrol Jets, Bastion-140 UCAV Drones & Scrambled Interceptors!
      // Works with VT proximity flak (44m airburst) AND direct HE/AP naval shells (20m fuse/impact)!
      if (!exploded && sh.fromPlayer && !sh.isMoskit) {
        const isVt = (sh.shellType === "VT");
        const airRad = isVt ? 44 : (sh.cal >= 200 ? 24 : 18);
        const airRadSq = airRad * airRad;
        const segDistSqAir = (tx, ty, tz) => {
          const abx = sh.gx - prevShX, aby = sh.gy - prevShY, abz = sh.gz - prevShZ;
          const apx = tx - prevShX, apy = ty - prevShY, apz = tz - prevShZ;
          const abLenSq = abx * abx + aby * aby + abz * abz;
          let t = abLenSq > 1e-6 ? ((apx * abx + apy * aby + apz * abz) / abLenSq) : 0;
          if (t < 0) t = 0; else if (t > 1) t = 1;
          const cx = prevShX + abx * t - tx, cy = prevShY + aby * t - ty, cz = prevShZ + abz * t - tz;
          return cx * cx + cy * cy + cz * cz;
        };
        if (this.world && this.world.reconJets) {
          for (const j of this.world.reconJets) {
            if (!j || j.dead || !j.mesh || !j.mesh.visible) continue;
            if (segDistSqAir(j.gx, j.gy, j.gz) < airRadSq) {
              exploded = true;
              if (game && game.particles) game.particles.emitCrashBurst(sh.gx, sh.gy, sh.gz, 2.8, "rock", "clear");
              if (game && game.planes && game.planes._destroyPatrolJet) game.planes._destroyPatrolJet(j, game, isVt ? "NAVAL HE-VT FLAK" : "NAVAL GUNFIRE");
              break;
            }
          }
        }
        if (!exploded && game && game.aiFortress && game.aiFortress.drones) {
          for (const dr of game.aiFortress.drones) {
            if (!dr || dr.dead || dr._standby) continue;
            if (segDistSqAir(dr.gx, dr.gy, dr.gz) < airRadSq) {
              exploded = true;
              if (game.particles) {
                game.particles.emitCrashBurst(sh.gx, sh.gy, sh.gz, 3.2, "rock", "clear");
                game.particles.emitRGB(sh.gx, sh.gy, sh.gz, 0, 1.5, 0, 0.14, 0.14, 0.16, 4.2, 0, 2.4);
              }
              if (game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(0.72);
              const airDmg = sh.cal >= 200 ? 450 : (sh.cal >= 90 ? 155 : 88);
              if (game.aiFortress.damageTarget) game.aiFortress.damageTarget(dr.id, airDmg, game, false);
              if (game.showCombatHitmarker) game.showCombatHitmarker(dr.dead ? "kill" : "crit", dr.dead ? `${dr.label} DESTROYED!` : (isVt ? "HE-VT FLAK AIRBURST!" : "NAVAL AIR HIT!"));
              break;
            }
          }
        }
        if (!exploded && game && game.aiFortress && game.aiFortress.interceptors) {
          for (const jt of game.aiFortress.interceptors) {
            if (!jt || jt.dead) continue;
            if (segDistSqAir(jt.gx, jt.gy, jt.gz) < airRadSq) {
              exploded = true;
              if (game.particles) {
                game.particles.emitCrashBurst(sh.gx, sh.gy, sh.gz, 3.4, "rock", "clear");
                game.particles.emitRGB(sh.gx, sh.gy, sh.gz, 0, 1.5, 0, 0.14, 0.14, 0.16, 4.4, 0, 2.4);
              }
              if (game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(0.76);
              const airDmg = sh.cal >= 200 ? 520 : (sh.cal >= 90 ? 145 : 82);
              if (game.aiFortress.damageInterceptor) game.aiFortress.damageInterceptor(jt, airDmg, game);
              break;
            }
          }
        }
      }

      // Player Naval Shell vs AI Hostile Corvettes / Gunboats!
      if (!exploded && sh.fromPlayer && this.enemyBoats && this.enemyBoats.length > 0) {
        for (const eb of this.enemyBoats) {
          if (eb.sinking) continue;
          if (Math.hypot(sh.gx - eb.gx, sh.gz - eb.gz) < (eb.len * 0.48) && sh.gy < eb.gy + 9.0 && sh.gy > seaL - 3.0) {
            exploded = true;
            const relZ = (sh.gx - eb.gx) * Math.sin(eb.yaw) + (sh.gz - eb.gz) * Math.cos(eb.yaw);
            const isCitadel = Math.abs(relZ) < eb.len * 0.22;
            const isMagDet = (sh.shellType === "AP" && isCitadel && sh.cal >= 75) || (sh.cal >= 300 && isCitadel);
            const dmg = isMagDet ? (eb.hp + 999) : (sh.cal >= 380 ? 780 : (sh.cal >= 200 ? 520 : (sh.cal >= 100 ? (sh.shellType === "AP" ? 260 : 195) : 115)));
            eb.hp -= dmg;
            const zoneLbl = isCitadel ? "CITADEL / MAGAZINES" : (relZ > 0 ? "BOW COMPARTMENT" : "STERN / BOILERS");
            const killed = eb.hp <= 0;
            if (killed) {
              eb.sinking = true;
              this.triggerNavalCatastrophicExplosion(eb.gx, Math.max(seaL, eb.gy || seaL), eb.gz, {
                len: eb.len || (eb.heavy ? 58 : 38), width: eb.heavy ? 12 : 8, isBattleship: false, name: eb.name
              }, { isMagDet, sourceEnemy: eb, game, broadcast: true });
              const cash = eb.heavy ? 5000 : 3200;
              const xp = eb.heavy ? 300 : 180;
              if (game) {
                game.money = (game.money || 0) + cash;
                if (game.progression && game.progression.addXp) game.progression.addXp(xp, `Sank ${eb.name}`);
                if (game.planes && game.planes.showCritBanner) {
                  game.planes.showCritBanner("💥 SHIP SUNK — TARGET DESTROYED", "kill", `${eb.name}${isMagDet ? " (MAGAZINE DETONATION!)" : ""}  •  +$${cash.toLocaleString()}  •  +${xp} XP`);
                }
              }
            }
            if (game && game.particles) {
              game.particles.emitCrashBurst(sh.gx, Math.max(seaL + 1.5, sh.gy), sh.gz, isMagDet ? 5.6 : (sh.cal >= 200 ? 4.4 : 2.8), "rock", "clear");
            }
            if (game && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(isMagDet ? 1.15 : (sh.cal >= 200 ? 1.0 : 0.75));
            if (game && game.showCombatHitmarker) game.showCombatHitmarker(killed ? "kill" : "pen", isMagDet ? "MAGAZINE DETONATION!" : `${sh.cal}mm ${sh.shellType} HIT!`);
            if (game && game.showTankHitCam) {
              game.showTankHitCam({
                verdict: killed ? (isMagDet ? "MAGAZINE DETONATION" : "VESSEL SUNK") : "PENETRATION",
                isKill: killed, targetName: eb.name, zone: zoneLbl,
                penMm: sh.cal >= 380 ? 680 : (sh.cal >= 200 ? 460 : (sh.shellType === "AP" ? 210 : 55)), effMm: eb.heavy ? 85 : 40, angleDeg: 24,
                sideKey: isCitadel ? "side" : (relZ > 0 ? "front" : "rear"),
                modules: isMagDet ? ["MAGAZINE", "BOILERS", "HULL BREACH"] : (isCitadel ? ["BOILERS", "FLOODING"] : ["SUPERSTRUCTURE", "FIRE"])
              });
            }
            break;
          }
        }
      }

      // Player Naval Shell / Moskit Missile vs Other Spawned Ships (Ship-vs-Ship Combat & Sinking!)
      if (!exploded && sh.fromPlayer && this.spawnedBoats && this.spawnedBoats.length > 0) {
        const sdx = sh.gx - prevGx, sdy = sh.gy - prevGy, sdz = sh.gz - prevGz;
        const sLen2 = sdx * sdx + sdy * sdy + sdz * sdz || 1;
        for (let bi = 0; bi < this.spawnedBoats.length; bi++) {
          const tb = this.spawnedBoats[bi];
          if (!tb || tb === ap || tb.sunk) continue;
          const tSp = tb.spec || {};
          const tProj = Math.max(0, Math.min(1, ((tb.gx - prevGx) * sdx + ((tb.gy + (tSp.deckY || 4) * 0.6) - prevGy) * sdy + (tb.gz - prevGz) * sdz) / sLen2));
          const hx = prevGx + sdx * tProj, hy = prevGy + sdy * tProj, hz = prevGz + sdz * tProj;
          const dxB = hx - tb.gx, dzB = hz - tb.gz;
          const cB = Math.cos(-(tb.yaw || 0)), sB = Math.sin(-(tb.yaw || 0));
          const locX = dxB * cB + dzB * sB;
          const locZ = -dxB * sB + dzB * cB;
          const halfW = Math.max(4.5, (tSp.width || 8) * 0.62);
          const halfL = Math.max(8.0, (tSp.len || 18) * 0.54);
          const topY  = (tb.gy || seaL) + (tSp.deckY || 5) + (tSp.isBattleship ? 22 : (tSp.isEkranoplan ? 14 : 10));
          if (Math.abs(locX) <= halfW && Math.abs(locZ) <= halfL && hy <= topY && hy >= seaL - 4.0) {
            exploded = true;
            const res = this._resolveNavalArmorHit(sh, tb, locX, locZ, hy, halfL, seaL);
            const compCount = (tb.compartments && tb.compartments.length) || tSp.compartments || 4;
            const normZ = 0.5 - (locZ / Math.max(1, halfL * 2));
            const hitComp = Math.max(0, Math.min(compCount - 1, Math.floor(normZ * compCount)));
            const rollSign = locX >= 0 ? -1 : 1;
            this.applyBoatDamage(tb, res.effDmg, {
              breachComp: hitComp,
              multiComp: res.multiComp,
              breachRate: res.breachRate,
              fireChance: res.fireChance,
              rollKick: rollSign * res.rollMag,
              isMagDet: res.isMagDet,
              source: sh.isMoskit ? "P-270 MOSKIT ASM" : `${sh.cal}mm ${sh.shellType}`,
              game
            });
            const sinkingNow = !!tb.sinking;
            if (res.isMagDet && !sinkingNow) {
              this.triggerNavalCatastrophicExplosion(hx, Math.max(seaL, hy), hz, tSp, {
                isMagDet: true, sourceBoat: tb, game, broadcast: true
              });
            }
            if (game && game.particles) {
              game.particles.emitCrashBurst(hx, Math.max(seaL + 1.5, hy), hz, res.isMagDet ? 6.2 : (res.isBounce ? 1.8 : (sh.cal >= 200 ? 4.2 : 2.4)), "rock", "clear");
            }
            if (game && game.audio && game.audio.playArtilleryExplosion) {
              game.audio.playArtilleryExplosion(res.isMagDet || sh.isMoskit ? 1.15 : (res.isBounce ? 0.45 : (sh.cal >= 200 ? 0.92 : 0.65)));
            }
            if (game && game.showCombatHitmarker) {
              game.showCombatHitmarker(
                sinkingNow ? "kill" : (res.isBounce ? "bounce" : (res.isNonPen ? "nonpen" : "pen")),
                sinkingNow ? (res.isMagDet ? "MAGAZINE DETONATION!" : "VESSEL SINKING!") : res.markerText
              );
            }
            if (game && game.showTankHitCam) {
              game.showTankHitCam({
                verdict: sinkingNow ? (res.isMagDet ? "MAGAZINE DETONATION" : "VESSEL SINKING") : res.verdict,
                isKill: sinkingNow, targetName: tSp.name || tb.id.toUpperCase(), zone: res.zoneLbl,
                penMm: res.penMm, effMm: res.effMm, angleDeg: res.angleDeg,
                sideKey: res.sideKey, modules: res.modules
              });
            }
            break;
          }
        }
      }

      // Player Naval Shell / Moskit Missile vs Remote Multiplayer Ships (PvP Ship-vs-Ship Combat!)
      if (!exploded && sh.fromPlayer && this.remoteBoats && this.remoteBoats.size > 0) {
        const sdx = sh.gx - prevGx, sdy = sh.gy - prevGy, sdz = sh.gz - prevGz;
        const sLen2 = sdx * sdx + sdy * sdy + sdz * sdz || 1;
        for (const [pid, rb] of this.remoteBoats.entries()) {
          if (!rb || rb.sunk) continue;
          const rSp = rb.spec || {};
          const tProj = Math.max(0, Math.min(1, ((rb.gx - prevGx) * sdx + ((rb.gy + (rSp.deckY || 4) * 0.6) - prevGy) * sdy + (rb.gz - prevGz) * sdz) / sLen2));
          const hx = prevGx + sdx * tProj, hy = prevGy + sdy * tProj, hz = prevGz + sdz * tProj;
          const dxB = hx - rb.gx, dzB = hz - rb.gz;
          const cB = Math.cos(-(rb.yaw || 0)), sB = Math.sin(-(rb.yaw || 0));
          const locX = dxB * cB + dzB * sB;
          const locZ = -dxB * sB + dzB * cB;
          const halfW = Math.max(4.5, (rSp.width || 8) * 0.62);
          const halfL = Math.max(8.0, (rSp.len || 18) * 0.54);
          const topY  = (rb.gy || seaL) + (rSp.deckY || 5) + (rSp.isBattleship ? 22 : (rSp.isEkranoplan ? 14 : 10));
          if (Math.abs(locX) <= halfW && Math.abs(locZ) <= halfL && hy <= topY && hy >= seaL - 4.0) {
            exploded = true;
            const res = this._resolveNavalArmorHit(sh, rb, locX, locZ, hy, halfL, seaL);
            const compCount = (rSp.compartments || 4);
            const normZ = 0.5 - (locZ / Math.max(1, halfL * 2));
            const hitComp = Math.max(0, Math.min(compCount - 1, Math.floor(normZ * compCount)));
            const rollSign = locX >= 0 ? -1 : 1;
            const rp = game && game.network && game.network.remotePlayers && game.network.remotePlayers.get(pid);
            const tgtLbl = `${(rp && rp.callsign) ? rp.callsign + " • " : ""}${rSp.name || rb.id.toUpperCase()}`;
            if (game && game.network && game.network.mode !== "offline" && game.network.send) {
              game.network.send({
                type: "boat_hit",
                targetPeerId: pid,
                dmg: res.effDmg,
                breachComp: hitComp,
                multiComp: res.multiComp,
                breachRate: +res.breachRate.toFixed(3),
                fireChance: +res.fireChance.toFixed(2),
                rollKick: +(rollSign * res.rollMag).toFixed(3),
                source: `${(game.network.callsign || "PLAYER")} ${sh.isMoskit ? "P-270 MOSKIT" : sh.cal + "mm " + sh.shellType}`
              });
            }
            const estKill = (rb.hp !== undefined && rb.hp - res.effDmg <= 0) || !!rb.sinking;
            if (res.isMagDet || estKill) {
              this.triggerNavalCatastrophicExplosion(hx, Math.max(seaL, hy), hz, rSp, {
                isMagDet: res.isMagDet, sourceRemotePeerId: pid, game, broadcast: true
              });
            }
            if (game && game.particles) {
              game.particles.emitCrashBurst(hx, Math.max(seaL + 1.5, hy), hz, res.isMagDet ? 6.2 : (res.isBounce ? 1.8 : (sh.cal >= 200 ? 4.2 : 2.4)), "rock", "clear");
            }
            if (game && game.audio && game.audio.playArtilleryExplosion) {
              game.audio.playArtilleryExplosion(res.isMagDet || sh.isMoskit ? 1.15 : (res.isBounce ? 0.45 : (sh.cal >= 200 ? 0.92 : 0.65)));
            }
            if (game && game.showCombatHitmarker) {
              game.showCombatHitmarker(
                estKill ? "kill" : (res.isBounce ? "bounce" : (res.isNonPen ? "nonpen" : "pen")),
                estKill ? (res.isMagDet ? "PVP MAGAZINE DETONATION!" : "PVP VESSEL SINKING!") : `PVP ${res.markerText}`
              );
            }
            if (game && game.showTankHitCam) {
              game.showTankHitCam({
                verdict: estKill ? (res.isMagDet ? "MAGAZINE DETONATION" : "VESSEL SINKING") : res.verdict,
                isKill: estKill, targetName: tgtLbl, zone: res.zoneLbl,
                penMm: res.penMm, effMm: res.effMm, angleDeg: res.angleDeg,
                sideKey: res.sideKey, modules: res.modules
              });
            }
            break;
          }
        }
      }

      // Player Naval Shell In-Flight Direct Hit vs IJN Yamato (Immortal), Kraken & Megalodon!
      if (!exploded && sh.fromPlayer && game && game.oceanCryptids && typeof game.oceanCryptids.applyWeaponHit === "function") {
        const bbDmg = sh.cal >= 380 ? (sh.shellType === "AP" ? 580 : 460) : (sh.cal >= 200 ? (sh.shellType === "AP" ? 410 : 320) : (sh.cal >= 75 ? (sh.shellType === "AP" ? 210 : 155) : 45));
        const hitOc = game.oceanCryptids.applyWeaponHit(sh.gx, sh.gy, sh.gz, bbDmg, ap ? ap.gx : sh.gx, ap ? ap.gz : sh.gz, null, game.audio, game.ui, game.network);
        if (hitOc && hitOc.hit) {
          exploded = true;
          if (game.particles) {
            game.particles.emitCrashBurst(sh.gx, Math.max(seaL + 1.5, sh.gy), sh.gz, sh.cal >= 200 ? 5.2 : 2.8, "rock", "clear");
          }
          if (game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(sh.cal >= 200 ? 1.05 : 0.75);
          if (game.showCombatHitmarker) game.showCombatHitmarker("crit", `${hitOc.name.toUpperCase()} — ${sh.cal}mm ${sh.shellType} HIT!`);
          if (game.showTankHitCam && hitOc.name === "Phantom Dreadnought") {
            const isHigh = sh.gy > seaL + 14;
            game.showTankHitCam({
              verdict: sh.cal >= 300 ? "PENETRATION (IMMORTAL HULL)" : "NON-PENETRATION",
              isKill: false, targetName: "IJN YAMATO (PHANTOM)",
              zone: isHigh ? "PAGODA SUPERSTRUCTURE" : "410mm MAIN ARMORED BELT",
              penMm: sh.cal >= 380 ? 680 : (sh.cal >= 200 ? 460 : 210),
              effMm: isHigh ? 140 : 485, angleDeg: 28,
              sideKey: isHigh ? "turret" : "side",
              modules: ["SPECTRAL ARMOR", "460mm RETALIATION"]
            });
          }
        }
      }

      // Player Naval Shell In-Flight Direct Hit vs Bastion-140 AI Fortress Installations & Pillboxes!
      if (!exploded && sh.fromPlayer && game && game.aiFortress) {
        const fort = game.aiFortress;
        const sdx = sh.gx - prevGx, sdy = sh.gy - prevGy, sdz = sh.gz - prevGz;
        const sLen2 = sdx * sdx + sdy * sdy + sdz * sdz || 1;
        const hitRad = sh.cal >= 200 ? 18.0 : (sh.cal >= 75 ? 12.0 : 7.5);
        const checkFortList = (list) => {
          if (!list) return false;
          for (let fi = 0; fi < list.length; fi++) {
            const ft = list[fi];
            if (!ft || ft.dead) continue;
            const tProj = Math.max(0, Math.min(1, ((ft.gx - prevGx) * sdx + (ft.gy - prevGy) * sdy + (ft.gz - prevGz) * sdz) / sLen2));
            const cx = prevGx + sdx * tProj, cy = prevGy + sdy * tProj, cz = prevGz + sdz * tProj;
            if (Math.hypot(cx - ft.gx, cy - ft.gy, cz - ft.gz) <= hitRad) {
              exploded = true;
              const bbDmg = sh.cal >= 380 ? (sh.shellType === "AP" ? 580 : 460) : (sh.cal >= 200 ? (sh.shellType === "AP" ? 410 : 320) : (sh.cal >= 75 ? (sh.shellType === "AP" ? 210 : 155) : 45));
              if (game.particles) game.particles.emitCrashBurst(cx, cy + 1.2, cz, sh.cal >= 200 ? 6.2 : (sh.cal >= 75 ? 3.4 : 1.8), "rock", "clear");
              if (game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(sh.cal >= 200 ? 1.05 : 0.72);
              if (fort.applyExplosionAt) fort.applyExplosionAt(cx, cy, cz, sh.cal >= 200 ? 42 : (sh.cal >= 75 ? 24 : 12), bbDmg * 1.25, game);
              if (game.showCombatHitmarker) game.showCombatHitmarker(ft.dead ? "kill" : "pen", `${ft.label || "FORTRESS"} — ${sh.cal}mm DIRECT HIT!`);
              return true;
            }
          }
          return false;
        };
        if (!checkFortList(fort.installations)) checkFortList(fort.pillboxes);
      }

      // Enemy Naval Shell vs Player Ship!
      if (!exploded && !sh.fromPlayer && !sh.isRemoteVisual && ap && !ap.sinking) {
        const pRad = Math.max(8, (ap.spec.len || 20) * 0.36);
        if (Math.hypot(sh.gx - ap.gx, sh.gz - ap.gz) < pRad && sh.gy < ap.gy + 12.0 && sh.gy > seaL - 3.0) {
          exploded = true;
          this.applyBoatDamage(ap, sh.cal >= 100 ? 42 : 24, { breach: 0.045, fire: 0.25, source: `HOSTILE ${sh.cal}mm SHELL` }, game);
          if (game && game.particles) game.particles.emitCrashBurst(sh.gx, Math.max(seaL + 1.2, sh.gy), sh.gz, 2.6, "rock", "clear");
          if (game && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(0.75);
        }
      }

      // Swept-segment Wall / Building / Fortress Curtain Wall impact!
      let wallHitSh = null;
      if (!exploded && this.world && this.world.raycastBuildingColliders) {
        const sdx = sh.gx - prevShX, sdy = sh.gy - prevShY, sdz = sh.gz - prevShZ;
        const stepDist = Math.hypot(sdx, sdy, sdz);
        if (stepDist > 0.05) {
          wallHitSh = this.world.raycastBuildingColliders(prevShX, prevShY, prevShZ, sdx / stepDist, sdy / stepDist, sdz / stepDist, stepDist + 0.5);
        }
      }
      if (!exploded && wallHitSh) {
        exploded = true;
        sh.gx = wallHitSh.x; sh.gy = wallHitSh.y; sh.gz = wallHitSh.z;
        if (game && game.particles) {
          const isBBSh = sh.cal >= 300;
          const isCrSh = sh.cal >= 150;
          game.particles.emitCrashBurst(sh.gx, sh.gy, sh.gz, isBBSh ? 9.5 : (isCrSh ? 5.8 : (sh.cal >= 100 ? 3.4 : 1.8)), "rock", "clear");
        }
        if (game && game.audio && game.audio.playArtilleryExplosion) {
          const lp = game._getLiveListenerPos ? game._getLiveListenerPos() : (game.vehicle ? game.vehicle.pos : null);
          const distM = lp ? Math.hypot(sh.gx - lp.x, sh.gz - lp.z) : 120;
          if (distM < 900) {
            const vol = Math.max(0.18, Math.min(1.15, (sh.cal >= 300 ? 1.15 : 0.72) * (1.0 - distM / 950)));
            game.audio.playArtilleryExplosion(vol);
          }
        }
        if (sh.fromPlayer && game && game.aiFortress && game.aiFortress.applyExplosionAt) {
          const bbDmg = sh.cal >= 380 ? (sh.shellType === "AP" ? 580 : 460) : (sh.cal >= 200 ? (sh.shellType === "AP" ? 410 : 320) : (sh.cal >= 75 ? (sh.shellType === "AP" ? 210 : 155) : 45));
          game.aiFortress.applyExplosionAt(sh.gx, sh.gy, sh.gz, sh.cal >= 200 ? 42 : (sh.cal >= 75 ? 24 : 10), bbDmg * 1.2, game);
        }
      }

      // Sea surface / Terrain impact
      const th = this.world.getTerrainInfo(sh.gx, sh.gz, false).height;
      if (!exploded && (sh.gy <= seaL + 0.3 || sh.gy <= th + 0.3)) {
        exploded = true;
        hitWater = (th <= seaL + 0.3);
        const iy = Math.max(seaL + 0.4, th + 0.4);
        if (game && game.particles) {
          if (hitWater) {
            const isBBSh = sh.cal >= 200;
            game.particles.emitWaterSplash(sh.gx, seaL + 0.8, sh.gz, isBBSh ? 12.5 : (sh.cal >= 100 ? 6.8 : 3.8));
            game.particles.emitWaterSplash(sh.gx, seaL + (isBBSh ? 9.5 : 4.5), sh.gz, isBBSh ? 8.5 : (sh.cal >= 100 ? 4.2 : 2.2));
            if (isBBSh) game.particles.emitWaterSplash(sh.gx, seaL + 16.5, sh.gz, 5.2);
          } else {
            const isBBSh = sh.cal >= 300;
            const isCrSh = sh.cal >= 150;
            game.particles.emitCrashBurst(sh.gx, iy, sh.gz, isBBSh ? 9.5 : (isCrSh ? 5.8 : (sh.cal >= 100 ? 3.4 : 1.8)), "rock", "clear");
            if (isBBSh) {
              game.particles.emitCrashBurst(sh.gx, iy + 5.0, sh.gz, 6.8, "sand", "clear");
            }
          }
        }
        if (!hitWater && this.world && this.world.addCrater) {
          const crR = sh.cal >= 400 ? 16.5 : (sh.cal >= 300 ? 13.5 : (sh.cal >= 150 ? 9.5 : (sh.cal >= 100 ? 6.5 : 3.8)));
          const crD = sh.cal >= 400 ? 4.4  : (sh.cal >= 300 ? 3.5  : (sh.cal >= 150 ? 2.5 : (sh.cal >= 100 ? 1.8 : 1.0)));
          if (this.world.addCrater(sh.gx, sh.gz, crR, crD) && sh.fromPlayer && game && game.network && game.network.send) {
            game.network.send({ type: "crater_add", x: sh.gx, z: sh.gz, r: crR, d: crD });
          }
          if (game && game.audio && game.audio.playArtilleryExplosion) {
            const lp = game._getLiveListenerPos ? game._getLiveListenerPos() : (game.vehicle ? game.vehicle.pos : null);
            const distM = lp ? Math.hypot(sh.gx - lp.x, sh.gz - lp.z) : 120;
            if (distM < 900) {
              const vol = Math.max(0.18, Math.min(1.15, (sh.cal >= 300 ? 1.15 : 0.72) * (1.0 - distM / 950)));
              game.audio.playArtilleryExplosion(vol);
            }
          }
        }
        if (sh.fromPlayer && game) {
          const bbDmg = sh.cal >= 380 ? (sh.shellType === "AP" ? 580 : 460) : (sh.cal >= 200 ? (sh.shellType === "AP" ? 410 : 320) : (sh.cal >= 75 ? (sh.shellType === "AP" ? 210 : 155) : 45));
          if (game.oceanCryptids && typeof game.oceanCryptids.applyWeaponHit === "function") {
            const hitOc = game.oceanCryptids.applyWeaponHit(sh.gx, iy, sh.gz, bbDmg, ap ? ap.gx : sh.gx, ap ? ap.gz : sh.gz, null, game.audio, game.ui, game.network);
            if (hitOc && hitOc.hit && game.showCombatHitmarker) game.showCombatHitmarker("crit", `NAVAL ${sh.cal}mm ${sh.shellType} HIT!`);
          }
          if (game.aiFortress && game.aiFortress.applyExplosionAt) {
            game.aiFortress.applyExplosionAt(sh.gx, iy, sh.gz, sh.cal >= 200 ? 42 : (sh.cal >= 75 ? 24 : 10), bbDmg * 1.2, game);
          }
        }
      }

      if (exploded) {
        this.scene.remove(sh.mesh);
        this.activeNavalShells.splice(i, 1);
      }
    }
  },

  spawnRemoteNavalProjectile(msg, game) {
    if (!msg || !this.scene || !this.world) return;
    if (!this.activeNavalShells) this.activeNavalShells = [];
    const ox = Number(msg.x) || 0, oy = Number(msg.y) || 0, oz = Number(msg.z) || 0;
    const vx = Number(msg.vx) || 0, vy = Number(msg.vy) || 0, vz = Number(msg.vz) || 0;
    const cal = Number(msg.cal) || 127;
    const st = msg.st || "HE";
    const isMoskit = !!msg.isMoskit;
    const spd = Math.hypot(vx, vy, vz) || 1;
    const dx = vx / spd, dy = vy / spd, dz = vz / spd;
    const tracerColors = { HE: 0xffb703, AP: 0x38bdf8, VT: 0xfef08a };
    const shScale = isMoskit ? 2.4 : (cal >= 380 ? 2.25 : (cal >= 300 ? 1.75 : (cal >= 150 ? 1.05 : 0.72)));
    const mesh = (KK.OrdnanceMeshFactory && KK.OrdnanceMeshFactory.createShellMesh)
      ? KK.OrdnanceMeshFactory.createShellMesh(cal, { scale: shScale, bodyColor: isMoskit ? 0xd8e0e8 : 0x262d36, tracerColor: isMoskit ? 0xff7b1c : (tracerColors[st] || 0xffb703) })
      : new THREE.Mesh(this._navalShellGeo || (this._navalShellGeo = new THREE.SphereGeometry(0.42, 7, 6)), new THREE.MeshBasicMaterial({ color: tracerColors[st] || 0xffaa22 }));
    this.world.toLocal(ox, oy, oz, mesh.position);
    mesh.lookAt(mesh.position.x + dx * 10, mesh.position.y + dy * 10, mesh.position.z + dz * 10);
    this.scene.add(mesh);

    this.activeNavalShells.push({
      mesh, fromPlayer: false, isRemoteVisual: true, shellType: st, cal,
      isMoskit, age: 0, targetId: null, aimYaw: Number(msg.aimYaw) || Math.atan2(dx, dz),
      spd, maxSpd: 340,
      gx: ox, gy: oy, gz: oz, vx, vy, vz,
      life: isMoskit ? 22.0 : (cal >= 200 ? 18.0 : 8.0), smokeCd: 0
    });
    this._spawnNavalMuzzleBlast(ox, oy, oz, dx, dy, dz, cal, game ? game.particles : null);
    if (game && game.audio && game.audio.playTank125mmBlast) {
      const lp = (game._getLiveListenerPos && game._getLiveListenerPos()) || (this.activeBoat ? { x: this.activeBoat.gx, z: this.activeBoat.gz } : { x: ox, z: oz });
      const dist = Math.hypot(ox - lp.x, oz - lp.z);
      if (dist < 3200) game.audio.playTank125mmBlast(Math.min(155, cal), dist);
    }
  },

  applyRemoteNavalHit(msg, game) {
    const ab = this.activeBoat;
    if (!msg || !ab || ab.sunk) return;
    const dmg = Math.max(0, Number(msg.dmg) || 0);
    if (dmg <= 0) return;
    this.applyBoatDamage(ab, dmg, {
      breachComp: msg.breachComp,
      multiComp: msg.multiComp || 1,
      breachRate: Number(msg.breachRate) || 0.08,
      fireChance: Number(msg.fireChance) || 0.4,
      rollKick: Number(msg.rollKick) || 0,
      source: msg.source || "ENEMY WARSHIP",
      game
    });
    if (game) {
      game.camShake = Math.max(game.camShake || 0, dmg >= 400 ? 1.15 : 0.65);
      if (game.particles) game.particles.emitCrashBurst(ab.gx, (ab.gy || -32) + (ab.spec.deckY || 4) + 1.5, ab.gz, dmg >= 400 ? 5.2 : 2.8, "rock", "clear");
      if (game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(dmg >= 400 ? 1.1 : 0.8);
    }
  },

  _resolveNavalArmorHit(sh, tb, locX, locZ, hy, halfL, seaL) {
    const sp = tb.spec || {};
    const deckTop = (tb.gy || seaL) + (sp.deckY || 4.0);
    const isSuperstructure = hy > deckTop + 3.8;
    const isCitadel = !isSuperstructure && Math.abs(locZ) < halfL * 0.36;
    const cal = sh.cal || 127;
    const isAP = sh.shellType === "AP" || !!sh.isMoskit;

    // Calculate horizontal impact angle against target hull broadside normal (0° = flat broadside, 90° = bow/stern grazing)
    const shSpdH = Math.hypot(sh.vx || 0, sh.vz || 0) || 1;
    const shDirX = (sh.vx || 0) / shSpdH, shDirZ = (sh.vz || 0) / shSpdH;
    const normX = Math.cos(tb.yaw || 0), normZ = -Math.sin(tb.yaw || 0);
    const cosInc = Math.min(1, Math.max(0.05, Math.abs(shDirX * normX + shDirZ * normZ)));
    const angleDeg = Math.round(Math.acos(cosInc) * (180 / Math.PI));

    // Armor thickness by hit zone (Main Belt vs Bow/Stern vs Superstructure)
    const baseBelt = sp.armorBeltMm || (sp.isBattleship ? 260 : (sp.id === "liberty" ? 55 : 22));
    const zoneArmor = isSuperstructure ? Math.max(12, baseBelt * 0.25) : (isCitadel ? baseBelt : Math.max(16, baseBelt * 0.48));
    const effMm = Math.round(zoneArmor / Math.max(0.28, cosInc));

    // Shell penetration (mm RHA)
    const penMm = sh.isMoskit ? 560
      : (cal >= 380 ? (isAP ? 620 : 140)
      : (cal >= 200 ? (isAP ? 440 : 105)
      : (cal >= 140 ? (isAP ? 210 : 60)
      : (cal >= 100 ? (isAP ? 165 : 48)
      : (cal >= 70 ? 78 : 38)))));

    // Base per-shell damage scaled for tactical 4-8 salvo battleship duels
    const baseDmg = sh.isMoskit ? 540
      : (cal >= 380 ? (isAP ? 265 : 215)
      : (cal >= 200 ? (isAP ? 175 : 145)
      : (cal >= 100 ? (isAP ? 88 : 72)
      : (cal >= 70 ? 36 : 16))));

    const maxHp = tb.maxHp || sp.maxHp || 1000;
    const curHp = tb.hp !== undefined ? tb.hp : maxHp;
    const hpRatio = curHp / Math.max(1, maxHp);

    // 1) Ricochet off heavily angled armored belt (>64° off broadside normal)
    const isBounce = !sh.isMoskit && isAP && !isSuperstructure && zoneArmor >= 50 && angleDeg > 64;
    // 2) Non-penetration / shatter against thick belt armor
    const isNonPen = !isBounce && penMm < effMm * 0.85;
    // 3) Clean citadel penetration & rare earned magazine detonation (only on damaged ships <45% HP at clean broadside!)
    const isCitadelPen = !isBounce && !isNonPen && isCitadel && isAP && penMm >= effMm * 1.10 && angleDeg < 50;
    const isMagDet = isCitadelPen && hpRatio < 0.45 && angleDeg < 42 && Math.random() < (sh.isMoskit ? 0.12 : (cal >= 300 ? 0.05 : 0.015));

    let effDmg = baseDmg;
    let verdict = "PENETRATION";
    let markerText = `${sh.isMoskit ? "MOSKIT" : cal + "mm"} PEN!`;
    let breachRate = sh.isMoskit ? 0.042 : (cal >= 380 ? 0.030 : (cal >= 200 ? 0.022 : (cal >= 100 ? 0.014 : 0.006)));
    let fireChance = sh.isMoskit ? 0.45 : (sh.shellType === "HE" ? 0.36 : 0.14);
    let rollMag = sh.isMoskit ? 0.14 : (cal >= 300 ? 0.08 : 0.035);
    let modules = isSuperstructure ? ["SUPERSTRUCTURE", "FIRE"] : (isCitadel ? ["BOILERS", "FLOODING"] : ["BULKHEAD", "FLOODING"]);

    if (isBounce) {
      effDmg = Math.round(baseDmg * 0.10);
      verdict = "RICOCHET (ANGLED BELT)";
      markerText = `RICOCHET (${angleDeg}°)`;
      breachRate = 0;
      fireChance = 0;
      rollMag *= 0.2;
      modules = ["DEFLECTED"];
    } else if (isNonPen) {
      effDmg = Math.round(baseDmg * (sh.shellType === "HE" ? 0.38 : 0.22));
      verdict = sh.shellType === "HE" ? "HE SPLASH / SUPERSTRUCTURE" : "NON-PENETRATION";
      markerText = sh.shellType === "HE" ? `HE SPLASH (${cal}mm)` : `NON-PEN (${effMm}mm BELT)`;
      breachRate = sh.shellType === "HE" ? 0.005 : 0;
      fireChance = sh.shellType === "HE" ? 0.32 : 0.04;
      rollMag *= 0.35;
      modules = sh.shellType === "HE" ? ["SUPERSTRUCTURE", "FIRE"] : ["BELT ARMOR"];
    } else if (isMagDet) {
      effDmg = Math.round(Math.max(baseDmg * 2.2, maxHp * 0.32));
      verdict = "MAGAZINE DETONATION";
      markerText = "MAGAZINE DETONATION!";
      breachRate = 0.065;
      fireChance = 0.85;
      rollMag *= 1.65;
      modules = ["MAGAZINE", "BOILERS", "HULL BREACH"];
    } else if (isCitadelPen) {
      effDmg = Math.round(baseDmg * 1.35);
      verdict = "CITADEL PENETRATION";
      markerText = `CITADEL! (${sh.isMoskit ? "MOSKIT" : cal + "mm"})`;
      breachRate *= 1.25;
      modules = ["CITADEL", "BOILERS", "FLOODING"];
    } else if (isSuperstructure) {
      effDmg = Math.round(baseDmg * 0.72);
      breachRate = 0;
      modules = ["SUPERSTRUCTURE", "FIRE"];
    }

    const zoneLbl = isSuperstructure ? "SUPERSTRUCTURE / BRIDGE" : (isCitadel ? "ARMORED CITADEL BELT" : (locZ > 0 ? "BOW COMPARTMENT" : "STERN / STEERING"));
    const sideKey = isSuperstructure ? "turret" : (isCitadel ? "side" : (locZ > 0 ? "front" : "rear"));
    return {
      effDmg, penMm, effMm, angleDeg, verdict, markerText, zoneLbl, sideKey, modules,
      isBounce, isNonPen, isCitadelPen, isMagDet,
      multiComp: isMagDet ? 2 : 1,
      breachRate, fireChance, rollMag
    };
  },

  // Scarily accurate, ship-class-scaled IRL catastrophic naval detonation (Speedboat fuel blast -> HMS Barham -> IJN Yamato 540m mushroom cloud!):
  // blinding white-gold flash + screen flare, vertical cordite fire-jet pillar, Wilson condensation vapor dome,
  // towering water-column skirt, boiling 9-lobe black mushroom cloud with molten underbelly, Mach ocean shockwave ring,
  // flaming steel debris with soot trails, sub-bass pressure thump & real AoE blast damage!
  triggerNavalCatastrophicExplosion(gx, gy, gz, spec = {}, opts = {}) {
    if (!this.scene || !this.world) return;
    if (!this._navalCatFx) this._navalCatFx = [];
    const game = opts.game || window._kkGame || null;
    const seaL = this.world.seaLevel !== undefined ? this.world.seaLevel : -32;
    const isMagDet = !!opts.isMagDet;
    const sid = (spec && spec.id) || "";
    const len = (spec && spec.len) ? spec.len : 80;
    const isBB = !!(spec && spec.isBattleship) || len >= 150;

    // Exact displacement & munitions yield scaling per vessel class!
    let yieldScale = 0.55;
    if (sid === "sovetsky_soyuz" || len >= 230) yieldScale = 3.25;      // 65,000t Yamato-scale 406mm magazines (~540m plume)
    else if (sid === "marat" || isBB)           yieldScale = 2.30;      // 26,000t HMS Barham-scale 305mm magazines (~375m plume)
    else if (sid === "lun_ekranoplan")          yieldScale = 1.55;      // 6× supersonic P-270 Moskit ramjet fuel + warheads (~240m plume)
    else if (sid === "liberty" || len >= 95)    yieldScale = 1.35;      // 112m WW2 ammunition cargo ship (~210m plume)
    else if (sid === "zubr" || len >= 45)       yieldScale = 0.92;      // 52m LCAC gas-turbines + 30mm mags (~135m plume)
    else if (sid === "serna" || len >= 22)      yieldScale = 0.62;      // 28m landing barge (~88m plume)
    else if (sid === "patrol" || len >= 12)     yieldScale = 0.42;      // 15m patrol craft (~58m plume)
    else                                        yieldScale = 0.28;      // 9m speedboat (~38m fuel flash)
    const scale = yieldScale * (isMagDet ? 1.24 : 1.0);

    const blastR = Math.round(150 * scale);
    const baseBlastDmg = Math.round(1350 * Math.pow(scale, 1.15));
    const maxAge = Math.min(24.0, 9.0 + scale * 4.5);

    // Broadcast massive detonation visual to multiplayer peers
    if (opts.broadcast && game && game.network && game.network.mode !== "offline" && game.network.send) {
      game.network.send({
        type: "boat_detonate",
        x: +gx.toFixed(1), y: +Math.max(seaL, gy).toFixed(1), z: +gz.toFixed(1),
        boatId: sid, len: Math.round(len), isBB: isBB ? 1 : 0,
        name: (spec && spec.name) || "WARSHIP", isMagDet: isMagDet ? 1 : 0
      });
    }

    // 1. Massive initial particle wall: incandescent cordite jet, rolling soot clouds & water-column curtain!
    if (game && game.particles) {
      const p = game.particles;
      p.emitCrashBurst(gx, seaL + 3.0, gz, Math.min(26, 10.0 * scale), "rock", "clear");
      p.emitCrashBurst(gx, seaL + 14.0 * scale, gz, Math.min(20, 7.5 * scale), "sand", "clear");
      const splashN = Math.min(18, Math.max(6, Math.round(6 + scale * 4)));
      for (let w = 0; w < splashN; w++) {
        const wa = (w / splashN) * Math.PI * 2;
        const wr = (10 + Math.random() * 24) * scale;
        p.emitWaterSplash(gx + Math.cos(wa) * wr, seaL + 1.5, gz + Math.sin(wa) * wr, (12 + Math.random() * 14) * scale);
      }
      const pCount = Math.min(110, Math.round(36 + scale * 24));
      for (let k = 0; k < pCount; k++) {
        const ang = Math.random() * Math.PI * 2;
        const isJet = k < pCount * 0.22;
        const isFire = k < pCount * 0.60;
        const horiz = isJet ? (3 + Math.random() * 16) * scale : (10 + Math.random() * 58) * scale;
        const vert  = isJet ? (52 + Math.random() * 78) * scale : ((isFire ? 24 : 16) + Math.random() * (isFire ? 48 : 30)) * scale;
        p.emitRGB(
          gx + (Math.random() - 0.5) * (isJet ? 12 : 26) * scale,
          seaL + 2.5 + Math.random() * 16 * scale,
          gz + (Math.random() - 0.5) * (isJet ? 12 : 26) * scale,
          Math.cos(ang) * horiz, vert, Math.sin(ang) * horiz,
          isJet ? 1.0 : (isFire ? 1.0 : 0.06),
          isJet ? 0.94 : (isFire ? (0.24 + Math.random() * 0.42) : 0.06),
          isJet ? 0.68 : (isFire ? 0.03 : 0.07),
          (isJet ? (7.5 + Math.random() * 4.5) : (isFire ? (11.0 + Math.random() * 8.0) : (16.0 + Math.random() * 11.0))) * scale,
          isFire ? -4.2 : 2.8,
          isJet ? 3.8 : (isFire ? 6.5 : 12.0)
        );
      }
    }

    // 2. Volumetric 3D Catastrophic Plume: Flash, Cordite Fire-Jet, Wilson Vapor Dome, Water Skirt & 9-Lobe Boiling Mushroom Cloud!
    const fxGrp = new THREE.Group();
    this.world.toLocal(gx, seaL + 1.2, gz, fxGrp.position);

    const matFlash = new THREE.MeshBasicMaterial({ color: 0xfff9dd, transparent: true, opacity: 0.99, blending: THREE.AdditiveBlending, depthWrite: false });
    const flashDome = new THREE.Mesh(new THREE.SphereGeometry(11.0 * scale, 18, 14), matFlash);
    fxGrp.add(flashDome);

    // Translucent white Wilson-cloud pressure condensation dome (iconic on multi-ton naval blasts!)
    const matWilson = new THREE.MeshBasicMaterial({ color: 0xebf7ff, transparent: true, opacity: scale >= 0.9 ? 0.42 : 0.0, side: THREE.DoubleSide, depthWrite: false });
    const wilsonDome = new THREE.Mesh(new THREE.SphereGeometry(18.0 * scale, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), matWilson);
    fxGrp.add(wilsonDome);

    // Towering vertical incandescent cordite fire-jet shooting straight out of the magazines!
    const matJet = new THREE.MeshBasicMaterial({ color: 0xffaa2b, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
    const fireJet = new THREE.Mesh(new THREE.CylinderGeometry(7.5 * scale, 13.0 * scale, 36.0 * scale, 14, 1, false), matJet);
    fireJet.position.y = 16.0 * scale;
    fxGrp.add(fireJet);

    // Churning white water-column skirt around the hull base (HMS Barham / Baker blast curtain)
    const matSkirt = new THREE.MeshBasicMaterial({ color: 0xdbeeff, transparent: true, opacity: 0.72, depthWrite: false });
    const waterSkirt = new THREE.Mesh(new THREE.CylinderGeometry(16.0 * scale, 26.0 * scale, 22.0 * scale, 18, 1, true), matSkirt);
    waterSkirt.position.y = 9.0 * scale;
    fxGrp.add(waterSkirt);

    // Primary molten orange-red fireball core + glowing underbelly inside the mushroom cap
    const matFire = new THREE.MeshBasicMaterial({ color: 0xff4508, transparent: true, opacity: 0.94, depthWrite: false });
    const fireDome = new THREE.Mesh(new THREE.SphereGeometry(13.5 * scale, 18, 14), matFire);
    fxGrp.add(fireDome);

    const matUnder = new THREE.MeshBasicMaterial({ color: 0xff5e14, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
    const emberCore = new THREE.Mesh(new THREE.SphereGeometry(15.0 * scale, 16, 12), matUnder);
    emberCore.scale.set(1.45, 0.58, 1.45);
    emberCore.position.y = 26.0 * scale;
    fxGrp.add(emberCore);

    // Thick pitch-black mushroom stem
    const matStem = new THREE.MeshBasicMaterial({ color: 0x131214, transparent: true, opacity: 0.92, depthWrite: false });
    const smokeStem = new THREE.Mesh(new THREE.CylinderGeometry(7.5 * scale, 16.5 * scale, 42.0 * scale, 16, 1, false), matStem);
    smokeStem.position.y = 18.0 * scale;
    fxGrp.add(smokeStem);

    // Boiling 9-lobe asymmetric black mushroom cap (NOT a single smooth ball!)
    const capGrp = new THREE.Group();
    capGrp.position.y = 34.0 * scale;
    const lobeGeo = new THREE.SphereGeometry(1.0, 14, 10);
    const matCapDark = new THREE.MeshBasicMaterial({ color: 0x101012, transparent: true, opacity: 0.94, depthWrite: false });
    const matCapSoot = new THREE.MeshBasicMaterial({ color: 0x221b18, transparent: true, opacity: 0.90, depthWrite: false });
    const smokeLobes = [];
    for (let li = 0; li < 9; li++) {
      const isCenter = li === 0;
      const ang = ((li - 1) / 8) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const rad = isCenter ? 0 : (11.0 + Math.random() * 7.5) * scale;
      const yOff = isCenter ? (7.5 * scale) : ((Math.random() - 0.35) * 7.5 * scale);
      const rSz = (isCenter ? 16.5 : (10.5 + Math.random() * 5.0)) * scale;
      const lm = new THREE.Mesh(lobeGeo, li % 2 === 0 ? matCapDark : matCapSoot);
      lm.position.set(Math.cos(ang) * rad, yOff, Math.sin(ang) * rad);
      lm.scale.set(rSz * 1.18, rSz * 0.78, rSz * 1.18);
      capGrp.add(lm);
      smokeLobes.push({ mesh: lm, bx: Math.cos(ang) * rad, by: yOff, bz: Math.sin(ang) * rad, rSz, ang });
    }
    fxGrp.add(capGrp);

    // Mach-1 ocean pressure shockwave & incandescent heat rings
    const matRing = new THREE.MeshBasicMaterial({ color: 0xe6f7ff, transparent: true, opacity: 0.92, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    const shockRing = new THREE.Mesh(new THREE.RingGeometry(8.0 * scale, 16.0 * scale, 36), matRing);
    shockRing.rotation.x = -Math.PI * 0.5;
    shockRing.position.y = 0.9;
    fxGrp.add(shockRing);

    const matHeat = new THREE.MeshBasicMaterial({ color: 0xff7b14, transparent: true, opacity: 0.84, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    const heatRing = new THREE.Mesh(new THREE.RingGeometry(5.0 * scale, 11.5 * scale, 32), matHeat);
    heatRing.rotation.x = -Math.PI * 0.5;
    heatRing.position.y = 1.8;
    fxGrp.add(heatRing);

    // Flaming steel hull plates, girders & severed turret chunks launched hundreds of meters into the sky!
    const debris = [];
    const debCount = Math.min(30, Math.max(8, Math.round(8 + scale * 8)));
    const debGeo = new THREE.BoxGeometry(1, 1, 1);
    const debMatHot = new THREE.MeshBasicMaterial({ color: 0xff5a12 });
    const debMatDark = new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.85, metalness: 0.55 });
    for (let di = 0; di < debCount; di++) {
      const isTurretChunk = (isBB && di === 0);
      const m = new THREE.Mesh(debGeo, di % 3 === 0 ? debMatHot : debMatDark);
      const sx = isTurretChunk ? (5.5 * Math.min(2.0, scale * 0.65)) : ((1.4 + Math.random() * 3.8) * Math.min(2.2, scale));
      const sy = isTurretChunk ? (3.2 * Math.min(2.0, scale * 0.65)) : ((0.35 + Math.random() * 1.0) * Math.min(2.2, scale));
      const sz = isTurretChunk ? (7.0 * Math.min(2.0, scale * 0.65)) : ((1.8 + Math.random() * 5.2) * Math.min(2.2, scale));
      m.scale.set(sx, sy, sz);
      const da = Math.random() * Math.PI * 2;
      const dSpd = (18 + Math.random() * 62) * Math.sqrt(scale);
      fxGrp.add(m);
      debris.push({
        mesh: m, hot: (di % 3 === 0 || isTurretChunk),
        vx: Math.cos(da) * dSpd,
        vy: (32 + Math.random() * 72) * Math.sqrt(scale),
        vz: Math.sin(da) * dSpd,
        rx: (Math.random() - 0.5) * 6.5,
        ry: (Math.random() - 0.5) * 6.5,
        rz: (Math.random() - 0.5) * 6.5,
        splashed: false
      });
    }

    this.scene.add(fxGrp);
    this._navalCatFx.push({
      grp: fxGrp, gx, gy: seaL, gz, scale,
      flashDome, wilsonDome, fireJet, waterSkirt, fireDome, emberCore, smokeStem, capGrp, smokeLobes, shockRing, heatRing,
      matFlash, matWilson, matJet, matSkirt, matFire, matUnder, matStem, matCapDark, matCapSoot, matRing, matHeat,
      lobeGeo, debGeo, debMatHot, debMatDark, debris,
      age: 0, maxAge, cookoffStage: 0
    });

    // 3. Blinding screen flash + violent camera shake + deep sub-bass pressure thump & rolling detonation roar!
    const lp = (game && game._getLiveListenerPos && game._getLiveListenerPos())
      || (this.activeBoat ? { x: this.activeBoat.gx, z: this.activeBoat.gz } : { x: gx, z: gz });
    const listenDist = Math.hypot(gx - lp.x, gz - lp.z);
    if (game) {
      const flashRange = blastR * 4.2;
      if (listenDist < flashRange && scale >= 0.6 && typeof document !== "undefined") {
        const flAlpha = Math.min(0.88, (1.0 - listenDist / flashRange) * (0.42 + scale * 0.22));
        let flEl = document.getElementById("kk-naval-flash");
        if (!flEl) {
          flEl = document.createElement("div");
          flEl.id = "kk-naval-flash";
          flEl.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:9998;background:radial-gradient(circle, rgba(255,250,220,1) 0%, rgba(255,155,45,0.85) 65%, rgba(255,80,10,0.4) 100%);opacity:0;transition:opacity 0.65s ease-out;";
          document.body.appendChild(flEl);
        }
        flEl.style.transition = "none";
        flEl.style.opacity = flAlpha.toFixed(2);
        requestAnimationFrame(() => {
          flEl.style.transition = `opacity ${(0.45 + Math.min(0.65, scale * 0.22)).toFixed(2)}s ease-out`;
          flEl.style.opacity = "0";
        });
      }

      const shakeAmt = Math.max(0, (1.0 - listenDist / (blastR * 3.4)) * Math.min(3.8, 1.2 + scale * 1.1));
      if (shakeAmt > 0.04) game.camShake = Math.max(game.camShake || 0, shakeAmt);

      if (game.audio) {
        const vol = Math.max(0.28, Math.min(2.0, (1.55 - listenDist / (2400 * Math.max(1, scale * 0.7))) * Math.sqrt(scale)));
        // Deep sub-bass 32Hz chest-thump + low-passed tearing cordite roar via WebAudio!
        try {
          const ctx = game.audio.ctx;
          if (ctx && ctx.state === "running") {
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gSub = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(58, now);
            osc.frequency.exponentialRampToValueAtTime(22, now + Math.min(2.6, 0.9 + scale * 0.6));
            gSub.gain.setValueAtTime(Math.min(0.95, 0.35 * vol), now);
            gSub.gain.exponentialRampToValueAtTime(0.001, now + Math.min(3.2, 1.1 + scale * 0.75));
            osc.connect(gSub);
            gSub.connect(game.audio.master || ctx.destination);
            osc.start(now);
            osc.stop(now + 3.4);
          }
        } catch (_) {}
        if (game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(Math.min(1.8, vol));
        if (game.audio.playTank125mmBlast && listenDist < 7000) game.audio.playTank125mmBlast(155, listenDist * 0.42);
        setTimeout(() => { if (game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(Math.min(1.6, vol * 0.92)); }, 360);
        if (scale >= 1.0) {
          setTimeout(() => { if (game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(Math.min(1.5, vol * 0.82)); }, 980);
          setTimeout(() => { if (game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(Math.min(1.3, vol * 0.68)); }, 1950);
        }
      }
    }

    // 4. MASSIVE AoE BLAST SHOCKWAVE DAMAGE to nearby ships, vehicles, aircraft, fortress & cryptids!
    if (opts.noAoE) return;
    const srcName = `${((spec && spec.name) || "WARSHIP").toUpperCase()} ${isMagDet ? "MAGAZINE BLAST" : "BOILER DETONATION"}`;

    // 4a. Nearby local spawned ships (including player's own ship if too close!)
    if (this.spawnedBoats && this.spawnedBoats.length > 0) {
      for (let bi = 0; bi < this.spawnedBoats.length; bi++) {
        const ob = this.spawnedBoats[bi];
        if (!ob || ob === opts.sourceBoat || ob.sunk) continue;
        const d = Math.hypot(ob.gx - gx, ob.gz - gz);
        if (d < blastR) {
          const f = Math.max(0.12, 1.0 - d / blastR);
          const pushAng = Math.atan2(ob.gx - gx, ob.gz - gz);
          const pushStr = (16 * scale) * f;
          this.applyBoatDamage(ob, Math.round(baseBlastDmg * f), {
            multiComp: f > 0.45 ? 2 : 1,
            breachRate: +(0.065 * f).toFixed(3),
            fireChance: Math.min(0.92, 0.38 + f * 0.55),
            rollKick: (Math.random() < 0.5 ? -1 : 1) * Math.min(0.95, 0.42 * scale * f),
            pushX: Math.sin(pushAng) * pushStr,
            pushZ: Math.cos(pushAng) * pushStr,
            source: srcName,
            game
          });
        }
      }
    }

    // 4b. Nearby remote multiplayer ships (send shockwave boat_hit!)
    if (this.remoteBoats && this.remoteBoats.size > 0 && game && game.network && game.network.mode !== "offline" && game.network.send) {
      for (const [pid, rb] of this.remoteBoats.entries()) {
        if (!rb || pid === opts.sourceRemotePeerId || rb.sunk) continue;
        const d = Math.hypot(rb.gx - gx, rb.gz - gz);
        if (d < blastR) {
          const f = Math.max(0.12, 1.0 - d / blastR);
          game.network.send({
            type: "boat_hit",
            targetPeerId: pid,
            dmg: Math.round(baseBlastDmg * f),
            breachComp: Math.floor(Math.random() * ((rb.spec && rb.spec.compartments) || 4)),
            multiComp: f > 0.45 ? 2 : 1,
            breachRate: +(0.065 * f).toFixed(3),
            fireChance: +Math.min(0.92, 0.38 + f * 0.55).toFixed(2),
            rollKick: +((Math.random() < 0.5 ? -1 : 1) * Math.min(0.95, 0.42 * scale * f)).toFixed(3),
            source: srcName
          });
        }
      }
    }

    // 4c. Nearby enemy AI warships
    if (this.enemyBoats && this.enemyBoats.length > 0) {
      for (let ei = 0; ei < this.enemyBoats.length; ei++) {
        const eb = this.enemyBoats[ei];
        if (!eb || eb === opts.sourceEnemy || eb.sinking) continue;
        const d = Math.hypot(eb.gx - gx, eb.gz - gz);
        if (d < blastR) {
          const f = Math.max(0.15, 1.0 - d / blastR);
          eb.hp -= Math.round(baseBlastDmg * f);
          if (eb.hp <= 0) {
            eb.sinking = true;
            this.triggerNavalCatastrophicExplosion(eb.gx, seaL, eb.gz, { len: eb.len || 45, width: 10, isBattleship: false, name: eb.name }, { isMagDet: false, sourceEnemy: eb, game, broadcast: true });
          }
        }
      }
    }

    // 4d. Nearby player ground vehicle / tank
    if (game && game.vehicle && game.vehicle.pos && !this.activeBoat) {
      const vp = game.vehicle.pos;
      const d = Math.hypot(vp.x - gx, vp.z - gz);
      if (d < blastR) {
        const f = Math.max(0.12, 1.0 - d / blastR);
        const h = game.vehicle.vState && game.vehicle.vState.health;
        if (h) {
          h.body = Math.max(0, (h.body || 100) - Math.round(70 * f));
          h.engine = Math.max(0, (h.engine || 100) - Math.round(52 * f));
          h.glass = Math.max(0, (h.glass !== undefined ? h.glass : 100) - Math.round(90 * f));
        }
        if (game.vehicle.vel) {
          const pAng = Math.atan2(vp.x - gx, vp.z - gz);
          game.vehicle.vel.x += Math.sin(pAng) * (22 * scale) * f;
          game.vehicle.vel.y += (8 * scale) * f;
          game.vehicle.vel.z += Math.cos(pAng) * (22 * scale) * f;
        }
        if (game.ui) game.ui.toast(`💥 SHOCKWAVE HIT FROM ${srcName}!`, true);
      }
    }

    // 4e. Nearby low-flying player aircraft
    if (game && game.planes && game.planes.activePlane && game.planes.damageLocalPlane) {
      const pl = game.planes.activePlane;
      const d = Math.hypot(pl.gx - gx, pl.gy - (seaL + 40 * scale), pl.gz - gz);
      if (d < blastR * 1.25) {
        const f = Math.max(0.15, 1.0 - d / (blastR * 1.25));
        game.planes.damageLocalPlane(Math.round(115 * f), srcName, game);
      }
    }

    // 4f. Nearby Bastion-140 AI Fortress & Ocean Cryptids
    if (game && game.aiFortress && game.aiFortress.applyExplosionAt) {
      game.aiFortress.applyExplosionAt(gx, seaL + 2.0, gz, blastR, baseBlastDmg, game);
    }
    if (game && game.oceanCryptids && game.oceanCryptids.applyWeaponHit) {
      game.oceanCryptids.applyWeaponHit(gx, seaL + 2.0, gz, baseBlastDmg, gx, gz, null, game.audio, game.ui, game.network);
    }
  },

  _updateNavalCatastrophicExplosions(dt, game) {
    const seaL = this.world.seaLevel !== undefined ? this.world.seaLevel : -32;
    for (let i = this._navalCatFx.length - 1; i >= 0; i--) {
      const fx = this._navalCatFx[i];
      fx.age += dt;
      const p = Math.min(1, fx.age / fx.maxAge);
      const s = fx.scale;

      // Staggered secondary magazine / boiler cookoffs!
      if (game && game.particles) {
        if (fx.cookoffStage === 0 && fx.age > 0.45) {
          fx.cookoffStage = 1;
          game.particles.emitCrashBurst(fx.gx + (Math.random() - 0.5) * 20 * s, seaL + 8 * s, fx.gz + (Math.random() - 0.5) * 20 * s, Math.min(20, 9.5 * s), "rock", "clear");
        } else if (fx.cookoffStage === 1 && fx.age > 1.35) {
          fx.cookoffStage = 2;
          game.particles.emitCrashBurst(fx.gx + (Math.random() - 0.5) * 26 * s, seaL + 14 * s, fx.gz + (Math.random() - 0.5) * 26 * s, Math.min(18, 8.5 * s), "rock", "clear");
        } else if (fx.cookoffStage === 2 && fx.age > 2.6 && s >= 1.0) {
          fx.cookoffStage = 3;
          game.particles.emitCrashBurst(fx.gx + (Math.random() - 0.5) * 22 * s, seaL + 18 * s, fx.gz + (Math.random() - 0.5) * 22 * s, Math.min(16, 7.5 * s), "rock", "clear");
          game.particles.emitWaterSplash(fx.gx, seaL + 2.5, fx.gz, Math.min(26, 14.0 * s));
        }
        // Continuous boiling fiery soot column feeding the mushroom cap!
        if (p < 0.78 && Math.random() < dt * 20) {
          const isHot = p < 0.28;
          game.particles.emitRGB(
            fx.gx + (Math.random() - 0.5) * 28 * s,
            seaL + (10 + p * 110) * s,
            fx.gz + (Math.random() - 0.5) * 28 * s,
            (Math.random() - 0.5) * 10 * s, (16 + Math.random() * 18) * s, (Math.random() - 0.5) * 10 * s,
            isHot ? 1.0 : 0.08, isHot ? 0.34 : 0.08, isHot ? 0.04 : 0.09,
            (12 + p * 20) * s, 1.8, 5.2
          );
        }
      }

      // 1. Blinding white-gold flash dome
      const flP = Math.min(1, fx.age / 0.85);
      fx.flashDome.scale.setScalar(1.0 + flP * 5.6);
      fx.matFlash.opacity = Math.max(0, (1 - flP) * (1 - flP) * 0.99);

      // 2. Wilson condensation vapor dome expands rapidly then evaporates
      if (s >= 0.9) {
        const wP = Math.min(1, fx.age / 1.35);
        fx.wilsonDome.scale.setScalar(1.0 + wP * 5.2);
        fx.matWilson.opacity = Math.max(0, Math.sin(wP * Math.PI) * 0.42);
      }

      // 3. Vertical incandescent cordite fire-jet pillar shooting out of magazines
      const jP = Math.min(1, fx.age / 2.6);
      fx.fireJet.scale.set(1.0 + jP * 1.4, 0.6 + jP * 3.8, 1.0 + jP * 1.4);
      fx.fireJet.position.y = (14 + jP * 58) * s;
      fx.matJet.opacity = Math.max(0, (1 - jP) * (1 - jP) * 0.95);

      // 4. Water-column base skirt rises then crashes back into the sea
      const skP = Math.min(1, fx.age / 5.5);
      const skArc = Math.sin(skP * Math.PI);
      fx.waterSkirt.scale.set(1.0 + skP * 2.2, 0.4 + skArc * 2.4, 1.0 + skP * 2.2);
      fx.waterSkirt.position.y = (4 + skArc * 20) * s;
      fx.matSkirt.opacity = Math.max(0, skArc * 0.72);

      // 5. Primary fireball rises & cools into the glowing underbelly
      const fbP = Math.min(1, fx.age / 4.8);
      fx.fireDome.scale.set(1.0 + fbP * 4.5, 1.0 + fbP * 5.0, 1.0 + fbP * 4.5);
      fx.fireDome.position.y = fbP * 76.0 * s;
      fx.matFire.opacity = Math.max(0, (1 - fbP) * 0.94);
      fx.matFire.color.setHex(fbP < 0.30 ? 0xff7b1c : (fbP < 0.65 ? 0xd93008 : 0x3a0f08));

      // Molten orange-red glow inside the mushroom cap underbelly
      const emP = Math.min(1, fx.age / (fx.maxAge * 0.58));
      fx.emberCore.scale.set((1.1 + p * 3.8) * 1.45, (0.8 + p * 2.0) * 0.58, (1.1 + p * 3.8) * 1.45);
      fx.emberCore.position.y = (26 + p * 126) * s;
      fx.matUnder.opacity = Math.max(0, (1 - emP) * 0.85);

      // 6. Towering pitch-black mushroom stem & 9-lobe boiling cap (rises up to ~540m on Sovetsky Soyuz!)
      fx.smokeStem.scale.set(1.0 + p * 1.8, 0.5 + p * 3.6, 1.0 + p * 1.8);
      fx.smokeStem.position.y = (16 + p * 68) * s;
      fx.matStem.opacity = p < 0.08 ? (p / 0.08) * 0.90 : Math.max(0, (1 - Math.pow(p, 1.6)) * 0.92);

      fx.capGrp.position.y = (34 + p * 134) * s;
      const capSpread = 1.0 + p * 3.6;
      const capFade = p < 0.07 ? (p / 0.07) * 0.94 : Math.max(0, (1 - Math.pow(p, 1.7)) * 0.94);
      fx.matCapDark.opacity = capFade;
      fx.matCapSoot.opacity = capFade * 0.92;
      for (let li = 0; li < fx.smokeLobes.length; li++) {
        const lb = fx.smokeLobes[li];
        lb.mesh.position.set(lb.bx * capSpread, lb.by * (1.0 + p * 2.1), lb.bz * capSpread);
        const lSc = lb.rSz * (1.0 + p * 2.9);
        lb.mesh.scale.set(lSc * 1.22, lSc * 0.78, lSc * 1.22);
      }

      // 7. Mach-1 ocean shockwave & heat rings racing outward!
      const rwP = Math.min(1, fx.age / 3.4);
      fx.shockRing.scale.setScalar(1.0 + rwP * 24.0);
      fx.matRing.opacity = Math.max(0, (1 - rwP) * (1 - rwP) * 0.92);
      fx.heatRing.scale.setScalar(1.0 + rwP * 16.0);
      fx.matHeat.opacity = Math.max(0, (1 - rwP) * 0.84);

      // 8. Flaming steel debris chunks with soot trails splashing into the ocean!
      for (let di = 0; di < fx.debris.length; di++) {
        const dObj = fx.debris[di];
        if (dObj.splashed) continue;
        dObj.vy -= 26.0 * dt;
        dObj.mesh.position.x += dObj.vx * dt;
        dObj.mesh.position.y += dObj.vy * dt;
        dObj.mesh.position.z += dObj.vz * dt;
        dObj.mesh.rotation.x += dObj.rx * dt;
        dObj.mesh.rotation.y += dObj.ry * dt;
        dObj.mesh.rotation.z += dObj.rz * dt;
        if (dObj.hot && game && game.particles && Math.random() < dt * 10) {
          game.particles.emitRGB(
            fx.gx + dObj.mesh.position.x, seaL + 1.2 + dObj.mesh.position.y, fx.gz + dObj.mesh.position.z,
            0, 2.0, 0, 0.14, 0.12, 0.12, 2.4 * Math.min(1.6, s), 0.5, 1.8
          );
        }
        if (dObj.mesh.position.y < -1.5) {
          dObj.splashed = true;
          dObj.mesh.visible = false;
          if (game && game.particles) {
            game.particles.emitWaterSplash(fx.gx + dObj.mesh.position.x, seaL + 0.8, fx.gz + dObj.mesh.position.z, 6.5 * Math.min(2.2, s));
          }
        }
      }

      if (fx.age >= fx.maxAge) {
        this.scene.remove(fx.grp);
        fx.flashDome.geometry.dispose(); fx.wilsonDome.geometry.dispose(); fx.fireJet.geometry.dispose();
        fx.waterSkirt.geometry.dispose(); fx.fireDome.geometry.dispose(); fx.emberCore.geometry.dispose();
        fx.smokeStem.geometry.dispose(); fx.lobeGeo.dispose();
        fx.shockRing.geometry.dispose(); fx.heatRing.geometry.dispose();
        fx.debGeo.dispose(); fx.debMatHot.dispose(); fx.debMatDark.dispose();
        fx.matFlash.dispose(); fx.matWilson.dispose(); fx.matJet.dispose(); fx.matSkirt.dispose();
        fx.matFire.dispose(); fx.matUnder.dispose(); fx.matStem.dispose();
        fx.matCapDark.dispose(); fx.matCapSoot.dispose(); fx.matRing.dispose(); fx.matHeat.dispose();
        this._navalCatFx.splice(i, 1);
      }
    }
  },

  // Ray-vs-OBB intersection for any land/air/infantry weapon (tanks, autocannons, MGs, hand arms, rockets) vs all ships!
  raycastBoatHit(ox, oy, oz, dx, dy, dz, maxDist, opts = {}) {
    if (!this.world) return null;
    const seaL = this.world.seaLevel !== undefined ? this.world.seaLevel : -32;
    const game = opts.game || window._kkGame || null;
    const cal = Number(opts.cal) || 7.62;
    const rawDmg = Number(opts.dmg) || 12;
    const label = opts.label || `${cal}mm`;
    const isSmallArms = !!opts.isSmallArms || cal < 20;
    const dryRun = !!opts.dryRun;

    const testObb = (cx, cy, cz, yaw, halfW, halfL, minY, maxY) => {
      const rx0 = ox - cx, rz0 = oz - cz;
      const cY = Math.cos(-(yaw || 0)), sY = Math.sin(-(yaw || 0));
      const lx0 = rx0 * cY + rz0 * sY, lz0 = -rx0 * sY + rz0 * cY;
      const ldx = dx * cY + dz * sY, ldz = -dx * sY + dz * cY;
      let tMin = 0.8, tMax = maxDist;
      const slab = (p0, dp, lo, hi) => {
        if (Math.abs(dp) < 1e-6) return (p0 >= lo && p0 <= hi);
        let t1 = (lo - p0) / dp, t2 = (hi - p0) / dp;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        tMin = Math.max(tMin, t1); tMax = Math.min(tMax, t2);
        return tMin <= tMax;
      };
      if (!slab(lx0, ldx, -halfW, halfW)) return null;
      if (!slab(lz0, ldz, -halfL, halfL)) return null;
      if (!slab(oy, dy, minY, maxY)) return null;
      const t = tMin;
      if (t < 0.8 || t > maxDist) return null;
      return {
        t,
        hx: ox + dx * t, hy: oy + dy * t, hz: oz + dz * t,
        locX: lx0 + ldx * t, locZ: lz0 + ldz * t
      };
    };

    let best = null;
    // 1. Local spawned ships
    if (this.spawnedBoats && this.spawnedBoats.length > 0) {
      for (let i = 0; i < this.spawnedBoats.length; i++) {
        const b = this.spawnedBoats[i];
        if (!b || b.sunk) continue;
        const sp = b.spec || {};
        const hw = Math.max(2.6, (sp.width || 6) * 0.56);
        const hl = Math.max(5.0, (sp.len || 14) * 0.52);
        const minY = (b.gy || seaL) - 2.5;
        const maxY = (b.gy || seaL) + (sp.deckY || 3) + (sp.isBattleship ? 22 : (sp.isEkranoplan ? 14 : 9));
        const h = testObb(b.gx, b.gy || seaL, b.gz, b.yaw, hw, hl, minY, maxY);
        if (h && (!best || h.t < best.t)) best = { kind: "local", boat: b, sp, hw, hl, ...h };
      }
    }
    // 2. Remote multiplayer PvP ships
    if (this.remoteBoats && this.remoteBoats.size > 0) {
      for (const [pid, rb] of this.remoteBoats.entries()) {
        if (!rb || rb.sunk) continue;
        const sp = rb.spec || {};
        const hw = Math.max(2.6, (sp.width || 6) * 0.56);
        const hl = Math.max(5.0, (sp.len || 14) * 0.52);
        const minY = (rb.gy || seaL) - 2.5;
        const maxY = (rb.gy || seaL) + (sp.deckY || 3) + (sp.isBattleship ? 22 : (sp.isEkranoplan ? 14 : 9));
        const h = testObb(rb.gx, rb.gy || seaL, rb.gz, rb.yaw, hw, hl, minY, maxY);
        if (h && (!best || h.t < best.t)) best = { kind: "remote", pid, boat: rb, sp, hw, hl, ...h };
      }
    }
    // 3. Enemy AI warships
    if (this.enemyBoats && this.enemyBoats.length > 0) {
      for (let i = 0; i < this.enemyBoats.length; i++) {
        const eb = this.enemyBoats[i];
        if (!eb || eb.sinking) continue;
        const hw = eb.heavy ? 7.0 : 4.8;
        const hl = (eb.len || 38) * 0.54;
        const h = testObb(eb.gx, eb.gy || seaL, eb.gz, eb.yaw, hw, hl, seaL - 2.5, (eb.gy || seaL) + (eb.heavy ? 12 : 8));
        if (h && (!best || h.t < best.t)) best = { kind: "enemy", eb, sp: { name: eb.name, len: eb.len || 38, width: hw * 2, armorBeltMm: eb.heavy ? 45 : 22, deckY: 3.5 }, hw, hl, ...h };
      }
    }
    if (!best) return null;
    if (dryRun) return { hit: true, t: best.t, x: best.hx, y: best.hy, z: best.hz };

    const isAP = /ap|sabot|heat|atgm|rpg/i.test(label) || (cal >= 75 && !/he\b|therm/i.test(label));
    const fakeShell = { cal, shellType: isAP ? "AP" : "HE", isMoskit: false, vx: dx * 900, vz: dz * 900 };
    const tgtObj = best.kind === "enemy" ? { gx: best.eb.gx, gy: best.eb.gy, gz: best.eb.gz, yaw: best.eb.yaw, hp: best.eb.hp, maxHp: best.eb.maxHp, spec: best.sp } : best.boat;
    const res = this._resolveNavalArmorHit(fakeShell, tgtObj, best.locX, best.locZ, best.hy, best.hl, seaL);

    // Override damage scaling cleanly for land/infantry weapons (small arms chip light boats / superstructure, bounce off thick battleship belts!)
    let effDmg = res.effDmg;
    if (isSmallArms) {
      const belt = best.sp.armorBeltMm || 15;
      if (belt >= 50 && res.sideKey !== "turret") {
        effDmg = Math.max(1, Math.round(rawDmg * 0.08));
        res.isNonPen = true;
        res.verdict = "NON-PENETRATION (ARMORED HULL)";
        res.markerText = `RICOCHET (${belt}mm BELT)`;
        res.breachRate = 0;
        res.fireChance = 0;
      } else {
        effDmg = Math.max(2, Math.round(rawDmg * (belt >= 30 ? 0.35 : 0.85)));
        res.breachRate = belt < 20 ? 0.004 : 0;
        res.fireChance = belt < 25 ? 0.04 : 0.01;
        res.markerText = `${best.sp.name ? best.sp.name.split(" ")[0].toUpperCase() : "SHIP"} -${effDmg}`;
      }
    } else if (cal >= 75) {
      // Tank cannons & ATGMs scale nicely with their real rawDmg
      effDmg = Math.max(res.isBounce ? 15 : 40, Math.round((res.effDmg / Math.max(1, cal >= 100 ? 88 : 36)) * rawDmg * 0.92));
    } else {
      // 20-40mm autocannons
      effDmg = Math.max(res.isBounce ? 4 : 10, Math.round(rawDmg * (res.isBounce ? 0.12 : (res.isNonPen ? 0.28 : 0.72))));
    }

    const compCount = (best.boat && best.boat.compartments && best.boat.compartments.length) || best.sp.compartments || 4;
    const normZ = 0.5 - (best.locZ / Math.max(1, best.hl * 2));
    const hitComp = Math.max(0, Math.min(compCount - 1, Math.floor(normZ * compCount)));
    const rollSign = best.locX >= 0 ? -1 : 1;
    let isKill = false;
    let tgtName = best.sp.name || (best.boat && best.boat.id ? best.boat.id.toUpperCase() : "VESSEL");

    if (best.kind === "local") {
      this.applyBoatDamage(best.boat, effDmg, {
        breachComp: hitComp, multiComp: 1,
        breachRate: res.breachRate, fireChance: res.fireChance,
        rollKick: isSmallArms ? 0 : (rollSign * res.rollMag * 0.65),
        isMagDet: res.isMagDet, source: label, game
      });
      isKill = !!best.boat.sinking;
      if (res.isMagDet && !isKill) {
        this.triggerNavalCatastrophicExplosion(best.hx, Math.max(seaL, best.hy), best.hz, best.sp, { isMagDet: true, sourceBoat: best.boat, game, broadcast: true });
      }
    } else if (best.kind === "remote") {
      const rp = game && game.network && game.network.remotePlayers && game.network.remotePlayers.get(best.pid);
      tgtName = `${(rp && rp.callsign) ? rp.callsign + " • " : ""}${tgtName}`;
      if (game && game.network && game.network.mode !== "offline" && game.network.send) {
        game.network.send({
          type: "boat_hit", targetPeerId: best.pid, dmg: effDmg,
          breachComp: hitComp, multiComp: 1,
          breachRate: +res.breachRate.toFixed(3), fireChance: +res.fireChance.toFixed(2),
          rollKick: isSmallArms ? 0 : +(rollSign * res.rollMag * 0.65).toFixed(3),
          source: `${(game.network.callsign || "PLAYER")} ${label}`
        });
      }
      isKill = (best.boat.hp !== undefined && best.boat.hp - effDmg <= 0) || !!best.boat.sinking;
      if (res.isMagDet || isKill) {
        this.triggerNavalCatastrophicExplosion(best.hx, Math.max(seaL, best.hy), best.hz, best.sp, { isMagDet: res.isMagDet, sourceRemotePeerId: best.pid, game, broadcast: true });
      }
    } else if (best.kind === "enemy") {
      best.eb.hp -= effDmg;
      if (best.eb.hp <= 0) {
        isKill = true;
        best.eb.sinking = true;
        this.triggerNavalCatastrophicExplosion(best.eb.gx, seaL, best.eb.gz, best.sp, { isMagDet: res.isMagDet, sourceEnemy: best.eb, game, broadcast: true });
      }
    }

    if (game) {
      if (game.particles) {
        game.particles.emitCrashBurst(best.hx, Math.max(seaL + 0.5, best.hy), best.hz, isSmallArms ? 0.45 : (cal >= 75 ? 2.4 : 1.1), "rock", "clear");
      }
      if (!isSmallArms && game.showCombatHitmarker) {
        game.showCombatHitmarker(isKill ? "kill" : (res.isBounce ? "bounce" : (res.isNonPen ? "nonpen" : "pen")), isKill ? "VESSEL SINKING!" : `${tgtName.split(" ")[0]} • ${res.markerText}`);
      }
      if (cal >= 20 && game.showTankHitCam) {
        game.showTankHitCam({
          verdict: isKill ? "VESSEL SINKING" : res.verdict, isKill, targetName: tgtName,
          zone: res.zoneLbl, penMm: res.penMm, effMm: res.effMm, angleDeg: res.angleDeg,
          sideKey: res.sideKey, modules: res.modules
        });
      }
    }
    return { hit: true, kind: "boat", t: best.t, x: best.hx, y: best.hy, z: best.hz, label: tgtName, effDmg, isKill, isBounce: res.isBounce, isNonPen: res.isNonPen, markerText: res.markerText };
  },

  // Explosive splash damage against ships (BM-21 Grad rockets, RPG-7V, ATGMs, tank HE shells)
  applyNavalExplosionAt(gx, gy, gz, radius, dmg, opts = {}) {
    if (!this.world || radius <= 0 || dmg <= 0) return false;
    const seaL = this.world.seaLevel !== undefined ? this.world.seaLevel : -32;
    const game = opts.game || window._kkGame || null;
    const source = opts.source || "EXPLOSIVE BLAST";
    let anyHit = false;

    const obbDist = (bx, by, bz, yaw, hw, hl, deckTop) => {
      const dxB = gx - bx, dzB = gz - bz;
      const cY = Math.cos(-(yaw || 0)), sY = Math.sin(-(yaw || 0));
      const lx = dxB * cY + dzB * sY, lz = -dxB * sY + dzB * cY;
      const cx = Math.max(-hw, Math.min(hw, lx));
      const cz = Math.max(-hl, Math.min(hl, lz));
      const cy = Math.max(seaL - 2.0, Math.min(deckTop, gy));
      return { d: Math.hypot(lx - cx, gy - cy, lz - cz), lx, lz };
    };

    if (this.spawnedBoats) {
      for (const b of this.spawnedBoats) {
        if (!b || b.sunk) continue;
        const sp = b.spec || {};
        const hw = Math.max(3, (sp.width || 6) * 0.55), hl = Math.max(5, (sp.len || 14) * 0.52);
        const od = obbDist(b.gx, b.gy || seaL, b.gz, b.yaw, hw, hl, (b.gy || seaL) + (sp.deckY || 4) + 12);
        if (od.d <= radius) {
          anyHit = true;
          const f = Math.max(0.22, 1.0 - od.d / (radius + 2));
          const eff = Math.round(dmg * f);
          const compCount = (b.compartments && b.compartments.length) || sp.compartments || 4;
          const hitComp = Math.max(0, Math.min(compCount - 1, Math.floor((0.5 - od.lz / Math.max(1, hl * 2)) * compCount)));
          this.applyBoatDamage(b, eff, {
            breachComp: hitComp, multiComp: 1,
            breachRate: +(0.022 * f).toFixed(3), fireChance: Math.min(0.65, 0.25 + f * 0.35),
            rollKick: (od.lx >= 0 ? -1 : 1) * 0.09 * f, source, game
          });
        }
      }
    }
    if (this.remoteBoats && game && game.network && game.network.mode !== "offline" && game.network.send) {
      for (const [pid, rb] of this.remoteBoats.entries()) {
        if (!rb || rb.sunk) continue;
        const sp = rb.spec || {};
        const hw = Math.max(3, (sp.width || 6) * 0.55), hl = Math.max(5, (sp.len || 14) * 0.52);
        const od = obbDist(rb.gx, rb.gy || seaL, rb.gz, rb.yaw, hw, hl, (rb.gy || seaL) + (sp.deckY || 4) + 12);
        if (od.d <= radius) {
          anyHit = true;
          const f = Math.max(0.22, 1.0 - od.d / (radius + 2));
          const eff = Math.round(dmg * f);
          const compCount = sp.compartments || 4;
          const hitComp = Math.max(0, Math.min(compCount - 1, Math.floor((0.5 - od.lz / Math.max(1, hl * 2)) * compCount)));
          game.network.send({
            type: "boat_hit", targetPeerId: pid, dmg: eff,
            breachComp: hitComp, multiComp: 1,
            breachRate: +(0.022 * f).toFixed(3), fireChance: +Math.min(0.65, 0.25 + f * 0.35).toFixed(2),
            rollKick: +((od.lx >= 0 ? -1 : 1) * 0.09 * f).toFixed(3),
            source: `${(game.network.callsign || "PLAYER")} ${source}`
          });
        }
      }
    }
    if (this.enemyBoats) {
      for (const eb of this.enemyBoats) {
        if (!eb || eb.sinking) continue;
        const hw = eb.heavy ? 7.0 : 4.8, hl = (eb.len || 38) * 0.54;
        const od = obbDist(eb.gx, eb.gy || seaL, eb.gz, eb.yaw, hw, hl, (eb.gy || seaL) + 10);
        if (od.d <= radius) {
          anyHit = true;
          const f = Math.max(0.25, 1.0 - od.d / (radius + 2));
          eb.hp -= Math.round(dmg * f);
          if (eb.hp <= 0) {
            eb.sinking = true;
            this.triggerNavalCatastrophicExplosion(eb.gx, seaL, eb.gz, { len: eb.len || 38, width: hw * 2, isBattleship: false, name: eb.name }, { isMagDet: false, sourceEnemy: eb, game, broadcast: true });
          }
        }
      }
    }
    if (anyHit && game && game.showCombatHitmarker) {
      game.showCombatHitmarker("pen", `${source} SHIP HIT!`);
    }
    return anyHit;
  }
});
