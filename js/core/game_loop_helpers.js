// ============================================================================
// js/core/game_loop_helpers.js — Remote Visuals, Speech Bubbles & Extracted Frame Tick Phases
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.Game.prototype, {
  _spawnRemoteVisuals(rp) {
    if (rp.rig && rp.rig.root) { this.scene.remove(rp.rig.root); if (this._disposeObject3D) this._disposeObject3D(rp.rig.root); rp.rig = null; }
    if (rp.avatar) { this.scene.remove(rp.avatar); if (this._disposeObject3D) this._disposeObject3D(rp.avatar); rp.avatar = null; }
    const fakeState = KK.createDefaultVehicleState(rp.vehicleId); fakeState.paintColor = rp.paintColor; if (rp.paintFinish) fakeState.paintFinish = rp.paintFinish; if (rp.rimStyle) fakeState.rimStyle = rp.rimStyle; if (rp.customPlate) fakeState.customPlate = rp.customPlate; if (rp.plateStyle) fakeState.plateStyle = rp.plateStyle;
    rp.rig = KK.VehicleBuilder.buildVehicle(rp.vehicleId, fakeState, false);
    rp.rig.root.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
    const tag = KK.VehicleBuilder.createNameSprite(rp.callsign, "#00f5d4", { scaleX: 1.85, scaleY: 0.36 }); tag.position.set(0, 2.85, 0); rp.rig.root.add(tag); rp.vehTag = tag;
    this.scene.add(rp.rig.root);
    rp.avatar = KK.VehicleBuilder.buildHumanAvatar(rp.callsign, 0x3a86ff, rp.charProfile || null);
    rp._charSig = rp.charProfile ? JSON.stringify(rp.charProfile) : "";
    rp.avatar.visible = !!(rp.onFoot && !rp.ridingWithPeerId && !rp.ridingPlanePeerId && !rp.plane && !rp.boat);
    rp.rig.root.visible = !rp.plane && !rp.boat;
    if (rp.vehTag) rp.vehTag.visible = !rp.onFoot;
    this.scene.add(rp.avatar);
  },

  _rebuildRemoteRig(rp) {
    if (rp.rig) { this.scene.remove(rp.rig.root); this._disposeObject3D(rp.rig.root); }
    const fakeState = KK.createDefaultVehicleState(rp.vehicleId); fakeState.paintColor = rp.paintColor; if (rp.paintFinish) fakeState.paintFinish = rp.paintFinish; if (rp.rimStyle) fakeState.rimStyle = rp.rimStyle; if (rp.customPlate) fakeState.customPlate = rp.customPlate; if (rp.plateStyle) fakeState.plateStyle = rp.plateStyle;
    rp.rig = KK.VehicleBuilder.buildVehicle(rp.vehicleId, fakeState, false);
    const tag = KK.VehicleBuilder.createNameSprite(rp.callsign, "#00f5d4", { scaleX: 1.85, scaleY: 0.36 }); tag.position.set(0, 2.85, 0); rp.rig.root.add(tag); rp.vehTag = tag;
    this.scene.add(rp.rig.root);
  },

  showSpeechBubble(peerId, rawText) {
    const txt = String(rawText || "").trim().slice(0, 64);
    if (!txt || !this.scene || !window.THREE) return;
    if (!this._speechBubbles) this._speechBubbles = new Map();
    const key = peerId || "local";
    const old = this._speechBubbles.get(key);
    if (old && old.sprite) {
      if (old.sprite.parent) old.sprite.parent.remove(old.sprite);
      if (old.sprite.material) {
        if (old.sprite.material.map) old.sprite.material.map.dispose();
        old.sprite.material.dispose();
      }
    }
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 128;
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, 512, 128);
    ctx.font = "bold 28px system-ui, -apple-system, sans-serif";
    const tw = Math.min(468, ctx.measureText(txt).width + 44);
    const bx = (512 - tw) * 0.5;
    const by = 18, bh = 74, r = 22;
    ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
    ctx.strokeStyle = "rgba(56, 189, 248, 0.92)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(bx + r, by);
    ctx.lineTo(bx + tw - r, by);
    ctx.quadraticCurveTo(bx + tw, by, bx + tw, by + r);
    ctx.lineTo(bx + tw, by + bh - r);
    ctx.quadraticCurveTo(bx + tw, by + bh, bx + tw - r, by + bh);
    ctx.lineTo(256 + 14, by + bh);
    ctx.lineTo(256, by + bh + 18);
    ctx.lineTo(256 - 14, by + bh);
    ctx.lineTo(bx + r, by + bh);
    ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - r);
    ctx.lineTo(bx, by + r);
    ctx.quadraticCurveTo(bx, by, bx + r, by);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f8fafc";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(txt, 256, by + bh * 0.5, tw - 32);

    const tex = new THREE.CanvasTexture(cv);
    tex.minFilter = THREE.LinearFilter;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const spr = new THREE.Sprite(mat);
    spr.scale.set(2.35, 0.58, 1);
    spr.renderOrder = 20;
    this.scene.add(spr);
    this._speechBubbles.set(key, { sprite: spr, ttl: 5.5 });
  },

  _updateSpeechBubbles(dt) {
    if (!this._speechBubbles || this._speechBubbles.size === 0) return;
    for (const [key, b] of this._speechBubbles.entries()) {
      b.ttl -= dt;
      if (b.ttl <= 0) {
        if (b.sprite.parent) b.sprite.parent.remove(b.sprite);
        if (b.sprite.material) {
          if (b.sprite.material.map) b.sprite.material.map.dispose();
          b.sprite.material.dispose();
        }
        this._speechBubbles.delete(key);
        continue;
      }
      if (b.sprite.material) b.sprite.material.opacity = b.ttl < 0.8 ? Math.max(0, b.ttl / 0.8) : 1.0;
      let gx = 0, gy = 0, gz = 0, ok = false;
      if (key === "local") {
        if (this.onFoot && this.playerFoot) {
          gx = this.playerFoot.x; gy = this.playerFoot.y + 2.45; gz = this.playerFoot.z; ok = true;
        } else if (this.vehicle && this.vehicle.pos) {
          gx = this.vehicle.pos.x; gy = this.vehicle.pos.y + 3.45; gz = this.vehicle.pos.z; ok = true;
        }
      } else if (this.network && this.network.remotePlayers) {
        const rp = this.network.remotePlayers.get(key);
        if (rp) {
          if (rp.onFoot && rp._visFootX !== undefined) {
            gx = rp._visFootX; gy = rp._visFootY + 2.45; gz = rp._visFootZ; ok = true;
          } else {
            gx = rp.gx; gy = rp.gy + 3.45; gz = rp.gz; ok = true;
          }
        }
      }
      b.sprite.visible = ok;
      if (ok && this.world) this.world.toLocal(gx, gy, gz, b.sprite.position);
    }
  },


  _tickPoisAndPolice(dt, focusGx, focusGy, focusGz) {
    // v25.5 PERF: Throttle distant POI hubs & gas stations to 15Hz when >450m away (full 60+Hz when nearby!)
    this._poiThrottleAccum = (this._poiThrottleAccum || 0) + dt;
    const runSlowPoi = this._poiThrottleAccum >= 0.066;
    const poiDt = runSlowPoi ? this._poiThrottleAccum : dt;
    if (runSlowPoi) this._poiThrottleAccum = 0;
    const nearSq450 = (ox, oz) => { const dx = ox - focusGx, dz = oz - focusGz; return (dx * dx + dz * dz) < 202500; };

    if (runSlowPoi || (KK.FAT_APE_FARM && nearSq450(KK.FAT_APE_FARM.x, KK.FAT_APE_FARM.z))) {
      this.fatApeFarm.update(runSlowPoi && !(KK.FAT_APE_FARM && nearSq450(KK.FAT_APE_FARM.x, KK.FAT_APE_FARM.z)) ? poiDt : dt, this.vehicle, this.particles, this.audio, this.ui, this, focusGx, focusGz);
    }
    if (this.housingDistrict && (runSlowPoi || (KK.HOUSING_DISTRICT && nearSq450(KK.HOUSING_DISTRICT.x, KK.HOUSING_DISTRICT.z)))) {
      this.housingDistrict.update(runSlowPoi && !(KK.HOUSING_DISTRICT && nearSq450(KK.HOUSING_DISTRICT.x, KK.HOUSING_DISTRICT.z)) ? poiDt : dt, focusGx, focusGz, this);
    }
    if (this.housingDistrict && this.housingDistrict.resolveVehicleCollision && !this.onFoot && this.vehicle) {
      this.housingDistrict.resolveVehicleCollision(this.vehicle);
    }
    if (this.homeBuffs) {
      if (this.homeBuffs.wellRested > 0) this.homeBuffs.wellRested = Math.max(0, this.homeBuffs.wellRested - dt);
      if (this.homeBuffs.partyHype > 0) this.homeBuffs.partyHype = Math.max(0, this.homeBuffs.partyHype - dt);
      if (this.homeBuffs.poolRefreshed > 0) this.homeBuffs.poolRefreshed = Math.max(0, this.homeBuffs.poolRefreshed - dt);
      if (this.homeBuffs.food && this.homeBuffs.food.timer > 0) {
        this.homeBuffs.food.timer = Math.max(0, this.homeBuffs.food.timer - dt);
        if (this.homeBuffs.food.timer <= 0) this.homeBuffs.food = null;
      }
    }
    if (runSlowPoi || (KK.CAPTAIN_SLOW_BAR && nearSq450(KK.CAPTAIN_SLOW_BAR.x, KK.CAPTAIN_SLOW_BAR.z))) {
      this.captainSlowBar.update(runSlowPoi && !(KK.CAPTAIN_SLOW_BAR && nearSq450(KK.CAPTAIN_SLOW_BAR.x, KK.CAPTAIN_SLOW_BAR.z)) ? poiDt : dt, this.vehicle, this, focusGx, focusGz);
    }
    if (runSlowPoi || (KK.BUTTONS_MESA && nearSq450(KK.BUTTONS_MESA.x, KK.BUTTONS_MESA.z))) {
      this.buttonsMesa.update(runSlowPoi && !(KK.BUTTONS_MESA && nearSq450(KK.BUTTONS_MESA.x, KK.BUTTONS_MESA.z)) ? poiDt : dt, this.vehicle, this.particles, focusGx, focusGz);
    }
    if (runSlowPoi || (this.milCamp && nearSq450(this.milCamp.gx, this.milCamp.gz))) {
      this.milCamp.update(runSlowPoi && !(this.milCamp && nearSq450(this.milCamp.gx, this.milCamp.gz)) ? poiDt : dt, this.vehicle, this.particles, this.ui, this.weather, focusGx, focusGz);
    }
    if (this.milCamp && !this.ownedVehicles.t72 && this.audio.updateMilitaryBuzzer) {
      const dCamp = Math.hypot(this.milCamp.gx - focusGx, this.milCamp.gz - focusGz);
      this.audio.updateMilitaryBuzzer(dt, dCamp, (this.vehicle.engineRunning && !this.onFoot) || !!(this.planes && this.planes.activePlane), this.weather.weather);
    }
    if (this.bm21Camp && (runSlowPoi || nearSq450(this.bm21Camp.gx, this.bm21Camp.gz))) {
      this.bm21Camp.update(runSlowPoi && !nearSq450(this.bm21Camp.gx, this.bm21Camp.gz) ? poiDt : dt, this.vehicle, this.particles, this.ui, this.weather, focusGx, focusGz);
    }
    if (this.shilkaCamp && (runSlowPoi || nearSq450(this.shilkaCamp.gx, this.shilkaCamp.gz))) {
      this.shilkaCamp.update(runSlowPoi && !nearSq450(this.shilkaCamp.gx, this.shilkaCamp.gz) ? poiDt : dt, this.vehicle, this.particles, this.ui, this.weather, focusGx, focusGz);
    }
    if (this.townNpcs) this.townNpcs.update(dt, this.vehicle, this.particles, this.audio, this.ui, this);
    this._updateWantedAndPatrols(dt, focusGx, focusGy, focusGz);
    this._updateRemotePolicePatrols(dt);
    this._updateCashDropsAndHeist(dt, focusGx, focusGy, focusGz);
    const effRadioStation = this.radioStation > 0 ? this.radioStation : ((this.housingDistrict && this.housingDistrict.activePlotRadioStation) || 0);
    if (this.audio && this.audio.stepRadioBeat && (effRadioStation > 0 || (this.audio._lastRadioStation || 0) > 0)) {
      this.audio.stepRadioBeat(dt, effRadioStation);
    }
    if (this.audio && this.audio.setRadioEcho) {
      this.audio.setRadioEcho(!!(this.radioStation === 0 && this.housingDistrict && this.housingDistrict.activeBeachPartyEcho));
    }
    if (this.skinwalker) this.skinwalker.update(dt, this.vehicle, this.particles, this.audio, this.hazards, this);
    if (this.gasStations && runSlowPoi) this.gasStations.update(poiDt, this.vehicle, this.particles, focusGx, focusGz);
    if (this.apsFlashTimer > 0) this.apsFlashTimer = Math.max(0, this.apsFlashTimer - dt);

    if (!this.onFoot && this.vehicle && this.vehicle.spec && this.vehicle.spec.isSchreckensfurst && this._fireDirectionalApsIntercept) {
      const vxA = this.vehicle.pos.x, vyA = this.vehicle.pos.y, vzA = this.vehicle.pos.z;
      let bestThreat = null, bestDist = Infinity;

      // 1. Incoming cryptid projectiles (34m engagement envelope)
      if (this.cryptids && Array.isArray(this.cryptids.projectiles)) {
        for (let i = 0; i < this.cryptids.projectiles.length; i++) {
          const pr = this.cryptids.projectiles[i];
          const d = Math.hypot(pr.gx - vxA, pr.gz - vzA);
          if (d < 34 && d < bestDist) {
            bestDist = d;
            bestThreat = { kind: "cryptid", idx: i, obj: pr, x: pr.gx, y: pr.gy, z: pr.gz, label: "PROJECTILE" };
          }
        }
      }
      // 2. Incoming Bastion-140 coastal/flak shells (44m engagement envelope)
      if (this.aiFortress && Array.isArray(this.aiFortress.activeShells)) {
        for (let i = 0; i < this.aiFortress.activeShells.length; i++) {
          const sh = this.aiFortress.activeShells[i];
          const d = Math.hypot(sh.gx - vxA, sh.gz - vzA);
          if (d < 44 && d < bestDist) {
            bestDist = d;
            bestThreat = { kind: "fortress", idx: i, obj: sh, x: sh.gx, y: sh.gy, z: sh.gz, label: "COASTAL SHELL" };
          }
        }
      }
      // 3. Incoming guided missiles approaching our tank (46m engagement envelope)
      if (this.planes && Array.isArray(this.planes.activeMissiles)) {
        for (let i = 0; i < this.planes.activeMissiles.length; i++) {
          const ms = this.planes.activeMissiles[i];
          if (!ms || ms.fromLocalTank || ms.fromLocal || ms.fromPlayer) continue;
          const mx = ms.gx !== undefined ? ms.gx : (ms.x || 0);
          const my = ms.gy !== undefined ? ms.gy : (ms.y || vyA + 2);
          const mz = ms.gz !== undefined ? ms.gz : (ms.z || 0);
          const d = Math.hypot(mx - vxA, mz - vzA);
          if (d < 46 && d < bestDist) {
            bestDist = d;
            bestThreat = { kind: "missile", idx: i, obj: ms, x: mx, y: my, z: mz, label: "MISSILE" };
          }
        }
      }

      if (bestThreat && this._fireDirectionalApsIntercept(bestThreat.x, bestThreat.y, bestThreat.z, bestThreat.label, { auto: true })) {
        if (bestThreat.kind === "cryptid") {
          const pr = bestThreat.obj;
          if (pr.mesh) {
            this.scene.remove(pr.mesh);
            if (this._disposeObject3D) this._disposeObject3D(pr.mesh);
          }
          this.cryptids.projectiles.splice(bestThreat.idx, 1);
        } else if (bestThreat.kind === "fortress") {
          const sh = bestThreat.obj;
          if (sh.mesh) {
            sh.mesh.visible = false;
            const pool = this.aiFortress._shellPool && this.aiFortress._shellPool[sh.kind];
            if (pool && pool.length < 48) pool.push(sh.mesh);
            else this.scene.remove(sh.mesh);
          }
          this.aiFortress.activeShells.splice(bestThreat.idx, 1);
          if (this.aiFortress && this.aiFortress.brain && this.aiFortress.brain.recordApsIntercept) {
            this.aiFortress.brain.recordApsIntercept();
          }
        } else if (bestThreat.kind === "missile") {
          const ms = bestThreat.obj;
          if (ms.mesh) {
            this.scene.remove(ms.mesh);
            if (this._disposeObject3D) this._disposeObject3D(ms.mesh);
          }
          this.planes.activeMissiles.splice(bestThreat.idx, 1);
        }
      }
    }
  },

  _tickGuidedMissiles(dt) {
    for (let i = this.guidedMissiles.length - 1; i >= 0; i--) {
      const gm = this.guidedMissiles[i];
      gm.life -= dt;
      const aimD = this._tmpCamDir; this.camera.getWorldDirection(aimD);
      const curV = this._tmpLoopV1.set(gm.vx, gm.vy, gm.vz).normalize();
      curV.lerp(aimD, Math.min(1, dt * 3.8)).normalize();
      gm.vx = curV.x * gm.speed; gm.vy = curV.y * gm.speed; gm.vz = curV.z * gm.speed;
      const stepDist = gm.speed * dt;
      const prevGx = gm.gx, prevGy = gm.gy, prevGz = gm.gz;
      const obbGm = this._raycastRemotePlayersOBB(prevGx, prevGy, prevGz, curV.x, curV.y, curV.z, stepDist + 2.4);
      const wallGm = (!obbGm && this.world && this.world.raycastBuildingColliders)
        ? this.world.raycastBuildingColliders(prevGx, prevGy, prevGz, curV.x, curV.y, curV.z, stepDist + 2.0) : null;
      const fortGm = (!obbGm && !wallGm && this.aiFortress && this.aiFortress.checkProjectileHit)
        ? this.aiFortress.checkProjectileHit(prevGx, prevGy, prevGz, curV.x, curV.y, curV.z, stepDist + 2.6, 380, 140, this) : null;
      const mechGm = (!obbGm && !wallGm && !fortGm && this.savannaMechas && this.savannaMechas.checkProjectileHit)
        ? this.savannaMechas.checkProjectileHit(prevGx, prevGy, prevGz, curV.x, curV.y, curV.z, stepDist + 2.6, 140, this.particles, this.audio) : null;
      const gndGm = (!obbGm && !wallGm && !fortGm && !mechGm && this._raycastGroundCombatTargets)
        ? this._raycastGroundCombatTargets(prevGx, prevGy, prevGz, curV.x, curV.y, curV.z, stepDist + 2.8, 140, 420, "140mm RLG-140K HEAT") : null;
      const directHitGm = obbGm || wallGm || fortGm || mechGm || gndGm;
      if (directHitGm) {
        gm.gx = directHitGm.x !== undefined ? directHitGm.x : (prevGx + curV.x * (directHitGm.t || 0));
        gm.gy = directHitGm.y !== undefined ? directHitGm.y : (prevGy + curV.y * (directHitGm.t || 0));
        gm.gz = directHitGm.z !== undefined ? directHitGm.z : (prevGz + curV.z * (directHitGm.t || 0));
      } else {
        gm.gx += gm.vx * dt; gm.gy += gm.vy * dt; gm.gz += gm.vz * dt;
      }
      this.world.toLocal(gm.gx, gm.gy, gm.gz, gm.mesh.position);
      gm.mesh.lookAt(gm.mesh.position.x + gm.vx, gm.mesh.position.y + gm.vy, gm.mesh.position.z + gm.vz);
      if (Math.random() < 0.7) this.particles.emitBarrelSmoke(gm.gx, gm.gy, gm.gz, -curV.x, -curV.y, -curV.z, 0.9);

      const gh = this.world.getTerrainInfo(gm.gx, gm.gz, false).height;
      let cHit = this.cryptids.applyCannonHit(gm.gx, gm.gy, gm.gz, "rlg140", this.audio, 140); if (!cHit.hit) cHit = this._hitOceanCryptids(gm.gx, gm.gy, gm.gz, 80);
      const gHit = this.gasStations ? this.gasStations.checkProjectileHit(gm.gx, gm.gy, gm.gz, 7.0, this, false) : null;
      if (directHitGm || gm.gy <= gh || cHit.hit || gHit || gm.life <= 0) {
        const hitY = directHitGm ? gm.gy : Math.max(gh, gm.gy);
        this.particles.emitCrashBurst(gm.gx, hitY + 1.4, gm.gz, 3.4, "rock", this.weather.weather);
        if (this.audio.playArtilleryExplosion) this.audio.playArtilleryExplosion(0.95);
        if (this.world.addCrater(gm.gx, gm.gz, 6.4, 1.9)) {
          this.network.send({ type: "crater_add", x: +gm.gx.toFixed(1), z: +gm.gz.toFixed(1), r: 6.4, d: 1.9 });
        }
        if (this._applyIncomingOrdnanceDamage) {
          this._applyIncomingOrdnanceDamage(gm.gx, hitY, gm.gz, "rlg140", 140, true, gm.gx - curV.x * 12, hitY - curV.y * 12, gm.gz - curV.z * 12);
        }
        if (!gndGm && this._damageMilitiaPatrolsAt) this._damageMilitiaPatrolsAt(gm.gx, hitY, gm.gz, 18.0, 460);
        if (this.aiFortress && this.aiFortress.applyExplosionAt) this.aiFortress.applyExplosionAt(gm.gx, hitY, gm.gz, 22.0, 480, this);
        if (this.boats && this.boats.applyNavalExplosionAt) this.boats.applyNavalExplosionAt(gm.gx, hitY, gm.gz, 20.0, 480, { source: "140mm ATGM HEAT", game: this });
        const gmPkt = {
          type: "cannon_fire", shell: "rlg140", cal: 140,
          x0: +(gm.gx - curV.x * 12).toFixed(1), y0: +(hitY - curV.y * 12).toFixed(1), z0: +(gm.gz - curV.z * 12).toFixed(1),
          ox: +(gm.gx - curV.x * 12).toFixed(1), oy: +(hitY - curV.y * 12).toFixed(1), oz: +(gm.gz - curV.z * 12).toFixed(1),
          x1: +gm.gx.toFixed(1), y1: +hitY.toFixed(1), z1: +gm.gz.toFixed(1)
        };
        if (obbGm && obbGm.rp) {
          gmPkt.hp = obbGm.rp.peerId;
          gmPkt.hlx = +obbGm.lx.toFixed(2); gmPkt.hly = +obbGm.ly.toFixed(2); gmPkt.hlz = +obbGm.lz.toFixed(2);
          gmPkt.hpart = obbGm.part;
          gmPkt.hnx = +obbGm.nx.toFixed(2); gmPkt.hny = +obbGm.ny.toFixed(2); gmPkt.hnz = +obbGm.nz.toFixed(2);
        }
        this.network.send(gmPkt);
        this.scene.remove(gm.mesh);
        gm.mesh.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
        this.guidedMissiles.splice(i, 1);
      }
    }
  },

  _tickPointDefenseAndRatte(dt, inGroundArmedNow, _curCaps, curVid) {
    // v32.42.0 PANTSIR-S1M ACTIVE CIWS POINT-DEFENSE (intercepts incoming hostile missiles when radar is ON!)
    if (inGroundArmedNow && _curCaps && _curCaps.hasCiwsDefense && this.shilkaRadarOn && this.planes && Array.isArray(this.planes.activeMissiles) && this.planes.activeMissiles.length > 0) {
      this._pantsirCiwsCd = Math.max(0, (this._pantsirCiwsCd || 0) - dt);
      if (this._pantsirCiwsCd <= 0) {
        const vx = this.vehicle.pos.x, vy = this.vehicle.pos.y + 3.4, vz = this.vehicle.pos.z;
        for (let mi = this.planes.activeMissiles.length - 1; mi >= 0; mi--) {
          const m = this.planes.activeMissiles[mi];
          if (!m || m.fromLocal || m.fromPlayer || m.isOwner) continue;
          const dxM = m.gx - vx, dyM = m.gy - vy, dzM = m.gz - vz;
          const dm = Math.hypot(dxM, dyM, dzM);
          // Only intercept incoming hostile missiles closing toward the Pantsir (never outbound/friendly!)
          const closingDot = dxM * (m.vx || 0) + dyM * (m.vy || 0) + dzM * (m.vz || 0);
          if (dm < 1450 && closingDot < 0) {
            this._pantsirCiwsCd = 0.22;
            if (this._spawnTracerBeam) this._spawnTracerBeam(vx, vy, vz, m.gx, m.gy, m.gz, 0x38bdf8, 0.085);
            if (this.particles) this.particles.emitCrashBurst(m.gx, m.gy, m.gz, 2.2, "rock", this.weather ? this.weather.weather : "clear");
            if (this.audio && this.audio.playShilka23mm) this.audio.playShilka23mm();
            if (m.mesh && m.mesh.parent) m.mesh.parent.remove(m.mesh);
            this.planes.activeMissiles.splice(mi, 1);
            if (this.showCombatHitmarker) this.showCombatHitmarker("crit", "🛡️ PANTSIR CIWS INTERCEPTED MISSILE!");
            break;
          }
        }
      }
    }

    // v32.42.0 LANDKREUZER P.1000 RATTE — 4x AUTONOMOUS TWIN-37mm AUTO-FLAK TURRETS + REAR MAUS TURRET TRACKING!
    if (inGroundArmedNow && curVid === "p1000_ratte" && this.vehicleRig) {
      if (Array.isArray(this.vehicleRig.ratteRearTurrets)) {
        for (let ri = 0; ri < this.vehicleRig.ratteRearTurrets.length; ri++) {
          const rt = this.vehicleRig.ratteRearTurrets[ri];
          if (!rt) continue;
          if (rt.yawPiv) rt.yawPiv.rotation.y = this.btrTurretYaw || 0;
          if (rt.pitchPiv) rt.pitchPiv.rotation.x = -(this.btrAimPitch || 0);
          if (rt.recoil > 0) {
            rt.recoil = Math.max(0, rt.recoil - dt * 2.2);
            if (rt.barrelSlide) rt.barrelSlide.position.z = -rt.recoil * 0.58;
          }
          if (rt.flashTimer > 0) {
            rt.flashTimer = Math.max(0, rt.flashTimer - dt);
            if (rt.flashMesh) rt.flashMesh.visible = rt.flashTimer > 0;
          }
        }
      }
      if (Array.isArray(this.vehicleRig.ratteAaTurrets) && this.vehicleRig.ratteAaTurrets.length > 0) {
        if (this.ratteWeaponGroup === "aa") {
          for (let ai = 0; ai < this.vehicleRig.ratteAaTurrets.length; ai++) {
            const at = this.vehicleRig.ratteAaTurrets[ai];
            if (at && at.yawPiv) at.yawPiv.rotation.y = this.btrTurretYaw || 0;
            if (at && at.pitchPiv) at.pitchPiv.rotation.x = -Math.max(-0.10, Math.min(1.42, this.btrAimPitch || 0));
          }
        } else {
          const vx = this.vehicle.pos.x, vy = this.vehicle.pos.y + 6.2, vz = this.vehicle.pos.z;
          let bestAir = null, bestD = 2400;
          if (this.aiFortress && this.aiFortress.brain && Array.isArray(this.aiFortress.brain.kamikazes)) {
            for (let ki = 0; ki < this.aiFortress.brain.kamikazes.length; ki++) {
              const km = this.aiFortress.brain.kamikazes[ki];
              if (!km || km.dead) continue;
              const d = Math.hypot(km.gx - vx, km.gy - vy, km.gz - vz);
              if (d < bestD) { bestD = d; bestAir = { kind: "kamikaze", obj: km, gx: km.gx, gy: km.gy, gz: km.gz }; }
            }
          }
          if (this.aiFortress && this.aiFortress.drones) {
            for (let di = 0; di < this.aiFortress.drones.length; di++) {
              const dr = this.aiFortress.drones[di];
              if (!dr || dr.dead || dr._standby) continue;
              const d = Math.hypot(dr.gx - vx, dr.gy - vy, dr.gz - vz);
              if (d < bestD) { bestD = d; bestAir = { kind: "drone", obj: dr, gx: dr.gx, gy: dr.gy, gz: dr.gz }; }
            }
          }
          if (this.aiFortress && this.aiFortress.interceptors) {
            for (let ji = 0; ji < this.aiFortress.interceptors.length; ji++) {
              const jt = this.aiFortress.interceptors[ji];
              if (!jt || jt.dead) continue;
              const d = Math.hypot(jt.gx - vx, jt.gy - vy, jt.gz - vz);
              if (d < bestD) { bestD = d; bestAir = { kind: "interceptor", obj: jt, gx: jt.gx, gy: jt.gy, gz: jt.gz }; }
            }
          }
          if (this.world && this.world.reconJets) {
            for (let ji = 0; ji < this.world.reconJets.length; ji++) {
              const j = this.world.reconJets[ji];
              if (!j || j.dead || !j.mesh || !j.mesh.visible) continue;
              const d = Math.hypot(j.gx - vx, j.gy - vy, j.gz - vz);
              if (d < bestD) { bestD = d; bestAir = { kind: "jet", obj: j, gx: j.gx, gy: j.gy, gz: j.gz }; }
            }
          }
          if (bestAir) {
            const dxA = bestAir.gx - vx, dyA = bestAir.gy - vy, dzA = bestAir.gz - vz;
            const wYaw = Math.atan2(dxA, dzA) - (this.vehicle.yaw || 0);
            const wPitch = Math.max(0.05, Math.min(1.42, Math.atan2(dyA, Math.hypot(dxA, dzA) || 1)));
            for (let ai = 0; ai < this.vehicleRig.ratteAaTurrets.length; ai++) {
              const at = this.vehicleRig.ratteAaTurrets[ai];
              if (at && at.yawPiv) at.yawPiv.rotation.y = wYaw;
              if (at && at.pitchPiv) at.pitchPiv.rotation.x = -wPitch;
            }
            this._ratteFlakCd = Math.max(0, (this._ratteFlakCd || 0) - dt);
            if (this._ratteFlakCd <= 0) {
              this._ratteFlakCd = 0.16;
              const tIdx = (this._ratteFlakIdx = ((this._ratteFlakIdx || 0) + 1) % this.vehicleRig.ratteAaTurrets.length);
              const at = this.vehicleRig.ratteAaTurrets[tIdx];
              let ox = vx, oy = vy, oz = vz;
              if (at && at.yawPiv) {
                const tw = new THREE.Vector3();
                at.yawPiv.getWorldPosition(tw);
                ox = tw.x + this.world.originX; oy = tw.y + 0.5; oz = tw.z + this.world.originZ;
              }
              if (this._spawnTracerBeam) this._spawnTracerBeam(ox, oy, oz, bestAir.gx, bestAir.gy, bestAir.gz, 0xffb703, 0.09);
              if (this.particles) this.particles.emitCrashBurst(bestAir.gx, bestAir.gy, bestAir.gz, 1.8, "rock", "clear");
              if (this.audio && this.audio.playPlaneCannon) this.audio.playPlaneCannon(37, false, 0, 0.45, false);
              if (bestAir.kind === "kamikaze") {
                bestAir.obj.hp -= 46;
                if (bestAir.obj.hp <= 0) {
                  bestAir.obj.dead = true;
                  if (this.showCombatHitmarker) this.showCombatHitmarker("kill", "KAMIKAZE DRONE SPLASHED!");
                  if (this.ui) this.ui.toast("💥 RATTE 37mm FLAK SHOT DOWN GERAN-140 KAMIKAZE!");
                }
              } else if (bestAir.kind === "drone" && this.aiFortress && this.aiFortress.damageTarget) {
                this.aiFortress.damageTarget(bestAir.obj.id, 46, this, false);
              } else if (bestAir.kind === "interceptor" && this.aiFortress && this.aiFortress.damageInterceptor) {
                this.aiFortress.damageInterceptor(bestAir.obj, 42, this);
              } else if (bestAir.kind === "jet" && this.planes && this.planes._destroyPatrolJet) {
                this.planes._destroyPatrolJet(bestAir.obj, this, "RATTE 37mm AUTO-FLAK");
              }
            }
          }
        }
      }
    }
  }
});
