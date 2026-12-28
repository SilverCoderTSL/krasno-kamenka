// ============================================================================
// js/core/vehicle_weapons_and_events.js — Armored Vehicle Weapon Firing (T-72/P140/BTR/BM-21/Shilka), Utility Actions & Mega-Bridge Ghost Event
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.Game.prototype, {
  fireRatteManualFlak() {
    if (this.onFoot || this.ridingWithPeerId || this.ui.activeModal) return;
    if (!this.vehicle || !this.vehicle.vState || this.vehicle.vState.vehicleId !== "p1000_ratte") return;
    if ((this._ratteManualFlakCd || 0) > 0) return;
    this._ratteManualFlakCd = 0.095;
    const aaList = (this.vehicleRig && Array.isArray(this.vehicleRig.ratteAaTurrets)) ? this.vehicleRig.ratteAaTurrets : [];
    const idx = (this._ratteManualFlakIdx = ((this._ratteManualFlakIdx || 0) + 1) % Math.max(1, aaList.length));
    const at = aaList[idx];
    let muzzleG;
    if (at && at.pitchPiv) {
      this.vehicleRig.root.updateMatrixWorld(true);
      const tw = new THREE.Vector3();
      at.pitchPiv.getWorldPosition(tw);
      muzzleG = new THREE.Vector3(tw.x + this.world.originX, tw.y + 0.15, tw.z + this.world.originZ);
    } else {
      muzzleG = new THREE.Vector3(0, 5.8, -3.5).applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
    }
    const rawDir = this._getBarrelAimWorldDir();
    const aimDir = this._getConvergedAimDir ? this._getConvergedAimDir(muzzleG, 2400, rawDir) : rawDir.clone();
    aimDir.x += (Math.random() - 0.5) * 0.012;
    aimDir.y += (Math.random() - 0.5) * 0.012;
    aimDir.z += (Math.random() - 0.5) * 0.012;
    aimDir.normalize();

    const maxRng = 2400;
    let lim = maxRng;
    let endPt = muzzleG.clone().addScaledVector(aimDir, maxRng);
    const wall = (this.world && this.world.raycastBuildingColliders)
      ? this.world.raycastBuildingColliders(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, maxRng) : null;
    if (wall) { lim = wall.t; endPt.set(wall.x, wall.y, wall.z); }
    const airHit = (this.planes && this.planes.checkAirTargetRayHit)
      ? this.planes.checkAirTargetRayHit(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, lim, 14.0, 37, 52, this, true) : null;
    if (airHit) { lim = airHit.t; endPt.set(airHit.x, airHit.y, airHit.z); }
    const fHit = this.aiFortress ? this.aiFortress.checkProjectileHit(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, lim, 56, 37, this) : null;
    if (fHit) { lim = fHit.t; endPt.set(fHit.x, fHit.y, fHit.z); }
    const gHit = this._raycastGroundCombatTargets(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, lim, 37, 68, "Ratte 37mm Flak");
    if (gHit) { lim = gHit.t; endPt.set(gHit.x, gHit.y, gHit.z); }
    if (this._spawnTracerBeam) this._spawnTracerBeam(muzzleG.x, muzzleG.y, muzzleG.z, endPt.x, endPt.y, endPt.z, 0xffb703, 0.11);
    if (this.particles && (airHit || fHit || gHit || wall)) {
      this.particles.emitCrashBurst(endPt.x, endPt.y, endPt.z, 1.4, "rock", this.weather.weather);
    }
    if (this.audio && this.audio.playPlaneCannon) this.audio.playPlaneCannon(37, false, 0, 0.55, false);
    this.cameraShake = Math.max(this.cameraShake, 0.05);
    if (this.network && this.network.send) {
      this.network.send({
        type: "weapon_fire", cal: 37,
        x0: +muzzleG.x.toFixed(1), y0: +muzzleG.y.toFixed(1), z0: +muzzleG.z.toFixed(1),
        ox: +muzzleG.x.toFixed(1), oy: +muzzleG.y.toFixed(1), oz: +muzzleG.z.toFixed(1),
        x1: +endPt.x.toFixed(1), y1: +endPt.y.toFixed(1), z1: +endPt.z.toFixed(1)
      });
    }
  },

  fireP140MainCannon() {
    if (this.onFoot || this.ridingWithPeerId || this.ui.activeModal) return;
    const vs = this.vehicle.vState;
    if (vs.vehicleId === "p1000_ratte") {
      if (this.ratteWeaponGroup === "secondary") { this.fireP140AutoKanone40mm(); return; }
      if (this.ratteWeaponGroup === "aa") { this.fireRatteManualFlak(); return; }
    }
    const isEisen = (vs.vehicleId === "pzkpfw_140_2" || vs.vehicleId === "p1000_ratte");
    const isSdTank = !!(this.vehicle && this.vehicle.spec && this.vehicle.spec.isSchreckensfurst);
    if (!isSdTank || this.t72ReloadTimer > 0) return;
    if (this.tankModules && this.tankModules.gunBarrel < 15) { this.ui.toast("🚫 140mm BARREL DESTROYED! Repair at front hood [F] or Garage!", true); return; }
    if (this.tankModules && this.tankModules.gunBreech < 18 && Math.random() < 0.35) {
      if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
      this.ui.toast("⚠ BREECH MISFIRE! Damaged breech failed to ignite — pull trigger again!", true);
      return;
    }
    const sh = vs.p140ShellType || "ap140";
    const keyMap = { ap140: "p140ApAmmo", hesh140: "p140HeshAmmo", therm140: "p140ThermAmmo", rlg140: "p140RlgAmmo", siege122: "p140SiegeRockets" };
    const ammoKey = keyMap[sh] || "p140ApAmmo";
    if ((vs[ammoKey] || 0) <= 0) {
      this.ui.toast(`OUT OF ${sh.toUpperCase()} — Press [R] to switch shell or Resupply at any Garage!`, true);
      return;
    }

    const mz = this._getActiveMuzzleTransform();
    const aimDir = this._getBarrelAimWorldDir();
    const brPen140 = this.tankModules ? (1.0 + Math.max(0, (100 - this.tankModules.gunBreech) / 100) * 0.85) : 1.0;

    // EISENKOLOSS 6-TUBE 122mm BUSTLE SIEGE ROCKET SALVO!
    if (isEisen && sh === "siege122") {
      const salvoCnt = Math.min(6, vs.p140SiegeRockets || 0);
      vs.p140SiegeRockets -= salvoCnt;
      this.t72ReloadTotal = +(3.4 * brPen140).toFixed(2);
      this.t72ReloadTimer = this.t72ReloadTotal;
      const rightV = new THREE.Vector3(1, 0, 0).applyQuaternion(this.vehicle.quat).normalize();
      for (let k = 0; k < salvoCnt; k++) {
        const spX = ((k % 3) - 1) * 0.018 + (Math.random() - 0.5) * 0.012;
        const spY = (Math.floor(k / 3) - 0.5) * 0.014 + 0.045 + (Math.random() - 0.5) * 0.01;
        const dirR = aimDir.clone().addScaledVector(rightV, spX);
        dirR.y += spY;
        dirR.normalize();
        const rSpd = 128 + (k % 3) * 6;
        const rMesh = new THREE.Group();
        const rBody = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.85, 7), new THREE.MeshBasicMaterial({ color: 0xd61a2c }));
        rBody.rotation.x = Math.PI * 0.5; rMesh.add(rBody);
        const rFlame = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.35, 6), new THREE.MeshBasicMaterial({ color: 0xffae00, transparent: true, opacity: 0.92 }));
        rFlame.rotation.x = -Math.PI * 0.5; rFlame.position.z = -1.35; rMesh.add(rFlame);
        this.scene.add(rMesh);
        const oxR = mz.tipWorld.x - rightV.x * (1.8 + (k % 3) * 0.22);
        const oyR = mz.tipWorld.y + 0.65 + Math.floor(k / 3) * 0.24;
        const ozR = mz.tipWorld.z - rightV.z * (1.8 + (k % 3) * 0.22);
        this.rockets.push({
          gx: oxR, gy: oyR, gz: ozR, ox: oxR, oy: oyR, oz: ozR,
          vx: dirR.x * rSpd, vy: dirR.y * rSpd, vz: dirR.z * rSpd,
          life: 6.5, isOwner: true, isRpg: false, mesh: rMesh, smokeAccum: 0
        });
      }
      if (this.audio && this.audio.playBm21RocketWhoosh) this.audio.playBm21RocketWhoosh();
      else if (this.audio && this.audio.play140mmEtcBlast) this.audio.play140mmEtcBlast();
      this.cameraShake = Math.max(this.cameraShake, 0.65);
      if (this.ui) this.ui.toast(`🚀 EISENKOLOSS 6-TUBE 122mm SIEGE SALVO LAUNCHED! (${vs.p140SiegeRockets} left)`);
      return;
    }

    const twinSalvo = (isEisen && (vs[ammoKey] || 0) >= 2);
    vs[ammoKey] -= (twinSalvo ? 2 : 1);
    this.t72ReloadTotal = +((isEisen ? 4.4 : 4.8) * brPen140).toFixed(2);
    this.t72ReloadTimer = this.t72ReloadTotal;
    this.t72BarrelRecoil = 1.0;
    this.t72MainFlash = isEisen ? 0.22 : 0.18;

    this.vehicle.applyRecoilTorque(mz.dirWorld, isEisen ? 2.65 : 2.35, 1.15, isEisen ? 2.35 : 2.05);
    this.particles.emitMuzzleShockwave(mz.tipWorld, mz.dirWorld, this.world, this.weather.weather, isEisen ? 2.35 : 1.85, false);
    this.barrelSmokeTimer = Math.max(this.barrelSmokeTimer, 8.5);
    this.barrelHeat = Math.min(1.0, this.barrelHeat + (isEisen ? 0.52 : 0.65));
    if (this.audio.play140mmEtcBlast) {
      this.audio.play140mmEtcBlast();
      if (twinSalvo) setTimeout(() => { if (this.audio && this.audio.play140mmEtcBlast) this.audio.play140mmEtcBlast(); }, 55);
    }
    if (this.audio.playLinearAutoloader) this.audio.playLinearAutoloader();
    this.cameraShake = Math.max(this.cameraShake, twinSalvo ? 0.96 : 0.72);

    if (sh === "rlg140") {
      const mCount = twinSalvo ? 2 : 1;
      const rightM = new THREE.Vector3(1, 0, 0).applyQuaternion(this.vehicle.quat).normalize();
      for (let m = 0; m < mCount; m++) {
        const mGrp = new THREE.Group();
        const mBody = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.10, 2.1, 8), new THREE.MeshBasicMaterial({ color: 0xe63946 }));
        mBody.rotation.x = Math.PI / 2; mGrp.add(mBody);
        const mPlume = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.8, 7), new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.92 }));
        mPlume.rotation.x = -Math.PI / 2; mPlume.position.z = -1.6; mGrp.add(mPlume);
        this.scene.add(mGrp);
        const spd = 175;
        const off = mCount === 2 ? (m === 0 ? -0.36 : 0.36) : 0;
        this.guidedMissiles.push({
          gx: mz.tipWorld.x + rightM.x * off, gy: mz.tipWorld.y, gz: mz.tipWorld.z + rightM.z * off,
          vx: aimDir.x * spd, vy: aimDir.y * spd, vz: aimDir.z * spd,
          speed: spd, life: 6.5, mesh: mGrp
        });
      }
      return;
    }

    const dmgMult = twinSalvo ? 2.0 : 1.0;
    const maxRange = sh === "ap140" ? (isEisen ? 1400 : 1150) : (isEisen ? 1150 : 950);
    const rayStart140 = mz.pivotWorld || mz.tipWorld;
    const convDir140 = this._getConvergedAimDir(rayStart140, maxRange, aimDir);
    if (this.tankModules && this.tankModules.gunBarrel < 50) {
      const spr = (50 - this.tankModules.gunBarrel) * 0.0009;
      convDir140.x += (Math.random() - 0.5) * spr; convDir140.y += (Math.random() - 0.5) * spr; convDir140.z += (Math.random() - 0.5) * spr;
      convDir140.normalize();
    }
    const wall140 = (this.world && this.world.raycastBuildingColliders)
      ? this.world.raycastBuildingColliders(rayStart140.x, rayStart140.y, rayStart140.z, convDir140.x, convDir140.y, convDir140.z, maxRange) : null;
    let effMax140 = wall140 ? wall140.t : maxRange;
    let endPt = wall140 ? new THREE.Vector3(wall140.x, wall140.y, wall140.z) : rayStart140.clone().addScaledVector(convDir140, maxRange);
    let hitRemote140 = null;
    const obbHit140 = this._raycastRemotePlayersOBB(rayStart140.x, rayStart140.y, rayStart140.z, convDir140.x, convDir140.y, convDir140.z, effMax140);
    if (obbHit140) { effMax140 = obbHit140.t; endPt.set(obbHit140.x, obbHit140.y, obbHit140.z); hitRemote140 = obbHit140; }
    const mHit140 = this.savannaMechas ? this.savannaMechas.checkProjectileHit(rayStart140.x, rayStart140.y, rayStart140.z, convDir140.x, convDir140.y, convDir140.z, effMax140, 140 * dmgMult, this.particles, this.audio) : null;
    if (mHit140) { effMax140 = mHit140.t; endPt.set(mHit140.x, mHit140.y, mHit140.z); hitRemote140 = null; }
    const fHit140 = this.aiFortress ? this.aiFortress.checkProjectileHit(rayStart140.x, rayStart140.y, rayStart140.z, convDir140.x, convDir140.y, convDir140.z, effMax140, Math.round(220 * dmgMult), 140, this) : null;
    if (fHit140) { effMax140 = fHit140.t; endPt.set(fHit140.x, fHit140.y, fHit140.z); hitRemote140 = null; }
    let hitFoot140 = null;
    const gHit140 = this._raycastGroundCombatTargets(rayStart140.x, rayStart140.y, rayStart140.z, convDir140.x, convDir140.y, convDir140.z, effMax140, 140, Math.round(240 * dmgMult), `${twinSalvo ? "TWIN-" : ""}140mm ${sh.toUpperCase()}`);
    if (gHit140) {
      effMax140 = gHit140.t; endPt.set(gHit140.x, gHit140.y, gHit140.z); hitRemote140 = null;
      if (gHit140.kind === "remote_foot") hitFoot140 = gHit140;
    }
    const isAp140 = (sh === "ap140");
    const v0140 = isAp140 ? 1580 : (sh === "therm140" ? 660 : 760);
    const g140 = 9.81;
    const drop140 = (d) => { const t = d / v0140; return 0.5 * g140 * t * t; };
    let hitDist140 = effMax140;
    for (let s = 3.5; s < effMax140; s += (isAp140 ? 3.5 : 5)) {
      const rx = rayStart140.x + convDir140.x * s;
      const ry = rayStart140.y + convDir140.y * s - drop140(s);
      const rz = rayStart140.z + convDir140.z * s;
      let cHit = this.cryptids.applyCannonHit(rx, ry, rz, sh, this.audio, 140 * dmgMult); if (!cHit.hit) cHit = this._hitOceanCryptids(rx, ry, rz, Math.round(65 * dmgMult));
      if (cHit.hit) { endPt.set(rx, ry, rz); hitDist140 = s; hitRemote140 = null; break; }
      if (this.skinwalker && this.skinwalker.applyHit(rx, ry, rz, this.audio, this.network).hit) { endPt.set(rx, ry, rz); hitDist140 = s; hitRemote140 = null; break; }
      if (this.gasStations && this.gasStations.checkProjectileHit(rx, ry, rz, isAp140 ? 1.5 : 6.5, this, false)) { endPt.set(rx, ry, rz); hitDist140 = s; hitRemote140 = null; break; }
      if (this._applyTreeBallistics(rx, ry, rz, Math.round(160 * dmgMult), 0, convDir140.x, convDir140.z).hit) { endPt.set(rx, ry, rz); hitDist140 = s; hitRemote140 = null; break; }
      const gh = this.world.getTerrainInfo(rx, rz, false).height;
      if (ry <= gh) {
        endPt.set(rx, gh, rz); hitDist140 = s; hitRemote140 = null;
        this.cryptids.applyCannonHit(rx, gh, rz, sh, this.audio, 140 * dmgMult);
        if (this.gasStations) this.gasStations.checkProjectileHit(rx, gh, rz, isAp140 ? 1.5 : 7.5, this, false);
        if (sh === "hesh140" || sh === "therm140") {
          const cr = (sh === "therm140" ? 8.2 : 5.8) * (twinSalvo ? 1.32 : 1.0);
          const cd = (sh === "therm140" ? 2.4 : 1.6) * (twinSalvo ? 1.25 : 1.0);
          if (this.world.addCrater(rx, rz, cr, cd)) {
            this.network.send({ type: "crater_add", x: +rx.toFixed(1), z: +rz.toFixed(1), r: cr, d: cd });
          }
        }
        break;
      }
    }
    if (hitDist140 === effMax140 && !hitRemote140) endPt.y -= drop140(effMax140);
    if (!fHit140 && this.aiFortress && this.aiFortress.applyExplosionAt) {
      const fRad140 = (isAp140 ? 6.5 : (sh === "therm140" ? 24.0 : 18.0)) * (twinSalvo ? 1.3 : 1.0);
      const fDmg140 = Math.round((isAp140 ? 165 : (sh === "therm140" ? 260 : 210)) * dmgMult);
      this.aiFortress.applyExplosionAt(endPt.x, endPt.y, endPt.z, fRad140, fDmg140, this);
    }
    const beamCol = sh === "ap140" ? 0x7df9ff : (sh === "therm140" ? 0xff4500 : 0xffbe0b);
    if (twinSalvo && this._spawnBallisticTracerArc) {
      const isRatteMain = (vs.vehicleId === "p1000_ratte");
      let rightB = new THREE.Vector3(1, 0, 0).applyQuaternion(this.vehicle.quat).normalize();
      if (isRatteMain && this.vehicleRig && this.vehicleRig.tankTurretPivot) {
        const qTur = new THREE.Quaternion();
        this.vehicleRig.tankTurretPivot.getWorldQuaternion(qTur);
        rightB.set(1, 0, 0).applyQuaternion(qTur).normalize();
      }
      const bHalf = isRatteMain ? 1.58 : 0.34;
      const bRad  = isRatteMain ? 0.34 : 0.24;
      for (const off of [-bHalf, bHalf]) {
        this._spawnBallisticTracerArc(mz.tipWorld.x + rightB.x * off, mz.tipWorld.y, mz.tipWorld.z + rightB.z * off, convDir140.x, convDir140.y, convDir140.z, hitDist140, v0140, g140, beamCol, bRad);
      }
    } else if (this._spawnBallisticTracerArc) {
      this._spawnBallisticTracerArc(mz.tipWorld.x, mz.tipWorld.y, mz.tipWorld.z, convDir140.x, convDir140.y, convDir140.z, hitDist140, v0140, g140, beamCol, 0.22);
    } else {
      this._spawnTracerBeam(mz.tipWorld.x, mz.tipWorld.y, mz.tipWorld.z, endPt.x, endPt.y, endPt.z, beamCol, 0.22);
    }
    this.particles.emitCrashBurst(endPt.x, endPt.y + 1.0, endPt.z, (isAp140 ? 0.75 : 2.8) * (twinSalvo ? 1.45 : 1.0), "rock", this.weather.weather);
    if (!isAp140) this._applyTreeBallistics(endPt.x, endPt.y, endPt.z, sh === "therm140" ? 220 : 160, sh === "therm140" ? 18.0 : 12.0, convDir140.x, convDir140.z);
    this._applyIncomingOrdnanceDamage(endPt.x, endPt.y, endPt.z, sh, 140, true, rayStart140.x, rayStart140.y, rayStart140.z, this.network ? this.network.peerId : null);
    if (this.fatApeFarm && this.fatApeFarm.isInsideSanctuary(endPt.x, endPt.z, 32)) this.fatApeFarm.triggerRage(this.ui, this.audio);
    const pkt140 = {
      type: "cannon_fire", shell: sh, cal: 140,
      x0: +mz.tipWorld.x.toFixed(1), y0: +mz.tipWorld.y.toFixed(1), z0: +mz.tipWorld.z.toFixed(1),
      ox: +rayStart140.x.toFixed(1), oy: +rayStart140.y.toFixed(1), oz: +rayStart140.z.toFixed(1),
      x1: +endPt.x.toFixed(1), y1: +endPt.y.toFixed(1), z1: +endPt.z.toFixed(1)
    };
    if (hitRemote140 && hitRemote140.rp) {
      pkt140.hp = hitRemote140.rp.peerId;
      pkt140.hlx = +hitRemote140.lx.toFixed(2); pkt140.hly = +hitRemote140.ly.toFixed(2); pkt140.hlz = +hitRemote140.lz.toFixed(2);
      pkt140.hpart = hitRemote140.part;
      pkt140.hnx = +hitRemote140.nx.toFixed(2); pkt140.hny = +hitRemote140.ny.toFixed(2); pkt140.hnz = +hitRemote140.nz.toFixed(2);
      if (this.showCombatHitmarker) this.showCombatHitmarker("pen", `HIT ${hitRemote140.rp.callsign || "VEHICLE"}`);
    }
    if (hitFoot140 && hitFoot140.pid) { pkt140.hitPid = hitFoot140.pid; }
    this.network.send(pkt140);
  },

  fireP140AutoKanone40mm() {
    if (this.onFoot || this.ridingWithPeerId || this.ui.activeModal) return;
    const vs = this.vehicle.vState;
    const isRatte = (vs.vehicleId === "p1000_ratte");
    const isEisen = (vs.vehicleId === "pzkpfw_140_2");
    const isSdTank = !!(this.vehicle && this.vehicle.spec && this.vehicle.spec.isSchreckensfurst);
    if (!isSdTank || this.t72CoaxCd > 0) return;
    if (this.tankModules && this.tankModules.secBarrel < 20) { this.ui.toast(isRatte ? "🚫 STERN MAUS 128mm TURRETS SILENCED! Repair [F]!" : (isEisen ? "🚫 30mm ROTARY CIWS SILENCED! Repair [F]!" : "🚫 40mm AUTOKANONE BARREL SILENCED! Repair [F]!"), true); return; }
    if ((vs.p140AutoAmmo || 0) <= 0) return;
    this.t72CoaxCd = isRatte ? 0.52 : (isEisen ? 0.068 : 0.22);
    this.t72CoaxFlash = isRatte ? 0.16 : (isEisen ? 0.055 : 0.09);
    this.autoBarrelHeat = Math.min(1.0, this.autoBarrelHeat + (isRatte ? 0.14 : (isEisen ? 0.032 : 0.095)));
    vs.p140AutoAmmo--;

    let muzzleG, aimDir;
    if (isRatte && this.vehicleRig && Array.isArray(this.vehicleRig.ratteRearTurrets) && this.vehicleRig.ratteRearTurrets.length > 0) {
      const rList = this.vehicleRig.ratteRearTurrets;
      const rIdx = (this._ratteMausIdx = ((this._ratteMausIdx || 0) + 1) % rList.length);
      const rt = rList[rIdx];
      this.vehicleRig.root.updateMatrixWorld(true);
      const tipLocalScene = new THREE.Vector3();
      if (rt.muzzleTip) rt.muzzleTip.getWorldPosition(tipLocalScene);
      else rt.pitchPiv.getWorldPosition(tipLocalScene);
      muzzleG = new THREE.Vector3(tipLocalScene.x + this.world.originX, tipLocalScene.y, tipLocalScene.z + this.world.originZ);
      const qPitchW = new THREE.Quaternion();
      rt.pitchPiv.getWorldQuaternion(qPitchW);
      const rawDir = new THREE.Vector3(0, 0, 1).applyQuaternion(qPitchW).normalize();
      aimDir = this._getConvergedAimDir ? this._getConvergedAimDir(muzzleG, 1150, rawDir) : rawDir;
      rt.recoil = 1.0;
      rt.flashTimer = 0.16;
      if (rt.flashMesh) rt.flashMesh.visible = true;
      if (this.particles && this.particles.emitMuzzleShockwave) {
        this.particles.emitMuzzleShockwave(muzzleG, aimDir, this.world, this.weather.weather, 1.35, false);
      }
    } else if (this.vehicleRig && this.vehicleRig.p140RwsMuzzleTip && this.vehicleRig.p140RwsGunPitch) {
      this.vehicleRig.root.updateMatrixWorld(true);
      const tipLocalScene = new THREE.Vector3();
      this.vehicleRig.p140RwsMuzzleTip.getWorldPosition(tipLocalScene);
      muzzleG = new THREE.Vector3(tipLocalScene.x + this.world.originX, tipLocalScene.y, tipLocalScene.z + this.world.originZ);
      const qPitchW = new THREE.Quaternion();
      this.vehicleRig.p140RwsGunPitch.getWorldQuaternion(qPitchW);
      aimDir = new THREE.Vector3(0, 0, 1).applyQuaternion(qPitchW).normalize();
    } else {
      const tYaw = this.btrTurretYaw || 0;
      const rYaw = this.p140RwsYaw || tYaw;
      const rPitch = Math.max(-0.175, Math.min(0.96, this.p140RwsPitch || 0));
      const pedX = Math.cos(tYaw) * 0.62 + Math.sin(tYaw) * 0.18;
      const pedZ = -0.38 - Math.sin(tYaw) * 0.62 + Math.cos(tYaw) * 0.18;
      muzzleG = new THREE.Vector3(pedX + Math.sin(rYaw) * 2.85, 3.06, pedZ + Math.cos(rYaw) * 2.85).applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
      aimDir = new THREE.Vector3(Math.sin(rYaw) * Math.cos(rPitch), Math.sin(rPitch), Math.cos(rYaw) * Math.cos(rPitch)).applyQuaternion(this.vehicle.quat).normalize();
    }
    if (isEisen) {
      aimDir.x += (Math.random() - 0.5) * 0.011;
      aimDir.y += (Math.random() - 0.5) * 0.011;
      aimDir.z += (Math.random() - 0.5) * 0.011;
      aimDir.normalize();
    }
    const maxRange40 = isRatte ? 1150 : (isEisen ? 850 : 680);
    const calSec = isRatte ? 128 : (isEisen ? 30 : 40);
    const v040 = isRatte ? 1020 : (isEisen ? 1050 : 900), g40 = 9.81;
    const drop40 = (d) => { const t = d / v040; return 0.5 * g40 * t * t; };
    const wall40 = (this.world && this.world.raycastBuildingColliders)
      ? this.world.raycastBuildingColliders(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, maxRange40) : null;
    let lim40 = wall40 ? wall40.t : maxRange40;
    let endPt = wall40 ? new THREE.Vector3(wall40.x, wall40.y, wall40.z) : muzzleG.clone().addScaledVector(aimDir, maxRange40);
    let hitRemote40 = null;
    const obb40 = this._raycastRemotePlayersOBB(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, lim40);
    if (obb40) { lim40 = obb40.t; endPt.set(obb40.x, obb40.y, obb40.z); hitRemote40 = obb40; }
    if (isEisen && this.planes && this.planes.checkAirTargetRayHit) {
      const airHitCiws = this.planes.checkAirTargetRayHit(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, lim40, 10.5, 30, 38, this, true);
      if (airHitCiws) { lim40 = airHitCiws.t; endPt.set(airHitCiws.x, airHitCiws.y, airHitCiws.z); hitRemote40 = null; }
    }
    const mHit40 = this.savannaMechas ? this.savannaMechas.checkProjectileHit(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, lim40, calSec, this.particles, this.audio) : null;
    if (mHit40) { lim40 = mHit40.t; endPt.set(mHit40.x, mHit40.y, mHit40.z); hitRemote40 = null; }
    const fHit40 = this.aiFortress ? this.aiFortress.checkProjectileHit(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, lim40, isRatte ? 185 : (isEisen ? 46 : 68), calSec, this) : null;
    if (fHit40) { lim40 = fHit40.t; endPt.set(fHit40.x, fHit40.y, fHit40.z); hitRemote40 = null; }
    let hitFoot40 = null;
    const gHit40 = this._raycastGroundCombatTargets(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, lim40, calSec, isRatte ? 190 : (isEisen ? 64 : 95), isRatte ? "Maus 128mm Stern Battery" : (isEisen ? "30mm Rotary CIWS" : "40mm AutoKanone"));
    if (gHit40) { lim40 = gHit40.t; endPt.set(gHit40.x, gHit40.y, gHit40.z); hitRemote40 = null; if (gHit40.kind === "remote_foot") hitFoot40 = gHit40; }
    let hitWallOrGround40 = !!wall40 && lim40 === wall40.t;
    let hitDist40 = lim40;
    for (let s = 2.5; s < lim40; s += 4.5) {
      const rx = muzzleG.x + aimDir.x * s, ry = muzzleG.y + aimDir.y * s - drop40(s), rz = muzzleG.z + aimDir.z * s;
      let cHit = this.cryptids.applyBulletHit(rx, ry, rz, this.audio, true, calSec); if (!cHit.hit) cHit = this._hitOceanCryptids(rx, ry, rz, isRatte ? 58 : (isEisen ? 22 : 28));
      if (cHit.hit) { endPt.set(rx, ry, rz); hitDist40 = s; hitRemote40 = null; hitWallOrGround40 = false; this.particles.emitCrashBurst(rx, ry, rz, isRatte ? 2.1 : 1.1, "rock", this.weather.weather); break; }
      if (this.skinwalker && this.skinwalker.applyHit(rx, ry, rz, this.audio, this.network).hit) { endPt.set(rx, ry, rz); hitDist40 = s; hitRemote40 = null; hitWallOrGround40 = false; break; }
      if (this.gasStations && this.gasStations.checkProjectileHit(rx, ry, rz, isRatte ? 6.5 : 4.5, this, false)) { endPt.set(rx, ry, rz); hitDist40 = s; hitRemote40 = null; hitWallOrGround40 = false; break; }
      if (this._applyTreeBallistics(rx, ry, rz, isRatte ? 120 : 42, 0, aimDir.x, aimDir.z).hit) { endPt.set(rx, ry, rz); hitDist40 = s; hitRemote40 = null; hitWallOrGround40 = false; break; }
      const gh = this.world.getTerrainInfo(rx, rz, false).height;
      if (ry <= gh) { endPt.set(rx, gh, rz); hitDist40 = s; hitRemote40 = null; hitWallOrGround40 = false; this.particles.emitCrashBurst(rx, gh + 0.3, rz, isRatte ? 2.2 : 0.9, "rock", this.weather.weather); break; }
    }
    if (hitDist40 === lim40 && !hitRemote40) endPt.y -= drop40(lim40);
    if (hitWallOrGround40) this.particles.emitCrashBurst(endPt.x, endPt.y + 0.2, endPt.z, isRatte ? 2.2 : 1.0, "rock", this.weather.weather);
    if (isRatte && !fHit40 && this.aiFortress && this.aiFortress.applyExplosionAt) {
      this.aiFortress.applyExplosionAt(endPt.x, endPt.y, endPt.z, 14.0, 145, this);
    }
    const ciwsCol = isRatte ? 0xffbe0b : (isEisen ? 0xff4d1c : 0xff9f1c);
    const trRad = isRatte ? 0.19 : (isEisen ? 0.085 : 0.11);
    if (this._spawnBallisticTracerArc) this._spawnBallisticTracerArc(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, hitDist40, v040, g40, ciwsCol, trRad);
    else this._spawnTracerBeam(muzzleG.x, muzzleG.y, muzzleG.z, endPt.x, endPt.y, endPt.z, ciwsCol, trRad);
    if (isRatte && this.audio.play140mmEtcBlast) this.audio.play140mmEtcBlast();
    else if (isEisen && this.audio.playShilka23mm) this.audio.playShilka23mm();
    else if (this.audio.play40mmAutoKanone) this.audio.play40mmAutoKanone();
    this.cameraShake = Math.max(this.cameraShake, isRatte ? 0.42 : (isEisen ? 0.08 : 0.12));
    if (this.fatApeFarm && this.fatApeFarm.isInsideSanctuary(endPt.x, endPt.z, 25)) this.fatApeFarm.triggerRage(this.ui, this.audio);
    const pkt40 = {
      type: "weapon_fire", cal: calSec,
      x0: +muzzleG.x.toFixed(1), y0: +muzzleG.y.toFixed(1), z0: +muzzleG.z.toFixed(1),
      ox: +muzzleG.x.toFixed(1), oy: +muzzleG.y.toFixed(1), oz: +muzzleG.z.toFixed(1),
      x1: +endPt.x.toFixed(1), y1: +endPt.y.toFixed(1), z1: +endPt.z.toFixed(1)
    };
    if (hitRemote40 && hitRemote40.rp) {
      pkt40.hp = hitRemote40.rp.peerId;
      pkt40.hlx = +hitRemote40.lx.toFixed(2); pkt40.hly = +hitRemote40.ly.toFixed(2); pkt40.hlz = +hitRemote40.lz.toFixed(2);
      pkt40.hpart = hitRemote40.part;
      pkt40.hnx = +hitRemote40.nx.toFixed(2); pkt40.hny = +hitRemote40.ny.toFixed(2); pkt40.hnz = +hitRemote40.nz.toFixed(2);
    }
    if (hitFoot40 && hitFoot40.pid) { pkt40.hitPid = hitFoot40.pid; pkt40.hitDmg = isEisen ? 62 : 85; }
    this.network.send(pkt40);
  },

  fireT72MainCannon() {
    if (this.onFoot || this.ridingWithPeerId || this.ui.activeModal) return;
    const vs = this.vehicle.vState;
    if (this.vehicle && this.vehicle.spec && this.vehicle.spec.isSchreckensfurst) { this.fireP140MainCannon(); return; }
    const isTm = !!(this.vehicle && this.vehicle.spec && this.vehicle.spec.isTonkMuseum);
    if (vs.vehicleId !== "t72" && vs.vehicleId !== "harimau" && !isTm) return;
    if (isTm && vs.t72ApAmmo === undefined) {
      vs.t72ApAmmo = 28; vs.t72HeAmmo = 22; vs.t72CoaxAmmo = 450;
      vs.t72SmokeCharges = this.vehicle.spec.hasSmoke ? 6 : 0;
    }
    if (this.turretPopActive || vs.burnedOut || (this.tankCrew && (this.tankCrew.gunner <= 0 || this.tankCrew.incapacitated))) {
      if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
      return;
    }
    if (this.tankModules && this.tankModules.gunBarrel < 15) { this.ui.toast("🚫 MAIN GUN BARREL DESTROYED! Field Repair [F] or Garage!", true); return; }
    if (this.tankModules && this.tankModules.gunBreech < 18 && Math.random() < 0.35) {
      if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
      this.ui.toast("⚠ BREECH MISFIRE! Damaged breech failed to ignite!", true);
      return;
    }
    if (this.t72ReloadTimer > 0) return;
    const shell = (!isTm && vs.t72ShellType === "therm" && vs.upgrades.t72SeismicFcs) ? "therm" : (vs.t72ShellType === "ap" ? "ap" : "he");
    const ammoKey = shell === "therm" ? "t72ThermAmmo" : (shell === "ap" ? "t72ApAmmo" : "t72HeAmmo");
    if ((vs[ammoKey] || 0) <= 0) {
      const calLbl = isTm ? `${this.vehicle.spec.gunCaliberMm || 88}mm` : "125mm";
      this.ui.toast(`OUT OF ${calLbl} ${shell.toUpperCase()} SHELLS! Press [R] to switch shell or Resupply at a Town Garage!`, true);
      return;
    }
    vs[ammoKey]--;
    const brPenT = this.tankModules ? (1.0 + Math.max(0, (100 - this.tankModules.gunBreech) / 100) * 0.85) : 1.0;
    const baseReload = isTm ? (this.vehicle.spec.reloadSec || 6.5) : ((vs.vehicleId === "harimau") ? 5.0 : (vs.upgrades.t72SeismicFcs ? 4.8 : 6.5));
    this.t72ReloadTotal = +(baseReload * brPenT).toFixed(2);
    this.t72ReloadTimer = this.t72ReloadTotal;
    this.t72BarrelRecoil = 1.0;
    this.t72MainFlash = 0.16;

    const mzMain = this._getActiveMuzzleTransform();
    const muzzleG = mzMain.tipWorld.clone();
    let aimDir;
    if (this.vehicleRig && this.vehicleRig.tankGunPitch) {
      this.vehicleRig.root.updateMatrixWorld(true);
      const qBarW = new THREE.Quaternion();
      this.vehicleRig.tankGunPitch.getWorldQuaternion(qBarW);
      aimDir = new THREE.Vector3(0, 0, 1).applyQuaternion(qBarW).normalize();
    } else {
      aimDir = this._getBarrelAimWorldDir();
    }

    const maxRange = shell === "ap" ? 1000 : 880;
    const rayStartT = mzMain.pivotWorld || muzzleG;
    aimDir = this._getConvergedAimDir(rayStartT, maxRange, aimDir);
    if (this.tankModules && this.tankModules.gunBarrel < 50) {
      const spr = (50 - this.tankModules.gunBarrel) * 0.0009;
      aimDir.x += (Math.random() - 0.5) * spr; aimDir.y += (Math.random() - 0.5) * spr; aimDir.z += (Math.random() - 0.5) * spr;
      aimDir.normalize();
    }
    const tankCalNow = isTm ? (this.vehicle.spec.gunCaliberMm || 88) : ((vs.vehicleId === "harimau") ? 105 : 125);
    const wallT = (this.world && this.world.raycastBuildingColliders)
      ? this.world.raycastBuildingColliders(rayStartT.x, rayStartT.y, rayStartT.z, aimDir.x, aimDir.y, aimDir.z, maxRange) : null;
    let effMaxT = wallT ? wallT.t : maxRange;
    let endPt = wallT ? new THREE.Vector3(wallT.x, wallT.y, wallT.z) : rayStartT.clone().addScaledVector(aimDir, maxRange);
    let hitRemoteT = null;
    const obbHitT = this._raycastRemotePlayersOBB(rayStartT.x, rayStartT.y, rayStartT.z, aimDir.x, aimDir.y, aimDir.z, effMaxT);
    if (obbHitT) { effMaxT = obbHitT.t; endPt.set(obbHitT.x, obbHitT.y, obbHitT.z); hitRemoteT = obbHitT; }
    const airHitT = this.planes ? this.planes.checkAirTargetRayHit(rayStartT.x, rayStartT.y, rayStartT.z, aimDir.x, aimDir.y, aimDir.z, effMaxT, 5.5, tankCalNow, 150, this, false) : null;
    if (airHitT) {
      effMaxT = airHitT.t; endPt.set(airHitT.x, airHitT.y, airHitT.z);
      hitRemoteT = (airHitT.kind === "remote_plane") ? { rp: airHitT.rp, lx: 0, ly: 0, lz: 0, part: "hull", nx: 0, ny: 1, nz: 0 } : null;
    }
    const mHitT = this.savannaMechas ? this.savannaMechas.checkProjectileHit(rayStartT.x, rayStartT.y, rayStartT.z, aimDir.x, aimDir.y, aimDir.z, effMaxT, tankCalNow, this.particles, this.audio) : null;
    if (mHitT) { effMaxT = mHitT.t; endPt.set(mHitT.x, mHitT.y, mHitT.z); hitRemoteT = null; }
    const fHitT = this.aiFortress ? this.aiFortress.checkProjectileHit(rayStartT.x, rayStartT.y, rayStartT.z, aimDir.x, aimDir.y, aimDir.z, effMaxT, 185, tankCalNow, this) : null;
    if (fHitT) { effMaxT = fHitT.t; endPt.set(fHitT.x, fHitT.y, fHitT.z); hitRemoteT = null; }
    let hitFootT = null;
    const gHitT = this._raycastGroundCombatTargets(rayStartT.x, rayStartT.y, rayStartT.z, aimDir.x, aimDir.y, aimDir.z, effMaxT, tankCalNow, 180, `${tankCalNow}mm ${shell.toUpperCase()}`);
    if (gHitT) {
      effMaxT = gHitT.t; endPt.set(gHitT.x, gHitT.y, gHitT.z); hitRemoteT = null;
      if (gHitT.kind === "remote_foot") hitFootT = gHitT;
    }
    let hitRes = { hit: false };
    const v0T = shell === "ap" ? 1520 : (shell === "therm" ? 680 : 790);
    const gT = 9.81;
    const dropT = (d) => { const t = d / v0T; return 0.5 * gT * t * t; };
    let hitDistT = effMaxT;

    for (let s = 3.0; s < effMaxT; s += 4.5) {
      const rx = rayStartT.x + aimDir.x * s;
      const ry = rayStartT.y + aimDir.y * s - dropT(s);
      const rz = rayStartT.z + aimDir.z * s;
      let cHit = this.cryptids.applyCannonHit(rx, ry, rz, shell, this.audio, tankCalNow); if (!cHit.hit) cHit = this._hitOceanCryptids(rx, ry, rz, 52);
      if (!cHit.hit && this.skinwalker) this.skinwalker.applyHit(rx, ry, rz, this.audio, this.network);
      if (this.gasStations && this.gasStations.checkProjectileHit(rx, ry, rz, 4.2, this, false)) { endPt.set(rx, ry, rz); hitDistT = s; hitRemoteT = null; break; }
      if (this._applyTreeBallistics(rx, ry, rz, 20, 0, aimDir.x, aimDir.z).hit) { endPt.set(rx, ry, rz); hitDistT = s; hitRemoteT = null; break; }
      if (cHit.hit) { endPt.set(rx, ry, rz); hitDistT = s; hitRes = cHit; hitRemoteT = null; break; }
      const gh = this.world.getTerrainInfo(rx, rz, false).height;
      if (ry <= gh) {
        endPt.set(rx, gh, rz); hitDistT = s; hitRemoteT = null;
        hitRes = this.cryptids.applyCannonHit(rx, gh, rz, shell, this.audio, tankCalNow);
        if (shell === "he" || shell === "therm") {
          const cr = shell === "therm" ? 6.8 : 4.6, cd = shell === "therm" ? 2.0 : 1.25;
          if (this.world.addCrater(rx, rz, cr, cd)) {
            this.network.send({ type: "crater_add", x: +rx.toFixed(1), z: +rz.toFixed(1), r: cr, d: cd });
          }
        }
        break;
      }
    }
    if (hitDistT === effMaxT && !hitRemoteT) endPt.y -= dropT(effMaxT);
    if (!fHitT && this.aiFortress && this.aiFortress.applyExplosionAt) {
      const fRadT = shell === "ap" ? 6.0 : (shell === "therm" ? 22.0 : 16.0);
      const fDmgT = shell === "ap" ? 140 : (shell === "therm" ? 220 : 175);
      this.aiFortress.applyExplosionAt(endPt.x, endPt.y, endPt.z, fRadT, fDmgT, this);
    }

    const mzBeam = this._getActiveMuzzleTransform();
    const tCol = shell === "therm" ? 0xff4500 : (shell === "ap" ? 0x00f5ff : 0xffbe0b);
    const tRad = shell === "therm" ? 0.24 : 0.15;
    if (this._spawnBallisticTracerArc) this._spawnBallisticTracerArc(mzBeam.tipWorld.x, mzBeam.tipWorld.y, mzBeam.tipWorld.z, aimDir.x, aimDir.y, aimDir.z, hitDistT, v0T, gT, tCol, tRad);
    else this._spawnTracerBeam(mzBeam.tipWorld.x, mzBeam.tipWorld.y, mzBeam.tipWorld.z, endPt.x, endPt.y, endPt.z, tCol, tRad);
    this.particles.emitCrashBurst(endPt.x, endPt.y + 1.0, endPt.z, shell === "he" ? 2.4 : 1.5, "rock", this.weather.weather);

    // COLOSSAL 125mm BLAST + TIME-SCALED MECHANICAL CAROUSEL AUTOLOADER SOUND!
    this.audio.playTank125mmBlast(vs && vs.vehicleId === "harimau" ? 105 : 125);
    this.audio.playTankAutoloader(this.t72ReloadTotal);
    this.cameraShake = Math.max(this.cameraShake, 0.72);

    // v13.995 HF: Exact Physical Barrel-Based Suspension Recoil + Under-Barrel Terrain Shockwave!
    const mz = this._getActiveMuzzleTransform();
    this.vehicle.applyRecoilTorque(mz.dirWorld, 2.15, 1.28, 2.38);
    this.particles.emitMuzzleShockwave(mz.tipWorld, mz.dirWorld, this.world, this.weather.weather, 1.60, false);
    this.barrelSmokeTimer = Math.max(this.barrelSmokeTimer, 7.5);
    this.barrelHeat = Math.min(1.0, this.barrelHeat + 0.58);

    // Fat Ape's Farm sheep clause: even 41.5 tons of Kontakt-1 armor won't save you!
    if (this.fatApeFarm && this.fatApeFarm.isInsideSanctuary(endPt.x, endPt.z, 35)) {
      this.fatApeFarm.triggerRage(this.ui, this.audio);
    }
    const tankCal = (vs.vehicleId === "harimau") ? 105 : 125;
    this._applyIncomingOrdnanceDamage(endPt.x, endPt.y, endPt.z, shell, tankCal, true, rayStartT.x, rayStartT.y, rayStartT.z, this.network ? this.network.peerId : null);

    const pktT = {
      type: "cannon_fire", shell, cal: tankCal,
      x0: +muzzleG.x.toFixed(1), y0: +muzzleG.y.toFixed(1), z0: +muzzleG.z.toFixed(1),
      ox: +rayStartT.x.toFixed(1), oy: +rayStartT.y.toFixed(1), oz: +rayStartT.z.toFixed(1),
      x1: +endPt.x.toFixed(1), y1: +endPt.y.toFixed(1), z1: +endPt.z.toFixed(1)
    };
    if (hitRemoteT && hitRemoteT.rp) {
      pktT.hp = hitRemoteT.rp.peerId;
      pktT.hlx = +hitRemoteT.lx.toFixed(2); pktT.hly = +hitRemoteT.ly.toFixed(2); pktT.hlz = +hitRemoteT.lz.toFixed(2);
      pktT.hpart = hitRemoteT.part;
      pktT.hnx = +hitRemoteT.nx.toFixed(2); pktT.hny = +hitRemoteT.ny.toFixed(2); pktT.hnz = +hitRemoteT.nz.toFixed(2);
      if (this.showCombatHitmarker) this.showCombatHitmarker("pen", `HIT ${hitRemoteT.rp.callsign || "VEHICLE"}`);
    }
    if (hitFootT && hitFootT.pid) { pktT.hitPid = hitFootT.pid; }
    this.network.send(pktT);
  },

  // SHARED BALLISTIC TRACER & HITSCAN HELPER FOR TANK COAXIAL & ROOF HEAVY MGs
  _fireTankMgBullet(muzzleG, aimDir, calMm, tracerCol, tracerRad, hitLabel, footDmg) {
    const vs = this.vehicle.vState;
    const v0Cx = calMm >= 12 ? 860 : 820, gCx = 9.81;
    const dropCx = (d) => { const t = d / v0Cx; return 0.5 * gCx * t * t; };
    const maxRange = calMm >= 12 ? 320 : 240;
    const wallCx = (this.world && this.world.raycastBuildingColliders)
      ? this.world.raycastBuildingColliders(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, maxRange) : null;
    let limCx = wallCx ? wallCx.t : maxRange;
    let endPt = wallCx ? new THREE.Vector3(wallCx.x, wallCx.y, wallCx.z) : muzzleG.clone().addScaledVector(aimDir, maxRange);
    let hitRemoteCx = null;
    const obbCx = this._raycastRemotePlayersOBB(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, limCx);
    if (obbCx) { limCx = obbCx.t; endPt.set(obbCx.x, obbCx.y, obbCx.z); hitRemoteCx = obbCx; }
    const mHitCx = this.savannaMechas ? this.savannaMechas.checkProjectileHit(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, limCx, calMm, this.particles, this.audio) : null;
    if (mHitCx) { limCx = mHitCx.t; endPt.set(mHitCx.x, mHitCx.y, mHitCx.z); hitRemoteCx = null; }
    const fHitCx = this.aiFortress ? this.aiFortress.checkProjectileHit(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, limCx, calMm >= 12 ? 26 : 16, calMm, this) : null;
    if (fHitCx) { limCx = fHitCx.t; endPt.set(fHitCx.x, fHitCx.y, fHitCx.z); hitRemoteCx = null; }
    let hitFootCx = null;
    const gHitCx = this._raycastGroundCombatTargets(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, limCx, calMm, footDmg, hitLabel);
    if (gHitCx) { limCx = gHitCx.t; endPt.set(gHitCx.x, gHitCx.y, gHitCx.z); hitRemoteCx = null; if (gHitCx.kind === "remote_foot") hitFootCx = gHitCx; }
    let hitWallCx = !!wallCx && limCx === wallCx.t;
    let hitDistCx = limCx;
    for (let s = 2.5; s < limCx; s += 4.5) {
      const rx = muzzleG.x + aimDir.x * s, ry = muzzleG.y + aimDir.y * s - dropCx(s), rz = muzzleG.z + aimDir.z * s;
      let cHit = this.cryptids.applyBulletHit(rx, ry, rz, this.audio, !!(vs.upgrades && vs.upgrades.t72AcousticJammer)); if (!cHit.hit) cHit = this._hitOceanCryptids(rx, ry, rz, calMm);
      if (!cHit.hit && this.skinwalker) this.skinwalker.applyHit(rx, ry, rz, this.audio, this.network);
      if (this.gasStations && this.gasStations.checkProjectileHit(rx, ry, rz, 4.2, this, false)) { endPt.set(rx, ry, rz); hitDistCx = s; hitRemoteCx = null; hitWallCx = false; break; }
      if (this._applyTreeBallistics(rx, ry, rz, calMm >= 12 ? 20 : 12, 0, aimDir.x, aimDir.z).hit) { endPt.set(rx, ry, rz); hitDistCx = s; hitRemoteCx = null; hitWallCx = false; break; }
      if (cHit.hit) { endPt.set(rx, ry, rz); hitDistCx = s; hitRemoteCx = null; hitWallCx = false; this.particles.emitCrashBurst(rx, ry, rz, 0.7, "rock", this.weather.weather); break; }
      const gh = this.world.getTerrainInfo(rx, rz, false).height;
      if (ry <= gh) { endPt.set(rx, gh, rz); hitDistCx = s; hitRemoteCx = null; hitWallCx = false; this.particles.emitCrashBurst(rx, gh + 0.3, rz, 0.5, "rock", this.weather.weather); break; }
    }
    if (hitDistCx === limCx && !hitRemoteCx) endPt.y -= dropCx(limCx);
    if (hitWallCx) this.particles.emitCrashBurst(endPt.x, endPt.y + 0.2, endPt.z, 0.55, "rock", this.weather.weather);
    if (this._spawnBallisticTracerArc) this._spawnBallisticTracerArc(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, hitDistCx, v0Cx, gCx, tracerCol, tracerRad);
    else this._spawnTracerBeam(muzzleG.x, muzzleG.y, muzzleG.z, endPt.x, endPt.y, endPt.z, tracerCol, tracerRad);
    this.audio.playKPVTShot(calMm, 0);
    if (this.fatApeFarm && this.fatApeFarm.isInsideSanctuary(endPt.x, endPt.z, 25)) this.fatApeFarm.triggerRage(this.ui, this.audio);
    const pktCx = {
      type: "weapon_fire", cal: calMm,
      x0: +muzzleG.x.toFixed(1), y0: +muzzleG.y.toFixed(1), z0: +muzzleG.z.toFixed(1),
      ox: +muzzleG.x.toFixed(1), oy: +muzzleG.y.toFixed(1), oz: +muzzleG.z.toFixed(1),
      x1: +endPt.x.toFixed(1), y1: +endPt.y.toFixed(1), z1: +endPt.z.toFixed(1)
    };
    if (hitRemoteCx && hitRemoteCx.rp) {
      pktCx.hp = hitRemoteCx.rp.peerId;
      pktCx.hlx = +hitRemoteCx.lx.toFixed(2); pktCx.hly = +hitRemoteCx.ly.toFixed(2); pktCx.hlz = +hitRemoteCx.lz.toFixed(2);
      pktCx.hpart = hitRemoteCx.part;
      pktCx.hnx = +hitRemoteCx.nx.toFixed(2); pktCx.hny = +hitRemoteCx.ny.toFixed(2); pktCx.hnz = +hitRemoteCx.nz.toFixed(2);
    }
    if (hitFootCx && hitFootCx.pid) { pktCx.hitPid = hitFootCx.pid; pktCx.hitDmg = footDmg; }
    this.network.send(pktCx);
  },

  // SECONDARY: TANK COAXIAL & ROOF HEAVY MACHINE GUNS (Middle-Click OR Hold [Shift]!)
  fireT72Coax145() {
    if (this.onFoot || this.ridingWithPeerId || this.ui.activeModal) return;
    const vs = this.vehicle.vState;
    const spec = this.vehicle && this.vehicle.spec;
    if (spec && spec.isSchreckensfurst) { this.fireP140AutoKanone40mm(); return; }
    const isTmCx = !!(spec && spec.isTonkMuseum);
    const isDualMg = !!(spec && spec.hasDualMg);
    if (vs.vehicleId !== "t72" && vs.vehicleId !== "harimau" && !isTmCx) return;
    if (isTmCx && vs.t72CoaxAmmo === undefined) vs.t72CoaxAmmo = isDualMg ? 900 : 450;
    if (this.turretPopActive || vs.burnedOut) return;
    if (this.tankModules && this.tankModules.secBarrel < 20) { this.ui.toast("🚫 SECONDARY MG SILENCED! Repair [F]!", true); return; }
    if ((vs.t72CoaxAmmo || 0) <= 0) {
      this.ui.toast("OUT OF MG AMMO! Resupply at a Town Garage!", true); return;
    }

    // EXPERIMENTAL WAR-THUNDER DUAL MG: Simultaneous 7.62mm Coaxial MG + Articulated +55° AA Roof 12.7mm Heavy MG!
    if (isDualMg && this.vehicleRig) {
      this.vehicleRig.root.updateMatrixWorld(true);
      // 1) Coaxial 7.62mm MG (fires fast along main gun when aiming within main gun elevation envelope)
      const rwsPitchDiff = Math.abs((this.p140RwsPitch || 0) - (this.btrAimPitch || 0));
      if (this.t72CoaxCd <= 0 && rwsPitchDiff < 0.24 && this.vehicleRig.tankCoaxFlash && this.vehicleRig.tankGunPitch && vs.t72CoaxAmmo > 0) {
        this.t72CoaxCd = 0.095;
        this.t72CoaxFlash = 0.055;
        this.autoBarrelHeat = Math.min(1.0, this.autoBarrelHeat + 0.032);
        vs.t72CoaxAmmo--;
        const tipL = new THREE.Vector3();
        this.vehicleRig.tankCoaxFlash.getWorldPosition(tipL);
        const muzzleG = new THREE.Vector3(tipL.x + this.world.originX, tipL.y, tipL.z + this.world.originZ);
        const qW = new THREE.Quaternion();
        this.vehicleRig.tankGunPitch.getWorldQuaternion(qW);
        const aimDir = new THREE.Vector3(0, 0, 1).applyQuaternion(qW).normalize();
        this._fireTankMgBullet(muzzleG, aimDir, spec.coaxCaliberMm || 7.62, 0xffe066, 0.042, "Coaxial 7.62mm MG", 24);
      }
      // 2) Articulated Roof 12.7mm Heavy AA MG (DShK / M2HB — independently tracks up to +55° AA!)
      if ((this.roofMgCd || 0) <= 0 && this.vehicleRig.p140RwsMuzzleTip && this.vehicleRig.p140RwsGunPitch && vs.t72CoaxAmmo > 0) {
        this.roofMgCd = 0.165;
        this.roofMgFlash = 0.085;
        this.autoBarrelHeat = Math.min(1.0, this.autoBarrelHeat + 0.055);
        vs.t72CoaxAmmo--;
        const tipR = new THREE.Vector3();
        this.vehicleRig.p140RwsMuzzleTip.getWorldPosition(tipR);
        const muzzleR = new THREE.Vector3(tipR.x + this.world.originX, tipR.y, tipR.z + this.world.originZ);
        const qR = new THREE.Quaternion();
        this.vehicleRig.p140RwsGunPitch.getWorldQuaternion(qR);
        const aimR = new THREE.Vector3(0, 0, 1).applyQuaternion(qR).normalize();
        this._fireTankMgBullet(muzzleR, aimR, spec.roofMgCaliberMm || 12.7, 0xff9f1c, 0.068, spec.roofMgName || "Roof 12.7mm MG", 44);
      }
      return;
    }

    if (this.t72CoaxCd > 0) return;
    this.t72CoaxCd = 0.16;
    this.t72CoaxFlash = 0.08;
    this.autoBarrelHeat = Math.min(1.0, this.autoBarrelHeat + 0.068);
    vs.t72CoaxAmmo--;

    let muzzleG, aimDir;
    if (this.vehicleRig && this.vehicleRig.p140RwsMuzzleTip && this.vehicleRig.p140RwsGunPitch) {
      this.vehicleRig.root.updateMatrixWorld(true);
      const tipL = new THREE.Vector3();
      this.vehicleRig.p140RwsMuzzleTip.getWorldPosition(tipL);
      muzzleG = new THREE.Vector3(tipL.x + this.world.originX, tipL.y, tipL.z + this.world.originZ);
      const qW = new THREE.Quaternion();
      this.vehicleRig.p140RwsGunPitch.getWorldQuaternion(qW);
      aimDir = new THREE.Vector3(0, 0, 1).applyQuaternion(qW).normalize();
    } else if (isTmCx && this.vehicleRig && this.vehicleRig.tankCoaxFlash && this.vehicleRig.tankGunPitch) {
      this.vehicleRig.root.updateMatrixWorld(true);
      const tipL = new THREE.Vector3();
      this.vehicleRig.tankCoaxFlash.getWorldPosition(tipL);
      muzzleG = new THREE.Vector3(tipL.x + this.world.originX, tipL.y, tipL.z + this.world.originZ);
      const qW = new THREE.Quaternion();
      this.vehicleRig.tankGunPitch.getWorldQuaternion(qW);
      aimDir = new THREE.Vector3(0, 0, 1).applyQuaternion(qW).normalize();
    } else if (isTmCx) {
      const mzTm = this._getActiveMuzzleTransform();
      muzzleG = mzTm.pivotWorld.clone().addScaledVector(mzTm.dirWorld, 1.1);
      aimDir = mzTm.dirWorld.clone();
    } else {
      muzzleG = new THREE.Vector3(0.58, 2.96, 0.18).applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
      aimDir = this._getBarrelAimWorldDir(this.p140RwsYaw);
    }
    const coaxCal = isTmCx ? (spec.coaxCaliberMm || 7.62) : ((vs.vehicleId === "harimau") ? 7.62 : 14.5);
    this._fireTankMgBullet(muzzleG, aimDir, coaxCal, 0xffd166, 0.055, "Tank Coax MG", 38);
  },

  fireBtrTurret() {
    if (this.onFoot || this.ridingWithPeerId || this.ui.activeModal) return;
    const vs = this.vehicle.vState;
    const isKomodo30 = (vs.vehicleId === "komodo_turret");
    const isKomodoMg = (vs.vehicleId === "komodo_std");
    const isHumvee25 = (vs.vehicleId === "humvee_turret");
    if (!isKomodo30 && !isKomodoMg && !isHumvee25 && (vs.vehicleId !== "btr80" || !vs.upgrades.btrTurret)) return;
    if (this.btrFireCd > 0) return;
    if ((vs.btrAmmo || 0) <= 0) {
      this.ui.toast(isKomodo30 ? "OUT OF 30mm AMMO! Resupply at any Town Garage!" : (isHumvee25 ? "OUT OF 25mm AMMO! Resupply at any Town Garage!" : (isKomodoMg ? "OUT OF 12.7mm HMG AMMO! Resupply at any Town Garage!" : "OUT OF 14.5mm AMMO! Visit Buttons on his Desert Mesa to reload ($600)!")), true);
      return;
    }
    this.btrFireCd = isKomodoMg ? 0.115 : (isHumvee25 ? 0.165 : (isKomodo30 ? 0.21 : 0.20));
    this.btrFlashTimer = isKomodoMg ? 0.065 : (isHumvee25 ? 0.08 : 0.095);
    vs.btrAmmo--;

    let muzzleLocal, aimDir;
    if (this.vehicleRig && this.vehicleRig.btrMuzzleTip && this.vehicleRig.btrGunGroup) {
      this.vehicleRig.root.updateMatrixWorld(true);
      const tipL = new THREE.Vector3();
      this.vehicleRig.btrMuzzleTip.getWorldPosition(tipL);
      muzzleLocal = new THREE.Vector3(tipL.x + this.world.originX, tipL.y, tipL.z + this.world.originZ);
      const qBarW = new THREE.Quaternion();
      this.vehicleRig.btrGunGroup.getWorldQuaternion(qBarW);
      aimDir = new THREE.Vector3(0, 0, 1).applyQuaternion(qBarW).normalize();
    } else {
      muzzleLocal = new THREE.Vector3(0, 2.48, (isKomodo30 || isKomodoMg || isHumvee25) ? 0.20 : 0.92).applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
      aimDir = this._getBarrelAimWorldDir();
    }

    const maxRange = 240;
    const calMm = isKomodo30 ? 30 : (isHumvee25 ? 25 : 14.5);
    const dmgHit = isKomodo30 ? 68 : (isHumvee25 ? 56 : 42);
    const wpnName = isKomodo30 ? "30mm Autocannon" : (isHumvee25 ? "25mm M242 CROWS" : "14.5mm KPVT");
    const v0Btr = isKomodo30 ? 880 : (isHumvee25 ? 920 : 840), gBtr = 9.81;
    const dropBtr = (d) => { const t = d / v0Btr; return 0.5 * gBtr * t * t; };
    const wallBtr = (this.world && this.world.raycastBuildingColliders)
      ? this.world.raycastBuildingColliders(muzzleLocal.x, muzzleLocal.y, muzzleLocal.z, aimDir.x, aimDir.y, aimDir.z, maxRange) : null;
    let limBtr = wallBtr ? wallBtr.t : maxRange;
    let endPt = wallBtr ? new THREE.Vector3(wallBtr.x, wallBtr.y, wallBtr.z) : muzzleLocal.clone().addScaledVector(aimDir, maxRange);
    let hitRemoteBtr = null;
    const obbBtr = this._raycastRemotePlayersOBB(muzzleLocal.x, muzzleLocal.y, muzzleLocal.z, aimDir.x, aimDir.y, aimDir.z, limBtr);
    if (obbBtr) { limBtr = obbBtr.t; endPt.set(obbBtr.x, obbBtr.y, obbBtr.z); hitRemoteBtr = obbBtr; }
    const mHitBtr = this.savannaMechas ? this.savannaMechas.checkProjectileHit(muzzleLocal.x, muzzleLocal.y, muzzleLocal.z, aimDir.x, aimDir.y, aimDir.z, limBtr, calMm, this.particles, this.audio) : null;
    if (mHitBtr) { limBtr = mHitBtr.t; endPt.set(mHitBtr.x, mHitBtr.y, mHitBtr.z); hitRemoteBtr = null; }
    const fHitBtr = this.aiFortress ? this.aiFortress.checkProjectileHit(muzzleLocal.x, muzzleLocal.y, muzzleLocal.z, aimDir.x, aimDir.y, aimDir.z, limBtr, isKomodo30 ? 55 : (isHumvee25 ? 44 : 26), calMm, this) : null;
    if (fHitBtr) { limBtr = fHitBtr.t; endPt.set(fHitBtr.x, fHitBtr.y, fHitBtr.z); hitRemoteBtr = null; }
    let hitFootBtr = null;
    const gHitBtr = this._raycastGroundCombatTargets(muzzleLocal.x, muzzleLocal.y, muzzleLocal.z, aimDir.x, aimDir.y, aimDir.z, limBtr, calMm, dmgHit, wpnName);
    if (gHitBtr) { limBtr = gHitBtr.t; endPt.set(gHitBtr.x, gHitBtr.y, gHitBtr.z); hitRemoteBtr = null; if (gHitBtr.kind === "remote_foot") hitFootBtr = gHitBtr; }
    let hitRes = { hit: false };
    let hitWallBtr = !!wallBtr && limBtr === wallBtr.t;
    let hitDistBtr = limBtr;

    for (let s = 2.5; s < limBtr; s += 4.5) {
      const rx = muzzleLocal.x + aimDir.x * s;
      const ry = muzzleLocal.y + aimDir.y * s - dropBtr(s);
      const rz = muzzleLocal.z + aimDir.z * s;
      if (this.entities && this.entities.hitAnimalAt) {
        const aHit = this.entities.hitAnimalAt(rx, ry, rz, 3.6, 85, "gunfire");
        if (aHit) {
          endPt.set(rx, ry, rz); hitDistBtr = s; hitRemoteBtr = null; hitWallBtr = false;
          if (aHit.killed) this.ui.toast(`🎯 ${aHit.label} eliminated!`);
          break;
        }
      }
      let cHit = this.cryptids.applyBulletHit(rx, ry, rz, this.audio, !!(vs.upgrades && vs.upgrades.t72AcousticJammer)); if (!cHit.hit) cHit = this._hitOceanCryptids(rx, ry, rz, 14);
      if (!cHit.hit && this.skinwalker) this.skinwalker.applyHit(rx, ry, rz, this.audio, this.network);
      if (this.gasStations && this.gasStations.checkProjectileHit(rx, ry, rz, 4.2, this, false)) { endPt.set(rx, ry, rz); hitDistBtr = s; hitRemoteBtr = null; hitWallBtr = false; break; }
      if (this._applyTreeBallistics(rx, ry, rz, 20, 0, aimDir.x, aimDir.z).hit) { endPt.set(rx, ry, rz); hitDistBtr = s; hitRemoteBtr = null; hitWallBtr = false; break; }
      if (cHit.hit) {
        endPt.set(rx, ry, rz); hitDistBtr = s; hitRemoteBtr = null; hitWallBtr = false;
        hitRes = cHit;
        this.particles.emitCrashBurst(rx, ry, rz, 0.75, "rock", this.weather.weather);
        break;
      }
      const gh = this.world.getTerrainInfo(rx, rz, false).height;
      if (ry <= gh) {
        endPt.set(rx, gh, rz); hitDistBtr = s; hitRemoteBtr = null; hitWallBtr = false;
        this.particles.emitCrashBurst(rx, gh + 0.3, rz, 0.55, "rock", this.weather.weather);
        break;
      }
    }
    if (hitDistBtr === limBtr && !hitRemoteBtr) endPt.y -= dropBtr(limBtr);
    if (hitWallBtr) this.particles.emitCrashBurst(endPt.x, endPt.y + 0.2, endPt.z, isKomodo30 ? 0.85 : 0.55, "rock", this.weather.weather);

    const btrCalAudio = isKomodo30 ? 30 : (isKomodoMg ? 12.7 : 14.5);
    if (this._spawnBallisticTracerArc) this._spawnBallisticTracerArc(muzzleLocal.x, muzzleLocal.y, muzzleLocal.z, aimDir.x, aimDir.y, aimDir.z, hitDistBtr, v0Btr, gBtr, 0xffbe0b, 0.055);
    else this._spawnTracerBeam(muzzleLocal.x, muzzleLocal.y, muzzleLocal.z, endPt.x, endPt.y, endPt.z);
    this.audio.playKPVTShot(btrCalAudio);
    this.cameraShake = Math.max(this.cameraShake, 0.14);
    const mzBtr = this._getActiveMuzzleTransform();
    this.vehicle.applyRecoilTorque(mzBtr.dirWorld, 0.35, 0.18, 0.32);
    this.particles.emitMuzzleShockwave(mzBtr.tipWorld, mzBtr.dirWorld, this.world, this.weather.weather, 0.50, false);
    this.barrelSmokeTimer = Math.max(this.barrelSmokeTimer, 2.8);
    this.barrelHeat = Math.min(1.0, this.barrelHeat + (isKomodo30 ? 0.12 : 0.09));
    this.autoBarrelHeat = Math.min(1.0, this.autoBarrelHeat + (isKomodo30 ? 0.115 : (isKomodoMg ? 0.078 : 0.085)));

    if (this.fatApeFarm && this.fatApeFarm.isInsideSanctuary(endPt.x, endPt.z, 25)) {
      this.fatApeFarm.triggerRage(this.ui, this.audio);
    }

    const btrCal = isKomodo30 ? 30 : (isKomodoMg ? 12.7 : 14.5);
    const pktBtr = {
      type: "weapon_fire", cal: btrCal,
      x0: +muzzleLocal.x.toFixed(1), y0: +muzzleLocal.y.toFixed(1), z0: +muzzleLocal.z.toFixed(1),
      ox: +muzzleLocal.x.toFixed(1), oy: +muzzleLocal.y.toFixed(1), oz: +muzzleLocal.z.toFixed(1),
      x1: +endPt.x.toFixed(1), y1: +endPt.y.toFixed(1), z1: +endPt.z.toFixed(1)
    };
    if (hitRemoteBtr && hitRemoteBtr.rp) {
      pktBtr.hp = hitRemoteBtr.rp.peerId;
      pktBtr.hlx = +hitRemoteBtr.lx.toFixed(2); pktBtr.hly = +hitRemoteBtr.ly.toFixed(2); pktBtr.hlz = +hitRemoteBtr.lz.toFixed(2);
      pktBtr.hpart = hitRemoteBtr.part;
      pktBtr.hnx = +hitRemoteBtr.nx.toFixed(2); pktBtr.hny = +hitRemoteBtr.ny.toFixed(2); pktBtr.hnz = +hitRemoteBtr.nz.toFixed(2);
    }
    if (hitFootBtr && hitFootBtr.pid) { pktBtr.hitPid = hitFootBtr.pid; pktBtr.hitDmg = isKomodo30 ? 68 : 44; }
    this.network.send(pktBtr);
  },

  _getEngineBayWorldPos(vehicle) {
    const zSign = vehicle.spec.rearEngine ? -0.46 : 0.52;
    return new THREE.Vector3(0, 0.5, vehicle.spec.bodyLen * zSign).applyQuaternion(vehicle.quat).add(vehicle.pos);
  },

  _isAtEngineBay(fx, fz, vehicle) {
    const rel = new THREE.Vector3(fx - vehicle.pos.x, 0, fz - vehicle.pos.z);
    rel.applyQuaternion(vehicle.quat.clone().invert());
    const halfL = vehicle.spec.bodyLen * 0.5;
    const halfW = vehicle.spec.bodyWidth * 0.5;
    if (Math.abs(rel.x) > halfW + 0.55) return false;
    if (vehicle.spec.rearEngine) {
      return rel.z < -(halfL - 0.55) && rel.z > -(halfL + 2.35);
    }
    return rel.z > (halfL - 0.55) && rel.z < (halfL + 2.35);
  },

  toggleFriend(peerId, callsign) {
    const label = String(callsign || peerId || "Driver").trim();
    const key = label.toLowerCase();
    if (this.friendsList[key]) {
      delete this.friendsList[key];
      this.ui.toast(`Removed ${label} from Friends.`);
    } else {
      this.friendsList[key] = { callsign: label, addedAt: Date.now() };
      this.ui.toast(`★ Added ${label} to your Friends list!`);
      if (peerId && this.network && this.network.mode !== "offline") {
        this.network.send({ type: "friend_notify", targetPeerId: peerId, senderCallsign: this.network.callsign });
      }
    }
    try { localStorage.setItem("kk_friends_v1", JSON.stringify(this.friendsList)); } catch (e) {}
    if (this.ui.activeModal === "players") this.ui.renderOnlinePlayers();
  },

  sendCashToPeer(peerId, callsign, rawAmount) {
    const amt = Math.floor(Number(rawAmount) || 0);
    if (amt < 1000) {
      this.ui.toast("Minimum cash transfer is $1,000!", true);
      return;
    }
    if (this.money < amt) {
      this.ui.toast(`Not enough cash! You have $${Math.floor(this.money).toLocaleString()}.`, true);
      return;
    }
    if (!this.network || this.network.mode === "offline" || !this.network.mqtt || !this.network.mqtt.connected) {
      this.ui.toast("Relay offline — cannot wire cash right now!", true);
      return;
    }
    const txId = "TX-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 9999);
    this.money -= amt;
    if (this.audio) this.audio.playCash();
    this._saveProgress(true);
    const pkt = {
      type: "cash_transfer",
      txId,
      targetPeerId: peerId,
      targetCallsign: callsign || "",
      senderCallsign: this.network.callsign,
      amount: amt
    };
    const retry1 = setTimeout(() => {
      if (this._pendingCashTx && this._pendingCashTx.has(txId) && this.network) this.network.send(pkt);
    }, 1800);
    const retry2 = setTimeout(() => {
      if (this._pendingCashTx && this._pendingCashTx.has(txId) && this.network) this.network.send(pkt);
    }, 4500);
    const timer = setTimeout(() => {
      clearTimeout(retry1); clearTimeout(retry2);
      if (this._pendingCashTx && this._pendingCashTx.has(txId)) {
        this._pendingCashTx.delete(txId);
        this.money += amt;
        this._saveProgress(true);
        this.ui.toast(`Transfer to ${callsign || peerId} timed out (player offline or left room) — refunded $${amt.toLocaleString()}!`, true);
        if (this.ui.activeModal === "players") this.ui.renderOnlinePlayers();
      }
    }, 9500);
    this._pendingCashTx.set(txId, { amt, callsign: callsign || peerId, timer, retry1, retry2 });
    this.network.send(pkt);
    this.ui.toast(`Wiring $${amt.toLocaleString()} to ${callsign || peerId}...`);
    this.ui.addChatLine("BANK", `Wired $${amt.toLocaleString()} to ${callsign || peerId}.`, true);
    if (this.ui.activeModal === "players") this.ui.renderOnlinePlayers();
  },

  toggleCruiseControl() {
    if (this.boats && this.boats.activeBoat) {
      const b = this.boats.activeBoat;
      if (b.cruiseOn || this.boatCruiseOn) {
        b.cruiseOn = false;
        this.boatCruiseOn = false;
        this.ui.toast("BOAT CRUISE CONTROL [7]: OFF");
      } else {
        if (b.anchored) {
          b.anchored = false;
          if (this.audio && this.audio.playAnchorClank) this.audio.playAnchorClank();
        }
        const cur = Math.round(b.speedKmh || 0);
        const defKmh = Math.round(b.spec.topSpeedKmh * 0.85);
        const tgt = Math.max(20, Math.min(Math.round(b.spec.topSpeedKmh * 1.15), cur >= 18 ? cur : defKmh));
        b.cruiseKmh = tgt;
        b.cruiseOn = true;
        this.boatCruiseKmh = tgt;
        this.boatCruiseOn = true;
        this.ui.toast(`⛵ SHIP AUTOPILOT CRUISE [7]: ON (${Math.round(tgt / 1.852)} kts / ${tgt} km/h) — Keeps sailing even if you leave the helm!`);
      }
      return;
    }
    if (this.onFoot || this.ridingWithPeerId || this.carriedByPeerId) return;
    if (this.carCruiseOn) {
      this.carCruiseOn = false;
      this.ui.toast("CAR CRUISE CONTROL [7]: OFF");
    } else {
      const cur = Math.round(this.vehicle.speedKmh || 0);
      this.carCruiseKmh = Math.max(20, Math.min(260, cur >= 18 ? cur : 60));
      this.carCruiseOn = true;
      this.ui.toast(`CAR CRUISE CONTROL [7]: ON (${this.carCruiseKmh} km/h) • [=]/[-] Adjust • [S]/[SPC] Cancel`);
    }
  },

  adjustCruiseSpeed(deltaKmh) {
    if (this.boats && this.boats.activeBoat && (this.boats.activeBoat.cruiseOn || this.boatCruiseOn)) {
      const b = this.boats.activeBoat;
      const maxKmh = Math.round(b.spec.topSpeedKmh * 1.15);
      const nextKmh = Math.max(15, Math.min(maxKmh, (b.cruiseKmh || this.boatCruiseKmh) + deltaKmh));
      b.cruiseKmh = nextKmh; this.boatCruiseKmh = nextKmh;
      this.ui.toast(`Boat Cruise Target: ${Math.round(nextKmh / 1.852)} kts (${nextKmh} km/h)`);
    } else if (!this.onFoot && this.carCruiseOn) {
      this.carCruiseKmh = Math.max(20, Math.min(260, this.carCruiseKmh + deltaKmh));
      this.ui.toast(`Car Cruise Target: ${this.carCruiseKmh} km/h`);
    }
  },

  // v18.3.1 ON-SCREEN BOAT DECK BUTTON HANDLER (Zero Keyboard Conflicts!)
  boatDeckAction(action) {
    if (!this.boats) return;
    if (action === "toggle_ignition") {
      this.toggleVehicleIgnition();
    } else if (action === "toggle_helm") {
      this.toggleShipHelm();
    } else if (action === "toggle_lock") {
      const targetB = this.boats.activeBoat || (this.walkingOnBoat && this.walkingOnBoat.boat);
      if (targetB) this.boats.toggleDeckLock(targetB, this.ui, this.audio);
    } else if (action === "step_deck") {
      if (this.boats.activeBoat) this.stepOntoBoatDeckOrDisembark();
      else this.handleContextInteract();
    } else if (action === "board_car") {
      if (this.walkingOnBoat) {
        this.walkingOnBoat = null;
        this.onFoot = false;
        if (this.localAvatar) this.localAvatar.visible = false;
        this.ui.toast(`Boarded ${this.vehicle.spec.name} on deck! Press [I] to start engine & auto-unlock!`);
      }
    }
  },

  togglePhotoMode() {
    this.photoMode = !this.photoMode;
    document.body.classList.toggle("photo-mode", this.photoMode);
    if (!this.photoMode) this.ui.toast("Photo Mode [F8]: OFF (HUD Restored)");
  },

  captureScreenshot() {
    this.pendingScreenshot = true;
    this.audio.playCameraShutter();
  },

  toggleTurretFreeze() {
    this.turretFrozen = !this.turretFrozen;
    this.audio.playWrench();
    this.ui.toast(this.turretFrozen
      ? "TURRET FROZEN [MMB]! Orbit & zoom camera freely for screenshots — press [0] again to unlock."
      : "Turret Tracking: UNLOCKED!");
  },

  toggleRemoteDust() {
    this.remoteDustEnabled = !this.remoteDustEnabled;
    this.ui.renderEnvControls();
    this.ui.toast("Other Players' Mud/Dust Particles: " + (this.remoteDustEnabled ? "ENABLED" : "DISABLED"));
  },

  toggleStowUpgrade(uid) {
    const vs = this.vehicle.vState;
    if (!vs.upgrades || !vs.upgrades[uid]) return;
    const u = KK.UpgradeRegistry ? KK.UpgradeRegistry.get(uid) : KK.UPGRADES[uid];
    if (!vs.stowedUpgrades) vs.stowedUpgrades = {};
    vs.stowedUpgrades[uid] = !vs.stowedUpgrades[uid];
    const stowed = !!vs.stowedUpgrades[uid];
    if (u) {
      if (stowed && typeof u.onStow === "function") u.onStow(this, vs);
      else if (!stowed && typeof u.onRemount === "function") u.onRemount(this, vs);
    }
    if ((u && u.requiresRebuild) || uid === "mudTires") {
      if (this.vehicleRig) { this.scene.remove(this.vehicleRig.root); this._disposeObject3D(this.vehicleRig.root); }
      this.vehicleRig = KK.VehicleBuilder.buildVehicle(this.activeVehicleId, vs, true);
      this.vehicleRig.setCargoVisual(this.vehicle.cargoCount, this.vehicle.cargoType, this.vehicle.cargoStrapped);
      this.scene.add(this.vehicleRig.root);
    } else if (this.vehicleRig && this.vehicleRig.applyUpgrades) {
      this.vehicleRig.applyUpgrades(vs);
    }
    this.audio.playWrench();
    this._saveProgress();
    if (this.ui.activeModal === "garage") this.ui.renderGarage();
    if (this.events) this.events.emit("upgrade:toggled", { uid, stowed, vehicleId: this.activeVehicleId });
    this.ui.toast(stowed ? `${(u ? u.name : uid)}: REMOVED / STOWED (Free to remount anytime!)` : `${(u ? u.name : uid)}: MOUNTED!`);
  },

  toggleActiveSnorkel() {
    const vs = this.vehicle.vState;
    const key = (vs.vehicleId === "t72" && vs.upgrades.t72Snorkel) ? "t72Snorkel" : (vs.upgrades.snorkel ? "snorkel" : null);
    if (!key) { this.ui.toast("You haven't bought a Snorkel for this vehicle yet!", true); return; }
    this.toggleStowUpgrade(key);
  },

  // BM-21 "GRAD" KATYUSHA 122mm BALLISTIC ROCKET SYSTEM (Permanent Terrain Deformation Craters!)
  triggerBm21Fire() {
    if (this.onFoot || this.ridingWithPeerId || this.ui.activeModal) return;
    const vs = this.vehicle.vState;
    if (vs.vehicleId !== "bm21") return;
    if ((vs.bm21Rockets || 0) <= 0) {
      this.ui.toast("BM-21 GRAD EMPTY (0/40)! Resupply at any Town Garage or Buttons' Mesa ($1,800)!", true); return;
    }
    if (vs.bm21FireMode === "salvo") {
      if (this.gradSalvoLeft <= 0) {
        this.gradSalvoLeft = Math.min(10, vs.bm21Rockets);
        this.gradSalvoCd = 0;
        this.ui.toast(`KATYUSHA SALVO AWAY!! (${this.gradSalvoLeft}x 122mm Rockets Rippling!)`);
      }
    } else {
      this.launchSingleBm21Rocket();
    }
  },

  _spawnBallisticRocket(x, y, z, vx, vy, vz, isOwner = true, shooterPeerId = null, isRpg = false) {
    const grp = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 1.85, 6),
      new THREE.MeshBasicMaterial({ color: 0xffd166 })
    );
    body.rotation.x = Math.PI / 2; grp.add(body);
    const plume = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 1.45, 6),
      new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.92 })
    );
    plume.rotation.x = -Math.PI / 2; plume.position.z = -1.45; grp.add(plume);
    this.scene.add(grp);
    this.rockets.push({ gx: x, gy: y, gz: z, ox: x, oy: y, oz: z, vx, vy, vz, life: isRpg ? 5.5 : 8.5, isOwner, shooterPeerId, isRpg: !!isRpg, mesh: grp });
  },

  launchSingleBm21Rocket() {
    const vs = this.vehicle.vState;
    if (vs.vehicleId !== "bm21" || this.gradFireCd > 0) return;
    if ((vs.bm21Rockets || 0) <= 0) { this.gradSalvoLeft = 0; return; }
    vs.bm21Rockets--;
    this.gradFireCd = 0.24;
    this.gradFlashTimer = 0.14;

    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(this.vehicle.quat);
    const baseYaw = Math.atan2(fwd.x, fwd.z) + this.btrTurretYaw;
    const pitch = Math.max(0.04, Math.min(0.76, this.btrAimPitch + (this.mouseAimHeld ? 0 : 0.18)));
    // Slight artillery dispersion for authentic Katyusha saturation barrage!
    const spreadY = (Math.random() - 0.5) * 0.055;
    const spreadP = (Math.random() - 0.5) * 0.04;
    const spd = 112;
    const vx = Math.sin(baseYaw + spreadY) * Math.cos(pitch + spreadP) * spd;
    const vy = Math.sin(pitch + spreadP) * spd;
    const vz = Math.cos(baseYaw + spreadY) * Math.cos(pitch + spreadP) * spd;

    const orig = new THREE.Vector3((Math.random() - 0.5) * 1.4, 2.55, -1.85).applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
    this._spawnBallisticRocket(orig.x, orig.y, orig.z, vx, vy, vz, true);
    this.audio.playKatyushaRocket();
    this.cameraShake = Math.max(this.cameraShake, 0.24);
    const rkAimDir = new THREE.Vector3(vx, vy, vz).normalize();
    this.vehicle.applyRecoilTorque(rkAimDir, 0.55, 0.36, 0.58);
    const backVentG = orig.clone().addScaledVector(rkAimDir, -2.4);
    this.particles.emitMuzzleShockwave(backVentG, rkAimDir, this.world, this.weather.weather, 1.10, true);
    this.barrelSmokeTimer = Math.max(this.barrelSmokeTimer, 5.5);
    this.barrelHeat = Math.min(1.0, this.barrelHeat + 0.22);

    this.network.send({
      type: "rocket_fire",
      x: +orig.x.toFixed(1), y: +orig.y.toFixed(1), z: +orig.z.toFixed(1),
      vx: +vx.toFixed(1), vy: +vy.toFixed(1), vz: +vz.toFixed(1)
    });
  },

  // GROUND AA / SAM LAUNCHER (Shilka Igla, Hilux Strela-2M, Mega Cruiser Type-93 Kin-SAM, Pantsir-S1M 57E6M!)
  fireShilkaSAM() {
    if (this.onFoot || this.ridingWithPeerId || this.ui.activeModal) return;
    const vs = this.vehicle && this.vehicle.vState;
    if (!vs) return;
    const caps = KK.getVehicleCapabilities ? KK.getVehicleCapabilities(vs.vehicleId) : null;
    if (!caps || !caps.hasSamLauncher) return;
    if ((this.shilkaSamCd || 0) > 0) return;
    const samMax = caps.samAmmoMax || 4;
    if (vs.shilkaSamAmmo === undefined) vs.shilkaSamAmmo = samMax;
    if (vs.shilkaSamAmmo <= 0) {
      this.ui.toast(`${caps.aaLabel || "SAM"} OUT OF ${caps.samName || "SAM"}s (0/${samMax})! Resupply at any Town Garage!`, true);
      return;
    }
    if (!this.planes || !this.planes._spawnGuidedMissile) return;
    const tubeIdx = Math.max(0, Math.min(samMax - 1, samMax - vs.shilkaSamAmmo));
    vs.shilkaSamAmmo--;
    this.shilkaSamCd = caps.samFireCd || 0.85;

    let muzzleG;
    let aimDir;
    if (this.vehicleRig && this.vehicleRig.shilkaSamTips && this.vehicleRig.shilkaSamTips[tubeIdx]) {
      this.vehicleRig.root.updateMatrixWorld(true);
      const tipW = new THREE.Vector3();
      const qW = new THREE.Quaternion();
      this.vehicleRig.shilkaSamTips[tubeIdx].getWorldPosition(tipW);
      this.vehicleRig.shilkaSamTips[tubeIdx].getWorldQuaternion(qW);
      muzzleG = new THREE.Vector3(tipW.x + this.world.originX, tipW.y, tipW.z + this.world.originZ);
      aimDir = new THREE.Vector3(0, 0, 1).applyQuaternion(qW).normalize();
    } else {
      muzzleG = new THREE.Vector3(tubeIdx % 2 === 0 ? -0.9 : 0.9, 2.35, 0.2).applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
      aimDir = this._getBarrelAimWorldDir();
    }
    if (this.vehicleRig && this.vehicleRig.shilkaSamMissiles && this.vehicleRig.shilkaSamMissiles[tubeIdx]) {
      this.vehicleRig.shilkaSamMissiles[tubeIdx].visible = false;
    }

    let guideTgt = this.planes.getLockedTarget ? this.planes.getLockedTarget() : null;
    const samRng = caps.samRange || 4200;
    if ((!guideTgt || guideTgt.kind !== "AIR") && Array.isArray(this.planes.radarTargets)) {
      let bestDot = 0.25;
      for (const t of this.planes.radarTargets) {
        if (t.kind !== "AIR") continue;
        const dx = t.gx - muzzleG.x, dy = t.gy - muzzleG.y, dz = t.gz - muzzleG.z;
        const dl = Math.hypot(dx, dy, dz) || 1;
        if (dl > samRng) continue;
        const dot = (dx * aimDir.x + dy * aimDir.y + dz * aimDir.z) / dl;
        if (dot > bestDot) { bestDot = dot; guideTgt = t; }
      }
    }
    const mSpd = caps.samSpeed || 215;
    const mvx = aimDir.x * mSpd, mvy = aimDir.y * mSpd, mvz = aimDir.z * mSpd;
    this.planes._spawnGuidedMissile(muzzleG.x, muzzleG.y, muzzleG.z, mvx, mvy, mvz, "AAM", guideTgt, true, this);
    if (this.audio && this.audio.playMissileLaunch) this.audio.playMissileLaunch(true);
    if (this.particles && this.particles.spawnExplosion) {
      this.particles.spawnExplosion(muzzleG.x - aimDir.x * 1.4, muzzleG.y - aimDir.y * 1.4, muzzleG.z - aimDir.z * 1.4, 0.45);
    }
    if (this.ui) {
      this.ui.toast(guideTgt
        ? `🚀 ${caps.samName || "SAM"} (${vs.shilkaSamAmmo}/${samMax}) — Tracking ${guideTgt.name}!`
        : `🚀 ${caps.samName || "SAM"} (${vs.shilkaSamAmmo}/${samMax}) — Unguided (press [Shift] to lock air target)`);
    }
    if (this.network && this.network.send) {
      this.network.send({
        type: "rocket_fire", x: +muzzleG.x.toFixed(1), y: +muzzleG.y.toFixed(1), z: +muzzleG.z.toFixed(1),
        vx: +mvx.toFixed(1), vy: +mvy.toFixed(1), vz: +mvz.toFixed(1), kind: "AAM",
        tgtPeer: (guideTgt && guideTgt.peerId) ? guideTgt.peerId : null
      });
    }
  },

  fireShilka23mm() {
    if (this.onFoot || this.ridingWithPeerId || this.ui.activeModal) return;
    const vs = this.vehicle.vState;
    const caps = KK.getVehicleCapabilities ? KK.getVehicleCapabilities(vs.vehicleId) : null;
    if (!caps || !caps.isAaVehicle) return;
    // Pure-SAM vehicles (Hilux-SAM, Mega Cruiser Type-93) OR hybrid AA/SAM toggled to SAM mode [N] fire SAMs on [LMB]!
    if (!caps.hasAaCannon || (caps.hasSamLauncher && this.aaWeaponMode === "sam")) {
      if (caps.hasSamLauncher) this.fireShilkaSAM();
      return;
    }
    if (this.shilkaFireCd > 0) return;
    const cal = caps.aaCannonCal || 23;
    const ammoMax = caps.aaCannonAmmoMax || 800;
    const barrels = Math.max(1, caps.aaBarrels || 4);
    if ((vs.shilkaAmmo || 0) <= 0) {
      this.ui.toast(`${caps.aaLabel || "AA"} OUT OF ${cal}mm AMMO (0/${ammoMax})! Resupply at any Town Garage!`, true); return;
    }
    this.shilkaFireCd = caps.aaFireCd || 0.085;
    this.shilkaFlashTimer = Math.min(0.11, (caps.aaFireCd || 0.085) * 0.88);
    this.shilkaActiveBarrel = (this.shilkaActiveBarrel + 1) % barrels;
    vs.shilkaAmmo--;

    let muzzleG;
    if (this.vehicleRig && this.vehicleRig.shilkaMuzzleTips && this.vehicleRig.shilkaMuzzleTips[this.shilkaActiveBarrel]) {
      const mTip = this.vehicleRig.shilkaMuzzleTips[this.shilkaActiveBarrel];
      mTip.updateWorldMatrix(true, false);
      const tipW = new THREE.Vector3();
      mTip.getWorldPosition(tipW);
      muzzleG = new THREE.Vector3(tipW.x + this.world.originX, tipW.y, tipW.z + this.world.originZ);
    } else {
      const bOff = [[-0.34, 0.12], [0.34, 0.12], [-0.34, -0.12], [0.34, -0.12]][this.shilkaActiveBarrel % 4];
      muzzleG = new THREE.Vector3(bOff[0], 1.92 + bOff[1], 3.80).applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
    }
    let aimDir;
    if (this.vehicleRig && this.vehicleRig.shilkaGunPitch) {
      this.vehicleRig.shilkaGunPitch.updateWorldMatrix(true, false);
      const qShW = new THREE.Quaternion();
      this.vehicleRig.shilkaGunPitch.getWorldQuaternion(qShW);
      aimDir = new THREE.Vector3(0, 0, 1).applyQuaternion(qShW).normalize();
    } else {
      aimDir = this._getBarrelAimWorldDir();
    }
    const isPantsir = (vs.vehicleId === "pantsir_dev");
    const spread = isPantsir ? 0.004 : (cal >= 40 ? 0.011 : (cal <= 15 ? 0.019 : 0.015));
    aimDir.x += (Math.random() - 0.5) * spread;
    aimDir.y += (Math.random() - 0.5) * spread;
    aimDir.z += (Math.random() - 0.5) * spread;
    aimDir.normalize();

    const shRange = caps.aaRange || 1650;
    const v0Sh = caps.aaV0 || 980, gSh = 9.81;
    const dropSh = (d) => { const t = d / v0Sh; return 0.5 * gSh * t * t; };
    if (caps.hasAaRadar && this.shilkaRadarOn && this.planes) {
      const lkTgt = (this.planes.getLockedTarget && this.planes.getLockedTarget())
        || (isPantsir && Array.isArray(this.planes.radarTargets) && this.planes.radarTargets.length > 0 ? this.planes.radarTargets[0] : null);
      if (lkTgt && Number.isFinite(lkTgt.gx) && Number.isFinite(lkTgt.gz)) {
        const tyT = Number.isFinite(lkTgt.gy) ? lkTgt.gy : (muzzleG.y + 20);
        const dxT = lkTgt.gx - muzzleG.x, dyT = tyT - muzzleG.y, dzT = lkTgt.gz - muzzleG.z;
        const dT = Math.hypot(dxT, dyT, dzT);
        if (dT > 1 && dT <= shRange) {
          const ndx = dxT / dT, ndy = dyT / dT, ndz = dzT / dT;
          const alignDot = aimDir.x * ndx + aimDir.y * ndy + aimDir.z * ndz;
          // Pantsir radar FCS snaps cleanly within ~25 deg; Shilka micro-assists within ~16 deg
          if (alignDot > (isPantsir ? 0.90 : 0.96)) {
            const fcsSpread = isPantsir ? 0.0022 : 0.0055;
            aimDir.set(
              ndx + (Math.random() - 0.5) * fcsSpread,
              ndy + (Math.random() - 0.5) * fcsSpread,
              ndz + (Math.random() - 0.5) * fcsSpread
            ).normalize();
          }
        }
      }
    }
    const wallSh = (this.world && this.world.raycastBuildingColliders)
      ? this.world.raycastBuildingColliders(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, Math.min(shRange, 800)) : null;
    let limSh = wallSh ? wallSh.t : shRange;
    let endPt = wallSh ? new THREE.Vector3(wallSh.x, wallSh.y, wallSh.z) : muzzleG.clone().addScaledVector(aimDir, shRange);
    let hitRemoteSh = null;
    const obbSh = this._raycastRemotePlayersOBB(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, limSh);
    if (obbSh) { limSh = obbSh.t; endPt.set(obbSh.x, obbSh.y, obbSh.z); hitRemoteSh = obbSh; }
    const airHitRad = isPantsir ? 16.0 : (cal >= 40 ? 12.5 : (cal >= 23 ? 9.5 : 7.0));
    const airDmg = caps.aaAirDmg || 24;
    const gndDmg = caps.aaGndDmg || 52;
    const airHitSh = this.planes ? this.planes.checkAirTargetRayHit(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, limSh, airHitRad, cal, airDmg, this, true) : null;
    if (airHitSh) {
      limSh = airHitSh.t;
      endPt.set(airHitSh.x, airHitSh.y, airHitSh.z);
      hitRemoteSh = (airHitSh.kind === "remote_plane") ? { rp: airHitSh.rp, lx: 0, ly: 0, lz: 0, part: "hull", nx: 0, ny: 1, nz: 0 } : null;
    }
    const mHitSh = this.savannaMechas ? this.savannaMechas.checkProjectileHit(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, limSh, cal, this.particles, this.audio) : null;
    if (mHitSh) { limSh = mHitSh.t; endPt.set(mHitSh.x, mHitSh.y, mHitSh.z); hitRemoteSh = null; }
    const fHitSh = this.aiFortress ? this.aiFortress.checkProjectileHit(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, limSh, Math.round(airDmg * 1.45), cal, this) : null;
    if (fHitSh) { limSh = fHitSh.t; endPt.set(fHitSh.x, fHitSh.y, fHitSh.z); hitRemoteSh = null; }
    let hitFootSh = null;
    const gHitSh = this._raycastGroundCombatTargets(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, Math.min(limSh, 420), cal, gndDmg, `${caps.aaLabel || "AA"} ${cal}mm`);
    if (gHitSh) { limSh = gHitSh.t; endPt.set(gHitSh.x, gHitSh.y, gHitSh.z); hitRemoteSh = null; if (gHitSh.kind === "remote_foot") hitFootSh = gHitSh; }
    let hitRes = { hit: false };
    let hitWallSh = !!wallSh && limSh === wallSh.t;
    let hitDistSh = limSh;
    const groundCheckLim = Math.min(limSh, 420);
    for (let s = 2.5; s < groundCheckLim; s += 4.5) {
      const rx = muzzleG.x + aimDir.x * s, ry = muzzleG.y + aimDir.y * s - dropSh(s), rz = muzzleG.z + aimDir.z * s;
      let cHit = this.cryptids.applyBulletHit(rx, ry, rz, this.audio, cal >= 20, cal); if (!cHit.hit) cHit = this._hitOceanCryptids(rx, ry, rz, cal >= 30 ? 28 : 18);
      if (!cHit.hit && this.skinwalker) this.skinwalker.applyHit(rx, ry, rz, this.audio, this.network);
      if (this.gasStations && this.gasStations.checkProjectileHit(rx, ry, rz, cal >= 35 ? 6.0 : 4.2, this, false)) { endPt.set(rx, ry, rz); hitDistSh = s; hitRemoteSh = null; hitWallSh = false; break; }
      if (this._applyTreeBallistics(rx, ry, rz, Math.max(14, cal), 0, aimDir.x, aimDir.z).hit) { endPt.set(rx, ry, rz); hitDistSh = s; hitRemoteSh = null; hitWallSh = false; break; }
      if (cHit.hit) { endPt.set(rx, ry, rz); hitDistSh = s; hitRes = cHit; hitRemoteSh = null; hitWallSh = false; this.particles.emitCrashBurst(rx, ry, rz, cal >= 35 ? 1.45 : 0.85, "rock", this.weather.weather); break; }
      const gh = this.world.getTerrainInfo(rx, rz, false).height;
      if (ry <= gh) { endPt.set(rx, gh, rz); hitDistSh = s; hitRemoteSh = null; hitWallSh = false; this.particles.emitCrashBurst(rx, gh + 0.25, rz, cal >= 35 ? 1.15 : 0.55, "rock", this.weather.weather); break; }
    }
    if (hitDistSh === limSh && !hitRemoteSh && !airHitSh) endPt.y -= dropSh(limSh);
    if (hitWallSh) this.particles.emitCrashBurst(endPt.x, endPt.y + 0.2, endPt.z, cal >= 35 ? 1.1 : 0.65, "rock", this.weather.weather);

    const trCol = cal >= 40 ? 0xff7b29 : (cal >= 30 ? 0x38bdf8 : 0xffd166);
    const trW = cal >= 40 ? 0.105 : (cal <= 15 ? 0.048 : 0.068);
    if (this._spawnBallisticTracerArc) this._spawnBallisticTracerArc(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, hitDistSh, v0Sh, gSh, trCol, trW);
    else this._spawnTracerBeam(muzzleG.x, muzzleG.y, muzzleG.z, endPt.x, endPt.y, endPt.z, trCol, trW);
    if (cal >= 38 && this.audio.playPlaneCannon) this.audio.playPlaneCannon(40, false, 0, 0.88, false);
    else if (this.audio.playShilka23mm) this.audio.playShilka23mm();
    this.cameraShake = Math.max(this.cameraShake, cal >= 40 ? 0.18 : 0.08);
    const mzSh = this._getActiveMuzzleTransform();
    this.vehicle.applyRecoilTorque(mzSh.dirWorld, cal >= 40 ? 0.42 : 0.20, 0.12, 0.22);
    if (this.shilkaActiveBarrel % 2 === 0) {
      this.particles.emitMuzzleShockwave(mzSh.tipWorld, mzSh.dirWorld, this.world, this.weather.weather, cal >= 40 ? 0.62 : 0.38, false);
    }
    this.barrelSmokeTimer = Math.max(this.barrelSmokeTimer, 3.4);
    this.barrelHeat = Math.min(1.0, this.barrelHeat + 0.055);
    this.autoBarrelHeat = Math.min(1.0, this.autoBarrelHeat + 0.048);
    if (this.fatApeFarm && this.fatApeFarm.isInsideSanctuary(endPt.x, endPt.z, 25)) this.fatApeFarm.triggerRage(this.ui, this.audio);

    const pktSh = {
      type: "weapon_fire", cal,
      x0: +muzzleG.x.toFixed(1), y0: +muzzleG.y.toFixed(1), z0: +muzzleG.z.toFixed(1),
      ox: +muzzleG.x.toFixed(1), oy: +muzzleG.y.toFixed(1), oz: +muzzleG.z.toFixed(1),
      x1: +endPt.x.toFixed(1), y1: +endPt.y.toFixed(1), z1: +endPt.z.toFixed(1)
    };
    if (hitRemoteSh && hitRemoteSh.rp) {
      pktSh.hp = hitRemoteSh.rp.peerId;
      pktSh.hlx = +hitRemoteSh.lx.toFixed(2); pktSh.hly = +hitRemoteSh.ly.toFixed(2); pktSh.hlz = +hitRemoteSh.lz.toFixed(2);
      pktSh.hpart = hitRemoteSh.part;
      pktSh.hnx = +hitRemoteSh.nx.toFixed(2); pktSh.hny = +hitRemoteSh.ny.toFixed(2); pktSh.hnz = +hitRemoteSh.nz.toFixed(2);
    }
    if (hitFootSh && hitFootSh.pid) { pktSh.hitPid = hitFootSh.pid; pktSh.hitDmg = 52; }
    this.network.send(pktSh);
  },

  clearParticlesNow() {
    this.particles.clearAll();
    this.ui.toast("Purged all dirt & dust particles from memory!");
    if (this.ui.activeModal === "env") this.ui.renderEnvControls();
  },

  emergencyTowNearestTown(free = false) {
    const refX = (this.onFoot && this.playerFoot) ? this.playerFoot.x : this.vehicle.pos.x;
    const refZ = (this.onFoot && this.playerFoot) ? this.playerFoot.z : this.vehicle.pos.z;
    let best = KK.TOWNS[0], bestD = Infinity;
    for (const tw of KK.TOWNS) {
      const gx = tw.garageX !== undefined ? tw.garageX : tw.x;
      const gz = tw.garageZ !== undefined ? tw.garageZ : tw.z;
      const d = Math.hypot(gx - refX, gz - refZ);
      if (d < bestD) { bestD = d; best = { name: tw.name, garageX: gx, garageZ: gz }; }
    }
    if (this.world && Array.isArray(this.world.gpGarages)) {
      for (const gpg of this.world.gpGarages) {
        if (!gpg || gpg.x === undefined || gpg.z === undefined) continue;
        const d = Math.hypot(gpg.x - refX, gpg.z - refZ);
        if (d < bestD) { bestD = d; best = { name: gpg.name || "Track Pit Garage", garageX: gpg.x, garageZ: gpg.z }; }
      }
    }
    if (!free) this.money = Math.max(0, this.money - 350);
    if (this.boats) {
      this.boats.activeBoat = null;
      const ownM = this.boats.findLocalMountedBoat ? this.boats.findLocalMountedBoat() : null;
      if (ownM && ownM.boat && Array.isArray(ownM.boat.mountedVehicles)) {
        ownM.boat.mountedVehicles = ownM.boat.mountedVehicles.filter((m) => !m.isLocal);
      }
    }
    this.walkingOnBoat = null;
    this.remoteBoatMount = null;
    this.ridingWithPeerId = null;
    this.ridingPlanePeerId = null;
    this.carriedByPeerId = null;
    if (this.playerParachute && this.playerParachute.active) {
      this.playerParachute.active = false;
      this.playerParachute.deployed = false;
    }
    if (this.world && this.world.updateChunks) this.world.updateChunks(best.garageX, best.garageZ, true);
    const ty = this.world.getTerrainInfo(best.garageX, best.garageZ, true).height;
    this.vehicle.hydrolocked = false;
    this.vehicle.inWaterDepth = 0;
    this.vehicle.pos.set(best.garageX, ty + 1.5, best.garageZ);
    this.vehicle.vel.set(0, 0, 0);
    this.vehicle.angVel.set(0, 0, 0);
    this.vehicle.quat.identity();
    this.onFoot = false;
    if (this.localAvatar) this.localAvatar.visible = false;
    if (this.ui && this.ui.activeModal) this.ui.closeModal();
    if (this.ui) this.ui.toast(`Towed to ${best.name} Garage${free ? " (Emergency Water Recovery)" : " (-$350)"}!`);
  },

  coastGuardRescueToNearestPort(reasonText = "") {
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const ab = this.boats && this.boats.activeBoat;
    const refX = ab ? ab.gx : ((this.onFoot && this.playerFoot) ? this.playerFoot.x : this.vehicle.pos.x);
    const refZ = ab ? ab.gz : ((this.onFoot && this.playerFoot) ? this.playerFoot.z : this.vehicle.pos.z);

    let bestPort = null, bestD = Infinity;
    const ports = Array.isArray(KK.PORTS) ? KK.PORTS : [];
    for (const pt of ports) {
      if (!pt || pt.x === undefined || pt.z === undefined) continue;
      const d = Math.hypot(pt.x - refX, pt.z - refZ);
      if (d < bestD) { bestD = d; bestPort = pt; }
    }

    let destX = 0, destZ = 0, destName = "Harbor";
    if (bestPort) {
      destName = bestPort.name || "Harbor";
      destX = (bestPort.approachX !== undefined) ? bestPort.approachX : bestPort.x;
      destZ = (bestPort.approachZ !== undefined) ? bestPort.approachZ : bestPort.z;
      const hChk = this.world ? this.world.getTerrainInfo(destX, destZ, false).height : 0;
      if (hChk < seaL + 0.3 && bestPort.nearTownId !== undefined && KK.TOWNS && KK.TOWNS[bestPort.nearTownId]) {
        const tw = KK.TOWNS[bestPort.nearTownId];
        destX = tw.garageX !== undefined ? tw.garageX : tw.x;
        destZ = tw.garageZ !== undefined ? tw.garageZ : tw.z;
      }
    } else if (KK.TOWNS && KK.TOWNS[0]) {
      const tw = KK.TOWNS[0];
      destName = tw.name || "Kamenka HQ";
      destX = tw.garageX !== undefined ? tw.garageX : tw.x;
      destZ = tw.garageZ !== undefined ? tw.garageZ : tw.z;
    }

    if (this.boats) {
      this.boats.activeBoat = null;
      const ownM = this.boats.findLocalMountedBoat ? this.boats.findLocalMountedBoat() : null;
      if (ownM && ownM.boat && Array.isArray(ownM.boat.mountedVehicles)) {
        ownM.boat.mountedVehicles = ownM.boat.mountedVehicles.filter((m) => !m.isLocal);
      }
    }
    this.walkingOnBoat = null;
    this.remoteBoatMount = null;
    this.ridingWithPeerId = null;
    this.ridingPlanePeerId = null;
    this.carriedByPeerId = null;
    if (this.playerParachute && this.playerParachute.active) {
      this.playerParachute.active = false;
      this.playerParachute.deployed = false;
    }
    if (this.world && this.world.updateChunks) this.world.updateChunks(destX, destZ, true);
    const ty = this.world ? Math.max(seaL + 0.5, this.world.getTerrainInfo(destX, destZ, true).height) : 2.0;

    this.vehicle.hydrolocked = false;
    this.vehicle.inWaterDepth = 0;
    this.vehicle.pos.set(destX, ty + 1.5, destZ);
    this.vehicle.vel.set(0, 0, 0);
    this.vehicle.angVel.set(0, 0, 0);
    this.vehicle.quat.identity();
    if (this.playerFoot) {
      this.playerFoot.x = destX + 3.0;
      this.playerFoot.y = ty;
      this.playerFoot.z = destZ;
    }
    this.onFoot = false;
    if (this.localAvatar) this.localAvatar.visible = false;
    if (this.ui && this.ui.activeModal) this.ui.closeModal();
    if (this.ui) {
      const suffix = reasonText ? ` (${reasonText})` : "";
      this.ui.toast(`🚁 Coast Guard rescued you to ${destName}!${suffix}`);
    }
  },

  isStrandedInOpenOcean() {
    if (!this.onFoot || this.playerDead || this.walkingOnBoat || this.ridingWithPeerId || this.ridingPlanePeerId) return false;
    if (this.playerParachute && this.playerParachute.active) return false;
    if (this.boats && this.boats.activeBoat) return false;
    if (this.planes && this.planes.activePlane) return false;
    if (!this.playerFoot || !this.world) return false;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const rawH = this.world.getTerrainInfo(this.playerFoot.x, this.playerFoot.z, false).height;
    if (rawH >= seaL - 1.5) return false;
    if (this.boats) {
      if (this.boats.findNearbyBoat && this.boats.findNearbyBoat(this.playerFoot.x, this.playerFoot.z, 34, true)) return false;
      if (this.boats.findNearbyPort && this.boats.findNearbyPort(this.playerFoot.x, this.playerFoot.z, 55)) return false;
    }
    return true;
  },

  isVehicleHydrolockedInWater() {
    if (this.onFoot || this.playerDead || this.ridingWithPeerId || this.ridingPlanePeerId) return false;
    if (this.boats && this.boats.activeBoat) return false;
    if (this.planes && this.planes.activePlane) return false;
    return !!(this.vehicle && this.vehicle.hydrolocked && (this.vehicle.inWaterDepth || 0) > 0.6);
  },

  teleportToFriend(targetPeerId = null) {
    const target = targetPeerId
      ? this.network.remotePlayers.get(targetPeerId)
      : this.network.remotePlayers.values().next().value;
    if (!target) { this.ui.toast("No friends currently online!", true); return; }

    // #7 Resolve the friend's LIVE PLAYER coordinates (on foot, in plane, on boat, riding passenger, or driving) — NEVER their abandoned car!
    let tx = target.gx, ty = target.gy, tz = target.gz;
    let mode = "car";
    let targetPlane = null;
    let targetBoat = null;

    if (target.plane) {
      tx = target.plane.x; ty = target.plane.y; tz = target.plane.z;
      mode = "plane";
      targetPlane = (this.planes && this.planes.remotePlanes) ? this.planes.remotePlanes.get(target.peerId) : null;
    } else if (target.ridingPlanePeerId && this.planes && this.planes.remotePlanes.has(target.ridingPlanePeerId)) {
      const rpPl = this.planes.remotePlanes.get(target.ridingPlanePeerId);
      tx = rpPl.gx; ty = rpPl.gy; tz = rpPl.gz;
      mode = "plane";
      targetPlane = rpPl;
    } else if (target.boat) {
      tx = target.boat.x; ty = target.boat.y; tz = target.boat.z;
      mode = "boat";
      targetBoat = (this.boats && this.boats.remoteBoats) ? this.boats.remoteBoats.get(target.peerId) : null;
    } else if (target.ridingWithPeerId && this.network.remotePlayers.has(target.ridingWithPeerId)) {
      const drv = this.network.remotePlayers.get(target.ridingWithPeerId);
      tx = drv.gx; ty = drv.gy; tz = drv.gz;
      mode = "car";
    } else if (target.onFoot) {
      tx = target.footX !== undefined ? target.footX : target.gx;
      ty = target.footY !== undefined ? target.footY : target.gy;
      tz = target.footZ !== undefined ? target.footZ : target.gz;
      mode = "foot";
    }

    // Clear active transit states cleanly
    if (this.planes && this.planes.activePlane) this.planes.activePlane = null;
    if (this.boats && this.boats.activeBoat) this.boats.activeBoat = null;
    this.walkingOnBoat = null;
    this.ridingWithPeerId = null;
    this.ridingPlanePeerId = null;
    this.carriedByPeerId = null;
    this.playerParachute = null;
    this.ui.closeModal();

    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

    if (mode === "plane") {
      const gH = Math.max(seaL, this.world.getTerrainInfo(tx, tz, false).height);
      const agl = ty - gH;
      if (agl > 10.0) {
        // Friend is airborne — drop right beside them in parachute skydive!
        this._startParachuteJump(tx + 4, ty + 2, tz + 4, 0, -1, 0, 0, `🪂 Dropped beside ${target.callsign}'s aircraft at ${Math.round(agl)}m AGL!`);
        return;
      }
      this.onFoot = true;
      this.playerFoot.x = tx + 6.5; this.playerFoot.z = tz + 6.5;
      this.playerFoot.y = Math.max(seaL, this.world.getTerrainInfo(this.playerFoot.x, this.playerFoot.z, true).height);
      if (this.localAvatar) { this.localAvatar.visible = true; this.world.toLocal(this.playerFoot.x, this.playerFoot.y, this.playerFoot.z, this.localAvatar.position); }
      this.ui.toast(`⚡ Teleported beside ${target.callsign} (at aircraft)!`);
      return;
    }

    if (mode === "boat" && targetBoat && targetBoat.spec && targetBoat.spec.walkBounds) {
      this.onFoot = true;
      this.walkingOnBoat = { boat: targetBoat, isRemote: true, ownerPeerId: target.peerId, lx: 0, lz: 0 };
      const wP = this.boats.boatLocalToWorld(targetBoat, 0, targetBoat.spec.deckY + 0.06, 0);
      this.playerFoot.x = wP.x; this.playerFoot.y = wP.y; this.playerFoot.z = wP.z;
      if (this.localAvatar) { this.localAvatar.visible = true; this.world.toLocal(wP.x, wP.y, wP.z, this.localAvatar.position); }
      this.ui.toast(`⚡ Teleported onto ${target.callsign}'s ${targetBoat.spec.name}!`);
      return;
    }

    // Target is on foot OR in a ground car -> teleport directly beside the PLAYER (on foot if they're on foot or we're on foot!)
    if (mode === "foot" || this.onFoot) {
      this.onFoot = true;
      const ox = tx + (mode === "foot" ? 2.4 : 4.8);
      const oz = tz + (mode === "foot" ? 2.4 : 4.8);
      const gH = Math.max(seaL, this.world.getTerrainInfo(ox, oz, true).height);
      this.playerFoot.x = ox; this.playerFoot.z = oz;
      this.playerFoot.y = (mode === "foot" && ty > gH + 0.5 && ty < gH + 25) ? ty : gH;
      if (this.localAvatar) { this.localAvatar.visible = true; this.world.toLocal(this.playerFoot.x, this.playerFoot.y, this.playerFoot.z, this.localAvatar.position); }
      this.ui.toast(`⚡ Teleported directly to ${target.callsign}!`);
    } else {
      const ox = tx + 6.0, oz = tz + 6.0;
      const gH = Math.max(seaL, this.world.getTerrainInfo(ox, oz, true).height);
      this.vehicle.pos.set(ox, gH + 1.5, oz);
      this.vehicle.vel.set(0, 0, 0);
      this.vehicle.angVel.set(0, 0, 0);
      this.onFoot = false;
      if (this.localAvatar) this.localAvatar.visible = false;
      this.ui.toast(`⚡ Teleported beside ${target.callsign}!`);
    }
  },

  _isPosInOpenSea(gx, gz) {
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    if (this.world && this.world.getBaseHeight) {
      return this.world.getBaseHeight(gx, gz) < seaL - 1.2;
    }
    if (this.oceanCryptids && this.oceanCryptids._isOpenOcean) {
      return this.oceanCryptids._isOpenOcean(gx, gz, 120);
    }
    return this.world.getTerrainInfo(gx, gz, false).height < seaL - 2.0;
  },

  triggerTestHurricane(cat = 5) {
    if (this.canControlWorldSettings && !this.canControlWorldSettings()) {
      if (this.ui) this.ui.toast("🔒 Only the Room Host can summon hurricanes in multiplayer!", true);
      return;
    }
    if (this.audio) this.audio.init();
    const catNum = Math.max(1, Math.min(5, Math.round(Number(cat) || 5)));
    const ab = this.boats ? this.boats.activeBoat : null;
    const px = ab ? ab.gx : (this.onFoot ? this.playerFoot.x : this.vehicle.pos.x);
    const pz = ab ? ab.gz : (this.onFoot ? this.playerFoot.z : this.vehicle.pos.z);

    // Strictly prohibit hurricanes on land!
    if (!this._isPosInOpenSea(px, pz)) {
      if (this.ui) this.ui.toast("❌ Failed to summon hurricane — hurricanes only form over open ocean!", true);
      return;
    }

    if (this.hazards && this.hazards.spawnHurricaneNear) {
      const h = this.hazards.spawnHurricaneNear(px, pz, catNum, this.ui, this.audio, this.network);
      if (!h) return;
    } else if (this.ui) {
      this.ui.toast(`🌀 Category ${catNum} Hurricane weather activated!`, true);
    }
    if (this.weather && this.weather.setEnvironment) {
      this.weather.setEnvironment(this.weather.timeOfDay, "hurricane", this.weather.timeScale);
      if (this.network && this.network.isHost) {
        this.network.send({ type: "env_control", timeOfDay: this.weather.timeOfDay, weather: "hurricane", timeScale: this.weather.timeScale });
      }
    }
    if (this.audio && this.audio.playSeaDreadPulse) {
      this.audio.playSeaDreadPulse(0.9, "hurricane");
    }
    if (this.ui && this.ui.activeModal === "env") this.ui.closeModal();
  },

  triggerTestOceanCryptid(kind = "kraken") {
    if (this.canControlWorldSettings && !this.canControlWorldSettings()) {
      if (this.ui) this.ui.toast("🔒 Only the Room Host can summon ocean cryptids in multiplayer!", true);
      return;
    }
    if (this.audio) this.audio.init();
    const k = String(kind || "kraken").toLowerCase();
    const labels = { kraken: "TRENCH LEVIATHAN (Abyssal Kraken)", megalodon: "ABYSSAL MEGALODON (34m Apex Shark)", yamato: "GHOST DREADNOUGHT KUROSHIO" };
    const label = labels[k] || k.toUpperCase();

    const ab = this.boats ? this.boats.activeBoat : null;
    const px = ab ? ab.gx : (this.onFoot ? this.playerFoot.x : this.vehicle.pos.x);
    const pz = ab ? ab.gz : (this.onFoot ? this.playerFoot.z : this.vehicle.pos.z);
    const atSea = this._isPosInOpenSea(px, pz);

    // Never teleport player to a ship — strictly require being out at open sea!
    if (!atSea) {
      if (this.ui) this.ui.toast(`❌ Failed to summon ${label} — you must be out in the open sea!`, true);
      return;
    }

    if (this.oceanCryptids && this.oceanCryptids.forceSpawnNear) {
      this.oceanCryptids.forceSpawnNear(k, px, pz, this.audio, this.ui);
    } else if (this.ui) {
      this.ui.toast(`Ocean cryptid manager unavailable for ${label}.`, true);
    }
    if (this.audio && this.audio.playSeaDreadPulse) {
      this.audio.playSeaDreadPulse(0.85, k === "kraken" ? "bloop" : k);
    }
    if (this.ui && this.ui.activeModal === "env") this.ui.closeModal();
  },

  // ==========================================================================
  // QUICK-WARP HELPERS & SURREAL WHOLESOME 200+ KM/H "GHOST SELF" MEGA-BRIDGE EASTER EGG!
  // ==========================================================================
  _prepareVehicleForWarp(gx, gy, gz, yaw, initSpeedMs = 0) {
    if (this.boats && this.boats.activeBoat) this.boats.activeBoat = null;
    this.walkingOnBoat = null;
    this.remoteBoatMount = null;
    this.ridingWithPeerId = null;
    this.ridingPlanePeerId = null;
    this.passengerPlaneCamMode = 0;
    this.carriedByPeerId = null;
    this.onFoot = false;
    if (this.localAvatar) this.localAvatar.visible = false;
    this.boatCruiseOn = false;
    this.carCruiseOn = false;
    this.timedWork = null;

    const vs = this.vehicle.vState;
    this.vehicle.hydrolocked = false;
    this.vehicle.ignitionOn = true;
    this.vehicle.engineRunning = true;
    if (vs && (vs.fuel || 0) < 20) vs.fuel = Math.max(20, (this.vehicle.spec.fuelCapacity || 80) * 0.5);

    this.world.updateChunks(gx, gz, true);
    if (this.world.updateMegaBridgeStream) this.world.updateMegaBridgeStream(gx, gz);
    this.vehicle.pos.set(gx, gy, gz);
    this.vehicle.quat.setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    this.vehicle.angVel.set(0, 0, 0);
    this.vehicle.vel.set(Math.sin(yaw) * initSpeedMs, 0, Math.cos(yaw) * initSpeedMs);
    this.vehicle.speedKmh = Math.abs(initSpeedMs) * 3.6;
    if (initSpeedMs > 20) {
      this.vehicle.gear = Math.max(4, this.vehicle.gear || 4);
      this.vehicle.rpm = Math.max(3600, this.vehicle.rpm || 4200);
    }
    this.camOrbitYaw = 0;
    this.camOrbitPitch = 0.20;
    if (this.ui && this.ui.activeModal) this.ui.closeModal();
  },

  triggerTestMegaBridgeGhost() {
    if (this.audio) this.audio.init();
    const mbDef = (this.world && this.world.megaBridge) || KK.MEGA_BRIDGE;
    if (!mbDef) {
      if (this.ui) this.ui.toast("6-Lane Savanna Mega-Bridge is not available in this build.", true);
      return;
    }
    const dx = (mbDef.endX - mbDef.startX);
    const dz = (mbDef.endZ - mbDef.startZ);
    const totalLen = mbDef.totalLen || Math.hypot(dx, dz) || 1;
    const dirX = mbDef.dirX !== undefined ? mbDef.dirX : (dx / totalLen);
    const dirZ = mbDef.dirZ !== undefined ? mbDef.dirZ : (dz / totalLen);
    const rightX = mbDef.rightX !== undefined ? mbDef.rightX : (-dirZ);
    const rightZ = mbDef.rightZ !== undefined ? mbDef.rightZ : dirX;

    const along = totalLen * 0.35;
    const laneLat = 5.5;
    const wx = mbDef.startX + dirX * along + rightX * laneLat;
    const wz = mbDef.startZ + dirZ * along + rightZ * laneLat;
    const yaw = Math.atan2(dirX, dirZ);

    this.world.updateChunks(wx, wz, true);
    if (this.world.updateMegaBridgeStream) this.world.updateMegaBridgeStream(wx, wz);
    const mbInfo = (this.world.getMegaBridgeInfo) ? this.world.getMegaBridgeInfo(wx, wz) : null;
    const deckY = (mbInfo && mbInfo.deckY !== undefined) ? mbInfo.deckY : ((mbDef.deckY !== undefined ? mbDef.deckY : ((KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32) + 16.0)));

    this._prepareVehicleForWarp(wx, deckY + 0.95, wz, yaw, 212 / 3.6);
    this.carCruiseOn = true;
    this.carCruiseKmh = 215;

    if (this._megaBridgeGhost) this._disposeMegaBridgeGhost();
    this._megaBridgeGhostCooldown = 0;

    const liveMb = (this.world.getMegaBridgeInfo && this.world.getMegaBridgeInfo(wx, wz)) || mbInfo || {
      onDeck: true, onApproach: false, deckY, alongDist: along, totalLen, latOffset: laneLat, halfWidth: 16,
      dirX, dirZ, rightX, rightZ, startX: mbDef.startX, startZ: mbDef.startZ, endX: mbDef.endX, endZ: mbDef.endZ,
      midX: mbDef.midX, midZ: mbDef.midZ, yaw
    };
    this._startMegaBridgeGhost(liveMb, true);
    if (this.ui) this.ui.toast("🌉 6-Lane Savanna Mega-Bridge @ 212 km/h — check your mirrors! ✨");
  },

  warpToZolotoyCity() {
    if (this.audio) this.audio.init();
    const zc = KK.ZOLOTOY_CITY || { cx: -68000, cz: 61000, blockPitch: 160 };
    const gx = zc.cx;
    const gz = zc.cz - 148;
    this.world.updateChunks(gx, gz, true);
    const ty = this.world.getTerrainInfo(gx, gz, true).height;
    this._prepareVehicleForWarp(gx, ty + 1.15, gz, 0, 0);
    if (this.ui) this.ui.toast("🏙 Warped to Zolotoy City (v18.5) — 828m Burj Mahiba, Mahiba Mall & Curved Articulated Tram ahead!");
  },

  // _getTrackTop5, _recordGpLeaderboardEntry & warpToRaceTrack moved to js/tracks/race_timer.js
  _startMegaBridgeGhost(mb, forcedTest = false) {
    if (!mb || !this.vehicle || !KK.VehicleBuilder) return;
    if (this._megaBridgeGhost) this._disposeMegaBridgeGhost();

    // Clone the player's EXACT active vehicle!
    const cloneRig = KK.VehicleBuilder.buildVehicle(this.activeVehicleId, this.vehicle.vState, false, true);
    if (cloneRig.chassis) {
      cloneRig.chassis.position.y = ((this.vehicle.vState && this.vehicle.vState.tuning && this.vehicle.vState.tuning.rideHeight) || 0) - 0.34;
    }
    if (cloneRig.remoteHeadLight) cloneRig.remoteHeadLight.visible = false;
    const ghostMats = [];
    const ghostGeos = [];
    let meshIdx = 0;
    cloneRig.root.traverse((obj) => {
      if (obj.isLight) obj.visible = false;
      if (obj.isMesh) {
        meshIdx++;
        obj.castShadow = false;
        obj.receiveShadow = false;
        const tTint = (meshIdx % 5) / 4;
        // Iridescent cyan-to-warm-gold ethereal glass/aura shader tint
        const baseCol = new THREE.Color(0x3cf5ff).lerp(new THREE.Color(0xffd26a), tTint * 0.65);
        const emCol = new THREE.Color(0x28e8ff).lerp(new THREE.Color(0xffb84d), tTint * 0.72);
        const gMat = new THREE.MeshStandardMaterial({
          color: baseCol,
          emissive: emCol,
          emissiveIntensity: 0.92,
          roughness: 0.16,
          metalness: 0.35,
          transparent: true,
          opacity: 0.0,
          depthWrite: false
        });
        obj.material = gMat;
        ghostMats.push(gMat);
      }
    });

    // Twin golden-white headlight halos (no volumetric light cones)
    const spec = this.vehicle.spec || { bodyWidth: 2.0, bodyLen: 4.6, bodyHeight: 1.8 };
    const halfW = (spec.bodyWidth || 2.0) * 0.36;
    const frontZ = (spec.bodyLen || 4.6) * 0.50;
    const rearZ = -(spec.bodyLen || 4.6) * 0.50;
    const lightY = Math.min(1.25, (spec.bodyHeight || 1.8) * 0.48);

    const haloGeo = new THREE.SphereGeometry(0.36, 12, 10);
    ghostGeos.push(haloGeo);

    const haloMeshes = [];
    const haloMats = [];
    const beamMeshes = [];
    const beamMats = [];
    for (const sx of [-halfW, halfW]) {
      const hMat = new THREE.MeshBasicMaterial({
        color: 0xfff5d6, transparent: true, opacity: 0.0,
        blending: THREE.AdditiveBlending, depthWrite: false
      });
      const hMesh = new THREE.Mesh(haloGeo, hMat);
      hMesh.position.set(sx, lightY, frontZ + 0.08);
      cloneRig.root.add(hMesh);
      haloMeshes.push(hMesh); haloMats.push(hMat);
    }

    // Twin luminous starlight aurora ribbon trails behind taillights!
    const ribbonSamples = 28;
    const makeRibbon = () => {
      const posArr = new Float32Array(ribbonSamples * 2 * 3);
      const colArr = new Float32Array(ribbonSamples * 2 * 3);
      const idxArr = [];
      for (let i = 0; i < ribbonSamples - 1; i++) {
        const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
        idxArr.push(a, b, c, b, d, c);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(colArr, 3));
      geo.setIndex(idxArr);
      const mat = new THREE.MeshBasicMaterial({
        vertexColors: true, transparent: true, opacity: 0.72,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      this.scene.add(mesh);
      ghostGeos.push(geo);
      return { mesh, geo, mat, posArr, colArr, pts: [] };
    };
    const ribbonL = makeRibbon();
    const ribbonR = makeRibbon();

    this.scene.add(cloneRig.root);

    // Determine player travel direction along the Mega-Bridge (+1 toward Savanna, -1 toward Mainland)
    const vehFwd = this._tmpVehFwd.set(0, 0, 1).applyQuaternion(this.vehicle.quat);
    const dotDir = vehFwd.x * mb.dirX + vehFwd.z * mb.dirZ;
    const travelSign = dotDir >= 0 ? 1 : -1;

    // Pick adjacent open lane within the 6 lanes (±3.8m, cleanly avoiding center median |lat|<1.9 and guardrails!)
    const curLat = mb.latOffset || 0;
    const halfWBridge = (mb.halfWidth || 16) - 2.6;
    let targetLat;
    if (curLat >= 0) {
      targetLat = (curLat + 3.8 <= halfWBridge) ? (curLat + 3.8) : Math.max(2.6, curLat - 3.8);
      if (Math.abs(targetLat - curLat) < 2.4) targetLat = curLat - 3.8;
    } else {
      targetLat = (curLat - 3.8 >= -halfWBridge) ? (curLat - 3.8) : Math.min(-2.6, curLat + 3.8);
      if (Math.abs(targetLat - curLat) < 2.4) targetLat = curLat + 3.8;
    }
    if (Math.abs(targetLat) < 1.9) targetLat = (targetLat >= 0 ? 3.8 : -3.8);
    targetLat = Math.max(-halfWBridge, Math.min(halfWBridge, targetLat));

    const poses = ["classic", "sideways_drift", "front_drift_flash"];
    if (this._megaBridgeGhostPoseIdx === undefined) {
      this._megaBridgeGhostPoseIdx = Math.floor(Math.random() * poses.length);
    }
    const pose = poses[this._megaBridgeGhostPoseIdx % poses.length];
    this._megaBridgeGhostPoseIdx++;
    const driftSign = (targetLat >= curLat) ? 1 : -1;

    this._megaBridgeGhost = {
      rig: cloneRig,
      ghostMats,
      ghostGeos,
      haloMeshes,
      haloMats,
      beamMeshes,
      beamMats,
      ribbonL,
      ribbonR,
      tailHalfW: halfW,
      tailY: lightY,
      tailZ: rearZ,
      travelSign,
      pose,
      driftSign,
      stage: 1,
      stageTimer: 0,
      totalTimer: 0,
      alongOffset: pose === "front_drift_flash" ? -42.0 : -65.0,
      latOffset: pose === "sideways_drift" ? targetLat : curLat,
      overtakeTargetLat: targetLat,
      ascendY: 0,
      opacity: 0.0,
      flash1Done: false,
      flash2Done: false,
      echoShown: false,
      overtakeSfxDone: false,
      fadingOut: false,
      forcedTest: !!forcedTest,
      wheelSpin: 0,
      stardustCd: 0
    };

    if (this.audio && this.audio.playGhostEasterEgg) {
      this.audio.playGhostEasterEgg("appear");
    }
  },

  _updateGhostRibbon(ribbon, gx, gy, gz, opacityScale) {
    const N = 28;
    ribbon.pts.unshift({ x: gx, y: gy, z: gz });
    if (ribbon.pts.length > N) ribbon.pts.pop();
    const ox = this.world.originX, oz = this.world.originZ;
    const count = ribbon.pts.length;
    const halfH = 0.24;
    for (let i = 0; i < N; i++) {
      const pt = ribbon.pts[Math.min(i, count - 1)] || { x: gx, y: gy, z: gz };
      const frac = 1.0 - (i / Math.max(1, N - 1));
      const wH = halfH * (0.35 + frac * 0.85);
      const lx = pt.x - ox, ly = pt.y, lz = pt.z - oz;
      const vi = i * 6;
      ribbon.posArr[vi]     = lx; ribbon.posArr[vi + 1] = ly + wH; ribbon.posArr[vi + 2] = lz;
      ribbon.posArr[vi + 3] = lx; ribbon.posArr[vi + 4] = ly - wH; ribbon.posArr[vi + 5] = lz;

      // Blend warm golden starlight at taillight -> shimmering cyan aurora -> transparent fade
      const fade = frac * frac * opacityScale;
      const r = (1.0 * frac + 0.22 * (1 - frac)) * fade;
      const g = (0.86 * frac + 0.96 * (1 - frac)) * fade;
      const b = (0.48 * frac + 1.0 * (1 - frac)) * fade;
      ribbon.colArr[vi]     = r; ribbon.colArr[vi + 1] = g; ribbon.colArr[vi + 2] = b;
      ribbon.colArr[vi + 3] = r; ribbon.colArr[vi + 4] = g; ribbon.colArr[vi + 5] = b;
    }
    ribbon.geo.attributes.position.needsUpdate = true;
    ribbon.geo.attributes.color.needsUpdate = true;
  },

  _disposeMegaBridgeGhost() {
    const g = this._megaBridgeGhost;
    if (!g) return;
    if (g.rig && g.rig.root) {
      this.scene.remove(g.rig.root);
      const disposedGeos = new Set();
      g.rig.root.traverse((obj) => {
        if (obj.isMesh && obj.geometry && !disposedGeos.has(obj.geometry)) {
          obj.geometry.dispose();
          disposedGeos.add(obj.geometry);
        }
      });
    }
    if (g.ribbonL && g.ribbonL.mesh) { this.scene.remove(g.ribbonL.mesh); g.ribbonL.mat.dispose(); }
    if (g.ribbonR && g.ribbonR.mesh) { this.scene.remove(g.ribbonR.mesh); g.ribbonR.mat.dispose(); }
    for (const m of g.ghostMats) { if (m && m.dispose) m.dispose(); }
    for (const m of g.haloMats) { if (m && m.dispose) m.dispose(); }
    for (const m of g.beamMats) { if (m && m.dispose) m.dispose(); }
    for (const geo of g.ghostGeos) { if (geo && geo.dispose) geo.dispose(); }
    this._megaBridgeGhost = null;
  },

  _updateMegaBridgeGhost(dt) {
    if (this._megaBridgeGhostCooldown > 0) {
      this._megaBridgeGhostCooldown = Math.max(0, this._megaBridgeGhostCooldown - dt);
    }
    if (!this.world || !this.world.getMegaBridgeInfo || !this.vehicle) return;

    const inBoat = !!(this.boats && this.boats.activeBoat);
    const driving = !this.onFoot && !this.ridingWithPeerId && !this.carriedByPeerId && !inBoat;
    const mb = this.world.getMegaBridgeInfo(this.vehicle.pos.x, this.vehicle.pos.z);

    if (!this._megaBridgeGhost) {
      if (driving && mb && mb.onDeck && (this.vehicle.speedKmh || 0) >= 200 && this._megaBridgeGhostCooldown <= 0) {
        this._startMegaBridgeGhost(mb, false);
      }
      return;
    }

    const g = this._megaBridgeGhost;
    g.totalTimer += dt;
    g.stageTimer += dt;

    // Gracefully fade out if player leaves the bridge, gets out, or crashes below 90 km/h (55 km/h during 1-click test)
    const minSpd = g.forcedTest ? 55 : 90;
    if (!driving || !mb || (!mb.onDeck && !mb.onApproach) || ((this.vehicle.speedKmh || 0) < minSpd && g.stage < 3)) {
      g.fadingOut = true;
    }

    // Safe fallback reference so leaving the bridge while fading out NEVER throws on null `mb`!
    const mbRef = mb || g.mbRef || (this.world && this.world.megaBridge);
    if (!mbRef) {
      this._disposeMegaBridgeGhost();
      return;
    }
    if (mb) {
      g.mbRef = mb;
      g.lastAlong = mb.alongDist || 0;
      g.lastLat = mb.latOffset || 0;
    }
    const curLatOffset = mb ? (mb.latOffset || 0) : (g.lastLat || 0);
    const curAlongDist = mb ? (mb.alongDist || 0) : (g.lastAlong || 0);

    let flashBoost = 0.0;
    let steerVisualYaw = 0.0;
    let wheelSteerYaw = 0.0;
    let bodyRoll = 0.0;
    let nosePitch = 0.0;
    let isDrifting = false;
    const playerAlongSpd = Math.max(0, (this.vehicle.vel.x * mbRef.dirX + this.vehicle.vel.z * mbRef.dirZ) * g.travelSign);
    let ghostSpdMs = Math.max(55, playerAlongSpd);
    const pose = g.pose || "classic";
    const dSign = g.driftSign || 1;

    if (g.fadingOut) {
      g.opacity = Math.max(0, g.opacity - dt * 0.72);
      g.ascendY += dt * 3.2;
      g.alongOffset += 18 * dt;
      if (g.opacity <= 0.01) {
        this._disposeMegaBridgeGhost();
        this._megaBridgeGhostCooldown = 90.0;
        return;
      }
    } else if (pose === "sideways_drift") {
      // =====================================================================
      // POSE 2 — SIDEWAYS TANDEM DRIFT OVERTAKE (Manji / Touge Drift Slide!)
      // =====================================================================
      if (g.stage === 1) {
        // Slide up in adjacent lane already kicking the tail out into a wide 32° drift!
        g.opacity = Math.min(0.64, g.opacity + dt * 0.65);
        const tNorm = Math.min(1, g.stageTimer / 3.8);
        const eased = 1.0 - Math.pow(1.0 - tNorm, 2.2);
        g.alongOffset = -65.0 + 67.0 * eased; // glides smoothly to +2m right beside your door!
        const manji = Math.sin(g.stageTimer * 2.15);
        const targetL = g.overtakeTargetLat + manji * 1.15;
        g.latOffset += (targetL - g.latOffset) * Math.min(1, dt * 4.5);
        const driftAng = (0.48 + 0.14 * Math.sin(g.stageTimer * 2.15)) * dSign;
        steerVisualYaw = driftAng;
        wheelSteerYaw = -driftAng * 0.95; // crisp opposite-lock counter-steer!
        bodyRoll = -driftAng * 0.18;
        isDrifting = true;
        if (g.stageTimer >= 3.8) { g.stage = 2; g.stageTimer = 0; }
      } else if (g.stage === 2) {
        // Hold tandem drift right beside your window, transition drift angle + double flash!
        g.opacity = 0.64;
        g.alongOffset += (3.5 - g.alongOffset) * Math.min(1, dt * 3.0);
        const trans = Math.cos((g.stageTimer / 2.2) * Math.PI); // sweeps smoothly from +drift to -drift!
        const driftAng = trans * 0.56 * dSign;
        const targetL = g.overtakeTargetLat + Math.sin((g.stageTimer / 2.2) * Math.PI) * 1.35 * dSign;
        g.latOffset += (targetL - g.latOffset) * Math.min(1, dt * 5.0);
        steerVisualYaw = driftAng;
        wheelSteerYaw = -driftAng * 0.95;
        bodyRoll = -driftAng * 0.20;
        isDrifting = true;
        if (g.stageTimer >= 0.25 && g.stageTimer <= 0.60) {
          flashBoost = Math.sin(((g.stageTimer - 0.25) / 0.35) * Math.PI);
          if (!g.flash1Done) { g.flash1Done = true; if (this.audio && this.audio.playGhostEasterEgg) this.audio.playGhostEasterEgg("flash"); }
        } else if (g.stageTimer >= 1.05 && g.stageTimer <= 1.45) {
          flashBoost = Math.sin(((g.stageTimer - 1.05) / 0.40) * Math.PI) * 1.15;
          if (!g.flash2Done) { g.flash2Done = true; if (this.audio && this.audio.playGhostEasterEgg) this.audio.playGhostEasterEgg("flash"); }
        }
        if (g.stageTimer >= 0.85 && !g.echoShown) {
          g.echoShown = true;
          const msg = this._ghostEchoMessages[this._megaBridgeGhostMsgIdx % this._ghostEchoMessages.length];
          this._megaBridgeGhostMsgIdx++;
          if (this.ui && this.ui.showSurrealEcho) this.ui.showSurrealEcho(msg, "✨ DRIFT ECHO // 200+ KM/H");
          else if (this.ui) this.ui.toast(`✨ DRIFT ECHO // 200+ KM/H — ${msg}`);
        }
        if (g.stageTimer >= 2.2) { g.stage = 3; g.stageTimer = 0; }
      } else {
        // Snap straight from drift, squat nose-up, and rocket away into stardust!
        const snapT = Math.min(1, g.stageTimer / 0.65);
        const remDrift = (1 - snapT) * -0.52 * dSign;
        steerVisualYaw = remDrift;
        wheelSteerYaw = -remDrift * 0.9;
        isDrifting = snapT < 0.7;
        ghostSpdMs = Math.max(310 / 3.6, ((this.vehicle.speedKmh || 200) / 3.6) * 1.55);
        g.alongOffset += Math.max(30.0, ghostSpdMs - playerAlongSpd) * dt;
        nosePitch = -0.07 * Math.sin(Math.min(1, g.stageTimer / 1.4) * Math.PI);
        if (!g.overtakeSfxDone) {
          g.overtakeSfxDone = true;
          if (this.audio && this.audio.playGhostEasterEgg) this.audio.playGhostEasterEgg("overtake");
        }
        if (g.stageTimer > 2.6) {
          const fadeT = Math.min(1, (g.stageTimer - 2.6) / 2.0);
          g.ascendY += dt * (4.5 + fadeT * 10.5);
          nosePitch = -0.15 * fadeT;
          g.opacity = 0.64 * (1.0 - fadeT);
        }
        if (g.stageTimer >= 4.6) {
          this._disposeMegaBridgeGhost();
          this._megaBridgeGhostCooldown = 90.0;
          return;
        }
      }
    } else if (pose === "front_drift_flash") {
      // =====================================================================
      // POSE 3 — COOL FRONT DRIFT & DOUBLE FLASH BEFORE REARING AWAY!
      // =====================================================================
      if (g.stage === 1) {
        // Blast past in the adjacent lane to 16m AHEAD of the player, then cut smoothly in front!
        g.opacity = Math.min(0.64, g.opacity + dt * 0.85);
        const tNorm = Math.min(1, g.stageTimer / 2.6);
        const eased = 1.0 - Math.pow(1.0 - tNorm, 2.4);
        g.alongOffset = -42.0 + 58.0 * eased; // -42m -> +16m directly ahead!
        const targetL = tNorm < 0.62 ? g.overtakeTargetLat : curLatOffset;
        const prevLat = g.latOffset;
        g.latOffset += (targetL - g.latOffset) * Math.min(1, dt * 5.2);
        steerVisualYaw = Math.max(-0.28, Math.min(0.28, (g.latOffset - prevLat) / Math.max(0.01, dt * 20)));
        wheelSteerYaw = steerVisualYaw * 0.65;
        if (g.stageTimer >= 2.6) { g.stage = 2; g.stageTimer = 0; }
      } else if (g.stage === 2) {
        // Swing into a stylish 38° showcase drift right in front of you & double-flash!
        g.opacity = 0.64;
        g.alongOffset += (15.5 - g.alongOffset) * Math.min(1, dt * 4.0);
        const sway = Math.sin((g.stageTimer / 3.0) * Math.PI * 1.5);
        const targetL = curLatOffset + sway * 1.45 * dSign;
        g.latOffset += (targetL - g.latOffset) * Math.min(1, dt * 4.5);
        const driftEnv = Math.sin(Math.min(1, g.stageTimer / 0.45) * Math.PI * 0.5);
        const driftAng = (0.62 * driftEnv * (g.stageTimer > 1.65 ? -1 : 1)) * dSign;
        steerVisualYaw += (driftAng - steerVisualYaw) * Math.min(1, dt * 6.5);
        steerVisualYaw = driftAng;
        wheelSteerYaw = -driftAng * 0.92; // full counter-steer pose!
        bodyRoll = -driftAng * 0.22;
        isDrifting = true;

        if (g.stageTimer >= 0.55 && g.stageTimer <= 0.92) {
          flashBoost = Math.sin(((g.stageTimer - 0.55) / 0.37) * Math.PI) * 1.1;
          if (!g.flash1Done) { g.flash1Done = true; if (this.audio && this.audio.playGhostEasterEgg) this.audio.playGhostEasterEgg("flash"); }
        } else if (g.stageTimer >= 1.35 && g.stageTimer <= 1.78) {
          flashBoost = Math.sin(((g.stageTimer - 1.35) / 0.43) * Math.PI) * 1.25;
          if (!g.flash2Done) { g.flash2Done = true; if (this.audio && this.audio.playGhostEasterEgg) this.audio.playGhostEasterEgg("flash"); }
        }
        if (g.stageTimer >= 1.10 && !g.echoShown) {
          g.echoShown = true;
          const msg = this._ghostEchoMessages[this._megaBridgeGhostMsgIdx % this._ghostEchoMessages.length];
          this._megaBridgeGhostMsgIdx++;
          if (this.ui && this.ui.showSurrealEcho) this.ui.showSurrealEcho(msg, "✨ PHANTOM DRIFT // 200+ KM/H");
          else if (this.ui) this.ui.toast(`✨ PHANTOM DRIFT // 200+ KM/H — ${msg}`);
        }
        if (g.stageTimer >= 3.0) { g.stage = 3; g.stageTimer = 0; }
      } else {
        // Whip straight, rear the nose up aggressively, and rocket away into the horizon!
        const snapT = Math.min(1, g.stageTimer / 0.55);
        steerVisualYaw = (1 - snapT) * -0.58 * dSign;
        wheelSteerYaw = -steerVisualYaw * 0.85;
        nosePitch = -0.11 * Math.sin(Math.min(1, g.stageTimer / 1.2) * Math.PI) - (g.stageTimer > 2.0 ? 0.14 * Math.min(1, (g.stageTimer - 2.0) / 1.8) : 0);
        ghostSpdMs = Math.max(335 / 3.6, ((this.vehicle.speedKmh || 200) / 3.6) * 1.68);
        g.alongOffset += Math.max(36.0, ghostSpdMs - playerAlongSpd) * dt;
        if (!g.overtakeSfxDone) {
          g.overtakeSfxDone = true;
          if (this.audio && this.audio.playGhostEasterEgg) this.audio.playGhostEasterEgg("overtake");
        }
        if (g.stageTimer > 2.0) {
          const fadeT = Math.min(1, (g.stageTimer - 2.0) / 1.9);
          g.ascendY += dt * (5.2 + fadeT * 11.5);
          g.opacity = 0.64 * (1.0 - fadeT);
        }
        if (g.stageTimer >= 3.9) {
          this._disposeMegaBridgeGhost();
          this._megaBridgeGhostCooldown = 90.0;
          return;
        }
      }
    } else if (g.stage === 1) {
      // POSE 1 (CLASSIC) — STAGE 1 — MATERIALIZE & TAILGATE (~4.5s)
      g.opacity = Math.min(0.62, g.opacity + dt * 0.55);
      const tNorm = Math.min(1, g.stageTimer / 4.5);
      const eased = 1.0 - Math.pow(1.0 - tNorm, 2.4);
      g.alongOffset = -65.0 + (65.0 - 13.0) * eased;
      const weave = Math.sin(g.totalTimer * 2.1) * 0.45 * (1.0 - tNorm * 0.5);
      const targetLat = curLatOffset + weave;
      const prevLat = g.latOffset;
      g.latOffset += (targetLat - g.latOffset) * Math.min(1, dt * 4.5);
      steerVisualYaw = Math.max(-0.12, Math.min(0.12, (g.latOffset - prevLat) / Math.max(0.01, dt * 28)));
      wheelSteerYaw = steerVisualYaw * 0.55;

      if (g.stageTimer >= 4.5) {
        g.stage = 2;
        g.stageTimer = 0;
      }
    } else if (g.stage === 2) {
      // POSE 1 (CLASSIC) — STAGE 2 — DOUBLE HIGH-BEAM FLASH (~1.8s: FLASH... pause... FLASH!)
      g.opacity = 0.62;
      g.alongOffset += (-12.5 - g.alongOffset) * Math.min(1, dt * 4.0);
      const prevLat = g.latOffset;
      g.latOffset += (curLatOffset - g.latOffset) * Math.min(1, dt * 5.0);
      steerVisualYaw = Math.max(-0.10, Math.min(0.10, (g.latOffset - prevLat) / Math.max(0.01, dt * 28)));
      wheelSteerYaw = steerVisualYaw * 0.55;

      if (g.stageTimer >= 0.15 && g.stageTimer <= 0.50) {
        flashBoost = Math.sin(((g.stageTimer - 0.15) / 0.35) * Math.PI);
        if (!g.flash1Done) {
          g.flash1Done = true;
          if (this.audio && this.audio.playGhostEasterEgg) this.audio.playGhostEasterEgg("flash");
        }
      } else if (g.stageTimer >= 0.90 && g.stageTimer <= 1.32) {
        flashBoost = Math.sin(((g.stageTimer - 0.90) / 0.42) * Math.PI) * 1.15;
        if (!g.flash2Done) {
          g.flash2Done = true;
          if (this.audio && this.audio.playGhostEasterEgg) this.audio.playGhostEasterEgg("flash");
        }
      }

      if (g.stageTimer >= 1.8) {
        g.stage = 3;
        g.stageTimer = 0;
        // Re-lock clean adjacent open lane right before overtaking
        const curL = curLatOffset;
        const hWB = (mbRef.halfWidth || 16) - 2.6;
        let tL = curL >= 0 ? (curL + 3.8 <= hWB ? curL + 3.8 : curL - 3.8) : (curL - 3.8 >= -hWB ? curL - 3.8 : curL + 3.8);
        if (Math.abs(tL) < 1.9) tL = (curL >= 0 ? Math.min(hWB, curL + 3.8) : Math.max(-hWB, curL - 3.8));
        g.overtakeTargetLat = Math.max(-hWB, Math.min(hWB, tL));
      }
    } else if (g.stage === 3) {
      // POSE 1 (CLASSIC) — STAGE 3 — SURREAL WHOLESOME OVERTAKE (~6.2s)
      const prevLat = g.latOffset;
      g.latOffset += (g.overtakeTargetLat - g.latOffset) * Math.min(1, dt * 3.4);
      steerVisualYaw = Math.max(-0.18, Math.min(0.18, (g.latOffset - prevLat) / Math.max(0.01, dt * 24)));
      wheelSteerYaw = steerVisualYaw * 0.55;

      if (g.stageTimer >= 1.25 && !g.echoShown) {
        g.echoShown = true;
        const msg = this._ghostEchoMessages[this._megaBridgeGhostMsgIdx % this._ghostEchoMessages.length];
        this._megaBridgeGhostMsgIdx++;
        if (this.ui && this.ui.showSurrealEcho) {
          this.ui.showSurrealEcho(msg, "✨ ECHO // 200+ KM/H");
        } else if (this.ui) {
          this.ui.toast(`✨ ECHO // 200+ KM/H — ${msg}`);
        }
      }

      if (g.stageTimer < 1.35) {
        // Pull smoothly alongside the player
        const tPull = g.stageTimer / 1.35;
        g.alongOffset = -12.5 + 14.5 * (tPull * tPull * (3 - 2 * tPull));
      } else if (g.stageTimer < 2.30) {
        // Brief surreal heartbeat right beside your window!
        g.alongOffset += 2.6 * dt;
      } else {
        // Rocket past at +50% your speed (1.5x current speed, min 300 km/h!)
        ghostSpdMs = Math.max(300 / 3.6, ((this.vehicle.speedKmh || 200) / 3.6) * 1.5);
        const relSpd = Math.max(28.0, ghostSpdMs - playerAlongSpd);
        g.alongOffset += relSpd * dt;

        if (!g.overtakeSfxDone) {
          g.overtakeSfxDone = true;
          if (this.audio && this.audio.playGhostEasterEgg) this.audio.playGhostEasterEgg("overtake");
          // Joyful golden-cyan slipstream particle burst!
          if (this.particles) {
            for (let k = 0; k < 22; k++) {
              const isGold = (k % 2 === 0);
              this.particles.emitRGB(
                this.vehicle.pos.x + (Math.random() - 0.5) * 4.5,
                this.vehicle.pos.y + 0.6 + Math.random() * 1.8,
                this.vehicle.pos.z + (Math.random() - 0.5) * 4.5,
                (Math.random() - 0.5) * 8 + mbRef.dirX * g.travelSign * 14,
                1.8 + Math.random() * 4.2,
                (Math.random() - 0.5) * 8 + mbRef.dirZ * g.travelSign * 14,
                isGold ? 1.0 : 0.30, isGold ? 0.86 : 0.96, isGold ? 0.42 : 1.0,
                0.85 + Math.random() * 0.55, 0.6, 1.4
              );
            }
          }
        }

        // Gently ascend & dissolve into golden stardust over the ocean during final 2.0s!
        if (g.stageTimer > 4.2) {
          const fadeT = Math.min(1, (g.stageTimer - 4.2) / 2.0);
          g.ascendY += dt * (4.5 + fadeT * 10.5);
          nosePitch = -0.14 * fadeT;
          g.opacity = 0.62 * (1.0 - fadeT);
        }
      }

      if (g.stageTimer >= 6.2) {
        this._disposeMegaBridgeGhost();
        this._megaBridgeGhostCooldown = 90.0;
        return;
      }
    }

    // Position ghost cleanly on the 6-lane Mega-Bridge deck
    const targetAlong = curAlongDist + g.alongOffset * g.travelSign;
    const gx = mbRef.startX + mbRef.dirX * targetAlong + mbRef.rightX * g.latOffset;
    const gz = mbRef.startZ + mbRef.dirZ * targetAlong + mbRef.rightZ * g.latOffset;
    const baseDeckY = mbRef.deckY !== undefined ? mbRef.deckY : (this.vehicle.pos.y - 0.8);
    const rideOffY = Math.max(0.45, Math.min(1.6, this.vehicle.pos.y - baseDeckY));
    const gy = baseDeckY + rideOffY + g.ascendY;

    const bridgeYaw = Math.atan2(mbRef.dirX * g.travelSign, mbRef.dirZ * g.travelSign);
    const finalYaw = bridgeYaw + steerVisualYaw * g.travelSign;
    this.world.toLocal(gx, gy, gz, g.rig.root.position);
    g.rig.root.rotation.set(nosePitch, finalYaw, bodyRoll || (-steerVisualYaw * 0.32), "YXZ");

    // Pulse iridescent ghost materials & headlight halos
    const shimmer = 0.82 + 0.22 * Math.sin(g.totalTimer * 4.5);
    const opNorm = Math.max(0, Math.min(1, g.opacity / 0.62));
    for (let i = 0; i < g.ghostMats.length; i++) {
      const m = g.ghostMats[i];
      m.opacity = g.opacity;
      m.emissiveIntensity = (0.85 + flashBoost * 0.75) * shimmer;
    }
    const haloScale = 1.0 + flashBoost * 2.4;
    for (let i = 0; i < g.haloMeshes.length; i++) {
      g.haloMeshes[i].scale.setScalar(haloScale);
      g.haloMats[i].opacity = Math.min(1.0, (0.58 + flashBoost * 0.42) * opNorm);
    }

    // Spin cloned wheels smoothly & apply opposite-lock counter-steering when drifting!
    g.wheelSpin += (ghostSpdMs / 0.42) * dt;
    if (g.rig.wheelAssemblies) {
      for (let wi = 0; wi < g.rig.wheelAssemblies.length; wi++) {
        const wa = g.rig.wheelAssemblies[wi];
        if (wa.spinGroup) wa.spinGroup.rotation.x = g.wheelSpin;
        if (wa.steerPivot && wa.def && wa.def.steer) wa.steerPivot.rotation.y = wheelSteerYaw;
      }
    }

    // Update twin starlight aurora ribbon trails behind actual rotated taillights!
    const fwdX = Math.sin(finalYaw), fwdZ = Math.cos(finalYaw);
    const rgtX = Math.cos(finalYaw), rgtZ = -Math.sin(finalYaw);
    const tlX = gx + fwdX * g.tailZ - rgtX * g.tailHalfW;
    const tlZ = gz + fwdZ * g.tailZ - rgtZ * g.tailHalfW;
    const trX = gx + fwdX * g.tailZ + rgtX * g.tailHalfW;
    const trZ = gz + fwdZ * g.tailZ + rgtZ * g.tailHalfW;
    this._updateGhostRibbon(g.ribbonL, tlX, gy + g.tailY, tlZ, opNorm);
    this._updateGhostRibbon(g.ribbonR, trX, gy + g.tailY, trZ, opNorm);

    // Emit gentle golden-cyan stardust (and thick sideways drift smoke/sparks when drifting!)
    g.stardustCd -= dt;
    if (g.stardustCd <= 0 && this.particles) {
      g.stardustCd = isDrifting ? 0.028 : (g.stage === 3 ? 0.04 : 0.075);
      const isGold = Math.random() < 0.52;
      this.particles.emitRGB(
        gx + fwdX * (g.tailZ - 0.6) + (Math.random() - 0.5) * (isDrifting ? 2.6 : 1.8),
        gy + (isDrifting ? 0.25 : 0.5) + Math.random() * 0.8,
        gz + fwdZ * (g.tailZ - 0.6) + (Math.random() - 0.5) * (isDrifting ? 2.6 : 1.8),
        -fwdX * 3.5 + (Math.random() - 0.5) * (isDrifting ? 5.2 : 2.2),
        0.9 + Math.random() * 1.8,
        -fwdZ * 3.5 + (Math.random() - 0.5) * (isDrifting ? 5.2 : 2.2),
        isGold ? 1.0 : 0.32, isGold ? 0.88 : 0.96, isGold ? 0.44 : 1.0,
        (isDrifting ? 1.15 : 0.72) + Math.random() * 0.45, 0.35, 1.5
      );
    }
  }
});
